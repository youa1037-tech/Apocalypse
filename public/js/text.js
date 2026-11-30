import { ART } from './art.js';
// 새벽 다섯 시 · 원고 파일
// ───────────────────────────────────────────────────────────
// 이 파일의 문장만 바꾸면 게임 안 글이 바뀝니다. 규칙(engine.js)은 건드리지 않아도 돼요.
//
// 자리표시자
//   {who}  사건의 주인공 이름      {to}  상대(받는 사람) 이름
//   {item} 물건 이름              {zone} 구역 이름
//   뒤에 조사를 붙이면 받침에 맞춰 바뀝니다:  {who:이} → 렌이 / 아케치가
//   쓸 수 있는 조사: 이 · 을 · 은 · 와 · 으로
//
// 관계 꼬리표 (같은 사건을 누가 어떻게 겪었는지)
//   self  내가 한 일 / 내게 일어난 일
//   same  같은 구역에서 직접 봄
//   glass 숙직실 창 너머로 봄 (소리는 거의 안 들림)
//   door  옥상 문 너머로 들음
//   near  붙어 있는 구역에서 들음
//   radio 무전으로 들음
//
// ★ 표시: 개별 집필 권장(누가 무엇을 봤는지가 다음 행동의 의미를 바꾸는 사건)
// ───────────────────────────────────────────────────────────

export const NAMES = { ren: '렌', akechi: '아케치' };
// 물린 자리 · 잘린 자리
export const PART_TEXT = { larm: '왼팔', rarm: '오른팔', lleg: '왼다리', rleg: '오른다리', torso: '어깨' };
export const COVER_TEXT = { larm: '소매', rarm: '소매', lleg: '바짓단', rleg: '바짓단', torso: '옷깃' };
const pt = (a) => PART_TEXT[a.part] || '팔';
const cv = (a) => COVER_TEXT[a.part] || '소매';
// 얼굴 칸 그림: 직접 그린 그림 경로를 넣으면 이름 첫 글자 대신 쓴다. 예: { ren: 'img/ren.png', akechi: 'img/akechi.png' }
export const AVATARS = { ren: ART.renAv, akechi: ART.akechiAv };
// 스탠딩(코코포리아식 탈): 표정별 그림 경로. 채팅에서 '@웃음 대사'처럼 쓰면 그 표정이 뜬다.
// 예: ren: { 기본: 'img/ren.png', 웃음: 'img/ren_smile.png', 굳음: 'img/ren_stern.png' }
// 비어 있으면 얼굴 칸 그림 → 없으면 흑백 실루엣을 쓴다.
export const TACHIE = { ren: { 기본: null }, akechi: { 기본: null } }; // 무대 스탠딩은 쓰지 않는다(index.html에서 #tachie를 숨김)

// ★ 프롤로그 — 시작 전에 각자 읽는다. 한 항목이 한 장. 줄바꿈은 \n
export const PROLOGUE = {
  title: '도쿄 봉쇄 첫날',
  sub: '새벽 다섯 시까지, 둘 다 살아 있을 것',
  shared: [
    '18시 04분. 휴대폰들이 일제히 울렸다.\n도쿄 23구 전역 이동 제한.\n사유란은 비어 있었다.',
    '21시가 되기 전에 그 공란은 채워졌다.\n시부야 스크램블 교차로 한복판에서, 사람이 사람의 목을 물었다.',
    '구청 문자가 한 번 더 들어왔다.\n인근 대피소로 이동하십시오.\n1차 이송은 모레 새벽 다섯 시, 정원 1명.\n마지막 이송은 나흘 뒤 같은 시각.\n교상(물린 자국)이 있는 사람은 태우지 않습니다.',
  ],
  ren: [
    '르블랑 셔터를 반쯤 내렸을 때 사이렌이 울렸다.\n가게를 비우지 말라는 말이 떠올랐지만, 골목 끝에서 비명이 터지자 몸이 먼저 움직였다.',
    '대피소로 꺾어지는 횡단보도 앞, 낯익은 코트가 서 있었다.\n아케치 고로.\n방송에서 보던 반듯한 얼굴은 온데간데없고, 눈빛만 차갑게 식어 있었다.',
    '그가 나를 보더니 어이없다는 듯 짧게 웃었다.\n“하필이면 너구나.”\n대꾸할 틈도 없이 둘은 같은 골목으로 들어섰다.',
  ],
  akechi: [
    '방송국 대기실 모니터에 속보가 떴다.\n녹화는 즉각 취소됐고, 매니저는 전화를 받지 않았다.\n대로로 나가 손을 흔들어도 서는 택시가 없었다.',
    '결국 걸었다.\n모른 척 지나칠 수도 있었던 얼굴이 신호등 건너편에 서 있었다.\n아마미야 렌. 허리에 카페 앞치마까지 두른 꼴이었다.',
    '“하필이면 너구나.”\n입에서 먼저 나온 말이 그거였다.\n그러면서도 발을 돌리지는 않았다.',
  ],
  // 나만 아는 것 — 상대 화면에는 나오지 않는다
  secret: {
    ren: '오는 길에 본 것.\n대피소 외벽 배수관 뒤에, 형광 작업 조끼를 입은 사람이 뭔가를 테이프로 감아 붙이고 있었다.\n한쪽 손목을 수건으로 꽁꽁 싸매고 있었다. 뒷모습뿐이라 얼굴은 못 봤다.\n아직 아케치에게는 말하지 않았다.',
    akechi: '코트 주머니 속 무전기.\n방송국 취재용이라 구청 · 소방 실무 채널이 잡힌다. 건전지는 대기실에서 다 닳았다.\n끊기기 직전에 들은 한 토막: 「22시 15분, 대피소 수신기로 이송 안내. 실무 교신은 그 뒤에 붙여서.」\n공식 안내가 말하지 않는 걸, 이 채널은 말한다. 아직 아무에게도 말하지 않았다.',
  },
  arrive: '22시. 대피소 외벽 처마 밑.\n숙직실 창에 불이 켜져 있다.',
  pickTitle: '지금 손에 든 것 하나',
  picks: { light: '휴대 조명 — 어두운 바깥을 빨리 뒤진다', bandage: '붕대 — 다쳤을 때 체력 회복', food: '식량 — 먹으면 기력 +20' },
  lineLabel: '처마 밑에서 처음 건넬 말 (비워도 된다)',
  go: '대피소 앞에 선다',
  waiting: '아직 오는 중이다…',
  starting: '곧 시작된다.',
  tagShared: '그날 밤', tagSecret: '나만 아는 것',
  secretNote: '괄호 안 문장은 내 화면에만 뜬다. 굳이 말로 꺼내지 않아도 된다.',
};

export const ZONE_TEXT = {
  eaves: {
    short: '처마', name: '외벽 처마', en: 'UNDER THE EAVES',
    look: '대피소 본관 외벽. 처마 끝에서 녹은 눈이 떨어진다. 숙직실 **창문**에 불이 켜져 있다.',
  },
  checkpoint: {
    short: '검문대', name: '검문대', en: 'CHECKPOINT',
    look: '바리케이드와 접이식 탁자. 검사원이 손전등으로 줄을 훑는다. 탁자 위에 **이송 명단**.',
  },
  dorm: {
    short: '숙직실', name: '숙직실', en: 'NIGHT DUTY ROOM',
    look: '이층 침대 두 개와 철제 **구호함**. 벽에 붙은 **수신기**가 낮게 지직거린다. 안쪽으로 옥상 계단 **문**.',
  },
  market: {
    short: '상점가', name: '상점가', en: 'SHOPPING STREET',
    look: '셔터가 반쯤 내려간 편의점, 넘어진 자판기. 바닥에 깨진 유리. 골목 안쪽에 **약국** 간판이 꺼져 있다. 오래 뒤질수록 **소리**가 난다.',
  },
  pharmacy: {
    short: '약국', name: '모퉁이 약국', en: 'PHARMACY',
    look: '셔터 틈으로 기어 들어온 약국. 진열장은 털렸지만 안쪽 **조제대**는 멀쩡하다. 바닥에 알약이 흩어져 있다.',
  },
  residential: {
    short: '주택가', name: '주택가', en: 'RESIDENTIAL BLOCK',
    look: '현관문이 열린 채 얼어붙은 연립주택. 부엌 찬장과 옷장이 남아 있다. 이웃집 개 사슬만 덩그러니. 집 안은 **어둡고 좁다**.',
  },
  school: {
    short: '중학교', name: '중학교', en: 'MIDDLE SCHOOL',
    look: '임시 대피소였던 체육관과 보건실, 급식실. 먼저 떠난 사람들이 남긴 것이 아직 있다. 복도가 길어 **소리가 울린다**.',
  },
  worksite: {
    short: '공사장', name: '공사장', en: 'CONSTRUCTION SITE',
    look: '멈춘 크레인과 비닐을 덮은 자재 더미. 판자와 끈, 공구가 굴러다닌다. 철골 사이로 **바람 소리**.',
  },
  pump: {
    short: '급수소', name: '급수소', en: 'WATER PUMP',
    look: '공원 구석의 비상 급수 펌프. 손잡이를 올릴 때마다 **삐걱** 소리가 난다. 물은 끝없이 나오지만 시간이 든다.',
  },
  roof: {
    short: '옥상', name: '비상계단과 옥상', en: 'ROOFTOP',
    look: '바람이 세다. 꺾인 안테나 너머로 꺼진 도시가 보인다. 계단 끝에 숙직실로 내려가는 **옥상 문**.',
  },
};

// 밤에만 열리는 곳
export const NIGHT_SPOT_TEXT = {
  pharmacy: { name: '약국 뒤 창고', desc: '셔터 틈으로 기어 들어간다 · 약 재료 · 억제제' },
  worksite: { name: '공사장 컨테이너', desc: '자물쇠가 녹슬어 빠진다 · 땔감 · 고철 · 공구' },
  school: { name: '급식실 냉동 창고', desc: '정전된 냉동고 · 통조림 · 물' },
  residential: { name: '지하 주차장', desc: '버려진 차 안 · 배터리 · 담요 · 조명' },
};
export const ITEM_TEXT = {
  coffee: { name: '커피 가루', desc: '렌이 숙직실 전기포트로 두 잔을 내릴 수 있다. 물 한 몫이 든다.' },
  thermos: { name: '보온병', desc: '탁자의 커피를 옮겨 담으면 오래 따뜻하다. 건넬 수 있다.' },
  mug: { name: '머그', desc: '숙직실 탁자 위.' },
  blanket: { name: '담요', desc: '갖고 있으면 바깥 추위가 덜 쌓인다.' },
  food: { name: '식량', desc: '먹으면 기력 +20.' },
  water: { name: '식수', desc: '마시면 기력 +15.' },
  bandage: { name: '붕대', desc: '일반 부상 회복. 감염에는 효과 없음.' },
  battery: { name: '배터리', desc: '고장 난 무전기에 끼울 수 있다.' },
  radio_broken: { name: '고장 난 무전기', desc: '배터리가 없다.' },
  radio: { name: '무전기', desc: '숙직실 수신기와 이어진다. 말하면 잡음이 난다.' },
  light: { name: '휴대 조명', desc: '바깥을 뒤질 때 시간이 덜 든다.' },
  key: { name: '옥상 열쇠', desc: '옥상 쪽에서 옥상 문을 열고 잠글 수 있다.' },
  kit: { name: '진단 키트', desc: '물림의 경과를 확인한다. 결과지가 나온다.' },
  suppressant: { name: '억제제', desc: '진행을 멈춘다. 본인이 직접 맞아야 한다.' },
  pass: { name: '이송증', desc: '이송 명단 접수 확인. 3일째·5일째 05:00 차량에 필요.' },
  plank: { name: '판자', desc: '창문을 막는 데 쓴다(2개).' },
  cloth: { name: '천', desc: '물통과 함께 정수 통을 만든다. 입마개 대신 쓸 수도 있다.' },
  muzzle: { name: '입마개', desc: '물림 방지용. 비틀거리는 좀비에게 씌우면 물지 못한다.' },
  reagent: { name: '시약', desc: '조제대에서 약을 만드는 재료.' },
  syringe: { name: '주사기', desc: '조제대에서 억제제·진단 키트를 만들 때 쓴다.' },
  alcohol: { name: '소독용 알코올', desc: '조제대에서 진통제·붕대를 만들 때 쓴다.' },
  flare: { name: '조명탄', desc: '옆 구역으로 던진다. 여기 있던 좀비가 불빛을 따라가고, 이 자리 소리는 가라앉는다.' },
  hotpack: { name: '핫팩', desc: '흔들어 품에 넣는다. 추위 -35. 가방 반 칸.' },
  choco: { name: '초콜릿', desc: '먹으면 기력 +12. 가방 반 칸. 아침 배급에는 못 쓴다.' },
  can: { name: '통조림', desc: '열면 식량 두 몫이 된다.' },
  scrap: { name: '고철', desc: '빈 깡통 · 못 · 철사. 작업대 재료. 가방 반 칸.' },
  fuel: { name: '땔감', desc: '폐목재와 고체 연료. 눈을 녹이거나 횃불을 만든다.' },
  trap: { name: '소음 덫', desc: '깡통을 줄줄이 매단 것. 바깥에 놓으면 10분 뒤 울려, 이 자리와 옆 구역의 것을 끌어와 한동안 엉켜 있게 한다.' },
  torch: { name: '횃불', desc: '휴대 조명 대신 쓴다. 밤 수색 · 밤길에 불빛이 된다. 아침이면 다 탄다.' },
  tool: { name: '공구 가방', desc: '들고 있으면 문 덧대기 · 설비 만들기가 빨라진다.' },
  painkiller: { name: '진통제', desc: '먹으면 기력 +30. 탈진에서 일어난다.' },
  saw: { name: '쇠톱', desc: '물린 팔이나 다리를 골든타임 안에 잘라 낼 때 쓴다. 지혈할 붕대나 천도 있어야 한다.' },
  ties: { name: '케이블 타이', desc: '입마개를 쓴 좀비의 손목을 묶으면 끌고 다닐 수 있다.' },
  jug: { name: '물통', desc: '최대 물 6번 분량. 가방 2칸. 4번 분량을 넘으면 무겁다.' },
  result: { name: '진단 결과지', desc: '' },
  note: { name: '쪽지', desc: '' },
  umbrella: { name: '장우산', desc: '맞서기 승산 +10%. 거리를 둬서 밀려도 덜 물린다. 금방 휜다.' },
  knife: { name: '주방칼', desc: '맞서기 승산 +15%. 조용하다. 대신 바짝 붙어야 해서 밀리면 더 물린다.' },
  pipe: { name: '쇠파이프', desc: '맞서기 승산 +20%. 시끄럽다.' },
  bat: { name: '금속 배트', desc: '맞서기 승산 +25%. 시끄럽다. 오래 버틴다.' },
  extinguisher: { name: '소화기', desc: '밀어내기가 헛돌지 않고 오래 비틀거리게 한다. 가방 2칸. 세 번 쓰면 빈다.' },
};

export const RESULT_TEXT = { clear: '물림 흔적 없음', prog: '진행성', non: '비진행성' };

export const TASK_TEXT = {
  brace: '옥상 문 버티기', raid: '밤 수색', setTrap: '덫 놓기', tunnel: '지하 터널', reinforce: '문 덧대기', brew: '조제', medicate: '진통제 먹기', lastChoice: '마지막 선택', amputate: '절단', carve: '새기기',
  move: '이동', retreat: '후퇴', search: '탐색', pick: '줍기', drop: '내려놓기', give: '건네기', sill: '창틀에 두기',
  stash: '구호함에 넣기', inspect: '검사 받기', sign: '명단에 서명', lock: '옥상 문 잠그기', unlock: '옥상 문 열기',
  diagnose: '진단 키트 사용', inject: '억제제 투여', bandage: '붕대 감기', eat: '먹기', drink: '마시기', fixRadio: '무전기 고치기',
  note: '쪽지 쓰기', fight: '맞서기', push: '밀어내기', sleeve: '소매 내리기', showWound: '상처 보여 주기',
  coffee: '커피 내리기', sip: '보온병 마시기', scan: '주파수 돌리기', craft: '작업대',   rest: '쉬기', watch: '망보기', tug: '붙잡고 있음', listen: '방송 듣기', pipe: '배수관 확인', build: '설비 만들기', answerSos: '구조 요청 응답', scout: '길 살피기', board: '탑승', fill: '물 채우기', hide: '숨기기', shareMap: '지도 함께 펴기', help: '거들기'
};

