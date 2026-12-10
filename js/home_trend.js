// js/home_trend.js — 메인 「아이템 트렌드」 블록 부품(2026-12-03 · feat/main-trend-core-20261203 · 정찰 _dev/정찰/메인_트렌드코어_20261203.md)
//   배치와 무관한 부품만: 데이터 정리(adapt) · 순위 변동(rankChange) · 마크업(render · basis) · 누름 연결(bind).
//   DOM 읽기 0(bind 만 이벤트를 단다) · Firestore 0 · 네트워크 0 — 원천은 앱이 이미 받는 /item-pop.json(_itemPopJson · 세션에 한 번)을 그대로 넘겨받는다.
//   브라우저: window.HomeTrend · node: require('./js/home_trend.js'). [2026-12-03 메인 1단계] 운영 메인(#page-dashboard · 타일과 공지 사이)에 붙였다 — index.html defer · 그리기 js/app.js _hmTrend · 미리보기 _dev/mockups/main_trend_core_20261203.html.
//
// ── 데이터 약속(scripts/item-pop.js buildItemPop · KRDS §3-48 데이터 줄) ──
//   {v:1, weekA, weekB, builtAt, rise:[{c, up, r, n} | {c, new:1, r, n}], top:[{c, r, p, n}], pop:[코드…]}
//   weekA = 끝난 주(KST 월요일 YYYY-MM-DD) · weekB = 그 앞 주 · CSV 가 없거나 끝난 주가 없으면 weekA null · rise/top 빈 배열.
//   top = weekA 조회 상위 10(빌드가 숨김을 뺐다 · r = weekA 순위 · p = weekB 순위 · weekB 조회 0 이면 p 0) — r · p 는 숨김을 포함한 전체 순위라 서로 견줄 수 있다.
//   rise = 30위 안 · 조회 10회 이상 · 오른 계단 up = p − r(> 0) 또는 new(weekB 조회 0).
//
// ── 규칙(사용자 결정) ──
//   · 조회 인기는 인기로만 — 시세 · 거래량으로 쓰지 않는다(render 글자에 「거래」 · 「시세」 없음 · basis 의 부정 문구 「거래 가격 · 거래량 아님」만 예외).
//   · 시계열을 지어내지 않는다 — 있는 두 주(weekA · weekB)의 순위만 쓴다.
//   · 순위 변동 = 이번 순위 r vs 지난주 순위 p — p 가 없거나 0 이면 NEW · 아니면 ▲ / ▼ / −.
//   · 숨김 = 넘겨받은 집합(앱은 ITEM_HIDDEN — _ITEM_ABSENT 를 씨앗으로 깔고 시작하므로 미존재분은 ITEM_DB 를 받기 전에도 걸린다) · 빌드가 이미 뺐어도 한 번 더 거른다.
//   · 낡음 = weekA 가 끝난 주 둘(_popWeekKey(-2))보다 오래됨 · 끝난 주(_popWeekKey(-1))보다 새것(시계가 늦은 기기)도 낡음 — _hmRisePick · _itemTopFrom 과 같은 창.
//     낡은 값은 보이지 않는다(옛 두 자리와 같다) — 목록은 모델에 남겨 두고 render 가 안내 글만 그린다.
//   · 이름 n 이 없는 줄은 뺀다(메인은 ITEM_DB 를 싣지 않는다 — _hmRisePick 과 같다).
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.HomeTrend = factory();
})(typeof self !== 'undefined' ? self : this, function(){
'use strict';

const TOP_N = 10;    // 빌드 TOPLIST_N 과 같다
const RISE_N = 5;    // 목업 main_redesign_v1 급상승 다섯 줄
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ICON = c => 'https://maplestory.io/api/GMS/255/item/' + c + '/icon';   // js/app.js _itemIconURL 기본 길(커스텀 그림은 앱이 iconURL 로 넘긴다)

// KST 월요일(YYYY-MM-DD) — js/app.js _popWeekKey · scripts/item-pop.js weekKey 와 같은 계산(시험이 대조)
function weekKey(nowMs, offset){
  const d = new Date(nowMs + 9 * 3600 * 1000);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + (offset || 0) * 7);
  return d.toISOString().slice(0, 10);
}
function posInt(v){ const n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN); return Number.isInteger(n) && n > 0 ? n : 0; }
function hiddenOf(h){
  if(typeof h === 'function') return c => !!h(c);
  if(h && typeof h.has === 'function') return c => h.has(c);
  return () => false;
}
function nameOf(x){ return (x && typeof x.n === 'string') ? x.n.trim() : ''; }

