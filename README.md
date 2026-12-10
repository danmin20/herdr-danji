# herdr-danji

[Herdr](https://herdr.dev)용 레이아웃 **Danji**와 모드 모음입니다. 사이드바의 픽셀 아파트(스페이스마다 한 층, 에이전트가
입주민), 늘 켜져 있는 Claude Code **비서**(밥 주고, 옷 입히고, 재울 수 있어요), GitHub PR 패널, Jira 패널, 모델 바,
모델 프리셋이 들어 있습니다.

Herdr layout and mods: a pixel apartment building in the sidebar (a floor per space, your coding agents
as residents), an always-on Claude Code secretary in a pixel office that you can feed, dress and put to
bed, plus GitHub PR / Jira panels, a model bar and model presets. The UI is in English.

![비서의 사무실](preview.png)

## 들어 있는 것

| 모드 | 하는 일 |
|---|---|
| `danji` | 사이드바 아파트: 도시(서울·한국 시골·일본 시골·도쿄·라스베이거스·뉴욕·런던)에 따라 건물이 바뀌고, 하늘은 실제 일출·일몰, 계절은 날짜를 따름. 스페이스마다 한 층, 에이전트는 일하면 책상, 쉬면 침대 |
| `assistant` | 비서: 늘 켜져 있는 Claude Code 세션. 아침 브리핑, 업무 확인, 다른 세션이 끝나거나 나를 기다리면 알림. 밥 주기·옷 갈아입히기·재우기·쓰다듬기 |
| `github-prs` | 내 PR 패널 (`gh`): 열린 PR과 최근 머지된 PR, CI·리뷰 상태, Jira 키 칩 |
| `jira` | 나에게 배정된 미완료 Jira 이슈 패널 (상태·에픽별 묶기, PR 배지) |
| `quickbar` | 포커스된 Claude 세션의 모델·effort 바꾸기, 프리셋 / PR / Jira 버튼 |
| `usage` | Claude 요금제 사용량 막대: 5시간 한도와 주간 한도의 %와 리셋 시각. 15분마다, 클릭하면 바로(1분에 한 번) 새로 고침 |
| `model-presets` | "모델 + effort" 프리셋 4개 (Quick / Balanced / Deep / Max) 창 |
| `new-tab` | 새 탭 선택 창: 설치된 코딩 에이전트(Claude Code, Codex, Kiro …) 중 하나로 열지, 터미널로 열지 고름 |
| `face-editor` | 비서 얼굴 도트 그림판: 칸을 칠해 머리카락·눈·표정을 바꾸고, 저장하면 비서 그림이 다시 그려짐 |

## 설치

```sh
git clone https://github.com/danmin20/herdr-danji && cd herdr-danji
./install.sh --switch     # 모드·레이아웃·단축키를 넣고 Danji 레이아웃으로 바꿈 (--dry-run: 미리 보기)
```

`install.sh`는 덮어쓰지 않습니다. 바뀌는 모드·레이아웃·`keys.json`은 먼저 `~/.config/herdr-app/backups/`에 백업하고,
이미 쓰는 단축키와 겹치면 물어봅니다. 비서 얼굴(`face.json`)은 그대로 둡니다.

Herdr 에이전트에게 "github.com/danmin20/herdr-danji 모드 추가해줘"라고 해도 지금 레이아웃에 맞춰 넣어 줍니다.
직접 넣을 때는 `~/.config/herdr-app/layouts/<레이아웃>.json`에 아래 블록을 더합니다.