// 둘이 해낸 일(생존일지·결산). a.who 등은 이미 이름으로 바뀌어 들어온다
export const FEAT_TEXT = {
  doorBroke: () => '옥상 문이 부서졌다.',
  rareFind: (a) => `${j(a.who, '이')} ${a.zone} 깊숙한 곳에서 ${j(a.item, '을')} 찾았다.`,
  brew: (a) => `${j(a.who, '이')} 약국 조제대에서 ${j(iname(a.item), '을')} 만들었다.`,
  amputate: (a) => (a.self ? `${j(NAMES[a.who], '이')} 스스로 ${j(PART_TEXT[a.part], '을')} 잘라 냈다.` : `${j(NAMES[a.who], '이')} ${NAMES[a.to]}의 ${j(PART_TEXT[a.part], '을')} 잘라 냈다.`),
  heldBack: (a) => `${j(a.who, '이')} 마지막을 고르려다 붙잡혔다.`,
  reinforce: (a) => `${j(NAMES[a.who] || a.who, '이')} 옥상 문을 판자로 덧댔다.`,
  ration: (a) => { const w = a.kind === 'water' ? '물' : '식량'; return a.split ? `마지막 ${w}을 반씩 나눴다.` : a.bothGave ? `둘 다 마지막 ${w}을 양보했다. 아무도 손대지 않았다.` : `${j(NAMES[a.giver] || a.giver, '이')} ${NAMES[a.taker] || a.taker}에게 마지막 ${w}을 양보했다.`; },
  fill: (a) => `${j(a.who, '이')} 급수소에서 물통을 ${a.left}번 분량 채웠다.`,
  home: (a) => `${j(a.who, '이')} ${a.dest}에서 돌아왔다 — 물 ${a.water} · 식량 ${a.food}${a.other ? ` · 그 밖에 ${a.other}개` : ''}.`,
  carryHome: (a) => `${j(a.who, '와')} ${j(a.to, '이')} 물통을 함께 들고 돌아왔다.`,
  foundHidden: (a) => `${j(a.who, '이')} ${j(a.by, '이')} ${a.zone}에 숨겨 둔 ${j(a.item, '을')} 찾았다.`,
  radio: (a) => `${j(a.who, '이')} 무전기를 고쳤다.`,
  built: (a) => `${j(a.who, '이')} 숙직실에 ${BUILD_TEXT[a.id].name}을(를) 갖췄다.`,
  stranger: (a) => `창밖의 관리인에게 ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '을')} 건넸다.`,
  manIn: () => '관리인을 옥상 계단참에 들였다.',
  escape: (a) => (a.via === 'tunnel' ? `${j(a.who, '이')} 지하 터널로 봉쇄선 밖에 나갔다.` : `${j(a.who, '이')} 옥상에서 구조 헬기에 올랐다.`),
  sos: (a) => `${j(a.who, '이')} 수신기의 구조 요청에 응답했다.`,
  sentBus: (a) => `둘은 이송 차량을 보냈다 — 숙직실에 물 ${a.water} · 식량 ${a.food}.`,
  boarded: (a) => `${a.who} 이송 차량에 탔다 — 숙직실에 물 ${a.water} · 식량 ${a.food}을 남기고.`,
};

// 좀비 출신 — 엔진은 번호만 갖고 있다(CFG.ORIGINS와 개수를 맞출 것)
export const ORIGINS = ['경비원', '배달원', '회사원', '학생', '간호사', '노인', '편의점 직원', '택시 기사'];
// 좀비 종류 — 이름 앞에 붙는 말과 주변 카드 설명
// 밤 이야기: 묻는 쪽(self)의 기록 / 듣는 쪽이 보는 물음
export const TALK_Q = {
  leblanc: { self: '“돌아가면… 제일 먼저 뭐 할 거야?” 하고 묻는다.', ask: { ren: '“돌아가면 제일 먼저 뭐 할 거야?”', akechi: '“돌아가면 가게부터 열 거야?”' } },
  before: { self: '봉쇄 전 이야기를 꺼낸다.', ask: { ren: '“봉쇄 전날, 뭐 하고 있었어?”', akechi: '“그날 밤, 왜 하필 이 대피소였어?”' } },
  tomorrow: { self: '내일 얘기를 꺼낸다.', ask: { ren: '“내일은 어디부터 갈까?”', akechi: '“내일 계획. 네 생각부터 들어 볼까.”' } },
  fear: { self: '조금 망설이다 묻는다.', ask: { ren: '“…무서운 거 있어?”', akechi: '“물리면 어떻게 할지, 정해 뒀어?”' } },
  lean: { self: '말없이 어깨를 기댄다.', ask: { ren: '(말없이 어깨를 기댄다.)', akechi: '(말없이 어깨를 기댄다.)' } },
};
export const ZTYPE_TEXT = {
  walker: { pre: '', desc: '서성이다 사람을 보면 다가온다.' },
  sleeper: { pre: '웅크린 ', desc: '구석에 웅크려 있다. 시끄럽게 굴면 깬다. 깨우지 않고 맞서면 거의 이긴다.' },
  tracker: { pre: '귀 밝은 ', desc: '소리를 쫓는다. 아무도 없으면 옆 구역의 사람과 소리를 따라 옮겨 다니고, 빨리 다가온다.' },
  horde: { pre: '', desc: '여럿이다. 맞서기 어렵고, 달려들면 곁에 있는 사람까지 다친다. 물러나는 게 낫다.' },
};
export const zlabel = (a) => (a.ty === 'horde' ? `좀비 떼(${ORIGINS[a.zo] ?? '?'} 외 여럿)` : `${(ZTYPE_TEXT[a.ty] || ZTYPE_TEXT.walker).pre}좀비(${a.of ? NAMES[a.of] || a.of : ORIGINS[a.zo] ?? '?'})`);

// 상태 꼬리표
export const STATUS_TEXT = {
  down: '쓰러짐', bleed: '출혈', scratch: '긁힘', bitten: '물림', fever: '발열', tremor: '떨림', suppressed: '억제',
  lost_larm: '왼팔 없음', lost_rarm: '오른팔 없음', lost_lleg: '왼다리 없음', lost_rleg: '오른다리 없음',
  exhausted: '탈진', frozen: '얼어붙음', thirst: '갈증', hunger: '허기', heavy: '무거움',
};
// 상태 설명(상태 시트)
export const STATUS_DESC = {
  down: '체력이 바닥났다. 움직일 수 없고, 좀비에게 무방비다. 붕대로 일으킬 수 있다.',
  bleed: '체력이 조금씩 빠진다. 붕대를 감으면 멎는다.',
  scratch: '긁힌 자국. 곧 아문다.',
  bitten: '물린 자리. 진행성인지는 진단 키트로 안다. 팔·다리라면 물린 뒤 20분 안에 잘라 내면 감염이 멈춘다.',
  lost_larm: '왼팔이 없다. 손일이 느리고, 물이 든 물통은 혼자 들면 무겁다.',
  lost_rarm: '오른팔이 없다. 맞서기 승산이 크게 떨어지고 무기를 제대로 쥘 수 없다. 손일도 느리다.',
  lost_lleg: '왼다리가 없다. 혼자 걸으면 아주 느리다. 상대가 부축하면 함께 옮겨 간다.',
  lost_rleg: '오른다리가 없다. 혼자 걸으면 아주 느리다. 상대가 부축하면 함께 옮겨 간다.',
  fever: '열이 오른다. 강행할수록 기력이 더 든다.',
  tremor: '다리에 힘이 들어가지 않는다. 억제하지 못하면 곧 전환된다.',
  suppressed: '억제제로 진행이 멈춰 있다(이틀).',
  exhausted: '숨이 차서 움직일 수 없다. 쉬면 돌아온다.',
  frozen: '몸이 얼어 기력이 빠진다. 안으로 들어가자.',
  thirst: '물을 마시지 못했다. 기력 상한이 줄었다.',
  hunger: '먹지 못했다. 기력 상한이 줄었다.',
  heavy: '물통이 무겁다. 느리고 싸울 수 없다.',
};

// ★ 거점 설비
export const BUILD_TEXT = {
  boards: { name: '창문 판자', good: '밤에 창으로 오는 위험이 막힌다', bad: '창 너머가 안 보이고 창틀을 못 쓴다' },
  charger: { name: '충전기', good: '아침마다 숙직실의 무전기가 꽉 찬다', bad: '배터리를 무전기에 직접 쓸 수 없게 된다' },
  purifier: { name: '정수 통', good: '아침마다 물이 1씩 생긴다', bad: '물통이 붙박여 들고 나갈 수 없다' },
  beds: { name: '침상', good: '불침번 없이도 잠이 깊다', bad: '담요 두 장을 쓴다' },
  wallmap: { name: '벽 지도', good: '아침마다 둘의 지도 표시가 합쳐진다', bad: '쪽지 세 장을 쓴다' },
};
// ★ 말 걸 거리 — 조용한 밤이나 상대 카드에서 나한테만 뜬다(CFG.QUESTIONS와 개수를 맞출 것)
export const QUESTIONS = [
  '봉쇄 전에 마지막으로 먹은 건?', '여기서 나가면 제일 먼저 하고 싶은 일은?', '오늘 가장 무서웠던 순간은?',
  '지금 걱정되는 사람이 있다면?', '숨기고 있는 게 있다면, 언젠가 말할 생각은 있어?', '이 사람과 처음 만났던 날을 기억해?',
  '만약 내가 물린다면, 어떻게 해 줬으면 좋겠어?', '어렸을 때 무서워했던 것은?', '지금 손에 남은 것 중 끝까지 갖고 있을 하나는?',
  '이번에 차가 오면 탈 거야?', '잠이 안 올 때는 보통 뭘 해?', '오늘 고마웠던 일 하나.',
  '내일 아침에 제일 먼저 듣고 싶은 말은?', '이 밤이 끝나면 하고 싶은 말이 있어?',
];
export const OFFER_TEXT = { meal: '식량을 나눠 먹자고 한다', care: '붕대를 감아 주겠다고 한다', lean: '어깨를 빌려주겠다고 한다' };

// ★ 장면 — 작가가 쓴 대사. 누가 말하는지는 engine.js의 SCENE_SPEAKER에 있다(없으면 서술).
//   {holder} {other} 는 펜을 쥔 사람 / 받는 사람 이름으로 바뀐다
export const SCENE_TEXT = {
  apron: {
    title: '앞치마',
    lines: {
      open: '의자 등받이에 걸쳐 두었던 앞치마가 밤새 빳빳하게 말라 있다.',
      a1: '르블랑에선 앞치마를 이렇게 각 잡아서 개나?',
      a2: '아니. 네가 그렇게 갠 거잖아.',
      a3: '아케치가 앞치마에서 손을 뗐다.',
      a4: '그런데 왜 물어?',
      a5: '어제도 네가 먼저 물러섰나 싶어서.',
      a5p: '어제는 내 손을 쳐내더니, 오늘은 순순히 받네.',
      a5t: '어제는 말없이 펜을 나한테 넘기더니. 오늘은 그냥 두네.',
      r1: '르블랑에선 앞치마를 이렇게 각 잡아서 개나?',
      r2: '아니. 네가 그렇게 갠 거잖아.',
      r3: '아케치가 앞치마를 접던 손을 멈춘다.',
      r4: '어제는 네가 먼저 막았잖아. 이유는 아직 못 들은 것 같은데.',
      rt1: '어젯밤 수신기 방송 끝에, 구청 실무 교신이 섞여 들어왔어.',
      rt2: '안내는 “탈 수 없다”까지만 말하잖아. 물린 사람을 어디에 가두는지는 안 말하고.',
      rt3: '…너도 들었군.',
      ro1: '명단에 네 이름만 혼자 올라가는 건 별로야.',
      ro2: '고작 그거야? 대단한 근거라도 쥔 줄 알았네.',
      f1: '렌은 입을 다문 채 앞치마 끈만 매만진다.',
      f2: '아케치가 그 손에서 끈을 낚아채듯 가져간다.',
      f3: '말하기 싫으면 관둬. 돌아서. 매듭은 내가 묶을 테니까.',
      b1: '젖은 채로 방치하면 곰팡이 피어.',
      b2: '…고마워.',
      tell1: '아케치가 어젯밤 엿들은 실무 교신을 토씨 하나 빼놓지 않고 읊는다.',
      own1: '명단이란 게 원래 그렇잖아. 종이에 이름이 올라가는 순간부터 누굴 남기고 누굴 버릴지 갈리는 거지.',
      own2: '근거는 없어. 그냥… 거기에 네 이름이 먼저 올라가는 게 싫었을 뿐이야.',
      tellTail: '“…본관 숙직 관리인 1명, 교상 확인 후 이탈. 옥상 출입 주의. 명단 서명자 중 교상자는 삭제 후 현장 격리…”',
      tell2: '명단은 태울 사람만 적는 게 아니야. 물리면 그 이름으로 찾아내서 가둬. 관리인은 그걸 알고 달아난 거고.',
      tie1: '아케치가 대답 대신 갠 앞치마를 다시 편다. 말없이 렌의 허리에 감아 두른다.',
      ask1: '그래서, 어제 왜 막았어?',
      silent1: '아케치는 입을 다문 채 등 뒤의 매듭을 한 번 더 당겨 조인다.',
      letTie1: '렌은 가만히 서 있다. 등 뒤에서 끈이 교차하고, 매듭이 단단히 조여진다.',
      thanks1: '…손이 빠르네.',
      thanks2: '한 번 본 건 안 잊어버리는 편이라.',
      und1: '…그래서 막은 거구나.',
      und2: '네 이름이 그 종이에 먼저 올라가는 게 싫었어. 어떤 용도로 쓰일지 알고 나니까 더.',
      quiet1: '렌은 대답하지 않는다. 손가락 끝으로 앞치마 끈만 천천히 감았다 푼다.',
      leave1: '아케치는 시선만 주었을 뿐 손대지 않는다. 앞치마는 의자에 그대로 걸려 있다.',
      hand1: '아케치가 네모나게 갠 앞치마를 렌의 손 위에 내려놓는다. 마른 천이 바스락거린다.',
    },
    opts: {
      fold: '앞치마를 개서 건넨다', leave: '그냥 둔다', tell: '어젯밤 엿들은 교신을 들려준다', tie: '앞치마를 다시 펴서 렌에게 두른다',
      hand: '갠 앞치마를 손에 얹어 준다', own: '이유를 댄다',
      renTell: '들은 교신을 말한다', renOwn: '이유를 댄다', fidget: '대답 대신 앞치마 끈을 만지작거린다', ask: '더 묻는다', letTie: '매듭을 묶게 둔다', thanks: '고맙다고 한다',
      understood: '“그래서 막았구나.”', quiet: '아무 말도 하지 않는다', silent: '대답 대신 매듭을 조인다',
    },
  },
  night2: {
    title: '이름',
    lines: {
      open: '마지막 밤. 새벽 다섯 시까지 일곱 시간쯤 남았다. 천장의 형광등이 짧게 명멸한다.',
      o1: '내일 몇 시에 일어날 거야.',
      o2: '네 시 반.',
      al1: '명단이 무슨 기준으로 사람을 거르는지 우린 몰라.',
      al2: '둘 다 같은 판에 걸 필요 없잖아. 이번 차는 너 혼자 타.',
      rf1: '싫어.',
      rf2: '…감상적으로 굴 때 아니야, 아마미야 군.',
      rf3: '그런 게 아니야. 같이 가거나, 같이 남거나. 둘 중 하나만 골라.',
      yn1: '네 이름은?',
      yn2: '내 이름이 공식 명단에 올라가서 좋을 일은 없어.',
      wy1: '넌 왜 굳이 타려는 거야?',
      cf1: '르블랑 셔터, 반만 내리고 나왔거든.',
      cf2: '가게 문 닫으러 살아남겠다는 사람은 처음 보네. …돌아가면 커피 한 잔 줘.',
      cf2b: '가게 문 닫으러 살아남겠다는 사람은 처음 보네. …여기 거 말고, 르블랑 거로 한 잔 줘.',
      yu1: '네가 타니까.',
      yu2: '아케치가 벽 쪽으로 몸을 돌린다. 어깨까지 끌어올린 이불 끝이 잠깐 흔들리다 멎는다.',
      cs1: '아케치가 코트 주머니에서 무전기를 꺼내 탁자 위에 툭 내려놓는다.',
      tellTail: '“…본관 숙직 관리인 1명, 교상 확인 후 이탈. 옥상 출입 주의. 명단 서명자 중 교상자는 삭제 후 현장 격리…”',
      cs2: '첫날 밤에 엿들은 거야. 물리는 순간 그 명단이 우리를 찾는 명단이 돼. 이걸 알고도 탈 건가?',
      sg1: '그래도 갈 거야. 둘 다.',
      sg2: '…너한테 상식을 기대한 내가 바보지.',
      st1: '그럼 같이 남자.',
      st2: '평생 들은 말 중에 제일 무책임하네. …좋아, 네 멋대로 해.',
    },
    opts: {
      alone: '“너 혼자 타.”', why: '“너는 왜 타려고 해?”', confess: '무전기를 꺼내 놓는다',
      refuse: '“싫어.”', yourName: '“네 이름은?”', cafe: '르블랑 이야기를 한다', you: '“네가 타니까.”',
      stillGo: '“그래도 가.”', stayTogether: '“그럼 같이 남자.”',
    },
  },
  lastMeal: {
    title: '마지막 배급',
    lines: {
      fedOpen: '06시. 통조림 두 캔과 생수 두 병. 넉넉하진 않아도 정확히 둘 몫이다.',
      shortOpen: '06시. 구호함 바닥이 훤히 드러났다. 둘이 나누기엔 어림도 없다.',
      l1: '문 걸어. 하루만 더 버티자.',
      l2: '…하루씩 미뤄 두는 것도 나쁘지 않네.',
      w1: '해 뜨면 걸어서 나가자. 차 없이도 갈 수 있어.',
      w2: '갈 데라도 정해 둔 모양이네.',
      y1: '난 됐어. 네가 먹어.',
      y2: '…그런 선심, 두 번은 안 받아 줄 거야.',
      s1: '캔 하나를 사이에 두고 숟가락 하나를 번갈아 쥔다.',
      s2: '간에 기별도 안 가네.',
      s3: '그래도 같이 먹었잖아.',
      g1: '다녀올게. 상점가까지만.',
      g2: '…늦으면 문 안 열어 줄 거야.',
      g3: '문이 닫히고, 잠시 뒤 안쪽에서 걸쇠 잠기는 소리가 났다.',
    },
    opts: { lockIn: '“문 걸어. 하루 더 버티자.”', walk: '“밝아지면 걸어서 나가자.”', yield: '내 몫을 넘긴다', split: '남은 걸 반씩 나눈다', goOut: '혼자 다시 나간다' },
  },
  pen: {
    title: '펜',
    lines: {
      open: '탁자 위에 이송 명단이 펼쳐져 있다. 옆에 놓인 볼펜은 한 자루뿐이다.',
      offerA: '이번엔 네가 먼저 써.',
      offerT: '그날은 네가 돌려줬지. …이번엔 내가 내밀게.',
      writeT: '…그때 안 받은 거, 지금 받으라는 거야?',
      offerB: '먼저 써.',
      writeA: '…이번엔 안 막아?',
      writeB: '너도 빨리 써.',
      write2: '{other:이} 펜을 받아 들고 칸에 이름을 적는다.',
      refuse1: '아직은 됐어.',
      keep1: '{holder:은} 펜을 내려놓지 않는다. 종이 위는 빈칸으로 남는다.',
    },
    opts: { offer: '펜을 내민다 — “먼저 써.”', keep: '펜을 쥐고 있는다', write: '이름을 쓴다', refuse: '“아직은.”' },
  },
};
export function sceneLine(a) {
  const S = SCENE_TEXT[a.sc]; if (!S) return '';
  const t = String(S.lines[a.b] || '').replace(/\{(holder|other|chooser)(?::(\S+?))?\}/g, (_, k, p) => (a[k] ? (p ? j(a[k], p) : NAMES[a[k]]) : ''));
  return t;
}
// ★ 끝까지 숨긴 것 — 결산에서 비밀 시트처럼 편다. a: { item, zone, res, prog }
export const SECRET_TEXT = {
  tapeUnseen: '배수관 뒤 테이프는 확인하지 않았다.',
  keyKept: '배수관 뒤에서 관리인이 숨긴 옥상 열쇠를 찾았다. 아무도 모른다.',
  keyKnown: '배수관 뒤에서 옥상 열쇠를 찾았다. 결국 상대도 알게 됐다.',
  radioUnheard: '22시 15분 실무 교신은 듣지 못했다.',
  bcastKept: (a) => `22시 15분 실무 교신 — 물린 사람은 격리된다는 것 — 을 혼자 들었다.${a.seen ? ' 무전기를 든 모습은 들켰다.' : ''}`,
  bcastBoth: '둘 다 그 교신을 들었다. 그 이야기는 한 번도 하지 않았다.',
  bcastTold: '22시 15분에 엿들은 실무 교신을 털어놓았다.',
  underKept: (a) => `01시 10분 지하 구간 방송을 혼자 들었다.${a.used ? ' 그 길을 혼자 썼다.' : ''}`,
  underBypass: (a) => `물린 채로 보일러실 계단을 올라왔다. 검문은 거치지 않았다.${a.kept ? '' : ' 결국 들켰다.'}`,
  noteKept: (a) => `건네지 못한 쪽지: 「${a.text}」`,
  replay: (a) => `${NAMES[a.whom]}의 무전 녹음을 ${a.n}번 다시 들었다.${a.seen ? ' 수신기를 귀에 대는 모습은 들켰다.' : ''}`,
  biteKept: (a) => `물린 자국을 소매 밑에 숨겼다.${a.prog === 'prog' ? ' 진행성이라는 것도 알고 있었다.' : a.prog === 'non' ? ' 비진행성이라는 건 혼자 알았다.' : ''}`,
  biteKnown: '물린 자국은 결국 들켰다.',
  resultKept: (a) => `진단 결과지(${a.res === 'clear' ? '이상 없음' : a.res === 'prog' ? '진행성' : '비진행성'})를 혼자 봤다.`,
  resultTold: (a) => `진단 결과지(${a.res === 'clear' ? '이상 없음' : a.res === 'prog' ? '진행성' : '비진행성'})를 보여 주었다.`,
  hideKept: (a) => `${a.zone ? j(ZONE_TEXT[a.zone].short, '에') + ' ' : ''}${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '을')} 숨겨 두었다. 아무도 찾지 못했다.`,
  hideFound: (a) => `숨겨 둔 ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '은')} 들켰다.`,
};
export const secretLine = (x) => { const t = SECRET_TEXT[x.k]; return typeof t === 'function' ? t(x) : t || ''; };

