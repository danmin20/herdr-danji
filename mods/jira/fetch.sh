#!/bin/bash
# Prints my Jira issues for the jira mod: line 1 the site host, then the response body, then
# the HTTP status on the last line. $1 is the JSON body for POST /rest/api/3/search/jql.
#
# Credentials: JIRA_HOST / JIRA_EMAIL / JIRA_API_TOKEN, exported in ~/.zshrc. A window opened
# from the Dock may not carry them, so missing ones are read from an interactive zsh.
# The token reaches curl on stdin (-K -), never on a command line.
set -uo pipefail

if [ -z "${JIRA_HOST:-}" ] || [ -z "${JIRA_EMAIL:-}" ] || [ -z "${JIRA_API_TOKEN:-}" ]; then
  eval "$(zsh -ic 'typeset -p JIRA_HOST JIRA_EMAIL JIRA_API_TOKEN' 2>/dev/null </dev/null |
    grep -E '^(export|typeset -x) JIRA_(HOST|EMAIL|API_TOKEN)=')" 2>/dev/null
fi

host="${JIRA_HOST:-}"
host="${host#https://}"; host="${host#http://}"; host="${host%%/*}"
if [ -z "$host" ] || [ -z "${JIRA_EMAIL:-}" ] || [ -z "${JIRA_API_TOKEN:-}" ]; then
  echo "NO_CONFIG"
  exit 3
fi

echo "$host"
printf 'user = "%s:%s"\n' "$JIRA_EMAIL" "$JIRA_API_TOKEN" |
  curl -sS --max-time 25 -K - -X POST \
    -H 'Accept: application/json' -H 'Content-Type: application/json' \
    --data-binary "$1" -w '\n%{http_code}' \
    "https://$host/rest/api/3/search/jql"
