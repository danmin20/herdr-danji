// Jira panel: issues assigned to me that aren't done.
// Group by status, by epic (parent) or not at all; each row shows its status, type, priority and
// the PRs the github-prs panel found for its key (shared "prs.jira").
// A row opens the issue; its key chip copies the link.
// + works on the issue in its own git worktree. The repo: the one its PRs are in, if exactly one
// local clone has that name; else a picker (this mod again, props { pick }) of the repos near this
// computer's spaces (repos.sh), the last pick for the issue's project first. In it, ticket.sh uses
// a checkout already on a branch with the key, else that branch checked out, else a new fix/<KEY>
// (bugs) or feat/<KEY> from origin's default branch. Worktrees go where Herdr's New worktree puts
// them (settings.json worktrees.directory, default ~/.herdr/worktrees). It shows the space already
// there, or opens a space "<KEY> <summary>" with Claude asked to read the issue and propose a plan.
// The picker hands its pick back through shared "jira.pick" and the command jira.pick: a popup
// closes on a press beside it, so the panel, not the picker, does the work.
// Data: fetch.sh (Jira REST with JIRA_HOST / JIRA_EMAIL / JIRA_API_TOKEN from ~/.zshrc).
// Refreshes every 5 minutes while the window is visible; ↻ refreshes now.
// Toasts when an issue is newly assigned to me (never on the first load).
// Publishes the Jira host as shared "jira.host", so github-prs can link its Jira key chips.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import {
  exec, theme, window, notify, checking, run, shared, setShared, appHome, home,
  readTextFile, focused, spaces, panes, props, openOverlay, closeOverlay, nextCommand,
} from "herdr";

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

const SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

// Where a space's terminals are now: their live folders, else where it was made.
function wheres(s, all) {
  const tabs = new Set((s.tabs ?? []).map((t) => t.id));
  const live = all.filter((p) => tabs.has(p.tab) && p.cwd).map((p) => p.cwd);
  return live.length ? live : s.folder ? [s.folder] : [];
}

// The folders this computer's spaces work in, the focused terminal's first.
function folders() {
  const all = panes();
  const out = [focused()?.cwd];
  for (const s of spaces()) if (!s.machine) out.push(...wheres(s, all));
  return [...new Set(out.filter(Boolean))];
}

const tilde = (path) => {
  const h = home().replace(/\/$/, "");
  return path === h || path.startsWith(`${h}/`) ? `~${path.slice(h.length)}` : path;
};
const base = (path) => path.replace(/\/+$/, "").split("/").pop();
const project = (key) => key.split("-")[0];

// repos.sh output as [{ path, name, open }], the focused terminal's repo first, then repos with a
// space, then the rest by folder (the open repos' folders first) and name.
function repoList(stdout) {
  const map = new Map();
  for (const line of stdout.split("\n")) {
    const [kind, path] = line.split("\t");
    if (!path) continue;
    const r = map.get(path) ?? { path, name: base(path), open: false, at: map.size };
    if (kind === "open") r.open = true;
    map.set(path, r);
  }
  const list = [...map.values()];
  const homes = new Set(list.filter((r) => r.open).map((r) => r.path.slice(0, r.path.lastIndexOf("/"))));
  const near = (r) => (homes.has(r.path.slice(0, r.path.lastIndexOf("/"))) ? 0 : 1);
  return list.sort((a, b) => (a.open && b.open ? a.at - b.at : 0)
    || b.open - a.open || near(a) - near(b) || a.name.localeCompare(b.name));
}

// A space on this computer working in path (or under it).
function spaceAt(path) {
  const all = panes();
  return spaces().find((s) => !s.machine && wheres(s, all).some((c) => c === path || c.startsWith(`${path}/`)));
}

// Herdr's worktrees.directory (as the shipped worktree mod reads it), default ~/.herdr/worktrees.
async function worktreesRoot() {
  let directory = "~/.herdr/worktrees";
  try {
    const raw = await readTextFile(`${appHome()}/settings.json`);
    const set = raw ? JSON.parse(raw)?.worktrees?.directory : null;
    if (typeof set === "string" && set.trim()) directory = set.trim();
  } catch {}
  if (directory === "~" || directory.startsWith("~/")) directory = home().replace(/\/$/, "") + directory.slice(1);
  return directory.replace(/\/+$/, "");
}

const isBug = (type) => /bug|defect|버그|결함/i.test(type ?? "");

// "<KEY> <summary>" for the space, the summary without leading [TAGS], 24 characters at most.
function spaceName(i) {
  const s = i.summary.replace(/^(\s*\[[^\]]*\]\s*)+/, "").trim();
  return s ? `${i.key} ${s.length > 24 ? `${s.slice(0, 23).trimEnd()}…` : s}` : i.key;
}

