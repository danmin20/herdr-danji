// "New tab" chooser: Cmd-T opens it (keys.json: "mod.open:new-tab") as a small dialog that asks
// what the new tab in the active space should start: one of the coding agents installed on that
// space's machine (Claude Code, Codex, Kiro, ...: Herdr's knownAgents(), the same list and `run`
// argv the shipped new-menu uses) or a plain terminal.
// Keys: 1-9 pick a row, so does a row's letter (T = Terminal; an agent's first letter when no other
// row has it), Up/Down move the highlight, Enter opens the highlighted one, Esc closes. The
// highlight starts on the last choice (the first agent the first time).
import { View, div, svg, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { theme, spaces, knownAgents, run, closeOverlay, props, shared, setShared, checking } from "herdr";

// new-menu's cache of knownAgents(), by machine ("" is this computer). Read only here.
const KNOWN = "new-menu.agents";
// The last choice made here: an agent's key or "terminal".
const LAST = "new-tab.last";
// Agents listed first when installed; the rest follow in Herdr's order.
const FIRST = ["claude", "codex"];
const TERMINAL = { key: "terminal", name: "Terminal", icon: "icons/shell.svg", tint: true, run: null };
// Before the first check of a machine: Claude Code, as Herdr starts it by default.
const GUESS = [{ key: "claude", name: "Claude Code", icon: "icons/claude.svg", tint: false, run: ["claude"] }];

function installed(list) {
  if (!Array.isArray(list)) return null;
  const rank = (a) => (FIRST.includes(a.key) ? FIRST.indexOf(a.key) : FIRST.length);
  return list.filter((a) => a.installed && a.run?.length)
    .map((a, i) => ({ a, i })).sort((x, y) => rank(x.a) - rank(y.a) || x.i - y.i).map((x) => x.a);
}

// Each row's letter: T for Terminal; an agent's first letter when it is the only row starting with it.
function letters(rows) {
  const first = (r) => r.name.trim()[0]?.toLowerCase() ?? "";
  const count = {};
  for (const r of rows) count[first(r)] = (count[first(r)] ?? 0) + 1;
  return rows.map((r) => (r === TERMINAL ? "t" : first(r) !== "t" && count[first(r)] === 1 && /[a-z]/.test(first(r)) ? first(r) : null));
}

export default class NewTab extends View {
  init(_props, cx) {
    this.machine = spaces().find((s) => s.active)?.machine ?? null;
    // Shown at once from the cache, then refreshed in the background.
    this.agents = installed(shared(KNOWN)?.[this.machine ?? ""]) ?? GUESS;
    this.sel = null;
    this.handle = cx.focus_handle();
    this.handle.focus();
    if (checking()) return;
    cx.spawn(async (cx) => {
      try {
        const found = installed(await knownAgents({ on: this.machine }));
        if (found) { this.agents = found; cx.notify(); }
      } catch {}
    });
  }

  rows() { return [...this.agents, TERMINAL]; }

  // The highlighted row: the one moved to, else the last choice, else the first.
  current(rows) {
    if (this.sel != null) return Math.min(this.sel, rows.length - 1);
    const i = rows.findIndex((r) => r.key === shared(LAST));
    return i >= 0 ? i : 0;
  }

  pick(row) {
    setShared(LAST, row.key);
    closeOverlay(props().overlay);
    const space = spaces().find((s) => s.active)?.id;
    if (row === TERMINAL) run("tab.new", { space });
    else run("tab.new", { space, argv: row.run });
  }

  icon(r) {
    const t = theme();
    if (!r.icon) return div().size(14);
    return r.tint ? svg(r.icon).size(14).text_color(t.foreground) : image(r.icon).size(14);
  }

  render() {
    const t = theme();
    const rows = this.rows(), keys = letters(rows), on = this.current(rows);
    const hint = (i) => [i < 9 ? String(i + 1) : null, keys[i]?.toUpperCase()].filter(Boolean).join(" · ");
    return v_flex().id("new-tab").track_focus(this.handle).size_full().min_h(0).bg(t.popover).p(5).text_size(12.8)
      .on_key_down((e, cx) => {
        if (e.modifiers.control || e.modifiers.platform || e.modifiers.alt) return;
        const key = e.key.toLowerCase();
        const n = /^[1-9]$/.test(key) ? Number(key) - 1 : keys.indexOf(key);
        if (n >= 0 && n < rows.length) this.pick(rows[n]);
        else if (key === "up" || key === "down") { this.sel = (on + (key === "up" ? -1 : 1) + rows.length) % rows.length; cx.notify(); }
        else if (key === "enter") this.pick(rows[on]);
        else if (key === "escape") closeOverlay(props().overlay);
        else return;
        cx.stop_propagation();
      })
      .child(h_flex().px(9).pt(4).pb(5).items_center().text_size(11)
        .child(div().flex_1().font_medium().text_color(t.muted).child("New tab"))
        .child(div().text_color(t.dim).child("Enter · Esc")))
      .children(rows.map((r, i) => h_flex().id(`new-tab-${r.key}`).h(31).px(9).gap(10).rounded(7).items_center().flex_none()
        .cursor_pointer().text_color(t.foreground)
        .when(on === i, (el) => el.bg(t.selected)).when(on !== i, (el) => el.hover((s) => s.bg(t.hover)))
        .on_click(() => this.pick(r))
        .child(this.icon(r)).child(div().flex_1().child(r.name)).child(div().text_size(11).text_color(t.dim).child(hint(i)))));
  }
}
