import { createGame, applyCommand, advance, viewFor, ITEM_USE, CFG, archiveOf, revive, msPerMin, DEEP_LOOT } from './engine.js';
import { NIGHT_SPOT_TEXT, PART_TEXT, ZTYPE_TEXT, SCENE_TEXT, sceneLine, storyLines, secretLine, ENDING_TEXT, endingKey, endingText, PROLOGUE, ROUTE_TEXT, MARK_TEXT, FEAT_TEXT, STATUS_TEXT, STATUS_DESC, AVATARS, TACHIE, BUILD_TEXT, OFFER_TEXT, zlabel, NAMES, ZONE_TEXT, ITEM_TEXT, TASK_TEXT, SIGNAL_TEXT, PARTNER_TEXT, RESULT_TEXT, RESULT_CARD, fmt, j, iname, zname } from './text.js';
import { draw, icon, background, W, H } from './scene.js';
import { hotspotsFor, hotspotsHtml } from './hotspots.js';
import { TutorialHost, STEPS, CHAPTERS } from './tutorial.js';
import * as SFX from './sfx.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bold = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const LOCAL_ONLY = !!window.__LOCAL_ONLY__;
const DIRS = {
  eaves: { roof: 'N', checkpoint: 'S', _glass: 'E' },
  checkpoint: { eaves: 'W', dorm: 'E', market: 'S', pump: 'S', worksite: 'E' },
  market: { checkpoint: 'N', pharmacy: 'E', residential: 'S' },
  pharmacy: { market: 'W' },
  residential: { market: 'N' },
  pump: { checkpoint: 'N', school: 'E' },
  school: { pump: 'W' },
  worksite: { checkpoint: 'W' },
  dorm: { roof: 'N', checkpoint: 'S', _glass: 'W' },
  roof: { eaves: 'W', dorm: 'E' },
};
const WHY = { closed: '셔터가 내려감', notPassed: '검사 필요', locked: '잠겨 있음' };
const ERRS = {
  notAsked: '부탁받지 않았다.', tooLate: '늦었다. 열이 이미 번졌다.', cantCut: '그 자리는 잘라 낼 수 없다.', needBlade: '쇠톱이나 칼이 있어야 한다.', needBind: '지혈할 붕대나 천이 있어야 한다.',
  noBody: '여기엔 없다.', needMuzzle: '입마개나 천이 있어야 한다.',
  needTies: '케이블 타이가 있어야 한다.', notTied: '묶여 있지 않다.', zTooClose: '비틀거릴 때가 아니면 손을 댈 수 없다.', zTied: '손목이 묶여 끌려다닌다.',
  doorBroken: '옥상 문이 부서졌다. 판자로 먼저 고쳐야 한다.', needPlank: '판자가 있어야 한다.', notNow: '지금은 그럴 틈이 없다.', doorFull: '더 덧댈 자리가 없다.',
  zNoDorm: '숙직실 안으로는 들어갈 수 없다.', zOccupied: '그쪽엔 이미 다른 것이 있다.', zHoldSpent: '오늘은 더 버틸 힘이 없다.', zNothing: '지금은 버틸 일이 없다.', ghostSpent: '오늘은 더 닿을 수 없다.',
  immobile: '지금은 움직일 수 없다.', beingSupported: '부축받는 중이다.', closed: '이미 닫혔다.', notPassed: '먼저 검사를 받아야 한다.',
  penWaiting: '펜을 내밀었다. 상대가 고를 때까지 기다린다.', notOffered: '내민 펜이 없다.',
  noCoffee: '커피 가루가 없다.', noWater: '물이 없다.', noThermos: '빈 보온병이 없다.', empty: '비어 있다.',
  notNight: '밤에만 할 수 있다.', scanDone: '오늘 밤은 더 잡히는 게 없다.', noMaterial: '재료가 모자란다.', notTogether: '둘이 숙직실에 깨어 있어야 한다.', talked: '오늘 밤 이야기는 이미 했다.',
  locked: '옥상 문이 잠겨 있다.', needKey: '이쪽에서는 열쇠가 있어야 한다.', noChannel: '말이 닿지 않는다. 쪽지를 쓰자.', notHere: '여기서는 할 수 없다.',
  needBoth: '고장 난 무전기와 배터리가 둘 다 있어야 한다.', cantBlock: '막을 수 있는 순간이 지났다.', outOfReach: '손이 닿지 않는다.', paused: '시간이 멈춰 있다.',
  tugging: '먼저 붙잡은 손을 정해야 한다.', bagFull: '가방이 꽉 찼다.', theirBagFull: '상대 가방이 꽉 찼다.', tooDark: '어두워서 멀리 보이지 않는다.', raidDark: '불빛(휴대 조명이나 횃불)이 있어야 들어갈 수 있다.', zHere: '그것이 버티고 있다. 먼저 처리해야 한다.', raided: '오늘 밤은 이미 뒤졌다.', tunnelPack: '가방에 물 한 몫과 먹을 것 한 몫이 있어야 한다.', noBus: '차가 없다.', noPass: '이송증이 없다.', out: '이제 할 수 있는 게 없다.', tutorialPaused: '먼저 카드를 읽고 [다음]을 누르자.', noJug: '물통이 없다.', handsFull: '물통이 무거워 손이 비지 않는다.', carrying: '물통을 함께 드는 중이다. 먼저 손을 떼야 한다.', cantHelp: '지금은 거들 수 없다.', needItems: '재료가 모자라다.', needBandage: '붕대가 없다.', needFood: '나눌 식량이 없다.', noOffer: '받을 것이 없다.', noSos: '구조 요청이 끊겼다.', noSill: '창틀을 쓸 수 없다.', regNotOpen: '이송 접수는 22:20부터다.', noBroadcast: '지금은 방송이 없다.', notSafe: '숙직실에 있고 옥상 문이 잠겨 있어야 넘길 수 있다.', already: '이미 했다.', noWound: '상처가 없다.', unreachable: '손이 닿지 않는다.',
};

// ── 시간 표시 ──────────────────────────────────────────────
const clock = (t) => { const m = Math.floor(CFG.START_HOUR * 60 + t) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const isChatEntry = (e) => /^(say|signal|sayRadio|signalRadio|sayGlass|signalGlass|emote\.|moan\.)/.test(e.key) || e.key === 'sc' || e.key === 'scPick' || e.key === 'apronHang' || e.key === 'replayLine';
const isChat = (e) => e.k === 'chat' || /^(say|signal)/.test(e.key);
const rv = (sc, k) => (sc && sc[k] ? sc[k].v : null);
const rvt = (sc, k) => (sc && sc[k] ? sc[k].t : null);
const SPECIALTY = {
  ren: '손이 조용하고 빠르다 — 바깥 탐색 소음 -20%, 바깥 탐색·조제·문 덧대기 15% 빠름',
  akechi: '먼저 친다 — 아무도 손대지 않은 좀비에게 맞설 때 승산 +10%. 내려다보기·길 살피기로 좀비 종류와 남은 물건까지 안다',
};
const markLabel = (m) => m.tag === 'hid' ? `${iname(m.item)} 숨겨 둠` : m.tag === 'custom' ? m.text : MARK_TEXT[m.tag];
function featText(f) {
  const a = { ...f.a };
  for (const k of ['who', 'to', 'by']) if (typeof a[k] === 'string') a[k] = NAMES[a[k]] || a[k];
  if (Array.isArray(a.who)) { const ns = a.who.map((q) => NAMES[q]); a.who = ns.length > 1 ? `${j(ns[0], '와')} ${j(ns[1], '이')}` : j(ns[0], '이'); }
  if (a.dest) a.dest = zname(a.dest);
  if (a.zone) a.zone = zname(a.zone);
  if (a.item) a.item = iname(a.item);
  const fn = FEAT_TEXT[f.key];
  return fn ? fn(a) : '';
}
// 탈출 결정 대차표: 탄다 / 남는다 — 내가 아는 것만으로
function ledger(v) {
  const m = v.me, P2 = v.partner, pn = NAMES[P2.role];
  const st = m.lastStock;
  const bagW = m.bag.reduce((n, i) => n + (i.kind === 'water' ? 1 : i.kind === 'jug' ? i.left : 0), 0);
  const bagF = m.bag.filter((i) => i.kind === 'food').length;
  const W = (st ? st.water : 0) + bagW, F = (st ? st.food : 0) + bagF;
  const mornings = Math.floor(Math.min(W, F) / 2);
  const ride = [
    `내 이송증: ${has(v, 'pass') ? '있음' : '없음'}`,
    `${pn} 이송증: ${m.knowsPartnerPass ? '있음 (서명하는 걸 봤다)' : '모름'}`,
    v.knowRecheck ? `재검사: 물린 자국이 있으면 탈 수 없다 · 나는 ${m.bite ? '상처가 보인다 — 탈 수 없다' : '통과할 수 있다'}` : `재검사: 무엇을 보는 검사인지 모른다${m.bite ? ' · 소매 밑 상처가 마음에 걸린다' : ''}`,
    `${pn} 재검사: 본인만 안다`,
  ];
  const stay = [
    st ? `숙직실 비축 물 ${st.water} · 식량 ${st.food} (${clock(st.t)}에 봄)` : '숙직실 비축: 아직 못 봤다',
    `내 가방 물 ${bagW} · 식량 ${bagF}`,
    mornings > 0 ? `둘이 아침을 ${mornings}번 먹을 수 있다` : '둘이 먹을 다음 아침이 모자란다',
    ...m.marks.filter((x) => x.tag === 'hid').map((x) => `${zname(x.zone)}에 ${iname(x.item)} 숨겨 둠`),
  ];
  const t = v.totals || {};
  const earned = t.trips ? `이번 판에 길어 온 물 ${t.water} · 가져온 식량 ${t.food} · 원정 ${t.trips}번${t.carry ? ` · 함께 든 길 ${t.carry}번` : ''}` : '';
  return { ride, stay, mornings, earned, canRide: has(v, 'pass') && !m.bite };
}
const busWindow = (v) => v.busAt != null && v.t >= v.busAt - 720 && v.t < v.busAt + CFG.BUS_WAIT;
function ledgerHtml(v) {
  const L = ledger(v);
  return `<div class="ledger"><div><div class="lh">탄다</div>${L.ride.map((x) => `<div>· ${esc(x)}</div>`).join('')}</div><div><div class="lh">차를 보내고 남는다</div>${L.stay.map((x) => `<div>· ${esc(x)}</div>`).join('')}</div></div>${L.earned ? `<p class="dim" style="margin:6px 0 0">${esc(L.earned)}</p>` : ''}`;
}
// 무전 잡음: 상대 대사의 글자가 군데군데 끊긴다(항상 같은 자리)
function garble(text, seed, pct = 14) {
  let h = seed * 2654435761 >>> 0;
  return [...String(text)].map((c) => { h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return c !== ' ' && h % 100 < pct ? '·' : c; }).join('');
}
const clockMin = (t) => (CFG.START_HOUR * 60 + t) % 1440;
// ── 상황 팁: 실제 판에서 처음 마주칠 때 한 줄씩(기기마다 한 번) ──
const TIPS = [
  { id: 'exhausted', when: (v) => v.me.exhausted && v.zone.noiseMax != null, text: '탈진했다. 쉬면 기력이 돌아오고(약국·주택가·학교처럼 지붕 있는 곳이 낫다), 급하면 기어서라도 움직일 수 있다(아주 느림). 초콜릿·진통제도 기력을 채운다.' },
  { id: 'nightActs', when: (v) => !!v.me.night, text: '밤의 숙직실: [주변]에서 수신기 주파수를 돌려 내일 길과 남겨진 물자를 찾고, 천으로 붕대를 만들고, 둘이 깨어 있으면 「밤 이야기」를 꺼낼 수 있다.' },
  { id: 'fight', when: (v) => !!(v.zone.zombie && v.zone.zombie.st !== 'dormant' && !v.zone.zombie.of), text: '맞서서 쓰러뜨리면 주머니에서 물건이 나오고, 그 구역은 몇 시간 조용해진다. 허둥지둥 도망치면 가방에서 물건을 떨어뜨릴 수 있다. 웅크린 것은 깨우기 전에 치면 쉽다.' },
  { id: 'streak', when: (v) => !!v.zone.streak, text: '같은 자리를 이어 뒤질수록 깊이 있던 것 · 드문 것이 나온다. 소리도 커진다 — 카드의 소음 %를 보고 고른다. 어디서 뭐가 나오는지는 [지도] 아래 조사 수첩에.' },
  { id: 'box', when: (v) => v.zone.id === 'dorm' && v.isDay, text: '빨간 십자 구호함이 둘의 비축분이다. 아침 06:00마다 한 사람에 물 · 식량을 한 몫씩 쓴다.' },
  { id: 'stamina', when: (v) => v.me.stamina < 40 && !v.me.dead, text: '기력이 낮다. 오른쪽 위 내 이름 칸에서 상태를 보고, [가방]에서 먹을 것을 쓴다.' },
  { id: 'sill', when: (v) => v.partner.rel === 'glass' && v.day >= 2, text: '창틀에 물건을 두면 유리 너머 상대가 가져갈 수 있다. [가방] → 물건 → [창틀에 두기].' },
  { id: 'hold', when: (v) => v.partner.rel === 'same' && v.partner.task && v.partner.task.kind === 'move', text: '상대가 떠나려 할 때 [주변] → 상대 카드 → [붙잡기]로 막을 수 있다. 붙잡힌 쪽은 놓거나 뿌리칠 수 있다.' },
  { id: 'spec', when: (v) => v.day >= 2 && v.isDay, text: '렌과 아케치는 잘하는 게 다르다. 오른쪽 위 내 이름 칸 → 상태에서 「특기」를 보자.' },
  { id: 'glass', when: (v) => v.partner.rel === 'glass', text: '창 너머로는 말이 안 닿는다. [손짓]·[창틀], [쪽지] 창의 서리 글씨를 쓰자.' },
  { id: 'noise', when: (v) => v.zone.noiseMax && v.zone.noise / v.zone.noiseMax >= 0.4, text: '소음 막대가 가득 차면 무리가 몰려온다. 이어 뒤질지는 막대를 보고 정하자.' },
  { id: 'door', when: (v) => v.zone.door && v.zone.door.scratching, text: '옥상 문 막대가 닳는다. 숙직실에서 계단 문을 누르면 몸으로 버틴다. 판자가 있으면 덧댈 수 있다.' },
  { id: 'night', when: (v) => { const h = clockMin(v.t) / 60; return (h >= 18 || h < 6) && ZONES_OUT[v.zone.id]; }, text: '밤이다. 바깥에선 작은 소리에도 몰려온다. 숙직실로 돌아가 문을 잠그자.' },
  { id: 'beacon', when: (v) => v.zone.id === 'roof' && !v.isDay, text: '계단실 문 왼쪽 벽 스위치를 누르면 검문대 비상등이 켜진다. 돌아오는 길이 보이지만, 근처 좀비도 불빛 쪽으로 간다.' },
  { id: 'darkway', when: (v) => !v.isDay && (v.zone.id === 'market' || v.zone.id === 'pump'), text: '밤엔 손전등도 비상등도 없으면 검문대 입구를 더듬어 찾느라 오래 걸린다. 무전으로 불을 부탁할 수 있다.' },
  { id: 'cold', when: (v) => v.me.cold >= 55, text: '몸이 얼어 간다. 안으로 들어가거나 담요를 챙기자.' },
  { id: 'heavy', when: (v) => v.me.status && v.me.status.includes('heavy'), text: '물통이 무겁다. 상대가 [함께 들기] 하면 빨라진다.' },
  { id: 'golden', when: (v) => v.me.amp && v.me.amp.ok, text: '팔·다리를 물렸다면 20분 안에 잘라 내면 감염이 멈춘다. 쇠톱은 숙직실 구호함에.' },
  { id: 'torso', when: (v) => v.me.amp && v.me.amp.part === 'torso', text: '어깨는 자를 수 없다. 진단 키트로 확인하고 억제제로 버틴다.' },
  { id: 'pharmacy', when: (v) => v.zone.id === 'pharmacy', text: '시약·주사기·알코올을 모아 조제대에서 약을 만든다.' },
  { id: 'overlook', when: (v) => !!v.zone.overlook, text: '옥상에선 아래 구역이 보인다. 관측 칸을 누르면 본 것을 상대에게 알린다.' },
  { id: 'bus', when: (v) => !!v.busHere, text: '이송 차량은 이송증이 있어야 탄다. 재검사에서 상처가 보이면 못 탄다.' },
  { id: 'lost', when: (v) => !!(v.me.lost && !v.me.dead), text: '한 사람을 잃어도 판은 이어진다. 남은 쪽은 차를 타거나 보낼 수 있다.' },
  { id: 'dead', when: (v) => !!v.me.dead, text: '몸을 잃어도 끝이 아니다. 좀비가 된 몸은 갈 곳을, 유령은 신호를 고를 수 있다.' },
];
const TIP_KEY = 'saebyeok-tips-seen';
const tipsSeen = (() => { try { return new Set(JSON.parse(localStorage.getItem(TIP_KEY) || '[]')); } catch { return new Set(); } })();
const markTip = (id) => { tipsSeen.add(id); try { localStorage.setItem(TIP_KEY, JSON.stringify([...tipsSeen])); } catch {} };
const dur = (min) => { min = Math.max(0, Math.ceil(min)); return min >= 60 ? `${Math.floor(min / 60)}시간 ${min % 60}분` : `${min}분`; };
let MS_NOW = CFG.MS_PER_MIN; // 지금 게임 1분이 실제 몇 ms인가(낮·밤·배속) — refresh에서 맞춘다
const CRAFT_LABEL = { bandage: '붕대 만들기', mend: '무기 손질', trap: '소음 덫 만들기', spikes: '옥상 문에 가시 판자', meltwater: '눈 녹여 물 만들기', torch: '횃불 만들기' };
const CRAFT_DESC = { bandage: '붕대 1', mend: '무기 내구 회복', trap: '바깥에 놓으면 끌어와 묶어 둔다', spikes: '문이 절반만 닳는다', meltwater: '비축 물 +2', torch: '하룻밤 불빛' };
// 골든타임 남은 시간: 이 동안은 시간이 느려지므로 실제 초로 보여 준다
const goldLeft = (min) => { const sec = Math.max(0, Math.ceil(min * CFG.BITE_MS_PER_MIN / 1000)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
const secs = (min) => Math.max(0, Math.ceil(min * MS_NOW / 1000));

// ── 호스트: 로컬(한 기기 두 화면) ───────────────────────────────
class LocalHost {
  constructor() {
    this.key = 'saebyeok-local-v9';
    let s = null;
    try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch { s = null; }
    this.s = s && s.v === 1 ? revive(s) : createGame((Math.random() * 1e9) | 0, Date.now(), { dev: true });
    this.s.lastReal = Date.now();
    // 화면을 벗어나 멈춘 채 저장된 판은 다시 열면 바로 이어 간다
    if (this.s.pauseReason === 'away') { this.s.paused = false; this.s.pauseReason = null; }
    this.local = true;
    document.addEventListener('visibilitychange', () => {
      const now = Date.now();
      advance(this.s, now);
      if (document.hidden && !this.s.paused) { this.s.paused = true; this.s.pauseReason = 'away'; }
      else if (!document.hidden && this.s.pauseReason === 'away') { this.s.paused = false; this.s.pauseReason = null; this.s.lastReal = now; }
      this.save();
    });
  }
  tick() {
    // 화면이 다시 보이는데도 'away'로 멈춰 있으면 풀어 준다(이벤트를 놓친 경우 대비)
    if (this.s.pauseReason === 'away' && !document.hidden) { this.s.paused = false; this.s.pauseReason = null; this.s.lastReal = Date.now(); }
    advance(this.s, Date.now()); if (++this.n % 10 === 0) this.save();
  }
  view(role) { return viewFor(this.s, role, 0); }
  send(role, cmd) { const r = applyCommand(this.s, role, cmd, Date.now()); this.save(); return r; }
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.s)); } catch { /* 저장 불가 환경 */ } }
  restart() { this.s = createGame((Math.random() * 1e9) | 0, Date.now(), { dev: true, mode: this.s.mode, archive: archiveOf(this.s) }); this.save(); }
}
LocalHost.prototype.n = 0;