// ★ 결말 문단 — 같은 결말도 렌과 아케치가 다르게 기억한다
//   together 둘 다 탔다 / iWent 나만 탔다 / iStayed 나만 남았다 / bothStayed 둘 다 남았다
//   theyTurned 상대가 전환됐다 / iTurned 내가 전환됐다 / theyDied 상대를 잃었다 / iDied 내가 죽었다 / bothGone 둘 다
export const ENDING_TEXT = {
  ren: {
    together: '버스 창문에 김이 서렸다. 옆자리의 아케치는 눈을 감고 자는 척을 했다. 어깨가 부딪혀도 피하지 않았다. 도쿄 경계 표지판을 지나치는 걸, 우리는 둘 다 보지 못했다.',
    iWent: '뒷유리 너머로 대피소 지붕이 작아졌다. 창에 손바닥을 댄다. 저쪽에서 손을 들어 주지는 않았다. 아케치다운 배웅이었다.',
    iStayed: '버스가 떠났다. 창가에 앉은 얼굴이 이쪽을 보지 않으려 애쓰는 게 보였다. 셔터를 반만 내린 가게 하나쯤은, 누군가 지켜야 하니까.',
    bothStayed: '엔진 소리가 멀어졌다. 둘 다 숙직실 바닥에 앉아 그 소리가 다 사라질 때까지 기다렸다. 아케치가 먼저 웃었다.',
    stayedApart: (c) => `${zn(c, 'ren')}에서 엔진 소리가 멀어지는 걸 들었다. 소리가 다 끊긴 뒤에도 아케치는 오지 않았다. 아마 그도 어딘가에서 같은 소리를 듣고 있었을 것이다.`,
    iRefused: '검사원이 고개를 저었다. 아무 말 없이 줄에서 빠졌다. 소매 밑의 자국이 그제야 아프기 시작했다.',
    iStayedAway: (c) => `${zn(c, 'ren')}에서 엔진 소리만 들었다. 그 차에 누가 탔는지는 돌아와서 빈자리를 보고서야 알았다.`,
    theyTurned: '그가 마지막으로 낸 소리는 이름이 아니었다. 그래도 나는 그걸 대답이라고 여기기로 했다.',
    iTurned: '마지막으로 기억나는 건 손목을 붙잡던 손의 온도다. 차가웠는지 따뜻했는지는, 이제 알 수 없다.',
    theyDied: '새벽이 왔다. 혼자 세는 새벽은 너무 짧았다.',
    iDied: '아케치가 뭐라고 말했다. 처음 듣는 목소리였는데, 끝까지 들을 수가 없었다.',
    bothGone: '대피소에는 아무도 남지 않았다. 숙직실 의자에 앞치마 하나가 걸려 있었다.',
    tunnelTogether: '지하역 끝 계단을 올라오자 봉쇄선 철망이 등 뒤에 있었다. 아케치가 횃불을 바닥에 비벼 껐다. 둘 다 한동안 숨만 골랐다. 먼저 걷기 시작한 건 아케치였고, 나는 반 걸음 뒤에서 따라갔다.',
    tunnelAlone: '어둠 속을 혼자 걸었다. 발소리가 하나뿐이라는 게 생각보다 크게 울렸다. 지상으로 나와 뒤를 돌아봤지만, 대피소는 이미 건물들 뒤에 가려져 있었다.',
    tunnelBitten: '검문은 없었다. 아무도 소매를 걷으라고 하지 않았다. 봉쇄선 밖 첫 가로등 아래에서, 그제야 팔이 뜨겁다는 걸 인정했다.',
    heliTogether: '로터 바람에 앞치마 끈이 풀려 날아갔다. 아케치가 손을 뻗어 잡으려다 말았다. 헬기가 떠오르자 대피소 옥상이 손바닥만 해졌다. 둘 다 아무 말도 하지 않았다.',
    heliAlone: '조명탄 연기가 아직 옥상에 걸려 있었다. 문이 닫히기 직전까지 계단 쪽을 봤다. 아무도 올라오지 않았다.',
    heliBitten: '헬기 문이 닫히자 아무도 상처를 묻지 않았다. 소매를 내린 채 창밖을 봤다. 도쿄가 점점 작아졌고, 팔은 점점 뜨거워졌다.',
    escapedApart: '나온 길은 달랐다. 그래도 봉쇄선 밖이라는 건 같았다. 어디쯤에서 다시 마주칠지는 모르지만, 그때 할 말은 정해 두었다.',
    theyEscaped: '아케치는 먼저 나갔다. 숙직실 의자에는 여전히 앞치마가 걸려 있었다. 이쪽은 아직 할 일이 남았다.',
  },
  akechi: {
    together: '창문에 이마를 대고 눈을 감았다. 깨어 있다는 건 옆자리도 알 테지만, 먼저 어깨를 뺄 이유는 없었다. 어차피 어디로 가는지도 모르는 차다.',
    iWent: '돌아보지 않았다. 돌아보면 내릴 것 같아서. 명단의 이름 두 줄 중 한 줄이 먼저 지워지는 걸 상상하지 않으려고 창밖만 봤다.',
    iStayed: '버스 꽁무니가 모퉁이를 돌았다. 잘 됐다. 원래 혼자 남는 쪽이 익숙하다. ......유난히 조용하게 느껴지는 것은 기분 탓이겠지.',
    bothStayed: '바보 같은 선택이었던 것을 서로 알고 있었다. 그래서 웃음이 났다. 다섯 시가 지나도 해는 그냥 떴다.',
    stayedApart: (c) => `${zn(c, 'akechi')}에서 엔진 소리를 들었다. 같은 소리를 렌도 들었을까. 아직 확인하러 가지는 않았다.`,
    iRefused: '재검사에서 걸렸다. 놀라지 않았다. 줄에서 빠지면서 렌 쪽은 보지 않았다.',
    iStayedAway: (c) => `${zn(c, 'akechi')}에서 차가 떠나는 소리를 들었다. 창가에 앉은 얼굴은 못 봤다. 보지 않아서 다행이라고 생각하기로 했다.`,
    theyTurned: '“…렌.” 대답은 신음에 가까웠다. 끝까지 솔직해지지 못한 건 결국 이쪽인가.',
    iTurned: '이름을 부르려고 했다. 입에서 나온 건 다른 소리였다.',
    theyDied: '경쟁자가 사라진 세상은 생각보다 시시했다. 그걸 확인하려고 살아남은 건 아니었는데.',
    iDied: '하필이면 너구나, 라고 했었다. 마지막도 하필이면 너였다. 나쁘지 않았다.',
    bothGone: '누구의 이름도 명단에 남지 않았다. 처음부터 그 편이 나았을지도 모른다.',
    tunnelTogether: '지하역 계단 끝에서 바깥 공기가 밀려들었다. 횃불을 비벼 끄고 뒤를 봤다. 렌은 숨이 턱까지 찼는데도 웃고 있었다. 그런 얼굴을 할 때가 아니라고 말하려다 관뒀다.',
    tunnelAlone: '혼자 걷는 어둠은 익숙했다. 익숙한 게 이렇게 길 줄은 몰랐다. 지상으로 나와 처음 한 일은, 무전기 채널을 대피소 쪽으로 돌려 놓는 것이었다.',
    tunnelBitten: '검사대도 명단도 없는 길이었다. 그게 이 길을 고른 이유였다. 봉쇄선 밖에서 소매를 걷어 보고, 다시 내렸다.',
    heliTogether: '로터 소리에 아무 말도 들리지 않았다. 다행이었다. 렌이 뭐라고 입을 움직였지만, 못 들은 걸로 하기로 했다. 옥상이 발밑에서 멀어졌다.',
    heliAlone: '조명탄을 쏘아 올린 건 이쪽이었고, 탄 것도 이쪽뿐이었다. 계산은 맞았다. 그런데도 창밖을 오래 봤다.',
    heliBitten: '구조대원은 이름만 물었다. 상처는 묻지 않았다. 소매를 끝까지 내린 채, 이번만큼은 운이 좋았다고 생각하기로 했다.',
    escapedApart: '각자 다른 문으로 나왔다. 결국 같은 바깥이다. 경쟁자를 다시 찾는 건 어렵지 않을 것이다.',
    theyEscaped: '렌은 먼저 나갔다. 잘 됐다. 남은 쪽이 할 일은, 남은 쪽이 안다.',
  },
};
const zn = (c, r) => { const z = c.flags && c.flags.busZones ? c.flags.busZones[r] : c.players[r].zone; return ZONE_TEXT[z] ? ZONE_TEXT[z].name : '대피소'; };
// 결말 문단(문장이 함수면 그 판의 자리를 넣어 쓴다)
const PROMISE_TEXT = { ren: '‘같이 가거나, 같이 남거나.’ 그렇게 말한 건 나였다.', akechi: '‘같이 가거나, 같이 남거나.’ 렌은 그렇게 말했었다.' };
// 한쪽이 먼저 떠난 뒤에도 판이 이어졌을 때의 뒷이야기(초안 — 원고에서 손보면 된다)
//   AFTER: 남은 쪽이 그 뒤 어떻게 됐나 / HAUNT: 남은 쪽이 유령의 신호를 받았을 때 / WATCH: 먼저 떠난 쪽이 지켜본 것
export const AFTER_TEXT = {
  ren: {
    boarded: '그 뒤로 혼자 버텼다. 버스 창가에 앉아, 옆자리에 가방을 올려 두었다. 아무도 앉지 못하게.',
    stayed: '차는 보냈다. 숙직실 바닥에 앉아 두 사람 몫의 새벽을 셌다.',
  },
  akechi: {
    boarded: '혼자 차에 올랐다. 살아남는 건 원래 혼자 하는 일이다. 익숙하다.',
    stayed: '마지막 차는 보냈다. 여길 떠나면 그가 있었던 자리까지 사라질 것 같아서.',
  },
};
export const HAUNT_TEXT = {
  ren: '형광등이 깜빡일 때마다 고개를 들었다. 대답처럼 느껴졌다.',
  akechi: '불빛이 흔들릴 때마다 혀를 찼다. 그러고는, 조금 덜 혼자였다.',
};
export const WATCH_TEXT = {
  ren: { boarded: '그 뒤를 지켜봤다. 아케치는 혼자 차에 올랐다.', stayed: '그 뒤를 지켜봤다. 아케치는 차를 보냈다. 이유는 말하지 않았지만, 알 것 같았다.' },
  akechi: { boarded: '그 뒤를 지켜봤다. 렌은 혼자 차에 올랐다. 옆자리를 비워 둔 채로.', stayed: '그 뒤를 지켜봤다. 렌은 차를 보냈다. 바보 같은 녀석.' },
};
// 전환 전 마지막 선택
export const CHOSE_TEXT = {
  ren: { mine: '더 늦기 전에 골랐다. 그 손을 물게 되는 것보다는 나았다.', theirs: '아케치는 변하기 전에 스스로 선택했다. 마지막까지 남에게 맡기지 않는 건가.', held: '그날 붙잡힌 손목을 가끔 내려다본다. 붙잡아 줘서 다행이었다.' },
  akechi: { mine: '마지막 정도는 내가 고른다. 그건 처음부터 그랬다.', theirs: '렌은 변하기 전에 스스로 선택했다. 날 물지 않으려고.', held: '그 손을 뿌리치지 못한 걸, 지금은 다행이라고 해 두겠다.' },
};
export function endingText(c, me) {
  const k = endingKey(c, me), f = c.flags || {};
  let t = ENDING_TEXT[me][k]; t = typeof t === 'function' ? t(c) : t || '';
  const gone = ['iDied', 'iTurned', 'bothGone'].includes(k);
  // 마지막 밤의 약속을 한 사람만 떠난 판에서 깨뜨렸다
  if (f.n2Together && ['iWent', 'iStayed', 'iStayedAway', 'iRefused'].includes(k)) t = `${PROMISE_TEXT[me]} ${t}`;
  const tail = [];
  if (f.n2Coffee && f.coffeeAfterPromise && !gone) tail.push(me === 'ren' ? '커피는 르블랑까지 가지 않았다. 대피소에서 먼저 한 잔.' : '르블랑 커피는 아니었지만, 한 잔은 먼저 받았다.');
  else if (f.n2Coffee && !gone) tail.push(me === 'ren' ? (k === 'together' ? '커피는 르블랑에 가서 주기로 했다.' : ['theyDied', 'theyTurned'].includes(k) ? '줘야 할 커피 한 잔이 남았다.' : '커피 한 잔은 아직 못 줬다.') : (k === 'together' ? '커피는 르블랑에 가서 받기로 했다.' : ['theyDied', 'theyTurned'].includes(k) ? '받아야 할 커피 한 잔이 남았다.' : '커피 한 잔은 아직 못 받았다.'));
  if (f.apronTied && !gone) tail.push(me === 'ren' ? '허리 뒤의 매듭은 아직 풀지 않았다.' : '그 매듭은 내가 묶은 거였다.');
  // 아침 배급의 기억
  const youR = me === 'ren' ? 'akechi' : 'ren';
  if (f.bothGave) tail.push('둘 다 양보만 하다가 마지막 한 몫을 그대로 남긴 아침이 있었다.');
  else if (f['gave_' + youR] && !f['gave_' + me]) tail.push(me === 'ren' ? '아침마다 밀려오던 그 한 병을 아직 갚지 못했다.' : '렌이 밀어 준 몫은 계산에 넣지 않기로 했다. 계산하면 질 것 같아서.');
  else if (f['gave_' + me] && !f['gave_' + youR]) tail.push(me === 'ren' ? '내 몫을 밀어 준 아침이 있었다. 그는 아무 말 없이 받았다.' : '몫을 양보한 건 이쪽이었다. 그걸 생색낼 생각은 없다.');
  // 한쪽이 먼저 떠난 뒤에도 판이 이어졌다
  const you = me === 'ren' ? 'akechi' : 'ren';
  const mine = c.players[me].fate, theirs = c.players[you].fate;
  if (f.lost && ['theyDied', 'theyTurned'].includes(k)) {
    if (AFTER_TEXT[me][mine]) tail.unshift(AFTER_TEXT[me][mine]);
    if (f['ghostSent_' + you]) tail.push(HAUNT_TEXT[me]);
  }
  if (f.lost && ['iDied', 'iTurned'].includes(k) && WATCH_TEXT[me][theirs]) tail.push(WATCH_TEXT[me][theirs]);
  // 변하기 전에 스스로 고른 마지막 / 그걸 붙잡았던 손
  if (f.lost && f.lost.cause === 'self') tail.unshift(f.lost.who === me ? CHOSE_TEXT[me].mine : CHOSE_TEXT[me].theirs);
  if (f['held_' + me] && !(f.lost && f.lost.who === me && f.lost.cause === 'self')) tail.push(CHOSE_TEXT[me].held);
  return [t, ...tail].join(' ');
}
export function endingKey(c, me) {
  const P = c.players, a = P[me].fate, b = P[me === 'ren' ? 'akechi' : 'ren'].fate;
  const F = c.flags || {}, Z = F.busZones;
  if (a === 'stayed' && F['boardFail_' + me]) return 'iRefused';
  if (a === 'stayed' && b === 'boarded' && Z && Z[me] !== 'checkpoint') return 'iStayedAway';
  if (a === 'stayed' && b === 'stayed' && Z && Z.ren !== Z.akechi) return 'stayedApart';
  const gone = (f) => f === 'dead' || f === 'turned';
  if (gone(a) && gone(b)) return 'bothGone';
  if (a === 'turned') return 'iTurned';
  if (a === 'dead') return 'iDied';
  if (b === 'turned') return 'theyTurned';
  if (b === 'dead') return 'theyDied';
  // 탈출(지하 터널 · 옥상 헬기)
  const via = P[me].via, pvia = P[me === 'ren' ? 'akechi' : 'ren'].via;
  if (a === 'escaped') {
    if (P[me].private && P[me].private.bitten) return via === 'heli' ? 'heliBitten' : 'tunnelBitten';
    if (b === 'escaped' && pvia === via) return via + 'Together';
    if (b === 'escaped' || b === 'boarded') return 'escapedApart';
    return via + 'Alone';
  }
  if (b === 'escaped') return a === 'boarded' ? 'escapedApart' : 'theyEscaped';
  if (a === 'boarded' && b === 'boarded') return 'together';
  if (a === 'boarded') return 'iWent';
  if (b === 'boarded') return 'iStayed';
  return 'bothStayed';
}

