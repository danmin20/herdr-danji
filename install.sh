#!/bin/sh
# 이 저장소의 모드와 레이아웃을 Herdr에 설치합니다(다시 실행하면 업데이트).
#
#   ./install.sh            설치
#   ./install.sh --switch   설치한 뒤 Danji 레이아웃으로 바꿈
#   ./install.sh --yes      단축키가 이미 다른 일에 쓰이고 있어도 묻지 않고 바꿈
#   ./install.sh --dry-run  무엇을 할지만 보여 줌
#
# 하는 일
#   1. mods/*를 ~/.config/herdr-app/mods/로 복사합니다. 같은 이름의 폴더가 있고 내용이 다르면 먼저
#      backups/에 옮겨 둡니다. 그 자리의 face.json(비서 얼굴 편집), look.json(비서 기본 얼굴)과
#      .draft.json은 그대로 둡니다.
#   2. layouts/danji.json과 미리보기를 layouts/에 복사합니다(다르면 마찬가지로 백업).
#   3. keys.json의 단축키(Cmd-T = 새 탭 선택 창, Cmd-Shift-T = 닫은 탭 다시 열기,
#      Cmd-Ctrl-[ / ] = 탭을 왼쪽/오른쪽으로 옮기기)를
#      내 keys.json에 더합니다. 이미 다른 일에 쓰이는 키는 물어보고 바꿉니다.
#   4. herdr-app check로 각 모드를 확인하고, 더 준비할 것을 알려 줍니다.
# Herdr를 한 번 이상 실행해서 ~/.config/herdr-app이 있어야 합니다. HERDR_APP_HOME으로 다른 곳을 줄 수 있습니다.
set -eu

here="$(cd "$(dirname "$0")" && pwd)"
home="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
LAYOUT=danji
switch=0; yes=0; dry=0
for a in "$@"; do
  case "$a" in
    --switch) switch=1 ;;
    --yes|-y) yes=1 ;;
    --dry-run|-n) dry=1 ;;
    -h|--help) sed -n '2,16p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "알 수 없는 옵션: $a (--help)" >&2; exit 2 ;;
  esac
done

if [ ! -d "$home" ]; then
  echo "$home 이 없습니다. Herdr를 한 번 실행한 뒤 다시 해 주세요." >&2
  exit 1
fi
command -v rsync >/dev/null || { echo "rsync가 필요합니다." >&2; exit 1; }

run() { if [ $dry = 1 ]; then echo "  (dry-run) $*"; else "$@"; fi; }
stamp="$(date +%Y%m%d-%H%M%S)"
backup="$home/backups/herdr-layout-danji-$stamp"
backed=0
keep() {  # keep <path relative to home>: move it into this run's backup folder
  run mkdir -p "$backup/$(dirname "$1")"
  run cp -R "$home/$1" "$backup/$1"
  backed=1
}

herdr=""
for c in "$(command -v herdr-app 2>/dev/null || true)" "$HOME/.local/bin/herdr-app" "/Applications/Herdr.app/Contents/MacOS/herdr-app"; do
  if [ -n "$c" ] && [ -x "$c" ]; then herdr="$c"; break; fi
done

echo "Herdr 홈: $home"

