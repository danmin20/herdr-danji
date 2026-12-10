#!/bin/sh
# Claude Code's status line command (~/.claude/settings.json "statusLine"), for Herdr:
# it keeps what Claude Code reports about a session (its model and effort among it)
# where the quickbar mod reads it: by session id, and by Herdr terminal when the session
# runs in one. It prints nothing, so Claude Code shows no status line.
dir="$HOME/.local/state/herdr-claude"
mkdir -p "$dir"
tmp="$dir/.$$.tmp"
cat > "$tmp" || exit 0
id=$(sed -n 's/^{"session_id":"\([0-9a-f-]*\)".*/\1/p' "$tmp" | head -n 1)
[ -n "$id" ] && cp "$tmp" "$dir/session-$id.json"
if [ -n "$HC_TERMINAL_ID" ]; then mv "$tmp" "$dir/$HC_TERMINAL_ID.json"; else rm -f "$tmp"; fi
