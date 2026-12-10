// MY 포틀릿 적용 예(목업 · 제품 코드 아님) — 2026-12-10 Claude 3. 부품 = C2 portlet.js 와 같은 틀(머리 · 손잡이 · ↑↓ · 1칸/2칸 · 빼기 · 빈 상태 · 추가 판).
(function(){
'use strict';
const ROOT = '../../../', Q = new URLSearchParams(location.search), LS = 'px-my-portlets-v1', MAIN_MAX = 4;
const S = { edit: Q.get('edit') === '1', t: Q.get('t') || 'light', ad: Q.get('ad') !== '0', g: Q.get('g') === '1',
  pst: ['loading', 'error', 'empty'].includes(Q.get('pst')) ? Q.get('pst') : 'ok', addOpen: false, toast: '', undo: null, cf: null };
const NOW = Date.now(), H = 3600e3, M = 60e3;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const IC = n => `<span class="material-icons my-ic" data-ic="${n}" aria-hidden="true"></span>`;   // 글리프 = ::before(낱말이 글자로 안 읽힘)
const tag = (t, c) => `<span class="tr-tag${c ? ' ' + c : ''}">${esc(t)}</span>`;
const hm = ts => { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

// 예시 값(운영 데이터 0) — 캐릭터 이름은 C2 타이머 프로토타입과 같은 둘
const CH = [ { n: '새벽검객', job: '나이트로드', img: 'nightlord.webp', lv: 112, goal: 120, raid: '장미공대' },
             { n: '별빛사제', job: '비숍', img: 'bishop.webp', lv: 98, goal: 105, raid: '' },
             { n: '단풍궁수', job: '보우마스터', img: 'bowmaster.webp', lv: 71, goal: 0, raid: '' } ];
let REP = 0;
const BOSS = [ { b: '자쿰', c: '', now: true }, { b: '혼테일', c: '새벽검객', at: NOW + 40 * M }, { b: '혼테일', c: '별빛사제', at: NOW + 4 * H } ];
const APPS = [ { r: '장미공대', boss: '혼테일', c: '별빛사제', s: '대기' }, { r: '달빛공대', boss: '자쿰', c: '단풍궁수', s: '승인' } ];

const empty = (t, a, href) => `<div class="px-empty">${IC('inbox')}<span>${esc(t)}</span><a class="btn btn-fill btn-sm" href="${href || '#'}" onclick="return false">${esc(a)}</a></div>`;
const KIND = {
  rep:  { ttl: '대표 캐릭터', ico: 'badge', more: '#mychar', emp: ['대표 캐릭터를 정하면 레벨 · 목표가 여기에', '캐릭터 등록'],
    body: () => { const c = CH[REP], pct = c.goal ? Math.min(100, Math.round(c.lv / c.goal * 100)) : 0;
      return `<div class="my-rep"><img src="${ROOT}assets/job/${c.img}" alt=""><div style="flex:1;min-width:0"><b>${esc(c.n)}</b><small>${esc(c.job)} · Lv.${c.lv}${c.goal ? ' · 목표 Lv.' + c.goal : ''}${c.raid ? ' · ' + esc(c.raid) : ''}</small>`
        + (c.goal ? `<div class="my-bar" role="progressbar" aria-label="목표 레벨까지" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>` : '') + `</div></div>`
        + `<div class="my-pick" role="group" aria-label="대표 캐릭터 고르기(P1 캐릭터 고르기 자리)">${CH.map((x, i) => `<button type="button" class="px-chip${i === REP ? ' is-on' : ''}" data-rep="${i}" aria-pressed="${i === REP}">${esc(x.n)}</button>`).join('')}</div>`; } },
  chars:{ ttl: '내 캐릭터', ico: 'groups_2', more: '#mychar', n: () => CH.length, emp: ['등록한 캐릭터가 없어요', '캐릭터 등록'],
    body: () => CH.map(c => `<div class="my-row"><img src="${ROOT}assets/job/${c.img}" alt=""><span class="nm">${esc(c.n)} · ${esc(c.job)}</span>${c.raid ? tag(c.raid) : ''}<span class="t">Lv.${c.lv}</span></div>`).join('') },
  boss: { ttl: '내 보스', ico: 'timer', more: '#todayboss', n: () => BOSS.length, emp: ['오늘 들어갈 보스가 없어요', '보스 등록'],
    body: () => BOSS.map(x => `<div class="my-row"><span class="nm">${esc(x.b)} · ${x.c ? esc(x.c) : '계정 공용'}</span>${x.now ? '<span class="t on">입장 가능</span>' : '<span class="t">오늘 ' + hm(x.at) + '</span>'}</div>`).join('') },
  raid: { ttl: '내 공대', ico: 'groups', more: '#myraids-v2', emp: ['속한 공대가 없어요', '공대 찾기'],
    body: () => `<div class="my-row"><span class="nm">다음 원정 <b>오늘 21:00</b> 장미공대</span>${tag('혼테일')}</div><div class="my-row"><span class="nm">내 공대 신청자</span><span class="t">1명 대기</span></div>` },
  settle:{ ttl: '내 정산', ico: 'payments', more: '#mysettlement', emp: ['아직 받은 정산이 없어요', '정산시트'],
    body: () => `<div class="my-row"><span class="nm">받을 몫 <b>2건 · 554만</b></span></div><div class="my-row"><span class="nm">최근 정산 12/09 혼테일</span><span class="t">받음</span></div>` },
  apps: { ttl: '신청 현황', ico: 'how_to_reg', more: '#mysettings', n: () => APPS.length, emp: ['신청한 공대가 없어요', '공대 찾기'],
    body: () => APPS.map(a => `<div class="my-row"><span class="nm">${esc(a.r)} · ${esc(a.boss)} · ${esc(a.c)}</span>${tag(a.s, a.s === '승인' ? 'is-live' : '')}</div>`).join('') },
  dm:   { ttl: '디스코드 알림', ico: 'forum', more: '#mysettings', emp: ['알림이 꺼져 있어요', '알림 켜기'],
    body: () => `<div class="my-row"><span class="nm">공대 신청 결과 <b>켬</b></span></div><div class="my-row"><span class="nm">보스 젠 알림 · 30분 전</span><span class="t">종 켠 줄만</span></div>` }
};
// 처음 값 — 「메인」 넷 = 메인 C안 띠 처음 값과 같음(내 보스 · 내 공대 · 내 정산 · 내 캐릭터(대표))
const DEFAULT = [ { id: 'm1', kind: 'rep', size: 2, main: 1 }, { id: 'm2', kind: 'boss', size: 1, main: 1 }, { id: 'm3', kind: 'raid', size: 1, main: 1 },
  { id: 'm4', kind: 'settle', size: 1, main: 1 }, { id: 'm5', kind: 'apps', size: 1, main: 0 }, { id: 'm6', kind: 'chars', size: 1, main: 0 }, { id: 'm7', kind: 'dm', size: 1, main: 0 } ];
let CFG = (() => { try{ const v = JSON.parse(localStorage.getItem(LS)); return Array.isArray(v) && v.length ? v : JSON.parse(JSON.stringify(DEFAULT)); }catch(_){ return JSON.parse(JSON.stringify(DEFAULT)); } })();
const save = () => { try{ localStorage.setItem(LS, JSON.stringify(CFG)); }catch(_){} };
const mainN = () => CFG.filter(p => p.main).length;

function body(p){
  const k = KIND[p.kind];
  if(S.pst === 'loading') return `<div role="status" aria-label="불러오는 중" style="padding:var(--space-4) 0"><div class="my-sk"></div><div class="my-sk"></div><div class="my-sk"></div></div>`;
  if(S.pst === 'error') return `<div class="px-empty">${IC('error_outline')}<span>불러오지 못했어요</span><button type="button" class="btn btn-outline btn-sm" onclick="location.reload()">다시</button></div>`;
  if(S.pst === 'empty') return empty(k.emp[0], k.emp[1], k.more);
  return k.body();
}
function portlet(p, i){
  const k = KIND[p.kind], n = k.n && S.pst === 'ok' ? k.n() : null;
  return `<section class="px-plt${p.size === 2 ? ' is-2' : ''}${S.edit ? ' is-edit' : ''}" data-id="${p.id}" aria-label="${esc(k.ttl)}"${S.pst === 'loading' ? ' aria-busy="true"' : ''}>
    <header class="px-plt-h">${S.edit ? `<span class="material-icons px-plt-grip my-ic" data-ic="drag_indicator" aria-hidden="true" title="끌어서 옮기기"></span>` : ''}
      <span class="material-icons my-ic" data-ic="${k.ico}" aria-hidden="true" style="font-size:18px;color:var(--text-sub);"></span>
      <h3>${esc(k.ttl)}</h3>${n != null ? tag(n + '') : ''}${p.main && !S.edit ? '<span class="my-main" title="메인 「내 것」 띠에도 보임">· 메인</span>' : ''}<span style="flex:1"></span>
      ${S.edit ? `<button type="button" class="btn btn-text btn-sm my-pin${p.main ? ' is-on' : ''}" data-act="main" data-i="${i}" aria-pressed="${!!p.main}" aria-label="${esc(k.ttl)} 메인에도 보이기" title="${p.main ? '메인 띠에 보임 · 누르면 뺌' : mainN() >= MAIN_MAX ? '메인 띠는 4개까지' : '메인 띠에도 보이기'}"${!p.main && mainN() >= MAIN_MAX ? ' disabled' : ''}>${IC('push_pin')}</button>
        <button type="button" class="btn btn-text btn-sm" data-act="up" data-i="${i}" aria-label="${esc(k.ttl)} 앞으로"${i === 0 ? ' disabled' : ''}>${IC('arrow_upward')}</button>
        <button type="button" class="btn btn-text btn-sm" data-act="down" data-i="${i}" aria-label="${esc(k.ttl)} 뒤로"${i === CFG.length - 1 ? ' disabled' : ''}>${IC('arrow_downward')}</button>
        <button type="button" class="btn btn-text btn-sm" data-act="size" data-i="${i}" aria-label="${esc(k.ttl)} 크기 ${p.size === 2 ? '1칸으로' : '2칸으로'}">${p.size === 2 ? '1칸' : '2칸'}</button>
        <button type="button" class="btn btn-text btn-sm" data-act="rm" data-i="${i}" aria-label="${esc(k.ttl)} 화면에서 빼기">빼기</button>`
      : `<a class="btn-link" href="${k.more}" onclick="return false" style="font-size:var(--text-xs)">전체 보기 →</a>`}</header>
    <div class="px-plt-b">${body(p)}</div></section>`;
}
function addPanel(){
  const have = new Set(CFG.map(p => p.kind));
  return `<section class="card px-sec"><h3>상자 추가 <span style="flex:1"></span><button type="button" class="btn btn-text btn-sm" data-act="addx">닫기</button></h3>
    <div class="px-tiles">${Object.keys(KIND).map(kd => `<button type="button" class="px-tile${have.has(kd) ? ' is-mine' : ''}" data-add="${kd}"${have.has(kd) ? ' aria-disabled="true"' : ''}>${IC(KIND[kd].ico)}<span class="px-tile-nm">${esc(KIND[kd].ttl)}</span><span class="px-tile-sub">${have.has(kd) ? '이미 있음' : '넣기'}</span></button>`).join('')}</div></section>`;
}
function page(){
  if(S.g) return `<div class="px-head"><div><h2 class="page-title">MY</h2><p class="px-sub">내 캐릭터 · 내 보스 · 공대 · 정산을 한곳에서</p></div></div>
    <section class="card px-sec">${`<div class="px-empty">${IC('login')}<span>MY 는 로그인하면 보여요 — 내 보스 기록은 로그인 없이도 이 브라우저에 남습니다</span><button type="button" class="btn btn-fill btn-sm">디스코드로 로그인</button></div>`}</section>`;
  return `<div class="px-head"><div><h2 class="page-title">MY</h2><p class="px-sub">상자를 골라 내 화면을 만든다 · 1칸/2칸 · 순서만 · 상자를 빼도 기록은 그대로 · 「메인」 표시 상자는 메인 「내 것」 띠에도(${mainN()}/${MAIN_MAX})</p></div>
    <button type="button" class="btn btn-${S.edit ? 'primary' : 'fill'} btn-sm" data-act="edit">${S.edit ? '다 고침' : '화면 고치기'}</button></div>
  ${S.edit ? `<div class="px-line px-sec"><button type="button" class="btn btn-fill btn-sm" data-act="add">＋ 상자 추가</button><span>손잡이로 끌거나 ↑↓ 로 옮기기 · 1칸/2칸 · ${IC('push_pin')} = 메인 띠에도(4개까지) · 빼기(되돌리기 있음)</span></div>` : ''}
  ${S.edit && S.addOpen ? addPanel() : ''}
  <div class="px-plts" id="plGrid">${CFG.map(portlet).join('') || `<div class="card">${empty('상자가 없어요', '상자 추가')}</div>`}</div>`;
}
function render(){
  document.documentElement.dataset.theme = S.t; document.body.classList.toggle('ad-on', S.ad);
  const on = (sel, f) => document.querySelectorAll(sel).forEach(b => b.classList.toggle('is-on', f(b)));
  on('[data-t]', b => b.dataset.t === S.t); on('[data-ad]', b => (b.dataset.ad === '1') === S.ad); on('[data-g]', b => (b.dataset.g === '1') === S.g); on('[data-pst]', b => b.dataset.pst === S.pst);
  document.getElementById('plPage').innerHTML = page()
    + (S.toast ? `<div class="toast show" role="status" style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + var(--lz-anchor-h));z-index:40;">${esc(S.toast)}${S.undo ? ' <button type="button" class="btn btn-text btn-sm" data-act="undo">되돌리기</button>' : ''}</div>` : '');
  bindDrag();
  const u = new URL(location); u.searchParams.set('t', S.t); u.searchParams.set('ad', S.ad ? 1 : 0); u.searchParams.set('edit', S.edit ? 1 : 0); u.searchParams.set('g', S.g ? 1 : 0); u.searchParams.set('pst', S.pst); history.replaceState(null, '', u);
}
function toast(m, undo){ S.toast = m; S.undo = undo || null; render(); clearTimeout(toast.t); toast.t = setTimeout(() => { S.toast = ''; S.undo = null; render(); }, 5000); }
function bindDrag(){   // 손잡이에서만 시작 · pointer(마우스 · 펜 · 터치) — C2 portlet.js 와 같은 방식
  const g = document.getElementById('plGrid'); if(!g || !S.edit) return;
  g.querySelectorAll('.px-plt-grip').forEach(h => h.addEventListener('pointerdown', e => {
    const el = h.closest('.px-plt'), from = CFG.findIndex(p => p.id === el.dataset.id); el.classList.add('is-drag'); e.preventDefault();
    const move = ev => { const o = document.elementFromPoint(ev.clientX, ev.clientY), t = o && o.closest('.px-plt'); g.querySelectorAll('.px-plt').forEach(x => x.classList.toggle('is-over', x === t && x !== el)); };
    const up = ev => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
      const o = document.elementFromPoint(ev.clientX, ev.clientY), t = o && o.closest('.px-plt'), to = t ? CFG.findIndex(p => p.id === t.dataset.id) : -1;
      if(to >= 0 && to !== from){ const [x] = CFG.splice(from, 1); CFG.splice(to, 0, x); save(); } render(); };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); }));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-t],[data-ad],[data-g],[data-pst],[data-act],[data-add],[data-rep]'); if(!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
  if(b.dataset.t){ S.t = b.dataset.t; return render(); }
  if(b.dataset.ad){ S.ad = b.dataset.ad === '1'; return render(); }
  if(b.dataset.g){ S.g = b.dataset.g === '1'; return render(); }
  if(b.dataset.pst){ S.pst = b.dataset.pst; return render(); }
  if(b.dataset.rep){ REP = +b.dataset.rep; return render(); }   // 대표 바꾸기 = 목업 안에서만(운영은 P1 캐릭터 고르기 · 확인 뒤 저장)
  if(b.dataset.add){ CFG.push({ id: 'm' + Date.now(), kind: b.dataset.add, size: 1, main: 0 }); save(); return toast('상자를 넣었어요(맨 뒤)'); }
  const a = b.dataset.act, i = +b.dataset.i;
  if(a === 'edit'){ S.edit = !S.edit; S.addOpen = false; return render(); }
  if(a === 'add'){ S.addOpen = true; return render(); }
  if(a === 'addx'){ S.addOpen = false; return render(); }
  if(a === 'main'){ CFG[i].main = CFG[i].main ? 0 : 1; save(); return render(); }
  if(a === 'up' && i > 0){ [CFG[i - 1], CFG[i]] = [CFG[i], CFG[i - 1]]; save(); return render(); }
  if(a === 'down' && i < CFG.length - 1){ [CFG[i + 1], CFG[i]] = [CFG[i], CFG[i + 1]]; save(); return render(); }
  if(a === 'size'){ CFG[i].size = CFG[i].size === 2 ? 1 : 2; save(); return render(); }
  if(a === 'rm'){ S.cf = i; const k = KIND[CFG[i].kind];
    document.getElementById('plCfBody').innerHTML = `「${esc(k.ttl)}」 상자만 이 화면에서 뺍니다.<br><b>캐릭터 · 보스 기록 · 공대 · 정산 · 알림은 그대로예요.</b>${CFG[i].main ? '<br>메인 「내 것」 띠에서도 빠집니다.' : ''} 언제든 「＋ 상자 추가」로 다시 넣을 수 있어요.`;
    document.getElementById('plConfirm').classList.add('show'); return; }
  if(a === 'cfno'){ document.getElementById('plConfirm').classList.remove('show'); S.cf = null; return; }
  if(a === 'cfyes'){ document.getElementById('plConfirm').classList.remove('show'); const at = S.cf, [p] = CFG.splice(at, 1); S.cf = null; save(); return toast(`「${KIND[p.kind].ttl}」 상자를 뺐어요 — 기록은 그대로`, { p, at }); }
  if(a === 'undo' && S.undo){ CFG.splice(S.undo.at, 0, S.undo.p); save(); S.undo = null; return toast('되돌렸어요'); }
  if(a === 'resetcfg'){ CFG = JSON.parse(JSON.stringify(DEFAULT)); save(); return toast('구성을 처음으로 돌렸어요'); }
});
render(); window.__PX_READY = true;
})();
