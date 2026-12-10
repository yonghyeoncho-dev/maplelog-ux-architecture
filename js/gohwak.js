/* gohwak.js — 고확 실시간 (버닝 월드) 모듈 / 로그지지 1순위 기능
 * 컬럼: 시간(MM.DD HH:MM) · 닉네임(클릭=닉검색) · 채널칩(CHxx, 초록) · 내용
 * 인기검색어 = 사용자가 실제 검색한 키워드(searchTrends 컬렉션 집계).
 * 연결상태 = 캡처 하트비트(meta/gohwak_status). 캡처 멈추면 잠시 뒤 '연결 끊김'.
 * 제목 상태 3단계(점 색 + 텍스트):
 *   on(빨강) 고확 실시간 / connecting(노랑) 고확 연결 중… / off(회색) 고확 연결 끊김
 *   끊기면 자동 재시도(off → 잠시 후 connecting → 복구 시 on). 제목 클릭=즉시 재시도.
 * 데이터 소스: USE_LIVE 스위치 (false=더미 데모 / true=Firestore 실시간 구독).
 *   ※ 캡처가 gohwak 컬렉션에 실제로 쓰는 것을 콘솔에서 확인한 뒤 true로 바꿔 hosting 재배포.
 */
(function(){
  'use strict';

  // 아이템명 [...] 강조 스타일 1회 주입(별도 CSS 파일 안 건드리고 gohwak.js 단독 적용).
  //   거래 아이템명을 골드색으로 — 일반 글과 시각적으로 구분(요청 A안). 라이트/다크 모두 가독.
  (function injectItemStyle(){
    if(document.getElementById('gh-item-style')) return;
    var st = document.createElement('style');
    st.id = 'gh-item-style';
    st.textContent = '.gh-msg .gh-item{color:#f0b429 !important;font-weight:600;}'
      // [2026-12-04] 링크가 된 아이템 강조(a.gh-item) · 칭호(.gh-ttl) · 날짜-시각 간격 — 색은 기존 토큰만
      + '.gh-msg a.gh-item{text-decoration:none}.gh-msg a.gh-item:hover{text-decoration:underline}'
      + '.gh-nk{display:flex;align-items:center;gap:8px;flex-shrink:0;width:236px}'
      + '.gh-nk .gh-nick{width:96px}'
      + '.gh-ttl{max-width:132px;min-width:0;flex:0 1 auto;font-size:var(--text-2xs);font-weight:600;color:var(--text-sub);border:var(--border-thin) solid var(--border);border-radius:var(--radius-pill);padding:2px 8px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.gh-ttl:empty{display:none}'
      + '#page-dashboard .gh-t-date{margin-right:6px}'
      + '#page-dashboard .gh-ch{min-width:52px;text-align:center;box-sizing:border-box}'
      + '.gh-msg{overflow-wrap:anywhere}'
      + '@media (min-width:761px){#page-dashboard .gh-t{width:96px}}'
      + '@media (max-width:760px){'
      +   '#page-dashboard .gh-feed{overflow-x:visible}#page-dashboard .gh-track{width:auto;min-width:0}'
      +   '#page-dashboard .gh-row{flex-wrap:wrap;gap:6px 8px;align-items:flex-start}'
      +   '#page-dashboard .gh-fixed{position:static;flex:1 1 100%;min-width:0;padding-right:0;background:transparent}'
      +   '.gh-nk{flex:1 1 auto;min-width:0;width:auto}#page-dashboard .gh-nick{width:auto;max-width:48%}.gh-ttl{flex:0 1 auto}'
      +   '#page-dashboard .gh-msg{flex:1 1 100%;min-width:0;white-space:normal;overflow:visible;text-overflow:clip}'
      + '}'
      // 공급 상태 줄 · 마지막 확인 정보
      + '.gh-sup{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-6);padding:var(--space-8) var(--space-16);font-size:var(--text-xs);color:var(--text-sub);border-bottom:var(--border-thin) solid var(--border)}'
      + '.gh-sup.is-delay{border-left:3px solid var(--color-warn)}.gh-sup.is-dead{border-left:3px solid var(--color-danger);color:var(--text)}'
      + '.gh-feed.gh-stale{opacity:.55}.gh-feed.gh-stale .gh-row{animation:none}'
      + '.gh-empty b{color:var(--text)}.gh-empty .gh-empty-sub{margin-top:var(--space-6);font-size:var(--text-xs)}';
    (document.head || document.documentElement).appendChild(st);
  })();

  // 고확 휴면 스위치 — 서버 PC(수집 js+py) 미가동 상태라 클라이언트도 정지.
  // 재가동 절차: ① 서버 PC 수집 스크립트 기동 ② meta/gohwak_status 하트비트 확인
  //             ③ 아래 GH_DORMANT 를 false 로 (버닝월드 통합 시점 예정)
  var GH_DORMANT = true;

  // ★ 실데이터 전환 스위치 — 캡처 쓰기 확인 후 true 로 변경하고 hosting 재배포
  var USE_LIVE = true;

  var SAMPLES = [
    {type:'gohwak', ch:'CH64', nick:'나워라구',   msg:'버닝 검밑솔 8인 공대 모집 정산 로그지지'},
    {type:'item',   ch:'CH80', nick:'봉쌤',       item:'쟁반우산', msg:'[쟁반우산] 팝니다 1.5억 / 흥정X 디코ㄱ'},
    {type:'gohwak', ch:'CH7', nick:'키키그라도', msg:'개미굴 파티 자리 1자리 구함 디코ㄱ'},
    {type:'item',   ch:'CH52', nick:'쌀없어요',   item:'이프리트의 정수', msg:'[이프리트의 정수] 삽니다 시세문의 받아요'},
    {type:'gohwak', ch:'CH88', nick:'은비님',     msg:'요람 완파 듀오 같이 도실 분'},
    {type:'item',   ch:'CH31', nick:'도마뱀붙이', item:'타임리프 30', msg:'[타임리프 30] 팝니다 2/1/2/1/30/20 3상승'},
    {type:'item',   ch:'CH95', nick:'검은수염',   item:'흑마법사의 망토', msg:'[흑마법사의 망토] +8 이상 삽니다'},
    {type:'gohwak', ch:'CH12', nick:'마늘맨',     msg:'혼테일 정공 수비 70+ 허밋 구함'},
    {type:'gohwak', ch:'CH73', nick:'파란곰',     msg:'201호 클린자리 팝니다 가격쪽지'},
    {type:'gohwak', ch:'CH40', nick:'율그너스',   msg:'자쿰 헬름 공10이상 구해요 풀매'},
    {type:'gohwak', ch:'CH3', nick:'초코송이',   msg:'데비존 파퀘 막자리 1명 디코ㄱ'},
    {type:'item',   ch:'CH66', nick:'바람의검',   item:'스틸하트', msg:'[스틸하트] 팝니다 공45 채팅주세요'},
    {type:'gohwak', ch:'CH21', nick:'느림보',     msg:'루디 파퀘 완파 4명 구함 지금ㄱ'},
    {type:'item',   ch:'CH58', nick:'민트초코',   item:'분혈', msg:'[분혈] 5장 삽니다 장당 시세ㄱ'},
    {type:'item',   ch:'CH9', nick:'사이다',     item:'메이플 효도르', msg:'[메이플 효도르] 팝니다 쪽지환영'},
    {type:'gohwak', ch:'CH77', nick:'밤하늘',     msg:'단풍 듀오 사냥 같이 하실 법사 구함'},
    {type:'item',   ch:'CH45', nick:'고래밥',     item:'파풀라투스 큐브 조각', msg:'[파풀라투스 큐브 조각] 삽니다 개당'},
    {type:'item',   ch:'CH18', nick:'노을',       item:'빨간 망토', msg:'[빨간 망토] +7 팝니다 가격제시'}
  ];

  var MAX = 15;
  var feedEl, queryEl, goEl, clearEl, trendEl, titleEl, titleTextEl, liveEl;
  var items = [];
  var filterText = '', filterMode = 'content';
  var timer = null, seq = 0, started = false;
  var status = 'on';
  var retryTimer = null, retryWait = 3000;
  var live = false;       // 런타임 모드: true=Firestore 구독 / false=더미
  var unsub = null;        // 피드 onSnapshot 해제 핸들
  var hbUnsub = null;      // 캡처 하트비트 구독 해제
  var trendUnsub = null;   // 인기 검색어 구독 해제
  var lastBeat = 0;        // 마지막 하트비트 수신 시각(로컬 ms)
  var hbTimer = null;      // 하트비트 신선도 체크 타이머
  var trendTerms = [];     // 사람들이 검색한 인기 키워드 top
  var lastRecorded = '';   // 직전 기록한 검색어(연속 중복 방지)
  var world = 'bonworld', loaded = false, hbDoc = undefined, supEl = null;
  var DELAY_MS = 30000;   // 월드는 본섭 하나(2026-12-05 버닝 종료) — 질의는 world == 'bonworld' 고정 · 채널 번호로 월드를 정하지 않는다
  var HB_TIMEOUT = 20000;  // 이 시간(ms) 넘게 하트비트 없으면 '연결 끊김'

  function pad(n){ return n < 10 ? '0'+n : ''+n; }
  function hm(d){ return pad(d.getHours())+':'+pad(d.getMinutes()); }
  // 06.23 23:04 형식 (월.일 시:분) — 화면 타임 컬럼용
  function mdhm(d){ return pad(d.getMonth()+1)+'.'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes()); }
  function nowHM(){ return mdhm(new Date()); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  // 시간 셀 — "06.25 13:24"를 날짜(gh-t-date)/시각(gh-t-time)으로 분리.
  //   모바일에선 styles.css가 날짜를 숨겨 시각만 보이게 한다. PC는 둘 다 노출.
  //   공백이 없으면(예외) 통째로 시각 취급.
  function timeCell(t){
    var s = String(t || '');
    var sp = s.indexOf(' ');
    var date = sp > -1 ? s.slice(0, sp) : '';
    var time = sp > -1 ? s.slice(sp + 1) : s;
    return '<span class="gh-t">'
      +   (date ? '<span class="gh-t-date">'+esc(date)+'</span>' : '')
      +   '<span class="gh-t-time">'+esc(time)+'</span>'
      + '</span>';
  }

  // 내용 렌더 — 아이템명 [...] 부분만 골드색으로 강조(거래 아이템이 한눈에 보이게).
  //   먼저 esc로 escape한 '안전한' 문자열에서 [ ] 구간만 <span>으로 감싼다(XSS 안전).
  //   대괄호는 esc 후에도 그대로(< > 만 변환되므로) [ ]가 보존됨.
  //   [2026-12-04] itemId 가 있고 아이템 DB 에 있으면 첫 [..] 만 #item/<코드> 링크로(없으면 강조만 · DB 가 아직 안 실렸으면 링크 안 냄).
  //   DB 는 앱이 늦게 싣는다(신호 없음) — 1초 타이머가 개수 변화를 보고 목록을 다시 그린다(dbSeen).
  var dbCodes = null, dbN = -1, dbSeen = 0;
  function dbLists(){
    var a = [];
    try { if(typeof ITEM_DB_INLINE !== 'undefined') a.push(ITEM_DB_INLINE); } catch(e){}
    try { if(typeof ITEM_DB_EXT !== 'undefined') a.push(ITEM_DB_EXT); } catch(e){}
    try { if(typeof ITEM_DB_CUSTOM !== 'undefined') a.push(ITEM_DB_CUSTOM); } catch(e){}
    return a;
  }
  function dbCount(){ var n = 0; dbLists().forEach(function(x){ n += x.length; }); return n; }
  function inItemDb(code){
    var a = dbLists();
    var n = 0; a.forEach(function(x){ n += x.length; });
    if(!n) return false;
    if(!dbCodes || n !== dbN){ dbCodes = {}; dbN = n; a.forEach(function(x){ x.forEach(function(r){ if(r && r[0] != null) dbCodes[r[0]] = 1; }); }); }
    return !!dbCodes[code];
  }
  function msgHtml(s, itemId){
    var link = itemId != null && /^\d+$/.test(String(itemId)) && inItemDb(Number(itemId)), done = false;
    return esc(s).replace(/\[[^\]]{1,40}\]/g, function(m){
      if(link && !done){ done = true; return '<a class="gh-item" href="#item/'+Number(itemId)+'" title="아이템 정보 보기">'+m+'</a>'; }
      return '<span class="gh-item">'+m+'</span>';
    });
  }

  // 채널 칩: CLOVA가 읽은 채널(CH64 등)을 초록 칩으로 표시. 못 읽으면 회색 'CH—' 칩(미상).
  //   고성능/아이템 type칩으로 되돌리려면 아래 채널 3줄을 주석 처리하고, 그 밑 type칩 3줄의 주석을 해제.
  function channelChip(it){
    var ch = String(it.ch || '').trim();
    if(!ch) return '<span class="gh-ch gh-ch-unknown">CH—</span>';
    return '<span class="gh-ch gh-ch-channel">'+esc(ch)+'</span>';
    // var k = String(it.type || 'gohwak').trim();
    // if(k === 'item') return '<span class="gh-ch gh-ch-item">아이템</span>';
    // return '<span class="gh-ch gh-ch-gohwak">고성능</span>';
  }

  function rowHtml(it){
    return '<div class="gh-row">'
      + '<div class="gh-fixed">'
      +   timeCell(it.t)
      +   '<span class="gh-nk"><span class="gh-nick gh-nick-link" data-nick="'+esc(it.nick)+'" title="이 닉네임으로 검색">'+esc(it.nick)+'</span>'
      +   '<span class="gh-ttl"'+(it.title ? ' title="'+esc(it.title)+'"' : '')+'>'+esc(it.title || '')+'</span>' + '</span>'
      +   channelChip(it)
      + '</div>'
      + '<span class="gh-msg">'+msgHtml(it.msg, it.itemId)+'</span>'
      + '</div>';
  }
  function matches(it){
    if(!filterText) return true;
    var hay = (filterMode === 'nick') ? it.nick : it.msg;
    return String(hay).toLowerCase().indexOf(filterText.toLowerCase()) !== -1;
  }
  function render(){
    if(!feedEl) return;
    var shown = items.filter(matches);
    if(!shown.length){
      feedEl.innerHTML = filterText
        ? '<div class="gh-empty"><b>「'+esc(filterText)+'」</b> 검색 결과가 없습니다<div class="gh-empty-sub">최근 '+items.length+'건 안에서 '+(filterMode==='nick'?'닉네임':'내용')+'을 찾았습니다.</div><div class="gh-empty-sub"><button type="button" class="btn-link" data-act="clear">검색 지우기</button></div></div>'
        : '<div class="gh-empty">'+(!loaded ? '고확을 불러오는 중입니다…' : '고확 기록이 아직 없습니다')+'</div>';
      return;
    }
    feedEl.innerHTML = '<div class="gh-track">' + shown.slice(0, MAX).map(rowHtml).join('') + '</div>';
  }
  // 인기 검색어 = 사람들이 실제 검색한 키워드(searchTrends). trendTerms 는 구독으로 채워짐.
  function renderTrend(){
    if(!trendEl) return;
    if(!trendTerms.length){ trendEl.innerHTML = ''; trendEl.style.display = 'none'; return; }
    trendEl.style.display = '';
    var html = '<span class="gh-trend-hot">🔥 인기 검색어</span>';
    trendTerms.slice(0, 3).forEach(function(term, i){
      html += '<span class="gh-trend-item" data-term="'+esc(term)+'">'
            + '<span class="gh-rank">'+(i+1)+'</span>'+esc(term)+'</span>';
    });
    trendEl.innerHTML = html;
  }
  function pushDummy(){
    var s = SAMPLES[seq % SAMPLES.length]; seq++;
    items.unshift({ t: nowHM(), type: s.type || 'gohwak', item: s.item || '', ch: s.ch || '', nick: s.nick, msg: s.msg, keywords: [] });
    if(items.length > 120) items.length = 120;
    render();
  }
  // 검색창에 입력이 있을 때만 지우기(X) 버튼 노출
  function updateClear(){
    if(clearEl) clearEl.hidden = !(queryEl && queryEl.value);
  }
  function applySearch(){
    filterText = queryEl ? queryEl.value.trim() : '';
    var rn = document.getElementById('ghModeNick');
    filterMode = (rn && rn.checked) ? 'nick' : 'content';
    updateClear();
    render();
  }
  // 검색어 비우기 → 전체 피드 복귀
  function clearSearch(){
    if(queryEl){ queryEl.value = ''; queryEl.focus(); }
    applySearch();
  }
  // 검색어를 searchTrends 에 +1 집계(사람들이 검색한 키워드 → 인기검색어).
  //   집계 트리거: 타이핑(디바운스)·엔터/돋보기·닉네임 클릭 — 내용/닉 모드 공통. (트렌드 칩 클릭은 제외)
  //   ※ 실패해도 조용히 삼키지 않고 콘솔에 원인을 남긴다(룰/SDK/네트워크 진단용 — 원인 확정 후 console.warn 제거 가능).
  function recordSearch(term){
    if(GH_DORMANT) return;                        // [DORMANT] searchTrends 쓰기 차단
    term = String(term || '').trim();
    if(!live || !window.db){ console.warn('[trend] 집계 skip — live=', live, ' db=', !!window.db); return; }
    if(term.length < 2 || term.length > 40) return;
    if(term === lastRecorded) return;             // 연속 동일 검색은 1회만
    lastRecorded = term;
    try {
      var FV = (window.firebase && firebase.firestore && firebase.firestore.FieldValue);
      if(!FV || typeof FV.increment !== 'function'){
        console.warn('[trend] FieldValue.increment 없음 — firestore compat SDK 로드 여부 확인');
        return;
      }
      window.db.collection('searchTrends').doc(encodeURIComponent(term))
        .set({ term: term, count: FV.increment(1) }, { merge: true })
        .catch(function(err){
          console.warn('[trend] searchTrends 쓰기 실패 —', err && err.code, err && err.message,
                       '(firestore.rules 의 searchTrends write 허용 여부 확인)');
        });
    } catch(e){ console.warn('[trend] recordSearch 예외:', e); }
  }
  // 타이핑(엔터 없이)도 집계: 입력이 멈춘 뒤(디바운스 1s) 검색어를 1회 기록(내용·닉 모드 공통).
  //   디바운스로 중간 글자('우유')는 거르고 최종 검색어만 올린다. 닉 클릭은 searchByNick에서 별도 집계.
  var trendDebounce = null;
  function scheduleRecord(){
    if(trendDebounce) clearTimeout(trendDebounce);
    trendDebounce = setTimeout(function(){
      if(queryEl) recordSearch(queryEl.value);    // 내용·닉 모드 모두 집계(엔터 없이)
    }, 1000);
  }
  // 엔터/돋보기 = 명시적 검색 → 필터 + 인기어 집계(내용·닉 모드 공통)
  function submitSearch(){
    applySearch();
    if(queryEl) recordSearch(queryEl.value);
  }
  // 닉네임 클릭 → 닉 검색 모드로 전환 + 그 닉으로 검색 + 인기검색어 집계
  function searchByNick(nick){
    var rn = document.getElementById('ghModeNick');
    var rc = document.getElementById('ghModeContent');
    if(rn) rn.checked = true;
    if(rc) rc.checked = false;
    filterMode = 'nick';
    if(queryEl){ queryEl.placeholder = '닉네임 검색'; queryEl.value = String(nick || ''); }
    applySearch();
    updateClear();
    recordSearch(nick);   // 닉 클릭도 인기검색어로 집계
  }

  // ── 제목 상태 ──
  function setStatus(s){
    status = s;
    if(liveEl) liveEl.className = (s==='on') ? 'gh-live' : (s==='connecting'||s==='delay') ? 'gh-live s-connecting' : 'gh-live s-off';
    if(titleTextEl) titleTextEl.textContent = (s==='on') ? '고확 실시간' : (s==='connecting') ? '고확 연결 중…' : (s==='delay') ? '고확 갱신 지연' : (hbDoc !== undefined ? '고확 공급 중단' : '고확 연결 끊김');
    if(titleEl) titleEl.classList.toggle('is-off', s==='off');
  }
  // 자동 재시도: off → retryWait 후 connecting → 재구독
  function scheduleReconnect(){
    if(retryTimer) return;
    retryTimer = setTimeout(function(){ retryTimer = null; reconnect(); }, retryWait);
  }
  function reconnect(){
    setStatus('connecting');
    if(live){ subscribe(); }     // 실데이터: 재구독
    else { startDummyLoop(); }   // 더미: 즉시 복구
  }
  function onDisconnected(){   // Firestore 연결 끊김 감지 시 호출
    if(timer){ clearInterval(timer); timer = null; }
    if(unsub){ try{ unsub(); }catch(e){} unsub = null; }
    if(hbUnsub){ try{ hbUnsub(); }catch(e){} hbUnsub = null; }
    if(trendUnsub){ try{ trendUnsub(); }catch(e){} trendUnsub = null; }
    if(hbTimer){ clearInterval(hbTimer); hbTimer = null; }
    lastBeat = 0;
    setStatus('off');
    scheduleReconnect();
  }

  function startDummyLoop(){
    if(unsub){ try{ unsub(); }catch(e){} unsub = null; }
    items = [];
    loaded = true;
    for (var i = 0; i < MAX; i++) pushDummy();
    if (timer) clearInterval(timer);
    timer = setInterval(pushDummy, 2600);
    setStatus('on');
  }

  // ── Firestore 실시간 구독 ──
  //   피드(gohwak): 데이터. 상태는 건드리지 않음(하트비트가 관장).
  //   하트비트(meta/gohwak_status): 캡처 생존 → 연결상태. 트렌드(searchTrends): 인기검색어.
  function subscribe(){
    if(!window.db){ onDisconnected(); return; }
    if(timer){ clearInterval(timer); timer = null; }
    if(unsub){ try{ unsub(); }catch(e){} unsub = null; }
    setStatus('connecting');
    loaded = false; items = []; render();
    try {
      unsub = window.db.collection('gohwak').where('world','==',world)
        .orderBy('ts','desc').limit(120)
        .onSnapshot(function(snap){
          items = snap.docs.map(function(d){ var x = d.data();
            return { t:(x.ts && x.ts.toDate)?mdhm(x.ts.toDate()):'',
                     type:x.type||'gohwak', item:x.item||'', ch:x.ch||'', nick:x.nick, msg:x.msg,
                     keywords:x.keywords||[], title:x.title||'', itemId:x.itemId }; });
          loaded = true;
          render();                              // 상태는 하트비트가 결정
        }, function(){ onDisconnected(); });     // 에러/끊김 → 자동 재시도
    } catch(e){ onDisconnected(); return; }
    subscribeHeartbeat();
    subscribeTrends();
  }

  // 캡처 생존 감지: meta/gohwak_status 의 하트비트가 갱신되면 'on', 끊기면 'off'.
  //   경과시간을 '클라이언트 시계'로 재서 PC간 시계 오차 영향을 없앤다(스냅샷 수신=비트).
  function subscribeHeartbeat(){
    if(!window.db) return;
    if(hbUnsub){ try{ hbUnsub(); }catch(e){} hbUnsub = null; }
    var first = true;
    hbUnsub = window.db.collection('meta').doc('gohwak_status')
      .onSnapshot(function(doc){
        var x = (doc && doc.exists) ? doc.data() : null;
        var beatMs = (x && x.lastBeat && x.lastBeat.toMillis) ? x.lastBeat.toMillis() : 0;
        var dead = x && (x.alive === false);     // 캡처가 정상 종료 시 alive:false 기록
        hbDoc = x;                               // 공급 상태 줄(paintSupply)이 읽는다
        if(dead){ lastBeat = 0; paintSupply(); return; }
        if(first){
          first = false;
          // 로드 시점: 서버 비트가 최근(클라 시계 기준)일 때만 살아있다고 본다.
          if(beatMs && (Date.now() - beatMs) < HB_TIMEOUT){ lastBeat = Date.now(); }
          else { lastBeat = 0; }                 // 오래됨/없음 → 공급 중단
        } else {
          lastBeat = Date.now();                 // 새 비트 도착 = 살아있음
        }
        paintSupply();
      }, function(){ /* 하트비트 구독 에러는 무시(피드 쪽이 처리) */ });
    if(!hbTimer){
      hbTimer = setInterval(function(){
        if(!live) return;
        paintSupply();                            // 1초마다 — 비트 끊김 · 지연 판정과 「n분 전」 갱신
        var n = dbCount(); if(n !== dbSeen){ dbSeen = n; render(); }   // 아이템 DB 가 늦게 실리면 링크를 다시 그린다
      }, 5000);
    }
  }

  // 공급 상태: 수신 중 / 갱신 지연(비트는 오는데 새 글이 30초 넘게 없음) / 공급 중단(alive:false · 비트 20초 끊김 · 기록 없음)
  function msOf(v){ return v && v.toMillis ? v.toMillis() : 0; }
  function clock(t){ var d = new Date(t); return pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds()); }
  function agoTxt(t){ var sec = Math.max(0, Math.round((Date.now()-t)/1000)); return sec < 90 ? sec+'초 전' : (sec < 5400 ? Math.round(sec/60)+'분 전' : Math.round(sec/3600)+'시간 전'); }
  function provBadge(list){
    var a = Array.isArray(list) ? list.map(String) : [], has = function(re){ return a.some(function(v){ return re.test(v); }); };
    if(has(/^synthetic/)) return '<span class="sh-badge is-draft">합성 데모</span>';
    if(has(/^contract-test$/)) return '<span class="sh-badge is-draft">계약 시험 · 실제 수신 아님</span>';
    if(has(/^sample$/)) return '<span class="sh-badge is-est">HAR 재생 · 실제 수신 아님</span>';
    if(has(/^approved-feed$/)) return '<span class="sh-badge is-done">실시간 수신</span>';
    return '';
  }
  function paintSupply(){
    if(!live || hbDoc === undefined) return;
    var x = hbDoc, ev = x ? (msOf(x.lastEventAt) || msOf(x.lastBeat)) : 0, k;
    if(!x || x.alive === false || !lastBeat || (Date.now() - lastBeat) > HB_TIMEOUT) k = 'dead';
    else k = (Date.now() - ev > DELAY_MS) ? 'delay' : 'ok';
    var st = k === 'dead' ? 'off' : (k === 'delay' ? 'delay' : 'on');
    if(status !== st) setStatus(st); else if(titleTextEl && k === 'dead') setStatus(st);
    if(!supEl && feedEl){
      supEl = document.createElement('div'); supEl.className = 'gh-sup'; supEl.setAttribute('role', 'status');
      var head = feedEl.parentNode && feedEl.parentNode.querySelector('.gh-head');
      if(head && head.parentNode) head.parentNode.insertBefore(supEl, head.nextSibling);
    }
    var last = ev ? '마지막 수신 '+clock(ev)+' ('+agoTxt(ev)+')' : '수신 기록 없음';
    // 출처 배지(2026-12-05): 하트비트 provenance 로 「실시간 수신」/「HAR 재생 · 실제 수신 아님」/「합성 데모」를 구분한다(없으면 배지 없음).
    var pv = provBadge(x && x.provenance), replayed = pv.indexOf('실시간') < 0 && pv !== '';
    if(supEl){
      supEl.className = 'gh-sup' + (k === 'ok' ? '' : ' is-' + k);
      supEl.innerHTML = k === 'dead'
        ? '<span class="sh-badge is-stop">공급 중단</span>'+pv+'<b>'+esc(last)+'</b><span>아래 목록은 마지막으로 확인한 정보이며 지금 글이 아닙니다.</span>'
        : k === 'delay'
          ? '<span class="sh-badge is-est">갱신 지연</span>'+pv+'<b>'+esc(last)+'</b><span>새 글이 늦게 들어오고 있습니다.</span>'
          : '<span class="sh-badge is-done">'+(replayed ? '재생 중' : '수신 중')+'</span>'+pv+'<span>'+esc(last)+'</span>';
    }
    if(feedEl) feedEl.classList.toggle('gh-stale', k === 'dead');
  }
  // 월드 표시 없음 — 월드가 하나뿐이라 옛 「버닝 월드」 배지 자리를 비운다.
  function hideWorldBadge(){ var el = document.querySelector('.gh-world'); if(el) el.style.display = 'none'; }

  // 인기 검색어: searchTrends 를 count 내림차순 top3 구독.
  function subscribeTrends(){
    if(!window.db) return;
    if(trendUnsub){ try{ trendUnsub(); }catch(e){} trendUnsub = null; }
    try {
      trendUnsub = window.db.collection('searchTrends')
        .orderBy('count','desc').limit(3)
        .onSnapshot(function(snap){
          trendTerms = snap.docs.map(function(d){ return (d.data()||{}).term; })
                        .filter(function(t){ return t && String(t).length >= 1; });
          renderTrend();
        }, function(){ /* 무시 */ });
    } catch(e){}
  }

  function bind(){
    feedEl      = document.getElementById('ghFeed');
    queryEl     = document.getElementById('ghQuery');
    if(queryEl) queryEl.placeholder = '내용 검색';   // 초기 placeholder(예시 문구 제거)
    goEl        = document.getElementById('ghGo');
    clearEl     = document.getElementById('ghClear');
    trendEl     = document.getElementById('ghTrend');
    titleEl     = document.getElementById('ghTitle');
    titleTextEl = document.getElementById('ghTitleText');
    liveEl      = document.getElementById('ghLive');
    if(!feedEl) return false;

    renderTrend();

    var rc = document.getElementById('ghModeContent');
    var rn = document.getElementById('ghModeNick');
    if(rc) rc.addEventListener('change', function(){
      if(queryEl){ queryEl.placeholder = '내용 검색'; queryEl.value = ''; } applySearch(); });
    if(rn) rn.addEventListener('change', function(){
      if(queryEl){ queryEl.placeholder = '닉네임 검색'; queryEl.value = ''; } applySearch(); });
    if(clearEl) clearEl.addEventListener('click', clearSearch);
    if(goEl) goEl.addEventListener('click', submitSearch);
    if(queryEl){
      queryEl.addEventListener('input', function(){ applySearch(); scheduleRecord(); }); // 타이핑 = 실시간 필터 + 디바운스 집계
      queryEl.addEventListener('keydown', function(e){ if(e.key === 'Enter') submitSearch(); });
    }
    // 피드의 닉네임 클릭 → 그 닉으로 검색(이벤트 위임)
    if(feedEl) feedEl.addEventListener('click', function(e){
      var cl = e.target.closest ? e.target.closest('[data-act="clear"]') : null;
      if(cl){ clearSearch(); return; }
      var n = e.target.closest ? e.target.closest('.gh-nick-link') : null;
      if(!n) return;
      searchByNick(n.getAttribute('data-nick'));
    });
    if(trendEl) trendEl.addEventListener('click', function(e){
      var t = e.target.closest ? e.target.closest('.gh-trend-item') : null; if(!t) return;
      if(rc){ rc.checked = true; } filterMode = 'content';
      if(queryEl) queryEl.value = t.getAttribute('data-term'); applySearch();
    });
    // 제목 클릭: 끊김 상태면 즉시 재시도
    if(titleEl) titleEl.addEventListener('click', function(){
      if(status === 'off'){ if(retryTimer){ clearTimeout(retryTimer); retryTimer=null; } reconnect(); }
    });
    return true;
  }

  function start(){
    if(started) return;
    if(!bind()) return;
    started = true;

    if(GH_DORMANT){
      // [DORMANT] 서버 미가동 — Firestore 구독 3개·setInterval 2개·상태표시 전부 미개시
      // [20260830] 「버닝월드 통합 준비 중 / 통합 후 다시 열립니다」 두 줄 삭제.
      //   미완성 표시가 심사에서 「제작 중인 사이트」 신호가 된다. 기능 자체는 그대로 남는다 —
      //   GH_DORMANT 를 false 로 되돌리면 제목·피드가 실데이터로 채워진다.
      // 2026-09-14 보류(고확): 휴면 중에는 패널을 통째로 숨긴다.
      // 되살리려면 GH_DORMANT 를 false 로 바꾸면 이 분기가 안 돈다.
      // style.display 를 쓰면 통합검색 닫기(app.js:25807)가 되돌려 버린다 — hidden 이어야 한다.
      var dormWrap = document.querySelector('.gh-wrap'); if(dormWrap) dormWrap.hidden = true;
      if(trendEl){ trendEl.innerHTML = ''; trendEl.style.display = 'none'; }
      ['ghQuery','ghGo','ghClear','ghModeContent','ghModeNick'].forEach(function(id){
        var el = document.getElementById(id); if(el) el.disabled = true;
      });
      var dormWorld = document.querySelector('.gh-world'); if(dormWorld) dormWorld.style.display = 'none';    // 🔥버닝 월드 배지 숨김
      var dormSearch = document.querySelector('.gh-search'); if(dormSearch) dormSearch.style.display = 'none'; // 검색 행 숨김
      if(liveEl) liveEl.style.animation = 'none';    // 상태 점 펄스 정지(휴면이므로 실시간 표시 억제)
      return;
    }

    hideWorldBadge();
    if(USE_LIVE && window.db){   // 실데이터 모드: Firestore 구독
      live = true;
      subscribe();
      return;                    // 더미 루프 미가동
    }
    live = false;
    startDummyLoop();            // 더미 모드(데모)
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.GH_start = start;
  window.GH_setStatus = setStatus;            // 'on' | 'connecting' | 'off'
  window.GH_onDisconnected = onDisconnected;  // 끊김 시 호출 → 자동 재시도
})();
