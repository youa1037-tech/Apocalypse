// 새벽 다섯 시 · 연습 판(튜토리얼)
// 혼자 렌을 맡고, 아케치는 정해진 대로 움직이는 대역이다.
// 설명 카드(info)가 떠 있는 동안 시계가 멈추고, 직접 해 보는 단계에서만 시간이 흐른다.
// 문장은 각 단계의 text만 고치면 된다. target은 깜빡일 화면 요소(CSS 선택자).
import { createGame, applyCommand, advance, viewFor, addItem, spawnZombie, radioLink } from './engine.js';

const bagHas = (s, r, k) => Object.values(s.items).some((i) => i.loc.bag === r && i.kind === k);
const P = (s) => s.players.ren, A = (s) => s.players.akechi;

// 챕터: 배너와 코치 카드 머리에 뜬다
export const CHAPTERS = [
  { code: 'CH.01', name: '처마 밑', sub: '뒤지기 · 줍기' },
  { code: 'CH.02', name: '검문과 숙직실', sub: '이동 · 검사 · 구호함 · 상태' },
  { code: 'CH.03', name: '창 너머', sub: '손짓 · 창틀 · 무전' },
  { code: 'CH.04', name: '옥상', sub: '좀비 · 옥상 문' },
  { code: 'CH.05', name: '둘이서', sub: '붙잡기' },
];

