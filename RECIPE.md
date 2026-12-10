# Danji: a pixel apartment, a secretary and work panels

The **Danji** layout (`layouts/danji.json`): the shipped sidebar's top and agents parts around a
pixel apartment building (`danji`), the shipped tabs and pane header, a PR and a Jira panel on the
right, and a model bar in the status row. Below the building sections, the secretary and the panels.

## Danji, the building

- **Block** `danji` in the sidebar's `spaces` spot (any width; it scrolls when taller than its
  block). Top to bottom: a town chip and agent counts, the town scene (skyline, sky by the real
  sunrise and sunset of the town, season by the date, a road with cars), the building's roof, the
  secretary's office floor (`office.js`, a verbatim copy of the assistant's, registered in
  `assistant.hosts`), one floor per space with its name plate (spaces that need you first), folded
  empty floors, the lobby.
- **Towns and buildings**: seoul -> a Korean apartment with a recycling station by the door,
  countryside -> a Japanese minka, tokyo -> an orange mansion with vending machines and bikes by the
  door, newyork and lasvegas -> a brownstone, london -> a terrace.
- **Residents**: one per agent, drawn after its agent's mascot or icon (`KIND_OF` maps Herdr's agent
  keys; unknown agents get a plain character) in four variants (plain, bow, scarf, glasses) and four
  states: at the desk (working, monitor lit), a red "!" (needs you), arms up with confetti (done),
  asleep in bed (idle). Clicking one focuses its pane.
- **Commands** (`danji.`): `menu`, `next-town`, `next-sky`, `next-season`, `toggle-empty`,
  `set-town-<key>`, `set-sky-<auto|day|sunset|night>`, `set-season-<auto|spring|summer|autumn|winter>`.
  Choices live in the mod's localStorage.
- **Art** from `mods/danji/tools/`: `towns.py` (town parts as icons/town-*.svg and towns.js),
  `building.py` (art/), `residents.py` (sprites/ and residents.js). Run them after editing.

# Secretary and work panels

An always-on Claude Code session drawn as a pixel secretary in a small office with a bed, a desk and a
dining table: click the secretary to talk, click the bed, desk or table and it sleeps, works or eats
there. Its notes, outfits and care meters are on a card (the palette, or right-click the floating
character).
With it come a GitHub PR panel, a Jira panel, a bar to change the focused Claude session's model and
effort, and a model-presets dialog. The UI is in English; the secretary itself talks as its
CLAUDE.md says (the shipped one: Korean).

![Secretary and work panels](preview.png)

## What you see

- **Office block** (`assistant`, props `{room: true}`, about 112px tall, any width): a white name
  plate (`Secretary · Idle`, `· Working`, `· Needs you`, `· Asleep`, `· Off`, plus `· N new` for unread
  notes) over the office picture (116x40 art cells, at most 2px a cell, centered; a 2px `#b8c2cf`
  frame): a sage wall with a cream chair rail, a window with curtains and a plant on the sill, a bed seen
  from the front, a bookshelf, a round wall clock whose hands show the time, a desk with a monitor and a
  blue chair on a rug, a landscape painting, a dining table with a white cloth, a plate, a glass and
  flowers, a pendant lamp, a wooden floor. Wall and floor run on to both sides.
- **The secretary** (24x18 cells): a round apricot head (`#F2B48C`, no hair), clear glasses with thin
  dark frames, blush, a clipboard, two legs and shoes. Outfits: suit (navy, red tie), hoodie (gray),
  cardigan (beige, blue ribbon), tee (green, jeans), pajamas (light blue). Poses: idle, working (eyes
  on the clipboard, a pen), blocked (hand up, open mouth, red `!`), eat (hand at the mouth), sleep (from the front, a nightcap,
  eyes closed behind the glasses, drawn down to the chest).
- **Without an office block**, the secretary is a frameless 52x42 character the person drags
  anywhere in the window.
- **Chat**: a 640x540 frameless window beside the office or the character: a 30px bar (sprite, Secretary,
  status, Briefing, Check now, ×) over the session's terminal.
- **Card**: a 320px popup beside it: status, the recent notes in full, Care (meters Fullness, Energy,
  Mood; Food: Rice / Coffee / Snack with icons; Outfit: five swatches and the current outfit's name;
  Pat; Sleep or Wake up), then Turn off / Briefing / Check now / Chat.
- **github-prs** (block id `prs`): my open PRs (up to 40) then those merged lately (up to 15), with
  CI and review state and up to two Jira key chips.
- **jira** (block id `jira`): my unfinished issues, grouped by status, by epic or not at all; status,
  type, priority and the PRs github-prs found for each key.
