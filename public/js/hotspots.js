// 유리 너머에서 쓴 서리 글씨에 "두 번"이 있으면 창 칸이 두 번 두드리기가 된다
const twice = (v) => !!(v.zone.frost && !v.zone.frost.mine && /(두|2)\s*번/.test(v.zone.frost.text));
// 장면 직접 누르기 — 구역 그림 위의 "누를 수 있는 곳".
// 좌표는 장면 캔버스 기준(192×120). 지금은 외벽 처마(eaves)만 시제품으로 깔았다.
// 각 항목: { id, x, y, w, h, label, cmd | move | sheet, off, hot }
//   cmd   — 바로 보낼 명령(JSON)        move  — 옆 구역 이동(기존 data-move 흐름)
//   sheet — 시트 열기(주변·가방 등)      off   — 지금은 못 함(흐리게, 눌러도 안내만)
//   hot   — 지금 눌러 볼 만한 곳(깜빡임)

const ZONE_SPOTS = {
  eaves(v) {
    const m = v.me, out = [];
    const exit = (to) => v.zone.exits.find((e) => e.to === to);
    // 배수관 — 오는 길에 본 그 자리
    out.push({
      id: 'pipe', x: 166, y: 17, w: 17, h: 79, label: m.pipe ? '배수관 ✓' : '배수관',
      cmd: m.pipe ? null : { type: 'pipe' }, off: !!m.pipe, hot: !m.pipe && m.role === 'ren',
    });
    // 숙직실 창 — 두드리기
    out.push({ id: 'window', x: 112, y: 33, w: 48, h: 34, label: v.zone.frost ? `서리 「${v.zone.frost.text}」${twice(v) ? ' · 두 번 두드리기' : ''}` : '창 두드리기', cmd: { type: 'knock', ...(twice(v) ? { n: 2 } : {}) }, lt: true, hot: !!(v.zone.frost && !v.zone.frost.mine) });
    // 창틀 — 물건 두기·가져오기
    out.push({ id: 'sill', x: 106, y: 66, w: 60, h: 8, label: '창틀', sheet: 'bag', la: 'l' });
    // 눈 바닥 — 주변 뒤지기
    out.push({ id: 'snow', x: 6, y: 97, w: 92, h: 22, label: '주변 뒤지기', cmd: { type: 'search' } });
    // 왼쪽 끝 — 검문대 쪽으로
    const cp = exit('checkpoint');
    if (cp) out.push({ id: 'go-checkpoint', x: 0, y: 44, w: 16, h: 14, label: '◀ 검문대', move: 'checkpoint', off: !!cp.why, pin: 'l' });
    // 오른쪽 끝 — 비상계단(옥상)
    const rf = exit('roof');
    if (rf) out.push({ id: 'go-roof', x: 184, y: 44, w: 8, h: 14, label: '옥상 ▶', move: 'roof', off: !!rf.why, pin: 'r' });
    return out;
  },
  checkpoint(v) {
    const m = v.me, out = [];
    const ex = (to) => v.zone.exits.find((e) => e.to === to);
    // 접수대: 지금 이 자리에서 해야 할 일 하나
    let desk;
    if (v.busHere) desk = { label: '차에 타기', cmd: { type: 'board' }, hot: true };
    else if (v.checkpointOpen && !m.passed) desk = { label: '검사 받기', cmd: { type: 'inspect' }, hot: true };
    else if (v.checkpointOpen && m.passed && !m.signed && v.regOpen) desk = { label: '명단에 서명', cmd: { type: 'sign' }, hot: true };
    else desk = { label: v.checkpointOpen ? '접수대' : '접수대 · 닫힘', sheet: 'near' };
    out.push({ id: 'desk', x: 104, y: 70, w: 48, h: 16, la: 'l', lt: true, ...desk });
    const dm = ex('dorm');
    if (dm) out.push({ id: 'shutter', x: 112, y: 36, w: 62, h: 38, label: '셔터 안 · 숙직실로', move: 'dorm', off: !!dm.why, lt: true, msg: dm.why ? '검사를 받아야 들어갈 수 있다.' : '' });
    if (v.isDay) out.push({ id: 'road', x: 14, y: 22, w: 26, h: 52, label: '큰길 살피기', cmd: { type: 'scout' } });
    out.push({ id: 'snow', x: 6, y: 97, w: 92, h: 22, label: '주변 뒤지기', cmd: { type: 'search' } });
    const pin = (to, label, side, y) => { const e = ex(to); if (e) out.push({ id: 'go-' + to, x: side === 'l' ? 0 : 184, y, w: 8, h: 14, label, move: to, off: !!e.why, pin: side }); };
    pin('eaves', '◀ 처마', 'l', 40); pin('market', '◀ 상점가', 'l', 58); pin('pump', '급수소 ▶', 'r', 40); pin('worksite', '공사장 ▶', 'r', 58);
    return out;
  },
  dorm(v) {
    const m = v.me, out = [];
    const ex = (to) => v.zone.exits.find((e) => e.to === to);
    const listen = v.bcast && !m.listened;
    out.push({ id: 'radio', x: 114, y: 14, w: 28, h: 26, label: listen ? '방송 듣기' : '수신기', ...(listen ? { cmd: { type: 'listen' }, hot: true } : { sheet: 'near' }) });
    out.push({ id: 'box', x: 112, y: 54, w: 30, h: 16, label: '구호함', sheet: 'bag', la: 'l' });
    // 탁자 위 머그 — 상태만 이름에 담는다
    const tb = v.zone.table || [];
    if (tb.length) { const full = tb.filter((x) => x.full).length, hot = tb.filter((x) => x.hot).length; out.push({ id: 'mugs', x: 116, y: 46, w: 16, h: 9, label: full ? (hot ? '머그 · 김이 난다' : '머그 · 식었다') : '빈 머그', sheet: 'near', hot: hot > 0 && full > 0, la: 'l' }); }
    // 전기포트 — 렌에게만 손이 간다
    if (m.role === 'ren') out.push({ id: 'kettle', x: 136, y: 58, w: 8, h: 10, label: '전기포트', sheet: 'near', la: 'r' });
    const d = v.zone.door || {}, locked = d.locked;
    const plank = m.bag.some((i) => i.kind === 'plank');
    let door;
    if (d.broken) door = plank ? { label: '판자로 문 고치기', cmd: { type: 'reinforce' }, hot: true } : { label: '문 부서짐 · 판자 필요', off: true, msg: '판자가 있어야 고칠 수 있다.' };
    else if (d.scratching) door = m.task && m.task.kind === 'brace' ? { label: '버티는 중', off: true, msg: '어깨로 문을 받치고 있다.' } : { label: '몸으로 버티기', cmd: { type: 'brace' }, hot: true };
    else door = { label: locked ? '옥상 문 열기' : '옥상 문 잠그기', cmd: { type: locked ? 'unlock' : 'lock' }, hot: !locked && !v.isDay };
    out.push({ id: 'door', x: 152, y: 20, w: 30, h: 44, lt: true, ...door });
    out.push({ id: 'bed', x: 56, y: 28, w: 50, h: 54, label: '쉬기', cmd: { type: 'rest' }, lt: true });
    out.push({ id: 'win', x: 10, y: 18, w: 36, h: 36, label: v.zone.frost ? `서리 「${v.zone.frost.text}」${twice(v) ? ' · 두 번 두드리기' : ''}` : '창 두드리기', cmd: { type: 'knock', ...(twice(v) ? { n: 2 } : {}) }, hot: !!(v.zone.frost && !v.zone.frost.mine) });
    out.push({ id: 'stove', x: 14, y: 64, w: 18, h: 18, label: '거점 정비', sheet: 'near', la: 'l' });
    const pin = (to, label, side, y) => { const e = ex(to); if (e) out.push({ id: 'go-' + to, x: side === 'l' ? 0 : 184, y, w: 8, h: 14, label, move: to, off: !!e.why, pin: side }); };
    pin('checkpoint', '◀ 검문대', 'l', 58); pin('roof', '옥상 ▶', 'r', 66);
    return out;
  },
  roof(v) {
    const m = v.me, out = [];
    const ex = (to) => v.zone.exits.find((e) => e.to === to);
    const locked = v.zone.door && v.zone.door.locked, key = m.bag.some((i) => i.kind === 'key');
    const door = !locked ? { label: '숙직실로', move: 'dorm' } : key ? { label: '열쇠로 열기', cmd: { type: 'unlock' }, hot: true } : { label: '옥상 문 두드리기', cmd: { type: 'knock' } };
    out.push({ id: 'door', x: 144, y: 48, w: 24, h: 38, lt: true, ...door });
    if (v.isDay) out.push({ id: 'rail', x: 0, y: 62, w: 124, h: 22, label: '길 살피기', cmd: { type: 'scout' }, hot: true, la: 'c', lt: true });
    { const on = !!(m.beacon && m.beacon.on); out.push({ id: 'beacon', x: 127, y: 38, w: 14, h: 14, label: on ? '비상등 끄기' : '비상등 켜기', cmd: { type: 'beacon', on: !on }, hot: !on && !v.isDay, la: 'l', lt: true }); }
    out.push({ id: 'snow', x: 4, y: 88, w: 110, h: 30, label: '주변 뒤지기', cmd: { type: 'search' } });
    const e = ex('eaves'); if (e) out.push({ id: 'go-eaves', x: 0, y: 40, w: 8, h: 14, label: '◀ 비상계단', move: 'eaves', off: !!e.why, pin: 'l' });
    return out;
  },
  market(v) {
    const out = [];
    out.push({ id: 'shops', x: 6, y: 38, w: 180, h: 46, label: '가게 뒤지기', cmd: { type: 'search' }, hot: true, lt: true });
    if (v.zone.floor.length) out.push({ id: 'floor', x: 6, y: 98, w: 96, h: 20, label: '바닥 줍기', sheet: 'bag' });
    const e = v.zone.exits.find((x) => x.to === 'checkpoint'); if (e) out.push({ id: 'go-checkpoint', x: 0, y: 22, w: 8, h: 14, label: '◀ 검문대', move: 'checkpoint', off: !!e.why, pin: 'l' });
    { const ph = v.zone.exits.find((x) => x.to === 'pharmacy'); if (ph) out.push({ id: 'go-pharmacy', x: 184, y: 22, w: 8, h: 14, label: '약국 ▶', move: 'pharmacy', off: !!ph.why, pin: 'r' }); }
    { const rs = v.zone.exits.find((x) => x.to === 'residential'); if (rs) out.push({ id: 'go-residential', x: 184, y: 62, w: 8, h: 14, label: '주택가 ▶', move: 'residential', off: !!rs.why, pin: 'r' }); }
    return out;
  },
  pharmacy(v) {
    const m = v.me, out = [];
    const ready = (m.brew || []).some((b) => b.ok);
    out.push({ id: 'counter', x: 112, y: 44, w: 76, h: 30, label: ready ? '조제대 · 약 만들기' : '조제대', sheet: 'act', hot: ready, lt: true, la: 'r' });
    out.push({ id: 'shelves', x: 52, y: 18, w: 56, h: 76, label: '진열장 뒤지기', cmd: { type: 'search' } });
    if (v.zone.floor.length) out.push({ id: 'floor', x: 46, y: 98, w: 96, h: 20, label: '바닥 줍기', sheet: 'bag' });
    const e = v.zone.exits.find((x) => x.to === 'market'); if (e) out.push({ id: 'go-market', x: 0, y: 40, w: 8, h: 14, label: '◀ 상점가', move: 'market', off: !!e.why, pin: 'l' });
    return out;
  },
  pump(v) {
    const m = v.me, out = [];
    const jug = m.bag.find((i) => i.kind === 'jug');
    out.push({ id: 'pump', x: 80, y: 54, w: 44, h: 42, label: jug ? '물통 채우기' : '펌프 · 물통 필요', ...(jug ? { cmd: { type: 'fill', amount: 'full' }, hot: true } : { off: true, msg: '물통이 있어야 한다.' }), lt: true });
    out.push({ id: 'snow', x: 4, y: 98, w: 66, h: 20, label: '주변 뒤지기', cmd: { type: 'search' } });
    if (v.zone.floor.length) out.push({ id: 'floor', x: 124, y: 98, w: 64, h: 20, label: '바닥 줍기', sheet: 'bag', la: 'r' });
    const e = v.zone.exits.find((x) => x.to === 'checkpoint'); if (e) out.push({ id: 'go-checkpoint', x: 0, y: 40, w: 8, h: 14, label: '◀ 검문대', move: 'checkpoint', off: !!e.why, pin: 'l' });
    { const sc = v.zone.exits.find((x) => x.to === 'school'); if (sc) out.push({ id: 'go-school', x: 184, y: 40, w: 8, h: 14, label: '중학교 ▶', move: 'school', off: !!sc.why, pin: 'r' }); }
    return out;
  },
  // 새 구역: 뒤질 곳 두 군데 + 바닥 + 돌아가는 길
  residential(v) { return simpleZone(v, [{ id: 'houses', x: 8, y: 24, w: 110, h: 70 }, { id: 'snow', x: 120, y: 98, w: 66, h: 20 }], 'market', '◀ 상점가'); },
  school(v) { return simpleZone(v, [{ id: 'halls', x: 40, y: 20, w: 140, h: 72 }, { id: 'snow', x: 4, y: 98, w: 90, h: 20 }], 'pump', '◀ 급수소'); },
  worksite(v) { return simpleZone(v, [{ id: 'stack', x: 96, y: 50, w: 90, h: 46 }, { id: 'snow', x: 4, y: 98, w: 90, h: 20 }], 'checkpoint', '◀ 검문대'); },
};
function simpleZone(v, spots, back, label) {
  const out = spots.map((p) => ({ ...p, label: '뒤지기', cmd: { type: 'search' } }));
  if (v.zone.floor.length) out.push({ id: 'floor', x: 100, y: 100, w: 88, h: 18, label: '바닥 줍기', sheet: 'bag', la: 'r' });
  const e = v.zone.exits.find((x) => x.to === back); if (e) out.push({ id: 'go-' + back, x: 0, y: 40, w: 8, h: 14, label, move: back, off: !!e.why, pin: 'l' });
  return out;
}

