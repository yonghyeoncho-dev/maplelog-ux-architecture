// [2026-12-11 UX2 ⑧ 서비스별 홈 시안 · Claude 5] 진짜 앱(가짜 firebase) + C3 프레임 A · 메뉴 B · 머리 검색 위에 「서비스 홈」 한 화면을 더한다. 제품 코드 0 · 운영 읽기 · 쓰기 0 · 광고 요청 0.
//   대메뉴(공대 · 정산 · 강화·아이템)를 누르면 이 홈 · 하위 줄 첫 칸 「홈」 · 나머지 하위 줄은 지금 기능으로 바로(직접 진입 그대로).
//   데이터 모양 = C2(공대 · 정산 · rel14 app.js 칸 이름) · C6(강화·아이템 · _dev/정찰/강화아이템홈_데이터모양_20261211.md). 공대 · 정산 숫자 · 이름은 예시 · 아이템 인기 · 급상승 = 실제 /item-pop.json.
//   보이지 않게 둔 것: 공대 일정(runs) · 참석 응답 · 시트 공유(RV_LIVE false · 미출시) · 이번 주 합계(지금 없음) · 강화 기록(저장 안 됨) · 아이템 DB 정확도 상태(C6 비권장).
//   광고: 이 화면은 inject_frame 의 기본 유형(F02 = 본문 끝 C1 + 레일 R1 · 폰 M1 = 홈 묶음 뒤) — 첫 화면 광고 0 · 홈 안 광고 0. 기준 _dev/정찰/광고슬롯기준_UX2_20261211.md.
(function(){
  const q = new URLSearchParams(location.search);
  let SVC = ['raid', 'settle', 'items'].includes(q.get('svc')) ? q.get('svc') : 'raid';
  const GUEST = q.get('guest') === '1';
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const won = n => Number(n || 0).toLocaleString('ko-KR');
  const NOW = Date.now(), H = 3600e3, D = 24 * H;
  // 하위 줄 — ia.json(_dev/mockups/ux_review/data/ia.json) 의 live · hidden 해시 화면 그대로(gated 「공대」 둘러보기는 탭바에 보일 때만이라 뺌)
  const GROUP = {
    raid:   { label:'공대', subs:[['공대 찾기', 'raids'], ['내 공대', 'myraids-v2']] },
    settle: { label:'정산', subs:[['정산시트', 'settlement'], ['내 정산내역', 'mysettlement']] },
    items:  { label:'강화·아이템', subs:[['강화 시뮬', 'items'], ['아이템 DB', 'items'], ['아이템 즐겨찾기', 'items'], ['세팅 시뮬', 'charset']] },
  };
  const go = p => { if (p === 'charset') { location.hash = '#charset'; return; } if (typeof lzHubGo === 'function') lzHubGo(null, p); };
  const toast = m => { if (typeof showToast === 'function') showToast(m); };

  // ── 예시 데이터(C2 칸 이름 그대로)
  const RAIDS = [   // _mrGetMyRaidIds → allRaids · 인원 = allCharacters 의 raidId 줄 수 · 다음 젠 = _raidNextSpawn(raid, now)
    { id:'r1', name:'새벽 자쿰', boss:'자쿰', ownerUid:'me', ownerName:'나', status:'모집중', members:24, maxCount:30, next:NOW + 2 * H + 13 * 60e3, pending:{ apps:3, guests:1 } },
    { id:'r2', name:'주말 혼테일', boss:'혼테일', ownerUid:'u2', ownerName:'예시공대장', status:'모집마감', members:30, maxCount:30, next:NOW + 26 * H + 40 * 60e3 },
    { id:'r3', name:'평일 파풀라투스', boss:'파풀라투스', ownerUid:'u3', ownerName:'예시공대장2', status:'모집중', members:9, maxCount:18, next:null },
  ];
  const APPS = [   // allRaidApplications(내 uid) — status 대기 | 승인 | 거절 · hiddenForApplicant 는 뺌
    { raid:'저녁 자쿰', name:'예시캐릭A', cls:'비숍', level:121, status:'대기', createdAt:NOW - 5 * H },
    { raid:'주말 혼테일', name:'예시캐릭B', cls:'나이트로드', level:134, status:'승인', createdAt:NOW - 3 * D },
    { raid:'새벽 혼테일', name:'예시캐릭A', cls:'비숍', level:121, status:'거절', createdAt:NOW - 6 * D },
  ];
  const RECRUIT = [   // allRaids(모집중 · 공개) — 공대 찾기 화면과 같은 원천 · 앞 넷만
    { name:'저녁 자쿰', boss:'자쿰', ownerName:'예시공대장3', members:18, maxCount:30 },
    { name:'새벽 혼테일', boss:'혼테일', ownerName:'예시공대장4', members:22, maxCount:30 },
    { name:'주말 피아누스', boss:'피아누스', ownerName:'예시공대장5', members:6, maxCount:12 },
    { name:'평일 파풀라투스', boss:'파풀라투스', ownerName:'예시공대장2', members:9, maxCount:18 },
  ];
  const ym = d => new Date(d).toISOString().slice(0, 7), day = o => new Date(NOW - o * D + 9 * H).toISOString().slice(0, 10);
  const SETTLE = [   // allMySettlements = 옛 settlements(source raid) + 내 시트(source quick · draft 빠짐 · est 는 est:true) · date 내림차순 · 내 몫 = 내 participants 줄 perGold
    { date:day(1), boss:'자쿰', source:'raid', perGold:1250000, recv:false, est:false, closed:false },
    { date:day(2), boss:'혼테일', source:'quick', perGold:3480000, recv:false, est:false, status:'final' },
    { date:day(3), boss:'자쿰', source:'quick', perGold:980000, recv:false, est:true, status:'est' },
    { date:day(5), boss:'파풀라투스', source:'raid', perGold:640000, recv:true, est:false, closed:true },
    { date:day(8), boss:'혼테일', source:'quick', perGold:2950000, recv:true, est:false, status:'final' },
    { date:day(36), boss:'자쿰', source:'raid', perGold:1100000, recv:true, est:false, closed:true },
  ];

  // ── 모양(목업 전용 · 색 = :root 토큰만 · 버튼 = 운영 .btn 사다리 · 상자 = .card)
  const css = document.createElement('style');
  css.textContent = `
  #page-svchome .sh-wrap{display:flex;flex-direction:column;gap:var(--space-16);padding:var(--space-8) 0 var(--space-24)}
  #page-svchome .sh-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--space-12)}
  #page-svchome .sh-head h1{font-size:var(--text-xl, 22px);margin:0 0 4px}
  #page-svchome .sh-head p{margin:0;color:var(--text-sub);font-size:var(--text-sm)}
  #page-svchome .sh-acts{display:flex;flex-wrap:wrap;gap:var(--space-8)}
  #page-svchome .sh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-16)}
  #page-svchome .sh-span2{grid-column:1 / -1}
  #page-svchome .sh-card{margin:0;padding:var(--space-16);display:flex;flex-direction:column;gap:var(--space-8);min-width:0}
  #page-svchome .sh-card h2{font-size:var(--text-md);margin:0;display:flex;align-items:center;gap:var(--space-8)}
  #page-svchome .sh-card h2 small{color:var(--text-sub);font-weight:400;font-size:var(--text-xs)}
  #page-svchome .sh-card h2 .sh-more{margin-left:auto;font-size:var(--text-xs);font-weight:400}
  #page-svchome .sh-row{display:flex;align-items:center;gap:var(--space-12);padding:var(--space-8) 0;border-top:1px solid var(--row-line, var(--border));min-width:0;cursor:pointer;background:none;border-left:0;border-right:0;border-bottom:0;width:100%;text-align:left;color:inherit;font:inherit}
  #page-svchome .sh-row:first-of-type{border-top:0}
  #page-svchome .sh-row:hover .sh-t{text-decoration:underline}
  #page-svchome .sh-ico{flex:0 0 36px;height:36px;border-radius:var(--radius);background:var(--accent-light);color:var(--accent);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:var(--text-sm);overflow:hidden}
  #page-svchome .sh-ico img{width:32px;height:32px;object-fit:contain}
  #page-svchome .sh-main{flex:1 1 auto;min-width:0}
  #page-svchome .sh-t{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #page-svchome .sh-s{display:block;color:var(--text-sub);font-size:var(--text-xs);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #page-svchome .sh-r{flex:0 0 auto;text-align:right;font-size:var(--text-sm);white-space:nowrap}
  #page-svchome .sh-chip{display:inline-flex;align-items:center;height:20px;padding:0 var(--space-8);border-radius:var(--radius-pill);font-size:var(--text-2xs, 11px);font-weight:600;background:var(--surface-alt);color:var(--text-sub);white-space:nowrap}
  #page-svchome .sh-chip.is-acc{background:var(--accent-light);color:var(--accent)}
  #page-svchome .sh-chip.is-ok{color:var(--color-success)}
  #page-svchome .sh-chip.is-warn{color:var(--color-warn)}
  #page-svchome .sh-chip.is-bad{color:var(--color-danger)}
  #page-svchome .sh-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-12)}
  #page-svchome .sh-kpi{margin:0;padding:var(--space-12) var(--space-16)}
  #page-svchome .sh-kpi span{display:block;color:var(--text-sub);font-size:var(--text-xs)}
  #page-svchome .sh-kpi b{display:block;font-size:var(--text-lg);margin-top:2px}
  #page-svchome .sh-kpi small{color:var(--text-sub);font-size:var(--text-xs)}
  #page-svchome .sh-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-12)}
  #page-svchome .sh-tile{margin:0;padding:var(--space-16);display:flex;flex-direction:column;gap:4px;cursor:pointer;text-align:left;color:inherit;font:inherit;border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--card-bg)}
  #page-svchome .sh-tile:hover{border-color:var(--accent)}
  #page-svchome .sh-tile .material-icons{color:var(--accent)}
  #page-svchome .sh-tile b{font-size:var(--text-md)}
  #page-svchome .sh-tile small{color:var(--text-sub);font-size:var(--text-xs)}
  #page-svchome .sh-chips{display:flex;flex-wrap:wrap;gap:var(--space-8)}
  #page-svchome .sh-ichip{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 var(--space-12) 0 4px;border:1px solid var(--border);border-radius:var(--radius-pill);background:var(--card-bg);color:inherit;font:inherit;font-size:var(--text-sm);cursor:pointer;max-width:100%}
  #page-svchome .sh-ichip img{width:28px;height:28px;object-fit:contain}
  #page-svchome .sh-ichip span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #page-svchome .sh-rank{flex:0 0 24px;text-align:center;font-weight:700;color:var(--text-sub)}
  #page-svchome .sh-up{color:var(--color-danger);font-size:var(--text-xs);font-weight:600}
  #page-svchome .sh-down{color:var(--text-sub);font-size:var(--text-xs)}
  #page-svchome .sh-empty{color:var(--text-sub);font-size:var(--text-sm);padding:var(--space-8) 0}
  #page-svchome .sh-login{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--space-12)}
  #page-svchome .sh-login p{margin:0;color:var(--text-sub);font-size:var(--text-sm)}
  #page-svchome .sh-links{display:flex;flex-wrap:wrap;gap:var(--space-4) var(--space-16);font-size:var(--text-sm)}
  #page-svchome .sh-demo{color:var(--text-sub);font-size:var(--text-xs);text-align:right}
  @media (max-width:1024px){ #page-svchome .sh-tiles{grid-template-columns:repeat(2,minmax(0,1fr))} }
  @media (max-width:768px){ #page-svchome .sh-grid{grid-template-columns:1fr} #page-svchome .sh-kpis{grid-template-columns:1fr 1fr} #page-svchome .sh-kpis > :last-child{grid-column:1 / -1}
    #page-svchome .sh-acts{width:100%} #page-svchome .sh-acts .btn{flex:1 1 0} }`;
  document.head.appendChild(css);

  // ── 공통 조각
  const card = (title, body, opt) => `<section class="card sh-card${opt && opt.span ? ' sh-span2' : ''}"><h2>${title}${opt && opt.more ? `<a class="sh-more" data-sh-go="${opt.more[1]}" href="javascript:void 0">${E(opt.more[0])} →</a>` : ''}</h2>${body}</section>`;
  const head = (title, desc, acts) => `<header class="sh-head"><div><h1>${E(title)}</h1><p>${E(desc)}</p></div><div class="sh-acts">${acts.map(([t, p, prim, ic]) => `<button type="button" class="btn ${prim ? 'btn-primary' : 'btn-outline'}" data-sh-go="${p}">${ic ? `<span class="material-icons" aria-hidden="true" style="font-size:18px">${ic}</span>` : ''}${E(t)}</button>`).join('')}</div></header>`;
  const loginCard = msg => card('로그인하면 보이는 것', `<div class="sh-login"><p>${E(msg)}</p><button type="button" class="btn btn-primary btn-sm" data-sh-login="1">디스코드로 로그인</button></div>`, { span:1 });
  const when = t => { if (!t) return '<span class="sh-chip">입장 시각 미등록</span>';
    const d = new Date(t), r = t - NOW, hh = Math.floor(r / H), mm = Math.floor((r % H) / 60e3);
    const today = new Date(NOW).toDateString() === d.toDateString(), tm = d.toTimeString().slice(0, 5);
    return `${today ? '오늘' : (d.getMonth() + 1) + '/' + d.getDate()} ${tm} · <b>${hh >= 24 ? Math.floor(hh / 24) + '일 ' + (hh % 24) + '시간' : hh ? hh + '시간 ' + mm + '분' : mm + '분'}</b> 뒤`; };
  const ago = t => { const m = Math.round((NOW - t) / 60e3); return m < 60 ? m + '분 전' : m < 1440 ? Math.round(m / 60) + '시간 전' : Math.round(m / 1440) + '일 전'; };

  // ── 공대 홈
  function raidHome(){
    const acts = [['공대 찾기', 'raids', 1, 'search'], ['내 공대', 'myraids-v2', 0, 'shield']];
    const rec = RECRUIT.map(r => `<button type="button" class="sh-row" data-sh-go="raids"><span class="sh-ico">${E(r.boss[0])}</span><span class="sh-main"><span class="sh-t">${E(r.name)}</span><span class="sh-s">${E(r.boss)} · 공대장 ${E(r.ownerName)}</span></span><span class="sh-r">${r.members}/${r.maxCount} <span class="sh-chip is-acc">모집중</span></span></button>`).join('');
    if (GUEST) return head('공대', '모집 중인 공대를 찾고 신청합니다.', acts) + `<div class="sh-grid">${card('모집 중인 공대', rec, { span:1, more:['공대 찾기', 'raids'] })}${loginCard('내 공대 · 다음 보스 젠 · 공대장 할 일 · 내 신청 상태가 여기에 모입니다.')}</div>`;
    const mine = RAIDS.map(r => { const lead = r.ownerUid === 'me', full = r.members >= r.maxCount;
      return `<button type="button" class="sh-row" data-sh-go="myraids-v2"><span class="sh-ico">${E(r.boss[0])}</span><span class="sh-main"><span class="sh-t">${E(r.name)} <span class="sh-chip${lead ? ' is-acc' : ''}">${lead ? '공대장' : '공대원'}</span></span><span class="sh-s">${E(r.boss)} · 인원 ${r.members}/${r.maxCount}${full ? ' · 정원 참' : ''}</span></span><span class="sh-r"><span class="sh-s">다음 젠</span>${when(r.next)}</span></button>`; }).join('');
    const todo = RAIDS.filter(r => r.ownerUid === 'me').map(r => { const p = r.pending || {}, n = (p.apps || 0) + (p.guests || 0);
      return `<button type="button" class="sh-row" data-sh-go="myraids-v2"><span class="sh-main"><span class="sh-t">${E(r.name)}</span><span class="sh-s">${p.apps ? '가입 신청 ' + p.apps : ''}${p.apps && p.guests ? ' · ' : ''}${p.guests ? '손님 신청 ' + p.guests : ''}${n ? '' : '처리할 일 없음'}</span></span><span class="sh-r">${n ? `<span class="sh-chip is-warn">대기 ${n}</span>` : ''}</span></button>`; }).join('') || '<div class="sh-empty">공대장인 공대가 없습니다.</div>';
    const st = { '대기':'is-warn', '승인':'is-ok', '거절':'is-bad' };
    const apps = APPS.map(a => `<div class="sh-row"><span class="sh-main"><span class="sh-t">${E(a.raid)}</span><span class="sh-s">${E(a.name)} · ${E(a.cls)} ${a.level} · ${ago(a.createdAt)}</span></span><span class="sh-r"><span class="sh-chip ${st[a.status]}">${a.status}</span></span></div>`).join('');
    return head('공대', '내 공대의 다음 보스 젠과 할 일을 보고, 모집 중인 공대를 찾습니다.', acts)
      + `<div class="sh-grid">${card('내 공대 <small>' + RAIDS.length + '</small>', mine, { span:1, more:['내 공대', 'myraids-v2'] })}${card('공대장 할 일', todo)}${card('내 신청', apps)}${card('모집 중인 공대', rec, { span:1, more:['공대 찾기', 'raids'] })}</div>`;
  }

  // ── 정산 홈
  function settleHome(){
    const acts = [['정산시트 새로', 'settlement', 1, 'add'], ['내 정산내역', 'mysettlement', 0, 'receipt_long']];
    const steps = `<div class="sh-links"><span>① 캡처로 명단 · 판매 채우기</span><span>② 분배금 계산</span><span>③ 확정하고 공대원에게 보내기</span></div>`;
    if (GUEST) return head('정산', '보스 정산을 시트로 계산하고, 받은 몫을 모아 봅니다.', acts.slice(0, 1)) + `<div class="sh-grid">${card('정산시트 쓰는 순서', steps, { span:1, more:['정산시트', 'settlement'] })}${loginCard('받을 정산 · 이번 달 받은 몫 · 최근 정산이 여기에 모입니다.')}</div>`;
    const real = SETTLE.filter(s => !s.est), thisM = ym(NOW), lastM = ym(new Date(new Date(NOW).getFullYear(), new Date(NOW).getMonth() - 1, 15));
    const sum = m => real.filter(s => s.date.startsWith(m)).reduce((a, s) => a + s.perGold, 0);
    const todo = real.filter(s => !s.recv);
    const src = s => s.source === 'raid' ? '<span class="sh-chip">공대 정산</span>' : '<span class="sh-chip">정산시트</span>';
    const state = s => s.est ? '<span class="sh-chip is-warn">예상</span>' : s.source === 'raid' ? (s.closed ? '<span class="sh-chip">종결</span>' : '<span class="sh-chip is-acc">진행</span>') : '<span class="sh-chip is-ok">확정</span>';
    const row = (s, right) => `<button type="button" class="sh-row" data-sh-go="mysettlement"><span class="sh-ico">${E(s.boss[0])}</span><span class="sh-main"><span class="sh-t">${E(s.boss)} ${src(s)}</span><span class="sh-s">${E(s.date)}</span></span><span class="sh-r">${right(s)}</span></button>`;
    const kpis = `<div class="sh-kpis"><div class="card sh-kpi"><span>이번 달 받은 몫</span><b>${won(sum(thisM))}</b><small>메소 · 예상 제외</small></div><div class="card sh-kpi"><span>지난달</span><b>${won(sum(lastM))}</b><small>메소</small></div><div class="card sh-kpi"><span>받을 정산</span><b>${todo.length}건</b><small>${won(todo.reduce((a, s) => a + s.perGold, 0))} 메소</small></div></div>`;
    return head('정산', '받을 정산과 이번 달 받은 몫을 보고, 새 정산시트를 엽니다.', acts) + kpis
      + `<div class="sh-grid">${card('받을 정산 <small>' + todo.length + '</small>', todo.map(s => row(s, x => `<b>${won(x.perGold)}</b><br><span class="sh-s">받음 표시는 내 정산내역에서</span>`)).join('') || '<div class="sh-empty">받을 정산이 없습니다.</div>', { more:['내 정산내역', 'mysettlement'] })}`
      + `${card('최근 정산', SETTLE.slice(0, 5).map(s => row(s, x => `${won(x.perGold)}<br>${state(x)}`)).join(''), { more:['전체', 'mysettlement'] })}${card('정산시트 쓰는 순서', steps, { span:1 })}</div>`;
  }

  // ── 강화·아이템 홈
  let POP = null;
  function itemsHome(){
    const tiles = [['inventory_2', '강화 시뮬', '주문서 · 리버스 · 타임리스를 확률 그대로', 'items'], ['search', '아이템 DB', '능력치 · 요구 조건 · 상점가', 'items'], ['star', '아이템 즐겨찾기', '자주 보는 아이템 모아 보기', 'items'], ['tune', '세팅 시뮬', '내 캐릭터 장비 · 스공 맞춰 보기', 'charset']]
      .map(([ic, t, d, p]) => `<button type="button" class="sh-tile" data-sh-go="${p}"><span class="material-icons" aria-hidden="true">${ic}</span><b>${E(t)}</b><small>${E(d)}</small></button>`).join('');
    const icon = c => { try { return typeof _itemIconURL === 'function' ? _itemIconURL(c) : ''; } catch (e) { return ''; } };
    const img = c => { const u = icon(c); return u ? `<img src="${E(u)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : ''; };
    let recent = []; try { recent = JSON.parse(localStorage.getItem('lz_item_recent') || '[]'); } catch (e) {}
    const nameOf = c => { const all = POP ? [...(POP.top || []), ...(POP.rise || [])] : []; const x = all.find(y => y.c === c); if (x) return x.n;
      try { if (typeof ITEM_DB !== 'undefined' && ITEM_DB) { const it = ITEM_DB.find ? ITEM_DB.find(y => y.code === c || y.id === c) : null; if (it) return it.name; } } catch (e) {} return '#' + c; };
    let demo = false;
    if (!recent.length && POP && POP.top) { recent = POP.top.slice(2, 8).map(x => x.c); demo = true; }   // 이 브라우저 기록이 없을 때만 예시
    const rc = recent.slice(0, 8).map(c => `<button type="button" class="sh-ichip" data-sh-item="${c}">${img(c)}<span>${E(nameOf(c))}</span></button>`).join('');
    const list = (arr, right) => (arr || []).slice(0, 10).map(x => `<button type="button" class="sh-row" data-sh-item="${x.c}"><span class="sh-rank">${arr.indexOf(x) + 1}</span><span class="sh-ico">${img(x.c)}</span><span class="sh-main"><span class="sh-t">${E(x.n)}</span></span><span class="sh-r">${right === 'top' ? (x.p == null ? '<span class="sh-up">NEW</span>' : x.p > x.r ? `<span class="sh-up">▲${x.p - x.r}</span>` : x.p < x.r ? `<span class="sh-down">▼${x.r - x.p}</span>` : '<span class="sh-down">–</span>') : x.new ? '<span class="sh-up">NEW</span>' : `<span class="sh-up">▲${x.up}</span>`}</span></button>`).join('');
    const basis = POP ? `<small>${E(POP.weekA)} 주 · 상세 조회 기준</small>` : '<small>불러오는 중</small>';
    const guides = [['완작 확률', '/guide/odds.html'], ['주문서 기대비용', '/guide/scroll.html'], ['직업별 무기 로드맵', '/guide/weapon.html'], ['리버스·타임리스 제작', '/guide/craft.html'], ['시간 조각 모으기', '/guide/piece.html']]
      .map(([t, u]) => `<a href="${u}">${E(t)}</a>`).join('');
    return head('강화·아이템', '아이템을 찾고 강화 확률을 시뮬레이션합니다. 위 검색 칸에서 아이템 이름으로 바로 찾을 수 있습니다.', [['강화 시뮬', 'items', 1, 'inventory_2']])
      + `<div class="sh-tiles">${tiles}</div>`
      + `<div class="sh-grid">${card('최근 본 아이템 <small>' + (demo ? '예시 · ' : '') + '이 브라우저에만</small>', rc ? `<div class="sh-chips">${rc}</div>` : '<div class="sh-empty">아직 본 아이템이 없습니다.</div>', { span:1 })}`
      + `${card('인기 아이템 ' + basis, POP ? list(POP.top, 'top') : '<div class="sh-empty">불러오는 중…</div>', { more:['강화 시뮬', 'items'] })}${card('급상승 ' + basis, POP ? list(POP.rise, 'rise') : '<div class="sh-empty">불러오는 중…</div>')}`
      + `${card('가이드', `<div class="sh-links">${guides}</div>`, { span:1 })}</div>`;
  }

  // ── 그리기 · 열기
  function sec(){
    let s = document.getElementById('page-svchome');
    if (!s){ const dash = document.getElementById('page-dashboard'); if (!dash) return null; s = document.createElement('div'); s.id = 'page-svchome'; s.className = 'page-section'; dash.parentElement.appendChild(s); }
    return s;
  }
  function paint(){
    const s = sec(); if (!s) return;
    const body = SVC === 'raid' ? raidHome() : SVC === 'settle' ? settleHome() : itemsHome();
    s.innerHTML = `<div class="sh-wrap" data-work>${body}<div class="sh-demo">시안 · ${SVC === 'items' ? '인기 · 급상승 = 실제 주간 집계 · 최근 본 아이템 = 이 브라우저' : '이름 · 숫자는 예시'}</div></div>`;
  }
  function open(k){
    if (k) SVC = k;
    const u = new URLSearchParams(location.search); u.set('svc', SVC); history.replaceState(null, '', '?' + u);
    paint();
    document.querySelectorAll('.page-section').forEach(p => p.classList.remove('active'));
    sec().classList.add('active'); scrollTo(0, 0);
    if (SVC === 'items' && !POP && typeof _itemPopJson === 'function') _itemPopJson().then(j => { POP = j || { top:[], rise:[] }; if (SVC === 'items') paint(); });
  }
  window.__shOpen = open;

  // ── 메뉴 B 에 「홈」 붙이기(inject_nav 는 고치지 않음 — 그린 뒤 덧칠) · 대메뉴 셋을 누르면 이 홈
  function patchNav(){
    const s = document.getElementById('page-svchome'), on = s && s.classList.contains('active'), nav = document.getElementById('pxNav');
    if (!on || !nav) return;
    const G = GROUP[SVC];
    nav.querySelectorAll('.nav-item').forEach(b => { const l = b.querySelector('.nav-label'); if (l && !b.classList.contains('px-pin')) b.classList.toggle('px-on', l.textContent === G.label); });
    const mt = nav.querySelector('.px-mtitle'); if (mt && mt.lastChild && mt.lastChild.nodeType === 3 && mt.lastChild.textContent !== G.label) mt.lastChild.textContent = G.label;
    const sub = document.querySelector('.px-sub');
    if (sub && (sub.hidden || !sub.querySelector('[data-sh-home="' + SVC + '"]'))){   // 메뉴가 다시 그리며 숨기면(표식은 남은 채) 다시 켠다
      sub.hidden = false;
      sub.innerHTML = `<a class="px-on" data-sh-home="${SVC}" href="javascript:void 0">홈</a>` + G.subs.map(([t, p]) => `<a data-sh-go="${p}" href="javascript:void 0">${E(t)}</a>`).join('')
        + `<span class="px-sep"></span><a href="/guide/"><span class="material-icons" style="font-size:18px">help_outline</span>가이드</a>`;
    }
  }
  setInterval(patchNav, 200);
  document.addEventListener('click', e => {
    const b = e.target.closest('#pxNav .nav-item');
    if (b && !b.classList.contains('px-pin')){ const l = b.querySelector('.nav-label'), k = l && Object.keys(GROUP).find(x => GROUP[x].label === l.textContent);
      if (k){ e.preventDefault(); e.stopImmediatePropagation(); open(k); return; } }
    const g = e.target.closest('[data-sh-go]'); if (g){ e.preventDefault(); e.stopImmediatePropagation(); go(g.dataset.shGo); return; }
    const h = e.target.closest('[data-sh-home]'); if (h){ e.preventDefault(); e.stopImmediatePropagation(); open(h.dataset.shHome); return; }
    const it = e.target.closest('[data-sh-item]'); if (it){ e.preventDefault(); location.hash = '#item/' + it.dataset.shItem; return; }
    if (e.target.closest('[data-sh-login]')){ e.preventDefault(); toast('시안 — 로그인은 실제 앱에서'); }
  }, true);

  // 앱이 첫 화면을 다 그린 뒤 연다(랜딩 · 해시 처리 뒤)
  const ready = () => typeof showPage === 'function' && document.getElementById('page-dashboard') && document.getElementById('pxNav');
  let n = 0; const t = setInterval(() => { if (ready() || ++n > 60){ clearInterval(t); setTimeout(() => open(), 400); } }, 150);
})();
