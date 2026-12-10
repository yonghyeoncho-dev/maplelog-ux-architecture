// js/trade.js — 거래 파일 (1a: 데이터 · 규칙 · 등록 화면 · #trade 해시 / 1b: 목록 · 카드 · 툴팁 · 내 글)
// [2026-09-17 뼈대] 분할 규약 — 정찰 _dev/정찰/분할뼈대_20260917.md §2-2(party.js 선례) · §3 · §8-2 · §8-3
//
// ■ 로드 — [2026-10-29] 거래 화면에 들어올 때 app.js 가 받는다(showPage → _lzLoadPage · 주소 · 버스터는 app.js LZ_PAGE_SRC).
//   app.js 가 다 돈 뒤라 TDZ 걱정이 없다(옛 규칙 「app.min.js 바로 뒤 동기 <script> · defer/async 금지」는 app.js 보다 먼저 돌 위험 때문이었다).
//   늦게 붙으므로 'lz:auth' 를 놓칠 수 있다 — enter 가 그때의 currentUser 로 그리므로 괜찮다. 원본 js/trade.js → 배포 js/trade.min.js(?v= 필수).
//
// ■ 규칙
//   1. trade.js → app.js : 아래 「공개 목록」만 부른다. 전부 【함수 안】에서, typeof X==='function' 가드 뒤에서.
//      최상위(IIFE 본문 직속)에서는 app.js 전역을 하나도 읽지 않는다 — smoke_toplevel.js 는 이 파일을 【단독】으로 돌린다.
//   2. app.js → trade.js : 【훅 표 window._lzPages 를 통해서만】. app.js 쪽은 존재 검사(typeof)+try/catch 라
//      이 파일이 404 여도 app.js 는 멀쩡하다. 부트 블록(app.min.js 파싱 직후)에서는 절대 부르지 않는다 — 그때 이 파일은 아직 없다.
//   3. window 에 내보내는 것은 이름공간 LZTrade 하나. 인라인 onclick 도 LZTrade.xxx() 로 부른다.
//   4. 훅 등록( (window._lzPages=window._lzPages||{}).trade={enter,exit} )은 이 파일 끝에서 한다. exit 는 멱등(모든 전환마다 불린다).
//
// ■ app.js 공개 목록 (정찰 §3-2 · §8-2 · 거래1판 §1-D 에서 전역 호출 가능으로 확인된 것. 행 번호는 밀리므로 grep 으로 찾는다)
//   Firestore   db                → window.db (유일하게 window 미러가 있다 — 이것을 쓴다)
//   Auth        auth              → 맨이름. 함수 안에서만
//   사용자      currentUser · currentProfile · _authSettled → 맨이름. 함수 안에서만. 확정 알림 = window 'lz:auth' 이벤트(updateLoginUI 끝)
//   권한        isSiteMaster(role) · isAdmin(user) · canEditRaid() · getEffectiveRole() · _tradeOpenNow(role)
//   알림        showToast(msg, type, action)      — type==='error' 만 색이 다르다
//   라우팅      showPage(id, el) · handleHashChange()   — 해시는 history.pushState({mlPage:'trade'}) 뒤 handleHashChange() 로 연다
//   아이템      loadItemDB()(먼저 .then) · _stAcName(id) · _itemIconURL(code) · ITEM_DB · _itemFavs()
//   검색칸      _searchFieldBind(root)            — 렌더 직후 조각을 넘긴다(KRDS §3-22)
//   검색        _stAcSearch(q) — ITEM_DB 만 읽는 순수 함수(거래1판 §5-B). 팝업 렌더(_stAcRender 등)는 정산 상태 전제라 제외
//   등급        _enhGrade(delta, untouched)  — untouched 인자는 거래가 넘긴다(시뮬은 생략)
//   툴팁        _renderItemTip(code, {metaInfo, description:{name}}, 'dark') · _positionItemTip(anchorEl, tipEl) — 두 번째 인자로 자기 요소를 넘긴다(1b)
//   스탯 원천   _itemStats(code) · ITEM_STAT_REGISTRY(.k/.label/.s) · ITEM_OPT_EXCLUDE · ATK_SPEED_LABEL · _itemSlotName(code)
//   성장        _GROW_EXP · _growPool(slot, base, reqJob) · _growSkill(slot, reqJob)   — 순수 표·함수(리버스/타임리스 ITEM LEV)
//   금칙어      window.validateForbiddenWords(name) — async, {valid,error}
//   로그인 유도 discordLogin()                    — 폼을 【열기 전】에 건다(돌아오면 해시만 복원된다 — 작성 중 폼은 잃는다)
//   함수        firebase.app().functions('asia-northeast3').httpsCallable(name)   — createTradePost · updateTradePost · completeTradePost · deleteTradePost · bumpTradePost
//               _lzLoadFb('functions') — [2026-10-29] functions compat 을 쓸 때 받는다(부르기 전에 기다린다 · fn() 안)
//   시각        _brdRelTime(ts)                   — 상대 시각(「25분 전」). 1b 카드가 쓴다
//   화면 부품   _lzNumMode() — 숫자 칸 inputmode · ST_MOBILE_MQ — 폰 문턱(≤1199 · 프로필 창 거래 글이 시트로 갈린다)
//   프로필      lzGoProfile(uid, tab) — [2026-11-08 판 B2] 프로필 페이지(#profile · #profile/{uid}). 오른쪽 거래 글은 이 파일의 mine(box,{tab,tools}) · theirs(box,uid) — 훅 _lzPages.trade
//   정산시트    _lzGoSheet(sub) — [2026-11-07 앱 판 3] 시트에서 온 등록의 되돌아가기(#settlement/{시트} · 등록하면 #settlement/{시트}/{줄}/{글})
//   연락        [2026-11-08 판 B2] 디스코드 연락 창을 걷었다 — 남의 줄 · 작성자 · ⋮ 연락하기 = 그 사람 프로필 페이지(디스코드 단추가 거기 있다)
//   신고        [2026-11-13 판 C] 사유 창(#trdReasonModal) → reportTradePost — 옛 문의 창 프리필(openInquiryModal)을 걷었다
//   모달        _LZ_MODALS(등록) · _lzModal(id)(처음 한 번 body 에 붙임 · 공통 층이 포커스 · Esc 를 받는다) — 사유 창이 쓴다(KRDS §3-6 R3-6a)
//   ✘ 넣지 않는 것: _imCopyBaseStats · _enhUntouched(각각 아이템 관리 탭·강화 시뮬 활성 상태 전제) · _ensureItemTip(보라 인라인 — 거래는 자기 .itd-tip 요소)
//
// ■ 1a 범위 — 등록 화면(#trade/new?scope=item&id=코드 · ?scope=seat&boss=키 · [2026-11-08] ?scope=map&map=이름) · 콜러블 호출.
// ■ [2026-11-06 앱 판 2a] #trade 목록 = 목록 부품 .lz-list(KRDS §3-44 · 목업 dev_trade_app_20261106 B①). 두 열 · 좌 패널 · 차이 칩을 걷었다.
// ■ [2026-09-18 거래1b] 범위 — #trade 목록 · 인게임 툴팁 · 검색 ·
//   #trade/mine → [2026-11-08 판 B2] #profile?tab=sell 로 바꾼다(기록 안 쌓음 · app.js handleHashChange). 해시는 두 갈래(#trade · #trade/new?…)와 옛 #trade/mine 바꾸기 —
//   품목 축·글 상세 딥링크는 2판. 프로필·검색 노출 토글·SEO 도 2판. 정산 상태 함수는 부르지 않는다(빌려 쓰는 것은 위 목록의 검색 · 이름 순수 함수 _stAcSearch · _stAcName 뿐).
//   [2026-11-07 앱 판 3] 시트에서 넘어온 등록은 settlementId · rid · qty 를 보낸다(서버가 시트 줄과 대조 · 시트 문서는 안 바꿈) — 직접 등록은 서버가 settlementId null.
(function(){
  'use strict';

  // [2026-09-18 거래1a] 서버 reason ↔ 화면 문구 1:1 (functions/index.js tradeErr 의 reason)
  //   [2026-11-06 앱 판 2a] BAD_INPUT · DUP · COOLDOWN_3H 는 키를 걷었다 — 서버 문구가 그대로 뜬다(칸마다 다른 말 · 남은 분).
  const TRD_ERR = {
    UNAUTH:          '로그인이 필요해요',
    FORBIDDEN_WORD:  '사용할 수 없는 단어가 포함되어 있어요',
    LIMIT_30:        '올린 글이 30개예요 · 거래 완료하거나 삭제하면 올릴 수 있어요',
    COOLDOWN_POST:   '잠시 뒤에 다시 올릴 수 있어요',   // [2026-09-18 거래1b] 등록 간격 5초 — 분 단위 표기를 뺐다
    NOT_FOUND:       '글을 찾을 수 없어요',
    NOT_AUTHOR:      '작성자만 처리할 수 있어요',   // [2026-11-07] 서버 문구와 같은 글자(해요체)
    NOT_OPEN:        '진행 중인 글만 처리할 수 있어요',
    HIDDEN:          '검색 노출을 끈 동안은 끌어올릴 수 없어요',
    NOTHING_TO_BUMP: '끌어올릴 진행 글이 없어요',
    DISCORD_ONLY:    '디스코드로 로그인한 사람만 올릴 수 있어요',   // [2026-10-26 거래 열 준비]
    NEED_REASON:     '삭제 사유를 적어 주세요',
    // [2026-11-13 거래소 열기 판 C] 신고 거절 — 서버 문구와 같은 글자(functions reportTradePost) · 하루 상한 = TRADE_REPORT_DAILY_LIMIT(5건 · 한국 시간 0시부터)
    SELF:            '내 글은 신고할 수 없어요',
    DUP_REPORT:      '이미 신고한 글이에요',
    REPORT_LIMIT:    '오늘은 신고를 더 할 수 없어요. 내일 다시 해 주세요.',
    // [2026-11-08 사냥터 자리] 같은 글 있음(서버 DUP) — 사냥터 글만 이 글자(보스 · 아이템은 서버 글자 그대로 · submit 이 고른다)
    DUP_MAP_SELL:    '이 사냥터에 올린 팝니다 글이 있어요 · 고치거나 끝낸 뒤 다시 올려 주세요',
    DUP_MAP_BUY:     '이 사냥터에 올린 삽니다 글이 있어요 · 고치거나 끝낸 뒤 다시 올려 주세요',
    // [2026-11-10 같은 글 끌어올리기] 기존 글이 검색 노출 끔으로 안 보임 · 끌어올린 뒤(목업 dev_trade_poprow_20261110 B-5 · B-4)
    DUP_HIDDEN:      '검색 노출을 꺼 둬서 이 글이 목록에 안 보여요 · 프로필에서 켜면 다시 보여요',
    DUP_BUMPED:      '다시 목록에 올렸어요',
  };
  const TRD_LIMIT = 30;
  const DAILY_MAX = 30;      // [2026-11-07 C②] 하루 등록 상한 — functions/trade_core.js TRADE_DAILY_MAX 와 같은 값(KST 하루 · 지워도 줄지 않는다)
  // [2026-11-08 사냥터 자리] 노출 표 — 공개 목록 기간(일). functions/trade_core.js TRADE_SCOPE_TIME 의 listDays 와 같은 값 · 앱은 이 한 곳(옛 LIST_DAYS 3)
  //   목록 쿼리 · 남의 프로필 · 내 글 「목록에서 안 보임」이 같이 본다
  const SCOPE_DAYS = { item:3, seat:3, map:1 };
  function listMs(scope){ return (SCOPE_DAYS[scope] || SCOPE_DAYS.item) * 86400000; }
  function pageOf(scope){ return scope==='item' ? 'item' : 'seat'; }   // 글 종류 → 페이지(자리 글 = 보스 손님 자리 seat · 사냥터 map)
  const MAP_SR_MAX = 20;     // 자리 검색 드롭다운 사냥터 줄 수(7줄 넘으면 드롭다운 안 스크롤 · KRDS §3-36 D①)
  const LIST_PAGE = 20;      // 쪽 번호 — 한 쪽 줄 수(정산 홈과 같은 값)
  const DONE_DAYS = 30;      // [2026-11-10 완료 글] 「완료 글 포함」 하한 — 완료 뒤 30일(functions/trade_core.js TRADE_KEEP_DAYS 와 같은 수 · 설계 거래상태목록 결정 1)
  const BUMP_COOLDOWN_MS = 3 * 60 * 60 * 1000;   // [2026-09-18 거래1b] functions TRADE_BUMP_COOLDOWN_MS 와 같은 값(남은 시간 표시용)
  const SEATS = { horntail:'혼테일', zakum:'자쿰', czakum:'카오스 자쿰', kawoopa:'크우파' };   // functions TRADE_SEATS 와 같은 표
  const SEAT_ICON = { horntail:1122000, zakum:1002357, czakum:1003112, kawoopa:null };      // 아이콘용 코드(정찰 §5-C · 크우파 미확인)
  const WORLDS = ['none','빅토리아','오르비스','엘나스','자유시장','루디브리엄','리프레','택배'];
  const NEGOS = [['yes','흥정 가능'],['no','흥정 불가']];   // 'none'(미선택)은 칩이 없다 — 안 고르면 그 값
  const JOBS = [['초보자',0],['전사',1],['마법사',2],['궁수',4],['도적',8],['해적',16]];   // 원본 _itemJobRowHTML 과 같은 표
  const TIP_FIELDS = [['incPAD','공격력'],['incMAD','마력'],['incPDD','물리방어력'],['incMDD','마법방어력'],['incMHP','최대 HP'],['incMMP','최대 MP'],
    ['incSTR','STR'],['incDEX','DEX'],['incINT','INT'],['incLUK','LUK'],['incACC','명중률'],['incEVA','회피율'],['incSpeed','이동속도'],['incJump','점프력']];

  // 화면 상태 — 진입마다 새로 그린다(enter 멱등). 페이지 밖에 남는 것은 인증 이벤트 리스너 하나뿐
  const st = { route:null, form:null, type:null, openCount:null, busy:false, active:false,
    // [2026-11-06 앱 판 2a] 목록 — rows = 받은 글 · side 전체/팝/삽 · fav 즐겨찾기만 · sort recent|price|amt · page 쪽
    rows:[], side:'all', fav:false, sort:'recent', page:1, menuEl:null, menuBtn:null,
    // [2026-11-10 완료 글] done = 「완료 글 포함」(즐겨찾기만 fav 와 같은 결 · 주소에 안 실음) · doneRows = 받은 완료 글(묶음 키 → 배열 · loadPosts 때만 비움) · doneErr = 완료 쿼리만 실패
    done:false, doneRows:{}, doneErr:false,
    // [2026-11-14 판 o B] 거래 글 펼침 — 펼친 글 id(여러 줄 함께 · 쪽 · 정렬 · 칩을 바꿔 다시 그려도 유지 · 목업 dev_trade_expand_20261114)
    open:{},
    // [2026-09-18 거래1b] 목록 — kind = 종류 칩(item|seat) · axis = 고른 품목 · posts = 화면에 그린 글(id→데이터) ·
    //   meta = tradeMeta 1문서(openCount · tradeHidden · lastBumpAt — 목록·등록·내 글이 같은 값을 쓴다) · listSeq = 늦게 온 응답 버리기
    kind:'item', axis:null, posts:{}, meta:null, tip:null, tipCard:null, tipTimer:null, listSeq:0,
    // [2026-11-08 두 페이지] kind = 페이지(#trade 아이템 · #trade/seat 자리 — 주소가 정한다) · pop = 페이지별 인기(고른 품목 없이 받은 목록에서 센 것 · 읽기 0)
    pop:{} };

  const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const $ = (sel, root) => (root||document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root||document).querySelectorAll(sel));
  function page(){ return document.getElementById('page-trade'); }
  function fn(name){   // [2026-10-29] functions compat 은 쓸 때 받는다 — 못 받으면 functions/unavailable 로 거절(부르는 쪽 errMsg 갈래)
    return data => (typeof _lzLoadFb === 'function' ? _lzLoadFb('functions') : Promise.resolve(true)).then(ok => {
      if(!ok) throw Object.assign(new Error('필요한 기능을 불러오지 못했습니다 — 잠시 뒤 다시 시도해 주세요'), { code: 'functions/unavailable' });
      return firebase.app().functions('asia-northeast3').httpsCallable(name)(data);
    });
  }
  function errMsg(e){ const r = e && e.details && e.details.reason; return (r && TRD_ERR[r]) || (e && e.message) || '실패했어요'; }
  function toast(msg, type){ if(typeof showToast==='function') showToast(msg, type||'info'); }
  function user(){ return (typeof currentUser!=='undefined') ? currentUser : null; }
  function prof(){ return (typeof currentProfile!=='undefined') ? currentProfile : null; }
  function settled(){ return (typeof _authSettled!=='undefined') ? !!_authSettled : true; }
  function master(){ const p = prof(); return !!(p && p.role && typeof isSiteMaster==='function' && isSiteMaster(p.role)); }
  // [2026-10-26 거래 열 준비] 등록 · 내 글 — 메뉴 · 화면 가드와 같은 판정(마스터 또는 config/site.tradeOpen · app.js _tradeOpenNow)
  function canUse(){ const p = prof(); return (typeof _tradeOpenNow==='function') ? _tradeOpenNow(p && p.role) : master(); }
  function reg(){ return (typeof ITEM_STAT_REGISTRY!=='undefined') ? ITEM_STAT_REGISTRY : []; }
  function optSkip(k){ return (typeof ITEM_OPT_EXCLUDE!=='undefined' && ITEM_OPT_EXCLUDE.has) ? ITEM_OPT_EXCLUDE.has(k) : (k==='price'||k==='attackSpeed'); }
  function label(k){ const o = reg().find(x=>x.k===k); return o ? o.label : k; }
  function stats(code){ return (typeof _itemStats==='function') ? (_itemStats(code) || {}) : {}; }
  function icon(code){ return (typeof _itemIconURL==='function') ? _itemIconURL(code) : ''; }
  function numMode(){ return (typeof _lzNumMode==='function') ? _lzNumMode() : ' inputmode="numeric"'; }   // [2026-10-29 엣지 한영] 숫자 칸 inputmode — 터치 기기에서만(app.js)
  function itemName(code){ return (typeof _stAcName==='function') ? (_stAcName(code) || '') : ''; }
  function slotName(code){ return (typeof _itemSlotName==='function') ? _itemSlotName(code) : null; }
  function atkLabel(v){ return (typeof ATK_SPEED_LABEL!=='undefined' && ATK_SPEED_LABEL[v]) || v; }
  function dbReady(){
    if(typeof ITEM_DB!=='undefined' && ITEM_DB && ITEM_DB.length) return Promise.resolve();
    if(typeof loadItemDB==='function'){ try{ return Promise.resolve(loadItemDB()).catch(()=>{}); }catch(e){ return Promise.resolve(); } }
    return Promise.resolve();
  }
  // 한글 단위 — 「2억 4,500만」 (정찰 거래1판 §2-C ① · 원본에 같은 표기가 없어 여기 둔다)
  function kor(n){ n = Number(n)||0; if(!n) return ''; const eok=Math.floor(n/1e8), man=Math.floor((n%1e8)/1e4), rest=n%1e4; let s='';
    if(eok) s+=eok+'억'; if(man) s+=(s?' ':'')+man.toLocaleString('ko-KR')+'만'; if(rest) s+=(s?' ':'')+rest.toLocaleString('ko-KR'); return s+((eok||man)?'':' 메소'); }

  // ── 맵 목록 — [2026-11-08 사냥터 자리] js/map-search.js(window.MapSearch)의 데이터 · 찾기를 빌린다(첫 로드에 이미 실린 작은 파일 · JSON 은 _load 때 한 번 받는다)
  //   받는 때 = 자리 거래 목록 · 사냥터 등록 · 사냥터 글이 있는 프로필. 첫 로드 · 아이템 거래소에서는 받지 않는다(속도).
  //   글에는 이름 · mapId 만 있다(서버). 지역 · 그림 유무(image null = 그림 없음)는 이 목록에서 읽는다.
  let MAPS = null;
  function mapsReady(){
    if(MAPS) return Promise.resolve(MAPS);
    const M = window.MapSearch; if(!M || typeof M._load!=='function') return Promise.resolve(null);
    return Promise.resolve(M._load()).then(list => { MAPS = new Map((list || []).map(m => [m.name, m])); return MAPS; }).catch(() => null);
  }
  function mapOf(name){ return MAPS ? (MAPS.get(name) || null) : null; }
  function mapName(p){ return p.mapName || p.itemName || ''; }
  function mapRegion(name){ const m = mapOf(name); return m ? (m.region || '') : ''; }
  // 그림 — assets/map/map_{mapId}.png. mapId 가 없거나 목록에 그림이 없으면(image null) '' → 자리표시
  function mapImg(name, id){ const m = mapOf(name); if(m && !m.image) return ''; const n = Number.isInteger(id) ? id : (m && Number.isInteger(m.mapId) ? m.mapId : null); return n ? 'assets/map/map_'+n+'.png' : ''; }
  function mapsFor(rows){ return rows.some(p => p.scope==='map') ? mapsReady() : Promise.resolve(); }   // 사냥터 글이 있을 때만 받는다(프로필)

  // ── 해시 ──────────────────────────────────────────────────────────────────
  //   [2026-11-08 두 페이지] 탭(아이템 · 자리)을 걷고 셸 메뉴 둘로 나눴다 — 목업 dev_trade_pages_20261108 A① · B · 정찰 거래두페이지_20261108 §4
  //   #trade                           아이템 거래소(목록 · .lz-list · 칩 · 검색)
  //   #trade/seat                      자리 거래(보스 손님 자리 넷 · 같은 목록 부품) — 메뉴 「자리 거래」 = app.js showPage('trade-seat')
  //   #trade/new?scope=item&id=1122000 등록(아이템) · #trade/new?scope=seat&boss=horntail 등록(손님 자리)
  //   #trade/new?scope=map&map=망각의 길 2   [2026-11-08 사냥터 자리] 등록(사냥터 · 이름은 맵 목록에 있어야 한다 — renderRegister 가 본다)
  //   #trade/mine                      [2026-11-08 판 B2] #profile?tab=sell 로 바꾼다(render 첫 줄 · 보통은 app.js 가 먼저)
  //   #trade?item=1122000              [2026-11-07 D] 아이템 페이지 「거래소에서 보기」 — 그 품목을 축으로 목록(주소는 #trade 로 바꾼다)
  //   #trade/new?scope=item&id=…&sid=…&rid=…&price=…&qty=…   [2026-11-07 앱 판 3] 정산시트 장비 줄(보유 · 판매중 (거래)) — 품목 · 팝니다 · 수량 · 개당 가격 잠김 · 옵션 카드만 사람이
  function parseHash(){
    const h = (location.hash||'').replace(/^#/, '');
    if(!/^trade(\/|\?|$)/.test(h)) return { view:'root', kind:'item' };
    const rest = h.slice(5).replace(/^\//, '');
    if(rest.charAt(0)==='?'){ const it = parseInt(new URLSearchParams(rest.slice(1)).get('item')||'', 10); return { view:'root', kind:'item', item: isNaN(it) ? null : it }; }
    if(rest==='seat') return { view:'root', kind:'seat' };
    if(rest==='mine') return { view:'mine' };
    const m = rest.match(/^new(?:\?(.*))?$/);
    if(m){
      const q = new URLSearchParams(m[1]||'');
      const scope = q.get('scope')==='seat' ? 'seat' : (q.get('scope')==='map' ? 'map' : 'item');
      const id = parseInt(q.get('id')||'', 10);
      const boss = q.get('boss')||'';
      const map = (q.get('map')||'').trim().slice(0, 60);
      const sid = q.get('sid')||'', rid = q.get('rid')||'', pr = parseInt(q.get('price')||'', 10), qt = parseInt(q.get('qty')||'', 10);
      const sheet = (scope==='item' && /^[A-Za-z0-9_-]{1,128}$/.test(sid) && /^[A-Za-z0-9]{1,32}$/.test(rid))
        ? { sid, rid, price: (pr > 0) ? pr : 0, qty: (qt > 0) ? qt : 1 } : null;
      return { view:'new', scope, id: isNaN(id)?null:id, boss: SEATS[boss]?boss:null, map: (scope==='map' && map) ? map : null, sheet };
    }
    return { view:'root', kind:'item' };
  }
  function listHash(kind){ return kind==='seat' ? '#trade/seat' : '#trade'; }   // [2026-11-08 두 페이지] 목록 주소 — 옛 자리 탭 상태로 #trade 에 오던 길(등록 뒤 · 되돌아가기)
  // 해시 이동 — state 에 mlPage:'trade' 를 넣어야 popstate(app.js)가 이 페이지로 되돌아온다(정찰 §4-A). pushState 는 hashchange 를 안 내므로 직접 연다
  function go(h){
    try{ history.pushState({mlPage:'trade'}, '', location.pathname + location.search + h); }catch(e){ location.hash = h; return; }
    if(typeof handleHashChange==='function') handleHashChange();
  }
  // [2026-11-08 판 B2] 프로필 페이지로 — 내 것(uid 없음 · 내 uid) = #profile?tab= · 남의 것 = #profile/{uid}. 목록 자리를 먼저 적어 둔다(뒤로 가기 복원)
  function goProfile(uid, tab){
    saveListState();
    const u = user(), me = !uid || (u && uid===u.uid);
    if(typeof lzGoProfile==='function'){ lzGoProfile(me ? '' : uid, me ? (tab || 'sell') : ''); return; }
    go(me ? '#profile?tab=' + (tab || 'sell') : '#profile/' + encodeURIComponent(uid));
  }
  // [2026-11-08 판 B2] 목록 자리 — 쪽 번호 · 치다 만 검색어 · 스크롤을 목록 기록(history.state.trd)에 적는다.
  //   프로필(페이지)에 갔다가 뒤로 오면 render 가 읽어 되살린다(탭 · 칩 · 정렬 · 고른 품목은 모듈 상태로 원래 남는다). 다시 읽기는 그대로 한다.
  //   적는 때 = 프로필로 가기 직전 · 쪽 바꿈 · 검색 글자 · 스크롤(150ms 묶음) — 드롭다운 「프로필」 · 메뉴처럼 이 파일 밖에서 떠나도 남게.
  //   [2026-11-08 두 페이지] 자리 거래(#trade/seat)도 view 'root' 다(parseHash) — 두 페이지 다 적고, 기록은 주소마다 따로 남는다.
  function saveListState(){
    if(!st.active || parseHash().view!=='root') return;
    const el = page(), q = el && $('[data-trd-q]', el);
    const trd = { page: st.page || 1, q: q ? q.value : '', y: Math.round(window.scrollY || 0) };
    try{ history.replaceState(Object.assign({}, history.state || {}, { trd }), '', location.href); }catch(e){}
  }
  window.addEventListener('scroll', () => { if(!st.active) return; clearTimeout(st.svT); st.svT = setTimeout(saveListState, 150); }, { passive:true });

  // ── 렌더 ──────────────────────────────────────────────────────────────────
  // [2026-09-18 거래1b] 목록은 공개다(규칙 tradePosts read:true · 비로그인도 본다). 등록·내 글만 로그인 → 마스터 게이트(공개 전, 1a 그대로)
  function render(){
    const el = page(); if(!el) return;
    tipHide(true); memoHide();
    st.route = parseHash();
    // [2026-11-08 판 B2] 옛 내 글 주소 — 프로필 페이지로(기록 안 쌓음 · 보통은 app.js handleHashChange 가 먼저 바꾼다)
    if(st.route.view==='mine'){
      try{ history.replaceState(history.state, '', location.pathname + location.search + '#profile?tab=sell'); }catch(e){}
      if(typeof handleHashChange==='function') handleHashChange();
      return;
    }
    // [2026-11-07] 거래가 닫힌 사람(마스터 아님 · config/site.tradeOpen 없음)이 목록 주소로 왔다 — 빈 상태 부품(.empty-state) 한 줄 + 홈. app.js showPage 가 여기로 보낸다
    //   [2026-11-08 두 페이지] 자리 거래(#trade/seat)도 같은 안내
    if(st.route.view==='root' && settled() && !canUse()){ view(closedHTML()); const h = $('[data-trd-home]', el); if(h) h.addEventListener('click', () => { if(typeof showPage==='function') showPage('dashboard', null); }); return; }
    if(st.route.view==='new'){
      if(!settled()){ view(shell('<div class="trd-lead-c">로그인 상태를 확인하고 있어요…</div>')); return; }
      if(!user()){ view(shell(loginCardHTML())); const b = $('[data-trd-login]', el); if(b) b.addEventListener('click', ()=>{ if(typeof discordLogin==='function') discordLogin(); }); return; }
      if(!canUse()){ view(shell('<div class="alert"><span>거래는 준비 중이에요 · 곧 열려요</span></div>')); return; }
      renderRegister(); return;
    }
    // [2026-11-08 두 페이지] 페이지가 바뀌면(아이템 ↔ 자리) 고른 품목 · 즐겨찾기만을 푼다 — 옛 탭 바꾸기와 같은 규칙. 같은 페이지로 돌아오면(뒤로 가기 · 등록 뒤) 그대로
    if(st.route.kind!==st.kind){ st.kind = st.route.kind; st.axis = null; st.fav = false; st.done = false; }   // [2026-11-10] 완료 글 포함도 즐겨찾기만과 같이 푼다
    else if(st.axis && pageOf(st.axis.scope)!==st.kind) st.axis = null;   // [2026-11-08 사냥터 자리] 자리 거래의 축 = 보스(seat) 또는 사냥터(map)
    if(st.route.item){   // [2026-11-07 D] 아이템 페이지에서 — 그 품목을 축으로(검색칸에 이름이 들어간다 · renderList)
      st.axis = { scope:'item', code: st.route.item }; st.kind = 'item'; st.fav = false; st.done = false;
      try{ history.replaceState(history.state, '', location.pathname + location.search + '#trade'); }catch(e){}
      st.route = parseHash();
    }
    st.restore = (history.state && history.state.trd) || null;   // [2026-11-08 판 B2] 프로필에서 뒤로 왔다 — loadPosts 가 쪽 · 검색 글자 · 스크롤을 되살린다
    renderList();
  }
  function shell(inner){ return '<div class="trd-reg">' + inner + '</div>'; }
  // [2026-11-08 두 페이지] 뼈대 — 머리(제목 · 설명 · 검색 · 인기) → 광고 띠 → 본문. 섹션 안에 한 번만 만들고 칸 안만 다시 그린다.
  //   광고 상자를 다시 만들면 lz-ads.js 가 새 상자로 보고 광고를 또 부른다(상자마다 한 번 · KRDS §3-27) — 그래서 상자는 지우지 않고 숨기기만 한다.
  //   자리 ID — 아이템 T1 · 자리 T2(강화 시뮬 I1 과 다른 자리). lz-ads.js AD_ON 에 아직 없어 상자째 숨는다(켜는 것은 사람 결정 · 보고).
  //   한 덩어리 블록 흐름이라 간격이 강화 시뮬(#page-items) 머리와 같다(섹션의 flex gap 은 뼈대와 도구 설명 사이에만 선다).
  function view(body, top, ad){
    const el = page(); if(!el) return;
    let sk = el.querySelector(':scope > [data-trd-sk]');
    if(!sk){
      el.insertAdjacentHTML('afterbegin', '<div data-trd-sk><div data-trd-top></div>'
        + '<div data-trd-ad="item" hidden><div class="lz-ad" data-lz-ad="T1"></div></div>'
        + '<div data-trd-ad="seat" hidden><div class="lz-ad" data-lz-ad="T2"></div></div>'
        + '<div data-trd-v></div></div>');
      sk = el.querySelector(':scope > [data-trd-sk]');
    }
    $('[data-trd-top]', sk).innerHTML = top || '';
    $$('[data-trd-ad]', sk).forEach(a => { a.hidden = a.dataset.trdAd !== ad; });
    if(ad && window.lzAdsFill) window.lzAdsFill();   // [2026-11-13 T1 · T2 켬] 뼈대가 showPage 뒤에 서거나 두 목록을 주소로 오가도 처음 보인 띠를 채운다(채운 상자는 다시 안 채움)
    // [2026-11-12 거래소 열기 판 A] 아래 설명 문단(index.html · 정적 두 개)도 그 페이지 것만 — 광고 상자와 같은 방식(숨기기만 · 지우지 않는다)
    //   목록이 아닌 화면(등록 · 닫힘 안내)은 주소의 갈래로 정한다: 자리 거래 목록 · 보스 자리 · 사냥터 자리 등록 = 자리 문단 · 그 밖 = 아이템 문단
    const r = st.route || {}, seat = ad ? ad==='seat' : (r.view==='root' ? r.kind==='seat' : (r.scope==='seat' || r.scope==='map'));
    $$(':scope > [data-lz-tooldesc]', el).forEach(p => { p.hidden = (p.dataset.lzTooldesc==='trade-seat') !== seat; });
    $('[data-trd-v]', sk).innerHTML = body;
  }
  function closedHTML(){ return '<div class="empty-state" data-trd-closed><h3>거래소는 곧 열려요</h3><p><button type="button" class="btn btn-fill" data-trd-home>홈으로</button></p></div>'; }
  function loginCardHTML(){
    return '<div class="card trd-login">'
      + '<div class="trd-lead">등록하려면 로그인이 필요해요 · 로그인 후 이 화면으로 돌아와요</div>'
      + '<div class="trd-help">디스코드로 로그인하면 글에 내 디스코드 ID 가 붙어 상대가 바로 연락할 수 있어요.</div>'
      + '<button class="discord-btn" type="button" data-trd-login><span class="material-icons" aria-hidden="true">login</span> 로그인</button>'
      + '</div>';
  }

  // ── 목록(#trade) ──────────────────────────────────────────────────────────
  // [2026-11-06 앱 판 2a] 조회는 한 번 — 서버 functions/trade_core.js tradePublicQuery 와 같은 조건 · 정렬(status · hidden · key|scope · bumpedAt 3일 안 · 내림차순 · 50건).
  //   코드를 가져오지 않는다(서버 파일) — 값 · 조건을 같이 맞춘다. 끝남 대기 글(expiresAt 지남 · 정리 전)만 받은 뒤 여기서 뺀다.
  //   읽기는 공개다(규칙 tradePosts read:true) — 비로그인도 목록을 본다. 등록·연락만 로그인 게이트.
  function renderList(){
    const el = page(); if(!el) return;
    view(listHTML(), headHTML0(), st.kind);
    if(typeof _searchFieldBind==='function') _searchFieldBind(el);
    bindList(el);
    paintPop(el);
    dbReady().then(() => { if(st.active && parseHash().view==='root' && page()===el) paintPop(el); });   // [2026-11-10 인기 두 줄] 즐겨찾기 이름은 아이템 DB 가 있어야 한다 — 목록을 기다리지 않고 DB 가 오면 바로 그린다
    loadPosts(el);
    if(st.focusQ){ st.focusQ = false; const q = $('[data-trd-q]', el); if(q) q.focus(); }   // [2026-11-08 사냥터 자리] 등록 「바꾸기」 — 자리 거래 검색칸으로
    if(st.axis) dbReady().then(() => {
      if(!st.active || parseHash().view!=='root') return;
      const q = $('[data-trd-q]', el); if(q && !q.value){ q.value = axisName(st.axis); q.dispatchEvent(new Event('input', {bubbles:true})); }
      const ec = $('[data-trd-empty]', el); if(ec) ec.textContent = emptyText();   // [2026-11-12] 목록이 DB 보다 먼저 그려졌으면 「아이템 1302001」 → 품목 이름
    });
  }
  // [2026-11-08 두 페이지] 머리 — 강화 시뮬 머리 1:1(목업 B · 세로 순서 고정): 제목 → 한 줄 설명 → 가운데 검색(.it-hero 자리 · 속은 메인 통합 검색 부품 .hm-sr) → 인기(.it-chips)
  //   검색칸 = 메인 부품 그대로(.hm-sr · .mh-searchbar · .GG · .st-ac-pop.rs-jlist.hm-sr-pop · KRDS §3-36 ①) — 옛 × 비우기 자리에 .GG(누르면 Enter 와 같다)
  const PAGE_HEAD = {
    item: { t:'아이템 거래소', d:'메이플랜드 아이템을 팝니다 · 삽니다 글로 올리고 찾아봐요', l:'품목 검색', ph:'아이템 이름으로 찾기' },
    seat: { t:'자리 거래', d:'보스 손님 자리와 사냥터 자리를 팝니다 · 삽니다 글로 올리고 찾아봐요', l:'자리 검색', ph:'보스 · 사냥터 이름으로 찾기' },   // [2026-11-08 사냥터 자리] 설명 ㉮ · 자리표시 글자(목업 dev_trade_mapseat_20261108)
  };
  function headHTML0(){
    const H = PAGE_HEAD[st.kind] || PAGE_HEAD.item;
    return '<div data-trd-hd>'
      + '<div class="top-bar"><div><h1 class="page-title">'+H.t+'</h1><p class="page-desc">'+H.d+'</p></div></div>'
      + '<div class="it-hero">'
      +   '<div class="hm-sr">'
      +     '<div class="mh-searchbar"><div class="mh-field mh-field-search">'
      +       '<label class="mh-field-label" for="trdQ">'+H.l+'</label>'
      +       '<input id="trdQ" type="text" placeholder="'+H.ph+'" autocomplete="off" data-trd-q>'
      +     '</div><button type="button" class="mh-search-btn" aria-label="검색" data-trd-go>.GG</button></div>'
      +     '<div class="st-ac-pop rs-jlist hm-sr-pop" role="listbox" aria-label="검색 결과" data-trd-ac hidden></div>'
      +   '</div>'
      +   '<div class="it-chips" data-trd-pop></div>'   // [2026-11-13] 인기가 0 이어도 자리(min-height 34)를 늘 남긴다 — 필터 줄 자리가 글 있음 · 0건에서 같다(목업 dev_trade_adpos_20261113 ②) · 즐겨찾기 줄은 뺐다(사용자 결정)
      + '</div>'
      + '</div>';
  }
  function listHTML(){
    return '<div data-trd-lv>'
      + '<div class="trd-lt"><div class="trd-kinds" data-chips></div></div>'
      + '<div class="card lz-listwrap"><table class="lz-list no-mhead is-trade"><thead><tr data-h></tr></thead><tbody data-b><tr><td><div class="trd-lead-c">불러오는 중…</div></td></tr></tbody></table></div>'
      + '<div data-pager></div>'
      + '</div>';
  }
  // [2026-11-08 두 페이지] 인기 — 받은 목록(bumpedAt 3일 안 · 50건) 안에서 센다 · 읽기 0.
  //   아이템 = 글 많은 품목 3 / 자리 = 보스 넷 · 사냥터를 섞어 글 많은 순 3.
  //   고른 품목이 있으면 그 품목만 받으므로 세지 않고 앞서 센 값을 쓴다(처음부터 고른 채 왔으면 센 값이 없다 → 받은 뒤 줄 숨김).
  //   [2026-11-10 인기 두 줄] 사용자 결정 11-10(목업 dev_trade_poprow_20261110 A①) — 인기 줄(칩 앞 순위 숫자 1 · 2 · 3 · 거래만) · 즐겨찾기 줄(별 머리말 · 아이템 거래소만)
  //     을 나눴다. 인기가 0 이면 즐겨찾기로 대신 채우지 않고 줄을 숨긴다. 즐겨찾기는 기기 저장(lz_item_fav · 로그인 무관) 앞 3개 · 0 이면 숨김.
  //   [2026-11-08 사냥터 자리] 자리 키 = 보스 키(horntail …) · 사냥터는 'map:{이름}'(글 키와 같은 모양)
  //   [2026-11-29 검색 트렌드] 아이템 거래소는 「급상승」 먼저(사용자 결정 2026-11-29) — 받은 목록(읽기 0) 안에서
  //     새 글(createdAt) 최근 24시간 vs 그 전 24시간 · 품목마다 「올린 사람 수」로 센다(같은 사람의 지웠다 다시 올림 · 여러 글은 하나 · 수정 · 끌어올리기는 createdAt 이 안 바뀜).
  //     순위 = 사람 수↓ · 같으면 코드↑ / 오른 계단 = 앞 순위 − 지금 순위(> 0) · 앞 24시간에 없던 품목 = NEW · 후보 = 지금 24시간 2명 이상(표본 문턱).
  //     유효 3 미만이면 「인기」(지금 열린 글을 올린 사람 수 · 같은 규칙)로 · 임의 계단을 만들지 않는다. 자리 거래는 인기 그대로.
  //     한계: 받은 목록 = 열린 글 · bumpedAt 3일 · 50건 — 끝난 · 지운 글은 못 센다(설계 · 결정대기 2026-11-29).
  const RISE_MIN = 2, DAY_MS = 86400000;
  function popCount(rows){
    const n = {}, first = {}, who = {}, keyOf = p => st.kind==='seat' ? (p.scope==='map' ? (mapName(p) ? 'map:'+mapName(p) : null) : (SEATS[p.bossKey] ? p.bossKey : null)) : (Number(p.itemCode) || null);
    rows.forEach((p, i) => { const k = keyOf(p); if(k==null) return; const a = p.authorUid || p.id; who[k] = who[k] || {}; if(who[k][a]) return; who[k][a] = 1; n[k] = (n[k] || 0) + 1; if(!(k in first)) first[k] = i; });
    return Object.keys(n).sort((a, b) => (n[b] - n[a]) || (first[a] - first[b])).slice(0, 3).map(k => st.kind==='seat' ? k : Number(k));
  }
  function riseCount(rows, now){
    const win = (from, to) => { const m = {}; rows.forEach(p => { const c = Number(p.itemCode), t = tsMs(p.createdAt); if(!c || !(t >= from && t < to)) return; (m[c] = m[c] || new Set()).add(p.authorUid || p.id); });
      const ranked = Object.keys(m).map(c => [Number(c), m[c].size]).sort((x, y) => (y[1] - x[1]) || (x[0] - y[0])); const rk = {}; ranked.forEach((x, i) => { rk[x[0]] = i + 1; }); return { m, ranked, rk }; };
    const cur = win(now - DAY_MS, now + 60000), prev = win(now - 2 * DAY_MS, now - DAY_MS);
    const cand = [];
    cur.ranked.forEach(([c, k]) => { if(k < RISE_MIN) return; const r = cur.rk[c], pr = prev.rk[c];
      if(!pr) cand.push({ c, new: 1, r }); else if(pr - r > 0) cand.push({ c, up: pr - r, r }); });
    cand.sort((x, y) => ((y.new || 0) - (x.new || 0)) || ((y.up || 0) - (x.up || 0)) || (x.r - y.r));
    return cand.slice(0, 3);
  }
  // 칩 — n 이 있으면 그림 앞 순위 숫자(.lz-sub · 인기 줄만)
  function popChip(data, img, nm, isMap, n, tail){ return '<span class="it-rank-item" role="button" tabindex="0" '+data+'>'+(n ? '<span class="lz-sub">'+n+'</span>' : '')
    + (img ? '<img class="rk-ico'+(isMap ? ' is-map' : '')+'" src="'+esc(img)+'" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '')+'<span class="rk-name">'+esc(nm)+'</span>'+(tail || '')+'</span>'; }
  function popHTML(){
    const rise = st.kind==='seat' ? null : st.rise;
    if(rise && rise.length >= 3) return '<span class="it-rank-label" title="최근 24시간 새로 올라온 글(올린 사람 수) 순위가 그 전 24시간보다 오른 계단 · 가격 변동이 아니라 거래 활동 · NEW = 그 전 24시간에 없던 품목 · 지금 열린 글 가운데 최근 50건 안에서만 셉니다(끝났거나 지운 글은 빠짐)">급상승</span>'
      + rise.map(x => popChip('data-pop-code="'+x.c+'"', icon(x.c), itemName(x.c) || ('아이템 '+x.c), false, 0,
        x.new ? '<span class="it-rank-chg is-new"><span class="trd-vh">, </span>NEW<span class="trd-vh"> 새로 들어옴</span></span>'
              : '<span class="it-rank-chg is-up"><span class="trd-vh">, </span><span class="g" aria-hidden="true">▲</span>'+x.up+'<span class="trd-vh">계단 오름</span></span>')).join('');
    const top = st.pop[st.kind] || [];
    const seatChip = (k, i) => { if(k.indexOf('map:')===0){ const nm = k.slice(4); return popChip('data-pop-map="'+esc(nm)+'"', mapImg(nm, null), nm, true, i+1); }
      return popChip('data-pop-seat="'+k+'"', SEAT_ICON[k] ? icon(SEAT_ICON[k]) : '', SEATS[k]+' 손님 자리', false, i+1); };
    if(!top.length) return '';
    return '<span class="it-rank-label" title="'+(st.kind==='seat' ? '지금 열린 최근 3일 글이 많은 자리' : '지금 열린 최근 3일 글을 올린 사람이 많은 품목(같은 사람 글은 하나로) · 최근 50건 안에서만 셉니다')+'">인기</span>' + (st.kind==='seat' ? top.map(seatChip) : top.map((c, i) => popChip('data-pop-code="'+c+'"', icon(c), itemName(c) || ('아이템 '+c), false, i+1))).join('');
  }
  // [2026-11-13] 인기가 0 이어도 줄은 숨기지 않는다(빈 자리 34 · 11-10 「0 이면 숨김」을 되돌림 · 목업 dev_trade_adpos_20261113 ②)
  function paintPop(el){
    const b = $('[data-trd-pop]', el); if(b) b.innerHTML = popHTML();
  }

  // 축(고른 품목) — 해시에 싣지 않는다(글 상세·품목 딥링크는 2판). 화면 상태 하나로만 둔다
  //   [2026-11-08 사냥터 자리] 사냥터 축 = {scope:'map', name} · 키 'map:{이름}'(함수 18b90fb 와 같은 모양)
  function axisKey(a){ return a.scope==='seat' ? ('seat:'+a.boss) : (a.scope==='map' ? ('map:'+a.name) : ('item:'+a.code)); }
  function axisName(a){ return a.scope==='seat' ? (SEATS[a.boss]+' 손님 자리') : (a.scope==='map' ? a.name : (itemName(a.code) || ('아이템 '+a.code))); }
  function axisQuery(a){ return a.scope==='seat' ? ('scope=seat&boss='+a.boss) : (a.scope==='map' ? ('scope=map&map='+encodeURIComponent(a.name)) : ('scope=item&id='+a.code)); }

  // [2026-11-08 사냥터 자리] 쿼리 — 아이템 거래소 = scope item 하나 · 자리 거래 = scope seat(3일) + scope map(1일) 둘 · 고른 품목 = 그 키 하나(그 종류의 일수).
  //   각 50건 · 색인은 있는 것 그대로(status · hidden · scope|key · bumpedAt DESC — 함수 trade_core tradePublicQuery 와 같은 모양).
  function listQueries(){
    const base = () => window.db.collection('tradePosts').where('status','==','open').where('hidden','==',false);
    const tail = (q, scope) => q.where('bumpedAt','>=', new Date(Date.now() - listMs(scope))).orderBy('bumpedAt','desc').limit(50);
    if(st.axis) return [tail(base().where('key','==', axisKey(st.axis)), st.axis.scope)];
    return (st.kind==='seat' ? ['seat','map'] : ['item']).map(s => tail(base().where('scope','==', s), s));
  }
  // [2026-11-10 완료 글] 「완료 글 포함」을 켤 때만 — 거래중 쿼리와 같은 갈래에서 status done · doneAt 30일 안 · doneAt↓ · 각 50건(설계 거래상태목록 결정 1 · 색인 status · hidden · scope|key · doneAt DESC)
  //   끝남 대기 거름(expiresAt)은 안 한다 — 완료 글은 기간이 지나도 보존 동안 남는 글이다. 실패하면 null(거래중은 그대로 · 한 줄 문구)
  function doneKey(){ return st.axis ? axisKey(st.axis) : st.kind; }
  function loadDone(){
    const base = () => window.db.collection('tradePosts').where('status','==','done').where('hidden','==',false);
    const tail = q => q.where('doneAt','>=', new Date(Date.now() - DONE_DAYS * 86400000)).orderBy('doneAt','desc').limit(50);
    const qs = st.axis ? [tail(base().where('key','==', axisKey(st.axis)))] : (st.kind==='seat' ? ['seat','map'] : ['item']).map(s => tail(base().where('scope','==', s)));
    return Promise.all(qs.map(q => q.get()))
      .then(ss => [].concat.apply([], ss.map(s => s.docs.map(d => Object.assign({id:d.id}, d.data())))).sort((a, b) => tsMs(b.doneAt) - tsMs(a.doneAt)))
      .catch(e => { console.warn('[trade] 완료 글', e && e.code, e && e.message); return null; });
  }
  function keepDone(key, rows){ if(rows) st.doneRows[key] = rows; st.doneErr = !rows; }
  function loadPosts(el){
    const seq = ++st.listSeq;
    st.page = 1;
    st.doneRows = {}; st.doneErr = false;   // [2026-11-10] 거래중을 다시 읽을 때만 완료 캐시를 같이 비운다(신선도가 같다 · 설계 결정 4)
    if(!window.db){ st.rows = []; paintList(el); return; }
    const dk = doneKey();
    // 자리 거래는 맵 목록도 같이 기다린다(사냥터 줄 지역 · 그림 유무 · 들어올 때 한 번) · 완료 글 포함이 켜져 있으면 완료 쿼리도 같이(실패는 loadDone 안에서 삼킨다)
    Promise.all([dbReady(), Promise.all(listQueries().map(q => q.get())), st.kind==='seat' ? mapsReady() : null, st.done ? loadDone() : null]).then(r => {
      if(seq!==st.listSeq || !st.active || parseHash().view!=='root') return;
      if(st.done) keepDone(dk, r[3]);
      const now = Date.now();
      // 둘을 합쳐 bumpedAt 내림차순(받은 순서가 같으면 그대로 — 정렬은 안정)
      st.rows = [].concat.apply([], r[1].map(s => s.docs.map(d => Object.assign({id:d.id}, d.data()))))
        .filter(p => tsMs(p.expiresAt)===0 || tsMs(p.expiresAt) > now)
        .sort((a, b) => tsMs(b.bumpedAt) - tsMs(a.bumpedAt));
      if(!st.axis){ st.pop[st.kind] = popCount(st.rows); st.rise = st.kind==='seat' ? null : riseCount(st.rows, now); }   // [2026-11-08 두 페이지] 인기 — 고른 품목 없이 받은 목록에서만 센다 · [2026-11-29] 아이템은 급상승도
      paintPop(el);
      const rs = st.restore; st.restore = null;   // [2026-11-08 판 B2] 뒤로 가기 복원 — 쪽 번호(paintList 가 마지막 쪽으로 맞춘다) · 치다 만 검색어 · 스크롤
      if(rs) st.page = Math.max(1, Number(rs.page) || 1);
      paintList(el);
      if(rs){
        const q = $('[data-trd-q]', el);
        if(q && rs.q && !st.axis) q.value = rs.q;   // 글자만 되살린다(input 을 쏘지 않는다 — 드롭다운이 다시 뜨지 않게)
        requestAnimationFrame(() => { window.scrollTo(0, Number(rs.y) || 0); });
      }
    }).catch(e => {
      if(seq!==st.listSeq) return;
      console.warn('[trade] 목록', e && e.code, e && e.message);
      const b = $('[data-b]', el); if(b) b.innerHTML = '<tr><td colspan="'+(st.kind==='seat'?8:9)+'"><div class="alert trd-err"><span>목록을 불러오지 못했어요</span></div></td></tr>';
    });
  }
  function favSet(){ const f = (typeof _itemFavs==='function') ? _itemFavs() : []; return new Set((f||[]).map(Number)); }
  // [2026-11-07 앱 판 3] 판매 방식 — 글 sellMethod(시트 판매 칸 값 · functions/trade_core.js TRADE_SELL_METHODS). 없는 옛 글 · 직접 등록 = '올림'
  const SELL_GROUP = { '보유':0, '올림':1, '등록':2 };
  function sellOf(p){ return Object.prototype.hasOwnProperty.call(SELL_GROUP, p.sellMethod) ? p.sellMethod : '올림'; }
  function noOpts(p){ return isEquip(p) && !Object.keys(p.opts || {}).length && !(Number(p.plus) > 0) && !p.gem && p.lev == null; }
  function amtOf(p){ return (Number(p.price)||0) * (Number(p.qty)||1); }
  function listRows(){
    const favs = favSet(), keep = p => (st.side==='all' || p.type===st.side) && (!st.fav || favs.has(Number(p.itemCode)));
    // [2026-11-10 완료 글] 완료 묶음 — 구분 · 즐겨찾기만 거름은 완료 글에도 같이 건다. 거래중으로 받았다가 그 뒤 완료로 받은 글은 완료 쪽만 남긴다
    const d = st.done ? (st.doneRows[doneKey()] || []).filter(keep) : [], dIds = new Set(d.map(p => p.id));
    const r = st.rows.filter(p => keep(p) && !dIds.has(p.id));
    const byPrice = (a,b) => (Number(a.price)||0) - (Number(b.price)||0), byAmt = (a,b) => amtOf(a) - amtOf(b);
    if(st.sort==='price'){ r.sort(byPrice); d.sort(byPrice); }
    if(st.sort==='amt'){ r.sort(byAmt); d.sort(byAmt); }
    // [2026-11-07 앱 판 3] 최근순은 판매 방식으로 묶는다 — 보유 중 → 판매중 (거래) → 판매중 (거래소) · 묶음 안은 받은 순서(bumpedAt↓ · 정렬은 안정) · 받은 50건 안에서(읽기 변화 0)
    if(st.sort==='recent') r.sort((a,b) => SELL_GROUP[sellOf(a)] - SELL_GROUP[sellOf(b)]);
    // [2026-11-10] 완료는 어느 정렬이든 거래중 뒤 묶음(설계 결정 7) — 최근순이면 doneAt↓(받은 순서) · 판매 방식 묶음은 거래중에만
    return r.concat(d);
  }
  function th(label, cls, key){
    const on = st.sort===key, dir = on ? (key==='recent' ? 'd' : 'a') : '';
    const ico = dir==='d' ? 'arrow_downward' : (dir==='a' ? 'arrow_upward' : 'unfold_more');
    return '<th class="sh-sortable'+(on?' is-on':'')+' '+cls+'" aria-sort="'+(dir==='d'?'descending':(dir==='a'?'ascending':'none'))+'"><button type="button" data-c="'+key+'">'+label+'<span class="material-icons">'+ico+'</span></button></th>';
  }
  function headHTML(){
    const end = '<th class="lz-pc lz-c-by">작성자</th>' + th('시간','lz-pc lz-c-num lz-c-when','recent') + '<th class="lz-c-act"></th>';
    return st.kind==='seat'
      ? '<th class="lz-c-chip">구분</th><th class="lz-c-name">자리</th><th class="lz-pc lz-c-place">지역</th><th class="lz-pc lz-c-nego">흥정</th>' + th('가격','lz-pc lz-c-num lz-c-unit','price') + end
      : '<th class="lz-c-chip">구분</th><th class="lz-c-name">아이템</th><th class="lz-pc lz-c-nego">흥정</th>' + th('개당 가격','lz-pc lz-c-num lz-c-unit','price') + '<th class="lz-pc lz-c-num lz-c-qty">수량</th>' + th('금액','lz-pc lz-c-num lz-c-amt','amt') + end;   // [2026-11-09 PC 가로 펼치기] 지역 · 흥정 열(KRDS §3-44 · ≥1200 · 폰은 .lz-pc 라 안 선다)
  }
  // [2026-11-09 거래 칩] 묶음 탭(사용자 결정 11-09 · 목업 dev_trade_chips_20261109 B′ · KRDS §3-44 「거래 화면 칩」) — [전체 · 팝니다 · 삽니다] [★ 즐겨찾기만] … [⏱ 최근순 · ⇅ 가격순] [글 올리기]
  //   동작 · data-c · aria-pressed 는 그대로(누름 처리는 [data-c] 하나) · 묶음은 role=group · 아이콘 16 글자 앞(Material Icons) · 이 줄의 파랑은 「글 올리기」 하나
  function chipsHTML(){
    const chip = (k, t, on, ic) => '<button type="button" class="trd-fchip'+(on?' on':'')+'" data-c="'+k+'" aria-pressed="'+(on?'true':'false')+'">'+(ic ? '<span class="material-icons" aria-hidden="true">'+ic+'</span>' : '')+t+'</button>';
    const seg = (lb, h) => '<div class="trd-seg" role="group" aria-label="'+lb+'">'+h+'</div>';
    // [2026-11-10 완료 글] 「완료 글 포함」 낱개(즐겨찾기만과 같은 결 · history · 기본 꺼짐 · 목업 dev_trade_status_20261110 확정안 — 구분 묶음 바로 뒤 · 자리 거래도)
    return seg('구분', chip('all','전체',st.side==='all') + chip('sell','팝니다',st.side==='sell') + chip('buy','삽니다',st.side==='buy'))
      + chip('done','완료 글 포함',st.done,'history')
      + (st.kind==='seat' ? '' : chip('fav','즐겨찾기만',st.fav,'star')) + '<span class="trd-sp"></span>'
      + seg('정렬', chip('recent','최근순',st.sort==='recent','schedule') + chip('price','가격순',st.sort==='price','swap_vert'))
      + '<button type="button" class="btn btn-primary btn-sm" data-trd-reg>글 올리기</button>';
  }
  // 그림 — 경로가 없으면 처음부터, 못 읽으면 자리표시로 바꾼다(빈 칸을 남기지 않는다 · KRDS §3-44)
  function holder(g){ return '<span class="lz-ico is-none material-icons" aria-hidden="true">'+g+'</span>'; }
  function glyph(){ return '<span class="material-icons" aria-hidden="true">map</span>'; }   // [2026-11-08 사냥터 자리] 검색 드롭다운 줄 자리표시(메인 .hm-sr-pop 규칙)
  //   [2026-11-08 사냥터 자리] 맵 그림은 .is-map(보간 · 모서리 — KRDS §3-44 맵 그림)
  function rowIco(p){ const g = p.scope==='item' ? 'inventory_2' : 'map', s = postIcon(p);
    return s ? '<img class="lz-ico'+(p.scope==='map' ? ' is-map' : '')+'" src="'+esc(s)+'" alt="" loading="lazy" data-g="'+g+'" onerror="LZTrade.ico(this)">' : holder(g); }
  // [2026-11-09 작성자 아바타] 작성자 동그라미 — 크기 = CSS 토큰 --avatar-xs 와 같은 값(width/height 속성으로 박아 밀림이 없다 · KRDS §3-45 .pf-av)
  //   사진 주소 검사는 서버 _tradeSafePhoto 와 같은 식. 통과 못 하면 · 없으면 · 못 읽으면(onerror) 디스코드 기본 마크(.is-dc)
  const AVATAR_XS = 22;
  function dcMark(){ return '<span class="pf-av is-dc" aria-hidden="true"><svg><use href="#ic-discord"/></svg></span>'; }
  function avatarHTML(u){
    const s = typeof u === 'string' && u.length <= 300 && /^https:\/\/cdn\.discordapp\.com\/[A-Za-z0-9_./?=&%-]*$/.test(u) ? u : '';
    return s ? '<img class="pf-av" src="'+esc(s)+'" alt="" loading="lazy" width="'+AVATAR_XS+'" height="'+AVATAR_XS+'" onerror="LZTrade.av(this)">' : dcMark();
  }
  // [2026-11-08 사냥터 자리] 사냥터 줄 둘째 줄 = 지역(맵 목록 · 없으면 비움)
  function placeOf(p){ return p.scope==='map' ? mapRegion(mapName(p)) : ''; }
  function rowHTML(p, favs){
    const n = v => (Number(v)||0).toLocaleString('ko-KR');
    const done = p.status==='done';   // [2026-11-10 완료 글] 완료 줄 ①′ — 구분 칸 칩 대신 · 흐린 줄(.is-ended) · 시간 = doneAt · 안내 줄 없음
    const seat = p.scope!=='item', tm = esc(done ? doneWhen(p) : when(p)), by = esc(p.authorName || '이름 없음'), nm = esc(postName(p)), qty = Number(p.qty)||1, place = esc(placeOf(p));   // seat = 자리 글(보스 · 사냥터 — 수량 · 장소 없음)
    const star = (!seat && favs.has(Number(p.itemCode))) ? '<span class="material-icons lz-star" title="즐겨찾기" aria-label="즐겨찾기">star</span>' : '';
    // [2026-11-18 판 af · 목업 trade_rows_20261118] 접힌 줄 = 두 줄 — 메모 칩 · 흥정불가 칩 · 안내 줄은 펼친 안쪽으로(메모 = 「메모」 줄 · 흥정 = 「흥정」 줄(폰) · 안내 = 맨 앞 .trd-rule)
    //   옛 2026-11-09 폰 셋째 줄(메모 · 흥정불가) · 2026-11-14 판 o 이름 옆 「메모」 칩(PC)을 걷었다
    // [2026-11-10] 흥정 가능 = 긍정 색(.is-ok · 연한 초록 바탕 + 초록 글자 · 테두리 없음) — 삽니다(초록 테두리)와 모양으로 갈린다
    const nego = '<td class="lz-pc">'+(p.nego==='yes' ? '<span class="trd-chip is-ok">흥정 가능</span>' : (p.nego==='no' ? '<span class="trd-chip is-no">흥정 불가</span>' : ''))+'</td>';   // 글자 = 등록 칩 NEGOS · 안 고른 글은 빈칸
    // [2026-11-08 판 B2] 작성자 = 프로필 페이지 링크(KRDS §3-45 .pf-by). [2026-11-09 작성자 아바타] 이름 왼쪽 아바타(.pf-av · 사용자 결정 11-09) — 옛 이름 오른쪽 회색 마크(.pf-dc)를 걷었다
    //   사진 주소는 서버가 cdn.discordapp.com 만 넣는다(functions _tradeSafePhoto) — 화면도 같은 검사 뒤에만 그린다. 없음 · 못 읽음(onerror) = 디스코드 기본 마크 · 누름 영역은 아바타 + 이름 하나
    const av = avatarHTML(p.authorPhoto);
    const byA = t => p.authorUid ? '<a class="pf-by" href="#profile/'+esc(encodeURIComponent(p.authorUid))+'" data-pf-uid="'+esc(p.authorUid)+'" title="'+by+' 프로필">'+av+t+'</a>' : '<span class="pf-by">'+av+t+'</span>';
    //   [2026-11-18 판 af] 둘째 줄(≤1199 쌓인 줄)의 판매자는 링크가 아니다 — 누르면 줄 누름(펼침) · 프로필은 펼친 안쪽 「작성자」 줄 · PC 판매자 열은 링크 그대로
    const byLine = '<span class="lz-by"><span class="n"><span class="pf-by">'+av+'<span>'+by+'</span></span></span><span>·</span><span class="t">'+tm+'</span></span>';
    const side = done ? '<span class="sh-badge">거래 완료</span>'   // [2026-11-10] 완료 = 중립 채움(CSS 줄 속성 data-status) · 팝 · 삽 구분은 위 필터 칩이 맡는다
      : (p.type==='buy' ? '<span class="sh-badge is-buy">삽니다</span>' : '<span class="sh-badge is-sell">팝니다</span>');   // [2026-11-07] 팝니다 파랑 · 삽니다 초록 테두리
    const sm = sellOf(p);   // 안내 줄 글자는 notesOf(펼친 안쪽 · 판 af)
    const xa = canXL(p) ? ' aria-expanded="'+(st.open[p.id] ? 'true' : 'false')+'" aria-controls="trdX-'+esc(p.id)+'"' : '';   // [2026-11-18 판 af] 줄 = 펼침 단추(화살표 없음) · 펼칠 것 없는 줄은 속성 없음
    return '<tr class="lz-row'+(done ? ' is-ended' : '')+'" tabindex="0" data-id="'+esc(p.id)+'"'+xa+(isEquip(p) ? ' data-tip' : '')+(done ? ' data-status="done"' : (p.type==='buy' ? '' : ' data-sm="'+sm+'"'))+'><td class="lz-c-chip">'+side+'</td>'
      + '<td class="lz-c-name"><div class="lz-nm">'+rowIco(p)+'<div class="lz-tx">'
      + '<div class="lz-l"><span class="lz-ttl" title="'+nm+'">'+nm+'</span>'+star+'<b class="lz-amt lz-m">'+n(amtOf(p))+'</b></div>'
      + '<div class="lz-l lz-m">'+(seat ? (place ? '<span class="lz-sub">'+place+'</span>' : '') : (qty > 1 ? '<span class="lz-sub">'+n(p.price)+' × '+n(qty)+'</span>' : ''))+byLine+'</div>'   // 「개당 × N」 = 수량 2 이상만(판 af)
      + '</div></div></td>'
      + (seat ? '<td class="lz-pc"><span class="lz-sub">'+place+'</span></td>'+nego+'<td class="lz-pc lz-c-num"><b>'+n(p.price)+'</b></td>'
              : nego+'<td class="lz-pc lz-c-num">'+n(p.price)+'</td><td class="lz-pc lz-c-num">'+n(qty)+'</td><td class="lz-pc lz-c-num"><b>'+n(amtOf(p))+'</b></td>')
      + '<td class="lz-pc">'+byA('<span class="lz-sub" title="'+by+'">'+by+'</span>')+'</td><td class="lz-pc lz-c-num"><span class="lz-sub">'+tm+'</span></td>'
      + '<td class="lz-c-act"><button type="button" class="mc-kebab" aria-label="더 보기" aria-haspopup="menu" aria-expanded="false" data-row-menu><span class="material-icons">more_vert</span></button></td></tr>';
  }
  // [2026-11-07 앱 판 3] 안내 줄 글자 — 보유 중 · 판매중 (거래소) · 옵션 없는 장비(파는 진행 글만) · [2026-11-18 판 af] 줄에서 펼친 안쪽 맨 앞으로 옮김(문장 그대로)
  function notesOf(p){
    if(p.type==='buy' || p.status==='done') return [];
    const sm = sellOf(p), a = [];
    if(sm==='보유') a.push('바로 거래할 수 있어요');
    if(sm==='등록') a.push('인게임 거래소에도 올려놨어요 · 팔렸을 수 있으니 판매자에게 연락해 보세요');
    if(noOpts(p)) a.push(sm==='등록' ? '옵션은 인게임 거래소에서 확인할 수 있어요' : '옵션은 판매자에게 물어보세요');
    return a;
  }
  // ── [2026-11-14 판 o B] 거래 글 펼침 — 줄 끝 화살표 단추로만 연다(E-1) · 줄 아래 tr.lz-edit(E-6 · 폰도) · 목업 dev_trade_expand_20261114(판 o 고침) · KRDS §3-44 ──
  //   마우스 올리기가 되는 기기 = 지금 툴팁 기준(touchLike)의 반대 — (hover:none) 아님 · 창 폭 > 768. 그 기기에서는 옵션 카드를 펼침에 넣지 않는다(그림 · 이름 툴팁이 한다 · 사용자 2026-11-14).
  //   펼칠 것(E-2) = 거래 장소 ‖ 가격 변동 ‖ 메모 · 마우스 올리기가 안 되는 기기는 + 장비 옵션. 없는 항목은 줄째 빠진다. 펼칠 것 없는 줄은 화살표 자리를 비운다(E-8 ① · 끝 칸 왼쪽 맞춤).
  function hasOpts(p){ return isEquip(p) && !noOpts(p); }
  function xInfo(p){
    const log = Array.isArray(p.priceLog) ? p.priceLog.filter(x => x && Number(x.from) > 0) : [];
    return { world: (p.scope==='item' && p.world && p.world!=='none') ? String(p.world) : '', log, memo: String(p.memo || '').trim(),
      card: !touchLike() ? false : (hasOpts(p) && typeof _renderItemTip==='function') };
  }
  function canX(p){ const x = xInfo(p); return !!(x.world || x.log.length || x.memo || x.card); }   // 남의 프로필 펼침 판정 — 판 af 에서 그대로
  // [2026-11-18 판 af] 거래 목록 줄 펼칠 것 = 위 ‖ 안내 ‖ 흥정 ‖ 문의 문구 복사(남의 진행 글) — 내 글 · 완료 글은 정보가 없으면 줄 누름 없음(목업 「엘릭서」 내 글)
  function canXL(p){ return canX(p) || !!notesOf(p).length || p.nego==='yes' || p.nego==='no' || !(isMine(p) || p.status==='done'); }
  // 화살표 = ⋮ 과 같은 부품(.mc-kebab · §3-43) · 콤보 상자 화살표 ∨/∧ · 이름표 펼치기 ↔ 접기 · 펼침 상태는 aria-expanded 로 읽힌다(따로 알림 영역 없음)
  function xBtn(id, open){
    return '<button type="button" class="mc-kebab" aria-label="'+(open ? '접기' : '펼치기')+'" aria-expanded="'+(open ? 'true' : 'false')+'" aria-controls="trdX-'+esc(id)+'" data-x><span class="material-icons" aria-hidden="true">'+(open ? 'expand_less' : 'expand_more')+'</span></button>';
  }
  function xSet(btn, open){
    if(!btn.hasAttribute('data-x')){ btn.setAttribute('aria-expanded', open ? 'true' : 'false'); return; }   // [2026-11-18 판 af] 거래 목록 = 줄(tr)이 단추
    btn.setAttribute('aria-expanded', open ? 'true' : 'false'); btn.setAttribute('aria-label', open ? '접기' : '펼치기');
    const ic = btn.querySelector('.material-icons'); if(ic) ic.textContent = open ? 'expand_less' : 'expand_more';
  }
  // 펼침 안 — 옵션 카드(마우스 올리기가 안 되는 기기만 · 줄 툴팁과 같은 원본 렌더러) → 정보 줄(거래 장소 · 가격 변동 · 메모) → 「문의 문구 복사」(내 글 · 종료 글은 없음)
  //   [2026-11-18 판 af] lst = 거래 목록 — 옵션 카드 → 안내(.trd-rule · 지금 문장) → 거래 장소 → 흥정(.lz-m · PC 는 흥정 열) → 가격 변동 → 메모 → 작성자(.lz-m · 줄 위 판매자 대신) → 복사. 프로필은 그대로
  function xRow(p, cols, lst){
    const x = xInfo(p), meta = (k, v) => '<div class="pf-meta"><span>'+k+'</span><span>'+esc(v)+'</span></div>';
    const ng = !lst ? '' : (p.nego==='yes' ? '<span class="trd-chip is-ok">흥정 가능</span>' : (p.nego==='no' ? '<span class="trd-chip is-no">흥정 불가</span>' : ''));
    const byX = lst ? '<div class="pf-meta lz-m"><span>작성자</span><a class="pf-by" href="'+(isMine(p) ? '#profile?tab=sell' : '#profile/'+esc(encodeURIComponent(p.authorUid || '')))+'" data-xby>'+avatarHTML(p.authorPhoto)+'<span>'+esc(p.authorName || '이름 없음')+'</span></a></div>' : '';
    const metas = (lst ? notesOf(p).map(t => '<div class="trd-rule">'+esc(t)+'</div>').join('') : '')
      + (x.world ? meta('거래 장소', x.world) : '')
      + (ng ? '<div class="pf-meta lz-m"><span>흥정</span><span>'+ng+'</span></div>' : '')
      + (x.log.length ? meta('가격 변동', numK(x.log[0].from)+' → '+numK(p.price)+' · '+x.log.length+'번 바뀜') : '')   // 처음(남은 이력 가장 옛 값) → 지금 · priceLog 최대 10
      + (x.memo ? meta('메모', x.memo) : '')
      + byX;
    const copy = (isMine(p) || p.status==='done') ? '' : '<div class="lz-acts"><button type="button" class="btn btn-sec btn-sm" data-xcopy><span class="material-icons" aria-hidden="true">content_copy</span>문의 문구 복사</button></div>';
    return '<tr class="lz-edit" id="trdX-'+esc(p.id)+'" data-xid="'+esc(p.id)+'"><td colspan="'+(cols || 1)+'">'+(x.card ? '<div class="trd-tipcard"></div>' : '')+(metas ? '<div class="pf-metas">'+metas+'</div>' : '')+copy+'</td></tr>';
  }
  // 그린 뒤 — 펼침 줄 칸 수 = 바로 위 줄의 「보이는」 칸 수(PC 9/8 · 폰 3 · 프로필 2 — 숨은 .lz-pc 칸을 세면 폰 이름 칸이 눌린다 · 정찰 함정) · 옵션 카드 채우기
  function xFill(root, find){
    if(!root) return;
    $$('tr.lz-edit[data-xid]', root).forEach(ed => {
      const r = ed.previousElementSibling, td = ed.firstElementChild; if(!r || !td) return;
      td.colSpan = [...r.children].filter(c => getComputedStyle(c).display !== 'none').length || 1;
      const card = $('.trd-tipcard', ed), q = find(ed.dataset.xid);
      if(card && !card.firstChild && q){ try{ card.innerHTML = _renderItemTip(q.itemCode, {metaInfo: tipMeta(q)}, 'dark'); }catch(e){ card.remove(); } }
    });
  }
  // 문의 문구(E-4 · E-9 ①) — 판매자 이름 · 핸들 · 디스코드 아이디는 넣지 않는다 · 링크 = 판매자 프로필(줄의 작성자 링크와 같은 주소)
  function inqText(p){
    const qty = Number(p.qty) || 1, nm = postName(p), pr = numK(p.price);
    return '[로그지지 '+(p.scope==='item' ? '아이템 거래소' : '자리 거래')+'] '
      + (qty > 1 ? nm+' '+numK(qty)+'개 (개당 '+pr+' 메소)' : nm+' '+pr+' 메소')+' '+(p.type==='buy' ? '삽니다' : '팝니다')
      + ' 글 보고 연락드려요. https://maplelog.gg/#profile/'+encodeURIComponent(p.authorUid || '');
  }
  function inqCopy(p){
    const t = inqText(p), cb = navigator.clipboard;
    (cb && cb.writeText ? cb.writeText(t) : Promise.reject()).then(() => toast('문의 문구를 복사했어요'), () => toast('복사에 실패했습니다'));   // 프로필 핸들 복사(app.js)와 같은 결
  }
  // 열고 닫기 — 그 줄만(다시 그리지 않는다 · 초점은 화살표에 남는다)
  //   [2026-11-18 판 af] 거래 목록은 btn = 줄(tr) · lst = 거래 목록 펼침 안쪽(xRow)
  function xToggle(tr, btn, p, map, find, lst){
    const open = !map[p.id], ed = tr.nextElementSibling;
    if(open){ map[p.id] = true; if(!(ed && ed.dataset.xid===p.id)){ tr.insertAdjacentHTML('afterend', xRow(p, 1, lst)); xFill(tr.parentNode, find); } }
    else { delete map[p.id]; if(ed && ed.dataset.xid===p.id) ed.remove(); }
    tr.classList.toggle('is-open', open); xSet(btn, open);
  }
  // 마우스 올리기 기준(touchLike)이 바뀌면 다시 그린다(화살표 · 옵션 카드가 달라진다) · 아니면 펼침 줄 칸 수만 다시(폭 문턱 1199 를 넘으면 보이는 칸이 바뀐다)
  let xTouch = null;
  function xResize(){
    const t = touchLike(), changed = xTouch!==null && t!==xTouch;
    if(st.active && parseHash().view==='root'){ const el = page(), b = el && $('[data-b]', el); if(b){ if(changed) paintList(el); else xFill(b, id => st.posts[id]); } }
    if(mn.box && mn.loaded){ if(changed) minePaint(); else xFill(mn.box, mineFind); }
    xTouch = t;
  }
  function pagerHTML(pages){
    if(pages <= 1) return '';
    const p = st.page, s0 = Math.max(1, Math.min(p - 2, pages - 4));
    let h = '<button type="button" data-p="'+(p-1)+'" aria-label="이전 쪽"'+(p<2?' disabled':'')+'><span class="material-icons" aria-hidden="true">chevron_left</span></button>';
    for(let i = s0; i < Math.min(s0 + 5, pages + 1); i++) h += '<button type="button" data-p="'+i+'"'+(i===p?' aria-current="page"':'')+'>'+i+'</button>';
    return '<nav class="upd-pager" aria-label="쪽">'+h+'<button type="button" data-p="'+(p+1)+'" aria-label="다음 쪽"'+(p>=pages?' disabled':'')+'><span class="material-icons" aria-hidden="true">chevron_right</span></button></nav>';
  }
  // [2026-11-12 거래소 열기 판 A] 빈 목록 문구(글자 그대로 — 쓰는 쪽이 esc) — 품목(· 보스 · 사냥터)을 고른 채 0건이면 그 이름을 넣는다
  //   「아직 올라온 글이 없어요」는 전체가 비었다는 뜻이라 고른 품목 0건에는 거짓말이 된다(설계 결정 5 ②). 자리는 보스 · 사냥터 이름만(axisName 의 「손님 자리」 꼬리 없이)
  //   고르지 않은 0건 · 즐겨찾기 0건은 그대로. 아이템 이름은 DB 가 늦게 올 수 있다 — 온 뒤 renderList 의 dbReady 가 이 칸([data-trd-empty]) 글자만 다시 쓴다
  function emptyText(){
    if(st.fav) return '즐겨찾기한 품목의 글이 없어요';
    const ax = st.axis, nm = ax ? (ax.scope==='seat' ? SEATS[ax.boss] : (ax.scope==='map' ? ax.name : axisName(ax))) : '';
    if(nm) return st.kind==='seat' ? nm+' 자리 글이 아직 없어요 · 첫 자리를 올려 보세요' : nm+' 글이 아직 없어요 · 첫 글을 올려 보세요';
    return st.kind==='seat' ? '아직 올라온 자리가 없어요 · 첫 자리를 올려 보세요' : '아직 올라온 글이 없어요 · 첫 글을 올려 보세요';
  }
  function paintList(el){
    tipHide(true); menuClose(); memoHide();
    const body = $('[data-b]', el); if(!body) return;
    const list = listRows(), favs = favSet(), pages = Math.max(1, Math.ceil(list.length / LIST_PAGE));
    if(st.page > pages) st.page = pages;
    const part = list.slice((st.page - 1) * LIST_PAGE, st.page * LIST_PAGE);
    st.posts = {}; list.forEach(p => { st.posts[p.id] = p; });
    $('[data-chips]', el).innerHTML = chipsHTML();
    $('[data-h]', el).innerHTML = headHTML();
    const empty = esc(emptyText());
    const cols = st.kind==='seat' ? 8 : 9;
    // [2026-11-10 완료 글] 완료 쿼리만 실패 — 거래중은 그대로 그리고 마지막 쪽 끝에 한 줄(설계 결정 4 · 결정대기 11-10 문구)
    const derr = (st.done && st.doneErr && st.page===pages) ? '<tr><td colspan="'+cols+'"><div class="alert trd-err"><span>완료 글을 불러오지 못했어요</span></div></td></tr>' : '';
    // [2026-11-14 판 o B] 펼친 글(st.open)은 줄 바로 아래 펼침 줄과 함께 — 펼칠 것이 없어진 글(기기 · 내용이 바뀜)은 접힌 채
    body.innerHTML = (part.length ? part.map(p => { const o = st.open[p.id] && canXL(p); return rowHTML(p, favs).replace('<tr class="lz-row', o ? '<tr class="lz-row is-open' : '<tr class="lz-row') + (o ? xRow(p, cols, true) : ''); }).join('') : '<tr><td colspan="'+cols+'"><div class="trd-lead-c" data-trd-empty>'+empty+'</div></td></tr>') + derr;
    xFill(body, id => st.posts[id]); xTouch = touchLike();
    $$('tr[data-tip]', body).forEach(bindTip);
    $('[data-pager]', el).innerHTML = pagerHTML(pages);
  }
  // [2026-11-06 앱 판 2a] 줄 누름 — 남의 글 = 연락 · 내 글 = 내 글(2b 에서 프로필 창). ⋮ = KRDS §3-43 그대로(body 끝 · fixed · 하나만 · 바깥 · Esc · 스크롤이면 닫힘)
  // [2026-11-08 판 B2] 내 줄 = 내 프로필 팝니다 · 남의 줄 = 그 사람 프로필 페이지(옛 연락 창 · 내 프로필 창을 걷었다)
  function rowPress(p){ if(isMine(p)) goProfile('', 'sell'); else goProfile(p.authorUid); }
  function menuClose(back){
    if(st.menuEl){ st.menuEl.remove(); st.menuEl = null; }
    if(st.menuBtn){ st.menuBtn.setAttribute('aria-expanded','false'); if(back) try{ st.menuBtn.focus(); }catch(e){} st.menuBtn = null; }
  }
  function rowMenu(p, tr, btn){
    const again = st.menuBtn===btn; menuClose(); if(again) return;
    const item = (a, ic, t, cls) => '<button type="button" role="menuitem"'+(cls?' class="'+cls+'"':'')+' data-a="'+a+'"><span class="material-icons" aria-hidden="true">'+ic+'</span>'+t+'</button>';
    const m = document.createElement('div'); m.className = 'mc-kebab-menu open'; m.setAttribute('role','menu');
    m.innerHTML = isMine(p) ? item('mine','edit','프로필에서 고치기')
      : item('dm','chat','연락하기') + item('report','flag','신고') + (master() ? '<hr>'+item('admin','delete','운영자 삭제','danger') : '');
    m.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-a]'); if(!b) return;
      const a = b.dataset.a; menuClose(true);
      if(a==='mine') goProfile('', 'sell'); if(a==='dm') goProfile(p.authorUid); if(a==='report') report(p, listHash(st.kind)); if(a==='admin') adminDel(p); });
    document.body.appendChild(m);
    const R = btn.getBoundingClientRect(), h = m.getBoundingClientRect().height;
    m.style.top = ((R.bottom + 4 + h > window.innerHeight) ? Math.max(4, R.top - 4 - h) : R.bottom + 4) + 'px';
    m.style.right = Math.max(4, document.documentElement.clientWidth - R.right) + 'px';
    st.menuEl = m; st.menuBtn = btn; btn.setAttribute('aria-expanded','true');
    const f = m.querySelector('button'); if(f) try{ f.focus({preventScroll:true}); }catch(e){}
  }
  // [2026-11-13 판 C] 남의 프로필 줄 ⋮ — 항목은 「신고」 하나(연락은 그 프로필의 디스코드 단추 · 운영자 삭제는 목록 ⋮ · 신고 탭)
  function pfMenu(p, btn){
    menuOpen(btn, '<button type="button" role="menuitem" data-a="report"><span class="material-icons" aria-hidden="true">flag</span>신고</button>', () => report(p, location.hash));
  }
  // ⋮ 메뉴 띄우기(§3-43 — body 끝 · fixed · 하나만 · 열면 첫 항목에 포커스) — 프로필 줄 · 신고 탭 줄이 쓴다(목록 줄 rowMenu 와 같은 자리 계산)
  function menuOpen(btn, html, pick){
    const again = st.menuBtn===btn; menuClose(); if(again) return;
    const m = document.createElement('div'); m.className = 'mc-kebab-menu open'; m.setAttribute('role','menu'); m.innerHTML = html;
    m.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-a]'); if(!b || b.disabled) return; menuClose(true); pick(b.dataset.a); });
    document.body.appendChild(m);
    const R = btn.getBoundingClientRect(), h = m.getBoundingClientRect().height;
    m.style.top = ((R.bottom + 4 + h > window.innerHeight) ? Math.max(4, R.top - 4 - h) : R.bottom + 4) + 'px';
    m.style.right = Math.max(4, document.documentElement.clientWidth - R.right) + 'px';
    st.menuEl = m; st.menuBtn = btn; btn.setAttribute('aria-expanded','true');
    const f = m.querySelector('button:not(:disabled)'); if(f) try{ f.focus({preventScroll:true}); }catch(e){}
  }
  // 로그인 게이트 — 갈 곳을 주소에 먼저 적고 discordLogin() 으로 보낸다(그 값이 lz_postLoginHash 로 저장돼 돌아온다 · 정찰 §7-C)
  function gateGo(h){
    if(user()){ go(h); return; }
    try{ history.replaceState(history.state, '', location.pathname + location.search + h); }catch(e){}
    if(typeof discordLogin==='function') discordLogin();
  }

  // [2026-11-10 완료 글] 「완료 글 포함」 — 켜고 끄면 1쪽. 그 묶음의 완료 글을 이미 받았으면 읽기 0 · 처음 켤 때만 받는다(받는 동안은 거래중만 그린다)
  function toggleDone(el){
    st.done = !st.done; st.page = 1; paintList(el);
    const dk = doneKey();
    if(!st.done || st.doneRows[dk] || !window.db) return;
    const seq = st.listSeq;
    loadDone().then(rows => {
      if(seq!==st.listSeq || !st.active || parseHash().view!=='root' || doneKey()!==dk) return;
      keepDone(dk, rows);
      if(st.done) paintList(el);
    });
  }
  function bindList(el){
    const lv = $('[data-trd-lv]', el);
    // [2026-11-14 판 o B · E-3] 메모 말풍선(memoBind · 칩 누름 갈래)을 거래 목록에서 걷었다 — 칩은 표시(누르면 줄 누름) · 메모 글은 펼침 안
    lv.addEventListener('click', e => {
      const cp = e.target.closest('tbody[data-b] [data-xcopy]');   // 펼침 안 「문의 문구 복사」
      if(cp){ const ed = cp.closest('tr.lz-edit'), p = ed && st.posts[ed.dataset.xid]; if(p) inqCopy(p); return; }
      const xby = e.target.closest('tbody[data-b] [data-xby]');   // [2026-11-18 판 af] 펼친 안쪽 「작성자」 = 옛 줄 누름이 가던 곳(남의 글 = 작성자 프로필 · 내 글 = 내 프로필 팝니다)
      if(xby){ e.preventDefault(); const ed = xby.closest('tr.lz-edit'), p = ed && st.posts[ed.dataset.xid]; if(p) rowPress(p); return; }
      if(e.target.closest('[data-trd-reg]')){
        if(!st.axis){ const q = $('[data-trd-q]', el); if(q) q.focus(); return; }
        gateGo('#trade/new?'+axisQuery(st.axis)); return;
      }
      const c = e.target.closest('[data-c]');
      if(c){ const v = c.dataset.c;
        if(v==='done'){ toggleDone(el); return; }
        if(v==='fav') st.fav = !st.fav; else if(v==='recent' || v==='price' || v==='amt') st.sort = v; else st.side = v;
        st.page = 1; paintList(el); return; }
      const pb = e.target.closest('[data-p]');
      if(pb){ if(pb.disabled) return; st.page = Number(pb.dataset.p); paintList(el); saveListState();
        const l = $('.lz-listwrap', el); if(l){ const hh = parseFloat(getComputedStyle(document.body).getPropertyValue('--header-h')) || 0; window.scrollTo(0, Math.max(0, window.scrollY + l.getBoundingClientRect().top - hh - 8)); }
        return; }
      const pl = e.target.closest('[data-pf-uid]');   // [2026-11-08 판 B2] 작성자 이름 · 마크 → 프로필 페이지(팝업 없음)
      if(pl){ e.preventDefault(); e.stopPropagation(); goProfile(pl.dataset.pfUid); return; }
      const tr = e.target.closest('tr.lz-row'); if(!tr) return;
      const p = st.posts[tr.dataset.id]; if(!p) return;
      const mb = e.target.closest('[data-row-menu]');
      if(mb){ e.stopPropagation(); rowMenu(p, tr, mb); return; }
      // [2026-11-18 판 af · E-1 뒤집힘] 줄 누름 = 펼침 · 다시 = 접힘(옛 2026-11-14 화살표로만 · 줄 누름 = 작성자 프로필). 펼칠 것 없는 줄은 아무 일 없음
      if(canXL(p)) xToggle(tr, tr, p, st.open, id => st.posts[id], true);
    });
    lv.addEventListener('keydown', e => {
      if(e.key!=='Enter' && e.key!==' ') return;
      const tr = e.target.closest ? e.target.closest('tr.lz-row') : null;
      if(!tr || e.target!==tr) return;
      const p = st.posts[tr.dataset.id]; if(!p || !canXL(p)) return;
      e.preventDefault(); xToggle(tr, tr, p, st.open, id => st.posts[id], true);
    });
    bindSearch(el);
  }
  // 검색 — [2026-11-08 두 페이지] 페이지마다 한 묶음: 아이템 거래소 = 아이템(ITEM_DB) · 자리 거래 = 손님 자리 4보스(맞을 때만) + 사냥터(2026-11-08 · map-search.js 찾기). 고르면 그 품목이 축이 된다(등록 버튼 · 조회가 함께 바뀐다)
  function bindSearch(el){
    //   드롭다운 줄 · 묶음 머리 · 찾은 글자(_lzMark) · 오른쪽 종류 · 레벨 · ↑↓ 고름(.hl)은 메인(js/app.js lzMainSearch)과 같다. 다른 것: Enter · .GG = 고른 줄(없으면 첫 줄) · 0건이면 안내 한 줄
    const q = $('[data-trd-q]', el), ac = $('[data-trd-ac]', el), gg = $('[data-trd-go]', el), pop = $('[data-trd-pop]', el); if(!q || !ac) return;
    let timer = null, sel = -1;
    const close = () => { ac.hidden = true; ac.innerHTML = ''; sel = -1; };
    const rowsOf = () => $$('.st-ac-row', ac);
    const hl = i => { sel = i; rowsOf().forEach((r, k) => { const on = k===i; r.classList.toggle('hl', on); r.setAttribute('aria-selected', on ? 'true' : 'false'); if(on) r.scrollIntoView({block:'nearest'}); }); };
    const choose = a => {   // 줄 · 인기 칩 — 그 품목을 축으로
      st.axis = a; close();
      q.value = axisName(st.axis);
      loadPosts(el);
    };
    const pick = r => choose(r.dataset.seat ? {scope:'seat', boss:r.dataset.seat} : (r.dataset.map ? {scope:'map', name:r.dataset.map} : {scope:'item', code:Number(r.dataset.code)}));
    // then = 그린 뒤 첫 줄(또는 고른 줄)을 바로 고른다 — 드롭다운이 서기 전에 Enter · .GG 를 눌렀을 때
    const run = then => {
      const v = q.value.trim();
      if(st.axis && v===axisName(st.axis)){ close(); return; }   // 고른 뒤 칸에 채워 넣은 이름 — 다시 검색하지 않는다
      if(!v){ close(); if(st.axis){ st.axis = null; loadPosts(el); } return; }
      if(v.length < 2){ close(); return; }
      Promise.all([dbReady(), st.kind==='seat' ? mapsReady() : null]).then(() => {
        if(!el.contains(q) || q.value.trim()!==v) return;
        const ql = v.toLowerCase(), mark = s => (typeof _lzMark==='function') ? _lzMark(s, ql) : esc(s);
        const seats = st.kind==='seat' ? Object.keys(SEATS).filter(k => (SEATS[k]+' 손님 자리').indexOf(v) >= 0) : [];
        // [2026-11-08 사냥터 자리] 사냥터 — map-search.js 찾기(이름 · 별칭 · 앞글자 먼저) · 자리 거래만
        const maps = (st.kind==='seat' && MAPS && window.MapSearch && typeof MapSearch._search==='function') ? MapSearch._search(v, MAP_SR_MAX) : [];
        const items = (st.kind!=='seat' && typeof _stAcSearch==='function') ? _stAcSearch(v) : [];
        sel = -1; ac.hidden = false;
        if(!seats.length && !maps.length && !items.length){ ac.innerHTML = '<div class="go">검색 결과가 없어요</div>'; return; }
        const row = (data, img, nm, meta) => '<div class="st-ac-row" role="option" aria-selected="false" '+data+'><img src="'+esc(img)+'" alt="" onerror="this.style.visibility=\'hidden\'"><span class="nm">'+mark(nm)+'</span><span class="meta">'+esc(meta)+'</span></div>';
        // 사냥터 줄 — 맵 그림(.is-map) · 그림 없으면 자리표시 글리프 map(메인 규칙 · KRDS §3-44)
        const mapRow = m => { const s = mapImg(m.name, m.mapId);
          return '<div class="st-ac-row" role="option" aria-selected="false" data-map="'+esc(m.name)+'">'+(s ? '<img class="is-map" src="'+esc(s)+'" alt="" onerror="LZTrade.glyph(this)">' : glyph())+'<span class="nm">'+mark(m.name)+'</span><span class="meta">'+esc(m.region || '')+'</span></div>'; };
        ac.innerHTML = (seats.length ? '<div class="go">보스 손님 자리 '+seats.length+'</div>' + seats.map(k => row('data-seat="'+k+'"', SEAT_ICON[k] ? icon(SEAT_ICON[k]) : '', SEATS[k]+' 손님 자리', '보스')).join('') : '')
          + (maps.length ? '<div class="go">사냥터 '+maps.length+'</div>' + maps.map(mapRow).join('') : '')
          + (items.length ? '<div class="go">아이템 '+items.length+'</div>' + items.map(r => row('data-code="'+r[0]+'"', icon(r[0]), r[1], ((typeof _itemSlotName==='function' && _itemSlotName(r[0])) || '기타') + (r[3] ? ' · Lv.'+r[3] : ''))).join('') : '')
          + '<p class="hm-sr-foot">↑↓ 로 고르고 Enter 로 골라요</p>';
        if(then){ const r = rowsOf()[0]; if(r) pick(r); }
      });
    };
    const submit = () => {   // Enter · .GG — 고른 줄(없으면 첫 줄). 드롭다운이 아직 없으면 지금 찾아서 첫 줄
      clearTimeout(timer);
      const rs = rowsOf(); if(rs.length){ pick(rs[sel>=0 ? sel : 0]); return; }
      if(!q.value.trim()){ q.focus(); return; }
      run(true);
    };
    ac.addEventListener('click', e => { const r = e.target.closest('.st-ac-row'); if(r) pick(r); });
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); clearTimeout(st.svT); st.svT = setTimeout(saveListState, 150); });
    q.addEventListener('keydown', e => {
      if(e.isComposing) return;
      const rs = rowsOf(), n = rs.length;
      if(e.key==='ArrowDown' || e.key==='ArrowUp'){ if(!n) return; e.preventDefault(); hl(e.key==='ArrowDown' ? (sel+1)%n : (sel<=0 ? n-1 : sel-1)); return; }
      if(e.key==='Enter'){ e.preventDefault(); submit(); }
      if(e.key==='Escape' && !ac.hidden){ e.stopPropagation(); close(); }
    });
    if(gg) gg.addEventListener('click', submit);
    // 인기 칩 — 누르기 · Enter · Space(라이브 강화 시뮬 칩과 같은 span 부품에 키보드만 더했다)
    const popGo = c => { if(!c) return; choose(c.dataset.popSeat ? {scope:'seat', boss:c.dataset.popSeat} : (c.dataset.popMap ? {scope:'map', name:c.dataset.popMap} : {scope:'item', code:Number(c.dataset.popCode)})); };
    const POP_SEL = '[data-pop-seat],[data-pop-map],[data-pop-code]';
    if(pop){
      pop.addEventListener('click', e => popGo(e.target.closest(POP_SEL)));
      pop.addEventListener('keydown', e => { if(e.key!=='Enter' && e.key!==' ') return; const c = e.target.closest(POP_SEL); if(!c) return; e.preventDefault(); popGo(c); });
    }
    // 바깥 누름 = 닫힘 — 목록을 다시 그리면 옛 칸은 문서에서 빠지니 그때 듣기를 뗀다
    const outside = e => { if(!document.contains(ac)){ document.removeEventListener('mousedown', outside, true); return; } if(!ac.hidden && !e.target.closest('.hm-sr')) close(); };
    document.addEventListener('mousedown', outside, true);
  }

  // ── 카드 ──────────────────────────────────────────────────────────────────
  function isMine(p){ const u = user(); return !!(u && p.authorUid===u.uid); }
  function tsMs(t){ return (t && typeof t.toMillis==='function') ? t.toMillis() : ((t && typeof t.seconds==='number') ? t.seconds*1000 : 0); }
  function when(p){ return (typeof _brdRelTime==='function') ? _brdRelTime(p.bumpedAt || p.createdAt) : ''; }
  // [2026-11-10 완료 글] 완료 줄 시간 — 7일 안은 상대 시각(_brdRelTime 그대로) · 넘으면 「11.02」 짧은 날짜(시간 칸 104 안 · _brdRelTime 의 「2026-11-02」 대신 · 완료 줄만)
  function doneWhen(p){
    const t = tsMs(p.doneAt); if(!t) return '';
    if(Date.now() - t < 7 * 86400000) return (typeof _brdRelTime==='function') ? _brdRelTime(p.doneAt) : '';
    const d = new Date(t), z = n => String(n).padStart(2, '0');
    return z(d.getMonth() + 1) + '.' + z(d.getDate());
  }
  function isEquip(p){ return p.scope==='item' && Number(p.itemCode) < 2000000; }
  function postName(p){
    if(p.scope==='seat') return (p.bossName || SEATS[p.bossKey] || '') + (p.type==='buy' ? ' 자리 구해요' : ' 손님 자리');
    if(p.scope==='map') return mapName(p);   // [2026-11-08 사냥터 자리] 맵 이름(삽니다도 같은 이름 · 목업)
    return (p.itemName || '') + (Number(p.plus) > 0 ? ' (+'+Number(p.plus)+')' : '');
  }
  function postIcon(p){ return p.scope==='seat' ? (SEAT_ICON[p.bossKey] ? icon(SEAT_ICON[p.bossKey]) : '') : (p.scope==='map' ? mapImg(mapName(p), p.mapId) : icon(p.itemCode)); }
  // 성장 정보 — 툴팁(tipMeta)이 쓴다
  function growOf(p){
    if(!isEquip(p)) return null;
    return growInfo({ equip:true, name: p.itemName || '', code: p.itemCode, base: stats(p.itemCode) || {} });
  }
  // ── 인게임 툴팁 — 원본 렌더러·배치를 그대로 부른다(새로 만들지 않는다). 껍데기만 거래 것(.trd-tip) ──
  function tipBox(){
    if(!st.tip){
      st.tip = document.createElement('div');
      st.tip.className = 'trd-tip'; st.tip.setAttribute('role','tooltip'); st.tip.setAttribute('aria-hidden','true');
      document.body.appendChild(st.tip);
    }
    return st.tip;
  }
  function touchLike(){ return !!((window.matchMedia && window.matchMedia('(hover: none)').matches) || window.innerWidth <= 768); }
  function tipMeta(p){
    const base = stats(p.itemCode) || {}, m = Object.assign({}, base), delta = {};
    Object.keys(p.opts || {}).forEach(k => {
      const v = Number(p.opts[k]); if(isNaN(v)) return;
      m[k] = v; const d = v - (Number(base[k]) || 0); if(d) delta[k] = d;
    });
    if(Number(p.plus) > 0) m._enhPlus = Number(p.plus);
    if(p.gem) m._gemApplied = true;
    const g = growOf(p);
    if(g && p.lev!=null){ m.itemLevel = Number(p.lev); m.itemLevelMax = g.max; if(Number(p.lev) >= g.max && g.skill) m.growSkill = g.skill; }
    const untouched = !(Number(p.plus) > 0) && !p.gem && !(Number(p.lev) > 0) && !Object.keys(delta).length;
    if(typeof _enhGrade==='function'){ try{ m._grade = _enhGrade(delta, untouched); }catch(e){} }
    return m;
  }
  function tipShow(card){
    const mid = card.dataset.pid || card.dataset.mid;   // [2026-11-15 판 p A] 프로필 줄(남의 = data-pid · 내 = data-mid)은 프로필 글에서 찾는다
    const p = mid ? mineFind(mid) : st.posts[card.dataset.id];
    if(!p || typeof _renderItemTip!=='function') return;
    clearTimeout(st.tipTimer); st.tipCard = card;
    const el = tipBox();
    try{ el.innerHTML = _renderItemTip(p.itemCode, {metaInfo: tipMeta(p)}, 'dark'); }catch(e){ return; }
    el.classList.add('is-on'); el.setAttribute('aria-hidden','false');
    if(typeof _positionItemTip==='function') _positionItemTip(card.querySelector('.lz-ico'), el);
    requestAnimationFrame(() => { if(st.tipCard===card) el.classList.add('is-show'); });
  }
  // ── [2026-11-09 메모 칩] 메모 말풍선 .mk-pop — PC(≥1200) 거래 목록 줄에 올리거나 초점이 가면 메모 전문(KRDS §3-44 · 목업 dev_trade_hover_20261109 A2)
  //   줄 아래 · 이름 글자 시작에 붙인다 · 화면 아래가 모자라면 위로 · 클릭은 뒤로 통과(pointer-events:none) · 장비 줄 그림 · 이름 위는 인게임 툴팁만
  function memoBox(){
    if(!st.memoEl){ st.memoEl = document.createElement('div'); st.memoEl.className = 'mk-pop'; st.memoEl.id = 'trdMemoPop'; st.memoEl.setAttribute('role','tooltip'); document.body.appendChild(st.memoEl); }
    return st.memoEl;
  }
  function memoShow(tr, text){   // text — [2026-11-13 판 C] 신고 줄의 「내용」(글 메모가 아닌 글자를 같은 말풍선에)
    const p = st.posts[tr.dataset.id], memo = text!=null ? text : (p && p.memo); if(!memo){ memoHide(); return; }
    clearTimeout(st.memoTimer);
    if(st.memoRow===tr) return;
    memoHide();
    const el = memoBox(); el.textContent = memo; el.classList.add('is-on');
    st.memoRow = tr; tr.setAttribute('aria-describedby', el.id);
    const mk = tr.querySelector('.mk-mark'); if(mk) mk.setAttribute('aria-expanded', 'true');
    const R = tr.getBoundingClientRect(), tx = tr.querySelector('.lz-tx'), L = tx ? tx.getBoundingClientRect().left : R.left, h = el.offsetHeight, w = el.offsetWidth;
    el.style.left = Math.max(8, Math.min(L, document.documentElement.clientWidth - w - 8)) + 'px';
    el.style.top = ((R.bottom + 4 + h > window.innerHeight - 8) ? Math.max(4, R.top - 4 - h) : R.bottom + 4) + 'px';
  }
  function memoHide(){
    clearTimeout(st.memoTimer); st.memoPin = null;
    if(st.memoRow){ st.memoRow.removeAttribute('aria-describedby'); const mk = st.memoRow.querySelector('.mk-mark'); if(mk) mk.setAttribute('aria-expanded', 'false'); st.memoRow = null; }
    if(st.memoEl) st.memoEl.classList.remove('is-on');
  }
  // [2026-11-09 칩 단추] 칩을 누르면 열고(고정) 다시 누르면 닫는다 — 마우스 · 터치 같음 · 한 번에 하나(memoShow 가 앞 것을 닫는다)
  //   고정된 동안은 올리기 · 줄 밖으로 · 초점 빠짐으로 닫지 않는다 — 칩 다시 · 바깥 누름 · 스크롤 · Esc · 다시 그리기 · 화면 나가기로 닫힌다
  function memoToggle(tr, text){
    if(st.memoPin===tr){ memoHide(); return; }
    memoShow(tr, text); if(st.memoRow===tr) st.memoPin = tr;
  }
  function tipHide(now){
    clearTimeout(st.tipTimer); st.tipCard = null;
    if(!st.tip) return;
    st.tip.classList.remove('is-show'); st.tip.setAttribute('aria-hidden','true');
    if(now){ st.tip.classList.remove('is-on'); return; }
    st.tipTimer = setTimeout(() => { if(!st.tipCard && st.tip) st.tip.classList.remove('is-on'); }, 130);
  }
  // hoverOnly — [2026-11-15 판 p A] 프로필 줄: 마우스 올리기만(마우스 올리기가 안 되는 기기는 그림 누름 툴팁 없이 펼친 안쪽 카드 그대로)
  function bindTip(card, hoverOnly){
    const ico = $('.lz-ico', card), nm = $('.lz-ttl', card);   // [2026-11-07 정리] 옛 카드 이름(.trd-ico · .trd-nm)을 걷었다 — 목록 줄(.lz-row) 이름만
    [ico, nm].forEach(z => {
      if(!z) return;
      z.addEventListener('mouseenter', () => { if(!touchLike()) tipShow(card); });
      z.addEventListener('mouseleave', () => { if(!touchLike()) tipHide(); });
    });
    if(nm){ nm.addEventListener('focus', () => tipShow(card)); nm.addEventListener('blur', () => tipHide()); }
    if(ico && !hoverOnly) ico.addEventListener('click', e => { if(!touchLike()) return; e.stopPropagation(); if(st.tipCard===card) tipHide(true); else tipShow(card); });
  }

  // ── 신고 — [2026-11-13 거래소 열기 판 C] 사유 창 → reportTradePost(옛 문의 창 프리필을 걷었다) · [2026-11-08 판 B2] 연락은 프로필 페이지(디스코드 단추)로 옮겼다 ──
  //   back = 로그인하고 돌아올 주소(목록 · 남의 프로필). 내 글 줄에는 「신고」 항목이 없다(rowMenu · 프로필은 남의 줄에만 ⋮)
  function report(p, back){
    if(!user()){ gateGo(back || listHash(st.kind)); return; }
    reasonOpen({ mode:'report', post:p, name:postName(p) });
  }
  // ── 사유 창 — 신고(누구나) · 운영자 삭제가 같이 쓴다(목업 dev_trade_report_20261112 A① 흐르는 칩 · KRDS §3-6) ──
  //   o = { mode:'report'|'admin', post:{id, type, price, authorName}, name, reason, detail, reportId, done }
  //   사유를 골라야 단추가 켜진다 · 「기타」는 내용 필수 · 거절은 창 안 한 줄(창은 열린 채) · 다시 보내도 같은 거절이면 내용 칸을 걷고 「닫기」만 남긴다.
  //   사유 일곱 — [키(functions TRADE_REPORT_REASONS 와 같은 값 · 순서), 창 글자, 신고 목록 칩 글자, 위험색(삭제로 이어지는 사유)]
  const REASONS = [['sold','이미 팔렸어요 · 거래가 끝났어요','이미 팔림',0], ['fake','허위 매물 · 가격 장난','허위 매물',1], ['cash','현금 거래','현금 거래',1],
    ['spam','도배 · 같은 글 반복','도배',1], ['abuse','욕설 · 불쾌한 내용','욕설',1], ['scam','사기가 의심돼요','사기 의심',0], ['other','기타(직접 적기)','기타',0]];
  const RS_MAX = 200;   // functions TRADE_REPORT_DETAIL_MAX · deleteTradePost 사유 200자와 같은 수
  const RS_TXT = {
    report:{ t:'이 글 신고', sub:'운영자가 확인하고 처리해요. 누가 신고했는지는 글쓴이에게 보이지 않아요.', lb:'내용', ph:'운영자가 알아야 할 것이 있으면 적어 주세요', ok:'신고 보내기', grp:'신고 사유' },
    admin:{ t:'글 삭제', sub:'지우면 되돌릴 수 없어요. 사유는 운영 기록에 남아요.', lb:'메모', ph:'운영 기록에 남길 말', ok:'삭제', grp:'삭제 사유' } };
  // 신고 창 안 거절 글자(목업) — 여기 없는 reason 은 errMsg(TRD_ERR · 서버 글자). RS_END = 다시 보내도 같은 거절
  const RS_ERR = { NOT_FOUND:'글을 찾을 수 없어요 · 이미 지워졌을 수 있어요', FORBIDDEN_WORD:'쓸 수 없는 말이 들어 있어요' };
  const RS_END = ['DUP_REPORT','SELF','NOT_FOUND','REPORT_LIMIT'];
  const rs = { o:null, busy:false, end:false };
  // [2026-11-14 판 o R-2 ①] 이번 탭에서 신고를 보냈거나 DUP_REPORT 로 거절된 글 id — 메모리만(저장 · 서버 요청 0 · 새로고침하면 잊고 그때는 서버가 거절).
  //   다시 열면 바로 끝 상태(사유 칩 안 켬 · 내용 칸 걷힘 · 「이미 신고한 글이에요」 · 「닫기」 · 보내기 꺼짐 · 목업 dev_report_polish_20261114 S1 오른쪽).
  //   SELF · NOT_FOUND · REPORT_LIMIT 는 「신고한 글」이 아니라 기억하지 않는다(그 창 안 끝 상태는 그대로 · 아래 RS_END).
  const rsDone = new Set();
  function reasonModal(){
    if(typeof _lzModal!=='function' || typeof _LZ_MODALS==='undefined') return null;
    if(!_LZ_MODALS.trdReasonModal) _LZ_MODALS.trdReasonModal = '<div class="modal-overlay" id="trdReasonModal"><div class="modal" style="max-width:440px;">'
      + '<h2 data-rs-t></h2><p data-rs-sub></p><div data-rs-post></div>'
      + '<span data-rs-lb>사유</span><div class="trd-radios" role="group" data-rs-chips></div>'
      + '<div data-rs-df><label data-rs-lb for="trdRsIn"></label><input class="modal-input" id="trdRsIn" type="text" maxlength="'+RS_MAX+'" autocomplete="off"><span data-rs-cnt></span></div>'
      + '<div class="alert trd-err" data-rs-err hidden><span></span></div>'
      + '<div class="modal-actions"><button type="button" class="btn btn-fill" data-rs-x>취소</button><button type="button" class="btn btn-primary" data-rs-ok disabled></button></div>'
      + '</div></div>';
    const had = document.getElementById('trdReasonModal'), m = _lzModal('trdReasonModal');
    if(m && !had){
      m.addEventListener('click', e => {
        const c = e.target.closest('[data-rs]');   // 사유 칩 — 하나만 켜짐 · 켜진 칩을 다시 누르면 끔
        if(c){ if(rs.busy || rs.end) return; chipSet($$('[data-rs]', m), c.classList.contains('on') ? null : c); reasonErr(''); reasonSync(); return; }
        if(e.target.closest('[data-rs-x]')){ if(!rs.busy) reasonClose(); return; }
        if(e.target.closest('[data-rs-ok]')) reasonSend();
      });
      const inp = $('#trdRsIn', m);
      inp.addEventListener('input', () => { reasonErr(''); reasonSync(); });
      inp.addEventListener('keydown', e => { if(e.key==='Enter' && !e.isComposing){ e.preventDefault(); reasonSend(); } });
    }
    return m;
  }
  function reasonPick(m){ const on = $('[data-rs].on', m); return on ? on.dataset.rs : ''; }
  function reasonErr(t){ const e = $('#trdReasonModal [data-rs-err]'); if(!e) return; e.hidden = !t; e.firstElementChild.textContent = t || ''; }
  // 단추 · 글자 맞추기 — 사유를 안 골랐거나 「기타」인데 내용이 비었으면 보내기 꺼짐
  function reasonSync(){
    const m = document.getElementById('trdReasonModal'), o = rs.o; if(!m || !o) return;
    const key = reasonPick(m), inp = $('#trdRsIn', m), v = inp.value;
    $('label[data-rs-lb]', m).textContent = RS_TXT[o.mode].lb + (key==='other' ? ' (꼭 적어 주세요)' : ' (선택)');
    $('[data-rs-cnt]', m).textContent = v.length + ' / ' + RS_MAX;
    $('[data-rs-df]', m).hidden = rs.end;
    $('[data-rs-x]', m).textContent = rs.end ? '닫기' : '취소';
    $('[data-rs-ok]', m).disabled = rs.busy || rs.end || !key || (key==='other' && !v.trim());
  }
  function reasonOpen(o){
    const m = reasonModal(); if(!m) return;
    const T = RS_TXT[o.mode];
    rs.o = o; rs.busy = false; rs.end = (o.mode==='report' && rsDone.has(o.post.id));
    $('[data-rs-t]', m).textContent = T.t; $('[data-rs-sub]', m).textContent = T.sub;
    $('[data-rs-post]', m).innerHTML = sideOf(o.post) + '<b>'+esc(o.name)+'</b><span class="lz-sub">'+esc(o.mode==='admin' ? (o.post.authorName || '') : numK(o.post.price))+'</span>';
    const g = $('[data-rs-chips]', m); g.setAttribute('aria-label', T.grp);
    g.innerHTML = REASONS.map((r, i) => { const on = !rs.end && r[0]===o.reason;   // 첫 포커스 = 첫 칩(data-lz-focus · 공통 층)
      return '<button type="button" class="trd-fchip'+(on?' on':'')+'" data-rs="'+r[0]+'" aria-pressed="'+on+'"'+(i ? '' : ' data-lz-focus')+'>'+r[1]+'</button>'; }).join('');
    const inp = $('#trdRsIn', m); inp.value = String(o.detail || '').slice(0, RS_MAX); inp.placeholder = T.ph;
    const ok = $('[data-rs-ok]', m); ok.textContent = T.ok; ok.className = 'btn ' + (o.mode==='admin' ? 'btn-danger-solid' : 'btn-primary');
    reasonErr(rs.end ? TRD_ERR.DUP_REPORT : ''); reasonSync();
    m.classList.add('show');
  }
  function reasonClose(){ const m = document.getElementById('trdReasonModal'); if(m) m.classList.remove('show'); rs.o = null; rs.busy = false; }
  async function reasonSend(){
    const m = document.getElementById('trdReasonModal'), o = rs.o; if(!m || !o || rs.busy || rs.end) return;
    const key = reasonPick(m), detail = $('#trdRsIn', m).value.trim();
    if(!key || (key==='other' && !detail)) return;
    rs.busy = true; reasonErr(''); reasonSync();
    try{
      if(o.mode==='admin'){   // 운영 기록(auditLogs.reason)에는 사람이 읽는 글자로 — 「허위 매물 · 메모」
        const data = { postId: o.post.id, reason: (REASONS.find(r => r[0]===key)[2] + (detail ? ' · ' + detail : '')).slice(0, RS_MAX) };
        if(o.reportId) data.reportId = o.reportId;
        await fn('deleteTradePost')(data);
        toast('운영자 삭제했어요');
      } else {
        await fn('reportTradePost')({ postId: o.post.id, reason: key, detail });
        rsDone.add(o.post.id);   // [판 o R-2 ①]
        toast('신고를 보냈어요');
      }
      reasonClose();
      if(typeof o.done==='function') o.done();
    }catch(e){
      const r = e && e.details && e.details.reason;
      console.warn('[trade] ' + (o.mode==='admin' ? 'deleteTradePost(운영자)' : 'reportTradePost'), e && e.code, e && e.details);
      if(o.mode==='report' && r==='DUP_REPORT') rsDone.add(o.post.id);   // [판 o R-2 ①] 창을 닫기 전에 기억(아래 rs.o 검사보다 먼저)
      if(rs.o!==o) return;
      rs.busy = false; rs.end = (o.mode==='admin' ? r==='NOT_FOUND' : RS_END.indexOf(r) >= 0);
      reasonErr((o.mode==='report' && RS_ERR[r]) || errMsg(e)); reasonSync();
    }
  }

  // ── [2026-11-13 거래소 열기 판 C] 문의함 「거래 신고」 탭(운영자) — app.js _inqSetInnerTab('reports') 가 그릇을 넘긴다(목업 B① · 내용은 칩) ──
  //   읽기 = 새 신고 구독 하나(status new · createdAt DESC — 색인 그대로) · 탭에 처음 갈 때 켜고 시스템 관리를 떠나면 끈다(reportsOff ← app.js _saSubsOff).
  //   글이 아직 있는지는 글마다 get 한 번(없으면 「글 없음」 줄 · ⋮ = 글 없음 · 닫기). 「지난 신고 보기」 = 누를 때 get 한 번(status done · handledAt — 색인 그대로 · 끝 50건).
  //   처리 = 콜러블 — 두기 · 글 없음 닫기 resolveTradeReport(reportId, note) · 이 글 삭제 = 사유 창 → deleteTradePost(postId, reason, reportId). 쓰기는 함수만 한다.
  //   「글로 가기」 · 줄 누름 = 작성자 프로필(글 하나를 여는 주소가 아직 없다 — 열린 글이 거기 있다).
  const rp = { box:null, unsub:null, rows:[], alive:{}, past:null, pastOn:false, cnt:null, loaded:false, err:false, busy:false };
  const REP_PAST = 50;
  function reports(box, cnt){
    if(!box || !master() || !window.db) return;
    rp.box = box; rp.cnt = typeof cnt==='function' ? cnt : null;
    if(!box.dataset.trdBound){ box.dataset.trdBound = '1'; box.addEventListener('click', repClick); box.addEventListener('keydown', repKey);
      box.addEventListener('mouseover', repHover); box.addEventListener('mouseout', repHover); }
    if(rp.unsub){ repPaint(); return; }
    rp.loaded = false; rp.err = false; repPaint();
    rp.unsub = window.db.collection('tradeReports').where('status','==','new').orderBy('createdAt','desc').onSnapshot(snap => {
      rp.rows = snap.docs.map(d => Object.assign({ id:d.id }, d.data())); rp.loaded = true; rp.err = false;
      repPaint(); repAlive();
    }, e => { console.warn('[trade] 거래 신고 목록', e && e.code); rp.err = true; repPaint(); });
  }
  function reportsOff(){
    if(rp.unsub){ try{ rp.unsub(); }catch(e){} rp.unsub = null; }
    rp.rows = []; rp.alive = {}; rp.past = null; rp.pastOn = false; rp.loaded = false; rp.busy = false;
    menuClose(); memoHide();
  }
  function repAlive(){
    const ids = rp.rows.map(r => r.postId).filter((id, i, a) => id && a.indexOf(id)===i && rp.alive[id]===undefined);
    if(!ids.length) return;
    Promise.all(ids.map(id => window.db.collection('tradePosts').doc(id).get().then(s => { rp.alive[id] = !!s.exists; }).catch(() => {})))
      .then(() => { if(rp.unsub) repPaint(); });
  }
  function repFind(id){ return rp.rows.find(r => r.id===id) || null; }
  function repName(r){ const p = r.post || {}; return p.itemName || p.key || ''; }
  function repChip(k, danger){ const R = REASONS.find(r => r[0]===k); return '<span class="nb-chip"'+(danger && R && R[3] ? ' data-danger' : '')+'>'+esc(R ? R[2] : (k || ''))+'</span>'; }
  function repDay(t){ const x = tsMs(t); if(!x) return ''; const d = new Date(x), z = n => String(n).padStart(2, '0'); return z(d.getMonth() + 1) + '.' + z(d.getDate()); }
  function repRow(r){
    const p = r.post || {}, nm = esc(repName(r)), by = esc(p.authorName || '이름 없음'), tm = esc((typeof _brdRelTime==='function') ? _brdRelTime(r.createdAt) : ''), gone = rp.alive[r.postId]===false;
    return '<tr class="lz-row'+(gone ? ' is-ended' : '')+'" tabindex="0" data-rid="'+esc(r.id)+'"><td class="lz-c-chip">'+repChip(r.reason, true)+'</td>'
      + '<td class="lz-c-name"><div class="lz-nm"><div class="lz-tx">'
      + '<div class="lz-l">'+(gone ? '<span class="sh-badge">글 없음</span>' : sideOf(p))+'<span class="lz-ttl" title="'+nm+'">'+nm+'</span>'
      + (r.detail ? '<button type="button" class="trd-chip mk-mark" aria-expanded="false" aria-controls="trdMemoPop">내용</button>' : '')+'<b class="lz-amt lz-m">'+numK(p.price)+'</b></div>'
      + '<div class="lz-l lz-m"><span class="lz-sub">'+by+' · '+tm+'</span></div></div></div></td>'
      + '<td class="lz-pc"><span class="lz-sub" title="'+by+'">'+by+'</span></td><td class="lz-pc lz-c-num"><span class="lz-sub">'+tm+'</span></td>'
      + '<td class="lz-c-act"><button type="button" class="mc-kebab" aria-label="더 보기" aria-haspopup="menu" aria-expanded="false" data-row-menu><span class="material-icons">more_vert</span></button></td></tr>';
  }
  // 지난 신고 줄 — 처리 결과 칩(삭제함 · 둠 · 글 없음) · 처리 날짜 · ⋮ 없음 · 누름 없음
  function repPastRow(r){
    const p = r.post || {}, nm = esc(repName(r)), by = esc(p.authorName || '이름 없음'), day = esc(repDay(r.handledAt));
    const res = r.result==='deleted' ? ['is-off','삭제함'] : (r.note==='글 없음' ? ['is-off','글 없음'] : ['is-done','둠']);
    const chip = m => '<span class="sh-badge '+res[0]+(m ? ' lz-m' : '')+'">'+res[1]+'</span>';
    return '<tr class="lz-row is-ended"><td class="lz-c-chip">'+repChip(r.reason)+'</td>'
      + '<td class="lz-c-name"><div class="lz-nm"><div class="lz-tx"><div class="lz-l"><span class="lz-ttl" title="'+nm+'">'+nm+'</span>'+chip(true)+'</div>'
      + '<div class="lz-l lz-m"><span class="lz-sub">'+by+' · '+day+'</span></div></div></div></td>'
      + '<td class="lz-pc"><span class="lz-sub" title="'+by+'">'+by+'</span></td><td class="lz-pc">'+chip()+'</td><td class="lz-pc lz-c-num"><span class="lz-sub">'+day+'</span></td></tr>';
  }
  function repPaint(){
    const box = rp.box; if(!box || !box.isConnected) return;
    memoHide(); menuClose();
    if(rp.cnt) rp.cnt(rp.loaded ? rp.rows.length : null);
    const lead = t => '<tr><td colspan="5"><div class="trd-lead-c">'+t+'</div></td></tr>';
    const body = rp.err ? '<tr><td colspan="5"><div class="alert trd-err"><span>신고 목록을 불러오지 못했어요</span></div></td></tr>'
      : (!rp.loaded ? lead('불러오는 중…') : (rp.rows.length ? rp.rows.map(repRow).join('') : lead('새 신고가 없어요')));
    let h = '<div class="card lz-listwrap"><table class="lz-list no-mhead">'
      + '<thead><tr><th class="lz-c-chip">사유</th><th class="lz-c-name">글</th><th class="lz-pc lz-c-by">작성자</th><th class="lz-pc lz-c-num lz-c-when">신고 시각</th><th class="lz-c-act"></th></tr></thead>'
      + '<tbody>'+body+'</tbody></table>'
      + '<div data-rep-foot><span>새 신고 '+rp.rows.length+'건</span><button type="button" class="btn-link" data-rep-past aria-expanded="'+rp.pastOn+'">'+(rp.pastOn ? '지난 신고 접기' : '지난 신고 보기')+'</button></div></div>';
    if(rp.pastOn){
      const past = rp.past, pb = past==='err' ? '<tr><td colspan="5"><div class="alert trd-err"><span>지난 신고를 불러오지 못했어요</span></div></td></tr>'
        : (!past ? lead('불러오는 중…') : (past.length ? past.map(repPastRow).join('') : lead('지난 신고가 없어요')));
      h += '<div class="card lz-listwrap" data-rep-pastbox><table class="lz-list no-mhead">'
        + '<thead><tr><th class="lz-c-chip">사유</th><th class="lz-c-name">글</th><th class="lz-pc lz-c-by">작성자</th><th class="lz-pc" data-rep-res>처리</th><th class="lz-pc lz-c-num lz-c-when">처리 시각</th></tr></thead>'
        + '<tbody>'+pb+'</tbody></table>'
        + '<div data-rep-foot><span>지난 신고'+(Array.isArray(past) ? ' '+past.length+'건' : '')+' · 처리한 뒤 30일 동안 남아요</span></div></div>';
    }
    box.innerHTML = h;
    if(box.querySelector('[aria-controls="trdMemoPop"]')) memoBox();   // [2026-11-15 판 p C-3] 「내용」 칩의 aria-controls 가 처음 뜨기 전에도 있는 말풍선을 가리키게(숨은 채 미리 만든다)
  }
  function repPastLoad(){
    const box = rp.box; rp.past = null; repPaint();
    window.db.collection('tradeReports').where('status','==','done').orderBy('handledAt','asc').limitToLast(REP_PAST).get().then(s => {
      if(rp.box!==box || !rp.pastOn) return;
      rp.past = s.docs.map(d => Object.assign({ id:d.id }, d.data())).sort((a, b) => tsMs(b.handledAt) - tsMs(a.handledAt)); repPaint();
    }).catch(e => { console.warn('[trade] 지난 신고', e && e.code); if(rp.box===box && rp.pastOn){ rp.past = 'err'; repPaint(); } });
  }
  function repMenu(r, btn){
    const gone = rp.alive[r.postId]===false, item = (a, t, more) => '<button type="button" role="menuitem" data-a="'+a+'"'+(more || '')+'>'+t+'</button>';
    menuOpen(btn, gone ? item('go','글로 가기',' disabled') + item('gone','글 없음 · 닫기') : item('go','글로 가기') + item('keep','두기') + '<hr>' + item('del','이 글 삭제',' class="danger"'), a => repAct(a, r));
  }
  // 처리된 줄을 바로 걷는다(구독도 곧 같은 결과를 준다) · 삭제는 그 글의 다른 신고도 함수가 같이 닫는다
  function repDrop(r, all){
    rp.rows = rp.rows.filter(x => all ? x.postId!==r.postId : x.id!==r.id);
    if(all) rp.alive[r.postId] = false;
    if(rp.pastOn) repPastLoad(); else repPaint();
  }
  async function repAct(a, r){
    if(a==='go'){ if(r.authorUid && typeof lzGoProfile==='function') lzGoProfile(r.authorUid); return; }
    if(a==='del'){ reasonOpen({ mode:'admin', post:Object.assign({}, r.post, { id:r.postId }), name:repName(r), reason:r.reason, detail:r.detail, reportId:r.id, done:() => repDrop(r, true) }); return; }
    if(rp.busy) return;
    rp.busy = true;
    try{
      await fn('resolveTradeReport')(a==='gone' ? { reportId:r.id, note:'글 없음' } : { reportId:r.id });
      toast(a==='gone' ? '신고를 닫았어요' : '글을 그대로 두고 신고를 닫았어요');
      repDrop(r);
    }catch(e){ console.warn('[trade] resolveTradeReport', e && e.code, e && e.details); toast(errMsg(e), 'error'); }
    finally{ rp.busy = false; }
  }
  function repClick(e){
    const t = e.target, tr = t.closest('tr.lz-row[data-rid]'), r = tr && repFind(tr.dataset.rid);
    if(t.closest('[data-rep-past]')){ rp.pastOn = !rp.pastOn; if(rp.pastOn) repPastLoad(); else repPaint(); return; }
    if(!r) return;
    const mk = t.closest('.mk-mark'); if(mk){ memoToggle(tr, r.detail); return; }   // 「내용」 칩 — 누르면 열고 닫기(줄 누름으로 번지지 않는다)
    const kb = t.closest('[data-row-menu]'); if(kb){ e.stopPropagation(); repMenu(r, kb); return; }
    if(rp.alive[r.postId]!==false) repAct('go', r);
  }
  function repKey(e){
    if(e.key!=='Enter' && e.key!==' ') return;
    const tr = e.target.closest ? e.target.closest('tr.lz-row[data-rid]') : null; if(!tr || e.target!==tr) return;
    const r = repFind(tr.dataset.rid); if(!r || rp.alive[r.postId]===false) return;
    e.preventDefault(); repAct('go', r);
  }
  // 「내용」 칩에 올리면 신고 내용(글 메모와 같은 말풍선 .mk-pop) — 눌러 고정한 동안은 올리기로 닫지 않는다
  function repHover(e){
    const mk = e.target.closest ? e.target.closest('.mk-mark') : null; if(!mk || st.memoPin || touchLike()) return;
    const tr = mk.closest('tr.lz-row[data-rid]'), r = tr && repFind(tr.dataset.rid); if(!r) return;
    if(e.type==='mouseover') memoShow(tr, r.detail); else memoHide();
  }

  // ── 프로필 페이지 거래 글 — [2026-11-08 판 B2] 프로필 창을 걷고 페이지(#profile · #profile/{uid})로 옮겼다 ──
  //   목업 dev_profile_page_20261107(G① 두 칸 · T① · 폰 탭) · KRDS §3-45 · §3-44 줄 부품 그대로. app.js _pfRender 가 오른쪽 그릇을 넘긴다.
  //   mine(box, {tab, tools}) = 내 것 — PC(≥1200) 팝니다 | 삽니다 두 칸(칸 머리 고정 · 줄 10개 높이 · 칸 안 줄 칩 없음 · 펼친 동안 높이 제한 풀기) + 종료 묶음(기본 접힘) + 정산 참여 「곧」.
  //     폰(≤1199) = 탭(팝니다 · 삽니다 · 종료 · 정산 참여 곧) · 줄을 누르면 아래에서 시트(§3-38 · body 끝에 붙는다).
  //     tools = 왼쪽 칸 자리 — 「모두 끌어올리기」 · 「열린 글 N/30」을 여기에 그린다.
  //   theirs(box, uid, {tab}) = 남의 것 — 열린 글만(authorUid · status open · bumpedAt 3일 안 — 색인 authorUid+status+bumpedAt 그대로) · 숨김 · 끝남 대기는 받은 뒤 뺀다.
  //     종료 묶음 · 정산 참여 · 펼침 · 버튼 없음. 비로그인도 본다(규칙 tradePosts read:true).
  //   내 것 읽기 = 쿼리 둘 — 진행(open · bumpedAt DESC) · 종료(done · expired · updatedAt DESC = 끝난 순 · trade_core tradeMineEndedQuery). 끝남 대기(open · expiresAt 지남)는 종료 맨 위로.
  //   동작 = 콜러블 넷 — updateTradePost(네 칸 · 장비는 옵션 넷도) · bumpTradePost(글 하나 · 또는 postId 없이 「모두」) · completeTradePost · deleteTradePost. 성공하면 다시 읽기 1회.
  //   「모두 끌어올리기」 — 늘 같은 자리(숨기지 않는다) · 3시간 지난 진행 글이 없으면 비활성. 서버 반환 {count, skipped} 를 토스트가 쓴다.
  //   끌어올리기 남은 분은 읽은 순간(mn.now) 한 번 계산한다 — 타이머 없음.
  const mn = { box:null, tools:null, uid:null, rows:[], ended:[], openCount:0, tab:'sell', open:{}, busy:false, seq:0, now:0, sheet:null, dim:null, endOpen:false, loaded:false };
  const MINE_EMPTY = { sell:'올린 판매 글이 없어요. 거래소에서 올릴 수 있어요', buy:'올린 구매 글이 없어요', end:'끝난 글이 없어요' };
  const MINE_CALL = { save:'updateTradePost', bump:'bumpTradePost', done:'completeTradePost', del:'deleteTradePost' };
  const MINE_OK = { save:'저장했어요', bump:'끌어올렸어요', done:'거래 완료로 바꿨어요', del:'삭제했어요' };
  const PF_TAB_KEYS = ['sell','buy','end','settle'];
  function phoneW(){ const q = (typeof ST_MOBILE_MQ!=='undefined') ? ST_MOBILE_MQ : '(max-width:1199px)'; return !!(window.matchMedia && window.matchMedia(q).matches); }
  function sideOf(p){ return p.type==='buy' ? '<span class="sh-badge is-buy">삽니다</span>' : '<span class="sh-badge is-sell">팝니다</span>'; }
  function numK(v){ return (Number(v)||0).toLocaleString('ko-KR'); }
  function waitEnd(p, now){ const x = tsMs(p.expiresAt); return x > 0 && x <= now; }
  function mineList(k){ return k==='end' ? mn.ended : mn.rows.filter(p => (p.type==='buy' ? 'buy' : 'sell')===k); }
  function mineFind(id){ return mn.rows.concat(mn.ended).find(p => p.id===id) || null; }
  function sel(id){ return (window.CSS && CSS.escape) ? CSS.escape(id) : String(id).replace(/"/g, '\\"'); }
  function mineBind(el){
    if(!el || el.dataset.trdBound) return;
    el.dataset.trdBound = '1';
    el.addEventListener('click', mineClick); el.addEventListener('keydown', mineKey); el.addEventListener('input', mineInput);
  }
  // PC ↔ 폰 문턱을 넘으면 다시 그린다(두 칸 ↔ 탭 · 파일당 한 번만 건다)
  let mnMq = null;
  function mineMq(){
    if(mnMq || !window.matchMedia) return;
    mnMq = window.matchMedia((typeof ST_MOBILE_MQ!=='undefined') ? ST_MOBILE_MQ : '(max-width:1199px)');
    const f = () => { if(mn.box && mn.loaded){ sheetClose(); minePaint(); } };
    if(mnMq.addEventListener) mnMq.addEventListener('change', f); else if(mnMq.addListener) mnMq.addListener(f);
  }

  function mine(box, opt){
    mineClose();
    if(!box) return;
    opt = (typeof opt==='string') ? { tab: opt } : (opt || {});
    mn.box = box; mn.tools = opt.tools || null; mn.uid = null; mn.open = {}; mn.loaded = false;
    mn.tab = PF_TAB_KEYS.indexOf(opt.tab) >= 0 ? opt.tab : 'sell'; mn.endOpen = mn.tab==='end';
    mineBind(box); mineBind(mn.tools); mineMq();
    mineLoad();
  }
  function theirs(box, uid, opt){
    mineClose();
    if(!box || !uid) return;
    opt = opt || {};
    mn.box = box; mn.tools = null; mn.uid = uid; mn.open = {}; mn.loaded = false; mn.endOpen = false;
    mn.rep = typeof opt.rep==='function' ? opt.rep : null;   // [2026-11-10 프로필 대표] 열린 글 작성자 이름을 왼쪽 칸 「대표 캐릭터」 줄로(app.js _pfSetRep · 추가 읽기 0)
    mn.tab = opt.tab==='buy' ? 'buy' : 'sell';
    mineBind(box); mineMq();
    theirsLoad();
  }
  function mineClose(){ sheetClose(); menuClose(); tipHide(true); mn.seq++; mn.box = null; mn.tools = null; mn.uid = null; mn.rows = []; mn.ended = []; mn.open = {}; mn.busy = false; mn.loaded = false; mn.rep = null; }
  function mineLoad(){
    if(mn.uid){ theirsLoad(); return; }
    const box = mn.box, u = user(); if(!box) return;
    if(!u || !window.db){ box.innerHTML = '<div class="alert trd-err"><span>'+TRD_ERR.UNAUTH+'</span></div>'; return; }
    if(!mn.rows.length && !mn.ended.length) box.innerHTML = '<div class="trd-lead-c">불러오는 중…</div>';
    const seq = ++mn.seq, col = window.db.collection('tradePosts');
    Promise.all([
      dbReady(),
      col.where('authorUid','==',u.uid).where('status','==','open').orderBy('bumpedAt','desc').limit(50).get(),
      col.where('authorUid','==',u.uid).where('status','in',['done','expired']).orderBy('updatedAt','desc').limit(50).get(),
    ]).then(r => {
      if(seq!==mn.seq || mn.box!==box) return;
      const now = Date.now(), rows = s => s.docs.map(d => Object.assign({id:d.id}, d.data())), open = rows(r[1]);
      mn.now = now; mn.openCount = open.length;
      mn.rows = open.filter(p => !waitEnd(p, now));
      mn.ended = open.filter(p => waitEnd(p, now)).concat(rows(r[2]));
      Object.keys(mn.open).forEach(id => { if(!mn.rows.some(p => p.id===id)) delete mn.open[id]; });
      return mapsFor(mn.rows.concat(mn.ended)).then(() => { if(seq!==mn.seq || mn.box!==box) return; mn.loaded = true; minePaint(); });   // [2026-11-08 사냥터 자리] 사냥터 글이 있으면 맵 목록(지역 · 그림 유무)
    }).catch(e => {
      if(seq!==mn.seq) return;
      console.warn('[trade] 프로필 거래 글', e && e.code, e && e.message);
      box.innerHTML = '<div class="alert trd-err"><span>거래 글을 불러오지 못했어요</span></div>';
    });
  }
  function theirsLoad(){
    const box = mn.box, uid = mn.uid; if(!box || !uid) return;
    if(!window.db){ box.innerHTML = '<div class="alert trd-err"><span>거래 글을 불러오지 못했어요</span></div>'; return; }
    box.innerHTML = '<div class="trd-lead-c">불러오는 중…</div>';
    const seq = ++mn.seq, now = Date.now();
    Promise.all([
      dbReady(),
      // [2026-11-08 사냥터 자리] 쿼리는 가장 긴 노출(3일)로 받고 받은 뒤 종류마다 노출 표로 거른다(사냥터 1일 · 색인 그대로)
      window.db.collection('tradePosts').where('authorUid','==',uid).where('status','==','open')
        .where('bumpedAt','>=', new Date(now - Math.max.apply(null, Object.keys(SCOPE_DAYS).map(listMs)))).orderBy('bumpedAt','desc').limit(50).get(),
    ]).then(r => {
      if(seq!==mn.seq || mn.box!==box) return;
      mn.now = now; mn.ended = [];
      mn.rows = r[1].docs.map(d => Object.assign({id:d.id}, d.data())).filter(p => p.hidden!==true && !waitEnd(p, now) && tsMs(p.bumpedAt) >= now - listMs(p.scope));
      if(mn.rep){ const rp = mn.rows.find(p => p.authorName); if(rp) mn.rep(String(rp.authorName)); }   // [2026-11-10 프로필 대표] 가장 최근에 끌어올린 열린 글의 작성자 이름(서버가 대표 캐릭터 이름을 박는다) · 없으면 줄 없음
      return mapsFor(mn.rows).then(() => { if(seq!==mn.seq || mn.box!==box) return; mn.loaded = true; minePaint(); });
    }).catch(e => {
      if(seq!==mn.seq) return;
      console.warn('[trade] 남의 프로필 거래 글', e && e.code, e && e.message);
      box.innerHTML = '<div class="alert trd-err"><span>거래 글을 불러오지 못했어요</span></div>';
    });
  }
  // 왼쪽 칸 자리 — 모두 끌어올리기 · 열린 글 N/30(내 것만)
  function mineTools(){
    const t = mn.tools; if(!t || mn.uid) return;
    const ready = mn.rows.filter(p => BUMP_COOLDOWN_MS - (mn.now - tsMs(p.bumpedAt)) <= 0).length;   // 3시간 지난 진행 글(팝 · 삽 모두 — 서버 「모두」와 같은 대상)
    t.innerHTML = '<button type="button" class="btn btn-sec btn-sm" data-ma="bumpAll"'+(ready ? '' : ' disabled')+'>모두 끌어올리기</button>'
      + '<div class="trd-limit"><span>열린 글 <b>'+mn.openCount+'</b>/'+TRD_LIMIT+'</span></div>';   // [2026-11-07 C②] 「열린 글」 — 하루 30 과 다른 수(동시에 열린 글)
  }
  // 줄 묶음 — chip=false 면 줄 칩 없음(PC 두 칸 · 제목이 대신한다)
  function mineBody(k, chip){
    const list = mineList(k), ro = !!mn.uid, ph = phoneW(), cols = chip ? 3 : 2;
    if(!list.length) return '<tr><td colspan="'+cols+'"><div class="trd-lead-c">'+MINE_EMPTY[k]+'</div></td></tr>';
    // [2026-11-14 판 o B · E-5] 남의 프로필 — mn.open 이 정보 펼침(내 프로필은 수정 폼 펼침 그대로)
    return list.map(p => k==='end' ? mineEndRow(p) : ((!ro && !ph && mn.open[p.id]) ? mineRow(p, true, chip) + mineEdit(p, cols)
      : ((ro && mn.open[p.id] && canX(p)) ? mineRow(p, true, chip, ro) + xRow(p, cols) : mineRow(p, false, chip, ro)))).join('');
  }
  function mineCol(k){
    const list = mineList(k), free = list.some(p => mn.open[p.id]);   // [2026-11-14 판 o B] 남의 프로필 정보 펼침도 칸 높이 제한을 푼다(목업 S4)
    return '<div class="card lz-listwrap pf-col is-'+k+(free ? ' is-free' : '')+'" data-pf-col="'+k+'">'
      + '<div class="pf-colhd"><span class="pf-coltt">'+(k==='sell' ? '팝니다' : '삽니다')+'</span><span class="pf-colcnt">'+list.length+'</span></div>'
      + '<table class="lz-list no-mhead is-stack"><tbody>'+mineBody(k, false)+'</tbody></table></div>';
  }
  function minePaint(){
    const box = mn.box; if(!box) return;
    mineTools();
    const me = !mn.uid, list = k => '<div class="card lz-listwrap"><table class="lz-list no-mhead is-stack"><tbody>'+mineBody(k, true)+'</tbody></table></div>';
    if(!phoneW()){
      box.innerHTML = '<div class="pf-two">'+mineCol('sell')+mineCol('buy')+'</div>'
        // [2026-11-11 머리 띠 A] 종료 묶음 = 진행 중 칸과 같은 틀(.pf-col.is-end · 회색 머리 띠 · 접히면 머리만 · 목업 dev_profile_sections_20261111 · KRDS §3-45) — 옛 카드 밖 글자 줄(.pf-hd)
        + (me ? '<div class="pf-blk"><div class="card lz-listwrap pf-col is-end" data-pf-col="end">'
            + '<div class="pf-colhd"><span class="pf-coltt">종료</span><span class="pf-colcnt">'+mn.ended.length+'</span><span class="sp"></span><button type="button" class="btn btn-fill btn-sm" data-ma="endToggle" aria-expanded="'+mn.endOpen+'">'+(mn.endOpen ? '접기' : '펼치기')+'</button></div>'
            + (mn.endOpen ? '<table class="lz-list no-mhead is-stack"><tbody>'+mineBody('end', true)+'</tbody></table>' : '') + '</div></div>'
            + '<div class="pf-blk"><div class="pf-hd"><span>정산 참여</span><span class="tr-tag">곧</span></div></div>' : '');
    } else {
      const keys = me ? PF_TAB_KEYS : ['sell','buy'];
      if(keys.indexOf(mn.tab) < 0) mn.tab = 'sell';
      const lab = { sell:'팝니다 '+mineList('sell').length, buy:'삽니다 '+mineList('buy').length, end:'종료 '+mn.ended.length, settle:'정산 참여 <span class="tr-tag">곧</span>' };
      box.innerHTML = '<div class="mc-tabs" role="tablist" aria-label="프로필 글">'
        + keys.map(k => { const on = k===mn.tab; return '<button type="button" class="mc-tab'+(on?' active':'')+'" role="tab" aria-selected="'+on+'" data-pft="'+k+'">'+lab[k]+'</button>'; }).join('')
        + '</div>'
        + (mn.tab==='settle' ? '<div class="card lz-listwrap"><div class="trd-lead-c">정산 참여 목록은 곧 열려요</div></div>' : list(mn.tab));
    }
    $$('tr.lz-edit[data-eid]', box).forEach(ed => { const q = mineFind(ed.dataset.eid); if(q) mineCard(ed, q); });
    xFill(box, mineFind); xTouch = touchLike();   // [2026-11-14 판 o B] 남의 프로필 정보 펼침
    $$('tr[data-tip]', box).forEach(c => bindTip(c, true));   // [2026-11-15 판 p A] 프로필 장비 줄도 거래 목록과 같은 인게임 툴팁(마우스 올리기가 되는 기기)
  }
  // [2026-11-07 앱 판 3] 펼침의 옵션 카드 — 등록 양식 부품(formSet · optAddRow · optRefresh)을 그대로 쓰고 글의 값으로 채운다
  function mineCard(host, p){
    if(!host || !isEquip(p) || !$('[data-f-card]', host)) return;
    const d = describe({ scope:'item', id: Number(p.itemCode) });
    formSet(host, d);
    Object.keys(p.opts || {}).forEach(k => { const r = $('.trd-orow[data-k="'+k+'"]', host);
      if(r) $('[data-v]', r).value = p.opts[k]; else optAddRow(host, d, k, p.opts[k], false); });
    const tuc = $('[data-f-tuc]', host), lev = $('[data-f-levin]', host), gem = $('[data-f-gemon]', host);
    if(tuc && Number(p.plus) > 0) tuc.value = Number(p.plus);
    if(lev && p.lev != null) lev.value = Number(p.lev);
    if(gem){ gem.checked = !!p.gem; gem.addEventListener('change', () => optRefresh(host, d)); }
    optRefresh(host, d);
  }
  // chip=false — PC 두 칸(줄 칩 없음 · 칸 제목이 대신) · ro — 남의 프로필(펼침 · 버튼 · 쉼 표시 없음 · 누름 없음)
  function mineRow(p, open, chip, ro){
    const nm = esc(postName(p)), b = tsMs(p.bumpedAt);
    const rest = !ro && b > 0 && mn.now - b > listMs(p.scope);   // 쉼 — 목록에서만 빠졌다(끝난 것이 아니다 · 상태정의서 §2) · [2026-11-08 사냥터 자리] 종류마다 노출 표(사냥터 1일)
    // [2026-11-13 판 C] 남의 프로필 줄 끝 ⋮(KRDS §3-43 · 「신고」 하나 — 목록 줄과 같은 길) · 줄 누름은 그대로 없음
    const kebab = (ro && !isMine(p)) ? '<button type="button" class="mc-kebab" aria-label="더 보기" aria-haspopup="menu" aria-expanded="false" data-row-menu><span class="material-icons">more_vert</span></button>' : '';
    // [2026-11-14 판 o B] 남의 프로필(E-5) = ⋮ 다음 정보 펼침 화살표(펼칠 것이 있을 때) · 내 프로필(E-11 ①) = 끝 칸 표시를 같은 화살표 단추로(누르면 지금 수정 폼 · 폰은 시트)
    const arrow = ro ? (canX(p) ? xBtn(p.id, open) : '') : xBtn(p.id, open);
    return '<tr class="lz-row'+(open?' is-open':'')+'"'+(ro ? ' data-pid="'+esc(p.id)+'"' : ' tabindex="0" data-mid="'+esc(p.id)+'"')+(isEquip(p) ? ' data-tip' : '')+'>'+(chip===false ? '' : '<td class="lz-c-chip">'+sideOf(p)+'</td>')
      + '<td class="lz-c-name"><div class="lz-nm">'+rowIco(p)+'<div class="lz-tx">'
      + '<div class="lz-l"><span class="lz-ttl" title="'+nm+'">'+nm+'</span><b class="lz-amt">'+numK(amtOf(p))+'</b></div>'
      + '<div class="lz-l lz-m">'+mineSub(p)+'<span class="lz-by"><span class="t">'+esc(when(p))+'</span></span></div>'
      + (rest ? '<div class="lz-l lz-cm"><span class="tr-tag is-warn" title="끌어올리면 다시 보여요">목록에서 안 보임</span></div>' : '')
      + ((!ro && p.type!=='buy' && noOpts(p)) ? '<div class="lz-l lz-cm"><button type="button" class="btn btn-sec btn-sm" data-ma="opt">옵션 채우기</button></div>' : '')   // [2026-11-07 앱 판 3] 옵션 없는 장비 — 펼침의 옵션 카드로
      + '</div></div></td><td class="lz-c-act">'+(ro ? kebab : '')+arrow+'</td></tr>';
  }
  // 줄 둘째 줄 앞 조각 — 아이템 = 개당 × 수량 · 사냥터 = 지역(2026-11-08) · 보스 = 없음
  function mineSub(p){
    if(p.scope==='item') return (Number(p.qty)||1) > 1 ? '<span class="lz-sub">'+numK(p.price)+' × '+numK(Number(p.qty))+'</span>' : '';   // [2026-11-18 판 af] 「× 1」 숨김
    const pl = placeOf(p); return pl ? '<span class="lz-sub">'+esc(pl)+'</span>' : '';
  }
  function mineEndRow(p){
    const nm = esc(postName(p)), sub = mineSub(p);
    return '<tr class="lz-row is-ended" data-mid="'+esc(p.id)+'"'+(isEquip(p) ? ' data-tip' : '')+'><td class="lz-c-chip">'+sideOf(p)+'</td>'
      + '<td class="lz-c-name"><div class="lz-nm">'+rowIco(p)+'<div class="lz-tx">'
      + '<div class="lz-l"><span class="lz-ttl" title="'+nm+'">'+nm+'</span><b class="lz-amt">'+numK(amtOf(p))+'</b></div>'
      + (sub ? '<div class="lz-l lz-m">'+sub+'</div>' : '')
      + '<div class="lz-l lz-cm"><span class="tr-tag">'+(p.status==='done' ? '거래 완료' : '기간 끝남')+'</span></div>'
      + '</div></div></td><td class="lz-c-act"><button type="button" class="btn btn-fill-danger btn-sm" data-ma="del" title="삭제" aria-label="삭제"><span class="material-icons">delete_outline</span></button></td></tr>';
  }
  function mineEdit(p, cols){
    return '<tr class="lz-edit" id="trdX-'+esc(p.id)+'" data-eid="'+esc(p.id)+'"><td colspan="'+(cols || 3)+'">'+mineForm(p)
      + '<div class="lz-acts">'+mineActs(p)+'<span class="sp"></span><button type="button" class="btn btn-primary btn-sm" data-ma="save">저장</button></div></td></tr>';
  }
  // 펼침 칸 — 잠긴 칸 줄(품목 · 팝/삽 · 수량) + 네 칸(가격 · 흥정 · 장소 · 코멘트 = updateTradePost 가 받는 칸만 · 권한설계 P1a-6)
  function mineForm(p){
    const seat = p.scope!=='item', id = esc(p.id), memo = p.memo || '', ng = p.nego || 'none', wd = p.world || 'none';   // 자리 글(보스 · 사냥터) — 수량 · 장소 없음
    const nego = NEGOS.map(a => { const on = a[0]===ng;
      return '<button type="button" class="trd-fchip'+(on?' on':'')+'" data-mn="'+a[0]+'" aria-pressed="'+on+'">'+a[1]+'</button>'; }).join('');
    const worlds = WORLDS.filter(w => w!=='none').map(w => { const on = w===wd;
      return '<button type="button" class="trd-fchip'+(on?' on':'')+'" data-mw="'+esc(w)+'" aria-pressed="'+on+'">'+esc(w)+'</button>'; }).join('');
    return '<div class="lz-lock-row"><span class="material-icons" aria-hidden="true">lock</span>'+sideOf(p)+'<span>'+esc(postName(p))+'</span>'+(seat ? '' : '<span>· 수량 '+numK(Number(p.qty)||1)+'</span>')+'</div>'
      + '<div class="trd-form">'
      // [2026-11-07 앱 판 3] 장비 — 등록 화면과 같은 옵션 카드 · 강화보석(그린 뒤 mineCard 가 채운다 · 서버 updateTradePost 가 같은 검사)
      + (isEquip(p) ? '<div class="trd-tipcard" data-f-card></div><div class="trd-f" data-f-gem><span class="trd-fl">강화보석</span><label class="trd-check"><input type="checkbox" class="trd-vh" data-f-gemon><span class="trd-check-dot material-icons" aria-hidden="true">check</span>강화보석 옵션 부여</label></div>' : '')
      + '<div class="trd-f"><label class="trd-fl" for="trdMP-'+id+'">'+(seat ? '가격' : '개당 가격')+'</label><input class="st-field" id="trdMP-'+id+'" type="text"'+numMode()+' value="'+numK(p.price)+'" autocomplete="off" data-mf="price"></div>'
      + '<div class="trd-f"><span class="trd-fl">가격 흥정 여부</span><div class="trd-radios" role="group" aria-label="가격 흥정 여부">'+nego+'</div></div>'
      + (seat ? '' : '<div class="trd-f"><span class="trd-fl">거래 장소</span><div class="trd-worlds" role="group" aria-label="거래 장소">'+worlds+'</div></div>')
      + '<div class="trd-f"><label class="trd-fl" for="trdMM-'+id+'">코멘트<span class="trd-cnt"><b data-mf-used>'+memo.length+'</b> / 100</span></label><textarea class="st-field" id="trdMM-'+id+'" rows="2" maxlength="100" placeholder="코멘트" data-mf="memo">'+esc(memo)+'</textarea></div>'
      + '</div>';
  }
  // 버튼 줄 — 끌어올리기 글자는 늘 같다. 3시간 안이면 비활성 + 바로 아래 남은 분(그 글의 bumpedAt + 3h − 읽은 시각)
  function mineActs(p){
    const left = BUMP_COOLDOWN_MS - (mn.now - tsMs(p.bumpedAt)), m = left > 0 ? Math.ceil(left / 60000) : 0, hid = 'trdMB-' + esc(p.id);
    const bump = m
      ? '<span class="lz-bump"><button type="button" class="btn btn-sec btn-sm" data-ma="bump" disabled aria-describedby="'+hid+'">끌어올리기</button><span class="trd-rule" id="'+hid+'">'+m+'분 뒤에 할 수 있어요</span></span>'
      : '<button type="button" class="btn btn-sec btn-sm" data-ma="bump">끌어올리기</button>';   // 테두리 강조색 단(.btn-sec · KRDS §3-3) — 저장 채움 아래 · 거래 완료 · 삭제 회색 위
    return bump + '<button type="button" class="btn btn-fill btn-sm" data-ma="done">거래 완료</button><button type="button" class="btn btn-fill-danger btn-sm" data-ma="del">삭제</button>';
  }
  // 펼치기 · 접기 — 그 줄만 바꾼다(다른 펼침 칸에 고치던 값을 지우지 않게)
  function mineToggle(id){
    if(phoneW()){ sheetOpen(id); return; }
    const p = mineFind(id), tr = mn.box && mn.box.querySelector('tr.lz-row[data-mid="'+sel(id)+'"]'); if(!p || !tr) return;
    const was = !!mn.open[id];
    if(was){ delete mn.open[id]; const ed = tr.nextElementSibling; if(ed && ed.classList.contains('lz-edit')) ed.remove(); }
    else{ mn.open[id] = true; tr.insertAdjacentHTML('afterend', mineEdit(p, tr.children.length)); mineCard(tr.nextElementSibling, p); }
    tr.classList.toggle('is-open', !was);
    const xb = tr.querySelector('[data-x]'); if(xb) xSet(xb, !was);   // [2026-11-14 판 o B · E-11 ①] 끝 칸 화살표 단추 — 아이콘 · 이름표 · aria-expanded
    const col = tr.closest('.pf-col'); if(col) col.classList.toggle('is-free', !!col.querySelector('tr.lz-edit'));   // [2026-11-08 판 B2] 펼친 동안 칸 높이 제한 풀기
  }
  function mineClick(e){
    const t = e.target;
    const kb = t.closest('[data-row-menu]');   // [2026-11-13 판 C] 남의 프로필 줄 ⋮ — 「신고」(로그인 전이면 로그인하고 이 프로필로 돌아온다)
    if(kb){ e.stopPropagation(); const r = kb.closest('tr[data-pid]'), p = r && mineFind(r.dataset.pid); if(p) pfMenu(p, kb); return; }
    const xb = t.closest('tr[data-pid] [data-x]');   // [2026-11-14 판 o B · E-5] 남의 프로필 화살표 = 정보 펼침(줄 누름은 그대로 없음)
    if(xb){ e.stopPropagation(); const r = xb.closest('tr[data-pid]'), p = r && mineFind(r.dataset.pid); if(p){ xToggle(r, xb, p, mn.open, mineFind); const col = r.closest('.pf-col'); if(col) col.classList.toggle('is-free', !!col.querySelector('tr.lz-edit')); } return; }
    const cp = t.closest('[data-xcopy]');
    if(cp){ const ed = cp.closest('tr.lz-edit[data-xid]'), p = ed && mineFind(ed.dataset.xid); if(p) inqCopy(p); return; }
    const tb = t.closest('[data-pft]'); if(tb){ mn.tab = tb.dataset.pft; sheetClose(); minePaint(); return; }   // [2026-11-08 판 B2] 폰 탭
    const a = t.closest('[data-ma]'); if(a && a.dataset.ma==='bumpAll'){ if(!a.disabled) mineBumpAll(); return; }
    if(a && a.dataset.ma==='endToggle'){ mn.endOpen = !mn.endOpen; minePaint(); return; }   // [2026-11-08 판 B2] 종료 묶음 펼치기 · 접기
    if(a && a.dataset.ma==='opt'){ const r = a.closest('tr.lz-row[data-mid]'); if(r && (phoneW() || !mn.open[r.dataset.mid])) mineToggle(r.dataset.mid); return; }
    if(a){ if(a.disabled) return; const host = a.closest('[data-eid],[data-mid]'); mineAct(a.dataset.ma, host && (host.dataset.eid || host.dataset.mid), host); return; }
    const w = t.closest('[data-mw],[data-mn]');   // 장소 · 흥정 칩 — 하나만 켜짐 · 켜진 칩을 다시 누르면 끔(미선택)
    if(w){ chipSet($$(w.dataset.mw!=null ? '[data-mw]' : '[data-mn]', w.parentNode), w.classList.contains('on') ? null : w); return; }
    const tr = t.closest('tr.lz-row[data-mid]'); if(tr && !tr.classList.contains('is-ended')) mineToggle(tr.dataset.mid);
  }
  function mineKey(e){
    if(e.key!=='Enter' && e.key!==' ') return;
    const tr = e.target.closest ? e.target.closest('tr.lz-row[data-mid]') : null;
    if(!tr || e.target!==tr || tr.classList.contains('is-ended')) return;
    e.preventDefault(); mineToggle(tr.dataset.mid);
  }
  function mineInput(e){
    const t = e.target, f = t.dataset && t.dataset.mf;
    if(f==='price'){ const d = t.value.replace(/[^0-9]/g,''); t.value = d ? Number(d).toLocaleString('ko-KR') : ''; }
    if(f==='memo'){ if(t.value.length > 100) t.value = t.value.slice(0, 100); const h = t.closest('[data-eid]'), u = h && h.querySelector('[data-mf-used]'); if(u) u.textContent = t.value.length; }
  }
  function mineVals(host, p){
    const q = s => host.querySelector(s), ng = q('[data-mn].on'), w = q('[data-mw].on');
    const price = Number(((q('[data-mf="price"]') || {}).value || '').replace(/[^0-9]/g,'')) || 0;
    if(!(price > 0) || price > 100000000000) return { err:'가격은 1 이상 1,000억 이하의 정수여야 합니다.' };   // 서버 _tradeFields 와 같은 글자
    const data = { price, nego: ng ? ng.dataset.mn : 'none', world: p.scope!=='item' ? 'none' : (w ? w.dataset.mw : 'none'), memo: ((q('[data-mf="memo"]') || {}).value || '').trim() };
    if(isEquip(p) && q('[data-f-card]')){   // [2026-11-07 앱 판 3] 옵션 넷 — 등록(formGet)과 같은 모양
      const s = formState(host), opts = {};
      $$('.trd-orow[data-k]', host).forEach(r => { const v = $('[data-v]', r).value; if(v!=='') opts[r.dataset.k] = Number(v); });
      Object.assign(data, { opts, plus: s.plus!=='' ? Number(s.plus) : 0, gem: !!s.gem, lev: s.lev!=='' ? Number(s.lev) : null });
    }
    return { data };
  }
  async function mineAct(kind, id, host){
    const p = mineFind(id); if(!p || mn.busy || !MINE_CALL[kind]) return;
    const data = { postId: p.id };
    if(kind==='save'){ const v = mineVals(host, p); if(v.err){ toast(v.err, 'error'); return; } Object.assign(data, v.data); }
    if(kind==='done' && !window.confirm('거래 완료로 표시할까요?\n목록에서 흐려지고 올린 글 수가 하나 줄어요.')) return;
    if(kind==='del' && !window.confirm('이 글을 삭제할까요?\n되돌릴 수 없어요.')) return;
    mn.busy = true;
    try{
      await fn(MINE_CALL[kind])(data);
      toast(MINE_OK[kind]);
      mineAfter();
    }catch(e){ console.warn('[trade] ' + MINE_CALL[kind], e && e.code, e && e.details); toast(errMsg(e), 'error'); }
    finally{ mn.busy = false; }
  }
  function mineAfter(){
    sheetClose(); mineLoad();   // [2026-11-08 판 B2] 창 뒤 거래소 목록 갱신은 걷었다 — 프로필은 페이지라 목록이 뒤에 없다
  }
  // 모두 끌어올리기 — bumpTradePost 를 postId 없이 한 번(함수 그대로). 반환 {count 올린 수, skipped 3시간 안 지나 건너뛴 수}
  async function mineBumpAll(){
    if(mn.busy) return;
    mn.busy = true;
    try{
      const res = await fn('bumpTradePost')({});
      const d = (res && res.data) || {}, n = Number(d.count) || 0, m = Number(d.skipped) || 0;
      toast(n + '건을 끌어올렸어요' + (m ? ' · 3시간이 안 지난 ' + m + '건은 그대로예요' : ''));
      mineAfter();
    }catch(e){ console.warn('[trade] bumpTradePost(모두)', e && e.code, e && e.details); toast(errMsg(e), 'error'); }
    finally{ mn.busy = false; }
  }
  // 폰 시트 — 껍데기는 정산시트 편집 시트(§3-38 .st-sell-sheet.sm-edit + .st-sell-dim). [2026-11-08 판 B2] 프로필 페이지 — body 끝에 붙인다
  function sheetOpen(id){
    const p = mineFind(id); if(!p) return;
    sheetClose();
    const host = document.body;   // [2026-11-08 판 B2] 페이지 — body 끝에 붙인다(옛 창 오버레이 안)
    const dim = document.createElement('div'); dim.className = 'st-sell-dim';
    const sh = document.createElement('div'); sh.className = 'st-sell-sheet sm-edit';
    sh.setAttribute('role','dialog'); sh.setAttribute('aria-modal','true'); sh.setAttribute('aria-label', postName(p)); sh.dataset.eid = p.id;
    const mi = p.scope==='map' ? postIcon(p) : '';   // [2026-11-08 사냥터 자리] 머리에 맵 그림(그림 없는 맵은 이름만 · 못 읽으면 걷는다)
    sh.innerHTML = '<div class="sm-grab"></div><div class="st-sell-sheet-hd">'+(mi ? '<img class="is-map" src="'+esc(mi)+'" alt="" onerror="this.remove()">' : '')+'<span>'+esc(postName(p))+'</span><span class="sp"></span><span class="st-card-sub">'+numK(amtOf(p))+'</span></div>'
      + mineForm(p) + '<div class="lz-acts">'+mineActs(p)+'</div><div class="sm-acts sm2-acts"><button type="button" class="btn btn-primary" data-ma="save">저장</button></div>';
    host.appendChild(dim); host.appendChild(sh);
    mineCard(sh, p);
    dim.addEventListener('click', () => sheetClose(true));
    sh.addEventListener('click', mineClick); sh.addEventListener('input', mineInput);
    mn.sheet = sh; mn.dim = dim; mn.sheetFrom = id;
    requestAnimationFrame(() => { dim.classList.add('is-open'); sh.classList.add('is-open'); });
    const f = sh.querySelector('[data-mf="price"]'); if(f) try{ f.focus({preventScroll:true}); }catch(_){}
  }
  function sheetClose(back){
    const from = mn.sheetFrom; mn.sheetFrom = null;
    if(mn.sheet){ mn.sheet.remove(); mn.sheet = null; }
    if(mn.dim){ mn.dim.remove(); mn.dim = null; }
    if(back && from && mn.box){ const tr = mn.box.querySelector('tr.lz-row[data-mid="'+sel(from)+'"]'); if(tr) try{ tr.focus({preventScroll:true}); }catch(_){} }
  }
  // [2026-10-26 거래 열 준비] 운영자 삭제 — 사유를 받아 deleteTradePost(서버가 운영자 판정 · auditLogs 기록 · 작성자 글 수 −1)
  //   [2026-11-13 판 C] 브라우저 입력 창(prompt)을 걷고 신고와 같은 사유 창으로(reasonOpen · 사유를 골라야 「삭제」가 켜진다)
  function adminDel(p){
    reasonOpen({ mode:'admin', post:p, name:postName(p), done:() => { st.rows = st.rows.filter(x => x.id!==p.id); if(st.active && parseHash().view==='root') paintList(page()); } });
  }
  // ── 등록 ──────────────────────────────────────────────────────────────────
  function renderRegister(){
    const el = page(); if(!el) return;
    const r = st.route;
    if(r.scope==='item' && !r.id){ view(shell('<div class="alert"><span>품목이 정해지지 않았어요</span><a href="#trade" data-trd-root>품목 검색으로</a></div>')); bindRoot(el); return; }
    if(r.scope==='seat' && !r.boss){ view(shell('<div class="alert"><span>보스가 올바르지 않아요</span><a href="#trade/seat" data-trd-root>품목 검색으로</a></div>')); bindRoot(el); return; }   // [2026-11-08 두 페이지] 자리 거래로
    const badMap = () => { view(shell('<div class="alert"><span>사냥터가 올바르지 않아요</span><a href="#trade/seat" data-trd-root>품목 검색으로</a></div>')); bindRoot(el); };   // [2026-11-08 사냥터 자리] 보스 갈래와 같은 모양
    if(r.scope==='map' && !r.map){ badMap(); return; }
    view(shell('<div class="trd-lead-c">불러오는 중…</div>'));
    Promise.all([dbReady(), r.scope==='map' ? mapsReady() : null]).then(()=>{   // 사냥터 — 맵 목록(이름 확인 · 지역 · 그림)
      if(!st.active || parseHash().view!=='new') return;
      if(r.scope==='map' && !mapOf(r.map)){ badMap(); return; }
      const d = describe(r);
      if(r.sheet && !d.equip) r.sheet = null;   // 시트에서 오는 길은 장비뿐(소비 · 기타는 시트 저장이 자동으로 올린다) — 다른 값이면 보통 등록
      view(shell(registerHTML(d, r.sheet)));
      bindRegister(el, d, r.sheet);
      loadOpenCount(el);
    });
  }
  function bindRoot(el){
    const a = $('[data-trd-root]', el); if(a) a.addEventListener('click', e=>{ e.preventDefault(); go(a.getAttribute('href') || '#trade'); });   // [2026-11-08 두 페이지] 자리 글은 #trade/seat
    // 「올린 글 보기」 — 등록 30개 오류 줄(팝니다) · [2026-11-08 사냥터 자리] 같은 글 있음 줄(그 종류 탭 · data-tab)
    $$('[data-trd-mine]', el).forEach(m => m.addEventListener('click', e=>{ e.preventDefault(); goProfile('', m.dataset.tab || 'sell'); }));   // [2026-11-08 판 B2] 프로필 페이지
    const ch = $('[data-trd-change]', el); if(ch) ch.addEventListener('click', e=>{ e.preventDefault(); st.focusQ = true; go(listHash('seat')); });   // [2026-11-08 사냥터 자리] 「바꾸기」 — 자리 거래 검색칸으로
  }
  // 품목 서술 — 아이템: ITEM_DB 행 · 장비 판정 = 코드 < 2000000(원본 _itemSlotName 경계) / 자리: 보스 이름
  function describe(r){
    if(r.scope==='seat'){ return { scope:'seat', code:null, boss:r.boss, name:SEATS[r.boss], title:SEATS[r.boss]+' 손님 자리', equip:false, ico: SEAT_ICON[r.boss]?icon(SEAT_ICON[r.boss]):'', base:{} }; }
    if(r.scope==='map'){ const m = mapOf(r.map) || {};   // [2026-11-08 사냥터 자리] 맵 이름 = 글 키 · 지역은 안내 줄
      return { scope:'map', code:null, boss:null, map:r.map, name:r.map, title:r.map, region: m.region || '', equip:false, ico: mapImg(r.map, null), base:{} }; }
    const code = r.id; const name = itemName(code) || ('아이템 '+code);
    return { scope:'item', code, boss:null, name, title:name, equip: code < 2000000, ico: icon(code), base: stats(code) };
  }
  function registerHTML(d, sh){
    const n = v => (Number(v)||0).toLocaleString('ko-KR');
    // [2026-11-07 앱 판 3] 시트에서 왔다 — 되돌아가기 「정산시트」 · 품목 칸 「정산에서 온 매물」 · 팝/삽 단추 줄 → 잠긴 줄(품목 · 팝니다 · 수량 · 개당 가격) · 양식이 처음부터 펼쳐짐 · 가격 칸 숨김
    const types = sh
      ? '<div class="lz-lock-row"><span class="material-icons" aria-hidden="true">lock</span><span class="sh-badge is-sell">팝니다</span><span>'+esc(d.title)+'</span><span>· 수량 '+n(sh.qty)+'</span>'+(sh.price ? '<span>· 개당 '+n(sh.price)+'</span>' : '')+'</div>'
      : '<div class="trd-types" role="group" aria-label="글 종류"><button type="button" class="trd-type is-sell" data-type="sell" aria-pressed="false">팝니다</button><button type="button" class="trd-type is-buy" data-type="buy" aria-pressed="false">삽니다</button></div>';
    const map = d.scope==='map';   // [2026-11-08 사냥터 자리] 목업 dev_trade_mapseat_20261108 4 — 되돌아가기 「자리 검색」 · 안내 상자(하루 노출) · 품목 칸 「바꾸기」 · 지역 · 카드 · 장소 · 채널 칸 없음
    const info = map
      ? '<span>같은 사냥터는 팝니다·삽니다 각각 한 글만 올릴 수 있어요</span><span>사냥터 자리 글은 올린 뒤 하루 동안 목록에 보여요 · 끌어올리면 다시 보여요</span><span>현금 거래·허위 매물은 삭제되고 이용이 제한될 수 있어요</span><span>글에는 디스코드 프로필(아이디 · 사진)과 캐릭터 이름이 함께 공개돼요</span>'
      : '<span>같은 품목은 팝니다·삽니다 각각 한 글만 올릴 수 있어요</span><span>현금 거래·허위 매물은 삭제되고 이용이 제한될 수 있어요</span><span>거래가 끝나면 거래 완료를 눌러 주세요</span><span>글에는 디스코드 프로필(아이디 · 사진)과 캐릭터 이름이 함께 공개돼요</span>';
    return ''
      + (sh ? '<a class="trd-back" href="#settlement/'+esc(sh.sid)+'" data-trd-sheet><span class="material-icons">arrow_back</span><span>정산시트</span></a>'
            : '<a class="trd-back" href="'+listHash(pageOf(d.scope))+'" data-trd-root><span class="material-icons">arrow_back</span><span>'+(map ? '자리 검색' : '품목 검색')+'</span></a>')
      + '<div class="alert alert-info">'+info+'</div>'
      + '<div class="trd-reg-main">'
      + '<div class="trd-item"><img class="trd-itemico'+(map ? ' is-map' : '')+'" src="'+esc(d.ico)+'" alt="" onerror="this.style.visibility=\'hidden\'"><span>'+esc(d.title)+'</span>'+(sh ? '<span class="trd-chip">정산에서 온 매물</span>' : '')
      +   (map ? '<a class="btn-link" href="#trade/seat" data-trd-change>바꾸기</a>' : '')+'</div>'
      + '<div class="trd-lead-c">'+(map && d.region ? esc(d.region)+' · ' : '')+'판매 설정을 마무리해 주세요</div>'
      + types
      + '<div class="trd-limit"><span>열린 글 <b data-trd-cnt>–</b>/'+TRD_LIMIT+'</span><span class="material-icons trd-info" role="img" title="팝니다·삽니다를 합쳐 30개까지 · 거래 완료하거나 삭제하면 다시 올릴 수 있어요" aria-label="팝니다·삽니다를 합쳐 30개까지 · 거래 완료하거나 삭제하면 다시 올릴 수 있어요">info_outline</span></div>'
      + '<div class="alert trd-err" data-trd-limiterr hidden><span>'+esc(TRD_ERR.LIMIT_30)+'</span><a href="#profile?tab=sell" data-trd-mine>올린 글 보기</a></div>'
      + '<div class="alert trd-err" data-trd-err hidden><span data-trd-errt></span><a href="#profile?tab=sell" data-trd-mine data-trd-duplink hidden>올린 글 보기</a></div>'
      + '<div class="trd-expand'+(sh ? ' is-open' : '')+'" data-trd-expand'+(sh ? '' : ' hidden')+'><div class="trd-expand-in">'
      + '<div class="card"><div class="trd-form" data-form>'
      +   '<div class="trd-tipcard" data-f-card'+(map ? ' hidden' : '')+'></div>'
      +   '<div class="trd-f" data-f-gem hidden><span class="trd-fl">강화보석</span><label class="trd-check"><input type="checkbox" class="trd-vh" data-f-gemon><span class="trd-check-dot material-icons" aria-hidden="true">check</span>강화보석 옵션 부여</label></div>'
      +   '<div class="trd-f"'+(sh && sh.price ? ' hidden' : '')+'><label class="trd-fl" for="trdFPrice" data-f-plabel>가격</label><input class="st-field" id="trdFPrice" type="text"'+numMode()+' placeholder="메소" autocomplete="off" data-f-price'+(sh && sh.price ? ' value="'+n(sh.price)+'"' : '')+'><span class="trd-kor" data-f-kor aria-live="polite"></span></div>'
      +   (sh && sh.price ? '' : '<hr class="trd-hr">')
      // [2026-11-07] 흥정 · 장소 = 칩(.trd-fchip) 한 줄 흐름 · 안 고르면 미선택(값 'none') · 하나만 켜짐 · 켜진 칩을 다시 누르면 끔
      +   '<div class="trd-f"><span class="trd-fl">가격 흥정 여부</span><div class="trd-radios" role="group" aria-label="가격 흥정 여부">'
      +     NEGOS.map(a => '<button type="button" class="trd-fchip" data-nego="'+a[0]+'" aria-pressed="false">'+a[1]+'</button>').join('')
      +   '</div></div>'
      +   '<hr class="trd-hr" data-f-worldhr>'
      +   '<div class="trd-f" data-f-world><span class="trd-fl">거래 장소</span><div class="trd-worlds" role="group" aria-label="거래 장소">'
      +     WORLDS.filter(w => w!=='none').map(w => '<button type="button" class="trd-fchip" data-world="'+w+'" aria-pressed="false">'+w+'</button>').join('')
      +   '</div><div class="alert trd-warn" data-f-warn hidden>택배 거래는 받을 때 아이템·옵션을 꼭 확인하세요</div></div>'
      +   '<hr class="trd-hr">'
      +   '<div class="trd-f"><label class="trd-fl" for="trdFMemo">코멘트<span class="trd-cnt"><b data-f-used>0</b> / 100</span></label><textarea class="st-field" id="trdFMemo" rows="3" maxlength="100" placeholder="코멘트" data-f-memo></textarea></div>'
      + '</div></div>'
      + '<div class="trd-rulebox"><div class="trd-rule"><b>'+esc(d.title)+'</b>은 한 사람당 팝니다·삽니다 각각 한 글만 올릴 수 있어요</div>'
      + '<div class="trd-confirm"><label class="trd-check"><input type="checkbox" class="trd-vh" data-trd-ok><span class="trd-check-dot material-icons" aria-hidden="true">check</span>현금 거래·대리 등록이 아니에요</label></div></div>'
      + '<button type="button" class="btn btn-primary trd-submit" data-trd-submit disabled>등록하기</button>'
      + '<div class="trd-lead-c" data-trd-day hidden></div>'
      + '</div></div>'
      + '</div>';
  }

  // 「올린 글 N/30」 — tradeMeta/{uid} 한 문서(본인만 읽을 수 있다 · 규칙). [2026-09-18 거래1b] 목록·등록·내 글이 이 하나를 읽는다
  function loadMetaP(){
    const u = user(); if(!u || !window.db){ st.meta = null; return Promise.resolve(); }
    if(st.meta) return Promise.resolve();
    return window.db.collection('tradeMeta').doc(u.uid).get()
      .then(d => { st.meta = d.exists ? d.data() : {openCount:0}; })
      .catch(e => { console.debug('[trade] tradeMeta', e && e.code); st.meta = {openCount:0}; });
  }
  function kstDay(ms){ return new Date(ms + 9 * 60 * 60 * 1000).toISOString().slice(0, 10); }   // functions _tradeDayKey 와 같은 식
  function dayLeft(){ const m = st.meta || {}; const used = m.dayKey===kstDay(Date.now()) ? (Number(m.dayCount) || 0) : 0; return Math.max(0, DAILY_MAX - used); }
  function setOpenCount(n){
    st.openCount = n; if(st.meta) st.meta.openCount = n;
    const el = page(); if(!el) return;
    $$('[data-mycnt],[data-trd-cnt]', el).forEach(b => { b.textContent = n; });
  }
  function loadOpenCount(el){
    const cnt = $('[data-trd-cnt]', el);
    loadMetaP().then(() => {
      st.openCount = st.meta ? (Number(st.meta.openCount) || 0) : 0;
      st.dayLeft = dayLeft();
      if(cnt) cnt.textContent = st.openCount;
      applyLimit(el);
    });
  }
  function applyLimit(el){
    const full = st.openCount != null && st.openCount >= TRD_LIMIT;
    const err = $('[data-trd-limiterr]', el); if(err) err.hidden = !full;
    const cnt = $('[data-trd-cnt]', el); if(cnt && st.openCount != null) cnt.textContent = st.openCount;
    const day = $('[data-trd-day]', el);   // [2026-11-07 C②] 오늘 남은 등록 수 — 0 이면 단추 비활성(gate)
    if(day && st.dayLeft != null){ day.hidden = false; day.textContent = st.dayLeft > 0 ? '오늘 ' + st.dayLeft + '건 더 올릴 수 있어요' : '내일 다시 올릴 수 있어요'; }
    gate(el);
  }
  function gate(el){
    const b = $('[data-trd-submit]', el); if(!b) return;
    const price = $('[data-f-price]', el), ok = $('[data-trd-ok]', el);
    const full = st.openCount != null && st.openCount >= TRD_LIMIT;
    b.disabled = st.busy || !st.type || !(price && price.value) || !(ok && ok.checked) || full || st.dayLeft === 0
      || (st.dupType!=null && st.dupType===st.type);   // [2026-11-08 사냥터 자리] 같은 글 있음(사냥터) — 그 종류인 동안 비활성
  }

  // ── 양식(입력형) — 목업 trdForm* 이식. 카드 = 원본 _renderItemTip 줄 순서에 입력을 얹은 것 ──
  function growInfo(d){   // 리버스/타임리스 성장 — 원본 표(_GROW_EXP · _growPool · _growSkill)가 있을 때만
    if(!d.equip || typeof _GROW_EXP==='undefined' || typeof _growPool!=='function') return null;
    const kind = /리버스/.test(d.name) ? '리버스' : (/타임리스/.test(d.name) ? '타임리스' : null);
    if(!kind || !_GROW_EXP[kind]) return null;
    const slot = slotName(d.code); const base = d.base||{};
    let pool = null; try{ pool = _growPool(slot, base, base.reqJob); }catch(e){ pool = null; }
    if(!pool) return null;
    let skill = null; try{ skill = (typeof _growSkill==='function') ? _growSkill(slot, base.reqJob) : null; }catch(e){ skill = null; }
    return { kind, max: _GROW_EXP[kind].length, skill: Array.isArray(skill) ? skill : null };
  }
  function baseRows(base){ return reg().filter(o => base && base[o.k]!=null && !optSkip(o.k)).map(o => ({k:o.k, v:base[o.k]})); }
  function diffOf(base, k, v){ const b = (base && base[k]!=null) ? Number(base[k]) : 0; const n = Number(v); return (v===''||isNaN(n)) ? 0 : n-b; }
  function gradeOf(d, fin, plus, gem, lev){
    if(!d.equip || typeof _enhGrade!=='function') return { key:'white', name:'중품', sum:0 };
    const delta = {}; Object.keys(fin).forEach(k => { const b = Number((d.base||{})[k])||0; const n = Number(fin[k]); if(!isNaN(n)) delta[k] = n-b; });
    const untouched = !(Number(plus)>0) && !gem && !(Number(lev)>0);   // 흰색 = 델타 0 + 작 0 · 보석 없음 · 성장 없음(인계 15차 · 거래 입력에는 주문서 구성이 없다)
    try{ return _enhGrade(delta, untouched); }catch(e){ return { key:'white', name:'중품', sum:0 }; }
  }
  function cardHTML(d, s){   // s = {fin, plus, gem, lev}
    const base = d.base||{}, fin = s.fin||{}, code = d.code||0;
    const line = (l,v) => '<div>'+l+' : '+v+'</div>';
    const grow = growInfo(d); const lev = (s.lev===''||s.lev==null) ? null : Number(s.lev);
    const g = gradeOf(d, fin, s.plus, s.gem, s.lev);
    // [2026-11-14 판 l · 목업 dev_trade_numinput_20261114 N-1 ②] 작 횟수 · ITEM LEV 은 카드 안에서 글자만 — 값은 카드 아래 셀렉트(numsHTML)가 정한다.
    //   (+N) 은 N > 0 일 때만(강화 시뮬 _renderItemTip 과 같은 규칙) · ITEM LEV 은 「n / MAX」 · 끝이면 「MAX」 · 고르지 않음(null)은 0 으로 보인다(시뮬 시작 값 · 저장은 null 그대로)
    const plusN = d.equip ? (Number(s.plus) || 0) : 0;
    let h = '<div class="trd-tip-in"><div class="trd-tip-nm'+(g.key!=='white'?' is-grade-'+g.key:'')+'" data-f-title><span data-f-name>'+esc(d.title)+'</span><span data-f-plus'+(plusN > 0 ? '>(+'+plusN+')' : ' hidden>')+'</span></div>';
    if(grow){ const lv = lev == null ? 0 : lev; h += '<div class="trd-tip-lev" data-f-lev>ITEM LEV : '+(lv >= grow.max ? 'MAX' : lv+' / MAX')+'</div>'; }
    if(d.scope==='item'){   // [2026-11-08 사냥터 자리] 그림 머리는 아이템만(자리 글 = 보스 · 사냥터)
      h += '<div class="trd-tip-hd"><div class="trd-tip-ico"><img src="'+esc(d.ico)+'" alt="" onerror="this.style.display=\'none\'"></div>'
        + (d.equip ? '<div class="trd-tip-req">'+line('REQLEV', base.reqLevel||0)+[['reqSTR','REQSTR'],['reqDEX','REQDEX'],['reqINT','REQINT'],['reqLUK','REQLUK']].map(p=>line(p[1], base[p[0]]||0)).join('')+line('REQPOP', base.reqPOP||0)+'</div>' : '')
        + '</div>';
    }
    if(d.equip){
      const rj = (typeof base.reqJob==='number') ? base.reqJob : null;
      if(rj!==null) h += '<div class="trd-tip-jobs">'+JOBS.map(j => { const ok=(rj===0)||(j[1]!==0&&(rj&j[1])!==0); return '<span'+(ok?'':' class="is-no"')+'>'+j[0]+'</span>'; }).join('')+'</div>';
      h += '<div class="trd-tip-line"></div><div class="trd-tip-opts">';
      const slot = slotName(code); if(slot) h += line('장비분류', esc(slot));
      h += '<div class="trd-orows" data-f-rows></div>';
      if(base.attackSpeed) h += line('공격속도', esc(atkLabel(base.attackSpeed)));
      h += '<div class="trd-tip-gem" data-f-gemline'+(s.gem?'':' hidden')+'>강화보석 옵션 부여 적용</div></div>';
      h += '<div class="trd-tip-line"></div><div class="trd-optbar"><select class="krds-select" data-f-optadd aria-label="추가옵션"><option value="">추가옵션</option></select></div>';
      const maxed = grow && lev!=null && lev>=grow.max;
      h += '<div class="trd-tip-skill" data-f-skill'+(maxed?'':' hidden')+'>'+(grow&&grow.skill?grow.skill.map(x=>esc(x)+' +1').join('<br>'):'')+'</div>';
      h += '<div class="trd-tip-strip" data-f-strip'+(g.key!=='white'?'':' hidden')+'>'+(g.key!=='white'?'<b class="is-grade-'+g.key+'">'+esc(g.name)+'</b> '+(g.sum>0?'+':'')+g.sum:'')+'</div>';
    }
    return h+'</div>';
  }
  function formState(form){
    const fin = {};
    $$('.trd-orow[data-k]', form).forEach(r => { const v = $('[data-v]', r).value; if(v!=='') fin[r.dataset.k] = Number(v); });
    const gem = !!($('[data-f-gemon]', form) && $('[data-f-gemon]', form).checked);
    const tuc = $('[data-f-tuc]', form), levin = $('[data-f-levin]', form);
    return { fin, plus: tuc ? tuc.value : '', gem, lev: levin ? levin.value : '' };
  }
  function optRefresh(form, d){
    const base = d.base||{};
    const rows = $$('.trd-orow[data-k]', form), used = rows.map(r=>r.dataset.k);
    rows.forEach(r => { const df = diffOf(base, r.dataset.k, $('[data-v]', r).value), e = $('[data-diff]', r);
      e.textContent = df ? (df>0?'+'+df:String(df)) : ''; e.classList.toggle('is-up', df>0); e.classList.toggle('is-down', df<0); });
    const add = $('[data-f-optadd]', form);
    if(add){ const remain = reg().filter(o => !optSkip(o.k) && used.indexOf(o.k)<0);
      add.innerHTML = '<option value="">추가옵션</option>'+remain.map(o=>'<option value="'+o.k+'">'+esc(o.label)+'</option>').join(''); add.disabled = !remain.length; }
    // 카드의 동적 줄 — 제목 등급색 · 보석 줄 · MAX 스킬 · 등급 스트립(렌더러와 같은 계산)
    const s = formState(form), tmp = document.createElement('div'); tmp.innerHTML = cardHTML(d, s);
    const title = $('[data-f-title]', form), t2 = $('[data-f-title]', tmp); if(title && t2) title.className = t2.className;
    ['[data-f-plus]','[data-f-lev]','[data-f-gemline]','[data-f-skill]','[data-f-strip]'].forEach(sel => { const a=$(sel, form), b=$(sel, tmp); if(a&&b){ a.hidden=b.hidden; a.innerHTML=b.innerHTML; } });
    gate(page());
  }
  function optAddRow(form, d, k, v, isBase){
    const rows = $('[data-f-rows]', form); if(!rows) return null;
    const row = document.createElement('div'); row.className='trd-orow'; row.dataset.k = k; if(isBase) row.dataset.base='1';
    row.innerHTML = '<span>'+esc(label(k))+' : </span><input class="trd-ul" type="number"'+numMode()+' placeholder="0" aria-label="'+esc(label(k))+'" data-v><span class="trd-diff" data-diff aria-live="polite"></span>'
      + (isBase ? '' : '<button type="button" class="trd-ox" data-x title="삭제 — 추가옵션으로 복귀" aria-label="'+esc(label(k))+' 삭제">✕</button>');
    $('[data-v]', row).value = (v==null?'':v);
    $('[data-v]', row).addEventListener('input', ()=>optRefresh(form, d));
    if(!isBase) $('[data-x]', row).addEventListener('click', ()=>{ row.remove(); optRefresh(form, d); });
    rows.appendChild(row); optRefresh(form, d); return row;
  }
  // 칩 하나만 켜짐 — 맞는 칩이 없으면(값 'none') 모두 끔
  function chipSet(bs, on1){ bs.forEach(b => { const on = b===on1; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  function setRadio(form, val){ const bs = $$('[data-nego]', form); chipSet(bs, bs.find(b => b.dataset.nego===val)); }
  function setWorld(form, w){ const bs = $$('[data-world]', form); chipSet(bs, bs.find(b => b.dataset.world===w)); const warn = $('[data-f-warn]', form); if(warn) warn.hidden = (w!=='택배'); }
  function cardBind(form, d){
    const add = $('[data-f-optadd]', form); if(add) add.addEventListener('change', ()=>{ if(!add.value) return; const r = optAddRow(form, d, add.value, '', false); if(r) $('[data-v]', r).focus(); });
    // [2026-11-14 판 l] 작 횟수 · 아이템 레벨 = 카드 아래 셀렉트 — 고르기라 범위 밖 값이 없다(옛 0~10 자르기는 걷었다)
    [$('[data-f-tuc]', form), $('[data-f-levin]', form)].forEach(sel => { if(sel) sel.addEventListener('change', ()=>optRefresh(form, d)); });
  }
  // [2026-11-14 판 l · 목업 N-1 ② · N-3 ③] 카드 아래 셀렉트 둘(장비만 · 아이템 레벨은 리버스 · 타임리스만) — 강화보석 줄과 같은 .trd-f 줄 · .krds-select(KRDS §3-1).
  //   작 횟수 첫 항목 「0」(빈 값과 0 은 저장이 같다 — plus 0) · 아이템 레벨 첫 항목 「없음」 = 빈 값 = 저장 null(noOpts 판정 그대로) · 0 은 0.
  let numSeq = 0;
  function numsHTML(d){
    if(!d.equip) return '';
    const grow = growInfo(d), n = ++numSeq;
    let tuc = ''; for(let i = 0; i <= 10; i++) tuc += '<option value="'+i+'">'+i+'</option>';
    let h = '<div class="trd-f" data-f-nums><label class="trd-fl" for="trdFTuc'+n+'">주문서 작 횟수</label><select class="krds-select" id="trdFTuc'+n+'" data-f-tuc>'+tuc+'</select></div>';
    if(grow){
      let lv = '<option value="">없음</option>'; for(let i = 0; i <= grow.max; i++) lv += '<option value="'+i+'">'+(i >= grow.max ? 'MAX' : i)+'</option>';
      h += '<div class="trd-f" data-f-nums><label class="trd-fl" for="trdFLev'+n+'">아이템 레벨</label><select class="krds-select" id="trdFLev'+n+'" data-f-levin>'+lv+'</select></div>';
    }
    return h;
  }
  // 품목이 정해지는 순간 스탯 줄·추가옵션·작 수·레벨·보석을 그 품목의 스탯 복사 결과로 채운다(인계 17차). 타입 전환은 값 유지·라벨만(fill)
  function formSet(form, d){
    const card = $('[data-f-card]', form);
    card.innerHTML = cardHTML(d, {fin:{}, plus:'', gem:false, lev:''});
    $$('[data-f-nums]', form).forEach(e => e.remove());   // 품목이 바뀌면 셀렉트도 그 품목 것으로(아이템 레벨 줄 유무 · MAX)
    card.insertAdjacentHTML('afterend', numsHTML(d));
    cardBind(form, d);
    const gemRow = $('[data-f-gem]', form); if(gemRow) gemRow.hidden = !d.equip;
    if(d.equip) baseRows(d.base).forEach(o => optAddRow(form, d, o.k, o.v, true));
    const wr = $('[data-f-world]', form), hr = $('[data-f-worldhr]', form); if(wr) wr.hidden = (d.scope!=='item'); if(hr) hr.hidden = (d.scope!=='item');   // 자리 글(손님 자리 · 사냥터) — 월드 칸 숨김
    setRadio(form, 'none'); setWorld(form, 'none');
    optRefresh(form, d);
  }
  function formGet(form, d){
    const s = formState(form);
    const opts = {}; if(d.equip) $$('.trd-orow[data-k]', form).forEach(r => { const v = $('[data-v]', r).value; if(v!=='') opts[r.dataset.k] = Number(v); });
    const nego = $('[data-nego].on', form), world = $('[data-world].on', form);
    return { price: Number(($('[data-f-price]', form).value||'').replace(/[^0-9]/g,'')) || 0,
             nego: nego ? nego.dataset.nego : 'none', world: d.scope!=='item' ? 'none' : (world ? world.dataset.world : 'none'),
             memo: $('[data-f-memo]', form).value.trim(), opts, plus: d.equip && s.plus!=='' ? Number(s.plus) : 0, gem: !!(d.equip && s.gem), lev: d.equip && s.lev!=='' ? Number(s.lev) : null };
  }
  function plabel(d){ return st.type==='buy' ? '희망가' : (d.scope!=='item' ? '정가' : '가격'); }

  function bindRegister(el, d, sh){
    st.type = sh ? 'sell' : null; st.busy = false; st.sheet = sh || null; st.dupType = null; st.dup = null;
    bindRoot(el);
    const sb = $('[data-trd-sheet]', el); if(sb) sb.addEventListener('click', e => { e.preventDefault(); toSheet(sh.sid); });   // 취소 — 시트가 판매 칸을 되돌린다(app.js _stTrdOnLoad)
    const form = $('[data-form]', el); st.form = form;
    formSet(form, d);
    // 가격 · 코멘트 · 흥정 · 월드 · 보석
    const price = $('[data-f-price]', form), korEl = $('[data-f-kor]', form), memo = $('[data-f-memo]', form), used = $('[data-f-used]', form);
    price.addEventListener('input', ()=>{ const dgt = price.value.replace(/[^0-9]/g,''); price.value = dgt ? Number(dgt).toLocaleString('ko-KR') : ''; korEl.textContent = kor(dgt); gate(el); });
    memo.addEventListener('input', ()=>{ if(memo.value.length>100) memo.value = memo.value.slice(0,100); used.textContent = memo.value.length; });
    $$('[data-nego]', form).forEach(b => b.addEventListener('click', ()=>setRadio(form, b.classList.contains('on') ? 'none' : b.dataset.nego)));
    $$('[data-world]', form).forEach(b => b.addEventListener('click', ()=>setWorld(form, b.classList.contains('on') ? 'none' : b.dataset.world)));
    const gemOn = $('[data-f-gemon]', form); if(gemOn) gemOn.addEventListener('change', ()=>optRefresh(form, d));
    // 타입 — 누르면 양식 펼침(처음 한 번) · 다른 버튼은 값 유지·라벨만
    const expand = $('[data-trd-expand]', el);
    $$('[data-type]', el).forEach(b => b.addEventListener('click', ()=>{
      st.type = b.dataset.type;
      $$('[data-type]', el).forEach(x => x.setAttribute('aria-pressed', x===b ? 'true' : 'false'));
      $('[data-f-plabel]', form).textContent = plabel(d);
      if(expand.hidden){ expand.hidden = false; requestAnimationFrame(()=>requestAnimationFrame(()=>expand.classList.add('is-open'))); }
      if(st.dupType!=null && st.dupType===st.type) showDup(el); else hideErr(el);   // [2026-11-08 사냥터 자리] 같은 글 있는 종류로 돌아오면 안내를 다시
      gate(el);
    }));
    $('[data-trd-ok]', el).addEventListener('change', ()=>gate(el));
    $('[data-trd-submit]', el).addEventListener('click', ()=>submit(el, d));
    gate(el);
  }
  // [2026-11-07 앱 판 3] 정산시트로 — app.js _lzGoSheet(주소 · 해시 라우터). 없으면 주소만
  function toSheet(sub){ if(typeof _lzGoSheet==='function') _lzGoSheet(sub); else location.hash = '#settlement/' + sub; }
  // 경고 상자 — 글자 하나. [2026-11-10] 같은 글 갈래가 붙인 것(정보 톤 · 끌어올리기 단추)은 여기서 걷는다(showDup 이 다시 붙인다)
  function showErr(el, msg){ const e = $('[data-trd-err]', el), t = $('[data-trd-errt]', el); if(!e||!t) return; t.textContent = msg; e.classList.remove('alert-info'); const b = $('[data-trd-dupbump]', e); if(b) b.remove(); e.hidden = false; e.scrollIntoView({block:'nearest'}); }
  function hideErr(el){ const e = $('[data-trd-err]', el); if(e) e.hidden = true; const a = $('[data-trd-duplink]', el); if(a) a.hidden = true; }
  // [2026-11-08 사냥터 자리] 같은 글 있음 — 사냥터 문구(TRD_ERR 갈래 · 팝니다/삽니다) + 「올린 글 보기」(프로필 그 탭)
  // [2026-11-10 같은 글 끌어올리기] 사용자 결정 11-10(목업 dev_trade_poprow_20261110 B) — st.dup = {scope, type, post, srv, state, msg}
  //   state: live 목록에 보이는 중(지금 글자 + 올린 글 보기) · rest 노출 기간 지나 내려감(+ 끌어올리기) · hidden 검색 노출 끔 · bumped 끌어올린 뒤(정보 톤) · err 끌어올리기 실패(서버 글자)
  //   null = 기존 글을 못 찾음 → 지금 글자 그대로(사냥터 = 사냥터 글자 + 올린 글 보기 · 아이템 · 보스 = 서버 글자만 — 이 갈래는 showDup 에 오지 않는다)
  //   끌어올린 뒤에도 기존 글 값은 지금 입력값으로 덮어쓰지 않는다(고치기는 「올린 글 보기」)
  function showDup(el){
    const s = st.dup || {scope:'map'}, buy = st.dupType==='buy', w = buy ? '삽니다' : '팝니다';
    const where = s.scope==='map' ? '이 사냥터에' : (s.scope==='seat' ? '이 손님 자리에' : '이 품목에');
    const msg = s.state==='rest' ? where + ' 올린 ' + w + ' 글이 목록에서 내려가 있어요 · 끌어올리면 다시 보여요'
      : s.state==='hidden' ? TRD_ERR.DUP_HIDDEN : s.state==='bumped' ? TRD_ERR.DUP_BUMPED : s.state==='err' ? s.msg
      : (s.scope==='map' ? (buy ? TRD_ERR.DUP_MAP_BUY : TRD_ERR.DUP_MAP_SELL) : s.srv);
    showErr(el, msg);
    const e = $('[data-trd-err]', el); if(!e) return;
    if(s.state==='bumped') e.classList.add('alert-info');
    const a = $('[data-trd-duplink]', el); if(a){ a.hidden = false; a.dataset.tab = buy ? 'buy' : 'sell'; a.setAttribute('href', '#profile?tab=' + a.dataset.tab); }
    if(s.state==='rest'){   // 끌어올리기 — 프로필 줄 단추와 같은 단(.btn-sec.btn-sm) · 「올린 글 보기」 뒤
      e.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-sec btn-sm" data-trd-dupbump>끌어올리기</button>');
      $('[data-trd-dupbump]', e).addEventListener('click', () => dupBump(el));
    }
  }
  // 기존 글 찾기 — 내 열린 글을 한 번 읽는다(프로필 내 글과 같은 쿼리 · 색인 그대로 · 30건 이하 · DUP 때만). 못 찾거나 실패하면 null
  function dupKey(p){ return p.key || (p.scope==='seat' ? 'seat:' + p.bossKey : (p.scope==='map' ? 'map:' + mapName(p) : 'item:' + p.itemCode)); }
  function dupFind(d, type){
    const u = user(); if(!u || !window.db) return Promise.resolve(null);
    const key = d.scope==='seat' ? 'seat:' + d.boss : (d.scope==='map' ? 'map:' + d.map : 'item:' + d.code);
    return window.db.collection('tradePosts').where('authorUid','==',u.uid).where('status','==','open').orderBy('bumpedAt','desc').limit(TRD_LIMIT).get()
      .then(s => { const now = Date.now(); return s.docs.map(x => Object.assign({id:x.id}, x.data())).find(p => dupKey(p)===key && p.type===type && !waitEnd(p, now)) || null; })
      .catch(e => { console.warn('[trade] 같은 글 찾기', e && e.code, e && e.message); return null; });
  }
  function dupState(p){
    if((st.meta && st.meta.tradeHidden===true) || p.hidden===true) return 'hidden';
    return tsMs(p.bumpedAt) < Date.now() - listMs(p.scope) ? 'rest' : 'live';
  }
  async function dupBump(el){
    const s = st.dup; if(!s || !s.post || st.busy) return;
    const b = $('[data-trd-dupbump]', el); if(b) b.disabled = true;
    st.busy = true; gate(el);
    try{ await fn('bumpTradePost')({postId: s.post.id}); s.state = 'bumped'; }
    catch(e){ console.warn('[trade] bumpTradePost(같은 글)', e && e.code, e && e.details); s.state = 'err'; s.msg = errMsg(e); }
    finally{ st.busy = false; if(el.isConnected && st.type===s.type){ showDup(el); gate(el); } }
  }

  async function submit(el, d){
    if(st.busy) return;
    const btn = $('[data-trd-submit]', el); if(!btn || btn.disabled) return;
    const u = user(); if(!u){ if(typeof discordLogin==='function') discordLogin(); return; }
    const v = formGet(st.form, d);
    // [2026-11-06 앱 판 2a] 서버 _tradeValidate 와 같은 글자 — 키를 걷어 서버 문구 하나로 맞췄다
    if(!st.type){ showErr(el, '글 종류가 올바르지 않습니다.'); return; }
    if(!(v.price>0)){ showErr(el, '가격은 1 이상 1,000억 이하의 정수여야 합니다.'); return; }
    // 금칙어 — 서버가 같은 기준으로 다시 본다. 여기서는 왕복 전에 한 번
    if(typeof validateForbiddenWords==='function' && v.memo){
      try{ const fw = await validateForbiddenWords(v.memo); if(fw && fw.valid===false){ showErr(el, TRD_ERR.FORBIDDEN_WORD); return; } }catch(e){}
    }
    // [2026-10-26 거래 열 준비] 작성자 이름 · 사진은 서버가 정한다(users 문서 · 내 캐릭터 첫 줄) — 보내지 않는다
    const payload = { type: st.type, scope: d.scope, itemCode: d.code, itemName: d.name, bossKey: d.boss,
      price: v.price, world: v.world, nego: v.nego, memo: v.memo, opts: v.opts, plus: v.plus, gem: v.gem, lev: v.lev };
    if(d.scope==='map') payload.mapName = d.map;   // [2026-11-08 사냥터 자리] 맵 이름만 — mapId 는 서버가 채운다 · 채널은 보내지 않는다(화면에서 뺐다 · 함수는 선택)
    const sh = st.sheet;   // [2026-11-07 앱 판 3] 시트 연결 — 서버가 저장된 줄과 대조하고 sellMethod 를 그 줄에서 읽는다
    if(sh) Object.assign(payload, { settlementId: sh.sid, rid: sh.rid, qty: sh.qty });
    st.busy = true; hideErr(el); gate(el); btn.textContent = '등록 중…';
    try{
      const res = await fn('createTradePost')(payload);
      const data = (res && res.data) || {};
      setOpenCount((typeof data.openCount==='number') ? data.openCount : ((st.openCount||0)+1));
      if(st.meta){ const k = kstDay(Date.now()); st.meta.dayCount = (st.meta.dayKey===k ? (Number(st.meta.dayCount) || 0) : 0) + 1; st.meta.dayKey = k; }
      if(sh){ toast('거래소에 올렸어요 · 열린 글 '+st.openCount+'/'+TRD_LIMIT); toSheet(sh.sid + '/' + sh.rid + '/' + encodeURIComponent(data.postId || '')); return; }   // [2026-11-07 앱 판 3] 시트 그 줄로(강조)
      st.axis = (d.scope==='seat') ? {scope:'seat', boss:d.boss} : (d.scope==='map' ? {scope:'map', name:d.map} : {scope:'item', code:d.code});   // [2026-09-18 거래1b] 방금 올린 품목을 목록의 축으로
      st.kind = pageOf(d.scope);
      toast('등록했어요 · 열린 글 '+st.openCount+'/'+TRD_LIMIT);
      go(listHash(st.kind));   // [2026-11-08 두 페이지] 자리 글(보스 · 사냥터)은 자리 거래로
    }catch(e){
      console.warn('[trade] createTradePost', e && e.code, e && e.details);
      const reason = e && e.details && e.details.reason;
      if(reason==='LIMIT_30'){ st.openCount = TRD_LIMIT; applyLimit(el); }
      if(reason==='DAILY_30'){ st.dayLeft = 0; applyLimit(el); }   // 서버가 세는 수가 우선 — 문구는 서버 글자(아래 showErr)
      if(reason==='DUP'){   // [2026-11-10 같은 글 끌어올리기] 기존 글을 찾아 보이는지 · 내려갔는지 · 노출 끔인지 가른다. finally 가 단추를 되돌린다(비활성은 gate)
        const type = st.type, srv = errMsg(e), p = await dupFind(d, type);
        if(p || d.scope==='map'){ st.dupType = type; st.dup = { scope:d.scope, type, post:p, srv, state: p ? dupState(p) : null }; if(el.isConnected && st.type===type) showDup(el); return; }
        showErr(el, srv); return;   // 못 찾음(아이템 · 보스) — 지금 글자 그대로
      }
      showErr(el, errMsg(e));   // [2026-11-10] 등록 화면 거절은 경고 상자만 — 같은 글자 토스트는 뺐다
    }finally{
      st.busy = false; if(btn.isConnected){ btn.textContent = '등록하기'; gate(el); }
    }
  }

  // ── 훅 ────────────────────────────────────────────────────────────────────
  // [2026-09-18 거래1b] 메뉴로 들어오면 해시가 비어 있다 — #trade 를 적어 둬야 discordLogin() 이 복귀 해시를 저장한다(정찰 §7-C)
  function enter(){
    st.active = true;
    if(!/^#trade(\/|\?|$)/.test(location.hash||'')){ try{ history.replaceState(history.state, '', location.pathname + location.search + '#trade'); }catch(e){} }
    render();
  }
  // 멱등 — 모든 전환마다 불린다. #trade… 해시가 남아 있으면 걷는다(showPage 의 #raids/ 걷기와 같은 이유 · replaceState 라 hashchange 없음)
  function exit(){
    st.active = false; st.form = null; st.type = null; st.busy = false; st.posts = {}; st.meta = null; st.dayLeft = null; st.sheet = null;   // meta 는 들어올 때 다시 읽는다(다른 탭·정리 함수가 바꿨을 수 있다)
    tipHide(true);
    if(st.tip){ st.tip.remove(); st.tip = null; }
    memoHide(); if(st.memoEl){ st.memoEl.remove(); st.memoEl = null; }
    menuClose();
    if(/^#trade(\/|\?|$)/.test(location.hash||'')){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(e){} }
  }
  // 툴팁 공통 — 화면 밖 이벤트 셋(파일당 한 번만 건다 · 거래 화면이 아니면 아무 일도 안 한다)
  document.addEventListener('keydown', e => { if(e.key==='Escape') tipHide(true); });
  document.addEventListener('click', e => { if(st.tipCard && !(e.target.closest && e.target.closest('.lz-row .lz-ico'))) tipHide(true); }, true);
  document.addEventListener('click', e => { if(st.menuEl && !st.menuEl.contains(e.target) && !(e.target.closest && e.target.closest('[data-row-menu]'))) menuClose(); });
  document.addEventListener('keydown', e => { if(e.key==='Escape' && st.menuEl){ e.stopPropagation(); menuClose(true); } }, true);
  window.addEventListener('keydown', e => { if(e.key==='Escape' && mn.sheet && !e.isComposing){ e.preventDefault(); e.stopImmediatePropagation(); sheetClose(true); } }, true);
  window.addEventListener('scroll', () => { if(st.menuEl) menuClose(); }, {passive:true, capture:true});   // [2026-11-13 판 C] capture — 프로필 칸 안 스크롤(.pf-col)도 닫는다(메뉴는 fixed)
  window.addEventListener('scroll', () => { if(st.memoRow) memoHide(); }, {passive:true});   // [2026-11-09 메모 칩] 말풍선은 fixed — 스크롤이면 닫는다
  document.addEventListener('keydown', e => { if(e.key==='Escape') memoHide(); });
  document.addEventListener('click', e => { if(st.memoPin && !(e.target.closest && e.target.closest('.mk-mark'))) memoHide(); }, true);   // [2026-11-09 칩 단추] 바깥 누름 = 닫기
  window.addEventListener('resize', () => {
    if(st.menuEl) menuClose();   // [2026-11-13 판 C] 프로필 · 신고 탭의 ⋮ 도(거래 화면 밖)
    xResize();   // [2026-11-14 판 o B] 펼침 — 기기 기준 · 칸 수
    if(!st.active) return;
    const el = page(); if(!el) return;
    if(st.tipCard && st.tip && typeof _positionItemTip==='function') _positionItemTip(st.tipCard.querySelector('.lz-ico'), st.tip);
  });
  window.addEventListener('lz:auth', ()=>{ const el = page(); if(st.active && el && el.classList.contains('active')) render(); });
  if(window.matchMedia){ const hq = window.matchMedia('(hover: none)'); if(hq.addEventListener) hq.addEventListener('change', xResize); else if(hq.addListener) hq.addListener(xResize); }   // [2026-11-14 판 o B] 마우스를 꽂고 빼면(창 폭 그대로)
  (window._lzPages = window._lzPages || {}).trade = { enter, exit, mine, theirs, mineClose, reports, reportsOff };   // mine · theirs · mineClose — 프로필 페이지(app.js _pfRender · _pfExit · 2026-11-08 판 B2) · reports · reportsOff — 문의함 「거래 신고」 탭(app.js _inqRenderReports · _saSubsOff · 2026-11-13 판 C)

  // 내보내기 — 이름공간 하나. 다른 파일·인라인은 LZTrade.xxx() 로만 부른다
  window.LZTrade = { enter, exit, go, render, TRD_ERR, ico: el => { el.outerHTML = holder(el.dataset.g); }, glyph: el => { el.outerHTML = glyph(); }, av: el => { el.outerHTML = dcMark(); } };
})();
