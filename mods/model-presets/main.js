// Model presets: four "model + effort" pairs.
// Opened as a dialog from the palette ("Model presets"). For the Claude session that had focus,
// Apply types `/model <m>` then `/effort <e>` into it (only while it's idle, so it never
// types into a running turn); New session opens a Claude tab started with `--model <m> --effort <e>`.
// Keys: 1–4 apply that preset (or start a new session when there's no Claude session), Esc closes.
// Edit PRESETS to change them; mod.json's palette has a "New Claude session …" entry for each.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { theme, props, closeOverlay, focused, agents, run, hc, notify } from "herdr";

const PRESETS = [
  { id: "quick", label: "Quick", hint: "Small fixes, copy changes, repetitive work", model: "sonnet", effort: "medium" },
  { id: "balanced", label: "Balanced", hint: "Everyday features and code review", model: "opus", effort: "medium" },
  { id: "deep", label: "Deep", hint: "Design, tricky debugging, big refactors", model: "opus", effort: "high" },
  { id: "max", label: "Max", hint: "The hardest problems — slow and costly", model: "opus", effort: "xhigh" },
];

const name = (p) => `${p.label} (${p.model} · ${p.effort})`;

// Presets applied here, by terminal address: { t17: "deep" }. Old addresses are dropped
// when a new one is saved, so the map stays small.
function loadApplied() {
  try { return JSON.parse(localStorage.getItem("applied") ?? "{}"); } catch { return {}; }
}

export default class ModelPresets extends View {
  init(_props, cx) {
    // The session the dialog acts on: the Claude agent that had focus when it opened.
    const term = focused()?.terminal ?? null;
    this.target = term && agents().find((a) => a.address === term && a.app === "claude-code") ? term : null;
    this.busy = false;
    this.message = null;
    this.handle = cx.focus_handle();
    this.handle.focus();
  }

  close() {
    closeOverlay(props().overlay);
  }

  agent() {
    return this.target ? agents().find((a) => a.address === this.target) ?? null : null;
  }

  newSession(p) {
    this.close();
    run("tab.new", { argv: ["claude", "--model", p.model, "--effort", p.effort] });
  }

  apply(p, cx) {
    const a = this.agent();
    if (!a || this.busy) return;
    if (a.status === "working") { this.message = "It's working. You can change it once it has answered."; cx.notify(); return; }
    if (a.status === "blocked") { this.message = "It's waiting for you. Answer it first, then change it."; cx.notify(); return; }
    this.busy = true;
    this.message = null;
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        for (const line of [`/model ${p.model}`, `/effort ${p.effort}`]) {
          const r = await hc(["send", "--if", "idle", a.address, line]);
          if (r.code !== 0) throw new Error((r.stderr || r.stdout).trim().split("\n").pop() || `hc send exited with ${r.code}`);
        }
        const applied = loadApplied();
        const live = new Set(agents().map((x) => x.address));
        for (const k of Object.keys(applied)) if (!live.has(k)) delete applied[k];
        applied[a.address] = p.id;
        try { localStorage.setItem("applied", JSON.stringify(applied)); } catch {}
        notify({ title: "Model changed", body: `${a.tab_name || a.title || a.address} → ${name(p)}`, level: "success", timeout: 3000 });
        this.close();
      } catch (e) {
        this.message = `Couldn't change it: ${String(e?.message ?? e)}`;
        this.busy = false;
        cx.notify();
      }
    });
  }

  pick(p, cx) {
    if (this.agent()) this.apply(p, cx);
    else this.newSession(p);
  }

  render() {
    const t = theme();
    const a = this.agent();
    const current = a ? loadApplied()[a.address] : null;
    const stop = (_e, cx) => cx.stop_propagation();

    const button = (id, label, primary, enabled, onClick) =>
      div().id(id).h(26).px(10).flex_none().flex().items_center().rounded(6).text_size(12)
        .border(1).border_color(primary ? t.solid : t.input)
        .bg(primary ? t.solid : t.raised).text_color(primary ? t.solid_foreground : t.foreground)
        .when(!enabled, (el) => el.opacity(0.4))
        .when(enabled, (el) => el.cursor_pointer().hover((s) => s.opacity(0.85))
          .on_mouse_down("left", stop)
          .on_click((_e, cx) => { cx.stop_propagation(); onClick(cx); }))
        .child(label);

    const row = (p, n) => {
      const on = current === p.id;
      return h_flex().id(`preset-${p.id}`).px(10).py(8).gap(10).items_center().rounded(8)
        .border(1).border_color(on ? t.accent : t.border).bg(on ? t.selected : t.surface)
        .child(div().flex_none().w(20).text_size(11).text_color(t.dim).child(String(n + 1)))
        .child(
          v_flex().flex_1().min_w(0).gap(2)
            .child(h_flex().gap(6).items_center()
              .child(div().text_size(13).font_medium().text_color(t.foreground).child(p.label))
              .child(div().text_size(11).text_color(t.dim).child(`${p.model} · ${p.effort}`))
              .when(on, (el) => el.child(div().text_size(11).text_color(t.accent).child("✓ Current"))))
            .child(div().truncate().text_size(11.5).text_color(t.muted).child(p.hint)),
        )
        .child(button(`apply-${p.id}`, "Apply", Boolean(a), Boolean(a) && !this.busy, (cx) => this.apply(p, cx)))
        .child(button(`new-${p.id}`, "New session", !a, true, () => this.newSession(p)));
    };

    const target = a
      ? `Applies to: ${a.tab_name || a.title || a.address} (${a.space_name}) · ${a.status === "working" ? "working" : a.status === "blocked" ? "needs you" : "idle"}`
      : "Open this from a Claude session's tab to apply a preset to that session.";

    return v_flex().id("presets").track_focus(this.handle)
      .on_key_down((e, cx) => {
        const i = Number(e.key) - 1;
        if (e.key === "escape") this.close();
        else if (i >= 0 && i < PRESETS.length && !e.modifiers?.control && !e.modifiers?.platform) this.pick(PRESETS[i], cx);
        else return;
        cx.stop_propagation();
      })
      .size_full().min_h(0).p(16).gap(10).bg(t.popover).text_size(13)
      .child(h_flex().items_center()
        .child(div().flex_1().text_size(15).font_semibold().text_color(t.foreground).child("Model presets"))
        .child(div().text_size(11).text_color(t.dim).child("1–4 · Esc")))
      .child(div().text_size(11.5).text_color(a ? t.muted : t.dim).child(target))
      .child(v_flex().gap(6).children(PRESETS.map(row)))
      .child(div().text_size(11).text_color(this.message ? t.blocked : t.dim)
        .child(this.message ?? (this.busy ? "Sending…" : "Apply types /model and /effort into that session. New session opens a tab in this space.")));
  }
}