- **quickbar** (props `{bare: true}`, 380px in a 28px row): the focused Claude session's model
  (Opus, Sonnet, Haiku, Fable) and effort (low, medium, high, xhigh), each opening a list, then
  Presets, Worktrees (only with a worktree-cleanup mod installed), PR, Jira.
- **model-presets**: a 460x384 dialog with Quick (sonnet·medium), Balanced (opus·medium),
  Deep (opus·high), Max (opus·xhigh). No emoji anywhere.
- **new-tab**: a 260px-wide dialog as tall as its rows: "New tab" over one row per coding agent
  installed on the active space's machine (Herdr's `knownAgents()`, those with `installed`; Claude Code
  and Codex first, then Herdr's order), each with its icon and name, then Terminal. Each row shows its
  keys on the right (`1 · C`, `2 · K`, `3 · T`).
- **face-editor**: a 640x510 dialog, "Secretary face": the secretary at 15px a cell with a faint grid
  (rows 0–9, the head, can be painted; the body below is dimmed), tabs All poses / Idle / Working /
  Needs you / Eating / Asleep with the count of edited cells, a color panel (the face's own six colors,
  ten more for hair, hats and eyes, Eraser), Undo, Reset layer, and a strip of all five poses as they
  will look. Revert, Close, Save at the bottom.

## How it behaves

- **Session**: a herdr-core terminal named `assistant` (`hc run --bg --keep`) in
  `~/.config/herdr-app/assistant`, running `claude --model sonnet --effort medium` (`--continue` once
  a conversation exists), outside any tab, so it outlives the window. Its first start copies
  `CLAUDE.md`, `say` and `.claude/settings.json` from `mods/assistant/home/` where missing. It answers
  through `./say` (notes in `~/.local/state/herdr-assistant/notes.jsonl`), shown as toasts. Only while
  it is idle, the mod sends the session `[자동] 아침 브리핑` (morning briefing; weekdays, once from 09:00 until 18:00), `[자동] 업무
  확인` (work check; weekdays 09:00–19:00, every 30 min) and `[자동] 세션 알림` (session alert: another agent done or blocked,
  batched, at most once a minute).
