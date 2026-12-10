// [2026-12-10 프로토타입 · 글로벌 내비게이션 A/B/C/D · Claude 3] 진짜 앱(가짜 firebase)에 얹는다. 제품 코드 0 · 운영 쓰기 0.
//   기준: _dev/인계/UX아키텍처_총괄_20261210.md §2(대메뉴 7 · 도움말 7 · 미출시 노출 금지 · 주소 보존). 시안은 사용자가 고른다 — 여기서 확정하지 않는다.
//   A 메가메뉴(포털형) · B ERP형 2Depth(하위 줄 상시) · C GNB + LNB(업무별 옆 메뉴) · D 메가메뉴 + 상황별 2Depth(메인 = 메가 · 기능 안 = 하위 줄)
//   메뉴 항목 · 가이드 줄 = 공통 IA 원천 ia.json(통합검색 「기능/메뉴」 · 도움말 센터와 같은 원천 · 총괄 §2-5). 글 제목만 /guides.json.
//   노출 = ia release(live · hidden 해시 화면) + gated 는 지금 탭바 판정(거래 스위치 등) · planned · off · master 0 · 관리자는 오른쪽 「관리」 따로.
(function(){
  if (window.__PX_NAV) return; window.__PX_NAV = 1;
  // 메뉴 데이터 = 공통 IA 원천(_dev/mockups/ux_review/data/ia.json · C1) — 손 복사 0. 글 제목 = /guides.json.
  //   ia=base(기본) = 공용 출발점 대메뉴 7 그대로 · ia=alt = C3 제안(TO-BE 덮어쓰기 · 원천은 그대로): 공대·정산 합침(핵심 흐름 한 칸) · 보스 타이머 · MY 는 오른쪽 개인 진입으로.
  const IA_MODE = new URLSearchParams(location.search).get('ia') === 'alt' ? 'alt' : 'base';
  const ICON = { 'item.sim':'inventory_2', 'item.db':'search', 'item.fav':'star', 'item.charset':'tune', 'raid.find':'search', 'raid.mine':'shield', 'raid.guild':'groups',
    'settle.sheet':'calculate', 'settle.history':'receipt_long', 'timer.horntail':'timer', 'timer.hunt':'landscape', 'timer.myboss':'today', 'gohwak.replay':'campaign',
    'trade.item':'storefront', 'trade.seat':'event_seat', 'trade.profile':'account_circle', 'my.char':'person', 'my.log':'auto_stories', 'my.settings':'settings', 'my.discord':'notifications' };
  // 메가메뉴 한 줄 설명 — ia desc 가 있으면 그것 · 없으면 시안 문구(C1 에 보내 원천에 올림)
  const DESC = { 'item.sim':'주문서 · 리버스 · 타임리스를 확률 그대로', 'item.db':'아이템 능력치 · 요구 조건 · 상점가', 'item.fav':'자주 보는 아이템 모아 보기', 'item.charset':'내 캐릭터 장비 · 스공 맞춰 보기',
    'raid.find':'모집 중인 공대 찾기 · 신청', 'raid.mine':'내가 속한 공대 · 공대원 · 일정', 'raid.guild':'공대 둘러보기', 'settle.sheet':'캡처로 명단 · 판매 채우고 분배금 계산',
    'settle.history':'받은 금액 · 보스별 · 미수령', 'timer.horntail':'혼테일 · 카오스자쿰 동기화 타이머', 'timer.hunt':'사냥터 젠 타이머', 'timer.myboss':'보스 쿨타임 · 젠 알림',
    'gohwak.replay':'지난 고확 · 인기 검색어', 'trade.item':'팝니다 · 삽니다 글', 'trade.seat':'보스 손님 자리 · 사냥터 자리', 'my.char':'캐릭터 카드 · 대표 · 목표 레벨',
    'my.log':'내 기록 한곳에', 'my.discord':'정산 · 공대 · 보스 젠 DM' };
  const TOP_ICON = { item:'auto_fix_high', raid:'groups', settle:'calculate', timer:'timer', gohwak:'campaign', trade:'storefront', my:'person' };
  const HELP_ANCHOR = h => 'c-' + ({ mychar:'char' }[h] || h);   // 도움말 센터 목업 칸 id
  // 주소 → 이동(지금 앱의 길 그대로 · 옛 해시 보존)
  const pageOf = e => { const t = String(e.url || '').split(' ')[0]; if (e.id === 'item.db') return 'items';
    if (!t.startsWith('#') || t.includes('{')) return null; const h = t.slice(1); return h === 'trade/seat' ? 'trade-seat' : h; };
  const goOf = p => p === 'horntail-timer' ? () => tmGoMenu(null) : p === 'trade-seat' ? () => showPage('trade-seat', null) : p === 'mysettings' ? () => showPage('mysettings', null)
    : ['charset', 'me', 'profile'].includes(p) ? () => { location.hash = '#' + p; } : () => lzHubGo(null, p);
  let IA = null, guides = [], NAV = [], PAGE_GROUP = {};
  Promise.all([fetch('/maplelog-ux-architecture/_dev/mockups/ux_review/data/ia.json').then(r => r.json()), fetch('/maplelog-ux-architecture/guides.json').then(r => r.json()).catch(() => [])])
    .then(([ia, g]) => { IA = ia; guides = Array.isArray(g) ? g : []; build(); render(); }).catch(e => console.warn('[pxNav] ia.json', e));
  const gTitle = url => { const g = guides.find(x => x.url === url); return g ? g.title.split(' — ')[0].replace(/^메이플랜드\s+/, '') : url.replace(/^.*\//, ''); };
  function build(){
    const tops = IA_MODE === 'alt'
      ? [{ id:'raid', name:'공대·정산' }, { id:'timer', name:'보스 타이머' }, { id:'item', name:'강화·아이템' }, { id:'gohwak', name:'고확' }, { id:'trade', name:'거래' }, { id:'my', name:'MY', right:1 }]
      : IA.topMenus.map(t => ({ id:t.id, name:t.name }));
    const topOf = e => IA_MODE === 'alt' && e.top === 'settle' ? 'raid' : e.top;
    const ok = e => e.top && ['live', 'gated', 'hidden'].includes(e.release) && e.access !== 'master' && !/\.guide\./.test(e.id) && pageOf(e)
      && !(e.release === 'hidden' && !String(e.url).startsWith('#'));
    const item = e => { const p = pageOf(e); return [p, String(e.name).replace(/\s*\(.*\)$/, ''), ICON[e.id] || 'chevron_right', e.desc || DESC[e.id] || '', goOf(p), e.release !== 'gated', e.access]; };
    NAV = tops.map(t => {
      const es = IA.entries.filter(e => topOf(e) === t.id);
      let items = es.filter(ok).map(item);
      if (IA_MODE === 'alt' && t.id === 'timer'){   // C2 타이머 2.0 B(재설계 · 추천 · _dev/정찰/타이머UX_20261210.md §8): 보스 · 방 · 내 타이머(+ 가이드) — 화면 안 탭은 2Depth 가 보이는 시안에서 숨김(구현 판)
        const byId = id => IA.entries.find(e => e.id === id) || {};
        items = [[pageOf(byId('timer.myboss')), '보스', 'today', '오늘의 보스 · 내 보스', goOf('todayboss'), true, 'public'],
                 ['horntail-timer', '방', 'meeting_room', '혼테일 · 카오스자쿰 · 사냥터 방', goOf('horntail-timer'), true, 'public'],
                 [pageOf(byId('timer.hunt')), '내 타이머', 'timer', '사냥 · 버프 · 직접', goOf('hunt'), true, 'public']];
      }
      if (t.id === 'my'){   // MY = 개인 진입 — 다른 칸의 「내 것」(본인 · 로그인 항목 + 내 보스)을 바로 가기로(같은 원천)
        const mine = IA.entries.filter(e => topOf(e) !== 'my' && ok(e) && (['self', 'login'].includes(e.access) || e.id === 'timer.myboss')).map(item);
        items = items.concat(mine.filter(m => !items.some(x => x[0] === m[0])));
      }
      const seen = new Set(); items = items.filter(x => !seen.has(x[0] + x[1]) && seen.add(x[0] + x[1]));
      const gl = [...new Set(es.map(e => e.guide).filter(u => u && /^\/guide\/[a-z]+\.html$/.test(u)))].map(u => ({ url:u, t:gTitle(u) }));
      const help = (es.find(e => e.help) || {}).help || 'start';
      return { k:t.id, label:t.name, icon:TOP_ICON[t.id] || 'apps', help:HELP_ANCHOR(help), items, guides:gl, right:!!t.right };
    });
    PAGE_GROUP = {}; NAV.forEach(g => g.items.forEach(it => { if (!(it[0] in PAGE_GROUP) || g.k !== 'my') PAGE_GROUP[it[0]] = PAGE_GROUP[it[0]] && g.k === 'my' ? PAGE_GROUP[it[0]] : g.k; }));
    ['raid-detail'].forEach(p => PAGE_GROUP[p] = 'raid');
  }
  const E = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

  // 노출 판정 — 원래 탭바(.sidebar-nav 첫째)의 그 항목이 보이는가 + 메뉴 밖 허용 항목
  const orig = () => document.querySelector('nav.sidebar-nav:not(#pxNav)');
  // 노출 — 출시(live · hidden 해시 화면)는 그대로 · gated(거래 스위치 · 공대 허브)는 지금 탭바에 보일 때만(미출시 노출 금지)
  const shown = it => { if (it[5]) return true; const el = orig() && orig().querySelector('.nav-item[data-page="' + it[0] + '"]'); return !!el && el.style.display !== 'none' && !el.hidden; };
  const groups = () => NAV.map(g => Object.assign({}, g, { items: g.items.filter(shown) })).filter(g => g.items.length);
  const curPage = () => { const p = document.querySelector('.page-section.active'); return p ? p.id.replace(/^page-/, '') : 'dashboard'; };

  const st = { v: (new URLSearchParams(location.search).get('nav') || 'D').toUpperCase(), open: null, drawer: false };
  // [2026-12-10 R1 · 이용통계_20261210] 강화 시뮬(아이템 DB 같은 화면) · 정산시트 = 조회의 ≈ 87% → 모든 시안 머리 맨 앞에 바로 가기(메가를 열지 않고 한 번) · 폰은 메뉴 단추 옆
  const PINS = ['items', 'settlement'];
  window.__pxNav = st;

  const css = document.createElement('style');
  css.textContent = `
  nav.sidebar-nav:not(#pxNav){display:none !important}
  #pxNav .nav-item{cursor:pointer;border:0;font:inherit;color:inherit}
  #pxNav .nav-item.px-on{border-bottom-color:var(--accent);color:var(--accent);font-weight:700}
  #pxNav .px-admin{margin-left:auto;border-left:1px solid var(--border)}
  #pxNav .px-right{margin-left:auto;border-left:1px solid var(--border)}
  #pxNav .px-right ~ .px-admin{margin-left:0}
  .px-lock{font-size:var(--text-2xs, 11px);color:var(--text-sub);margin-left:var(--space-4);font-weight:400}
  .px-mega{position:sticky;top:calc(var(--header-h) + 52px);z-index:39;background:var(--card-bg);border-bottom:1px solid var(--border);box-shadow:var(--shadow-md, 0 8px 24px rgba(0,0,0,.12))}
  .px-mega-in{max-width:1200px;margin:0 auto;padding:var(--space-16) var(--space-24);display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:var(--space-8) var(--space-24)}
  .px-col h3{font-size:var(--text-xs);color:var(--text-sub);margin:0 0 var(--space-6);font-weight:600}
  .px-col a{display:flex;gap:var(--space-8);align-items:flex-start;padding:var(--space-6) var(--space-8);border-radius:var(--radius);color:var(--text);text-decoration:none;cursor:pointer}
  .px-col a:hover{background:var(--surface-alt, var(--surface))}
  .px-col a .material-icons{font-size:20px;color:var(--text-sub)}
  .px-col a b{display:block;font-weight:600;font-size:var(--text-sm)}
  .px-col a small{display:block;color:var(--text-sub);font-size:var(--text-xs)}
  .px-col .px-g{font-size:var(--text-sm);padding:var(--space-4) var(--space-8)}
  .px-sub{display:flex;gap:2px;align-items:stretch;height:44px;padding:0 max(16px, calc((100% - 1200px) / 2 + 24px));background:var(--card-bg);border-bottom:1px solid var(--border);overflow-x:auto;scrollbar-width:none;position:sticky;top:calc(var(--header-h) + 52px);z-index:38}
  .px-sub a{display:flex;align-items:center;gap:var(--space-4);padding:0 var(--space-12);color:var(--text-sub);font-size:var(--text-sm);white-space:nowrap;border-bottom:2px solid transparent;text-decoration:none;cursor:pointer}
  .px-sub a.px-on{color:var(--text);font-weight:700;border-bottom-color:var(--text)}
  .px-sub .px-sep{flex:1}
  .px-lnb{position:fixed;left:0;top:calc(var(--header-h) + 52px);bottom:0;width:208px;background:var(--card-bg);border-right:1px solid var(--border);padding:var(--space-12) var(--space-8);overflow:auto;z-index:30}
  .px-lnb h3{font-size:var(--text-sm);margin:var(--space-4) var(--space-8) var(--space-8)}
  .px-lnb a{display:flex;gap:var(--space-8);align-items:center;padding:var(--space-8);border-radius:var(--radius);color:var(--text);font-size:var(--text-sm);text-decoration:none;cursor:pointer}
  .px-lnb a.px-on{background:var(--accent-light);color:var(--accent);font-weight:700}
  .px-lnb a .material-icons{font-size:18px;color:inherit}
  .px-lnb .px-lh{font-size:var(--text-xs);color:var(--text-sub);margin:var(--space-16) var(--space-8) var(--space-4)}
  body.px-has-lnb .layout > .main{padding-left:224px}
  .px-sub[hidden],.px-mega[hidden],.px-lnb[hidden],.px-drawer[hidden]{display:none !important}
  .px-drawer{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.4)}
  .px-drawer-in{position:absolute;left:0;top:0;bottom:0;width:min(320px,86vw);background:var(--card-bg);overflow:auto;padding:var(--space-8) 0}
  .px-drawer details{border-bottom:1px solid var(--border)}
  .px-drawer summary{display:flex;align-items:center;gap:var(--space-8);padding:var(--space-12) var(--space-16);font-weight:700;cursor:pointer;list-style:none}
  .px-drawer summary::-webkit-details-marker{display:none}
  .px-drawer summary::after{content:'expand_more';font-family:'Material Icons';margin-left:auto;color:var(--text-sub)}
  .px-drawer details[open] summary::after{content:'expand_less'}
  .px-drawer a{display:block;padding:var(--space-10) var(--space-16) var(--space-10) 48px;color:var(--text);font-size:var(--text-sm);text-decoration:none;cursor:pointer}
  .px-drawer a.px-gl{color:var(--text-sub);font-size:var(--text-xs);padding-top:var(--space-6);padding-bottom:var(--space-6)}
  .px-ctl{position:fixed;right:12px;bottom:calc(12px + var(--lz-anchor-h,0px));z-index:300;display:flex;gap:4px;align-items:center;background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-pill);padding:4px 6px;box-shadow:0 4px 16px rgba(0,0,0,.18);font-size:var(--text-xs)}
  .px-ctl button{border:0;background:transparent;color:var(--text);font:inherit;font-weight:700;padding:4px 9px;border-radius:var(--radius-pill);cursor:pointer}
  .px-ctl button.px-on{background:var(--accent);color:var(--card-bg)}
  @media (max-width:768px){
    .px-mega,.px-lnb{display:none}
    body.px-has-lnb .layout > .main{padding-left:0}
    .px-sub{top:auto;position:static;height:40px;padding:0 var(--space-8)}
    #pxNav.px-acc .nav-item{display:none}
    #pxNav.px-acc .px-mtitle{display:flex}
  }
  #pxNav .px-pin + .nav-item:not(.px-pin){margin-left:var(--space-8);border-left:1px solid var(--border)}
  @media (max-width:768px){ #pxNav.px-acc .nav-item.px-pin{display:flex;padding:0 var(--space-8)} #pxNav.px-acc .nav-item.px-pin .nav-icon{display:none} }
  #pxNav .px-mtitle{display:none;align-items:center;gap:var(--space-8);padding:0 var(--space-12);font-weight:700;font-size:var(--text-sm);cursor:pointer;border:0;background:transparent;color:inherit}
  `;
  document.head.appendChild(css);

  const nav = document.createElement('nav'); nav.className = 'sidebar-nav'; nav.id = 'pxNav'; nav.setAttribute('aria-label', '주 메뉴(시안)');
  const mega = document.createElement('div'); mega.className = 'px-mega'; mega.hidden = true;
  const sub = document.createElement('div'); sub.className = 'px-sub'; sub.hidden = true;
  const lnb = document.createElement('aside'); lnb.className = 'px-lnb'; lnb.hidden = true;
  const drawer = document.createElement('div'); drawer.className = 'px-drawer'; drawer.hidden = true;
  const ctl = document.createElement('div'); ctl.className = 'px-ctl'; if (window.top !== window) ctl.hidden = true;   // 검토 페이지(바깥 틀)가 전환을 맡을 때는 숨김
  function mount(){
    const o = orig(); if (!o || document.getElementById('pxNav')) return;
    o.after(nav); nav.after(mega); mega.after(sub); document.body.append(lnb, drawer, ctl);
  }
  const isMob = () => matchMedia('(max-width:768px)').matches;
  const ACT = {};   // 클릭 → 이동 함수
  let actN = 0;
  const act = f => { const k = 'a' + (actN++); ACT[k] = f; return k; };
  const itemLink = (it, cls) => `<a data-px="${act(() => { close(); it[4](); })}" class="${cls || ''}${curPage() === it[0] ? ' px-on' : ''}"><span class="material-icons" aria-hidden="true">${it[2]}</span><span><b>${E(it[1])}${guestNeeds(it) ? '<span class="px-lock">로그인</span>' : ''}</b>${it[3] ? `<small>${E(it[3])}</small>` : ''}</span></a>`;
  const guestNeeds = it => ['login', 'self', 'member', 'leader'].includes(it[6]) && !(typeof currentUser !== 'undefined' && currentUser);
  const guideLinks = (g, cls) => (g.guides || []).map(x => `<a class="${cls}" href="${x.url}">${E(x.t)}</a>`).join('');
  function close(){ st.open = null; st.drawer = false; render(); }

  function render(){
    if (!IA) return;
    mount(); actN = 0; for (const k in ACT) delete ACT[k];
    const G = groups(), cp = curPage(), cg = PAGE_GROUP[cp] || null, v = st.v, mob = isMob();
    const isMaster = typeof currentProfile !== 'undefined' && currentProfile && typeof isSiteMaster === 'function' && isSiteMaster(currentProfile.role);
    // ① 대메뉴 줄(모든 시안 공통 · 폰 A/D/C = 햄버거 + 지금 그룹 이름)
    const megaMode = v === 'A' || (v === 'D' && cp === 'dashboard');
    nav.classList.toggle('px-acc', v !== 'B');
    nav.innerHTML = `<button class="px-mtitle" data-px="${act(() => { st.drawer = true; render(); })}"><span class="material-icons">menu</span>${E(cg ? (G.find(g => g.k === cg) || {}).label || '메뉴' : '메뉴')}</button>`
      + PINS.map(pg => { const it = G.flatMap(g => g.items).find(x => x[0] === pg); return it ? `<button class="nav-item px-pin${cp === pg && !st.open ? ' px-on' : ''}" data-px="${act(() => { close(); it[4](); })}"><span class="nav-icon"><span class="material-icons">${it[2]}</span></span><span class="nav-label">${E(it[1])}</span></button>` : ''; }).join('')
      + G.map(g => `<button class="nav-item${g.right ? ' px-right' : ''}${(st.open === g.k || (!megaMode && cg === g.k) || (megaMode && cg === g.k && !st.open)) ? ' px-on' : ''}" data-px="${act(() => {
          if (megaMode && !mob) { st.open = st.open === g.k ? null : g.k; render(); return; }
          if (v === 'D' && !mob && cp !== 'dashboard') { st.open = st.open === g.k ? null : g.k; render(); return; }   // D: 기능 안에서도 대메뉴는 메가로 펼침
          close(); g.items[0][4]();
        })}" aria-expanded="${st.open === g.k}"><span class="nav-icon"><span class="material-icons">${g.icon}</span></span><span class="nav-label">${E(g.label)}</span></button>`).join('')
      + (isMaster ? `<button class="nav-item px-admin" data-px="${act(() => { close(); showSysAdminTab(typeof _saCurrentTab !== 'undefined' && _saCurrentTab || 'permissions'); })}"><span class="nav-icon"><span class="material-icons">settings</span></span><span class="nav-label">관리</span></button>` : '');
    // ② 메가 패널(A · D) — 펼친 그룹: 기능 열 + 가이드 열
    const og = st.open && G.find(g => g.k === st.open);
    mega.hidden = !(og && !mob && (v === 'A' || v === 'D'));
    if (!mega.hidden) mega.innerHTML = `<div class="px-mega-in"><div class="px-col"><h3>${E(og.label)}</h3>${og.items.map(it => itemLink(it)).join('')}</div>`
      + `<div class="px-col"><h3>가이드</h3>${guideLinks(og, 'px-g')}<a class="px-g" href="/guide/#${og.help}">도움말 센터 →</a></div></div>`;
    // ③ 하위 줄(B 항상 · D 기능 안)
    const sg = cg && G.find(g => g.k === cg);
    sub.hidden = !(sg && (v === 'B' || (v === 'D' && cp !== 'dashboard')) && !(v === 'D' && st.open && !mob));
    if (!sub.hidden) sub.innerHTML = sg.items.map(it => `<a data-px="${act(() => it[4]())}" class="${cp === it[0] ? 'px-on' : ''}">${E(it[1])}</a>`).join('')
      + `<span class="px-sep"></span><a href="/guide/#${sg.help}"><span class="material-icons" style="font-size:18px">help_outline</span>가이드</a>`;
    // ④ LNB(C · 기능 안 · PC)
    lnb.hidden = !(v === 'C' && sg && !mob);
    document.body.classList.toggle('px-has-lnb', !lnb.hidden);
    if (!lnb.hidden) lnb.innerHTML = `<h3>${E(sg.label)}</h3>` + sg.items.map(it => `<a data-px="${act(() => it[4]())}" class="${cp === it[0] ? 'px-on' : ''}"><span class="material-icons">${it[2]}</span>${E(it[1])}</a>`).join('')
      + `<div class="px-lh">가이드</div>` + guideLinks(sg, '') + `<a href="/guide/#${sg.help}"><span class="material-icons">help_outline</span>도움말 센터</a>`;
    if (v === 'C' && sg && mob) { sub.hidden = false; sub.innerHTML = sg.items.map(it => `<a data-px="${act(() => it[4]())}" class="${cp === it[0] ? 'px-on' : ''}">${E(it[1])}</a>`).join('') + `<span class="px-sep"></span><a href="/guide/#${sg.help}">가이드</a>`; }
    // ⑤ 폰 서랍(아코디언 · A/C/D) — 그룹 펼침: 기능 + 가이드
    drawer.hidden = !(st.drawer && mob);
    if (!drawer.hidden) drawer.innerHTML = `<div class="px-drawer-in">` + G.map(g => `<details${g.k === cg ? ' open' : ''}><summary><span class="material-icons">${g.icon}</span>${E(g.label)}</summary>`
      + g.items.map(it => `<a data-px="${act(() => { close(); it[4](); })}">${E(it[1])}</a>`).join('') + guideLinks(g, 'px-gl') + `</details>`).join('')
      + `<a href="/guide/" style="padding-left:16px">도움말 센터</a></div>`;
    // ⑥ 시안 전환(같은 화면 · 같은 데이터)
    ctl.innerHTML = ['A', 'B', 'C', 'D'].map(x => `<button class="${x === v ? 'px-on' : ''}" data-px="${act(() => { st.v = x; st.open = null; render(); })}" title="시안 ${x}">${x}</button>`).join('')
      + `<button data-px="${act(() => toggleTheme())}" title="라이트 / 다크"><span class="material-icons" style="font-size:16px">contrast</span></button>`;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-px]'); if (a && ACT[a.dataset.px]) { e.preventDefault(); ACT[a.dataset.px](); return; }
    if (e.target === drawer) { close(); return; }
    if (st.open && !e.target.closest('.px-mega, #pxNav')) close();
  });
  // 화면이 바뀌면 다시 그린다(같은 상태)
  let last = '';
  setInterval(() => { const k = curPage() + '|' + isMob() + '|' + !!(orig() && orig().children.length); if (k !== last) { last = k; st.open = null; render(); } }, 250);
  window.__pxRender = render;
})();
