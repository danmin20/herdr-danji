// Jira panel: issues assigned to me that aren't done.
// Group by status, by epic (parent) or not at all; each row shows its status, type, priority and
// the PRs the github-prs panel found for its key (shared "prs.jira").
// A row opens the issue; its key chip copies the link; + opens a Claude tab named after the key.
// Data: fetch.sh (Jira REST with JIRA_HOST / JIRA_EMAIL / JIRA_API_TOKEN from ~/.zshrc).
// Refreshes every 5 minutes while the window is visible; ↻ refreshes now.
// Toasts when an issue is newly assigned to me (never on the first load).
// Publishes the Jira host as shared "jira.host", so github-prs can link its Jira key chips.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { exec, theme, window, notify, checking, run, shared, setShared, appHome } from "herdr";

const EVERY = 300000;
const MAX = 50;
const JQL = "assignee = currentUser() AND statusCategory != Done ORDER BY created DESC";
const FIELDS = ["summary", "status", "issuetype", "priority", "updated", "parent"];

// Jira status categories: new (to do), indeterminate (in progress), done.
const CATEGORY = {
  indeterminate: [0, "working"],
  new: [1, "dim"],
  done: [2, "ansi2"],
};
const MODES = [
  ["status", "By status"],
  ["epic", "By epic"],
  ["none", "Ungrouped"],
];
// PR badges, from the github-prs panel.
const PR_BADGE = {
  open: ["accent", "PR"],
  draft: ["dim", "Draft"],
  merged: ["ansi5", "MERGED"],
};

