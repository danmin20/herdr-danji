# 이어서 할 일 (공개 전에 이 파일은 지움)

고치는 곳은 `~/.config/herdr-app/mods/<모드>`입니다. Herdr가 바로 다시 불러옵니다. 다 고치면 이 저장소에서
`./sync.sh`로 가져와 커밋합니다.

## Danji
1. **라스베이거스 전용 건물**: 지금은 뉴욕과 같은 브라운스톤입니다. 남서부 미션풍 건물로 바꿉니다.
   - 모양: 모래빛 회벽, 테라코타 기와, 아치 창, 로비 앞 야자수와 용설란·선인장, 밤에는 지붕선 네온.
   - 진행 상황: 시작만 했습니다. `art/palm-*.svg`, `art/desert-bed-*.svg`와 `tools/building.py` 일부만 있습니다.
   - 남은 것: `styles.js` 등록, `main.js`의 `BUILDING_OF`(lasvegas → 새 스타일), 그리기 모듈(예: `desert.js`).
2. **런던 도로**: 테라스 하우스의 슬레이트 지붕(굴뚝·지붕창 포함)이 거리 줄을 덮어 차가 안 보입니다.
   지붕을 낮추거나 얕게 해서 도로가 다 보이게 합니다.
3. **밤하늘 오른쪽 별**: 별이 왼쪽과 가운데에 몰려 있습니다. 오른쪽에도 고르게 뿌립니다.
4. **건물 앞 소품 확인**:
   - 확인할 것: 도쿄에만 자판기·자전거, 서울에만 분리수거장이 있는지, 밤·겨울 모습은 어떤지.
   - 소품 그림은 `props.js`, 놓는 자리는 각 건물의 lobby `spots`입니다.
   - 도쿄 낮은 확인했고, 서울 분리수거장은 아직 화면으로 보지 못했습니다.

## 공개하기 전에
- 회사 정보(스페이스 이름 등)가 보이지 않는 Danji 미리보기 이미지를 만들어 README에 넣습니다.
- 이 TODO.md를 지웁니다.
- 저장소를 공개로 바꾸고 GitHub 주제 `herdr-layout`을 답니다(herdr.dev에 뜸).

## 지킬 것
- 화면 문구는 영어, 이모지 금지.
- SVG 픽셀 그림:
  - width/height는 viewBox의 8배, `shape-rendering="crispEdges"`
  - 파일 끝은 `</svg>`와 줄바꿈 하나
- 확인 명령은 `~/.local/bin/herdr-app check <모드 폴더>`, `status`(errors가 []), `shot <png>`.
- 커밋: 작성자는 danmin20 noreply, 푸터는 `AI-Use: yes`와 `Co-Authored-By`.
- 예전 Danji(herdr-rooms에서 파생된 것)의 파일은 가져오지 않습니다.