// 아케치가 가르친다. text = 아케치의 말(또는 몸짓), tip = 무엇을 누르는지 한 줄.
// sp: 'akechi' 아케치가 말함 · 'info' 안내 · wait: 지켜보는 단계
export const STEPS = [
  { id: 'hello', info: true, ch: 0, sp: 'info', title: '연습 판',
    text: '렌을 맡는다. 아케치가 옆에서 알려 준다. 장면 속 물건을 누르면 그대로 행동한다. 누를 수 있는 곳엔 모서리 꺾쇠가 있다.',
    tip: '카드가 떠 있는 동안은 시간이 멈춘다. [다음으로]를 누르자.' },
  { id: 'search', ch: 0, sp: 'akechi', target: '[data-hs="snow"]', title: '뒤지기',
    text: '“처마 밑부터 뒤져. 빈손으로 들어가면 곤란해.”',
    tip: '장면 아래 눈 쌓인 바닥을 누른다. 막대가 다 차면 끝.',
    done: (s) => (P(s).searches.eaves || 0) >= 1 && !(P(s).task && P(s).task.kind === 'search') },
  { id: 'pick', ch: 0, sp: 'akechi', target: '#bBag', title: '줍기',
    text: '“그거 배터리야. 챙겨.”',
    tip: '[가방] → ‘이곳 바닥’에서 배터리를 누른다.',
    done: (s) => bagHas(s, 'ren', 'battery') },
  { id: 'loot', info: true, ch: 0, sp: 'akechi', title: '파밍',
    text: '“밖에선 한 번 뒤져선 다 안 나와. 같은 자리를 이어 뒤질수록 깊이 있던 게 나오는데, 소리도 커져. 소리가 차면 몰려온다.”',
    tip: '뒤진 직후 장면 위에 [한 번 더]/[빠지기] 카드가 뜬다 — 소음 %를 보고 고른다. 가방은 5칸(물통은 2칸). 아침 06:00마다 한 사람에 물 1 · 식량 1이 든다.' },
  { id: 'move', ch: 1, sp: 'akechi', target: '[data-hs="go-checkpoint"]', title: '이동',
    text: '“검문대로 가. 장면 가장자리 화살표가 길이야.”',
    tip: '장면 왼쪽 끝 ◀ 화살표를 누른다. [지도]로도 갈 수 있다.',
    done: (s) => P(s).zone === 'checkpoint' && !P(s).task },
  { id: 'inspect', ch: 1, sp: 'akechi', target: '[data-hs="desk"]', title: '검사',
    text: '“검사원이 기다린다. 소매부터 걷어.”',
    tip: '장면 속 접수대 탁자를 누르면 검사를 받는다.',
    done: (s) => P(s).passed },
  { id: 'enter', ch: 1, sp: 'akechi', target: '[data-hs="shutter"]', title: '들어가기',
    text: '“들어가. 난 조금 있다 갈게.”',
    tip: '반쯤 내린 셔터를 누르면 숙직실로 들어간다.',
    done: (s) => P(s).zone === 'dorm' && !P(s).task },
  { id: 'box', ch: 1, sp: 'akechi', target: '[data-hs="box"]', title: '구호함',
    text: '“구호함부터 열어. 식량, 붕대, 진단 키트… 여기 있는 게 우리 비축분이야.”',
    tip: '빨간 십자 상자를 누르면 가방 화면이 열린다. 구호함 칸에서 식량을 눌러 가방에 넣는다.',
    done: (s) => bagHas(s, 'ren', 'food') },
  { id: 'status', ch: 1, sp: 'akechi', target: '#me', title: '상태창',
    enter: (s) => { const p = P(s); p.stamina = Math.min(p.stamina, 30); p.cold = Math.max(p.cold || 0, 40); },
    text: '“얼굴이 하얘. 기력 떨어지면 뛰지도 못해. 네 상태부터 봐.”',
    tip: '오른쪽 위 내 이름 칸 → 상태창(체력 · 기력 · 추위). [가방] → 식량 → [쓰기]로 먹으면 기력 +20. 추위는 안에 있으면 풀리고, 담요가 막아 준다.',
    done: (s) => P(s).stamina >= 45 },
  { id: 'signal', ch: 2, sp: 'akechi', target: '#chan', title: '창 너머',
    text: '(창 너머에서 아케치가 입 모양으로 무언가 말한다. 들리지 않는다.)',
    tip: '유리 너머로는 말이 안 닿는다. 입력창 왼쪽 [창 너머 · 손짓] → [기다려].',
    done: (s) => s.logs.ren.some((e) => e.key === 'signalGlass' && e.a.who === 'ren') },
  { id: 'sill', ch: 2, sp: 'akechi', target: '#bBag', title: '창틀',
    text: '(아케치가 창틀을 손가락으로 두드린다. 배터리를 달라는 손짓이다.)',
    tip: '[가방] → 배터리 → [창틀에 두기]. 아케치가 가져가 무전기를 고친다.',
    auto: (s, h) => {
      const a = A(s);
      if (a.task) return;
      const bat = Object.values(s.items).find((i) => i.kind === 'battery' && i.loc.sill);
      if (bat) h.partner({ type: 'pick', item: bat.id });
      else if (bagHas(s, 'akechi', 'battery')) { const r = Object.values(s.items).find((i) => i.loc.bag === 'akechi' && i.kind === 'radio_broken'); if (r) h.partner({ type: 'use', item: r.id }); }
    },
    done: (s) => !!radioLink(s),
    after: (s, h) => h.partnerSay('…들려? 이제 떨어져 있어도 말이 닿아.') },
  { id: 'say', ch: 2, sp: 'akechi', target: '#sayForm', title: '무전',
    text: '“무전은 소리가 나. 바깥에서 오래 떠들면 몰려온다. 아무 말이나 해 봐.”',
    tip: '맨 아래 입력창에 써서 보낸다. *별표*로 감싸면 대사가 아니라 행동이 된다.',
    done: (s) => s.logs.ren.some((e) => (e.key === 'sayRadio' && e.a.who === 'ren') || e.key === 'emote.self'),
    after: (s, h) => h.partnerSay('들려. 거기 있어.') },
  { id: 'roof', ch: 3, sp: 'akechi', target: '[data-hs="door"]', title: '옥상',
    text: '“옥상 문 열고 올라가 봐. 아래가 다 보여.”',
    tip: '장면 오른쪽 계단 문을 눌러 연 다음, 오른쪽 끝 ▶ 화살표로 올라간다.',
    done: (s) => P(s).zone === 'roof' && !P(s).task },
  { id: 'zombie', ch: 3, sp: 'akechi', target: '[data-hs="zombie"]', title: '좀비',
    enter: (s) => { spawnZombie(s, 'roof'); s.speed = 1; },
    text: '“하나 온다. 밀쳐 내든 맞서든 해. 멍하니 서 있지 말고.”',
    tip: '장면 속 좀비를 누르면 [밀어내기]·[맞서기]가 뜬다. 달려들기 직전엔 입력창 위가 까매진다. 연습에선 물리지 않는다.',
    done: (s) => { const z = Object.values(s.zombies)[0]; return !z || z.st === 'stun'; },
    after: (s) => { s.zombies = {}; s.speed = 2; } },
  { id: 'lock', ch: 3, sp: 'akechi', target: '[data-hs="door"]', title: '잠그기',
    text: '“내려가서 문 잠가. 밤엔 그게 전부야.”',
    tip: '계단실 문을 눌러 숙직실로 내려간 뒤, 안에서 계단 문을 눌러 잠근다. 문 막대가 닳으면 같은 문을 눌러 몸으로 버틴다.',
    done: (s) => s.roofDoor.locked && P(s).zone === 'dorm' && !(P(s).task && P(s).task.kind === 'lock') },
  { id: 'partnerIn', ch: 4, sp: 'info', wait: true, title: '아케치',
    text: '아케치가 검문을 지나 들어오는 중이다…',
    enter: (s) => { s.speed = 4; },
    auto: (s, h) => {
      const a = A(s);
      if (a.task) return;
      if (a.zone === 'eaves') h.partner({ type: 'move', to: 'checkpoint' });
      else if (a.zone === 'checkpoint' && !a.passed) h.partner({ type: 'inspect' });
      else if (a.zone === 'checkpoint') h.partner({ type: 'move', to: 'dorm' });
    },
    done: (s) => A(s).zone === 'dorm' && !A(s).task,
    after: (s) => { s.speed = 2; } },
  { id: 'hold', ch: 4, sp: 'akechi', target: '#bNear', title: '붙잡기',
    text: '(아케치가 말없이 문 쪽으로 걸어간다.)',
    tip: '[주변] → 아케치 카드 → [붙잡기]. 붙잡힌 쪽은 놓거나 뿌리칠 수 있다. 그냥 보내는 것도 선택이다.',
    enter: (s, h) => { s.speed = 1; h.partner({ type: 'move', to: 'checkpoint' }); },
    auto: (s, h) => {
      const a = A(s);
      if (a.task) return;
      if (a.zone === 'checkpoint') h.partner({ type: 'move', to: 'dorm' });
      else if (a.zone === 'dorm') h.partner({ type: 'move', to: 'checkpoint' });
    },
    done: (s) => !!(A(s).task && A(s).task.blockedBy === 'ren') || A(s).zone === 'checkpoint',
    after: (s, h) => {
      if (A(s).task && A(s).task.blockedBy === 'ren') { h.partner({ type: 'yield' }); h.partnerSay('…알았어. 안 갈게.'); }
      else h.partnerSay('…잡을 줄 알았는데.');
      s.speed = 2;
    } },
  { id: 'spec', info: true, ch: 4, sp: 'akechi', title: '둘의 손',
    text: '“넌 손이 조용하고 빨라. 뒤지는 건 네가 맡아. 나는 먼저 치는 쪽이고, 위에서 내려다보면 뭐가 남았는지까지 보여.”',
    tip: '렌: 바깥 탐색 소음 -20% · 바깥 탐색·조제·문 덧대기 15% 빠름 / 아케치: 아무도 손대지 않은 좀비에 승산 +10% · 내려다보기·길 살피기로 좀비 종류와 남은 물건까지. [상태]에서 다시 볼 수 있다.' },
  { id: 'end', info: true, last: true, ch: 4, sp: 'akechi', title: '연습 끝',
    text: '“나머진 겪으면서 알게 될 거야. 처음 보는 일은 그때그때 한 줄씩 뜬다.”',
    tip: '06:00 아침마다 물·식량을 쓴다 · 05:00 이송 차량 · 둘 다 숙직실에 있고 문이 잠기면 장면 아래 줄 [넘기기]로 시간을 건너뛴다.' },
];