// 순위 변동 — r = 이번 순위 · p = 지난주 순위. r 이 틀리면 null(그 줄을 쓰지 않는다).
//   p 없음(undefined · null) · 0 = NEW(빌드는 weekB 조회 0 을 0 으로 굽는다) · 그 밖에 p 가 틀린 값이면 null 변동(표시 없음 — 지어내지 않는다).
function rankChange(r, p){
  r = posInt(r); if(!r) return null;
  if(p === undefined || p === null || p === 0) return { kind: 'new', d: 0 };
  p = posInt(p); if(!p) return { kind: 'unknown', d: 0 };
  if(r < p) return { kind: 'up', d: p - r };
  if(r > p) return { kind: 'dn', d: r - p };
  return { kind: 'eq', d: 0 };
}

function normTop(arr, hidden, n){
  const out = [], seen = new Set();
  if(!Array.isArray(arr)) return out;
  for(const x of arr){
    if(!x || typeof x !== 'object') continue;
    const c = posInt(x.c), r = posInt(x.r), nm = nameOf(x);
    if(!c || !r || !nm || seen.has(c) || hidden(c)) continue;
    seen.add(c);
    out.push({ c, n: nm, r, p: posInt(x.p), chg: rankChange(r, x.p) });   // p 0 = 지난주 순위 없음(NEW) 또는 틀린 값(chg.kind 'unknown')
  }
  out.sort((a, b) => a.r - b.r);   // 빌드가 이미 r 차례 · 손댄 파일도 차례를 맞춘다(sort 는 안정)
  return out.slice(0, n);
}
function normRise(arr, hidden, n){
  const out = [], seen = new Set();
  if(!Array.isArray(arr)) return out;
  for(const x of arr){
    if(!x || typeof x !== 'object') continue;
    const c = posInt(x.c), nm = nameOf(x), isNew = !!x.new, up = isNew ? 0 : posInt(x.up), r = posInt(x.r);
    if(!c || !nm || !(isNew || up) || seen.has(c) || hidden(c)) continue;
    seen.add(c);
    out.push({ c, n: nm, isNew, up, r, prev: (!isNew && r) ? r + up : 0 });
    if(out.length >= n) break;   // 차례는 빌드 것 그대로(NEW 먼저 → 계단 큰 차례 → 순위)
  }
  return out;
}