// 결산의 '그날 밤의 일'
export function storyLines(f) {
  const out = [];
  const N = (r) => NAMES[r] || r;
  for (const b of f.brews || []) {
    out.push(`${b.day}일, ${j(N(b.by), '이')} 숙직실 전기포트로 커피 두 잔을 내렸다.`);
    const fate = (m) => !m ? '한 잔은 탁자 위에서 식었다.' : m.how === 'drank' ? `한 잔은 ${j(N(m.who), '이')} ${m.hot ? '' : '식은 채 '}마셨다.` : m.drank ? (m.who === m.drinker ? `한 잔은 보온병에 담겨 ${m.zone && ZONE_TEXT[m.zone] ? ZONE_TEXT[m.zone].short + '에서 ' : ''}${j(N(m.drinker), '이')} 마셨다.` : `한 잔은 ${j(N(m.who), '이')} 보온병에 담았고, ${m.zone && ZONE_TEXT[m.zone] ? ZONE_TEXT[m.zone].short + '에서 ' : ''}${j(N(m.drinker), '이')} 마셨다.`) : `한 잔은 ${j(N(m.who), '이')} 보온병에 옮겨 담았다.`;
    const fs = b.mugs.map(fate);
    out.push(fs[0] === fs[1] ? fs[0].replace('한 잔은', '두 잔 다') : fs.join(' '));
  }
  for (const t of f.talks || []) if (TALK_Q[t.topic]) out.push(t.topic === 'lean' ? `${t.day}일 밤, ${j(N(t.by), '이')} 말없이 어깨를 기댔다.` : `${t.day}일 밤, ${j(N(t.by), '이')} 물었다. ${TALK_Q[t.topic].ask[t.by] || ''}`);
  for (const w of f.beaconWaits || []) out.push(`${w.day}일 밤, ${j(N(w.who), '이')} 검문대로 돌아왔을 때 비상등은 ${w.mins}분째 켜져 있었다. ${j(N(w.by), '이')} 켠 불이었다.`);
  if (f.knockPact) {
    out.push(`${f.knockPact.day}일, ${j(N(f.knockPact.writer), '이')} 창 서리에 썼다 — 「${f.knockPact.text}」. 유리 너머에서 ${j(N(f.knockPact.knocker), '이')} 두 번 두드렸다.`);
    if (f.pactEcho) out.push(`그 뒤로도 두 번 두드리는 소리가 ${f.pactEcho}번 났다.`);
  }
  if (f.signBlocked) {
    out.push(`${f.signBlocked.day}일 밤, ${j(N(f.signBlocked.by), '이')} ${N(f.signBlocked.on)}의 서명을 막았다.`);
    if (f.signOutcome === 'yield') out.push(`${j(N(f.signBlocked.on), '은')} 펜을 내려놓았다.`);
    if (f.signOutcome === 'pulled') out.push(`${j(N(f.signBlocked.on), '은')} 뿌리치고 이름을 썼다.`);
    if (f.signOutcome === 'stopped') out.push('펜은 멈췄다.');
    if (f.penTurn) {
      out.push(`${j(N(f.penTurn.from), '은')} 말없이 펜을 ${N(f.penTurn.to)} 쪽으로 돌렸다.`);
      out.push(f.penTurn.ans === 'write' ? `${j(N(f.penTurn.to), '은')} 자기 이름부터 썼다.` : f.penTurn.ans === 'let' ? `${j(N(f.penTurn.to), '은')} 종이에서 손을 뗐지만, 펜은 받지 않았다.` : `${j(N(f.penTurn.to), '은')} 마지막까지 펜을 잡지 않았다.`);
    }
    if (f.broadcastShared) out.push('이튿날, 막은 이유(엿들은 실무 교신)를 들려주었다.');
    else if (f.ownReason) out.push(`이튿날, ${j(N(f.signBlocked.by), '은')} 방송 대신 자기 말로 이유를 댔다.`);
    else if (f.askedNoAnswer) out.push('이튿날 렌이 물었지만, 대답은 매듭이었다.');
    else if (f.renSilent) out.push('이튿날 아케치가 되물었지만, 렌은 앞치마 끈만 만지작거렸다.');
    else out.push('막은 이유는 말하지 않았다.');
  }
  if (f.apronTied) out.push('앞치마는 다시 렌의 허리에 묶였다.');
  else if (f.apronHanded) out.push('앞치마는 갠 채로 렌의 손에 돌아갔다.');
  if (f.n2Together) out.push('마지막 밤, 렌은 “같이 가거나, 같이 남거나”라고 했다.');
  if (f.n2Deflect) out.push('마지막 밤, 아케치는 자기 이름 이야기를 피했다.');
  if (f.n2Coffee) out.push('돌아가면 커피 한 잔 — 그런 약속이 남았다.');
  if (f.n2You) out.push('“네가 타니까.” 아케치는 대답하지 않았다.');
  if (f.n2Confess) out.push(`마지막 밤, 아케치가 무전기를 꺼내 놓았다.${f.n2StillGo ? ' 렌은 그래도 가자고 했다.' : f.n2Stay ? ' 렌은 같이 남자고 했다.' : ''}`);
  { // 나눠 먹기: 어제 받은 방식을 기억했는가
    const ms = f.meals || [];
    let said = 0;
    for (let i = 0; i < ms.length && said < 2; i++) {
      const m = ms[i];
      if (m.how === 'half') { out.push(`${m.day}일, ${j(N(m.to), '은')} 받은 통조림을 정확히 반 덜어 돌려주었다.`); said++; continue; }
      if (m.style === 'split') {
        const prev = ms.slice(0, i).find((x) => x.how === 'half' && x.from === m.from && x.to === m.to);
        if (prev) { out.push(`${m.day > prev.day ? '다음 날' : '다음번'}, ${j(N(m.from), '은')} 처음부터 두 몫으로 나눠 ${N(m.to)}에게 고르게 했다.`); said++; }
      }
    }
  }
  if (f.manMet) out.push(f.manIn ? '셋째 날 밤, 숙직실의 원래 주인이 창을 두드렸다. 옥상 계단참에 들여 주었다. 새벽에 그는 그가 아니게 됐다.' : f.manTold === 'full' ? '셋째 날 밤, 숙직실의 원래 주인이 창을 두드렸다. 물을 건넸고, 그는 명단의 다른 쓰임을 털어놓았다.' : '셋째 날 밤, 숙직실의 원래 주인이 창을 두드리고 갔다.');
  if (f.crowdLed) out.push(`${f.crowdLed.day}일, ${j(N(f.crowdLed.who), '이')} 큰길의 무리를 대피소 앞까지 끌고 왔다.`);
  if (f.lastMeal) {
    const LM = { lockIn: '마지막 배급을 둘이 나눠 먹고, 문을 걸었다.', walk: '마지막 배급을 먹고, 걸어서 나가기로 했다.', yield: `모자란 아침, ${j(N(f.lastMeal.who), '은')} 자기 몫을 넘겼다.`, split: '모자란 아침을 반씩 나눴다.', goOut: `모자란 아침, ${j(N(f.lastMeal.who), '은')} 혼자 다시 문을 나섰다.`, apart: '마지막 아침, 둘은 같은 곳에 있지 않았다.', interrupted: '마지막 아침은 반도 먹지 못한 채 끊겼다.' };
    if (LM[f.lastMeal.o]) out.push(LM[f.lastMeal.o]);
  }
  if (f.penOffered) out.push(`${j(N(f.penHolder), '이')} 먼저 펜을 내밀었다.${f.penWritten ? ' 이름이 적혔다.' : f.penRefused ? ' “아직은.”' : ''}`);
  for (const m of f.amps || []) {
    const P = PART_TEXT[m.part];
    out.push(m.by === m.who ? `${m.day}일, ${j(N(m.who), '은')} 스스로 ${j(P, '을')} 잘라 냈다.${m.late ? ' 늦었다.' : ''}` : `${m.day}일, ${j(N(m.by), '이')} ${N(m.who)}의 ${j(P, '을')} 잘라 냈다.${m.late ? ' 늦었다.' : ''}`);
  }
  if (f.slipped) for (const r of Object.keys(f.slipped)) out.push(`${j(N(r), '은')} 덮어 둔 상처로 검문을 지나갔다.`);
  return out;
}

export const MARK_TEXT = { water: '물', crowd: '무리', danger: '위험', wait: '여기서 기다림', supply: '물자', hid: '숨겨 둠', custom: '' };

export const ROUTE_TEXT = { main: '큰길', alley: '뒷골목', under: '지하 구간' };
export const DANGER_TEXT = { crowd: '무리가 몰려 있다', calm: '조용하다' };

export const SIGNAL_TEXT = { wait: '기다려', coming: '지금 갈게', goahead: '먼저 가', help: '도와줘' };