export function hotspotsFor(v) {
  if (!v || !v.zone || v.phase !== 'play' || v.me.dead) return [];
  const f = ZONE_SPOTS[v.zone.id];
  if (!f) return [];
  const out = f(v);
  // 좀비가 보이면 그 자리를 누르면 주변(맞서기·밀치기·피하기)이 열린다
  const z = v.zone.zombie;
  if (z && z.st !== 'dormant') out.push({ id: 'zombie', x: 118, y: 40, w: 60, h: 66, label: z.st === 'warn' ? '달려든다!' : '다가온다', sheet: 'near', hot: true, danger: true });
  const busy = !!(v.me.task || v.me.down || v.me.dead);
  return out.map((s) => ({ ...s, busy }));
}

// 장면 크기·잘림(object-fit: cover)에 맞춰 버튼 HTML을 만든다
export function hotspotsHtml(spots, map, esc, cw = 9999) {
  return spots.map((s) => {
    const r = map(s);
    // 이름표는 없다(장면 위에 글씨를 띄우지 않는다). 출구에만 화살표 하나
    const al = s.la ? 'al-' + s.la : r.x + r.w > cw - 48 ? 'al-r' : r.x < 48 ? 'al-l' : '';
    const lt = s.lt || r.h > 70 ? 'lt' : '';
    const attr = s.off ? `data-hsoff="1"${s.msg ? ` data-hsmsg="${esc(s.msg)}"` : ''}` : s.move ? `data-move="${s.move}"` : s.sheet ? `data-sheet="${s.sheet}"` : s.cmd ? `data-cmd='${esc(JSON.stringify(s.cmd))}'` : 'data-hsoff="1"';
    const cls = ['hs', s.off ? 'off' : '', s.hot ? 'hot' : '', s.danger ? 'danger' : '', s.busy ? 'busy' : '', al, lt].filter(Boolean).join(' ');
    if (r.w < 8 || r.h < 8) return '';
    return `<button type="button" class="${cls}" data-hs="${s.id}" ${attr} aria-label="${esc(s.label)}" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"><i class="hsc tl"></i><i class="hsc br"></i>${s.pin ? `<span class="hsp">${s.pin === 'l' ? '◀' : '▶'}</span>` : ''}</button>`;
  }).join('');
}