// item-pop.json → 모델. opts: { hidden(Set · 함수), now(ms), weekKey(offset → 'YYYY-MM-DD' · 앱은 _popWeekKey), topN, riseN }
//   state: 'ok' · 'empty'(집계 없음 · 쓸 줄 0) · 'stale'(낡음) · 'error'(못 받음 · 모양이 틀림). reason 은 까닭 한 낱말.
function adapt(raw, opts){
  opts = opts || {};
  const now = typeof opts.now === 'number' ? opts.now : Date.now();
  const wk = typeof opts.weekKey === 'function' ? opts.weekKey : (o => weekKey(now, o));
  const hidden = hiddenOf(opts.hidden);
  const m = { state: 'error', reason: '', weekA: null, weekB: null, builtAt: null, top: [], rise: [] };
  if(raw === null || raw === undefined){ m.reason = 'fetch'; return m; }   // _itemPopJson 은 못 받으면 null
  if(typeof raw !== 'object' || Array.isArray(raw) || raw.v !== 1){ m.reason = 'format'; return m; }
  const wa = raw.weekA;
  if(!(wa === null || wa === undefined || (typeof wa === 'string' && DATE_RE.test(wa)))){ m.reason = 'format'; return m; }
  m.weekA = wa || null;
  m.weekB = (typeof raw.weekB === 'string' && DATE_RE.test(raw.weekB)) ? raw.weekB : null;
  m.builtAt = typeof raw.builtAt === 'string' ? raw.builtAt : null;
  if(!m.weekA){ m.state = 'empty'; m.reason = 'noweek'; return m; }   // 끝난 주가 없다 = 비교할 순위가 없다(rise · top 은 빌드도 비운다)
  m.top = normTop(raw.top, hidden, posInt(opts.topN) || TOP_N);   // 옛 빌드(top 없음)는 빈 목록
  m.rise = normRise(raw.rise, hidden, posInt(opts.riseN) || RISE_N);
  if(m.weekA < wk(-2)){ m.state = 'stale'; m.reason = 'old'; return m; }
  if(m.weekA > wk(-1)){ m.state = 'stale'; m.reason = 'future'; return m; }
  if(!m.top.length && !m.rise.length){ m.state = 'empty'; m.reason = 'nodata'; return m; }
  m.state = 'ok';
  return m;
}