# 1. mods
echo "모드:"
for src in "$here"/mods/*/; do
  name="$(basename "$src")"
  dst="$home/mods/$name"
  set -- -a --exclude '*.d.ts' --exclude jsconfig.json --exclude __pycache__ --exclude .DS_Store --exclude .draft.json
  if [ -d "$dst" ]; then
    # 이미 받은 사람의 얼굴 편집(face.json)과 고른 기본 얼굴(look.json)은 덮어쓰지 않음
    [ -f "$dst/sprites/face.json" ] && set -- "$@" --exclude sprites/face.json
    [ -f "$dst/sprites/look.json" ] && set -- "$@" --exclude sprites/look.json
    if [ -z "$(rsync -n -i --delete "$@" "$src" "$dst/" | grep -v '^\.' || true)" ]; then
      echo "  $name: 이미 최신"
      continue
    fi
    keep "mods/$name"
    echo "  $name: 업데이트 (전 버전은 백업)"
  else
    echo "  $name: 새로 설치"
  fi
  run mkdir -p "$dst"
  run rsync "$@" --delete "$src" "$dst/"
done

# 고른 기본 얼굴(look.json)이나 얼굴 편집(face.json)이 있으면 비서 그림을 그것으로 다시 그림
# (위에서 복사한 그림은 기본 얼굴 그대로라서)
sprites="$home/mods/assistant/sprites"
if [ -f "$sprites/secretary.py" ] && { [ -f "$sprites/look.json" ] || [ -f "$sprites/face.json" ]; }; then
  if ! command -v python3 >/dev/null; then
    echo "  비서 그림: python3이 없어 다시 그리지 못했습니다."
  elif [ $dry = 1 ]; then
    echo "  (dry-run) cd $sprites && python3 secretary.py"
  elif (cd "$sprites" && python3 secretary.py >/dev/null 2>&1); then
    echo "  비서 그림: 고른 얼굴로 다시 그림"
  else
    echo "  비서 그림: 다시 그리기 실패 (cd $sprites && python3 secretary.py)"
  fi
fi

# 2. layout
echo "레이아웃:"
for f in "$LAYOUT.json" "$LAYOUT.svg"; do
  [ -f "$here/layouts/$f" ] || continue
  if [ -f "$home/layouts/$f" ]; then
    if cmp -s "$here/layouts/$f" "$home/layouts/$f"; then echo "  $f: 이미 최신"; continue; fi
    keep "layouts/$f"
    echo "  $f: 업데이트 (전 버전은 백업)"
  else
    echo "  $f: 새로 설치"
  fi
  run mkdir -p "$home/layouts"
  run cp "$here/layouts/$f" "$home/layouts/$f"
done

# 3. keys
if [ -f "$here/keys.json" ]; then
  echo "단축키:"
  if ! command -v python3 >/dev/null; then
    echo "  python3이 없어 단축키는 건너뜁니다. $here/keys.json의 내용을 $home/keys.json에 직접 더해 주세요."
  else
    python3 -I - "$here/keys.json" "$home/keys.json" "$yes" "$dry" "$backup" <<'PY' && [ -f "$backup/keys.json" ] && backed=1
import json, os, shutil, sys
src, dst, yes, dry, backup = sys.argv[1], sys.argv[2], sys.argv[3] == "1", sys.argv[4] == "1", sys.argv[5]
want = json.load(open(src))
have = json.load(open(dst)) if os.path.exists(dst) else {}
tty = None
try:
    tty = open("/dev/tty")
except OSError:
    pass
changed = False
for section, keys in want.items():
    cur = have.setdefault(section, {})
    for key, cmd in keys.items():
        old = cur.get(key)
        if old == cmd:
            print(f"  {key}: 이미 {cmd}")
            continue
        if old is not None and not yes:
            if tty is None:
                print(f"  {key}: 지금 {old}에 쓰고 있어 건너뜀 (--yes로 바꿈)")
                continue
            print(f"  {key}: 지금 {old}에 쓰고 있습니다. {cmd}로 바꿀까요? [y/N] ", end="", flush=True)
            if tty.readline().strip().lower() not in ("y", "yes"):
                print(f"  {key}: 그대로 둠")
                continue
        print(f"  {key}: {cmd}" + (f" (전에는 {old})" if old else ""))
        cur[key] = cmd
        changed = True
if changed and not dry:
    if os.path.exists(dst):
        os.makedirs(backup, exist_ok=True)
        shutil.copy2(dst, os.path.join(backup, "keys.json"))
    tmp = dst + ".tmp"
    with open(tmp, "w") as f:
        json.dump(have, f, indent=2, ensure_ascii=False)
        f.write("\n")
    os.replace(tmp, dst)
PY
  fi
fi

# 4. check
if [ -n "$herdr" ] && [ $dry = 0 ]; then
  echo "확인:"
  for src in "$here"/mods/*/; do
    name="$(basename "$src")"
    if "$herdr" check "$home/mods/$name" >/dev/null 2>&1; then echo "  $name: 통과"; else echo "  $name: 실패 ($herdr check $home/mods/$name)"; fi
  done
  if [ $switch = 1 ] && [ -f "$home/layouts/$LAYOUT.json" ]; then
    "$herdr" do layout.switch --name "$LAYOUT" >/dev/null 2>&1 && echo "레이아웃을 $LAYOUT 로 바꿨습니다. 돌아가려면 ctrl-shift-l." \
      || echo "레이아웃 전환 실패: Herdr가 켜져 있는지 확인하고 $herdr do layout.switch --name $LAYOUT"
  fi
elif [ -z "$herdr" ]; then
  echo "herdr-app 명령을 찾지 못해 확인은 건너뜁니다."
fi

[ $backed = 1 ] && [ $dry = 0 ] && echo "바뀐 파일의 이전 버전: $backup"

# 5. what else is needed
echo
echo "더 준비할 것:"
command -v claude >/dev/null || echo "  - 비서: Claude Code(claude) 설치와 로그인"
command -v gh >/dev/null && gh auth status >/dev/null 2>&1 || echo "  - PR 패널: gh 설치와 gh auth login"
grep -q JIRA_API_TOKEN "$HOME/.zshrc" 2>/dev/null || echo "  - Jira 패널: ~/.zshrc에 JIRA_HOST, JIRA_EMAIL, JIRA_API_TOKEN"
command -v python3 >/dev/null || echo "  - 얼굴 그림판: python3"
command -v ffmpeg >/dev/null && command -v whisper-cli >/dev/null && [ -f "${MEETING_MODEL:-$HOME/.local/share/whisper/ggml-large-v3-turbo-q5_0.bin}" ] \
  || echo "  - 회의 녹음: brew install ffmpeg whisper-cpp, 모델 ~/.local/share/whisper/ggml-large-v3-turbo-q5_0.bin, Xcode 명령줄 도구(swiftc), 처음 녹음할 때 화면 기록 권한"
grep -q claude-status.sh "$HOME/.claude/settings.json" 2>/dev/null \
  || echo "  - 모델 바: ~/.claude/settings.json에 \"statusLine\": { \"type\": \"command\", \"command\": \"$home/mods/quickbar/claude-status.sh\" }"
grep -q claude-session-label.sh "$HOME/.claude/settings.json" 2>/dev/null \
  || echo "  - 닫은 Claude 탭을 같은 세션으로 다시 열기: ~/.claude/settings.json의 \"hooks\"에 SessionStart와 SessionEnd로 { \"type\": \"command\", \"command\": \"$home/mods/reopen-tab/claude-session-label.sh\" } (jq 필요)"
[ $switch = 1 ] || echo "  - 레이아웃 바꾸기: Settings > Layout에서 Danji, 또는 ./install.sh --switch"
