// [2026-12-10 메인 2.0 비교 · Claude 3] 진짜 메인(#page-dashboard)의 부품을 「옮겨서」 안마다 다시 늘어놓는다 — 같은 데이터 · 같은 폭 · 같은 광고(C5 vslot · 운영 H1 상자 하나).
//   적재기 app.html?home=ASIS|IMP|A|B|C|E(&hs=1 = 머리 검색 · 모든 화면). 제품 코드 0 · 운영 읽기 · 쓰기 0 · 광고 요청 0. 색은 :root 토큰만.
//   근거: 이용통계_20261210(R1~R5) · 벤치마킹 §8 · 포틀릿규격 「메인 · MY 연결」(C2) · 메인광고규칙(C5) · 메인콘텐츠_정확성(C6).
//   ASIS = 운영 메인 그대로(가짜 환경의 「오늘」 카드 대기 상태만 같은 모델로 풀어 줌 — 모든 안이 같은 값을 보게).
(function(){
  const q = new URLSearchParams(location.search);
  const V = (q.get('home') || 'ASIS').toUpperCase(), HS = q.get('hs') === '1';
  const PST = ['loading', 'error'].includes(q.get('pst')) ? q.get('pst') : 'ok';   // 내 것 띠 상자 상태 강제(가짜 환경은 늘 ok) — C2 규격 상태 다섯 중 불러오는 중 · 실패
  // 아이콘 글리프 = ::before(글자 내용 0 · innerText · 읽기 프로그램에 「timer」 같은 낱말이 안 섞임)
  const ICO = n => '<span class="material-icons px-ic" data-ic="' + n + '" aria-hidden="true"></span>';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NOW = Date.now(), DAY = 86400000;

  const css = `
  #page-dashboard .px-m-sec{margin-top:var(--space-24)}
  #page-dashboard .px-m-h{display:flex;align-items:baseline;gap:var(--space-8);margin:0 0 var(--space-10)}
  #page-dashboard .px-m-h h2{font-size:var(--text-md);font-weight:700;margin:0}
  #page-dashboard .px-m-h .sub{font-size:var(--text-xs);color:var(--text-sub)}
  #page-dashboard .px-m-h .more{margin-left:auto;font-size:var(--text-sm);color:var(--text-sub);text-decoration:none}
  /* R1 · R4 주요 작업 — 강화 시뮬 · 아이템 · 정산시트가 맨 위(같은 크기로 늘어놓지 않음) */
  #page-dashboard .px-prim{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-12);max-width:720px;margin:var(--space-16) auto 0}
  #page-dashboard .px-prim a{display:flex;align-items:center;gap:var(--space-10);padding:var(--space-12) var(--space-14);background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-md);text-decoration:none;color:var(--text);min-height:64px;box-sizing:border-box}
  #page-dashboard .px-prim a:hover{border-color:var(--accent)}
  #page-dashboard .px-prim img{width:32px;height:32px;object-fit:contain;flex:none}
  #page-dashboard .px-prim b{display:block;font-size:var(--text-base)}
  #page-dashboard .px-prim span span{display:block;font-size:var(--text-xs);color:var(--text-sub);margin-top:2px}
  /* 작은 서비스 줄(글자 링크) */
  #page-dashboard .px-links{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--space-4) var(--space-16);margin:var(--space-12) auto 0;font-size:var(--text-sm)}
  #page-dashboard .px-links a{color:var(--text-sub);text-decoration:none;padding:var(--space-4) 0}
  #page-dashboard .px-links a:hover{color:var(--accent)}
  #page-dashboard .px-tag{font-size:var(--text-2xs);color:var(--text-sub);border:1px solid var(--border);border-radius:var(--radius-pill);padding:0 var(--space-6);margin-left:var(--space-4)}
  /* 새로 나온 것 — 공지 날짜(없으면 운영 반영일 · 모르면 커밋 날짜 「날짜 임시」) 뒤 30일 · PC 4 · 폰 2 · 누르면 그 기능 */
  #page-dashboard .px-new{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-12);list-style:none;margin:0;padding:0}
  #page-dashboard .px-new a{display:flex;gap:var(--space-10);align-items:center;padding:var(--space-10) var(--space-12);background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-md);text-decoration:none;color:var(--text);height:100%;box-sizing:border-box}
  #page-dashboard .px-new a:hover{border-color:var(--accent)}
  #page-dashboard .px-new img{width:36px;height:36px;object-fit:contain;flex:none}
  #page-dashboard .px-new span{min-width:0}
  #page-dashboard .px-new b{display:block;font-size:var(--text-sm)}
  #page-dashboard .px-new small{display:block;font-size:var(--text-xs);color:var(--text-sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #page-dashboard .px-new em{font-style:normal;font-size:var(--text-2xs);color:var(--accent);border:1px solid var(--accent);border-radius:var(--radius-pill);padding:0 var(--space-6);margin-right:var(--space-4)}
  #page-dashboard .px-new i{font-style:normal;font-size:var(--text-2xs);color:var(--text-sub)}
  /* 개인화 띠(C · C2 포틀릿 요약 모드 — 1칸 · 머리 44 + 2~3줄 · 편집은 MY 에서만) */
  #page-dashboard .px-band{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-12)}
  #page-dashboard .px-box{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-md);display:flex;flex-direction:column;min-width:0}
  #page-dashboard .px-box > header{height:44px;display:flex;align-items:center;gap:var(--space-8);padding:0 var(--space-12);border-bottom:1px solid var(--border);box-sizing:border-box}
  #page-dashboard .px-box > header b{font-size:var(--text-base);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #page-dashboard .px-box > header .material-icons{font-size:18px;color:var(--text-sub)}
  #page-dashboard .px-box > header a{margin-left:auto;font-size:var(--text-xs);color:var(--text-sub);text-decoration:none;white-space:nowrap}
  #page-dashboard .px-ic::before{content:attr(data-ic)}
  #page-dashboard .px-box .sk{height:14px;border-radius:var(--radius-sm);background:var(--surface-alt);margin:var(--space-4) 0}
  #page-dashboard .px-box .sk:nth-child(2){width:72%} #page-dashboard .px-box .sk:nth-child(3){width:48%}
  #page-dashboard .px-box .err{align-items:flex-start;justify-content:center;color:var(--text-sub)}
  #page-dashboard .px-band-more{display:none;justify-content:flex-end;margin-top:var(--space-8);font-size:var(--text-sm)}
  #page-dashboard .px-band-more a{color:var(--text-sub);text-decoration:none}
  @media (max-width:1100px) and (min-width:701px){ #page-dashboard .px-band-more{display:flex} }
  #page-dashboard .px-box .bd{padding:var(--space-10) var(--space-12);height:100px;overflow:hidden;box-sizing:border-box;   /* 상태 다섯 같은 높이(불러오는 중 → 정상 밀림 0 · 머리 44 + 몸 100) */font-size:var(--text-sm);display:flex;flex-direction:column;gap:var(--space-4);flex:none}
  #page-dashboard .px-box .bd .ln{display:flex;gap:var(--space-6);align-items:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  #page-dashboard .px-box .bd .ln img{width:22px;height:22px;object-fit:contain}
  #page-dashboard .px-box .bd .ln .t{margin-left:auto;color:var(--text-sub);font-size:var(--text-xs)}
  #page-dashboard .px-box .bd .on{color:var(--color-success);font-weight:600}
  #page-dashboard .px-box .emp{align-items:center;justify-content:center;text-align:center;color:var(--text-sub)}
  #page-dashboard .px-box .emp .ln{white-space:normal}
  #page-dashboard .px-band-foot{display:flex;justify-content:flex-end;margin-top:var(--space-8);font-size:var(--text-xs)}
  #page-dashboard .px-band-foot a{color:var(--text-sub);text-decoration:none}
  /* E 한 줄 요약 */
  #page-dashboard .px-sum{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--space-8);margin:var(--space-16) auto 0;max-width:820px}
  #page-dashboard .px-sum a{display:inline-flex;align-items:center;gap:var(--space-6);padding:var(--space-6) var(--space-12);border:1px solid var(--border);border-radius:var(--radius-pill);background:var(--card-bg);color:var(--text);text-decoration:none;font-size:var(--text-sm)}
  #page-dashboard .px-sum a b{color:var(--accent)}
  #page-dashboard .px-sum .material-icons{font-size:16px;color:var(--text-sub)}
  /* B 서비스 센터 */
  #page-dashboard .px-svc-main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-16)}
  #page-dashboard .px-svc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-12)}
  #page-dashboard .px-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-md);padding:var(--space-14) var(--space-16);display:flex;flex-direction:column;gap:var(--space-6)}
  #page-dashboard .px-card .hd{display:flex;align-items:center;gap:var(--space-10)}
  #page-dashboard .px-card .hd img{width:32px;height:32px;object-fit:contain}
  #page-dashboard .px-card .hd b{font-size:var(--text-md)}
  #page-dashboard .px-card p{margin:0;font-size:var(--text-sm);color:var(--text-sub)}
  #page-dashboard .px-card ul{list-style:none;margin:var(--space-4) 0 0;padding:0;display:flex;flex-wrap:wrap;gap:var(--space-6) var(--space-12);font-size:var(--text-sm)}
  #page-dashboard .px-card ul a{color:var(--text);text-decoration:none}
  #page-dashboard .px-card ul a:hover{color:var(--accent)}
  #page-dashboard .px-card .go{margin-top:auto;align-self:flex-start}
  #page-dashboard .px-svc-main .px-card{padding:var(--space-20)}
  #page-dashboard .px-svc-main .px-card .hd b{font-size:var(--text-lg)}
  @media (max-width:1100px){ #page-dashboard .px-band{grid-template-columns:repeat(3,minmax(0,1fr))} #page-dashboard .px-band > :nth-child(n+4){display:none} }
  @media (max-width:900px){ #page-dashboard .px-new{grid-template-columns:repeat(2,minmax(0,1fr))} #page-dashboard .px-svc{grid-template-columns:repeat(2,minmax(0,1fr))} }
  @media (max-width:768px){ #page-dashboard .px-band{grid-template-columns:repeat(2,minmax(0,1fr))} #page-dashboard .px-band > :nth-child(n+3){display:none} }
  @media (max-width:700px){
    #page-dashboard .px-band{grid-template-columns:1fr} #page-dashboard .px-band > :nth-child(n+3){display:flex}
    #page-dashboard .px-new{grid-template-columns:1fr} #page-dashboard .px-new > :nth-child(n+3){display:none}
    #page-dashboard .px-prim{grid-template-columns:1fr;gap:var(--space-8)} #page-dashboard .px-prim a{min-height:52px}
    #page-dashboard .px-svc-main, #page-dashboard .px-svc{grid-template-columns:1fr}
  }
  /* 머리 검색(hs=1) — 메인 히어로가 보일 때는 숨김 */
  .px-hs{position:relative;flex:0 1 340px;margin:0 var(--space-16)}
  .px-hs input{width:100%;box-sizing:border-box;height:36px;padding:0 var(--space-12) 0 34px;border:1px solid var(--border);border-radius:var(--radius-pill);background:var(--surface);color:var(--text);font-size:var(--text-sm)}
  .px-hs svg{position:absolute;left:11px;top:9px;width:18px;height:18px;color:var(--text-sub)}
  .px-hs .hm-sr-pop{position:absolute;left:0;right:0;top:40px;z-index:1000;min-width:320px}
  body:has(#page-dashboard.active) .px-hs{visibility:hidden}
  @media (max-width:768px){ .px-hs{flex:1 1 auto;margin:0 var(--space-8)} .px-hs input{height:32px} }`;

  function todayModel(){
    try{
      if(typeof currentUser === 'undefined' || !currentUser) return null;
      const uid = currentUser.uid, S = {};
      ['raids', 'chars', 'apps', 'settle', 'sheets', 'boss'].forEach(k => { S[k] = { uid, err: null }; });
      return _hmTodayModel({ now: Date.now(), currentUser, currentProfile, allRaids, allCharacters, allRaidApplications: allRaidApplications.filter(a => a && a.uid === uid),
        raidRoleCache: _raidRoleCache, allMySettlements, qsStrip: { uid, rows: [] }, bossItems: _tbItems(), src: S });
    }catch(e){ console.warn('[px] today', e); return null; }
  }
  // 가짜 환경에선 정산 줄 원천(_qsStrip)이 안 채워져 「오늘」 카드가 늘 불러오는 중 — 같은 모델을 구역 표식만 채워 그린다(모든 안 공통 · 앱 계산은 그대로)
  function fixToday(){
    window._hmToday = function(){
      const el = $('#hmToday'); if(!el) return;
      const m = todayModel();
      if(!m || !m.show){ el.hidden = true; el.innerHTML = ''; return; }
      const h = _hmTdHtml(m) + _hmTdMeLink();
      if(el.innerHTML !== h) el.innerHTML = h;
      el.hidden = !(V === 'ASIS' || V === 'IMP'); el.setAttribute('data-state', m.state);
    };
    window._hmToday();
  }

  // ── 새로 나온 것 ──
  const NEWLOG = [   // 공지 없는 운영 반영(C6 메인콘텐츠_정확성 §②) — 날짜 = 운영 반영일 · 모르면 커밋 날짜 + 「날짜 임시」
    { t: '내 캐릭터 2.0', sub: '대표 캐릭터 · 목표 레벨 · 장비', date: '2026-12-09', href: '#mychar', ico: 'assets/job/beginner.png' },
    { t: '새 보스 4', sub: '네오도쿄 · 베르가모트 · 듀나스 · 니벨룽겐 · 이름없는 마수', date: '2026-12-07', tmp: true, href: '#todayboss', ico: 'assets/boss/9400265.png?v=20260830d' },
    { t: '고확 다시보기', sub: '지난 7일 고확을 내용 · 닉네임으로', date: '2026-12-06', href: '#gohwak', ico: 'assets/icon/5072000.png?v=20261207a' }
  ];
  const NOTICE_GO = {   // 공지 → 그 기능(공지 글이 아니라 기능으로) · gated 는 숨김(미출시 노출 금지)
    'n-20261128': { t: '네오도쿄 아이템 32종', sub: '강화 시뮬', href: '#items', ico: 'assets/icon/2043001.png?v=20260830d' },
    'n-20261113': { gated: 'trade' }
  };
  function newItems(notices){
    const list = NEWLOG.slice();
    (notices || []).forEach(n => { const g = NOTICE_GO[n.anchor]; if(!g || g.gated) return; list.push(Object.assign({ date: n.date }, g)); });
    return list.filter(x => NOW - new Date(x.date + 'T00:00:00+09:00').getTime() <= 30 * DAY)
      .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  }
  const md = d => d.slice(5).replace('-', '.');
  function newHTML(items){
    return '<section class="hm-sec px-m-sec" aria-labelledby="pxNewH"><div class="px-m-h"><h2 id="pxNewH">새로 나온 것</h2><span class="sub">최근 30일 · 누르면 바로 그 기능</span><a class="more" href="/updates.html">공지 전체 →</a></div><ul class="px-new">'
      + items.map(x => '<li><a href="' + x.href + '"><img src="' + x.ico + '" alt=""><span><b><em>새</em>' + esc(x.t) + '</b><small>' + esc(x.sub) + '</small><i>' + md(x.date) + (x.tmp ? ' · 날짜 임시' : '') + '</i></span></a></li>').join('')
      + '</ul></section>';
  }

  // ── R1 · R4 주요 작업 줄 ──
  const PRIM = [
    { t: '강화 시뮬', s: '주문서 · 리버스 · 타임리스', page: 'items', ico: 'assets/icon/2043001.png?v=20260830d' },
    { t: '아이템 DB', s: '능력치 · 요구 조건 · 상점가', page: 'items', ico: 'assets/icon/1472071.png' },
    { t: '정산시트', s: '캡처로 명단 · 분배금 계산', page: 'settlement', ico: 'assets/icon/4031138.png?v=20261207a' }
  ];
  const primHTML = () => '<nav class="px-prim" aria-label="주요 작업">' + PRIM.map(p => '<a href="#' + p.page + '" onclick="return lzHubGo(event,\'' + p.page + '\')"><img src="' + p.ico + '" alt=""><span><b>' + p.t + '</b><span>' + p.s + '</span></span></a>').join('') + '</nav>';

  // ── 개인화 띠(C) — C2 포틀릿 요약 모드 · 원천 = 오늘 모델 조각 · 추가 읽기 0 ──
  function boxHTML(o){
    const st = o.local ? 'ok' : PST;   // 비로그인 안내 상자는 데이터 없음 — 상태 강제 밖
    return '<article class="px-box" aria-label="' + esc(o.t) + '" data-state="' + st + '"' + (st === 'loading' ? ' aria-busy="true"' : '') + '><header>' + ICO(o.ic) + '<b>' + esc(o.t) + '</b>'
      + (o.href ? '<a href="' + o.href + '">전체 보기 →</a>' : '') + '</header>'
      + (st === 'loading' ? '<div class="bd" role="status" aria-label="불러오는 중"><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>'
       : st === 'error' ? '<div class="bd err"><div class="ln">불러오지 못했어요</div><button class="btn btn-outline btn-sm" type="button" onclick="location.reload()">다시</button></div>'
       : o.empty ? '<div class="bd emp"><div class="ln">' + esc(o.empty[0]) + '</div><a class="btn btn-fill btn-sm" href="' + o.empty[2] + '">' + esc(o.empty[1]) + '</a></div>'
                 : '<div class="bd">' + o.rows.map(r => '<div class="ln">' + r + '</div>').join('') + '</div>') + '</article>';
  }
  function bossRows(){
    let items = []; try{ items = _tbItems().filter(b => b.type !== 'daily' && (b.ends || b.killedAt)); }catch(_){}
    return items.map(b => { const c = _tbCalc(b), img = b.imgs && b.imgs[0];
      const now = c.s === 'ready' || c.s === 'wopen' || c.s === 'wsure', at = b.ends || 0;
      return { now, at, name: b.name, html: (img ? '<img src="' + img + '" alt="">' : '') + '<span>' + esc(b.name) + ' · ' + (b.char ? esc(b.char) : '계정 공용') + '</span>' + (now ? '<span class="t on">입장 가능</span>' : '<span class="t">' + (at ? _hmTdDayAt(at, Date.now()) : '') + '</span>') };
    }).sort((a, b) => (b.now - a.now) || (a.at - b.at));
  }
  function bandHTML(){
    const m = todayModel(), boxes = [];
    const br = bossRows();
    const bossBox = { t: '내 보스', ic: 'timer', href: '#todayboss', rows: br.slice(0, 3).map(x => x.html), empty: br.length ? null : ['오늘 들어갈 보스가 없어요', '보스 등록', '#todayboss'] };
    if(!m){   // 비로그인 — 로그인 안내 상자 + 내 보스(이 브라우저 기록 · 비로그인도 씀) · 개인 데이터 0
      boxes.push({ t: '로그인하면', ic: 'login', local: 1, rows: ['내 보스 · 공대 · 정산을 여기서 한눈에', '<button class="btn btn-fill btn-sm" type="button" onclick="discordLogin()">디스코드로 로그인</button>'] });
      boxes.push(bossBox);
    } else {
      boxes.push(bossBox);
      const c = m.cards || {}, nx = c.next || {}, ap = c.apps || {}, st = c.settle || {};
      const rr = [];
      if(nx.kind === 'run') rr.push('다음 원정 <b>' + esc(nx.raid.dayAt) + '</b>&nbsp;' + esc(nx.raid.name));
      else if(nx.kind === 'ready') rr.push('<span class="on">입장 가능</span>&nbsp;' + esc(nx.raid.name) + (nx.readyN > 1 ? ' 외 ' + (nx.readyN - 1) : ''));
      else if(nx.kind === 'undetermined') rr.push('다음 원정 미정 · ' + esc(nx.raid.name) + (nx.myRaidN > 1 ? ' 외 ' + (nx.myRaidN - 1) : ''));
      if(ap.mine && ap.mine.pendingN) rr.push('신청 대기 ' + ap.mine.pendingN);
      if(ap.lead && ap.lead.pendingN) rr.push('내 공대 신청자 ' + ap.lead.pendingN);
      boxes.push({ t: '내 공대', ic: 'groups', href: '#myraids-v2', rows: rr, empty: (nx.myRaidN || 0) ? null : ['속한 공대가 없어요', '공대 찾기', '#raids'] });
      const un = st.unpaid || { n: 0 }, sr = [];
      if(un.n) sr.push('받을 몫&nbsp;<b>' + un.n + '건 · ' + esc(un.goldText) + '</b>');
      const last = (typeof allMySettlements !== 'undefined' ? allMySettlements : []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))[0];
      if(last) sr.push('최근 정산 ' + esc(String(last.date || '').slice(5).replace('-', '/')) + ' ' + esc(last.boss || ''));
      boxes.push({ t: '내 정산', ic: 'payments', href: '#mysettlement', rows: sr, empty: sr.length ? null : ['아직 받은 정산이 없어요', '정산시트', '#settlement'] });
      const rep = ((currentProfile && currentProfile.myChars) || [])[0];
      boxes.push({ t: '내 캐릭터', ic: 'badge', href: '#mychar', rows: rep ? [esc(rep.name || '') + ' · Lv.' + esc(rep.level || '')] : [], empty: rep ? null : ['대표 캐릭터를 정하면 레벨 · 목표가 여기에', '내 캐릭터', '#mychar'] });
    }
    return '<section class="hm-sec px-m-sec" aria-labelledby="pxBandH"><div class="px-m-h"><h2 id="pxBandH">내 것</h2><span class="sub">' + (m ? '요약 · 고르기 · 순서는 MY 에서' : '보스 기록은 로그인 없이 이 브라우저에') + '</span>'
      + (m ? '<a class="more" href="#me">구성 바꾸기 → MY</a>' : '') + '</div><div class="px-band">' + boxes.map(boxHTML).join('') + '</div>'
      + (boxes.length > 3 ? '<div class="px-band-more"><a href="#me">상자 더 보기 → MY</a></div>' : '') + '</section>';   // 3 열 · 2 열 구간(701~1100)에서 넷째부터 접힘 — C2 규격
  }
  // E — 한 줄 요약(로그인) · 칩 하나 = 한 번 눌러 그 화면
  function sumHTML(){
    const m = todayModel(); if(!m) return '';
    const br = bossRows(), nowN = br.filter(x => x.now).length, c = m.cards || {}, un = (c.settle && c.settle.unpaid) || { n: 0 }, nx = c.next || {};
    const chips = [];
    chips.push('<a href="#todayboss">' + ICO('timer') + '내 보스&nbsp;' + (nowN ? '<b>지금 ' + nowN + '</b>' : br.length ? '곧 ' + esc(br[0].name) : '등록') + '</a>');
    chips.push('<a href="#myraids-v2">' + ICO('groups') + '내 공대&nbsp;' + (nx.kind === 'run' ? '<b>' + esc(nx.raid.dayAt) + '</b>' : nx.myRaidN ? nx.myRaidN + '곳' : '찾기') + '</a>');
    chips.push('<a href="#mysettlement">' + ICO('payments') + (un.n ? '받을 몫&nbsp;<b>' + un.n + '건</b>' : '내 정산내역') + '</a>');
    return '<nav class="px-sum" aria-label="내 것 요약">' + chips.join('') + '<a href="#me">MY →</a></nav>';
  }
  // B — 서비스 센터 카드(ia.json 대메뉴 · live 만 · 미출시 이름 0)
  const ART = { item: 'assets/icon/2043001.png?v=20260830d', settle: 'assets/icon/4031138.png?v=20261207a', timer: 'assets/icon/4000443.png?v=20261207a', raid: 'assets/mob/mob_100040001.png', gohwak: 'assets/icon/5072000.png?v=20261207a', trade: 'assets/icon/4031423.png', my: 'assets/job/beginner.png' };
  const GO = { item: 'items', settle: 'settlement', timer: 'horntail-timer', raid: 'raids', gohwak: 'gohwak', trade: 'trade', my: 'mychar' };
  function svcHTML(ia, login){
    const card = (t, big) => {
      const subs = ia.entries.filter(e => e.top === t.id && e.release === 'live' && !/\{/.test(e.url || '') && /^#[a-z0-9-]+$/.test(String(e.url || '').split(' ')[0])).slice(0, big ? 5 : 3);
      const first = ia.entries.find(e => e.top === t.id && e.id.startsWith(t.id + '.') && e.release !== 'hidden' && e.release !== 'off') || {};
      return '<article class="px-card"><div class="hd"><img src="' + ART[t.id] + '" alt=""><b>' + esc(t.id === 'item' ? '강화 시뮬 · 아이템' : t.id === 'settle' ? '정산시트' : t.id === 'trade' ? '아이템 거래소' : t.name) + '</b></div>'
        + '<p>' + esc(first.desc || '') + '</p>'
        + (subs.length ? '<ul>' + subs.map(e => '<li><a href="' + String(e.url).split(' ')[0] + '">' + esc(e.name.replace(/\s*\(.*?\)/g, '')) + (e.access !== 'public' && !login ? '<span class="px-tag">로그인</span>' : '') + '</a></li>').join('') + '</ul>' : '')
        + '<a class="btn ' + (big ? 'btn-fill' : 'btn-outline') + ' btn-sm go" href="#' + GO[t.id] + '" onclick="return lzHubGo(event,\'' + GO[t.id] + '\')">' + (big ? '바로 열기' : '열기') + '</a></article>';
    };
    const tops = ia.topMenus.filter(t => GO[t.id]);
    return [ '<section class="hm-sec px-m-sec"><div class="px-svc-main">' + tops.filter(t => t.id === 'item' || t.id === 'settle').map(t => card(t, 1)).join('') + '</div></section>',
      '<section class="hm-sec px-m-sec" aria-labelledby="pxSvcH"><div class="px-m-h"><h2 id="pxSvcH">다른 서비스</h2><a class="more" href="/maplelog-ux-architecture/_dev/mockups/dev_guide_help_20261210.html">도움말 →</a></div><div class="px-svc">'
      + tops.filter(t => t.id !== 'item' && t.id !== 'settle').map(t => card(t, 0)).join('') + '</div></section>' ].join('');
  }
  // A · E — 검색 아래 글자 링크(대메뉴에서 자동 · OP.GG 퀵 링크 원리)
  const LNAME = { raid: '공대 찾기', timer: '타이머', gohwak: '고확 다시보기', trade: '아이템 거래소', my: '내 캐릭터' };
  function linksHTML(ia, login){
    let h = ia.topMenus.filter(t => GO[t.id] && LNAME[t.id]).map(t => '<a href="#' + GO[t.id] + '" onclick="return lzHubGo(event,\'' + GO[t.id] + '\')">' + LNAME[t.id] + '</a>').join('');
    if(login) h += '<a href="#todayboss">내 보스</a><a href="#myraids-v2">내 공대</a><a href="#mysettlement">내 정산내역</a>';
    return '<nav class="px-links" aria-label="서비스">' + h + '</nav>';
  }

  // 실시간 검색어 3줄 미만이면 칸 숨김(C6 메인콘텐츠_정확성) — 고확 줄이 다시 그려질 때마다
  function kwRule(){
    const top = $('#hmMkTop'); if(!top) return;
    const apply = () => { const side = $('[data-hm="side"]', top); if(!side) return;
      [...side.children].forEach(a => { if(!/검색어/.test(a.textContent.slice(0, 40))) return;
        const n = a.querySelectorAll('li').length; if(a.hidden !== (n < 3)) a.hidden = n < 3; }); };
    apply(); new MutationObserver(apply).observe(top, { childList: true, subtree: true });
  }

  function hdrSearch(){
    const hd = $('.header'); if(!hd || $('.px-hs')) return;
    const w = document.createElement('div'); w.className = 'px-hs';
    w.innerHTML = '<svg aria-hidden="true"><use href="#ic-search"/></svg><input type="search" placeholder="아이템 · 보스 · 기능 검색" aria-label="통합 검색" autocomplete="off">';
    const right = [...hd.children].pop(); hd.insertBefore(w, right);
    const inp = w.querySelector('input'), main = $('#mhSearch'), pop = $('#hmSrPop'), home = pop && pop.parentElement;
    const back = () => { if(pop && home && pop.parentElement === w){ pop.hidden = true; home.appendChild(pop); } };
    const run = () => { if(!main || !pop) return; main.value = inp.value; if(pop.parentElement !== w) w.appendChild(pop); try{ lzMainSearch(); }catch(_){} };
    inp.addEventListener('input', run); inp.addEventListener('focus', () => { if(inp.value) run(); });
    inp.addEventListener('keydown', e => { if(e.key === 'Enter'){ const a = pop && pop.querySelector('a,[role=option]'); if(a) a.click(); } if(e.key === 'Escape') back(); });
    document.addEventListener('click', e => { if(!w.contains(e.target)) back(); });
    window.addEventListener('hashchange', () => { back(); inp.value = ''; });
  }

  async function build(){
    const pd = $('#page-dashboard'); if(!pd) return;
    const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    fixToday();
    if(HS) hdrSearch();
    if(V === 'ASIS'){ done(); return; }
    const [ia, nt] = await Promise.all([fetch('/maplelog-ux-architecture/_dev/mockups/ux_review/data/ia.json').then(r => r.json()), fetch('/maplelog-ux-architecture/home-notices.json').then(r => r.json()).catch(() => ({ notices: [] }))]);
    const login = !!(typeof currentUser !== 'undefined' && currentUser);
    const wrap = $('.hm-wrap', pd), hero = $('.mh-hero', pd), tiles = $('.hm-wrap > .hm-sec', pd), mk = $('#hmMkTop'), vol = $('#hmMkVolSec');
    const notice = $('#hmNotice') && $('#hmNotice').closest('section'), disc = $('section[aria-labelledby="hmCnH"]', pd), ad = $('.hm-ad', pd);
    const el = h => { const d = document.createElement('div'); d.innerHTML = h; return [...d.children]; };
    const put = (...nodes) => nodes.flat().filter(Boolean).forEach(n => wrap.insertBefore(n, ad));   // H1 앞
    const after = (...nodes) => nodes.flat().filter(Boolean).forEach(n => wrap.appendChild(n));      // H1 뒤
    $$('.hm-tile .ti', tiles).forEach(t => { if(t.firstChild && t.firstChild.nodeValue && t.firstChild.nodeValue.trim() === '아이템 거래') t.firstChild.nodeValue = '아이템 거래소'; });   // C6 — 대메뉴 이름에 맞춤
    const dupTiles = () => $$('.hm-tile[href="#items"], .hm-tile[href="#settlement"]', tiles).forEach(a => { a.parentElement.hidden = true; });   // 주요 작업 줄과 겹치는 바로가기 둘
    const NEW = el(newHTML(newItems(nt.notices)));
    kwRule();
    pd.classList.add('px-' + V.toLowerCase());
    if(V === 'IMP'){
      // 현행 배치 그대로 + 고칠 것만: 주요 작업 줄(R1 · R4) · 새로 나온 것(타일 아래) · 바로가기 이름 · 검색어 3줄 규칙
      hero.after(...el(primHTML())); dupTiles();
      tiles.after(...NEW);
    } else if(V === 'A'){
      // 검색이 주인공 → 주요 작업 셋 → 서비스 글자 링크(대메뉴 자동) → 탐색(실시간 고확 · 트렌드) → H1 → 새로 나온 것 · 공지
      tiles.hidden = true;
      hero.after(...el(primHTML()), ...el(linksHTML(ia, login)));
      put(mk);
      after(NEW, notice, disc);
    } else if(V === 'B'){
      // 서비스 센터 — 주력 두 카드(강화 · 아이템 / 정산) 크게 → 다른 서비스 카드 → 새로 나온 것 → 공지 → H1
      tiles.hidden = true; mk.setAttribute('data-px-off', '1'); mk.hidden = true;
      put(el(svcHTML(ia, login)), NEW, notice);
      after(disc);
    } else if(V === 'C'){
      // 포털 + 개인화 — 검색 · 주요 작업 · 바로가기 → 내 것 띠(포틀릿 요약) → 새로 나온 것 → 탐색 → H1 → 공지
      hero.after(...el(primHTML())); dupTiles();
      tiles.after(...el(bandHTML()));
      put(NEW, mk);
      after(notice, login ? null : disc);
      if(login && disc) disc.hidden = true;
    } else if(V === 'E'){
      // 독자안 「작업 우선 + 한 줄 요약」 — 메인은 입구가 아니다(이용통계 §3-2): 검색 → 주요 작업 셋 → (로그인) 한 줄 요약 → 서비스 글자 링크 → 새로 나온 것 → 탐색 → H1 → 공지
      tiles.hidden = true;
      hero.after(...el(primHTML()), ...el(sumHTML()), ...el(linksHTML(ia, false)));
      put(NEW, mk);
      after(notice, login ? null : disc);
      if(login && disc) disc.hidden = true;
    }
    if(vol) vol.hidden = true;
    if(mk.getAttribute('data-px-off')) new MutationObserver(() => { if(!mk.hidden) mk.hidden = true; }).observe(mk, { attributes: true, attributeFilter: ['hidden'] });
    done();
  }
  function done(){
    window.__pxMain = { v: V, hs: HS };
    setTimeout(() => { try{ window.__pxMainAd = window.lzVslot && window.lzVslot.apply(); }catch(_){} }, 300);
  }
  // 앱 부트(로그인 분기 · 고확 첫 그림)가 끝난 뒤 — 고확 줄이 보이거나 4초
  let n = 0; const t = setInterval(() => { n++; const mk = $('#hmMkTop');
    if((mk && !mk.hidden && n > 10) || n > 40){ clearInterval(t); build().catch(e => console.warn('[px] main', e)); } }, 100);
})();
