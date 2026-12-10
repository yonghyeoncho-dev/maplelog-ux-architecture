// 목록형 vs 포틀릿형(목업 · 제품 코드 아님) — 2026-12-10 Claude 2. 공통 포틀릿 부품 규격 초안 = _dev/정찰/포틀릿규격_20261210.md
(function(){
'use strict';
const ROOT = '../../../', Q = new URLSearchParams(location.search), LS = 'px-portlets-v1';
const S = { m: Q.get('m') || 'portlet', edit: Q.get('edit') === '1', t: Q.get('t') || 'light', ad: Q.get('ad') !== '0', addOpen: false, addBossQ: '', toast: '', undo: null, cf: null };
const NOW = Date.now(), H = 3600e3, M = 60e3, D = 864e5;
let B = [];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bx = n => B.find(x => x.n === n) || { n, ini: n[0] };
const ico = (n, big) => { const x = bx(n); return `<span class="b-ico${big ? '' : ' sm'}"><span class="ini">${esc(x.ini || n[0])}</span>${x.src ? `<img src="${ROOT + x.src}" alt=""${x.st ? ` style="${x.st}"` : ''}>` : ''}</span>`; };
const tag = (t, c) => `<span class="tr-tag${c ? ' ' + c : ''}">${esc(t)}</span>`;
const dur = ms => { ms = Math.max(0, ms); const d = Math.floor(ms / D), h = Math.floor(ms % D / H), m = Math.floor(ms % H / M); return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : `${m}분`; };
// 표본(타이머 2.0 프로토타입과 같음) — 쿨은 운영 쿨 글자에서 읽은 값
const CD = { '혼테일': 24 * H, '파풀라투스': 24 * H, '자쿰': 24 * H, '피아누스': 7 * D, '카오스 혼테일': 24 * H };
const ROWS = [
  { b: '혼테일', c: '새벽검객', at: NOW - 24 * H + 18 * M, bell: true }, { b: '혼테일', c: '별빛사제', at: NOW - 25 * H, bell: true },
  { b: '파풀라투스', c: '별빛사제', at: NOW - 26 * H, bell: false }, { b: '자쿰', c: '', at: NOW - 3 * H, bell: true },
  { b: '피아누스', c: '새벽검객', at: NOW - 2 * D, bell: true }, { b: '카오스 혼테일', c: '', at: null, bell: false } ];
const st = r => { if(r.at == null) return { k: 'idle', chip: '기록 없음', cls: '', main: '—', sort: 9e15 }; const left = r.at + (CD[r.b] || 24 * H) - NOW;
  return left <= 0 ? { k: 'ready', chip: '지금', cls: 'is-live', main: '지금', sort: 0 } : left <= H ? { k: 'soon', chip: '곧', cls: 'is-warn', main: dur(left), sort: left } : { k: 'run', chip: '진행', cls: '', main: dur(left), sort: left }; };
const row = r => { const s = st(r); return `<div class="px-row st-${s.k}">${ico(r.b)}<div class="px-nm"><b>${esc(r.b)}</b><small>${r.c ? esc(r.c) : '계정 공용'}</small></div>${tag(s.chip, s.cls)}<div class="px-time${s.k === 'ready' ? ' is-ready' : s.k === 'soon' ? ' is-soon' : ''}">${esc(s.main)}</div><span class="material-icons" style="font-size:18px;color:var(${r.bell ? '--accent' : '--text-sub'});" aria-label="알림 ${r.bell ? '켬' : '끔'}">${r.bell ? 'notifications_active' : 'notifications_none'}</span></div>`; };

// 포틀릿 종류(카탈로그) — 내용은 지금 데이터 재사용
const KIND = {
  hot:   { ttl: '지금 · 곧', ico: 'bolt', body: () => { const L = ROWS.filter(r => ['ready', 'soon'].includes(st(r).k)).sort((a, b) => st(a).sort - st(b).sort); return L.length ? L.map(row).join('') : empty('지금 들어갈 보스가 없어요', '보스 전체 보기'); } },
  char:  { ttl: c => c ? c + ' 보스' : '계정 공용 보스', ico: 'person', body: p => { const L = ROWS.filter(r => r.c === (p.arg || '')).sort((a, b) => st(a).sort - st(b).sort); return L.length ? L.map(row).join('') : empty('이 캐릭터로 등록한 보스가 없어요', '보스 등록'); } },
  boss:  { ttl: n => n, ico: null, body: p => { const L = ROWS.filter(r => r.b === p.arg); return L.length ? L.map(row).join('') : empty(p.arg + ' 은(는) 아직 등록 안 됨', '이 보스 등록'); } },
  room:  { ttl: '내 방', ico: 'groups', body: () => `<div class="tr-room"><span class="tr-gi">장</span><div class="tr-txt"><div class="tr-room-nm"><span>장미공대 혼테일</span>${tag('혼테일')}</div><div class="tr-room-meta">${tag('7명 보는 중', 'is-live')}</div></div><button type="button" class="tr-go is-primary" aria-label="들어가기"><span class="material-icons">login</span></button></div>` },
  mine:  { ttl: '내 타이머', ico: 'timer', body: () => `<div class="px-tm"><img src="${ROOT}assets/skill/skill_2311003.png" alt=""><b style="flex:1">홀리심볼</b><span class="px-time">1:12</span></div><div class="px-tm"><img src="${ROOT}assets/skill/skill_1301007.png" alt=""><b style="flex:1">하이퍼바디</b><span class="px-time">4:10</span></div>` },
  dm:    { ttl: '디스코드 알림', ico: 'forum', body: () => `<div class="px-line" style="padding:var(--space-8) var(--space-10);">켬 · 젠 30분 전 · 종 켠 줄만 <a class="btn-link" href="#" onclick="return false">MY 알림 설정 →</a></div>` } };
const DEFAULT = [{ id: 'p1', kind: 'hot', size: 2 }, { id: 'p2', kind: 'char', arg: '새벽검객', size: 1 }, { id: 'p3', kind: 'char', arg: '별빛사제', size: 1 }, { id: 'p4', kind: 'room', size: 1 }, { id: 'p5', kind: 'mine', size: 1 }, { id: 'p6', kind: 'dm', size: 1 }];
let CFG = (() => { try{ const v = JSON.parse(localStorage.getItem(LS)); return Array.isArray(v) && v.length ? v : DEFAULT.slice(); }catch(_){ return DEFAULT.slice(); } })();
const save = () => { try{ localStorage.setItem(LS, JSON.stringify(CFG)); }catch(_){} };
const ttlOf = p => { const k = KIND[p.kind]; return typeof k.ttl === 'function' ? k.ttl(p.arg) : k.ttl; };
function empty(t, a){ return `<div class="px-empty"><span class="material-icons" aria-hidden="true">inbox</span><span>${esc(t)}</span><button type="button" class="btn btn-fill btn-sm">${esc(a)}</button></div>`; }

// 공통 포틀릿 부품(규격 초안 · 목업 틀) — 머리(아이콘 · 제목 · 개수 · 편집 손잡이/메뉴) · 몸 · 빈 상태
function portlet(p, i){
  const k = KIND[p.kind], n = (p.kind === 'hot' ? ROWS.filter(r => ['ready', 'soon'].includes(st(r).k)).length : p.kind === 'char' ? ROWS.filter(r => r.c === (p.arg || '')).length : null);
  return `<section class="px-plt${p.size === 2 ? ' is-2' : ''}${S.edit ? ' is-edit' : ''}" data-id="${p.id}" aria-label="${esc(ttlOf(p))}">
    <header class="px-plt-h">${S.edit ? `<span class="material-icons px-plt-grip" aria-hidden="true" title="끌어서 옮기기">drag_indicator</span>` : ''}
      ${p.kind === 'boss' ? ico(p.arg) : `<span class="material-icons" aria-hidden="true" style="font-size:18px;color:var(--text-sub);">${k.ico}</span>`}
      <h3>${esc(ttlOf(p))}</h3>${n != null ? tag(n + '') : ''}<span style="flex:1"></span>
      ${S.edit ? `<button type="button" class="btn btn-text btn-sm" data-act="up" data-i="${i}" aria-label="${esc(ttlOf(p))} 앞으로"${i === 0 ? ' disabled' : ''}><span class="material-icons">arrow_upward</span></button>
        <button type="button" class="btn btn-text btn-sm" data-act="down" data-i="${i}" aria-label="${esc(ttlOf(p))} 뒤로"${i === CFG.length - 1 ? ' disabled' : ''}><span class="material-icons">arrow_downward</span></button>
        <button type="button" class="btn btn-text btn-sm" data-act="size" data-i="${i}" aria-label="크기 ${p.size === 2 ? '1칸으로' : '2칸으로'}">${p.size === 2 ? '1칸' : '2칸'}</button>
        <button type="button" class="btn btn-text btn-sm" data-act="rm" data-i="${i}" aria-label="${esc(ttlOf(p))} 화면에서 빼기">빼기</button>` : ''}</header>
    <div class="px-plt-b">${k.body(p)}</div></section>`;
}
function addPanel(){
  const q = S.addBossQ.replace(/\s/g, ''), list = B.filter(x => x.rel && (!q || x.n.replace(/\s/g, '').includes(q)));
  const have = new Set(CFG.map(p => p.kind + ':' + (p.arg || '')));
  const opt = (kind, arg, label, icoHtml) => `<button type="button" class="px-tile" data-add="${kind}" data-arg="${esc(arg || '')}"${have.has(kind + ':' + (arg || '')) ? ' aria-disabled="true" style="opacity:.55"' : ''}>${icoHtml}<span class="px-tile-nm">${esc(label)}</span><span class="px-tile-tags">${have.has(kind + ':' + (arg || '')) ? tag('이미 있음') : ''}</span></button>`;
  return `<section class="card px-sec"><h3>상자 추가 <span style="flex:1"></span><button type="button" class="btn btn-text btn-sm" data-act="addx">닫기</button></h3>
    <div class="px-tiles">${opt('hot', '', '지금 · 곧', '<span class="material-icons">bolt</span>')}${['새벽검객', '별빛사제', ''].map(c => opt('char', c, c ? c + ' 보스' : '계정 공용 보스', '<span class="material-icons">person</span>')).join('')}${opt('room', '', '내 방', '<span class="material-icons">groups</span>')}${opt('mine', '', '내 타이머', '<span class="material-icons">timer</span>')}${opt('dm', '', '디스코드 알림', '<span class="material-icons">forum</span>')}</div>
    <h3 style="margin-top:var(--space-12);">보스 하나 상자 — 등록 가능한 보스 ${list.length}종(운영 목록)</h3><input class="search-input" id="plBossQ" placeholder="보스 거르기" value="${esc(S.addBossQ)}" style="width:100%;margin-bottom:var(--space-8);">
    <div class="px-tiles">${list.map(x => opt('boss', x.n, x.n, ico(x.n, true))).join('')}</div></section>`;
}
function pageList(){
  const L = ROWS.slice().sort((a, b) => st(a).sort - st(b).sort);
  return `<div class="px-head"><div><h2 class="page-title">내 보스</h2><p class="px-sub">목록형(지금 방식 · 타이머 2.0 B 보스 화면과 같은 줄) — 한 목록 · 정렬 · 캐릭터 거름. 구성 저장 없음.</p></div></div>
  <section class="card px-sec" style="padding:0;">${L.map(row).join('')}</section>`;
}
function pagePortlet(){
  return `<div class="px-head"><div><h2 class="page-title">내 보스</h2><p class="px-sub">포틀릿형 — 상자를 골라 내 화면을 만든다 · 1칸/2칸 · 순서만 · 상자를 빼도 보스 기록 · 알림은 그대로. 구성 = 이 브라우저에 저장(후보 ② 사용자 문서 칸 = 데이터 변경 · 별도 제안).</p></div>
    <button type="button" class="btn btn-${S.edit ? 'primary' : 'fill'} btn-sm" data-act="edit">${S.edit ? '다 고침' : '화면 고치기'}</button></div>
  ${S.edit ? `<div class="px-line px-sec"><button type="button" class="btn btn-fill btn-sm" data-act="add">＋ 상자 추가</button><span>손잡이로 끌거나 ↑↓ 로 옮기기 · 1칸/2칸 · 빼기(되돌리기 있음)</span></div>` : ''}
  ${S.edit && S.addOpen ? addPanel() : ''}
  <div class="px-plts" id="plGrid">${CFG.map(portlet).join('') || `<div class="card">${empty('상자가 없어요', '상자 추가')}</div>`}</div>`;
}
function render(){
  document.documentElement.dataset.theme = S.t; document.body.classList.toggle('ad-on', S.ad);
  document.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('is-on', b.dataset.m === S.m));
  document.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('is-on', b.dataset.t === S.t));
  document.querySelectorAll('[data-ad]').forEach(b => b.classList.toggle('is-on', (b.dataset.ad === '1') === S.ad));
  document.getElementById('plPage').innerHTML = (S.m === 'list' ? pageList() : pagePortlet())
    + (S.toast ? `<div class="toast show" role="status" style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + var(--lz-anchor-h));z-index:40;">${esc(S.toast)}${S.undo ? ' <button type="button" class="btn btn-text btn-sm" data-act="undo">되돌리기</button>' : ''}</div>` : '');
  bindDrag();
  const u = new URL(location); u.searchParams.set('m', S.m); u.searchParams.set('t', S.t); u.searchParams.set('ad', S.ad ? 1 : 0); u.searchParams.set('edit', S.edit ? 1 : 0); history.replaceState(null, '', u);
}
function toast(m, undo){ S.toast = m; S.undo = undo || null; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { S.toast = ''; S.undo = null; render(); }, 5000); }
function bindDrag(){   // 끌어서 순서 — 손잡이에서만 시작(편집 모드 · 마우스 · 펜 · 터치 공통 pointer)
  const g = document.getElementById('plGrid'); if(!g || !S.edit) return;
  g.querySelectorAll('.px-plt-grip').forEach(h => h.addEventListener('pointerdown', e => {
    const el = h.closest('.px-plt'); const from = CFG.findIndex(p => p.id === el.dataset.id); el.classList.add('is-drag'); e.preventDefault();
    const move = ev => { const over = document.elementFromPoint(ev.clientX, ev.clientY); const t = over && over.closest('.px-plt'); g.querySelectorAll('.px-plt').forEach(x => x.classList.toggle('is-over', x === t && x !== el)); };
    const up = ev => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
      const over = document.elementFromPoint(ev.clientX, ev.clientY); const t = over && over.closest('.px-plt'); const to = t ? CFG.findIndex(p => p.id === t.dataset.id) : -1;
      if(to >= 0 && to !== from){ const [x] = CFG.splice(from, 1); CFG.splice(to, 0, x); save(); } render(); };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); }));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-m],[data-t],[data-ad],[data-act],[data-add]'); if(!b || b.getAttribute('aria-disabled') === 'true') return;
  if(b.dataset.m){ S.m = b.dataset.m; return render(); }
  if(b.dataset.t){ S.t = b.dataset.t; return render(); }
  if(b.dataset.ad){ S.ad = b.dataset.ad === '1'; return render(); }
  if(b.dataset.add){ CFG.push({ id: 'p' + Date.now(), kind: b.dataset.add, arg: b.dataset.arg || undefined, size: 1 }); save(); return toast('상자를 넣었어요(맨 뒤)'); }
  const a = b.dataset.act, i = +b.dataset.i;
  if(a === 'edit'){ S.edit = !S.edit; S.addOpen = false; return render(); }
  if(a === 'add'){ S.addOpen = true; return render(); }
  if(a === 'addx'){ S.addOpen = false; return render(); }
  if(a === 'up' && i > 0){ [CFG[i - 1], CFG[i]] = [CFG[i], CFG[i - 1]]; save(); return render(); }
  if(a === 'down' && i < CFG.length - 1){ [CFG[i + 1], CFG[i]] = [CFG[i], CFG[i + 1]]; save(); return render(); }
  if(a === 'size'){ CFG[i].size = CFG[i].size === 2 ? 1 : 2; save(); return render(); }
  if(a === 'rm'){ S.cf = i; const p = CFG[i]; document.getElementById('plCfBody').innerHTML = `「${esc(ttlOf(p))}」 상자만 이 화면에서 뺍니다.<br><b>보스 기록 · 입장 시각 · 알림은 그대로예요.</b> 보스를 지우려면 보스 화면의 「기록 지우기」 · 「선택 삭제」를 쓰세요.`; document.getElementById('plConfirm').classList.add('show'); return; }
  if(a === 'cfno'){ document.getElementById('plConfirm').classList.remove('show'); S.cf = null; return; }
  if(a === 'cfyes'){ document.getElementById('plConfirm').classList.remove('show'); const [p] = CFG.splice(S.cf, 1); const at = S.cf; S.cf = null; save(); return toast(`「${ttlOf(p)}」 상자를 뺐어요 — 보스 기록은 그대로`, { p, at }); }
  if(a === 'undo' && S.undo){ CFG.splice(S.undo.at, 0, S.undo.p); save(); S.undo = null; return toast('되돌렸어요'); }
  if(a === 'resetcfg'){ CFG = DEFAULT.slice(); save(); return toast('구성을 처음으로 돌렸어요'); }
});
document.addEventListener('input', e => { if(e.target.id === 'plBossQ'){ const p = e.target.selectionStart; S.addBossQ = e.target.value; render(); const x = document.getElementById('plBossQ'); x.focus(); x.setSelectionRange(p, p); } });
fetch('bosses_all.json').then(r => r.json()).then(d => { B = d; render(); window.__PX_READY = true; }).catch(e => { document.getElementById('plPage').textContent = '데이터를 못 읽었어요(' + e + ')'; window.__PX_READY = true; });
})();
