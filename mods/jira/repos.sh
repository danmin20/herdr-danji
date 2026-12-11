#!/bin/bash
# Lists the git repos a Jira issue might live in, for the jira mod's + button.
# Usage: repos.sh <folder>...   (the folders this computer's spaces work in)
#
# For a folder in a repo: "open<TAB>main checkout", then every main checkout beside it (the
# parent folder's children with a .git folder) as "near<TAB>path". For a folder in no repo (a
# space at ~/Workspace/personal): the main checkouts inside it, one level down, as "near".
# Worktrees (a .git file, not a folder) are left out. Lines may repeat; the mod drops repeats.
set -u

for f in "$@"; do
  [ -d "$f" ] || continue
  main=$(git -C "$f" worktree list --porcelain 2>/dev/null | sed -n '1s/^worktree //p')
  if [ -n "$main" ]; then
    printf 'open\t%s\n' "$main"
    parent=$(dirname "$main")
  else
    parent=$f
  fi
  for d in "$parent"/*/; do
    [ -d "$d.git" ] && printf 'near\t%s\n' "${d%/}"
  done
done
exit 0
