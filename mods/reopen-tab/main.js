// Cmd+Shift+T (keys.json "mod.open:reopen-tab"): opens the most recently closed tab again, like a browser.
// Pressed again, it goes one closed tab further back.
// herdr-core keeps finished terminals with their labels (herdr.space, herdr.tab, where) and last folder, so
// the closed tab is read from there; nothing has to watch tabs while they live. A closed terminal's process is
// gone, so it starts again instead: a Claude session resumes from the claude.session label that
// claude-session-label.sh (a Claude Code hook) puts on its terminal, an agent Herdr started runs again
// (`claude attach <id>` finds its background session), anything else becomes a shell in the same folder.
// Splits come back side by side, not in their old arrangement.
import { View, div } from "gpui-kit";
import { exec, hc, run, spaces, notify, closeOverlay, props, checking } from "herdr";

// Put on a closed terminal once its tab is reopened, so the next press goes further back.
const REOPENED = "herdr.reopened";
// How Herdr starts an agent so its shell stays after it exits: <shell> -lic WRAPPER <shell> <agent...>.
const WRAPPER = '"$@"; exec "$0" -li';

async function hcJson(args) {
  const r = await hc([...args, "--json"]);
  if (r.code !== 0) throw new Error((r.stderr || r.stdout).trim() || `hc ${args.join(" ")} failed`);
  return JSON.parse(r.stdout);
}

// Claude writes no transcript for a session nobody typed in, and `--resume` on it only prints
// "No conversation found": such a tab gets a new Claude instead.
async function hasTranscript(session) {
  const r = await exec("/bin/sh", ["-c", 'for f in "$HOME"/.claude/projects/*/"$1".jsonl; do [ -e "$f" ] && exit 0; done; exit 1', "sh", session]);
  return r.code === 0;
}

async function relaunch(t) {
  const session = t.labels?.["claude.session"];
  if (session) {
    const folder = t.labels["claude.cwd"] || t.cwd;
    return { argv: (await hasTranscript(session)) ? ["claude", "--resume", session] : ["claude"], folder };
  }
  const a = t.argv ?? [];
  if (a[1] === "-lic" && a[2] === WRAPPER && a.length > 4) return { argv: a.slice(4), folder: t.cwd };
  return { folder: t.cwd };
}

// The tab whose last terminal finished most recently, among tabs that are gone and not reopened yet.
async function lastClosedTab() {
  const open = new Set(spaces().flatMap((s) => s.tabs.map((t) => t.id)));
  const finished = (await hcJson(["ls", "--all"])).terminals.filter((t) => t.state === "finished");
  const details = await Promise.all(finished.map((t) => hcJson(["get", t.address]).catch(() => null)));
  const tabs = new Map();
  for (const t of details) {
    const tab = t?.labels?.["herdr.tab"];
    if (!tab || t.parent || open.has(tab) || t.labels[REOPENED]) continue;
    if (!tabs.has(tab)) tabs.set(tab, { space: t.labels["herdr.space"], where: t.labels.where ?? "", closed: 0, terminals: [] });
    const entry = tabs.get(tab);
    entry.terminals.push(t);
    entry.closed = Math.max(entry.closed, t.finished_ms ?? 0);
  }
  const last = [...tabs.values()].sort((x, y) => y.closed - x.closed)[0];
  last?.terminals.sort((x, y) => (x.created_ms ?? 0) - (y.created_ms ?? 0));
  return last ?? null;
}

// `where` is "<space> / <tab>"; a tab nobody named shows its number there and gets a new one.
function tabName(where) {
  const i = where.lastIndexOf(" / ");
  const name = i >= 0 ? where.slice(i + 3) : "";
  return name && !/^\d+$/.test(name) ? name : undefined;
}

async function reopen() {
  const tab = await lastClosedTab();
  if (!tab) {
    notify({ title: "No closed tab to reopen", level: "info", timeout: 3000 });
    return;
  }
  const [first, ...rest] = await Promise.all(tab.terminals.map(relaunch));
  const name = tabName(tab.where);
  if (spaces().some((s) => s.id === tab.space)) run("tab.new", { space: tab.space, name, ...first });
  else run("space.new", { ...first });
  for (const pane of rest) run("terminal.open", { ...pane, place: "right" });
  await Promise.all(tab.terminals.map((t) => hc(["label", t.address, `${REOPENED}=1`])));
}

export default class ReopenTab extends View {
  init(_props, cx) {
    if (checking()) return;
    cx.spawn(async () => {
      try {
        await reopen();
      } catch (e) {
        notify({ title: "Couldn't reopen the closed tab", body: String(e?.message ?? e).slice(0, 200), level: "error" });
      } finally {
        closeOverlay(props().overlay);
      }
    });
  }

  render() {
    return div();
  }
}
