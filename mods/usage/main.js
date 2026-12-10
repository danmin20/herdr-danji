// Claude plan usage meter for the bottom bar, beside the quickbar: the 5-hour and weekly limits
// as small bars with the percent used and when each resets. Click (or the palette's
// "Claude usage: refresh") to refresh now, at most once a minute; otherwise once on start,
// then every 15 minutes. A failed refresh keeps the last numbers.
//
// Data: usage.sh (Claude Code's OAuth token from the Keychain, GET /api/oauth/usage). The token
// never comes into this mod. The numbers are shared as "usage.claude" for other mods:
//   { fiveHour: { pct, resetsAt }, sevenDay: { pct, resetsAt }, at }   (pct 0-100, times in ms)
import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { exec, theme, appHome, checking, shared, setShared, nextCommand, window } from "herdr";

const MOD = "usage";
const EVERY = 15 * 60000;
const COOLDOWN = 60000;
const RED = "#e8736b";
const AMBER = "#e6cb8c";
const GREEN = "#a3d0b1";

const level = (pct) => (pct >= 80 ? RED : pct >= 50 ? AMBER : GREEN);
const pad = (n) => String(n).padStart(2, "0");
const hm = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const md = (ms) => { const d = new Date(ms); return `${d.getMonth() + 1}/${d.getDate()}`; };

function limit(x) {
  const pct = Number(x?.utilization);
  if (!Number.isFinite(pct)) return null;
  const at = Date.parse(x?.resets_at ?? "");
  return { pct: Math.max(0, Math.min(100, Math.round(pct))), resetsAt: Number.isFinite(at) ? at : null };
}

export default class Usage extends View {
  init(_props, cx) {
    const last = shared("usage.claude");
    this.data = last && typeof last === "object" && (last.fiveHour || last.sevenDay) ? last : null;
    this.loading = false;
    this.limited = false;   // the last answer was HTTP 429
    this.failed = null;     // why the last refresh failed, when it did
    this.lastTry = 0;
    if (checking()) return;
    cx.spawn((cx) => this.refresh(cx));
    // Due every 15 minutes, checked each minute; not while the window is hidden (it catches up
    // when the window shows again).
    cx.timer.every(60000, (cx) => {
      if (window()?.visible !== false && Date.now() - this.lastTry >= EVERY) cx.spawn((cx) => this.refresh(cx));
    });
    cx.spawn(async (cx) => {
      for (;;) {
        const c = String((await nextCommand()) ?? "");
        if ((c.startsWith(`${MOD}.`) ? c.slice(MOD.length + 1) : c) === "refresh") this.refresh(cx, true);
      }
    });
  }

  async refresh(cx, byHand = false) {
    if (this.loading) return;
    if (byHand && Date.now() - this.lastTry < COOLDOWN) return;
    this.loading = true;
    this.lastTry = Date.now();
    cx.notify();
    try {
      const r = await exec("/bin/bash", [`${appHome()}/mods/${MOD}/usage.sh`], { timeout: 20000 });
      if (r.code === 3) throw new Error("No Claude Code login in the Keychain");
      const lines = r.stdout.trimEnd().split("\n");
      const status = Number(lines.pop());
      if (status === 429) { this.limited = true; this.failed = null; return; }
      if (r.code !== 0 || status !== 200) throw new Error(status ? `HTTP ${status}` : (r.stderr.trim().split("\n").pop() || `exit ${r.code}`));
      const d = JSON.parse(lines.join("\n"));
      const data = { fiveHour: limit(d.five_hour), sevenDay: limit(d.seven_day), at: Date.now() };
      if (!data.fiveHour && !data.sevenDay) throw new Error("No usage in the answer");
      this.data = data;
      this.limited = false;
      this.failed = null;
      setShared("usage.claude", data);
    } catch (e) {
      this.failed = String(e?.message ?? e).slice(0, 120);
    } finally {
      this.loading = false;
      cx.notify();
    }
  }

  render() {
    const t = theme();
    const d = this.data;
    const part = (id, tag, x, when) => {
      const color = x ? level(x.pct) : t.dim;
      return h_flex().id(id).gap(5).items_center().flex_none()
        .child(div().px(3).h(13).flex().items_center().rounded(3).border(1).border_color(color)
          .text_size(9).font_weight(600).text_color(color).child(tag))
        .child(div().w(44).h(5).rounded(3).bg(t.input ?? t.raised).overflow_hidden()
          .child(div().h_full().w(Math.round((x?.pct ?? 0) * 44 / 100)).rounded(3).bg(color)))
        .child(div().text_size(11).text_color(t.foreground).child(x ? `${x.pct}%` : "--"))
        .when(Boolean(x?.resetsAt), (el) => el.child(div().text_size(10).text_color(t.dim).child(`→ ${when(x.resetsAt)}`)));
    };
    const tip = d
      ? `Claude 5-hour limit ${d.fiveHour ? `${d.fiveHour.pct}%` : "--"}${d.fiveHour?.resetsAt ? ` (resets ${hm(d.fiveHour.resetsAt)})` : ""}`
        + ` · Weekly limit ${d.sevenDay ? `${d.sevenDay.pct}%` : "--"}${d.sevenDay?.resetsAt ? ` (resets ${md(d.sevenDay.resetsAt)})` : ""}`
        + `${this.limited ? " · Rate limited" : this.failed ? ` · Last refresh failed: ${this.failed}` : ""} · Click to refresh`
      : `Claude usage${this.failed ? `: ${this.failed}` : ""} · Click to refresh`;
    const pill = h_flex().id("usage-pill").h(20).px(7).gap(7).items_center().rounded(5).flex_none().cursor_pointer()
      .hover((s) => s.bg(t.hover)).tooltip(tip)
      .on_click((_e, cx) => { cx.spawn((cx) => this.refresh(cx, true)); })
      .when(this.loading, (el) => el.opacity(0.55));
    const body = !d
      ? [div().text_size(11).text_color(t.dim).child(this.loading ? "Claude usage…" : this.limited ? "Rate limited" : "Check")]
      : [
        part("u5h", "5h", d.fiveHour, hm),
        div().w(1).h(12).bg(t.border),
        part("u7d", "7d", d.sevenDay, md),
      ];
    return h_flex().id("usage").size_full().px(4).items_center()
      .bg(t.chrome).border_t(1).border_color(t.border)
      .child(pill.children(body)
        .when(Boolean(d) && this.limited, (el) => el.child(div().text_size(10).text_color(AMBER).child("Rate limited")))
        .child(div().text_size(12).text_color(this.failed ? t.blocked : t.dim).child("↻")));
  }
}
