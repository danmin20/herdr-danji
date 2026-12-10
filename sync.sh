#!/bin/sh
# 이 저장소의 모드를 Herdr 홈(실제로 돌아가는 곳)에서 저장소로 가져옵니다.
# Herdr에서 고친 뒤 실행하고 커밋하세요. 에디터용 타입 파일과 실행 중에 생기는 파일,
# 비서 얼굴 편집(face.json)과 고른 기본 얼굴(look.json)은 빼고 가져옵니다.
set -eu
src="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
here="$(cd "$(dirname "$0")" && pwd)"
MODS="assistant quickbar usage github-prs jira model-presets face-editor new-tab danji"
for m in $MODS; do
  rsync -a --delete \
    --exclude '*.d.ts' --exclude jsconfig.json --exclude __pycache__ --exclude .DS_Store --exclude .input.json --exclude .draft.json \
    --exclude sprites/face.json --exclude sprites/look.json \
    "$src/mods/$m/" "$here/mods/$m/"
done
echo "synced from $src"
