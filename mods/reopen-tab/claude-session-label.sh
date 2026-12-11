#!/bin/sh
# Claude Code SessionStart/SessionEnd hook (~/.claude/settings.json). Tags the Herdr terminal that runs an
# interactive Claude session with the session id and folder, so reopen-tab (Cmd+Shift+T) can
# `claude --resume` it after the tab is closed.
# It has to happen while the session lives: once the terminal is gone, nothing maps it to a session.
[ -n "$HC_TERMINAL_ID" ] || exit 0
HC="$HOME/.local/bin/herdr-core"
[ -x "$HC" ] || exit 0

input=$(cat)
field() { printf '%s' "$input" | /usr/bin/jq -r ".$1 // empty"; }

# A `claude -p` started from inside a session inherits HC_TERMINAL_ID; only the outermost claude
# in the terminal may label it, or a helper run would replace the session the tab really shows.
claudes=0
pid=$$
while [ "${pid:-1}" -gt 1 ]; do
  comm=$(ps -o comm= -p "$pid" 2>/dev/null) || break
  case "${comm##*/}" in
    claude) claudes=$((claudes + 1)) ;;
    herdr-core) break ;;
  esac
  pid=$(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' ')
done
[ "$claudes" -eq 1 ] || exit 0

case "$(field hook_event_name)" in
  SessionStart)
    sid=$(field session_id)
    [ -n "$sid" ] && "$HC" label "$HC_TERMINAL_ID" "claude.session=$sid" "claude.cwd=$(field cwd)" >/dev/null
    ;;
  SessionEnd)
    # Closing the tab also ends the session (reason "other"); only a deliberate quit leaves the tab without Claude.
    case "$(field reason)" in
      prompt_input_exit|logout) "$HC" label "$HC_TERMINAL_ID" claude.session= claude.cwd= >/dev/null ;;
    esac
    ;;
esac
exit 0
