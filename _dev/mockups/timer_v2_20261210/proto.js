// 타이머 2.0 프로토타입(목업 · 제품 코드 아님) — 2026-12-10 Claude 2. 화면 아홉 × 안 둘(A 정제 · B 재설계) + 추천.
// 데이터: bosses.json(운영 TB_PRESET 30종) · ../../../data/timer_skills.json · timer_items.json(운영 파일). 등록 줄 · 방 · 시각은 가짜 표본.
(function(){
'use strict';
const ROOT = '../../../';
const Q = new URLSearchParams(location.search);
const S = { v: Q.get('v') || 'b', s: +(Q.get('s') || 1), t: Q.get('t') || 'light', ad: Q.get('ad') !== '0', frame: Q.get('frame') === '1',
  char: 'all', view: localStorage.getItem('px-view') || 'list', sort: 'soon', pop: false, popQ: '', ac: '', reg: '', regChar: '', now: false,
  dm: true, toast: '', huntTab: 'skill', job: '전체', added: [], cmp: false, sw: { run: false, base: 0, at: 0 } };
const NOW = Date.now(), H = 3600e3, M = 60e3, D = 864e5;
let BOSSES = [], SKILLS = [], ITEMS = [];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = id => document.getElementById(id);

// ── 쿨타임 글자 → 규칙(운영 _tbCdTxt 글자를 거꾸로 읽음 · 표본 계산용)
function rule(cd){
  if(/하루\s*(\d+)회/.test(cd)) return { kind: 'daily', per: +RegExp.$1 };
  const ms = s => { let t = 0; const d = /(\d+)일/.exec(s), h = /(\d+)시간/.exec(s), m = /(\d+)분/.exec(s); if(d) t += d[1] * D; if(h) t += h[1] * H; if(m) t += m[1] * M; return t; };
  if(/랜덤젠/.test(cd)){ const [a, b] = cd.replace('랜덤젠', '').split('~'); return { kind: 'window', w0: ms(a), w1: ms(b) }; }
  return { kind: 'fixed', cd: ms(cd) };
}
const boss = n => BOSSES.find(b => b.n === n) || { n, cd: '', src: null, ini: n[0] };
function ico(n, big){ const b = boss(n); return `<span class="b-ico${big ? '' : ' sm'}"><span class="ini">${esc(b.ini || n[0])}</span>${b.src ? `<img src="${ROOT + b.src}" alt=""${b.st ? ` style="${b.st}"` : ''}>` : ''}</span>`; }
const dur = ms => { ms = Math.max(0, ms); const d = Math.floor(ms / D), h = Math.floor(ms % D / H), m = Math.floor(ms % H / M); return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`; };
const when = t => { const d = new Date(t), td = new Date(NOW); const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if(d.toDateString() === td.toDateString()) return '오늘 ' + hm; const tm = new Date(NOW + D); if(d.toDateString() === tm.toDateString()) return '내일 ' + hm;
  return `${d.getMonth() + 1}/${d.getDate()}(${'일월화수목금토'[d.getDay()]}) ${hm}`; };

// ── 내 보스 표본(가짜) — 캐릭터 둘 + 공용
const CHARS = ['새벽검객', '별빛사제'];
let ROWS = [
  { b: '혼테일', c: '새벽검객', at: NOW - 24 * H + 18 * M, bell: true },
  { b: '혼테일', c: '별빛사제', at: NOW - 25 * H, bell: true },
  { b: '파풀라투스', c: '별빛사제', at: NOW - 26 * H, bell: false },
  { b: '자쿰', c: '', at: NOW - 3 * H, bell: true },
  { b: '피아누스', c: '새벽검객', at: NOW - 2 * D, bell: true },
  { b: '마뇽', c: '', at: NOW - 3 * H, bell: false },
  { b: '마왕발록', c: '새벽검객', used: 4, bell: false },
  { b: '카오스 혼테일', c: '', at: null, bell: false },
];
function st(r){
  const R = rule(boss(r.b).cd);
  if(R.kind === 'daily'){ const left = R.per - (r.used || 0); return { k: left > 0 ? 'ready' : 'run', chip: `오늘 ${r.used || 0}/${R.per}`, cls: 'is-lock', main: left > 0 ? `${left}회 남음` : '내일 0시', sub: '하루 횟수', sort: left > 0 ? 0 : 9e15 }; }
  if(r.at == null) return { k: 'idle', chip: '기록 없음', cls: '', main: '—', sub: '입장하면 시작', sort: 9e16 };
  if(R.kind === 'window'){ const a = r.at + R.w0, z = r.at + R.w1;
    if(NOW < a) return { k: 'run', chip: '진행', cls: '', main: dur(a - NOW), sub: '창 열림 ' + when(a), sort: a - NOW };
    if(NOW < z) return { k: 'soon', chip: '젠 가능', cls: 'is-warn', main: '~' + when(z).split(' ').pop(), sub: '랜덤젠 창 안', sort: 1 };
    return { k: 'ready', chip: '지금', cls: 'is-live', main: '지금', sub: '창 닫힘 · 확실', sort: 0 }; }
  const g = r.at + R.cd, left = g - NOW;
  if(left <= 0) return { k: 'ready', chip: '지금', cls: 'is-live', main: '지금', sub: '젠 ' + when(g), sort: 0 };
  if(left <= H) return { k: 'soon', chip: '곧', cls: 'is-warn', main: dur(left), sub: '젠 ' + when(g), sort: left };
  return { k: 'run', chip: '진행', cls: '', main: dur(left), sub: '젠 ' + when(g), sort: left };
}
const rowsOf = () => ROWS.filter(r => S.char === 'all' || (S.char === '공용' ? !r.c : r.c === S.char));

// ── 부품(전부 사이트 클래스)
const tag = (t, c) => `<span class="tr-tag${c ? ' ' + c : ''}">${esc(t)}</span>`;
const flag = t => `<span class="px-flag">${esc(t)}</span>`;
const PROP = '별도 제안 · 승인 필요';
function bellBtn(r, i){ return `<button type="button" class="px-bell${r.bell ? ' on' : ''}" data-act="bell" data-i="${i}" aria-label="젠 알림 ${r.bell ? '켬' : '끔'}" title="젠 알림"><span class="material-icons">${r.bell ? 'notifications_active' : 'notifications_none'}</span></button>`; }
function actBtn(r, i){ const s = st(r); const R = rule(boss(r.b).cd);
  if(R.kind === 'daily') return `<button type="button" class="btn btn-fill btn-sm" data-act="daily" data-i="${i}">입장</button>`;
  return s.k === 'idle' || s.k === 'ready' ? `<button type="button" class="btn btn-primary btn-sm" data-act="start" data-i="${i}">입장</button>`
    : `<button type="button" class="btn btn-text btn-sm" data-act="stop" data-i="${i}">기록 지우기</button>`; }
function bossRow(r, i, compact){ const s = st(r);
  return `<div class="px-row st-${s.k}">${ico(r.b, !compact)}<div class="px-nm"><b>${esc(r.b)}</b><small>${r.c ? esc(r.c) : '계정 공용'}</small></div>
    ${tag(s.chip, s.cls)}<div class="px-time${s.k === 'ready' ? ' is-ready' : s.k === 'soon' ? ' is-soon' : ''}">${esc(s.main)}<small>${esc(s.sub)}</small></div>
    <div class="px-acts">${compact ? '' : actBtn(r, i)}${bellBtn(r, i)}</div></div>`; }
function dmLine(){ return `<div class="px-line"><span class="material-icons" aria-hidden="true" style="font-size:18px;">forum</span>디스코드 젠 알림
  <button type="button" class="btn btn-${S.dm ? 'fill' : 'outline'} btn-sm" data-act="dm">${S.dm ? '켬' : '끔'}</button>
  <span>${S.dm ? '젠 30분 전 · 종 켠 줄만' : '꺼짐 — 소리만'}</span><a class="btn-link" href="#" onclick="return false">MY 알림 설정 →</a></div>`; }

// 등록 줄 — 칸 안 돋보기(C안) · 직접 입력 = 자동완성 · 돋보기 = 보스 검색 판
function regBar(){
  const hits = S.ac ? BOSSES.filter(b => b.n.replace(/\s/g, '').includes(S.ac.replace(/\s/g, ''))).slice(0, 8) : [];
  return `<div class="px-reg">
    <span class="px-fwrap"><input class="rd-form-input" id="pxRegB" placeholder="보스 이름 (예: 자쿰)" value="${esc(S.reg)}" autocomplete="off" aria-label="보스">
      <button type="button" class="search-field-clear" data-act="pop" aria-label="지원 보스 목록 열기" title="지원 보스 전체 보기"><svg width="18" height="18" aria-hidden="true"><use href="#ic-search"/></svg></button></span>
    <select class="krds-select" id="pxRegC" aria-label="캐릭터"><option value="">계정 공용</option>${CHARS.map(c => `<option${S.regChar === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
    <button type="button" class="btn btn-primary" data-act="reg">등록</button>
    <span class="px-flag">캐릭터 고르기 = C3 P1 부품 자리</span></div>
    ${hits.length && !S.pop ? `<div class="st-ac-pop" style="position:relative;z-index:1;margin-top:var(--space-4);width:min(100%,360px);">${hits.map(b => `<div class="st-ac-row" data-pick="${esc(b.n)}">${ico(b.n)}<span class="nm">${esc(b.n)}</span><span class="meta">${ROWS.some(r => r.b === b.n) ? '등록됨 · ' : ''}${esc(b.cd)}</span></div>`).join('')}</div>` : ''}
    ${S.pop ? popup() : ''}`;
}
function popup(){
  const q = S.popQ.replace(/\s/g, ''); const list = BOSSES.filter(b => !q || b.n.replace(/\s/g, '').includes(q));
  return `<div id="itemSearchOv" role="dialog" aria-label="보스 찾기" style="display:block;position:relative;z-index:2;margin-top:var(--space-6);width:min(100%,420px);">
    <div class="iov-head" style="display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--border);background:var(--surface);">
      <input id="itemOvInput" type="search" placeholder="보스 이름 — 자쿰, 혼테일, 피아…" value="${esc(S.popQ)}" aria-label="보스 찾기" style="flex:1 1 auto;min-width:0;height:40px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text);font-size:16px;font-family:inherit;box-sizing:border-box;">
      <button type="button" class="iov-esc" data-act="popx" style="height:36px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text-sub);font-size:12px;font-weight:700;cursor:pointer;">닫기</button></div>
    <div class="iov-body"><section class="iov-sec" id="itemOvResWrap"><h4><span class="iov-t">지원 보스 ${list.length}종</span></h4>
      <div id="itemOvResult">${list.length ? list.map(b => `<div class="iov-row" data-pick="${esc(b.n)}">${ico(b.n, true)}<span class="iov-nm">${esc(b.n)}</span><span class="meta">${ROWS.some(r => r.b === b.n) ? '등록됨 · ' : ''}${esc(b.cd)}</span></div>`).join('') : '<div class="iov-empty">찾는 보스가 없습니다 — 칸에 직접 적어 등록할 수 있어요</div>'}</div></section></div></div>`;
}

// ── 머리 · 탭(안마다 하위 메뉴 한 목록 — 화면 안 탭 = 2Depth 와 같은 것 · 두 번 보이지 않게)
// 탭 = 하위 메뉴 한 목록 · ia.json id(C1 · master 319e2194) — B 「타이머 홈」은 대메뉴 timer 자체(새 id 없음) · timer.zakum(숨김) · planned.desktop(미출시)은 그리지 않는다
const TABS = { a: [['ht', '혼테일·카오스자쿰', 'timer.horntail'], ['field', '사냥터', 'timer.hunt'], ['boss', '내 보스', 'timer.myboss']], b: [['home', '타이머 홈', 'timer'], ['boss', '보스', 'timer.myboss'], ['room', '방', 'timer.room'], ['mine', '내 타이머', 'timer.hunt']] };
const SCREENS = [[1, '① 타이머 첫 진입'], [2, '② 오늘의 보스 · 내 보스'], [3, '③ 보스 검색 팝업 · 자동완성'], [4, '④ 등록 · 진행 · 완료 · 알림 상태'], [5, '⑤ 사냥터'], [6, '⑥ 샘플 선택 · 추가'], [7, '⑦ 파티 공유 · 방 관리'], [8, '⑧ PIP(작은 창)'], [9, '⑨ 모바일']];
const TAB_OF = { a: { 1: 'boss', 2: 'boss', 3: 'boss', 4: 'boss', 5: 'field', 6: 'field', 7: 'ht', 8: 'boss' }, b: { 1: 'home', 2: 'boss', 3: 'boss', 4: 'boss', 5: 'mine', 6: 'mine', 7: 'room', 8: 'home' } };
function head(title, sub){ const v = S.v === 'a' ? 'a' : 'b'; const on = TAB_OF[v][S.s];
  return `<div class="px-head"><div><h2 class="page-title">${esc(title)}</h2><p class="px-sub">${esc(sub)}</p></div>
    <button type="button" class="btn btn-outline btn-sm" data-act="cmp">${S.cmp ? '지금 화면 닫기' : '지금 화면 같이 보기'}</button></div>
    <div class="rd-tabs" role="tablist">${TABS[v].map(([k, l, ia]) => `<button type="button" class="rd-tab${k === on ? ' active' : ''}" role="tab" aria-selected="${k === on}" data-ia="${ia}">${esc(l)}</button>`).join('')}</div>${cmpFig()}`; }
function cmpFig(){ if(!S.cmp) return ''; const w = innerWidth > 1000 ? 1440 : innerWidth > 500 ? 600 : 375; const n = NOWSHOT[S.s];
  return n ? `<figure class="px-sec" style="margin:0 0 var(--space-12);"><figcaption class="px-sub">지금 운영 화면(같은 표본 · ${w} · ${S.t === 'dark' ? '다크' : '라이트'}) — ${esc(n[1])}</figcaption><img src="../../shots/timer_ux/now_${n[0]}_${w}_${S.t}.png" alt="지금 화면 캡처" style="width:100%;border:1px solid var(--border);border-radius:var(--radius);"></figure>` : ''; }
const NOWSHOT = { 1: ['entry', '메뉴 「타이머」 = 마지막 탭'], 2: ['boss', '내 보스 표(행 전체 초록)'], 3: ['boss', '보스 칸 자동완성만'], 4: ['boss', '내 보스 표'], 5: ['hunt', '사냥터 방 목록 + 혼자 쓰기'], 6: ['solo', '혼자 쓰기'], 7: ['ht', '혼테일 방 목록'], 8: ['boss', 'PIP = 화면마다 따로'] };

// ── 화면
function scr1(){
  if(S.v === 'a') return head('타이머', 'A 정제안 — 지금처럼 메뉴 「타이머」 = 마지막에 본 탭(여기선 내 보스). 탭 줄은 하나로 합침(지금은 두 벌).') + scr2body();
  const hot = ROWS.map((r, i) => [r, i]).filter(([r]) => ['ready', 'soon'].includes(st(r).k)).sort((a, b) => st(a[0]).sort - st(b[0]).sort);
  return head('타이머', 'B 재설계안 — 첫 진입 = 「지금 할 것」만: 입장 가능 · 곧 젠 · 내 방 · 돌고 있는 내 타이머. 통계 · 대시보드 카드 없음.') + `
  <div class="px-grid">
    <section class="card px-sec px-wide"><h3>지금 · 곧 ${tag(hot.length + '', 'is-live')}</h3>${hot.map(([r, i]) => bossRow(r, i)).join('') || '<p class="px-sub">지금 들어갈 보스가 없어요</p>'}
      <div class="px-line" style="margin-top:var(--space-8);"><a class="btn-link" href="?v=b&s=2">보스 전체 ${ROWS.length} →</a></div></section>
    <section class="card px-sec"><h3>내 방</h3>${roomRows(true)}<div class="px-line" style="margin-top:var(--space-8);"><a class="btn-link" href="?v=b&s=7">방 전체 →</a></div></section>
    <section class="card px-sec"><h3>돌고 있는 내 타이머</h3>${myTimers(true)}<div class="px-line" style="margin-top:var(--space-8);"><a class="btn-link" href="?v=b&s=5">내 타이머 →</a></div></section>
  </div>
  <div class="px-line" style="margin-top:var(--space-8);"><button type="button" class="btn btn-fill btn-sm" onclick="location.href='?v=b&s=3'">보스 등록</button><button type="button" class="btn btn-fill btn-sm" onclick="location.href='?v=b&s=7'">방 만들기</button><button type="button" class="btn btn-fill btn-sm" onclick="location.href='?v=b&s=6'">타이머 추가</button>${dmLine()}</div>`;
}
function scr2body(){
  if(S.v === 'a'){
    const list = rowsOf().map(r => [r, ROWS.indexOf(r)]).sort((a, b) => S.sort === 'soon' ? st(a[0]).sort - st(b[0]).sort : 0);
    return `<div class="card px-sec">${regBar()}</div>
    <div class="px-line px-sec">${dmLine()}<span style="flex:1"></span><select class="krds-select" data-act="sort" aria-label="정렬"><option value="soon"${S.sort === 'soon' ? ' selected' : ''}>젠 가까운 순</option><option value="mine"${S.sort === 'mine' ? ' selected' : ''}>내 순서</option></select>
      <div class="gr-sw" role="group" aria-label="보기"><button type="button" data-act="view" data-k="list" class="${S.view === 'list' ? 'is-on' : ''}">목록</button><button type="button" data-act="view" data-k="card" class="${S.view === 'card' ? 'is-on' : ''}">카드</button></div></div>
    ${S.view === 'card' ? `<div class="px-grid">${list.map(([r, i]) => `<div class="card">${bossRow(r, i)}</div>`).join('')}</div>`
      : `<div class="card" style="padding:0;overflow-x:auto;"><table><thead><tr><th>보스 · 캐릭터</th><th>상태</th><th style="text-align:right;">남은 시간 · 젠</th><th class="px-hide-s">입장 시각</th><th>알림</th><th></th></tr></thead><tbody>
        ${list.map(([r, i]) => { const s = st(r); return `<tr><td style="${s.k === 'ready' ? 'box-shadow:inset 3px 0 0 var(--color-success);' : s.k === 'soon' ? 'box-shadow:inset 3px 0 0 var(--color-warn);' : ''}"><span style="display:inline-flex;align-items:center;gap:8px;">${ico(r.b)}<span><b>${esc(r.b)}</b><br><small style="color:var(--text-sub)">${r.c ? esc(r.c) : '계정 공용'}</small></span></span></td>
          <td>${tag(s.chip, s.cls)}</td><td><div class="px-time${s.k === 'ready' ? ' is-ready' : s.k === 'soon' ? ' is-soon' : ''}">${esc(s.main)}<small>${esc(s.sub)}</small></div></td>
          <td class="px-hide-s">${r.at ? esc(when(r.at)) : '—'}</td><td>${bellBtn(r, i)}</td><td>${actBtn(r, i)}</td></tr>`; }).join('')}</tbody></table></div>`}
    <p class="px-sub">A: 행 전체 초록 배경 → 왼쪽 선 + 상태 칩 + 시간 색만 · 표/카드 고른 것 기억 · 「팀 코드」 칸 거둠 · 정지 = 「기록 지우기」(되돌리기 안내).</p>`;
  }
  const groups = [['ready', '지금 입장 가능'], ['soon', '곧 · 젠 창'], ['run', '진행 중'], ['idle', '기록 없음']];
  const list = rowsOf().map(r => [r, ROWS.indexOf(r)]);
  return `<div class="px-chips" role="group" aria-label="캐릭터">${['all', ...CHARS, '공용'].map(c => `<button type="button" class="px-chip${S.char === c ? ' is-on' : ''}" data-act="char" data-k="${esc(c)}">${c === 'all' ? '전체' : esc(c)}</button>`).join('')}${flag('캐릭터 고르기 = C3 P1 부품 자리')}</div>
    <details class="card px-sec"${S.s === 3 || S.reg || S.pop ? ' open' : ''}><summary style="cursor:pointer;font-weight:600;">＋ 보스 등록</summary><div style="margin-top:var(--space-10);">${regBar()}</div></details>
    ${groups.map(([k, l]) => { const g = list.filter(([r]) => st(r).k === k).sort((a, b) => st(a[0]).sort - st(b[0]).sort); return g.length ? `<section class="card px-sec" style="padding:0;"><h3 style="padding:var(--space-10) var(--space-12) 0;">${esc(l)} ${tag(g.length + '')}</h3>${g.map(([r, i]) => bossRow(r, i)).join('')}</section>` : ''; }).join('')}
    <div class="px-line">${dmLine()}</div>`;
}
function scr2(){ return head(S.v === 'a' ? '내 보스' : '보스', S.v === 'a' ? 'A 정제안 — 표 구조는 두되 상태를 칩 · 시간 · 왼쪽 선으로' : 'B 재설계안 — 상태별 묶음(지금 · 곧 · 진행 · 기록 없음) · 캐릭터 칩 · 작은 창에서도 한 열') + scr2body(); }
function scr3(){ S.s = 3; return head('보스 등록 — 검색', '내 보스 C안(사용자 승인 2026-12-10) 그대로 — 직접 입력 = 칸 아래 자동완성 · 돋보기 = 보스 검색 판(폰 = 전체 화면) · 고르면 칸에 채움 · 등록은 기존 단추') + `<div class="card px-sec">${regBar()}</div>
  <p class="px-sub">칸에 「혼」을 쳐 보세요(자동완성) · 돋보기를 눌러 보세요(검색 판 · 판 안에서 거르기). 같은 판을 강화 시뮬 · 세팅 시뮬 장비 찾기가 같이 쓴다(공용 검색 판 = 구현 1단계).</p>`; }
function scr4(){
  const demo = [
    ['등록 직후 · 기록 없음', { b: '카오스 혼테일', c: '', at: null, bell: false }], ['진행 중', { b: '자쿰', c: '', at: NOW - 3 * H, bell: true }],
    ['곧(1시간 안)', { b: '혼테일', c: '새벽검객', at: NOW - 24 * H + 18 * M, bell: true }], ['입장 가능', { b: '혼테일', c: '별빛사제', at: NOW - 25 * H, bell: true }],
    ['랜덤젠 창 안', { b: '마뇽', c: '', at: NOW - 3 * H, bell: false }], ['하루 횟수', { b: '마왕발록', c: '새벽검객', used: 4, bell: false }]];
  return head('상태 한눈에', '판정 · 계산은 지금 그대로(_tbCalc) — 보이는 방법만: 왼쪽 선(지금 = 초록 · 곧 = 노랑) · 칩 · 시간 색. 행 전체 배경색 없음.') + `
  <div class="card px-sec" style="padding:0;">${demo.map(([l, r]) => `<div style="padding:var(--space-6) var(--space-12) 0;color:var(--text-sub);font-size:var(--text-xs);">${esc(l)}</div>${bossRow(r, -1)}`).join('')}</div>
  <div class="card px-sec"><h3>동작</h3><ul class="px-why">
    <li><b>입장</b> → 지금 시각으로 기록 · 진행 · 젠 계산(지금과 같음) · 하루 보스는 횟수 +1 · 되돌리기 안내.</li>
    <li><b>기록 지우기</b>(지금 「정지」) → 확인 없이 지우던 것을 「지웠어요 · 되돌리기」 토스트로(데이터 쓰기 같음).</li>
    <li><b>알림</b> 종 = 이 줄의 디스코드 젠 알림(지금과 같은 bossNotify) · 전체 켜고 끄기는 위 한 줄 · 자세한 시점은 MY.</li>
    <li><b>소리</b> 지금 네 벌(방 · 혼자 · 내 보스 · 카드 음소거) → 타이머 설정 한 곳(음량 · 끄기) — 저장 키는 그대로 읽고 합쳐 보여 주기만.</li></ul></div>
  <div class="px-line">${dmLine()}</div>`;
}
function myTimers(short){
  const T = [['홀리심볼', 120, 72, ROOT + 'assets/skill/skill_2311003.png', true], ['하이퍼바디', 300, 250, ROOT + 'assets/skill/skill_1301007.png', true], ['뿌리기(꽃)', 900, 0, 'https://maplestory.io/api/GMS/255/item/2022183/icon', false]]
    .concat(S.added.map(a => [a.name, a.sec, 0, a.icon, false]));
  return (short ? T.filter(t => t[4]) : T).map(([n, sec, left, ic, run]) => `<div class="px-tm"><img src="${esc(ic)}" alt="" onerror="this.style.visibility='hidden'"><div style="flex:1;min-width:0;"><b>${esc(n)}</b><div class="px-bar2"><i style="width:${run ? Math.round(left / sec * 100) : 0}%"></i></div></div>
    <div class="px-time" style="min-width:64px;">${run ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`}<small>${run ? '반복 켬' : '대기'}</small></div>
    ${short ? '' : `<div class="px-acts"><button type="button" class="btn btn-text btn-sm" aria-label="5초 빼기">−5</button><button type="button" class="btn btn-text btn-sm" aria-label="5초 더하기">+5</button><button type="button" class="btn btn-${run ? 'fill' : 'primary'} btn-sm">${run ? '정지' : '시작'}</button></div>`}</div>`).join('');
}
function stopwatch(){ return `<div class="px-tm"><span class="material-icons" style="width:28px;color:var(--text-sub);">timer</span><div style="flex:1;"><b>스톱워치</b> ${flag('신규 기능 · 개발 필요')}</div><div class="px-time" id="pxSw">0:00</div>
  <div class="px-acts"><button type="button" class="btn btn-primary btn-sm" data-act="sw">${S.sw.run ? '정지' : '시작'}</button><button type="button" class="btn btn-text btn-sm" data-act="swr">초기화</button></div></div>`; }
function scr5(){
  if(S.v === 'a') return head('사냥터', 'A 정제안 — 지금처럼 「사냥터 방」과 「혼자 쓰기」 따로 · 모양만 맞춤(아이콘 · 시간 · 단추 줄 같게)') + `<div class="px-grid">
    <section class="card px-sec"><h3>혼자 쓰기</h3>${myTimers(false)}<div class="px-line" style="margin-top:var(--space-8);"><a class="btn-link" href="?v=a&s=6">＋ 타이머 담기</a></div></section>
    <section class="card px-sec"><h3>사냥터 방</h3>${roomRows(false, 'field')}<div class="px-line" style="margin-top:var(--space-8);"><button type="button" class="btn btn-fill btn-sm">방 만들기</button></div></section></div>`;
  return head('내 타이머', 'B 재설계안 — 「혼자 쓰기」를 「내 타이머」로: 버프 · 사냥 · 직접 · 스톱워치를 한 목록 · 「방으로 공유」로 같은 묶음을 파티와(지금 방 엔진 · 데이터 그대로)') + `
  <section class="card px-sec"><h3>내 타이머 ${tag('3')}</h3>${myTimers(false)}${stopwatch()}</section>
  <div class="px-float"><button type="button" class="btn btn-fill" onclick="location.href='?v=b&s=6'">＋ 담기</button><button type="button" class="btn btn-fill">전체 정지</button><button type="button" class="btn btn-primary" onclick="location.href='?v=b&s=7'">방으로 공유</button></div>`;
}
function scr6(){
  const jobs = ['전체', '전사', '법사', '궁수', '도적', '해적', '공통'];
  const list = S.huntTab === 'skill' ? SKILLS.filter(x => S.job === '전체' || x.group === S.job).map(x => ({ name: x.name, sec: x.durationSec, icon: ROOT + x.icon, meta: x.group }))
    : S.huntTab === 'item' ? ITEMS.filter(x => x.durationSec).map(x => ({ name: x.name, sec: x.durationSec, icon: `https://maplestory.io/api/GMS/255/item/${x.itemCode}/icon`, meta: '' })) : [];
  return head('샘플 고르기 · 추가', '지금 사냥터 「담기」와 같은 데이터(스킬 21 · 사냥 13 · 직접) — 고르면 바로 목록에 들어가고 시간 · 이름은 나중에 고침. 같은 이름을 남은 시간별로 쪼개지 않음.') + `
  <div class="card px-sec"><div class="gr-sw" role="group" aria-label="종류">${[['skill', '스킬'], ['item', '사냥'], ['custom', '직접']].map(([k, l]) => `<button type="button" data-act="ht" data-k="${k}" class="${S.huntTab === k ? 'is-on' : ''}">${l}</button>`).join('')}</div>
    ${S.huntTab === 'skill' ? `<div class="px-chips" style="margin-top:var(--space-10);">${jobs.map(j => `<button type="button" class="px-chip${S.job === j ? ' is-on' : ''}" data-act="job" data-k="${j}">${j}</button>`).join('')}</div>` : ''}
    ${S.huntTab === 'custom' ? `<div class="px-reg" style="margin-top:var(--space-10);"><input class="rd-form-input" placeholder="이름(20자)" id="pxCN"><input class="rd-form-input" style="width:70px" placeholder="분" id="pxCM"><input class="rd-form-input" style="width:70px" placeholder="초" id="pxCS"><button type="button" class="btn btn-primary" data-act="addc">추가</button></div>`
      : `<div class="st-ac-pop" style="position:relative;max-height:none;margin-top:var(--space-10);">${list.map((x, i) => `<div class="st-ac-row" data-add="${i}"><img src="${esc(x.icon)}" alt="" onerror="this.style.visibility='hidden'"><span class="nm">${esc(x.name)}</span><span class="meta">${x.meta ? esc(x.meta) + ' · ' : ''}${Math.floor(x.sec / 60)}:${String(x.sec % 60).padStart(2, '0')}</span></div>`).join('')}</div>`}
  </div>${S.added.length ? `<section class="card px-sec"><h3>방금 담은 것</h3>${S.added.map(a => `<div class="px-tm"><img src="${esc(a.icon)}" alt="" onerror="this.style.visibility='hidden'"><b style="flex:1">${esc(a.name)}</b><span class="px-time">${Math.floor(a.sec / 60)}:${String(a.sec % 60).padStart(2, '0')}</span></div>`).join('')}</section>` : ''}`;
}
function roomRows(short, kind, mineOnly){
  const R = [['장미공대 혼테일', 'ht', '공대', '7명 보는 중', true], ['자쿰 수요팟 카자쿰', 'cz', '', '비어 있음', false], ['망각의 길 2 사냥', 'field', '', '2명 보는 중', false], ['남의 혼테일 방', 'ht', '', '12명 보는 중', false]]
    .filter(r => (!kind || r[1] === kind) && (!mineOnly || r[4] || r[2])).slice(0, short ? 2 : 9);
  return R.map(([n, k, raid, who, mine]) => `<div class="tr-room"><span class="tr-gi">${esc(n[0])}</span><div class="tr-txt"><div class="tr-room-nm"><span>${esc(n)}</span>${tag(k === 'field' ? '사냥터' : k === 'cz' ? '카오스자쿰' : '혼테일')}</div>
    <div class="tr-room-meta">${raid ? tag('공대', 'is-lock') : ''}${tag(who, who.includes('보는') ? 'is-live' : '')}${mine ? tag('내 방') : ''}</div></div><button type="button" class="tr-go is-primary" aria-label="들어가기"><span class="material-icons">login</span></button></div>`).join('');
}
function scr7(){
  const hostCard = `<section class="card px-sec"><h3>방 안 — 장미공대 혼테일 ${tag('7명 보는 중', 'is-live')}</h3>
    <div class="px-line"><button type="button" class="btn btn-fill btn-sm">초대 링크 복사</button><button type="button" class="btn btn-text btn-sm">비밀번호 바꾸기</button><button type="button" class="btn btn-text btn-sm">링크 새로 만들기</button><button type="button" class="btn btn-text btn-sm">이름 바꾸기</button></div>
    <div class="px-line" style="margin-top:var(--space-10);"><label style="display:inline-flex;align-items:center;gap:6px;opacity:.6;"><input type="checkbox" disabled> 게스트도 타이머 조작</label>${flag(PROP + ' — 규칙 · 함수(지금 방 안 누구나 조작)')}</div>
    <div class="px-line" style="margin-top:var(--space-6);"><span style="opacity:.6;">안 쓰는 방 정리(예: 오래 안 쓴 방 숨김)</span>${flag(PROP + ' — 함수 · 만료 정책 없음')}</div></section>`;
  if(S.v === 'a') return head('혼테일·카오스자쿰', 'A 정제안 — 지금 세 칸(내 방 · 전체 방 · 바로 입장) 그대로 · 칸 이름과 단추 줄만 다듬음 · 「팀 코드」 칸 거둠(방 링크가 같은 일)') + `
    <div class="px-grid"><section class="card px-sec"><h3>내 방</h3>${roomRows(false, '', true)}</section>
    <section class="card px-sec"><h3>전체 방</h3><input class="search-input" placeholder="방 이름 · 방장" style="width:100%;margin-bottom:var(--space-8);">${roomRows(false)}</section>
    <section class="card px-sec"><h3>바로 입장 · 만들기</h3><input class="rd-form-input" placeholder="초대 링크나 비밀번호 붙여 넣기" style="width:100%;"><div class="px-line" style="margin-top:var(--space-8);"><button type="button" class="btn btn-primary btn-sm">들어가기</button><button type="button" class="btn btn-fill btn-sm">방 만들기</button></div></section></div>${hostCard}`;
  return head('방', 'B 재설계안 — 보스 방 · 사냥터 방을 한 목록(종류 칩) · 내 방 맨 위 · 초대가 첫 동작 · 새 방 시스템 없음(지금 timerRooms 그대로 · 추천)') + `
    <div class="px-chips"><button type="button" class="px-chip is-on">전체</button><button type="button" class="px-chip">혼테일</button><button type="button" class="px-chip">카오스자쿰</button><button type="button" class="px-chip">사냥터</button></div>
    <div class="px-grid"><section class="card px-sec"><h3>방 목록</h3><input class="search-input" placeholder="방 이름 · 방장 · 링크 · 비밀번호" style="width:100%;margin-bottom:var(--space-8);">${roomRows(false)}
      <div class="px-line" style="margin-top:var(--space-8);"><button type="button" class="btn btn-primary btn-sm">방 만들기</button></div></section>${hostCard}</div>`;
}
function pip(title, rows){ return `<div class="px-pip"><div class="px-pip-h"><span class="material-icons" style="font-size:18px;">picture_in_picture_alt</span><b style="flex:1">${esc(title)}</b><span class="material-icons" style="font-size:18px;color:var(--text-sub);">close</span></div>${rows}</div>`; }
function scr8(){
  const bossRows = ROWS.map((r, i) => [r, i]).sort((a, b) => st(a[0]).sort - st(b[0]).sort).slice(0, 5).map(([r, i]) => bossRow(r, i, true)).join('');
  if(S.v === 'a') return head('PIP', 'A 정제안 — 지금 셋(내 보스 · 방 · 혼자 쓰기) 그대로 두고 모양 · 줄 짜임만 맞춤 · 내 보스 PIP 에 캐릭터 이름 넣음') + `<div class="px-grid">
    ${pip('내 보스', bossRows)}${pip('혼테일 방', `<div class="px-row"><b style="flex:1">공무 좌</b><div class="px-time is-soon">0:08</div></div><div class="px-row"><b style="flex:1">인레이지</b><div class="px-time">7:12</div></div><div class="px-row"><b style="flex:1">손님1</b><div class="px-time">14:40</div></div>`)}${pip('혼자 쓰기', myTimers(true))}</div>`;
  return head('작은 창(PIP)', 'B 재설계안 — 창 하나: 보스 · 방 · 내 타이머를 남은 순으로 섞어 한 목록(F08 · 보조 모니터) · 고르기는 창 머리 칩') + `
    ${pip('타이머', `<div class="px-chips" style="padding:var(--space-6) var(--space-10) 0;margin:0;"><button type="button" class="px-chip is-on">전부</button><button type="button" class="px-chip">보스</button><button type="button" class="px-chip">방</button><button type="button" class="px-chip">내 타이머</button></div>${bossRows}<div class="px-row"><b style="flex:1">공무 좌 · 장미공대 방</b><div class="px-time is-soon">0:08</div></div>${myTimers(true)}`)}
    <p class="px-sub">창 안 시작 · 정지 · 입장은 원래 화면 함수 그대로 부른다(지금 내 보스 Document PiP 의 「함수 안 넘김 · 쪽 떠나면 멈춤」 의심은 구현 때 확인 — 조사 §2).</p>`;
}
function scr9(){ const v = S.v === 'a' ? 'a' : 'b';
  return head('모바일(375)', '같은 프로토타입을 375 폭 틀로 — 앵커 광고 ON 이면 밑 고정 단추가 앵커 위로(bottom: var(--lz-anchor-h))') + `<div class="px-grid">
    ${[2, 5, 7].map(s => `<figure style="margin:0;"><figcaption class="px-sub">${esc(SCREENS[s - 1][1])}</figcaption><iframe title="${esc(SCREENS[s - 1][1])} 375" src="?v=${v}&s=${s}&t=${S.t}&ad=${S.ad ? 1 : 0}&frame=1" style="width:375px;max-width:100%;height:720px;border:1px solid var(--border);border-radius:var(--radius);background:var(--bg);"></iframe></figure>`).join('')}</div>`; }
function rec(){
  return `<div class="px-head"><div><h2 class="page-title">추천 — B 재설계안을 단계로</h2><p class="px-sub">세션은 추천만 한다 — 고르는 것은 사용자. A 는 지금 구조를 다듬는 안, B 는 「지금 할 것」 중심으로 다시 묶는 안.</p></div></div>
  <div class="px-grid"><section class="card px-sec"><h3>왜 B</h3><ul class="px-why">
    <li>게임 중 보조 모니터 · 작은 창이 기준이면 첫 화면은 「지금 · 곧」이어야 한다 — 지금은 마지막 탭이 열려 혼테일 방 목록이 먼저 나오기도 한다.</li>
    <li>엔진 넷(방 · 혼자 · 내 보스 · 공대)과 PIP 셋 · 소리 설정 넷이 사용자에게 그대로 보인다 — B 는 보스 / 방 / 내 타이머 셋으로 묶고 PIP 를 하나로.</li>
    <li>「혼자 쓰기」와 「사냥터 방」은 같은 일(버프 · 사냥 타이머)을 두 곳에서 한다 — B 는 「내 타이머 → 방으로 공유」 한 흐름(지금 방 엔진 · 데이터 그대로).</li>
    <li>행 전체 초록 → 왼쪽 선 · 칩 · 시간 색(판정 · 계산 그대로) — A · B 공통.</li></ul></section>
  <section class="card px-sec"><h3>A 가 나은 경우</h3><ul class="px-why"><li>메뉴 · 첫 진입을 바꾸지 않고 빨리 낼 때(내 보스 표 · 상태 표시 · 검색 판 · 팀 코드 칸 정리만).</li><li>B 의 단계 1~2 는 A 와 같다 — A 를 먼저 내고 B 로 넘어갈 수 있다.</li></ul></section></div>
  <section class="card px-sec"><h3>단계(각 단계 = 따로 승인 · 출시)</h3><ol class="px-why">
    <li><b>공용 검색 판</b>(#itemSearchOv → 공용 클래스 · KRDS §3) + 내 보스 C안 — 강화 시뮬 · 세팅 시뮬(C3 P4)이 같이 씀. 데이터 0.</li>
    <li><b>내 보스 상태 표시</b>(초록 행 → 선 · 칩 · 시간) · 표/카드 기억 · 「팀 코드」 칸 거둠 · 기록 지우기 되돌리기 · 디스코드 빠른 설정 한 줄(MY 링크). 데이터 0.</li>
    <li><b>타이머 홈(첫 진입)</b> + 하위 메뉴 넷(홈 · 보스 · 방 · 내 타이머) — 메가메뉴 · 2Depth 시안(C3)에 같은 목록. 옛 해시(#todayboss · #horntail-timer · #hunt · 방 딥링크) 그대로 열림.</li>
    <li><b>내 타이머</b>(혼자 쓰기 이름 · 모양 · 담기 통합) — 저장 키 그대로 읽음 · 스톱워치는 신규 기능(따로 승인).</li>
    <li><b>PIP 하나</b>(세 PIP → 한 창) — 개인 설정 lz_htpip_pref 이어받음.</li>
    <li><b>방 다듬기</b>(한 목록 · 종류 칩 · 초대 먼저). 별도 제안: 게스트 조작 권한 · 안 쓰는 방 정리 — 규칙 · 함수(승인 전 0).</li></ol></section>
  <section class="card px-sec"><h3>하위 메뉴 한 목록(글로벌 내비 네 시안 공통 · C3 전달)</h3><p class="px-why">타이머(timer · 홈) · 보스(timer.myboss — 오늘의 보스 · 내 보스) · 방(timer.room — 혼테일 · 카오스자쿰 · 사냥터 방 · timer.horntail 은 방 종류로) · 내 타이머(timer.hunt — 사냥 · 버프 · 직접) · 가이드. 숨김 timer.zakum · 미출시 planned.desktop 은 목록에 안 넣음. MY 「내 보스」 = 같은 「보스」 화면으로. 화면 안 탭 = 이 목록과 같은 것(두 번 보이지 않게 — 2Depth 가 보이는 시안에서는 화면 안 탭을 숨김).</p></section>`;
}
const RENDER = { 1: scr1, 2: scr2, 3: scr3, 4: scr4, 5: scr5, 6: scr6, 7: scr7, 8: scr8, 9: scr9 };

function render(){
  document.documentElement.dataset.theme = S.t;
  document.body.classList.toggle('ad-on', S.ad);
  $('pxBar').style.display = S.frame ? 'none' : '';
  document.querySelectorAll('#pxBar [data-v]').forEach(b => b.classList.toggle('is-on', b.dataset.v === S.v));
  document.querySelectorAll('#pxBar [data-t]').forEach(b => b.classList.toggle('is-on', b.dataset.t === S.t));
  document.querySelectorAll('#pxBar [data-ad]').forEach(b => b.classList.toggle('is-on', (b.dataset.ad === '1') === S.ad));
  $('pxScreen').value = String(S.s); $('pxScreen').disabled = S.v === 'rec';
  $('pxNote').textContent = S.v === 'rec' ? '추천안 — 화면은 B 로 보세요' : (S.v === 'a' ? 'A 정제안' : 'B 재설계안') + ' · ' + SCREENS[S.s - 1][1];
  $('pxPage').innerHTML = (S.v === 'rec' ? rec() : RENDER[S.s]()) + (S.toast ? `<div class="toast show" role="status" style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + var(--lz-anchor-h));z-index:40;">${esc(S.toast)}</div>` : '');
  const sync = () => { const u = new URL(location); u.searchParams.set('v', S.v); u.searchParams.set('s', S.s); u.searchParams.set('t', S.t); u.searchParams.set('ad', S.ad ? 1 : 0); history.replaceState(null, '', u); };
  if(!S.frame) sync();
}
function toast(m){ S.toast = m; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { S.toast = ''; render(); }, 2600); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-v],[data-t],[data-ad],[data-act],[data-pick],[data-add]'); if(!b) return;
  if(b.dataset.v){ S.v = b.dataset.v; return render(); }
  if(b.dataset.t){ S.t = b.dataset.t; return render(); }
  if(b.dataset.ad){ S.ad = b.dataset.ad === '1'; return render(); }
  if(b.dataset.pick){ S.reg = b.dataset.pick; S.pop = false; S.ac = ''; S.popQ = ''; return render(); }
  if(b.dataset.add){ const i = +b.dataset.add; const src = S.huntTab === 'skill' ? SKILLS.filter(x => S.job === '전체' || x.group === S.job)[i] : ITEMS.filter(x => x.durationSec)[i];
    if(src){ S.added.push({ name: src.name, sec: src.durationSec, icon: src.icon ? ROOT + src.icon : `https://maplestory.io/api/GMS/255/item/${src.itemCode}/icon` }); toast(src.name + ' 담았어요'); } return; }
  const i = +b.dataset.i, a = b.dataset.act;
  if(a === 'pop'){ S.pop = true; S.popQ = ''; render(); const x = $('itemOvInput'); if(x) x.focus(); return; }
  if(a === 'popx'){ S.pop = false; return render(); }
  if(a === 'bell' && ROWS[i]){ ROWS[i].bell = !ROWS[i].bell; return toast(`${ROWS[i].b} 젠 알림 ${ROWS[i].bell ? '켬' : '끔'}`); }
  if(a === 'start' && ROWS[i]){ ROWS[i].at = Date.now(); return toast(`${ROWS[i].b} 입장 기록 — 젠 계산 시작`); }
  if(a === 'stop' && ROWS[i]){ const old = ROWS[i].at; ROWS[i].at = null; toast(`${ROWS[i].b} 기록을 지웠어요 · 되돌리기`); ROWS[i]._undo = old; return; }
  if(a === 'daily' && ROWS[i]){ ROWS[i].used = (ROWS[i].used || 0) + 1; return toast('입장 +1 · 되돌리기'); }
  if(a === 'dm'){ S.dm = !S.dm; return render(); }
  if(a === 'char'){ S.char = b.dataset.k; return render(); }
  if(a === 'view'){ S.view = b.dataset.k; localStorage.setItem('px-view', S.view); return render(); }
  if(a === 'cmp'){ S.cmp = !S.cmp; return render(); }
  if(a === 'ht'){ S.huntTab = b.dataset.k; return render(); }
  if(a === 'job'){ S.job = b.dataset.k; return render(); }
  if(a === 'addc'){ const n = ($('pxCN').value || '').trim().slice(0, 20), sec = (+$('pxCM').value || 0) * 60 + (+$('pxCS').value || 0); if(n && sec){ S.added.push({ name: n, sec, icon: '' }); toast(n + ' 추가'); } return; }
  if(a === 'reg'){ const n = ($('pxRegB').value || '').trim(), c = $('pxRegC').value; if(!n) return; const dup = ROWS.findIndex(r => r.b === n && r.c === c);
    if(dup >= 0) return toast('이미 있는 줄이에요 — 그 줄을 보여 줘요'); ROWS.push({ b: n, c, at: null, bell: true }); S.reg = ''; return toast(`${n}${c ? ' · ' + c : ''} 등록 — 입장하면 시작`); }
  if(a === 'sw'){ if(S.sw.run){ S.sw.base += Date.now() - S.sw.at; S.sw.run = false; } else { S.sw.at = Date.now(); S.sw.run = true; } return render(); }
  if(a === 'swr'){ S.sw = { run: false, base: 0, at: 0 }; return render(); }
});
document.addEventListener('input', e => {
  if(e.target.id === 'pxRegB'){ S.reg = e.target.value; S.ac = e.target.value.trim(); const pos = e.target.selectionStart; render(); const x = $('pxRegB'); x.focus(); x.setSelectionRange(pos, pos); }
  if(e.target.id === 'itemOvInput'){ S.popQ = e.target.value; const pos = e.target.selectionStart; render(); const x = $('itemOvInput'); x.focus(); x.setSelectionRange(pos, pos); }
});
document.addEventListener('change', e => {
  if(e.target.id === 'pxScreen'){ S.s = +e.target.value; S.pop = false; S.ac = ''; return render(); }
  if(e.target.id === 'pxRegC'){ S.regChar = e.target.value; }
  if(e.target.dataset && e.target.dataset.act === 'sort'){ S.sort = e.target.value; render(); }
});
setInterval(() => { const el = $('pxSw'); if(el){ const t = Math.floor((S.sw.base + (S.sw.run ? Date.now() - S.sw.at : 0)) / 1000); el.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; } }, 250);

// 스프라이트(#ic-search — index.html 과 같은 그림)
document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="ic-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.3 15.3 L19 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol></svg>');
$('pxScreen').innerHTML = SCREENS.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
Promise.all([fetch('bosses.json').then(r => r.json()), fetch(ROOT + 'data/timer_skills.json').then(r => r.json()), fetch(ROOT + 'data/timer_items.json').then(r => r.json())])
  .then(([b, s, it]) => { BOSSES = b; SKILLS = s.skills || []; ITEMS = it.items || []; render(); window.__PX_READY = true; })
  .catch(e => { $('pxPage').textContent = '데이터를 못 읽었어요 — 저장소 루트에서 serve.js 로 여세요 (' + e + ')'; window.__PX_READY = true; });
})();
