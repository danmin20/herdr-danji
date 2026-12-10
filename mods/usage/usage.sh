#!/bin/bash
# Prints Claude plan usage for the usage mod: the response body of GET /api/oauth/usage, then the
# HTTP status on the last line. Exits 3 (printing NO_TOKEN) when there is no Claude Code login.
#
# The OAuth token is Claude Code's own, from the macOS Keychain ("Claude Code-credentials", a JSON
# secret with claudeAiOauth.accessToken). It stays in this script: it reaches curl on stdin (-K -),
# never on a command line, and is never printed or written to a file.
set -uo pipefail

secret() {  # 5 seconds at most: the Keychain can hang behind a permission prompt
  /usr/bin/perl -e 'alarm 5; exec @ARGV' /usr/bin/security find-generic-password -s "Claude Code-credentials" "$@" -w 2>/dev/null
}
s="$(secret -a "$(id -un)")" || s=""
[ -n "$s" ] || { s="$(secret)" || s=""; }
token="$(printf '%s' "$s" | /usr/bin/plutil -extract claudeAiOauth.accessToken raw -o - - 2>/dev/null)" || token=""
unset s
if [ -z "$token" ]; then
  echo "NO_TOKEN"
  exit 3
fi

printf 'header = "Authorization: Bearer %s"\n' "$token" |
  /usr/bin/curl -sS --max-time 10 -K - \
    -H 'anthropic-beta: oauth-2025-04-20' -H 'Accept: application/json' \
    -w '\n%{http_code}' \
    https://api.anthropic.com/api/oauth/usage