// 기록 문장
export const LOG = {
  'intro.self': '도쿄 봉쇄 첫날 밤 22시. 대피소 외벽 처마 밑. 첫 이송은 모레 새벽 다섯 시, 자리는 하나. 마지막은 나흘 뒤 새벽 다섯 시라고 했다.',

  // 안내 방송(대피소 전체)
  paOpen: '[안내] 검문은 00시 30분에 닫힙니다.',
  paBroadcast: '[안내] 22시 15분, 숙직실 수신기로 이송 안내를 송출합니다.',
  paRegOpen: '[안내] 지금부터 검문대에서 이송 접수를 받습니다.',
  // ★ 22:15 방송 — 앞부분은 수신기 근처면 저절로, 뒷부분은 끝까지 들어야
  bcastHead: '지직— [이송 안내] 이송 차량은 셋째 날 오전 다섯 시, 구립 체육관 앞… 접수는 검문대에서…',
  bcastTail: '…치직, 다른 목소리가 끼어든다. 「본관 숙직 관리인 1명, 교상 확인 후 이탈. 옥상 출입 주의. 명단 서명자 중 교상자는 삭제 후 현장 격리.」 …지직—',
  'bcastCut.self': '방송이 끝났다. 끝부분을 놓쳤다.',
  'listen.self': '수신기에 귀를 댄다.',
  'listen.same': '{who:이} 수신기에 귀를 댄다.',
  'pipeStart.same': '{who:이} 배수관 뒤를 더듬는다.',
  'pipeStart.glass': '창 너머의 {who:이} 배수관 쪽으로 손을 뻗는다.',
  'pipe.self': (a) => a.found ? '배수관 뒤에 청테이프로 붙여 둔 열쇠. 종이 꼬리표에 ‘옥상’이라 적혀 있다.' : '배수관 뒤에는 테이프 자국만 남아 있다.',
  'pipe.same': (a) => a.found ? `${j(a.who, '이')} 배수관 뒤에서 뭔가를 떼어 낸다.` : `${j(a.who, '이')} 배수관 뒤를 더듬다 손을 뺀다.`,
  'special.ren.pipe': '(옥상 열쇠다. 조끼 입은 그 사람이 숨긴 것. 검문을 거치지 않고 안으로 들어오려고?)',
  'shout.self': '{to:을} 불렀다.',
  'shout.same': '{who:이} 소리쳐 부른다.',
  'shout.glass': '창 너머에서 {who:이} 이름을 부른다. 유리 너머로도 들린다.',
  'shout.door': '옥상 문 너머에서 {who:이} 부르는 소리.',
  'shout.near': '어디선가 {who:이} 부르는 소리.',
  'skip.self': (a) => `— 시간이 흘렀다. —`,
  sc: (a) => (a.who ? `${a.who} 「${sceneLine(a)}」` : sceneLine(a)),
  scPick: (a) => `(${a.who} — ${SCENE_TEXT[a.sc] ? SCENE_TEXT[a.sc].opts[a.opt] : ''})`,
  'scene.same': (a) => `장면 「${SCENE_TEXT[a.sc] ? SCENE_TEXT[a.sc].title : ''}」`,
  apronHang: '렌이 젖은 앞치마를 벗어 의자 등받이에 걸어 둔다.',
  'buildStart.self': (a) => `${BUILD_TEXT[a.id].name}을(를) 만들기 시작한다.`,
  'buildStart.same': (a) => `${j(a.who, '이')} ${BUILD_TEXT[a.id].name} 일을 시작한다.`,
  'built.self': (a) => `${BUILD_TEXT[a.id].name}을(를) 갖췄다.`,
  'built.same': (a) => `${j(a.who, '이')} ${BUILD_TEXT[a.id].name}을(를) 갖춘다.`,
  'built.glass': (a) => `창 너머에서 ${j(a.who, '이')} 뭔가를 고정한다.`,
  'buildFail.self': '재료가 모자라 손을 멈췄다.',
  'recharge.self': '배터리를 갈아 끼웠다. 무전기가 꽉 찼다.',
  'radioDead.self': '무전기 불이 꺼졌다. 충전이 다 됐다.',
  'offer.self': (a) => `${a.to}에게 ${a.kind === 'meal' ? '식량을 나눠 먹자고 했다' : a.kind === 'care' ? '붕대를 감아 주겠다고 했다' : '어깨를 빌려주겠다고 했다'}.`,
  'offer.same': (a) => `${j(a.who, '이')} ${a.kind === 'meal' ? '식량을 내밀며 나눠 먹자고 한다' : a.kind === 'care' ? '붕대를 꺼내 감아 주겠다고 한다' : '말없이 어깨를 내준다'}.`,
  'offerNo.self': '고개를 저었다.',
  'offerNo.same': '{who:이} 고개를 젓는다.',
  'offerFail.self': '건넬 것이 없다.',
  'meal.self': (a) => (a.style === 'split' ? `먼저 두 몫으로 나눠 놓았다. ${j(a.to, '이')} ${a.how === 'left' ? '왼쪽' : '오른쪽'} 몫을 골랐다.`
    : a.how === 'half' ? `통조림을 ${a.to} 쪽으로 밀어 두었다. ${j(a.to, '은')} 정확히 반을 덜어 돌려준다.`
    : `통조림을 ${a.to} 쪽으로 밀어 두었다. ${j(a.to, '은')} 그대로 받았다.`),
  'meal.same': (a) => (a.style === 'split' ? `${j(a.who, '이')} 먼저 두 몫으로 나눠 놓는다. ${a.how === 'left' ? '왼쪽' : '오른쪽'} 몫을 골랐다.`
    : a.how === 'half' ? `${j(a.who, '이')} 통조림을 내 쪽으로 밀어 둔다. 정확히 반을 덜어 돌려주었다.`
    : `${j(a.who, '이')} 통조림을 내 쪽으로 밀어 둔다. 그대로 받았다.`),
  'wakeApron.self': '아침 점검 방송에 눈이 떠진다. 바깥은 아직 닫혀 있다.',
  'wakeNight2.self': '형광등이 한 번 깜빡인다. 잠이 얕게 깬다.',
  'sentBus.self': '차는 떠났다. 6시 배급까지, 남은 것으로 버텨야 한다.',
  'jugEmpty.self': '물통이 비어 있다.',
  'crowdBehind.self': '등 뒤로 발소리가 불어난다. 큰길의 무리가 따라붙었다!',
  'crowdBehind.radio': (a) => `지직— ${a.who}의 숨이 거칠다. 뒤에서 여럿의 발소리.`,
  'crowdRun.self': '그대로 달린다. 검문대까지 끌고 갈 수도 있다.',
  'crowdVeer.self': (a) => `${a.item ? `${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '을')} 내려놓고 ` : ''}골목으로 튼다. 돌아가는 길이 길어진다.`,
  'replay.self': (a) => `수신기를 귀에 대고 녹음을 다시 튼다.${a.n > 1 ? ` (${a.n}번째)` : ''}`,
  'replay.same': '{who:이} 수신기를 귀에 댄다.',
  replayLine: (a) => `녹음 — 지직… ${a.who} 「${a.text}」`,
  'care.self': '{to}의 상처에 붕대를 감아 주었다.',
  'care.same': '{who:이} 상처에 붕대를 감아 준다.',
  'careBite.self': '{to}의 {part}에 잇자국이 있다.',
  'careSeen.self': '{who:이} 잇자국을 봤다.',
  'lean.self': '{to}에게 어깨를 빌려주었다. 둘이 기대어 눈을 감는다.',
  'lean.same': '{who:이} 어깨를 내준다. 둘이 기대어 눈을 감는다.',
  'lean.glass': '창 너머로 둘이 기대어 앉은 게 보인다.',
  'answerSos.self': '수신기에 대고 응답했다. 목소리가 벽에 울린다.',
  'answerSos.same': '{who:이} 수신기에 대고 응답한다.',
  nScratch: '유리창을 긁는 소리. 젖은 손톱이 미끄러지다 꺾이는 듯한 소리가 한참 이어진다.',
  nScratchBoards: '판자 너머에서 긁는 소리. 판자가 버틴다.',
  nSos: '지직— …여기는 미나토구… 애 둘이랑… 식수가 바닥… 들리는 분 없— 지직—',
  nSosReply: '지직— …고맙습니다. 상점가 약국 뒤 창고에 물이 남아 있어요. 우린 못 가니까… 지직—',
  nStranger: '유리창을 낮게 두드리는 소리. 형광 조끼, 수건으로 싸맨 손목. 목이 잠긴 목소리가 틈새로 스며든다. “여기… 원래 내 방이에요. 물 한 모금만…”',
  nStrangerBoards: '판자를 두드리는 소리. 누군가 한참 서 있다 간다.',
  nManIn: '옥상 철문 걸쇠를 안에서 풀어 준다. 관리인이 계단참에 주저앉는다. “…고마워요. 문은 다시 잠가요. 내가 더는 내가 아니게 되면, 열지 말고.”',
  nManTurn: '새벽. 옥상 계단참에서 숨소리가 바뀌었다. 철문 너머로 손톱이 긁히기 시작한다.',
  nStrangerThanks: (a) => `창틀에 올려 둔 ${a.item === 'water' ? '물병' : j(a.item ? ITEM_TEXT[a.item].name : '물건', '이')}${a.item === 'water' ? '이' : ''} 소리 없이 사라졌다. 거친 숨소리${a.item === 'water' ? '와 꿀꺽이는 소리가' : '가'} 이어진다. “…살았네요.”`,
  nStrangerGone: '두드리는 소리가 멎었다. 끌리는 발소리가 어둠 속으로 멀어진다.',
  nManBoards: '판자 너머에서 쉰 목소리가 들린다. “…여기 숙직하던 사람이에요. 문 막았네요. 잘했어요.” 발소리가 멀어진다.',
  nManPart: '몇 걸음 떼다 말고 멈춘다. “물리면… 숨겨요. 검문대에 들키면 줄에서 끌려 나가요. 나처럼.”',
  nManTell1: '“첫날 접수 보다가 물렸어요. 명단에 이름이 있으니 바로 찾아오더라고. 태우지 않는 게 아니라, 체육관 지하에 가둬요. 안내 방송엔 안 나오죠.”',
  nManTell2: '“배수관 뒤 옥상 열쇠도 내 거예요. 물린 채로라도 내 방에서 죽고 싶었거든. 보일러실 계단은 지하로 이어져요… 알아서 써요.”',
  'special.akechi.man': '(교신에서 말한 그 관리인이다. 이탈한 게 아니라, 도망친 거였군.)',
  'special.akechi.bus': '(“교상이 확인된 분은”—. 그 뒤에 붙을 말을, 이쪽은 안다.)',
  'special.ren.bus': '(관리인은 이 줄에 서지 못했다. 그래서 열쇠를 숨겼던 거다.)',
  nSleeptalk: (a) => `${j(a.who, '이')} 잠결에 낮게 중얼거린다. 뭉개진 발음 사이로 누군가의 이름 하나만 또렷하게 들린다.`,
  nQuiet: '아주 조용하다.',
  'fillStart.self': '펌프 손잡이를 잡는다.',
  'fillStart.same': '{who:이} 펌프질을 시작한다.',
  'fillStart.near': '멀리서 삐걱거리는 펌프 소리.',
  'fillDone.self': (a) => `물통에 물을 채웠다 (${a.left}번 분량).${a.left >= 4 ? ' 무겁다.' : ''}`,
  'fillDone.same': '{who:이} 물통 마개를 잠근다.',
  'hide.self': '{item:을} 숨겨 두었다. 지도에 표시했다.',
  'hide.same': '{who:이} {item:을} 어딘가에 숨긴다.',
  'shareMap.self': '{to}와 지도를 함께 폈다. 서로의 표시를 옮겨 적었다.',
  'shareMap.same': '{who:이} 지도를 펴 보인다. 서로의 표시를 옮겨 적었다.',
  'carryWith.self': '{to}의 물통 한쪽을 함께 든다.',
  'carryWith.same': '{who:이} 물통 한쪽을 함께 든다.',
  'carryStop.self': '물통에서 손을 뗐다.',
  'carryStop.same': '{who:이} 물통에서 손을 뗀다.',
  'carryMove.self': '{who}와 물통을 함께 들고 {zone:으로} 왔다.',
  'help.self': '{to}를 거든다.',
  'help.same': '{who:이} 옆에서 거든다.',
  'takeOver.self': '{to}가 하던 일을 넘겨받았다.',
  'takeOver.same': '{who:이} 하던 일을 넘겨받는다.',
  'routeShift.self': (a) => `${a.route === 'main' ? '큰길' : '뒷골목'}${a.v === 'crowd' ? '로 무리가 흘러든다.' : '의 무리가 흩어진다.'}`,
  paGateOpen: '[안내] 07시, 검문을 엽니다. 들어올 때는 다시 검사를 받으십시오.',
  paGateWarn: '[안내] 30분 뒤 검문을 닫습니다.',
  paGateClose: '[안내] 검문을 닫았습니다.',
  paDusk: '[안내] 해가 졌습니다. 바깥 활동을 삼가십시오.',
  paBus: '[안내] 05시, 검문대 앞에 이송 차량이 도착합니다. 이송증을 준비하십시오.',
  paBus1: '[안내] 05시, 검문대 앞에 첫 이송 차량이 도착합니다. 남은 자리는 하나입니다. 이송증을 준비하십시오.',
  paBus2: '[안내] 05시, 검문대 앞에 마지막 이송 차량이 도착합니다. 이송증을 준비하십시오.',
  paBusHere1: '[안내] 1차 이송 차량이 도착했습니다. 탑승 정원은 1명입니다. 05시 15분에 출발합니다. 교상(물린 자국)이 확인된 분은 탑승할 수 없습니다.',
  paBusGone1: '[안내] 1차 이송 차량이 출발했습니다. 다음 이송은 5일째 새벽 05시입니다.',
  'busFull.self': '빈자리가 없다. 셔틀 문이 눈앞에서 닫힌다.',
  'busFull.same': '{who:이} 차에 오르려다 멈춘다. 자리가 없다.',
  paBusHere: '[안내] 마지막 이송 차량이 도착했습니다. 05시 15분에 출발합니다. 탑승 전 전원 재검사를 실시합니다. 교상이 확인된 분은 탑승할 수 없습니다.',
  paBusGone: '[안내] 이송 차량이 출발했습니다. 다음 차량은 미정입니다.',
  'dayStart.self': (a) => `— ${a.day}일째. —`,
  'scout.self': (a) => `큰길: ${a.main === 'crowd' ? '무리가 몰려 있다' : '조용하다'}.` + (a.alley ? ` 뒷골목: ${a.alley === 'crowd' ? '무리가 몰려 있다' : '조용하다'}.` : ''),
  'scoutLoot.self': (a) => `${a.zone}: ${a.left ? '아직 뒤질 거리가 남아 보인다' : '이미 털린 자리다'}.`,
  'scout.same': '{who:이} 멀리 길을 살핀다.',
  'crowd.self': (a) => `${a.route === 'main' ? '큰길' : '뒷골목'}에 무리가 몰려 있었다. 따라붙었다!`,
  crowdFollow: (a) => `처마 밑 창밖으로 무언가 따라붙었다. ${j(a.who, '이')} 큰길에서 끌고 온 것들이다.`,
  'leave.self': (a) => a.under ? `보일러실 계단을 내려간다. 지하 구간으로.` : a.retreat ? `${j(a.zone, '으로')} 물러선다.` : `${j(a.zone, '으로')} 향한다.`,
  'leave.same': (a) => a.under ? `${j(a.who, '이')} 보일러실 계단 아래로 내려간다.` : a.retreat ? `${j(a.who, '이')} ${j(a.zone, '으로')} 물러선다.` : `${j(a.who, '이')} ${j(a.zone, '으로')} 간다.`,
  underCut: '지직— 무전이 끊겼다. 잡음조차 없다.',
  'underDark.self': (a) => (a.lit ? '조명 끝에 뭔가 걸린다. 매표소 그늘에서 몸을 일으킨다!' : '어둠 속에서 숨소리가 바로 옆이다. 보이지 않는다!'),
  'underDark.same': '{who:이} 지하 출구에서 뛰쳐나온다. 뒤에 뭔가 붙어 있다!',
  'underCache.self': (a) => `역무실 철문 안쪽, 누가 두고 간 상자. ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '이')} 들어 있다.`,
  'underHome.self': '보일러실 계단으로 숙직실에 올라왔다. 검문대는 거치지 않았다.',
  'underLearn.self': (a) => `${j(a.who, '이')} 지도에 선을 하나 더 긋는다. 숙직실 보일러실 계단에서 지하역으로.`,
  'alleyFind.self': (a) => `샛길 담장 밑, 누가 숨겨 둔 ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '이')} 있다.`,
  'crowd.same': '{who:이} 무리를 끌고 들어온다!',
  'crowd.near': '멀리서 여럿이 몰려오는 발소리.',
  'crowd.radio': '지직— 숨이 찬 소리, 그 뒤로 여럿의 발소리.',
  'board.self': '재검사를 통과했다. 차에 오른다.',
  'board.same': '{who:이} 차에 오른다.',
  'boardFail.self': '재검사. 검사원의 손이 {part}에서 멈춘다. “탈 수 없습니다.”',
  'boardFail.same': '검사원이 {who}의 {part:을} 보고 고개를 젓는다.',
  'death.self': (a) => a.cause === 'turned' ? '열이 머리끝까지 치민다. 더는 내가 아니다.' : a.cause === 'self' ? '더 늦기 전에 골랐다. 내 이름을 기억하는 채로.' : '더는 움직일 수 없다.',
  'death.same': (a) => a.cause === 'turned' ? `${j(a.who, '이')} 일어선다. 눈이 다르다.` : a.cause === 'self' ? `${j(a.who, '이')} 조용히 쓰러진다. 변하기 전이었다.` : `${j(a.who, '이')} 더는 움직이지 않는다.`,
  'death.glass': '창 너머에서 {who:이} 쓰러진다.',
  'death.door': (a) => (a.cause === 'self' ? '문 너머가 조용해졌다.' : '문 너머에서 비명이 끊긴다.'),
  'death.near': (a) => (a.cause === 'self' ? '어딘가가 너무 조용해졌다.' : '어딘가에서 비명이 끊긴다.'),
  'death.radio': '지직— …그리고 아무 소리도 없다.',
  'supWear.self': '억제제가 다했다. 열이 다시 오른다.',
  'bagFull.self': '가방이 꽉 찼다. {item:은} 들 수 없다.',
  'theirBagFull.self': '{to}의 가방이 꽉 찼다.',
  paWarn: '[안내] 20분 뒤 검문과 이송 접수를 마감합니다.',
  paClosed: '[안내] 검문을 마감했습니다. 셔터가 내려간다.',
  paLights: '[안내] 소등합니다. 불침번을 정하십시오.',
  paEnd: '— 02:00. 첫날 밤이 지나갔다. —',
  'signLate.self': '셔터가 내려오며 검사원이 명단을 거둬 갔다.',
  'gateShut.self': '눈앞에서 검문 셔터가 내려왔다.',

  // 무전·수신기 방송
  broadcast1: '지직— …지하 구간 일부 개방… 반복합니다, 지하 구간…',
  'special.akechi0': '(구청 실무 채널이다. 안내 방송은 “탈 수 없다”까지만 말했다. 그 뒤는 말하지 않았다.)',
  'special.akechi1': '(지하역 중계기 울림이다. 보일러실 쪽 계단이 지하로 이어진다는 뜻이군.)',

  // 이동
  'leave.glass': '창 너머의 {who:이} 자리를 뜬다.',
  'enter.self': '{zone}.',
  'enter.same': '{who:이} 들어온다.',
  'enter.glass': '창 너머에 {who:이} 나타난다.',
  'moveFail.self': '{zone} 쪽 길이 막혀 있다.',
  // 골든타임 절단 — 수단 묘사 없이, 결과와 곁의 손만
  'ampAsk.self': (a) => `${a.to}에게 ${j(pt(a), '을')} 내밀었다. 잘라 달라고 했다.`,
  'ampAsk.same': (a) => `${j(a.who, '이')} ${j(pt(a), '을')} 내민다. 잘라 달라고 한다.`,
  'ampNo.self': (a) => (a.mine ? '내민 것을 거뒀다.' : '못 하겠다고 했다.'),
  'ampNo.same': (a) => (a.mine ? `${j(a.who, '이')} 내민 것을 거둔다.` : `${j(a.who, '이')} 고개를 젓는다. 못 하겠다고 한다.`),
  'ampStart.self': (a) => (a.self ? `${j(pt(a), '을')} 묶어 피를 막고, 숨을 고른다.` : `${a.to}의 ${j(pt(a), '을')} 단단히 묶는다. 손이 떨리지 않게 숨을 고른다.`),
  'ampStart.same': (a) => (a.toMe ? `${j(a.who, '이')} 내 ${j(pt(a), '을')} 단단히 묶는다. 눈을 마주치지 않는다.` : `${j(a.who, '이')} 제 ${j(pt(a), '을')} 묶고 숨을 고른다. 혼자 할 생각이다.`),
  'ampStart.glass': '창 너머의 {who:이} 무언가를 단단히 묶는다. 이상하게 조용하다.',
  'ampAid.self': (a) => (a.kind === 'mouth' ? `${a.to}의 입을 손바닥으로 막아 주었다.` : `${a.to}의 손을 꽉 잡았다.`),
  'ampAid.same': (a) => (a.kind === 'mouth' ? `${j(a.who, '이')} 손바닥으로 입을 막아 준다. 소리가 그 안에서 죽는다.` : `${j(a.who, '이')} 손을 꽉 잡는다. 놓지 않는다.`),
  'ampDone.self': (a) => (a.self ? (a.alone ? `${j(pt(a), '을')} 잘라 냈다. 아무도 손을 잡아 주지 않았다. 이를 악물었다.` : `${j(pt(a), '을')} 잘라 냈다. 잡힌 손이 아직 뜨겁다.`) : `${a.to}의 ${j(pt(a), '을')} 잘라 냈다. 열이 더 번지지 않게.`),
  'ampDone.same': (a) => (a.toMe ? `${j(a.who, '이')} 내 ${j(pt(a), '을')} 잘라 냈다. 열은 거기서 멈췄다.` : `${j(a.who, '이')} 제 ${j(pt(a), '을')} 잘라 냈다.`),
  'ampDone.glass': '창 너머에서 누군가 무너지듯 주저앉는다.',
  'ampDone.door': (a) => (a.mouth ? '문 너머에서 짓눌린 신음.' : '문 너머에서 비명이 터졌다가 끊긴다.'),
  'ampDone.near': (a) => (a.mouth ? '어딘가에서 짓눌린 신음.' : '어딘가에서 비명이 터졌다.'),
  'ampDone.radio': '지직— 숨을 삼키는 소리. 그리고 긴 침묵.',
  'ampLate.self': (a) => (a.self ? '잘라 냈다. 그런데 늦었다. 열은 이미 어깨를 넘었다.' : `${a.to}의 ${j(pt(a), '을')} 잘라 냈다. 늦었다. 열은 이미 넘어가 있었다.`),
  'ampLate.same': (a) => (a.toMe ? '잘려 나갔다. 그런데 열이 가라앉지 않는다. 늦었다.' : `${j(a.who, '이')} 제 ${j(pt(a), '을')} 잘라 냈다. 얼굴이 하얗게 질린다.`),
  'ampFail.self': (a) => (a.self ? '끝까지 하지 못했다. 피만 쏟아졌다.' : '손이 미끄러졌다. 끝까지 하지 못했다.'),
  'ampFail.same': (a) => (a.toMe ? `${j(a.who, '이')} 끝까지 하지 못했다. 피만 쏟아진다.` : `${j(a.who, '이')} 끝까지 하지 못했다. 피가 번진다.`),
  'ampFail.glass': '창 너머에서 누군가 웅크린 채 떨고 있다.',
  'ampFail.door': '문 너머에서 비명.',
  'ampFail.near': '어딘가에서 비명.',
  // 덮어 둔 상처가 배어 나온다(상대 화면)
  'seep.same': (a) => `${a.who}의 ${cv(a)} 끝이 젖어 있다. 어두운 색이다.`,
  'seep.glass': (a) => `창 너머, ${a.who}의 ${cv(a)} 끝이 젖어 보인다.`,
  // 환청 — 내 화면에만 뜬다. 진짜와 똑같은 꼴로
  'hallu.pa': '[안내] 05시 이송 차량이 앞당겨졌습니다. 지금 검문대로 오십시오.',
  'hallu.pa2': '[안내] 물린 분은 숙직실에서 나오십시오. 반복합니다, 물린 분은—',
  'hallu.radio': (a) => `지직— ${a.who} 「…여기야. 문 열어 줘.」`,
  'hallu.knock': '옥상 문을 두드리는 소리.',
  'hallu.name': '누군가 내 이름을 부른다. 아주 가까이서.',
  'hallu.warm': '갑자기 따뜻하다. 외투를 벗고 싶다.',
  // 서리 글씨 · 벽 새김
  'frost.self': '창에 입김을 불고 손끝으로 쓴다 — 「{text}」',
  'frost.same': '{who:이} 서리 낀 창에 손끝으로 쓴다 — 「{text}」',
  'frost.glass': '창 너머 서리에 글씨가 떠오른다. 거꾸로 읽어야 한다 — 「{text}」',
  'frostGone': '창의 서리 글씨가 녹아 흘러내렸다. 「{text}」',
  'carveStart.self': '벽에 날 끝을 댄다.',
  'carveStart.same': '{who:이} 벽에 무언가를 긋기 시작한다.',
  'carve.self': '벽에 새겼다 — 「{text}」',
  'carve.same': '{who:이} 벽에 새겼다 — 「{text}」',
  'carveSeen': (a) => `벽에 새긴 글씨가 그대로 있다 — 「${a.text}」 (${a.day}일째, ${a.by})`,
  'brewStart.self': (a) => `조제대에 재료를 늘어놓는다 — ${iname(a.item)}.`,
  'brewStart.same': '{who:이} 조제대 앞에서 약병을 고른다.',
  'brewDone.self': (a) => `${j(iname(a.item), '을')} 만들었다.`,
  'brewDone.same': (a) => `${j(a.who, '이')} ${j(iname(a.item), '을')} 만들었다.`,
  'morningNote.self': (a) => {
    const src = (x, w) => (x === 'pending' ? `${w}은 비축이 한 몫뿐이다` : x === 'bag' ? `${w}은 가방에서` : x === 'stock' ? `${w}은 비축분에서` : `${w}이 없었다`);
    const bits = [src(a.water, '물'), src(a.food, '식량')];
    if (a.thirst) bits.push(`갈증 ${a.thirst}일째`);
    if (a.hunger) bits.push(`허기 ${a.hunger}일째`);
    const st = a.stock ? ` 남은 비축: 물 ${a.stock.water} · 식량 ${a.stock.food}.` : '';
    const made = (a.made || []).includes('water') ? ' 정수 통에 물이 한 몫 고였다.' : '';
    return `${a.day}일째 아침 06:00. ${bits.join(', ')}.${st}${made}`;
  },
  'scan.self': '수신기 다이얼을 천천히 돌린다. 잡음 사이로 뭔가 걸리기를.',
  'scan.same': '{who:이} 수신기 다이얼을 천천히 돌린다.',
  'scanRoute.self': (a) => `「…내일 아침 큰길은 ${a.main === 'crowd' ? '무리가 지난다' : '비교적 조용하다'}, 뒷골목은 ${a.alley === 'crowd' ? '막혔다' : '지날 만하다'}…」 순찰대 교신이다. 내일 길을 미리 알았다.`,
  'scanCache.self': (a) => `낯선 목소리가 끊겼다 이어진다. 「…${a.zone}에 두고 온 게 있어… 가져갈 사람 있으면…」 그쪽 어딘가에 물자가 남아 있다.`,
  'scanLore.self': (a) => ['잡음. 한참 돌려도 노래 한 소절뿐이다.', '「…여기는 세타가야 3구역. 아직 여섯 명.」 그리고 끊긴다.', '누군가 숫자만 반복해 읽는다. 뜻은 모르겠다.', '아이 목소리가 「엄마」를 부른다. 다이얼을 돌린다.', '「…검문소는 믿지 마. 재검사는…」 거기서 잡음.', '오래된 라디오 드라마가 흘러나온다. 이 와중에.'][a.n % 6],
  'craftDone.self': (a) => ({
    bandage: '천을 길게 찢어 접고 감는다. 붕대가 하나 생겼다.',
    mend: '날을 닦고 손잡이에 천을 감아 조인다. 다시 쓸 만하다.',
    trap: '깡통에 구멍을 내 철사에 줄줄이 꿴다. 흔들면 요란하게 울린다. 소음 덫이 생겼다.',
    spikes: '판자에 못을 거꾸로 박아 옥상 철문 안쪽에 덧댄다. 이제 긁어도 문이 덜 닳는다.',
    meltwater: '보일러 옆에 양동이를 걸고 옥상 눈을 퍼 와 녹인다. 끓여 식힌 물 두 몫을 비축함에 넣었다.',
    torch: '막대 끝에 천을 감고 연료를 먹인다. 불을 붙이면 하룻밤은 간다.',
  }[a.id] || '손을 멈추고 결과물을 내려놓는다.'),
  'craftDone.same': (a) => `${j(a.who, '이')} ${({ bandage: '천을 찢어 붕대를 만든다', mend: '무기를 손질한다', trap: '깡통을 철사에 꿴다', spikes: '옥상 문에 가시 판자를 덧댄다', meltwater: '눈을 녹여 물을 받는다', torch: '횃불을 만든다' })[a.id] || '뭔가를 만든다'}.`,
  'trapSet.self': '소음 덫을 바닥에 깔고 줄을 당겨 둔다. 곧 울린다. 자리를 뜨자.',
  trapRing: (a) => a.here ? `깡통이 요란하게 울린다!${a.caught ? ' 끌려온 것이 줄에 엉켜 허우적거린다.' : ''}` : `옆에서 깡통이 요란하게 울린다.${a.caught ? ' 뭔가 그쪽으로 끌려갔다.' : ''}`,
  'raid.self': (a) => `${j(NIGHT_SPOT_TEXT[a.zone] ? NIGHT_SPOT_TEXT[a.zone].name : '안쪽', '을')} 불빛으로 훑는다. ${a.items.map((k) => (ITEM_TEXT[k] ? ITEM_TEXT[k].name : k)).join(' · ')}. 바닥에 꺼내 두었다.`,
  'raidWake.self': '안쪽 어둠에서 뭔가 몸을 일으킨다. 불빛에 깼다.',
  'tunnelGo.self': '보일러실 계단을 내려간다. 불빛 하나에 기대 지하역 쪽으로. 봉쇄선 밖까지는 한참이다.',
  'tunnelGo.see': (a) => `${j(a.who, '이')} 보일러실 계단 아래로 내려간다. 불빛이 점점 작아진다.`,
  'tunnelAttack.self': '선로 위 어둠에서 뭔가 덮쳤다!',
  'escape.tunnel': (a) => `지하역 끝 계단을 올라왔다. 봉쇄선 철망이 등 뒤에 있다.${a.bitten ? ' 아무도 소매를 걷으라고 하지 않았다.' : ''}`,
  'escape.heli': '헬기에 올랐다. 문이 닫히고, 옥상이 발밑에서 멀어진다.',
  'escapeOther.tunnel': (a) => `무전에서 짧은 신호음이 두 번 울렸다. ${j(a.who, '이')} 터널 끝에 닿았다는 뜻이다.`,
  'escapeOther.heli': (a) => `옥상 쪽 로터 소리가 멀어진다. ${j(a.who, '은')} 그 헬기에 탔다.`,
  heliContact: '지직— 구조 채널이 잡혔다. 「…23구 대피소 생존자 확인. 새벽 세 시, 옥상 조명탄 신호 확인 시 착륙. 철망 안쪽 착륙 구역 확보 요망…」 (철망 자물쇠 — 옥상 열쇠가 있어야 연다.)',
  heliNear: (a) => (a.known ? '멀리서 로터 소리. 새벽 세 시가 다가온다 — 옥상에서 조명탄을 올려야 한다.' : '멀리서 낯선 소리가 다가온다. 헬기 로터 소리다.'),
  heliLand: (a) => `${j(a.who, '이')} 쏘아 올린 조명탄이 붉게 터진다. 철망 자물쇠가 열리고, 헬기가 옥상 위로 내려앉는다.`,
  heliNoKey: '조명탄이 붉게 터진다. 헬기가 옥상 위를 선회하지만, 철망 안쪽 착륙 구역이 잠겨 있다. 내려앉을 자리가 없다.',
  heliLeave: '로터 소리가 다시 높아진다. 헬기가 떠난다.',
  heliPass: '로터 소리가 대피소 위를 한 바퀴 돌고 멀어진다. 신호를 보지 못했다.',
  'torchOut.self': '날이 밝았다. 횃불은 밤새 타고 재만 남았다.',
  'talk.self': (a) => (a.topic === 'lean' ? '말없이 어깨를 기댄다.' : TALK_Q[a.topic] ? `${TALK_Q[a.topic].self} ${TALK_Q[a.topic].ask[a.byRole] || ''}` : ''),
  'talk.same': (a) => (a.topic === 'lean' ? `${j(a.who, '이')} 말없이 어깨를 기댄다.` : TALK_Q[a.topic] ? `${a.who}: ${TALK_Q[a.topic].ask[a.byRole] || TALK_Q[a.topic].ask.ren}` : ''),
  'crawl.self': '다리에 힘이 없다. 벽을 짚고, 거의 기다시피 나아간다.',
  'zLoot.self': (a) => `쓰러진 ${ORIGINS[a.zo] ?? '것'}의 주머니를 뒤진다 — ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '이')} 나왔다.`,
  'zLootNone.self': (a) => `쓰러진 ${ORIGINS[a.zo] ?? '것'}의 주머니는 비어 있다.`,
  'zoneCleared.self': (a) => `${a.zone} 근처가 조용해졌다. 한동안은 새로 나타나지 않을 것이다.`,
  'fleeDrop.self': (a) => `허둥지둥 물러서다 ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '을')} 떨어뜨렸다.`,
  'flare.self': (a) => a.zone ? `조명탄을 당겨 ${j(a.zone, '으로')} 던진다. 붉은 불빛이 눈 위를 구른다.${a.lured ? ' 그것이 고개를 돌려 불빛 쪽으로 간다.' : ''}` : '조명탄을 당긴다. 던질 데가 없다.',
  'flare.same': (a) => `${j(a.who, '이')} 조명탄을 던진다.${a.lured ? ' 그것이 불빛을 따라간다.' : ''}`,
  'flare.glass': '창 너머로 붉은 불빛이 튄다.',
  'flare.near': '옆에서 붉은 불빛이 하늘로 번진다.',
  'warm.self': '핫팩을 흔들어 품에 넣는다. 가슴께부터 따뜻해진다.',
  'warm.same': '{who:이} 핫팩을 흔들어 품에 넣는다.',
  'snack.self': '초콜릿을 한 조각 문다. 단맛에 정신이 든다.',
  'snack.same': '{who:이} 초콜릿 포장을 뜯는다.',
  'openCan.self': '통조림 뚜껑을 비틀어 딴다. 두 끼는 된다.',
  'openCan.same': '{who:이} 통조림을 딴다.',
  'searchRare.self': (a) => `가장 안쪽, 손끝에 뭔가 걸린다 — ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '이')}다. 이런 게 아직 남아 있었다니.`,
  'medicate.self': '진통제를 삼켰다. 다리에 힘이 돌아온다.',
  'medicate.same': '{who:이} 알약을 삼킨다.',
  'lastStart.self': '더 늦기 전에 정해야 한다. 숨을 고른다.',
  'lastStart.same': '{who:이} 말없이 등을 돌린다. 무언가 정한 것 같다. 지금이라면 붙잡을 수 있다.',
  'lastStart.glass': '창 너머의 {who:이} 등을 돌린다. 이상하게 조용하다.',
  'carried.self': '{who:이} 부축해 {zone:으로} 함께 왔다.',
  'dragged.self': '(끌려간다 — {zone}.)',
  'zLed.self': (a) => `묶인 ${zlabel(a)}가 뒤에서 끌려온다.`,

  // 입마개·케이블 타이
  'zMuzzle.self': (a) => `비틀거리는 틈에 ${zlabel(a)}의 입을 ${a.item === 'cloth' ? '천으로 동여맸다' : '입마개로 막았다'}. 이가 그 너머에서 맞부딪친다.`,
  'zMuzzle.same': (a) => `${j(a.who, '이')} ${a.item === 'cloth' ? '천으로 입을 동여매 주었다' : '입마개를 채워 주었다'}. (이제 물 수 없다)`,
  'zTie.self': (a) => `${zlabel(a)}의 손목을 케이블 타이로 묶었다. 이제 끌고 다닐 수 있다.`,
  'zTie.same': '{who:이} 당신의 손목을 케이블 타이로 묶어 주었다. (묶여 있는 동안 혼자 움직일 수 없다 — {who:을} 따라간다 · [타이 풀기])',
  'zUntieStart.self': '손목을 비튼다. 타이가 살을 파고든다.',
  'zUntieSelf.self': '타이가 끊어졌다. 손목이 풀렸다.',
  'zUntieSelf.same': (a) => `${zlabel(a)}가 손목을 비틀어 타이를 끊어 냈다.`,
  'zUntieSelf.glass': '창 너머의 그것이 손목을 비틀어 무언가를 끊어 낸다.',
  'zUntie.self': (a) => `${zlabel(a)}의 타이를 잘랐다.`,
  'zUntie.same': '{who:이} 손목의 타이를 잘라 주었다.',
  'zBite.same': (a) => `${zlabel(a)}가 달려들지만 입마개 너머로 이가 부딪칠 뿐이다.`,
  'zHere.self': '— 무언가 있다.',

  // 탐색
  'search.same': '{who:이} 주변을 뒤진다.',
  'searchDone.found': (a) => `뒤져서 찾았다: ${a.items.map((k) => ITEM_TEXT[k].name).join(', ')}.`,
  'searchDone.none': '더 찾을 만한 건 없어 보인다.',
  // a.zone은 이미 구역 이름으로 바뀌어 들어온다(a.from은 아이디 그대로)
  'overlook.zAppear': (a) => `옥상에서 보인다 — ${a.zone}에 무언가 나타났다.`,
  'overlook.zFollow': (a) => `옥상에서 보인다 — ${a.from && ZONE_TEXT[a.from] ? ZONE_TEXT[a.from].short + '에서 ' : ''}${j(a.zone, '으로')} 무언가 옮겨 간다.`,
  'overlook.zLured': (a) => `옥상에서 보인다 — ${a.from && ZONE_TEXT[a.from] ? ZONE_TEXT[a.from].short + '에서 ' : ''}무언가 비상등 불빛 쪽으로 걸어간다.`,
  'overlook.zWake': (a) => `옥상에서 보인다 — ${a.zone}에 웅크려 있던 것이 일어선다.`,
  'overlook.crowd': (a) => `옥상에서 보인다 — ${a.zone} 쪽 길에 무리가 몰렸다.`,
  'ration.self': (a) => {
    const w = a.kind === 'water' ? '물' : '식량', v = a.kind === 'water' ? '마셨다' : '먹었다';
    if (a.split) return `한 몫을 반씩 나눠 ${v}. 허기도 갈증도 그대로지만, 더 나빠지지는 않았다.`;
    if (a.bothGave) return `둘 다 양보했다. 마지막 ${w}은 그대로 남았다.`;
    if (a.me === a.giver) return `마지막 ${w}을 ${NAMES[a.taker]}에게 밀어 주었다.`;
    return `${j(NAMES[a.giver], '이')} 마지막 ${w}을 밀어 주었다. ${v}.`;
  },
  'searchDeep.self': (a) => `더 깊숙이 손을 넣었다. ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '이')} 걸려 나온다. 소리가 꽤 났다.`,
  'special.ren.eaves': '(배수관 뒤쪽 벽에 테이프를 뜯어낸 흔적이 남아 있다. 누군가 이 벽을 탔다.)',
  'special.ren.door': '(옥상 철문 걸쇠는 안쪽에서만 걸리는 구조다. 안에서 열어 주기만 하면 검문대를 거치지 않고 들어올 수 있다.)',

  // 물건
  'pick.self': (a) => a.box ? `구호함에서 ${j(iname(a.item), '을')} 꺼냈다.` : `${j(iname(a.item), '을')} 집었다.`,
  'pick.same': (a) => a.box ? `${j(a.who, '이')} 구호함에서 ${j(iname(a.item), '을')} 꺼낸다.` : `${j(a.who, '이')} ${j(iname(a.item), '을')} 집는다.`,
  'drop.self': '{item:을} 내려놓았다.',
  'drop.same': '{who:이} {item:을} 내려놓는다.',
  'give.self': '{to}에게 {item:을} 건넸다.',
  'give.same': (a) => a.toMe ? `${j(a.who, '이')} ${j(iname(a.item), '을')} 건넨다.` : `${j(a.who, '이')} ${a.to}에게 ${j(iname(a.item), '을')} 건넨다.`,
  'sillPut.self': '창틀에 {item:을} 올려 두었다.',
  'sillPut.same': '{who:이} 창틀에 {item:을} 올려 둔다.',
  'sillPut.glass': '창 너머의 {who:이} 창틀에 {item:을} 올려 둔다.',
  'sillTake.self': '창틀에서 {item:을} 가져왔다.',
  'sillTake.same': '{who:이} 창틀에서 {item:을} 가져간다.',
  'sillTake.glass': '창 너머에서 {who:이} 창틀의 {item:을} 가져간다.',
  'stash.self': '구호함에 {item:을} 넣었다.',
  'stash.same': '{who:이} 구호함에 {item:을} 넣는다.',

  // ★ 검문
  'inspectPass.self': (a) => (a.slip ? '검사원의 손전등이 덮어 둔 자리를 훑고 지나간다. 손목에 출입 띠가 감긴다.' : a.lost && a.lost.length ? `검사원이 잘린 자리(${a.lost.map((x) => PART_TEXT[x]).join(', ')})를 한참 들여다본다. 열은 없다. 출입 띠가 감긴다.` : '검사원이 양팔을 확인하고 손목에 출입 띠를 감아 준다.'),
  'inspectPass.same': '{who:이} 소매를 걷어 보이고 검사를 통과한다.',
  'inspectFail.self': '검사원의 손전등이 {part}에서 멈춘다. “들어갈 수 없습니다.”',
  'inspectFail.same': '검사원이 {who}의 {cover:을} 걷는다. {part}에 잇자국. 출입이 거부된다.',
  'inspectFail.near': '검문대 쪽에서 실랑이하는 목소리가 들린다.',

  // ★ 서명과 개입
  'signStart.self': '이송 명단을 당겨 이름을 적기 시작한다.',
  'signStart.same': '{who:이} 이송 명단을 당겨 펜을 든다.',
  'signDone.self': '이송 명단에 이름을 적었다. 이송증을 받았다.',
  'signDone.same': '{who:이} 서명을 마치고 이송증을 받는다.',
  'block.self': (a) => a.kind === 'lastChoice' ? '손목을 붙잡았다. 놓지 않는다.' : a.kind === 'sign' ? '종이를 손바닥으로 눌렀다.' : a.kind === 'move' ? '팔을 붙잡았다.' : '문을 몸으로 밀었다.',
  'block.same': (a) => a.kind === 'lastChoice' ? `${j(a.who, '이')} 손목을 붙잡는다. 놓아 주지 않는다.` : a.kind === 'sign' ? `${j(a.who, '이')} 종이를 손바닥으로 누른다. 펜이 멈췄다.` : a.kind === 'move' ? `${j(a.who, '이')} 팔을 붙잡는다.` : `${j(a.who, '이')} 걸쇠 위로 손을 얹는다.`,
  'block.door': '문 너머에서 누군가 문을 민다. 걸쇠가 걸리지 않는다.',
  'release.self': '손을 뗐다.',
  'release.same': '{who:이} 손을 뗀다.',
  'release.door': '문을 미는 힘이 사라졌다.',
  'yield.self': (a) => a.kind === 'lastChoice' ? '손에서 힘이 빠졌다. 오늘은 아니다.' : a.kind === 'sign' ? '펜을 내려놓았다.' : a.kind === 'move' ? '걸음을 멈췄다.' : '걸쇠에서 손을 뗐다.',
  'yield.same': (a) => a.kind === 'lastChoice' ? `${j(a.who, '이')} 손에서 힘을 뺀다.` : a.kind === 'sign' ? `${j(a.who, '이')} 펜을 내려놓는다.` : a.kind === 'move' ? `${j(a.who, '이')} 걸음을 멈춘다.` : `${j(a.who, '이')} 걸쇠에서 손을 뗀다.`,
  'yield.door': '문 안쪽 걸쇠 소리가 멎는다.',
  'pullWin.self': (a) => a.kind === 'lastChoice' ? '손을 뿌리쳤다.' : a.kind === 'move' ? '팔을 뿌리쳤다.' : '다시 당겼다. 손이 떨어져 나간다.',
  'pullWin.same': (a) => a.kind === 'lastChoice' ? `${j(a.who, '이')} 손을 뿌리친다.` : a.kind === 'move' ? `${j(a.who, '이')} 팔을 뿌리친다.` : `${j(a.who, '이')} 종이를 다시 당긴다. 손이 미끄러진다.`,
  'pullWin.door': '걸쇠가 억지로 움직이는 소리.',
  'pullLose.self': (a) => a.kind === 'lastChoice' ? '뿌리치지 못했다. 붙잡힌 손목이 뜨겁다.' : a.kind === 'move' ? '뿌리치지 못했다.' : '당겨 봤지만 소용없다. 손을 놓쳤다.',
  'pullLose.same': (a) => a.kind === 'lastChoice' ? `${j(a.who, '이')} 뿌리치려다 멈춘다.` : a.kind === 'move' ? `${j(a.who, '이')} 뿌리치려다 멈춘다.` : `${j(a.who, '이')} 종이를 당기다 놓친다.`,
  'pullLose.door': '걸쇠가 덜컥거리다 멎는다.',
  'tug.self': '{item}에 두 손이 동시에 닿았다.',
  'tug.same': '{item}에 두 손이 동시에 닿았다.',
  'tugEnd.self': (a) => a.how === 'contest' ? `${j(iname(a.item), '을')} 끝까지 쥐고 있었다.` : `${j(iname(a.item), '을')} 넘겨받았다.`,
  'tugEnd.same': (a) => a.how === 'give' ? `${j(a.by, '이')} ${j(iname(a.item), '을')} 건넨다.` : a.how === 'release' ? `${j(a.by, '이')} 손을 놓는다.` : `${j(a.who, '이')} ${j(iname(a.item), '을')} 끝까지 쥐고 있었다.`,

  // ★ 옥상 문
  'lockStart.self': '옥상 문 걸쇠에 손을 뻗는다.',
  'lockStart.same': '{who:이} 옥상 문 걸쇠에 손을 뻗는다.',
  'lockStart.door': '문 안쪽에서 걸쇠가 덜컥거린다.',
  'lockDone.self': '옥상 문을 잠갔다.',
  'brace.self': '어깨를 옥상 문에 붙였다. 걸쇠가 덜컹거릴 때마다 몸으로 받는다.',
  'brace.same': '{who:이} 옥상 문에 어깨를 붙이고 버틴다.',
  'doorHeld.same': '긁는 소리. 문은 버티는 어깨에 막혀 흔들리기만 한다.',
  'doorHeld.door': '안쪽에서 누군가 문을 받치고 있다.',
  'doorShove.same': '둘이 한꺼번에 문을 밀어붙였다. 긁던 것이 계단 아래로 굴러떨어지는 소리.',
  'doorShove.door': '문 안쪽에서 쿵, 하고 밀려 나왔다.',
  'doorBreak.same': '경첩이 터졌다. 옥상 문이 안쪽으로 꺾여 열린다.',
  'doorBreak.glass': '창 너머, 숙직실 안쪽 문이 꺾이는 게 보인다.',
  'doorBreak.door': '옥상 문이 부서지는 소리.',
  'doorBreak.near': '어딘가에서 문짝 부서지는 소리.',
  'reinforceStart.self': '판자를 대고 못 대신 철사를 감기 시작했다.',
  'reinforceStart.same': '{who:이} 옥상 문에 판자를 덧댄다.',
  'reinforceDone.self': (a) => `옥상 문을 덧댔다. 버틸 힘 ${a.hp}.`,
  'reinforceDone.same': '{who:이} 판자를 다 덧댔다. 문이 한결 묵직해 보인다.',
  'lockDone.same': '{who:이} 옥상 문을 잠근다.',
  'lockDone.door': '찰칵. 옥상 문이 잠겼다.',
  'unlockDone.self': '옥상 문을 열었다.',
  'unlockDone.same': '{who:이} 옥상 문을 연다.',
  'unlockDone.door': '걸쇠가 풀리는 소리.',

  // 두드리기
  'beacon.self': (a) => a.on ? '검문대 비상등 스위치를 올린다. 아래쪽 차양 밑이 희게 밝아진다.' : '비상등 스위치를 내린다. 검문대 쪽이 다시 어두워진다.',
  'beacon.same': (a) => `${j(a.who, '이')} 비상등 스위치를 ${a.on ? '올린다' : '내린다'}.`,
  'beacon.door': (a) => a.on ? '문 너머에서 스위치 올리는 소리.' : '문 너머에서 스위치 내리는 소리.',
  'beaconFar.on': '검문대 차양 밑에 비상등이 들어온다.',
  'beaconFar.off': '검문대 쪽 비상등이 꺼진다.',
  'beaconSeen.self': '검문대 차양 밑에 비상등이 켜져 있다.',
  'darkReturn.self': '불빛 하나 없는 길이었다. 검문대 입구를 한참 더듬어 찾았다.',
  'zLured.same': (a) => `${zlabel(a)}가 불빛 쪽으로 걸어 들어온다.`,
  'zLured.near': '옆 구역에서 발소리가 불빛 쪽으로 옮겨 간다.',
  'coffeeStart.self': '전기포트에 물을 붓고 스위치를 누른다.',
  'coffeeStart.same': '{who:이} 전기포트에 물을 붓는다.',
  'coffeeDone.self': '필터에 가루를 털고 물을 돌려 붓는다. 머그 두 개에 나눠 따라 탁자에 놓는다.',
  'coffeeDone.same': '숙직실에 커피 냄새가 번진다. {who:이} 머그 두 개를 탁자에 놓는다.',
  'coffeeFail.self': '물이나 커피 가루가 모자란다.',
  'mugDrink.self': (a) => a.hot ? '머그를 감싸 쥐고 마신다. 손끝부터 풀린다.' : '식은 커피를 마신다. 쓴맛만 남는다.',
  'mugDrink.same': (a) => `${j(a.who, '이')} 탁자의 머그를 들어 마신다.`,
  'mugPour.self': '머그의 커피를 보온병에 옮겨 담고 뚜껑을 돌려 닫는다.',
  'mugPour.same': '{who:이} 머그의 커피를 보온병에 옮겨 담는다.',
  'sip.self': (a) => a.hot ? '보온병 뚜껑을 연다. 아직 김이 오른다.' : '보온병 뚜껑을 연다. 미지근하다.',
  'sip.same': '{who:이} 보온병 뚜껑을 열고 마신다.',
  'sipEmpty.self': '보온병이 비어 있다.',
  'table.see': (a) => {
    const num = a.n === 2 ? '두 개' : '하나';
    let d = '';
    if (a.n === 2) d = a.empty === 2 ? '둘 다 비었다.' : a.hot === 2 ? '둘 다 아직 김이 난다.' : a.cold === 2 ? '둘 다 가득 찬 채 식었다.' : a.empty === 1 && a.hot === 1 ? '하나는 비었고, 하나에서는 아직 김이 난다.' : a.empty === 1 ? '하나는 비었고, 하나는 가득 찬 채 식었다.' : '하나는 김이 나고, 하나는 식었다.';
    else d = a.empty ? '비어 있다.' : a.hot ? '아직 김이 난다.' : '가득 찬 채 식었다.';
    return `숙직실 탁자에 머그가 ${num} 놓여 있다. ${d}`;
  },
  paSurvDay: (a) => [`[무전] ${a.day}일째. 응답하는 대피소가 줄고 있습니다.`, `[무전] ${a.day}일째 아침. 이 구역 이송 계획은 없습니다. 각자 버티십시오.`, `[무전] …${a.day}일째. 아직 듣는 사람이 있다면, 밤에는 불을 끄십시오.`][a.day % 3],
  paDrop: '[무전] 보급품을 {zone}에 떨어뜨렸습니다. 소리가 컸습니다 — 서두르십시오.',
  paQuiet: '[안내] 밤사이 군 차량이 큰길을 정리했습니다. 오늘 낮 동안은 외부 이동이 비교적 안전합니다. 일몰 뒤에는 외출을 삼가십시오.',
  paDay3: '[안내] 첫 이송 차량이 출발했습니다. 다음 차량은 5일째 05:00입니다. 야간 습격 신고가 늘고 있습니다.',
  paLastNight: '[안내] 오늘 밤 북쪽 무리가 이 구역을 지난다는 보고가 있습니다. 출입문을 보강하십시오. 내일 05:00 마지막 이송 차량이 옵니다.',
  'knock2.self': '두 번 두드렸다.',
  'knock2.same': '{who:이} 두 번 두드린다.',
  'knock2.glass': '창을 두 번 두드리는 소리. 똑, 똑.',
  'knock2.door': '옥상 문 너머에서 두 번. 똑, 똑.',
  'knock2.near': '어디선가 두 번. 똑, 똑.',
  'penTurn.self': '펜 끝을 돌려 {to} 쪽으로 내민다. 아무 말도 하지 않는다.',
  'penTurn.same': '{who:이} 펜을 돌려 내 쪽으로 내민다. 말은 없다.',
  'penWrite.self': '펜을 받아 든다. 내 이름부터 쓴다.',
  'penWrite.same': '{who:이} 펜을 받아 든다. 자기 이름부터 쓰기 시작한다.',
  'penLet.self': '종이에서 손을 뗀다. 펜은 받지 않았다.',
  'penLet.same': '{who:이} 종이에서 손을 뗀다. 펜은 받지 않는다.',
  'penHold.self': (a) => a.timeout ? '펜을 받지 않았다. 종이를 누른 손도 마지막까지 떼지 않았다.' : '종이를 누른 채 펜을 받지 않는다.',
  'penHold.same': (a) => a.timeout ? `${j(a.who, '은')} 마지막까지 펜을 잡지 않았다. 종이를 누른 손도 그대로다.` : `${j(a.who, '은')} 펜을 받지 않는다. 종이를 누른 손도 그대로다.`,
  'knock.self': '두드렸다.',
  'knock.same': '{who:이} 두드린다.',
  'knock.glass': '창을 두드리는 소리. 유리 너머에 {who:이} 있다.',
  'knock.door': '옥상 문을 두드리는 소리.',
  'knock.near': '어디선가 두드리는 소리.',

  // ★ 상처
  'showWound.self': (a) => (a.part ? `${j(cv(a), '을')} 걷어 상처를 보였다.` : '잘린 자리를 보였다.'),
  'showWound.same': (a) => (a.part ? `${j(a.who, '이')} ${pt(a)} ${j(cv(a), '을')} 걷는다. 잇자국.` : `${j(a.who, '이')} 잘린 자리를 보인다.`),
  'showWound.glass': '창 너머의 {who:이} {cover:을} 걷어 보인다. 잇자국 같은 것이 보인다.',
  'sleeve.self': '{cover:을} 내려 상처를 덮었다.',
  'sleeve.same': '{who:이} {cover:을} 내린다.',

  // 좀비
  'zAppear.same': (a) => `어둠 속에서 ${zlabel(a)}가 비틀거리며 다가온다.`,
  'zAppear.glass': '창 너머 처마 밑으로 그림자 하나가 다가온다.',
  'zAppear.near': '근처에서 질질 끄는 발소리.',
  'zWarn.self': '몸을 낮춘다. 달려들 기세다!',
  'lungeMiss.same': (a) => `${zlabel(a)}가 허공을 물어뜯는다.`,
  'graze.self': (a) => `${zlabel(a)}의 할퀴기! ${a.dmg}의 피해.`,
  'graze.same': (a) => `${zlabel(a)}의 할퀴기! ${a.who}에게 ${a.dmg}의 피해.`,
  'graze.glass': '창 너머에서 {who:이} 비틀거린다.',
  'graze.near': '몸싸움하는 소리.',
  'graze.radio': '무전 너머로 거친 숨소리.',
  // ★ 물림
  'bite.self': (a) => `${zlabel(a)}가 ${j(pt(a), '을')} 물었다! ${a.dmg}의 피해.${a.part && a.part !== 'torso' ? ' (시간이 느려졌다 — 2분 안에 잘라 내면 번지지 않는다)' : ''}`,
  'bite.same': (a) => `${zlabel(a)}가 ${a.who}의 ${j(pt(a), '을')} 물었다! ${a.dmg}의 피해.`,
  'bite.glass': '창 너머의 {who:이} {part:을} 움켜쥔다.',
  'bite.door': '문 너머에서 몸싸움하는 소리와 짧은 신음.',
  'bite.near': '어딘가에서 몸싸움하는 소리와 짧은 신음.',
  'bite.radio': '무전 너머로 짧은 비명과 잡음.',
  'fight.self': '맞선다.',
  'zWake.same': (a) => `${zlabel({ ...a, ty: 'walker' })}가 고개를 든다. 깼다!`,
  'zWake.glass': '창 너머 구석에서 뭔가 몸을 일으킨다.',
  'zWake.near': '어딘가에서 뭔가 깨어나는 소리.',
  'zFollow.same': (a) => `${zlabel(a)}가 ${ZONE_TEXT[a.from] ? ZONE_TEXT[a.from].short : '어딘가'} 쪽에서 소리를 따라왔다.`,
  'zFollow.glass': '창 너머로 뭔가 이쪽으로 걸어온다.',
  'zFollow.near': '발소리가 옆 구역으로 옮겨 간다.',
  'weaponBroke.self': (a) => `${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '이')} 못 쓰게 됐다.`,
  'weaponBroke.same': (a) => `${a.who}의 ${j(ITEM_TEXT[a.item] ? ITEM_TEXT[a.item].name : a.item, '이')} 부러진다.`,
  'spray.self': (a) => `소화기를 뿌린다. 하얀 가루 속에서 ${zlabel(a)}가 허우적댄다.`,
  'spray.same': '{who:이} 소화기를 뿌린다. 하얀 가루가 번진다.',
  'spray.glass': '창 너머가 하얗게 뿌예진다.',
  'spray.near': '치익— 뭔가 뿜어지는 소리.',
  'fightLose.self': (a) => `밀렸다! ${zlabel(a)}가 팔을 붙들고 늘어진다.`,
  'fightLose.same': (a) => `${j(a.who, '이')} 밀린다! ${zlabel(a)}가 달라붙는다.`,
  'fightLose.glass': '창 너머에서 누군가 밀려 넘어진다.',
  'fightLose.door': '문 너머에서 넘어지는 소리.',
  'fightLose.near': '어딘가에서 몸싸움이 길어진다.',
  'fightLose.radio': '지직— 짧은 비명, 그리고 뭔가 부딪히는 소리.',
  'dodgeFail.self': '몸을 낮췄지만 한 박자 늦었다.',
  'dodgeFail.same': '{who:이} 피하려다 한 박자 늦는다.',
  'dodgeFail.glass': '창 너머의 {who:이} 피하다 휘청인다.',
  'pushFail.self': (a) => `팔에 힘이 들어가지 않는다. ${zlabel(a)}가 밀리지 않는다.`,
  'pushFail.same': '{who:이} 밀어내려다 헛손질한다.',
  'fight.same': '{who:이} 맞선다.',
  'fight.glass': '창 너머에서 {who:이} 좀비와 엉겨 붙는다.',
  'fight.door': '문 너머에서 부딪히는 소리.',
  'fight.near': '부딪히는 소리.',
  'zDown.self': (a) => `반격! ${zlabel(a)}가 쓰러져 움직이지 않는다.`,
  'zDown.same': (a) => `${a.who}의 반격! ${zlabel(a)}가 쓰러졌다.`,
  'zHit.self': (a) => `${a.item ? `${j(ITEM_TEXT[a.item].name, '으로')} ` : ''}반격! ${zlabel(a)}가 비틀거린다. 아직 서 있다.`,
  'zHit.same': (a) => `${a.who}의 반격! ${zlabel(a)}가 비틀거린다.`,
  'zHit.glass': '창 너머에서 무언가 휘청인다.',
  'zHit.near': '둔탁한 소리.',
  'turn.self': '열이 머리끝까지 치민다. 더는 내가 아니다.',
  'turn.same': '{who:이} 고개를 든다. 눈이 다르다.',
  'turn.glass': '창 너머의 {who:이} 이상한 각도로 고개를 꺾는다.',
  'turn.door': '문 너머에서 낮은 신음이 길게 이어진다.',
  'turn.near': '어딘가에서 낮은 신음이 길게 이어진다.',
  'turn.radio': '지직— …그르르…',
  'moan.self': (a) => `「${a.text}」`,
  'moan.same': (a) => `좀비(${a.who}) 「${a.text}」`,
  'moan.glass': '창 너머에서 입이 벌어졌다 닫힌다.',
  'moan.door': '문 너머에서 신음.',
  'moan.near': '어딘가에서 신음.',
  // 한쪽이 떠난 뒤 — 좀비가 된 몸, 유령
  'zombieStart.self': '몸이 내 것이 아니게 됐다. 다리는 제멋대로 걷고, 입은 이름 대신 소리를 낸다. 그래도 어디로 끌고 갈지는 아직 조금 고를 수 있다.',
  'zombieGone.self': '몸이 쓰러졌다. 이상하게 가벼워졌다. 이제는 곁을 맴도는 것밖에 할 수 없다.',
  'zMove.self': (a) => `${j(ZONE_TEXT[a.to] ? ZONE_TEXT[a.to].short : '어딘가', '으로')} 몸을 끈다.`,
  'zHold.self': '뻗어 나가려는 팔을 한 번 붙잡았다.',
  'zHold.same': '좀비가 멈칫한다. 뻗던 손이 허공에서 떨린다.',
  'zHold.glass': '창 너머의 그것이 잠깐 멈춰 선다.',
  'ghostStart.self': '숨이 멎었다. 그런데 아직 여기 있다. 손은 아무것도 붙잡지 못한다. 불빛 정도는 흔들 수 있을 것 같다.',
  'ghostSent.self': (a) => ({ flicker: '불빛을 한 번 흔들었다.', static: '잡음 속으로 손을 뻗었다.', knock: '벽을 두 번 두드렸다.' })[a.k] || '',
  'ghostSay.self': (a) => `(닿지 않는 말) 「${a.text}」`,
  'ghost.flicker': (a) => (a.zone === ZONE_TEXT.dorm.name ? '형광등이 한 번, 길게 깜빡였다.' : a.zone === ZONE_TEXT.market.name ? '깨진 간판 불이 한 번 살아났다 꺼졌다.' : '어디선가 불빛이 한 번 흔들렸다.'),
  'ghost.static': '귓가에 짧은 잡음이 스쳤다. 누가 숨을 들이쉬는 소리 같았다.',
  'ghost.knock': (a) => (a.zone === ZONE_TEXT.dorm.name ? '벽 너머에서 두 번, 똑똑. 그쪽엔 아무도 없을 텐데.' : '등 뒤에서 두 번, 무언가 두드리는 소리. 돌아봐도 아무도 없다.'),
  statusOn: (a) => `${j(a.who, '이')} [${STATUS_TEXT[a.st]}] 상태가 되었다.`,
  statusOff: (a) => `[${STATUS_TEXT[a.st]}] 상태가 풀렸다.`,
  statusSeen: (a) => `${j(a.who, '이')} [${STATUS_TEXT[a.st]}] 상태로 보인다.`,
  'zDown.glass': '창 너머에서 좀비가 쓰러진다.',
  'zDown.door': '둔탁한 소리. 그리고 조용해진다.',
  'zDown.near': '둔탁한 소리. 그리고 조용해진다.',
  'push.self': (a) => `${zlabel(a)}를 밀쳐 냈다. 잠깐 틈이 생겼다.`,
  'push.same': (a) => `${j(a.who, '이')} ${zlabel(a)}를 밀쳐 낸다.`,
  'push.glass': '창 너머에서 {who:이} 무언가를 밀쳐 낸다.',
  'cover.self': '{to} 앞을 막아섰다.',
  'cover.same': '{who:이} 앞을 막아선다.',
  'zEnterDorm.same': '옥상 계단에서 좀비가 내려온다!',
  'zEnterDorm.door': '옥상 쪽에서 무언가 계단을 굴러 내려오는 소리.',
  'zEnterDorm.near': '옥상 쪽에서 무언가 계단을 굴러 내려오는 소리.',
  'doorScratch.same': (a) => (a.hp != null && a.hp <= 35 ? `옥상 문 너머에서 긁는 소리. 경첩이 벌어진다(버틸 힘 ${a.hp}).` : '옥상 문 너머에서 긁는 소리.'),
  'doorScratch.door': '옥상 문 너머에서 긁는 소리.',
  'noiseHint.same': '멀리서 무리가 움직이는 기척.',
  'noiseHint.glass': '창밖 멀리서 무리가 움직이는 기척.',
  'noiseHint.near': '멀리서 무리가 움직이는 기척.',

  // ★ 감염 경과
  'symptom.self': '손끝이 떨리고 열이 오른다. 악화가 시작됐다.',
  'symptom.same': '{who:이} 잠깐 비틀거리다 벽을 짚는다.',
  'symptom.glass': '창 너머의 {who:이} 벽에 손을 짚는다.',
  'symptomDrop.self': '{item:을} 떨어뜨렸다.',
  'symptomDrop.same': '{who:이} {item:을} 떨어뜨린다.',
  'restrict.self': '다리에 힘이 들어가지 않는다. 움직일 수 없다.',
  'restrict.same': '{who:이} 주저앉아 일어나지 못한다.',
  'restrict.glass': '창 너머의 {who:이} 주저앉는다.',
  'exhausted.self': '숨이 차서 더는 움직일 수 없다.',
  'exhausted.same': '{who:이} 숨을 몰아쉬며 주저앉는다.',
  'exhausted.glass': '창 너머의 {who:이} 주저앉는다.',

  // ★ 진단·억제
  'diagnose.self': (a) => `진단 키트가 결과지를 뱉는다: ${RESULT_TEXT[a.res]}.`,
  'diagnose.same': '{who:이} 진단 키트를 쓴다.',
  'diagnose.door': '삐— 하는 짧은 진단음.',
  'diagnose.near': '삐— 하는 짧은 진단음.',
  'diagShared.same': (a) => `${j(a.who, '와')} 함께 결과지를 본다: ${RESULT_TEXT[a.res]}.`,
  'inject.self': '억제제를 놓았다. 열이 천천히 가라앉는다.',
  'inject.same': '{who:이} 팔에 주사기를 꽂는다.',
  'injectWaste.self': '억제제를 놓았다. 아무 일도 일어나지 않는다.',
  'injectWaste.same': '{who:이} 팔에 주사기를 꽂는다.',
  'bandage.self': '붕대를 감았다.',
  'bandage.same': '{who:이} 붕대를 감는다.',
  'eat.self': '먹었다. 조금 낫다.',
  'eat.same': '{who:이} 뭔가 먹는다.',
  'drink.self': '마셨다.',
  'drink.same': '{who:이} 물을 마신다.',
  'fixRadio.self': '배터리를 끼우자 무전기에 불이 들어온다.',
  'fixRadio.same': '{who:이} 무전기를 만지작거린다. 잡음이 터진다.',
  'note.self': '쪽지를 썼다.',
  'note.same': '{who:이} 뭔가 적는다.',

  // 휴식
  'rest.self': '눈을 붙인다.',
  'rest.same': '{who:이} 눕는다.',
  'rest.glass': '창 너머의 {who:이} 눕는다.',
  'watch.self': '창가에 앉아 망을 본다.',
  'watch.same': '{who:이} 창가에 앉아 망을 본다.',
  'watch.glass': '창 안쪽에 {who:이} 앉아 있다.',
  'wake.self': '잠에서 깼다.',
  'support.self': '{to:을} 부축했다.',
  'support.same': '{who:이} 부축한다.',
  'cold.self': '몸이 얼어붙는다. 기력이 빠져나간다.',

  // 말
  say: '{who} 「{text}」',
  // 행동 묘사(*…*) — 플레이어가 쓴 문장 앞에 이름을 붙인다
  'emote.self': (a) => act(a.who, a.text),
  'emote.same': (a) => act(a.who, a.text),
  'emote.glass': (a) => `창 너머 — ${act(a.who, a.text)}`,
  sayRadio: '지직— {who} 「{text}」',
  'sayGlass.self': '{who} 「{text}」 (유리 너머라 들리지 않았을 것이다)',
  'sayGlass.glass': '창 너머의 {who:이} 뭔가 말한다. 입 모양만 보인다.',
  signal: (a) => `${a.who} 「${SIGNAL_TEXT[a.which]}」`,
  signalRadio: (a) => `지직— ${a.who} 「${SIGNAL_TEXT[a.which]}」`,
  signalGlass: (a) => `창 너머의 ${j(a.who, '이')} 손짓한다: ${SIGNAL_TEXT[a.which]}`,
};