- **Office**: office.svg (116x40 cells) has the bed (x 5–30), the desk with its monitor (x 38–76) and
  the dining table (x 80–114). The secretary stands at the desk (36,19); eats sitting behind the table
  (84,17; table.svg drawn over it at (80,30), the food on the plate at (105,22)); sleeps in the bed with
  its head on the pillow (the sleep pose at (6,19), quilt.svg over it at (5,31), breathing slowly). It
  slides between them over 900 ms. The clock's hands are drawn from the time, redrawn each minute. Clicks: bed → sleep or wake up; desk → works there for 6 s (`pet.focus`); table →
  eats what it needs most (fullness < 60 rice, else energy < 60 coffee, else a snack); the secretary
  or anywhere else → the chat (or start it when it's off). No right-click in the office. Each
  furniture hit area stops the click from reaching the office's own (the chat).
- **Character** (no office in the layout): click opens the chat; right-click opens the card.
- The monitor glows blue while working (or the desk spell), red when blocked; a dot by the secretary
  marks unread notes (red for a warning). Working bobs fast, idle breathes slowly.
- **Care** (shared `assistant.pet`): fullness, energy and mood (0–100) wear down from the saved time:
  awake −10/h and −7/h, asleep −4/h and +25/h; mood −1/h, or −6/h for each of fullness < 30 and
  energy < 25. Hungry: a rice bubble over its head; tired: a rising `z`. Rice +45/+5/+8, Coffee +5/+25/+5,
  Snack +20/+5/+15 (fullness/energy/mood); fuller than 90 costs 5 mood instead. Eating lasts 6 s (food
  in hand, fast bob, hearts). Pat: +10 mood and hearts for 3 s; a new outfit +3 mood. Sleep: it walks
  to the bed and lies down under the blanket, the office dims and `z` `Z` float up; opening the chat or
  a blocked session wakes it. Food, pat and sleep close the card; outfit swatches keep it open.
- **Palette**: Secretary: chat, notes and care, morning briefing, check now, give rice / coffee /
  a snack, pat, sleep / wake up, go to bed / get up, work at the desk, eat at the table; Show or hide the PR panel, Show or hide the Jira panel
  (`layout.toggle` on `prs`, `jira`); Model presets and a "New Claude session: …" entry per preset.
  Their search words keep Korean too.
- Windows close on a press outside them.
- **github-prs**: refreshes every 2 minutes while visible; a row opens the PR, a Jira chip opens
  `https://<jira.host>/browse/<KEY>`, → jumps to the space whose folder is that repo; toasts when an
  open PR's CI or review decision changes. Publishes `prs.jira`.
- **jira**: refreshes every 5 minutes while visible; a row opens the issue, its key chip copies the
  link, + opens a Claude tab named after the key; toasts on a newly assigned issue. Publishes
  `jira.host`.
- **quickbar** types `/model` and `/effort` into the focused session only while it is idle; a button
  for a mod that isn't installed is hidden.
- **model-presets**: 1–4 apply a preset to the session that had focus (only while idle), Esc closes.
- **new-tab** (keys.json `"cmd-t": "mod.open:new-tab"`, `"cmd-shift-t": "tab.new"`): 1–9 or a row's
  letter (T = Terminal; an agent's first letter when no other row has it) opens it, Up/Down and Enter
  too, Esc closes. An agent's tab runs its `run` argv (`tab.new` with `argv`), Terminal a plain tab.
  The list shows at once from the shipped new-menu's cache (shared `new-menu.agents`), Claude Code
  before the first check, and is refreshed in the background. The highlight starts on the last choice
  (shared `new-tab.last`).
- **face-editor** (palette: Secretary: edit face): left-click paints, left-drag paints a line,
  right-click picks a cell's color. "All poses" paints the four awake poses (not Asleep); a pose's own
  tab paints that pose only and wins over "All poses". Painting a cell back to its color stores
  nothing. Cmd-Z undoes a stroke, Cmd-S saves, Esc closes. Unsaved edits are kept in a hidden
  `.draft.json` and restored on the next open. Save writes `mods/assistant/sprites/face.json`
  (`{"all": {"x,y": "#RRGGBB" | ""}, "idle": {...}, ...}`, "" erases) and runs `python3 secretary.py`;
  Herdr picks up the redrawn SVGs by itself.

## Built from

- **assistant**, one mod, five copies told apart by `props()` read in `init`: none = the engine (a
  floating block, renders an empty `div()`; session, timers, `nextCommand()` commands chat, card,
  brief, check, start, stop, feed-rice/coffee/snack, pat, sleep, bed, desk, table); `{room: true}` =
  the office block (`office.js`: `officeView({ u, live, status, pet, unread, now, on: { bed, desk,
  table, person } })`, importing nothing from herdr, so another mod can keep a verbatim copy); `{character: true}` = the kept frameless window `assistant-character`; `{bar: true}`
  = the chat bar; `{card: true}` = the card. `pet.js` keeps the care state. Shared keys:
  `assistant.chat`, `assistant.seen`, `assistant.stopped`, `assistant.unread`, `assistant.floor` (the
  office's rect in logical px), `assistant.pet`, `assistant.hosts` (names of other mods whose block
  draws the office with their own copy of office.js; the character stays hidden where one is shown).
- **Art** from `mods/assistant/sprites/`: `secretary.py` (secretary-<outfit>-<pose>.svg from text
  grids, then the face edits in `face.json` on top; also writes `secretary.json`, the grids before
  edits, for the face editor), `room.py` (office.svg, quilt.svg 26x6, table.svg 35x9), `care.py`
  (food-rice/coffee/snack.svg 8x8, heart.svg 7x6). Every SVG has width/height 8x its viewBox and `shape-rendering="crispEdges"`.
- **Programs**: `claude`, `hc`, `gh`, `curl` through `mods/jira/fetch.sh` (`JIRA_HOST`,
  `JIRA_EMAIL`, `JIRA_API_TOKEN` from `~/.zshrc`; the token on curl's stdin), and
  `mods/quickbar/claude-status.sh` as Claude Code's `statusLine` command (writes
  `~/.local/state/herdr-claude/<terminal>.json`).

## Watch out

- `init`'s first argument did not carry a window's props: read `props()`.
- `pane.focus` can't reach a terminal inside a window overlay ("no such pane").
- `nextCommand()` gives only the command's name, so each food is its own command.
- An SVG with anything after `</svg>` (even a literal `\n`) silently fails to draw.
- Herdr renders an SVG crisp only when its width/height are 8x the viewBox.
- The office's rect is saved when the pointer moves over it; before that the chat opens near the
  sidebar's top.
- The PR and Jira blocks need the ids `prs` and `jira` for the toggles.

## Done when

- `herdr-app check` passes for every mod.
- The office block shows the bed, the desk and the table and `Secretary · Idle`; a click on the
  secretary opens the chat beside it.
- `herdr-app do assistant.table` walks it to the table to eat with hearts for 6 s;
  `herdr-app do assistant.desk` shows `Secretary · Working` at the desk for 6 s;
  `herdr-app do assistant.bed` puts it to bed in the dimmed office; again wakes it.
- Without an office block, the floating character appears and opens the same chat.
- The PR and Jira panels list your items; a Jira chip in the PR panel opens the issue.
- The face editor opens from the palette; painting the hair and saving shows it on the secretary in
  the office within a second; deleting `face.json` and running `python3 secretary.py` brings the
  plain face back.
