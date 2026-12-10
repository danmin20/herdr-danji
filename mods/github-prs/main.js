// GitHub PR panel: my own pull requests, from `gh`. Open ones first, then the ones merged lately.
// Refreshes every 2 minutes while the window is visible; ↻ refreshes now.
// A row opens the PR in the browser; its Jira chip opens the ticket; → jumps to the space
// whose folder is that repo.
// Toasts when an open PR's CI or review decision changes.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { exec, theme, window, notify, checking, spaces, run, shared, setShared } from "herdr";

const EVERY = 120000;
const OPEN_MAX = 40;
const MERGED_MAX = 15;
const QUERY = `
query($n: Int!, $m: Int!) {
  open: search(query: "is:pr is:open author:@me archived:false sort:updated-desc", type: ISSUE, first: $n) { issueCount nodes { ...pr } }
  merged: search(query: "is:pr is:merged author:@me archived:false sort:updated-desc", type: ISSUE, first: $m) { nodes { ...pr } }
}
fragment pr on PullRequest {
  number title url isDraft updatedAt mergedAt reviewDecision headRefName
  repository { name }
  commits(last: 1) { nodes { commit { statusCheckRollup { state } } } }
}`;

// [theme color, label]
const CI = {
  SUCCESS: ["ansi2", "CI passed"],
  FAILURE: ["blocked", "CI failed"],
  ERROR: ["blocked", "CI error"],
  PENDING: ["working", "CI running"],
  EXPECTED: ["working", "CI pending"],
};
const REVIEW = {
  APPROVED: ["ansi2", "Approved"],
  CHANGES_REQUESTED: ["blocked", "Changes requested"],
  REVIEW_REQUIRED: ["dim", "Review required"],
};

// Jira keys (ABC-1234, WEB-489) from the title and branch: uppercase only, two or
// more digits, and not a standard or advisory id (UTF-8, SHA-256, CVE-2024-…).
// A key chip opens the issue on the Jira host the jira mod found (shared "jira.host", from JIRA_HOST).
const jiraUrl = (key) => { const h = shared("jira.host"); return h ? `https://${String(h).replace(/^https?:\/\//, "").replace(/\/+$/, "")}/browse/${key}` : null; };
const KEY = /\b([A-Z][A-Z0-9]{1,9})-(\d{2,})\b/g;
const NOT_JIRA = new Set(["CVE", "GHSA", "SHA", "AES", "RSA", "ISO", "UTF", "RFC", "HTTP", "TLS", "ES", "ECMA", "PEP", "WCAG", "IE", "TS"]);
function jiraKeys(...texts) {
  const keys = [];
  for (const s of texts) {
    for (const m of String(s ?? "").matchAll(KEY)) {
      const key = `${m[1]}-${m[2]}`;
      if (!NOT_JIRA.has(m[1]) && !keys.includes(key)) keys.push(key);
    }
  }
  return keys.slice(0, 2);
}
// The title without the leading "[ABC-123]" the chip already shows.
const bare = (title) => title.replace(/^\s*(\[[A-Z][A-Z0-9]{1,9}-\d+\]\s*)+/, "").trim() || title;

function shape(n) {
  const title = n.title ?? "";
  return {
    url: n.url,
    number: n.number,
    title,
    shown: bare(title),
    keys: jiraKeys(title, n.headRefName),
    draft: n.isDraft === true,
    updated: Date.parse(n.updatedAt) || 0,
    merged: Date.parse(n.mergedAt) || 0,
    review: n.reviewDecision ?? null,
    repo: n.repository?.name ?? "",
    ci: n.commits?.nodes?.[0]?.commit?.statusCheckRollup?.state ?? null,
  };
}

