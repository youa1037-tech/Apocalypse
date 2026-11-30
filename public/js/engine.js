// 새벽 다섯 시 · 첫날 검증판 규칙 엔진
// 서버(Durable Object)와 로컬 시험판이 함께 쓰는 순수 로직이다.
// 상태(state)는 전부 JSON으로 저장 가능하며, 난수도 상태 안에서 굴린다(새로고침으로 다시 뽑을 수 없음).

export const ROLES = ['ren', 'akechi'];
export const other = (r) => (r === 'ren' ? 'akechi' : 'ren');

// ── 조정용 숫자 ─────────────────────────────────────────────
export const CFG = {
  MS_PER_MIN: 400,         // 밤(18~06시): 게임 1분 = 실제 0.4초 → 밤 12시간 약 5분
  DAY_MS_PER_MIN: 500,     // 낮(06~18시): 게임 1분 = 실제 0.5초 → 낮 12시간 6분
  OPENING_MS: 2000,        // 첫날 밤 22:00~00:30(여는 장면): 게임 1분 = 실제 2초(약 5분)
  OPENING_END: 150,        //   여는 장면이 끝나는 시각(00:30 검문 마감)
  // 반응해야 하는 시간은 시계 속도와 상관없이 실제 시간으로 잰다(ms)
  APPROACH_MS: 12000, WARN_MS: 6000, STUN_MS: 12000, LUNGE_AGAIN_MS: 3000,
  OFFER_MS: 20000, SCENE_MS: 90000, CROWD_MS: 10000, KNOCK_MS: 60000,
  DAYS: 5,                 // 마지막 이송: 5일째 05:00
  BUSES: [{ day: 3, seats: 1 }, { day: 5, seats: 2 }], // 첫 차는 한 자리, 마지막 차는 둘
  CAP: 5,                  // 가방 칸
  LINK_DUR: { 'checkpoint-worksite': 12, 'market-residential': 10, 'pump-school': 10 }, // 새 구역까지 걷는 시간(게임 분)
  ROUTE_DUR: { market: { main: 20, alley: 40 }, pump: { main: 25, alley: 45 } }, // 검문대 ↔ 바깥: 큰길 / 뒷골목(게임 분)
  UNDER_DUR: { market: 30, pump: 35 }, // 숙직실 보일러실 계단 ↔ 지하 구간 ↔ 바깥(검문대를 거치지 않는다)
  UNDER_DARK: [0.5, 0.12], // 지하에서 어둠 속 좀비와 마주칠 확률: 조명 없음 / 있음
  CROWD_FOLLOW: 0.6,       // 큰길 무리를 끌고 검문대로 오면 처마 밑까지 따라올 확률
  ALLEY_FIND: 0.35,        // 뒷골목 샛길에서 물자를 줍는 확률
  JUG_CAP: 6, HEAVY: 4, FILL_PER: 2, HEAVY_MULT: 1.6, // 물통: 6번 분량, 4 이상이면 무거움, 1번 분량 펌프질 2분
  HELP_RATE: 1.8,          // 거들면 빨라지는 정도
  SUPPRESS_FOR: 48 * 60,   // 억제제 지속(게임 분)
  NOISE_SPAWN_NIGHT: 3.5,  // 밤에는 소음 조금만 쌓여도 몰려온다
  TURN_AFTER: 120,         // 이동 제한 뒤 억제하지 못하면 이만큼 지나 그 자리에서 전환
  LAST_SCENE: 30, LAST_SCENE_MS: 120000, // (예전) 전환 뒤 마지막 장면 — 지금은 판이 이어진다
  ZUNTIE: 6,               // 묶인 몸이 손목 타이를 비틀어 끊는 데 걸리는 시간(게임 분)
  GHOST_SIGNALS: 3, // 유령이 하루에 보낼 수 있는 신호 수
  ZHOLD: 2, ZHOLD_ADD: 2, // 좀비가 된 쪽이 하루에 '멈칫'할 수 있는 횟수, 한 번에 늦추는 분
  ZMOVE: 4, // 좀비 몸으로 옆 구역까지 가는 데 걸리는 분
  BLEED_RATE: 0.25,        // 출혈: 분당 체력 감소
  ORIGINS: 8,              // 좀비 출신 종류 수(이름은 text.js)
  QUESTIONS: 14,           // 말 걸 거리 수(문장은 text.js)
  RADIO_SAY: 4, RADIO_DAY: 15, // 무전기 충전: 말 한 번, 하루에 닳는 양
  BUILD: {                 // 거점 설비: 필요한 물건과 걸리는 시간(게임 분)
    boards:   { need: { plank: 2 }, dur: 6 },
    charger:  { need: { battery: 1 }, dur: 4 },
    purifier: { need: { jug: 1, cloth: 1 }, dur: 5 },
    beds:     { need: { blanket: 2 }, dur: 3 },
    wallmap:  { need: { note: 3 }, dur: 3 },
  },
  BREW: {                  // 약국 조제대: 재료(가방 + 약국 바닥) → 약, 걸리는 시간(게임 분)
    suppressant: { need: { reagent: 2, syringe: 1 }, dur: 8 },
    kit:         { need: { reagent: 1, syringe: 1 }, dur: 5 },
    painkiller:  { need: { reagent: 1, alcohol: 1 }, dur: 4 },
    bandage:     { need: { cloth: 1, alcohol: 1 }, dur: 3 },
  },
  // 부위별 물림 · 골든타임 절단
  PARTS: { larm: 0.28, rarm: 0.22, lleg: 0.15, rleg: 0.15, torso: 0.2 }, // 물린 자리(확률)
  GOLDEN: 20,              // 물린 뒤 이만큼(게임 분) 안에 잘라 내면 감염이 멈춘다
  AMP_DUR: 3,              // 절단에 걸리는 시간(게임 분)
  BITE_MS_PER_MIN: 6000,   // 골든타임 · 절단 중엔 시간이 느려진다: 게임 1분 = 실제 6초(20분 ≈ 2분)
  AMP_SELF_OK: 0.6, AMP_HAND: 0.2, AMP_OTHER_OK: 0.92, // 직접 자르기 성공률 · 손 잡아 주면 + · 맡기면
  AMP_HP: 40, AMP_HP_HAND: 15, AMP_HP_OTHER: 10,       // 체력 손실 · 손 잡아 주면 덜 · 맡기면 덜
  AMP_SCREAM: 4, AMP_SCREAM_MUFFLED: 1,                // 비명 소음 · 입 막아 주면
  ONEHAND_MULT: 1.4, LEG_MULT: 2.5,                    // 한 손 작업 · 한 다리 이동 배율
  RARM_FIGHT: 0.3, LARM_FIGHT: 0.05,                   // 팔을 잃은 뒤 맞서기 승산 감소
  SEEP_AFTER: 15,          // 소매로 덮은 상처에서 피가 배어 나오기까지(게임 분)
  SLEEVE_PASS: 0.4,        // 덮어 둔(아직 배어 나오지 않은) 상처가 검사원 1차 시선을 지나칠 확률
  HALLU_EVERY: [25, 55],   // 환청 간격(게임 분)
  FROST_MAX: 8, FROST_MIN: 6,  // 서리 글씨: 최대 글자 수 · 녹기까지(게임 분)
  CARVE_MAX: 20, CARVE_DUR: 2, // 벽 새김: 최대 글자 수 · 걸리는 시간
  // 렌 · 아케치 특기
  // 검문대 비상등: 켜면 밖에서 돌아오는 길이 보이고, 근처 좀비도 그쪽으로 끌린다
  DARK_RETURN: 1.6, DARK_COLD: 6,  // 밤에 손전등·비상등 없이 상점가·급수소에서 검문대로 돌아오면 1.6배 걸리고 더 언다
  BEACON_PULL_MS: 15000,           // 밤에 켜져 있으면 처마·상점가·급수소의 좀비가 이 간격마다 확률로 검문대로 끌려온다
  BEACON_PULL: 0.5,
  // 커피: 렌만 숙직실 전기포트로 내린다. 물 1 + 커피 가루 1 → 탁자에 머그 두 잔
  COFFEE_DUR: 3, MUG_HOT: 30, THERMOS_HOT: 360, COFFEE_WARM: 15, COFFEE_ST: 5,
  JOURNAL_MAX: 300,
  // 생존 모드(끝없음): 날마다 거칠어지고, 바깥은 조금씩 다시 차오르며, 사흘마다 보급품이 떨어진다
  SURV: { restock: [5, 1], spawnPerDay: 0.5, spawnMax: 4, nightEvents: 3, dropEvery: 3, dropItems: 3 },
  BUS_WAIT: 20, BUS_MS_PER_MIN: 10000, BUS_NEAR_MS_PER_MIN: 3000, // 차는 20분 서 있다(실제 약 3분 20초)
  // 맞설 이유: 쓰러뜨리면 주머니(살아 있을 때 하던 일에 따라) + 그 구역은 한동안 새로 나타나지 않는다. 도망치면 떨어뜨릴 수 있다
  POCKET: 0.65, CLEAR_MIN: 240, FLEE_DROP: [0.15, 0.35],
  POCKETS: [['battery', 'light', 'ties'], ['food', 'can', 'choco'], ['choco', 'painkiller', 'coffee'], ['choco', 'cloth', 'hotpack'], ['bandage', 'kit', 'painkiller', 'suppressant'], ['hotpack', 'painkiller', 'blanket'], ['food', 'water', 'can', 'choco'], ['battery', 'water', 'hotpack', 'coffee']],
  // 밤에 할 일: 수신기 주파수 돌리기(하룻밤 3번) · 손질(천 2 → 붕대, 무기 고치기) · 밤 이야기
  SCAN_DUR: 8, SCAN_MAX: 3,
  // 숙직실 작업대: 낮에 주운 재료로 만든다
  CRAFT: {
    bandage:   { need: { cloth: 2 }, dur: 6 },
    mend:      { need: { cloth: 1 }, dur: 8 },
    trap:      { need: { scrap: 2 }, dur: 6 },               // 소음 덫: 놓아두면 10분 뒤 울려 옆 구역 것까지 끌어와 묶어 둔다
    spikes:    { need: { plank: 1, scrap: 1 }, dur: 10 },    // 가시 판자: 옥상 문이 긁힐 때 절반만 닳는다(한 번 설치)
    meltwater: { need: { fuel: 1 }, dur: 12, night: true },  // 눈 녹인 물: 땔감 1 → 비축 물 2 (밤에만, 보일러 옆)
    torch:     { need: { cloth: 1, fuel: 1 }, dur: 4 },      // 횃불: 조명 대신 — 아침이면 다 탄다
  },
  TRAP_DELAY: 10, TRAP_STUN: 30,
  // 밤에만 열리는 곳: 불빛이 있어야 들어간다. 하룻밤 한 번 · 귀한 것이 나오지만 뭔가 깰 수 있다
  NIGHT_SPOTS: {
    pharmacy:    { loot: ['suppressant', 'kit', 'reagent', 'syringe', 'painkiller', 'alcohol'] },
    worksite:    { loot: ['fuel', 'fuel', 'scrap', 'tool', 'bat', 'battery'] },
    school:      { loot: ['can', 'can', 'food', 'water', 'choco', 'fuel'] },
    residential: { loot: ['battery', 'blanket', 'hotpack', 'fuel', 'light', 'knife'] },
  },
  RAID_DUR: 4, RAID_N: 3, RAID_WAKE: 0.4,
  // 탈출 루트 ① 지하 터널: 보일러실 계단 → 지하역 → 봉쇄선 밖. 검문이 없다(물려도 간다). 불빛 · 물 1 · 식량 1
  TUNNEL_DUR: 90, TUNNEL_RISK: 0.3, TUNNEL_RISK_PAIR: 0.12, TUNNEL_BITE: 0.35, TUNNEL_PAIR_WIN: 30,
  // 탈출 루트 ② 옥상 헬기: 무전기로 구조 교신을 잡으면 다음 03시 옥상 착륙 약속. 조명탄 + 옥상 열쇠(철망)
  HELI_FIND: 0.6, HELI_WIN: 20, HELI_MS_PER_MIN: 3000,
  // 아침마다 식량이 다시 찬다: 구역별 [새로 숨는 개수, 그 구역에 묻혀 있을 수 있는 최대]
  FOOD_REGEN: { market: [2, 4], residential: [1, 3], school: [1, 3], pharmacy: [1, 2] },
  PEN_TURN_MS: 20000,              // 펜을 돌려 내민 뒤 상대가 고를 시간(실제 20초). 안 고르면 '마지막까지 안 잡았다'
  REN_QUIET: 0.8, REN_FAST: 1.15,   // 렌: 바깥 탐색 소음 -20%, 바깥 탐색·조제·문 덧대기 +15% 빠름
  AKECHI_FIRST: 0.1,                // 아케치: 아직 아무도 손대지 않은 좀비에게 맞설 때 승산 +10%
  PAINKILLER: 30,          // 진통제: 기력 회복량
  LAST_DUR: 1.5,           // 전환 전 마지막 선택에 걸리는 시간(게임 분) — 그 사이 곁에 있으면 붙잡을 수 있다
  STEP: 0.1,               // 내부 계산 단위(게임 분)
  START_HOUR: 22,          // 22:00 시작
  NIGHT_END: 240,          // 02:00 첫날 밤 종료
  CHECKPOINT_WARN: 130,    // 00:10 검문 마감 예고
  CHECKPOINT_CLOSE: 150,   // 00:30 검문·접수 마감
  LIGHTS_OUT: 180,         // 01:00 소등·불침번 교대
  BROADCASTS: [190],       // 01:10 지하 구간 방송
  BCAST_EARLY: 15,         // 22:15 수신기 이송 안내 방송(끝까지 들어야 뒷부분을 들음)
  BCAST_LEN: 8,            // 방송이 나오는 시간(게임 분) — '반복합니다' 두 번
  LISTEN: 3,               // 끝까지 듣는 데 드는 시간
  REG_OPEN: 20,            // 22:20 이송 접수 시작
  ZOMBIE1: [16, 20],       // 첫 조우: 방송 무렵 처마 쪽
  ZOMBIE2: [200, 215],     // 옥상 두 번째 좀비
  DUR: {
    move: 2, retreat: 0.5, search: 3, searchDark: 4.5, pick: 0.3, give: 0.2, sill: 0.3, stash: 0.3,
    drop: 0.1, inspect: 1, sign: 2, lock: 1, unlock: 0.5, diagnose: 1, inject: 1, bandage: 1,
    scan: 8, craft: 6, setTrap: 0.5, eat: 0.5, drink: 0.3, sip: 0.3, warm: 0.3, snack: 0.2, openCan: 0.8, flare: 0.3, fixRadio: 1, note: 1, fight: 1, push: 0.5, sleeve: 0.2, showWound: 0.3, pipe: 1.5, scout: 1.5, board: 0.5, hide: 0.5, shareMap: 1, answerSos: 1, reinforce: 3, medicate: 0.3,
  },
  COST: { move: 3, search: 4, fight: 15, push: 6, guard: 4, cover: 5, contest: 8, sign: 1, inspect: 1, retreat: 2 },
  APPROACH: 2, WARN: 1, STUN: 2,          // 좀비: 접근 2분 → 달려듦 예고 1분(실제 6초)
  BITE_P: 0.55, PUSH_HELP: 0.3, LOWSTAM: 0.2,
  FIGHT_WIN: 0.45,         // 맞서기: 혼자, 멀쩡한 좀비 상대로 이길 확률
  FIGHT_STUN: 0.35,        //   밀어내서 비틀거릴 때 더해지는 확률
  FIGHT_PAIR: 0.2,         //   둘이 같이 맞서면 더해지는 확률
  FIGHT_DARK: 0.1,         //   밤 바깥에서 조명 없이 싸우면 빠지는 확률
  FIGHT_BITE: 0.45,        // 맞서다 밀리면 물릴 확률(아니면 할퀴임)
  DODGE_FAIL: [0.1, 0.35], // 가만히 몸을 낮췄는데 못 피할 확률: 보통 / 기력 30 미만
  DODGE_BITE: [0.2, 0.35], // 못 피했을 때 물릴 확률(나머지는 할퀴기): 보통 / 기력 30 미만 — 오래 버틸수록 위기가 쌓인다
  PUSH_FAIL: 0.25,         // 기력 30 미만일 때 밀어내기가 헛도는 확률
  TOUGH: 0.3,              // 단단한 좀비(두 번 쓰러뜨려야 함)가 나올 확률
  // 좀비 종류: walker 서성이는 것 · sleeper 웅크린 것(소리에 깬다) · tracker 귀 밝은 것(소리를 쫓아 옮겨 다닌다) · horde 떼(여럿)
  SLEEPER_WAKE: 1.5,       // 웅크린 것이 깨는 소음
  SLEEPER_AMBUSH: 0.4,     // 웅크린 것을 깨우지 않고 맞서면 더해지는 승산
  TRACK_MS: 15000,         // 귀 밝은 것이 옆 구역 소리를 따라 움직이는 간격(실제 ms)
  TRACK_APPROACH_MS: 8000, // 귀 밝은 것은 빨리 다가온다
  HORDE_HP: 3, HORDE_FIGHT: 0.25, // 떼: 세 번 쓰러뜨려야 하고, 맞서기 승산이 낮다
  // 무기: 가방에 있으면 맞서기·밀어내기에 저절로 쓴다(가장 좋은 것). dur = 쓸 수 있는 횟수
  //   fight 승산 더하기 · keep 밀렸을 때 물릴 확률 빼기(거리를 둔다) · noise 소음 더하기
  //   push 밀어내기가 지쳐도 헛돌지 않음 · stun 비틀거리는 시간 더하기(게임 분)
  WEAPONS: {
    umbrella:     { fight: 0.1,  keep: 0.2,  dur: 3, noise: 0 },
    knife:        { fight: 0.15, keep: -0.1, dur: 8, noise: -1 },
    pipe:         { fight: 0.2,  keep: 0,    dur: 5, noise: 1 },
    bat:          { fight: 0.25, keep: 0.05, dur: 6, noise: 1 },
    extinguisher: { push: true,  stun: 1.5,  dur: 3, noise: 1 },
  },
  WEAPON_DAILY: ['pipe', 'bat', 'knife', 'umbrella', 'extinguisher'], // 날마다 상점가·급수소 어딘가에 하나
  SYMPTOM_AFTER: 360, RESTRICT_AFTER: 720,  // 진행성: 물린 뒤 6시간 첫 증상, 다시 12시간 뒤 이동 제한(그다음 새벽에 전환 위기)
  NOISE_SPAWN: 5, MAX_ZOMBIES: 2,
  DOOR_HP: 100, DOOR_MAX: 160, DOOR_SCRATCH: 7, DOOR_FIX: 40, // 옥상 문 내구도: 긁힐 때마다 -7, 판자 하나로 +40(최대 160)
  BRACE_COST: 0.6, // 문 버티기 중 분당 기력
  SEARCH_PUSH: 0.6, // 같은 곳을 이어서 뒤질수록 소음이 이만큼씩 더 붙는다(1회 1배 → 2회 1.6배 → 3회 2.2배…)
  DEEP_CAP: 3, // 이어 뒤지기로 하루에 구역마다 더 나올 수 있는 물건 수
  // 이어 뒤지기 등급: n번째 뒤짐에서 흔한 것 / 드문 것 / 귀한 것이 나올 몫(합 1). 깊을수록 좋은 게 나온다
  LOOT_TIER: { 2: [0.8, 0.2, 0], 3: [0.55, 0.35, 0.1], 4: [0.35, 0.4, 0.25] },
  HOTPACK: 35, CHOCO: 12, TOOL_MULT: 0.6,
};

// ── 지도 ───────────────────────────────────────────────────
export const ZONES = {
  eaves:      { outside: true,  exits: ['checkpoint', 'roof'], glass: 'dorm', sill: true },
  checkpoint: { outside: true,  exits: ['eaves', 'dorm', 'market', 'pump', 'worksite'] },
  market:     { outside: true,  exits: ['checkpoint', 'pharmacy', 'residential'] },
  pharmacy:   { outside: true,  exits: ['market'], roofed: true },
  residential:{ outside: true,  exits: ['market'], roofed: true },
  pump:       { outside: true,  exits: ['checkpoint', 'school'] },
  school:     { outside: true,  exits: ['pump'], roofed: true },
  worksite:   { outside: true,  exits: ['checkpoint'] },
  dorm:       { outside: false, exits: ['checkpoint', 'roof'], glass: 'eaves', sill: true, box: true, receiver: true },
  roof:       { outside: true,  exits: ['eaves', 'dorm'] },
};

// ── 시각 ───────────────────────────────────────────────────
// t = 첫날 22:00부터 흐른 게임 분
const T0 = CFG.START_HOUR * 60;
export const clockOf = (t) => (T0 + t) % 1440;                  // 그날 0시부터 몇 분
export const dayOf = (t) => Math.floor((T0 + t) / 1440) + 1;    // 며칠째
export const tAt = (day, h) => (day - 1) * 1440 + h * 60 - T0;  // day일째 h시의 t
export const isDay = (t) => { const h = clockOf(t) / 60; return h >= 6 && h < 18; };
// 지금 게임 1분이 실제 몇 ms인가
// 이송 차량 앞뒤는 시간이 느려진다: 04:30~05:00 게임 1분 = 실제 3초, 차가 서 있는 동안은 10초 — 고민할 틈
const busSlow = (t) => { for (const b of CFG.BUSES) { const a = tAt(b.day, 4.5), h = tAt(b.day, 5), g = tAt(b.day, 5 + CFG.BUS_WAIT / 60); if (t >= h && t < g) return CFG.BUS_MS_PER_MIN; if (t >= a && t < h) return CFG.BUS_NEAR_MS_PER_MIN; } return 0; };
// 물린 직후 잘라 낼지 고르는 동안(골든타임) · 자르는 동안은 시간이 느리게 흐른다
function heliSlow(s) { return !!(s && s.heli && s.t >= s.heli.at - 10 && s.t <= s.heli.at + CFG.HELI_WIN); }
function biteSlow(s) { return !!(s && s.players && ROLES.some((r) => { const p = s.players[r]; return !p.dead && ((p.task && p.task.kind === 'amputate') || (p.bite && ampable(s, p))); })); }
export const msPerMin = (t, s) => (s && t === s.t && biteSlow(s) ? CFG.BITE_MS_PER_MIN : s && t === s.t && heliSlow(s) ? CFG.HELI_MS_PER_MIN : t < CFG.OPENING_END ? CFG.OPENING_MS : (!s || s.mode !== 'survival') && busSlow(t) ? busSlow(t) : isDay(t) ? CFG.DAY_MS_PER_MIN : CFG.MS_PER_MIN);
// 실제 ms를 지금 속도의 게임 분으로
const rt = (s, ms) => (ms * (s.speed || 1)) / msPerMin(s.t, s);
const SIZE = { jug: 2, note: 0, result: 0, pass: 0, key: 0, extinguisher: 2, ties: 0, choco: 0.5, hotpack: 0.5, scrap: 0.5 };
const FAR = new Set(['checkpoint-market', 'checkpoint-pump']);
export const isFar = (a, b) => FAR.has([a, b].sort().join('-'));
const HELPABLE = new Set(['search', 'fill', 'fixRadio', 'build', 'brew']);
const TAKEOVER = new Set(['search', 'fill', 'fixRadio', 'watch', 'build']);
const sizeOf = (i) => (SIZE[i.kind] ?? 1);

// ── 사건별로 닿는 관계 (self/same/glass/door/near/radio → 기록 종류) ──
const P = (o) => o;
export const PERCEIVE = {
  intro:        P({ self: 'self' }),
  leave:        P({ self: 'self', same: 'see', glass: 'see' }),
  underDark:    P({ self: 'self', same: 'see' }),
  enter:        P({ self: 'self', same: 'see', glass: 'see' }),
  search:       P({ same: 'see' }),
  searchDone:   P({ self: 'self' }),
  special:      P({ self: 'self' }),
  pick:         P({ self: 'self', same: 'see' }),
  drop:         P({ self: 'self', same: 'see' }),
  give:         P({ self: 'self', same: 'see' }),
  sillPut:      P({ self: 'self', same: 'see', glass: 'see' }),
  sillTake:     P({ self: 'self', same: 'see', glass: 'see' }),
  stash:        P({ self: 'self', same: 'see' }),
  inspectPass:  P({ self: 'self', same: 'see' }),
  inspectFail:  P({ self: 'self', same: 'see', near: 'hear' }),
  signStart:    P({ self: 'self', same: 'see' }),
  signDone:     P({ self: 'self', same: 'see' }),
  block:        P({ self: 'self', same: 'see', door: 'hear' }),
  release:      P({ self: 'self', same: 'see', door: 'hear' }),
  yield:        P({ self: 'self', same: 'see', door: 'hear' }),
  pullWin:      P({ self: 'self', same: 'see', door: 'hear' }),
  pullLose:     P({ self: 'self', same: 'see', door: 'hear' }),
  tug:          P({ self: 'self', same: 'see' }),
  tugEnd:       P({ self: 'self', same: 'see' }),
  lockStart:    P({ self: 'self', same: 'see', door: 'hear' }),
  lockDone:     P({ self: 'self', same: 'see', door: 'hear' }),
  unlockDone:   P({ self: 'self', same: 'see', door: 'hear' }),
  knock:        P({ self: 'self', same: 'hear', glass: 'hear', door: 'hear', near: 'hear' }),
  knock2:       P({ self: 'self', same: 'hear', glass: 'hear', door: 'hear', near: 'hear' }),
  penTurn:      P({ self: 'self', same: 'see' }),
  coffeeStart:  P({ self: 'self', same: 'see' }),
  scan:         P({ self: 'self', same: 'see' }),
  craftDone:    P({ self: 'self', same: 'see' }),
  talk:         P({ self: 'self', same: 'see' }),
  warm:         P({ self: 'self', same: 'see' }),
  flare:        P({ self: 'self', same: 'see', glass: 'see', near: 'see' }),
  snack:        P({ self: 'self', same: 'see' }),
  openCan:      P({ self: 'self', same: 'see' }),
  coffeeDone:   P({ self: 'self', same: 'see' }),
  mugDrink:     P({ self: 'self', same: 'see' }),
  mugPour:      P({ self: 'self', same: 'see' }),
  sip:          P({ self: 'self', same: 'see' }),
  penWrite:     P({ self: 'self', same: 'see' }),
  penLet:       P({ self: 'self', same: 'see' }),
  penHold:      P({ self: 'self', same: 'see' }),
  showWound:    P({ self: 'self', same: 'see', glass: 'see' }),
  sleeve:       P({ self: 'self', same: 'see' }),
  zAppear:      P({ self: 'self', same: 'see', glass: 'see', near: 'hear' }),
  zWarn:        P({ self: 'self' }),
  lungeMiss:    P({ self: 'self', same: 'see' }),
  graze:        P({ self: 'self', same: 'see', glass: 'see', near: 'hear', radio: 'radio' }),
  bite:         P({ self: 'self', same: 'see', glass: 'see', door: 'hear', near: 'hear', radio: 'radio' }),
  fight:        P({ self: 'self', same: 'see', glass: 'see', door: 'hear', near: 'hear' }),
  zWake:        P({ same: 'see', glass: 'see', near: 'hear' }),
  zFollow:      P({ same: 'see', glass: 'see', near: 'hear' }),
  zLured:       P({ same: 'see', near: 'hear' }),
  beacon:       P({ self: 'self', same: 'see', door: 'see' }),
  fightLose:    P({ self: 'self', same: 'see', glass: 'see', door: 'hear', near: 'hear', radio: 'radio' }),
  dodgeFail:    P({ self: 'self', same: 'see', glass: 'see' }),
  pushFail:     P({ self: 'self', same: 'see' }),
  weaponBroke:  P({ self: 'self', same: 'see' }),
  spray:        P({ self: 'self', same: 'see', glass: 'see', near: 'hear' }),
  zDown:        P({ self: 'self', same: 'see', glass: 'see', door: 'hear', near: 'hear' }),
  push:         P({ self: 'self', same: 'see', glass: 'see' }),
  cover:        P({ self: 'self', same: 'see' }),
  symptom:      P({ self: 'self', same: 'see', glass: 'see' }),
  symptomDrop:  P({ self: 'self', same: 'see' }),
  restrict:     P({ self: 'self', same: 'see', glass: 'see' }),
  exhausted:    P({ self: 'self', same: 'see', glass: 'see' }),
  diagnose:     P({ self: 'self', same: 'see', door: 'hear', near: 'hear' }),
  diagShared:   P({ same: 'see' }),
  inject:       P({ self: 'self', same: 'see' }),
  injectWaste:  P({ self: 'self', same: 'see' }),
  bandage:      P({ self: 'self', same: 'see' }),
  eat:          P({ self: 'self', same: 'see' }),
  drink:        P({ self: 'self', same: 'see' }),
  fixRadio:     P({ self: 'self', same: 'see' }),
  rest:         P({ self: 'self', same: 'see', glass: 'see' }),
  watch:        P({ self: 'self', same: 'see', glass: 'see' }),
  support:      P({ self: 'self', same: 'see' }),
  note:         P({ self: 'self', same: 'see' }),
  doorScratch:  P({ same: 'hear', door: 'hear' }),
  doorHeld:     P({ same: 'hear', door: 'hear' }),
  doorShove:    P({ same: 'see', door: 'hear' }),
  doorBreak:    P({ same: 'see', door: 'hear', near: 'hear', glass: 'see' }),
  brace:        P({ self: 'self', same: 'see' }),
  reinforceStart: P({ self: 'self', same: 'see' }),
  reinforceDone:  P({ self: 'self', same: 'see' }),
  zEnterDorm:   P({ same: 'see', door: 'hear', near: 'hear' }),
  noiseHint:    P({ same: 'hear', glass: 'hear', near: 'hear' }),
  cold:         P({ self: 'self' }),
  wake:         P({ self: 'self' }),
  built:        P({ self: 'self', same: 'see', glass: 'see' }),
  buildStart:   P({ self: 'self', same: 'see' }),
  offer:        P({ self: 'self', same: 'see' }),
  offerNo:      P({ self: 'self', same: 'see' }),
  meal:         P({ self: 'self', same: 'see' }),
  replay:       P({ self: 'self', same: 'see' }),
  care:         P({ self: 'self', same: 'see' }),
  careBite:     P({ self: 'self' }),
  lean:         P({ self: 'self', same: 'see', glass: 'see' }),
  answerSos:    P({ self: 'self', same: 'see' }),
  zHit:         P({ self: 'self', same: 'see', glass: 'see', near: 'hear' }),
  turn:         P({ self: 'self', same: 'see', glass: 'see', door: 'hear', near: 'hear', radio: 'radio' }),
  moan:         P({ self: 'self', same: 'hear', glass: 'see', door: 'hear', near: 'hear' }),
  zHold:        P({ self: 'self', same: 'see', glass: 'see' }),
  emote:        P({ self: 'self', same: 'see', glass: 'see' }),
  fillStart:    P({ self: 'self', same: 'see', near: 'hear' }),
  fillDone:     P({ self: 'self', same: 'see' }),
  hide:         P({ self: 'self', same: 'see' }),
  shareMap:     P({ self: 'self', same: 'see' }),
  carryWith:    P({ self: 'self', same: 'see' }),
  carryStop:    P({ self: 'self', same: 'see' }),
  help:         P({ self: 'self', same: 'see' }),
  takeOver:     P({ self: 'self', same: 'see' }),
  routeShift:   P({ self: 'self' }),
  scout:        P({ self: 'self', same: 'see' }),
  crowd:        P({ self: 'self', same: 'see', near: 'hear', radio: 'radio' }),
  board:        P({ self: 'self', same: 'see' }),
  busFull:      P({ self: 'self', same: 'see' }),
  boardFail:    P({ self: 'self', same: 'see' }),
  death:        P({ self: 'self', same: 'see', glass: 'see', door: 'hear', near: 'hear', radio: 'radio' }),
  listen:       P({ self: 'self', same: 'see' }),
  pipeStart:    P({ same: 'see', glass: 'see' }),
  pipe:         P({ self: 'self', same: 'see' }),
  shout:        P({ self: 'self', same: 'hear', glass: 'hear', door: 'hear', near: 'hear' }),
  // 입마개·케이블 타이
  zMuzzle:      P({ self: 'self', same: 'see' }),
  zTie:         P({ self: 'self', same: 'see' }),
  zUntie:       P({ self: 'self', same: 'see' }),
  zUntieSelf:   P({ self: 'self', same: 'see', glass: 'see' }),
  zBite:        P({ self: 'self', same: 'see' }),
  brewStart:    P({ self: 'self', same: 'see' }),
  ampAsk:       P({ self: 'self', same: 'see' }),
  ampNo:        P({ self: 'self', same: 'see' }),
  ampStart:     P({ self: 'self', same: 'see', glass: 'see' }),
  ampAid:       P({ self: 'self', same: 'see' }),
  ampDone:      P({ self: 'self', same: 'see', glass: 'see', door: 'hear', near: 'hear', radio: 'hear' }),
  ampLate:      P({ self: 'self', same: 'see' }),
  ampFail:      P({ self: 'self', same: 'see', glass: 'see', door: 'hear', near: 'hear' }),
  seep:         P({ same: 'see', glass: 'see' }),
  frost:        P({ self: 'self', same: 'see', glass: 'see' }),
  carveStart:   P({ self: 'self', same: 'see' }),
  carve:        P({ self: 'self', same: 'see' }),
  brewDone:     P({ self: 'self', same: 'see' }),
  medicate:     P({ self: 'self', same: 'see' }),
  lastStart:    P({ self: 'self', same: 'see', glass: 'see' }),
};
// 기억에 남는(함께 목격 카드 후보) 사건
const MEMORABLE = new Set(['meal', 'care', 'lean', 'built', 'emote', 'bite', 'inspectFail', 'signDone', 'pullWin', 'pullLose', 'block', 'zDown', 'push', 'cover',
  'showWound', 'give', 'inject', 'lockDone', 'tugEnd', 'diagShared', 'symptom', 'restrict', 'zMuzzle', 'zTie']);