```jsonc
// 비서 엔진: 아무 row/column 노드의 "floating" 목록에 (화면에는 안 보임)
{ "id": "assistant", "content": { "mod": "assistant" }, "edge": "right", "align": "end", "peek": 58 }

// 비서 사무실: 사이드바 같은 column에 (없으면 창 안에 떠 있는 캐릭터로 나옴)
{ "id": "assistant-room", "type": "block", "content": { "mod": "assistant", "props": { "room": true } }, "size": { "px": 112 } }

// PR · Jira 패널 (id는 꼭 prs, jira: 팔레트와 quickbar가 이 id로 열고 닫음)
{ "id": "prs", "type": "block", "content": { "mod": "github-prs" } }
{ "id": "jira", "type": "block", "content": { "mod": "jira" } }

// 모델 바: 아래쪽 상태 줄 같은 28px 높이 row에
{ "id": "quickbar", "type": "block", "content": { "mod": "quickbar", "props": { "bare": true } }, "size": { "px": 380 } }

// 사용량 막대: 모델 바 바로 오른쪽, 같은 row에
{ "id": "usage", "type": "block", "content": { "mod": "usage" }, "size": { "px": 340 } }
```

`model-presets`는 블록 없이 팔레트의 `Model presets`나 quickbar의 `Presets`로 엽니다.

`new-tab`은 단축키에 연결합니다. `~/.config/herdr-app/keys.json`에 아래처럼 넣으면 Cmd-T가 선택 창을 열고,
Cmd-Shift-T는 예전처럼 바로 새 탭을 엽니다. 이 파일을 한 번 고치면 그 뒤 업그레이드에서 새 기본 단축키가 자동으로
더해지지 않으니 참고하세요.

```json
"cmd-t": "mod.open:new-tab",
"cmd-shift-t": "tab.new"
```

### 필요한 것

- **비서**: `claude` CLI. 처음 켜질 때 `~/.config/herdr-app/assistant/`에 `CLAUDE.md`(비서 설정), `./say`,
  `.claude/settings.json`을 만듭니다(이미 있는 파일은 건드리지 않음). 아침 브리핑에서 캘린더·Jira·Slack을
  보려면 그 MCP 도구를 `assistant/.claude/settings.json`의 `allow`에 더하세요.
- **PR 패널**: 로그인된 `gh`.
- **Jira 패널**: `~/.zshrc`에 `JIRA_HOST`(예: `example.atlassian.net`), `JIRA_EMAIL`, `JIRA_API_TOKEN`.
  토큰은 curl의 stdin으로만 넘깁니다. PR 패널의 Jira 칩도 이 호스트로 열립니다.
- **사용량 막대**: Claude Code에 로그인되어 있어야 합니다(macOS). 키체인의 `Claude Code-credentials`에서
  OAuth 토큰을 읽어 `api.anthropic.com/api/oauth/usage`를 부릅니다. 토큰은 `usage.sh` 안에서만 쓰고 curl의
  stdin으로만 넘깁니다. 숫자는 다른 모드도 쓰도록 shared `usage.claude`에 둡니다. 팔레트 `Claude usage: refresh`.
- **quickbar의 모델 표시**: Claude Code 상태줄 명령으로 `mods/quickbar/claude-status.sh`를 등록합니다.
  `~/.claude/settings.json`:
  ```json
  "statusLine": { "type": "command", "command": "/Users/<you>/.config/herdr-app/mods/quickbar/claude-status.sh" }
  ```

## Danji

- 도시를 고르면 건물이 따라 바뀝니다: 서울 아파트, 한국 시골 한옥(처마가 들린 기와지붕, 창호지 띠살창, 기와 얹은 대문과
  태극 문양, 장독대, 진돗개와 개집, 노란 장판 방), 일본 시골 기와집, 도쿄 맨션(건물 앞 자판기·자전거), 라스베이거스
  호텔·카지노(금빛 유리, HOTEL 간판, 전구 캐노피, 야자수), 뉴욕 브라운스톤, 런던 테라스. 서울 건물 앞에는
  분리수거장이 있습니다. 한국 시골 풍경에는 장승과 솟대, 돌담, 파란 지붕 집과 감나무, 비닐하우스, 정자와 느티나무,
  마을 스피커 달린 전봇대가 있고 논두렁 길로 트럭과 경운기(트랙터)가 지나갑니다. 도시 칩(왼쪽 위)이나 팔레트 `Danji: Town, sky and season`.
