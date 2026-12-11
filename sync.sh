#!/bin/sh
# Herdr 홈(실제로 돌아가는 곳)의 모드를 두 저장소로 가져옵니다.
#   - 이 저장소(herdr-layout-danji): 레이아웃에 쓰는 모드 전부
#   - 모드 저장소(herdr-mod-danji): danji, assistant, face-editor
#     기본 위치는 이 저장소 옆 폴더이고, MOD_REPO로 바꿀 수 있습니다. 없으면 건너뜁니다.
#
#   ./sync.sh                  가져오기만 하고, 두 저장소에서 바뀐 파일을 보여 줌
#   ./sync.sh -m "메시지"      가져온 뒤 두 저장소 모두 같은 메시지로 커밋하고 푸시
#
# 에디터용 타입 파일, 실행 중에 생기는 파일, 비서 얼굴 편집(face.json)과 고른 기본 얼굴(look.json)은
# 빼고 가져옵니다. 커밋 작성자는 GitHub noreply 주소이고, 푸터에 AI-Use와 Co-Authored-By를 붙입니다.
set -eu
src="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
here="$(cd "$(dirname "$0")" && pwd)"
mod_repo="${MOD_REPO:-$(dirname "$here")/herdr-mod-danji}"
MODS="assistant quickbar usage github-prs jira model-presets face-editor new-tab reopen-tab danji danji-tabs"
SHARED="danji assistant face-editor"

msg=""
while [ $# -gt 0 ]; do
  case "$1" in
    -m) msg="${2:?-m 다음에 커밋 메시지를 주세요}"; shift 2 ;;
    -h|--help) sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "알 수 없는 옵션: $1 (--help)" >&2; exit 2 ;;
  esac
done

copy() {
  rsync -a --delete \
    --exclude '*.d.ts' --exclude jsconfig.json --exclude __pycache__ --exclude .DS_Store --exclude .input.json --exclude .draft.json \
    --exclude sprites/face.json --exclude sprites/look.json \
    "$1/" "$2/"
}

for m in $MODS; do copy "$src/mods/$m" "$here/mods/$m"; done
echo "가져옴: $src -> $here"
repos="$here"
if [ -d "$mod_repo/.git" ]; then
  for m in $SHARED; do copy "$here/mods/$m" "$mod_repo/mods/$m"; done
  echo "가져옴: $here -> $mod_repo ($SHARED)"
  repos="$repos $mod_repo"
else
  echo "모드 저장소가 없어서 건너뜀: $mod_repo"
fi

for r in $repos; do
  echo
  echo "== $(basename "$r")"
  if [ -z "$(git -C "$r" status --porcelain)" ]; then echo "바뀐 것 없음"; continue; fi
  git -C "$r" status --short
  [ -n "$msg" ] || continue
  git -C "$r" add -A
  GIT_AUTHOR_NAME=danmin20 GIT_AUTHOR_EMAIL=50590192+danmin20@users.noreply.github.com \
  GIT_COMMITTER_NAME=danmin20 GIT_COMMITTER_EMAIL=50590192+danmin20@users.noreply.github.com \
    git -C "$r" commit -q -m "$msg" -m "AI-Use: yes
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  git -C "$r" push -q
  echo "커밋하고 푸시함: $(git -C "$r" log --oneline -1)"
done
