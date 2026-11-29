# 새벽 다섯 시 · 첫날 검증판

주아케 2인 협동 좀비 생존 웹게임. 첫날 밤 → 아침 점검 → 낮(상점가) → 밤이 반복되고, 3일째 05:00 이송 차량이 첫 탈출 기회입니다. 한 사람을 잃어도 판은 이어집니다. 감염으로 전환된 쪽은 좀비가 된 몸으로 배회하고, 그 밖의 이유로 죽은 쪽은 유령이 되어 하루 세 번 불빛·두드림·잡음으로 신호를 남깁니다. 둘 다 쓰러지거나 이송 차량이 떠나면 끝나고 버틴 날을 셉니다.

## 온라인으로 올리기 (Cloudflare)

컴퓨터에 Node.js가 있어야 합니다. 이 폴더에서:

```
npm install
npx wrangler login      # 브라우저가 열리면 Cloudflare 계정으로 허용
npx wrangler deploy
```

끝나면 `https://saebyeok.<내-계정>.workers.dev` 주소가 나옵니다.
- 방 만들기 → 주소 끝의 `#코드`까지 복사해 친구에게 보내기 → 각자 렌/아케치 선택
- 시험 도구가 필요하면 주소 뒤에 `?dev=1`을 붙이고 방을 만드세요.
- 내 컴퓨터에서만 돌려 보려면 `npx wrangler dev`

## 파일

| 파일 | 내용 |
|---|---|
| `public/js/text.js` | **원고.** 모든 문장. ★ 표시가 개별 집필 권장 사건 |
| `public/js/tutorial.js` | 연습 판(튜토리얼) 단계와 문장 |
| `public/js/engine.js` | 규칙. 맨 위 `CFG`에서 시간·확률 숫자 조정 |
| `public/js/scene.js` | 임시 도트 장면. `BG_IMAGES`에 PNG 경로를 넣으면 배경 교체 |
| `public/js/client.js` | 화면 |
| `worker/index.js` | 서버(방, 역할 토큰, 끊김 시 정지, 저장) |

## 배경 그림 넣기

`public/img/eaves.png`처럼 넣고 `scene.js`의
`export const BG_IMAGES = {}` 를
`export const BG_IMAGES = { eaves: 'img/eaves.png', checkpoint: 'img/checkpoint.png', dorm: 'img/dorm.png', roof: 'img/roof.png' };`
로 바꾸면 됩니다. 흑백 1비트, 192×120 또는 그 배수(384×240 등)를 권장합니다.

## 글꼴

갈무리(Galmuri11) — SIL Open Font License 1.1 (`public/fonts/OFL.md`).

## 게임성 개편 (5단계)

1. **소음 게이지 + 이어 뒤지기** — 바깥 구역 장면 위에 소음 게이지. 같은 곳을 이어 뒤질수록 소음이 커지고 더 깊은 물건이 나온다. 뒤진 직후 '한 번 더 / 빠지기'.
2. **아침 배급** — 둘 다 숙직실에 있는데 비축이 한 몫뿐이면 누가 먹을지(양보할지) 고른다. 결과는 생존일지와 결말에 남는다.
3. **장면 누르기** — 여섯 구역 모두 그림 위를 눌러 행동한다.
4. **옥상 문 내구도** — 긁히면 버틸 힘이 깎이고 0이면 부서진다. 혼자 버티면 막고, 둘이 버티면 밀어낸다. 판자로 덧대거나 고친다.
5. **옥상 관측** — 옥상에 있는 쪽만 바깥 네 구역의 좀비·상대 위치를 내려다보고, 누르면 그 내용을 말로 알린다.

