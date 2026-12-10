// 내 보스 등록 C안 vs D안(목업 · 제품 코드 아님) — 2026-12-10 Claude 2. 데이터 = bosses_all.json(운영 TB_PRESET 31 · 미출시 핑크빈 뺌).
(function(){
'use strict';
const ROOT = '../../../', Q = new URLSearchParams(location.search);
const S = { k: Q.get('k') || 'd', t: Q.get('t') || 'light', ad: Q.get('ad') !== '0', q: '', char: '', sel: new Set(), pop: false, popQ: '', ac: '', reg: '', toast: '' };
const TODAY = new Date('2026-12-10T12:00:00+09:00').getTime(), DAY = 864e5, NEW_DAYS = 30;
// 새 보스 이력 — 지금 데이터에 없는 칸(데이터 추가 제안). 규칙 = C3 메인 「새로 나온 것」과 같음(2026-12-10): 기준일 = 운영 공지 날짜 → 없으면 운영 반영일 → 모르면 커밋 날짜(「날짜 임시」) · 기간 30일 · 같은 묶음은 한 칸.
const NEWLOG = [
  { names: ['말레이시아', '두꺼비 영주'], date: '2026-11-05', src: '공지 n-20261105 「내 보스에 말레이시아 · 두꺼비 영주 추가」', notice: true, temp: false },
  { names: ['베르가모트', '듀나스', '니벨룽겐', '이름없는 마수'], date: '2026-12-07', src: 'git b12c8540 「추가: 네오도쿄 보스 넷」 — 공지 · 운영 반영일 모름 → 커밋 날짜(날짜 임시)', notice: false, temp: true } ];
const newOf = n => { const e = NEWLOG.find(x => x.names.includes(n)); if(!e) return null; const age = (TODAY - new Date(e.date + 'T00:00:00+09:00').getTime()) / DAY; return age <= NEW_DAYS ? e : null; };
const BASE = ['파풀라투스', '피아누스', '혼테일', '자쿰', '카오스 자쿰', '크우파', '카오스 혼테일'];
let MINE = BASE.map(b => ({ b, c: '' })).concat([{ b: '혼테일', c: '새벽검객' }]);   // 가짜 표본: 기본 7종(공용) + 혼테일(새벽검객)
const CHARS = ['새벽검객', '별빛사제'];
let B = [];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = (x, big) => `<span class="b-ico${big ? '' : ' sm'}"><span class="ini">${esc(x.ini || x.n[0])}</span>${x.src ? `<img src="${ROOT + x.src}" alt=""${x.st ? ` style="${x.st}"` : ''}>` : ''}</span>`;
const has = n => MINE.some(r => r.b === n && r.c === S.char);
const norm = s => String(s || '').replace(/\s/g, '').toLowerCase();
const hit = (x, q) => !q || norm(x.n).includes(q) || (x.aka || []).some(a => norm(a).includes(q));
const TYPE = { fixed: '고정 쿨타임', window: '랜덤 젠', daily: '하루 횟수' };
const tag = (t, c) => `<span class="tr-tag${c ? ' ' + c : ''}">${esc(t)}</span>`;
const flag = t => `<span class="px-flag">${esc(t)}</span>`;

function charSel(){ return `<select class="krds-select" id="cdChar" aria-label="캐릭터"><option value="">계정 공용</option>${CHARS.map(c => `<option${S.char === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>${flag('캐릭터 고르기 = C3 P1 부품 자리')}`; }
function tile(x){ const on = S.sel.has(x.n), mine = has(x.n), nw = newOf(x.n);
  return `<button type="button" class="px-tile${on ? ' is-on' : ''}${mine ? ' is-mine' : ''}" role="checkbox" aria-checked="${on}" data-tile="${esc(x.n)}"${mine ? ' aria-disabled="true"' : ''}>
    ${ico(x, true)}<span class="px-tile-nm">${esc(x.n)}</span><span class="px-tile-sub">${esc(x.cd)}</span>
    <span class="px-tile-tags">${mine ? tag('등록됨') : on ? tag('고름', 'is-lock') : ''}${nw ? tag('새 보스', 'is-live') : ''}</span></button>`; }
function groupsD(){
  const q = norm(S.q), list = B.filter(x => x.rel && hit(x, q));
  const G = [];
  const area = list.filter(x => x.area);
  [...new Set(area.map(x => x.area))].forEach(a => G.push({ key: 'area:' + a, ttl: a, note: '지역(area 칸)', xs: area.filter(x => x.area === a) }));
  ['fixed', 'window', 'daily'].forEach(t => { const xs = list.filter(x => !x.area && x.type === t); if(xs.length) G.push({ key: 'type:' + t, ttl: TYPE[t], note: '지역 칸 비어 있음 · 쿨 방식(type)으로 묶음', xs }); });
  G.sort((a, b) => (b.xs.some(x => newOf(x.n)) ? 1 : 0) - (a.xs.some(x => newOf(x.n)) ? 1 : 0));
  return G;
}
function pageD(){
  const G = groupsD(), n = S.sel.size;
  return `<div class="px-head"><div><h2 class="page-title">보스 추가</h2><p class="px-sub">D안 — 첫 화면에 등록할 수 있는 보스 ${B.filter(x => x.rel).length}종을 그림으로 · 새 보스가 든 묶음이 맨 위 · 여러 개 골라 한 번에 등록 · 검색은 보조.</p></div></div>
  <div class="card px-sec"><div class="px-reg">${charSel()}<input class="search-input" id="cdQ" placeholder="이름 · 별칭으로 거르기(보조)" value="${esc(S.q)}" style="flex:1 1 200px;" aria-label="보스 거르기"></div></div>
  ${G.map(g => { const nw = g.xs.filter(x => newOf(x.n)); const tmp = nw.some(x => newOf(x.n).temp); return `<section class="card px-sec"><h3>${esc(g.ttl)} ${tag(g.xs.length + '')}${nw.length ? ' ' + tag('새 보스 ' + nw.length, 'is-live') + (tmp ? ' ' + flag('날짜 임시') : '') : ''} <span class="px-sub" style="margin:0;font-weight:400;">${esc(g.note)}</span></h3><div class="px-tiles">${g.xs.map(tile).join('')}</div></section>`; }).join('') || '<p class="px-sub">찾는 보스가 없습니다 — 이름을 직접 적어 사용자 보스로 등록할 수 있어요(지금 흐름 그대로)</p>'}
  <div class="card px-sec"><h3>기준 · 데이터</h3><ul class="px-why">
    <li>새 보스 = 기준일 뒤 ${NEW_DAYS}일(C3 메인 「새로 나온 것」과 같은 규칙 · 시안 값) · 기준일 = 공지 → 운영 반영일 → 커밋(「날짜 임시」) · 지나면 표시만 빠지고 자리는 그대로 — ${NEWLOG.map(e => `${esc(e.names.join(' · '))}: ${esc(e.date)} · ${esc(e.src)}`).join(' / ')}</li>
    <li>지역 칸은 네오도쿄 넷에만 있다 — 다른 보스의 지역(예: 엘나스 · 리프레)을 지어 넣지 않았다. ${flag('지역 칸 · 새 보스 이력 = 데이터 추가 제안(별도 · 승인 필요)')}</li>
    <li>등록 = 지금 규칙 그대로(보스|캐릭터 줄 · 이미 있으면 그 줄을 보여 줌 · 사용자 보스 상한 그대로) — 여러 개 = 같은 등록을 고른 수만큼.</li></ul></div>
  <div class="px-float"><span class="px-sub" style="margin:auto 0;">${n ? `${n}개 고름 → ${S.char || '계정 공용'}` : '보스를 눌러 고르세요'}</span>
    <button type="button" class="btn btn-text" data-act="clear"${n ? '' : ' disabled'}>고른 것 비우기</button><button type="button" class="btn btn-primary" data-act="regsel"${n ? '' : ' disabled'}>${n ? n + '개 등록' : '등록'}</button></div>`;
}
function pageC(){
  const q = norm(S.ac), hits = S.ac ? B.filter(x => x.rel && hit(x, q)).slice(0, 8) : [];
  const pq = norm(S.popQ), plist = B.filter(x => x.rel && hit(x, pq));
  return `<div class="px-head"><div><h2 class="page-title">보스 추가</h2><p class="px-sub">C안(사용자 승인 2026-12-10) — 칸에 치면 자동완성 · 칸 안 돋보기 = 보스 검색 판 · 고르면 칸에 채움 · 등록은 기존 단추. 한 번에 하나.</p></div></div>
  <div class="card px-sec"><div class="px-reg"><span class="px-fwrap"><input class="rd-form-input" id="cdReg" placeholder="보스 이름 (예: 자쿰)" value="${esc(S.reg)}" autocomplete="off" aria-label="보스">
    <button type="button" class="search-field-clear" data-act="pop" aria-label="지원 보스 목록 열기"><svg width="18" height="18" aria-hidden="true"><use href="#ic-search"/></svg></button></span>${charSel()}<button type="button" class="btn btn-primary" data-act="regc">등록</button></div>
  ${hits.length && !S.pop ? `<div class="st-ac-pop" style="position:relative;z-index:1;margin-top:var(--space-4);width:min(100%,360px);">${hits.map(x => `<div class="st-ac-row" data-pick="${esc(x.n)}">${ico(x)}<span class="nm">${esc(x.n)}</span><span class="meta">${has(x.n) ? '등록됨 · ' : ''}${esc(x.cd)}</span></div>`).join('')}</div>` : ''}
  ${S.pop ? `<div id="itemSearchOv" role="dialog" aria-label="보스 찾기" style="display:block;position:relative;z-index:2;margin-top:var(--space-6);width:min(100%,420px);">
    <div class="iov-head" style="display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--border);background:var(--surface);"><input id="itemOvInput" type="search" placeholder="보스 이름 — 자쿰, 혼테일, 피아…" value="${esc(S.popQ)}" aria-label="보스 찾기" style="flex:1 1 auto;min-width:0;height:40px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text);font-size:16px;font-family:inherit;box-sizing:border-box;">
    <button type="button" class="iov-esc" data-act="popx" style="height:36px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text-sub);font-size:12px;font-weight:700;cursor:pointer;">닫기</button></div>
    <div class="iov-body"><section class="iov-sec" id="itemOvResWrap"><h4><span class="iov-t">지원 보스 ${plist.length}종</span></h4><div id="itemOvResult">${plist.map(x => `<div class="iov-row" data-pick="${esc(x.n)}">${ico(x, true)}<span class="iov-nm">${esc(x.n)}</span><span class="meta">${has(x.n) ? '등록됨 · ' : ''}${esc(x.cd)}</span></div>`).join('')}</div></section></div></div>` : ''}</div>
  <div class="card px-sec"><h3>C · D 차이</h3><ul class="px-why"><li>C = 이름을 아는 사람에게 빠름 · 한 번에 하나 · 새 보스(니벨룽겐 등)는 판을 열어 훑어야 보인다.</li><li>D = 처음 온 사람 · 새 보스 발견에 좋음 · 여러 개 한 번에 · 대신 첫 화면이 길다(31종 그림).</li><li>둘 다 등록 데이터 · 규칙 그대로 — 고르는 방법만 다르다.</li></ul></div>`;
}
function render(){
  document.documentElement.dataset.theme = S.t; document.body.classList.toggle('ad-on', S.ad);
  document.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('is-on', b.dataset.k === S.k));
  document.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('is-on', b.dataset.t === S.t));
  document.querySelectorAll('[data-ad]').forEach(b => b.classList.toggle('is-on', (b.dataset.ad === '1') === S.ad));
  document.getElementById('cdPage').innerHTML = (S.k === 'c' ? pageC() : pageD()) + mineList()
    + (S.toast ? `<div class="toast show" role="status" style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + var(--lz-anchor-h));z-index:40;">${esc(S.toast)}</div>` : '');
  const u = new URL(location); u.searchParams.set('k', S.k); u.searchParams.set('t', S.t); u.searchParams.set('ad', S.ad ? 1 : 0); history.replaceState(null, '', u);
}
function mineList(){ const rows = MINE.filter(r => r.c === S.char); return `<section class="card px-sec"><h3>${esc(S.char || '계정 공용')} — 내 보스에 든 것 ${tag(rows.length + '')}</h3><div class="px-line">${rows.map(r => { const x = B.find(y => y.n === r.b) || { n: r.b }; return `<span style="display:inline-flex;align-items:center;gap:4px;">${ico(x)}${esc(r.b)}</span>`; }).join(' ')}</div></section>`; }
function toast(m){ S.toast = m; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { S.toast = ''; render(); }, 2400); }
function register(names){ let add = 0, dup = 0; names.forEach(n => { if(has(n)) dup++; else { MINE.push({ b: n, c: S.char }); add++; } }); return [add, dup]; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-k],[data-t],[data-ad],[data-act],[data-tile],[data-pick]'); if(!b) return;
  if(b.dataset.k){ S.k = b.dataset.k; return render(); }
  if(b.dataset.t){ S.t = b.dataset.t; return render(); }
  if(b.dataset.ad){ S.ad = b.dataset.ad === '1'; return render(); }
  if(b.dataset.tile){ const n = b.dataset.tile; if(has(n)) return toast(`${n} 은(는) 이미 ${S.char || '계정 공용'} 줄이 있어요`); S.sel.has(n) ? S.sel.delete(n) : S.sel.add(n); return render(); }
  if(b.dataset.pick){ S.reg = b.dataset.pick; S.pop = false; S.ac = ''; return render(); }
  const a = b.dataset.act;
  if(a === 'clear'){ S.sel.clear(); return render(); }
  if(a === 'regsel'){ const [add, dup] = register([...S.sel]); S.sel.clear(); return toast(`${add}개 등록${dup ? ` · 이미 있는 ${dup}개는 건너뜀` : ''} — 입장하면 시작`); }
  if(a === 'pop'){ S.pop = true; S.popQ = ''; render(); const x = document.getElementById('itemOvInput'); if(x) x.focus(); return; }
  if(a === 'popx'){ S.pop = false; return render(); }
  if(a === 'regc'){ const n = (document.getElementById('cdReg').value || '').trim(); if(!n) return; const [add] = register([n]); S.reg = ''; return toast(add ? `${n} 등록` : '이미 있는 줄이에요 — 그 줄을 보여 줘요'); }
});
document.addEventListener('input', e => {
  const keep = (id, set) => { const p = e.target.selectionStart; set(e.target.value); render(); const x = document.getElementById(id); if(x){ x.focus(); x.setSelectionRange(p, p); } };
  if(e.target.id === 'cdQ') keep('cdQ', v => S.q = v);
  if(e.target.id === 'cdReg') keep('cdReg', v => { S.reg = v; S.ac = v.trim(); });
  if(e.target.id === 'itemOvInput') keep('itemOvInput', v => S.popQ = v);
});
document.addEventListener('change', e => { if(e.target.id === 'cdChar'){ S.char = e.target.value; S.sel.clear(); render(); } });
document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="ic-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.3 15.3 L19 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol></svg>');
fetch('bosses_all.json').then(r => r.json()).then(d => { B = d; render(); window.__PX_READY = true; }).catch(e => { document.getElementById('cdPage').textContent = '데이터를 못 읽었어요(' + e + ')'; window.__PX_READY = true; });
})();