// ── 마크업 ──
function md(key){ const [, mo, d] = key.split('-').map(Number); return mo + '.' + d; }   // [2026-12-06 메인 문구 정리] 11.23(전: 11월 23일)
function addDays(key, n){ const d = new Date(key + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function esc(s){ return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]); }
// 머리 오른쪽 한 줄(기준) — 집계가 있을 때만 · 그 밖은 ''
//   [2026-12-04] 안쪽 규칙 글(갱신 요일 · 순위 범위 · 거래 아님)은 걷고 기준 한 곳만 둔다(칸 설명 줄 없음) — 주간 파일 = 실제 기간 「11월 23일 ~ 11월 29일 조회 기준」 · day7 모델 = 「최근 7일 조회 기준」
function basis(model){
  if(!model || !model.weekA || model.state !== 'ok') return '';
  if(model.kind === 'day7') return '최근 7일';   // 날마다 굽는 7일 모델(v:2)일 때만 — 주간 파일은 실제 기간을 그대로
  return md(model.weekA) + ' ~ ' + md(addDays(model.weekA, 6));   // 11.23 ~ 11.29(전: 「11월 23일 ~ 11월 29일 조회 기준」)
}
const CHG_TXT = {
  up:  x => ({ g: '▲', v: x.d, cls: 'up',  say: '지난주 ' + x.p + '위에서 ' + x.d + '계단 오름' }),
  dn:  x => ({ g: '▼', v: x.d, cls: 'dn',  say: '지난주 ' + x.p + '위에서 ' + x.d + '계단 내림' }),
  eq:  () => ({ g: '−', v: '',  cls: 'eq',  say: '지난주와 같은 순위' }),
  new: () => ({ g: '',  v: 'NEW', cls: 'new', say: '새로 들어옴' }),
};
function chgHTML(t){ return '<span class="chg ' + t.cls + '" aria-hidden="true">' + (t.g ? '<span class="g">' + t.g + '</span>' : '') + t.v + '</span>'; }
function rowHTML(o, iconURL){
  // 링크 = 상세 주소(#item/코드 · 해시 길은 itemPop 을 세지 않는다 — app.js 해시 분기 noPop) · bind 가 손잡이를 받으면 그쪽으로(앱: noPop · noRecent · 통합 검색)
  return '<li><a href="#item/' + o.c + '" data-mr-c="' + o.c + '" data-mr-act="' + o.act + '" data-mr-n="' + esc(o.n) + '" aria-label="' + esc(o.say) + '">'
    + '<span class="n">' + o.num + '</span>'
    + '<img src="' + esc(iconURL(o.c)) + '" alt="" width="24" height="24" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
    + '<span class="nm">' + esc(o.n) + (o.small ? '<small>' + esc(o.small) + '</small>' : '') + '</span>'
    + (typeof o.bar === 'number' ? '<span class="mr-bar" aria-hidden="true"><i style="width:' + o.bar + '%"></i></span>' : '')
    + (o.chg ? chgHTML(o.chg) : '<span class="chg"></span>') + '</a></li>';
}
function panel(id, title, body){
  return '<article class="mr-panel" aria-labelledby="' + id + '"><div class="mr-ph"><h3 id="' + id + '">' + title + '</h3></div>'
    + body + '</article>';
}
const STATE_MSG = {
  loading: '아이템 트렌드를 불러오는 중입니다.',
  error: '아이템 트렌드를 불러오지 못했습니다. 잠시 뒤 다시 확인해 주세요.',
  stale: '최근 집계를 준비하고 있습니다.',
  empty: '아직 집계된 아이템 조회 기록이 없습니다.',
};
// 모델 → 블록 마크업(.mr-data). opts: { iconURL(code → 주소 · 앱은 _itemIconURL), id(제목 id 앞머리 · 한 화면에 둘이면 다르게) }
//   모델 대신 { state: 'loading' } 을 넘기면 불러오는 중. 블록 머리(제목 · basis)는 붙이는 쪽이 기존 머리 부품(.lz-guides-head)으로 단다.
function render(model, opts){
  opts = opts || {};
  const iconURL = typeof opts.iconURL === 'function' ? opts.iconURL : ICON;
  const id = /^[A-Za-z][\w-]*$/.test(opts.id || '') ? opts.id : 'mrTrend';
  const st = model && (model.state === 'ok' || STATE_MSG[model.state]) ? model.state : 'error';
  if(st !== 'ok'){
    const busy = st === 'loading';
    return '<div class="mr-data" data-state="' + st + '"' + (busy ? ' aria-busy="true"' : '') + '><div class="mr-panel is-state">'
      + '<p class="mr-msg" role="status">' + STATE_MSG[st] + '</p></div></div>';
  }
  // [2026-12-03 메인 A안] 급상승 막대 = 오른 계단 / 가장 크게 오른 계단(목업 main_redesign_v1 .mr-bar · 한 계열) · NEW 는 계단이 없어 빈 바탕만
  const maxUp = model.rise.reduce((m, x) => (!x.isNew && x.up > m ? x.up : m), 0);
  const rise = model.rise.map((x, i) => {
    const chg = x.isNew ? CHG_TXT.new() : { g: '▲', v: x.up, cls: 'up', say: (x.prev ? x.prev + '위에서 ' : '') + x.up + '계단 오름' };
    return rowHTML({ c: x.c, n: x.n, act: 'search', num: i + 1, chg, bar: maxUp && !x.isNew ? Math.max(4, Math.round(x.up / maxUp * 100)) : 0,
      small: x.isNew ? (x.r ? '새로 ' + x.r + '위' : '') : (x.prev ? x.prev + ' → ' + x.r + '위' : ''),
      say: '급상승 ' + (i + 1) + '번째 ' + x.n + (x.r ? ', 이번 ' + x.r + '위' : '') + ', ' + chg.say }, iconURL);
  }).join('');
  const top = model.top.map(x => {
    const chg = x.chg && CHG_TXT[x.chg.kind] ? CHG_TXT[x.chg.kind]({ d: x.chg.d, p: x.p }) : null;
    return rowHTML({ c: x.c, n: x.n, act: 'open', num: x.r, chg, small: '', say: x.r + '위 ' + x.n + (chg ? ', ' + chg.say : '') }, iconURL);
  }).join('');
  const none = t => '<p class="mr-msg">' + t + '</p>';
  return '<div class="mr-data" data-state="ok">'
    + panel(id + 'Rise', '급상승 아이템',
        rise ? '<ol class="mr-rk has-bar" aria-labelledby="' + id + 'Rise">' + rise + '</ol>' : none('이번 주에는 순위가 크게 오른 아이템이 없습니다.'))
    + panel(id + 'Top', '인기 아이템 TOP ' + TOP_N,
        top ? '<ol class="mr-rk is-two" aria-labelledby="' + id + 'Top">' + top + '</ol>' : none('조회 순위가 아직 없습니다.'))
    + '</div>';
}