- 맨 위 층은 비서 사무실, 그 아래로 스페이스마다 한 층. 확인이 필요한 층이 위로 올라옵니다. 빈 층은 접힙니다.
- 입주민은 각 코딩 에이전트의 마스코트·아이콘 모양(Claude의 Claw'd, Codex, Gemini, Cursor, Kiro, OpenCode, Copilot,
  Amp, Pi)입니다. 일하면 책상, 확인이 필요하면 "!", 끝나면 만세, 쉬면 침대.
- 그림은 `mods/danji/tools/*.py`가 만듭니다(`towns.py` 도시, `building.py` 건물, `residents.py` 입주민).

## 비서

- 사무실에는 침대·책상·식탁이 있습니다. **비서를 클릭**하면 대화창이 열리고, **침대·책상·식탁을 클릭**하면 비서가
  가서 자고·일하고·먹습니다. 알림·옷·돌보기 수치는 카드에 있습니다(팔레트 `Secretary: notes and care`).
  **비서를 오른쪽 클릭**하면 메뉴가 뜹니다: `Edit`(얼굴 그림판), `Notes and care`(카드). 방 인테리어는 Danji 건물을 따라 바뀝니다: 한국 아파트는 한국식 가정집, 일본 아파트는 일본식 가정집, 한옥은 한옥 방(창호, 달항아리, 병풍, 소반), 일본 시골집은 일본식 옛 주택, 브라운스톤은 미국식 가정집, 테라스하우스는 유럽식 가정집, 라스베가스 호텔은 호텔 방. 그림은 `sprites/room/`의 종류별 파일이 그리고 `python3 sprites/room.py`가 `room-*.svg`와 `room.json`(건물별 테마 포함)을 만듭니다. 일하는 중이면 모니터가
  파랗게, 확인이 필요하면 빨갛게 켜집니다.
- **돌보기**: 배부름·기운·기분이 시간에 따라 줄어듭니다. 밥 / 커피 / 간식, 옷 5벌(정장·후드티·카디건·티셔츠·잠옷),
  쓰다듬기, 재우기. 자는 동안 대화를 열거나 확인이 필요한 일이 생기면 깹니다.
- 화면 문구는 영어입니다(예: `Secretary · Idle`). 커맨드 팔레트: `Secretary: chat`, `Secretary: notes and care`,
  `Secretary: morning briefing`, `Secretary: check now`, `Secretary: give rice`, `Secretary: pat`,
  `Secretary: go to bed / get up`, `Secretary: work at the desk`, `Secretary: eat at the table` 등. 팔레트 검색은 한글(비서, 밥 …)로도 됩니다.
- **얼굴 그림판**: 팔레트 `Secretary: edit face`(검색: 비서 얼굴, 그림판)로 엽니다. 왼쪽 클릭으로 칠하고 끌면 선,
  오른쪽 클릭은 색 집기. `All poses`는 깨어 있는 네 자세에 한꺼번에, 자세 탭은 그 자세에만 칠합니다. 저장하면
  `mods/assistant/sprites/face.json`에 쓰고 `python3 secretary.py`로 그림을 다시 만듭니다(python3 필요).
- **기본 얼굴**: 얼굴 그림판 위쪽 `Base face`에서 남자·여자·고양이·강아지 중 고릅니다(`sprites/look.json`에 저장,
  기본은 남자). 그림판에서 칠한 것은 고른 얼굴 위에 그대로 얹힙니다.
- 그림은 `mods/assistant/sprites/*.py`가 만듭니다(그리드나 색을 고치고 다시 실행).

## 고쳐서 올리기 (나용)

Herdr에서 고친 뒤 `./sync.sh`로 `~/.config/herdr-app`의 모드를 이 저장소로 가져오고 커밋합니다.

## 라이선스

Apache-2.0
