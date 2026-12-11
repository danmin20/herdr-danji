#!/bin/bash
# Finds or makes the git worktree for one Jira issue, for the jira mod's + button.
# Usage: ticket.sh <a folder in the repo> <KEY> <bug|other> <worktrees root>
#
# 1. A checkout already on a branch with the key in its name (ABC-12 matches feat/ABC-12 and
#    fix/ABC-12-login, not ABC-123): that one, as it is.
# 2. Else a branch with the key, local or on origin (the most recently committed): checked out
#    in a new worktree at <root>/<repo>/<branch as a folder name>.
# 3. Else a new branch, fix/<KEY> for bugs and feat/<KEY> otherwise, from origin's default
#    branch, with no upstream (so a push never goes to the default branch).
#
# Last line: OK<TAB>path<TAB>branch<TAB>existing|checkout|new<TAB>base, or ERR<TAB>message.
set -u

dir=$1 key=$2 kind=$3 root=$4

fail() { printf 'ERR\t%s\n' "$1"; exit 0; }
last() { printf '%s' "$1" | grep -v '^[[:space:]]*$' | tail -n 1; }

git -C "$dir" rev-parse --git-dir >/dev/null 2>&1 || fail "This space isn't in a git repo. Show a space in the issue's repo first."
main=$(git -C "$dir" worktree list --porcelain 2>/dev/null | sed -n '1s/^worktree //p')
[ -n "$main" ] || fail "Couldn't find the repo's main checkout."
repo=$(basename "$main")

shopt -s nocasematch
re="(^|[^A-Za-z0-9])${key}([^0-9]|\$)"

# 1. A checkout already on a branch for this key (the main checkout comes first).
while IFS=$'\t' read -r path branch; do
  if [[ $branch =~ $re ]]; then
    printf 'OK\t%s\t%s\texisting\t\n' "$path" "$branch"
    exit 0
  fi
done < <(git -C "$main" worktree list --porcelain | awk 'BEGIN { RS = ""; FS = "\n" } {
  p = ""; b = ""; dead = 0
  for (i = 1; i <= NF; i++) {
    if ($i ~ /^worktree /) p = substr($i, 10)
    else if ($i ~ /^branch /) b = substr($i, 8)
    else if ($i ~ /^prunable/) dead = 1
  }
  sub(/^refs\/heads\//, "", b)
  if (!dead && b != "") print p "\t" b
}')

# Fresh remote branches and default branch. Without the network, go on with what is here.
has_origin=0
if git -C "$main" remote get-url origin >/dev/null 2>&1; then
  has_origin=1
  git -C "$main" fetch --quiet --prune origin >/dev/null 2>&1
fi

folder() { printf '%s' "$1" | sed -E 's/[^[:alnum:]._-]+/-/g; s/^-+//; s/-+$//'; }

# Sets $path to the new checkout of <branch>: git worktree add [options] <path> <start>.
add() { # <branch> <start> [options...]
  local branch=$1 start=$2; shift 2
  path="$root/$repo/$(folder "$branch")"
  [ -e "$path" ] && fail "$path already exists but isn't a checkout of $branch."
  mkdir -p "$root/$repo" || fail "Couldn't make $root/$repo."
  local out
  out=$(git -C "$main" worktree add "$@" "$path" "$start" 2>&1 >/dev/null) || fail "git worktree add: $(last "$out")"
}

# 2. A branch with the key, local or on origin.
name=
while read -r ref; do
  case $ref in
    refs/heads/*) n=${ref#refs/heads/} ;;
    refs/remotes/origin/*) n=${ref#refs/remotes/origin/} ;;
    *) continue ;;
  esac
  [ "$n" = HEAD ] && continue
  [[ $n =~ $re ]] && { name=$n; break; }
done < <(git -C "$main" for-each-ref --sort=-committerdate --format='%(refname)' refs/heads refs/remotes/origin)
if [ -n "$name" ]; then
  if git -C "$main" show-ref --verify --quiet "refs/heads/$name"; then
    add "$name" "$name"
  else
    add "$name" "origin/$name" --track -b "$name"
  fi
  printf 'OK\t%s\t%s\tcheckout\t\n' "$path" "$name"
  exit 0
fi

# 3. A new branch from origin's default branch.
[ "$has_origin" = 1 ] || fail "The repo has no origin remote to start a branch from."
base=$(git -C "$main" symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null)
if [ -z "$base" ]; then
  git -C "$main" remote set-head origin --auto >/dev/null 2>&1
  base=$(git -C "$main" symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null)
fi
if [ -z "$base" ]; then
  for b in origin/main origin/master origin/develop; do
    git -C "$main" show-ref --verify --quiet "refs/remotes/$b" && { base=$b; break; }
  done
fi
[ -n "$base" ] || fail "Couldn't find origin's default branch."

if [ "$kind" = bug ]; then name="fix/$key"; else name="feat/$key"; fi
add "$name" "$base" --no-track -b "$name"
printf 'OK\t%s\t%s\tnew\t%s\n' "$path" "$name" "$base"