function ago(ms) {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function shape(it, host) {
  const f = it.fields ?? {};
  const parent = f.parent;
  return {
    key: it.key,
    summary: f.summary ?? "",
    status: f.status?.name ?? "",
    cat: f.status?.statusCategory?.key ?? "",
    type: f.issuetype?.name ?? "",
    priority: f.priority?.name ?? null,
    updated: Date.parse(f.updated) || 0,
    url: `https://${host}/browse/${it.key}`,
    parent: parent?.key ? { key: parent.key, name: parent.fields?.summary ?? "" } : null,
  };
}

// fetch.sh output: host on the first line, the body, the HTTP status on the last line.
function parse(stdout) {
  const lines = stdout.replace(/\n+$/, "").split("\n");
  const host = lines[0]?.trim() ?? "";
  if (host === "NO_CONFIG") throw new Error("Couldn't find JIRA_HOST · JIRA_EMAIL · JIRA_API_TOKEN (set them in ~/.zshrc)");
  if (host && shared("jira.host") !== host) setShared("jira.host", host);
  const status = Number(lines[lines.length - 1]);
  const body = lines.slice(1, -1).join("\n");
  if (status === 401 || status === 403) throw new Error(`Jira ${status}: the token expired or lacks access`);
  let data;
  try { data = JSON.parse(body); } catch { throw new Error(`Jira ${status || "?"}: couldn't read the response`); }
  if (status !== 200) throw new Error(`Jira ${status}: ${(data.errorMessages ?? []).join(" ") || "request failed"}`);
  return (data.issues ?? []).map((it) => shape(it, host));
}

function groups(issues, mode) {
  if (mode === "none") return [{ id: "all", label: null, issues }];
  const map = new Map();
  for (const i of issues) {
    const id = mode === "epic" ? i.parent?.key ?? "" : i.status || i.cat || "";
    if (!map.has(id)) {
      const label = mode === "epic"
        ? (i.parent ? `${i.parent.key} ${i.parent.name}` : "No parent")
        : i.status || "No status";
      map.set(id, { id, label, cat: i.cat, issues: [] });
    }
    map.get(id).issues.push(i);
  }
  const list = [...map.values()];
  if (mode === "epic") return list.sort((a, b) => (a.id === "") - (b.id === "") || b.issues.length - a.issues.length);
  return list.sort((a, b) => (CATEGORY[a.cat]?.[0] ?? 9) - (CATEGORY[b.cat]?.[0] ?? 9) || a.label.localeCompare(b.label));
}

export default class Jira extends View {
  init(_props, cx) {
    this.issues = null;
    this.error = null;
    this.loading = false;
    this.at = 0;
    this.prev = null;
    this.mode = localStorage.getItem("mode") ?? "status";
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
        const body = JSON.stringify({ jql: JQL, fields: FIELDS, maxResults: MAX });
        const r = await exec("bash", [`${appHome()}/mods/jira/fetch.sh`, body], { timeout: 45000 });
        if (r.code !== 0 && !r.stdout.startsWith("NO_CONFIG")) {
          throw new Error((r.stderr || r.stdout).trim().split("\n").pop() || `fetch.sh exited with ${r.code}`);
        }
        const issues = parse(r.stdout);
        this.announce(issues);
        this.issues = issues;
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

  announce(issues) {
    const prev = this.prev;
    this.prev = new Set(issues.map((i) => i.key));
    if (!prev) return;
    const fresh = issues.filter((i) => !prev.has(i.key));
    if (fresh.length === 1) notify({ title: "New Jira issue", body: `${fresh[0].key} ${fresh[0].summary}`, level: "info" });
    else if (fresh.length > 1) notify({ title: `${fresh.length} new Jira issues`, body: fresh.map((i) => i.key).join(", "), level: "info" });
  }

  setMode(mode, cx) {
    this.mode = mode;
    try { localStorage.setItem("mode", mode); } catch {}
    cx.notify();
  }

  toggle(id, cx) {
    this.folded.has(id) ? this.folded.delete(id) : this.folded.add(id);
    try { localStorage.setItem("folded", JSON.stringify([...this.folded])); } catch {}
    cx.notify();
  }

  render() {
    const t = theme();
    const stop = (_e, cx) => cx.stop_propagation();
    const prs = shared("prs.jira") ?? {};

    const iconButton = (id, text, tip, action) =>
      div().id(id).size(22).flex_none().flex().items_center().justify_center().rounded(5)
        .text_size(13).text_color(t.dim).cursor_pointer()
        .hover((s) => s.bg(t.hover).text_color(t.foreground))
        .on_mouse_down("left", stop)
        .on_click((_e, cx) => { cx.stop_propagation(); action(cx); })
        .tooltip(tip)
        .child(text);

    const badge = (id, text, color, tip, action) => {
      const el = div().id(id).flex_none().px(4).h(15).flex().items_center().rounded(3)
        .border(1).border_color(t[color] ?? t.border)
        .text_size(9.5).font_medium().text_color(t[color] ?? t.dim)
        .tooltip(tip)
        .child(text);
      return action
        ? el.cursor_pointer().hover((s) => s.bg(t.hover))
          .on_mouse_down("left", stop)
          .on_click((_e, cx) => { cx.stop_propagation(); action(); })
        : el;
    };

    const copyLink = (i) => {
      exec("bash", ["-c", 'printf %s "$1" | pbcopy', "_", i.url])
        .then(() => notify({ title: "Jira link copied", body: i.key, level: "success", timeout: 2000 }))
        .catch(() => null);
    };

    const chip = (id, i) =>
      div().id(id).flex_none().px(5).h(17).flex().items_center().rounded(4)
        .border(1).border_color(t.border).bg(t.raised)
        .text_size(10.5).font_medium().text_color(t.accent).cursor_pointer()
        .hover((s) => s.bg(t.hover).border_color(t.accent))
        .on_mouse_down("left", stop)
        .on_click((_e, cx) => { cx.stop_propagation(); copyLink(i); })
        .tooltip(`Copy the ${i.key} link`)
        .child(i.key);

    const prBadges = (i) => (prs[i.key] ?? []).slice(0, 3).map((p, n) => {
      const failing = p.state === "open" && (p.ci === "FAILURE" || p.ci === "ERROR");
      const [color, text] = failing ? ["blocked", "PR"] : PR_BADGE[p.state] ?? ["dim", "PR"];
      const what = p.state === "merged" ? "merged" : p.state === "draft" ? "draft" : failing ? "open · CI failed" : "open";
      return badge(`pr-${i.key}-${n}`, text, color, `${p.repo}#${p.number} ${what} — click to open the PR`, () => exec("open", [p.url]).catch(() => null));
    });

    const row = (i) => {
      const color = CATEGORY[i.cat]?.[1] ?? "dim";
      const meta = [i.type, i.priority, ago(i.updated)].filter(Boolean).join(" · ");
      return h_flex().id(`row-${i.key}`).px(8).py(6).gap(8).items_start().rounded(6).cursor_pointer()
        .hover((s) => s.bg(t.hover))
        .on_click(() => { exec("open", [i.url]).catch(() => null); })
        .tooltip(`${i.key} ${i.summary}\n${i.status}${i.parent ? `\nParent: ${i.parent.key} ${i.parent.name}` : ""}`)
        .child(div().flex_none().pt(5).child(div().size(8).rounded(4).bg(t[color] ?? t.dim)))
        .child(
          v_flex().flex_1().min_w(0).gap(3)
            .child(
              h_flex().min_w(0).gap(5).items_center()
                .child(chip(`chip-${i.key}`, i))
                .child(div().flex_1().min_w(0).truncate().text_size(12.5).text_color(t.foreground).child(i.summary)),
            )
            .child(
              h_flex().min_w(0).gap(5).items_center().text_size(11).text_color(t.dim)
                .when(this.mode !== "status", (el) => el.child(div().flex_none().text_color(t[color] ?? t.dim).child(i.status)))
                .child(div().flex_1().min_w(0).truncate().child(meta))
                .children(prBadges(i)),
            ),
        )
        .child(iconButton(`new-${i.key}`, "+", `New Claude tab named ${i.key} (in this space)`, () => run("tab.new", { name: i.key, argv: ["claude"] })));
    };

    const list = [];
    if (this.issues) {
      if (!this.issues.length) list.push(div().px(12).py(8).text_size(12).text_color(t.dim).child("No issues left"));
      for (const g of groups(this.issues, this.mode)) {
        if (g.label == null) { list.push(...g.issues.map(row)); continue; }
        const id = `${this.mode}:${g.id}`;
        const open = !this.folded.has(id);
        const dot = this.mode === "status" ? CATEGORY[g.cat]?.[1] ?? "dim" : null;
        list.push(
          h_flex().id(`head-${id}`).px(8).pt(10).pb(4).gap(6).items_center().flex_none()
            .text_size(11.5).font_medium().text_color(t.dim).cursor_pointer()
            .hover((s) => s.text_color(t.foreground))
            .on_click((_e, cx) => this.toggle(id, cx))
            .child(div().flex_none().child(open ? "▾" : "▸"))
            .when(Boolean(dot), (el) => el.child(div().flex_none().size(6).rounded(3).bg(t[dot] ?? t.dim)))
            .child(div().min_w(0).truncate().child(g.label))
            .child(div().flex_none().text_color(t.accent).child(String(g.issues.length))),
        );
        if (open) list.push(...g.issues.map(row));
      }
    }

    const status = this.loading
      ? "Loading…"
      : this.error
        ? "Couldn't load"
        : this.at ? `updated ${ago(this.at)}` : "";

    const modeTab = ([mode, text]) => {
      const on = this.mode === mode;
      return div().id(`mode-${mode}`).px(7).h(20).flex().items_center().rounded(4)
        .text_size(11).cursor_pointer()
        .text_color(on ? t.foreground : t.dim)
        .when(on, (el) => el.bg(t.selected))
        .hover((s) => s.text_color(t.foreground))
        .on_click((_e, cx) => this.setMode(mode, cx))
        .child(text);
    };

    return v_flex().id("root").size_full().min_h(0).bg(t.chrome).text_size(13)
      .child(
        h_flex().px(12).h(40).flex_none().gap(6).items_center().border_b(1).border_color(t.border)
          .child(div().flex_none().text_size(12.5).font_medium().text_color(t.foreground).child("My Jira"))
          .when(Boolean(this.issues?.length), (el) => el.child(div().flex_none().text_size(11.5).text_color(t.accent).child(String(this.issues.length))))
          .child(div().flex_1().min_w(0).truncate().text_size(11).text_color(t.dim).child(status))
          .child(iconButton("refresh", "↻", "Refresh now", (cx) => this.refresh(cx)))
          .child(iconButton("close", "×", "Hide the panel (palette: Show or hide the Jira panel)", () => run("layout.hide", { id: "jira" }))),
      )
      .child(h_flex().px(8).py(5).gap(2).flex_none().border_b(1).border_color(t.border).children(MODES.map(modeTab)))
      .when(Boolean(this.error), (el) => el.child(
        div().px(12).py(8).text_size(12).text_color(t.blocked).child(this.error),
      ))
      .child(v_flex().id("issues").flex_1().min_h(0).px(6).pb(8).overflow_y_scrollbar().children(list));
  }
}