function ago(ms) {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

const label = (p) => `${p.repo}#${p.number} ${p.title}`;

// My PRs by Jira key, shared as "prs.jira" so the jira panel can badge its issues.
function byKey(data) {
  const out = {};
  const add = (p, state) => {
    for (const k of p.keys) (out[k] ??= []).push({ url: p.url, repo: p.repo, number: p.number, state, ci: p.ci });
  };
  for (const p of data.open.items) add(p, p.draft ? "draft" : "open");
  for (const p of data.merged.items) add(p, "merged");
  return out;
}

export default class GithubPrs extends View {
  init(_props, cx) {
    this.data = null;
    this.error = null;
    this.loading = false;
    this.at = 0;
    this.prev = null;
    try { this.folded = new Set(JSON.parse(localStorage.getItem("folded") ?? "[]")); } catch { this.folded = new Set(); }
    if (checking()) return;
    this.refresh(cx);
    cx.timer.every(EVERY, (cx) => {
      if (window()?.visible === false) return;
      this.refresh(cx);
    });
  }

  refresh(cx) {
    if (this.loading) return;
    this.loading = true;
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        const r = await exec("gh", ["api", "graphql", "-F", `n=${OPEN_MAX}`, "-F", `m=${MERGED_MAX}`, "-f", `query=${QUERY}`], { timeout: 30000 });
        if (r.code !== 0) throw new Error((r.stderr || r.stdout).trim().split("\n")[0] || `gh exited with ${r.code}`);
        const d = JSON.parse(r.stdout).data;
        const items = (s) => (s?.nodes ?? []).filter((n) => n?.url).map(shape);
        const open = items(d.open);
        const merged = items(d.merged).sort((a, b) => b.merged - a.merged);
        const next = {
          open: { total: d.open?.issueCount ?? open.length, items: open },
          merged: { total: merged.length, items: merged },
        };
        this.announce(next);
        this.data = next;
        setShared("prs.jira", byKey(next));
        this.error = null;
        this.at = Date.now();
      } catch (e) {
        this.error = String(e?.message ?? e);
      } finally {
        this.loading = false;
        cx.notify();
      }
    });
  }

  // Toasts for what changed on my open PRs since the last refresh (never on the first load).
  announce(next) {
    const prev = this.prev;
    this.prev = new Map(next.open.items.map((p) => [p.url, p]));
    if (!prev) return;
    for (const p of next.open.items) {
      const o = prev.get(p.url);
      if (!o) continue;
      if (p.ci !== o.ci && (p.ci === "FAILURE" || p.ci === "ERROR")) notify({ title: "CI failed", body: label(p), level: "error" });
      else if (p.ci !== o.ci && p.ci === "SUCCESS") notify({ title: "CI passed", body: label(p), level: "success" });
      if (p.review !== o.review && p.review === "APPROVED") notify({ title: "PR approved", body: label(p), level: "success" });
      else if (p.review !== o.review && p.review === "CHANGES_REQUESTED") notify({ title: "Changes requested", body: label(p), level: "warning" });
    }
  }

  toggle(id, cx) {
    this.folded.has(id) ? this.folded.delete(id) : this.folded.add(id);
    try { localStorage.setItem("folded", JSON.stringify([...this.folded])); } catch {}
    cx.notify();
  }

  render() {
    const t = theme();
    const stop = (_e, cx) => cx.stop_propagation();

    // Spaces on this computer by folder name, so a PR can jump to its repo's space.
    const bySpace = new Map();
    for (const s of spaces()) {
      const base = (s.folder ?? "").split("/").filter(Boolean).pop();
      if (base && !s.machine && !bySpace.has(base)) bySpace.set(base, s.id);
    }

    const iconButton = (id, text, tip, action) =>
      div().id(id).size(22).flex_none().flex().items_center().justify_center().rounded(5)
        .text_size(13).text_color(t.dim).cursor_pointer()
        .hover((s) => s.bg(t.hover).text_color(t.foreground))
        .on_mouse_down("left", stop)
        .on_click((_e, cx) => { cx.stop_propagation(); action(cx); })
        .tooltip(tip)
        .child(text);

    // A Jira key; a press opens the ticket instead of the PR.
    const chip = (id, key) =>
      div().id(id).flex_none().px(5).h(17).flex().items_center().rounded(4)
        .border(1).border_color(t.border).bg(t.raised)
        .text_size(10.5).font_medium().text_color(t.accent).cursor_pointer()
        .hover((s) => s.bg(t.hover).border_color(t.accent))
        .on_mouse_down("left", stop)
        .on_click((_e, cx) => { cx.stop_propagation(); const url = jiraUrl(key); if (url) exec("open", [url]).catch(() => null); })
        .tooltip(`Open ${key} in Jira`)
        .child(key);

    const row = (p, kind) => {
      const merged = kind === "merged";
      const [dotColor, dotLabel] = merged ? ["ansi5", "Merged"] : CI[p.ci] ?? ["dim", "No CI"];
      const rv = merged ? null : REVIEW[p.review];
      const space = bySpace.get(p.repo);
      return h_flex().id(`${kind}-${p.url}`).px(8).py(6).gap(8).items_start().rounded(6).cursor_pointer()
        .hover((s) => s.bg(t.hover))
        .on_click(() => { exec("open", [p.url]).catch(() => null); })
        .tooltip(`${p.title}\n${p.repo}#${p.number} · ${dotLabel}${rv ? ` · ${rv[1]}` : ""}`)
        .child(div().flex_none().pt(5).child(div().size(8).rounded(4).bg(t[dotColor] ?? t.dim)))
        .child(
          v_flex().flex_1().min_w(0).gap(2)
            .child(
              h_flex().min_w(0).gap(5).items_center()
                .children(p.keys.map((k) => chip(`${kind}-${p.url}-${k}`, k)))
                .child(div().flex_1().min_w(0).truncate().text_size(12.5).text_color(merged || p.draft ? t.muted : t.foreground)
                  .child(p.draft ? `[Draft] ${p.shown}` : p.shown)),
            )
            .child(
              h_flex().min_w(0).gap(6).text_size(11).text_color(t.dim)
                .child(div().flex_none().child(`${p.repo}#${p.number}`))
                .child(div().flex_none().child(merged ? `merged ${ago(p.merged)}` : ago(p.updated)))
                .when(Boolean(rv), (el) => el.child(div().flex_none().text_color(t[rv[0]] ?? t.dim).child(rv[1]))),
            ),
        )
        .when(Boolean(space), (el) => el.child(iconButton(`go-${kind}-${p.url}`, "→", "Go to this repo's space", () => run("space.select", { id: space }))));
    };

    const section = (id, title, block, empty, count = true) => {
      const open = !this.folded.has(id);
      const shown = block?.items ?? [];
      const more = block && block.total > shown.length ? block.total - shown.length : 0;
      const head = h_flex().id(`head-${id}`).px(8).pt(10).pb(4).gap(6).items_center().flex_none()
        .text_size(11.5).font_medium().text_color(t.dim).cursor_pointer()
        .hover((s) => s.text_color(t.foreground))
        .on_click((_e, cx) => this.toggle(id, cx))
        .child(div().child(open ? "▾" : "▸"))
        .child(div().child(title))
        .when(count, (el) => el.child(div().text_color(block?.total ? t.accent : t.dim).child(String(block?.total ?? "–"))));
      if (!open || !block) return [head];
      if (!shown.length) return [head, div().px(12).py(4).text_size(12).text_color(t.dim).child(empty)];
      return [
        head,
        ...shown.map((p) => row(p, id)),
        ...(more ? [div().px(12).py(4).text_size(11).text_color(t.dim).child(`${more} more on GitHub`)] : []),
      ];
    };

    const status = this.loading
      ? "Loading…"
      : this.error
        ? "Couldn't load"
        : this.at ? `updated ${ago(this.at)}` : "";

    return v_flex().id("root").size_full().min_h(0).bg(t.chrome).text_size(13)
      .child(
        h_flex().px(12).h(40).flex_none().gap(6).items_center().border_b(1).border_color(t.border)
          .child(div().text_size(12.5).font_medium().text_color(t.foreground).child("My PRs"))
          .child(div().flex_1().min_w(0).truncate().text_size(11).text_color(t.dim).child(status))
          .child(iconButton("refresh", "↻", "Refresh now", (cx) => this.refresh(cx)))
          .child(iconButton("close", "×", "Hide the panel (palette: Show or hide the PR panel)", () => run("layout.hide", { id: "prs" }))),
      )
      .when(Boolean(this.error), (el) => el.child(
        div().px(12).py(8).text_size(12).text_color(t.blocked)
          .child(`${this.error}\nCheck that gh is logged in: run gh auth status in a terminal.`),
      ))
      .child(
        v_flex().id("pr-list").flex_1().min_h(0).px(6).pb(8).overflow_y_scrollbar()
          .children([
            ...section("open", "Open", this.data?.open, "No open PRs"),
            ...section("merged", `Last ${MERGED_MAX} merged`, this.data?.merged, "No PRs merged lately", false),
          ]),
      );
  }
}