export class TutorialHost {
  constructor() {
    this.tutorial = true; this.local = false;
    this.reset();
  }
  reset() {
    const now = Date.now();
    const s = createGame((Math.random() * 1e9) | 0, now, { phase: 'play' });
    s.sched = s.sched.filter((e) => e.kind === 'intro');
    s.biteMode = 'none';
    s.speed = 2;
    addItem(s, 'light', { bag: 'ren' });
    for (const i of Object.values(s.items)) if (i.kind === 'battery') { i.loc = { zone: 'eaves' }; i.found = false; i.hidden = { ren: 1, akechi: 1 }; }
    this.s = s;
    this.step = 0;
  }
  get cur() { return STEPS[this.step]; }
  partner(cmd) {
    const s = this.s, was = s.paused;
    s.paused = false;
    const r = applyCommand(s, 'akechi', cmd, Date.now());
    s.paused = was;
    return r;
  }
  partnerSay(text) { const s = this.s; s.logs.ren.push({ id: ++s.logSeq, t: s.t, k: 'radio', key: radioLink(s) ? 'sayRadio' : 'say', a: { who: 'akechi', text } }); s.logs.akechi.push({ id: ++s.logSeq, t: s.t, k: 'chat', key: 'say', a: { who: 'akechi', text } }); }
  next() {
    const st = this.cur;
    if (st && st.after) st.after(this.s, this);
    if (this.step < STEPS.length - 1) this.step++;
    const nx = this.cur;
    if (nx.enter) nx.enter(this.s, this);
  }
  tick() {
    const s = this.s, st = this.cur, now = Date.now();
    if (st.info) { if (!s.paused) { advance(s, now); s.paused = true; s.pauseReason = 'tutorial'; } s.lastReal = now; return; }
    if (s.pauseReason === 'tutorial') { s.paused = false; s.pauseReason = null; s.lastReal = now; }
    advance(s, now);
    if (st.auto) st.auto(s, this);
    if (st.done && st.done(s, this)) this.next();
  }
  view(role) { return viewFor(this.s, role, 0); }
  send(role, cmd) {
    if (this.s.pauseReason === 'tutorial') return { ok: false, err: 'tutorialPaused' };
    return applyCommand(this.s, role, cmd, Date.now());
  }
  restart() { this.reset(); }
}
