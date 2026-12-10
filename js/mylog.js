// js/mylog.js — 마이로그(My MapleLog) M0 · 화면 #me · #me/chars · #me/raids · #me/ledger (2026-12-01)
//   제품 설계 _dev/기획/MyMapleLog_제품설계_20261130.md · 기술 설계 _dev/설계/MyMapleLog_기술설계_20261130.md · KRDS §3-58
//   ★ Firestore 읽기 · 쓰기 0 — 앱이 이미 메모리에 올려 둔 것만 쓴다(allRaids · allCharacters · allMySettlements · _myCharsData · _tbItems() · _hmTodayModel 의 구역 상태).
//   ★ 정산 수익은 저장하지 않고 그때그때 센다. 받음 판정 = app.js _msRecvDone 한 곳 · 숨김 · 휴지통 = filterVisibleSettlements · 예상(est)은 합계 밖(내 정산내역과 같은 식).
//   ★ 본인 것만 — 구역 상태(_hmSrc)가 지금 uid 로 채워졌을 때만 그린다. 계정이 바뀌거나 로그아웃하면 걷는다.
//   지출 · 순수익 · 보스 입장 수는 M1 · M2(저장이 생긴 뒤) — 지금은 칸 자체를 내지 않는다.
//   app.js 전역은 함수 안에서만 읽는다(trade.js · sheet.js 와 같은 규약).
(function(){
  'use strict';
  const PERIODS = [['m','이번 달'], ['pm','지난 달'], ['w','최근 7일']];
  const TABS = [['', '대시보드'], ['chars', '캐릭터'], ['raids', '공대'], ['ledger', '정산']];
  const MONTHS = 6, RECENT = 10;
  const st = { period: 'm', last: '', uid: '', t: 0 };

  const E = s => _esc(s == null ? '' : s);
  const num = n => '<b>' + E(n) + '</b>';
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const icon = n => '<span class="material-icons" aria-hidden="true">' + n + '</span>';
  const gold = g => g > 0 ? _hmTdFmtGold(g) : '0메소';
  const norm = s => String(s || '').trim();
  const active = () => { const p = document.getElementById('page-me'); return !!(p && p.classList.contains('active')); };
  const tabOf = () => { const m = (location.hash || '').match(/^#me\/([a-z]+)/); return m && TABS.some(t => t[0] === m[1]) ? m[1] : ''; };

  // ── 셈(DOM 0 · 저장 0) — 회귀가 window.__mylog.model 로 부른다 ──
  function range(key, now){
    const d = new Date(now);
    if(key === 'w') return [ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 6)), ymd(d)];
    if(key === 'pm') return [ymd(new Date(d.getFullYear(), d.getMonth() - 1, 1)), ymd(new Date(d.getFullYear(), d.getMonth(), 0))];
    return [ymd(new Date(d.getFullYear(), d.getMonth(), 1)), ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
  }
  // 내 정산 줄 — 상태 셋: est(예상) · recv(받음) · wait(미수령)
  function settleRows(list, uid, did){
    return filterVisibleSettlements(list || []).filter(s => s.source === 'quick' || (s.participants || []).some(p => _matchesMe(p, uid, did))).map(s => {   // [2026-12-03] 안전장치 — 위에서 이미 내 것만 받지만 내 참여 줄이 없는 정산은 여기서도 그리지 않는다(내 퀵 시트만 예외 — 내 경로)
      const me = (s.participants || []).find(p => _matchesMe(p, uid, did));
      const g = Number(me && me.perGold) || 0;
      return { id: s.id, date: s.date || '', boss: s.boss || '정산', who: (me && me.name) || '', source: s.source, gold: g, st: s.est ? 'est' : (_msRecvDone(s) || g <= 0) ? 'recv' : 'wait' };
    });
  }
  function settleSum(rows){
    const o = { confirmed: 0, received: 0, unpaid: 0, est: 0, n: 0, unpaidN: 0, estN: 0 };
    rows.forEach(r => {
      if(r.st === 'est'){ o.est += r.gold; o.estN++; return; }
      o.confirmed += r.gold; o.n++;
      if(r.st === 'recv') o.received += r.gold; else { o.unpaid += r.gold; o.unpaidN++; }
    });
    return o;
  }
  function months(rows, now){
    const d = new Date(now), out = [];
    for(let i = 0; i < MONTHS; i++){
      const m = new Date(d.getFullYear(), d.getMonth() - i, 1), key = m.getFullYear() + '-' + pad(m.getMonth() + 1);
      out.push(Object.assign({ key }, settleSum(rows.filter(r => r.date.slice(0, 7) === key))));
    }
    return out;
  }
  function raidRows(uid){
    return Array.from(_mrGetMyRaidIds()).map(id => {
      const r = allRaids.find(x => x && x.id === id); if(!r) return null;      // 지워진 공대(캐릭터만 남음)
      const ns = _raidNextSpawn(r), g = _ghNextSpawn(r), rc = _raidRoleCache[uid + '_' + id];
      const role = r.ownerUid === uid || (rc && rc.role === 'guild_master') ? '공대장' : (rc && rc.role === 'vice_guild_master') ? '부공대장' : '';   // 캐시는 공대 화면에서 읽은 것만 — 새로 읽지 않는다
      return { id, name: r.name || '공대', boss: r.boss || '', memo: norm(r.clearTime), role, at: ns.at || 0, when: g.when, remain: g.remain, go: !!ns.at && (ns.stale || ns.at <= Date.now()),
        chars: allCharacters.filter(c => c.raidId === id && _charIsMine(c, uid)).map(c => c.name).filter(Boolean) };
    }).filter(Boolean).sort((a, b) => ((b.go ? 1 : 0) - (a.go ? 1 : 0)) || ((a.at || Infinity) - (b.at || Infinity)) || a.name.localeCompare(b.name));
  }
  // 내 보스 — 입장 기록이 있는 줄만. 셈은 _tbCalc 그대로
  function bossRows(){
    return _tbItems().filter(b => b.type === 'daily' ? b.used > 0 : !!(b.ends || b.killedAt)).map(b => {
      const c = _tbCalc(b), go = c.s === 'ready' || c.s === 'wopen' || c.s === 'wsure' || c.s === 'open';
      const val = b.type === 'daily' ? b.used + ' / ' + b.perDay + '회' : c.s === 'ready' ? '입장 가능' : c.s === 'wopen' ? '젠 시간대' : c.s === 'wsure' ? '젠 지남' : c.s === 'pre' ? _hmTdDayAt(c.open, Date.now()) : _hmTdDayAt(c.at, Date.now());
      return { key: b.key, name: b.name, char: b.char || '', val, go: go && b.type !== 'daily', at: c.at || c.open || 0 };
    }).sort((a, b) => ((b.go ? 1 : 0) - (a.go ? 1 : 0)) || (a.at - b.at) || a.name.localeCompare(b.name));
  }
  function model(now){
    const uid = currentUser && currentUser.uid;
    if(!uid) return { show: false };
    const prof = currentProfile;
    if(!prof || prof.id !== uid) return { show: true, uid, ready: false };
    const S = k => _hmTdSrcState(_hmSrc, k, uid);
    const sRaids = _hmTdWorst(S('raids'), S('chars')), sSettle = S('settle'), sBoss = S('boss');
    const rows = sSettle === 'ok' ? settleRows(allMySettlements, uid, prof.discordId || null) : [];
    const rg = range(st.period, now);
    const raids = sRaids === 'ok' ? raidRows(uid) : [], boss = sBoss === 'ok' ? bossRows() : [];
    const chars = (window._myCharsData || []).filter(c => c && c.name && !c.demo).map((c, i) => ({ name: c.name, cls: c.cls || '', level: Number(c.level) || 0, goal: Number(c.goalLv) || 0, main: i === 0, memo: norm(c.memo),
      cid: /^c_[a-z0-9]{8}$/.test(c.cid || '') ? c.cid : '', atk: Number(c.skillAtk) || 0, atkSrc: c.atkSrc && typeof c.atkSrc === 'object' && c.atkSrc.by === 'charset' && c.atkSrc.v === Number(c.skillAtk) ? c.atkSrc : null,
      art: JOB_ART[c.cls] ? _mcArtURL(JOB_ART[c.cls]) : '',
      raids: raids.filter(r => r.chars.indexOf(c.name) >= 0).map(r => r.name), boss: boss.filter(b => b.char === c.name) }));
    return { show: true, uid, ready: true, range: rg, s: { raids: sRaids, settle: sSettle, boss: sBoss },
      rows, all: settleSum(rows), per: settleSum(rows.filter(r => r.date >= rg[0] && r.date <= rg[1])), months: months(rows, now), raids, boss, chars };
  }

  // ── 그리기 ──
  const note = t => '<p class="ml-note">' + E(t) + '</p>';
  const stateNote = (s, what) => note(s === 'error' ? what + ' 불러오지 못했습니다. 새로고침해 주세요.' : what + ' 불러오는 중…');
  const go = (page, label) => '<a class="btn-link" href="#' + page + '" onclick="return lzHubGo(event,\'' + page + '\')">' + E(label) + ' →</a>';
  const tabGo = (t, label) => '<a class="btn-link" href="#me' + (t ? '/' + t : '') + '">' + E(label) + ' →</a>';
  const card = (key, title, body, more) => '<section class="card ml-card" data-ml="' + key + '"><div class="ml-card-h"><h2>' + E(title) + '</h2>' + (more || '') + '</div>' + body + '</section>';
  const li = (o) => {
    const src = o.boss ? _hmTdImg(o.boss) : '';
    const lead = '<span class="ml-ico">' + (src ? '<img src="' + E(src) + '" alt="">' : icon(o.ic || 'chevron_right')) + '</span>';
    const inner = lead + '<span class="ml-nm">' + E(o.nm) + '<small>' + E(o.sub || '') + '</small></span>' + (o.chip || '') + '<span class="ml-val' + (o.go ? ' is-go' : '') + '">' + E(o.val || '') + '</span>';
    return '<li>' + (o.href ? '<a class="ml-row" href="' + E(o.href) + '">' + inner + '</a>' : '<div class="ml-row">' + inner + '</div>') + '</li>';
  };
  const CHIP = { recv: ['is-ok', '받음'], wait: ['is-wait', '미수령'], est: ['', '예상'] };
  const chip = k => '<span class="ml-st ' + CHIP[k][0] + '"><span class="nb-chip">' + CHIP[k][1] + '</span></span>';
  const role = r => r ? '<span class="ml-st is-info"><span class="nb-chip">' + r + '</span></span>' : '';
  const md = s => { const p = String(s || '').split('-'); return p.length === 3 ? (+p[1]) + '/' + (+p[2]) : ''; };
  const rowHref = r => r.source === 'quick' || r.source === 'recv' ? '#settlement/' + encodeURIComponent(r.id) : '';   // 옛 공대 정산은 시트 주소가 없다
  const settleLi = r => li({ boss: r.boss, ic: 'payments', nm: r.boss, sub: [md(r.date), r.who].filter(Boolean).join(' · '), chip: chip(r.st), val: gold(r.gold), href: rowHref(r) });
  const kpi = (l, v, s) => '<div class="card-stat ml-kpi"><div class="ml-kpi-l">' + E(l) + '</div><div class="ml-kpi-v">' + E(v) + '</div><div class="ml-kpi-s">' + E(s) + '</div></div>';
  const kpis4 = (m, o, label) => '<div class="ml-kpis" data-ml="kpi">' +
    kpi(label + '받은 금액', gold(o.received), '확정 ' + o.n + '건') + kpi(label + '확정 수익', gold(o.confirmed), '받은 금액 + 미수령') +
    kpi('미수령', gold(m.all.unpaid), m.all.unpaidN + '건 · 전체 기간') + kpi('예상', gold(m.all.est), m.all.estN + '건 · 합계에 넣지 않습니다') + '</div>';
  const seg = () => '<div class="ml-seg" role="group" aria-label="기간">' + PERIODS.map(p => '<button type="button" data-ml-p="' + p[0] + '" aria-pressed="' + (st.period === p[0]) + '">' + p[1] + '</button>').join('') + '</div>';
  const list = (rows, empty) => rows.length ? '<ul class="ml-list">' + rows.join('') + '</ul>' : note(empty);
  const raidLi = r => li({ boss: r.boss, ic: 'groups', nm: r.name, sub: [r.boss, r.chars.join(', ')].filter(Boolean).join(' · '), chip: role(r.role), val: r.go ? '입장 가능' : r.at ? r.when : '일정 미정', go: r.go, href: '#raids/' + encodeURIComponent(r.id) + '/overview' });
  const bossLi = b => li({ boss: b.name, ic: 'timer', nm: b.name, sub: b.char || '공용 줄', val: b.val, go: b.go });
  const charPic = c => '<span class="ml-pic">' + (c.art ? '<img src="' + E(c.art) + '" alt="">' : icon('person')) + '</span>';

  function dash(m){
    const unpaid = m.rows.filter(r => r.st === 'wait').slice(0, 3), ready = m.boss.filter(b => b.go).slice(0, 4), next = m.raids.filter(r => r.at).slice(0, 3);
    const k = m.s.settle === 'ok' ? kpis4(m, m.per, '') : stateNote(m.s.settle, '정산을');
    const todo =
      '<h3>' + '공대 · 다음 원정' + '</h3>' + (m.s.raids === 'ok' ? list(next.map(raidLi), m.raids.length ? '입장 시각이 등록된 공대가 없습니다.' : '참여 중인 공대가 없습니다.') : stateNote(m.s.raids, '공대를')) +
      '<h3>지금 들어갈 수 있는 보스</h3>' + (m.s.boss === 'ok' ? list(ready.map(bossLi), m.boss.length ? '지금 들어갈 수 있는 보스가 없습니다.' : '입장 기록이 있는 보스가 없습니다.') : stateNote(m.s.boss, '내 보스를')) +
      '<h3>아직 못 받은 정산</h3>' + (m.s.settle === 'ok' ? list(unpaid.map(settleLi), '아직 못 받은 정산이 없습니다.') : stateNote(m.s.settle, '정산을'));
    const recent = m.s.settle === 'ok' ? list(m.rows.slice(0, 6).map(settleLi), '정산 기록이 없습니다.') : stateNote(m.s.settle, '정산을');
    const raids = m.s.raids === 'ok' ? list(m.raids.slice(0, 5).map(raidLi), '참여 중인 공대가 없습니다.') : stateNote(m.s.raids, '공대를');
    const chars = m.chars.length ? '<div class="ml-chips">' + m.chars.slice(0, 8).map(c => '<div class="ml-cmini' + (c.main ? ' is-main' : '') + '">' + charPic(c) + '<span class="ml-nm">' + E(c.name) + '<small>' + E(c.cls + (c.level ? ' · Lv ' + c.level : '')) + '</small></span></div>').join('') + '</div>' : note('등록한 캐릭터가 없습니다.');
    return '<div class="ml-ctl">' + seg() + '<span class="ml-note">' + E(m.range[0].replace(/-/g, '.') + ' ~ ' + m.range[1].replace(/-/g, '.')) + ' · 정산 시트 날짜 기준</span></div>' + k +
      '<div class="ml-grid"><div class="ml-col">' + card('recent', '최근 정산', recent, tabGo('ledger', '정산 보기')) + card('raids', '내 공대', raids, tabGo('raids', '공대 보기')) + '</div>' +
      '<div class="ml-col">' + card('todo', '오늘 할 일', todo, go('todayboss', '내 보스')) + '</div></div>' + card('chars', '캐릭터', chars, tabGo('chars', '캐릭터 보기'));
  }
  // [2026-12-08 세팅 시뮬 연결] 카드 「스펙」 칸 — 왼쪽 등록 스공(직접 입력 · 또는 세팅 시뮬 반영) · 오른쪽 세팅 계산(세팅 시뮬이 이 브라우저에 남긴 요약 'lz-charset-v1-card' · 읽기만)
  //   계산 등급 A = 보통 숫자 · B/C = 점선 밑줄 + 「참고값」 · D = 숫자 없음(세팅 시뮬 화면과 같은 규칙) · 세팅이 없으면 안내 한 줄
  const GRADE_NM = { A: '화면 검증', B: '확정 아님', C: '미검증', D: '지원 안 함' };
  function csCards(){ return typeof _csCardsRead === 'function' ? _csCardsRead() : {}; }   // 저장소 읽기는 app.js(mylog.js 는 호출 글자 0 — regress_mylog_gate S)
  function specHTML(c, cards){
    const s = c.cid ? cards[c.cid] : null, n = v => Number(v).toLocaleString('en-US');
    const g = s && GRADE_NM[s.grade] ? s.grade : 'D', ref = g === 'B' || g === 'C';
    const reg = '<div><span class="ml-spec-l">등록 스공</span>' + (c.atk ? '<b>' + n(c.atk) + '</b><small>' + (c.atkSrc ? '세팅 시뮬 반영 · ' + E(c.atkSrc.preset || '') : '직접 입력') + '</small>' : '<b>없음</b><small>공대 모집에 안 보여요</small>') + '</div>';
    const calc = s ? '<div><span class="ml-spec-l">세팅 계산 · ' + E(s.preset || '세팅') + '</span>' +
        (s.max !== null && s.min !== null ? '<b' + (ref ? ' class="is-ref"' : '') + '>' + n(s.min) + ' ~ ' + n(s.max) + '</b>' : '<b>계산 안 함</b>') +
        '<small><span class="nb-chip ml-spec-g is-' + g.toLowerCase() + '">' + g + ' · ' + GRADE_NM[g] + '</span>' + (ref && s.max !== null ? ' 참고값' : '') + (c.atk && s.max !== null && g !== 'D' ? ' · ' + (s.max === c.atk ? '등록과 같음' : (s.max > c.atk ? '▲ ' : '▼ ') + n(Math.abs(s.max - c.atk))) : '') + '</small></div>'
      : '<div><span class="ml-spec-l">세팅 계산</span><small>아직 세팅이 없어요 — 장비 · 버프를 넣으면 예상 스공을 계산해요</small></div>';
    return '<div class="ml-spec">' + reg + calc + '</div><div class="ml-spec-act"><a class="btn btn-fill btn-sm" href="#charset' + (c.cid ? '?cid=' + c.cid : '') + '">' + icon('tune') + '세팅 시뮬</a>' + (s ? '<span class="ml-note">세팅 ' + (Number(s.n) || 1) + '개</span>' : '') + '</div>';
  }
  function charsTab(m){
    if(!m.chars.length) return card('chars', '캐릭터', note('등록한 캐릭터가 없습니다. 캐릭터를 등록하면 소속 공대와 보스 상태가 여기에 모입니다.'), go('mychar', '캐릭터 등록'));
    const cards = csCards();
    const one = c => {
      const pct = c.goal > 0 ? Math.min(100, Math.round(c.level / c.goal * 100)) : 0;
      return '<article class="card ml-char' + (c.main ? ' is-main' : '') + '"><div class="ml-char-h">' + charPic(c) + '<span class="ml-nm">' + E(c.name) + '<small>' + E(c.cls + (c.level ? ' · Lv ' + c.level : '')) + '</small></span>' + (c.main ? role('대표') : '') + '</div>' +
        (c.goal ? '<div class="ml-goal"><span class="ml-track" role="progressbar" aria-label="목표 레벨까지" aria-valuemin="0" aria-valuemax="' + c.goal + '" aria-valuenow="' + Math.min(c.level, c.goal) + '"><i style="width:' + pct + '%"></i></span><small>목표 Lv ' + c.goal + (c.level >= c.goal ? ' 달성' : '') + '</small></div>' : '') +
        specHTML(c, cards) + (c.memo ? note(c.memo) : '') +
        '<h3>소속 공대</h3>' + (m.s.raids === 'ok' ? note(c.raids.join(' · ') || '없음') : stateNote(m.s.raids, '공대를')) +
        '<h3>보스</h3>' + (m.s.boss === 'ok' ? list(c.boss.map(bossLi), '이 캐릭터로 기록한 보스가 없습니다.') : stateNote(m.s.boss, '내 보스를')) + '</article>';
    };
    return '<div class="ml-ctl"><span class="ml-note">' + m.chars.length + '명 · 공대 명단과는 이름으로 이어집니다</span>' + go('mychar', '캐릭터 등록 · 수정') + '</div><div class="ml-chars">' + m.chars.map(one).join('') + '</div>';
  }
  function raidsTab(m){
    if(m.s.raids !== 'ok') return card('raids', '내 공대', stateNote(m.s.raids, '공대를'));
    return card('raids', '내 공대', list(m.raids.map(raidLi), '참여 중인 공대가 없습니다.'), m.raids.length ? go('myraids-v2', '내 공대 관리') : go('guild', '공대 찾기')) +
      card('boss', '내 보스', m.s.boss === 'ok' ? list(m.boss.map(bossLi), '입장 기록이 있는 보스가 없습니다.') : stateNote(m.s.boss, '내 보스를'), go('todayboss', '내 보스'));
  }
  function ledgerTab(m){
    if(m.s.settle !== 'ok') return card('ledger', '정산', stateNote(m.s.settle, '정산을'));
    const tb = m.months.map(x => '<tr><td>' + E(x.key.replace('-', '.')) + '</td><td class="r">' + x.n + '건</td><td class="r">' + E(gold(x.confirmed)) + '</td><td class="r">' + E(gold(x.received)) + '</td><td class="r">' + E(gold(x.unpaid)) + '</td></tr>').join('');
    return kpis4(m, m.all, '누적 ') +
      card('months', '월별 정산', '<div class="ml-tbl"><table><thead><tr><th>달</th><th class="r">확정</th><th class="r">확정 수익</th><th class="r">받은 금액</th><th class="r">미수령</th></tr></thead><tbody>' + tb + '</tbody></table></div>') +
      card('recent', '최근 정산', list(m.rows.slice(0, RECENT).map(settleLi), '정산 기록이 없습니다.'), go('mysettlement', '내 정산내역 전체'));
  }
  function html(m){
    const t = tabOf();
    const head = '<div class="top-bar"><div><h1 class="page-title">마이로그</h1><p class="page-desc">내 캐릭터 · 공대 · 정산을 한곳에서 봅니다 · 나만 보입니다</p></div></div>' +
      '<nav class="rd-tabs" aria-label="마이로그">' + TABS.map(x => '<a class="rd-tab' + (x[0] === t ? ' active' : '') + '"' + (x[0] === t ? ' aria-current="page"' : '') + ' href="#me' + (x[0] ? '/' + x[0] : '') + '">' + x[1] + '</a>').join('') + '</nav>';
    if(!m.ready) return head + note('불러오는 중…');
    return head + '<div class="ml-body" data-ml-tab="' + (t || 'dash') + '">' + (t === 'chars' ? charsTab(m) : t === 'raids' ? raidsTab(m) : t === 'ledger' ? ledgerTab(m) : dash(m)) + '</div>';
  }
  function clear(root){ root.innerHTML = ''; st.last = ''; st.uid = ''; }
  function render(){
    const root = document.querySelector('#page-me [data-ml-root]'); if(!root) return;
    const uid = currentUser && currentUser.uid;
    if(st.uid && st.uid !== uid) clear(root);                                  // 계정이 바뀜 · 로그아웃 — 숨은 화면의 앞 계정 값도 걷는다
    if(!active()) return;
    const m = model(Date.now());
    if(!m.show){ clear(root); return; }
    const h = html(m);
    if(h !== st.last){                                                          // 같은 글이면 다시 넣지 않는다(초점 · 1분 틱)
      const f = document.activeElement, p = f && root.contains(f) && f.getAttribute('data-ml-p');
      root.innerHTML = h; st.last = h;
      if(p){ const b = root.querySelector('[data-ml-p="' + p + '"]'); if(b) b.focus(); }
    }
    st.uid = m.uid;
  }
  function soon(){ if(st.t) return; st.t = setTimeout(() => { st.t = 0; try{ render(); }catch(e){ console.error('[mylog]', e); } }, 0); }

  function enter(){
    if(!/^#me(\/|$)/.test(location.hash || '')){ try{ history.replaceState(history.state, '', location.pathname + location.search + '#me'); }catch(_){} }
    render();
  }
  function exit(){   // 다른 화면으로 가면 #me… 를 걷는다(프로필 _pfExit 와 같은 이유)
    if(/^#me(\/|$)/.test(location.hash || '')){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(_){} }
  }
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('#page-me [data-ml-p]'); if(!b) return;
    st.period = b.getAttribute('data-ml-p'); render();
  });
  ['lz:auth', 'lz:settlements', 'lz:mysrc'].forEach(n => window.addEventListener(n, soon));
  setInterval(() => { if(!document.hidden && active()) soon(); }, 60000);       // 남은 시간 · 「입장 가능」
  window.__mylog = { model, settleRows, settleSum, months, range };             // 시험이 화면과 대조하는 자리
  (window._lzPages = window._lzPages || {}).me = { enter, exit };
})();