// Claude's first message in the issue's space.
function task(i, w) {
  const head = `Jira ${i.key}: ${i.summary} (${i.url}).`;
  if (w.state === "existing") {
    return `${head} This worktree (${w.path}, branch ${w.branch}) already has work for it. `
      + "Read the issue (description, comments, linked issues), look at git status and the branch's commits, "
      + "then say where it stands and what's left. Don't edit files until I confirm.";
  }
  const from = w.state === "new" ? `, a new branch from ${w.base}` : "";
  return `${head} You're in a new worktree for it at ${w.path}, on branch ${w.branch}${from}. `
    + "Read the issue (description, comments, linked issues) and propose a plan: what to change, where, "
    + "and how to check it. Don't edit files until I confirm. Dependencies may not be installed here yet.";
}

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
    // The repo picker: this mod again as a popup.
    this.pick = props()?.pick ?? null;
    if (this.pick) {
      this.q = "";
      this.sel = 0;
      this.handle = cx.focus_handle();
      this.handle.focus();
      return;
    }
    this.issues = null;
    this.error = null;
    this.loading = false;
    this.at = 0;
    this.prev = null;
    this.busy = new Set();
    this.mode = localStorage.getItem("mode") ?? "status";
    try { this.folded = new Set(JSON.parse(localStorage.getItem("folded") ?? "[]")); } catch { this.folded = new Set(); }
    if (checking()) return;
    this.refresh(cx);
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        if (c === "pick") this.picked(cx);
      }
    });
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

  // + : find the issue's repo, then prepare() there (see the top of this file).
  work(i, cx) {
    if (this.busy.has(i.key)) return;
    this.busy.add(i.key);
    cx.notify();
    cx.spawn(async (cx) => {
      let handed = false;
      try {
        const r = await exec("bash", [`${appHome()}/mods/jira/repos.sh`, ...folders()], { timeout: 20000 });
        const repos = repoList(r.stdout);
        if (!repos.length) throw new Error("No git repos near this computer's spaces. Open a space in the issue's repo.");
        const named = new Set((shared("prs.jira")?.[i.key] ?? []).map((p) => p.repo));
        const byPr = repos.filter((x) => named.has(x.name));
        if (byPr.length === 1) {
          handed = true;
          await this.prepare(i, byPr[0].path, cx);
          return;
        }
        const last = localStorage.getItem(`repo:${project(i.key)}`);
        const first = repos.findIndex((x) => x.path === last);
        if (first > 0) repos.unshift(...repos.splice(first, 1));
        const issue = { key: i.key, summary: i.summary, url: i.url, type: i.type };
        openOverlay({ mod: "jira", kind: "popup", width: 340, props: { pick: { issue, repos: repos.map(({ path, name, open }) => ({ path, name, open })) } } });
      } catch (e) {
        notify({ title: `${i.key}: couldn't open its worktree`, body: String(e?.message ?? e), level: "error" });
      } finally {
        if (!handed) {
          this.busy.delete(i.key);
          cx.notify();
        }
      }
    });
  }

  // The picker's choice (shared "jira.pick", then the command jira.pick).
  picked(cx) {
    const p = shared("jira.pick");
    setShared("jira.pick", null);
    if (!p?.issue?.key || !p.repo) return;
    try { localStorage.setItem(`repo:${project(p.issue.key)}`, p.repo); } catch {}
    if (this.busy.has(p.issue.key)) return;
    this.busy.add(p.issue.key);
    cx.notify();
    cx.spawn(async (cx) => { await this.prepare(p.issue, p.repo, cx); });
  }

  // The worktree for issue i in repo (ticket.sh), then its space. Clears i's busy mark.
  async prepare(i, repo, cx) {
    try {
      const root = await worktreesRoot();
      const kind = isBug(i.type) ? "bug" : "other";
      const r = await exec("bash", [`${appHome()}/mods/jira/ticket.sh`, repo, i.key, kind, root], { timeout: 180000 });
      const line = r.stdout.trim().split("\n").pop() ?? "";
      const [status, ...rest] = line.split("\t");
      if (status !== "OK") {
        const why = status === "ERR" ? rest.join(" ") : (r.stderr || r.stdout).trim().split("\n").pop() || `ticket.sh exited with ${r.code}`;
        throw new Error(why);
      }
      const [path, branch, state, from] = rest;
      const there = spaceAt(path);
      if (there) {
        run("space.select", { id: there.id });
        notify({ title: `${i.key}: its space`, body: `${there.name} · ${branch}`, level: "info", timeout: 3000 });
        return;
      }
      run("space.new", { name: spaceName(i), folder: path, argv: ["claude"], task: task(i, { path, branch, state, base: from }) });
      const what = state === "new" ? `new branch ${branch} from ${from}` : state === "checkout" ? `checked out ${branch}` : `on ${branch}`;
      notify({ title: `${i.key}: worktree ready`, body: `${base(repo)} · ${what}`, level: "success", timeout: 4000 });
    } catch (e) {
      notify({ title: `${i.key}: couldn't open its worktree`, body: String(e?.message ?? e), level: "error" });
    } finally {
      this.busy.delete(i.key);
      cx.notify();
    }
  }

  // Picker: hand the repo to the panel, then close.
  choose(r) {
    setShared("jira.pick", { issue: this.pick.issue, repo: r.path });
    run("jira.pick");
    closeOverlay(props().overlay);
  }

  // Picker: type to filter, up/down, Enter or a click picks, Esc closes.
  renderPicker() {
    const t = theme();
    const q = this.q.toLowerCase();
    const rows = this.pick.repos.filter((r) => !q || r.name.toLowerCase().includes(q));
    const on = Math.min(this.sel, Math.max(0, rows.length - 1));
    const i = this.pick.issue;
    return v_flex().id("pick").track_focus(this.handle).w_full().bg(t.popover).p(5).text_size(12.5)
      .on_key_down((e, cx) => {
        if (e.modifiers.control || e.modifiers.platform || e.modifiers.alt) return;
        const key = e.key.toLowerCase();
        if (key === "up" || key === "down") {
          if (rows.length) this.sel = (on + (key === "up" ? -1 : 1) + rows.length) % rows.length;
        } else if (key === "enter") {
          if (rows[on]) this.choose(rows[on]);
        } else if (key === "escape") {
          closeOverlay(props().overlay);
        } else if (key === "backspace") {
          this.q = this.q.slice(0, -1);
          this.sel = 0;
        } else if (e.key_char && /^[\p{L}\p{N}._ -]$/u.test(e.key_char)) {
          this.q += e.key_char;
          this.sel = 0;
        } else return;
        cx.stop_propagation();
        cx.notify();
      })
      .child(v_flex().px(9).pt(4).pb(6).gap(2)
        .child(h_flex().gap(6).items_center().text_size(11)
          .child(div().flex_none().font_medium().text_color(t.accent).child(i.key))
          .child(div().flex_1().min_w(0).font_medium().text_color(t.muted).child("Pick its repo"))
          .child(div().flex_none().text_color(t.dim).child("Enter · Esc")))
        .child(div().truncate().text_size(11).text_color(t.dim).child(i.summary)))
      .child(div().mx(5).mb(4).px(8).h(24).flex().items_center().rounded(6).border(1).border_color(t.border)
        .text_size(11.5).text_color(this.q ? t.foreground : t.dim)
        .child(this.q ? this.q : "Type to filter"))
      .child(v_flex().id("repos").max_h(300).overflow_y_scrollbar()
        .when(!rows.length, (el) => el.child(div().px(9).py(6).text_size(11.5).text_color(t.dim).child("No repo matches")))
        .children(rows.map((r, n) => h_flex().id(`repo-${r.path}`).h(30).px(9).gap(8).rounded(6).items_center().flex_none()
          .cursor_pointer()
          .when(on === n, (el) => el.bg(t.selected)).when(on !== n, (el) => el.hover((s) => s.bg(t.hover)))
          .on_click(() => this.choose(r))
          .tooltip(tilde(r.path))
          .child(div().flex_none().text_color(t.foreground).child(r.name))
          .child(div().flex_1().min_w(0).truncate().text_size(10.5).text_color(t.dim).child(tilde(r.path.slice(0, r.path.lastIndexOf("/")))))
          .when(r.open, (el) => el.child(div().flex_none().text_size(10).text_color(t.accent).child("open"))))));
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
    if (this.pick) return this.renderPicker();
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
        .child(this.busy.has(i.key)
          ? div().id(`new-${i.key}`).size(22).flex_none().flex().items_center().justify_center()
            .text_size(12).text_color(t.accent).frames(SPIN, 90).tooltip(`Preparing the ${i.key} worktree…`)
            .on_mouse_down("left", stop).on_click((_e, cx) => cx.stop_propagation()).child(SPIN[0])
          : iconButton(`new-${i.key}`, "+",
            `Work on ${i.key} in its own worktree and space, with Claude (shows them if they exist)`,
            (cx) => this.work(i, cx)));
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