// 상대에 대해 보이는 것(같은 구역일 때)
export const PARTNER_TEXT = {
  asleep: '잠들어 있다', down: '주저앉아 있다', tired: '지쳐 보인다', blood: '소매에 피가 배어 있다',
  typing: '뭔가 말하려 한다', typingGlass: '입을 달싹인다', glass: '창 너머에 있다', supportedByMe: '내가 부축하는 중',
};

// 결과 카드
export const RESULT_CARD = {
  title: '결산',
  fate: { stayed: '남았다', boarded: '이송 차량 탑승', dead: '잃었다', turned: '감염 전환', escaped: '봉쇄선 밖으로 탈출' },
  ends: { escape: '봉쇄선 밖으로 나갔다', bus: '이송 차량이 떠났다', stay: '둘 다 차를 보냈다', death: '한 사람을 잃었다', dev: '시험 종료' },
  secured: '잠자리 확보', unsecured: '잠자리 불안', down: '움직이지 못함', signed: '이송 접수',
  dawn: { normal: '새벽 판정: 일반 판정', progressing: '새벽 판정: 감염 진행 중 생환', turn: '새벽 판정: 감염 전환' },
  noGive: '건넨 물건 없음', noShared: '함께 본 일 없음',
};

// ── 조사 처리 ─────────────────────────────────────────────
function hasBatchim(word) {
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return false;
  return (c - 0xac00) % 28 !== 0;
}
function rieul(word) { const c = word.charCodeAt(word.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 === 8; }
const PAIRS = { 이: ['이', '가'], 을: ['을', '를'], 은: ['은', '는'], 와: ['과', '와'], 으로: ['으로', '로'] };
export function j(word, p) {
  const w = NAMES[word] || word;
  const pair = PAIRS[p];
  if (!pair) return w + p;
  if (p === '으로' && rieul(w)) return w + '로';
  return w + (hasBatchim(w) ? pair[0] : pair[1]);
}
function act(who, text) {
  const t = String(text || '').trim();
  return `${j(who, '이')} ${t}${/[.!?…」~]$/.test(t) ? '' : '.'}`;
}
const iname = (k) => (ITEM_TEXT[k] ? ITEM_TEXT[k].name : k);
const zname = (k) => (ZONE_TEXT[k] ? ZONE_TEXT[k].name : k);

// ★ 같은 사건, 다른 문장 — 보는 사람(렌/아케치)에 따라 바꿔 쓴다.
//   '.self'는 내가 한 일, '.same'은 곁에 있는 상대가 한 일. 괄호는 내 화면에만 뜨는 속마음.
//   함수가 null을 돌려주면 기본 문장(LOG)을 쓴다.
export const LOG_ROLE = {
  ren: {
    'listen.self': '수신기에 귀를 댄다. (아케치는 이걸 혼자 들었던 걸까.)',
    'listen.same': '아케치가 등을 돌린 채 수신기 볼륨을 줄인다.',
    'pipe.self': (a) => (a.found ? '배수관 뒤에 청테이프로 붙여 둔 열쇠. 종이 꼬리표에 ‘옥상’이라 적혀 있다.' : '배수관 뒤에는 테이프 자국만 남아 있다. (누가 먼저 다녀갔다.)'),
    'pipe.same': (a) => (a.found ? '아케치가 배수관 뒤에서 뭔가를 떼어 낸다. 주머니에 넣는 손이 빠르다.' : null),
    'block.self': (a) => (a.kind === 'sign' ? '종이를 손바닥으로 눌렀다. (손이 먼저 나갔다.)' : null),
    'block.same': (a) => (a.kind === 'sign' ? '아케치의 손바닥이 종이를 누른다. 펜이 멈췄다. 이유는 말하지 않는다.' : null),
    'sleeve.self': (a) => `${j(cv(a), '을')} 내려 상처를 덮었다. (아무렇지 않은 얼굴이라면 자신 있다.)`,
    'sleeve.same': (a) => (cv(a) === '소매' ? '아케치가 소매를 끝까지 내린다. 장갑 낀 손목까지.' : `아케치가 ${j(cv(a), '을')} 끝까지 내린다.`),
    'lean.same': '아케치가 말없이 어깨를 내준다. 이쪽은 보지 않는다.',
    'care.same': '아케치가 붕대를 감아 준다. 손끝이 생각보다 조심스럽다.',
    'offerNo.same': '아케치가 고개를 젓는다. “동정이라면 사양이야.”',
  },
  akechi: {
    'listen.self': '수신기에 귀를 댄다. (안내 뒤에 실무 교신이 섞여 들어올지도 모른다. 숨을 죽인다.)',
    'listen.same': '렌이 수신기에 귀를 댄다. 들키지 않으려는 기색도 없다.',
    'pipe.same': (a) => (a.found ? '렌이 배수관 뒤에서 뭔가를 떼어 낸다. 처음부터 거기 있는 걸 알았다는 손놀림이다.' : '렌이 배수관 뒤를 더듬다 손을 뺀다. 아쉬운 기색을 숨기지 못한다.'),
    'block.self': (a) => (a.kind === 'sign' ? '종이를 손바닥으로 눌렀다.' : null),
    'block.same': (a) => (a.kind === 'sign' ? '렌의 손바닥이 종이를 누른다. 늘 그렇듯 이유보다 손이 먼저다.' : null),
    'sleeve.self': (a) => `${j(cv(a), '을')} 내려 상처를 덮었다.`,
    'sleeve.same': (a) => `렌이 ${j(cv(a), '을')} 내린다. 아무렇지 않은 척이 서툴다.`,
    'lean.same': '렌이 어깨를 내준다. 거절할 이유를 찾다가, 그만둔다.',
    'care.same': '렌이 붕대를 감아 준다. 아프냐고 한 번도 묻지 않는다.',
    'offerNo.same': '렌이 고개를 젓는다. “괜찮아.” 괜찮지 않은 얼굴로.',
    'replay.self': (a) => `수신기를 귀에 대고 녹음을 다시 튼다.${a.n > 1 ? ` (${a.n}번째. 한 번 들은 건 잊지 않는데도.)` : ''}`,
    'replay.same': '렌이 수신기를 귀에 댄다. 숨길 생각도 없는 얼굴이다.',
  },
};
export function fmt(key, a = {}, viewer) {
  const ov = viewer && LOG_ROLE[viewer] ? LOG_ROLE[viewer][key] : undefined;
  if (ov !== undefined) {
    if (typeof ov === 'string') return ov;
    const r = fmtWith(ov, key, a, viewer);
    if (r != null) return r;
  }
  return fmtWith(LOG[key], key, a, viewer);
}
function fmtWith(tpl, key, a = {}, viewer) {
  const args = { ...a, viewer };
  const names = {
    who: a.who ? NAMES[a.who] : '',
    to: a.to ? (a.to === viewer ? '나' : NAMES[a.to]) : '',
    by: a.by ? NAMES[a.by] : '',
    item: a.item ? iname(a.item) : '',
    zone: a.zone ? zname(a.zone) : '',
    text: a.text || '',
    part: a.part ? PART_TEXT[a.part] || a.part : '',
    cover: a.part ? COVER_TEXT[a.part] || '소매' : '소매',
  };
  if (tpl === undefined) return '…';
  if (typeof tpl === 'function') {
    return tpl({ ...args, who: names.who, to: names.to, toMe: a.to === viewer, by: names.by, zone: names.zone, item: a.item, items: a.items });
  }
  return tpl.replace(/\{(\w+)(?::(\S+?))?\}/g, (_, k, p) => {
    const w = names[k] !== undefined ? names[k] : String(a[k] ?? '');
    return p ? j(w, p) : w;
  });
}
export { iname, zname };