// ── 호스트: 온라인 ─────────────────────────────────────────
class RemoteHost {
  constructor(code, role) {
    this.code = code; this.role = role; this.v = null; this.logs = []; this.lastId = 0; this.status = 'connecting';
    this.connect();
  }
  connect() {
    const tk = store.get(`sb:${this.code}:${this.role}`) || '';
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}/api/room/${this.code}/ws?role=${this.role}&token=${encodeURIComponent(tk)}`);
    this.ws = ws;
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.type === 'hello') { store.set(`sb:${this.code}:${this.role}`, m.token); this.logs = []; this.lastId = 0; this.status = 'ok'; }
      else if (m.type === 'lobby') { this.lobby = m.present; this.v = null; }
      else if (m.type === 'view') {
        for (const e2 of m.v.log) if (e2.id > this.lastId) { this.logs.push(e2); this.lastId = e2.id; }
        m.v.log = this.logs; this.v = m.v; this.lobby = null;
      } else if (m.type === 'err') toast(ERRS[m.err] || '할 수 없다.');
      ui.refresh();
    };
    ws.onclose = (e) => {
      if (e.code === 4000) { this.status = 'replaced'; ui.refresh(); return; }
      this.status = 'reconnecting'; ui.refresh();
      setTimeout(() => this.connect(), 1500);
    };
  }
  tick() {}
  view() { return this.v; }
  send(_role, cmd) { try { this.ws.send(JSON.stringify({ type: 'cmd', cmd })); } catch { /* 재연결 중 */ } return { ok: true }; }
  restart() { try { this.ws.send(JSON.stringify({ type: 'restart' })); } catch { /* */ } }
}

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* */ } },
};

function store0(k) { try { return localStorage.getItem(k); } catch { return null; } }

// 같은 방에서 상대가 막을 수 있는 일을 시작하는 순간(눈앞에서 본 것만)
function witness(v) {
  const P2 = v.partner, pt = P2.task;
  if (v.me.dead || v.me.asleep) return null;
  if (P2.rel === 'same' && P2.zone && pt && pt.interruptible && !pt.blockedByMe) {
    const n = NAMES[P2.role];
    const text = pt.kind === 'move' ? `${j(n, '이')} ${pt.to ? zname(pt.to) + ' 쪽으로' : ''} 발을 돌린다.` : pt.kind === 'sign' ? `${j(n, '이')} 이송 명단에 펜을 댄다.` : `${j(n, '이')} 옥상 문 걸쇠에 손을 뻗는다.`;
    const label = pt.kind === 'move' ? '붙잡기' : pt.kind === 'sign' ? '종이 누르기' : '손 얹기';
    return { text, label, prog: pt.prog || 0 };
  }
  if (P2.doorTask && P2.doorTask.interruptible) return { text: '문 너머에서 걸쇠가 움직인다.', label: '문 밀기', prog: 0 };
  return null;
}
// 맞서기 승산을 말로
const oddsWord = (o) => (o >= 0.75 ? '승산 높음' : o >= 0.5 ? '반반' : '밀릴 수도');
const witnessHtml = (w) => `<span class="wt">${esc(w.text)}<span class="bar sm"><i style="width:${Math.round(w.prog * 100)}%"></i></span></span><button class="btn sm inv" data-cmd="block">${esc(w.label)}</button>`;

// ── 목표와 다음 할 일(안내) ─────────────────────────────────
// 날마다 왜 움직이는지
const TODAY = {
  1: '첫날 밤. 들어가서 옥상 문을 잠그고 아침까지 버틴다.',
  2: '거리가 조용한 건 오늘 낮뿐이다. 밤부터 문을 긁는다 — 판자와 식량을 모아 둔다.',
  3: '첫 차는 떠났다. 밤이 거칠어진다 — 판자로 문을 덧대고, 약국에서 약을 챙긴다.',
  4: '마지막 밤이다. 무리가 지나간다 — 문을 덧대고, 내일 05:00 마지막 차를 준비한다.',
  5: '마지막 차의 날.',
};
// 각자의 이유 — 자기 화면에만 보인다
const REASON = {
  ren: '르블랑 셔터를 반만 내리고 나왔다. 둘이 살아서 돌아가 마저 내린다.',
  akechi: '공식 명단에 이름이 올라가서 좋을 일은 없다. 그래도 새벽 다섯 시까지는 버틴다.',
};
// 하나씩 열린다(처음부터 다 보이면 압도된다): 조건이 처음 맞으면 한 번 알려 준다
const UNLOCK = {
  build: { when: (v) => v.day >= 2, msg: '새로 열림 — 숙직실 「거점 정비」: 모은 재료로 설비를 갖춘다' },
  brew: { when: (v) => v.me.zone === 'pharmacy', msg: '새로 열림 — 약국 조제대: 시약으로 억제제 · 진단 키트를 만든다' },
  carve: { when: (v) => v.day >= 3 || v.partner.dead, msg: '새로 열림 — 벽에 새기기: 오래 남을 한 줄 ([쪽지])' },
  bite: { when: (v) => !!v.me.bite, msg: '새로 열림 — 진단 · 절단: [행동]에서' },
};
const unlocked = (v, k) => !UNLOCK[k] || UNLOCK[k].when(v);
// 생존 모드 기록(이 기기)
const SURV_KEY = 'saebyeok-survival-best', CLEAR_KEY = 'saebyeok-cleared';
const survBest = () => { try { return +localStorage.getItem(SURV_KEY) || 0; } catch { return 0; } };
const survivalOpen = () => { try { if (localStorage.getItem(CLEAR_KEY) || new URLSearchParams(location.search).has('dev')) return true; const l = JSON.parse(localStorage.getItem('saebyeok-local-v9') || 'null'); return !!(l && l.archive && l.archive.length); } catch { return false; } };
// ── 상황 대사 칩 + 속마음(나만 보인다) ──
// 지금 상황에 맞는 대사 셋. 누르면 바로 보낸다(✎를 켜면 입력창에 넣기만 한다). 속마음은 캐입의 실마리
const CHIPS = {
  zombie: { ren: ['(가까이 온다.)', '뒤로 물러나.', '내가 막을게.', '…괜찮아?'], akechi: ['(하필 지금.)', '물러서. 방해야.', '왼쪽 맡아.', '다친 데 없어?'] },
  bus1: { ren: ['(자리는 하나.)', '네가 타.', '…한 자리래.', '둘 다 남자.'], akechi: ['(자리는 하나. 계산은 간단하다.)', '네가 타. 토 달지 말고.', '자리가 하나뿐이네.', '…너라면 어떻게 할 건데.'] },
  bus: { ren: ['(정할 시간이 많지 않다.)', '같이 가자.', '너 먼저 타.', '…어떻게 할래?'], akechi: ['(차는 기다려 주지 않는다.)', '타. 생각은 차에서 해.', '난 남을게.', '…같이 가는 거지?'] },
  myBite: { ren: ['(소매 아래가 화끈거린다. 말해야 할까.)', '…아무것도 아니야.', '잠깐 앉을게.', '할 말이 있어.'], akechi: ['(들키면 안 된다.)', '신경 쓰지 마.', '조금 지쳤을 뿐이야.', '…아마미야, 잠깐.'] },
  arrive: { ren: ['(돌아왔다.)', '왔어?', '늦었네.', '다친 데는?'], akechi: ['(…늦었어.)', '꽤 오래 걸렸네.', '무사하네.', '뭐 좀 건졌어?'] },
  back: { ren: ['(아직 깨어 있었다.)', '다녀왔어.', '이거 가져왔어.', '별일 없었어?'], akechi: ['(기다린 건가.)', '돌아왔어.', '밖은 엉망이야.', '자고 있을 줄 알았는데.'] },
  coffee: { ren: ['(아직 따뜻하다.)', '커피 마셔.', '식기 전에.', '르블랑 거만은 못해.'], akechi: ['(커피 냄새.)', '…네가 내렸어?', '고마워. 일단은.', '르블랑 맛은 아니네.'] },
  baseRadio: { ren: ['(무전기가 조용하다.)', '어디야?', '불 켜 둘게.', '조심해.'], akechi: ['(소식이 없다.)', '어디쯤이야.', '불 켜 뒀어.', '늦으면 문 잠근다.'] },
  outRadio: { ren: ['(돌아갈 길이 멀다.)', '곧 돌아갈게.', '불 좀 켜 줘.', '여기 좀비 있어.'], akechi: ['(무전기 너머가 조용하다.)', '곧 가.', '불 켜 둬.', '여긴 조용해. 아직은.'] },
  night: { ren: ['(…조용하다.)', '못 자겠어.', '먼저 자. 내가 볼게.', '아케치, 깨어 있어?'], akechi: ['(숨소리만 들린다.)', '자. 내가 볼게.', '…안 자?', '내일은 상점가 쪽이야.'] },
  morning: { ren: ['(아침이다. 아직 둘이다.)', '좋은 아침.', '오늘은 어디부터?', '잘 잤어?'], akechi: ['(또 하루.)', '…아침이네.', '오늘 계획부터 정하자.', '잠은 좀 잤어?'] },
  glass: { ren: ['(유리 너머로는 말이 안 닿는다. 손짓으로.)'], akechi: ['(유리 너머로는 말이 안 닿는다. 손짓으로.)'] },
  idle: { ren: ['', '응.', '알았어.', '…고마워.'], akechi: ['', '그래.', '알았어.', '…뭐.'] },
  // 밤 이야기 — 대답하는 쪽
  t_leblanc: { ren: ['(돌아가면… 무엇부터.)', '커피 한 잔. 네 거.', '셔터부터 올릴 거야.', '…잘 모르겠어.'], akechi: ['(돌아가면, 이라.)', '제대로 된 커피.', '잠. 열두 시간쯤.', '그걸 왜 나한테 물어.'] },
  t_before: { ren: ['(그날 밤.)', '가게 문 닫고 있었어.', '너한테 연락하려던 참이었어.', '…기억 안 나.'], akechi: ['(왜 여기였냐고.)', '일. 늘 그렇듯.', '우연이야. 아마도.', '…네가 여기 있을 것 같았어.'] },
  t_tomorrow: { ren: ['(내일.)', '주택가부터.', '공사장에서 판자.', '네가 정해.'], akechi: ['(내일이 있다는 전제로.)', '약국. 시약이 모자라.', '오전엔 중학교, 오후엔 쉬어.', '네가 정해. 따라가 줄 테니.'] },
  t_fear: { ren: ['(무서운 것.)', '너 잃는 거.', '아무것도.', '…지금은 말 못 해.'], akechi: ['(정해 뒀냐고.)', '정해 뒀어. 묻지 마.', '네가 먼저 말하면.', '…없다고 하면 믿을 거야?'] },
  t_lean: { ren: ['(어깨가 따뜻하다.)', '…', '추워?', '자도 돼.'], akechi: ['(무겁다. 그래도.)', '…', '무거워.', '조금만 이러고 있어.'] },
  t_ask: { ren: ['(대답을 기다린다.)', '그래.', '…그렇구나.', '나도.'], akechi: ['(대답을 기다린다.)', '흐응.', '…그래.', '나도 그래.'] },
};
function chipCtx(v, ui) {
  const m = v.me, p = v.partner, ch = v.channel;
  if (m.dead || v.phase !== 'play' || p.dead) return null;
  const together = ch === 'same';
  if (ch === 'glass') return 'glass';
  if (ch === 'none') return null;
  const z = v.zone.zombie;
  if (together && z && z.st !== 'dormant' && !z.tame) return 'zombie';
  if (together && m.talk) return m.talk.mine && m.talk.topic !== 'lean' ? 't_ask' : 't_' + m.talk.topic;
  if (v.busAt != null && (v.busHere || (v.busAt - v.t >= 0 && v.busAt - v.t < 40))) return v.busSeats === 1 ? 'bus1' : 'bus';
  if (together && m.bite) return 'myBite';
  if (together && ui.arrive && Date.now() - ui.arrive.at < 90000) return ui.arrive.who === 'partner' ? 'arrive' : 'back';
  if (together && v.zone.table && v.zone.table.some((x) => x.full && x.hot)) return 'coffee';
  if (ch === 'radio') return ['dorm', 'roof'].includes(m.zone) ? 'baseRadio' : 'outRadio';
  if (together && !v.isDay && m.zone === 'dorm') return 'night';
  if (together && v.isDay && +clock(v.t).slice(0, 2) < 8) return 'morning';
  return together ? 'idle' : null;
}
const has = (v, k) => v.me.bag.some((i) => i.kind === k);
function goalsOf(v, ui) {
  const m = v.me, inside = m.zone === 'dorm';
  // 먼저 떠난 쪽: 할 일은 하나뿐이다
  if (m.dead) {
    const pn = NAMES[v.role === 'ren' ? 'akechi' : 'ren'];
    const main = m.body && m.body.tied ? `${j(NAMES[m.body.tied], '에게')} 끌려다닌다 — 타이 풀기` : m.body ? '몸을 어디에 세울지 고르기 — 달려들지 않게 버티기' : m.ghost ? `${j(pn, '의')} 곁에 남아 지켜보기` : '지켜보기';
    return { main, list: [{ t: main, d: m.ghost ? '불빛·두드림·잡음으로 하루 세 번 닿을 수 있다' : '말은 신음으로만 나간다', done: false }], bite: [] };
  }
  if (v.zone.door) ui.door = v.zone.door.locked;
  const doorItem = { t: '옥상 문 잠그기', d: ui.door === null ? '숙직실 안쪽 걸쇠. 잠가 두면 밤에 안전하다' : ui.door ? '잠겨 있다(마지막으로 봤을 때)' : '열려 있다(마지막으로 봤을 때)', done: ui.door === true };
  const radioItem = { t: '무전기 고치기', d: '고장 난 무전기 + 배터리. 떨어져 있어도 숙직실 수신기와 말이 닿는다', done: v.radio || has(v, 'radio'), opt: true };
  const bite = m.bite ? [
    { t: '경과 확인', d: '진단 키트(숙직실 구호함)로 진행성인지 본다', done: m.bite.known },
    { t: '억제제 맞기', d: '진행성이면 필요하다. 한 번에 이틀을 버틴다', done: m.bite.suppressed },
    { t: '말할지 정하기', d: '먼저 알리기 · 상처 보여 주기 · 소매 내리기 — 정하는 건 나', opt: true },
  ] : null;
  // 첫날 밤
  if (v.day === 1 || (v.day === 2 && clockMin(v.t) < 6 * 60)) {
    const lights = v.t >= v.cfg.lights;
    const mine = v.role === 'ren' ? { t: '배수관 뒤 확인하기', d: '오는 길에 본 것 — 처마 외벽', done: m.pipe, opt: true }
      : { t: '22:15 방송 끝까지 듣기', d: '숙직실 수신기(또는 고친 무전기) 앞에서 자리를 지킨다', done: m.listened, opt: true };
    const list = [
      mine,
      { t: '숙직실에 들어가기', d: v.checkpointOpen ? `검문대에서 검사를 받으면 들어갈 수 있다 · 마감 ${clock(v.closeAt || 150)}` : '검문이 닫혔다 — 안에서 옥상 문을 열어 주거나 열쇠로', done: inside || m.passed },
      doorItem, radioItem,
      { t: '이송 명단에 서명', d: '이송 차량에 필요(3일째 첫 차 · 5일째 마지막 차) · 되돌릴 수 없다', done: m.signed, opt: true },
      { t: '불침번 정하기', d: '01:00 소등 후 한 명은 쉬고, 한 명은 망보기. 안전하면 아침까지 넘길 수 있다', done: lights && m.task && (m.task.kind === 'watch' || m.task.kind === 'rest') },
      { t: '아침 06:00까지 버티기', d: '아침마다 물 1 · 식량 1이 든다', done: false },
    ];
    let main;
    if (v.role === 'akechi' && !m.listened && v.t < CFG.BCAST_EARLY + 1) main = '22:15 방송 듣기 — 숙직실 수신기';
    else if (v.role === 'ren' && !m.pipe && !inside && v.t < 30) main = '배수관 뒤 확인 · 숙직실에 들어가기';
    else if (!inside && !lights) main = v.checkpointOpen ? '숙직실에 들어가기 — 검문대에서 검사' : '숙직실에 들어가기 — 옥상 문으로';
    else if (inside && ui.door === false) main = '옥상 문 잠그기';
    else if (!lights) main = '밤 준비 — 물자 · 무전기 · 이송 접수';
    else main = '아침까지 — 한 명은 쉬고 한 명은 망보기';
    return { main, list, bite };
  }
  // 둘째 날부터
  const cm = clockMin(v.t);
  const st = v.stock;
  const short = st ? Math.max(0, 2 - st.water) + Math.max(0, 2 - st.food) : null;
  const door = v.zone.door || m.lastDoor;
  const doorPct = door ? Math.round((door.broken ? 0 : door.hp / door.max) * 100) : null;
  const dayItems = v.day === 2 ? [
    { t: v.isDay ? '조용한 낮 — 지금 모아 둔다' : '조용한 낮은 끝났다', d: '오늘 낮엔 거리에 좀비가 나오지 않는다. 밤부터 문을 긁는다', done: !v.isDay },
    { t: '창 막기 — 판자 2', d: '숙직실 거점 정비. 막아 두면 밤에 처마 쪽 긁는 소리가 들어오지 않는다 · 판자는 상점가 · 옥상', done: !!(v.base && v.base.boards) },
  ] : v.day >= 3 && v.t < v.busAt ? [
    { t: v.day >= (v.cfg.days || 5) - 1 ? '마지막 밤 — 옥상 문 덧대기' : '밤이 거칠어진다 — 옥상 문 덧대기', d: `판자 하나에 +40 · 버틸 힘 ${doorPct == null ? '모름' : doorPct + '%'}`, done: doorPct != null && doorPct >= 75 },
  ] : [];
  const list = [
    ...dayItems,
    { t: '내일 아침 물자', d: st ? `숙직실 비축 물 ${st.water} · 식량 ${st.food} — 둘이 물 2 · 식량 2 필요` : '숙직실에 있을 때 비축분이 보인다. 가방에 든 것도 아침에 쓴다', done: st ? short === 0 : false },
    { t: '상점가 다녀오기', d: '검문대 남쪽 · 큰길(빠름) / 뒷골목(느림) · 가방 5칸', opt: true },
    { t: '길 살피기', d: '옥상에서는 두 길 모두, 검문대에서는 큰길만 · 낮에만', done: !!rv(m.scouted, 'alley'), opt: true },
    { t: '18:00 전에 숙직실로', d: '검문은 17:00에 닫힌다. 그 뒤엔 옥상 문으로', done: inside && cm >= 17 * 60 },
    doorItem, radioItem,
  ];
  if (v.t < v.busAt) list.push({ t: `${v.busLast ? '5일째' : '3일째'} 05:00 ${v.busLast ? '마지막' : '첫'} 이송 차량`, d: `검문대 앞 · 이송증 필요 · ${v.busSeats === 1 ? '자리는 하나뿐' : '둘 다 탈 수 있다'} · 재검사가 있다`, done: m.boarded, opt: true });
  list.push({ t: `버틴 날: ${v.day}일째`, d: '한 사람을 잃어도 판은 이어진다. 둘 다 쓰러지면 끝난다' });
  let main;
  if (v.busHere) main = '이송 차량 — 탈지, 보낼지';
  else if (v.t < v.busAt && v.busAt - v.t < 120 && m.signed) main = '05:00 이송 차량 — 검문대 앞';
  else if (!v.isDay) main = inside ? '밤을 넘기기 — 문 잠그고 쉬기' : '밤이다 — 숙직실로';
  else if (!inside && cm >= 16.5 * 60) main = '해 지기 전에 숙직실로';
  else if (v.quiet && !(v.base && v.base.boards) && short === 0) main = '조용한 낮 — 판자 2로 창 막기';
  else if (v.day >= 3 && !v.isDay && doorPct != null && doorPct < 50 && inside) main = `문이 약하다 — 판자로 덧대기 (${doorPct}%)`;
  else if (short === null) main = v.quiet ? '조용한 낮 — 상점가에서 모으기' : '물자 구하기 — 상점가(검문대 남쪽)';
  else if (short > 0) main = `내일 아침 몫 — 물 ${Math.min(2, st.water)}/2 · 식량 ${Math.min(2, st.food)}/2`;
  else main = '오늘은 버틸 만하다 — 쉬거나 더 모으거나';
  return { main, list, bite };
}
function hbtn(b) {
  if (b.move) return `<button class="btn sm" data-hmove="${b.move}">${esc(b.l)}</button>`;
  if (b.sheet) return `<button class="btn sm" data-sheet="${b.sheet}">${esc(b.l)}</button>`;
  return `<button class="btn sm${b.risk ? ' risk' : ' inv'}" data-cmd='${esc(JSON.stringify(b.cmd))}'>${esc(b.l)}</button>`;
}
function hintOf(v) {
  const m = v.me, z = v.zone.id, p = v.partner, btns = [];
  const go = (to) => { const ex = v.zone.exits.find((e) => e.to === to); return ex && !ex.why ? { l: `${zname(to)}(${DIRS[z][to]})로`, move: to } : null; };
  const push = (b) => { if (b && btns.length < 3) btns.push(b); };
  const lights = v.t >= v.cfg.lights;
  const floor = v.zone.floor[0];
  // 물림이 최우선
  if (m.bite && !m.bite.suppressed && (!m.bite.known || m.bite.prog)) {
    const kit = m.bag.find((i) => i.kind === 'kit'), sup = m.bag.find((i) => i.kind === 'suppressant');
    if (sup) push({ l: '억제제 맞기', cmd: { type: 'use', item: sup.id } });
    if (kit && !m.bite.known) push({ l: '진단 키트 쓰기', cmd: { type: 'use', item: kit.id } });
    if (z === 'dorm' && !sup) push({ l: '구호함 보기', sheet: 'bag' });
    return { text: m.bite.known ? '진행성이다. 억제제가 있어야 멈춘다 — 숙직실 구호함.' : '물렸다. 경과는 진단 키트로 확인할 수 있고, 억제제는 확인 전에도 맞을 수 있다.', btns };
  }
  if (v.bcast && !m.listened) {
    push({ l: '방송 끝까지 듣기', cmd: { type: 'listen' } });
    return { text: `수신기에서 방송이 나온다. 끝까지 들으려면 ${secs(CFG.LISTEN)}초 동안 자리를 지켜야 한다. 자리를 뜨면 놓친다.`, btns };
  }
  if (v.role === 'akechi' && !m.listened && v.t < CFG.BCAST_EARLY) {
    const left = `22:15까지 ${Math.max(0, Math.ceil(CFG.BCAST_EARLY - v.t))}분`;
    if (z === 'eaves') push(go('checkpoint'));
    if (z === 'checkpoint' && !m.passed && v.checkpointOpen) push({ l: '검사 받기', cmd: { type: 'inspect' } });
    if (z === 'checkpoint' && m.passed) push(go('dorm'));
    if (z === 'dorm') return { text: `곧 수신기 방송이 나온다(${left}). 안내 뒤에 실무 교신이 붙는다.`, btns };
    return { text: `22:15 방송을 끝까지 들으라고 했다. 숙직실 수신기까지 가야 한다(${left}).`, btns };
  }
  if (v.role === 'ren' && !m.pipe && z === 'eaves' && v.t < 60) {
    push({ l: '배수관 뒤 확인', cmd: { type: 'pipe' } });
    push(go('checkpoint'));
    return { text: '오는 길에 본 그 배수관이다. 들어가기 전에 확인할 수 있다.', btns };
  }
  if (has(v, 'radio_broken') && has(v, 'battery')) { const r = m.bag.find((i) => i.kind === 'radio_broken'); return { text: '무전기와 배터리가 다 있다. 고치면 떨어져서도 말이 닿는다.', btns: [{ l: '무전기 고치기', cmd: { type: 'use', item: r.id } }] }; }
  if (floor) push({ l: `${iname(floor.kind)} 줍기`, cmd: { type: 'pick', item: floor.id } });
  if (v.t >= 470) {
    const cm = clockMin(v.t), out = z !== 'dorm';
    const home = () => { if (z === 'pharmacy' || z === 'residential') push(go('market')); else if (z === 'school') push(go('pump')); else if (z === 'worksite') push(go('checkpoint')); else if (z === 'market') push({ l: '검문대로 돌아가기', sheet: 'route' }); else if (z === 'checkpoint') { push(go('dorm') || go('eaves')); } else if (z === 'eaves') { push(go('roof')); push(go('checkpoint')); } else if (z === 'roof') push(go('dorm')); };
    if (v.busHere && z === 'checkpoint') { if (has(v, 'pass')) push({ l: '차에 타기', cmd: { type: 'board' }, risk: true }); return { text: has(v, 'pass') ? '이송 차량이 와 있다. 05:15에 떠난다. 타면 여기서 끝이고, 재검사에서 상처가 보이면 탈 수 없다.' : '이송 차량이 와 있다. 이송증이 없으면 탈 수 없다.', btns }; }
    if (v.t < v.busAt && v.busAt - v.t < 60 && has(v, 'pass')) { if (z !== 'checkpoint') { push(go('checkpoint')); push(go('eaves')); push(go('roof')); } return { text: '05:00에 검문대 앞으로 이송 차량이 온다. 탈지, 보낼지.', btns }; }
    if (out && !v.isDay) { home(); return { text: '밤이다. 바깥에서는 조금만 소리가 나도 몰려온다. 숙직실로 돌아가자.', btns }; }
    if (out && cm >= 16.5 * 60) { home(); return { text: cm < 17 * 60 && v.checkpointOpen ? '곧 검문이 닫힌다(17:00). 해는 18:00에 진다.' : '검문이 닫혔다. 해 지기 전에 옥상 문으로 돌아가자.', btns }; }
    if (z === 'pump') {
      const jug = m.bag.find((i) => i.kind === 'jug');
      if (!jug) { push({ l: '돌아가기', sheet: 'route' }); return { text: '물통이 없다. 숙직실 구호함에 빈 물통이 있다.', btns }; }
      if (jug.left < 3) push({ l: '반만 채우기', cmd: { type: 'fill', amount: 'half' } });
      if (jug.left < v.cfg.jugCap) push({ l: '가득 채우기', cmd: { type: 'fill', amount: 'full' } });
      push({ l: '돌아가기', sheet: 'route' });
      const sc = m.scouted, crowd = ['main', 'alley'].filter((k) => rv(sc, k) === 'crowd').map((k) => ROUTE_TEXT[k]);
      return { text: `물통 ${jug.left}/${v.cfg.jugCap}. 반이면 가볍게 빨리, 가득이면 무거워져 느리고 싸울 수 없다(함께 들면 괜찮다).${crowd.length ? ` 마지막으로 알기로 ${crowd.join('·')}에 무리.` : ''} 숨겨 두고 빈손으로 갈 수도 있다.`, btns };
    }
    if (z === 'pharmacy') {
      const ready = (m.brew || []).filter((b) => b.ok);
      if (ready.length) push({ l: '조제대', sheet: 'act' });
      push({ l: '약국 뒤지기', cmd: { type: 'search' } });
      push(go('market'));
      return { text: ready.length ? `조제대에서 만들 수 있다: ${ready.map((b) => iname(b.id)).join(' · ')}.` : '시약·주사기·알코올을 모으면 조제대에서 약을 만들 수 있다.', btns };
    }
    if (z === 'market') {
      const full = m.load >= v.cfg.cap;
      if (!full) push({ l: '상점가 뒤지기', cmd: { type: 'search' } });
      push({ l: '돌아가기', sheet: 'route' });
      return { text: full ? `가방이 꽉 찼다(${m.load}/${v.cfg.cap}). 돌아가자.` : `가방 ${m.load}/${v.cfg.cap}. 뒤질수록 더 나오지만 소리가 쌓인다.`, btns };
    }
    if (z === 'roof' && v.isDay && !rv(m.scouted, 'alley')) { push({ l: '길 살피기', cmd: { type: 'scout' } }); push(go('eaves')); return { text: '옥상에서는 큰길과 뒷골목이 둘 다 내려다보인다.', btns }; }
    if (z === 'checkpoint' && v.isDay) {
      if (!rv(m.scouted, 'main')) push({ l: '큰길 살피기', cmd: { type: 'scout' } });
      push({ l: '시내로 (상점가·급수소)', sheet: 'route' });
      if (!m.passed && v.checkpointOpen) push({ l: '검사 받기', cmd: { type: 'inspect' } }); else push(go('dorm'));
      const sc = m.scouted;
      return { text: `남쪽으로 나가면 상점가와 급수소다.${rv(sc, 'main') ? ` 큰길은 ${rv(sc, 'main') === 'crowd' ? '무리가 몰려 있다' : '조용하다'}(${clock(rvt(sc, 'main'))} 기준).` : ''}${!m.passed && v.checkpointOpen ? ' 숙직실로 들어가려면 다시 검사를 받아야 한다.' : ''}`, btns };
    }
    if (z === 'dorm') {
      const st = v.stock;
      if (!v.isDay) { push({ l: '쉬기', cmd: { type: 'rest' } }); push({ l: '망보기', cmd: { type: 'watch' } }); return { text: `밤이다. 문을 잠그고 쉬자.${st ? ` 비축: 물 ${st.water} · 식량 ${st.food}.` : ''}`, btns }; }
      if (v.checkpointOpen) push(go('checkpoint')); else push(go('roof'));
      if (v.zone.box && v.zone.box.length) push({ l: v.zone.box.some((i) => i.kind === 'jug') ? '구호함(빈 물통)' : '구호함 보기', sheet: 'bag' });
      return { text: st ? `비축: 물 ${st.water} · 식량 ${st.food}. 내일 아침 둘이 물 2 · 식량 2가 필요하다.${v.checkpointOpen ? '' : ' 검문은 07:00에 연다.'}` : '숙직실.', btns };
    }
    if (z === 'eaves') { push(go('checkpoint')); push(go('roof')); return { text: '검문대를 지나 남쪽으로 가면 상점가다.', btns }; }
  }
  if (z === 'eaves') {
    if (m.searched === 0) push({ l: '처마 밑 뒤지기', cmd: { type: 'search' } });
    if (v.checkpointOpen) { push(go('checkpoint')); return { text: v.t < 5 ? '처음이라면: 남쪽 검문대에서 검사를 받으면 숙직실에 들어갈 수 있다. 그 전에 주변을 뒤져 봐도 된다.' : '검문대(S)에서 검사를 받으면 안으로 들어갈 수 있다.', btns }; }
    push(go('roof'));
    if (p.rel === 'glass' && p.zone) push({ l: '창 두드리기', cmd: { type: 'knock' } });
    return { text: '검문이 닫혔다. 안에서 옥상 문을 열어 주거나, 옥상 열쇠가 있어야 들어갈 수 있다.', btns };
  }
  if (z === 'checkpoint') {
    if (v.checkpointOpen && !m.passed) { push({ l: '검사 받기', cmd: { type: 'inspect' } }); return { text: '검사원에게 소매를 걷어 보이면 숙직실로 들어갈 수 있다.', btns }; }
    if (v.checkpointOpen && m.passed && !m.signed && !v.regOpen) { push(go('dorm')); return { text: '통과했다. 이송 접수는 22:20부터 받는다.', btns }; }
    if (v.checkpointOpen && m.passed && !m.signed) { push(go('dorm')); push({ l: '명단에 서명', cmd: { type: 'sign' }, risk: true }); return { text: '통과했다. 숙직실(E)로 들어가거나, 이송 명단에 서명할 수 있다(되돌릴 수 없음).', btns }; }
    push(go('dorm')); push(go('eaves'));
    return { text: v.checkpointOpen ? '숙직실(E)로 들어가자.' : '검문이 닫혔다.', btns };
  }
  if (z === 'dorm') {
    if (v.zone.door && !v.zone.door.locked && !lights) push({ l: '옥상 문 잠그기', cmd: { type: 'lock' } });
    if (lights) { push({ l: '망보기', cmd: { type: 'watch' } }); push({ l: '쉬기', cmd: { type: 'rest' } }); return { text: '소등했다. 한 명은 쉬고 한 명은 망을 보면 잠이 깊어진다.', btns }; }
    if (v.zone.box && v.zone.box.length) push({ l: '구호함 보기', sheet: 'bag' });
    const out = !(p.rel === 'same' && p.zone) && !(v.me.lost && v.me.lost.who === p.role);
    return { text: out ? `${NAMES[p.role]}는 아직 밖이다. 창 너머라면 손짓하거나 창틀에 물건을 둘 수 있다. 구호함에는 진단 키트·억제제·붕대·담요가 있다.` : '구호함에 진단 키트·억제제·붕대·담요가 있다. 옥상 문은 안쪽 걸쇠로 잠근다.', btns };
  }
  if (z === 'roof') {
    if (m.searched === 0) push({ l: '옥상 뒤지기', cmd: { type: 'search' } });
    const key = has(v, 'key');
    if (key && v.zone.door.locked) push({ l: '옥상 문 열기', cmd: { type: 'unlock' } });
    push(go('dorm')); push(go('eaves'));
    return { text: v.zone.door.locked ? (key ? '열쇠로 옥상 문을 열 수 있다.' : '옥상 문은 잠겨 있다. 안에서 열어 주거나 열쇠가 있어야 한다.') : '옥상 문이 열려 있다. 숙직실(E)로 내려갈 수 있다.', btns };
  }
  return null;
}

// ── UI ────────────────────────────────────────────────────
const ui = {
  host: null, role: 'ren', page: {}, pick: {}, line: {}, dpick: {}, dline: {}, markZone: null, hints: store0('saebyeok-hints') !== 'off', door: null, sheet: null, sel: null, tagsHtml: '', lastLogShown: 0, prev: {},
  start(host, role) {
    this.host = host; this.role = role;
    $('#lobby').hidden = true; $('#game').hidden = false;
    $('#tabs').hidden = !host.local;
    document.body.classList.toggle('tut', !!host.tutorial);
    document.body.classList.add('ingame'); try { if (localStorage.getItem('saebyeok-hs-seen')) document.body.classList.add('hs-seen'); } catch { /* */ }
    document.body.classList.toggle('scene-big', store.get('saebyeok-scene2') === 'big');
    this.paneKey = null; this.tab = this.tab || 'chat';
    $('#coach').hidden = !host.tutorial;
    this.refresh();
    if (!this.loop) {
      this.loop = setInterval(() => { this.host.tick(); this.refresh(); }, 200);
      const frame = (now) => { this.paint(now); requestAnimationFrame(frame); };
      requestAnimationFrame(frame);
    }
  },
  send(cmd) {
    const r = this.host.send(this.role, cmd);
    if (r && !r.ok) toast(ERRS[r.err] || '할 수 없다.');
    if (navigator.vibrate && cmd.type !== 'typing') try { navigator.vibrate(8); } catch { /* */ }
    this.refresh(true);
    return r;
  },
  view() { return this.host ? this.host.view(this.role) : null; },
  paint(now) {
    const v = this.view(); if (!v) return;
    const cv = $('#scene');
    const tags = draw(cv, v, now);
    // 장면은 띠 모양으로 잘라 보여 준다(object-fit: cover). 이름표 위치도 같이 맞춘다
    const cw = cv.clientWidth, chh = cv.clientHeight, sc = Math.max(cw / W, chh / H);
    const ox = (cw - W * sc) / 2, oy = (chh - H * sc) / 2;
    const html = tags.map((t) => `<span class="tag${t.small ? ' sm' : ''}" style="left:${Math.round(ox + t.x * sc)}px;top:${Math.round(Math.max(18, oy + t.y * sc))}px">${esc(NAMES[t.role])}${t.typing ? ' …' : ''}</span>`).join('');
    if (html !== this.tagsHtml) { $('#tags').innerHTML = html; this.tagsHtml = html; }
    // 장면 직접 누르기 — 누를 수 있는 곳을 그림 위에 깐다
    const spots = hotspotsFor(v);
    const map = (r) => { if (r.pin) { const pw = 52, y0 = Math.max(0, oy + r.y * sc), y1 = Math.min(chh, oy + (r.y + r.h) * sc); return { x: r.pin === 'l' ? 0 : cw - pw, y: Math.round(y0), w: pw, h: Math.round(y1 - y0) }; } const x0 = Math.max(0, ox + r.x * sc), y0 = Math.max(0, oy + r.y * sc), x1 = Math.min(cw, ox + (r.x + r.w) * sc), y1 = Math.min(chh, oy + (r.y + r.h) * sc); return { x: Math.round(x0), y: Math.round(y0), w: Math.max(0, Math.round(x1 - x0)), h: Math.max(0, Math.round(y1 - y0)) }; };
    const hh = hotspotsHtml(spots, map, esc, cw);
    if (hh !== this.hotsHtml) {
      const el = $('#hots');
      if (el) {
        el.innerHTML = hh;
      }
      this.hotsHtml = hh;
    }
  },
  set(id, html) { if (this.prev[id] !== html) { const el = document.getElementById(id); if (el) el.innerHTML = html; this.prev[id] = html; } },
  refresh() {
    const h = this.host; if (!h) return;
    const v = this.view();
    if (h instanceof RemoteHost) {
      if (!v) {
        const st = h.status === 'replaced' ? '다른 기기에서 이 역할로 접속했다.' : h.lobby ? `방 코드 <b>${esc(h.code)}</b> · 상대를 기다리는 중 (${h.lobby.ren ? '렌 ✓' : '렌 …'} / ${h.lobby.akechi ? '아케치 ✓' : '아케치 …'})` : '연결 중…';
        this.set('pane', `<li class="cn2"><p>${st}</p><p class="dim">친구에게 이 주소를 보내세요:<br><span class="code">${esc(location.origin + location.pathname + '#' + h.code)}</span></p></li>`);
        return;
      }
    }
    if (!v) return;
    MS_NOW = (v.msMin || msPerMin(v.t)) / (v.speed || 1);
    this.renderTabs(v);
    $('#bDev').hidden = !(v.dev && !this.host.local);
    this.renderBand(v);
    this.renderMe(v);
    this.renderMap(v);
    this.renderLoc(v);
    this.renderPane(v);
    this.renderStage(v);
    this.cues(v);
    this.renderPrompt(v);
    this.renderQuick(v);
    this.renderTask(v);
    this.renderNoise(v);
    this.renderChips(v);
    if (v.phase === 'play' && !this.host.tutorial) { this.unl = this.unl || {}; const ur = (this.unl[v.role] = this.unl[v.role] || {}); for (const [k, u] of Object.entries(UNLOCK)) { if (ur[k] === undefined) ur[k] = u.when(v); else if (!ur[k] && u.when(v)) { ur[k] = true; toast(u.msg, 4500); } } }
    this.renderStreak(v);
    this.renderSurv(v);
    this.renderOverlook(v);
    this.renderTips(v);
    this.renderInput(v);
    if (this.sheet) this.renderSheet(v);
    $('#prologue').hidden = v.phase !== 'prologue' && v.phase !== 'morning';
    if (v.phase === 'prologue') this.renderPrologue(v);
    if (v.phase === 'morning') this.renderMorning(v);
    $('#result').hidden = v.phase !== 'result';
    if (v.phase === 'result') this.renderResult(v);
    if (this.host.tutorial) this.renderCoach();
    $('#pausebar').hidden = !v.paused || v.pauseReason === 'tutorial';
    if (v.paused) this.set('pausebar', v.pauseReason === 'disconnect' ? '상대 연결이 끊겨 시간이 멈췄다. 돌아오면 이어진다.' : v.pauseReason === 'away' ? '화면을 벗어나 시간이 멈췄다.' : '시간 정지 (시험 도구)');
  },
  renderCoach() {
    const h = this.host, st = h.cur, n = STEPS.length;
    const btns = st.last ? '<div class="row"><button class="btn inv" data-act="home">처음 화면으로</button><button class="btn" data-act="restart">다시 연습</button></div>'
      : (st.info ? '<div class="row"><button class="btn inv" data-act="coachNext">다음</button></div>' : '<p class="cdo">▶ 직접 해 보자</p>') + (st.ch < CHAPTERS.length - 1 ? '<button class="cskip" data-act="coachSkip">이 장 건너뛰기 ▸</button>' : '');
    const C = CHAPTERS[st.ch || 0] || CHAPTERS[0];
    this.set('coach', `<div class="ch2" data-ch="${esc(C.code)}" data-chname="${esc(C.name)}" data-chsub="${esc(C.sub)}" data-sp="${esc(st.sp || 'info')}" data-wait="${st.wait ? 1 : ''}" data-tip="${esc(st.tip || '')}"><span class="cstep">${h.step + 1}/${n}</span><b>${esc(st.title || '')}</b></div><p>${esc(st.text)}</p>${st.tip ? `<p class="ctip">${esc(st.tip)}</p>` : ''}${btns}`);
    // 장면 이름표는 자주 다시 그려진다 — 매번 표시를 다시 단다
    if (this.coachTarget !== st.target) { document.querySelectorAll('.coach-target').forEach((el) => el.classList.remove('coach-target')); this.coachTarget = st.target; }
    if (st.target) { const el = $(st.target); if (el && !el.classList.contains('coach-target')) el.classList.add('coach-target'); }
  },
  renderTabs(v) {
    if (!this.host.local) return;
    const urgent = (r) => { const x = this.host.view(r); return (x.zone.zombie && x.zone.zombie.st === 'warn') || x.tug || (x.me.task && x.me.task.blockedBy && !(x.me.penTurn && x.me.penTurn.mine)) || (x.me.penTurn && !x.me.penTurn.mine); };
    this.set('tabs', ['ren', 'akechi'].map((r) => `<button class="tab${r === this.role ? ' on' : ''}" data-role="${r}">${NAMES[r]}${urgent(r) && r !== this.role ? ' <b class="bang">!</b>' : ''}</button>`).join('') +
      `<button class="tab dev" data-sheet="dev">도구</button>`);
    void v;
  },
  // ── 맨 위 흐르는 띠: 며칠째 · 구역 · 시각 · 마감 ──
  renderBand(v) {
    const cm = clockMin(v.t);
    const until = (h) => { let d = h * 60 - cm; if (d <= 0) d += 1440; return d; };
    let dl;
    if (v.lastScene) dl = `마지막 장면 ${dur(v.lastScene.left)}`;
    else if (v.busHere) dl = `차 출발 05:20 · ${dur(until(5 + CFG.BUS_WAIT / 60))}`;
    else if (v.t < v.busAt && v.busAt - v.t <= 180) dl = `이송 차량 05:00 · ${dur(v.busAt - v.t)}`;
    else if (v.day === 1 && v.checkpointOpen) dl = `검문 마감 ${dur((v.closeAt || 150) - v.t)}`;
    else if (v.isDay) dl = cm < 17 * 60 && v.checkpointOpen ? `검문 마감 ${dur(until(17))}` : `해 질 녘 ${dur(until(18))}`;
    else dl = `아침까지 ${dur(until(6))}`;
    // 전광판은 안내 방송·수신기 방송이 들어올 때만 잠깐 켠다
    const pa = [...v.log].reverse().find((e) => e.k === 'pa' || (e.k === 'radio' && /^(bcast|broadcast|nSos)/.test(e.key)));
    const bkey = v.role + ':' + (pa ? pa.id : 0);
    if (this.bandKey === undefined || this.bandRole !== v.role) { this.bandKey = bkey; this.bandRole = v.role; }
    else if (pa && this.bandKey !== bkey) { this.bandKey = bkey; this.bandUntil = Date.now() + 15000; }
    const showBand = Date.now() < (this.bandUntil || 0);
    $('#band').hidden = !showBand;
    if (showBand && pa) { const part = `${fmt(pa.key, pa.a, v.role)} ■ `; this.set('bandText', `<span>${esc(part.repeat(3))}</span><span aria-hidden="true">${esc(part.repeat(3))}</span>`); }
    this.set('locClock', `${v.day}일 ${clock(v.t)}<span class="dl"> · ${esc(dl)}</span>`);
  },
  avatar(role, extra = '') {
    const src = AVATARS[role];
    return `<span class="av${extra}">${src ? `<img src="${esc(src)}" alt="">` : esc((NAMES[role] || '?').slice(0, 1))}</span>`;
  },
  stName(k, m) { return k === 'bitten' && m && m.bite && m.bite.part ? `물림(${PART_TEXT[m.bite.part]})` : STATUS_TEXT[k]; },
  tags(list, max = 9) {
    const shown = list.slice(0, max);
    return shown.map((k) => `<span class="st${['bleed', 'bitten', 'fever', 'tremor', 'down'].includes(k) ? ' bad' : ''}">${esc(STATUS_TEXT[k])}</span>`).join('') + (list.length > max ? `<span class="st">+${list.length - max}</span>` : '');
  },
  // ── 생존자 줄: 얼굴 · 이름 · 상태 꼬리표 · 막대 ──
  renderMe(v) {
    const m = v.me;
    const bar = (ic, cls, val, label) => `<span class="mini" title="${label} ${val}">${icon(ic, 11)}<span class="bar b-${cls}"><i style="width:${Math.max(0, Math.min(100, val))}%"></i></span></span>`;
    void bar;
    const BAD = ['bleed', 'bitten', 'fever', 'tremor', 'down'];
    const worst = m.status.find((k) => BAD.includes(k)) || m.status[0];
    const tag = m.ghost ? '곁에 남음' : m.body ? '좀비가 된 몸' : m.turned ? '감염 전환' : worst ? this.stName(worst, m) : m.cold >= 60 ? '추움' : m.cold >= 35 ? '서늘함' : '이상 없음';
    const warn = m.turned || (worst && BAD.includes(worst)) || m.hp < 35 || m.cold >= 60;
    const h = (x) => Math.max(2, Math.round(Math.max(0, Math.min(100, x)) / 10));
    $('#me').classList.toggle('warn', !!warn);
    this.set('me', `<span class="mb" aria-hidden="true"><i style="height:${h(m.hp)}px"></i><i style="height:${h(m.stamina)}px"></i><i class="c" style="height:${h(m.cold)}px"></i></span><span class="pl4">${esc(NAMES[m.role])} · <b>${esc(tag)}</b></span>`);
  },
  statusHtml(v) {
    const m = v.me, p = v.partner;
    const row = (ic, cls, label, val) => `<div class="srow"><span class="tile t-${cls}">${icon(ic, 18)}</span><div class="sbody"><div class="sl"><span>${label}</span><b>${val}<small>/100</small></b></div><span class="bar b-${cls}"><i style="width:${Math.max(0, Math.min(100, val))}%"></i></span></div></div>`;
    const extra = [];
    if (m.bite && m.bite.next) extra.push(`다음 악화 ${clock(m.bite.next)}`);
    if (m.amp && m.amp.ok) extra.push(`골든타임 ${goldLeft(m.amp.left)}`);
    if (m.passed) extra.push('출입 띠');
    if (m.signed) extra.push('이송 접수');
    if (v.radio) extra.push('무전 연결');
    const sts = m.status.map((k) => `<div class="sd"><span class="st${['bleed', 'bitten', 'fever', 'tremor', 'down'].includes(k) ? ' bad' : ''}">${esc(this.stName(k, m))}</span><span>${esc(STATUS_DESC[k])}</span></div>`).join('');
    const me = `<div class="card me"><div class="ch">${this.avatar(m.role)}<div class="cn"><b>${esc(NAMES[m.role])}</b><span class="cs">가방 ${m.load}/${v.cfg.cap}${extra.length ? ' · ' + esc(extra.join(' · ')) : ''}</span></div></div>
      ${row('heart', 'hp', '체력', m.hp)}${row('bolt', 'st', '기력', m.stamina)}${row('snow', 'cold', '추위', m.cold)}
      ${sts ? `<div class="sds">${sts}</div>` : '<p class="dim" style="margin:0">이상 없음</p>'}
      <div class="spec"><b>특기</b><span>${esc(SPECIALTY[m.role])}</span></div></div>`;
    const seen = !!p.zone;
    const where = p.rel === 'same' && seen ? '곁에 있다' : p.rel === 'glass' && seen ? '창 너머' : `보이지 않는다 · 마지막: ${zname(p.lastSeen.zone)} ${clock(p.lastSeen.t)}`;
    const pt = `<div class="card${seen ? '' : ' far'}"><div class="ch">${this.avatar(p.role)}<div class="cn"><b>${esc(NAMES[p.role])}</b><span class="cs">${esc(where)}</span></div></div>
      ${seen && p.status && p.status.length ? `<div class="sts">${this.tags(p.status)}</div>` : ''}</div>`;
    return `<div class="cards">${me}${pt}</div>`;
  },
  renderMap(v) {
    const pos = { roof: '1 / 4', eaves: '1 / 2', dorm: '3 / 4', checkpoint: '1 / 3', worksite: '3 / 4', market: '1 / 2', pharmacy: '2 / 3', pump: '3 / 4', residential: '1 / 2', school: '3 / 4' };
    const rowOf = { roof: 1, eaves: 2, dorm: 2, checkpoint: 3, worksite: 3, market: 4, pharmacy: 4, pump: 4, residential: 5, school: 5 };
    const cells = Object.keys(pos).map((z) => `<i class="mc${v.me.zone === z ? ' here' : ''}${v.partner.zone === z ? ' pt' : ''}" style="grid-column:${pos[z]};grid-row:${rowOf[z]}"></i>`).join('');
    this.set('mini', cells);
  },
  // ── 위치 패널: 제목 띠 + 도트 장면 + 묘사 + 목표 ──
  renderLoc(v) {
    this.set('locTitle', esc(ZONE_TEXT[v.zone.id].name));
    {
      const z = v.zone.zombie, P2 = v.partner, pn = NAMES[P2.role];
      let bt, bc = '';
      if (z && z.st === 'warn') { bt = `경고 · ${secs(z.left)}초 안에 대응`; bc = 'danger'; }
      else if (P2.turned) bt = `${pn}였던 것`;
      else if (P2.rel === 'same' && P2.zone) bt = `곁에 · ${pn}`;
      else if (P2.rel === 'glass' && P2.zone) bt = `창 너머 · ${pn}`;
      else if (v.channel === 'radio') bt = `무전 · ${pn}`;
      else bt = '혼자';
      const el = $('#stageBadge'); if (el.className !== bc) el.className = bc;
      this.set('stageBadge', `${bc ? '' : '<span class="wd"></span>'}${esc(bt)}`);
      this.snowOn = !!(ZONES_OUT[v.zone.id]);
    }
    this.set('locDesc', bold(ZONE_TEXT[v.zone.id].look));
    const g = goalsOf(v, this);
    this.hintNow = this.hints && !this.host.tutorial ? hintOf(v) : null;
    const w = witness(v);
    // 마지막 한 몫: 화면을 멈추지 않고 목표 줄 자리에서 바로 고른다
    const ra = !w && (v.rationAsk || []).find((x) => !x.mine);
    $('#goalbar').classList.toggle('alert', !!(w || ra));
    const raHtml = ra ? (() => {
      const wd = ra.kind === 'water' ? '물' : '식량', eat = ra.kind === 'water' ? '마신다' : '먹는다', pn = NAMES[v.partner.role];
      const c = (val, label, cls) => `<button class="btn sm${cls}" data-cmd='${esc(JSON.stringify({ type: 'ration', kind: ra.kind, v: val }))}'>${esc(label)}</button>`;
      return `<span class="wt">마지막 ${wd} 한 몫 · 08시까지<span class="dim" style="font-weight:400">${esc(pn)}: ${ra.partnerPicked ? '골랐다' : '고르는 중'}</span></span>${c('take', `내가 ${eat}`, ' inv')}${c('give', '양보', '')}`;
    })() : '';
    const escH = v.me.escaped ? `<span class="wt">봉쇄선 밖 · ${v.me.escaped === 'tunnel' ? '지하 터널' : '구조 헬기'}로 나왔다<span class="dim" style="font-weight:400">${esc(NAMES[v.partner.role])}${v.partner.dead ? '는 돌아오지 못했다' : '의 소식을 기다린다'}</span></span>` : '';
    if (escH) $('#goalbar').classList.add('alert');
    this.set('goalbar', escH ? escH : w ? witnessHtml(w) : ra ? raHtml : `<button class="gbtn" data-sheet="goals"><span class="gk">목표</span><span class="gt">${esc(g.main)}</span><span class="gm">▸</span></button>`);
  },
  // ── 채팅 | 기록 | 주변 ──
  // 대화와 기록을 한 줄기로: 말은 말풍선, 일어난 일은 서술 줄
  splitLog(v) {
    const chat = [], log = [];
    for (const e of v.log) { chat.push(e); if (!isChatEntry(e)) log.push(e); }
    return { chat, log };
  },
  renderSeg(v, parts) {
    const tab = this.tab || 'chat';
    const last = (arr) => (arr.length ? arr[arr.length - 1].id : 0);
    const key = v.role;
    this.seen = this.seen || {};
    const seen = this.seen[key] || (this.seen[key] = { chat: 0, log: 0 });
    seen[tab === 'near' ? 'near' : tab] = last(tab === 'chat' ? parts.chat : []);
    const unread = (arr, k) => arr.filter((e) => e.id > (seen[k] || 0) && !(e.a && e.a.who === v.role && k === 'chat')).length;
    const nc = tab === 'chat' ? 0 : unread(parts.chat, 'chat');
    const nl = tab === 'log' ? 0 : unread(parts.log, 'log');
    const z = v.zone.zombie;
    const nearAlert = this.sheet !== 'near' && ((v.rationAsk || []).some((x) => !x.mine) || (z && z.st !== 'idle' && z.st !== 'dormant') || (v.partner.rel === 'same' && v.partner.task && v.partner.task.interruptible));
    const b = (n) => (n ? `<b>${n > 99 ? '99+' : n}</b>` : '');
    void nl;
    const nn = this.nearCount || 0;
    { const bn = $('#bNear'); const badge = nearAlert || (z && z.st === 'warn') ? '<b class="al">!</b>' : nn ? `<b>${nn}</b>` : ''; const t = `${icon('eye', 17)}<span class="tl">주변</span>${badge}`; if (bn && this.bnKey !== t) { bn.innerHTML = t; this.bnKey = t; } if (bn) bn.classList.toggle('alert', !!(nearAlert || (z && z.st === 'warn'))); }
    this.set('seg', `<button role="tab" data-tab="chat" aria-selected="${tab === 'chat'}">대화 · 기록${b(nc)}</button><button role="tab" data-tab="near" aria-selected="${tab === 'near'}">주변${nearAlert ? '<b class="al">!</b>' : nn ? `<span class="cnt">${nn}</span>` : ''}</button>`);
  },
  renderPane(v) {
    const parts = this.splitLog(v);
    this.renderSeg(v, parts);
    this.tab = 'chat';
    this.nearCount = (this.nearHtml(v).match(/<li class="nc/g) || []).length;
    const tab = this.tab || 'chat';
    const el = $('#pane');
    el.className = 'pane-' + tab;
    let html, key;
    if (tab === 'chat') {
      key = 'c:' + v.role + ':' + (parts.chat.length ? parts.chat[parts.chat.length - 1].id : 0);
      if (this.paneKey === key) return;
      html = this.chatHtml(v, parts.chat.slice(-140)) || `<li class="empty">아직 나눈 말이 없다.</li>`;
    } else if (tab === 'log') {
      key = 'l:' + v.role + ':' + (parts.log.length ? parts.log[parts.log.length - 1].id : 0);
      if (this.paneKey === key) return;
      html = this.logHtml(v, parts.log.slice(-120));
    } else {
      html = this.nearHtml(v);
      key = 'n:' + html;
      if (this.paneKey === key) return;
    }
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80 || this.paneTab !== tab + v.role;
    el.innerHTML = html;
    this.paneKey = key;
    if (tab !== 'near' && nearBottom) el.scrollTop = el.scrollHeight;
    if (tab === 'near' && this.paneTab !== tab + v.role) el.scrollTop = 0;
    this.paneTab = tab + v.role;
  },
  chatHtml(v, list) {
    const out = [];
    // 대화 피드에서는 군더더기 기록을 뺀다(전체 기록은 일지에 그대로 남는다)
    const SKIP = /^(statusOff|noiseHint\.)/;
    let lastNr = null; // 같은 문장이 이어지면 한 줄로 묶고 ×N
    for (let i = 0; i < list.length; i++) {
      const e = list[i], who = e.a && e.a.who, t = clock(e.t);
      if (SKIP.test(e.key)) continue;
      const head = (w, extra = '') => `<div class="ch3"><b>${esc(w === v.role ? NAMES[w] : NAMES[w] || '')}</b><time>${t}</time>${extra}</div>`;
      const row = (w, body, cls = '', extra = '') => `<li class="cm${w === v.role ? ' me' : ''}${cls}">${this.avatar(w)}<div>${head(w, extra)}<p>${body}</p></div></li>`;
      if (e.key.startsWith('emote.')) {
        // 바로 뒤에 같은 사람의 대사가 오면 대사 옆 괄호로 붙인다
        const nx = list[i + 1];
        const txt = e.a.text;
        if (nx && nx.key === 'say' && nx.a.who === who && nx.t - e.t < 0.5) { out.push(row(who, `${esc(nx.a.text)} <i class="paren">(${esc(txt)})</i>`)); i++; continue; }
        out.push(row(who, `<i class="paren">(${esc(txt)})</i>`, ' act', e.key === 'emote.glass' ? '<span class="tg">창 너머</span>' : ''));
        continue;
      }
      if (e.key === 'sc') {
        if (who) out.push(row(who, esc(sceneLine(e.a)), ' scn'));
        else out.push(`<li class="cn2 scn"><p>${esc(sceneLine(e.a))}</p><time>${t}</time></li>`);
        continue;
      }
      if (e.key === 'replayLine') { out.push(row(who, esc(garble(e.a.text, e.id, 34)), ' radio rec', '<span class="tg">녹음</span>')); continue; }
      if (e.key === 'scPick') { out.push(`<li class="cn2 scp"><p>${esc(NAMES[who])} — ${esc(SCENE_TEXT[e.a.sc].opts[e.a.opt])}</p></li>`); continue; }
      if (e.key === 'say') { out.push(row(who, esc(e.a.text))); continue; }
      if (e.key === 'signal') { out.push(row(who, esc(SIGNAL_TEXT[e.a.which]), '', '<span class="tg">손짓</span>')); continue; }
      if (e.key === 'sayRadio' || e.key === 'signalRadio') {
        const raw = e.key === 'sayRadio' ? e.a.text : SIGNAL_TEXT[e.a.which];
        out.push(row(who, esc(who === v.role ? raw : garble(raw, e.id)), ' radio', '<span class="tg">무전</span>'));
        continue;
      }
      if (e.key === 'sayGlass.self') { out.push(row(who, `${esc(e.a.text)}<span class="note">유리 너머라 들리지 않았을 것이다</span>`, ' muted')); continue; }
      if (e.key.startsWith('moan.')) {
        if (e.key === 'moan.same' || e.key === 'moan.self') out.push(`<li class="cm zom">${this.avatar(who, ' z')}<div><div class="ch3"><b>좀비(${esc(NAMES[who])})</b><time>${t}</time></div><p>${esc(e.a.text)}</p></div></li>`);
        else out.push(`<li class="cn2"><p>${esc(fmt(e.key, e.a, v.role))}</p><time>${t}</time></li>`);
        continue;
      }
      const txt = fmt(e.key, e.a, v.role);
      if (lastNr && lastNr.txt === txt && lastNr.idx === out.length - 1) {
        lastNr.n++;
        out[lastNr.idx] = `<li class="nr k-${e.k}"><p>${esc(txt)} <span class="rep">×${lastNr.n}</span></p><time>${t}</time></li>`;
        continue;
      }
      out.push(`<li class="nr k-${e.k}"><p>${esc(txt)}</p><time>${t}</time></li>`);
      lastNr = { txt, idx: out.length - 1, n: 1 };
    }
    return out.join('');
  },
  logHtml(v, list) {
    const COMBAT = /^(graze|bite|lungeMiss|zDown|zHit|push|fight|crowd|death|turn|zWarn|zAppear|zEnterDorm)\./;
    return list.map((e) => {
      let mark = '·', cls = '';
      if (COMBAT.test(e.key) || e.key === 'zWarn.self') { mark = icon('sword', 12); cls = ' cb'; }
      else if (e.key === 'statusOn' || e.key === 'statusSeen') { mark = '+'; cls = ' sOn'; }
      else if (e.key === 'statusOff') { mark = '−'; cls = ' sOff'; }
      else if (e.k === 'pa') { mark = '■'; cls = ' pa'; }
      else if (e.k === 'radio') { mark = icon('radio', 12); cls = ' rd'; }
      else if (e.k === 'hear') { mark = '♪'; cls = ' hr'; }
      const extra = e.key === 'enter.self' && e.a.zone ? `<span class="lk2">${bold(ZONE_TEXT[e.a.zone].look)}</span>` : '';
      return `<li class="lg${cls}"><time>${v.day > 1 || e.t >= 120 ? clock(e.t) : clock(e.t)}</time><span class="mk2">${mark}</span><p>${esc(fmt(e.key, e.a, v.role))}${extra}</p></li>`;
    }).join('');
  },
  // 주변: 이 구역의 사람·좀비·물건과 할 수 있는 일
  nearHtml(v) {
    const m = v.me, P2 = v.partner, z = v.zone.zombie, zid = v.zone.id;
    const btn = (label, attr, cls = '') => `<button class="btn sm${cls}" ${attr}>${esc(label)}</button>`;
    const cmd = (label, c, cls = '') => btn(label, `data-cmd='${esc(JSON.stringify(typeof c === 'string' ? { type: c } : c))}'`, cls);
    const card = (title, sub, body, btns, cls = '', av = '') => `<li class="nc${cls}">${av}<div class="nb"><div class="nt"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>${body || ''}${btns.length ? `<div class="row wrap">${btns.join('')}</div>` : ''}</div></li>`;
    const out = [];
    const recCard = () => card(v.rec.dorm ? '숙직실 수신기' : '수신기', `${esc(NAMES[v.rec.from])}의 목소리가 녹음되어 있다 · ${clock(v.rec.t)}`, '', [cmd('다시 듣기', 'replay')], ' thing rec');
    if (v.rec && P2.rel !== 'same') out.push(recCard());
    // 지금 할 일
    const g = goalsOf(v, this), h = this.hintNow;
    const gb = [];
    if (h) for (const b of h.btns) if (!b.move && b.sheet !== 'route') gb.push(hbtn(b));
    if (busWindow(v)) { const Lg = ledger(v); gb.push(btn(`05:00 차 · 탄다 ${Lg.canRide ? '가능' : '불가'} / 남는다 아침 ${Lg.mornings}번`, 'data-sheet="goals"')); }
    out.push(card('지금 할 일', '', `<p>${esc(g.main)}</p>${h && h.text ? `<p class="dim">${esc(h.text)}</p>` : ''}`, gb, ' ngoal'));
    out.push(card(esc(ZONE_TEXT[zid].name), '이 구역', `<p class="dim"></p>`, [btn('주변 탐색', 'data-act="search"', ' inv')], ' zone'));
    // 좀비
    if (z) {
      const st = z.st === 'dormant' ? '웅크려 있다 — 아직 움직이지 않는다' : z.st === 'warn' ? `달려든다 — ${secs(z.left)}초` : z.st === 'stun' ? `비틀거린다 · ${secs(z.left)}초` : z.st === 'approach' ? `다가온다 · ${secs(z.left)}초` : '서성인다';
      const bs = [];
      const mine = z.of && z.of === P2.role; // 상대였던 몸
      if (mine && z.tame) {
        // 묶인 좀비: 입마개를 쓰고 손목이 묶여, 내가 옮기면 따라온다
        const tb = [];
        if (z.tiedTo === m.role) tb.push(cmd('타이 끊기', 'untie', ' risk'));
        out.push(card(`${esc(NAMES[z.of])} <span class="tg">묶인 좀비</span>`, '', `<p class="dim">입마개 · 손목 묶임 · ${z.tiedTo === m.role ? '따라온다' : '묶여 있다'}</p>`, tb, ' tame', this.avatar(z.of)));
      } else {
      if (mine && !z.muzzled && m.canMuzzle && z.st === 'stun') bs.push(cmd('입마개 씌우기', 'muzzle', ' inv'));
      if (mine && !z.tiedTo && m.hasTies && (z.muzzled || z.st === 'stun')) bs.push(cmd('손목 묶기', 'tie', ' inv'));
      if (m.mobile && !m.heavy && z.st !== 'stun') bs.push(cmd('밀어내기', 'push'));
      if (m.mobile && !m.heavy) bs.push(cmd(`맞서기${z.weapon ? `(${iname(z.weapon)})` : ''} · ${oddsWord(z.odds)}`, 'fight', z.odds < 0.5 ? ' risk' : ' inv'));
      bs.push(btn('물러나기', 'data-sheet="map"'));
      out.push(card(esc(zlabel(z)), esc(st), `${z.of ? `<p class="dim">${esc(NAMES[z.of])}였던 것.${z.muzzled ? ' 입마개를 쓰고 있다.' : ''}${mine && !z.muzzled && z.st !== 'stun' && m.canMuzzle ? ' 밀어내 비틀거릴 때 입마개를 씌울 수 있다.' : ''}</p>` : ''}${(z.maxHp || 1) > 1 ? `<p class="dim">${z.ty === 'horde' ? '세 번' : '두 번'} 쓰러뜨려야 한다${z.hp < z.maxHp ? ` — ${z.hp}번 남았다` : ''}.</p>` : ''}`, bs, ' zom' + (z.st === 'warn' ? ' warn' : ''), `<span class="av z">${icon('person', 18)}</span>`));
      }
    }
    // 상대
    if (P2.turned) { /* 좀비 카드로 대신 */ }
    else if (P2.rel === 'same' && P2.zone) {
      const obs = [];
      if (P2.asleep) obs.push(PARTNER_TEXT.asleep);
      if (P2.tired) obs.push(PARTNER_TEXT.tired);
      if (P2.blood) obs.push(PARTNER_TEXT.blood);
      if (P2.task && !P2.asleep) obs.push(TASK_TEXT[P2.task.kind] + ' 중');
      const bs = [btn('말 걸기', 'data-act="focusSay"'), btn('건네기', 'data-sheet="bag"')];
      if (!v.offer) {
        if (v.have.food || (zid === 'dorm' && v.stock && v.stock.food)) bs.push(cmd('통조림 밀어 주기', { type: 'offer', kind: 'meal', style: 'push' }), cmd('두 몫으로 나누기', { type: 'offer', kind: 'meal', style: 'split' }));
        if (m.bag.some((i) => i.kind === 'bandage')) bs.push(cmd('붕대 감아 주기', { type: 'offer', kind: 'care' }));
        bs.push(cmd('어깨 빌려주기', { type: 'offer', kind: 'lean' }));
      }
      const pt = P2.task;
      if (pt && pt.interruptible) bs.push(cmd(pt.kind === 'sign' ? '종이 누르기' : pt.kind === 'move' || pt.kind === 'lastChoice' ? '붙잡기' : '손 얹기', 'block', pt.kind === 'lastChoice' ? ' risk' : ' inv'));
      if (P2.helpable && !(m.task && m.task.kind === 'help')) bs.push(cmd('거들기', 'help'));
      if (P2.takeable) bs.push(cmd('대신 맡기', 'takeOver'));
      if (P2.heavy) bs.push(cmd(P2.carriedByMe ? '그만 들기' : '함께 들기', 'carryWith', P2.carriedByMe ? '' : ' inv'));
      if (pt && pt.kind === 'amputate' && pt.aid) {
        if (!pt.aid.hand) bs.push(cmd('손 잡기', { type: 'aid', kind: 'hand' }, ' inv'));
        if (!pt.aid.mouth) bs.push(cmd('입 막기', { type: 'aid', kind: 'mouth' }, ' inv'));
      }
      if (P2.down || P2.legLost || m.supporting) bs.push(cmd(m.supporting ? '부축 그만' : P2.legLost ? '부축해 이동' : '부축하기', 'support'));
      out.push(card(esc(NAMES[P2.role]), '곁에 있다', `${P2.status && P2.status.length ? `<div class="sts">${this.tags(P2.status)}</div>` : ''}${obs.length ? `<p>${esc(obs.join(' · '))}</p>` : ''}`, bs, '', this.avatar(P2.role)));
    } else if (P2.rel === 'glass' && P2.zone) {
      out.push(card(esc(NAMES[P2.role]), '창 너머', '', [btn('손짓', 'data-act="sigs"'), cmd('창 두드리기', 'knock'), cmd('두 번', { type: 'knock', n: 2 }), btn('창틀', 'data-sheet="bag"')], '', this.avatar(P2.role)));
    } else if (!(m.lost && m.lost.who === P2.role)) {
      const bs = [cmd(`${NAMES[P2.role]} 부르기`, 'shout')];
      out.push(card(esc(NAMES[P2.role]), `보이지 않는다 · 마지막 ${esc(zname(P2.lastSeen.zone))} ${clock(P2.lastSeen.t)}`, v.radio ? '<p class="dim">무전은 닿는다.</p>' : '', bs, ' far', this.avatar(P2.role)));
    }
    if (v.rec && P2.rel === 'same') out.push(recCard());
    if (zid === 'dorm' && v.under && v.under.knows && v.under.open) { const T2 = v.me.tunnel, ok = T2 && T2.lit && T2.water && T2.food; out.push(card('보일러실 계단 · 지하 통로', `상점가 · 급수소로 바로 이어진다${T2 ? ` · 끝까지 가면 봉쇄선 밖(탈출) — ${ok ? '준비됨' : '불빛 · 물 · 먹을 것을 가방에'}` : ''}`, '', [btn('지하로', 'data-sheet="route"'), ...(ok ? [cmd('터널 끝까지 · 탈출', 'tunnel')] : [])], ' thing')); }
    // 이 구역의 물건
    const T = (title, sub, bs) => out.push(card(esc(title), sub ? esc(sub) : '', '', bs, ' thing'));
    if (v.zone.frost) T('창의 서리 글씨', `「${v.zone.frost.text}」 · ${v.zone.frost.mine ? '내가 쓴 것' : '유리 너머에서 쓴 것'} · ${Math.ceil(v.zone.frost.left)}분 뒤 녹는다`, []);
    if (v.zone.carvings && v.zone.carvings.length) T(zid === 'dorm' ? '벽의 새김' : '배수관 옆 새김', v.zone.carvings.slice(-3).map((c) => `「${c.text}」 ${c.day}일째 ${NAMES[c.by]}`).join(' · '), []);
    if (zid === 'pharmacy') T('조제대', (m.brew || []).some((b) => b.ok) ? '만들 수 있는 약이 있다' : '재료가 모자라다', [btn('조제대 보기', 'data-sheet="act"', ' inv')]);
    if (zid === 'eaves') { if (!m.pipe) T('배수관', '', [cmd('뒤를 확인', 'pipe')]); T('숙직실 창', '', [cmd('두드리기', 'knock'), cmd('두 번 두드리기', { type: 'knock', n: 2 }), btn('창틀 보기', 'data-sheet="bag"')]); }
    if (zid === 'checkpoint') {
      const bs = [];
      if (v.checkpointOpen && !m.passed) bs.push(cmd('검사 받기', 'inspect', ' inv'));
      if (v.checkpointOpen && m.passed && !m.signed && v.regOpen) bs.push(cmd('명단에 서명', 'sign'));
      if (v.busHere) bs.push(cmd('차에 타기', 'board', ' inv'));
      T('검사원', v.checkpointOpen ? (m.passed ? '통과했다' : '소매를 걷어 보이면 들여보내 준다') : '셔터가 내려가 있다', bs);
      if (v.isDay) T('큰길', '', [cmd('살피기', 'scout')]);
    }
    if (v.stranger) out.push(card(v.stranger.man ? '창밖의 관리인' : '창밖의 낯선 사람', v.stranger.man ? '물려 있다 · 물을 청한다' : '', '', [btn('창틀에 물 두기', 'data-sheet="bag"'), ...(v.stranger.man && zid === 'dorm' ? [cmd('옥상 문 열어 들이기', 'letIn', ' dim')] : [])], ' zom'));
    for (const x of v.rationAsk || []) {
      const w = x.kind === 'water' ? '물' : '식량', eat = x.kind === 'water' ? '마신다' : '먹는다', pn = NAMES[P2.role];
      const st = `${x.mine ? (x.mine === 'take' ? `내가 ${eat}고 했다` : '양보하겠다고 했다') : '08시까지 안 고르면 내가 ' + eat} · ${esc(pn)}: ${x.partnerPicked ? '골랐다' : '고르는 중'}`;
      out.push(card(`마지막 ${w} 한 몫`, st, '', [cmd(`내가 ${eat}`, { type: 'ration', kind: x.kind, v: 'take' }, x.mine === 'take' ? ' inv' : ''), cmd(`${j(pn, '에게')} 양보`, { type: 'ration', kind: x.kind, v: 'give' }, x.mine === 'give' ? ' inv' : '')], ' zom'));
    }
    if (v.sos) out.push(card('수신기의 구조 요청', '', '', [cmd('응답하기', 'answerSos', ' inv')], ' zom'));
    if (zid === 'dorm' && v.me.night) {
      const nt = v.me.night, pt = v.partner, canTalk = pt.rel === 'same' && pt.zone === 'dorm' && !pt.dead && !pt.asleep && !v.me.asleep && !nt.talked;
      T('수신기 · 밤', nt.scans < nt.scanMax ? `주파수 돌리기 ${nt.scans}/${nt.scanMax} — 내일 길 · 남겨진 물자 · 잡음` : '오늘 밤은 더 잡히는 게 없다', nt.scans < nt.scanMax ? [cmd('주파수 돌리기', 'scan')] : []);
      if (canTalk) { const TN = { leblanc: '돌아가면', before: '봉쇄 전', tomorrow: '내일', fear: '무서운 것', lean: '말없이 기대기' }; T('밤 이야기', '하룻밤 한 번 — 꺼내는 건 나, 대답은 둘의 몫', Object.entries(TN).map(([k, l]) => cmd(l, { type: 'talk', topic: k }))); }
    }
    if (zid === 'dorm' && v.me.craft && v.me.craft.some((c) => c.ok)) T('작업대', '낮에 주운 재료로 만든다', v.me.craft.filter((c) => c.ok).map((c) => cmd(CRAFT_LABEL[c.id] || c.id, { type: 'craft', id: c.id })));
    if (v.me.heli && !v.me.heli.landed) T('구조 헬기 · 새벽 3시 옥상', `조명탄 ${v.me.heli.flare ? '있음' : '없음'} · 옥상 열쇠 ${v.me.heli.key ? '있음' : '없음'} — 둘 다 있어야 내려앉는다`, []);
    if (v.me.heli && v.me.heli.landed && zid === 'roof') T('헬기가 내려앉았다', '곧 떠난다', [cmd('헬기에 오른다', 'heliBoard')]);
    if (v.me.raid && !v.me.raid.done && NIGHT_SPOT_TEXT[zid]) { const sp = NIGHT_SPOT_TEXT[zid]; T(`${sp.name} · 밤에만`, v.me.raid.lit ? sp.desc : '불빛이 있어야 들어간다', v.me.raid.lit && !v.me.raid.z ? [cmd('뒤지기', 'raid')] : []); }
    if (zid === 'dorm' && v.role === 'ren') T('전기포트', v.me.coffeeReady ? '물 1 · 커피 가루 1 → 두 잔' : '커피 가루가 없다', [cmd('커피를 내린다', 'coffee')]);
    if (zid === 'dorm' && v.zone.table && v.zone.table.length) {
      const tb = v.zone.table, full = tb.filter((x) => x.full), hot = tb.filter((x) => x.hot).length;
      const sub = full.length ? (hot ? `머그 ${tb.length} · ${full.length}잔 · 김이 난다` : `머그 ${tb.length} · ${full.length}잔 · 식었다`) : `빈 머그 ${tb.length}`;
      const one = full[0];
      T('탁자', sub, one ? [cmd('여기서 마신다', { type: 'mug', item: one.id, a: 'drink' }), cmd('보온병에 옮긴다', { type: 'mug', item: one.id, a: 'pour' })] : []);
    }
    if (zid === 'dorm' && unlocked(v, 'build')) {
      const rows = Object.entries(BUILD_TEXT).map(([id, b]) => {
        const need = v.buildNeed[id].need;
        const ok = Object.entries(need).every(([k, n]) => (v.have[k] || 0) >= n);
        const needTxt = Object.entries(need).map(([k, n]) => `${iname(k)} ${Math.min(v.have[k] || 0, n)}/${n}`).join(' · ');
        return `<div class="brow${v.base[id] ? ' done' : ''}"><div><b>${esc(b.name)}</b><span>${esc(b.good)}</span><span class="dim">${v.base[id] ? '갖췄다' : `${esc(needTxt)} · 대가: ${esc(b.bad)}`}</span></div>${v.base[id] ? '<i>✓</i>' : `<button class="btn sm${ok ? ' inv' : ''}" data-cmd='${esc(JSON.stringify({ type: 'build', id }))}'${ok ? '' : ' disabled'}>만들기</button>`}</div>`;
      }).join('');
      const nb = Object.values(v.base).filter(Boolean).length;
      out.push(`<li class="nc thing fold"><button class="foldh" data-act="baseFold"><b>거점 정비</b><span>${nb}/5 갖춤</span><span class="gm">${this.baseOpen ? '▴' : '▾'}</span></button>${this.baseOpen ? `<div class="blist">${rows}</div>` : ''}</li>`);
      T('구호함', `${(v.zone.box || []).length}개 들어 있다`, [btn('열기', 'data-sheet="bag"')]);
      if (v.bcast && !m.listened) T('수신기', '방송이 나오고 있다', [cmd('끝까지 듣기', 'listen', ' inv')]);
      else T('수신기', '낮게 지직거린다', []);
      { const d = v.zone.door, plank = m.bag.some((i) => i.kind === 'plank');
        const sub = d.broken ? '부서졌다 · 걸쇠가 걸리지 않는다' : `${d.locked ? '잠겨 있다' : '열려 있다'} · 버틸 힘 ${d.hp}/${d.max}${d.scratching ? ' · 무언가 긁고 있다' : ''}`;
        const bs = d.broken ? [] : [cmd(d.locked ? '열기' : '잠그기', d.locked ? 'unlock' : 'lock')];
        if (!d.broken) bs.push(cmd(m.task && m.task.kind === 'brace' ? '버티는 중' : '몸으로 버티기', 'brace', d.scratching ? ' inv' : ''));
        bs.push(cmd(d.broken ? '판자로 고치기' : '판자 덧대기', 'reinforce', plank ? '' : ' dim'));
        bs.push(cmd('두드리기', 'knock'));
        T('옥상 문', sub, bs); }
      T('침대', '', [cmd('쉬기', 'rest'), cmd('망보기', 'watch')]);
    }
    if (zid === 'roof') {
      const key = m.bag.some((i) => i.kind === 'key');
      T('옥상 문', v.zone.door.locked ? (key ? '잠겨 있다 · 열쇠가 있다' : '잠겨 있다') : '열려 있다', key ? [cmd(v.zone.door.locked ? '열쇠로 열기' : '잠그기', v.zone.door.locked ? 'unlock' : 'lock')] : [cmd('두드리기', 'knock')]);
      if (v.isDay) T('난간', '', [cmd('길 살피기', 'scout')]);
    }
    if (zid === 'market') T('가게들', '', [cmd('뒤지기', 'search', ' inv')]);
    if (zid === 'pump') {
      const jug = m.bag.find((i) => i.kind === 'jug');
      T('펌프', jug ? `물통 ${jug.left}/${v.cfg.jugCap}` : '물통이 있어야 한다', jug ? [cmd('반 채우기', { type: 'fill', amount: 'half' }), cmd('가득 채우기', { type: 'fill', amount: 'full' }, ' inv')] : []);
    }
    if (v.zone.floor.length) T('바닥', v.zone.floor.map((i) => iname(i.kind)).join(', '), [btn('줍기', 'data-sheet="bag"')]);
    return out.join('');
  },
  // 지금 당장 정해야 하는 것(좀비·막힘·붙잡음)만 띄운다
  renderPrompt(v) {
    const m = v.me, z = v.zone.zombie;
    if (!(z && z.st === 'warn')) this.warnMax = {};
    let html = '', danger = false;
    const zs = (z) => (ZONE_TEXT[z] ? ZONE_TEXT[z].short : z);
    const jcmd = (o) => esc(JSON.stringify(o));
    if (m.dead && m.body) {
      // 좀비가 된 몸: 어디로 끌고 갈지, 달려들지 않게 버틸지
      const b = m.body;
      const where = b.tied ? `${esc(j(b.tied, '에게'))} 손목이 묶여 끌려다닌다.${b.muzzled ? ' 입마개 너머로 숨이 샌다.' : ''}` : b.moving ? `${esc(j(zs(b.moving.to), '으로'))} 몸을 끌고 가는 중…` : `${esc(j(zs(b.zone), '에'))} 서 있다.${b.muzzled ? ' 입이 막혀 있다.' : ''}`;
      const moves = b.exits.map((e) => `<button class="btn" data-cmd='${jcmd({ type: 'zmove', to: e.to })}'${e.ok && !b.moving ? '' : ' disabled'}>${esc(j(zs(e.to), '으로'))}</button>`).join('');
      html = `<p><b>좀비가 된 몸.</b> ${where} 말은 신음으로만 나간다.</p>
        <div class="row wrap">${b.tied ? `<button class="btn inv" data-cmd="zuntie"${b.untie != null ? ' disabled' : ''}>${b.untie != null ? `타이 푸는 중… ${Math.ceil(b.untie)}분` : '타이 풀기'}</button>` : moves}${b.moving ? '<button class="btn" data-cmd="zstay">멈춰 서기</button>' : ''}${b.prey && !b.tied ? `<button class="btn inv" data-cmd="zhold"${b.hold > 0 ? '' : ' disabled'}>달려들지 않게 버티기 ${b.hold}/${b.holdMax}</button>` : ''}</div>`;
    } else if (m.dead && m.ghost) {
      // 유령: 손은 닿지 않지만, 불빛·잡음·두드림은 남길 수 있다
      const g = m.ghost, who = NAMES[v.role === 'ren' ? 'akechi' : 'ren'];
      const gb = (k, label) => `<button class="btn" data-cmd='${jcmd({ type: 'ghost', k })}'${g.left > 0 ? '' : ' disabled'}>${label}</button>`;
      html = `<p><b>${esc(j(who, '의'))} 곁에 남았다.</b> 손은 닿지 않는다. 오늘 남길 수 있는 신호 <b>${g.left}/${g.max}</b></p>
        <div class="row wrap">${gb('flicker', '불빛 흔들기')}${gb('knock', '두 번 두드리기')}${gb('static', '잡음 일으키기')}</div>`;
    } else if (m.turned) html = '<p><b>감염 전환.</b> 이제 지켜볼 수 있다. 말은 신음으로만 나간다.</p>';
    else if (v.tug) {
      html = `<p><b>${esc(iname(v.tug.item))}</b>에 두 손이 동시에 닿았다.${v.tug.mine === 'keep' ? ' 놓지 않고 버틴다.' : ''}</p>
        <div class="row"><button class="btn" data-cmd="tugRelease">놓기</button><button class="btn" data-cmd="tugGive">건네기</button><button class="btn inv" data-cmd="tugKeep">계속 쥐기</button></div>`;
    } else if (m.penTurn && !m.penTurn.mine) {
      // 막고 있던 서명의 펜이 내 쪽으로 돌아왔다 — 이제 내가 고른다
      const pn = NAMES[v.partner.role];
      html = `<p><b>${esc(j(pn, '이'))}</b> 펜을 돌려 내 쪽으로 내민다. 말은 없다. <span class="dim">${secs(m.penTurn.left)}초</span></p>
        <div class="row wrap"><button class="btn inv" data-cmd='${jcmd({ type: 'penAnswer', a: 'write' })}'${m.penTurn.canWrite ? '' : ' disabled'}>내 이름부터 쓴다</button><button class="btn" data-cmd='${jcmd({ type: 'penAnswer', a: 'let' })}'>종이에서 손을 뗀다</button><button class="btn" data-cmd='${jcmd({ type: 'penAnswer', a: 'hold' })}'>계속 누른다</button></div>`;
    } else if (m.penTurn && m.penTurn.mine) {
      html = `<p>펜을 ${esc(NAMES[v.partner.role])} 쪽으로 돌려 내밀었다. 이제 ${esc(j(NAMES[v.partner.role], '이'))} 고를 차례다. <span class="dim">${secs(m.penTurn.left)}초</span></p>`;
    } else if (m.task && m.task.blockedBy && m.task.kind === 'sign') {
      const pn = NAMES[v.partner.role];
      html = `<p><b>${esc(j(m.task.blockedBy, '이'))}</b> 종이를 누르고 있다. 펜이 멈춘다.</p><div class="row wrap"><button class="btn" data-cmd="yield">펜을 놓는다</button><button class="btn inv" data-cmd="pull">뿌리친다</button><button class="btn" data-cmd="turnPen">펜을 ${esc(pn)} 쪽으로 돌린다</button></div>`;
    } else if (m.task && m.task.blockedBy) {
      const what = m.task.kind === 'lastChoice' ? '손목을 붙잡고 있다' : m.task.kind === 'sign' ? '종이를 누르고 있다' : m.task.kind === 'move' ? '팔을 붙잡고 있다' : '문을 밀고 있다';
      html = `<p><b>${esc(j(m.task.blockedBy, '이'))}</b> ${what}.</p><div class="row"><button class="btn" data-cmd="yield">놓고 물러나기</button><button class="btn inv" data-cmd="pull">뿌리치기</button></div>`;
    } else if (m.blocking) {
      html = `<p>${esc(NAMES[m.blocking])}를 막고 있다. 시간은 계속 흐른다.</p><div class="row"><button class="btn" data-cmd="release">놓아 주기</button></div>`;
    } else if (v.partner.rel === 'same' && v.partner.task && v.partner.task.kind === 'amputate' && v.partner.task.aid) {
      // 상대가 혼자 자르려 한다 — 곁을 지킬 수 있다
      danger = true;
      const pt = v.partner.task, pn2 = NAMES[v.partner.role];
      const b = [];
      if (!pt.aid.hand) b.push(`<button class="btn inv" data-cmd='${esc(JSON.stringify({ type: 'aid', kind: 'hand' }))}'>손 잡기</button>`);
      if (!pt.aid.mouth) b.push(`<button class="btn inv" data-cmd='${esc(JSON.stringify({ type: 'aid', kind: 'mouth' }))}'>입 막기</button>`);
      if (pt.interruptible) b.push('<button class="btn" data-cmd="block">붙잡기</button>');
      html = `<p><b>${esc(j(pn2, '이'))} 혼자 잘라 내려 한다.</b> ${pt.aid.hand || pt.aid.mouth ? '곁에 있다.' : '곁을 지킬 수 있다.'}</p>${b.length ? `<div class="row">${b.join('')}</div>` : ''}`;
    } else if (v.partner.rel === 'same' && v.partner.task && v.partner.task.kind === 'lastChoice') {
      // 상대가 변하기 전에 마지막을 고르려 한다 — 붙잡을 수 있다
      danger = true;
      const pt = v.partner.task, pn2 = NAMES[v.partner.role];
      html = `<p><b>${esc(j(pn2, '이'))} 말없이 등을 돌렸다.</b> ${pt.interruptible ? '지금이라면 붙잡을 수 있다.' : '손이 닿지 않는다.'}</p>${pt.interruptible ? '<div class="row"><button class="btn risk" data-cmd="block">붙잡기</button></div>' : ''}`;
    } else if (z && z.st === 'warn') {
      danger = true;
      const parts = v.zone.exits.filter((e) => !e.why && !e.far).map((e) => `<button class="btn inv" data-move="${e.to}">${esc(j(ZONE_TEXT[e.to].short, '으로'))}</button>`);
      if (m.mobile && !m.heavy) parts.push(`<button class="btn" data-cmd="push">밀어내기${z.pusher ? `(${esc(iname(z.pusher))})` : ''}</button>`, `<button class="btn${z.odds < 0.5 ? ' risk' : ''}" data-cmd="fight">맞서기${z.weapon ? `(${esc(iname(z.weapon))})` : ''} · ${oddsWord(z.odds)}</button>`);
      if (v.partner.rel === 'same' && m.mobile) parts.push(`<button class="btn" data-cmd="cover">${esc(NAMES[v.partner.role])} 엄호</button>`);
      if (m.task && m.autoGuard) parts.push(`<button class="btn risk" data-cmd="persist">${esc(TASK_TEXT[m.task.kind])} 계속 (위험)</button>`);
      const stance = m.stance === 'cover' ? '앞을 막아섰다 — 대신 노출된다.' : m.stance === 'persist' ? '하던 일을 계속한다 — 노출된다.' : !(m.task && ['fight', 'push', 'retreat', 'move'].includes(m.task.kind)) ? (m.stamina < 30 ? '가만히 있으면 몸을 낮춰 피한다 — 지쳐서 못 피할 수도 있다.' : '가만히 있으면 몸을 낮춰 피한다. 맞서다 밀리면 물릴 수 있다.') : '';
      this.warnMax = this.warnMax || {};
      const wk = z.id || 'z'; if (!this.warnMax[wk] || z.left > this.warnMax[wk]) this.warnMax[wk] = z.left;
      const pct = Math.round(Math.max(0, Math.min(1, z.left / this.warnMax[wk])) * 100);
      html = `<div class="at"><span>${esc(zlabel(z))} 몸을 낮춘다!</span><span class="sec">${secs(z.left)}초</span></div><div class="ab"><i style="width:${pct}%"></i></div><div class="row wrap">${parts.join('')}</div>${stance ? `<p class="dim">${stance}</p>` : ''}`;
    } else if (v.partner.rel === 'same' && v.partner.ampAsk) {
      // 상대가 물린 자리를 내밀며 잘라 달라고 한다
      danger = true;
      const a = v.partner.ampAsk, pn2 = NAMES[v.partner.role], ready = a.blade && a.bind;
      html = `<p><b>${esc(j(pn2, '이'))} ${esc(j(PART_TEXT[a.part], '을'))} 내민다.</b> 잘라 달라고 한다. 골든타임 ${goldLeft(a.left)}.${ready ? '' : ` <span class="dim">${!a.blade ? '쇠톱이나 칼' : '붕대나 천'}이 없다.</span>`}</p><div class="row"><button class="btn risk" data-cmd='${esc(JSON.stringify({ type: 'amputate', who: 'other' }))}'${ready ? '' : ' disabled'}>자른다</button><button class="btn" data-cmd="ampRefuse">못 하겠다</button></div>`;
    } else if (m.amp && m.amp.ok && !(m.task && m.task.kind === 'amputate') && !(v.partner.task && v.partner.task.kind === 'amputate')) {
      // 골든타임: 열이 번지기 전에 잘라 낼 수 있다
      danger = true;
      const a = m.amp, pn2 = NAMES[v.partner.role], near = v.partner.rel === 'same' && v.partner.zone;
      const self = a.blade && a.bind && !a.selfBlocked;
      html = `<p><b>${esc(j(PART_TEXT[a.part], '을'))} 물렸다.</b> 시간이 느려졌다. ${goldLeft(a.left)} 안에 잘라 내면 번지지 않는다.${a.blade && a.bind ? '' : ` <span class="dim">${!a.blade ? '쇠톱이나 칼' : '붕대나 천'}이 있어야 한다.</span>`}</p><div class="row">${a.selfBlocked ? '' : `<button class="btn risk" data-cmd='${esc(JSON.stringify({ type: 'amputate' }))}'${self ? '' : ' disabled'}>직접 자르기</button>`}${near ? (a.asked ? `<button class="btn" data-cmd="ampRefuse">${esc(pn2)}에게 내민 손 거두기</button>` : `<button class="btn inv" data-cmd="askAmputate">${esc(pn2)}에게 맡기기</button>`) : ''}</div>`;
    } else if (v.crowdAsk) {
      const dropTxt = v.crowdAsk.drop ? `${iname(v.crowdAsk.drop)}를 내려놓는다` : '빈손이라 버릴 건 없다';
      html = `<div class="at"><span>큰길의 무리가 따라붙었다!</span><span class="sec">${secs(v.crowdAsk.left)}초</span></div><div class="row wrap"><button class="btn risk" data-cmd='${esc(JSON.stringify({ type: 'crowdChoice', how: 'run' }))}'>그대로 달린다</button><button class="btn inv" data-cmd='${esc(JSON.stringify({ type: 'crowdChoice', how: 'veer' }))}'>짐 내리고 골목으로</button></div><p class="dim">골목: ${esc(dropTxt)} · 8분 더</p>`;
      danger = true;
    } else if (v.scene && v.scene.choice) {
      const S = SCENE_TEXT[v.scene.id], ch = v.scene.choice;
      if (ch.role === v.role) html = `<p class="sct">「${esc(S.title)}」</p><div class="col">${ch.opts.map((o) => `<button class="btn scb" data-cmd='${esc(JSON.stringify({ type: 'sceneChoice', id: o }))}'>${esc(S.opts[o])}</button>`).join('')}</div>`;
      else html = `<div class="pline"><span>「${esc(S.title)}」 · ${esc(j(NAMES[ch.role], '이'))} 고르는 중</span></div>`;
    } else if (this.sheet && witness(v)) {
      html = `<div class="pline">${witnessHtml(witness(v))}</div>`;
    } else if (v.offer && !v.offer.mine) {
      const oc = (label, o2, cls = '') => `<button class="btn${cls}" data-cmd='${esc(JSON.stringify({ type: 'offerReply', ...o2 }))}'>${esc(label)}</button>`;
      if (v.offer.kind === 'meal' && v.offer.style === 'split') html = `<p><b>${esc(NAMES[v.partner.role])}</b>가 통조림을 먼저 두 몫으로 나눠 놓는다. 고르라는 듯이.</p><div class="row">${oc('거절', { yes: false })}${oc('왼쪽 몫', { yes: true, how: 'left' }, ' inv')}${oc('오른쪽 몫', { yes: true, how: 'right' }, ' inv')}</div>`;
      else if (v.offer.kind === 'meal') html = `<p><b>${esc(NAMES[v.partner.role])}</b>가 통조림을 내 쪽으로 밀어 둔다.</p><div class="row wrap">${oc('거절', { yes: false })}${oc('반을 덜어 돌려준다', { yes: true, how: 'half' })}${oc('그대로 받는다', { yes: true, how: 'take' }, ' inv')}</div>`;
      else html = `<p><b>${esc(NAMES[v.partner.role])}</b>가 ${esc(OFFER_TEXT[v.offer.kind])}.${v.offer.kind === 'care' && m.bite ? ' <span class="dim">(감으려면 소매를 걷어야 한다)</span>' : ''}</p><div class="row"><button class="btn" data-cmd='${esc(JSON.stringify({ type: 'offerReply', yes: false }))}'>거절</button><button class="btn inv" data-cmd='${esc(JSON.stringify({ type: 'offerReply', yes: true }))}'>받는다</button></div>`;
    } else if (v.offer && v.offer.mine) {
      html = `<div class="pline"><span>권했다 · ${esc(NAMES[v.partner.role])}의 대답을 기다리는 중</span></div>`;
    } else if (m.skipVote && v.skip) {
      html = `<div class="pline"><span>넘기자고 했다 · ${esc(NAMES[v.partner.role])}를 기다리는 중</span><button class="btn sm" data-cmd="skip">취소</button></div>`;
    }
    $('#prompt').hidden = !html;
    $('#prompt').classList.toggle('danger', danger);
    document.body.classList.toggle('sheet-open', !!this.sheet);
    document.body.classList.toggle('danger', danger);
    document.body.classList.toggle('is-dead', !!v.me.dead);
    this.set('prompt', html);
    // 상대가 넘기자고 하면 확인창
    const vkey = v.skip && v.skip.partnerVote && !m.skipVote ? `${v.role}:${Math.round(v.skip.to)}` : null;
    const showVote = !!vkey && this.voteNo !== vkey;
    $('#vote').hidden = !showVote;
    if (showVote) this.set('vote', `<div class="dlg panel"><h2 class="tbar">다음 일로</h2><p>${esc(NAMES[v.partner.role])}가 ${clock(v.skip.to)}까지 시간을 넘기자고 한다.</p><div class="row"><button class="btn" data-act="voteNo" data-k="${vkey}">아직</button><button class="btn inv" data-cmd="skip">넘어간다</button></div></div>`);
  },
  // ── 무대: 도트 장면 위로 스탠딩과 대사창(코코포리아식) ──
  stageEntries(v) {
    return v.log.filter((e) => /^(say|signal|sayRadio|signalRadio|sayGlass|signalGlass|emote\.|moan\.(self|same))/.test(e.key) || e.key === 'enter.self' || e.key === 'intro.self' || /^n[A-Z]/.test(e.key) || e.key === 'sc' || e.key === 'apronHang' || e.key === 'replayLine');
  },
  renderStage(v) {
    const key = v.role;
    this.dq = this.dq || {};
    const st = this.dq[key] || (this.dq[key] = { last: 0, queue: [], cur: null, at: 0 });
    const list = this.stageEntries(v);
    if (!st.last && list.length) { st.cur = list[list.length - 1]; st.last = st.cur.id; st.at = Date.now(); }
    for (const e of list) if (e.id > st.last) { st.queue.push(e); st.last = e.id; }
    const now = Date.now();
    if (st.queue.length && (!st.cur || now - st.at > 1800 || st.skip)) { st.cur = st.queue.shift(); st.at = now; st.skip = false; }
    const e = st.cur;
    if (!e) { this.set('dlg', ''); $('#dlg').hidden = true; this.set('tachie', ''); return; }
    const who = e.a && e.a.who;
    let name = '', text = '', cls = '', tag = '', tachieWho = null, face = null;
    if (e.key === 'say' || e.key === 'sayRadio') { name = NAMES[who]; text = e.key === 'sayRadio' && who !== v.role ? garble(e.a.text, e.id) : e.a.text; tachieWho = who; face = e.a.face; if (e.key === 'sayRadio') { cls = ' radio'; tag = '무전'; } }
    else if (e.key === 'signal' || e.key === 'signalRadio') { name = NAMES[who]; text = SIGNAL_TEXT[e.a.which]; tachieWho = who; tag = e.key === 'signalRadio' ? '무전' : '손짓'; }
    else if (e.key === 'sayGlass.self') { name = NAMES[who]; text = e.a.text; tachieWho = who; cls = ' muted'; tag = '유리 너머'; }
    else if (e.key === 'sayGlass.glass' || e.key === 'signalGlass') { name = NAMES[who]; text = e.key === 'signalGlass' ? `(손짓) ${SIGNAL_TEXT[e.a.which]}` : '……'; tachieWho = who; cls = ' muted'; tag = '창 너머'; }
    else if (e.key.startsWith('emote.')) { name = ''; text = fmt(e.key, e.a, v.role); cls = ' nar'; }
    else if (e.key.startsWith('moan.')) { name = `좀비(${NAMES[who]})`; text = e.a.text; cls = ' zom'; }
    else if (e.key === 'enter.self' && e.a.zone) { text = ZONE_TEXT[e.a.zone].look.replace(/\*\*/g, ''); cls = ' nar'; }
    else if (e.key === 'intro.self') { text = fmt(e.key, e.a, v.role); cls = ' nar'; }
    else if (e.key === 'sc') { text = sceneLine(e.a); if (who) { name = NAMES[who]; tachieWho = who; } else cls = ' nar'; }
    else if (e.key === 'replayLine') { name = NAMES[who]; text = garble(e.a.text, e.id, 34); tachieWho = who; cls = ' radio'; tag = '녹음'; }
    else if (e.key === 'apronHang') { text = fmt(e.key, e.a, v.role); cls = ' nar'; }
    else if (/^n[A-Z]/.test(e.key)) { text = fmt(e.key, e.a, v.role); cls = /^nSos/.test(e.key) ? ' radio nar' : ' nar'; }
    if (!st.queue.length && now - st.at > 15000) { $('#dlg').hidden = true; this.set('dlg', ''); this.set('tachie', ''); return; }
    const old = '';
    const more = st.queue.length ? `<span class="more">▶ ${st.queue.length}</span>` : '';
    $('#dlg').hidden = false;
    this.set('dlg', `<div class="dbox${cls}${old}">${name ? `<b class="dn">${esc(name)}${tag ? `<i>${esc(tag)}</i>` : ''}</b>` : ''}<p>${esc(text)}</p>${more}</div>`);
    this.set('tachie', tachieWho ? this.tachieHtml(tachieWho, face, tachieWho === v.role) : '');
  },
  // 새 기록을 보고 소리와 화면 반전을 낸다(처음 열 때 지난 기록은 울리지 않는다)
  cues(v) {
    this.cueLast = this.cueLast || {};
    const k = v.role, logs = v.log || [];
    const top = logs.length ? logs[logs.length - 1].id : 0;
    if (this.cueLast[k] == null) { this.cueLast[k] = top; this.phaseSeen = v.phase; return; }
    let snd = null, flash = false;
    for (const e of logs) {
      if (e.id <= this.cueLast[k]) continue;
      const key = e.key;
      if ((key === 'sayRadio' || key === 'signalRadio') && e.a.who !== v.role) snd = snd || 'radio';
      else if (key === 'replayLine' || key === 'bcastTail' || /^nSos/.test(key)) snd = snd || 'radio';
      else if (key.startsWith('knock.')) snd = snd || 'knock';
      else if (key.startsWith('knock2.')) snd = snd || 'knock2';
      else if (key.startsWith('lockDone.') || key.startsWith('unlockDone.')) snd = snd || 'latch';
      else if (key === 'paBusHere' || key === 'paBusHere1') snd = 'engineIn';
      else if (key === 'paBusGone' || key === 'paBusGone1' || key.startsWith('board.')) snd = 'engineOut';
      if (key === 'bite.self' || key.startsWith('turn.')) flash = true;
    }
    this.cueLast[k] = top;
    if (this.phaseSeen !== v.phase) {
      if (v.phase === 'result' && v.result && v.result.end && (v.result.end.reason === 'bus' || v.result.end.reason === 'stay')) { flash = true; snd = 'engineOut'; }
      this.phaseSeen = v.phase;
    }
    if (snd === 'radio') SFX.radio(); else if (snd === 'knock') SFX.knock(); else if (snd === 'knock2') { SFX.knock(); setTimeout(() => SFX.knock(), 260); } else if (snd === 'latch') SFX.latch();
    else if (snd === 'engineIn') SFX.engine(false); else if (snd === 'engineOut') SFX.engine(true);
    const z = v.zone && v.zone.zombie;
    if (z && z.st === 'warn' && v.phase === 'play' && !v.paused) { const now = Date.now(); if (!this.pulseAt || now - this.pulseAt > 1000) { this.pulseAt = now; SFX.pulse(); } }
    if (flash && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      document.documentElement.classList.add('flash');
      clearTimeout(this.flashH); this.flashH = setTimeout(() => document.documentElement.classList.remove('flash'), 180);
    }
    const sb = $('#sndBtn'); if (sb) { const t = SFX.soundOn() ? '소리' : '무음'; if (sb.textContent !== t) { sb.textContent = t; sb.setAttribute('aria-pressed', String(SFX.soundOn())); } }
  },
  tachieHtml(who, face, mine) {
    const T = TACHIE[who] || {};
    const src = (face && T[face]) || T.기본 || AVATARS[who];
    const inner = src ? `<img src="${esc(src)}" alt="">` : `<svg viewBox="0 0 60 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><pattern id="dz" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#fff"/></pattern></defs><circle cx="30" cy="24" r="14" fill="#000" stroke="#fff" stroke-width="2"/><path d="M6 100 C6 60 16 44 30 44 C44 44 54 60 54 100 Z" fill="#000" stroke="#fff" stroke-width="2"/><path d="M8 100 C8 62 18 46 30 46 C42 46 52 62 52 100 Z" fill="url(#dz)" opacity=".5"/></svg>`;
    if (!src) return '';
    void inner;
    return `<div class="tc${mine ? ' mine' : ''}">${inner}</div>`;
  },
  renderQuick(v) {
    const out = [];
    if (this.sigOpen && v.channel !== 'none') for (const [k, t] of Object.entries(SIGNAL_TEXT)) out.push(`<button class="qc sig" data-sig="${k}">${esc(t)}</button>`);
    this.set('quick', out.join(''));
  },
  // 옥상 관측판: 옥상에 있는 쪽만 바깥 네 구역을 내려다본다. 줄을 누르면 그 내용을 상대에게 알린다
  renderTips(v) {
    const wrap = $('#scenewrap'); if (!wrap) return;
    let el = $('#tipHud');
    if (!el) { el = document.createElement('div'); el.id = 'tipHud'; wrap.after(el); }
    const now = Date.now();
    if (this.tipCur && (now - this.tipAt > 30000)) this.tipCur = null;
    const dayN = v.day; if (this.tipDay !== dayN) { this.tipDay = dayN; this.tipN = 0; }
    const busy = (v.zone.streak && !$('#streakCard')?.hidden) || !$('#dlg')?.hidden;
    if (!this.tipCur && !this.host.tutorial && v.phase === 'play' && this.tipN < 2 && !busy) {
      const t = TIPS.find((x) => !tipsSeen.has(x.id) && (() => { try { return x.when(v); } catch { return false; } })());
      if (t) { this.tipCur = t; this.tipAt = now; this.tipN++; markTip(t.id); }
    }
    if (!this.tipCur) { el.hidden = true; return; }
    const html = `<b>TIP</b><span>${esc(this.tipCur.text)}</span><button type="button" data-act="tipClose" aria-label="닫기">×</button>`;
    el.hidden = false;
    if (el.innerHTML !== html) el.innerHTML = html;
  },
  renderOverlook(v) {
    const wrap = $('#scenewrap'); if (!wrap) return;
    let el = $('#overlookHud');
    const ov = v.zone.overlook;
    if (!ov) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement('div'); el.id = 'overlookHud'; wrap.after(el); }
    const pn = NAMES[v.partner.role];
    const ZN = { eaves: '처마', checkpoint: '검문대', market: '상점가', pump: '급수소' };
    const row = (o) => {
      const ak = v.role === 'akechi';
      const zt = o.zombie ? (o.zombie.ty === 'horde' ? '무리' : ak ? `${(ZTYPE_TEXT[o.zombie.ty] || ZTYPE_TEXT.walker).pre}좀비` : o.zombie.st === 'dormant' ? '웅크린 것' : '좀비') : '조용';
      const st = !o.vis ? (o.heard ? '어둠 · 소리' : '어둠') : zt + (o.loot == null ? '' : o.loot ? ' · 남은 것 있음' : ' · 털림');
      const say = !o.vis ? `${ZN[o.zone]} 쪽은 안 보여.${o.heard ? ' 소리는 나.' : ''}` : o.zombie ? `${ZN[o.zone]}에 ${o.zombie.ty === 'horde' ? '무리가' : '하나'} 있어.` : `${ZN[o.zone]}은 조용해.`;
      const cls = !o.vis ? 'dark' : o.zombie ? 'hot' : '';
      return `<button type="button" class="ov ${cls}" data-cmd='${esc(JSON.stringify({ type: 'say', text: say }))}' title="눌러서 알리기"><b>${ZN[o.zone]}</b><span>${st}</span>${o.partner ? `<i>${esc(pn)}</i>` : ''}</button>`;
    };
    const html = `<div class="ovh">옥상 관측 · 눌러서 알리기</div><div class="ovr">${ov.map(row).join('')}</div>`;
    el.hidden = false;
    if (el.innerHTML !== html) el.innerHTML = html;
  },
  // 구역 소음: 장면 위쪽 가운데 칸 게이지. 가득 차면 좀비가 몰려온다
  renderNoise(v) {
    const wrap = $('#scenewrap'); if (!wrap) return;
    let el = $('#noiseHud');
    if (!el) { el = document.createElement('div'); el.id = 'noiseHud'; el.setAttribute('aria-live', 'off'); wrap.appendChild(el); }
    const max = v.zone.noiseMax;
    const door = !max && v.zone.door && v.zone.id === 'dorm' ? v.zone.door : null;
    if ((!max && !door) || v.me.dead) { el.hidden = true; return; }
    const N = 8;
    const f = door ? Math.max(0, Math.min(1, door.hp / door.max)) : Math.max(0, Math.min(1, v.zone.noise / max)), on = Math.round(f * N);
    const lvl = door ? (door.broken || f <= 0.2 ? 'crit' : door.scratching ? 'warn' : '') : f >= 0.85 ? 'crit' : f >= 0.6 ? 'warn' : '';
    const html = `<span class="nl">${door ? (door.broken ? '문 부서짐' : '옥상 문') : '소음'}</span><span class="ns">${Array.from({ length: N }, (_, i) => `<i${i < on ? ' class="on"' : ''}></i>`).join('')}</span>`;
    el.hidden = false;
    if (el.className !== lvl) el.className = lvl;
    if (el.innerHTML !== html) el.innerHTML = html;
    el.title = door ? `옥상 문 버틸 힘 ${door.hp} / ${door.max}` : `소음 ${v.zone.noise} / ${max} — 가득 차면 몰려온다`;
  },
  // 방금 뒤졌다: 한 번 더 욕심낼까, 지금 빠질까 — 장면 위에 뜨는 카드
  renderStreak(v) {
    const wrap = $('#scenewrap'); if (!wrap) return;
    let el = $('#streakCard');
    const t = v.me.task;
    const k = v.zone.streak;
    const show = !this.host.tutorial && k && !v.me.dead && !v.me.asleep && !v.me.carrying && !(t && t.kind !== 'tug') && !(v.zone.zombie && v.zone.zombie.st !== 'dormant');
    if (!show) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement('div'); el.id = 'streakCard'; wrap.appendChild(el); }
    const max = v.zone.noiseMax || 99, now = v.zone.noise, after = now + k.next;
    const pct = (x) => Math.min(100, Math.round((x / max) * 100));
    const risky = after >= max, warn = !risky && pct(after) >= 70;
    const nx = k.n + 1, tierHint = k.deepLeft > 0 ? (nx >= 4 ? '다음엔 귀한 것도' : nx >= 3 ? '다음엔 드문 것도' : '더 깊이 있다') : '';
    const html = `<div class="sk-h">${k.n}번째 뒤짐${tierHint ? ` · <span class="sk-r${nx >= 4 ? ' r3' : nx >= 3 ? ' r2' : ''}">${tierHint}</span>` : ''}</div>
      <div class="sk-g"><span class="now" style="width:${pct(now)}%"></span><span class="add" style="left:${pct(now)}%;width:${Math.max(0, pct(after) - pct(now))}%"></span></div>
      <div class="sk-n">소음 ${pct(now)}% → <b>${pct(after)}%</b>${risky ? ' · 몰려온다!' : warn ? ' · 아슬아슬' : ''}</div>
      <div class="sk-b"><button class="btn sm${risky ? ' risk' : ''}" data-cmd="search">한 번 더 <kbd>S</kbd></button><button class="btn sm inv" data-sheet="map">빠지기</button></div>
      <button class="sk-auto${this.autoSearch ? ' on' : ''}" data-act="autoSearch">${this.autoSearch ? '■' : '□'} 소음 70% 전까지 알아서 이어 뒤지기</button>`;
    // 자동: 다음 뒤짐이 70%를 넘지 않고, 좀비가 없고, 손이 비어 있으면 이어서 뒤진다
    if (this.autoSearch && !t && pct(after) < 70 && (!this.autoAt || Date.now() - this.autoAt > 700)) { this.autoAt = Date.now(); this.send({ type: 'search' }); }
    el.hidden = false;
    el.className = risky ? 'crit' : warn ? 'warn' : '';
    if (el.innerHTML !== html) el.innerHTML = html;
  },
  // 생존 HUD: 며칠째·다음 버스 / 비축(마지막 본 것) / 옥상 문(마지막 본 것) / 소음 / 시간 넘기기
  renderSurv(v) {
    const wrap = $('#scenewrap'); if (!wrap) return;
    let el = $('#survHud');
    if (!el) { el = document.createElement('div'); el.id = 'survHud'; wrap.after(el); }
    if (v.phase !== 'play' || v.me.dead) { el.hidden = true; return; }
    const m = v.me;
    const left = Math.max(0, v.busAt - v.t), hh = Math.floor(left / 60), mm = Math.round(left % 60);
    const surv = v.mode === 'survival';
    const busLeft = v.busHere ? Math.max(0, Math.ceil((v.busAt + CFG.BUS_WAIT - v.t) * (v.msMin || 10000) / 1000)) : 0;
    const bus = surv ? `${v.day}일째${survBest() ? ` · 최고 ${survBest()}` : ''}` : v.busHere ? `떠나기까지 ${Math.floor(busLeft / 60)}:${String(busLeft % 60).padStart(2, '0')}` : hh >= 3 ? `${hh}시간` : hh ? `${hh}시간 ${String(mm).padStart(2, '0')}분` : `${mm}분`;
    const st = m.lastStock;
    const stock = st ? `물${st.water} 식${st.food}<small>${clock(st.t)}</small>` : '<small>못 봄</small>';
    const d = v.zone.door ? { ...v.zone.door, t: v.t, live: true } : m.lastDoor;
    const df = d ? (d.broken ? 0 : d.hp / d.max) : null;
    const door = d ? `${d.broken ? '부서짐' : Math.round(df * 100) + '%'}${d.live ? '' : `<small>${clock(d.t)}</small>`}` : '<small>모름</small>';
    const nmax = v.zone.noiseMax;
    const nf = nmax ? Math.min(1, v.zone.noise / nmax) : null;
    const noise = nf == null ? '<small>—</small>' : Math.round(nf * 100) + '%' + (v.zone.cleared ? '<small>정리됨</small>' : '');
    const cell = (k, val, cls = '') => `<span class="sv${cls}"><i>${k}</i><b>${val}</b></span>`;
    let skip = '';
    if (v.skip) skip = m.skipVote && !v.skip.solo ? `<button class="btn sm" data-cmd="skip" title="취소">기다리는 중 · ${esc(NAMES[v.partner.role])}</button>` : `<button class="btn sm inv" data-cmd="skip">${clock(v.skip.to)}<span class="lg">까지</span> 넘기기${v.skip.partnerVote ? ' ✓' : ''}</button>`;
    const seesBeacon = ['dorm', 'roof', 'checkpoint', 'eaves', 'market', 'pump'].includes(m.zone);
    const bOn = seesBeacon && m.beacon && m.beacon.on;
    const html = `<div class="svr">${cell(surv ? '끝없는 밤' : `D${v.day} · 버스`, bus, !surv && left < 180 && !v.busHere ? ' hot' : '')}${cell('비축', stock)}${cell('옥상 문', door, df != null && df <= 0.4 ? ' hot' : '')}${cell('소음', noise, nf != null && nf >= 0.6 ? ' hot' : '')}${bOn ? cell('비상등', 'ON', ' lit') : ''}</div>${skip ? `<div class="svk">${skip}</div>` : ''}`;
    el.hidden = false;
    if (el.innerHTML !== html) el.innerHTML = html;
  },
  renderChips(v) {
    const form = $('#sayForm'); if (!form) return;
    let el = $('#chips');
    if (!el) { el = document.createElement('div'); el.id = 'chips'; form.before(el); }
    // 누가 방금 들어왔나
    const mz = v.me.zone, pz = v.partner.zone;
    if (this.pz !== undefined && pz === mz && !v.partner.dead) {
      if (this.mz !== mz) this.arrive = { who: 'me', at: Date.now() };
      else if (this.pz !== mz) this.arrive = { who: 'partner', at: Date.now() };
    }
    this.pz = pz; this.mz = mz;
    const ctx = this.host.tutorial ? null : chipCtx(v, this);
    if (!ctx) { el.hidden = true; return; }
    const L = CHIPS[ctx][v.role];
    // 대사 추천은 없앴다 — 속마음 한 줄(나만 보인다)만 남긴다
    const thought = L[0];
    if (!thought) { el.hidden = true; return; }
    const html = `<div class="thought">${esc(thought)}</div>`;
    el.hidden = false;
    if (el.innerHTML !== html) el.innerHTML = html;
  },
  renderTask(v) {
    const t = v.me.task;
    let html = '';
    if (v.me.carrying) html = `<span class="cap">${esc(NAMES[v.me.carrying])}와 물통을 함께 드는 중</span><button class="btn sm" data-cmd="carryWith">손 떼기</button>`;
    else if (t && t.kind === 'help') html = `<span class="cap">${esc(NAMES[v.partner.role])}를 거드는 중</span><button class="btn sm" data-cmd="cancel">그만</button>`;
    else if (t && t.kind !== 'tug') {
      const name = TASK_TEXT[t.kind] + (t.to ? ` → ${zname(t.to)}` : '');
      const state = t.blockedBy ? ' (막힘)' : t.paused ? ' (멈춤)' : '';
      const bar = t.prog !== null ? `<span class="bar"><i style="width:${t.prog * 100}%"></i></span><span class="sec">${secs(t.left)}초</span>` : '';
      html = `<span class="cap">${esc(name)}${state}</span>${bar}<button class="btn sm" data-cmd="cancel">그만</button>`;
    } else if (v.me.asleep) html = '<span class="cap">잠든 중</span>';
    $('#task').hidden = !html;
    this.set('task', html);
  },
  renderInput(v) {
    const ch = v.channel;
    const label = { same: '곁', radio: '무전', glass: '창 너머', none: '닿지 않음' }[ch];
    const chanEl = $('#chan');
    const lab = ch === 'none' ? label : `${label} · 손짓`;
    if (chanEl.textContent !== lab) chanEl.textContent = lab;
    const cls = 'c-' + ch + (this.sigOpen ? ' on' : '');
    if (chanEl.className !== cls) chanEl.className = cls;
    chanEl.disabled = ch === 'none';
    if (ch === 'none') this.sigOpen = false;
    const input = $('#say'), btn = $('#sayBtn');
    if (input.disabled) { input.disabled = false; btn.disabled = false; }
    const narrow = window.innerWidth <= 420;
    const ph = narrow ? (ch === 'none' ? '혼잣말 · *행동*' : ch === 'glass' ? '입 모양 · *행동*' : ch === 'radio' ? '무전 · *행동*' : '말하기 · *행동*') : ch === 'none' ? '말은 닿지 않는다 · *행동*은 쓸 수 있다' : ch === 'glass' ? '입 모양만 보인다 · *행동*은 보인다' : ch === 'radio' ? '무전으로 말하기 · *행동*은 별표로' : '말하기 · *행동*은 별표로';
    if (input.placeholder !== ph) input.placeholder = ph;
  },
  // 시트
  open(name) { this.sheet = name; this.markTools(); this.sel = null; this.prev.sheetBody = null; $('#sheet').hidden = false; this.renderSheet(this.view()); if (name === 'talk') setTimeout(() => { const el = $('#sheetBody'); if (el) el.scrollTop = el.scrollHeight; }, 30); },
  markTools() { document.querySelectorAll('.tb').forEach((b) => b.classList.toggle('on', b.dataset.sheet === this.sheet)); },
  close() { this.sheet = null; this.markTools(); $('#sheet').hidden = true; this.prev.sheetBody = null; },
  renderSheet(v) {
    if (!v) return;
    const titles = { near: '주변', status: '상태', route: '어느 길로 갈까', goals: '할 일', act: '행동', bag: '가방', talk: '쪽지 · 지난 대화', log: '일기 · 일지', map: '지도', menu: '메뉴', dev: '시험 도구' };
    this.set('sheetTitle', titles[this.sheet] || '');
    const body = this['sheet_' + this.sheet](v);
    if (this.sheet === 'talk' || this.sheet === 'log') { this.set('sheetBody', body.top); this.set('sheetFoot', body.foot); }
    else { this.set('sheetBody', body); this.set('sheetFoot', ''); }
    if (this.sheet === 'log') { const el = $('#sheetBody'); if (el && !this.logScrolled) { el.scrollTop = el.scrollHeight; this.logScrolled = true; } }
  },
  sheet_route(v) {
    const sc = v.me.scouted;
    const slow = v.me.heavy && !v.me.carryHelp ? 1.6 : 1;
    const rate = (MS_NOW / 1000) * slow;
    const known = (k) => rv(sc, k) ? `${rv(sc, k) === 'crowd' ? '무리가 몰려 있다' : '조용하다'} (${clock(rvt(sc, k))}에 봄)` : '오늘 상태 모름';
    const zid = v.zone.id, U = v.under || {};
    const canUnder = U.knows && U.open;
    const now = clockMin(v.t), close = 17 * 60;
    const hm = (m) => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
    // 돌아오는 시각: 나가는 길이면 가장 빠른 길로 돌아오는 것까지 더한다
    const eta = (go, back) => { const at = now + go + (back || 0); const left = close - at; return `${back ? '왕복 최소' : '도착'} ${hm(at)}${v.isDay && now < close ? (left >= 0 ? ` · 17:00 마감까지 ${Math.round(left)}분 남음` : ' · 17:00 마감을 넘긴다') : ''}`; };
    const NOTE = {
      main: { risk: '무리가 붙으면 검문대 앞까지 끌고 온다. 처마 밑, 숙직실 창밖까지 따라올 수 있다.', gain: '빠르다 · 무전 닿음', info: known('main') },
      alley: { risk: '춥고 더 지친다. 늦으면 검문 마감에 걸려 옥상으로 돌아야 한다.', gain: '조용하다 · 무전 닿음 · 샛길에서 물자를 줍기도 한다', info: known('alley') },
      under: { risk: '무전이 끊긴다. 상대가 살았는지 알 수 없다. 조명이 없으면 어둠 속에서 물린다.', gain: '검문·17:00 마감과 상관없다 · 그날 처음 가면 핵심 물자', info: v.have && v.have.light ? '휴대 조명이 있다' : '조명 없음' },
    };
    const row = (to, k, go, back) => `<button class="li rt" data-cmd='${esc(JSON.stringify({ type: 'move', to, route: k }))}'><span><b>${esc(ROUTE_TEXT[k])}</b> — ${dur(go * slow)} (실제 약 ${Math.round(go * rate)}초)</span><span class="dim">${esc(NOTE[k].gain)}</span><span class="dim">감수할 것: ${esc(NOTE[k].risk)}</span><span class="dim">${esc(NOTE[k].info)} · ${esc(eta(go * slow, back))}</span></button>`;
    const D = v.cfg.routeDur, UD = U.dur || {};
    const parts = [];
    if (zid === 'checkpoint') for (const d of ['market', 'pump']) parts.push(`<div class="sh">${esc(zname(d))}으로</div><div class="list">${row(d, 'main', D[d].main, D[d].main)}${row(d, 'alley', D[d].alley, D[d].main)}</div>`);
    if (zid === 'market' || zid === 'pump') parts.push(`<div class="sh">돌아가기</div><div class="list">${row('checkpoint', 'main', D[zid].main)}${row('checkpoint', 'alley', D[zid].alley)}${canUnder ? row('dorm', 'under', UD[zid]) : ''}</div>`);
    if (zid === 'dorm' && canUnder) for (const d of ['market', 'pump']) parts.push(`<div class="sh">보일러실 계단 → 지하 통로 → ${esc(zname(d))}</div><div class="list">${row(d, 'under', UD[d], UD[d])}</div>`);
    return `<p class="dim" style="margin:0 0 8px">${v.isDay ? '' : '밤길은 위험하다.'}${slow > 1 ? ' 물통이 무거워 느리다.' : ''}</p>${parts.join('')}`;
  },
  sheet_status(v) { return this.statusHtml(v); },
  sheet_goals(v) {
    const g = goalsOf(v, this);
    const hl = ''; // 힌트는 '주변'의 지금 할 일 카드에만 둔다
    const row = (it) => `<div class="gl${it.done ? ' done' : ''}"><span class="gx">${it.done ? '✓' : it.opt ? '·' : '□'}</span><div><b>${esc(it.t)}</b>${it.d ? `<div class="dim">${esc(it.d)}</div>` : ''}</div></div>`;
    const led = busWindow(v) || v.t < v.busAt ? `<div class="sh">${v.busLast ? '5일째' : '3일째'} 05:00 ${v.busLast ? '마지막' : '첫'} 이송 차량${v.busSeats === 1 ? ' (한 자리)' : ''} — 탈까, 보낼까</div>${ledgerHtml(v)}` : '';
    const D = v.cfg.days || 5, buses = (v.cfg.busDays || [3, 5]);
    const track = Array.from({ length: D }, (_, i) => { const d = i + 1; return `<span class="dt${d < v.day ? ' past' : d === v.day ? ' now' : ''}${buses.includes(d) ? ' bus' : ''}"><b>${d}</b>${buses.includes(d) ? '<i>05:00</i>' : ''}</span>`; }).join('');
    const big = v.mode === 'survival' ? `<div class="bigg"><div class="bg-h">끝없는 밤 · ${v.day}일째</div><p>이송 차량은 오지 않는다. 날마다 좀비가 늘고, 바깥은 조금씩만 다시 찬다. 사흘마다 무전으로 보급품 투하 소식이 온다 — 좋은 물건과 함께 몰려온다.</p><div class="today"><b>기록</b><span>${survBest() ? `이 기기 최고 ${survBest()}일` : '아직 기록이 없다'}</span></div>${v.drop ? `<div class="today"><b>보급</b><span>${esc(zname(v.drop))}에 떨어졌다</span></div>` : ''}</div>` : `<div class="bigg"><div class="bg-h">새벽 다섯 시까지</div><div class="bg-t">${track}</div><p>${v.day < 3 ? '3일째 05:00 첫 이송 차량은 한 자리뿐. 5일째 05:00 마지막 차는 둘 다 탈 수 있다.' : v.day < 5 ? '첫 차는 지나갔다. 5일째 05:00 마지막 이송 차량까지.' : '오늘 새벽이 마지막 차다.'} 둘이 같이 떠날지, 하나를 보낼지, 같이 남을지는 둘이 정한다.</p><div class="today"><b>오늘</b><span>${esc(TODAY[Math.min(v.day, 5)] || '')}</span></div>${v.me.dead ? '' : `<div class="why"><b>내 이유</b><span>${esc(REASON[v.role])}</span></div>`}</div>`;
    return `${big}${hl}${led}<div class="list gls">${g.list.map(row).join('')}</div>
      ${v.buildNeed && v.have ? `<div class="sh">거점 설비 — 모으는 이유</div><div class="list gls">${Object.entries(BUILD_TEXT).map(([id, b]) => { const need = v.buildNeed[id].need; const prog = Object.entries(need).map(([k, n]) => `${iname(k)} ${Math.min(v.have[k] || 0, n)}/${n}`).join(' · '); return row({ t: b.name, d: v.base[id] ? `갖췄다 — ${b.good}` : `${prog} → ${b.good}`, done: !!v.base[id], opt: true }); }).join('')}</div>` : ''}
      ${g.bite ? `<div class="sh">물렸다면</div><div class="list gls">${g.bite.map(row).join('')}</div>` : ''}
      <div class="sh">조작</div>
      <ul class="howto"><li><b>나침반</b> — 옆 구역으로 이동. 빗금 친 칸은 지금 못 감.</li><li><b>탐색</b> — 이 구역을 뒤져 숨은 물건을 찾는다.</li><li><b>행동</b> — 검사·서명·문 잠그기·쉬기·망보기.</li><li><b>가방</b> — 물건 쓰기·건네기·창틀에 두기·구호함.</li><li><b>대화창</b> — 같은 곳이면 말, 창 너머면 손짓만, 무전이 있으면 멀리서도.</li><li>시간은 계속 흐른다. 아무것도 안 누르면 그 자리에 머문다.</li></ul>
      <div class="row"><button class="btn sm" data-act="hints">${this.hints ? '힌트 끄기' : '힌트 켜기'}</button></div>`;
  },
  sheet_act(v) {
    const m = v.me, z = v.zone.id, rows = [];
    const keep = (h) => (/[0-9]|소음|놓친다|끝|둘 다|위험|지금|끌려/.test(h || '') ? h : '');
    // 우선순위: 0 지금 꼭 · 1 할 만한 것 · 2 가끔 쓰는 것(접어 둔다)
    let pri = 1;
    const P = (n) => { pri = n; };
    const row = (cmd, label, hint, extra = '') => { const h = keep(hint); rows.push({ p: pri, h: `<button class="li" data-cmd='${esc(JSON.stringify(cmd))}'><span>${esc(label)}</span>${h ? `<span class="dim">${esc(h)}</span>` : ''}${extra}</button>` }); pri = 1; };
    const raw = (html, p = 1) => rows.push({ p, h: html });
    const night = !v.isDay, partnerOut = v.partner.zone && !['dorm', 'roof'].includes(v.partner.zone) && !v.partner.dead;
    const dur = (k) => `${secs(CFG.DUR[k])}초`;
    P(z === 'dorm' ? 2 : 1); row({ type: 'search' }, '주변 탐색', '이 구역을 뒤져 숨은 물건을 찾는다');
    if (z === 'checkpoint') {
      if (!m.passed && v.checkpointOpen) P(0), row({ type: 'inspect' }, '검사 받기', `소매를 걷어 보인다 · ${dur('inspect')}`);
      if (m.passed && !m.signed && v.checkpointOpen) row({ type: 'sign' }, '이송 명단에 서명', `되돌릴 수 없음 · ${dur('sign')}`);
    }
    if (z === 'dorm' || z === 'roof') {
      const hasKey = m.bag.some((i) => i.kind === 'key');
      if (z === 'dorm' || hasKey) P(!v.zone.door.locked && night ? 0 : v.zone.door.locked ? 2 : 1), row({ type: v.zone.door.locked ? 'unlock' : 'lock' }, v.zone.door.locked ? '옥상 문 열기' : '옥상 문 잠그기', z === 'roof' ? '열쇠 사용' : '안쪽 걸쇠');
    }
    if ((z === 'roof' || z === 'checkpoint') && v.isDay) row({ type: 'scout' }, z === 'roof' ? '길 살피기 (큰길·뒷골목)' : '큰길 살피기', `오늘 어느 길에 무리가 있는지 · ${secs(CFG.DUR.scout)}초`);
    if (z === 'checkpoint' && v.busHere) P(0), row({ type: 'board' }, '이송 차량 타기', '이송증 · 재검사 · 타면 여기서 끝');
    if (z === 'pharmacy' && m.brew) for (const b of m.brew) {
      const need = b.need.map((x) => `${iname(x.k)} ${x.have}/${x.n}`).join(' · ');
      raw(`<button class="li${b.ok ? '' : ' off'}" ${b.ok ? `data-cmd='${esc(JSON.stringify({ type: 'brew', id: b.id }))}'` : 'disabled'}><span>${esc(iname(b.id))} 만들기</span><span class="dim">${esc(need)} · ${secs(b.dur)}초</span></button>`, b.ok ? 1 : 2);
    }
    if (z === 'eaves' && !m.pipe) row({ type: 'pipe' }, '배수관 뒤 확인', `외벽 배수관 · ${dur('pipe')}`);
    if (v.bcast && !m.listened) P(0), row({ type: 'listen' }, '방송 끝까지 듣기', `${secs(CFG.LISTEN)}초 · 자리를 뜨면 놓친다`);
    if (v.skip) P(0), row({ type: 'skip' }, m.skipVote ? '시간 넘기기 취소' : '다음 일까지 시간 넘기기', `${clock(v.skip.to)}까지 · ${v.skip.solo ? '혼자 남아 바로 넘어간다' : '둘 다 눌러야 넘어간다'}`);
    if (!(v.partner.rel === 'same' && v.partner.zone)) P(2), row({ type: 'shout' }, `${NAMES[v.partner.role]} 부르기`, '크게 부른다 · 옆 구역까지 들린다 · 소음');
    if (z === 'dorm') P(night ? 1 : 2), row({ type: 'watch' }, '망보기', '깨어서 지킨다 · 상대의 잠이 깊어진다');
    P(m.stamina < 40 || (night && z === 'dorm') ? 1 : 2); row({ type: 'rest' }, '쉬기', z === 'dorm' ? '눈을 붙인다 · 기력 회복' : '잠깐 숨을 돌린다');
    if (m.bite) {
      P(2); row({ type: 'showWound' }, '상처 보여 주기', '같은 곳이나 창 너머에서 보인다');
      if (!m.sleeveDown) P(2), row({ type: 'sleeve' }, '소매 내리기', '피 묻은 소매를 덮는다');
    }
    if (z === 'eaves' || z === 'dorm') { P(2); row({ type: 'knock' }, '창 두드리기', '소리가 난다'); P(2); row({ type: 'knock', n: 2 }, '창을 두 번 두드리기', '똑, 똑'); }
    if (z === 'dorm' && m.night && m.night.scans < m.night.scanMax) P(1), row({ type: 'scan' }, '수신기 주파수 돌리기', `내일 길 · 남겨진 물자 · ${m.night.scans}/${m.night.scanMax}`);
    if (z === 'dorm' && m.craft) for (const c of m.craft) {
      const need = c.id === 'mend' ? '천 1 또는 공구 가방' : c.need.map((x) => `${iname(x.k)} ${x.have}/${x.n}`).join(' · ') + (c.night ? ' · 밤에만' : '');
      raw(`<button class="li${c.ok ? '' : ' off'}" ${c.ok ? `data-cmd='${esc(JSON.stringify({ type: 'craft', id: c.id }))}'` : 'disabled'}><span>${esc(CRAFT_LABEL[c.id] || c.id)}</span><span class="dim">${esc(need)} · ${esc(CRAFT_DESC[c.id] || '')}</span></button>`, c.ok && night ? 1 : 2);
    }
    if (m.tunnel) { const T2 = m.tunnel, ok = T2.lit && T2.water && T2.food; const miss = [!T2.lit && '불빛', !T2.water && '물', !T2.food && '먹을 것'].filter(Boolean); P(ok ? 0 : 2); raw(`<button class="li${ok ? '' : ' off'}" ${ok ? `data-cmd='${esc(JSON.stringify({ type: 'tunnel' }))}'` : 'disabled'}><span>지하 터널로 봉쇄선 밖까지 걷기 · 탈출</span><span class="dim">${esc(ok ? `약 ${Math.round(T2.dur / 60 * 10) / 10}시간 · 검문 없음 · 어둠 속 위험${T2.partnerIn ? ` · ${NAMES[v.partner.role]}도 들어갔다` : ' · 둘이 함께면 덜 위험'}` : `필요: ${miss.join(' · ')} (가방에)`)}</span></button>`, ok ? 0 : 2); }
    if (m.heli && m.heli.here) {
      if (m.heli.landed) { P(0); row({ type: 'heliBoard' }, '헬기에 오른다 · 탈출', '착륙했다 · 곧 떠난다'); }
      else if (m.heli.win) { const fl = (m.bag || []).find((i) => i.kind === 'flare'); P(0); raw(`<button class="li${fl ? '' : ' off'}" ${fl ? `data-cmd='${esc(JSON.stringify({ type: 'use', item: fl.id }))}'` : 'disabled'}><span>조명탄 쏘아 올리기</span><span class="dim">${esc(fl ? (m.heli.key ? '헬기 신호 · 철망은 열쇠로 연다' : '옥상 열쇠가 없으면 내려앉을 자리가 없다') : '조명탄이 없다')}</span></button>`, 0); }
    }
    if (m.raid && !m.raid.done) { const sp = NIGHT_SPOT_TEXT[z]; P(m.raid.lit && !m.raid.z ? 1 : 2); raw(`<button class="li${m.raid.lit && !m.raid.z ? '' : ' off'}" ${m.raid.lit && !m.raid.z ? `data-cmd='${esc(JSON.stringify({ type: 'raid' }))}'` : 'disabled'}><span>${esc(sp.name)} 뒤지기 · 밤에만</span><span class="dim">${esc(!m.raid.lit ? '불빛(휴대 조명 · 횃불)이 있어야 들어간다' : m.raid.z ? '그것부터 처리해야 한다' : sp.desc + ' · 뭔가 깰 수 있다')}</span></button>`, m.raid.lit && !m.raid.z ? 1 : 2); }
    if (z === 'dorm' && v.role === 'ren' && m.coffeeReady) P(2), row({ type: 'coffee' }, '커피를 내린다', '전기포트 · 물 1 · 커피 가루 1 · 두 잔');
    if ((z === 'roof' || z === 'dorm') && (night || (v.me.beacon && v.me.beacon.on))) { const on = !!(v.me.beacon && v.me.beacon.on); P(night && partnerOut && !on ? 1 : 2); row({ type: 'beacon', on: !on }, on ? '검문대 비상등 끄기' : '검문대 비상등 켜기', on ? `${Math.round(v.t - v.me.beacon.since)}분째 켜져 있다` : '밤길이 보인다 · 좀비도 끌린다'); }
    if (z === 'roof' || z === 'dorm') { P(2); row({ type: 'knock' }, '옥상 문 두드리기', '소리가 난다'); P(2); row({ type: 'knock', n: 2 }, '옥상 문을 두 번 두드리기', '똑, 똑'); }
    if (v.zone.zombie && v.zone.zombie.of === v.partner.role) {
      const zb = v.zone.zombie, pn = NAMES[v.partner.role];
      if (!zb.muzzled && m.canMuzzle) P(0), row({ type: 'muzzle' }, `${pn}에게 입마개 씌우기`, zb.st === 'stun' ? '지금 · 비틀거린다' : '밀어내 비틀거릴 때만 · 위험');
      if (!zb.tiedTo && m.hasTies) P(0), row({ type: 'tie' }, `${pn} 손목 묶기`, zb.muzzled || zb.st === 'stun' ? '내가 옮기면 끌려온다' : '입마개를 먼저 · 위험');
      if (zb.tiedTo === m.role) row({ type: 'untie' }, '타이 끊기', '풀어 주면 다시 돌아다닌다 · 위험');
    }
    if (v.partner.rel === 'same' && (v.partner.down || v.partner.legLost || m.supporting)) row({ type: 'support' }, m.supporting ? '부축 그만' : v.partner.legLost ? `${NAMES[v.partner.role]} 부축해 이동` : `${NAMES[v.partner.role]} 부축하기`, '함께 이동 · 느려짐');
    if (m.amp && m.amp.ok) {
      if (!m.amp.selfBlocked) raw(`<button class="li${m.amp.blade && m.amp.bind ? '' : ' off'}" ${m.amp.blade && m.amp.bind ? `data-cmd='${esc(JSON.stringify({ type: 'amputate' }))}'` : 'disabled'}><span>${esc(PART_TEXT[m.amp.part])} 직접 잘라 내기</span><span class="dim">${m.amp.blade && m.amp.bind ? `골든타임 ${goldLeft(m.amp.left)} · 위험` : '쇠톱·칼과 붕대·천이 있어야 한다 · 위험'}</span></button>`, 0);
      if (v.partner.rel === 'same' && v.partner.zone && !m.amp.asked) P(0), row({ type: 'askAmputate' }, `${NAMES[v.partner.role]}에게 맡기기`, `골든타임 ${goldLeft(m.amp.left)}`);
    }
    raw(`<button class="li" data-sheet="talk"><span>쪽지 쓰기</span>${['eaves', 'dorm'].includes(z) ? '<span class="dim">창 서리에 쓰기 · 벽에 새기기도 여기서</span>' : ''}</button>`, 2);
    if (m.canLast) {
      // 두 번 눌러야 한다: 되돌릴 수 없음
      const armed = this.lastArm && Date.now() - this.lastArm < 6000;
      raw(armed
        ? `<button class="li risk" data-cmd='${esc(JSON.stringify({ type: 'lastChoice' }))}'><span>정말 고른다</span><span class="dim">되돌릴 수 없음 · 곁에 있으면 붙잡을 수 있다</span></button>`
        : `<button class="li" data-act="armLast"><span>변하기 전에 스스로 마지막을 고르기</span><span class="dim">되돌릴 수 없음</span></button>`, 2);
    }
    // 위에 셋만: 꼭(0) 먼저, 그다음 할 만한 것(1). 나머지는 접어 둔다
    const ord = rows.map((r, i) => ({ ...r, i })).sort((a, b) => a.p - b.p || a.i - b.i);
    const top = ord.filter((r) => r.p <= 1).slice(0, 3), rest = ord.filter((r) => !top.includes(r)).sort((a, b) => a.i - b.i);
    return `<div class="list">${top.map((r) => r.h).join('')}</div>${rest.length ? `<details class="more"${this.actMore ? ' open' : ''}><summary data-act="actMore">더 보기 · ${rest.length}</summary><div class="list">${rest.map((r) => r.h).join('')}</div></details>` : ''}`;
  },
  sheet_bag(v) {
    const m = v.me, sec = [];
    const partnerHere = v.partner.rel === 'same';
    const itemRow = (it, where) => {
      const t = ITEM_TEXT[it.kind] || { name: it.kind, desc: '' };
      let desc = t.desc;
      if (it.kind === 'note' && it.text) desc = `“${it.text}” — ${NAMES[it.by]}`;
      if (it.kind === 'result' && it.res) desc = `${NAMES[it.owner]}: ${RESULT_TEXT[it.res]}`;
      if (it.kind === 'pass' && it.name) desc = `${NAMES[it.name]} 명의`;
      if (it.kind === 'radio' && it.charge != null) desc = `충전 ${it.charge}%${it.charge <= 0 ? ' · 꺼짐 — 배터리나 충전기' : ''}`;
      if (it.dur != null) desc = `${desc} · 남은 ${it.dur}번`;
      if (it.kind === 'jug') desc = `물 ${it.left}/${v.cfg.jugCap}${it.left >= v.cfg.heavy ? ' · 무거움' : ''} · 가방 2칸`;
      if (it.hid) desc = '(내가 숨겨 둔 것) ' + desc;
      if (it.eq) desc = `${it.kind === 'blanket' ? '두르고 있다' : '손에 들고 있다'} · 칸 안 씀 · ${desc}`;
      const open = this.sel === it.id;
      let acts = '';
      if (open) {
        const b = [];
        if (where === 'bag') {
          const use = ITEM_USE[it.kind];
          if (use === 'diagnose') { b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'use', item: it.id })}'>혼자 보기</button>`); if (partnerHere) b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'use', item: it.id, share: true })}'>같이 보기</button>`); }
          else if (use === 'sip') b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'use', item: it.id })}'${it.full ? '' : ' disabled'}>${it.full ? (it.hot ? '마신다 · 따뜻함' : '마신다 · 식음') : '비어 있다'}</button>`);
          else if (use === 'fixRadio') b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'use', item: it.id })}'>무전기 고치기</button>`);
          else if (use) b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'use', item: it.id })}'>쓰기</button>`);
          if (partnerHere) b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'give', item: it.id })}'>${esc(NAMES[v.partner.role])}에게 건네기</button>`);
          if (v.zone.sill) b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'sill', item: it.id })}'>창틀에 두기</button>`);
          if (v.zone.box) b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'stash', item: it.id })}'>구호함에</button>`);
          if (it.kind === 'jug' && v.zone.id === 'pump') { if (it.left < 3) b.push(`<button class="btn sm inv" data-cmd='${JSON.stringify({ type: 'fill', amount: 'half' })}'>반 채우기</button>`); b.push(`<button class="btn sm inv" data-cmd='${JSON.stringify({ type: 'fill', amount: 'full' })}'>가득 채우기</button>`); }
          if (v.zone.id !== 'dorm') b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'hide', item: it.id })}'>숨기기</button>`);
          b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'drop', item: it.id })}'>내려놓기</button>`);
        } else b.push(`<button class="btn sm" data-cmd='${JSON.stringify({ type: 'pick', item: it.id })}'>${where === 'box' ? '꺼내기' : where === 'sill' ? '가져오기' : '집기'}</button>`);
        acts = `<div class="acts">${b.join('')}</div>`;
      }
      return `<div class="it${open ? ' open' : ''}"><button class="ih" data-sel="${it.id}"><span class="tile"><span>${esc(t.name.slice(0, 1))}</span></span><span class="nm">${esc(t.name)}</span><span class="dim">${esc(desc)}</span></button>${acts}</div>`;
    };
    const section = (title, arr, where) => sec.push(`<div class="sh">${title}</div>${arr.length ? arr.map((i) => itemRow(i, where)).join('') : '<div class="empty dim">비어 있다</div>'}`);
    section('내 가방', m.bag, 'bag');
    section('이곳 바닥', v.zone.floor, 'floor');
    if (v.zone.box) section('구호함', v.zone.box, 'box');
    if (v.zone.sill) section('창틀', v.zone.sill, 'sill');
    return sec.join('');
  },
  sheet_talk(v) {
    const chats = v.log.filter(isChat)
      .map((e) => `<li class="k-${e.k}">${clock(e.t)} ${esc(fmt(e.key, e.a, v.role))}</li>`).join('');
    return {
      top: `<div class="sh">지금까지 나눈 말</div><ul class="chat">${chats || '<li class="dim">아직 아무 말도 없었다.</li>'}</ul>`,
      foot: `<div class="sh">쪽지</div>
        <form id="noteForm" class="say"><input id="note" maxlength="120" autocomplete="off" placeholder="쪽지 내용 (${secs(CFG.DUR.note)}초)"><button class="btn">쪽지 쓰기</button></form>${['eaves', 'dorm'].includes(v.me.zone) ? `
        <div class="sh">창 서리</div>
        <form id="frostForm" class="say"><input id="frostIn" maxlength="${CFG.FROST_MAX}" autocomplete="off" placeholder="유리 너머에 보일 말 (${CFG.FROST_MAX}자)"><button class="btn">서리에 쓰기</button></form>
        <div class="row wrap"><button type="button" class="btn sm" data-cmd='${esc(JSON.stringify({ type: 'frost', text: '두 번이면 나야' }))}'>「두 번이면 나야」</button></div>
        ${unlocked(v, 'carve') ? `<div class="sh">${v.me.zone === 'dorm' ? '숙직실 벽' : '배수관 옆 벽'}</div>
        <form id="carveForm" class="say"><input id="carveIn" maxlength="${CFG.CARVE_MAX}" autocomplete="off" placeholder="오래 남을 한 줄 (${CFG.CARVE_MAX}자 · ${secs(CFG.CARVE_DUR)}초)"><button class="btn">새기기</button></form>` : ''}` : ''}`,
    };
  },
  sheet_log(v) {
    const tag = { self: '나', see: '봄', hear: '들음', radio: '무전', pa: '안내', chat: '말' };
    const entry = (e) => `<div class="de"><b>${e.day}일째${e.last ? ' (마지막 날)' : ''}</b>${(e.feats || []).map((f) => `<div class="ft">${esc(featText(f))}</div>`).join('')}${['ren', 'akechi'].map((q) => (e.picks[q] || e.lines[q]) ? `<div><span class="dn">${esc(NAMES[q])}</span> ${e.picks[q] ? `<i>${esc(fmt(e.picks[q].type + '.same', e.picks[q].a, '_'))}</i>` : ''}${e.lines[q] ? ` “${esc(e.lines[q])}”` : ''}</div>` : '').join('')}</div>`;
    const diary = v.diary && v.diary.length ? v.diary.map(entry).join('') : '<p class="dim">아직 비어 있다.</p>';
    const arch = v.archive && v.archive.length ? `<div class="sh">지난 판</div>${v.archive.slice().reverse().map((run) => `<details class="run"><summary>${run.days}일 버팀 · ${esc(RESULT_CARD.ends[run.reason] || '')}${run.totals && run.totals.trips ? ` · 물 ${run.totals.water} 길어 옴` : ''}</summary>${run.diary.map(entry).join('')}</details>`).join('')}` : '';
    const jr = (v.me.journal || []).slice().reverse();
    const foot = `<div class="sh">일기 쓰기 · 나만 본다</div>
      <form id="journalForm" class="jform"><textarea id="journalIn" maxlength="${CFG.JOURNAL_MAX}" rows="2" placeholder="지금 드는 생각을 적는다. 시간은 흐르지 않고, ${esc(NAMES[v.partner.role])}는 보지 못한다."></textarea><button class="btn inv">적기</button></form>`;
    const jHtml = `<div class="sh">내 일기</div>${jr.length ? `<div class="jlist">${jr.map((e) => `<div class="je"><time>${e.day}일 ${clock(e.t)} · ${esc(zname(e.zone))}</time><p>${esc(e.text)}</p></div>`).join('')}</div>` : '<p class="dim">아직 적은 게 없다. 아래 칸에 쓰면 결산 때 비밀 시트와 함께 펼칠 수 있다.</p>'}`;
    const bk = `<div class="row wrap" style="margin-top:8px"><button class="btn sm" data-act="logHtml">HTML로 백업</button><button class="btn sm" data-act="logSave">.txt로 백업</button><button class="btn sm" data-act="logCopy">전부 복사</button></div>`;
    return { foot: foot + bk, top: `${jHtml}<div class="sh">생존일지</div>${diary}${arch}<div class="sh">기록</div><ul class="log">${v.log.map((e) => `<li class="k-${e.k}"><span class="lt">${clock(e.t)}</span><span class="lk">${tag[e.k] || ''}</span><span>${esc(fmt(e.key, e.a, v.role))}</span></li>`).join('')}</ul>` };
  },
  sheet_map(v) {
    const p = v.partner, me = v.me;
    const where = p.zone ? `${zname(p.zone)} · ${p.rel === 'same' ? '같은 곳' : '창 너머'}` : `안 보인다 · 마지막 ${zname(p.lastSeen.zone)} ${clock(p.lastSeen.t)}`;
    const marksAt = (z) => me.marks.map((m, i) => ({ m, i })).filter((x) => x.m.zone === z);
    const exOf = (z) => v.zone.exits.find((e) => e.to === z);
    const sub = (z) => {
      if (me.zone === z) return '지금 여기';
      const ex = exOf(z);
      if (!ex) return '바로 못 감';
      if (ex.why) return WHY[ex.why];
      if (!me.mobile) return '못 움직임';
      return ex.far ? '길 고르기' : `${dur(CFG.DUR.move)}`;
    };
    const cell = (z) => {
      const ex = exOf(z), can = ex && !ex.why && me.mobile, here = me.zone === z;
      const who = `${here ? '<i class="pp me">나</i>' : ''}${p.zone === z ? `<i class="pp">${esc(NAMES[p.role])}</i>` : ''}`;
      const mk = marksAt(z).map((x) => `<button class="mk" data-cmd='${esc(JSON.stringify({ type: 'unmark', i: x.i }))}' title="지우기">${esc(markLabel(x.m))} ×</button>`).join('');
      return `<div class="mz mz-${z}${here ? ' here' : ''}${can ? ' can' : ''}${ex && ex.why ? ' shut' : ''}"${can ? ` data-move="${z}" role="button" tabindex="0"` : ''}><div class="mzt"><b>${esc(ZONE_TEXT[z].name)}</b>${who}</div><span class="mzs">${esc(sub(z))}${can ? ' ▸' : ''}</span>${mk ? `<div class="mks">${mk}</div>` : ''}</div>`;
    };
    const sc = me.scouted;
    const rs = (k) => (rv(sc, k) ? `${rv(sc, k) === 'crowd' ? '무리' : '조용'} ${clock(rvt(sc, k))}` : '모름');
    const tags = ['water', 'supply', 'crowd', 'danger', 'wait'];
    const zOpts = ['eaves', 'checkpoint', 'roof', 'dorm', 'market', 'pharmacy', 'pump', 'residential', 'school', 'worksite'];
    const markZone = this.markZone || me.zone;
    const rn = me.routesNext, nx = (x) => (x === 'crowd' ? '무리' : '조용');
    const info = [[NAMES[p.role], where], ['큰길', rs('main')], ['뒷골목', rs('alley')], ...(rn ? [['내일 길', `큰길 ${nx(rn.main)} · 뒷골목 ${nx(rn.alley)}`]] : []), ['옥상 문', v.zone.door ? (v.zone.door.locked ? '잠김' : '열림') : '여기선 모름'], ['검문', v.checkpointOpen ? '열림' : '닫힘']];
    // 조사 수첩: 구역마다 이어 뒤지면 나오는 것 — 흔함 · 드묾 · ★귀함
    const NOTE_EXTRA = { residential: '집 안은 좁다 — 좀비와 마주치기 쉽다', school: '급식실 · 보건실 · 체육관', worksite: '판자 · 끈 · 공구 · 조명탄', pump: '펌프에서 물통 채우기', pharmacy: '조제대: 억제제 · 진단 키트 · 진통제 · 붕대', dorm: '구호함 · 거점 정비 · 전기포트', checkpoint: '검사 · 이송 서명' };
    const nb = ['market', 'pharmacy', 'residential', 'pump', 'school', 'checkpoint', 'worksite', 'eaves', 'roof'].map((z) => {
      const T = DEEP_LOOT[z]; if (!T) return '';
      const nm = (arr) => [...new Set(arr || [])].map((k) => iname(k)).join(' · ');
      const open = this.nbZone === z;
      return `<div class="nbz${open ? ' open' : ''}"><button class="nbh" data-act="nbZone" data-z="${z}"><b>${esc(ZONE_TEXT[z].name)}</b><span>${esc(nm(T[0]))}</span><i>${open ? '▴' : '▾'}</i></button>${open ? `<div class="nbb"><p><em>흔함</em>${esc(nm(T[0]))}</p><p><em>드묾</em>${esc(nm(T[1]))}</p><p class="r3"><em>★ 귀함</em>${esc(nm(T[2]))}</p>${NOTE_EXTRA[z] ? `<p class="dim">${esc(NOTE_EXTRA[z])}</p>` : ''}<p class="dim">같은 자리를 이어 뒤질수록 드문 것 · 귀한 것이 섞인다(3번째 · 4번째부터).</p></div>` : ''}</div>`;
    }).join('');
    const notebook = `<div class="sh">조사 수첩 · 어디서 뭐가 나오나</div><div class="nbook">${nb}</div>`;
    return `<div class="mapg">
        <div class="mrow">${cell('roof')}</div>
        <div class="mlink" aria-hidden="true"><i></i><i></i></div>
        <div class="mrow two">${cell('eaves')}<span class="mglass" aria-hidden="true">창</span>${cell('dorm')}</div>
        <div class="mlink" aria-hidden="true"><i></i><i></i></div>
        <div class="mrow two">${cell('checkpoint')}<span class="mglass" aria-hidden="true">—</span>${cell('worksite')}</div>
        <div class="mlink far" aria-hidden="true"><i></i><i></i></div>
        <div class="mrow two">${cell('market')}<span class="mglass" aria-hidden="true">—</span>${cell('pharmacy')}${cell('pump')}<span class="mglass" aria-hidden="true">—</span>${cell('school')}</div>
        <div class="mrow two">${cell('residential')}<span class="mglass" aria-hidden="true" style="visibility:hidden">—</span><span class="mz mz-empty"></span><span class="mz mz-empty"></span></div>
      </div>
      <dl class="minfo">${info.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
      ${p.rel === 'same' && p.zone ? '<button class="btn sm" data-cmd="shareMap" style="width:100%">지도 함께 펴기</button>' : ''}
      <details class="mmark"><summary>표시 남기기</summary>
      <div class="row wrap">${zOpts.map((z) => `<button class="btn sm${z === markZone ? ' inv' : ''}" data-mz="${z}">${esc(ZONE_TEXT[z].short)}</button>`).join('')}</div>
      <div class="row wrap">${tags.map((t) => `<button class="btn sm" data-cmd='${esc(JSON.stringify({ type: 'mark', zone: markZone, tag: t }))}'>${esc(MARK_TEXT[t])}</button>`).join('')}</div>
      <form id="markForm" class="say"><input id="markText" maxlength="20" autocomplete="off" placeholder="${esc(ZONE_TEXT[markZone].short)}에 직접 쓰기"><button class="btn">남기기</button></form></details>${notebook}`;
  },
  // ── 주변: 따로 연 시트(탭 대신) ──
  sheet_near(v) { return `<ol class="nearlist">${this.nearHtml(v)}</ol>`; },

  sheet_menu() {
    return `<div class="list"><button class="li" data-sheet="log"><span>기록</span></button>
      <button class="li" data-sheet="map"><span>지도</span></button>
      ${this.host.local || (this.view() && this.view().dev) ? '<button class="li" data-sheet="dev"><span>시험 도구</span><span class="dim">속도 · 물림 결과 고정</span></button>' : ''}
      <div class="keys"><b>단축키 (PC)</b><span><kbd>S</kbd> 뒤지기 · <kbd>1</kbd>~<kbd>4</kbd> 지금 뜬 선택 · <kbd>A</kbd> 행동 · <kbd>B</kbd> 가방 · <kbd>M</kbd> 지도 · <kbd>J</kbd> 일지 · <kbd>N</kbd> 주변 · <kbd>G</kbd> 할 일 · <kbd>Enter</kbd> 말하기 · <kbd>Esc</kbd> 닫기</span></div>
      <button class="li" data-act="home"><span>처음 화면으로</span><span class="dim">${this.host.local ? '진행은 저장된다' : '방은 그대로 남는다'}</span></button></div>`;
  },
  sheet_dev(v) {
    const modes = { random: '무작위', prog: '진행성 고정', non: '비진행성 고정', none: '물림 없음' };
    return `<div class="sh">속도</div><div class="row wrap">${[1, 4, 10].map((x) => `<button class="btn sm${v.speed === x ? ' inv' : ''}" data-dev='{"op":"speed","v":${x}}'>×${x}</button>`).join('')}<button class="btn sm" data-dev='{"op":"pause"}'>${v.paused ? '재개' : '정지'}</button></div>
      <div class="sh">물림 결과</div><div class="row wrap">${Object.entries(modes).map(([k, t]) => `<button class="btn sm${v.biteMode === k ? ' inv' : ''}" data-dev='{"op":"biteMode","v":"${k}"}'>${t}</button>`).join('')}</div>
      <div class="sh">시간 이동</div><div class="row wrap">${[[145, '1일 00:25'], [470, '2일 05:50'], [1060, '2일 17:40'], [1850, '3일 04:50'], [3290, '4일 04:50'], [4500, '4일 21:00'], [4730, '5일 04:50']].map(([t, l]) => `<button class="btn sm" data-dev='{"op":"jump","t":${t}}'>${l}</button>`).join('')}</div>
      <div class="sh">사건</div><div class="row wrap"><button class="btn sm" data-dev='{"op":"spawn","zone":"${v.me.zone}"}'>여기에 좀비</button><button class="btn sm" data-dev='{"op":"end"}'>결산으로</button>${this.host.local ? '<button class="btn sm" data-act="restart">새 판</button>' : ''}</div>
      <p class="dim">새벽 판정 미리보기(${esc(NAMES[v.role])}): ${esc(RESULT_CARD.dawn[v.devInfo ? v.devInfo.dawn : 'normal'])} · 열쇠 위치: ${esc(zname(v.devInfo ? v.devInfo.keyAt : ''))}</p>`;
  },
  prologuePages(role) {
    // 컷마다: 배경 구역 · 카메라 · 시각 스탬프
    const SH = [['market', 'kb-in', '18:04 · 도쿄 23구'], ['checkpoint', 'kb-left', '20:51 · 시부야'], ['eaves', 'kb-right', '21:10 · 구청 문자']];
    const RO = { ren: [['market', 'kb-right', '21:20 · 욘겐자야'], ['checkpoint', 'kb-in', '21:48 · 횡단보도'], ['eaves', 'kb-out', '21:52']], akechi: [['pump', 'kb-left', '19:30 · 방송국 앞'], ['checkpoint', 'kb-in', '21:48 · 신호등 건너편'], ['eaves', 'kb-out', '21:52']] };
    const SE = { ren: ['eaves', 'kb-pipe', '나만 아는 것'], akechi: ['dorm', 'kb-in', '나만 아는 것'] };
    const mk = (x, tag, c, extra = {}) => ({ t: 'text', x, tag, zone: c[0], cam: c[1], stamp: c[2], ...extra });
    return [{ t: 'title', zone: 'roof', cam: 'kb-out' }, ...PROLOGUE.shared.map((x, i) => mk(x, PROLOGUE.tagShared, SH[i] || SH[0])),
      ...PROLOGUE[role].map((x, i) => mk(x, NAMES[role], RO[role][i] || RO[role][0])), mk(PROLOGUE.secret[role] + '\n\n' + PROLOGUE.secretNote, PROLOGUE.tagSecret, SE[role], { secret: true }), { t: 'pick' }];
  },
  renderPrologue(v) {
    const role = v.role, pages = this.prologuePages(role);
    const idx = Math.max(0, Math.min(this.page[role] || 0, pages.length - 1));
    const lines = (x) => x.split('\n').map((l) => `<span>${esc(l)}</span>`).join('');
    const tabs = this.host.local ? `<div class="ptabs">${['ren', 'akechi'].map((r) => `<button class="tab${r === this.role ? ' on' : ''}" data-role="${r}">${NAMES[r]}${this.host.view(r).prologue && this.host.view(r).prologue.ready ? ' ✓' : ''}</button>`).join('')}</div>` : '';
    let body;
    if (v.prologue.ready) {
      body = `<div class="pg wait"><p class="pt">${lines(PROLOGUE.arrive)}</p><p class="dim">${v.prologue.partnerReady ? PROLOGUE.starting : esc(j(NAMES[v.partner.role], '이') + ' ' + PROLOGUE.waiting)}</p></div>`;
    } else {
      const pg = pages[idx];
      const dots = `<div class="pdots">${pages.map((_, i) => `<i class="${i === idx ? 'on' : ''}"></i>`).join('')}</div>`;
      const nav = `<div class="pnav"><button class="btn sm" data-pg="-1"${idx === 0 ? ' disabled' : ''}>이전</button>${dots}${pg.t === 'pick' ? '<span></span>' : '<button class="btn sm inv" data-pg="1">다음</button>'}</div>`;
      // 시네마틱 컷: 와이드 도트 프레임 + 천천히 미는 카메라 + 눈 + 한 줄씩 뜨는 자막
      const frame = (p) => `<div class="cp-frame"><canvas id="pcv" class="${p.cam}" data-zone="${p.zone}" width="${W}" height="${H}"></canvas><div class="cp-snow"></div><div class="cp-vig"></div></div>`;
      const sub = (x) => x.split('\n').map((l, i) => `<span class="${/^[“"]/.test(l.trim()) ? 'q' : ''}" style="animation-delay:${600 + i * 900}ms">${esc(l) || '&nbsp;'}</span>`).join('');
      if (pg.t === 'title') body = `<div class="pg cinep ctitle" data-pg="1">${frame(pg)}<div class="cp-title"><b>${esc(PROLOGUE.title)}</b><span>${esc(PROLOGUE.sub)}</span></div><p class="tapme">눌러서 넘기기</p></div>${nav}`;
      else if (pg.t === 'text') body = `<div class="pg cinep${pg.secret ? ' secret' : ''}" data-pg="1"><div class="cp-stamp">${esc(pg.stamp || pg.tag)}${pg.secret ? ' · 내 화면에만' : ` · ${esc(pg.tag)}`}</div>${frame(pg)}<p class="cp-sub">${sub(pg.x)}</p><p class="tapme">눌러서 넘기기</p></div>${nav}`;
      else {
        const cur = this.pick[role] || 'light';
        body = `<div class="pg pick"><p class="pt">${lines(PROLOGUE.arrive)}</p><div class="sh">${esc(PROLOGUE.pickTitle)}</div>
          <div class="list">${Object.entries(PROLOGUE.picks).map(([k, t]) => `<button class="li${cur === k ? ' sel' : ''}" data-ppick="${k}"><span>${esc(t.split(' — ')[0])}</span><span class="dim">${esc(t.split(' — ')[1] || '')}</span></button>`).join('')}</div>
          <button class="btn inv go" data-act="ready">${esc(PROLOGUE.go)}</button></div>${nav}`;
      }
    }
    this.set('prologueBody', tabs + body);
    const cv = $('#pcv');
    if (cv && !cv.dataset.drawn) { cv.getContext('2d').drawImage(background(cv.dataset.zone || 'roof'), 0, 0); cv.dataset.drawn = '1'; }
    const pro = $('#prologue'); if (pro) pro.classList.toggle('is-cine', !!$('#prologueBody .cinep'));
  },
  renderMorning(v) {
    const mo = v.morning; if (!mo) return;
    const src = (x, what) => x === 'bag' ? `${what}: 가방에서` : x === 'stock' ? `${what}: 숙직실 비축분에서` : `${what}: 없었다`;
    const tabs = this.host.local ? `<div class="ptabs">${['ren', 'akechi'].map((r) => `<button class="tab${r === this.role ? ' on' : ''}" data-role="${r}">${NAMES[r]}${this.host.view(r).morning && this.host.view(r).morning.ready ? ' ✓' : ''}</button>`).join('')}</div>` : '';
    const rk = new Set((mo.ration || []).map((x) => x.kind));
    const lines = [rk.has('water') ? '물: 비축이 한 몫뿐이다' : src(mo.mine.water, '물'), rk.has('food') ? '식량: 비축이 한 몫뿐이다' : src(mo.mine.food, '식량')];
    // 마지막 한 몫: 내가 먹을까, 넘길까 — 상대가 뭘 골랐는지는 하루가 시작될 때 안다
    const pn = NAMES[v.partner.role];
    const ration = (mo.ration || []).map((x) => {
      const w = x.kind === 'water' ? '물' : '식량', eat = x.kind === 'water' ? '마신다' : '먹는다';
      const b = (val, label) => `<button class="btn${x.mine === val ? ' inv' : ''}" data-cmd='${esc(JSON.stringify({ type: 'ration', kind: x.kind, v: val }))}'>${label}</button>`;
      return `<div class="ration"><p style="margin:0 0 6px"><b>마지막 ${w} 한 몫.</b></p>
        <div class="row">${b('take', `내가 ${eat}`)}${b('give', `${esc(j(pn, '에게'))} 양보한다`)}</div>
        <p class="dim" style="margin:4px 0 0">${x.mine ? '골랐다.' : '아직 고르지 않았다(그대로 두면 내가 먹는다).'} ${esc(pn)}: ${x.partnerPicked ? '골랐다' : '고르는 중'}</p></div>`;
    }).join('');
    const warn = [];
    if (mo.thirst) warn.push(`갈증 ${mo.thirst}일째 — 기력 상한이 줄었다${mo.thirst >= 2 ? ', 몸이 상하기 시작했다' : ''}`);
    if (mo.hunger) warn.push(`허기 ${mo.hunger}일째 — 기력 상한이 줄었다`);
    if (mo.mine.hp < 0) warn.push(`체력 ${mo.mine.hp}`);
    const stock = mo.stock ? `숙직실 비축: 물 ${mo.stock.water} · 식량 ${mo.stock.food}` : '숙직실 밖에서 아침을 맞았다. 비축분은 모른다.';
    const pick = this.dpick[v.role] ?? -1;
    const last = v.diary && v.diary[v.diary.length - 1];
    const prevLines = last && (last.lines.ren || last.lines.akechi) ? `<p style="margin:0 0 6px">${['ren', 'akechi'].filter((q) => last.lines[q]).map((q) => `<span class="dn">${esc(NAMES[q])}</span> “${esc(last.lines[q])}”`).join('<br>')}</p><p class="dim" style="margin:0 0 6px">${last.day}일째에 남긴 말. 답해도 된다.</p>` : '';
    const body = mo.ready
      ? `<div class="pg wait"><p class="pt"><span>${mo.day}일째 아침.</span></p><p class="dim">${mo.partnerReady ? '곧 시작된다.' : esc(j(NAMES[v.partner.role], '이') + ' 아직 아침을 확인하는 중이다…')}</p></div>`
      : `<div class="pg pick"><span class="ptag">${mo.day}일째 아침 06:00</span>
        <div class="sh">아침 점검</div><p class="pt" style="font-size:16px">${lines.map((l) => `<span>${esc(l)}</span>`).join('')}</p>
        ${warn.length ? `<p class="pt" style="font-size:14px">${warn.map((l) => `<span>· ${esc(l)}</span>`).join('')}</p>` : ''}
        ${ration ? `<div class="sh">배급</div>${ration}` : ''}
        <div class="sh">비축</div><p style="margin:0">${stock}</p>${(mo.made || []).length ? `<p class="dim" style="margin:4px 0 0">${mo.made.map((x) => x === 'water' ? '정수 통: 물 1이 생겼다' : x === 'charge' ? '충전기: 무전기가 꽉 찼다' : '벽 지도: 둘의 표시를 합쳤다').join(' · ')}</p>` : ''}
        ${mo.day === 2 && v.mode !== 'survival' ? `<div class="sh">내일 05:00 이송 차량</div>${ledgerHtml(v)}` : ''}
        <div class="sh">오늘</div><p class="dim" style="margin:0">검문 07–17시 · 해 질 녘 18시 · ${mo.day < 3 ? '첫 차 내일 05시(1자리)' : mo.day < 5 ? '마지막 차 5일째 05시' : '마지막 차는 떠났다'}</p>
        <div class="sh">생존일지 — 어제</div>
        ${prevLines}
        ${(mo.feats || []).length ? `<div class="feats">${mo.feats.map((f) => `<div>· ${esc(featText(f))}</div>`).join('')}</div>` : ''}
        ${mo.moments.length ? `<p class="dim" style="margin:0">어제 둘이 함께 본 장면 하나 (선택)</p><div class="list">${mo.moments.map((mm, i) => `<button class="li${pick === i ? ' sel' : ''}" data-dpick="${i}"><span>${esc(fmt(mm.type + '.same', mm.a, '_'))}</span><span class="dim">${clock(mm.t)}</span></button>`).join('')}</div>` : ''}
        <input id="diaryLine" maxlength="80" autocomplete="off" placeholder="한 줄 남기기 (선택)">
        <button class="btn inv go" data-act="startDay">하루 시작</button></div>`;
    this.set('prologueBody', tabs + body);
    const dl = $('#diaryLine'); if (dl && document.activeElement !== dl && dl.value !== (this.dline[v.role] || '')) dl.value = this.dline[v.role] || '';
  },
  renderResult(v) {
    try {
      if (v.mode === 'survival') { const d = (v.result && v.result.end && v.result.end.day) || v.day; if (d > survBest()) localStorage.setItem(SURV_KEY, String(d)); }
      else localStorage.setItem(CLEAR_KEY, '1');
    } catch { /* */ }
    const c = v.result;
    const row = (r) => {
      const p = c.players[r];
      const st = [RESULT_CARD.fate[p.fate], zname(p.zone)];
      if (p.signed) st.push(RESULT_CARD.signed);
      let priv = '';
      if (p.private) {
        const b = p.private;
        priv = `<div class="dim">${b.bitten ? `물림 · ${b.known ? (b.prog ? '진행성' : '비진행성') : '경과 확인 안 함'}${b.suppressed ? ' · 억제' : ''}` : '물림 없음'} · ${esc(RESULT_CARD.dawn[b.dawn])}${r !== v.role ? ' (공개함)' : p.disclosed ? ' (공개 중)' : ' (나만 봄)'}</div>`;
      }
      const ep = c.epilogue[r] ? `<div class="ep">“${esc(c.epilogue[r])}”</div>` : '';
      return `<div class="rc"><div class="rn">${esc(NAMES[r])}</div><div>${esc(st.join(' · '))}</div>${priv}${ep}</div>`;
    };
    const give = c.lastGive ? `${NAMES[c.lastGive.from]} → ${NAMES[c.lastGive.to]} · ${iname(c.lastGive.item)} (${clock(c.lastGive.t)})` : RESULT_CARD.noGive;
    const shared = c.shared ? `${fmt(c.shared.type + '.same', c.shared.a, '_')} (${clock(c.shared.t)})` : RESULT_CARD.noShared;
    const mine = c.players[v.role];
    const e = c.end || {};
    const head = v.mode === 'survival' ? `<div class="rt">끝없는 밤 — ${e.day || 1}일 버텼다</div><p class="dim" style="margin:0 0 8px">이 기기 최고 기록 ${Math.max(survBest(), e.day || 1)}일</p>` : `<div class="rt">${e.day || 1}일째 — ${esc(RESULT_CARD.ends[e.reason] || RESULT_CARD.title)}</div><p class="dim" style="margin:0 0 8px">${e.reason === 'death' ? esc(j(NAMES[e.who], '을') + ' 잃었다.') : ''} 버틴 날: ${e.day || 1}일</p>`;
    const T = c.totals || {}, Lf = c.left || { water: 0, food: 0 };
    const more = Math.floor(Math.min(Lf.water, Lf.food) / 2);
    const leaveLine = e.reason === 'bus' ? `숙직실에 물 ${Lf.water} · 식량 ${Lf.food}을 남기고 떠났다.${more ? ` 남았다면 둘이 아침을 ${more}번 더 먹을 수 있었다.` : ''}` : `남은 비축: 물 ${Lf.water} · 식량 ${Lf.food}`;
    const earned = `<div class="sh">둘이 해낸 일</div><p style="margin:0 0 4px">${T.trips ? `길어 온 물 ${T.water} · 가져온 식량 ${T.food} · 원정 ${T.trips}번${T.carry ? ` · 함께 든 길 ${T.carry}번` : ''}${T.found ? ` · 숨긴 물건 찾기 ${T.found}번` : ''}` : '바깥 원정은 없었다.'}</p><p class="dim" style="margin:0 0 4px">${esc(leaveLine)}</p>${(c.feats || []).slice(-8).map((f) => `<div class="ft">${f.day}일 ${clock(f.t)} · ${esc(featText(f))}</div>`).join('')}`;
    const story = storyLines(c.flags || {});
    const pr = v.partner.role, ek = endingKey(c, v.role), pek = endingKey(c, pr);
    const RV = c.reveal || {};
    this.resStage = this.resStage || {};
    const stage = RV.both ? 3 : RV.me || this.resStage[v.role] === 2 ? 2 : 1;
    const secRow = (q) => (c.secrets && c.secrets[q] ? `<div class="sec"><div class="sn">${esc(q === v.role ? '내가' : NAMES[pr] + '가')} 끝까지 숨긴 것</div>${c.secrets[q].length ? c.secrets[q].map((x) => `<p class="${x.kept ? 'kept' : 'out'}"><i>${x.kept ? '■' : '□'}</i>${esc(secretLine(x))}</p>`).join('') : '<p class="dim">숨긴 것이 없다.</p>'}</div>` : '');
    const jRow = (q) => { const J = c.journal && c.journal[q]; if (!J || !J.length) return ''; return `<details class="jres"${q === pr ? ' open' : ''}><summary>${esc(q === v.role ? '내 일기' : NAMES[pr] + '의 일기')} · ${J.length}편</summary>${J.map((e) => `<div class="je"><time>${e.day}일 ${clock(e.t)} · ${esc(zname(e.zone))}</time><p>${esc(e.text)}</p></div>`).join('')}</details>`; };
    let html;
    const rtabs = this.host.local ? `<div class="ptabs">${['ren', 'akechi'].map((r) => `<button class="tab${r === this.role ? ' on' : ''}" data-role="${r}">${NAMES[r]} 화면</button>`).join('')}</div>` : '';
    if (stage === 1) {
      // 1단계: 내 기억 한 문단만, 정적 속에
      html = `<div class="stp">STEP 01 / 03 · 내 기억</div>${head}<div class="endp solo"><p>${esc(endingText(c, v.role))}</p></div><div class="row"><button class="btn inv" data-act="resNext">다음</button></div>`;
    } else if (stage === 2) {
      // 2단계: 한 줄 남기고, 내 비밀 시트를 혼자 본 뒤, 펼칠지 고른다
      const wait = RV.me ? `<div class="pline"><span>${RV.me === 'open' ? '펼칠 준비를 했다' : '내 시트는 덮어 두었다'} · ${esc(NAMES[pr])}${RV.partner ? '도 준비했다' : '를 기다리는 중'}</span></div>` : '';
      html = `<div class="stp">STEP 02 / 03 · 한 줄과 비밀 시트</div>${head}<div class="endp"><p>${esc(endingText(c, v.role))}</p></div>
      <div class="sh">한 줄 남기기</div>
      <form id="epiForm" class="say"><input id="epi" maxlength="80" placeholder="${esc(c.epilogue[v.role] || '이 판에 남길 한 줄 (선택)')}"><button class="btn">남기기</button></form>
      <div class="sh">이번 판에서 간직할 장면 (마지막 날)</div>
      ${v.endMoments && v.endMoments.length ? `<div class="list">${v.endMoments.map((mm, i2) => `<button class="li${v.endPick === i2 ? ' sel' : ''}" data-cmd='${esc(JSON.stringify({ type: 'endPick', pick: i2 }))}'><span>${esc(fmt(mm.type + '.same', mm.a, '_'))}</span><span class="dim">${clock(mm.t)}</span></button>`).join('')}</div>` : `<p>${esc(shared)}</p>`}
      <div class="sh">비밀 시트 · 아직 나만 본다</div>${secRow(v.role)}${jRow(v.role)}
      <p class="dim">둘 다 고르면 같은 순간에 열린다. 펼치면 ${esc(NAMES[pr])}가 내 비밀 시트·내 기억·내 화면 기록을 보게 된다.</p>
      ${wait || `<div class="row wrap"><button class="btn" data-cmd='${esc(JSON.stringify({ type: 'reveal', open: false }))}'>내 건 덮어 둔다</button><button class="btn inv" data-cmd='${esc(JSON.stringify({ type: 'reveal', open: true }))}'>비밀 시트 함께 펼치기</button></div>`}`;
    } else {
      // 3단계: 같은 순간에 펼친다
      const endHtml = `<div class="endp"><p>${esc(endingText(c, v.role))}</p>${RV.partnerOpen ? `<p class="endo"><b>${esc(NAMES[pr])}의 기억</b> ${esc(endingText(c, pr))}</p>` : ''}</div>`;
      const secHtml = `<div class="sh">비밀 시트</div>${secRow(v.role)}${secRow(pr) || `<p class="dim">${esc(NAMES[pr])}는 자기 시트를 덮어 두었다.</p>`}${jRow(v.role)}${jRow(pr)}`;
      const storyHtml = story.length ? `<div class="sh">그날 밤의 일</div><div class="story">${story.map((l) => `<p>${esc(l)}</p>`).join('')}</div>` : '';
      const pl = c.partnerLog;
      const plHtml = pl ? `<div class="sh">다른 쪽 화면</div><details class="plog"><summary>${esc(NAMES[pr])}의 화면에 떴던 것 (${pl.length}줄)</summary><ol>${pl.map((le) => `<li><time>${clock(le.t)}</time> ${esc(le.key === 'sc' ? sceneLine(le.a) : fmt(le.key, le.a, pr))}</li>`).join('')}</ol></details>` : '';
      html = `<div class="stp">STEP 03 / 03 · 시점 전환 · 비밀 시트</div>${head}${endHtml}${row('ren')}${row('akechi')}${storyHtml}${secHtml}${earned}
      <div class="sh">마지막으로 건넨 물건</div><p>${esc(give)}</p>
      ${plHtml}
      <div class="row wrap"><button class="btn" data-act="saveImg">한 장으로 저장</button><button class="btn" data-act="logHtml">기록 백업</button><button class="btn" data-act="restart">다시 하기</button></div>`;
      this.lastCard = { c, role: v.role, story, ek, pek };
    }
    void mine;
    html = rtabs + html;
    if (document.activeElement && document.activeElement.id === 'epi') return;
    this.set('resultBody', html);
  },
};