const LOUD = new Set(['shout', 'bite', 'fight', 'zDown', 'knock', 'knock2', 'inspectFail', 'zEnterDorm', 'doorScratch', 'graze', 'doorBreak', 'doorShove']);

// ── 물건 ───────────────────────────────────────────────────
// 불빛: 휴대 조명이나 횃불
const hasLight = (s, r) => !!(hasKind(s, r, 'light') || hasKind(s, r, 'torch'));
export const ITEM_USE = {
  kit: 'diagnose', suppressant: 'inject', bandage: 'bandage', food: 'eat', water: 'drink', jug: 'drink',
  radio_broken: 'fixRadio', battery: 'fixRadio', painkiller: 'medicate', thermos: 'sip',
  hotpack: 'warm', choco: 'snack', can: 'openCan', flare: 'flare', trap: 'setTrap',
};

// ── 난수 (상태 안에 저장) ─────────────────────────────────────
function rng(s) {
  let t = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pickOne = (s, arr) => arr[Math.floor(rng(s) * arr.length)];
const between = (s, [a, b]) => a + rng(s) * (b - a);

// ── 새 판 ───────────────────────────────────────────────────
export function createGame(seed, now, opts = {}) {
  const s = {
    v: 1, seed, rng: seed | 0, t: 0, lastReal: now, speed: 1,
    phase: opts.phase || 'prologue', paused: false, pauseReason: null,
    biteMode: 'random', dev: !!opts.dev, mode: opts.mode === 'survival' ? 'survival' : 'story',
    players: {}, items: {}, zombies: {}, noise: { eaves: 0, checkpoint: 0, dorm: 0, roof: 0, market: 0, pump: 0, pharmacy: 0, residential: 0, school: 0, worksite: 0 },
    roofDoor: { locked: true }, beacon: { on: false, by: null, since: 0 }, checkpointOpen: true, regOpen: false, bcast: false,
    routes: { main: 'calm', alley: 'calm' }, morning: null, busHere: false, end: null,
    diary: [], lastDiaryT: 0, endDiary: { ren: null, akechi: null }, archive: opts.archive || [], feats: [],
    base: { boards: false, charger: false, purifier: false, beds: false, wallmap: false }, offer: null, stranger: null, sos: null,
    flags: {}, scene: null,
    sched: [], logs: { ren: [], akechi: [] }, logSeq: 0, nextId: 1,
    tug: null, lastGive: null, shared: [], epilogue: { ren: '', akechi: '' }, disclose: { ren: false, akechi: false },
    heard: { ren: {}, akechi: {} },
  };
  for (const r of ROLES) {
    s.players[r] = {
      role: r, zone: 'eaves', hp: 100, stamina: 85, cold: 10,
      passed: false, signed: false, task: null, stance: null, autoGuard: false,
      bite: null, sleeveDown: false, restricted: false, exhausted: false, down: false,
      blocking: null, supporting: null, supportedBy: null, asleep: false,
      searches: {}, lastSeen: { zone: 'eaves', t: 0 }, typing: 0, watchMin: 0, restMin: 0,
      ready: false, firstLine: '', listened: false, pipe: false, skipVote: false,
      thirst: 0, hunger: 0, dead: false, boarded: false, mready: false, scouted: null,
      marks: [], carrying: null, carryHelp: null, outing: null, lastStock: null, knownPass: {},
    };
  }
  // 시작 소지품
  addItem(s, 'water', { bag: 'ren' });
  addItem(s, 'radio_broken', { bag: 'akechi' });
  // 구호함
  for (const k of ['kit', 'suppressant', 'bandage', 'blanket', 'water', 'food', 'muzzle', 'ties', 'saw', 'coffee']) addItem(s, k, { box: true });
  addItem(s, 'thermos', { box: true }, { data: { full: false } });
  addItem(s, 'jug', { box: true }, { data: { left: 0 } }); // 빈 물통 하나
  // 상점가: 한정된 물자. 뒤질수록(각자 탐색 횟수) 더 깊이 있는 게 나온다
  for (const [k, need] of [['water', 1], ['food', 1], ['plank', 1], ['water', 2], ['plank', 2], ['cloth', 2], ['choco', 2], ['battery', 3], ['coffee', 3], ['water', 3], ['hotpack', 3], ['bandage', 4], ['can', 4]]) {
    addItem(s, k, { zone: 'market' }, { hidden: { ren: need, akechi: need } });
  }
  // 숨은 물건 (판마다 위치가 바뀜)
  const batteryAt = pickOne(s, ['eaves', 'roof']);
  const keyAt = 'eaves'; // 프롤로그의 렌 비밀: 배수관 뒤
  addItem(s, 'battery', { zone: batteryAt }, { hidden: { ren: 1, akechi: 1 } });
  addItem(s, 'key', { zone: keyAt }, { hidden: { ren: 1, akechi: 2 } }); // 렌 특기: 우회로 흔적을 먼저 알아봄
  addItem(s, 'blanket', { zone: pickOne(s, ['eaves', 'checkpoint']) }, { hidden: { ren: 1, akechi: 1 } });
  addItem(s, 'food', { zone: 'checkpoint' }, { hidden: { ren: 1, akechi: 1 } });
  addItem(s, 'plank', { zone: 'roof' }, { hidden: { ren: 2, akechi: 2 } });
  addItem(s, 'umbrella', { zone: 'eaves' }, { hidden: { ren: 1, akechi: 1 }, data: { dur: CFG.WEAPONS.umbrella.dur } });
  addItem(s, 'pipe', { zone: 'roof' }, { hidden: { ren: 2, akechi: 2 }, data: { dur: CFG.WEAPONS.pipe.dur } });
  addItem(s, 'extinguisher', { zone: 'checkpoint' }, { hidden: { ren: 2, akechi: 1 }, data: { dur: CFG.WEAPONS.extinguisher.dur } });
  addItem(s, 'water', { zone: pickOne(s, ['checkpoint', 'roof']) }, { hidden: { ren: 1, akechi: 1 } });
  // 약국: 털린 진열장 안쪽, 조제실 서랍
  for (const [k, need] of [['reagent', 1], ['alcohol', 1], ['syringe', 2], ['reagent', 2], ['cloth', 2], ['reagent', 3], ['syringe', 3], ['painkiller', 4]]) {
    addItem(s, k, { zone: 'pharmacy' }, { hidden: { ren: need, akechi: need } });
  }
  // 주택가 · 중학교 · 공사장: 저마다 잘 나오는 것이 다르다
  for (const [k, need] of [['food', 1], ['cloth', 1], ['can', 2], ['blanket', 3], ['painkiller', 2], ['hotpack', 3]]) addItem(s, k, { zone: 'residential' }, { hidden: { ren: need, akechi: need } });
  for (const [k, need] of [['water', 1], ['bandage', 1], ['food', 2], ['choco', 2], ['kit', 3], ['battery', 3]]) addItem(s, k, { zone: 'school' }, { hidden: { ren: need, akechi: need } });
  for (const [k, need] of [['plank', 1], ['plank', 1], ['ties', 2], ['tool', 3], ['flare', 3]]) addItem(s, k, { zone: 'worksite' }, { hidden: { ren: need, akechi: need } });
  addItem(s, 'pipe', { zone: 'worksite' }, { hidden: { ren: 2, akechi: 2 }, data: { dur: CFG.WEAPONS.pipe.dur } });
  s.keyAt = keyAt;
  // 일정
  const at = (t, kind, data = {}) => s.sched.push({ t, kind, data, done: false });
  at(0.01, 'intro');
  at(0.02, 'firstLines');
  at(8, 'pa', { key: 'paOpen' });
  at(CFG.CHECKPOINT_WARN, 'pa', { key: 'paWarn' });
  at(CFG.CHECKPOINT_CLOSE, 'close');
  at(CFG.LIGHTS_OUT, 'pa', { key: 'paLights' });
  at(1, 'pa', { key: 'paBroadcast' });
  at(CFG.BCAST_EARLY, 'bcastStart');
  at(CFG.BCAST_EARLY + CFG.BCAST_LEN, 'bcastEnd');
  at(CFG.REG_OPEN, 'regOpen');
  CFG.BROADCASTS.forEach((t) => at(t, 'broadcast', { n: 1 }));
  at(between(s, CFG.ZOMBIE1), 'zombie1');
  at(between(s, CFG.ZOMBIE2), 'zombie2');
  at(between(s, [tAt(2, 2), tAt(2, 4)]), 'nightEvent');
  at(tAt(2, 6), 'morning');
  if (s.mode === 'survival') { s.flags = s.flags || {}; s.flags.manMet = true; return s; } // 생존: 버스도 남자도 없다
  CFG.BUSES.forEach((b, i) => {
    at(tAt(b.day, 4.5), 'pa', { key: i === 0 ? 'paBus1' : 'paBus2' });
    at(tAt(b.day, 5), 'bus', { n: i, seats: b.seats });
    at(tAt(b.day, 5 + CFG.BUS_WAIT / 60), 'busGone', { n: i });
  });
  return s;
}

// 둘이 해낸 일 — 일지와 결산, 탈출 결정에 남는다
export function nextBusAt(s) {
  if (s.mode === 'survival') return null; for (const b of CFG.BUSES) if (s.t < tAt(b.day, 5 + CFG.BUS_WAIT / 60)) return tAt(b.day, 5); return tAt(CFG.BUSES[CFG.BUSES.length - 1].day, 5); }
function feat(s, key, a = {}) { s.feats.push({ t: Math.round(s.t), day: dayOf(s.t), key, a }); }
function addMark(p, m) {
  if (p.marks.some((x) => x.zone === m.zone && x.tag === m.tag && x.item === m.item && x.text === m.text)) return;
  p.marks.push({ zone: m.zone, tag: m.tag, item: m.item || null, text: m.text || '', t: m.t || 0 });
  if (p.marks.length > 12) p.marks.shift();
}
export function addItem(s, kind, loc, extra = {}) {
  const id = 'i' + s.nextId++;
  s.items[id] = { id, kind, loc, found: !extra.hidden, hidden: extra.hidden || null, data: extra.data || null };
  return s.items[id];
}

// ── 기록 ───────────────────────────────────────────────────
function log(s, r, k, key, a = {}) {
  const L = s.logs[r];
  L.push({ id: ++s.logSeq, t: Math.round(s.t * 10) / 10, k, key, a });
  if (L.length > 400) L.splice(0, L.length - 400);
}

export function relation(s, fromZone, evZone) {
  if (fromZone === evZone) return 'same';
  if (ZONES[fromZone].glass === evZone) return s.base && s.base.boards ? 'near' : 'glass';
  const pair = [fromZone, evZone].sort().join('-');
  if (pair === 'dorm-roof') return s.roofDoor.locked ? 'door' : 'near';
  if (ZONES[fromZone].exits.includes(evZone)) return 'near';
  return 'none';
}

export function radioLink(s) {
  if (ROLES.some((q) => { const t = s.players[q].task; return t && t.kind === 'move' && t.data && t.data.route === 'under'; })) return null;
  const holder = ROLES.find((r) => bagOf(s, r).some((i) => i.kind === 'radio' && (!i.data || i.data.charge == null || i.data.charge > 0)));
  if (!holder) return null;
  const o = other(holder);
  // 받는 쪽은 숙직실 수신기 곁이거나 옥상(트인 곳이라 잘 잡힌다)
  const bz = s.players[o].zone, hz = s.players[holder].zone;
  if ((bz === 'dorm' || bz === 'roof') && hz !== 'dorm' && hz !== 'roof') return { holder, base: o };
  return null;
}

function emit(s, type, who, zone, a = {}) {
  const table = PERCEIVE[type] || { self: 'self' };
  const got = {};
  const link = radioLink(s);
  for (const r of ROLES) {
    const p = s.players[r];
    let rel = who === r ? 'self' : relation(s, p.zone, zone);
    if (p.asleep && rel !== 'self') {
      if (LOUD.has(type) && (rel === 'same' || rel === 'door' || rel === 'near')) wake(s, r);
      else if (rel === 'same' || rel === 'glass') rel = 'none';
    }
    let kind = table[rel];
    let useRel = rel;
    if (!kind && table.radio && link && who !== r && (link.holder === who || link.base === who)) {
      kind = 'radio'; useRel = 'radio';
    }
    if (!kind) continue;
    got[r] = useRel;
    log(s, r, kind, type + '.' + useRel, { who, ...a });
    if (who && who !== r && (useRel === 'same' || useRel === 'glass')) p.lastSeen = { zone, t: s.t };
  }
  if (WITNESSED.has(type) && who) {
    const o2 = other(who);
    if (got[o2] && got[o2] !== 'self') { s.flags = s.flags || {}; s.flags['saw_' + type + '_' + who] = true; }
  }
  if (MEMORABLE.has(type) && ROLES.every((r) => got[r] === 'self' || got[r] === 'same')) {
    s.shared.push({ t: s.t, type, a: { who, ...a } });
  }
  overlookLog(s, type, zone, a, got);
  return got;
}

// ── 옥상 관측: 옥상에 있는 쪽만 바깥 구역의 움직임을 내려다본다 ─────────────
const OVERLOOK_ZONES = ['eaves', 'checkpoint', 'market', 'pump'];
const LIT = new Set(['checkpoint', 'pump']); // 밤에도 가로등 아래는 보인다
const OVERLOOK_TYPES = new Set(['zAppear', 'zFollow', 'zWake', 'crowd', 'zLured']);
const canSee = (s, z) => isDay(s.t) || LIT.has(z) || (z === 'market' && !!(s.beacon && s.beacon.on));
function watchers(s) { return ROLES.filter((r) => { const p = s.players[r]; return p.zone === 'roof' && !p.asleep && !p.dead && !p.boarded; }); }
function overlookLog(s, type, zone, a, got) {
  if (!OVERLOOK_TYPES.has(type) || !OVERLOOK_ZONES.includes(zone) || !canSee(s, zone)) return;
  for (const r of watchers(s)) if (!got[r]) log(s, r, 'see', 'overlook.' + type, { zone, from: a.from || null, ty: a.ty || null });
}
function overlookView(s, r) {
  const p = s.players[r], o = s.players[other(r)];
  if (p.zone !== 'roof' || p.asleep || p.dead) return null;
  return OVERLOOK_ZONES.map((z) => {
    const vis = canSee(s, z), zz = zombieIn(s, z);
    const loot = r === 'akechi' && vis ? itemsAt(s, z).some((i) => !i.found && i.hidden && !i.hiddenBy) : null;
    return { zone: z, vis, loot, zombie: vis && zz ? { ty: zz.ty || 'walker', st: zz.st } : null, heard: !vis && (s.noise[z] || 0) >= 2, noise: vis ? Math.round((s.noise[z] || 0) * 10) / 10 : null, partner: vis && o.zone === z && !o.dead && !o.boarded };
  });
}

const WITNESSED = new Set(['replay', 'pipe', 'listen', 'hide', 'unlockDone', 'lockDone', 'diagShared', 'give']);
function wake(s, r) {
  const p = s.players[r];
  if (!p.asleep) return;
  p.asleep = false;
  if (p.task && p.task.kind === 'rest') p.task = null;
  log(s, r, 'self', 'wake.self', {});
}

// ── 도우미 ─────────────────────────────────────────────────
export const bagOf = (s, r) => Object.values(s.items).filter((i) => i.loc.bag === r);
const itemsAt = (s, z) => Object.values(s.items).filter((i) => i.loc.zone === z);
const boxItems = (s) => Object.values(s.items).filter((i) => i.loc.box);
const sillItems = (s) => Object.values(s.items).filter((i) => i.loc.sill);
const zombieIn = (s, z) => Object.values(s.zombies).find((zb) => zb.zone === z);
// 입마개를 쓰고 손목이 묶인 몸: 달려들지 않고 묶은 사람을 따라다닌다
const ARMS = ['larm', 'rarm'], LEGS = ['lleg', 'rleg'];
const lostOf = (p) => p.lost || [];
const armLost = (p) => lostOf(p).some((x) => ARMS.includes(x));
const legsLost = (p) => lostOf(p).filter((x) => LEGS.includes(x)).length;
const HANDWORK = new Set(['search', 'lock', 'unlock', 'fill', 'build', 'brew', 'bandage', 'reinforce', 'fixRadio', 'pipe', 'sign', 'carve', 'diagnose', 'inject']);
const BLADES = ['saw', 'knife'];
const BINDS = ['bandage', 'cloth'];
// 지금 잘라 낼 수 있는 물림인가(골든타임 안, 자를 수 있는 자리)
export function ampable(s, p) {
  const b = p.bite;
  return !!(b && b.part && b.part !== 'torso' && !lostOf(p).includes(b.part) && s.t - b.t <= CFG.GOLDEN);
}
const findKind = (s, rs, kinds) => { for (const k of kinds) for (const r of rs) { const it = bagOf(s, r).find((i) => i.kind === k); if (it) return it; } return null; };
const tame = (z) => !!(z && z.of && z.muzzled && z.tiedTo);
const bodyOf = (s, r) => Object.values(s.zombies).find((x) => x.of === r) || null;
// 조제대 재료: 가방 + (약국이면) 약국 바닥에 드러난 것
export function brewPool(s, r) {
  const p = s.players[r];
  return [...bagOf(s, r), ...(p.zone === 'pharmacy' ? itemsAt(s, 'pharmacy').filter((i) => i.found) : [])];
}
const brewReady = (s, r, id) => { const B = CFG.BREW[id]; if (!B) return false; const pool = brewPool(s, r); return Object.entries(B.need).every(([k, n]) => pool.filter((i) => i.kind === k).length >= n); };
const muzzleItem = (s, r) => bagOf(s, r).find((i) => i.kind === 'muzzle') || bagOf(s, r).find((i) => i.kind === 'cloth') || null;

const occupants = (s, z) => ROLES.filter((r) => s.players[r].zone === z && !s.players[r].dead && !s.players[r].boarded);
const hasKind = (s, r, k) => bagOf(s, r).find((i) => i.kind === k);
const mult = (p) => (p.bite && p.bite.stage >= 1 && (!p.bite.suppressed || p.bite.penalty) ? 1.5 : 1);
function spend(p, n) { p.stamina = Math.max(0, p.stamina - n * mult(p)); }

export function canPass(s, from, to) {
  if (!ZONES[from].exits.includes(to)) return false;
  const pair = [from, to].sort().join('-');
  if (pair === 'checkpoint-dorm') return s.checkpointOpen;
  if (pair === 'dorm-roof') return !s.roofDoor.locked;
  return true;
}
function passBlockReason(s, p, to) {
  const pair = [p.zone, to].sort().join('-');
  if (pair === 'checkpoint-dorm' && !s.checkpointOpen) return 'closed';
  if (p.zone === 'checkpoint' && to === 'dorm' && !p.passed) return 'notPassed';
  if (pair === 'dorm-roof' && s.roofDoor.locked) return 'locked';
  return null;
}
function selfMobile(p) { return !p.restricted && !p.exhausted && !p.down && legsLost(p) < 2; }

function itemReachable(s, r, it) {
  const p = s.players[r];
  if (it.loc.bag === r) return true;
  if (it.loc.zone === p.zone && (it.found || it.hiddenBy === r)) return true;
  if (it.loc.box && p.zone === 'dorm') return true;
  if (it.loc.sill && ZONES[p.zone].sill && !s.base.boards) return true;
  return false;
}

function startTask(s, r, kind, dur, data = {}, opts = {}) {
  const p = s.players[r];
  if (p.blocking) releaseBlock(s, r);
  if (p.asleep) p.asleep = false;
  const z = zombieIn(s, p.zone);
  // 후유증: 팔을 잃으면 손일이 느리고, 다리를 잃으면 부축 없이는 걸음이 느리다
  if (HANDWORK.has(kind) && armLost(p)) dur *= CFG.ONEHAND_MULT * (lostOf(p).filter((x) => ARMS.includes(x)).length > 1 ? 1.4 : 1);
  if ((kind === 'move' || kind === 'retreat') && legsLost(p) && !p.supportedBy) dur *= CFG.LEG_MULT;
  if (r === 'ren' && ((kind === 'search' && ZONES[p.zone].outside) || kind === 'brew' || kind === 'reinforce')) dur /= CFG.REN_FAST;
  if ((kind === 'reinforce' || kind === 'build') && hasKind(s, r, 'tool')) dur *= CFG.TOOL_MULT;
  p.task = { kind, dur, prog: 0, data, paused: false, blockedBy: null, interruptible: !!opts.interruptible, contested: false };
  // 달려듦 예고 중에 하던 일을 새로 시작하면 위험을 감수한 것으로 본다
  if (z && z.st === 'warn' && !['retreat', 'move', 'fight', 'push'].includes(kind)) { p.stance = 'persist'; p.autoGuard = false; }
  return p.task;
}
function cancelTask(s, r) {
  const p = s.players[r];
  if (!p.task) return;
  if (p.task.kind === 'tug') return;
  if (p.task.blockedBy) { const b = s.players[p.task.blockedBy]; b.blocking = null; }
  p.task = null; p.autoGuard = false;
}
// ── 밤에 할 일 ──
const nightKey = (s) => { const h = clockOf(s.t) / 60; return h >= 12 ? dayOf(s.t) : dayOf(s.t) - 1; }; // 그날 밤(저녁~새벽)을 하나로
const nextMorning = (s) => (clockOf(s.t) / 60 >= 6 ? dayOf(s.t) + 1 : dayOf(s.t));
const rollRoutes = (s, day) => (s.mode !== 'survival' && day === 2 ? { main: 'calm', alley: 'calm' } : { main: rng(s) < 0.5 ? 'crowd' : 'calm', alley: rng(s) < 0.3 ? 'crowd' : 'calm' });
const mendable = (s, r) => bagOf(s, r).find((i) => CFG.WEAPONS[i.kind] && i.data && i.data.dur < CFG.WEAPONS[i.kind].dur);
function craftReady(s, r, id) {
  const B = CFG.CRAFT[id]; if (!B) return false;
  const pool = [...bagOf(s, r), ...dormStock(s)];
  if (id === 'mend' && !mendable(s, r)) return false;
  if (id === 'mend' && hasKind(s, r, 'tool')) return true;
  if (B.night && isDay(s.t)) return false;
  if (id === 'spikes' && s.base.spikes) return false;
  return Object.entries(B.need).every(([k, n]) => pool.filter((i) => i.kind === k).length >= n);
}
const TALKS = ['leblanc', 'before', 'tomorrow', 'fear', 'lean'];
// ── 커피 ──
const mugsOn = (s) => Object.values(s.items).filter((i) => i.kind === 'mug' && i.loc.table);
const hotNow = (s, i) => !!(i.data && i.data.full && s.t < i.data.hotUntil);
function coffeeFate(s, i, fate) {
  const b = s.flags && s.flags.brews && s.flags.brews[i.data.brew];
  if (b) b.mugs[i.data.slot] = fate;
}
function drinkCoffee(s, r, hot, src) {
  const p = s.players[r];
  if (hot) p.cold = Math.max(0, (p.cold || 0) - CFG.COFFEE_WARM);
  p.stamina = Math.min(100, p.stamina + CFG.COFFEE_ST);
  s.flags = s.flags || {};
  if (r === 'akechi' && src.by === 'ren') { if (s.flags.n2Coffee) s.flags.coffeeAfterPromise = true; else s.flags.akechiHadCoffee = true; }
}
// 숙직실에 들어서면 탁자 위 머그가 눈에 들어온다 — 지난번과 달라졌을 때만
function tableLook(s, r, silent) {
  const p = s.players[r];
  const ms = mugsOn(s); if (!ms.length) { p.tableSeen = ''; return; }
  const hot = ms.filter((i) => hotNow(s, i)).length, full = ms.filter((i) => i.data.full).length;
  const sig = `${ms.map((i) => i.id).join(',')}:${full}:${hot}`;
  if (p.tableSeen === sig) return;
  p.tableSeen = sig;
  if (silent) return;
  log(s, r, 'see', 'table.see', { n: ms.length, hot, cold: full - hot, empty: ms.length - full });
}
const KNOCK_PACT_RE = /(두|2)\s*번/;
// 펜을 돌려 내민 것에 대한 대답: write(자기 이름부터) · let(종이에서 손을 뗀다) · hold(계속 누른다 / 마지막까지 안 잡는다)
function resolvePenTurn(s, ans, timeout) {
  const pt = s.penTurn; if (!pt) return;
  s.penTurn = null;
  const a = s.players[pt.from], b = s.players[pt.to];
  if (a.task && a.task.kind === 'sign') a.task = null;
  if (b.blocking === pt.from) b.blocking = null;
  s.flags = s.flags || {};
  if (s.flags.signBlocked && !s.flags.signOutcome) s.flags.signOutcome = ans === 'write' ? 'turnWrote' : ans === 'let' ? 'turnLet' : 'turnHeld';
  s.flags.penTurn = { from: pt.from, to: pt.to, ans, timeout: !!timeout, day: dayOf(s.t) };
  if (ans === 'write') {
    emit(s, 'penWrite', pt.to, b.zone, { to: pt.from });
    startTask(s, pt.to, 'sign', CFG.DUR.sign, {}, { interruptible: true });
  } else emit(s, ans === 'let' ? 'penLet' : 'penHold', pt.to, b.zone, { to: pt.from, timeout: !!timeout });
}
function releaseBlock(s, r) {
  const p = s.players[r];
  if (!p.blocking) return;
  const t = s.players[p.blocking];
  if (t.task && t.task.blockedBy === r) t.task.blockedBy = null;
  p.blocking = null;
}

// ── 안전할 때 다음 일까지 시간 넘기기(둘 다 동의) ─────────────────
const SKIP_STOPS = new Set(['pa', 'close', 'broadcast', 'regOpen', 'bcastStart', 'morning', 'gateOpen', 'gateClose', 'noon', 'bus', 'nightEvent', 'drop']);
export function skipOk(s) {
  if (s.phase !== 'play' || s.paused) return false;
  if (s.scene) return false;
  // 살아서 남아 있는 사람만 따진다: 죽었거나 차에 탄 쪽은 막지 않는다
  const act = skipVoters(s);
  if (!act.length || !act.every((r) => s.players[r].zone === 'dorm')) return false;
  { const zd = zombieIn(s, 'dorm'); if (!s.roofDoor.locked || (zd && !tame(zd)) || s.tug) return false; }
  return true;
}
const skipVoters = (s) => ROLES.filter((r) => !s.players[r].dead && !s.players[r].boarded);
function skipTarget(s) {
  const next = s.sched.filter((e) => !e.done && e.t > s.t + 0.2 && SKIP_STOPS.has(e.kind)).sort((a, b) => a.t - b.t)[0];
  return next ? next.t : s.t + 60;
}
function fastForward(s, now) {
  const from = s.t, target = skipTarget(s);
  for (const r of ROLES) { s.players[r].skipVote = false; const p = s.players[r]; if (p.task && isFinite(p.task.dur)) p.task = null; }
  while (s.t < target - 0.01 && s.phase === 'play' && skipOk(s)) step(s, Math.min(CFG.STEP, target - s.t));
  s.lastReal = now;
  for (const r of ROLES) log(s, r, 'self', 'skip.self', { from: Math.round(from), to: Math.round(s.t) });
}

// ── 시간 진행 ───────────────────────────────────────────────
export function advance(s, now) {
  if (s.phase !== 'play' || s.paused) { s.lastReal = now; return; }
  let ms = Math.min(now - s.lastReal, 10 * 60 * 1000);
  s.lastReal = now;
  while (ms > 1e-6 && s.phase === 'play') {
    const rate = msPerMin(s.t, s) / s.speed; // 실제 ms / 게임 분
    const d = Math.min(CFG.STEP, ms / rate);
    step(s, d);
    ms -= d * rate;
  }
}

function step(s, d) {
  s.t += d;
  for (const ev of s.sched) if (!ev.done && s.t >= ev.t) { ev.done = true; fire(s, ev); }
  for (const r of ROLES) stepPlayer(s, r, d);
  for (const z of Object.values(s.zombies)) stepZombie(s, z, d);
  stepNoise(s, d);
  if (s.penTurn) {
    const pt = s.penTurn, a = s.players[pt.from], b = s.players[pt.to];
    if (s.t >= pt.until || a.dead || b.dead || a.zone !== b.zone || !(a.task && a.task.kind === 'sign')) resolvePenTurn(s, 'hold', true);
  }
  if (s.frost && s.t >= s.frost.until) { const fz = s.frost; s.frost = null; for (const q of ROLES) { const pq = s.players[q]; if (!pq.dead && (pq.zone === 'eaves' || pq.zone === 'dorm')) log(s, q, 'see', 'frostGone', { text: fz.text }); } }
  // 같은 방/창 너머면 '마지막으로 본 곳' 갱신
  for (const r of ROLES) {
    const p = s.players[r], o = s.players[other(r)];
    const rel = relation(s, p.zone, o.zone);
    if (!p.asleep && (rel === 'same' || rel === 'glass')) p.lastSeen = { zone: o.zone, t: s.t };
  }
  if (!skipOk(s)) for (const r of ROLES) s.players[r].skipVote = false;
  if (s.offer && s.t > (s.offer.until ?? s.offer.t + 5)) s.offer = null;
  sceneTick(s);
  for (const r of ROLES) { const p = s.players[r]; if (p.crowdAsk && s.t >= p.crowdAsk.until) crowdResolve(s, r, 'run'); }
  for (const r of ROLES) { const p = s.players[r]; if (p.lean && !(p.task && p.task.kind === 'rest')) p.lean = null; }
  stepDead(s);
  if (s.phase === 'play' && ROLES.every((r) => s.players[r].dead)) endRun(s, 'death', s.flags && s.flags.lost ? s.flags.lost.who : null);
  // 탈출한 사람이 있고, 남은 사람이 없으면(버스에 타 기다리는 사람도 없으면) 끝
  if (s.phase === 'play' && ROLES.some((r) => s.players[r].escaped) && ROLES.every((r) => s.players[r].dead || s.players[r].boarded) && !ROLES.some((r) => s.players[r].boarded && !s.players[r].escaped)) endRun(s, 'escape');
}

// 죽은 쪽: 좀비 몸(전환) 또는 유령(그 밖의 죽음)
function stepDead(s) {
  for (const r of ROLES) {
    const p = s.players[r], o = s.players[other(r)];
    if (!p.dead) continue;
    const today = dayOf(s.t);
    if (p.turned && !p.ghost) {
      const z = Object.values(s.zombies).find((x) => x.of === r);
      if (!z) {
        // 몸이 쓰러졌다 — 이제는 유령
        p.zmove = null;
        p.ghost = { left: CFG.GHOST_SIGNALS, day: today };
        log(s, r, 'self', 'zombieGone.self', {});
      } else {
        if (p.zuntie && s.t >= p.zuntie.at) {
          p.zuntie = null;
          if (z.tiedTo) {
            z.tiedTo = null;
            if (!z.muzzled) { z.st = 'approach'; z.until = s.t + rt(s, CFG.APPROACH_MS); } else z.st = 'idle';
            emit(s, 'zUntieSelf', r, z.zone, { zo: z.zo, of: z.of, ty: z.ty });
          }
        }
        if (p.zmove && s.t >= p.zmove.at) {
          const from = z.zone, to = p.zmove.to; p.zmove = null;
          if (!zombieIn(s, to) || zombieIn(s, to) === z) {
            z.zone = to; z.st = 'idle'; z.until = 0;
            emit(s, 'zFollow', null, to, { zo: z.zo, of: z.of, ty: z.ty, from });
          }
        }
        p.zone = z.zone;
      }
    }
    if (p.ghost) {
      if (!o.dead && !o.boarded) p.zone = o.zone;
    }
  }
}

// 죽은 쪽이 할 수 있는 것. null이면 평소 규칙(할 수 없음)으로 넘긴다
const GHOST_KINDS = ['flicker', 'static', 'knock'];
function deadCmd(s, r, cmd) {
  const p = s.players[r], o = s.players[other(r)];
  const z = p.turned && !p.ghost ? Object.values(s.zombies).find((x) => x.of === r) : null;
  if (z) {
    if (cmd.type === 'zuntie') {
      if (!z.tiedTo) return ERR('notTied');
      if (p.zuntie) return ERR('already');
      p.zuntie = { at: s.t + CFG.ZUNTIE };
      log(s, r, 'self', 'zUntieStart.self', {});
      return OK;
    }
    if (cmd.type === 'zmove') {
      if (z.tiedTo) return ERR('zTied');
      const to = cmd.to;
      if (!ZONES[z.zone].exits.includes(to)) return ERR('notHere');
      if (to === 'dorm' && !(z.zone === 'roof' && !s.roofDoor.locked)) return ERR('zNoDorm');
      if (zombieIn(s, to)) return ERR('zOccupied');
      p.zmove = { to, at: s.t + CFG.ZMOVE };
      log(s, r, 'self', 'zMove.self', { to });
      return OK;
    }
    if (cmd.type === 'zstay') { p.zmove = null; return OK; }
    if (cmd.type === 'zhold') {
      if (!p.zhold || p.zhold.left <= 0) return ERR('zHoldSpent');
      if (!['approach', 'warn'].includes(z.st)) return ERR('zNothing');
      p.zhold.left--;
      z.st = 'approach'; z.until = Math.max(z.until || 0, s.t) + CFG.ZHOLD_ADD;
      emit(s, 'zHold', r, z.zone, {});
      return OK;
    }
    return null;
  }
  if (p.ghost) {
    if (cmd.type === 'ghost') {
      const k = cmd.k;
      if (!GHOST_KINDS.includes(k)) return ERR('notHere');
      if (o.dead || o.boarded) return ERR('out');
      if (p.ghost.left <= 0) return ERR('ghostSpent');
      p.ghost.left--;
      const kind = k === 'static' ? 'radio' : k === 'knock' ? 'hear' : 'see';
      const pact = k === 'knock' && s.flags && s.flags.knockPact;
      if (pact) { log(s, o.role, 'hear', o.zone === 'dorm' ? 'knock2.door' : 'knock2.near', {}); s.flags.pactEcho = (s.flags.pactEcho || 0) + 1; }
      else log(s, o.role, kind, 'ghost.' + k, { zone: o.zone, asleep: o.asleep });
      log(s, r, 'self', 'ghostSent.self', { k });
      s.flags = s.flags || {}; s.flags['ghostSent_' + r] = (s.flags['ghostSent_' + r] || 0) + 1;
      return OK;
    }
    if (cmd.type === 'say') { log(s, r, 'self', 'ghostSay.self', { text: String(cmd.text || '').slice(0, 140) }); return OK; }
    return null;
  }
  return null;
}

function fire(s, ev) {
  switch (ev.kind) {
    case 'intro':
      for (const r of ROLES) log(s, r, 'self', 'intro.self', { who: r });
      break;
    case 'firstLines':
      for (const q of ROLES) {
        const text = s.players[q].firstLine;
        if (text) for (const r of ROLES) log(s, r, 'chat', 'say', { who: q, text });
      }
      break;
    case 'pa':
      for (const r of ROLES) { wakeIfAsleepPA(s, r, ev.data.key); log(s, r, 'pa', ev.data.key, {}); }
      if (ev.data.key === 'paWarn' || ev.data.key === 'paOpen') for (const r of ROLES) s.heard[r].closeAt = CFG.CHECKPOINT_CLOSE;
      break;
    case 'close':
      s.checkpointOpen = false;
      for (const r of ROLES) {
        log(s, r, 'pa', 'paClosed', {});
        const p = s.players[r];
        if (p.task && p.task.kind === 'sign') { p.task = null; log(s, r, 'self', 'signLate.self', {}); }
        if (p.task && p.task.kind === 'move') {
          const pair = [p.zone, p.task.data.to].sort().join('-');
          if (pair === 'checkpoint-dorm') { p.task = null; log(s, r, 'self', 'gateShut.self', {}); }
        }
      }
      break;
    case 'broadcast': {
      const link = radioLink(s);
      for (const r of ROLES) {
        const p = s.players[r];
        const hears = p.zone === 'dorm' || hasKind(s, r, 'radio');
        if (!hears) continue;
        if (p.asleep) wake(s, r);
        log(s, r, 'radio', 'broadcast' + ev.data.n, {});
        if (ev.data.n === 1) p.knowsUnder = true;
        if (r === 'akechi') log(s, r, 'self', 'special.akechi' + ev.data.n, {});
      }
      void link;
      break;
    }
    case 'zombie1': {
      // 처마에 누가 있으면 처마, 아니면 사람이 있는 바깥 구역, 없으면 처마
      const zs = ROLES.map((r) => s.players[r].zone);
      const outs = zs.filter((z) => ZONES[z].outside);
      spawnZombie(s, zs.includes('eaves') ? 'eaves' : outs.length ? pickOne(s, outs) : 'eaves', { ty: 'walker' });
      break;
    }
    case 'bcastStart':
      s.bcast = true;
      for (const r of ROLES) {
        const p = s.players[r];
        if (p.zone === 'dorm' || hasKind(s, r, 'radio')) { if (p.asleep) wake(s, r); log(s, r, 'radio', 'bcastHead', {}); }
      }
      break;
    case 'bcastEnd':
      s.bcast = false;
      for (const r of ROLES) {
        const p = s.players[r];
        if (p.task && p.task.kind === 'listen') { p.task = null; log(s, r, 'self', 'bcastCut.self', {}); }
      }
      break;
    case 'regOpen':
      s.regOpen = true;
      for (const r of ROLES) log(s, r, 'pa', 'paRegOpen', {});
      break;
    case 'zombie2':
      spawnZombie(s, 'roof');
      break;
    case 'morning': morning(s); break;
    case 'rationDue': resolveRation(s); break;
    case 'gateOpen':
      addItem(s, 'food', { zone: 'market' }, { hidden: { ren: 1, akechi: 1 } });
      addItem(s, 'water', { zone: rng(s) < 0.5 ? 'market' : 'checkpoint' }, { hidden: { ren: 1, akechi: 1 } });
      { const pool = CFG.WEAPON_DAILY, kind = pool[Math.floor(rng(s) * pool.length)]; addItem(s, kind, { zone: rng(s) < 0.6 ? 'market' : 'pump' }, { hidden: { ren: 1, akechi: 1 }, data: { dur: CFG.WEAPONS[kind].dur } }); }
      s.checkpointOpen = true; s.regOpen = true;
      for (const r of ROLES) { s.players[r].passed = false; log(s, r, 'pa', 'paGateOpen', {}); }
      break;
    case 'gateClose':
      s.checkpointOpen = false;
      for (const r of ROLES) {
        log(s, r, 'pa', 'paGateClose', {});
        const p = s.players[r];
        if (p.task && p.task.kind === 'move' && [p.zone, p.task.data.to].sort().join('-') === 'checkpoint-dorm') { p.task = null; log(s, r, 'self', 'gateShut.self', {}); }
        if (p.task && p.task.kind === 'sign') p.task = null;
      }
      break;
    case 'noon': break;
    case 'nightEvent': nightEvent(s); break;
    case 'drop': if (s.mode === 'survival') survivalDrop(s); break;
    case 'dropZ': if (s.mode === 'survival' && s.drop && !zombieIn(s, s.drop.zone)) spawnZombie(s, s.drop.zone, { ty: 'horde' }); break;
    case 'strangerEnd': {
      const st = s.stranger; s.stranger = null;
      if (!st) break;
      const gift = sillItems(s).find((i) => ['water', 'food', 'jug', 'bandage', 'blanket'].includes(i.kind));
      for (const r of ROLES) if (s.players[r].zone === 'dorm' || s.players[r].zone === 'eaves') {
        log(s, r, 'hear', gift ? 'nStrangerThanks' : 'nStrangerGone', { item: gift ? gift.kind : null });
        // 관리인: 물을 받으면 명단의 다른 쓰임과 열쇠 · 지하 계단을 털어놓고, 못 받으면 한 마디만 남긴다
        if (st.man) { if (gift) { log(s, r, 'hear', 'nManTell1', {}); log(s, r, 'hear', 'nManTell2', {}); s.players[r].knowsUnder = true; } else log(s, r, 'hear', 'nManPart', {}); }
      }
      if (st.man) s.flags.manTold = gift ? 'full' : 'part';
      if (gift) { delete s.items[gift.id]; feat(s, 'stranger', { item: gift.kind }); }
      break;
    }
    case 'heliNear': {
      if (!s.heli) break;
      for (const r of ROLES) { const p = s.players[r]; if (p.dead || p.boarded) continue; if (p.asleep && (p.zone === 'dorm' || p.zone === 'roof')) wake(s, r); if (['dorm', 'roof', 'eaves', 'checkpoint'].includes(p.zone) || hasKind(s, r, 'radio')) log(s, r, 'hear', 'heliNear', { known: s.heli.known.includes(r) }); }
      break;
    }
    case 'heliGone': {
      if (!s.heli || s.heli.gone) break;
      s.heli.gone = true;
      const took = ROLES.filter((r) => s.players[r].escaped === 'heli');
      if (!took.length) { s.flags = s.flags || {}; s.flags.heliMissed = s.heli.landed ? 'left' : 'noSignal'; }
      for (const r of ROLES) { const p = s.players[r]; if (p.dead || p.boarded) continue; if (['dorm', 'roof', 'eaves', 'checkpoint'].includes(p.zone)) log(s, r, 'hear', s.heli.landed ? 'heliLeave' : 'heliPass', {}); }
      break;
    }
    case 'trapRing': {
      const tz = ev.data.zone; let pulled = 0;
      for (const n of ZONES[tz].exits) { const zz = zombieIn(s, n); if (zz && !zz.of && ZONES[n].outside && n !== 'roof' && !zombieIn(s, tz)) { zz.zone = tz; pulled++; } }
      const here = zombieIn(s, tz);
      if (here && !here.of) { here.st = 'stun'; here.until = s.t + CFG.TRAP_STUN; }
      addNoise(s, tz, 1);
      for (const r of ROLES) { const p = s.players[r]; if (p.dead || p.boarded) continue; if (p.zone === tz || ZONES[tz].exits.includes(p.zone)) log(s, r, 'hear', 'trapRing', { zone: tz, caught: !!here, here: p.zone === tz }); }
      break;
    }
    case 'manTurn': {
      // 계단참에 들인 관리인이 새벽에 전환된다 — 옥상 쪽에서 철문을 긁기 시작한다
      spawnZombie(s, 'roof', { force: true, ty: 'walker' });
      for (const r of ROLES) { const p = s.players[r]; if (p.dead || p.boarded) continue; if (p.zone === 'dorm' || p.zone === 'roof') { if (p.asleep) wake(s, r); log(s, r, 'hear', 'nManTurn', {}); } }
      break;
    }
    case 'sosReply': {
      const who = ev.data.who;
      addItem(s, 'water', { zone: 'market' }, { hidden: { ren: 1, akechi: 1 } });
      addItem(s, 'water', { zone: 'market' }, { hidden: { ren: 1, akechi: 1 } });
      addMark(s.players[who], { zone: 'market', tag: 'custom', text: '약국 뒤 창고 — 물', t: Math.round(s.t) });
      for (const r of ROLES) if (s.players[r].zone === 'dorm' || hasKind(s, r, 'radio')) log(s, r, 'radio', 'nSosReply', {});
      feat(s, 'sos', { who });
      break;
    }
    case 'routeShift': {
      const k = rng(s) < 0.5 ? 'main' : 'alley';
      if (rng(s) < 0.7) s.routes[k] = s.routes[k] === 'crowd' ? 'calm' : 'crowd';
      for (const r of ROLES) {
        const p = s.players[r];
        const sees = !p.asleep && !p.dead && isDay(s.t) && (p.zone === 'roof' || (p.zone === 'checkpoint' && k === 'main'));
        if (!sees) continue;
        const today = dayOf(s.t);
        if (!p.scouted || p.scouted.day !== today) p.scouted = { day: today };
        p.scouted[k] = { v: s.routes[k], t: s.t };
        log(s, r, 'self', 'routeShift.self', { route: k, v: s.routes[k] });
      }
      break;
    }
    case 'bus':
      s.busHere = true; s.busN = ev.data.n || 0; s.busSeats = ev.data.seats || 2;
      for (const r of ROLES) {
        log(s, r, 'pa', s.busSeats === 1 ? 'paBusHere1' : 'paBusHere', {});
        const p = s.players[r];
        if (p.dead) continue;
        if (r === 'akechi' && p.listened) log(s, r, 'self', 'special.akechi.bus', {});
        else if (r === 'ren' && (p.listened || (s.flags && s.flags.broadcastShared))) log(s, r, 'self', 'special.ren.bus', {});
      }
      break;
    case 'busGone': {
      s.busHere = false;
      s.flags = s.flags || {}; s.flags.busZones = { ren: s.players.ren.zone, akechi: s.players.akechi.zone };
      const gone = ROLES.filter((r) => s.players[r].boarded && !s.players[r].escaped);
      const st = stockCounts(s);
      const last = (ev.data.n || 0) >= CFG.BUSES.length - 1;
      if (gone.length) { feat(s, 'boarded', { who: gone, water: st.water, food: st.food }); endRun(s, 'bus'); }
      else if (!last) { s.flags.firstBusSent = true; for (const r of ROLES) log(s, r, 'pa', 'paBusGone1', {}); }
      else { feat(s, 'sentBus', { water: st.water, food: st.food }); for (const r of ROLES) log(s, r, 'pa', 'paBusGone', {}); if (ROLES.some((r) => !s.players[r].dead)) { s.flags = s.flags || {}; s.flags.sentBus = true; for (const r of ROLES) log(s, r, 'self', 'sentBus.self', {}); } }
      break;
    }
  }
}
function wakeIfAsleepPA(s, r) { const p = s.players[r]; if (p.asleep) { p.asleep = false; if (p.task && p.task.kind === 'rest') p.task = null; } }

// ── 생존 모드 ──
const OUT_ZONES = ['market', 'pump', 'pharmacy', 'checkpoint', 'eaves', 'residential', 'school', 'worksite'];
function survivalMorning(s, day, at) {
  const S = CFG.SURV;
  // 바깥이 조금씩 다시 차오른다(날이 갈수록 덜)
  const n = Math.max(S.restock[1], S.restock[0] - Math.floor(day / 2));
  for (let i = 0; i < n; i++) {
    const z = pickOne(s, ['market', 'pump', 'pharmacy', 'checkpoint', 'residential', 'school', 'worksite']);
    const x = rng(s), tier = x < 0.7 ? 0 : x < 0.95 ? 1 : 2;
    const k = pickOne(s, DEEP_LOOT[z][tier]);
    addItem(s, k, { zone: z }, { hidden: { ren: 1 + (rng(s) < 0.4 ? 1 : 0), akechi: 1 + (rng(s) < 0.4 ? 1 : 0) }, ...(CFG.WEAPONS[k] ? { data: { dur: CFG.WEAPONS[k].dur } } : k === 'jug' ? { data: { left: 0 } } : {}) });
  }
  // 날마다 좀비가 늘어난다
  const zN = Math.min(S.spawnMax, Math.floor(day * S.spawnPerDay));
  for (let i = 0; i < zN; i++) {
    const z = pickOne(s, OUT_ZONES);
    if (!ROLES.some((r) => s.players[r].zone === z) && !zombieIn(s, z)) spawnZombie(s, z);
  }
  // 사흘마다 보급품 투하: 좋은 물건 + 소리 + 몰려오는 것
  if (day % S.dropEvery === 0) { at(tAt(day, 12), 'drop'); at(tAt(day, 12.75), 'dropZ'); }
  for (const r of ROLES) if (!s.players[r].dead) log(s, r, 'pa', 'paSurvDay', { day });
}
function survivalDrop(s) {
  const z = pickOne(s, ['market', 'pump', 'pharmacy', 'residential', 'school', 'worksite']);
  s.drop = { zone: z, t: s.t };
  for (let i = 0; i < CFG.SURV.dropItems; i++) {
    const tier = rng(s) < 0.5 ? 1 : 2, k = pickOne(s, DEEP_LOOT[z][tier]);
    addItem(s, k, { zone: z }, { hidden: { ren: 1, akechi: 1 }, ...(CFG.WEAPONS[k] ? { data: { dur: CFG.WEAPONS[k].dur } } : k === 'jug' ? { data: { left: 0 } } : {}) });
  }
  addNoise(s, z, noiseMax(s) * 0.6);
  for (const r of ROLES) if (!s.players[r].dead) log(s, r, 'pa', 'paDrop', { zone: z });
}
// 2일째 낮은 조용하다: 밤새 군 차량이 큰길을 쓸고 갔다. 각본 좀비·변한 몸·시험 도구 말고는 나오지 않는다
export const quietDay = (s) => s.mode !== 'survival' && dayOf(s.t) === 2 && isDay(s.t);
export function spawnZombie(s, zone, opts = {}) {
  if (quietDay(s) && !opts.of && !opts.dev) return;
  if (s.cleared && s.cleared[zone] > s.t && !opts.of && !opts.dev && !opts.force) return; // 쓰러뜨린 자리는 한동안 조용하다
  if (!opts.force && (Object.keys(s.zombies).length >= CFG.MAX_ZOMBIES || zombieIn(s, zone))) return;
  const id = 'z' + s.nextId++;
  const zo = Math.floor(rng(s) * CFG.ORIGINS);
  let ty = opts.of ? 'walker' : opts.ty;
  if (!ty) {
    const x = rng(s), far = ['market', 'pump', 'pharmacy', 'residential', 'school', 'worksite'].includes(zone);
    ty = far && isDay(s.t) ? (x < 0.4 ? 'sleeper' : 'walker') : !isDay(s.t) && ZONES[zone].outside ? (x < 0.3 ? 'tracker' : 'walker') : 'walker';
  }
  const tough = !opts.of && ty !== 'horde' && rng(s) < CFG.TOUGH;
  const hp = ty === 'horde' ? CFG.HORDE_HP : opts.of || tough ? 2 : 1;
  s.zombies[id] = { id, zone, ty, st: ty === 'sleeper' ? 'dormant' : 'idle', until: 0, hp, maxHp: hp, entered: 0, zo, of: opts.of || null };
  if (!opts.of) emit(s, 'zAppear', null, zone, { zone, zo, ty });
}

function stepNoise(s, d) {
  for (const z of Object.keys(s.noise)) {
    s.noise[z] = Math.max(0, s.noise[z] - 0.15 * d);
    if (ZONES[z].outside && s.noise[z] >= (isDay(s.t) ? CFG.NOISE_SPAWN : CFG.NOISE_SPAWN_NIGHT) && !zombieIn(s, z)) {
      s.noise[z] = 0;
      spawnZombie(s, z);
    } else if (s.noise[z] >= 3 && !s['hint_' + z]) {
      s['hint_' + z] = true;
      emit(s, 'noiseHint', null, z, { zone: z });
    } else if (s.noise[z] < 2) s['hint_' + z] = false;
  }
}
function addNoise(s, z, n) { if (ZONES[z].outside) s.noise[z] = (s.noise[z] || 0) + n; }
export const searchNoise = (z, n) => (z === 'market' ? 1 : 0.5) * (1 + CFG.SEARCH_PUSH * (n - 1));
// 구역마다 잘 나오는 것이 다르다: [흔한 것, 드문 것, 귀한 것]
export const DEEP_LOOT = {
  market:     [['food', 'water', 'cloth', 'food'], ['can', 'choco', 'hotpack', 'battery', 'scrap'], ['coffee', 'blanket', 'tool']],
  pharmacy:   [['reagent', 'syringe', 'alcohol'], ['painkiller', 'bandage', 'reagent'], ['suppressant', 'kit']],
  pump:       [['water', 'plank', 'cloth', 'scrap'], ['tool', 'plank', 'hotpack'], ['jug', 'blanket', 'fuel']],
  checkpoint: [['bandage', 'plank'], ['food', 'hotpack', 'choco'], ['kit', 'can']],
  eaves:      [['plank', 'cloth'], ['hotpack', 'plank'], ['blanket']],
  residential:[['food', 'cloth', 'water'], ['can', 'hotpack', 'painkiller', 'choco', 'fuel'], ['blanket', 'coffee', 'kit']],
  school:     [['water', 'food', 'bandage'], ['choco', 'battery', 'kit', 'cloth', 'scrap'], ['jug', 'flare', 'extinguisher']],
  worksite:   [['plank', 'scrap', 'scrap', 'cloth'], ['tool', 'fuel', 'ties', 'battery'], ['flare', 'pipe', 'fuel']],
  roof:       [['plank'], ['tool', 'plank'], ['battery']],
};
const RARE_NAME = ['common', 'uncommon', 'rare'];
export const noiseMax = (s) => (isDay(s.t) ? CFG.NOISE_SPAWN : CFG.NOISE_SPAWN_NIGHT);

export const stamCap = (p) => Math.max(20, 100 - 25 * p.hunger - 35 * p.thirst);
function stepPlayer(s, r, d) {
  const p = s.players[r];
  const o = s.players[other(r)];
  if (p.dead || p.boarded) return;
  // 억제제가 다하면 진행이 다시 시작된다
  if (p.bite && p.bite.suppressed && p.bite.supUntil && s.t >= p.bite.supUntil) {
    const b = p.bite;
    b.suppressed = false;
    if (b.stage < 1) { b.symptomAt = s.t + CFG.SYMPTOM_AFTER; b.restrictAt = b.symptomAt + CFG.RESTRICT_AFTER; }
    else if (b.stage < 2) b.restrictAt = s.t + CFG.RESTRICT_AFTER;
    else p.restricted = true;
    if (b.prog) log(s, r, 'self', 'supWear.self', {});
  }
  const out = ZONES[p.zone].outside;
  // 추위
  const blanket = hasKind(s, r, 'blanket');
  // 지붕 있는 바깥(약국·주택가·학교)은 밤에도 덜 춥다. 웅크려 쉬면 더 덜 언다
  const roofed = ZONES[p.zone].roofed, curled = p.task && p.task.kind === 'rest';
  const coldRate = out ? (isDay(s.t) ? 0.12 : roofed ? 0.15 : blanket ? 0.2 : 0.5) * (curled ? 0.5 : 1) : -2;
  p.cold = Math.min(100, Math.max(0, p.cold + coldRate * d));
  if (p.cold >= 60) {
    p.stamina = Math.max(0, p.stamina - 0.5 * d);
    if (!p.coldWarned) { p.coldWarned = true; log(s, r, 'self', 'cold.self', {}); }
  } else if (p.cold < 40) p.coldWarned = false;
  // 감염
  const b = p.bite;
  if (b && b.prog && !b.suppressed) {
    if (b.stage < 1 && s.t >= b.symptomAt) {
      b.stage = 1; b.known = true; b.penalty = true;
      emit(s, 'symptom', r, p.zone, {});
      const bag = bagOf(s, r).filter((i) => i.kind !== 'key');
      if (bag.length && rng(s) < 0.6) {
        const it = bag.find((i) => i.kind === 'radio' || i.kind === 'radio_broken') || pickOne(s, bag);
        it.loc = { zone: p.zone }; it.found = true;
        emit(s, 'symptomDrop', r, p.zone, { item: it.kind });
      }
    }
    if (b.stage < 2 && s.t >= b.restrictAt) {
      b.stage = 2; p.restricted = true;
      if (p.task && ['move', 'retreat', 'search', 'fight', 'push'].includes(p.task.kind)) p.task = null;
      emit(s, 'restrict', r, p.zone, {});
    }
    if (b.stage >= 2 && s.t >= b.restrictAt + CFG.TURN_AFTER) { turn(s, r); return; }
  }
  // 출혈
  if (p.bleed) { p.hp = Math.max(0, p.hp - CFG.BLEED_RATE * d); if (p.hp <= 0 && !p.down) { p.down = true; } }
  // 덮어 둔 상처에서 피가 배어 나온다 — 곁에 있는 상대 눈에 띈다
  if (p.bite && p.sleeveDown && p.bleed && !p.seeped) {
    if (p.seepAt == null) p.seepAt = s.t + CFG.SEEP_AFTER;
    else if (s.t >= p.seepAt) { p.seeped = true; emit(s, 'seep', r, p.zone, { part: p.bite.part }); }
  }
  // 골든타임이 지나면 잘라 달라는 부탁도 거둬진다
  if (s.ampAsk && s.ampAsk.who === r && (!ampable(s, p) || o.zone !== p.zone)) s.ampAsk = null;
  // 환청·헛것 — 열이 오르거나 얼어붙으면 내 화면에만 끼어든다
  const hot = (p.bite && p.bite.stage >= 1 && !p.bite.suppressed) || p.cold >= 60;
  if (hot) {
    if (p.halluAt == null) p.halluAt = s.t + CFG.HALLU_EVERY[0] + rng(s) * (CFG.HALLU_EVERY[1] - CFG.HALLU_EVERY[0]);
    else if (s.t >= p.halluAt) {
      p.halluAt = null;
      const pool = ['hallu.pa', 'hallu.pa2', 'hallu.knock', 'hallu.name'];
      if (!o.dead) pool.push('hallu.radio');
      if (p.cold >= 60) pool.push('hallu.warm');
      let k = pickOne(s, pool);
      if (k === 'hallu.knock' && s.flags && s.flags.knockPact) k = p.zone === 'dorm' ? 'knock2.door' : 'knock2.near';
      log(s, r, { 'knock2.door': 'hear', 'knock2.near': 'hear', 'hallu.pa': 'pa', 'hallu.pa2': 'pa', 'hallu.radio': 'radio', 'hallu.knock': 'hear', 'hallu.name': 'hear' }[k] || 'self', k, { who: o.role, zone: p.zone });
    }
  } else p.halluAt = null;
  // 휴식·망보기
  const t = p.task;
  if (t && t.kind === 'rest') {
    const watched = o.zone === p.zone && o.task && o.task.kind === 'watch';
    const leaning = p.lean && o.zone === p.zone && o.task && o.task.kind === 'rest' && o.lean === r;
    const rate = (p.zone === 'dorm' ? (watched ? 3 : s.base.beds ? 2.5 : 1.5) : ZONES[p.zone].roofed ? 1.2 : 0.8) * (leaning ? 1.5 : 1);
    p.stamina = Math.min(100, p.stamina + rate * d);
    p.restMin += d;
    if (b && b.suppressed && b.penalty) { b.penaltyRest = (b.penaltyRest || 0) + d; if (b.penaltyRest >= 10) b.penalty = false; }
  } else if (p.zone === 'dorm') p.stamina = Math.min(100, p.stamina + 0.3 * d);
  if (t && t.kind === 'watch' && s.t >= CFG.LIGHTS_OUT) p.watchMin += d;
  if (t && t.kind === 'brace') { p.stamina = Math.max(0, p.stamina - CFG.BRACE_COST * d); if (p.zone !== 'dorm' || s.roofDoor.broken) p.task = null; }
  if (p.stamina > stamCap(p)) p.stamina = stamCap(p);
  // 탈진
  if (p.stamina <= 0 && !p.exhausted) {
    p.exhausted = true;
    if (p.task && ['move', 'retreat', 'search', 'fight', 'push'].includes(p.task.kind)) p.task = null;
    emit(s, 'exhausted', r, p.zone, {});
  } else if (p.exhausted && p.stamina >= Math.min(25, stamCap(p) - 2)) p.exhausted = false;
  if (p.zone === 'dorm' && (!p.lastStock || s.t - p.lastStock.t >= 1)) p.lastStock = { ...stockCounts(s), t: s.t };
  if ((p.zone === 'dorm' || p.zone === 'roof') && (!p.lastDoor || s.t - p.lastDoor.t >= 1)) p.lastDoor = { hp: Math.round(s.roofDoor.hp ?? CFG.DOOR_HP), max: CFG.DOOR_MAX, broken: !!s.roofDoor.broken, locked: s.roofDoor.locked, t: s.t };
  // 거들기·함께 들기 정리
  if (p.task && p.task.kind === 'help' && !(o.zone === p.zone && o.task && HELPABLE.has(o.task.kind))) p.task = null;
  if (p.carryHelp && (s.players[p.carryHelp].zone !== p.zone || !isHeavy(s, r))) { s.players[p.carryHelp].carrying = null; p.carryHelp = null; }
  // 부축 해제(같은 곳이 아니면)
  if (p.supporting && s.players[p.supporting].zone !== p.zone) { s.players[p.supporting].supportedBy = null; p.supporting = null; }
  diffStatus(s, r);
  // 작업 진행
  if (p.task && !p.task.paused && !p.task.blockedBy && p.task.kind !== 'tug' && isFinite(p.task.dur)) {
    let rate = 1;
    if (p.task.kind === 'fight') {
      const z = zombieIn(s, p.zone);
      if (z && o.zone === p.zone && o.task && o.task.kind === 'fight') rate = 2;
    }
    if (HELPABLE.has(p.task.kind) && o.zone === p.zone && o.task && o.task.kind === 'help' && o.task.data.of === r) rate *= CFG.HELP_RATE;
    if (p.task.kind === 'move' && p.task.data.route === 'main' && p.task.data.to === 'checkpoint' && s.routes.main === 'crowd' && !p.task.data.crowdAsked && p.task.prog >= p.task.dur * 0.5) {
      p.task.data.crowdAsked = true; p.task.paused = true;
      p.crowdAsk = { until: s.t + rt(s, CFG.CROWD_MS) };
      log(s, r, 'self', 'crowdBehind.self', {});
      if (radioLink(s)) log(s, o.role, 'radio', 'crowdBehind.radio', { who: r });
      return;
    }
    p.task.prog += d * rate;
    if (p.task.prog >= p.task.dur) { const done = p.task; p.task = null; complete(s, r, done); }
  }
}

// 무리 선택: 시간이 지나면 그대로 달린 것으로
function crowdResolve(s, r, how) {
  const p = s.players[r];
  if (!p.crowdAsk) return;
  p.crowdAsk = null;
  if (!p.task || p.task.kind !== 'move') return;
  p.task.paused = false;
  if (how === 'veer') {
    const bag = bagOf(s, r).filter((i) => !['key', 'pass', 'note', 'result'].includes(i.kind));
    const drop = bag.sort((a, b) => sizeOf(b) - sizeOf(a))[0];
    if (drop) delete s.items[drop.id];
    p.task.data.route = 'alley'; p.task.dur += 8;
    log(s, r, 'self', 'crowdVeer.self', { item: drop ? drop.kind : null });
  } else log(s, r, 'self', 'crowdRun.self', {});
}
function stepZombie(s, z) {
  if (tame(z)) { z.st = 'idle'; z.until = 0; return; }
  const here = occupants(s, z.zone);
  if (z.zone === 'roof' && !s.roofDoor.locked && occupants(s, 'dorm').length && !here.length) {
    z.entered = (z.entered || 0) + CFG.STEP;
    if (z.entered >= 3) { z.zone = 'dorm'; z.st = 'idle'; z.entered = 0; emit(s, 'zEnterDorm', null, 'dorm', {}); return; }
  } else if (z.zone === 'roof' && s.roofDoor.locked && occupants(s, 'dorm').length && !here.length) {
    z.scratch = (z.scratch || 0) + CFG.STEP;
    if (z.scratch >= 4) {
      z.scratch = 0;
      const d = s.roofDoor;
      if (d.hp == null) d.hp = CFG.DOOR_HP;
      const bracers = occupants(s, 'dorm').filter((q) => s.players[q].task && s.players[q].task.kind === 'brace');
      if (bracers.length >= 2) {
        // 둘이 함께 밀어붙인다 — 긁던 것이 물러난다
        emit(s, 'doorShove', null, 'dorm', {});
        if (!zombieIn(s, 'eaves')) { z.zone = 'eaves'; z.st = 'idle'; } else { z.st = 'stun'; z.until = s.t + 6; }
        return;
      }
      if (bracers.length === 1) { emit(s, 'doorHeld', null, 'dorm', { hp: Math.round(d.hp) }); return; }
      d.hp = Math.max(0, d.hp - CFG.DOOR_SCRATCH * (s.base.spikes ? 0.5 : 1));
      emit(s, 'doorScratch', null, 'dorm', { hp: Math.round(d.hp) });
      if (d.hp <= 0) {
        // 문이 부서졌다 — 걸쇠는 더 이상 걸리지 않는다
        d.locked = false; d.broken = true;
        emit(s, 'doorBreak', null, 'dorm', {});
        feat(s, 'doorBroke', {});
      }
    }
  }
  // 웅크린 것: 소리가 나야 깬다
  if (z.st === 'dormant') {
    if (s.noise[z.zone] >= CFG.SLEEPER_WAKE) { z.st = 'approach'; z.until = s.t + rt(s, CFG.TRACK_APPROACH_MS); emit(s, 'zWake', null, z.zone, { zo: z.zo, of: z.of, ty: z.ty }); }
    return;
  }
  // 비상등: 밤에 켜져 있으면 검문대 옆 구역(처마·상점가·급수소)의 것이 불빛 쪽으로 옮겨 온다
  if (s.beacon && s.beacon.on && !isDay(s.t) && !here.length && z.zone !== 'checkpoint' && ZONES.checkpoint.exits.includes(z.zone) && z.zone !== 'dorm' && !zombieIn(s, 'checkpoint')) {
    if (!z.lureAt) z.lureAt = s.t + rt(s, CFG.BEACON_PULL_MS);
    if (s.t >= z.lureAt) {
      z.lureAt = s.t + rt(s, CFG.BEACON_PULL_MS);
      if (rng(s) < CFG.BEACON_PULL) { const from = z.zone; z.zone = 'checkpoint'; z.st = 'idle'; emit(s, 'zLured', null, 'checkpoint', { zo: z.zo, of: z.of, ty: z.ty, from }); return; }
    }
  }
  // 귀 밝은 것: 아무도 없으면 옆 구역의 사람·소리를 따라간다(숙직실 안으로는 못 들어간다)
  if (z.ty === 'tracker' && !here.length) {
    if (!z.moveAt) z.moveAt = s.t + rt(s, CFG.TRACK_MS);
    if (s.t >= z.moveAt) {
      z.moveAt = s.t + rt(s, CFG.TRACK_MS);
      const score = (x) => occupants(s, x).length * 3 + (s.noise[x] || 0);
      const cands = ZONES[z.zone].exits.filter((x) => x !== 'dorm' && !zombieIn(s, x) && score(x) >= 1).sort((a, b) => score(b) - score(a));
      if (cands.length) {
        const from = z.zone; z.zone = cands[0]; z.st = 'idle';
        emit(s, 'zFollow', null, z.zone, { zo: z.zo, of: z.of, ty: z.ty, from });
      }
    }
  }
  if (!here.length) { if (z.st !== 'stun') z.st = 'idle'; return; }
  if (z.st === 'idle') { z.st = 'approach'; z.until = s.t + rt(s, z.ty === 'tracker' ? CFG.TRACK_APPROACH_MS : CFG.APPROACH_MS); return; }
  if (s.t < z.until) return;
  if (z.st === 'approach') {
    z.st = 'warn'; z.until = s.t + rt(s, CFG.WARN_MS);
    for (const r of here) {
      const p = s.players[r];
      if (p.asleep) wake(s, r);
      p.stance = null;
      if (p.task && !['retreat', 'move', 'fight', 'push', 'tug'].includes(p.task.kind)) { p.task.paused = true; p.autoGuard = true; }
      log(s, r, 'self', 'zWarn.self', {});
    }
  } else if (z.st === 'warn') {
    resolveLunge(s, z, here);
    z.st = 'approach'; z.until = s.t + rt(s, CFG.APPROACH_MS);
    for (const r of ROLES) { const p = s.players[r]; if (p.autoGuard && p.task) p.task.paused = false; p.autoGuard = false; if (p.zone === z.zone) p.stance = null; }
  } else if (z.st === 'stun') {
    z.st = 'approach'; z.until = s.t + rt(s, CFG.APPROACH_MS);
  }
}

// 맞서기 승산: 혼자·멀쩡한 상대면 반반 아래, 밀어내 비틀거리게 하거나 둘이 붙으면 올라간다
// 가방에서 가장 좋은 무기(맞서기용 / 밀어내기용)
export function weaponOf(s, r, use = 'fight') {
  let best = null, bv = -1;
  for (const i of bagOf(s, r)) {
    const W = CFG.WEAPONS[i.kind]; if (!W) continue;
    const val = use === 'fight' ? W.fight || 0 : W.push ? 1 : 0;
    if (val > bv && val > 0) { best = i; bv = val; }
  }
  return best;
}
function wear(s, r, it) {
  if (!it) return;
  it.data = it.data || { dur: CFG.WEAPONS[it.kind].dur };
  it.data.dur = (it.data.dur ?? CFG.WEAPONS[it.kind].dur) - 1;
  if (it.data.dur <= 0) { delete s.items[it.id]; emit(s, 'weaponBroke', r, s.players[r].zone, { item: it.kind }); }
}
export function fightWin(s, r, z) {
  const p = s.players[r], o = s.players[other(r)];
  let w = CFG.FIGHT_WIN;
  if (z.st === 'stun') w += CFG.FIGHT_STUN;
  if (z.st === 'dormant') w += CFG.SLEEPER_AMBUSH;
  if (z.ty === 'horde') w -= CFG.HORDE_FIGHT;
  if (r === 'akechi' && !z.struck) w += CFG.AKECHI_FIRST;
  if (lostOf(p).includes('rarm')) w -= CFG.RARM_FIGHT; // 오른팔을 잃으면 무기도 제대로 못 쥔다
  else { const wp = weaponOf(s, r, 'fight'); if (wp) w += CFG.WEAPONS[wp.kind].fight; }
  if (lostOf(p).includes('larm')) w -= CFG.LARM_FIGHT;
  if (o.zone === p.zone && !o.dead && o.task && o.task.kind === 'fight') w += CFG.FIGHT_PAIR;
  if (p.stamina < 30) w -= CFG.LOWSTAM;
  if (!isDay(s.t) && ZONES[p.zone].outside && !hasLight(s, r)) w -= CFG.FIGHT_DARK;
  return Math.max(0.1, Math.min(0.95, w));
}
// 물리거나 할퀴인다
function wound(s, target, z, prob, dmgGraze = 15) {
  if (s.biteMode === 'none') prob = 0;
  if (s.biteMode === 'prog' || s.biteMode === 'non') prob = Math.max(prob, 0.95);
  if (z.muzzled) prob = 0; // 입마개: 물 수 없다
  if (rng(s) < prob && !target.bite) {
    const prog = s.biteMode === 'prog' ? true : s.biteMode === 'non' ? false : rng(s) < 0.5;
    const parts = Object.entries(CFG.PARTS).filter(([k]) => !lostOf(target).includes(k));
    let roll = rng(s) * parts.reduce((n, [, w]) => n + w, 0), part = 'torso';
    for (const [k, w] of parts) { if ((roll -= w) <= 0) { part = k; break; } }
    target.bite = {
      t: s.t, part, prog, suppressed: false, stage: 0, known: false, penalty: false,
      symptomAt: s.t + CFG.SYMPTOM_AFTER, restrictAt: s.t + CFG.SYMPTOM_AFTER + CFG.RESTRICT_AFTER,
    };
    target.hp = Math.max(0, target.hp - 10);
    target.sleeveDown = false;
    target.bleed = true;
    target.seepAt = null; target.seeped = false;
    emit(s, 'bite', target.role, z.zone, { zo: z.zo, of: z.of, dmg: 10, part });
  } else {
    target.hp = Math.max(0, target.hp - dmgGraze);
    target.scratchUntil = s.t + 120;
    if (rng(s) < 0.4) target.bleed = true;
    emit(s, 'graze', target.role, z.zone, { zo: z.zo, of: z.of, dmg: dmgGraze });
  }
  if (target.hp <= 0) target.down = true;
}
function resolveLunge(s, z, here) {
  if (z.muzzled) { emit(s, 'zBite', null, z.zone, { zo: z.zo, of: z.of, ty: z.ty }); return; }
  const safe = (p) => p.task && (p.task.kind === 'retreat' || p.task.kind === 'move');
  const ps = here.map((r) => s.players[r]).filter((p) => !safe(p));
  // 노출: 하던 일 계속(위험 감수) · 엄호 · 맞서기/밀어내기 도중. 그 외(경계)는 확실히 피한다.
  const exposed = ps.filter((p) => p.down || p.stance === 'persist' || p.stance === 'cover' || (p.task && (p.task.kind === 'fight' || p.task.kind === 'push')));
  const coverer = exposed.find((p) => p.stance === 'cover');
  for (const p of ps) if (!exposed.includes(p)) spend(p, CFG.COST.guard);
  if (!exposed.length) {
    const t2 = ps.length ? pickOne(s, ps) : null;
    if (t2 && rng(s) < CFG.DODGE_FAIL[t2.stamina < 30 ? 1 : 0] * (z.ty === 'horde' ? 2 : 1)) { emit(s, 'dodgeFail', t2.role, z.zone, { zo: z.zo, of: z.of, ty: z.ty }); wound(s, t2, z, CFG.DODGE_BITE[t2.stamina < 30 ? 1 : 0], 10); return; }
    emit(s, 'lungeMiss', null, z.zone, { zo: z.zo, of: z.of, ty: z.ty }); return;
  }
  const target = coverer || pickOne(s, exposed);
  if (target.down && !coverer) { kill(s, target.role, 'zombie'); return; }
  if (target.stance === 'cover') spend(target, CFG.COST.cover);
  const partner = ps.find((p) => p !== target);
  let prob = CFG.BITE_P;
  if (partner && partner.task && partner.task.kind === 'push') prob -= CFG.PUSH_HELP;
  if (target.stamina < 30) prob += CFG.LOWSTAM;
  wound(s, target, z, prob);
  if (z.ty === 'horde') for (const p2 of exposed) if (p2 !== target && !p2.dead) wound(s, p2, z, prob * 0.6, 10);
}

// ── 작업 완료 ───────────────────────────────────────────────
function complete(s, r, t) {
  const p = s.players[r];
  const o = s.players[other(r)];
  const it = t.data.item ? s.items[t.data.item] : null;
  switch (t.kind) {
    case 'move': case 'retreat': {
      const to = t.data.to;
      if (passBlockReason(s, p, to)) { log(s, r, 'self', 'moveFail.self', { zone: to }); return; }
      const carried = p.supporting && s.players[p.supporting].zone === p.zone ? p.supporting : null;
      const ledBody = (() => { const zb = bodyOf(s, o.role); return zb && zb.tiedTo === r && zb.zone === p.zone ? zb : null; })();
      const helper = p.carryHelp && s.players[p.carryHelp].zone === p.zone ? p.carryHelp : null;
      const fromZ = p.zone;
      p.zone = to;
      if (to === 'checkpoint' && t.data.darkRet) log(s, r, 'self', 'darkReturn.self', {});
      if (to === 'checkpoint' && ZONES[fromZ].outside && fromZ !== 'eaves' && !isDay(s.t) && s.beacon && s.beacon.on) {
        log(s, r, 'see', 'beaconSeen.self', {});
        const mins = Math.round(s.t - s.beacon.since);
        if (s.beacon.by && s.beacon.by !== r && mins >= 1) { s.flags = s.flags || {}; const L = (s.flags.beaconWaits = s.flags.beaconWaits || []); if (L.length < 3) L.push({ who: r, by: s.beacon.by, mins, day: dayOf(s.t) }); }
      }
      if (helper) { s.players[helper].zone = to; log(s, helper, 'self', 'carryMove.self', { zone: to, who: r }); if (to === 'dorm') feat(s, 'carryHome', { who: r, to: helper }); }
      if (to === 'dorm') {
        for (const q of [r, helper].filter(Boolean)) tableLook(s, q);
        for (const q of [r, helper].filter(Boolean)) {
          const pq = s.players[q];
          if (!pq.outing) continue;
          let water = 0, food = 0, other2 = 0;
          for (const i of bagOf(s, q)) { if (i.kind === 'water') water++; else if (i.kind === 'jug') water += i.data.left; else if (i.kind === 'food') food++; else if (!['note', 'result', 'pass', 'key'].includes(i.kind)) other2++; }
          feat(s, 'home', { who: q, dest: pq.outing.dest, water, food, other: other2 });
          pq.outing = null;
        }
      }
      emit(s, 'enter', r, to, { zone: to });
      if (t.data.route === 'under') {
        s.flags = s.flags || {};
        s.flags['usedUnder_' + r] = true;
        if (to === 'dorm') {
          log(s, r, 'self', 'underHome.self', {});
          if (p.bite) s.flags['bypass_' + r] = true;
        } else {
          const lit = hasLight(s, r);
          if (rng(s) < CFG.UNDER_DARK[lit ? 1 : 0]) { emit(s, 'underDark', r, to, { lit }); spawnZombie(s, to, { force: true }); const zz = zombieIn(s, to); if (zz) { zz.st = 'approach'; zz.until = s.t + rt(s, 2000); } }
          const ck = 'underCache_' + dayOf(s.t) + '_' + to;
          if (!s.flags[ck]) { s.flags[ck] = true; const pool = ['suppressant', 'kit', 'battery', 'bat']; const kind = pool[Math.floor(rng(s) * pool.length)]; addItem(s, kind, { zone: to }, CFG.WEAPONS[kind] ? { data: { dur: CFG.WEAPONS[kind].dur } } : {}); log(s, r, 'self', 'underCache.self', { item: kind }); }
        }
      } else if (t.data.route) {
        if (s.routes[t.data.route] === 'crowd' && !quietDay(s)) {
          emit(s, 'crowd', r, to, { route: t.data.route }); s.noise[to] = Math.max(s.noise[to], 3); spawnZombie(s, to, { ty: 'horde' }); const zz = zombieIn(s, to); if (zz) { zz.st = 'approach'; zz.until = s.t + rt(s, CFG.LUNGE_AGAIN_MS); }
          if (to === 'checkpoint' && t.data.route === 'main' && rng(s) < CFG.CROWD_FOLLOW) {
            s.flags = s.flags || {}; s.flags.crowdLed = { who: r, day: dayOf(s.t) };
            spawnZombie(s, 'eaves', { force: true, ty: 'horde' }); addNoise(s, 'dorm', 1);
            for (const q of ROLES) if (s.players[q].zone === 'dorm' || s.players[q].zone === 'eaves') log(s, q, 'see', 'crowdFollow', { who: r });
          }
        } else if (t.data.route === 'alley' && (to === 'market' || to === 'pump') && rng(s) < CFG.ALLEY_FIND) {
          const pool = to === 'pump' ? ['water', 'cloth'] : ['food', 'plank', 'cloth'];
          const kind = pool[Math.floor(rng(s) * pool.length)]; addItem(s, kind, { zone: to }); log(s, r, 'self', 'alleyFind.self', { item: kind });
        }
        else if ((to === 'market' || to === 'pump') && rng(s) < (isDay(s.t) ? (to === 'pump' ? 0.15 : 0.25) : 0.8)) spawnZombie(s, to);
      }
      { const cv = (s.carvings || {})[to]; if (cv && cv.length && s.flags.lost && s.flags.lost.who !== r) { const mine = cv.filter((c) => c.by === s.flags.lost.who); if (mine.length) log(s, r, 'see', 'carveSeen', { text: mine[mine.length - 1].text, by: mine[mine.length - 1].by, day: mine[mine.length - 1].day }); } }
      if (to === 'pharmacy' && !t.data.route && rng(s) < (isDay(s.t) ? 0.2 : 0.7)) spawnZombie(s, to);
      { const A = { residential: [0.25, 0.6], school: [0.3, 0.75], worksite: [0.15, 0.5] }[to]; if (A && rng(s) < A[isDay(s.t) ? 0 : 1]) spawnZombie(s, to); }
      if (carried) { s.players[carried].zone = to; log(s, carried, 'self', 'carried.self', { zone: to, who: r }); }
      if (ledBody) {
        ledBody.zone = to; ledBody.st = 'idle'; ledBody.until = 0;
        s.players[o.role].zmove = null; s.players[o.role].zuntie = null; s.players[o.role].zone = to;
        log(s, o.role, 'self', 'dragged.self', { zone: to, who: r });
        log(s, r, 'self', 'zLed.self', { zo: ledBody.zo, of: ledBody.of, ty: ledBody.ty });
      }
      if (zombieIn(s, to) && !tame(zombieIn(s, to))) log(s, r, 'self', 'zHere.self', {});
      break;
    }
    case 'search': {
      const z = p.zone;
      p.searches[z] = (p.searches[z] || 0) + 1;
      const found = [];
      // 이어 뒤지기: 같은 곳을 쉬지 않고 다시 뒤지면 더 깊은 곳까지 손이 닿지만, 소리도 커진다
      const st = p.searchStreak && p.searchStreak.zone === z && s.t - p.searchStreak.t <= 20 ? p.searchStreak : (p.searchStreak = { zone: z, n: 0, t: s.t });
      st.n++; st.t = s.t;
      for (const i of itemsAt(s, z)) {
        if (i.found || !i.hidden) continue;
        if (p.searches[z] >= i.hidden[r]) { i.found = true; found.push(i.kind); if (i.hiddenBy && i.hiddenBy !== r) feat(s, 'foundHidden', { who: r, by: i.hiddenBy, item: i.kind, zone: z }); }
      }
      addNoise(s, z, searchNoise(z, st.n) * (r === 'ren' ? CFG.REN_QUIET : 1));
      if (ZONES[z].outside && DEEP_LOOT[z] && st.n >= 2) {
        s.deep = s.deep || {};
        const key = z + '_' + dayOf(s.t), used = s.deep[key] || 0;
        if (used < CFG.DEEP_CAP && rng(s) < Math.min(0.3 * (st.n - 1), 0.8)) {
          const odds = CFG.LOOT_TIER[Math.min(4, st.n)], x = rng(s);
          let tier = x < odds[0] ? 0 : x < odds[0] + odds[1] ? 1 : 2;
          const tiers = DEEP_LOOT[z]; while (!tiers[tier] || !tiers[tier].length) tier--;
          const pool = tiers[tier], k = pool[Math.floor(rng(s) * pool.length)];
          addItem(s, k, { zone: z }, CFG.WEAPONS[k] ? { data: { dur: CFG.WEAPONS[k].dur } } : k === 'jug' ? { data: { left: 0 } } : {}); s.deep[key] = used + 1; found.push(k);
          log(s, r, 'self', tier === 2 ? 'searchRare.self' : 'searchDeep.self', { item: k, n: st.n, tier: RARE_NAME[tier] });
          if (tier === 2) feat(s, 'rareFind', { who: r, item: k, zone: z });
        }
      }
      log(s, r, 'self', found.length ? 'searchDone.found' : 'searchDone.none', { items: found, zone: z });
      if (r === 'ren' && z === s.keyAt && !p.trace) { p.trace = true; log(s, r, 'self', 'special.ren.' + z, {}); }
      if (r === 'ren' && z === 'roof' && !p.traceRoof) { p.traceRoof = true; log(s, r, 'self', 'special.ren.door', {}); }
      break;
    }
    case 'pick':
      if (it && itemReachable(s, r, it) && !it.loc.bag) {
        if (loadWith(s, r, it) > CFG.CAP) { log(s, r, 'self', 'bagFull.self', { item: it.kind }); break; }
        const wasSill = it.loc.sill, wasBox = it.loc.box;
        it.loc = { bag: r };
        emit(s, wasSill ? 'sillTake' : 'pick', r, p.zone, { item: it.kind, box: !!wasBox });
      }
      break;
    case 'drop':
      if (it && it.loc.bag === r) { it.loc = { zone: p.zone }; it.found = true; emit(s, 'drop', r, p.zone, { item: it.kind }); }
      break;
    case 'stash':
      if (it && it.loc.bag === r && p.zone === 'dorm') { it.loc = { box: true }; emit(s, 'stash', r, p.zone, { item: it.kind }); }
      break;
    case 'sill':
      if (it && it.loc.bag === r && ZONES[p.zone].sill) { it.loc = { sill: true }; emit(s, 'sillPut', r, p.zone, { item: it.kind }); }
      break;
    case 'give':
      if (it && it.loc.bag === r && o.zone === p.zone) {
        if (loadWith(s, o.role, it) > CFG.CAP) { log(s, r, 'self', 'theirBagFull.self', { item: it.kind, to: o.role }); break; }
        it.loc = { bag: o.role };
        s.lastGive = { from: r, to: o.role, item: it.kind, t: s.t };
        if (it.kind === 'key' || it.kind === 'result') { s.flags = s.flags || {}; s.flags['gave_' + it.kind + '_' + r] = true; }
        emit(s, 'give', r, p.zone, { item: it.kind, to: o.role });
      }
      break;
    case 'inspect':
      if (!s.checkpointOpen) return;
      spend(p, CFG.COST.inspect);
      if (p.bite && !(p.sleeveDown && !p.seeped && !p.inspSlip && rng(s) < CFG.SLEEVE_PASS)) emit(s, 'inspectFail', r, p.zone, { part: p.bite.part });
      else {
        if (p.bite) { p.inspSlip = true; s.flags.slipped = s.flags.slipped || {}; s.flags.slipped[r] = true; }
        p.passed = true; emit(s, 'inspectPass', r, p.zone, { slip: !!p.bite, lost: lostOf(p).slice() });
      }
      break;
    case 'sign':
      if (!s.checkpointOpen) return;
      p.signed = true;
      addItem(s, 'pass', { bag: r }, { data: { name: r } });
      { const got = emit(s, 'signDone', r, p.zone, {}); for (const q of ROLES) if (got[q] === 'same') s.players[q].knownPass[r] = true; }
      break;
    case 'lock':
      s.roofDoor.locked = true; emit(s, 'lockDone', r, p.zone, {});
      break;
    case 'unlock':
      s.roofDoor.locked = false; emit(s, 'unlockDone', r, p.zone, {});
      break;
    case 'reinforce': {
      const pl = bagOf(s, r).find((i) => i.kind === 'plank');
      if (!pl) break;
      delete s.items[pl.id];
      const d = s.roofDoor; if (d.hp == null) d.hp = CFG.DOOR_HP;
      if (d.broken) { d.broken = false; d.hp = CFG.DOOR_FIX; } else d.hp = Math.min(CFG.DOOR_MAX, d.hp + CFG.DOOR_FIX);
      emit(s, 'reinforceDone', r, p.zone, { hp: Math.round(d.hp) });
      feat(s, 'reinforce', { who: r, hp: Math.round(d.hp) });
      break;
    }
    case 'diagnose': {
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      const res = !p.bite ? 'clear' : p.bite.prog ? 'prog' : 'non';
      if (p.bite) p.bite.known = true;
      addItem(s, 'result', { bag: r }, { data: { res, owner: r, t: Math.round(s.t) } });
      emit(s, 'diagnose', r, p.zone, { res });
      if (t.data.share && o.zone === p.zone && !o.asleep) emit(s, 'diagShared', r, p.zone, { res });
      break;
    }
    case 'inject':
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      if (p.bite && !p.bite.suppressed) {
        p.bite.suppressed = true; p.restricted = false; p.bite.supUntil = s.t + CFG.SUPPRESS_FOR;
        emit(s, 'inject', r, p.zone, {});
      } else emit(s, 'injectWaste', r, p.zone, {});
      break;
    case 'bandage':
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      p.hp = Math.min(100, p.hp + 30); if (p.hp > 0) p.down = false; p.bleed = false;
      emit(s, 'bandage', r, p.zone, {});
      break;
    case 'scan': {
      if (p.zone !== 'dorm') return;
      s.scans = s.scans || {}; const nk = nightKey(s); s.scans[nk] = (s.scans[nk] || 0) + 1;
      const md = nextMorning(s), x = rng(s);
      if (s.mode !== 'survival' && !s.heli && hasKind(s, r, 'radio') && dayOf(s.t) >= 2 && x < CFG.HELI_FIND) {
        // 아케치의 취재용 무전기로만 잡히는 구조 채널: 다음 03시, 옥상 신호를 보면 내려앉는다
        let at = tAt(dayOf(s.t), 3); while (at < s.t + 120) at += 1440;
        s.heli = { at, by: r, known: ROLES.filter((q) => s.players[q].zone === 'dorm' && !s.players[q].dead) };
        s.sched.push({ t: at - 10, kind: 'heliNear', data: {}, done: false }, { t: at + CFG.HELI_WIN, kind: 'heliGone', data: {}, done: false });
        for (const q of s.heli.known) log(s, q, 'radio', 'heliContact', { at, by: r });
      } else if (!s.routesNext || s.routesNext.day !== md) {
        s.routesNext = { day: md, ...rollRoutes(s, md) };
        log(s, r, 'self', 'scanRoute.self', { main: s.routesNext.main, alley: s.routesNext.alley });
      } else if (x < 0.45) {
        const z = pickOne(s, ['market', 'pump', 'pharmacy', 'residential', 'school', 'worksite']);
        for (let i = 0; i < 2; i++) { const T = DEEP_LOOT[z], k = pickOne(s, T[rng(s) < 0.7 ? 1 : 2]); addItem(s, k, { zone: z }, { hidden: { ren: 1, akechi: 1 }, ...(CFG.WEAPONS[k] ? { data: { dur: CFG.WEAPONS[k].dur } } : k === 'jug' ? { data: { left: 0 } } : {}) }); }
        log(s, r, 'self', 'scanCache.self', { zone: z });
      } else log(s, r, 'self', 'scanLore.self', { n: Math.floor(rng(s) * 6) });
      break;
    }
    case 'craft': {
      const id = t.data.id;
      if (p.zone !== 'dorm' || !craftReady(s, r, id)) { log(s, r, 'self', 'buildFail.self', {}); return; }
      const pool = [...bagOf(s, r), ...dormStock(s)];
      const take = () => { for (const [k, n] of Object.entries(CFG.CRAFT[id].need)) for (let i = 0; i < n; i++) { const c = pool.find((x) => x.kind === k); delete s.items[c.id]; pool.splice(pool.indexOf(c), 1); } };
      if (id === 'trap' || id === 'torch') { take(); addItem(s, id, bagLoad(s, r) + 1 <= CFG.CAP ? { bag: r } : { box: true }); }
      else if (id === 'spikes') { take(); s.base.spikes = true; }
      else if (id === 'meltwater') { take(); addItem(s, 'water', { box: true }); addItem(s, 'water', { box: true }); }
      else if (id === 'bandage') { for (let i = 0; i < 2; i++) { const c = pool.filter((x) => x.kind === 'cloth')[0]; delete s.items[c.id]; pool.splice(pool.indexOf(c), 1); } addItem(s, 'bandage', bagLoad(s, r) + 1 <= CFG.CAP ? { bag: r } : { box: true }); }
      else { const w = mendable(s, r); if (!hasKind(s, r, 'tool')) { const c = pool.find((x) => x.kind === 'cloth'); delete s.items[c.id]; } w.data.dur = CFG.WEAPONS[w.kind].dur; }
      emit(s, 'craftDone', r, p.zone, { id });
      break;
    }
    case 'coffee': {
      if (p.zone !== 'dorm') return;
      const pool = [...bagOf(s, r), ...dormStock(s)];
      const cf = pool.find((i) => i.kind === 'coffee');
      const w = pool.find((i) => i.kind === 'water') || pool.find((i) => i.kind === 'jug' && i.data.left > 0);
      if (!cf || !w) { log(s, r, 'self', 'coffeeFail.self', {}); return; }
      delete s.items[cf.id];
      if (w.kind === 'jug') w.data.left--; else delete s.items[w.id];
      for (const m of mugsOn(s)) delete s.items[m.id];
      s.flags = s.flags || {}; const B = (s.flags.brews = s.flags.brews || []);
      const bi = B.length; B.push({ day: dayOf(s.t), by: r, t: Math.round(s.t), mugs: [null, null] });
      for (const slot of [0, 1]) addItem(s, 'mug', { table: true }, { data: { full: true, hotUntil: s.t + CFG.MUG_HOT, by: r, brew: bi, slot } });
      emit(s, 'coffeeDone', r, p.zone, {});
      for (const q of ROLES) if (s.players[q].zone === 'dorm') s.players[q].tableSeen = `${mugsOn(s).map((i) => i.id).join(',')}:2:2`;
      break;
    }
    case 'sip': {
      if (!it || it.loc.bag !== r || it.kind !== 'thermos' || !it.data.full) { log(s, r, 'self', 'sipEmpty.self', {}); return; }
      const hot = s.t < it.data.hotUntil;
      drinkCoffee(s, r, hot, it.data);
      const b = s.flags.brews && s.flags.brews[it.data.brew]; if (b) b.mugs[it.data.slot] = { ...(b.mugs[it.data.slot] || { who: r, how: 'thermos' }), drank: true, drinker: r, hot, zone: p.zone };
      it.data = { full: false };
      emit(s, 'sip', r, p.zone, { hot });
      break;
    }
    case 'eat': case 'drink':
      if (!it || it.loc.bag !== r) return;
      if (it.kind === 'jug' && !(it.data && it.data.left > 0)) { log(s, r, 'self', 'jugEmpty.self', {}); return; }
      if (it.kind === 'jug') it.data.left = Math.max(0, it.data.left - 1);
      else delete s.items[it.id];
      p.stamina = Math.min(100, p.stamina + (t.kind === 'eat' ? 20 : 15));
      emit(s, t.kind, r, p.zone, {});
      break;
    case 'fixRadio': {
      const radio = hasKind(s, r, 'radio_broken') || hasKind(s, r, 'radio'), bat = hasKind(s, r, 'battery');
      if (!radio || !bat) return;
      delete s.items[bat.id];
      if (radio.kind === 'radio') { radio.data = { ...(radio.data || {}), charge: 100 }; log(s, r, 'self', 'recharge.self', {}); break; }
      radio.kind = 'radio'; radio.data = { ...(radio.data || {}), charge: 100 };
      emit(s, 'fixRadio', r, p.zone, {});
      feat(s, 'radio', { who: r });
      break;
    }
    case 'note':
      addItem(s, 'note', { bag: r }, { data: { text: t.data.text, by: r, t: Math.round(s.t) } });
      emit(s, 'note', r, p.zone, {});
      break;
    case 'fight': {
      const z = zombieIn(s, p.zone);
      const wp = weaponOf(s, r, 'fight'), W = wp ? CFG.WEAPONS[wp.kind] : null;
      spend(p, CFG.COST.fight);
      addNoise(s, p.zone, Math.max(0.5, 2 + (W ? W.noise : 0)));
      const winP = z ? fightWin(s, r, z) : 1;
      if (z && wp) wear(s, r, wp);
      if (z && rng(s) >= winP) {
        // 밀렸다: 붙잡힌 채 반격당하고, 좀비는 곧 다시 달려든다
        emit(s, 'fightLose', r, p.zone, { zo: z.zo, of: z.of, ty: z.ty, item: wp ? wp.kind : null });
        wound(s, p, z, Math.max(0.05, CFG.FIGHT_BITE - (W ? W.keep : 0)));
        z.st = 'approach'; z.until = s.t + rt(s, CFG.LUNGE_AGAIN_MS);
      } else if (z) {
        z.hp -= 1; z.struck = true;
        if (z.hp > 0) { emit(s, 'zHit', r, p.zone, { zo: z.zo, of: z.of, ty: z.ty, item: wp ? wp.kind : null }); z.st = 'stun'; z.until = s.t + rt(s, CFG.STUN_MS); }
        if (z.hp <= 0) {
          delete s.zombies[z.id];
          emit(s, 'zDown', r, p.zone, { zo: z.zo, of: z.of, ty: z.ty, item: wp ? wp.kind : null });
          if (!z.of) {
            // 주머니: 살아 있을 때 하던 일이 남긴 것
            const pool = CFG.POCKETS[z.zo] || CFG.POCKETS[0], n = z.ty === 'horde' ? 2 : rng(s) < CFG.POCKET ? 1 : 0;
            for (let i = 0; i < n; i++) { const k = pickOne(s, pool); addItem(s, k, { zone: p.zone }, { found: true, ...(k === 'light' ? {} : {}) }); log(s, r, 'self', 'zLoot.self', { item: k, zo: z.zo }); }
            if (!n) log(s, r, 'self', 'zLootNone.self', { zo: z.zo });
            if (ZONES[p.zone].outside) { s.cleared = s.cleared || {}; s.cleared[p.zone] = s.t + CFG.CLEAR_MIN; s.noise[p.zone] = 0; log(s, r, 'self', 'zoneCleared.self', { zone: p.zone }); }
          }
          if (o.task && o.task.kind === 'fight' && o.zone === p.zone) o.task = null;
          for (const q of ROLES) { const pp = s.players[q]; if (pp.zone === p.zone) { pp.stance = null; if (pp.autoGuard && pp.task) pp.task.paused = false; pp.autoGuard = false; } }
        }
      }
      break;
    }
    case 'push': {
      const z = zombieIn(s, p.zone);
      spend(p, CFG.COST.push);
      addNoise(s, p.zone, 1);
      const pw = weaponOf(s, r, 'push');
      if (z && z.st === 'dormant') { z.st = 'approach'; z.until = s.t + rt(s, CFG.TRACK_APPROACH_MS); emit(s, 'zWake', null, z.zone, { zo: z.zo, of: z.of, ty: z.ty }); break; }
      if (z && !pw && p.stamina < 30 && rng(s) < CFG.PUSH_FAIL) { emit(s, 'pushFail', r, p.zone, { zo: z.zo, of: z.of, ty: z.ty }); break; }
      if (z) {
        z.st = 'stun'; z.until = s.t + rt(s, (CFG.STUN_MS + (pw ? CFG.WEAPONS[pw.kind].stun * 6000 : 0)) * (z.ty === 'horde' ? 0.5 : 1));
        if (pw) { addNoise(s, p.zone, CFG.WEAPONS[pw.kind].noise); emit(s, 'spray', r, p.zone, { zo: z.zo, of: z.of, ty: z.ty }); wear(s, r, pw); }
        emit(s, 'push', r, p.zone, { zo: z.zo, of: z.of, ty: z.ty });
        for (const q of ROLES) { const pp = s.players[q]; if (pp.zone === p.zone) { pp.stance = null; if (pp.autoGuard && pp.task) pp.task.paused = false; pp.autoGuard = false; } }
      }
      break;
    }
    case 'brew': {
      const B = CFG.BREW[t.data.id];
      if (!B || p.zone !== 'pharmacy' || !brewReady(s, r, t.data.id)) { log(s, r, 'self', 'buildFail.self', {}); return; }
      const pool = brewPool(s, r);
      for (const [k, n] of Object.entries(B.need)) for (let c = 0; c < n; c++) { const it2 = pool.find((i) => i.kind === k && s.items[i.id]); if (it2) delete s.items[it2.id]; }
      const made = addItem(s, t.data.id, { bag: r });
      if (bagLoad(s, r) > CFG.CAP) { made.loc = { zone: p.zone }; made.found = true; }
      emit(s, 'brewDone', r, p.zone, { item: t.data.id });
      feat(s, 'brew', { who: r, item: t.data.id });
      break;
    }
    case 'setTrap': {
      // 소음 덫: 이 자리에 놓는다. 조금 뒤 깡통이 울리면 이 자리와 옆 구역의 것이 끌려와 줄에 엉킨다
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      s.sched.push({ t: s.t + CFG.TRAP_DELAY, kind: 'trapRing', data: { zone: p.zone, by: r }, done: false });
      log(s, r, 'self', 'trapSet.self', { zone: p.zone });
      break;
    }
    case 'tunnel': {
      // 물 · 식량 한 몫씩 먹으며 걷는다. 둘이 함께 들어가면 덜 위험하다
      for (const k of [['water'], ['food', 'can', 'choco']]) { const it2 = bagOf(s, r).find((i) => k.includes(i.kind)); if (it2) delete s.items[it2.id]; }
      const o2 = s.players[other(r)];
      const pair = (o2.task && o2.task.kind === 'tunnel') || (o2.escaped === 'tunnel' && s.t - (o2.escapedAt || 0) <= CFG.TUNNEL_PAIR_WIN) || (((s.flags && s.flags.escapes) || []).some((e) => e.who === o2.role && e.via === 'tunnel' && s.t - e.t <= CFG.TUNNEL_PAIR_WIN));
      if (rng(s) < (pair ? CFG.TUNNEL_RISK_PAIR : CFG.TUNNEL_RISK)) { log(s, r, 'self', 'tunnelAttack.self', {}); wound(s, p, { zone: p.zone, zo: 1, of: null, ty: 'walker' }, CFG.TUNNEL_BITE); }
      escape(s, r, 'tunnel');
      break;
    }
    case 'raid': {
      const z = p.zone, sp = CFG.NIGHT_SPOTS[z];
      if (!sp) return;
      s.raids = s.raids || {}; s.raids[nightKey(s) + ':' + z] = true;
      const got = [];
      for (let i = 0; i < CFG.RAID_N; i++) { const k = pickOne(s, sp.loot); addItem(s, k, { zone: z }, CFG.WEAPONS[k] ? { data: { dur: CFG.WEAPONS[k].dur } } : {}); got.push(k); }
      addNoise(s, z, 1.5);
      log(s, r, 'self', 'raid.self', { zone: z, items: got });
      if (rng(s) < CFG.RAID_WAKE && !zombieIn(s, z)) { spawnZombie(s, z, { force: true, ty: 'walker' }); log(s, r, 'self', 'raidWake.self', { zone: z }); }
      break;
    }
    case 'flare': {
      // 조명탄: 옆 구역으로 던진다 — 여기 있던 것이 불빛을 따라가고, 이 자리 소리는 가라앉는다
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      if (p.zone === 'roof' && s.heli && !s.heli.landed && s.t >= s.heli.at - 10 && s.t <= s.heli.at + CFG.HELI_WIN) {
        // 옥상 끝 철망을 열어야 내려앉을 자리가 생긴다 — 옥상 열쇠
        const roofers = ROLES.filter((q) => s.players[q].zone === 'roof' && !s.players[q].dead);
        const key = roofers.some((q) => hasKind(s, q, 'key'));
        for (const q of ROLES) if (!s.players[q].dead && !s.players[q].boarded && ['roof', 'dorm', 'eaves'].includes(s.players[q].zone)) log(s, q, 'see', key ? 'heliLand' : 'heliNoKey', { who: r });
        if (key) { s.heli.landed = true; s.heli.landT = s.t; addNoise(s, 'roof', 3); }
        break;
      }
      const outs = ZONES[p.zone].exits.filter((x) => ZONES[x].outside && x !== 'roof');
      const to = outs.length ? pickOne(s, outs) : null;
      const zz = zombieIn(s, p.zone);
      if (zz && to && !tame(zz)) { zz.zone = to; zz.st = 'idle'; }
      s.noise[p.zone] = 0;
      if (to) addNoise(s, to, noiseMax(s) * 0.5);
      emit(s, 'flare', r, p.zone, { zone: to, lured: !!(zz && to) });
      break;
    }
    case 'warm':
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      p.cold = Math.max(0, (p.cold || 0) - CFG.HOTPACK);
      emit(s, 'warm', r, p.zone, {});
      break;
    case 'snack':
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      p.stamina = Math.min(stamCap(p), p.stamina + CFG.CHOCO);
      emit(s, 'snack', r, p.zone, {});
      break;
    case 'openCan': {
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      addItem(s, 'food', { bag: r });
      const room = bagLoad(s, r) + 1 <= CFG.CAP;
      addItem(s, 'food', room ? { bag: r } : { zone: p.zone });
      emit(s, 'openCan', r, p.zone, {});
      break;
    }
    case 'medicate':
      if (!it || it.loc.bag !== r) return;
      delete s.items[it.id];
      p.stamina = Math.min(stamCap(p), p.stamina + CFG.PAINKILLER);
      if (p.exhausted && p.stamina >= Math.min(25, stamCap(p) - 2)) p.exhausted = false;
      emit(s, 'medicate', r, p.zone, {});
      break;
    case 'amputate': {
      const sub = s.players[t.data.subject], self = t.data.subject === r;
      if (sub.dead || sub.zone !== p.zone || !sub.bite || sub.bite.part !== t.data.part) return;
      const bind = findKind(s, self ? [r] : [r, sub.role], BINDS);
      if (bind) delete s.items[bind.id];
      const hand = !!t.data.hand, mouth = !!t.data.mouth;
      const late = s.t - sub.bite.t > CFG.GOLDEN;
      const ok = rng(s) < (self ? CFG.AMP_SELF_OK + (hand ? CFG.AMP_HAND : 0) : CFG.AMP_OTHER_OK);
      const loss = CFG.AMP_HP - (hand ? CFG.AMP_HP_HAND : 0) - (self ? 0 : CFG.AMP_HP_OTHER);
      sub.hp = Math.max(0, sub.hp - loss); sub.bleed = true;
      if (sub.hp <= 0) sub.down = true;
      addNoise(s, p.zone, mouth ? CFG.AMP_SCREAM_MUFFLED : CFG.AMP_SCREAM);
      const a = { to: sub.role, part: t.data.part, self, hand, mouth, alone: self && !hand && !mouth };
      if (!ok) { emit(s, 'ampFail', r, p.zone, a); break; }
      sub.lost = [...lostOf(sub), t.data.part];
      sub.sleeveDown = false; sub.seepAt = null; sub.seeped = false;
      if (sub.supportedBy == null && legsLost(sub) && sub.task && (sub.task.kind === 'move' || sub.task.kind === 'retreat')) sub.task = null;
      s.flags.amps = [...(s.flags.amps || []), { who: sub.role, by: r, part: t.data.part, day: dayOf(s.t), late }];
      if (late) { emit(s, 'ampLate', r, p.zone, a); break; }
      sub.bite = null; sub.restricted = false;
      emit(s, 'ampDone', r, p.zone, a);
      feat(s, 'amputate', { who: r, to: sub.role, part: t.data.part, self });
      break;
    }
    case 'carve': {
      const zc = (s.carvings = s.carvings || {});
      (zc[p.zone] = zc[p.zone] || []).push({ text: t.data.text, by: r, day: dayOf(s.t), t: s.t });
      emit(s, 'carve', r, p.zone, { text: t.data.text });
      break;
    }
    case 'lastChoice':
      if (!p.bite || p.dead) return;
      kill(s, r, 'self');
      break;
    case 'build': {
      const B = CFG.BUILD[t.data.id];
      if (!B || s.base[t.data.id] || p.zone !== 'dorm') return;
      const pool = [...bagOf(s, r), ...dormStock(s)];
      for (const [k, n] of Object.entries(B.need)) if (pool.filter((i) => i.kind === k).length < n) { log(s, r, 'self', 'buildFail.self', {}); return; }
      for (const [k, n] of Object.entries(B.need)) for (let c = 0; c < n; c++) { const it2 = pool.find((i) => i.kind === k && s.items[i.id]); if (it2) delete s.items[it2.id]; }
      s.base[t.data.id] = true;
      emit(s, 'built', r, p.zone, { id: t.data.id });
      feat(s, 'built', { who: r, id: t.data.id });
      break;
    }
    case 'answerSos':
      if (!s.sos) return;
      s.sos = null;
      addNoise(s, p.zone === 'dorm' ? 'eaves' : p.zone, 1);
      emit(s, 'answerSos', r, p.zone, {});
      s.sched.push({ t: s.t + 20, kind: 'sosReply', data: { who: r }, done: false });
      break;
    case 'fill': {
      const jug = s.items[t.data.item];
      if (!jug || jug.loc.bag !== r || p.zone !== 'pump') return;
      jug.data.left = Math.min(CFG.JUG_CAP, jug.data.left + 1);
      addNoise(s, 'pump', 0.8);
      if (jug.data.left < t.data.target) { startTask(s, r, 'fill', CFG.FILL_PER, { item: jug.id, target: t.data.target }); }
      else { emit(s, 'fillDone', r, p.zone, { left: jug.data.left }); feat(s, 'fill', { who: r, left: jug.data.left }); }
      break;
    }
    case 'hide': {
      if (!it || it.loc.bag !== r || !ZONES[p.zone].outside) return;
      it.loc = { zone: p.zone }; it.found = false; it.hidden = { ren: 1, akechi: 1 }; it.hiddenBy = r;
      addMark(p, { zone: p.zone, tag: 'hid', item: it.kind, t: Math.round(s.t) });
      emit(s, 'hide', r, p.zone, { item: it.kind });
      break;
    }
    case 'shareMap': {
      if (o.zone !== p.zone) return;
      for (const m of p.marks) addMark(o, m);
      for (const m of o.marks) addMark(p, m);
      const today = dayOf(s.t);
      const merge = (a, b) => { if (!a || a.day !== today) return b && b.day === today ? JSON.parse(JSON.stringify(b)) : a; if (!b || b.day !== today) return a; const out = { day: today }; for (const k of ['main', 'alley']) out[k] = !a[k] ? b[k] : !b[k] ? a[k] : a[k].t >= b[k].t ? a[k] : b[k]; return out; };
      const m1 = merge(p.scouted, o.scouted);
      p.scouted = m1 ? JSON.parse(JSON.stringify(m1)) : p.scouted; o.scouted = m1 ? JSON.parse(JSON.stringify(m1)) : o.scouted;
      if (p.knowsUnder && !o.knowsUnder) { o.knowsUnder = true; log(s, o.role, 'self', 'underLearn.self', { who: r }); }
      emit(s, 'shareMap', r, p.zone, { to: o.role });
      break;
    }
    case 'scout': {
      const prev = p.scouted && p.scouted.day === dayOf(s.t) ? p.scouted : { day: dayOf(s.t) };
      prev.main = { v: s.routes.main, t: s.t };
      if (p.zone === 'roof') prev.alley = { v: s.routes.alley, t: s.t };
      p.scouted = prev;
      emit(s, 'scout', r, p.zone, { main: prev.main.v, alley: prev.alley ? prev.alley.v : null });
      if (r === 'akechi') for (const z of ['market', 'pump', 'pharmacy', 'residential', 'school', 'worksite']) log(s, r, 'self', 'scoutLoot.self', { zone: z, left: itemsAt(s, z).some((i) => !i.found && i.hidden && !i.hiddenBy) });
      break;
    }
    case 'board':
      if (!s.busHere) return;
      if (p.bite) { s.flags = s.flags || {}; s.flags['boardFail_' + r] = true; emit(s, 'boardFail', r, p.zone, { part: p.bite.part }); break; }
      if (ROLES.filter((q) => s.players[q].boarded && !s.players[q].escaped).length >= (s.busSeats || 2)) { emit(s, 'busFull', r, p.zone, {}); break; }
      p.boarded = true; p.task = null;
      emit(s, 'board', r, p.zone, {});
      break;
    case 'listen':
      if (!s.bcast) return;
      p.listened = true;
      log(s, r, 'radio', 'bcastTail', {});
      if (r === 'akechi') log(s, r, 'self', 'special.akechi0', {});
      break;
    case 'pipe': {
      p.pipe = true;
      const key = Object.values(s.items).find((i) => i.kind === 'key' && i.loc.zone === 'eaves');
      if (key) { key.found = true; key.loc = { bag: r }; emit(s, 'pipe', r, p.zone, { found: true }); if (r === 'ren') log(s, r, 'self', 'special.ren.pipe', {}); }
      else emit(s, 'pipe', r, p.zone, { found: false });
      break;
    }
    case 'sleeve':
      p.sleeveDown = true; emit(s, 'sleeve', r, p.zone, { part: p.bite && p.bite.part });
      break;
    case 'showWound':
      p.sleeveDown = false; emit(s, 'showWound', r, p.zone, { part: p.bite && p.bite.part, lost: lostOf(p).slice() });
      break;
  }
}

// ── 명령 ───────────────────────────────────────────────────
const OK = { ok: true };
const ERR = (e) => ({ ok: false, err: e });

export function applyCommand(s, r, cmd, now) {
  advance(s, now);
  const p = s.players[r];
  const o = s.players[other(r)];
  if (!p) return ERR('noRole');
  if (cmd.type === 'dev') return devCmd(s, cmd, now);
  if (s.phase === 'prologue') return prologueCmd(s, r, cmd, now);
  // 일기: 언제든, 시간도 안 들고 아무에게도 안 보인다(결산에서 비밀 시트와 함께 펼칠 수 있다)
  if (cmd.type === 'journal') {
    const text = String(cmd.text || '').replace(/\s+$/g, '').slice(0, CFG.JOURNAL_MAX);
    if (!text.trim()) return ERR('bad');
    const p = s.players[r]; p.journal = p.journal || [];
    p.journal.push({ t: Math.round(s.t), day: dayOf(s.t), zone: p.zone, text });
    if (p.journal.length > 60) p.journal.shift();
    return OK;
  }
  if (s.phase === 'morning') return morningCmd(s, r, cmd, now);
  if (cmd.type === 'ration') {
    const ra = s.morning && s.morning.ration, x = ra && ra[cmd.kind];
    if (!x || !x.need.includes(r) || !['take', 'give'].includes(cmd.v)) return ERR('notHere');
    x.pick[r] = cmd.v;
    if (RATION_KINDS.every((k) => !ra[k] || ra[k].need.every((q) => ra[k].pick[q] || s.players[q].dead))) resolveRation(s);
    return OK;
  }
  if (s.phase === 'result') return resultCmd(s, r, cmd, now);
  if (p.dead && p.turned && !p.ghost && cmd.type === 'say') {
    const n = Math.max(3, Math.min(14, String(cmd.text || '').length));
    const text = '그' + 'ㅡ으'.repeat(Math.ceil(n / 3)).slice(0, n) + '…';
    emit(s, 'moan', r, p.zone, { text });
    return OK;
  }
  if (p.dead && s.phase === 'play' && !s.paused) { const dr = deadCmd(s, r, cmd); if (dr) return dr; }
  if (p.dead || p.boarded) { if (p.dead || !['say', 'signal', 'typing'].includes(cmd.type)) return ERR('out'); }
  if (s.phase !== 'play') return ERR('notPlaying');
  if (s.paused) return ERR('paused');
  const z = zombieIn(s, p.zone);
  const inTug = s.tug && s.tug[r];
  const talk = ['say', 'signal', 'typing', 'emote'];
  if (inTug && !['tugRelease', 'tugGive', 'tugKeep', ...talk].includes(cmd.type)) return ERR('tugging');
  if (p.asleep && !talk.includes(cmd.type)) { p.asleep = false; if (p.task && p.task.kind === 'rest') p.task = null; }

  switch (cmd.type) {
    case 'move': {
      const to = cmd.to;
      if (cmd.route === 'under') {
        const ok = p.knowsUnder && s.t >= CFG.BROADCASTS[0] && ((p.zone === 'dorm' && (to === 'market' || to === 'pump')) || ((p.zone === 'market' || p.zone === 'pump') && to === 'dorm'));
        if (!ok) return ERR('noExit');
        if (!selfMobile(p)) return ERR('immobile');
        if (p.supportedBy) return ERR('beingSupported');
        if (p.carrying) return ERR('carrying');
        if (z && z.st !== 'idle') return ERR('busy');
        const dest = to === 'dorm' ? p.zone : to;
        const heavy = isHeavy(s, r) && !(p.carryHelp && s.players[p.carryHelp].zone === p.zone);
        const hadLink = radioLink(s);
        spend(p, CFG.COST.move * 2 * (heavy ? 1.5 : 1));
        if (to !== 'dorm' && !p.outing) p.outing = { t: s.t, dest: to };
        startTask(s, r, 'move', CFG.UNDER_DUR[dest] * (p.supporting ? 1.5 : 1) * (heavy ? CFG.HEAVY_MULT : 1), { to, route: 'under' }, { interruptible: true });
        p.stance = null; p.autoGuard = false;
        emit(s, 'leave', r, p.zone, { zone: to, retreat: false, under: true });
        if (hadLink) log(s, o.role, 'radio', 'underCut', { who: r });
        return OK;
      }
      if (!ZONES[p.zone].exits.includes(to)) return ERR('noExit');
      // 탈진했어도 기어서는 간다(아주 느리게) — 바깥에 갇혀 얼어 가지 않도록
      const crawl = !selfMobile(p) && p.exhausted && !p.restricted && !p.down && legsLost(p) < 2;
      if (!selfMobile(p) && !crawl) return ERR('immobile');
      if (p.supportedBy) return ERR('beingSupported');
      const why = passBlockReason(s, p, to);
      if (why) return ERR(why);
      const retreat = z && z.st !== 'idle';
      if (p.carrying) return ERR('carrying');
      // 허둥지둥 도망치면 가방에서 뭔가 떨어진다
      if (retreat && z.st !== 'stun' && z.st !== 'dormant' && rng(s) < CFG.FLEE_DROP[z.st === 'warn' ? 1 : 0]) {
        const loose = bagOf(s, r).filter((i) => !['note', 'result', 'pass', 'key', 'radio', 'radio_broken'].includes(i.kind));
        if (loose.length) { const it = pickOne(s, loose); it.loc = { zone: p.zone }; it.found = true; log(s, r, 'self', 'fleeDrop.self', { item: it.kind }); }
      }
      const far = isFar(p.zone, to);
      const route = far ? (cmd.route === 'alley' ? 'alley' : 'main') : null;
      const dest = far ? (to === 'checkpoint' ? p.zone : to) : null;
      const base = far ? CFG.ROUTE_DUR[dest][route] : retreat ? CFG.DUR.retreat : (CFG.LINK_DUR[[p.zone, to].sort().join('-')] || CFG.DUR.move);
      const heavy = isHeavy(s, r) && !(p.carryHelp && s.players[p.carryHelp].zone === p.zone);
      // 밤에 검문대로 돌아오는 어두운 길: 손전등도 비상등도 없으면 더듬어 찾는다
      const darkRet = far && to === 'checkpoint' && !retreat && !isDay(s.t) && !hasLight(s, r) && !(s.beacon && s.beacon.on);
      const dur = base * (p.supporting ? 1.5 : 1) * (heavy ? CFG.HEAVY_MULT : 1) * (darkRet ? CFG.DARK_RETURN : 1) * (crawl ? 2.5 : 1);
      if (crawl) log(s, r, 'self', 'crawl.self', {});
      if (darkRet) p.cold = Math.min(100, (p.cold || 0) + CFG.DARK_COLD);
      spend(p, (retreat ? CFG.COST.retreat : CFG.COST.move * (far ? 2 : 1)) * (heavy ? 1.5 : 1));
      if (far && route === 'alley') { spend(p, CFG.COST.move); p.cold = Math.min(100, (p.cold || 0) + 8); }
      if (far && to !== 'checkpoint' && !p.outing) p.outing = { t: s.t, dest: to };
      startTask(s, r, retreat ? 'retreat' : 'move', dur, { to, route, darkRet }, { interruptible: !retreat });
      p.stance = null; p.autoGuard = false;
      emit(s, 'leave', r, p.zone, { zone: to, retreat });
      return OK;
    }
    case 'search': {
      if (!selfMobile(p)) return ERR('immobile');
      const dark = ZONES[p.zone].outside && !isDay(s.t) && !hasLight(s, r);
      spend(p, CFG.COST.search);
      startTask(s, r, 'search', dark ? CFG.DUR.searchDark : CFG.DUR.search);
      emit(s, 'search', r, p.zone, {});
      return OK;
    }
    case 'cancel':
      if (p.blocking) { releaseBlock(s, r); emit(s, 'release', r, p.zone, {}); return OK; }
      cancelTask(s, r); return OK;
    case 'pick': {
      const it = s.items[cmd.item];
      if (!it || !itemReachable(s, r, it) || it.loc.bag) return ERR('unreachable');
      // 같은 물건을 동시에 집으면 둘 다 손을 뻗은 상태로 남는다
      if (o.task && o.task.kind === 'pick' && o.task.data.item === it.id) {
        s.tug = { item: it.id, ren: 'hold', akechi: 'hold' };
        for (const q of ROLES) { s.players[q].task = { kind: 'tug', dur: Infinity, prog: 0, data: { item: it.id }, paused: false, blockedBy: null }; }
        emit(s, 'tug', r, p.zone, { item: it.kind });
        return OK;
      }
      if (loadWith(s, r, it) > CFG.CAP) return ERR('bagFull');
      startTask(s, r, 'pick', CFG.DUR.pick, { item: it.id });
      return OK;
    }
    case 'drop': case 'stash': case 'sill': case 'give': {
      const it = s.items[cmd.item];
      if (!it || it.loc.bag !== r) return ERR('notInBag');
      if (cmd.type === 'stash' && p.zone !== 'dorm') return ERR('noBox');
      if (cmd.type === 'sill' && (!ZONES[p.zone].sill || s.base.boards)) return ERR('noSill');
      if (cmd.type === 'give' && o.zone !== p.zone) return ERR('notHere');
      if (cmd.type === 'give' && loadWith(s, o.role, it) > CFG.CAP) return ERR('theirBagFull');
      startTask(s, r, cmd.type, CFG.DUR[cmd.type], { item: it.id });
      return OK;
    }
    case 'use': {
      const it = s.items[cmd.item];
      if (!it || it.loc.bag !== r) return ERR('notInBag');
      const kind = ITEM_USE[it.kind];
      if (!kind) return ERR('cantUse');
      if (kind === 'setTrap' && (!ZONES[p.zone].outside || p.zone === 'roof')) return ERR('notHere');
      if (kind === 'fixRadio') {
        if (!(hasKind(s, r, 'radio_broken') || hasKind(s, r, 'radio')) || !hasKind(s, r, 'battery')) return ERR('needBoth');
      }
      startTask(s, r, kind, CFG.DUR[kind], { item: it.id, share: !!cmd.share });
      return OK;
    }
    case 'inspect':
      if (p.zone !== 'checkpoint') return ERR('notHere');
      if (!s.checkpointOpen) return ERR('closed');
      if (p.passed) return ERR('already');
      startTask(s, r, 'inspect', CFG.DUR.inspect);
      return OK;
    case 'sign':
      if (p.zone !== 'checkpoint') return ERR('notHere');
      if (!s.checkpointOpen) return ERR('closed');
      if (!s.regOpen) return ERR('regNotOpen');
      if (!p.passed) return ERR('notPassed');
      if (p.signed) return ERR('already');
      spend(p, CFG.COST.sign);
      startTask(s, r, 'sign', CFG.DUR.sign, {}, { interruptible: true });
      emit(s, 'signStart', r, p.zone, {});
      return OK;
    case 'lock': case 'unlock': {
      if (p.zone !== 'dorm' && p.zone !== 'roof') return ERR('notHere');
      if (p.zone === 'roof' && !hasKind(s, r, 'key')) return ERR('needKey');
      if (cmd.type === 'lock' && s.roofDoor.locked) return ERR('already');
      if (cmd.type === 'lock' && s.roofDoor.broken) return ERR('doorBroken');
      if (cmd.type === 'unlock' && !s.roofDoor.locked) return ERR('already');
      startTask(s, r, cmd.type, CFG.DUR[cmd.type], {}, { interruptible: true });
      if (cmd.type === 'lock') emit(s, 'lockStart', r, p.zone, {});
      return OK;
    }
    case 'fill': {
      if (p.zone !== 'pump') return ERR('notHere');
      const jug = jugOf(s, r);
      if (!jug) return ERR('noJug');
      const target = cmd.amount === 'full' ? CFG.JUG_CAP : Math.max(3, Math.min(CFG.JUG_CAP, jug.data.left + 1));
      if (jug.data.left >= target) return ERR('already');
      startTask(s, r, 'fill', CFG.FILL_PER, { item: jug.id, target });
      emit(s, 'fillStart', r, p.zone, {});
      return OK;
    }
    case 'hide': {
      const it = s.items[cmd.item];
      if (!it || it.loc.bag !== r) return ERR('notInBag');
      if (!ZONES[p.zone].outside) return ERR('notHere');
      startTask(s, r, 'hide', CFG.DUR.hide, { item: it.id });
      return OK;
    }
    case 'mark': {
      if (!ZONES[cmd.zone]) return ERR('bad');
      const tag = ['water', 'crowd', 'danger', 'wait', 'supply', 'custom'].includes(cmd.tag) ? cmd.tag : 'custom';
      addMark(p, { zone: cmd.zone, tag, text: tag === 'custom' ? String(cmd.text || '').slice(0, 20) : '', t: Math.round(s.t) });
      return OK;
    }
    case 'unmark':
      p.marks.splice(+cmd.i, 1);
      return OK;
    case 'shareMap':
      if (o.zone !== p.zone) return ERR('notHere');
      startTask(s, r, 'shareMap', CFG.DUR.shareMap);
      return OK;
    case 'carryWith':
      if (p.carrying) { s.players[p.carrying].carryHelp = null; p.carrying = null; emit(s, 'carryStop', r, p.zone, { to: o.role }); return OK; }
      if (o.zone !== p.zone) return ERR('notHere');
      if (!isHeavy(s, o.role)) return ERR('notNeeded');
      if (!selfMobile(p)) return ERR('immobile');
      cancelTask(s, r);
      p.carrying = o.role; o.carryHelp = r;
      emit(s, 'carryWith', r, p.zone, { to: o.role });
      return OK;
    case 'help': {
      if (o.zone !== p.zone || !o.task || !HELPABLE.has(o.task.kind)) return ERR('cantHelp');
      startTask(s, r, 'help', Infinity, { of: o.role });
      emit(s, 'help', r, p.zone, { kind: o.task.kind, to: o.role });
      return OK;
    }
    case 'takeOver': {
      if (o.zone !== p.zone || !o.task || !TAKEOVER.has(o.task.kind)) return ERR('cantHelp');
      const ot = o.task;
      const need = ot.kind === 'fill' ? [s.items[ot.data.item]] : ot.kind === 'fixRadio' ? [hasKind(s, o.role, 'radio_broken'), hasKind(s, o.role, 'battery')] : [];
      if (loadWith(s, r, ...need) > CFG.CAP) return ERR('bagFull');
      for (const i of need) if (i) i.loc = { bag: r };
      if (o.carryHelp) { s.players[o.carryHelp].carrying = null; o.carryHelp = null; }
      startTask(s, r, ot.kind, ot.dur, ot.data);
      p.task.prog = ot.prog;
      o.task = null;
      emit(s, 'takeOver', r, p.zone, { kind: ot.kind, to: o.role });
      return OK;
    }
    case 'brew': {
      if (p.zone !== 'pharmacy') return ERR('notHere');
      if (!CFG.BREW[cmd.id]) return ERR('bad');
      if (!brewReady(s, r, cmd.id)) return ERR('needItems');
      startTask(s, r, 'brew', CFG.BREW[cmd.id].dur, { id: cmd.id });
      emit(s, 'brewStart', r, p.zone, { item: cmd.id });
      return OK;
    }
    // 골든타임 절단: 직접 자르기 / 상대에게 맡기기(상대가 받아들여야 한다)
    case 'amputate': {
      if (cmd.who === 'other') {
        if (!s.ampAsk || s.ampAsk.who !== o.role) return ERR('notAsked');
        if (o.zone !== p.zone || o.dead) return ERR('notHere');
        if (!ampable(s, o)) { s.ampAsk = null; return ERR('tooLate'); }
        if (p.tied || !selfMobile(p)) return ERR('immobile');
        const blade = findKind(s, [r, o.role], BLADES), bind = findKind(s, [r, o.role], BINDS);
        if (!blade) return ERR('needBlade');
        if (!bind) return ERR('needBind');
        s.ampAsk = null;
        if (o.task && o.task.kind !== 'tug') o.task = null;
        startTask(s, r, 'amputate', CFG.AMP_DUR, { subject: o.role, part: o.bite.part, blade: blade.kind });
        emit(s, 'ampStart', r, p.zone, { to: o.role, part: o.bite.part, blade: blade.kind });
        return OK;
      }
      if (!p.bite) return ERR('noWound');
      if (!ampable(s, p)) return ERR(p.bite.part === 'torso' ? 'cantCut' : 'tooLate');
      const blade = findKind(s, [r], BLADES), bind = findKind(s, [r], BINDS);
      if (!blade) return ERR('needBlade');
      if (!bind) return ERR('needBind');
      if (lostOf(p).length && armLost(p) && ARMS.includes(p.bite.part)) return ERR('cantCut'); // 남은 한 팔은 스스로 못 자른다
      startTask(s, r, 'amputate', CFG.AMP_DUR, { subject: r, part: p.bite.part, blade: blade.kind }, { interruptible: true });
      emit(s, 'ampStart', r, p.zone, { part: p.bite.part, blade: blade.kind, self: true });
      return OK;
    }
    case 'askAmputate': {
      if (!p.bite) return ERR('noWound');
      if (!ampable(s, p)) return ERR(p.bite.part === 'torso' ? 'cantCut' : 'tooLate');
      if (o.zone !== p.zone || o.dead || o.boarded) return ERR('notHere');
      s.ampAsk = { who: r, t: s.t };
      emit(s, 'ampAsk', r, p.zone, { to: o.role, part: p.bite.part });
      return OK;
    }
    case 'ampRefuse': {
      if (!s.ampAsk) return ERR('notAsked');
      const asker = s.ampAsk.who; s.ampAsk = null;
      emit(s, 'ampNo', r, p.zone, { to: asker, mine: asker === r });
      return OK;
    }
    // 곁 지키기: 상대가 직접 자르는 동안 손을 잡거나 입을 막아 준다
    case 'aid': {
      const t = o.task;
      if (!t || t.kind !== 'amputate' || t.data.subject !== o.role || o.zone !== p.zone) return ERR('notNow');
      const k = cmd.kind === 'mouth' ? 'mouth' : 'hand';
      if (t.data[k]) return ERR('already');
      t.data[k] = r;
      emit(s, 'ampAid', r, p.zone, { to: o.role, kind: k });
      return OK;
    }
    // 서리 낀 창에 짧게 쓰기 — 유리 너머(처마 ↔ 숙직실)에서 보이고, 몇 분 뒤 녹는다
    case 'frost': {
      if (p.zone !== 'eaves' && p.zone !== 'dorm') return ERR('notHere');
      if (s.built && s.built.boards) return ERR('noSill');
      const text = String(cmd.text || '').replace(/\s+/g, ' ').trim().slice(0, CFG.FROST_MAX);
      if (!text) return ERR('bad');
      s.frost = { text, by: r, side: p.zone, until: s.t + CFG.FROST_MIN };
      emit(s, 'frost', r, p.zone, { text });
      return OK;
    }
    // 벽에 짧은 한 줄 새기기 — 숙직실 벽 · 배수관 옆. 오래 남는다
    case 'carve': {
      if (p.zone !== 'dorm' && p.zone !== 'eaves') return ERR('notHere');
      const text = String(cmd.text || '').replace(/\s+/g, ' ').trim().slice(0, CFG.CARVE_MAX);
      if (!text) return ERR('bad');
      startTask(s, r, 'carve', CFG.CARVE_DUR, { text });
      emit(s, 'carveStart', r, p.zone, {});
      return OK;
    }
    // 변하기 전에 스스로 마지막을 고른다 — 곁에 있으면 붙잡아 막을 수 있다(되돌릴 수 없음)
    case 'lastChoice': {
      if (!p.bite || p.bite.stage < 1 || p.bite.suppressed) return ERR('notNow');
      startTask(s, r, 'lastChoice', CFG.LAST_DUR, {}, { interruptible: true });
      emit(s, 'lastStart', r, p.zone, {});
      return OK;
    }
    case 'build': {
      if (p.zone !== 'dorm') return ERR('notHere');
      const B = CFG.BUILD[cmd.id];
      if (!B || s.base[cmd.id]) return ERR('already');
      const pool = [...bagOf(s, r), ...dormStock(s)];
      for (const [k, n] of Object.entries(B.need)) if (pool.filter((i) => i.kind === k).length < n) return ERR('needItems');
      startTask(s, r, 'build', B.dur, { id: cmd.id });
      emit(s, 'buildStart', r, p.zone, { id: cmd.id });
      return OK;
    }
    case 'offer': {
      if (o.zone !== p.zone || o.dead) return ERR('notHere');
      if (!['meal', 'care', 'lean'].includes(cmd.kind)) return ERR('bad');
      if (cmd.kind === 'care' && !hasKind(s, r, 'bandage')) return ERR('needBandage');
      if (cmd.kind === 'meal' && ![...bagOf(s, r), ...(p.zone === 'dorm' ? dormStock(s) : [])].some((i) => i.kind === 'food')) return ERR('needFood');
      const style = cmd.kind === 'meal' && cmd.style === 'split' ? 'split' : cmd.kind === 'meal' ? 'push' : null;
      s.offer = { from: r, to: o.role, kind: cmd.kind, style, t: s.t, until: s.t + rt(s, CFG.OFFER_MS) };
      emit(s, 'offer', r, p.zone, { kind: cmd.kind, style, to: o.role });
      return OK;
    }
    case 'replay': {
      const rec = recFor(s, r);
      if (!rec) return ERR('noRecord');
      rec.plays++; p.replays = (p.replays || 0) + 1;
      p.replayed = p.replayed || {}; p.replayed[rec.from] = (p.replayed[rec.from] || 0) + 1;
      emit(s, 'replay', r, p.zone, { n: rec.plays });
      for (const l of rec.lines) log(s, r, 'radio', 'replayLine', { who: l.who, text: l.text, n: rec.plays });
      return OK;
    }
    case 'crowdChoice':
      if (!p.crowdAsk) return ERR('noChoice');
      crowdResolve(s, r, cmd.how === 'veer' ? 'veer' : 'run');
      return OK;
    case 'sceneChoice': {
      const sc = s.scene;
      if (!sc || !sc.choice || sc.choice.role !== r) return ERR('noScene');
      const opt = sc.choice.opts.find((o2) => o2[0] === cmd.id);
      if (!opt) return ERR('bad');
      for (const q of ROLES) log(s, q, 'see', 'scPick', { sc: sc.id, opt: opt[0], who: r });
      enterBeat(s, opt[1]);
      return OK;
    }
    case 'offerReply':
      if (!s.offer || s.offer.to !== r) return ERR('noOffer');
      resolveOffer(s, !!cmd.yes, cmd.how);
      return OK;
    case 'letIn': {
      // 관리인을 옥상 계단참에 들인다: 아는 걸 다 털어놓고 공구 가방을 남긴다. 대신 새벽에 그는 그가 아니게 된다
      const st = s.stranger;
      if (!st || !st.man || p.zone !== 'dorm') return ERR('notHere');
      s.stranger = null; s.flags.manIn = true; s.flags.manTold = 'full';
      for (const q of ROLES) { const pq = s.players[q]; if (pq.dead || pq.boarded || (pq.zone !== 'dorm' && pq.zone !== 'eaves')) continue; log(s, q, 'hear', 'nManIn', {}); log(s, q, 'hear', 'nManTell1', {}); log(s, q, 'hear', 'nManTell2', {}); pq.knowsUnder = true; }
      addItem(s, 'tool', { box: true });
      feat(s, 'manIn', {});
      s.sched.push({ t: s.t + 150, kind: 'manTurn', data: {}, done: false });
      return OK;
    }
    case 'answerSos':
      if (!s.sos || s.t > s.sos.until) return ERR('noSos');
      if (p.zone !== 'dorm' && !hasKind(s, r, 'radio')) return ERR('notHere');
      startTask(s, r, 'answerSos', CFG.DUR.answerSos);
      return OK;
    case 'scout':
      if (p.zone !== 'roof' && p.zone !== 'checkpoint') return ERR('notHere');
      if (!isDay(s.t)) return ERR('tooDark');
      startTask(s, r, 'scout', CFG.DUR.scout);
      return OK;
    case 'board':
      if (!s.busHere) return ERR('noBus');
      if (p.zone !== 'checkpoint') return ERR('notHere');
      if (!hasKind(s, r, 'pass')) return ERR('noPass');
      startTask(s, r, 'board', CFG.DUR.board);
      return OK;
    case 'listen':
      if (!s.bcast) return ERR('noBroadcast');
      if (p.zone !== 'dorm' && !hasKind(s, r, 'radio')) return ERR('notHere');
      if (p.listened) return ERR('already');
      startTask(s, r, 'listen', CFG.LISTEN);
      emit(s, 'listen', r, p.zone, {});
      return OK;
    case 'pipe':
      if (p.zone !== 'eaves') return ERR('notHere');
      if (p.pipe) return ERR('already');
      startTask(s, r, 'pipe', CFG.DUR.pipe);
      emit(s, 'pipeStart', r, p.zone, {});
      return OK;
    case 'shout':
      addNoise(s, p.zone, 1.5);
      emit(s, 'shout', r, p.zone, { to: o.role });
      return OK;
    case 'skip': {
      if (!skipOk(s)) { p.skipVote = false; return ERR('notSafe'); }
      if (p.dead || p.boarded) return ERR('notHere');
      p.skipVote = !p.skipVote;
      if (p.skipVote && skipVoters(s).every((q) => s.players[q].skipVote)) fastForward(s, now);
      return OK;
    }
    case 'brace': {
      // 옥상 문을 몸으로 막는다. 혼자면 긁혀도 버티고, 둘이면 밀어낸다
      if (p.zone !== 'dorm') return ERR('notHere');
      if (!selfMobile(p)) return ERR('immobile');
      if (s.roofDoor.broken) return ERR('doorBroken');
      startTask(s, r, 'brace', Infinity);
      emit(s, 'brace', r, p.zone, {});
      return OK;
    }
    case 'reinforce': {
      // 판자로 옥상 문을 덧댄다(부서졌으면 고친다)
      if (p.zone !== 'dorm' && p.zone !== 'roof') return ERR('notHere');
      if (!hasKind(s, r, 'plank')) return ERR('needPlank');
      if (zombieIn(s, p.zone)) return ERR('notNow');
      const d = s.roofDoor; if (d.hp == null) d.hp = CFG.DOOR_HP;
      if (!d.broken && d.hp >= CFG.DOOR_MAX) return ERR('doorFull');
      startTask(s, r, 'reinforce', CFG.DUR.reinforce, {}, { interruptible: true });
      emit(s, 'reinforceStart', r, p.zone, {});
      return OK;
    }
    case 'rest':
      startTask(s, r, 'rest', Infinity);
      p.asleep = p.zone === 'dorm';
      emit(s, 'rest', r, p.zone, {});
      return OK;
    case 'watch':
      if (p.zone !== 'dorm') return ERR('notHere');
      startTask(s, r, 'watch', Infinity);
      emit(s, 'watch', r, p.zone, {});
      return OK;
    case 'sleeve': case 'showWound':
      if (!p.bite) return ERR('noWound');
      startTask(s, r, cmd.type, CFG.DUR[cmd.type]);
      return OK;
    // 수신기 주파수 돌리기: 밤, 숙직실. 내일 길 · 남겨진 물자 · 잡음
    case 'scan': {
      if (p.zone !== 'dorm') return ERR('notHere');
      if (isDay(s.t)) return ERR('notNight');
      s.scans = s.scans || {}; const nk = nightKey(s);
      if ((s.scans[nk] || 0) >= CFG.SCAN_MAX) return ERR('scanDone');
      startTask(s, r, 'scan', CFG.SCAN_DUR);
      emit(s, 'scan', r, p.zone, { start: true });
      return OK;
    }
    case 'tunnel': {
      if (s.mode === 'survival') return ERR('notHere');
      if (p.zone !== 'dorm' || !p.knowsUnder || s.t < CFG.BROADCASTS[0]) return ERR('notHere');
      if (!selfMobile(p)) return ERR('immobile');
      if (!hasLight(s, r)) return ERR('raidDark');
      if (!bagOf(s, r).some((i) => i.kind === 'water') || !bagOf(s, r).some((i) => ['food', 'can', 'choco'].includes(i.kind))) return ERR('tunnelPack');
      startTask(s, r, 'tunnel', CFG.TUNNEL_DUR);
      log(s, r, 'self', 'tunnelGo.self', {}); if (o.zone === p.zone && !o.dead) log(s, o.role, 'see', 'tunnelGo.see', { who: r });
      return OK;
    }
    case 'heliBoard': {
      if (p.zone !== 'roof' || !s.heli || !s.heli.landed || s.heli.gone) return ERR('notHere');
      if (!selfMobile(p) && !(o.zone === 'roof' && !o.dead)) return ERR('immobile');
      escape(s, r, 'heli');
      return OK;
    }
    case 'raid': {
      const sp = CFG.NIGHT_SPOTS[p.zone];
      if (!sp) return ERR('notHere');
      if (isDay(s.t)) return ERR('notNight');
      if ((s.raids || {})[nightKey(s) + ':' + p.zone]) return ERR('raided');
      if (!hasLight(s, r)) return ERR('raidDark');
      if (zombieIn(s, p.zone)) return ERR('zHere');
      startTask(s, r, 'raid', CFG.RAID_DUR);
      return OK;
    }
    case 'craft': {
      if (p.zone !== 'dorm') return ERR('notHere');
      if (!craftReady(s, r, cmd.id)) return ERR('noMaterial');
      startTask(s, r, 'craft', CFG.CRAFT[cmd.id].dur, { id: cmd.id });
      return OK;
    }
    // 밤 이야기: 숙직실에서 둘이 깨어 있을 때 하룻밤 한 번 — 묻는 쪽이 주제를 꺼내고, 대답은 둘의 몫
    case 'talk': {
      if (!TALKS.includes(cmd.topic)) return ERR('bad');
      if (p.zone !== 'dorm' || o.zone !== 'dorm' || o.dead || o.asleep || p.asleep) return ERR('notTogether');
      s.talked = s.talked || {}; const nk = nightKey(s);
      if (s.talked[nk]) return ERR('talked');
      s.talked[nk] = true;
      s.talk = { topic: cmd.topic, by: r, until: s.t + 20 };
      s.flags = s.flags || {}; (s.flags.talks = s.flags.talks || []).push({ topic: cmd.topic, by: r, day: dayOf(s.t) });
      emit(s, 'talk', r, p.zone, { topic: cmd.topic, byRole: r });
      return OK;
    }
    // 전기포트: 렌만. 물 1(가방·비축) + 커피 가루 1
    case 'coffee': {
      if (r !== 'ren') return ERR('cantUse');
      if (p.zone !== 'dorm') return ERR('notHere');
      const pool = [...bagOf(s, r), ...dormStock(s)];
      if (!pool.some((i) => i.kind === 'coffee')) return ERR('noCoffee');
      if (!pool.some((i) => i.kind === 'water' || (i.kind === 'jug' && i.data.left > 0))) return ERR('noWater');
      startTask(s, r, 'coffee', CFG.COFFEE_DUR);
      emit(s, 'coffeeStart', r, p.zone, {});
      return OK;
    }
    // 탁자 위 머그: 여기서 마신다 / 보온병에 옮긴다 (그대로 두는 건 아무것도 안 하는 것)
    case 'mug': {
      const it = s.items[cmd.item];
      if (!it || it.kind !== 'mug' || !it.loc.table || p.zone !== 'dorm') return ERR('unreachable');
      if (!it.data.full) return ERR('empty');
      if (cmd.a === 'drink') {
        const hot = hotNow(s, it);
        it.data.full = false;
        drinkCoffee(s, r, hot, it.data);
        coffeeFate(s, it, { who: r, how: 'drank', hot, zone: 'dorm' });
        emit(s, 'mugDrink', r, p.zone, { hot });
        for (const q of ROLES) if (s.players[q].zone === 'dorm') tableLook(s, q, true);
        return OK;
      }
      if (cmd.a === 'pour') {
        let th = bagOf(s, r).find((i) => i.kind === 'thermos' && !i.data.full) || dormStock(s).find((i) => i.kind === 'thermos' && !i.data.full);
        if (!th) return ERR('noThermos');
        if (!th.loc.bag) { if (loadWith(s, r, th) > CFG.CAP) return ERR('bagFull'); th.loc = { bag: r }; }
        const hot = hotNow(s, it);
        th.data = { full: true, hotUntil: hot ? s.t + CFG.THERMOS_HOT : s.t, by: it.data.by, brew: it.data.brew, slot: it.data.slot };
        it.data.full = false;
        coffeeFate(s, it, { who: r, how: 'thermos' });
        emit(s, 'mugPour', r, p.zone, {});
        for (const q of ROLES) if (s.players[q].zone === 'dorm') tableLook(s, q, true);
        return OK;
      }
      return ERR('bad');
    }
    // 검문대 차양 밑 비상등 — 옥상·숙직실에서 켜고 끈다
    case 'beacon': {
      if (p.zone !== 'roof' && p.zone !== 'dorm') return ERR('notHere');
      const b = s.beacon; const on = cmd.on == null ? !b.on : !!cmd.on;
      if (on === b.on) return OK;
      b.on = on; b.by = r; b.since = s.t;
      emit(s, 'beacon', r, p.zone, { on });
      for (const q of ROLES) { const pq = s.players[q]; if (q !== r && !pq.dead && !pq.asleep && ['checkpoint', 'eaves', 'market', 'pump'].includes(pq.zone)) log(s, q, 'see', on ? 'beaconFar.on' : 'beaconFar.off', {}); }
      s.flags = s.flags || {}; s.flags.beaconUsed = true;
      return OK;
    }
    case 'knock': {
      const zz = ZONES[p.zone];
      if (!zz.glass && p.zone !== 'roof' && p.zone !== 'dorm') return ERR('nothingToKnock');
      addNoise(s, p.zone, cmd.n === 2 ? 0.7 : 0.5);
      if (cmd.n === 2) {
        // 서리에 "두 번"이 적힌 창을 반대편에서 두 번 두드리면 약속이 된다 — 아무 표시도 하지 않는다
        const fr = s.frost;
        if (fr && fr.by !== r && (p.zone === 'eaves' || p.zone === 'dorm') && p.zone !== fr.side && KNOCK_PACT_RE.test(fr.text) && !(s.flags && s.flags.knockPact)) {
          s.flags = s.flags || {}; s.flags.knockPact = { writer: fr.by, knocker: r, text: fr.text, day: dayOf(s.t), t: Math.round(s.t) };
        }
        emit(s, 'knock2', r, p.zone, {});
      } else emit(s, 'knock', r, p.zone, {});
      return OK;
    }
    case 'support':
      if (p.supporting) { s.players[p.supporting].supportedBy = null; p.supporting = null; return OK; }
      if (o.zone !== p.zone) return ERR('notHere');
      if (selfMobile(o) && !legsLost(o)) return ERR('notNeeded');
      if (!selfMobile(p)) return ERR('immobile');
      p.supporting = o.role; o.supportedBy = r;
      emit(s, 'support', r, p.zone, { to: o.role });
      return OK;
    // 좀비가 된 상대의 몸: 비틀거리는 틈에 입마개 → 케이블 타이로 손목을 묶으면 끌고 다닐 수 있다
    case 'muzzle': {
      const it = muzzleItem(s, r);
      const zb = o.dead ? bodyOf(s, o.role) : null;
      if (!zb || zb.zone !== p.zone) return ERR('noBody');
      if (zb.muzzled) return ERR('already');
      if (!it) return ERR('needMuzzle');
      if (!(zb.st === 'stun' || zb.tiedTo === r)) return ERR('zTooClose');
      delete s.items[it.id];
      zb.muzzled = it.kind; if (tame(zb)) zb.st = 'idle';
      emit(s, 'zMuzzle', r, p.zone, { zo: zb.zo, of: zb.of, ty: zb.ty, item: it.kind });
      return OK;
    }
    case 'tie': {
      const zb = o.dead ? bodyOf(s, o.role) : null;
      if (!zb || zb.zone !== p.zone) return ERR('noBody');
      if (zb.tiedTo) return ERR('already');
      if (!hasKind(s, r, 'ties')) return ERR('needTies');
      if (!(zb.muzzled || zb.st === 'stun')) return ERR('zTooClose');
      zb.tiedTo = r; if (tame(zb)) { zb.st = 'idle'; zb.until = 0; }
      Object.assign(s.players[o.role], { zmove: null, zuntie: null });
      emit(s, 'zTie', r, p.zone, { zo: zb.zo, of: zb.of, ty: zb.ty });
      return OK;
    }
    case 'untie': {
      const zb = o.dead ? bodyOf(s, o.role) : null;
      if (!zb || zb.zone !== p.zone || !zb.tiedTo) return ERR('notTied');
      zb.tiedTo = null; s.players[o.role].zuntie = null;
      if (!zb.muzzled) { zb.st = 'approach'; zb.until = s.t + rt(s, CFG.APPROACH_MS); }
      emit(s, 'zUntie', r, p.zone, { zo: zb.zo, of: zb.of, ty: zb.ty });
      return OK;
    }
    case 'block': {
      const ot = o.task;
      if (!ot || !ot.interruptible || ot.contested || ot.blockedBy) return ERR('cantBlock');
      const doorPair = [p.zone, o.zone].sort().join('-') === 'dorm-roof' && (ot.kind === 'lock' || ot.kind === 'unlock');
      if (o.zone !== p.zone && !doorPair) return ERR('outOfReach');
      cancelTask(s, r);
      ot.blockedBy = r; p.blocking = o.role;
      s.flags = s.flags || {};
      if (ot.kind === 'sign' && !s.flags.signBlocked) s.flags.signBlocked = { by: r, on: o.role, t: Math.round(s.t), day: dayOf(s.t) };
      emit(s, 'block', r, p.zone, { kind: ot.kind, to: o.role });
      return OK;
    }
    case 'release':
      if (!p.blocking) return ERR('notBlocking');
      if (s.penTurn && s.penTurn.to === r) { resolvePenTurn(s, 'let', false); return OK; }
      releaseBlock(s, r); emit(s, 'release', r, p.zone, {});
      return OK;
    case 'yield': {
      if (!p.task || !p.task.blockedBy) return ERR('notBlocked');
      if (s.penTurn && s.penTurn.from === r) return ERR('penWaiting');
      const kind = p.task.kind;
      s.players[p.task.blockedBy].blocking = null;
      p.task = null;
      if (kind === 'sign' && s.flags.signBlocked && !s.flags.signOutcome) s.flags.signOutcome = 'yield';
      if (kind === 'lastChoice') { s.flags['held_' + r] = true; feat(s, 'heldBack', { who: r }); }
      emit(s, 'yield', r, p.zone, { kind });
      return OK;
    }
    // 막힌 서명: 펜을 막은 사람 쪽으로 돌려 내민다 — 이제 고를 사람은 상대
    case 'turnPen': {
      if (!p.task || p.task.kind !== 'sign' || !p.task.blockedBy) return ERR('notBlocked');
      if (s.penTurn) return ERR('already');
      const b = s.players[p.task.blockedBy];
      s.penTurn = { from: r, to: b.role, until: s.t + rt(s, CFG.PEN_TURN_MS) };
      p.task.turned = true;
      emit(s, 'penTurn', r, p.zone, { to: b.role });
      return OK;
    }
    case 'penAnswer': {
      const pt = s.penTurn;
      if (!pt || pt.to !== r) return ERR('notOffered');
      const ans = cmd.a;
      if (ans === 'write') {
        if (p.signed) return ERR('already');
        if (!p.passed) return ERR('notPassed');
      } else if (ans !== 'let' && ans !== 'hold') return ERR('bad');
      resolvePenTurn(s, ans, false);
      return OK;
    }
    case 'pull': {
      if (!p.task || !p.task.blockedBy) return ERR('notBlocked');
      if (s.penTurn && s.penTurn.from === r) return ERR('penWaiting');
      const b = s.players[p.task.blockedBy];
      const win = rng(s) < Math.min(0.8, Math.max(0.2, 0.5 + (p.stamina - b.stamina) / 200));
      spend(p, CFG.COST.contest); spend(b, CFG.COST.contest);
      b.blocking = null;
      const kind = p.task.kind;
      if (kind === 'sign' && s.flags.signBlocked && !s.flags.signOutcome) s.flags.signOutcome = win ? 'pulled' : 'stopped';
      if (win) { p.task.blockedBy = null; p.task.contested = true; emit(s, 'pullWin', r, p.zone, { kind, to: b.role }); }
      else { p.task = null; emit(s, 'pullLose', r, p.zone, { kind, to: b.role }); if (kind === 'lastChoice') { s.flags['held_' + r] = true; feat(s, 'heldBack', { who: r }); } }
      return OK;
    }
    case 'tugRelease': case 'tugGive': {
      if (!inTug) return ERR('notTugging');
      endTug(s, other(r), cmd.type === 'tugGive' ? 'give' : 'release', r);
      return OK;
    }
    case 'tugKeep': {
      if (!inTug) return ERR('notTugging');
      s.tug[r] = 'keep';
      if (s.tug[other(r)] === 'keep') {
        const a = s.players.ren, b = s.players.akechi;
        spend(a, CFG.COST.contest); spend(b, CFG.COST.contest);
        const renWins = rng(s) < Math.min(0.8, Math.max(0.2, 0.5 + (a.stamina - b.stamina) / 200));
        endTug(s, renWins ? 'ren' : 'akechi', 'contest', null);
      }
      return OK;
    }
    // 대응: 달려듦
    case 'push': case 'fight':
      if (!z) return ERR('noZombie');
      if (!selfMobile(p)) return ERR('immobile');
      if (isHeavy(s, r)) return ERR('handsFull');
      startTask(s, r, cmd.type, CFG.DUR[cmd.type]);
      p.stance = null; p.autoGuard = false;
      if (cmd.type === 'fight') emit(s, 'fight', r, p.zone, {});
      return OK;
    case 'cover':
      if (!z) return ERR('noZombie');
      if (o.zone !== p.zone) return ERR('notHere');
      if (!selfMobile(p)) return ERR('immobile');
      if (p.task && p.task.kind !== 'tug') { p.task.paused = true; p.autoGuard = true; }
      p.stance = 'cover';
      emit(s, 'cover', r, p.zone, { to: o.role });
      return OK;
    case 'persist':
      if (!p.task) return ERR('noTask');
      p.task.paused = false; p.autoGuard = false; p.stance = 'persist';
      return OK;
    case 'guard':
      if (p.task && p.task.kind !== 'tug') { p.task.paused = true; p.autoGuard = true; }
      p.stance = null;
      return OK;
    // 말
    case 'say': {
      const text = String(cmd.text || '').slice(0, 140).trim();
      if (!text) return ERR('empty');
      const ch = chatChannel(s, r);
      if (ch === 'none') return ERR('noChannel');
      const face = cmd.face ? String(cmd.face).slice(0, 8) : null; // 스탠딩 표정(@웃음 같은 것)
      p.typing = 0;
      if (ch === 'same') {
        log(s, r, 'chat', 'say', { who: r, text, face });
        if (o.asleep) wake(s, o.role);
        log(s, o.role, 'chat', 'say', { who: r, text, face });
      } else if (ch === 'radio') {
        log(s, r, 'radio', 'sayRadio', { who: r, text, face });
        log(s, o.role, 'radio', 'sayRadio', { who: r, text, face });
        const link = radioLink(s);
        if (link && r === link.holder) {
          const rec = s.dormRec;
          if (!rec || s.t - rec.last > 15) s.dormRec = { lines: [], last: s.t, plays: 0, from: r };
          s.dormRec.lines.push({ who: r, text }); s.dormRec.lines = s.dormRec.lines.slice(-8); s.dormRec.last = s.t; s.dormRec.plays = 0;
        }
        if (link && r !== link.holder) {
          const rd2 = bagOf(s, link.holder).find((i) => i.kind === 'radio');
          if (rd2) {
            rd2.data = rd2.data || { charge: 100 };
            const rec = rd2.data.rec;
            if (!rec || s.t - rec.last > 15) rd2.data.rec = { lines: [], last: s.t, plays: 0, from: r };
            rd2.data.rec.lines.push({ who: r, text }); rd2.data.rec.lines = rd2.data.rec.lines.slice(-8); rd2.data.rec.last = s.t; rd2.data.rec.plays = 0;
          }
        }
        if (link) { addNoise(s, s.players[link.holder].zone, 0.7); const rd = bagOf(s, link.holder).find((i) => i.kind === 'radio'); if (rd) { rd.data = rd.data || { charge: 100 }; rd.data.charge = Math.max(0, (rd.data.charge ?? 100) - CFG.RADIO_SAY); if (rd.data.charge <= 0) log(s, link.holder, 'self', 'radioDead.self', {}); } }
      } else if (ch === 'glass') {
        log(s, r, 'chat', 'sayGlass.self', { who: r, text });
        if (!o.asleep) log(s, o.role, 'see', 'sayGlass.glass', { who: r });
      }
      return OK;
    }
    case 'signal': {
      const which = ['wait', 'coming', 'goahead', 'help'].includes(cmd.which) ? cmd.which : 'wait';
      const ch = chatChannel(s, r);
      if (ch === 'none') return ERR('noChannel');
      p.typing = 0;
      const key = ch === 'glass' ? 'signalGlass' : ch === 'radio' ? 'signalRadio' : 'signal';
      log(s, r, ch === 'radio' ? 'radio' : 'chat', key, { who: r, which });
      if (!o.asleep || ch === 'same') { if (o.asleep) wake(s, o.role); log(s, o.role, ch === 'radio' ? 'radio' : ch === 'glass' ? 'see' : 'chat', key, { who: r, which }); }
      return OK;
    }
    case 'typing':
      p.typing = cmd.on ? s.t : 0;
      return OK;
    case 'emote': {
      // 별표로 쓴 행동 묘사 — 보이는 사람에게만 서술로 남는다
      const text = String(cmd.text || '').replace(/\*/g, '').slice(0, 80).trim();
      if (!text) return ERR('empty');
      p.typing = 0;
      emit(s, 'emote', r, p.zone, { text });
      return OK;
    }
    case 'note': {
      const text = String(cmd.text || '').slice(0, 120).trim();
      if (!text) return ERR('empty');
      startTask(s, r, 'note', CFG.DUR.note, { text });
      return OK;
    }
    default:
      return ERR('unknown');
  }
}

function endTug(s, winner, how, by) {
  const it = s.items[s.tug.item];
  for (const q of ROLES) s.players[q].task = null;
  s.tug = null;
  if (it) it.loc = { bag: winner };
  emit(s, 'tugEnd', winner, s.players[winner].zone, { item: it ? it.kind : '', how, by, to: winner });
}

export function chatChannel(s, r) {
  const p = s.players[r], o = s.players[other(r)];
  if (p.zone === o.zone) return 'same';
  if (radioLink(s)) return 'radio';
  if (relation(s, p.zone, o.zone) === 'glass') return 'glass';
  return 'none';
}

function devCmd(s, cmd, now) {
  if (!s.dev) return ERR('noDev');
  advance(s, now);
  switch (cmd.op) {
    case 'speed': s.speed = Math.max(0.25, Math.min(20, +cmd.v || 1)); break;
    case 'pause': s.paused = !s.paused; s.pauseReason = s.paused ? 'dev' : null; s.lastReal = now; break;
    case 'jump': { const target = +cmd.t; while (s.t < target && s.phase === 'play') step(s, Math.min(CFG.STEP, target - s.t)); break; }
    case 'biteMode': s.biteMode = cmd.v; break;
    case 'spawn': spawnZombie(s, cmd.zone || 'eaves', { dev: true }); break;
    case 'end': endRun(s, 'dev'); break;
  }
  return OK;
}

// 프롤로그: 각자 읽고 '손에 든 것 하나'를 고른 뒤 둘 다 준비되면 시계가 움직인다
export const START_PICKS = ['light', 'bandage', 'food'];
function prologueCmd(s, r, cmd, now) {
  const p = s.players[r];
  if (cmd.type !== 'ready') return ERR('prologue');
  if (p.ready) return ERR('already');
  const pick = START_PICKS.includes(cmd.pick) ? cmd.pick : 'light';
  addItem(s, pick, { bag: r });
  p.ready = true;
  p.firstLine = String(cmd.line || '').slice(0, 80).trim();
  if (ROLES.every((q) => s.players[q].ready)) {
    s.phase = 'play'; s.t = 0; s.lastReal = now; s.paused = false; s.pauseReason = null;
  }
  return OK;
}

function resultCmd(s, r, cmd, now) {
  if (cmd.type === 'epilogue') { s.epilogue[r] = String(cmd.text || '').slice(0, 80); return OK; }
  if (cmd.type === 'endPick') { const n = s.shared.filter((m) => m.t >= s.lastDiaryT).length; s.endDiary[r] = diaryInput({ pick: cmd.pick, line: '' }, n).pick; return OK; }
  if (cmd.type === 'disclose') { s.disclose[r] = !!cmd.on; return OK; }
  if (cmd.type === 'reveal') { s.reveal = s.reveal || {}; s.reveal[r] = cmd.open ? 'open' : 'closed'; s.disclose[r] = !!cmd.open; return OK; }
  void now;
  return ERR('resultPhase');
}

// 판이 끝난 뒤 다음 판으로 넘길 일지
export function featTotals(s) {
  const t = { water: 0, food: 0, trips: 0, carry: 0, found: 0 };
  for (const f of s.feats) {
    if (f.key === 'home') { t.water += f.a.water; t.food += f.a.food; t.trips++; }
    if (f.key === 'carryHome') t.carry++;
    if (f.key === 'foundHidden') t.found++;
  }
  return t;
}
// JSON으로 저장했다 불러오면 끝이 없는 일(쉬기·망보기·줄다리기)의 길이가 null이 된다 — 되살린다
export function revive(s) {
  if (!s || !s.players) return s;
  if (!s.beacon) s.beacon = { on: false, by: null, since: 0 };
  for (const r of ROLES) { const t = s.players[r] && s.players[r].task; if (t && (t.dur == null || t.dur === 'Infinity')) t.dur = Infinity; }
  return s;
}
export function archiveOf(s) {
  const moments = s.shared.filter((m) => m.t >= s.lastDiaryT);
  const pk = (q) => (s.endDiary && s.endDiary[q] != null && s.endDiary[q] >= 0 ? moments[s.endDiary[q]] : null);
  const last = { day: s.end ? s.end.day : dayOf(s.t), feats: s.feats.filter((f) => f.t >= s.lastDiaryT), picks: { ren: pk('ren'), akechi: pk('akechi') }, lines: { ren: s.epilogue.ren || '', akechi: s.epilogue.akechi || '' }, last: true };
  const run = { days: s.end ? s.end.day : dayOf(s.t), left: stockCounts(s), totals: featTotals(s), reason: s.end ? s.end.reason : 'quit', who: s.end ? s.end.who : null, diary: [...s.diary, last] };
  return [...(s.archive || []), run].slice(-5);
}
// 탈출: 판 밖으로 나간다(버스에 탄 것처럼 판에서 빠진다)
function escape(s, r, via) {
  const p = s.players[r], o = s.players[other(r)];
  p.escaped = via; p.boarded = true; p.task = null; p.asleep = false;
  s.flags = s.flags || {}; s.flags.escapes = s.flags.escapes || []; s.flags.escapes.push({ who: r, via, day: dayOf(s.t), t: Math.round(s.t), bitten: !!p.bite });
  feat(s, 'escape', { who: r, via });
  log(s, r, 'self', 'escape.' + via, { bitten: !!p.bite });
  if (!o.dead && !o.boarded) log(s, o.role, 'hear', 'escapeOther.' + via, { who: r });
}
function endRun(s, reason, who = null) {
  if (s.phase === 'result') return;
  s.phase = 'result';
  s.end = { reason, who, day: dayOf(s.t), t: s.t };
  for (const r of ROLES) { const p = s.players[r]; p.task = null; p.asleep = false; }
  s.tug = null;
}
// ── 장면: 작가가 쓴 짧은 장면. 대사는 text.js의 SCENE_TEXT, 흐름은 여기 ─────────
// 비트(beat): lines = 차례로 흐를 줄(키), choice = { role: 'akechi'|'ren'|'holder'|'other', opts: [[선택지 키, 다음 비트]] }
const SCENES = {
  apron: {
    beats: {
      open: { lines: ['open'], choice: { role: 'akechi', opts: [['fold', 'fold'], ['leave', 'leaveIt']] } },
      fold: {
        // 아케치가 막았다 → 렌이 묻는다 / 렌이 막았다 → 아케치가 되묻는다 / 아무도 안 막았다
        lines: (s) => {
          const B = s.flags.signBlocked;
          if (!B) return ['b1', 'b2'];
          if (B.by === 'ren') return ['r1', 'r2', 'r3', 'r4'];
          return ['a1', 'a2', 'a3', 'a4', s.flags.signOutcome === 'pulled' ? 'a5p' : /^turn/.test(s.flags.signOutcome || '') ? 'a5t' : 'a5'];
        },
        choice: (s) => {
          const B = s.flags.signBlocked;
          if (!B) return { role: 'akechi', opts: [['tie', 'tieB'], ['hand', 'handOnly']] };
          if (B.by === 'ren') return { role: 'ren', opts: [s.players.ren.listened ? ['renTell', 'renTell'] : ['renOwn', 'renOwn'], ['fidget', 'fidget']] };
          return { role: 'akechi', opts: [s.players.akechi.listened ? ['tell', 'tell'] : ['own', 'own'], ['tie', 'tie']] };
        } },
      renTell: { lines: ['rt1', 'tellTail', 'rt2', 'rt3'], set: { broadcastShared: true, renExplained: true } },
      renOwn: { lines: ['ro1', 'ro2'], set: { ownReason: true } },
      fidget: { lines: ['f1', 'f2', 'f3'], set: { renSilent: true, apronTied: true } },
      tell: { lines: ['tell1', 'tellTail', 'tell2'], set: { broadcastShared: true }, choice: { role: 'ren', opts: [['understood', 'understood'], ['quiet', 'quietEnd']] } },
      tie: { lines: ['tie1'], set: { apronTied: true }, choice: { role: 'ren', opts: [['ask', 'ask'], ['letTie', 'letTie']] } },
      tieB: { lines: ['tie1'], set: { apronTied: true }, choice: { role: 'ren', opts: [['thanks', 'thanks'], ['letTie', 'letTie']] } },
      ask: { lines: ['ask1'], set: { asked: true }, choice: (s) => ({ role: 'akechi', opts: [s.players.akechi.listened ? ['tell', 'tell'] : ['own', 'own'], ['silent', 'silent']] }) },
      own: { lines: ['own1', 'own2'], set: { ownReason: true }, choice: { role: 'ren', opts: [['understood', 'understood'], ['quiet', 'quietEnd']] } },
      silent: { lines: ['silent1'], set: { askedNoAnswer: true } },
      letTie: { lines: ['letTie1'] },
      thanks: { lines: ['thanks1', 'thanks2'] },
      understood: { lines: ['und1', 'und2'] },
      quietEnd: { lines: ['quiet1'] },
      leaveIt: { lines: ['leave1'] },
      handOnly: { lines: ['hand1'], set: { apronHanded: true } },
    },
  },
  night2: {
    beats: {
      open: { lines: ['open', 'o1', 'o2'],
        choice: (s) => ({ role: 'akechi', opts: [['alone', 'alone'], ['why', 'why'], ...(s.players.akechi.listened && !s.flags.broadcastShared ? [['confess', 'confess']] : [])] }) },
      alone: { lines: ['al1', 'al2'], choice: { role: 'ren', opts: [['refuse', 'refuse'], ['yourName', 'yourName']] } },
      refuse: { lines: ['rf1', 'rf2', 'rf3'], set: { n2Together: true } },
      yourName: { lines: ['yn1', 'yn2'], set: { n2Deflect: true } },
      why: { lines: ['wy1'], choice: { role: 'ren', opts: [['cafe', 'cafe'], ['you', 'you']] } },
      cafe: { lines: (s) => ['cf1', s.flags.akechiHadCoffee ? 'cf2b' : 'cf2'], set: { n2Coffee: true } },
      you: { lines: ['yu1', 'yu2'], set: { n2You: true } },
      confess: { lines: ['cs1', 'tellTail', 'cs2'], set: { broadcastShared: true, n2Confess: true }, choice: { role: 'ren', opts: [['stillGo', 'stillGo'], ['stayTogether', 'stayTogether']] } },
      stillGo: { lines: ['sg1', 'sg2'], set: { n2StillGo: true } },
      stayTogether: { lines: ['st1', 'st2'], set: { n2Stay: true } },
    },
  },
  lastMeal: {
    beats: {
      open: { lines: (s) => [s.scene.data.short ? 'shortOpen' : 'fedOpen'],
        choice: (s) => (s.scene.data.short ? { role: 'chooser', opts: [['yield', 'yield'], ['split', 'split'], ['goOut', 'goOut']] } : { role: 'chooser', opts: [['lockIn', 'lockIn'], ['walk', 'walk']] }) },
      lockIn: { lines: ['l1', 'l2'], meal: 'lockIn' },
      walk: { lines: ['w1', 'w2'], meal: 'walk' },
      yield: { lines: ['y1', 'y2'], meal: 'yield' },
      split: { lines: ['s1', 's2', 's3'], meal: 'split' },
      goOut: { lines: ['g1', 'g2', 'g3'], meal: 'goOut' },
    },
  },
  pen: {
    beats: {
      open: { lines: ['open'], choice: { role: 'holder', opts: [['offer', 'offer'], ['keep', 'keep']] } },
      offer: { lines: (s) => [s.flags.penTurn && s.flags.penTurn.ans !== 'write' && s.flags.penHolder === s.flags.penTurn.to ? 'offerT' : s.flags.signBlocked ? 'offerA' : 'offerB'], set: { penOffered: true }, choice: { role: 'other', opts: [['write', 'write'], ['refuse', 'refuse']] } },
      write: { lines: (s) => [s.flags.penTurn && s.flags.penTurn.ans !== 'write' && s.flags.penHolder === s.flags.penTurn.to ? 'writeT' : s.flags.signBlocked ? 'writeA' : 'writeB', 'write2'], set: { penWritten: true }, act: 'signOther' },
      refuse: { lines: ['refuse1'], set: { penRefused: true } },
      keep: { lines: ['keep1'] },
    },
  },
};
const SCENE_NARR = {
  apron: ['open', 'a3', 'r3', 'f1', 'f2', 'tell1', 'tellTail', 'tie1', 'silent1', 'letTie1', 'quiet1', 'leave1', 'hand1'],
  night2: ['open', 'yu2', 'cs1', 'tellTail'],
  lastMeal: ['fedOpen', 'shortOpen', 's1', 'g3'],
  pen: ['open', 'write2', 'keep1'],
};
function sceneLog(s, sc, key, data) {
  const who = sceneWho(s, sc, key, data);
  // 렌 · 아케치의 대사는 자동으로 내보내지 않는다 — 말은 플레이어가 한다. 서술(지문 · 방송)만 남긴다
  if (!(SCENE_NARR[sc] || []).includes(key)) return;
  for (const r of ROLES) if (!s.players[r].dead) log(s, r, who ? 'chat' : 'see', 'sc', { sc, b: key, who, holder: data.holder || null, other: data.other || null });
}
function sceneWho(s, sc, key, data) { return SCENE_SPEAKER[sc] && SCENE_SPEAKER[sc][key] ? resolveRole(SCENE_SPEAKER[sc][key], data) : null; }
const resolveRole = (x, data) => (data && typeof data[x] === 'string' && (data[x] === 'ren' || data[x] === 'akechi') ? data[x] : x);
// 각 줄을 누가 말하는지(없으면 서술)
const SCENE_SPEAKER = {
  apron: { r1: 'akechi', r2: 'ren', r4: 'akechi', rt1: 'ren', rt2: 'ren', rt3: 'akechi', ro1: 'ren', ro2: 'akechi', f3: 'akechi', a5p: 'akechi', own1: 'akechi', own2: 'akechi', a1: 'akechi', a2: 'ren', a4: 'ren', a5: 'akechi', b1: 'akechi', b2: 'ren', tell2: 'akechi', ask1: 'ren', thanks1: 'ren', thanks2: 'akechi', und1: 'ren', und2: 'akechi' },
  night2: { o1: 'akechi', o2: 'ren', al1: 'akechi', al2: 'akechi', rf1: 'ren', rf2: 'akechi', rf3: 'ren', yn1: 'ren', yn2: 'akechi', wy1: 'akechi', cf1: 'ren', cf2: 'akechi', cf2b: 'akechi', yu1: 'ren', cs2: 'akechi', sg1: 'ren', sg2: 'akechi', st1: 'ren', st2: 'akechi' },
  lastMeal: { l1: 'chooser', l2: 'partner', w1: 'chooser', w2: 'partner', y1: 'chooser', y2: 'partner', s2: 'partner', s3: 'chooser', g1: 'chooser', g2: 'partner' },
  pen: { offerA: 'holder', offerB: 'holder', writeA: 'other', writeB: 'other', refuse1: 'other' },
};
function enterBeat(s, beatId) {
  const sc = s.scene, def = SCENES[sc.id].beats[beatId];
  sc.beat = beatId;
  const lines = typeof def.lines === 'function' ? def.lines(s) : def.lines || [];
  for (const k of lines) sceneLog(s, sc.id, k, sc.data);
  if (def.set) Object.assign(s.flags, def.set);
  if (def.meal) s.flags.lastMeal = { o: def.meal, who: sc.data.chooser };
  if (def.act === 'signOther') { const q = s.players[sc.data.other]; if (!q.signed) { q.signed = true; addItem(s, 'pass', { bag: q.role }, { data: { name: q.role } }); const got = emit(s, 'signDone', q.role, q.zone, {}); for (const w of ROLES) if (got[w] === 'same') s.players[w].knownPass[q.role] = true; } }
  const ch = typeof def.choice === 'function' ? def.choice(s) : def.choice;
  if (ch) { sc.choice = { role: resolveRole(ch.role, sc.data), opts: ch.opts }; sc.t = s.t; sc.until = s.t + rt(s, CFG.SCENE_MS); }
  else { sc.choice = null; s.flags[sc.id + 'Done'] = true; s.shared.push({ t: s.t, type: 'scene', a: { sc: sc.id, end: beatId } }); s.scene = null; if (sc.id === 'lastMeal') endRun(s, 'stay'); }
}
function startLastMeal(s, rep) {
  const [R, A] = [s.players.ren, s.players.akechi];
  const short = ROLES.filter((q) => !s.players[q].dead && rep[q] && (!rep[q].water || !rep[q].food));
  if (R.dead || A.dead) { endRun(s, 'stay'); return; }
  if (R.zone !== A.zone) { s.flags.lastMeal = { o: 'apart' }; endRun(s, 'stay'); return; }
  const chooser = short.length === 1 ? short[0] : 'akechi';
  startScene(s, 'lastMeal', { zone: R.zone, short: short.length > 0, chooser, partner: other(chooser) });
}
function startScene(s, id, data = {}) {
  s.scene = { id, beat: null, choice: null, data, t: s.t };
  enterBeat(s, 'open');
}
function sceneTick(s) {
  if (!s.flags) s.flags = {};
  const [R, A] = [s.players.ren, s.players.akechi];
  // 첫날 밤: 렌이 숙직실에 있으면 젖은 앞치마를 걸어 둔다
  if (!s.flags.apronHung && s.t >= 60 && s.t < tAt(2, 6) && R.zone === 'dorm' && !R.dead) {
    s.flags.apronHung = true;
    for (const r of ROLES) if (s.players[r].zone === 'dorm' && !s.players[r].asleep) log(s, r, 'see', 'apronHang', {});
  }
  const safe = (z) => !zombieIn(s, z) && !s.tug && ROLES.every((r) => s.players[r].zone === z && !s.players[r].dead && !s.players[r].asleep && !s.players[r].boarded);
  const together = (z) => !zombieIn(s, z) && !s.tug && ROLES.every((r) => s.players[r].zone === z && !s.players[r].dead && !s.players[r].boarded && !s.players[r].down);
  const rouse = (key) => { for (const r of ROLES) if (s.players[r].asleep) { wake(s, r); log(s, r, 'self', key, {}); } };
  if (s.scene) {
    const sc = s.scene;
    // 둘이 흩어지거나 위험해지면 장면은 조용히 끝난다
    const z = sc.id === 'pen' ? 'checkpoint' : sc.id === 'lastMeal' ? sc.data.zone : 'dorm';
    if (!safe(z) || s.t > (sc.until ?? sc.t + 30)) { s.flags[sc.id + 'Done'] = true; s.scene = null; if (sc.id === 'lastMeal') { if (!s.flags.lastMeal) s.flags.lastMeal = { o: 'interrupted' }; endRun(s, 'stay'); } }
    return;
  }
  if (s.phase !== 'play' || s.mode === 'survival') return;
  const h = clockOf(s.t) / 60, day = dayOf(s.t);
  const apronOk = !s.flags.apronDone && s.flags.apronHung && day >= 2 && h >= 6 && h < 17;
  const night2Ok = !s.flags.night2Done && s.t >= tAt(CFG.DAYS - 1, 21) && s.t < tAt(CFG.DAYS, 4);
  if (apronOk && h < 7 && together('dorm')) { rouse('wakeApron.self'); startScene(s, 'apron'); }
  else if (apronOk && safe('dorm')) startScene(s, 'apron');
  else if (night2Ok && s.t >= tAt(CFG.DAYS - 1, 22) && together('dorm')) { rouse('wakeNight2.self'); startScene(s, 'night2'); }
  else if (night2Ok && safe('dorm')) startScene(s, 'night2');
  else if (!s.flags.penDone && day >= 2 && s.checkpointOpen && s.regOpen && safe('checkpoint') && !(R.signed && A.signed)) {
    const holder = R.signed && !A.signed ? 'ren' : A.signed && !R.signed ? 'akechi' : s.flags.signBlocked ? s.flags.signBlocked.by : 'ren';
    s.flags.penHolder = holder;
    startScene(s, 'pen', { holder, other: other(holder) });
  }
}

// ── 밤 사건 ─────────────────────────────────────────────
function nightEvent(s) {
  const inDorm = ROLES.filter((r) => s.players[r].zone === 'dorm' && !s.players[r].dead);
  if (!inDorm.length) return;
  const awake = inDorm.filter((r) => !s.players[r].asleep);
  const asleep = inDorm.filter((r) => s.players[r].asleep);
  const pool = ['scratch', 'sos', 'quiet', 'quiet'];
  // 밤이 갈수록 거칠어진다: 3일째 밤부터 긁는 소리가 잦아지고, 마지막 밤이 가장 심하다
  const dN = s.mode === 'survival' ? Math.min(dayOf(s.t - 360), 8) : dayOf(s.t - 360);
  for (let i = 2; i < Math.min(dN, CFG.DAYS - 1) + (dN >= CFG.DAYS - 1 ? 2 : 0); i++) pool.push('scratch');
  if (asleep.length && awake.length) pool.push('sleeptalk', 'sleeptalk');
  s.flags = s.flags || {};
  const kind = !s.flags.manMet && s.t >= tAt(3, 18) ? 'stranger' : pickOne(s, pool);
  const hearAll = (key, a = {}, k = 'hear') => { for (const r of inDorm) { if (s.players[r].asleep && k !== 'radio') continue; log(s, r, k, key, a); } };
  if (kind === 'scratch') {
    if (s.base.boards) { hearAll('nScratchBoards'); return; }
    spawnZombie(s, 'eaves');
    for (const r of inDorm) { wake(s, r); log(s, r, 'hear', 'nScratch', {}); }
  } else if (kind === 'sos') {
    s.sos = { until: s.t + rt(s, CFG.KNOCK_MS) };
    for (const r of ROLES) if (s.players[r].zone === 'dorm' || hasKind(s, r, 'radio')) log(s, r, 'radio', 'nSos', {});
  } else if (kind === 'stranger') {
    const first = !s.flags.manMet;
    s.flags.manMet = true;
    if (s.base.boards) {
      hearAll(first ? 'nManBoards' : 'nStrangerBoards');
      if (first) { s.flags.manTold = 'part'; for (const r of inDorm) if (r === 'akechi' && !s.players[r].asleep) log(s, r, 'self', 'special.akechi.man', {}); }
      return;
    }
    const kn = rt(s, CFG.KNOCK_MS);
    s.stranger = { until: s.t + kn, man: first };
    s.sched.push({ t: s.t + kn, kind: 'strangerEnd', data: {}, done: false });
    for (const r of ROLES) if (s.players[r].zone === 'dorm' || s.players[r].zone === 'eaves') { if (s.players[r].asleep) wake(s, r); log(s, r, 'hear', 'nStranger', {}); if (first && r === 'akechi') log(s, r, 'self', 'special.akechi.man', {}); }
  } else if (kind === 'sleeptalk') {
    for (const r of awake) log(s, r, 'hear', 'nSleeptalk', { who: asleep[0] });
  } else {
    const q = Math.floor(rng(s) * CFG.QUESTIONS);
    for (const r of awake) log(s, r, 'self', 'nQuiet', { q });
  }
}
// ── 권하기: 받을지는 상대가 정한다 ─────────────────────────────
// 다시 들을 녹음: 들고 있는 무전기가 먼저, 없으면 숙직실 수신기
function recFor(s, r) {
  const p = s.players[r];
  const rd = bagOf(s, r).find((i) => i.kind === 'radio' && i.data && i.data.rec && i.data.rec.lines.length && i.data.rec.from !== r);
  if (rd) return rd.data.rec;
  if (p.zone === 'dorm' && s.dormRec && s.dormRec.lines.length && s.dormRec.from !== r) return s.dormRec;
  return null;
}
function resolveOffer(s, yes, how) {
  const of = s.offer; s.offer = null;
  if (!of) return;
  const a = s.players[of.from], b = s.players[of.to];
  if (a.zone !== b.zone || a.dead || b.dead) return;
  if (!yes) { emit(s, 'offerNo', of.to, b.zone, { kind: of.kind, to: of.from }); return; }
  if (of.kind === 'meal') {
    const pool = [...bagOf(s, of.from), ...(a.zone === 'dorm' ? dormStock(s) : [])];
    const f = pool.find((i) => i.kind === 'food');
    if (!f) { log(s, of.from, 'self', 'offerFail.self', {}); return; }
    delete s.items[f.id];
    const style = of.style || 'push';
    const h = style === 'split' ? (how === 'right' ? 'right' : 'left') : how === 'half' ? 'half' : 'take';
    if (h === 'take') { b.stamina = Math.min(stamCap(b), b.stamina + 20); a.stamina = Math.min(stamCap(a), a.stamina + 4); }
    else for (const p of [a, b]) p.stamina = Math.min(stamCap(p), p.stamina + 12);
    s.flags.meals = [...(s.flags.meals || []), { day: dayOf(s.t), t: Math.round(s.t), from: of.from, to: of.to, style, how: h }].slice(-12);
    emit(s, 'meal', of.from, a.zone, { to: of.to, style, how: h });
  } else if (of.kind === 'care') {
    const band = bagOf(s, of.from).find((i) => i.kind === 'bandage');
    if (!band) { log(s, of.from, 'self', 'offerFail.self', {}); return; }
    delete s.items[band.id];
    b.hp = Math.min(100, b.hp + 30); b.bleed = false; if (b.hp > 0) b.down = false;
    emit(s, 'care', of.from, a.zone, { to: of.to });
    if (b.bite) { b.sleeveDown = false; s.flags['biteSeen_' + of.to] = true; log(s, of.from, 'see', 'careBite.self', { to: of.to, part: b.bite.part }); log(s, of.to, 'self', 'careSeen.self', { who: of.from }); }
  } else if (of.kind === 'lean') {
    for (const [p, q] of [[a, b], [b, a]]) { p.task = { kind: 'rest', dur: Infinity, prog: 0, data: {}, paused: false, blockedBy: null }; p.asleep = p.zone === 'dorm'; p.lean = q.role; }
    emit(s, 'lean', of.from, a.zone, { to: of.to });
  }
}

// 감염 전환: 그 자리에 좀비(이름)가 남고, 살아남은 쪽은 마지막 장면을 겪는다
function turn(s, r) {
  const p = s.players[r];
  if (p.dead) return;
  p.dead = true; p.turned = true; p.cause = 'turned'; p.task = null; p.asleep = false;
  if (p.blocking) releaseBlock(s, r);
  if (p.carryHelp) { s.players[p.carryHelp].carrying = null; p.carryHelp = null; }
  if (p.carrying) { s.players[p.carrying].carryHelp = null; p.carrying = null; }
  emit(s, 'turn', r, p.zone, {});
  const old = zombieIn(s, p.zone);
  if (old) delete s.zombies[old.id];
  spawnZombie(s, p.zone, { of: r, force: true });
  const zz = zombieIn(s, p.zone);
  if (zz) {
    zz.st = 'approach'; zz.until = s.t + rt(s, CFG.APPROACH_MS);
  }
  // 판은 이어진다: 전환된 쪽은 좀비가 된 몸으로 배회하고, 살아남은 쪽은 계속 버틴다
  s.flags = s.flags || {}; s.flags.lost = s.flags.lost || { who: r, t: s.t, cause: 'turned', day: dayOf(s.t) };
  p.zhold = { left: CFG.ZHOLD, day: dayOf(s.t) };
  log(s, r, 'self', 'zombieStart.self', {});
  const o = s.players[other(r)];
  if (o.dead || o.boarded) { endRun(s, 'death', r); return; }
  if (s.phase === 'morning') s.phase = 'play';
}
// 상태 꼬리표
const SEEN_STATUS = new Set(['bleed', 'tremor', 'exhausted', 'frozen', 'heavy', 'down', 'scratch', 'lost_larm', 'lost_rarm', 'lost_lleg', 'lost_rleg']);
export function statusOf(s, p) {
  const out = [];
  const b = p.bite;
  for (const x of lostOf(p)) out.push('lost_' + x);
  if (p.down) out.push('down');
  if (p.bleed) out.push('bleed');
  if (p.scratchUntil && s.t < p.scratchUntil) out.push('scratch');
  if (b) out.push('bitten');
  if (b && b.prog && b.stage >= 1 && !b.suppressed) out.push(b.stage >= 2 ? 'tremor' : 'fever');
  if (b && b.suppressed) out.push('suppressed');
  if (p.exhausted) out.push('exhausted');
  if (p.cold >= 60 || (p.frozenOn && p.cold >= 50)) out.push('frozen');
  if (p.thirst) out.push('thirst');
  if (p.hunger) out.push('hunger');
  if (isHeavy(s, p.role)) out.push('heavy');
  return out;
}
function diffStatus(s, r) {
  const p = s.players[r], o = s.players[other(r)];
  const now = statusOf(s, p);
  p.frozenOn = now.includes('frozen');
  const prev = p.statusPrev || [];
  for (const k of now) if (!prev.includes(k)) {
    if (k.startsWith('lost_')) continue; // 절단 문장이 따로 있다
    log(s, r, 'status', 'statusOn', { who: r, st: k });
    if (SEEN_STATUS.has(k) && o.zone === p.zone && !o.asleep && !o.dead) log(s, o.role, 'status', 'statusSeen', { who: r, st: k });
  }
  for (const k of prev) if (!now.includes(k)) log(s, r, 'status', 'statusOff', { who: r, st: k });
  p.statusPrev = now;
}
function kill(s, r, cause) {
  const p = s.players[r];
  if (p.dead) return;
  p.dead = true; p.task = null; p.cause = cause; p.asleep = false;
  if (p.blocking) releaseBlock(s, r);
  if (p.carryHelp) { s.players[p.carryHelp].carrying = null; p.carryHelp = null; }
  if (p.carrying) { s.players[p.carrying].carryHelp = null; p.carrying = null; }
  emit(s, 'death', r, p.zone, { cause });
  const o = s.players[other(r)];
  if (o.dead || o.boarded) { endRun(s, 'death', r); return; }
  // 판은 이어진다: 죽은 쪽은 유령이 되어 살아남은 쪽 곁을 맴돈다
  s.flags = s.flags || {}; s.flags.lost = s.flags.lost || { who: r, t: s.t, cause, day: dayOf(s.t) };
  p.ghost = { left: CFG.GHOST_SIGNALS, day: dayOf(s.t) };
  log(s, r, 'self', 'ghostStart.self', {});
}
const jugOf = (s, r) => bagOf(s, r).find((i) => i.kind === 'jug');
export const isHeavy = (s, r) => { const j = jugOf(s, r); return !!(j && (j.data.left >= CFG.HEAVY || (j.data.left > 0 && armLost(s.players[r])))); };
// 장착: 두른 담요 하나 · 손에 든 무기 하나는 가방 칸을 차지하지 않는다
export const equipped = (items) => {
  const ids = new Set(); const bl = items.find((i) => i.kind === 'blanket'); if (bl) ids.add(bl.id);
  let w = null; for (const i of items) if (CFG.WEAPONS[i.kind] && (!w || sizeOf(i) > sizeOf(w))) w = i;
  if (w) ids.add(w.id); return ids;
};
const loadOf = (items) => { const eq = equipped(items); return items.reduce((n, i) => n + (eq.has(i.id) ? 0 : sizeOf(i)), 0); };
export const bagLoad = (s, r) => loadOf(bagOf(s, r));
const loadWith = (s, r, ...add) => loadOf([...bagOf(s, r), ...add.filter(Boolean)]);

// ── 아침 점검 ───────────────────────────────────────────────
function dormStock(s) {
  return Object.values(s.items).filter((i) => i.loc.box || i.loc.zone === 'dorm' || i.loc.sill);
}
function stockCounts(s) {
  let water = 0, food = 0;
  for (const i of dormStock(s)) { if (i.kind === 'water') water++; if (i.kind === 'jug') water += i.data.left; if (i.kind === 'food') food++; }
  return { water, food };
}
// 아침 배급: 가방 것부터 먹고, 숙직실 비축이 둘 몫에 모자라면 누가 먹을지 둘이 고른다
const RATION_KINDS = ['water', 'food'];
function stockCount(s, kind) { const c = stockCounts(s); return kind === 'water' ? c.water : c.food; }
function bagConsume(s, r, kind) {
  const it = bagOf(s, r).find((x) => x.kind === kind) || (kind === 'water' ? bagOf(s, r).find((x) => x.kind === 'jug' && x.data && x.data.left > 0) : null);
  if (!it) return null;
  if (it.kind === 'jug') it.data.left = Math.max(0, it.data.left - 1); else delete s.items[it.id];
  return 'bag';
}
function stockConsume(s, kind) {
  const it = dormStock(s).find((x) => x.kind === kind) || (kind === 'water' ? dormStock(s).find((x) => x.kind === 'jug' && x.data && x.data.left > 0) : null);
  if (!it) return null;
  if (it.kind === 'jug') it.data.left = Math.max(0, it.data.left - 1); else delete s.items[it.id];
  return 'stock';
}
// got: true(먹었다) / false(못 먹었다) / 'half'(나눠 먹었다 — 그날 갈증·허기가 늘지도 풀리지도 않는다)
function applyNeeds(s, r, rep) {
  const p = s.players[r];
  const w = rep.water, f = rep.food;
  p.thirst = w === 'half' ? p.thirst : w ? 0 : p.thirst + 1;
  p.hunger = f === 'half' ? p.hunger : f ? 0 : p.hunger + 1;
  const hp0 = p.hp;
  if (p.thirst >= 2) p.hp -= 30;
  if (p.hunger >= 3) p.hp -= 20;
  p.hp = Math.max(0, p.hp);
  if (p.hp <= 0) p.down = true;
  rep.hp = p.hp - hp0;
}
function resolveRation(s) {
  const mo = s.morning, ra = mo && mo.ration;
  if (!ra) return;
  for (const kind of RATION_KINDS) {
    const x = ra[kind]; if (!x) continue;
    const pk = (q) => x.pick[q] || 'take';
    const takers = x.need.filter((q) => pk(q) === 'take');
    let out;
    if (takers.length === 1) {
      const t = takers[0], g = x.need.find((q) => q !== t);
      mo.rep[t][kind] = stockConsume(s, kind); mo.rep[g][kind] = null;
      out = { kind, taker: t, giver: g };
      s.flags['gave_' + g] = (s.flags['gave_' + g] || 0) + 1;
    } else if (takers.length === 2) {
      // 둘 다 먹겠다 — 한 몫을 반씩 나눈다
      stockConsume(s, kind);
      for (const q of x.need) mo.rep[q][kind] = 'half';
      out = { kind, split: true };
    } else {
      // 둘 다 양보했다 — 아무도 먹지 않았다. 몫은 그대로 남는다
      for (const q of x.need) mo.rep[q][kind] = null;
      out = { kind, bothGave: true };
      s.flags.bothGave = (s.flags.bothGave || 0) + 1;
    }
    feat(s, 'ration', out);
    for (const q of ROLES) log(s, q, 'self', 'ration.self', { ...out, me: q });
  }
  for (const q of ra.need) applyNeeds(s, q, mo.rep[q]);
  mo.ration = null;
}
// 식량 리젠: 밤사이 다른 생존자가 흘리고 간 것 · 무너진 선반 — 바깥에 먹을 게 조금 다시 생긴다
function foodRegen(s) {
  for (const [z, [n, cap]] of Object.entries(CFG.FOOD_REGEN)) {
    const buried = Object.values(s.items).filter((i) => i.loc.zone === z && !i.found && ['food', 'can', 'choco'].includes(i.kind)).length;
    for (let k = 0; k < Math.min(n, cap - buried); k++) {
      const x = rng(s), kind = x < 0.6 ? 'food' : x < 0.85 ? 'can' : 'choco';
      // 이미 많이 뒤진 곳이라도 한두 번 더 뒤져야 나온다
      const h = (r) => (s.players[r].searches[z] || 0) + 1 + (rng(s) < 0.4 ? 1 : 0);
      addItem(s, kind, { zone: z }, { hidden: { ren: h('ren'), akechi: h('akechi') } });
    }
  }
}
function morning(s) {
  foodRegen(s);
  // 횃불은 하룻밤용: 아침이면 다 타 버린다
  for (const it of Object.values(s.items)) if (it.kind === 'torch') { if (it.loc.bag) log(s, it.loc.bag, 'self', 'torchOut.self', {}); delete s.items[it.id]; }
  const day = dayOf(s.t);
  const rep = {};
  const eat = [];
  for (const r of ROLES) {
    const p = s.players[r];
    rep[r] = { water: null, food: null, hp: 0 };
    if (p.dead || p.boarded) continue;
    if (p.asleep) { p.asleep = false; if (p.task && p.task.kind === 'rest') p.task = null; }
    eat.push(r);
  }
  // 1) 각자 가방 것 먼저
  const want = {};
  for (const r of eat) for (const kind of RATION_KINDS) { rep[r][kind] = bagConsume(s, r, kind); if (!rep[r][kind]) (want[kind] = want[kind] || []).push(r); }
  // 2) 숙직실 비축: 넉넉하면 그냥 먹고, 둘 다 숙직실에 있는데 한 몫뿐이면 고르게 한다
  const ration = {}, deferred = new Set();
  for (const kind of RATION_KINDS) {
    const need = (want[kind] || []).filter((r) => s.players[r].zone === 'dorm');
    const have = stockCount(s, kind);
    if (need.length === 2 && have === 1) { ration[kind] = { need, pick: {} }; need.forEach((r) => deferred.add(r)); }
    else for (const r of need) rep[r][kind] = stockConsume(s, kind);
  }
  for (const r of eat) if (!deferred.has(r)) applyNeeds(s, r, rep[r]);
  // 새벽 판정: 억제하지 못한 진행성 감염이 두 번째 악화에 이르렀으면 전환
  for (const r of ROLES) {
    const p = s.players[r];
    if (!p.dead && p.bite && p.bite.prog && !p.bite.suppressed && p.bite.stage >= 2) { turn(s, r); return; }
  }
  // 오늘의 길
  s.routes = s.routesNext && s.routesNext.day === day ? { main: s.routesNext.main, alley: s.routesNext.alley } : rollRoutes(s, day);
  s.routesNext = null;
  // 날마다 한 줄: 오늘 왜 나가야 하는지
  const paKey = s.mode === 'survival' ? null : day === 2 ? 'paQuiet' : day === 3 ? 'paDay3' : day === CFG.DAYS - 1 ? 'paLastNight' : null;
  if (day === 2) for (const [id, z] of Object.entries(s.zombies)) if (!z.of && (ZONES[z.zone].outside || z.zone === 'roof')) delete s.zombies[id]; // 밤사이 쓸려 나갔다
  if (paKey) for (const r of ROLES) if (!s.players[r].dead && !s.players[r].boarded) log(s, r, 'pa', paKey, {});
  const moments = s.shared.filter((m) => m.t >= s.lastDiaryT).slice(-6);
  const feats = s.feats.filter((f) => f.t >= s.lastDiaryT);
  s.lastDiaryT = s.t;
  const made = [];
  if (s.base.purifier) { addItem(s, 'water', { box: true }); made.push('water'); }
  for (const i of Object.values(s.items)) if (i.kind === 'radio') {
    i.data = i.data || { charge: 100 };
    i.data.charge = Math.max(0, (i.data.charge ?? 100) - CFG.RADIO_DAY);
    const inDorm = i.loc.box || i.loc.zone === 'dorm' || (i.loc.bag && s.players[i.loc.bag].zone === 'dorm');
    if (s.base.charger && inDorm) { i.data.charge = 100; made.push('charge'); }
  }
  if (s.base.wallmap) { const [a, b] = ROLES.map((q) => s.players[q]); for (const mk of a.marks) addMark(b, mk); for (const mk of b.marks) addMark(a, mk); made.push('wallmap'); }
  s.morning = { day, rep, stock: stockCounts(s), moments, feats, made, diary: { ren: null, akechi: null }, ration: Object.keys(ration).length ? { ...ration, need: [...deferred] } : null };
  // 아침은 따로 멈추지 않는다: 한 줄로 알리고 바로 하루가 이어진다.
  // 마지막 한 몫을 둘이 나눠야 하면 화면 위 카드로 고르고, 08시까지 안 고르면 각자 먹는 쪽으로 정해진다
  for (const r of ROLES) {
    const p = s.players[r]; if (p.dead || p.boarded) continue;
    const pend = (k) => (s.morning.ration && s.morning.ration[k] && s.morning.ration[k].need.includes(r) ? 'pending' : rep[r] && rep[r][k]);
    log(s, r, 'self', 'morningNote.self', { day, water: pend('water'), food: pend('food'), hunger: p.hunger || 0, thirst: p.thirst || 0, stock: p.zone === 'dorm' ? stockCounts(s) : null, made });
  }
  beginDay(s, s.lastReal || 0);
  // 오늘 하루 일정과 다음 아침
  const at = (t, kind, data = {}) => s.sched.push({ t, kind, data, done: false });
  if (s.morning.ration) at(tAt(day, 8), 'rationDue');
  at(tAt(day, 7), 'gateOpen');
  at(tAt(day, 12), 'noon');
  for (const h of [10, 13, 15.5]) at(tAt(day, h), 'routeShift');
  at(tAt(day, 16.5), 'pa', { key: 'paGateWarn' });
  at(tAt(day, 17), 'gateClose');
  at(tAt(day, 18), 'pa', { key: 'paDusk' });
  const nEv = s.mode === 'survival' ? 2 + Math.min(CFG.SURV.nightEvents, Math.floor(day / 3)) : 2;
  for (let k = 0; k < nEv; k++) at(between(s, [tAt(day, 22.5), tAt(day + 1, 4.5)]), 'nightEvent');
  if (s.mode === 'survival') survivalMorning(s, day, at);
  at(tAt(day + 1, 6), 'morning');
  s.sched = s.sched.filter((e) => !e.done || e.t > s.t - 1);
}
function diaryInput(cmd, n) {
  const pick = Number.isInteger(+cmd.pick) && +cmd.pick >= 0 && +cmd.pick < n ? +cmd.pick : -1;
  return { pick, line: String(cmd.line || '').slice(0, 80).trim() };
}
function morningCmd(s, r, cmd, now) {
  const mo = s.morning;
  if (cmd.type === 'diary') { mo.diary[r] = diaryInput(cmd, mo.moments.length); return OK; }
  if (cmd.type === 'ration') {
    const x = mo.ration && mo.ration[cmd.kind];
    if (!x || !x.need.includes(r) || !['take', 'give'].includes(cmd.v)) return ERR('notHere');
    x.pick[r] = cmd.v; return OK;
  }
  if (cmd.type !== 'startDay') return ERR('morning');
  s.players[r].mready = true;
  if (ROLES.every((q) => s.players[q].mready || s.players[q].dead || s.players[q].boarded)) beginDay(s, now);
  return OK;
}
function beginDay(s, now) {
  const mo = s.morning;
  {
    const pk = (q) => (mo.diary[q] && mo.diary[q].pick >= 0 ? mo.moments[mo.diary[q].pick] : null);
    s.diary.push({ day: mo.day - 1, feats: mo.feats || [], picks: { ren: pk('ren'), akechi: pk('akechi') }, lines: { ren: mo.diary.ren ? mo.diary.ren.line : '', akechi: mo.diary.akechi ? mo.diary.akechi.line : '' } });
    s.phase = 'play'; s.lastReal = now; s.paused = false; s.pauseReason = null;
    for (const q of ROLES) log(s, q, 'self', 'dayStart.self', { day: s.morning.day });
    // 새 하루: 유령의 신호와 좀비 몸의 '멈칫'이 다시 차오른다
    for (const q of ROLES) { const pq = s.players[q]; if (pq.ghost) pq.ghost.left = CFG.GHOST_SIGNALS; if (pq.zhold) pq.zhold.left = CFG.ZHOLD; }
    if (s.flags && s.flags.sentBus && !s.flags.lastMeal) startLastMeal(s, mo.rep);
  }
}


// 새벽 판정 미리보기(감염 경로)
export function dawnPath(p) {
  if (!p.bite) return 'normal';
  if (p.bite.suppressed || !p.bite.prog) return 'normal';
  if (p.bite.stage >= 2) return 'turn';
  return 'progressing';
}

// ── 화면에 보낼 정보(각자 관찰 가능한 것만) ───────────────────────
function taskView(t) {
  if (!t) return null;
  return { kind: t.kind, prog: isFinite(t.dur) ? Math.min(1, t.prog / t.dur) : null, left: isFinite(t.dur) ? Math.max(0, t.dur - t.prog) : null,
    paused: t.paused, blockedBy: t.blockedBy, interruptible: t.interruptible, contested: t.contested, to: t.data.to || null, item: t.data.item || null };
}
function itemView(s, i, viewer) {
  const v = { id: i.id, kind: i.kind };
  if (i.kind === 'note' && i.loc.bag === viewer) v.text = i.data.text, v.by = i.data.by;
  if (i.kind === 'result' && i.loc.bag === viewer) v.res = i.data.res, v.owner = i.data.owner;
  if (i.kind === 'pass' && i.data) v.name = i.data.name;
  if (i.kind === 'jug') v.left = i.data.left;
  if (i.kind === 'thermos') { v.full = !!(i.data && i.data.full); v.hot = v.full && s.t < i.data.hotUntil; }
  if (CFG.WEAPONS[i.kind]) v.dur = i.data && i.data.dur != null ? i.data.dur : CFG.WEAPONS[i.kind].dur;
  if (i.kind === 'radio' && i.data && i.data.charge != null) v.charge = i.data.charge;
  return v;
}

export function viewFor(s, r, sinceLog = 0) {
  const p = s.players[r], o = s.players[other(r)];
  // 죽은 상대는 곁에 있는 사람으로 치지 않는다(유령·좀비 몸은 따로 보인다)
  const rel = o.dead ? 'none' : relation(s, p.zone, o.zone);
  const zb = zombieIn(s, p.zone);
  const zone = {
    id: p.zone,
    exits: ZONES[p.zone].exits.map((to) => ({ to, why: passBlockReason(s, p, to), far: isFar(p.zone, to) })),
    floor: itemsAt(s, p.zone).filter((i) => i.found || i.hiddenBy === r).map((i) => ({ ...itemView(s, i, r), hid: !i.found })),
    table: p.zone === 'dorm' ? mugsOn(s).map((i) => ({ id: i.id, full: !!i.data.full, hot: hotNow(s, i) })) : null,
    frost: s.frost && (p.zone === 'eaves' || p.zone === 'dorm') ? { text: s.frost.text, mine: s.frost.by === r, side: s.frost.side, left: Math.max(0, s.frost.until - s.t) } : null,
    carvings: ((s.carvings || {})[p.zone] || []).map((c) => ({ text: c.text, by: c.by, day: c.day })),
    box: p.zone === 'dorm' ? boxItems(s).map((i) => itemView(s, i, r)) : null,
    sill: ZONES[p.zone].sill && !s.base.boards ? sillItems(s).map((i) => itemView(s, i, r)) : null,
    zombie: zb ? { ty: zb.ty || 'walker', zo: zb.zo, of: zb.of, muzzled: !!zb.muzzled, tiedTo: zb.tiedTo || null, tame: tame(zb), hp: zb.hp, maxHp: zb.maxHp || zb.hp, odds: fightWin(s, r, zb), weapon: (weaponOf(s, r, 'fight') || {}).kind || null, pusher: (weaponOf(s, r, 'push') || {}).kind || null, st: zb.st, left: zb.st === 'warn' || zb.st === 'approach' || zb.st === 'stun' ? Math.max(0, zb.until - s.t) : null, leftMs: zb.st === 'approach' ? Math.max(0, zb.until - s.t) * msPerMin(s.t, s) / (s.speed || 1) : null } : null,
    noise: Math.round(s.noise[p.zone] * 10) / 10,
    noiseMax: ZONES[p.zone].outside ? noiseMax(s) : null,
    cleared: s.cleared && s.cleared[p.zone] > s.t ? Math.round(s.cleared[p.zone] - s.t) : 0,
    overlook: overlookView(s, r),
    streak: p.searchStreak && p.searchStreak.zone === p.zone && s.t - p.searchStreak.t <= 20 ? { n: p.searchStreak.n, next: Math.round(searchNoise(p.zone, p.searchStreak.n + 1) * (r === 'ren' ? CFG.REN_QUIET : 1) * 10) / 10, deepLeft: DEEP_LOOT[p.zone] ? CFG.DEEP_CAP - ((s.deep || {})[p.zone + '_' + dayOf(s.t)] || 0) : 0 } : null,
    door: p.zone === 'dorm' || p.zone === 'roof' ? { locked: s.roofDoor.locked, hp: Math.round(s.roofDoor.hp ?? CFG.DOOR_HP), max: CFG.DOOR_MAX, broken: !!s.roofDoor.broken, scratching: !!Object.values(s.zombies).find((z) => z.zone === 'roof') && s.roofDoor.locked } : null,
    gate: p.zone === 'checkpoint' || p.zone === 'dorm' ? { open: s.checkpointOpen } : null,
    glass: ZONES[p.zone].glass || null,
  };
  const seen = rel === 'same' || (rel === 'glass' && !p.asleep);
  const partner = { role: o.role, rel, lastSeen: p.lastSeen };
  if (seen && !p.asleep) {
    partner.zone = o.zone;
    partner.asleep = o.asleep;
    partner.down = o.restricted || o.exhausted || o.down;
    partner.typing = o.typing && s.t - o.typing < 1.5;
    if (rel === 'same') {
      partner.task = o.task ? { kind: o.task.kind, to: o.task.data ? o.task.data.to || null : null, interruptible: o.task.interruptible && !o.task.contested && !o.task.blockedBy, blockedByMe: o.task.blockedBy === r, prog: isFinite(o.task.dur) ? Math.min(1, o.task.prog / o.task.dur) : null } : null;
      partner.tired = o.stamina < 35 || (o.bite && o.bite.stage >= 1 && (!o.bite.suppressed || o.bite.penalty));
      partner.blood = !!(o.bite && (!o.sleeveDown || o.seeped));
      partner.seeped = !!(o.bite && o.sleeveDown && o.seeped);
      partner.limbs = lostOf(o).slice();
      partner.legLost = legsLost(o) > 0;
      if (o.task && o.task.kind === 'amputate' && o.task.data.subject === o.role) partner.task.aid = { hand: !!o.task.data.hand, mouth: !!o.task.data.mouth };
      if (s.ampAsk && s.ampAsk.who === o.role && ampable(s, o)) {
        partner.ampAsk = { part: o.bite.part, left: Math.max(0, CFG.GOLDEN - (s.t - o.bite.t)), blade: !!findKind(s, [r, o.role], BLADES), bind: !!findKind(s, [r, o.role], BINDS) };
      }
      partner.supportedByMe = o.supportedBy === r;
      partner.stance = o.stance;
      partner.heavy = isHeavy(s, o.role);
      partner.status = statusOf(s, o).filter((k) => SEEN_STATUS.has(k));
      partner.turned = !!o.turned;
      partner.carriedByMe = o.carryHelp === r;
      partner.helpable = !!(o.task && HELPABLE.has(o.task.kind));
      partner.takeable = !!(o.task && TAKEOVER.has(o.task.kind));
    }
  } else if (rel === 'door' || rel === 'near') {
    // 문 너머 상대가 걸쇠를 만지는 중이면 밀 수 있다
    if (o.task && (o.task.kind === 'lock' || o.task.kind === 'unlock') && rel === 'door') {
      partner.doorTask = { kind: o.task.kind, interruptible: o.task.interruptible && !o.task.contested && !o.task.blockedBy };
    }
  }
  const bite = p.bite ? {
    t: p.bite.t, part: p.bite.part, known: p.bite.known, prog: p.bite.known ? p.bite.prog : null, suppressed: p.bite.suppressed, seeped: !!p.seeped,
    stage: p.bite.stage, next: p.bite.known && p.bite.prog && !p.bite.suppressed ? (p.bite.stage < 1 ? p.bite.symptomAt : p.bite.stage < 2 ? p.bite.restrictAt : null) : null,
  } : null;
  const me = {
    role: r, zone: p.zone, hp: Math.round(p.hp), stamina: Math.round(p.stamina), cold: Math.round(p.cold),
    passed: p.passed, signed: p.signed, task: taskView(p.task), stance: p.stance, autoGuard: p.autoGuard,
    bite, sleeveDown: p.sleeveDown, restricted: p.restricted, exhausted: p.exhausted, down: p.down,
    blocking: p.blocking, supporting: p.supporting, supportedBy: p.supportedBy, asleep: p.asleep,
    bag: (() => { const b = bagOf(s, r), eq = equipped(b); return b.map((i) => ({ ...itemView(s, i, r), eq: eq.has(i.id) || undefined })); })(), mobile: selfMobile(p) || (p.exhausted && !p.restricted && !p.down && legsLost(p) < 2), crawl: !selfMobile(p) && p.exhausted && !p.restricted && !p.down, multi: mult(p),
    searched: p.searches[p.zone] || 0, listened: p.listened, pipe: p.pipe, skipVote: p.skipVote,
    status: statusOf(s, p), turned: !!p.turned, lastScene: null,
    canLast: !!(p.bite && p.bite.stage >= 1 && !p.bite.suppressed),
    limbs: lostOf(p).slice(),
    amp: p.bite ? { part: p.bite.part, ok: ampable(s, p), left: Math.max(0, CFG.GOLDEN - (s.t - p.bite.t)), blade: !!findKind(s, [r], BLADES), bind: !!findKind(s, [r], BINDS), asked: !!(s.ampAsk && s.ampAsk.who === r), selfBlocked: armLost(p) && ARMS.includes(p.bite.part) } : null,
    brew: p.zone === 'pharmacy' ? (() => { const pool = brewPool(s, r); return Object.entries(CFG.BREW).map(([id, B]) => ({ id, dur: B.dur, ok: brewReady(s, r, id), need: Object.entries(B.need).map(([k, n]) => ({ k, n, have: pool.filter((i) => i.kind === k).length })) })); })() : null,
    canMuzzle: !!muzzleItem(s, r), hasTies: !!hasKind(s, r, 'ties'),
    ghost: p.ghost ? { left: p.ghost.left, max: CFG.GHOST_SIGNALS } : null,
    body: p.dead && p.turned && !p.ghost ? (() => { const z = Object.values(s.zombies).find((x) => x.of === r); return z ? { zone: z.zone, st: z.st, muzzled: !!z.muzzled, tied: z.tiedTo || null, untie: p.zuntie ? Math.max(0, p.zuntie.at - s.t) : null, untieMax: CFG.ZUNTIE, moving: p.zmove ? { to: p.zmove.to, left: Math.max(0, p.zmove.at - s.t) } : null, hold: p.zhold ? p.zhold.left : 0, holdMax: CFG.ZHOLD, exits: ZONES[z.zone].exits.map((to) => ({ to, ok: !z.tiedTo && !(to === 'dorm' && !(z.zone === 'roof' && !s.roofDoor.locked)) && !zombieIn(s, to) })), prey: occupants(s, z.zone).length > 0 } : null; })() : null,
    lost: s.flags && s.flags.lost ? { who: s.flags.lost.who, cause: s.flags.lost.cause } : null,
    load: bagLoad(s, r), thirst: p.thirst, hunger: p.hunger, cap: stamCap(p), boarded: p.boarded, escaped: p.escaped || null, dead: p.dead,
    scouted: p.scouted && p.scouted.day === dayOf(s.t) ? p.scouted : null,
    marks: p.marks, heavy: isHeavy(s, r), carrying: p.carrying, carryHelp: p.carryHelp,
    lastStock: p.zone === 'dorm' ? { ...stockCounts(s), t: s.t } : p.lastStock, knowsPartnerPass: !!p.knownPass[o.role], lastDoor: p.lastDoor || null,
      coffeeReady: r === 'ren' && p.zone === 'dorm' && [...bagOf(s, r), ...dormStock(s)].some((i) => i.kind === 'coffee'),
      journal: p.journal || [],
      night: p.zone === 'dorm' && !isDay(s.t) ? { scans: (s.scans || {})[nightKey(s)] || 0, scanMax: CFG.SCAN_MAX, talked: !!(s.talked || {})[nightKey(s)] } : null,
      talk: s.talk && s.t < s.talk.until && p.zone === 'dorm' ? { topic: s.talk.topic, mine: s.talk.by === r } : null,
      craft: p.zone === 'dorm' ? (() => { const pool = [...bagOf(s, r), ...dormStock(s)]; return Object.keys(CFG.CRAFT).filter((id) => id !== 'mend' || mendable(s, r)).filter((id) => id !== 'spikes' || !s.base.spikes).map((id) => ({ id, ok: craftReady(s, r, id), night: !!CFG.CRAFT[id].night, need: Object.entries(CFG.CRAFT[id].need).map(([k, n]) => ({ k, n, have: pool.filter((i) => i.kind === k).length })) })); })() : null,
      tunnel: s.mode !== 'survival' && p.zone === 'dorm' && p.knowsUnder && s.t >= CFG.BROADCASTS[0] ? { lit: hasLight(s, r), water: bagOf(s, r).some((i) => i.kind === 'water'), food: bagOf(s, r).some((i) => ['food', 'can', 'choco'].includes(i.kind)), dur: CFG.TUNNEL_DUR, partnerIn: !!(o.task && o.task.kind === 'tunnel') } : null,
      heli: s.heli && (s.heli.known.includes(r) || s.heli.landed) && !s.heli.gone ? { at: s.heli.at, landed: !!s.heli.landed, here: p.zone === 'roof', flare: !!hasKind(s, r, 'flare'), key: !!(hasKind(s, r, 'key') || (o.zone === p.zone && hasKind(s, o.role, 'key'))), win: s.t >= s.heli.at - 10 } : null,
      raid: CFG.NIGHT_SPOTS[p.zone] && !isDay(s.t) ? { done: !!(s.raids || {})[nightKey(s) + ':' + p.zone], lit: hasLight(s, r), z: !!zombieIn(s, p.zone) } : null,
      routesNext: s.routesNext && s.routesNext.day === nextMorning(s) && ((s.logs[r] || []).some((l) => l.key === 'scanRoute.self' && l.t >= s.t - 720) || false) ? { main: s.routesNext.main, alley: s.routesNext.alley } : null,
      beacon: { on: !!s.beacon.on, mine: s.beacon.by === r, since: s.beacon.since },
      penTurn: s.penTurn && (s.penTurn.from === r || s.penTurn.to === r) ? { mine: s.penTurn.from === r, left: Math.max(0, s.penTurn.until - s.t), canWrite: s.penTurn.to === r && !p.signed && !!p.passed } : null,
  };
  const tug = s.tug && s.tug[r] ? { item: s.items[s.tug.item] ? s.items[s.tug.item].kind : '', mine: s.tug[r], theirs: s.tug[other(r)] } : null;
  const v = {
    role: r, t: s.t, phase: s.phase, paused: s.paused, pauseReason: s.pauseReason, speed: s.speed, dev: s.dev, biteMode: s.dev ? s.biteMode : undefined,
    me, zone, partner, tug,
    channel: chatChannel(s, r), radio: !!radioLink(s), msMin: msPerMin(s.t, s),
    closeAt: s.heard[r].closeAt || null, checkpointOpen: s.checkpointOpen, regOpen: s.regOpen,
    bcast: s.bcast && (p.zone === 'dorm' || !!hasKind(s, r, 'radio')), bcastAt: CFG.BCAST_EARLY,
    skip: skipOk(s) && !p.dead && !p.boarded ? { to: skipTarget(s), partnerVote: o.skipVote, solo: !skipVoters(s).includes(o.role) } : null,
    log: s.logs[r].filter((e) => e.id > sinceLog),
    cfg: { night: CFG.NIGHT_END, lights: CFG.LIGHTS_OUT, start: CFG.START_HOUR, cap: CFG.CAP, routeDur: CFG.ROUTE_DUR, jugCap: CFG.JUG_CAP, heavy: CFG.HEAVY, days: CFG.DAYS, busDays: CFG.BUSES.map((b) => b.day) },
    day: dayOf(s.t), isDay: isDay(s.t), quiet: quietDay(s), mode: s.mode || 'story', drop: s.mode === 'survival' && s.drop && s.t - s.drop.t < 360 ? s.drop.zone : null, busHere: s.busHere, busAt: nextBusAt(s), busSeats: s.mode === 'survival' ? 0 : s.busHere ? s.busSeats : (s.t < tAt(CFG.BUSES[0].day, 5 + CFG.BUS_WAIT / 60) ? CFG.BUSES[0].seats : CFG.BUSES[CFG.BUSES.length - 1].seats), busLast: s.t >= tAt(CFG.BUSES[0].day, 5 + CFG.BUS_WAIT / 60),
    stock: p.zone === 'dorm' ? stockCounts(s) : null,
    gateHours: s.t >= CFG.CHECKPOINT_CLOSE,
  };
  if (s.phase === 'result') v.result = resultCard(s, r);
  v.base = s.base; v.buildNeed = CFG.BUILD;
  v.scene = s.scene ? { id: s.scene.id, data: s.scene.data, choice: s.scene.choice ? { role: s.scene.choice.role, opts: s.scene.choice.opts.map((o2) => o2[0]) } : null } : null;
  { const rec = recFor(s, r); v.rec = rec ? { n: rec.lines.length, plays: rec.plays, from: rec.from, t: rec.last, dorm: rec === s.dormRec } : null; }
  v.knowRecheck = true; // 물리면 못 탄다는 건 처음부터 공개된 규칙
  v.crowdAsk = p.crowdAsk ? { left: Math.max(0, p.crowdAsk.until - s.t), drop: (bagOf(s, r).filter((i) => !['key', 'pass', 'note', 'result'].includes(i.kind)).sort((a, b) => sizeOf(b) - sizeOf(a))[0] || {}).kind || null } : null;
  v.under = { knows: !!p.knowsUnder, open: s.t >= CFG.BROADCASTS[0], dur: CFG.UNDER_DUR };
  v.offer = s.offer && (s.offer.to === r || s.offer.from === r) ? { kind: s.offer.kind, style: s.offer.style || null, mine: s.offer.from === r } : null;
  v.stranger = s.stranger && (p.zone === 'dorm' || p.zone === 'eaves') ? { man: !!s.stranger.man } : null;
  v.sos = !!(s.sos && s.t <= s.sos.until && (p.zone === 'dorm' || hasKind(s, r, 'radio')));
  { const pool = [...bagOf(s, r), ...(p.zone === 'dorm' ? dormStock(s) : [])]; v.have = {}; for (const i of pool) v.have[i.kind] = (v.have[i.kind] || 0) + 1; }
  v.diary = s.diary; v.archive = s.archive; v.featsToday = s.feats.filter((f) => f.t >= s.lastDiaryT); v.totals = featTotals(s);
  if (s.phase === 'result') { v.endMoments = s.shared.filter((m) => m.t >= s.lastDiaryT).slice(-6); v.endPick = s.endDiary[r]; }
  if (s.phase === 'prologue') v.prologue = { ready: p.ready, partnerReady: o.ready };
  if (s.phase === 'morning' && s.morning) {
    const m = s.morning;
    v.morning = { day: m.day, mine: m.rep[r], stock: p.zone === 'dorm' ? m.stock : null, ready: p.mready, partnerReady: o.mready,
      made: m.made || [],
      moments: m.moments, myDiary: m.diary[r],
      thirst: p.thirst, hunger: p.hunger, hp: Math.round(p.hp), inside: p.zone === 'dorm',
      ration: m.ration ? RATION_KINDS.filter((k) => m.ration[k] && m.ration[k].need.includes(r)).map((k) => ({ kind: k, mine: m.ration[k].pick[r] || null, partnerPicked: !!m.ration[k].pick[o.role] })) : [] };
  }
  if (s.phase === 'play' && s.morning && s.morning.ration) {
    const ra = s.morning.ration;
    v.rationAsk = RATION_KINDS.filter((k) => ra[k] && ra[k].need.includes(r)).map((k) => ({ kind: k, mine: ra[k].pick[r] || null, partnerPicked: !!ra[k].pick[o.role] }));
  }
  if (s.dev) v.devInfo = { dawn: dawnPath(p), keyAt: s.keyAt };
  return v;
}

// 끝까지 숨긴 것 — 결산에서 비밀 시트처럼 편다. 문장은 text.js의 SECRET_TEXT
function secretsOf(s, q) {
  const p = s.players[q], F = s.flags || {}, o = other(q), out = [];
  if (q === 'ren') {
    if (!p.pipe) out.push({ k: 'tapeUnseen', kept: true });
    else {
      const known = F['saw_pipe_ren'] || F['saw_unlockDone_ren'] || F['saw_lockDone_ren'] || F.gave_key_ren;
      out.push({ k: known ? 'keyKnown' : 'keyKept', kept: !known });
    }
  }
  if (q === 'akechi') {
    if (!p.listened) out.push({ k: 'radioUnheard', kept: true });
    else if (F.broadcastShared) out.push({ k: 'bcastTold', kept: false });
    else if (s.players[o].listened) out.push({ k: 'bcastBoth', kept: true });
    else out.push({ k: 'bcastKept', kept: !F['saw_listen_akechi'], seen: !!F['saw_listen_akechi'] });
  }
  if (p.bite) {
    const known = F['biteSeen_' + q] || p.cause === 'turned';
    out.push({ k: known ? 'biteKnown' : 'biteKept', kept: !known, prog: p.bite.known ? (p.bite.prog ? 'prog' : 'non') : 'unknown' });
  }
  if (p.knowsUnder && !s.players[o].knowsUnder) out.push({ k: 'underKept', kept: true, used: !!F['usedUnder_' + q] });
  if (F['bypass_' + q]) out.push({ k: 'underBypass', kept: !F['biteSeen_' + q] });
  if (p.replays) {
    const whom = Object.keys(p.replayed || {})[0] || o;
    out.push({ k: 'replay', kept: true, seen: !!F['saw_replay_' + q], n: p.replays, whom });
  }
  for (const it of Object.values(s.items)) {
    if (it.kind === 'result' && it.data.owner === q) {
      const told = F['saw_diagShared_' + q] || F['gave_result_' + q];
      out.push({ k: told ? 'resultTold' : 'resultKept', kept: !told, res: it.data.res });
    }
    if (it.kind === 'note' && it.loc.bag === q && it.data && it.data.by === q && it.data.text) out.push({ k: 'noteKept', kept: true, text: it.data.text });
    if (it.hiddenBy === q) {
      const z = it.loc.zone || null;
      out.push({ k: it.found ? 'hideFound' : 'hideKept', kept: !it.found, item: it.kind, zone: z });
    }
  }
  return out;
}
function resultCard(s, r) {
  const card = { players: {}, lastGive: s.lastGive, shared: s.shared.length ? s.shared[s.shared.length - 1] : null, epilogue: s.epilogue, end: s.end, feats: s.feats, totals: featTotals(s), left: stockCounts(s), flags: s.flags,
    partnerLog: null, secrets: {} };
  const RV = s.reveal || {}, both = !!(RV.ren && RV.akechi), o = other(r);
  card.reveal = { me: RV[r] || null, partner: !!RV[o], both, partnerOpen: both && !!s.disclose[o] };
  card.secrets[r] = secretsOf(s, r);
  card.journal = { [r]: s.players[r].journal || [] };
  if (both && s.disclose[o]) card.journal[o] = s.players[o].journal || [];
  if (both && s.disclose[o]) { card.secrets[o] = secretsOf(s, o); card.partnerLog = s.logs[o].slice(-300); }
  for (const q of ROLES) {
    const p = s.players[q];
    const fate = p.dead ? (p.cause === 'turned' ? 'turned' : 'dead') : p.escaped ? 'escaped' : p.boarded ? 'boarded' : 'stayed';
    const entry = { zone: p.zone, fate, via: p.escaped || null, down: p.restricted || p.exhausted || p.down, signed: p.signed, disclosed: s.disclose[q] };
    if (q === r || ((s.reveal || {}).ren && (s.reveal || {}).akechi && s.disclose[q])) {
      entry.private = { bitten: !!p.bite, prog: p.bite ? p.bite.prog : null, known: p.bite ? p.bite.known : null, suppressed: p.bite ? p.bite.suppressed : null, dawn: dawnPath(p) };
    }
    card.players[q] = entry;
  }
  return card;
}