// 누름 연결 — root 안 줄 링크를 가로챈다(손잡이가 있을 때만 · 없으면 링크 그대로 #item/코드).
//   handlers: { onOpen(code, name) — 인기 줄 · onSearch(code, name) — 급상승 줄 }. 새 탭 · 수정키 누름은 건드리지 않는다. 같은 root 에 다시 부르면 손잡이만 바꾼다.
function bind(root, handlers){
  if(!root || typeof root.addEventListener !== 'function') return;
  root._mrTrendH = handlers || {};
  if(root._mrTrendBound) return;
  root._mrTrendBound = true;
  root.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('a[data-mr-c]') : null;
    if(!a || !root.contains(a) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const h = root._mrTrendH[a.getAttribute('data-mr-act') === 'search' ? 'onSearch' : 'onOpen'];
    if(typeof h !== 'function') return;
    e.preventDefault();
    h(Number(a.getAttribute('data-mr-c')), a.getAttribute('data-mr-n') || '');
  });
}

// ── 급상승 순서 교차 움직임(2026-12-04 · KRDS §3-53 · 승인 V4) ──
//   급상승 목록(ol.mr-rk.has-bar)만. 값 · 막대 · 이름은 그대로 — 줄 하나가 한 덩어리로 자리만 바꾼다(transform · opacity 만).
//   보이는 순서만 움직인다: DOM 차례는 늘 진짜 목록 F(스크린리더 · 키보드). 네트워크 · DB 0 — 이미 그려진 모델(rise)만 쓴다.
//   P = 같은 줄을 지난주 순위(prev) 오름차순으로 세운 차례(NEW · prev 없음은 맨 아래 · 같으면 F 차례) — 지난주의 상대 차례라 거짓이 아니다.
//   P 가 F 와 같거나 줄이 3 미만이면 계획이 null — 지어내지 않고 들어오는 움직임만 한다.
const MOTION = { pulse: 2100, cycle: 26000, move: 1600, at: [5000, 8000, 11000, 14000], numOff: 5000, numOn: 16000 };
function moveTo(order, item, slot){ const o = order.filter(x => x !== item); o.splice(slot, 0, item); return o; }
// rows = model.rise → { F, P, steps:[F, P, I1, I2, F] } (각 차례 = 칸 → 줄 번호(F 차례의 번호) 배열) · 계획이 없으면 null
function motionPlan(rows){
  if(!Array.isArray(rows) || rows.length < 3) return null;
  const n = rows.length, F = rows.map((_, i) => i);
  const key = i => { const p = posInt(rows[i] && rows[i].prev); return p || Infinity; };
  const P = F.slice().sort((a, b) => (key(a) - key(b)) || (a - b));
  if(P.every((x, i) => x === F[i])) return null;
  const I1 = moveTo(P, F[0], 0), I2 = moveTo(I1, F[1], 1);   // 끼워 넣기 — 1위 → 0칸, 2위 → 1칸
  return { F, P, steps: [F, P, I1, I2, F.slice()] };
}
const REDUCE_Q = '(prefers-reduced-motion: reduce)';
const LS_KEY = 'lz_mr_motion_off';
function lsGet(){ try{ return localStorage.getItem(LS_KEY) === '1'; }catch(_){ return false; } }
function lsSet(off){ try{ if(off) localStorage.setItem(LS_KEY, '1'); else localStorage.removeItem(LS_KEY); }catch(_){} }
const LIVE = new Set();   // 살아 있는 움직임(시험이 겹침 · 거둠을 본다)
// 급상승 목록에 움직임을 단다. opts: { rows(모델 rise), storage(false 면 멈춤 선택을 기억하지 않음) } → { dispose(), plan, state() }.
//   같은 목록에 다시 부르면 앞 것을 먼저 거둔다 · 목록이 문서에서 떨어져도(다시 그림) 다음 시계 걸음에서 스스로 거둔다.
function motion(listEl, opts){
  opts = opts || {};
  if(!listEl || !listEl.ownerDocument) return { dispose(){}, plan: null, state: () => ({}) };
  if(listEl._mrMotion) listEl._mrMotion.dispose();
  const plan = motionPlan(opts.rows);
  const lis0 = [...listEl.children].filter(x => x.tagName === 'LI');
  const can = !!(plan || (lis0.length && listEl.querySelector('.mr-bar')));   // 계획이 없어도(P = F · 3 미만) 막대에 같은 박자의 은은한 숨결은 둔다 — 줄은 움직이지 않는다
  const doc = listEl.ownerDocument, win = doc.defaultView || window;
  const lis = [...listEl.children].filter(x => x.tagName === 'LI');
  const panelEl = listEl.closest('.mr-panel') || listEl;
  const mq = win.matchMedia ? win.matchMedia(REDUCE_Q) : null;
  const L = [];   // [대상, 이름, 함수] — dispose 가 한 번에 뺀다
  const on = (t, ev, fn) => { t.addEventListener(ev, fn); L.push([t, ev, fn]); };
  let io = null, ro = null, timer = 0, button = null, btnHost = null, entered = false, disposed = false;
  let reduce = !!(mq && mq.matches), userOff = opts.storage === false ? false : lsGet();
  const why = new Set();   // 멈춤 까닭 — hover · focus · press 는 그 자리에서 쥐었다 이어 간다 · off(화면 밖) · hidden(탭 가림) · user 는 진짜 목록으로 거두고 처음부터
  let step = 0, t0 = 0, held = 0, running = false;
  const now = () => Date.now();   // 한 바퀴는 초 단위라 벽시계로 충분(시험의 가짜 시계 · 쥠 뒤 이어 가기)
  const setMode = m => listEl.setAttribute('data-mo', m);

  function place(order, anim){   // 칸 y = 그 칸 줄의 제자리 offsetTop(변형 영향 없음) — 줄 높이를 따로 재지 않는다
    const ys = lis.map(li => li.offsetTop);
    lis.forEach((li, i) => {
      const slot = order.indexOf(i), y = ys[slot] - ys[i], was = li._mrSlot;
      li._mrSlot = slot;
      if(anim && was !== undefined && Math.abs(was - slot) >= 2) li.classList.add('is-mv');   // 강조 · 맨 위 칠함 = 두 칸 이상 건너는 줄(가로지르는 줄)만 — 한 칸 밀리는 줄은 그냥 움직임
      li.style.transform = y ? 'translateY(' + y + 'px)' : '';
    });
  }
  const clearMv = () => lis.forEach(li => li.classList.remove('is-mv'));
  const nums = show => listEl.classList.toggle('mo-hide', !show);
  function toStep(k, anim){ step = k; listEl.setAttribute('data-mo-step', String(k)); place(plan.steps[k], anim); }
  function home(anim){ clearMv(); nums(true); listEl.classList.remove('mo-pulse'); if(plan) toStep(0, anim); }   // 진짜 목록 · 숫자 보임 · 강조 끔

  // 한 바퀴 시계 — 타이머는 늘 하나. 쥐었다 놓으면 쌓인 시간부터 이어 간다
  const el = () => held + (running ? now() - t0 : 0);
  function arm(){
    clearTimeout(timer); timer = 0;
    if(!running || disposed) return;
    const e = el();
    const evs = plan ? [[MOTION.at[0], 1], [MOTION.at[1], 2], [MOTION.at[2], 3], [MOTION.at[3], 4], [MOTION.numOn, 'on'], [MOTION.cycle, 'end']]
      : [[MOTION.at[0], 'p'], [MOTION.at[0] + MOTION.pulse, 'pend'], [MOTION.cycle, 'end']];   // 계획 없음 — 5초에 막대 숨결 한 번 · 쉼
    const nx = evs.find(x => x[0] > e);
    if(!nx) return;
    timer = setTimeout(() => {
      timer = 0;
      if(disposed || !running) return;
      if(!listEl.isConnected){ dispose(); return; }
      const k = nx[1];
      if(k === 'p') listEl.classList.add('mo-pulse');
      else if(k === 'pend') listEl.classList.remove('mo-pulse');
      else if(k === 'on'){ nums(true); clearMv(); }
      else if(k === 'end'){ held = 0; t0 = now(); home(true); }
      else { if(k === 1) nums(false); toStep(k, true); }
      arm();
    }, Math.max(0, nx[0] - e));
  }
  function hold(){ if(running){ held += now() - t0; running = false; clearTimeout(timer); timer = 0; } setMode('pause'); }
  function sync(){   // 까닭이 바뀔 때마다 — 돌림 / 쥠 / 거둠
    if(disposed || !can || reduce) return;
    const gone = why.has('off') || why.has('hidden');
    if(userOff || gone){
      if(running){ running = false; clearTimeout(timer); timer = 0; }
      held = 0; home(false); setMode(userOff ? 'user' : 'off');
      return;
    }
    if(why.has('hover') || why.has('focus') || why.has('press')){ hold(); return; }
    if(running) return;
    const m = listEl.getAttribute('data-mo');
    if(m !== 'pause'){ held = 0; home(true); }   // 거둔 뒤 돌아오면 진짜 목록 · 시계 0 에서 시작(중간에서 튀지 않는다)
    running = true; t0 = now(); setMode('run'); arm();
  }
  function enter(){   // 처음 보일 때 한 번 — 줄이 차례로 들어오고 막대가 찬다
    if(entered || reduce) return; entered = true;
    listEl.classList.remove('mo-pre'); listEl.classList.add('mo-in');
  }
  function visual(){   // 줄여 달라는 설정이면 클래스 · 단추 모두 없는 진짜 목록 그대로
    if(reduce){
      if(running){ running = false; clearTimeout(timer); timer = 0; }
      held = 0; clearMv(); nums(true); listEl.classList.remove('mo-pulse'); if(plan) toStep(0, false);
      lis.forEach(li => { li.style.transform = ''; });
      listEl.classList.remove('is-mo', 'mo-pre', 'mo-in', 'mo-hide', 'mo-pulse'); listEl.removeAttribute('data-mo-step');
      setMode('still'); if(button && button.parentNode) button.parentNode.removeChild(button);   // .btn 의 display 가 [hidden] 을 이기므로 뗀다
    } else {
      listEl.classList.add('is-mo'); if(!entered) listEl.classList.add('mo-pre');
      if(button && !button.parentNode && btnHost) btnHost.appendChild(button);
      setMode(can ? 'off' : 'still');
    }
  }
  function onReduce(e){
    if(disposed) return;
    reduce = !!e.matches; if(!reduce) entered = false;
    visual();
    if(!reduce && io){ io.disconnect(); io.observe(listEl); }   // 다시 한 번 보임 알림 → 들어옴 + 시계
  }

  if(can){
    const ph = panelEl.querySelector('.mr-ph');
    if(ph){
      button = doc.createElement('button');
      button.type = 'button'; button.className = 'btn btn-text btn-sm mr-mo-btn';
      const lab = () => { button.textContent = userOff ? '움직임 재생' : '움직임 멈춤'; };
      lab(); btnHost = ph;
      on(button, 'click', () => { userOff = !userOff; if(opts.storage !== false) lsSet(userOff); lab(); sync(); });
      // 단추 위 · 단추 누름 · 단추 초점은 「움직임 쥠」 까닭에서 뺀다 — 누른 결과가 바로 보이게
      on(button, 'pointerenter', () => { why.delete('hover'); sync(); });
      on(button, 'pointerleave', () => { why.add('hover'); sync(); });
    }
    on(listEl, 'transitionend', e => { if(e.propertyName === 'transform' && e.target.classList) e.target.classList.remove('is-mv'); });
    const mouse = e => e.pointerType !== 'touch';
    on(panelEl, 'pointerenter', e => { if(mouse(e) && !(button && button.matches(':hover'))){ why.add('hover'); sync(); } });
    on(panelEl, 'pointerleave', e => { if(mouse(e)){ why.delete('hover'); sync(); } });
    on(panelEl, 'focusin', e => { if(e.target !== button){ why.add('focus'); sync(); } });
    on(panelEl, 'focusout', e => { const nx = e.relatedTarget; if(!nx || !panelEl.contains(nx) || nx === button){ why.delete('focus'); sync(); } });
    on(panelEl, 'pointerdown', e => { if(!(button && button.contains(e.target))){ why.add('press'); sync(); } });
    const rel = () => { if(why.delete('press')) sync(); };
    on(doc, 'pointerup', rel); on(doc, 'pointercancel', rel);
    on(doc, 'visibilitychange', () => { if(doc.hidden) why.add('hidden'); else why.delete('hidden'); sync(); });
    if(doc.hidden) why.add('hidden');
    if(typeof win.ResizeObserver === 'function'){
      if(plan){ ro = new win.ResizeObserver(() => { if(!disposed && !reduce) place(plan.steps[step], false); }); ro.observe(listEl); }
    }
  }
  if(typeof win.IntersectionObserver === 'function'){
    why.add('off');
    io = new win.IntersectionObserver(es => {
      if(es[es.length - 1].isIntersecting){ enter(); why.delete('off'); } else why.add('off');
      sync();
    });
    io.observe(listEl);
  }
  visual();
  if(!io){ why.delete('off'); enter(); sync(); }
  if(mq && mq.addEventListener) mq.addEventListener('change', onReduce);

  function dispose(){
    if(disposed) return; disposed = true;
    clearTimeout(timer); timer = 0; running = false;
    if(io) io.disconnect(); if(ro) ro.disconnect();
    if(mq && mq.removeEventListener) mq.removeEventListener('change', onReduce);
    L.forEach(x => x[0].removeEventListener(x[1], x[2])); L.length = 0;
    if(button && button.parentNode) button.parentNode.removeChild(button);
    lis.forEach(li => { li.style.transform = ''; li.classList.remove('is-mv'); li._mrSlot = undefined; });
    listEl.classList.remove('is-mo', 'mo-pre', 'mo-in', 'mo-hide', 'mo-pulse');
    listEl.removeAttribute('data-mo'); listEl.removeAttribute('data-mo-step');
    if(listEl._mrMotion === api) listEl._mrMotion = null;
    LIVE.delete(api);
  }
  const api = { dispose, plan, state: () => ({ mode: listEl.getAttribute('data-mo'), step, elapsed: Math.round(el()), running, timer: !!timer, why: [...why], userOff, reduce }) };
  LIVE.add(api); listEl._mrMotion = api;
  return api;
}

return { adapt, rankChange, render, basis, bind, weekKey, motion, motionPlan, MOTION, live: () => LIVE.size, TOP_N, RISE_N, STATE_MSG };
});