// 결산을 한 장의 흑백 이미지로. 시험판(아티팩트)에서는 플랫폼 저장을 쓴다 — 배포판엔 window.claude가 없다
const dlP = typeof window !== 'undefined' && window.claude && window.claude.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
// 기록 백업: 일기 · 생존일지 · 모든 기록을 글 파일 하나로
function logText(ui) {
  const v = ui.view(); if (!v) return '';
  const role = v.role, tag = { self: '나', see: '봄', hear: '들음', radio: '무전', pa: '안내', chat: '말' };
  const L = [`새벽 다섯 시 — ${NAMES[role]}의 기록`, `백업: ${new Date().toLocaleString('ko-KR')}`, ''];
  const jr = (v.me && v.me.journal) || [];
  if (jr.length) { L.push('■ 내 일기'); for (const e of jr) L.push(`[${e.day}일 ${clock(e.t)} · ${zname(e.zone)}] ${e.text}`); L.push(''); }
  if (v.diary && v.diary.length) {
    L.push('■ 생존일지');
    for (const e of v.diary) {
      L.push(`${e.day}일째${e.last ? ' (마지막 날)' : ''}`);
      for (const f of e.feats || []) L.push(`  · ${featText(f)}`);
      for (const q of ['ren', 'akechi']) if (e.picks[q] || e.lines[q]) L.push(`  ${NAMES[q]}: ${e.picks[q] ? fmt(e.picks[q].type + '.same', e.picks[q].a, '_') : ''}${e.lines[q] ? ` “${e.lines[q]}”` : ''}`);
    }
    L.push('');
  }
  L.push('■ 기록');
  let day = 0;
  for (const e of v.log || []) {
    const d = Math.floor((CFG.START_HOUR * 60 + (e.t || 0)) / 1440) + 1; if (d !== day) { day = d; L.push(`— ${d}일 —`); }
    L.push(`${clock(e.t)} ${tag[e.k] ? '[' + tag[e.k] + '] ' : ''}${fmt(e.key, e.a, role)}`);
  }
  return L.join('\n');
}
// HTML 백업: 브라우저로 바로 열어 읽는 한 장짜리 기록
function logHtml(ui) {
  const v = ui.view(); if (!v) return '';
  const role = v.role, pr = role === 'ren' ? 'akechi' : 'ren';
  const tag = { self: '나', see: '봄', hear: '들음', radio: '무전', pa: '안내', chat: '말' };
  const H = [];
  const jr = (v.me && v.me.journal) || [];
  if (jr.length) H.push(`<h2>내 일기</h2>${jr.map((e) => `<div class="je"><time>${e.day}일 ${clock(e.t)} · ${esc(zname(e.zone))}</time><p>${esc(e.text)}</p></div>`).join('')}`);
  if (v.diary && v.diary.length) H.push(`<h2>생존일지</h2>${v.diary.map((e) => `<div class="de"><b>${e.day}일째${e.last ? ' (마지막 날)' : ''}</b>${(e.feats || []).map((f) => `<div class="ft">${esc(featText(f))}</div>`).join('')}${['ren', 'akechi'].map((q) => (e.picks[q] || e.lines[q]) ? `<div><span class="dn">${esc(NAMES[q])}</span> ${e.picks[q] ? `<i>${esc(fmt(e.picks[q].type + '.same', e.picks[q].a, '_'))}</i>` : ''}${e.lines[q] ? ` “${esc(e.lines[q])}”` : ''}</div>` : '').join('')}</div>`).join('')}`);
  let day = 0; const rows = [];
  for (const e of v.log || []) {
    const d = Math.floor((CFG.START_HOUR * 60 + (e.t || 0)) / 1440) + 1;
    if (d !== day) { day = d; rows.push(`<li class="day">${d}일</li>`); }
    const txt = fmt(e.key, e.a, role), who = e.k === 'chat' ? (txt.startsWith(NAMES[role]) ? ' me' : txt.startsWith(NAMES[pr]) ? ' pt' : '') : '';
    rows.push(`<li class="k-${esc(e.k)}${who}"><time>${clock(e.t)}</time><span class="tg">${tag[e.k] || ''}</span><span class="tx">${esc(txt)}</span></li>`);
  }
  H.push(`<h2>기록</h2><ul class="log">${rows.join('')}</ul>`);
  const css = `body{margin:0;background:#0d0d0f;color:#e8e6e1;font:15px/1.7 'Galmuri11','Apple SD Gothic Neo','Malgun Gothic',monospace}main{max-width:720px;margin:0 auto;padding:32px 18px 64px}h1{font-size:22px;letter-spacing:.12em;margin:0 0 4px}.sub{color:#8a877f;font-size:13px;margin-bottom:28px}h2{font-size:15px;letter-spacing:.2em;border-bottom:1px solid #333;padding-bottom:6px;margin:36px 0 12px}.je,.de{border-left:2px solid #444;padding:4px 0 4px 12px;margin:10px 0}.je time{color:#8a877f;font-size:12px}.je p{margin:2px 0;white-space:pre-wrap}.ft{color:#b9b6ad;font-size:13px}.dn{font-weight:bold}ul.log{list-style:none;padding:0;margin:0}ul.log li{display:grid;grid-template-columns:52px 40px 1fr;gap:6px;padding:3px 0;border-bottom:1px dashed #1f1f22}ul.log li.day{display:block;text-align:center;color:#8a877f;letter-spacing:.3em;border:0;padding:18px 0 6px}time{color:#6f6c65;font-size:12px}.tg{color:#8a877f;font-size:12px}.k-pa .tx,.k-radio .tx{color:#d9c37a}.k-see .tx,.k-hear .tx{color:#b9b6ad}.k-chat .tx{font-weight:bold}.k-chat.me .tx{color:#ffffff}.k-chat.pt .tx{color:#e07a6a}@media print{body{background:#fff;color:#000}.k-chat.pt .tx{color:#a33}}`;
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>새벽 다섯 시 — ${esc(NAMES[role])}의 기록</title><style>${css}</style></head><body><main><h1>새벽 다섯 시</h1><div class="sub">${esc(NAMES[role])}의 기록 · 백업 ${esc(new Date().toLocaleString('ko-KR'))}</div>${H.join('')}</main></body></html>`;
}
async function saveLogHtml(ui) {
  const html = logHtml(ui); if (!html) return;
  await saveBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `saebyeok-기록-${NAMES[ui.view().role]}-${new Date().toISOString().slice(0, 10)}.html`);
}
async function saveBlob(blob, name) {
  const dl = await dlP;
  if (dl) { try { await dl.save({ filename: name, data: blob }); toast('기록을 백업했다'); } catch (err) { if (!err || err.code !== 'declined') toast('여기서는 저장할 수 없다'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('기록을 백업했다');
}
async function saveLogText(ui) {
  const txt = logText(ui); if (!txt) return;
  const name = `saebyeok-기록-${NAMES[ui.view().role]}-${new Date().toISOString().slice(0, 10)}.txt`;
  const blob = new Blob(['\ufeff' + txt], { type: 'text/plain;charset=utf-8' });
  const dl = await dlP;
  if (dl) { try { await dl.save({ filename: name, data: blob }); toast('기록을 백업했다'); } catch (err) { if (!err || err.code !== 'declined') toast('여기서는 저장할 수 없다'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('기록을 백업했다');
}
async function copyLogText(ui) {
  const txt = logText(ui); if (!txt) return;
  try { await navigator.clipboard.writeText(txt); toast('기록을 복사했다'); }
  catch { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast('기록을 복사했다'); } catch { toast('복사하지 못했다'); } t.remove(); }
}
async function saveResultImage(ui) {
  const L = ui.lastCard; if (!L) return;
  const { c, role, story, ek, pek } = L, pr = role === 'ren' ? 'akechi' : 'ren';
  try { await document.fonts.load('20px Galmuri'); await document.fonts.load('bold 20px Galmuri'); } catch (e) { /* 기본 글꼴로 */ }
  const Wd = 720, pad = 44, fs = 20, lh = 32;
  const cv = document.createElement('canvas'); const g = cv.getContext('2d');
  const e = c.end || {}, RV = c.reveal || {};
  const blocks = [['h', '새벽 다섯 시'], ['s', `${e.day || 1}일째 — ${RESULT_CARD.ends[e.reason] || RESULT_CARD.title}`], ['gap'], ['p', endingText(c, role)]];
  if (RV.partnerOpen) blocks.push(['gap'], ['q', `${NAMES[pr]}의 기억 — ${endingText(c, pr)}`]);
  blocks.push(['gap']);
  for (const q of ['ren', 'akechi']) blocks.push(['p', `${NAMES[q]} · ${RESULT_CARD.fate[c.players[q].fate]}${c.epilogue[q] ? `  “${c.epilogue[q]}”` : ''}`]);
  if (story.length) { blocks.push(['gap'], ['b', '그날 밤의 일']); for (const l of story) blocks.push(['p', l]); }
  for (const q of [role, pr]) if (c.secrets && c.secrets[q] && c.secrets[q].length) {
    blocks.push(['gap'], ['b', `${NAMES[q]}가 끝까지 숨긴 것`]);
    for (const x of c.secrets[q]) blocks.push(['p', `${x.kept ? '■' : '□'} ${secretLine(x)}`]);
  }
  blocks.push(['gap'], ['s', '@nyamaker']);
  const font = (b) => `${b ? 'bold ' : ''}${fs}px Galmuri, monospace`;
  const wrap = (t, b) => { g.font = font(b); const out = []; let cur = ''; for (const ch of String(t)) { if (ch === '\n') { out.push(cur); cur = ''; continue; } if (g.measureText(cur + ch).width > Wd - pad * 2) { out.push(cur); cur = ch; } else cur += ch; } if (cur) out.push(cur); return out; };
  const lines = [];
  for (const [k, t] of blocks) { if (k === 'gap') { lines.push([k, '']); continue; } for (const w of wrap(t, k === 'h' || k === 'b')) lines.push([k, w]); }
  cv.width = Wd; cv.height = pad * 2 + lines.length * lh;
  g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(14, 14, cv.width - 28, cv.height - 28);
  g.fillStyle = '#fff'; g.textBaseline = 'top';
  lines.forEach(([k, t], i) => { g.font = font(k === 'h' || k === 'b'); g.globalAlpha = k === 's' || k === 'q' ? 0.65 : 1; g.fillText(t, pad, pad + i * lh); });
  g.globalAlpha = 1;
  const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
  const name = `saebyeok-${e.day || 1}일-${NAMES[role]}.png`;
  const dl = await dlP;
  if (dl) {
    try { await dl.save({ filename: name, data: blob }); toast('이미지를 저장했다'); }
    catch (err) { if (!err || err.code !== 'declined') toast('여기서는 저장할 수 없다'); }
    return;
  }
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('이미지를 저장했다');
}

const ZONES_OUT = { eaves: 1, checkpoint: 1, market: 1, pump: 1, roof: 1 };
function startSnow() {
  const cv = $('#snow'); if (!cv) return;
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flakes = Array.from({ length: 46 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 0.18 + Math.random() * 0.4, dx: -0.12 - Math.random() * 0.2, s: Math.random() < 0.25 ? 2 : 1 }));
  let shown = null;
  const draw = () => {
    const want = !!ui.snowOn && !document.hidden;
    if (want !== shown) { shown = want; g.clearRect(0, 0, W, H); cv.hidden = !want; }
    if (want) {
      g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.85)';
      for (const f of flakes) { if (!still) { f.y += f.v; f.x += f.dx; if (f.y > H) { f.y = -2; f.x = Math.random() * W; } if (f.x < 0) f.x = W; } g.fillRect(f.x | 0, f.y | 0, f.s, f.s); }
    }
    if (!still) requestAnimationFrame(draw); else setTimeout(draw, 1000);
  };
  draw();
}

function toast(msg, ms = 1800) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, ms);
}

// ── 입력 ───────────────────────────────────────────────────
document.addEventListener('pointerdown', () => { if (SFX.soundOn()) SFX.unlock(); }, { passive: true });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button, [data-cmd], [data-move], [data-sheet], [data-pg], [data-act]');
  if (!b) { if (e.target.id === 'sheet') ui.close(); return; }
  const d = b.dataset;
  if (b.classList.contains('hs')) {
    const w = $('#scenewrap'); if (w) { w.classList.remove('tapfx'); void w.offsetWidth; w.classList.add('tapfx'); }
    b.classList.remove('pressed'); void b.offsetWidth; b.classList.add('pressed');
    if (d.hsoff) { toast(d.hsmsg || (d.hs === 'pipe' ? '이미 확인했다.' : '지금은 갈 수 없다.')); return; }
    if (b.classList.contains('busy')) { toast('하던 일부터 마무리해야 한다.'); return; }
    try { localStorage.setItem('saebyeok-hs-seen', '1'); } catch { /* */ }
    document.body.classList.add('hs-seen');
  }
  if (d.act === 'actMore') { ui.actMore = !ui.actMore; return; }
  if (d.act === 'nbZone') { ui.nbZone = ui.nbZone === d.z ? null : d.z; ui.refresh(); return; }
  if (d.act === 'autoSearch') { ui.autoSearch = !ui.autoSearch; ui.refresh(); return; }
  if (d.act === 'dlgNext') { const st = ui.dq && ui.dq[ui.role]; if (st) { if (st.queue.length) st.skip = true; else st.at = Date.now() - 60000; } ui.prev.dlg = null; ui.refresh(); return; }
  if (d.tab) { ui.tab = d.tab; ui.paneKey = null; ui.refresh(); return; }
  if (d.act === 'focusSay') { ui.tab = 'chat'; ui.paneKey = null; ui.refresh(); const i = $('#say'); if (i) i.focus(); return; }
  if (d.act === 'baseFold') { ui.baseOpen = !ui.baseOpen; ui.paneKey = null; ui.refresh(); return; }
  if (d.act === 'voteNo') { ui.voteNo = d.k; ui.refresh(); return; }
  if (d.dpick !== undefined) { ui.dpick[ui.role] = ui.dpick[ui.role] === +d.dpick ? -1 : +d.dpick; ui.refresh(); return; }
  if (d.act === 'startDay') { const i = $('#diaryLine'); ui.send({ type: 'diary', pick: ui.dpick[ui.role] ?? -1, line: i ? i.value : ui.dline[ui.role] || '' }); ui.send({ type: 'startDay' }); return; }
  if (d.mz) { ui.markZone = d.mz; ui.prev.sheetBody = null; ui.renderSheet(ui.view()); return; }
  if (d.pg) { ui.page[ui.role] = Math.max(0, (ui.page[ui.role] || 0) + +d.pg); ui.refresh(); return; }
  if (d.ppick) { ui.pick[ui.role] = d.ppick; ui.refresh(); return; }
  if (d.act === 'ready') { ui.send({ type: 'ready', pick: ui.pick[ui.role] || 'light' }); return; }
  if (d.role) { ui.role = d.role; ui.prev = {}; ui.logScrolled = false; ui.refresh(); return; }
  if (d.move) {
    const v = ui.view(); const ex = v && v.zone.exits.find((e) => e.to === d.move);
    if (ex && ex.far) { ui.open('route'); return; }
    if (ex && ex.why) { toast(WHY[ex.why] || '갈 수 없다.'); return; }
    ui.send({ type: 'move', to: d.move }); if (ui.sheet === 'map') ui.close(); return;
  }
  if (d.cmd) { let cmd; try { cmd = d.cmd.startsWith('{') ? JSON.parse(d.cmd) : { type: d.cmd }; } catch { return; } ui.send(cmd); if (ui.sheet && ['use', 'give', 'drop', 'sill', 'stash', 'pick'].includes(cmd.type)) ui.sel = null; if (ui.sheet === 'act' || ui.sheet === 'route' || (ui.sheet === 'near' && !['give'].includes(cmd.type)) || (ui.sheet === 'bag' && ['fill', 'hide'].includes(cmd.type))) ui.close(); return; }
  if (d.sheet) { ui.logScrolled = false; ui.open(d.sheet); return; }
  if (d.sel) { ui.sel = ui.sel === d.sel ? null : d.sel; ui.prev.sheetBody = null; ui.renderSheet(ui.view()); return; }
  if (d.sig) { ui.send({ type: 'signal', which: d.sig }); ui.sigOpen = false; ui.refresh(); return; }
  if (d.act === 'sceneToggle') { const big = !document.body.classList.contains('scene-big'); document.body.classList.toggle('scene-big', big); store.set('saebyeok-scene2', big ? 'big' : 'normal'); ui.tagsHtml = ''; return; }
  if (d.act === 'sigs') { ui.sigOpen = !ui.sigOpen; ui.prev.quick = null; ui.refresh(); return; }
  if (d.dev) { ui.send({ type: 'dev', ...JSON.parse(d.dev) }); return; }
  if (d.act === 'close') { ui.close(); return; }
  if (d.act === 'tipClose') { ui.tipCur = null; ui.prev = {}; ui.refresh(); return; }
  if (d.act === 'armLast') { ui.lastArm = Date.now(); ui.prev = {}; ui.refresh(); return; }
  if (d.act === 'hints') { ui.hints = !ui.hints; store.set('saebyeok-hints', ui.hints ? 'on' : 'off'); ui.prev = {}; ui.refresh(); return; }
  if (d.hmove) { const v = ui.view(); const ex = v && v.zone.exits.find((e) => e.to === d.hmove); if (ex && ex.far) { ui.open('route'); return; } ui.send({ type: 'move', to: d.hmove }); return; }
  if (d.act === 'home') { document.querySelectorAll('.coach-target').forEach((el) => el.classList.remove('coach-target')); document.body.classList.remove('tut'); ui.close(); location.hash = ''; showLobby(); return; }
  if (d.act === 'sound') { SFX.setSound(!SFX.soundOn()); ui.cues(ui.view()); return; }
  if (d.act === 'resNext') { ui.resStage = ui.resStage || {}; const vv = ui.view(); if (vv) ui.resStage[vv.role] = 2; ui.prev = {}; ui.refresh(); return; }
  if (d.act === 'saveImg') { saveResultImage(ui); return; }
  if (d.act === 'logSave') { saveLogText(ui).catch((err) => { console.error(err); toast('백업하지 못했다'); }); return; }
  if (d.act === 'logHtml') { saveLogHtml(ui).catch((err) => { console.error(err); toast('백업하지 못했다'); }); return; }
  if (d.act === 'logCopy') { copyLogText(ui).catch((err) => { console.error(err); toast('복사하지 못했다'); }); return; }
  if (d.act === 'restart') { ui.resStage = {}; ui.lastCard = null; }
  if (d.act === 'restart') { ui.coachTarget = null; ui.prev = {}; ui.page = {}; ui.pick = {}; ui.line = {}; ui.dpick = {}; ui.dline = {}; ui.host.restart(); ui.close(); ui.prev = {}; ui.refresh(); return; }
  if (d.act === 'search') { ui.send({ type: 'search' }); if (ui.sheet === 'near') ui.close(); return; }
  if (d.act === 'local') { startLocal(); return; }
  if (d.act === 'mode') { ui.mode = d.m; document.querySelectorAll('#modePick .mp').forEach((b) => b.classList.toggle('on', b.dataset.m === d.m)); return; }
  if (d.act === 'tutorial') { ui.coachTarget = null; ui.prev = {}; ui.start(new TutorialHost(), 'ren'); return; }
  if (d.act === 'coachNext') { ui.host.next(); ui.prev.coach = null; ui.refresh(); return; }
  if (d.act === 'coachSkip') { ui.host.skipChapter(); ui.prev.coach = null; ui.close(); ui.refresh(); return; }
  if (d.act === 'create') { createRoom(); return; }
  if (d.act === 'join') { joinRoom($('#codeIn').value); return; }
  if (d.pick) { pickRole(d.pick); return; }
});
// PC 단축키: S 뒤지기 · 1~4 지금 뜬 선택 · A 행동 · B 가방 · M 지도 · J 일지 · N 주변 · G 할 일 · Enter 말하기 · Esc 닫기
const KEY_SHEETS = { KeyA: 'act', KeyB: 'bag', KeyM: 'map', KeyJ: 'log', KeyN: 'near', KeyG: 'goals' };
document.addEventListener('keydown', (e) => {
  if (!document.body.classList.contains('ingame') || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const ae = document.activeElement;
  if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) { if (e.key === 'Escape') ae.blur(); return; }
  const v = ui.view(); if (!v || v.phase !== 'play') return;
  const vis = (el) => el && !el.hidden && el.offsetParent !== null;
  if (e.key === 'Escape') { if (!$('#sheet').hidden) { ui.close(); e.preventDefault(); } return; }
  if (e.code === 'KeyS') { e.preventDefault(); ui.send({ type: 'search' }); return; }
  if (/^Digit[1-4]$/.test(e.code)) {
    const n = +e.code.slice(5) - 1;
    const pool = [...document.querySelectorAll('#streakCard:not([hidden]) .sk-b .btn, #prompt:not([hidden]) .btn, #task:not([hidden]) .btn')].filter((b) => vis(b) && !b.disabled);
    if (pool[n]) { e.preventDefault(); pool[n].click(); }
    return;
  }
  if (KEY_SHEETS[e.code]) { e.preventDefault(); if (!$('#sheet').hidden && ui.sheet === KEY_SHEETS[e.code]) ui.close(); else { ui.logScrolled = false; ui.open(KEY_SHEETS[e.code]); } return; }
  if (e.key === 'Enter') { const i = $('#say'); if (vis(i)) { e.preventDefault(); i.focus(); } }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'sayForm') {
    const i = $('#say'); const raw = i.value.trim();
    if (raw) {
      // *행동* 부분은 서술로, 나머지는 대사로
      const acts = [...raw.matchAll(/\*([^*]+)\*/g)].map((m) => m[1].trim()).filter(Boolean);
      const speech = raw.replace(/\*[^*]*\*/g, ' ').replace(/\s+/g, ' ').trim();
      for (const a of acts) ui.send({ type: 'emote', text: a });
      // '@표정 대사' → 스탠딩 표정
      const fm = speech.match(/^@(\S{1,8})\s+(.+)$/);
      if (fm) { ui.face = fm[1]; ui.send({ type: 'say', text: fm[2], face: fm[1] }); }
      else if (speech) ui.send({ type: 'say', text: speech, face: ui.face || null });
      if (!acts.length && !speech) ui.send({ type: 'emote', text: raw });
    }
    i.value = ''; ui.typingOn = false;
  }
  if (e.target.id === 'markForm') { const i = $('#markText'); if (i.value.trim()) ui.send({ type: 'mark', zone: ui.markZone || ui.view().me.zone, tag: 'custom', text: i.value }); i.value = ''; }
  if (e.target.id === 'journalForm') { const i = $('#journalIn'); if (i.value.trim()) ui.send({ type: 'journal', text: i.value }); i.value = ''; }
  if (e.target.id === 'frostForm') { const i = $('#frostIn'); if (i.value.trim()) ui.send({ type: 'frost', text: i.value }); i.value = ''; }
  if (e.target.id === 'carveForm') { const i = $('#carveIn'); if (i.value.trim()) ui.send({ type: 'carve', text: i.value }); i.value = ''; }
  if (e.target.id === 'noteForm') { const i = $('#note'); if (i.value.trim()) ui.send({ type: 'note', text: i.value }); i.value = ''; }
  if (e.target.id === 'epiForm') { const i = $('#epi'); ui.send({ type: 'epilogue', text: i.value }); i.value = ''; i.blur(); ui.prev.resultBody = null; }
});
// 키보드가 올라오면 화면 높이를 실제 보이는 높이에 맞추고, 무대와 입력창만 남긴다.
// '입력 중' 모드는 초점이 아니라 실제 키보드가 떠 있는지로 정한다(뒤로 가기로 키보드만 내려도 풀리게).
{
  const vv = window.visualViewport;
  let maxH = 0;
  const kbOpen = () => (vv ? vv.height : window.innerHeight) < maxH - 120;
  const sync = () => {
    const h = vv ? vv.height : window.innerHeight;
    maxH = Math.max(maxH, h);
    document.documentElement.style.setProperty('--appH', Math.round(h) + 'px');
    const typing = kbOpen() && document.activeElement === $('#say');
    document.body.classList.toggle('typing', typing);
    if (document.body.classList.contains('ingame')) window.scrollTo(0, 0);
  };
  if (vv) { vv.addEventListener('resize', sync); vv.addEventListener('scroll', sync); }
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', () => { maxH = 0; setTimeout(sync, 300); });
  document.addEventListener('focusin', (e) => { if (e.target.id === 'say') { setTimeout(sync, 80); setTimeout(sync, 400); } });
  document.addEventListener('focusout', (e) => { if (e.target.id === 'say') setTimeout(sync, 150); });
  sync();
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'diaryLine') ui.dline[ui.role] = e.target.value;
  if (e.target.id === 'say') {
    const on = e.target.value.length > 0;
    if (on !== ui.typingOn) { ui.typingOn = on; ui.host.send(ui.role, { type: 'typing', on }); }
  }
});

// ── 로비 ───────────────────────────────────────────────────
let pendingCode = null;
function showLobby() {
  document.body.classList.remove('ingame', 'danger');
  $('#game').hidden = true; $('#lobby').hidden = false; $('#result').hidden = true;
  $('#online').hidden = LOCAL_ONLY; $('#localNote').hidden = !LOCAL_ONLY;
  $('#rolePick').hidden = true;
  $('#modePick').hidden = !survivalOpen();
  if (!survivalOpen()) ui.mode = 'story';
}
function startLocal() { const h = ui.host && ui.host.local ? ui.host : new LocalHost(); if ((h.s.mode || 'story') !== (ui.mode || 'story')) { h.s = createGame((Math.random() * 1e9) | 0, Date.now(), { dev: true, mode: ui.mode, archive: archiveOf(h.s) }); h.save(); } ui.start(h, 'ren'); }
async function createRoom() {
  try {
    const dev = new URLSearchParams(location.search).has('dev') ? '?dev=1' : '';
    const q = new URLSearchParams(dev ? { dev: '1' } : {}); if (ui.mode === 'survival') q.set('mode', 'survival');
    const r = await fetch('/api/room' + (q.toString() ? '?' + q : ''), { method: 'POST' });
    const { code } = await r.json();
    location.hash = code; joinRoom(code);
  } catch { toast('방을 만들 수 없다. 배포 상태를 확인하세요.'); }
}
async function joinRoom(raw) {
  const code = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 5) { toast('방 코드는 다섯 글자'); return; }
  try {
    const info = await (await fetch(`/api/room/${code}/info`)).json();
    if (!info.exists) { toast('없는 방이다.'); return; }
    pendingCode = code;
    const mine = ['ren', 'akechi'].filter((r) => store.get(`sb:${code}:${r}`));
    if (mine.length === 1) { pickRole(mine[0]); return; }
    $('#rolePick').hidden = false;
    $('#rolePick').innerHTML = `<p>방 <b>${code}</b> — 누구로 할까?</p><div class="row">${['ren', 'akechi'].map((r) => `<button class="btn${info.taken[r] && !store.get(`sb:${code}:${r}`) ? ' off' : ''}" data-pick="${r}"${info.taken[r] && !store.get(`sb:${code}:${r}`) ? ' disabled' : ''}>${NAMES[r]}${info.taken[r] ? ' (자리 있음)' : ''}</button>`).join('')}</div>`;
  } catch { toast('연결할 수 없다.'); }
}
function pickRole(r) { if (!pendingCode) return; location.hash = pendingCode; ui.start(new RemoteHost(pendingCode, r), r); }

// 버튼 아이콘
const TB = { bNear: ['eye', '주변'], bAct: ['act', '행동'], bBag: ['bag', '가방'], bMap: ['map', '지도'], bLog: ['book', '일지'], bDev: ['gear', '도구'] };
for (const [id, [ic, label]] of Object.entries(TB)) $('#' + id).innerHTML = `${icon(ic, 17)}<span class="tl">${label}</span>`;
$('#bHome').innerHTML = icon('home', 16);
startSnow();
const sc = $('#scene'); sc.width = W; sc.height = H;

showLobby();
if (!LOCAL_ONLY && /^#[A-Z0-9]{5}$/.test(location.hash)) joinRoom(location.hash.slice(1));
