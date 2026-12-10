// [2026-12-10 목업 · 통합검색(Total Search) 9 유형 · Claude 3] 진짜 메인 화면(가짜 firebase)에 얹어 lzMainSearch 를 제안판으로 바꾼다. 제품 코드 0 · 새 서버 읽기 0.
//   원천: 공통 IA ia.json(_dev/mockups/ux_review/data/ia.json · C1) — 기능 · 메뉴 · 화면별 유형 · 접근 수준 · 출시 상태. 메뉴 시안 · 도움말 센터와 같은 원천.
//   유형 9(ia.searchTypes): 기능·메뉴 · 공대·모집 · 보스 · 타이머 · 아이템 · 고확 · 거래 게시판 · 가이드 · 공지.
//   비공개 0(ia.neverInSearch — 정산시트 내용 · 내 정산 · 남의 캐릭터 · 비공개 공대 · 문의 · 설정 · 관리자) · 미출시(planned · off) 0 · 거래는 열렸을 때만 · 고확 순위 · 트렌드 집계는 건드리지 않음.
//   모양 = 지금 .hm-sr-pop · .go · .st-ac-row 그대로(새 클래스 0). 정찰 _dev/정찰/통합검색_가이드UX_20261210.md §1.
(function(){
  const N = s => _itemSearchNorm(String(s || ''));
  const ROWS = () => matchMedia('(max-width:768px)').matches ? 3 : 5;   // 묶음당 PC 5 · 폰 3
  const ICON = { 'item.sim':'inventory_2', 'item.fav':'star', 'item.charset':'tune', 'raid.find':'search', 'raid.mine':'shield', 'settle.sheet':'calculate', 'settle.history':'receipt_long',
    'my.char':'person', 'my.log':'auto_stories', 'my.settings':'settings', 'my.discord':'notifications', 'help.inquiry':'mail_outline', 'timer.horntail':'timer', 'timer.hunt':'landscape',
    'timer.myboss':'today', 'gohwak.replay':'campaign', 'trade.item':'storefront', 'trade.seat':'event_seat', 'help.notice':'article' };
  const pageOf = e => { const t = String(e.url || '').split(' ')[0]; if (!t.startsWith('#') || t.includes('{')) return null; const h = t.slice(1).replace(/\(.*$/, ''); return h === 'trade/seat' ? 'trade-seat' : h; };
  const goEntry = e => { const p = pageOf(e); lzSearchExit();
    if (!p){ if (String(e.url).startsWith('/')) location.href = String(e.url).split(' ')[0]; else if (e.id === 'help.inquiry' && typeof openInquiryModal === 'function') openInquiryModal(); return; }
    if (p === 'horntail-timer') return tmGoMenu(null); if (p === 'trade-seat') return showPage('trade-seat', null); if (p === 'mysettings') return showPage('mysettings', null);
    if (['charset', 'me'].includes(p)){ location.hash = '#' + p; return; } lzHubGo(null, p); };
  const loggedIn = () => typeof currentUser !== 'undefined' && !!currentUser;
  const needLogin = e => ['login', 'self', 'member', 'leader'].includes(e.access) && !loggedIn();
  let IA = null, notices = null;
  const loadIA = async () => IA || (IA = await fetch('/maplelog-ux-architecture/_dev/mockups/ux_review/data/ia.json').then(r => r.json()).catch(() => ({ entries: [] })));
  const loadNotices = async () => notices || (notices = await fetch('/maplelog-ux-architecture/home-notices.json', { cache:'no-cache' }).then(r => r.ok ? r.json() : []).then(j => Array.isArray(j) ? j : (j.items || j.notices || [])).catch(() => []));
  // 공대·모집 — 이미 읽힌 allRaids 의 공개 모집만(새 읽기 0). 캡처용으로 비었으면 예시 셋(제품에서는 「공대 찾기에서 보기」 한 줄).
  const SAMPLE_RAIDS = [
    { id:'mk1', name:'혼테일 주말 정공', boss:'혼테일', status:'recruiting' },
    { id:'mk2', name:'카오스 자쿰 월요일', boss:'카오스 자쿰', status:'recruiting' },
    { id:'mk3', name:'네오도쿄 베르가모트 고정', boss:'베르가모트', status:'recruiting' },
  ];
  window.lzMainSearch = async function(){
    const input = document.getElementById('mhSearch'), pop = document.getElementById('hmSrPop');
    if (!input || !pop) return;
    const q = input.value.trim();
    if (!q){ lzSearchExit(); return; }
    const seq = ++_lzSrSeq;
    if (typeof loadItemDB === 'function' && (typeof ITEM_DB === 'undefined' || !ITEM_DB.length)){ try{ await loadItemDB(); }catch(e){} }
    const [guides, popJ, nts, ia] = await Promise.all([_lzLoadGuides(), _itemPopJson(), loadNotices(), loadIA()]);
    if (seq !== _lzSrSeq || input.value.trim() !== q) return;
    const ql = N(q); if (!ql){ lzSearchExit(); return; }
    const an = _itemAliasNeedles(ql), mk = [ql].concat(an);
    const ranked = (list, f, tie) => list.map(x => ({ x, r: f(x) })).filter(o => o.r < 3).sort((a, b) => a.r - b.r || (tie ? tie(a.x, b.x) : 0)).map(o => o.x);
    const pr = _itemPopRank(popJ), pi = c => { const v = pr.get(Number(c)); return v === undefined ? 1e9 : v; };
    let itemTop = 3;
    const items = (typeof ITEM_DB !== 'undefined' && ITEM_DB.length) ? ranked(ITEM_DB.filter(row => !ITEM_HIDDEN.has(row[0])), row => { const k = _itemSearchRank(row, ql, an); if (k < itemTop) itemTop = k; return k; },
      (a, b) => pi(a[0]) - pi(b[0]) || String(a[1]).length - String(b[1]).length || Number(a[0]) - Number(b[0])) : [];
    // ia 항목 — 출시(live · hidden 해시) · gated 는 지금 판정(거래 스위치) · planned · off · master 0
    const tradeOk = _tradeOpenNow(currentProfile && currentProfile.role);
    const live = (ia.entries || []).filter(e => e.searchType && ['live', 'gated', 'hidden'].includes(e.release) && e.access !== 'master'
      && !(e.release === 'gated' && e.top === 'trade' && !tradeOk) && !(e.id === 'gohwak.replay' && typeof GOHWAK_DORMANT !== 'undefined' && GOHWAK_DORMANT));
    const eRank = e => _srRank([e.name].concat(e.aliases || []).map(N), ql);
    const ofType = t => ranked(live.filter(e => e.searchType === t), eRank);
    const feats = ofType('feature');   // 아이템 DB 항목(searchType item)은 아이템 묶음 「모두 보기」로
    const bosses = ranked(TB_PRESET.filter(p => p.released !== false), p => Math.min(_srRank([p.name].concat(p.aka || []).map(N), ql), p.area && N(p.area).includes(ql) ? 2 : 3));
    const bossFeat = ofType('boss');   // 내 보스 화면
    const timers = ofType('timer');
    const raidSrc = (typeof allRaids !== 'undefined' && allRaids && allRaids.length) ? allRaids : SAMPLE_RAIDS;
    const raids = ranked(raidSrc.filter(r => r.status !== 'closed' && !r.isPrivate && r.visibility !== 'private'), r => _srRank([N(r.name), N(r.boss)], ql));
    const raidFeat = ofType('raid');
    const gohwak = ofType('gohwak'), trade = ofType('trade');
    const gTitle = g => _srRank([N(g.title)], ql);
    const gIA = ofType('guide').map(e => e.guide || String(e.url).split(' ')[0]);
    const gds = ranked(guides, gTitle).concat(guides.filter(g => gTitle(g) > 2 && (N(g.description).includes(ql) || live.some(e => e.guide === g.url && eRank(e) < 3))));
    gIA.forEach(u => { const g = guides.find(x => x.url === u); if (g && !gds.includes(g) && live.some(e => (e.guide === u || String(e.url).startsWith(u)) && e.searchType === 'guide' && eRank(e) < 3)) gds.push(g); });
    const nRows = ranked(nts || [], n => Math.min(_srRank([N(n.title)], ql), N(n.line).includes(ql) ? 2 : 3));
    const n = ROWS(), G = {}, rows = [];
    const group = (key, label, list, more, row) => { if (!list.length) return;
      G[key] = { head: `<div class="go">${label} ${list.length}${list.length > n && more ? ' ' + more : ''}</div>`, rows: list.slice(0, n).map(row) }; };
    const entryRow = e => ({ html: `<span class="material-icons" aria-hidden="true">${ICON[e.id] || 'apps'}</span><span class="nm">${_lzMark(String(e.name).replace(/\s*\(.*\)$/, ''), ql)}</span>`
      + (() => { const byName = _srRank([N(e.name)], ql) < 3, kw = byName ? '' : ((e.aliases || []).find(a => N(a).includes(ql)) || ''); const m = [kw ? _lzMark(kw, ql) : '', needLogin(e) ? '로그인' : ''].filter(Boolean).join(' · '); return m ? `<span class="meta">${m}</span>` : ''; })(),
      go: () => goEntry(e) });
    const findIn = (e, what) => ({ html: `<span class="material-icons" aria-hidden="true">${ICON[e.id] || 'search'}</span><span class="nm">${_lzEsc(e.name)}에서 「${_lzEsc(q)}」 ${what}</span>`, go: () => goEntry(e) });
    group('feature', '기능', feats, '', entryRow);
    group('raid', '공대 · 모집', raids, `<a class="btn-link" href="#raids">공대 찾기에서 모두 보기</a>`, r => ({
      html: `<span class="material-icons" aria-hidden="true">groups</span><span class="nm">${_lzMark(r.name || r.boss, ql)}</span><span class="meta">${_lzMark(r.boss || '', ql)} · 모집 중</span>`,
      go: () => { lzSearchExit(); lzHubGo(null, 'raids'); } }));
    if (!raids.length && raidFeat.length) group('raid', '공대 · 모집', raidFeat, '', entryRow);
    group('boss', '보스', bosses.length ? bosses : bossFeat, '', p => p.id ? entryRow(p) : (() => { const im = _tbPresetImgs(p);
      return { html: (im ? `<img src="${im[0]}" alt="">` : `<span class="material-icons" aria-hidden="true">today</span>`)
        + `<span class="nm">${_lzMark(p.name, ql)}</span><span class="meta">${_lzEsc((p.type === 'fixed' ? '쿨 ' : '') + _tbCdTxt(p))}${p.area ? ' · ' + _lzMark(p.area, ql) : ''} · 내 보스에 추가</span>`,
        go: () => _lzGoBoss(p.name) }; })());
    group('timer', '타이머', timers, '', entryRow);
    group('item', '아이템', items, `<a class="btn-link" href="#items" onclick="return lzSearchGo(event)">아이템 DB에서 모두 보기</a>`, row => ({
      html: `<img src="${_itemIconURL(row[0])}" alt="" onerror="this.style.visibility='hidden'"><span class="nm">${_lzMark(row[1], mk)}</span><span class="meta">${_lzEsc(_itemSubParts(row[0]).join(' · '))}</span>`,
      go: () => { lzSearchExit(); showPage('items', null); openItemDetail(Number(row[0])); } }));
    // 고확 · 거래 — 글 내용은 그 화면의 검색으로(이 판은 글을 새로 읽지 않는다 · 고확 순위 · 트렌드 정책 그대로)
    const gh = live.find(e => e.searchType === 'gohwak'); if (gohwak.length || (gh && items.length)) group('gohwak', '고확', gohwak.length ? gohwak : [gh], '', e => gohwak.length ? entryRow(e) : findIn(e, '찾기'));
    const tr = live.filter(e => e.searchType === 'trade'); if (trade.length || (tr.length && items.length)) group('trade', '거래 게시판', trade.length ? trade : tr.slice(0, 1), '', e => trade.length ? entryRow(e) : findIn(e, '글 찾기'));
    group('guide', '가이드', gds, `<a class="btn-link" href="/guide/">도움말 센터</a>`, g => {
      const k = g.title.indexOf(' — '), nm = k > 0 ? g.title.slice(0, k) : g.title, sub = k > 0 ? g.title.slice(k + 3) : '';
      return { html: `<span class="material-icons" aria-hidden="true">menu_book</span><span class="nm">${_lzMark(nm, ql)}</span>${sub ? `<span class="meta">${_lzMark(sub, ql)}</span>` : ''}`,
        go: () => { lzSearchExit(); location.href = g.url; } }; });
    group('notice', '공지', nRows, `<a class="btn-link" href="/updates.html">업데이트 모두 보기</a>`, x => ({
      html: `<span class="material-icons" aria-hidden="true">article</span><span class="nm">${_lzMark(x.title, ql)}</span><span class="meta">${_lzEsc(String(x.date || '').slice(5).replace('-', '.'))} · ${_lzMark(x.line || '', ql)}</span>`,
      go: () => { lzSearchExit(); location.href = x.page || ('/updates.html#' + x.anchor); } }));
    // 순서 — 기능어 먼저(제품 방향: 핵심 공대 · 정산 · 타이머) · 아이템 이름을 정확히 치면 아이템이 맨 위
    const order = ['feature', 'raid', 'boss', 'timer', 'item', 'gohwak', 'trade', 'guide', 'notice'];
    if (itemTop === 0 && G.item) order.splice(order.indexOf('item'), 1), order.unshift('item');
    // [C1 · C2 2026-12-10] 찾는 말이 기능 · 메뉴 이름(ia name · aliases)과 같으면 그 기능 · 메뉴 묶음을 맨 위로(예: 「타이머」 → 타이머 기능이 보스 「타이머」보다 먼저)
    const exactT = { feature:feats, raid:raidFeat, timer:timers, gohwak, trade, boss:bossFeat }, ex = Object.keys(exactT).filter(k => G[k] && exactT[k].some(e => eRank(e) === 0));
    const TOP_G = { timer:'timer', raid:'raid', gohwak:'gohwak', trade:'trade', item:'item', settle:'feature', my:'feature' };   // 대메뉴 이름(ia.topMenus)과 같아도 — 「타이머」 · 「고확」 · 「거래」
    (ia.topMenus || []).forEach(t => { const g = TOP_G[t.id]; if (g && G[g] && N(t.name) === ql && !ex.includes(g)) ex.push(g); });
    for (const k of ex.reverse()){ order.splice(order.indexOf(k), 1); order.unshift(k); }
    let h = '';
    for (const k of order){ if (!G[k]) continue; h += G[k].head;
      for (const r of G[k].rows){ const i = rows.length; h += `<div class="st-ac-row" role="option" id="hmSrO${i}" aria-selected="false" data-k="${i}">${r.html}</div>`; rows.push(r.go); } }
    _lzSrRows = rows; _lzSrSel = -1; input.removeAttribute('aria-activedescendant');
    if (!rows.length){ pop.hidden = true; pop.innerHTML = ''; _lzSearchActive = false; input.setAttribute('aria-expanded', 'false'); return; }
    pop.innerHTML = h + '<p class="hm-sr-foot">↑↓ 로 고르고 Enter 로 엽니다 · Enter 만 누르면 아이템 DB 검색</p>';
    pop.hidden = false; _lzSearchActive = true; input.setAttribute('aria-expanded', 'true');
  };
})();
