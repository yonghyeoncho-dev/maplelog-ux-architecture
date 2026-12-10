// js/sheet.js — 정산시트 파일 (1a: 홈 목록 · 주소 세 갈래 · 진입 훅)
// [2026-09-18 정산1a] 분할 규약 — js/trade.js 선례(정찰 _dev/정찰/분할뼈대_20260917.md §2-2 · §3 · §8-2 · §8-3)
//
// ■ 로드 — [2026-10-29] 정산시트 화면에 들어올 때 app.js 가 받는다(showPage → _lzLoadPage · 주소 · 버스터는 app.js LZ_PAGE_SRC).
//   app.js 가 다 돈 뒤라 TDZ 걱정이 없다(옛 규칙 「app.min.js 뒤 동기 · defer/async 금지」는 app.js 보다 먼저 돌 위험 때문이었다).
//   늦게 붙으므로 이미 지난 'lz:auth' 는 못 듣는다 — enter → waitProfile 이 그때의 currentProfile 을 본다. 원본 js/sheet.js → 배포 js/sheet.min.js(?v= 필수).
//
// ■ 규칙
//   1. sheet.js → app.js : 아래 「공개 목록」만. 전부 【함수 안】에서, typeof 가드 뒤에서.
//      최상위(IIFE 본문 직속)에서는 app.js 전역을 하나도 읽지 않는다 — smoke_toplevel.js 는 이 파일을 【단독】으로 돌린다.
//   2. app.js → sheet.js : 【훅 표 window._lzPages 를 통해서만】. app.js 쪽은 존재 검사+try/catch 라
//      이 파일이 404 여도 app.js 는 멀쩡하다(그때는 옛 퀵 시트가 그대로 열린다 — 주소 파서·부팅이 app.js 에 있다).
//   3. window 에 내보내는 것은 이름공간 LZSheet 하나. 인라인 onclick 도 LZSheet.xxx() 로 부른다.
//   4. 훅 등록은 파일 끝에서. exit 는 멱등(모든 전환마다 불린다).
//
// ■ app.js 공개 목록 (전부 함수 선언 또는 최상위 let — 클래식 <script> 는 전역 렉시컬 환경을 공유한다)
//   Firestore   db (window.db 미러를 쓴다)
//   사용자      currentUser · currentProfile · _authSettled  — 함수 안에서만. 확정 알림 = window 'lz:auth'
//   주소        _lzSheetRoute(hash) · _lzGoSheet(sub)        — 파서는 app.js 한 곳뿐이다(두 벌이면 해석이 갈린다)
//   시트 열기   stOpenStandaloneSheet() · _qsClose() · _qsOpenRecId(id) · _qsBlankTab · _qsAddTab · _qsNewTab(inherit) · _qsOpenDemoTab()
//   변환·표시   _qsFromSheet(d) · _qsIsSettlementCopy(d) · _stSheetTitle(o) · _qsManSimple(n) · _qsEsc(s)
//   개인 목록   allMySettlements · _trashedIds() · moveToTrash(id) · restoreFromTrash(id) · permanentDelete(id) ·
//               toggleHiddenSettlement(id) · daysUntilPurge(ts)
//   받음 판정   _stRecvDone(o)   — [2026-11-20 판 bb] 내 정산내역 · 받은 시트와 같은 한 함수(보기만)
//   알림·검색   showToast(msg,type) · _searchFieldBind(root) · _brdRelTime(ts)
//   ✘ 넣지 않는 것: stItems·stMembers(작성 폼 상태 — 소유는 app.js) · _qs* 저장 경로(정리 판에서 이 파일로 옮긴다)
//
// ■ 1a 범위 — 홈 목록(#settlement) · 새 시트(#settlement/new) · 시트 열기(#settlement/{id}).
//   받음 체크·안 팔림·공대 칸은 1b — 그 자리를 이 판 화면에 두지 않는다(받음 띠 미표시).
//   작성 화면 자체는 옛 퀵 시트를 그대로 띄운다(함수 이동은 정리 판).
(function(){
  'use strict';

  // [2026-09-19 1b-B B1] 필터는 칩 다섯(한 줄에 나열)에서 【축 셋 + 값 드롭다운】으로 바뀌었다(목업 home4 ③).
  //   축은 AND 로 걸린다. 값 목록은 축마다 고정이고, 공대 축만 데이터에서 만든다(내 행들의 raidId).
  //   ★ 「예상」(상태)·「지난 공대 정산」(소유)은 자리만 비워 둔다 — unsold 필드와 옛 settlements 읽기가 각각 B3·1b-C 다.
  const AXES = [
    { k:'own', label:'소유', vals:[
      { v:'all',  label:'전체' },
      { v:'mine', label:'내가 만든' },
      { v:'recv', label:'받은' },
      // [2026-09-20 1b-C C1] 옛 공대 정산은 따로 센다 — 내가 만든 것도 받은 것도 아니다(옮겨온 것이다).
      { v:'old',  label:'지난 공대 정산' },
    ] },
    { k:'st', label:'상태', vals:[
      { v:'all',    label:'전체' },
      { v:'draft',  label:'작성 중' },
      { v:'est',    label:'예상' },   // [2026-10-13 결정 2] 작성 중과 확정 사이(KRDS §3-23 자리) — ⏳ 줄이 남은 시트
      { v:'final',  label:'확정' },
      { v:'unpaid', label:'미수령' },
    ] },
    { k:'raid', label:'공대', vals:null },   // 데이터에서 만든다(raidVals)
  ];

  // 화면 상태 — 진입마다 새로 그린다(enter 멱등). 페이지 밖에 남는 것은 인증 이벤트 리스너 하나뿐
  //   dirty  — 마지막으로 읽은 뒤 sheets 문서가 바뀌었다('lz:sheets'). 홈에 들어올 때 이것만 보고 다시 읽는다.
  //   rowsUid — 지금 rows 가 누구 것으로 읽혔는가. 지금 uid 와 다르면 캐시를 쓰지 않는다(2026-09-19).
  //   own·st·raid — 필터 축 셋(1b-B) · sortKey·sortDir — 표 머리 정렬(세션 안에서만 · 저장하지 않는다)
  //   openDd — 지금 열린 드롭다운 축(하나만 열린다)
  // own:null = 「사용자가 아직 고르지 않았다」 → ownDefault() 가 정한다(2026-09-21 C1b 1-6). 고른 값은 세션 안에서만 산다(저장 안 함).
  const S = { active:false, mode:null, id:null, own:null, st:'all', raid:'all', sortKey:'date', sortDir:-1,
              openDd:null, q:'', rows:null, loading:false, trash:false, err:null, dirty:false, rowsUid:null, page:1 };   // page — [2026-11-05 H④] 목록 쪽(10개씩 · 모듈 변수라 시트에 갔다 와도 남는다)
  // [2026-09-19 정산 새시트] 「새로 만들기」 표식 — 홈의 두 버튼(카드·머리)만 세우고 enter() 가 한 번 쓰고 지운다.
  //   ★ 모듈 변수다(sessionStorage 아님): F5 · 주소 직접 입력 · 뒤로가기로 /new 에 오면 표식이 없어야 한다(복원만).
  let wantNew = false;
  // [2026-09-19 한 장] 남은 탭 「열어 보기」 표식 — 같은 방식. enter() 가 한 번 쓰고 지운다.
  let wantUnsaved = null;

  const $  = (sel, r) => (r || document).querySelector(sel);
  const page = () => document.getElementById('page-settlement');
  const host = () => document.getElementById('shHome');
  const esc  = (s) => (typeof _qsEsc === 'function' ? _qsEsc(s) : String(s == null ? '' : s));

  // [2026-09-19 정산 표기] 금액 — 목업 home2 표 그대로. 1억 이상은 「3.21억」(소수 둘째 자리 · 뒤 0 은 떼고 「2.4억」),
  //   1억 미만은 「7,800만」(만 단위 반올림 · 콤마 · 소수 없음).
  //   ★ 홈 전용이다. 사이트에 【공용】 억 함수가 없다: _qsManSimple(app.js:25816)은 만 단위뿐이고,
  //     억을 쓰는 곳은 내 정산내역 통계의 지역 화살표 함수 하나(app.js:14320)인데 소수 한 자리(「3.2억」)라
  //     목업 형식과 다르고 밖에서 부를 수도 없다. 둘 중 어느 것도 바꾸지 않는다(그 화면은 이 판 범위 밖).
  //   ★ 1만 ~ 1억 구간은 _qsManSimple 과 같은 값이 나오게 둔다 — 시트 결과 바와 표가 어긋나면 안 된다.
  //   [2026-11-06] 1만 미만은 원 단위 그대로(「1,000」 · KRDS §3-44) — 「0만」으로 떨어지던 것. 여기서만 고친다(_qsManSimple 은 그대로).
  const man = (n) => {
    const g = Number(n) || 0;
    if(g >= 100000000) return (g / 100000000).toFixed(2).replace(/\.?0+$/, '') + '억';
    if(Math.abs(g) < 10000) return g.toLocaleString('en-US');
    return (typeof _qsManSimple === 'function') ? _qsManSimple(g) : Math.round(g / 10000).toLocaleString('en-US') + '만';
  };

  // [2026-09-19 정산 표기] 값 없음 — 목업 home2 의 <span class="sh-none">—</span>(em dash) 그대로. 하이픈이 아니다.
  const none = '<span class="sh-none">—</span>';

  // [2026-09-19 정산 표기] 날짜 — 목업은 「9/16」(M/D)이다. KRDS §3-0a 의 이탈 사유(「date 원문이고 검색 대상」·
  //   「축약은 1b 에서」)는 축약 자체를 막는 근거가 아니라 미룸이라, 목업 형식으로 맞춘다. 다만 사유가 짚지 않은
  //   실제 문제가 둘 있어 그만큼만 지킨다:
  //     ① 해가 다르면 M/D 로는 구분이 안 된다 → 올해가 아닌 날짜는 원문(YYYY-MM-DD)을 그대로 둔다.
  //     ② 「검색 대상」 — 보이는 대로 「9/16」을 쳐도 걸려야 한다 → visible() 의 검색 대상에 이 표기를 더한다.
  //   ★ 문서의 date 는 손대지 않는다. 표기만이다.
  const dateText = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if(!m) return String(s || '');
    if(Number(m[1]) !== new Date().getFullYear()) return s;
    return Number(m[2]) + '/' + Number(m[3]);
  };

  // ── 데이터 ────────────────────────────────────────────────────────────
  //   두 쿼리를 합친다: 내가 만든 것(ownerUid) ∪ 내가 참여자로 실린 것(participantUids).
  //   ★ 조건 없는 sheets.get() 은 규칙이 문서마다 평가돼 남의 개인 시트에서 거부된다 — 반드시 좁혀서 읽는다.
  //   ★ s_ 복사본(migratedFrom.col==='settlements')은 뺀다 — 같은 정산의 원본이 옛 settlements 에 따로 있어 두 줄로 뜬다.
  // [2026-09-19] 지금 로그인한 uid · 인증 확인이 끝났는가.
  //   ★ 「로그인 안 함」과 「아직 모름」은 다르다. 부팅 직후에는 currentUser 가 아직 없을 뿐인데,
  //     그것을 비로그인으로 단정하면 로그인 사용자에게 빈 화면을 그리고 그 결과가 캐시로 굳는다.
  //     app.js 의 _authSettled 가 onAuthStateChanged 첫 콜백에서 서는 값이다(app.js:178).
  const curUid = () => (typeof currentUser !== 'undefined' && currentUser) ? currentUser.uid : null;
  const authReady = () => (typeof _authSettled === 'undefined') ? true : !!_authSettled;

  async function load(){
    const uid = curUid();
    // [2026-09-19] 이 목록이 【누구 것으로】 읽혔는지 남긴다 — 나중에 uid 가 바뀌면(로그인 확정 · 계정 전환 ·
    //   로그아웃) 캐시를 못 쓰게 하는 유일한 표식이다. 전에는 uid 없이 읽은 빈 배열도 「읽기 완료」로 굳어,
    //   로그인이 확정된 뒤에도 홈에 들어올 때마다 그 빈 목록이 그대로 그려졌다.
    S.rowsUid = uid;
    if(!uid){ S.rows = []; return; }
    const col = window.db.collection('sheets');
    const [mine, join] = await Promise.all([
      // [2026-09-22 부팅 중복 걷기] 「내가 만든 시트」는 내 정산내역(app.js _qsMineForHistory)과 같은 쿼리다 — 하나를 나눠 쓴다(app.js _lzOwnSheetsGet).
      (typeof _lzOwnSheetsGet === 'function') ? _lzOwnSheetsGet(uid) : col.where('ownerUid', '==', uid).get(),
      // [2026-11-19 판 ap] 「내가 참여자로 실린 시트」도 내 정산내역(app.js _qsRecvForHistory)과 나눠 쓴다(app.js _lzJoinSheetsGet).
      (typeof _lzJoinSheetsGet === 'function') ? _lzJoinSheetsGet(uid) : col.where('participantUids', 'array-contains', uid).get(),
    ]);
    const byId = new Map();
    [...mine.docs, ...join.docs].forEach(d => { if(!byId.has(d.id)) byId.set(d.id, { id:d.id, ...d.data() }); });
    // [2026-09-20 1b-C C1] 옛 공대 정산(migratedFrom.col==='settlements')을 더 이상 버리지 않는다.
    //   전에는 여기서 뺐다 — 「같은 정산이 두 줄로 뜬다」가 이유였는데(아래 주석), 그 둘째 줄은
    //   옛 settlements 원본이고 【홈은 그 컬렉션을 읽지 않는다】. 홈 안에서는 중복이 생기지 않는다.
    //   ★ _qsIsSettlementCopy 함수는 그대로 둔다 — 내 정산내역(app.js:13928)과 퀵 기록 팝업(app.js:26476)이
    //     계속 쓴다. 거기서는 원본이 settlements 경로로 따로 들어와 정말 두 줄이 된다.
    //   ★ 읽기 비용은 그대로다 — 이 문서들은 ownerUid==uid 라 이미 읽고 있었고 화면에서만 버렸다.
    // [2026-09-22 홈 첫 행 당기기] ① 프로필을 기다린다 — 휴지통·영구삭제·숨김 판정(split)이 currentProfile 의 배열을 본다.
    //   시트를 인증 확정 즉시 읽기 시작하므로(아래 onAuthStateChanged) 시트가 프로필보다 먼저 올 수 있다. 그대로 그리면
    //   휴지통에 넣은 행이 잠깐 보였다 사라진다. 프로필(users/나 · app.js:771)은 시트 쿼리와 【같은 왕복】에 출발하므로
    //   기다려도 거의 0ms 다(실측: 왕복 40ms 에서 +0~10ms · 200ms 에서 +0~10ms) — 깜빡임 대신 기다리는 쪽을 골랐다.
    await waitProfile(3000);
    // [20260921 C2-1] 행을 굳히는 것은 【기다린 뒤】다 — 전에는 이 await 앞에서 굳었다. 그래서는 받음 폴백이
    //   currentProfile 을 보지 못한 채 첫 그림에 실린다(프로필이 시트보다 늦는 것이 보통이다). 여기로 내리면
    //   같은 왕복에 출발한 프로필이 서 있다. 읽기·쓰기 0 · 이 사이 S.loading 이 true 라 화면은 「불러오는 중…」이다.
    S.rows = [...byId.values()].map(v => shape(v, uid));
    // ② 소유자 이름은 【그린 뒤에】 채운다 — 전에는 여기서 await 해 첫 그림이 1왕복 늦었다.
    //   남의 행 소유자 칸은 먼저 「…」로 서고(ownText), 이름이 오면 그 칸만 갈아 끼운다(patchOwners). 세션 캐시(ownerNames)는 그대로다.
    const pend = loadOwnerNames(uid);
    Promise.resolve(pend).then(() => { if(S.rowsUid === uid) patchOwners(); }).catch(() => {});
  }
  const profileReady = () => (typeof currentProfile !== 'undefined' && !!currentProfile);
  function waitProfile(ms){
    if(profileReady()) return Promise.resolve();
    return new Promise(res => {
      let done = false, iv = null, to = null;
      const fin = () => { if(done) return; done = true; clearInterval(iv); clearTimeout(to); window.removeEventListener('lz:auth', fin); res(); };
      iv = setInterval(() => { if(profileReady()) fin(); }, 16);
      to = setTimeout(fin, ms);                       // 프로필이 끝내 안 와도 목록은 선다(전에도 프로필 없이 그릴 수 있었다)
      window.addEventListener('lz:auth', fin);
    });
  }
  // 이름이 도착했다 — 표 전체를 다시 그리지 않고 남의 행의 소유자 칸(과 옛 공대 정산의 둘째 줄)만 갈아 끼운다.
  //   ★ 소유자로 정렬 중이면 순서가 이름에 달려 있으므로 그때만 다시 그린다. 휴지통 보기도 행 모양이 달라 다시 그린다.
  function patchOwners(){
    const el = host(); if(!el || !S.active || S.mode !== 'home' || S.loading) return;
    if(S.sortKey === 'owner' || S.trash){ render(); return; }
    (S.rows || []).forEach(r => {
      if(r.mine && !r.past) return;
      const tr = el.querySelector('.sh-table tbody tr[data-id="' + (window.CSS && CSS.escape ? CSS.escape(r.id) : r.id) + '"]');
      if(!tr) return;
      if(r.past){   // [2026-11-05 H④] 줄 ⋮ 메뉴는 열 때 ownerNames 를 읽는다 · [2026-11-06] 옛 공대 정산의 메타 첫 토막과 PC 소유 칸만 이름에 달렸다
        const sub = tr.querySelector('.sh-sub'); if(sub) sub.innerHTML = metaHTML(r);
        const own = tr.querySelector('td.lz-c-own'); if(own) own.innerHTML = ownCell(r);
      }
    });
  }

  // [2026-09-19 1b-B B1] 소유자 이름 — sheets 문서에는 ownerUid 만 있고 표시 이름이 없다(정찰 0-4).
  //   users/{uid} 는 규칙이 「로그인한 누구나 읽기」라 그대로 읽을 수 있다(allow read: if request.auth != null).
  //   ★ 내 것은 「나」라 읽지 않는다. 같은 소유자는 한 번만 읽고 세션 동안 캐시한다(홈 재진입에 재읽기 0).
  //   ★ 못 읽어도 화면은 선다 — 이름 자리가 「—」로 남을 뿐이다(개인정보가 아니라 표시 이름이고, 실패가 목록을 막으면 안 된다).
  const ownerNames = new Map();
  async function loadOwnerNames(uid){
    const want = [...new Set((S.rows || []).map(r => r.ownerUid).filter(o => o && o !== uid && !ownerNames.has(o)))];
    if(!want.length) return;
    await Promise.all(want.map(async o => {
      try{ const d = await window.db.collection('publicProfiles').doc(o).get();   // [2026-11-08 판 B1] 공개 프로필
           const nm = (d.exists && (d.data() || {}).name) || null;
           // [2026-09-21 C1b] 「Google 사용자」는 이름이 아니다 — 구글 로그인 때 displayName·email 이 둘 다 비면
           //   app.js(updateLoginUI 아래 set)가 그 글자를 name 으로 저장한다. 사람에게는 「이름 없음」이 맞다.
           ownerNames.set(o, (nm && nm !== 'Google 사용자') ? nm : null); }
      catch(e){ ownerNames.set(o, null); }
    }));
  }
  // [2026-09-21 읽기 전용 띠] 한 사람 이름 — 시트 화면(app.js _qsOwnerName)이 「만든 사람 ○○」에 쓴다. 위와 같은 캐시·같은 규칙.
  //   홈을 거쳐 왔으면 이미 읽혀 있어 추가 읽기 0 · 주소로 바로 왔으면 1회.
  async function ownerName(o){
    if(!o) return null;
    if(ownerNames.has(o)) return ownerNames.get(o);
    try{ const d = await window.db.collection('publicProfiles').doc(o).get();
         const nm = (d.exists && (d.data() || {}).name) || null;
         ownerNames.set(o, (nm && nm !== 'Google 사용자') ? nm : null); }
    catch(e){ ownerNames.set(o, null); }
    return ownerNames.get(o);
  }
  // 공대 이름 — raids 는 공개 읽기이고 allRaids 가 로그인 분기에서 이미 구독돼 있다(정찰 0-5). 추가 읽기 0.
  //   구독 전이면 빈 문자열 — 그때는 둘째 줄의 공대 토막을 비운다(「공대」 같은 대체 문구를 넣지 않는다).
  function raidName(id){
    if(!id) return '';
    try{ const r = (typeof allRaids !== 'undefined' ? allRaids : []).find(x => x && x.id === id); return (r && r.name) || ''; }
    catch(e){ return ''; }
  }
  // [2026-10-26 꼬리표] 공대 문서가 없는 꼬리표(공대 삭제 뒤)는 개인처럼 — 배지 · 공대 축 라벨 · 둘째 줄이 행의 raidId 하나를 본다(shape).
  //   allRaids 가 비었으면(구독 전) 있는지 모른다 — 그때는 꼬리표를 그대로 둔다.
  function raidGone(id){
    try{ const a = (typeof allRaids !== 'undefined' && Array.isArray(allRaids)) ? allRaids : []; return a.length > 0 && !a.some(x => x && x.id === id); }
    catch(e){ return false; }
  }

  // [2026-11-20 판 bb] 받음 = app.js _stRecvDone 한 곳(시트를 쓴 사람의 내 줄 체크 또는 옛 받음 값 — receivedBy 의 내 uid ·
  //   users/{나}.receivedSettlements 의 문서 id · 옛 정산 id). 홈 「미수령」 칩과 ⋮ 받음 글자가 이 값 하나를 본다. 받는 사람은 누르지 않는다.
  //   옛 _shRecvState(receivedBy · 프로필 두 자리만 보던 판정)와 받음 쓰기 recv() 는 걷었다. 추가 읽기 0 — participants 는 목록 쿼리가 이미 싣는다.
  //   rj = 판정 재료(프로필이 늦게 오면 _shRecvRefresh 가 같은 재료로 다시 센다).
  function recvDone(rj){ return (typeof _stRecvDone === 'function') ? _stRecvDone(rj) : false; }
  // [20260921 C2-1] 프로필이 첫 그림보다 늦게 왔을 때 폴백을 다시 센다 — lz:auth 재그리기는 render() 뿐이라
  //   shape() 를 다시 돌지 않는다(S.rows 는 이미 굳은 행이다). 읽기 0 · 쓰기 0.
  //   ★ 이미 켜진 행은 건드리지 않는다 — 늦게 온 프로필이 받음을 【켤】 수는 있어도 끌 일은 없다.
  function _shRecvRefresh(){
    const uid = curUid(); if(!uid || !S.rows) return;
    S.rows.forEach(r => { if(!r.recv) r.recv = recvDone(r.rj); });
  }
  function shape(v, uid){
    const ps = Array.isArray(v.participants) ? v.participants : [];
    // [2026-09-20 1b-C C1] 옛 공대 정산은 내 몫을 세지 않는다 — 참여자 대다수에 uid 가 없어
    //   uid 로 찾은 값은 「일부만 맞는 숫자」다. 이름 대조는 만들지 않기로 했다(동명이인 · 1b-A).
    //   ★ me 를 여기서 끊어야 화면(—)·정렬·「미수령」 판정이 한 값에서 나온다. 화면만 — 로 덮으면
    //     표는 — 인데 내 몫 정렬은 숫자로 서고 미수령 칩에도 잡힌다(회귀 d 가 잡았다).
    const past = !!(v.migratedFrom && v.migratedFrom.col === 'settlements');
    const me = past ? null : (ps.find(p => p && p.uid === uid) || null);
    const ms = (t) => (t && typeof t.toMillis === 'function') ? t.toMillis() : ((t && t.seconds) ? t.seconds * 1000 : 0);
    // [20260921 C2-1] pastId 를 여기서 한 번 만든다 — 아래 필드와 받음 판정이 같은 값을 본다
    const pastId = (v.migratedFrom && v.migratedFrom.id) || null;
    // [2026-11-20 판 bb] 받음 판정 재료 — 내 줄(me) · 내가 쓴 시트(옛 공대 정산 행은 내 몫을 세지 않으므로 own 아님) · 옛 받음 자리
    const rj = { row: me, own: v.ownerUid === uid && !past, receivedBy: v.receivedBy, ids: [v.id, pastId] };
    return {
      id: v.id,
      title: (typeof _stSheetTitle === 'function') ? _stSheetTitle(v) : (v.boss || v.title || '정산'),
      boss: v.boss || '', note: v.note || '', date: v.date || '',
      status: v.status === 'draft' ? 'draft' : (v.status === 'est' ? 'est' : 'done'),
      // [보안 2026-12-08] 숫자 칸은 숫자로만 — 시트 문서의 count 에 글자를 넣으면 목록 HTML 에 그대로 섞이던 것(X5)
      total: Number(v.totalGold) || 0, count: Number(v.count) || 0,
      // 1인당(균등) — 저장 때 적힌 문서 값 그대로. 없으면 null(표에 '-'). 총수익÷인원으로 대신하지 않는다.
      per: (typeof v.perGold === 'number') ? v.perGold : null,
      my: me ? (me.perGold || 0) : null,
      mine: v.ownerUid === uid,
      raidId: (typeof v.raidId === 'string' && v.raidId && !raidGone(v.raidId)) ? v.raidId : null,
      upd: ms(v.updatedAt) || ms(v.createdAt),
      // [2026-09-19 정산1b-A] 받음 — 규칙이 보는 것과 같은 값을 화면도 본다(둘이 갈리면 눌러도 거부된다).
      //   iAmIn : participantUids 에 내 uid. 원을 그릴지 정하는 유일한 기준이다(공대 멤버 여부가 아니다).
      //   recv  : [2026-11-20 판 bb] _stRecvDone(rj) — 쓴 사람의 내 줄 체크 또는 옛 받음 값  ·  [2026-11-24 판 bo] got/np(받음 확인 R/N)는 걷었다
      //   ★ uid 가 없는 옛 시트는 iAmIn 이 false 라 셀이 빈다 — 백필을 안 하기로 했으므로(사용자 결정)
      //     과거 퀵 시트는 계속 빈 채로 남는다. 앞으로 저장되는 시트부터 원이 선다.
      iAmIn: Array.isArray(v.participantUids) && v.participantUids.indexOf(uid) >= 0,
      recv: recvDone(rj), rj: rj,
      // [2026-11-24 판 bo] 분배 완료(결재) — sheets.payDoneAt 이 있으면 「미지급 n」 칩(나래비 ③ · 이미 받은 문서 · 추가 읽기 0)
      pd: !!v.payDoneAt,
      // [2026-11-20 판 ba] 줄 체크 수 — 내가 쓴 확정 시트의 「분배 n/m」 칩(사용자 11-20 16:47 · 이름 옆 작은 칩). 이미 받은 participants 에서 센다(추가 읽기 0).
      //   대상 = 시트 화면 칩과 같은 셈(app.js _stPaidTarget · 이름 있고 생존 또는 저장 금액 ≠ 0)
      pt: ps.filter(p => p && String(p.name || '').trim() && (p.alive !== false || Math.round(Number(p.perGold) || 0) !== 0)).length,
      //   [2026-11-21 판 bd] 준 수 = app.js _stPaidDone 한 곳 — 쓴 사람 본인 줄은 체크와 상관없이 준 것(저장된 줄 uid · 내 캐릭터 이름 · 추가 읽기 0)
      pn: ps.filter(p => p && (typeof _stPaidDone === 'function' ? _stPaidDone(p, v.ownerUid || null) : p.paid === true) && String(p.name || '').trim() && (p.alive !== false || Math.round(Number(p.perGold) || 0) !== 0)).length,
      // [2026-09-19 1b-B B1] 소유자 열·둘째 줄 재료
      //   ownerUid — 소유자 이름을 읽을 때와 소유 축 「내가 만든」 판정에 쓴다(mine 과 같은 값이지만 원본을 남긴다)
      //   old      — 참여자 uid 가 한 명도 없는 옛 퀵 시트. 받음·내 몫이 설 수 없다(백필 안 함 · 1b-A 결정)
      ownerUid: v.ownerUid || null,
      old: !Array.isArray(v.participantUids) || v.participantUids.length === 0,
      // [2026-09-20 1b-C C1] past — 옛 공대 정산에서 옮겨온 행. pastId 는 옛 settlements 문서 id 다.
      //   ★ 위 old 와 다른 뜻이다. old = 「참여자 uid 가 없다」(퀵 시트 포함) · past = 「출처가 settlements」.
      //     옛 공대 정산은 둘 다 참인 경우가 많지만 같은 말이 아니다 — 둘째 줄 문구가 갈린다.
      past: past,
      pastId: pastId,
    };
  }

  // ── 거르기·정렬 ───────────────────────────────────────────────────────
  //   ★ 칩·휴지통 버튼의 숫자와 표의 행 수는 【split() 하나】에서 나온다.
  //     전에는 갈려 있었다(정찰 C·E3): 칩 「전체」는 purged 를 빼지 않았고(표는 뺐다),
  //     칩 「휴지통」은 프로필 배열 deletedSettlements 의 길이를 그대로 썼다 —
  //     그 배열에는 옛 settlements id·s_ 복사본·내가 참여자가 아닌 시트가 섞여 있어
  //     sheets 에서 로드된 행보다 늘 많았다(실측 칩 9 · 행 4).
  //   규약: 숫자를 세는 곳은 split() 의 결과만 쓴다. 여기 말고 어디서도 세지 않는다.
  function split(){
    const trashed = (typeof _trashedIds === 'function') ? _trashedIds() : [];
    const purged = (typeof currentProfile !== 'undefined' && currentProfile && currentProfile.purgedSettlements) || [];
    const live = (S.rows || []).filter(r => !purged.includes(r.id));
    return { list: live.filter(r => !trashed.includes(r.id)), trash: live.filter(r => trashed.includes(r.id)) };
  }

  // [2026-09-19 1b-B B1] 축 하나를 거른다. 셋을 AND 로 걸면 그것이 곧 화면의 목록이다.
  //   소유: mine = 내가 만든(ownerUid == 나) · recv = 내가 참여자로 실린 것(participantUids ∋ 나).
  //     ★ 배타가 아니다 — 내가 만들고 내가 참여자면 양쪽에 다 든다(지시 2-3 b). 목록 쿼리 자체가 그 합집합이다.
  //   상태: draft = 작성 중 · final = 확정 · unpaid = 미수령(확정 && 내 몫 있음 && 아직 안 받음 — 1b-A 정의 그대로).
  //     ★ 「예상」 값은 넣지 않는다(unsold 필드가 없다 · B3).
  //   [2026-09-20 1b-C C1] 소유 축 셋은 서로 겹치지 않는다 — mine·recv 에서 옛 행을 뺀다.
  //     옛 행도 ownerUid 가 나라서(이관이 원 작성자를 그대로 옮겼다) 안 빼면 「내가 만든」에 섞인다.
  //     「전체」만 넷을 다 담는다 — all = mine ∪ recv ∪ old 가 아니라 【그 위 집합】이다
  //     (mine 도 recv 도 아니고 past 도 아닌 행은 없지만, 판정을 합으로 쓰지 않는다).
  //   공대: raidId 그대로 · 'solo' = raidId 없음(개인).
  function byAxis(list, k, v){
    if(v === 'all') return list;
    if(k === 'own'){
      if(v === 'old')  return list.filter(r => r.past);
      if(v === 'mine') return list.filter(r => r.mine && !r.past);
      return list.filter(r => r.iAmIn && !r.past);
    }
    if(k === 'st'){
      if(v === 'draft')  return list.filter(r => r.status === 'draft');
      if(v === 'est')    return list.filter(r => r.status === 'est');
      // [2026-10-13 1b-B ①-1] 예상(est)은 확정 · 미수령에 넣지 않는다 — 9월 결정(예상은 돈으로 세지 않는다). 클라이언트가 est 를 쓰기 시작한 판
      if(v === 'final')  return list.filter(r => r.status === 'done');
      if(v === 'unpaid') return list.filter(r => r.status === 'done' && r.my != null && !r.recv);
      return list;
    }
    if(k === 'raid') return list.filter(r => (v === 'solo') ? !r.raidId : r.raidId === v);
    return list;
  }
  // [2026-09-21 C1b 1-6] 소유 축의 기본값 — 내가 만든 시트가 1건 이상이면 「내가 만든」, 0건이면 「받은」.
  //   「전체」는 기본이 아니라 사용자가 고르는 값이다. 만든 사람에게는 자기 시트가, 받기만 하는 사람에게는 받은 시트가 먼저 보인다.
  //   ★ 세는 기준은 소유 축 mine 과 같다(옛 공대 정산 제외) — 기본값과 칩 숫자가 다른 집합을 보면 안 된다.
  //   상태·공대 축의 기본은 늘 「전체」다.
  //   [2026-09-21 C1c] 순서가 생겼다 — 【비어 있지 않은 첫 값】: 내가 만든 → 받은 → 지난 공대 정산 → 전체.
  //     C1b 는 만든 0 이면 무조건 「받은」이라, 옛 공대 정산만 있는 사람은 첫 화면이 빈 표였다.
  //     세는 함수는 칩 숫자와 같다(byAxis) — 다른 두 축은 기본값(전체) 상태로 센다. 넷 다 0 이면 「전체」(빈 안내가 뜬다).
  function ownDefault(){
    const list = split().list;
    return ['mine', 'recv', 'old'].find(v => byAxis(list, 'own', v).length > 0) || 'all';
  }
  function axisDefault(k){ return k === 'own' ? ownDefault() : 'all'; }
  function axisCur(k){ return (k === 'own') ? (S.own == null ? ownDefault() : S.own) : S[k]; }
  // 축 셋을 건다. skip 을 주면 그 축만 빼고 건다 — 드롭다운 숫자를 낼 때 쓴다(「이 값을 고르면 몇 개가 되나」).
  function byAxes(list, skip){
    let out = list;
    if(skip !== 'own')  out = byAxis(out, 'own',  axisCur('own'));
    if(skip !== 'st')   out = byAxis(out, 'st',   S.st);
    if(skip !== 'raid') out = byAxis(out, 'raid', S.raid);
    return out;
  }

  // 공대 축의 값 목록 — 내 행들의 raidId 를 중복 없이 + 「개인」. 데이터에 없는 공대는 고를 수 없다.
  function raidVals(){
    const b = split();
    const seen = [];
    b.list.forEach(r => { if(r.raidId && seen.indexOf(r.raidId) < 0) seen.push(r.raidId); });
    // [2026-11-29 F · a4] 공대 화면에서 고른 공대에 내 시트가 0 이어도 칩이 그 공대 이름 · 0 을 보이게(「전체」로 잘못 보이지 않게)
    if(S.raid !== 'all' && S.raid !== 'solo' && seen.indexOf(S.raid) < 0) seen.push(S.raid);
    const vals = [{ v:'all', label:'전체' }];
    seen.map(id => ({ v:id, label: raidName(id) || '이름 없는 공대' }))
        .sort((a, b2) => a.label.localeCompare(b2.label))
        .forEach(x => vals.push(x));
    if(b.list.some(r => !r.raidId)) vals.push({ v:'solo', label:'개인' });
    return vals;
  }
  function axisVals(k){ return k === 'raid' ? raidVals() : AXES.find(a => a.k === k).vals; }

  // [2026-09-19 1b-B B1] 표 머리 정렬 — 필터 뒤에 건다. 기본 날짜 ↓. 세션 안에서만 산다(저장하지 않는다).
  const SORT_KEYS = {
    name:  r => (r.title || '').toLowerCase(),
    owner: r => ownText(r).toLowerCase(),   // [2026-11-06] PC 소유 칸 — 칸에 보이는 글자로 줄 세운다
    date:  r => (r.date || ''),
    total: r => (r.total || 0),
    per:   r => (r.per == null ? -1 : r.per),
    my:    r => (r.my == null ? -1 : r.my),
  };
  function sorted(list){
    const get = SORT_KEYS[S.sortKey] || SORT_KEYS.date;
    return list.slice().sort((a, b) => {
      const x = get(a), y = get(b);
      let c = (typeof x === 'number') ? (x - y) : String(x).localeCompare(String(y));
      if(c === 0) c = (a.upd || 0) - (b.upd || 0);        // 같으면 마지막 수정 순으로 가른다
      return c * S.sortDir;
    });
  }

  function visible(){
    const b = split();
    let list = S.trash ? b.trash : byAxes(b.list);
    const q = S.q.trim().toLowerCase();
    // 날짜는 원문(2026-09-16)과 화면 표기(9/16) 둘 다 건다 — 보이는 대로 친 낱말이 안 걸리면 안 된다(dateText 주석 ②)
    if(q) list = list.filter(r => (r.title + ' ' + r.boss + ' ' + r.note + ' ' + r.date + ' ' + dateText(r.date)).toLowerCase().includes(q));
    return sorted(list);
  }

  // 드롭다운 값 옆 숫자 · 바닥 「전체 M개」 · 휴지통 수. 검색어는 반영하지 않는다 — 숫자는 「거를 수 있는 모집단」을 말한다.
  //   ★ 한 축의 값 숫자는 【다른 두 축을 건 뒤】 센다. 그래서 지금 고른 값의 숫자 = 표 행 수다(검색어가 없을 때).
  //     숫자를 세는 곳은 split() 하나뿐이라는 규약(§3-23)은 그대로다 — byAxes 도 split() 결과만 받는다.
  function counts(){
    const b = split();
    const out = { all: b.list.length, trash: b.trash.length };
    AXES.forEach(a => {
      const base = byAxes(b.list, a.k);
      out[a.k] = {};
      axisVals(a.k).forEach(x => { out[a.k][x.v] = byAxis(base, a.k, x.v).length; });
    });
    return out;
  }

  // 휴지통 표의 「삭제한 날 · 남은 일수」 — 프로필의 {id, deletedAt} 항목을 그대로 읽는다(새 계산 없음).
  function trashEntry(id){
    const es = (typeof currentProfile !== 'undefined' && currentProfile && currentProfile.deletedSettlements) || [];
    return es.find(e => e && e.id === id) || null;
  }
  function delDate(ts){
    const ms = (ts && typeof ts.toMillis === 'function') ? ts.toMillis() : ((ts && ts.seconds) ? ts.seconds * 1000 : 0);
    if(!ms) return none;   // [2026-09-19 정산 표기] 값 없음은 목업의 em dash 로 통일
    const d = new Date(ms + 9 * 3600 * 1000);   // KST. _qsToday 와 같은 방식
    return (d.getUTCMonth() + 1) + '/' + d.getUTCDate();
  }

  // ── 그리기 ────────────────────────────────────────────────────────────
  const BADGE = { draft:['is-draft','작성 중'], est:['is-est','예상'], done:['is-done','확정'] };

  // 목록 행. 열 순서는 목업 home2 그대로 — 시트 → 날짜 → 상태 → 인원 → 총수익 → 1인당 → 내 몫 → 끝.
  //   ★ 목업의 「매출」은 「총수익」으로 둔다(의도된 이탈 · KRDS §3-0a): 이 값은 sheets.totalGold =
  //     아이템 순익합(수수료·기타지출 반영 뒤)이다. 시트 작성 화면에는 수수료 【전】 금액을 뜻하는
  //     「매출」 열이 따로 있어, 같은 낱말을 다른 뜻으로 두 번 쓰게 된다.
  //   ★ 「1인당」은 sheets.perGold(저장 때 _qsCompute 의 base 를 그대로 적은 값)다 — 새 계산 없음.
  //     옛 문서에 없으면 '-' 로 둔다. 총수익÷인원으로 지어내지 않는다(인센·벌금·기타지출이 빠진 값이 된다).
  // [2026-09-19 정산1b-A] 받음 원 — 목업 home2 E)(84-99) · 528행 마크업 그대로.
  //   ★ 내가 participantUids 에 실린 행에만 선다. 아니면 【셀을 비운다】 — ≤768 에서 .sh-c-recv:empty 가
  //     줄 자체를 없애는 규약이라(목업 393) 빈 <td> 여야 하고, 「—」 같은 글자를 넣으면 안 된다.
  //   ★ label 에 stopPropagation — 이 원을 누르는 것은 행을 여는 뜻이 아니다.
  //   ★ 표시는 .sh-recv-dot 이 한다. input 은 .sh-vh 로 숨기되 지우지 않는다(포커스·스크린리더가 산다).
  // 받음 칸 — 세 갈래(2026-09-21 C1b).
  //   ① 내가 participantUids 에 있다 → 원(1b-A 그대로. 규칙이 받는 유일한 쓰기 경로)
  //   ② 아니고 내가 만든 확정 시트 → 「R/N」 글자(받음 확인 · 둘째 줄에서 여기로 옮겨 왔다)
  //   ③ 그 외 → 「—」 + 왜 없는지를 title 로. 옛 공대 정산은 원을 켜지 않는다 — 켜면 sheets.receivedBy 에 쓰는데,
  //      같은 정산의 수령을 「내 정산내역」은 users/{uid}.receivedSettlements 에 쓴다(정찰 §1-2). C2 에서 합친 뒤에 켠다.
  //   ★ ②③ 은 빈 칸이 아니라 글자다 — 빈 칸은 「내가 참여자가 아니다」라는 다른 뜻이었는데(§3-23 :empty 규약),
  //     C1b 부터는 이 칸이 늘 무언가를 말한다. :empty 규약은 이 칸에서 걷는다.
  // [2026-11-05 H④] 받음은 줄 ⋮ 메뉴의 첫 항목이다(옛 받음 칸 recvCellHTML 의 네 갈래 그대로 · 글자도 그대로) — 고르기 dev_pick2 H ④.
  //   { t:글자, ico, on:누를 수 있나, why:title } · [2026-11-20 판 bb] 받음 항목은 늘 on:false(보기만 · 쓰기 경로 recv() 를 걷었다).
  function recvItem(r){
    // [2026-11-20 판 bb] 받음은 보기만 — 누르는 「받음 표시 / 끄기」를 걷고 「받음 처리됨」 / 「받음 아직」 글자(누를 수 없음 · 내 정산내역 받음 칸과 같은 판정 · 같은 말)
    const done = { t: '받음 처리됨', ico: 'check_circle', on: false, why: (typeof ST_RECV_DONE_WHY !== 'undefined') ? ST_RECV_DONE_WHY : '' };
    if(r.past) return r.recv ? done : { t: '받음 —', ico: 'radio_button_unchecked', on: false, why: '지난 공대 정산' };
    if(!r.iAmIn){
      if(r.mine && r.status !== 'draft' && !r.old) return null;   // [2026-11-24 판 bo] 옛 「받음 확인 R/N」(늘 0/n) 자리 — 항목을 두지 않는다(사용자 11-21 · 같은 조건: 내 확정 시트 · 연결된 참여자 있음)
      return { t: '받음 —', ico: 'radio_button_unchecked', on: false, why: r.old ? '참여자 연결 전 시트 — 받음 표시 없음' : (r.status === 'draft' ? '작성 중' : '참여자가 아닙니다') };
    }
    // [2026-10-13 결정 3] 받음은 확정 시트만 — 예상 · 작성 중은 「받음 —」 + 이유를 title 로(app.js ST_RECV_LOCK_WHY)
    if(r.status !== 'done') return { t: '받음 —', ico: 'radio_button_unchecked', on: false, why: (typeof ST_RECV_LOCK_WHY !== 'undefined' && ST_RECV_LOCK_WHY[r.status]) || '' };
    return r.recv ? done : { t: '받음 아직', ico: 'radio_button_unchecked', on: false, why: (typeof ST_RECV_YET_WHY !== 'undefined') ? ST_RECV_YET_WHY : '' };
  }
  // 소유자 이름 글자 — 내 것이면 내 프로필 이름, 남의 것이면 읽어 둔 이름(없으면 null)
  function ownerNameOf(r){
    if(r.mine) return (typeof currentProfile !== 'undefined' && currentProfile && currentProfile.name) || null;
    return ownerNames.get(r.ownerUid) || null;
  }
  // 수정시각 — 오늘이면 HH:mm · 어제면 「어제 HH:mm」 · 그 밖은 M/D. KST 로 읽는다(_qsToday 와 같은 방식).
  function updText(ms){
    if(!ms) return '';
    const k = (t) => new Date(t + 9 * 3600 * 1000);
    const d = k(ms), now = k(Date.now());
    const day = (x) => x.getUTCFullYear() * 10000 + (x.getUTCMonth() + 1) * 100 + x.getUTCDate();
    const hm = String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0');
    const diff = day(now) - day(d);
    if(diff === 0) return hm + ' 수정';
    if(diff === 1) return '어제 ' + hm + ' 수정';
    return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' 수정';
  }
  // 이름 둘째 줄 — [공대 이름 또는 「개인」] · [보스] · [N명] 【셋만】(2026-09-21 C1b).
  //   전에 붙이던 토막(수정시각 · 「참여자 연결 전」 · 받음 R/N · 「지난 공대 정산 · 열면 옛 화면」)은 전부 걷었다 —
  //   길이가 행마다 달라 표 높이가 들쭉날쭉했고, 받음 R/N 은 받음 칸으로(recvCellHTML), 설명은 그 칸의 title 로 갔다.
  //   ★ 옛 공대 정산은 history 아이콘으로만 구분한다. 공대 토막에는 【옛 공대장 이름】을 둔다(0-1 A) —
  //     옛 공대는 지워졌을 수 있어 raidName 이 비는 일이 많고, 그 자리에 누구 정산이었는지가 더 쓸모 있다.
  //   ★ 공대 이름을 못 읽는 행은 공대 토막을 【비운다】 — 「공대」 같은 대체 문구를 넣지 않는다(지시 1-4).
  // [2026-11-06] 소유 글자 하나 — 메타 첫 토막 · PC 소유 칸 · 소유 정렬이 같은 값을 쓴다
  function ownText(r){
    if(r.ex) return EX_OWNER;
    if(r.past) return ownerNameOf(r) || raidName(r.raidId) || '';
    return r.raidId ? (raidName(r.raidId) || '') : '개인';
  }
  const ownCell = (r) => { const t = ownText(r); return t ? `<span class="lz-sub" title="${esc(t)}">${esc(t)}</span>` : none; };
  function subText(r){
    const bits = [], own = ownText(r);
    if(own) bits.push(`<span class="sh-raid${r.past || r.raidId ? '' : ' is-solo'}">${esc(own)}</span>`);
    if(r.boss) bits.push(esc(r.boss));
    if(r.count) bits.push(r.count + '명');
    return bits.join(' · ');
  }

  // [2026-11-05 H④] 메타 한 줄 — 「소유 · 보스 · n명 | 날짜」(디시식 · 고르기 dev_pick2 H ④).
  //   [2026-11-06 B] 끝의 상태 글자는 걷었다 — 상태는 제목 왼쪽 칩(stChip)이 말한다.
  function metaHTML(r){
    if(r.ex) return `${esc(r.boss || '보스 없음')} · ${r.count}명 | ${esc(dateText(r.date))}`;   // 비회원 예시 — 소유 토막 없이 「보스 · n명 | 날짜」
    return [subText(r), esc(dateText(r.date)) || none].filter(Boolean).join(' | ');
  }
  // [2026-11-06 B] 제목 왼쪽 상태 칩 — .sh-badge 한 벌(시트 앱바와 같은 색 · 작성 중 accent · 예상 warn · 확정 success)
  const stChip = (r, cls) => { const b = BADGE[r.status] || BADGE.done; return `<span class="sh-badge ${b[0]}${cls ? ' ' + cls : ''}">${b[1]}</span>`; };
  // [2026-11-06 B] 오른쪽 숫자 열 — 「받은」 칩이면 내 몫(my) · 그 밖은 총 분배(total = totalGold · 수수료 뒤 분배 합계). 머리 글자 · 정렬 기준이 같이 바뀐다.
  const numKey = () => (axisCur('own') === 'recv' ? 'my' : 'total');
  const NUM_LABEL = { my:'내 몫', total:'총 분배' };
  const numOf = (r) => (r.ex ? 'total' : numKey());   // 비회원 예시는 칩이 없어 늘 총 분배
  const numCell = (r) => (numOf(r) === 'my' ? (r.my == null ? none : man(r.my)) : (r.total ? man(r.total) : none));
  // 목록 줄 — 두 칸 + 끝 ⋮ : [상태 칩 · 제목 / 메타] · 총 분배(받은 것은 내 몫) · ⋮(받음 · 소유자 · 휴지통)(§3-23 2026-11-05 H④).
  //   [2026-11-06] 목록 부품 §3-44 — 같은 DOM 에 PC 칸(.lz-pc)과 폰 조각(.lz-m)을 다 넣고 CSS 가 ≥1200 에서 상태 · 이름 · 소유 · 보스 · 인원 · 날짜 · 총 분배 · ⋮ 열로 편다.
  //   ★ 옛 공대 정산만 이름 앞에 history 아이콘을 남긴다 — 그 줄은 열면 옛 화면으로 가서(open 이 가른다) 다른 줄과 구분이 필요하다.
  //     개인 · 공대 아이콘(person · groups)은 걷었다 — 메타 첫 토막(「개인」 · 공대 이름)이 같은 말을 한다.
  //   [2026-11-06] 비회원 예시 줄도 이 함수다(r.ex) — 누르면 예시 시트 · 「예시」 표 · ⋮ 칸 비움(폭은 머리가 지킨다).
  // [2026-11-20 판 ba] 내가 쓴 확정 시트 중 덜 준 것 — 이름 옆 회색 칩 「분배 9/16」(하나도 안 줬으면 「분배 0/8」) · 다 줬으면 없음(완료 표시는 2부)
  // [2026-11-24 판 bo] 분배 완료한 시트에 미지급이 남으면 「미지급 n」(.sh-badge.is-est · 경고 톤 · 시트 화면 제목 줄 「완료 · 미지급 n」과 같은 셈) · 결재 전은 「분배 n/m」 그대로
  const paidTag = (r) => (!r.mine || r.past || r.status !== 'done' || !(r.pt > 0) || r.pn >= r.pt) ? ''
    : r.pd ? '<span class="sh-badge is-est" title="분배 완료 · 미지급 ' + (r.pt - r.pn) + '명">미지급 ' + (r.pt - r.pn) + '</span>'
    : '<span class="tr-tag" title="줄 체크 ' + r.pn + '/' + r.pt + '">분배 ' + r.pn + '/' + r.pt + '</span>';
  function rowHTML(r){
    // [보안 2026-12-08] 문서 id 는 data-id(이스케이프)에만 두고 핸들러는 그 값을 읽는다 — id 를 JS 문자열에 직접 넣지 않는다(X5)
    const go = r.ex ? 'LZSheet.demo()' : 'LZSheet.open(this.dataset.id)';
    return `<tr class="st-row sh-row lz-row${r.ex ? ' is-ex' : ''}"${r.ex ? '' : ` data-id="${esc(r.id)}"`} onclick="${go}" tabindex="0"
              onkeydown="if(event.target===this&&(event.key==='Enter'||event.key===' ')){event.preventDefault();${go}}">
      <td class="lz-c-chip lz-pc">${stChip(r)}</td>
      <td class="sh-c-title lz-c-name" data-label="이름"><span class="sh-nm">${r.past ? '<span class="material-icons sh-rico">history</span>' : ''}<span><span class="sh-ttlrow">${stChip(r, 'lz-m')}<span class="sh-ttl lz-ttl" title="${esc(r.title)}">${esc(r.title)}</span>${r.ex ? '<span class="sh-badge is-ex">예시</span>' : (r.mine ? paidTag(r) : LOCK)}</span><span class="sh-sub lz-sub lz-m">${metaHTML(r)}</span></span></span></td>
      <td class="lz-pc lz-c-own">${ownCell(r)}</td>
      <td class="lz-pc">${r.boss ? `<span class="lz-sub" title="${esc(r.boss)}">${esc(r.boss)}</span>` : none}</td>
      <td class="lz-pc lz-c-num">${r.count ? r.count + '명' : none}</td>
      <td class="lz-pc lz-c-num">${esc(dateText(r.date)) || none}</td>
      <td class="sh-c-num lz-c-num" data-label="${NUM_LABEL[numOf(r)]}">${numCell(r)}</td>
      <td class="sh-c-act lz-c-act">${r.ex ? '' : `<button type="button" class="mc-kebab" aria-label="더 보기" aria-haspopup="menu" aria-expanded="false" onclick="event.stopPropagation();LZSheet.menu(this.closest('tr').dataset.id,this)" onkeydown="event.stopPropagation()"><span class="material-icons">more_vert</span></button>`}</td>
    </tr>`;
  }
  // 이름 옆 자물쇠 — 남의 시트라는 표시. 클릭이 없다(행 클릭은 그대로 시트를 읽기 전용으로 연다).
  const LOCK = '<span class="material-icons sh-lock" title="만든 사람만 수정할 수 있습니다" aria-label="만든 사람만 수정할 수 있습니다">lock</span>';

  // 휴지통 행 — 목업 home2 916 그대로. 끝 버튼은 「복원」 하나다.
  //   ★ 영구삭제는 진입만 뺐다(기능 코드 permanentDelete 는 그대로 살아 있다) —
  //     삭제 동작 통일(KRDS §12-3)이 아직 미결이라, 되돌릴 수 있는 선택만 남긴다(목업 §G).
  function trashRowHTML(r){
    const e = trashEntry(r.id);
    const left = (typeof daysUntilPurge === 'function') ? daysUntilPurge(e && e.deletedAt) : null;
    return `<tr class="sh-row sh-trow" data-id="${esc(r.id)}">
      <td class="sh-c-title" data-label="이름"><span class="sh-ttl">${esc(r.title)}</span>${r.raidId ? '<span class="sh-badge is-draft sh-raid">공대</span>' : ''}</td>
      <td class="sh-c-tdel" data-label="삭제한 날">${delDate(e && e.deletedAt)}</td>
      <td class="sh-c-tleft" data-label="남은">${left == null ? none : left + '일'}</td>
      <td class="sh-c-restore"><button class="btn btn-outline btn-sm" onclick="LZSheet.restore(this.closest('tr').dataset.id)"><span class="material-icons">restore</span>복원</button></td>
    </tr>`;
  }

  // [2026-09-19 1b-B B1] 도구줄 — 한 줄(목업 home4 ③): 왼쪽 축 칩 셋(값은 드롭다운) · 오른쪽 검색.
  //   「마지막 수정 순」 버튼은 걷었다 — 정렬은 표 머리로 옮겼다(1-5).
  //   ★ 칩 라벨은 「축: 고른 값」이다. 전체를 고른 축은 값 이름을 안 붙이고 축 이름만 둔다(전체가 기본이라 군더더기다).
  //   ★ 드롭다운은 하나만 열린다(S.openDd) · 값 누르면 닫힘 · 바깥 클릭·Esc 는 아래 문서 리스너가 닫는다.
  function chipHTML(a, c){
    const vals = axisVals(a.k);
    // [2026-09-21 C1b 1-7] 값이 기본이 아닐 때만 「소유: 받은 5」처럼 이름·값·수를 쓰고 .on 을 붙인다. 기본이면 이름만.
    //   ★ 소유 축은 기본이 「전체」가 아니다(ownDefault) — 그래서 「전체」를 고르면 「소유: 전체 N」으로 드러난다.
    //   수는 드롭다운 그 값의 숫자와 같은 것이다(다른 두 축을 건 뒤 · counts()).
    const cur = axisCur(a.k);
    const sel = vals.find(x => x.v === cur) || vals[0];
    const on = cur !== axisDefault(a.k);
    const items = vals.map(x =>
      `<span class="${x.v === cur ? 'on' : ''}" role="option" aria-selected="${x.v === cur}" data-v="${esc(x.v)}"
             onclick="event.stopPropagation();LZSheet.setAxis('${a.k}',this.dataset.v)">${esc(x.label)}<b>${c[a.k][x.v]}</b></span>`).join('');
    return `<button type="button" class="sh-fchip${on ? ' on' : ''}${S.openDd === a.k ? ' is-open' : ''}"
        aria-haspopup="listbox" aria-expanded="${S.openDd === a.k}"
        onclick="event.stopPropagation();LZSheet.toggleDd('${a.k}')">${a.label}${on ? ': ' + esc(sel.label) + ` <b class="sh-fchip-n">${c[a.k][sel.v]}</b>` : ''}<span class="material-icons">expand_more</span>
      <span class="sh-fchip-dd" role="listbox">${items}</span></button>`;
  }
  function toolbarHTML(){
    const c = counts();
    return `<div class="sh-tools"${S.trash ? ' hidden' : ''}>
      <div class="sh-chips">${AXES.map(a => chipHTML(a, c)).join('')}</div>
      ${searchHTML()}
    </div>`;
  }

  // 홈 머리 — 목업 home2 423-426. 제목 「정산시트」 + 한 줄 설명 + 오른쪽 「+ 새 시트」.
  const HEAD = `<div class="sh-head"><div>
      <h1 class="sh-title">정산시트</h1>
      <p class="sh-lead">만든 시트와 받은 시트를 한 자리에서 봅니다</p></div>
    <button class="btn btn-primary" onclick="LZSheet.newSheet()"><span class="material-icons">add</span>새 시트</button></div>`;

  // 새로 시작 — 목업 home4 (2). 3열 그리드에 카드 【둘】 + 머리 오른쪽 「접기/펼치기」.
  //   ★ 셋째 칸은 그대로 비운다 — 「명단에서 만들기」는 【지금 부를 수 있는 단일 진입점이 없다】(정찰 0-3 = B):
  //     rsToStApply 가 쓰는 _rsToStRows 는 원정대 명단 화면의 htState 에서만 차고, 홈에서는 비어 있다.
  //     공대를 고르는 화면이 먼저 있어야 해서 이 판에 넣지 않는다.
  //   ★ 접힘 기본값: 펼침. 사용자가 한 번이라도 누르면 그 값(localStorage 'lz_sh_fold')이 기본을 이긴다.
  //     [2026-11-14 판 o A2] 옛 기본(내가 만든 시트 0 이면 접힘 · 목업 ⑤)은 처음 쓰는 사람이 「지난 시트에서 · 공대 명단에서」를
  //     못 보고 멤버를 매번 손으로 넣게 했다(문의재현 2) · 결정대기 판 k A) — 만든 시트 0 도 펼침. 만든 시트가 있는 사람은 원래 펼침이라 그대로.
  const FOLD_KEY = 'lz_sh_fold';
  function foldPref(){ try{ return localStorage.getItem(FOLD_KEY); }catch(e){ return null; } }
  function isFolded(){ return foldPref() === '1'; }
  // [2026-09-29 지난 시트에서] 「예시 시트 보기」는 카드에서 빠져 카드 아래 글자 링크가 됐다(목업 dev_st_prevsheet_20260929 A · 8dec28c 승인).
  //   카드 자리는 「지난 시트에서」 — 고르기 모달(app.js _qsPsOpen)을 연다.
  // [2026-09-30 B2] 세 번째 카드 「공대 명단에서」 — 같은 모달 틀을 공대 갈래로 연다(app.js _qsPsOpen(opener,'raid') · 목업 dev_roster_modal_20260930).
  const FOOT = `<div class="sh-starts-foot">처음이라면<button type="button" class="btn-link" onclick="LZSheet.demo()">예시 시트 보기</button></div>`;
  function startsHTML(){
    const folded = isFolded();
    return `<section class="sh-starts-sec${folded ? ' is-folded' : ''}">
      <div class="sh-starts-hd">
        <div class="panel-header"><h2>새로 시작</h2></div>
        <button type="button" class="sh-fold" aria-expanded="${!folded}" onclick="LZSheet.toggleFold()">${folded ? '펼치기' : '접기'}<span class="material-icons">expand_less</span></button>
      </div>
      <div class="sh-starts">
        <button type="button" class="card sh-newcard is-blank" onclick="LZSheet.newSheet()">
          <span class="material-icons">note_add</span>
          <span><span class="sh-nc-t">빈 시트</span><span class="sh-nc-d">품목과 인원을 직접 넣습니다</span></span>
        </button>
        <button type="button" class="card sh-newcard" onclick="LZSheet.prev(this)">
          <span class="material-icons">history</span>
          <span><span class="sh-nc-t">지난 시트에서</span><span class="sh-nc-d">지난 시트의 인원을 가져옵니다 · 품목은 비웁니다</span></span>
        </button>
        <button type="button" class="card sh-newcard" onclick="LZSheet.raid(this)">
          <span class="material-icons">groups</span>
          <span><span class="sh-nc-t">공대 명단에서</span><span class="sh-nc-d">내 공대의 편성표 순서대로 가져옵니다</span></span>
        </button>
      </div>
      ${FOOT}</section>`;
  }
  // 비로그인 — 카드·접기 없이 로그인 띠만(목업 home4 역할 상태). 로그인해야 만들 수 있는 화면이다.
  const STARTS_GUEST = `<section><div class="panel-header"><h2>새로 시작</h2></div>
    <div class="sh-starts">
      <button type="button" class="card sh-newcard is-blank" onclick="LZSheet.newSheet()">
        <span class="material-icons">note_add</span>
        <span><span class="sh-nc-t">빈 시트</span><span class="sh-nc-d">품목과 인원을 직접 넣습니다</span></span>
      </button>
      <button type="button" class="card sh-newcard" onclick="LZSheet.prev(this)">
        <span class="material-icons">history</span>
        <span><span class="sh-nc-t">지난 시트에서</span><span class="sh-nc-d">지난 시트의 인원을 가져옵니다 · 품목은 비웁니다</span></span>
      </button>
      <button type="button" class="card sh-newcard" onclick="LZSheet.raid(this)">
        <span class="material-icons">groups</span>
        <span><span class="sh-nc-t">공대 명단에서</span><span class="sh-nc-d">내 공대의 편성표 순서대로 가져옵니다</span></span>
      </button>
    </div>
    ${FOOT}</section>`;

  // ── [2026-09-23] 비회원 예시 목록 ─────────────────────────────────────
  //   목업 dev_st_sheets5_guest_20260923(?guest=1) · 열은 home4 로그인 표와 같다. 조작(삭제 · 받음 · 휴지통 · 바닥 개수)은 없다.
  //   ★ 첫 줄은 「예시 시트 보기」가 여는 바로 그 데이터다 — app.js _qsDemoTab() 의 items·members 를 시트와 같은 계산
  //     _qsCompute() 에 넣는다(pool = 총수익 · base = 1인당). 금액을 여기 따로 적지 않는다 — 예시 시트를 고치면 이 줄도 따라간다.
  //     이름 · 날짜도 그 탭의 값(_qsAutoName · _qsToday — 여는 날).
  //   ★ 나머지 넷은 목록 모양을 보여 주는 고정 예시다. 날짜만 여는 날 기준(ago 일 전 · KST)으로 만든다.
  //   ★ 어느 줄을 눌러도 같은 예시 시트를 연다(LZSheet.demo — 「예시 시트 보기」 카드와 같은 함수).
  const EX_OWNER = '예시';   // [2026-11-06] PC 소유 칸 글자
  const EX_ROWS = [
    { ago:4,  title:'크우파 정산', boss:'크우파', count:11, total:35230000,  per:3200000 },
    { ago:10, title:'정산',        boss:'',       count:6,  total:8920000,   per:1490000 },
    { ago:16, title:'자쿰 정산',   boss:'자쿰',   count:6,  total:8130000,   per:1360000 },
    { ago:24, title:'크우파 정산', boss:'크우파', count:10, total:145000000, per:14470000 },
  ];
  const exDate = (ago) => new Date(Date.now() + 9 * 3600 * 1000 - ago * 86400000).toISOString().slice(0, 10);   // KST — _qsToday 와 같은 기준
  function exFirst(){
    const t = (typeof _qsDemoTab === 'function') ? _qsDemoTab() : null;
    if(!t) return null;
    const c = (typeof _qsCompute === 'function') ? _qsCompute(t.items, t.members) : null;
    const named = (t.members || []).filter(m => String(m.name || '').trim());
    return { title: t.name, boss: t.boss || '', date: t.date, status: 'draft', count: named.length,
      total: c ? c.pool : 0, per: c ? c.base : 0 };
  }
  function exRows(){
    const first = exFirst();
    return (first ? [first] : []).concat(EX_ROWS.map(r => Object.assign({ date: exDate(r.ago), status: 'done' }, r))).map(r => Object.assign({ ex:true }, r));
  }
  // 예시 띠 — 예시 시트와 같은 부품 .st-demo-note · 마크업은 app.js _qsDemoNoteFill 게스트 갈래와 같다(문구만 목록용).
  const exBandHTML = () => `<div class="st-demo-note"><span class="material-icons">visibility</span>`
    // [2026-09-29 도구 설명 자리 확정 ①] 비로그인 — 화면 설명(옛 [data-lz-tooldesc="settlement"])을 이 띠에 합쳤다. 굵은 한 줄이 무엇인지 · 다음이 예시라는 것.
    + `<span class="t">보스에서 번 메소를 수수료 5%를 빼고 공대원 수대로 나누는 정산 계산기입니다.</span><span class="s">지금은 예시 목록이고, 로그인하면 내 시트가 여기에 모입니다.</span>`
    + `<a class="btn-link" href="/guide/settlement.html">사용법 보기</a>`
    + `<button type="button" class="st-demo-cta" onclick="if(typeof discordLogin==='function')discordLogin()">`
    + ((typeof _stDcMark === 'function') ? _stDcMark(14) : '') + `디스코드로 시작하기</button></div>`;
  // 도구줄 — 로그인과 같은 칩 셋 · 검색. 비회원은 걸러 볼 것이 없어 disabled(흐림은 #shHome.is-guest .sh-tools). 칩에 on 없음.
  const exToolbarHTML = () => `<div class="sh-tools">
      <div class="sh-chips">${AXES.map(a => `<button type="button" class="sh-fchip" disabled>${a.label}<span class="material-icons">expand_more</span></button>`).join('')}</div>
      <label class="search-field"><input class="search-input" type="search" placeholder="시트 이름 · 보스 검색" aria-label="정산 검색" disabled>
        <svg class="search-field-ico" aria-hidden="true"><use href="#ic-search"/></svg></label>
    </div>`;

  // 검색칸 — KRDS §3-22 그대로. 돋보기는 index.html 의 스프라이트(#ic-search)를 가리킨다(새 svg 를 그리지 않는다).
  //   값이 있으면 _searchFieldBind 가 .has-value 를 붙여 돋보기를 지우기(×)로 바꾼다 — 결합은 렌더 끝에서 한 번.
  //   placeholder 는 목업 문구. 실제로 보스도 거른다(visible() 이 title·boss·note·date 를 함께 본다).
  const searchHTML = () => `<label class="search-field">
      <input class="search-input" type="search" placeholder="시트 이름 · 보스 검색" aria-label="정산 검색"
             value="${esc(S.q)}" oninput="LZSheet.search(this.value)">
      <svg class="search-field-ico" aria-hidden="true"><use href="#ic-search"/></svg>
      <button type="button" class="search-field-clear" aria-label="지우기" hidden><span class="material-icons">close</span></button>
    </label>`;

  // [2026-09-19 1b-B B1] 표 머리 정렬 — 목업 home4 (5) 그대로. [2026-11-05 H④] 열 폭 colgroup 은 걷었다 — 두 칸 + ⋮ 폭은 CSS(#shHome .sh-table.sh-list)
  const SORT_ICO = { 0:'unfold_more', 1:'arrow_upward', '-1':'arrow_downward' };
  function th(key, label, cls){
    const on = S.sortKey === key;
    const ico = SORT_ICO[on ? S.sortDir : 0];
    const aria = on ? (S.sortDir === 1 ? 'ascending' : 'descending') : 'none';
    return `<th class="sh-sortable${on ? ' is-on' : ''}${cls ? ' ' + cls : ''}" aria-sort="${aria}">`
      + `<button type="button" onclick="LZSheet.setSort('${key}')">${label}<span class="material-icons">${ico}</span></button></th>`;
  }
  // [2026-11-06] 목록 머리 한 벌 — 로그인은 정렬 머리(th) · 비회원은 글자만(thText). 칸 정의를 한 곳에 둬서 두 목록의 열이 어긋나지 않는다.
  const thText = (key, label, cls) => `<th class="${cls}">${label}</th>`;
  const listHead = (cell, nk) => `<th class="lz-c-chip lz-pc">상태</th>${cell('name','이름','lz-c-name')}${cell('owner','소유','lz-pc lz-c-own')}<th class="lz-pc lz-c-boss">보스</th><th class="lz-pc lz-c-num lz-c-cnt">인원</th>${cell('date','날짜','lz-pc lz-c-num lz-c-date')}${cell(nk, NUM_LABEL[nk],'sh-c-num lz-c-num lz-c-tot')}<th class="sh-c-act lz-c-act"></th>`;

  // [2026-11-05 H④] 쪽 번호 — KRDS §3-42 .upd-pager. 20개씩(2026-11-06 B · 옛 10) · 정렬 · 필터 · 검색 뒤에 자른다(visible() 다음) · 한 쪽뿐이면 안 그린다.
  const PER = 20;
  function pageOf(list){
    const pages = Math.max(1, Math.ceil(list.length / PER));
    if(S.page > pages) S.page = pages;   // 줄을 빼서 마지막 쪽이 비면 마지막 쪽으로
    if(S.page < 1) S.page = 1;
    return { pages, rows: list.slice((S.page - 1) * PER, S.page * PER) };
  }
  function pagerHTML(pages){
    if(pages <= 1) return '';
    const p = S.page, st = Math.max(1, Math.min(p - 2, pages - 4));
    let h = `<button type="button" data-p="${p - 1}" aria-label="이전 쪽"${p < 2 ? ' disabled' : ''}><span class="material-icons" aria-hidden="true">chevron_left</span></button>`;
    for(let i = st; i < Math.min(st + 5, pages + 1); i++) h += `<button type="button" data-p="${i}"${i === p ? ' aria-current="page"' : ''}>${i}</button>`;
    h += `<button type="button" data-p="${p + 1}" aria-label="다음 쪽"${p >= pages ? ' disabled' : ''}><span class="material-icons" aria-hidden="true">chevron_right</span></button>`;
    return `<nav class="upd-pager" aria-label="쪽" onclick="const b=event.target.closest('[data-p]');if(b&&!b.disabled)LZSheet.page(+b.dataset.p)">${h}</nav>`;
  }
  function goPage(n){
    S.page = n; menuClose(); render();
    const l = host() && host().querySelector('.sh-listwrap');
    if(l){ const hh = parseFloat(getComputedStyle(document.body).getPropertyValue('--header-h')) || 0; window.scrollTo(0, Math.max(0, window.scrollY + l.getBoundingClientRect().top - hh - 8)); }
  }

  // [2026-11-05 H④] 줄 ⋮ 메뉴 — KRDS §3-43. body 끝 · position:fixed(표가 overflow 상자라 absolute 는 잘린다) · 하나만 · 바깥 · Esc · 스크롤이면 닫힘.
  let menuEl = null, menuBtn = null;
  function menuClose(back){
    if(menuEl){ menuEl.remove(); menuEl = null; }
    if(menuBtn){ menuBtn.setAttribute('aria-expanded', 'false'); if(back) try{ menuBtn.focus(); }catch(e){} menuBtn = null; }
  }
  function menu(id, btn){
    const again = menuBtn === btn; menuClose(); if(again) return;
    const r = (S.rows || []).find(x => x && x.id === id); if(!r || !btn) return;
    const rv = recvItem(r);
    const own = r.mine ? '나' : (ownerNames.has(r.ownerUid) ? (ownerNames.get(r.ownerUid) || '이름 없음') : '…');
    const m = document.createElement('div');
    m.className = 'mc-kebab-menu open'; m.setAttribute('role', 'menu');
    m.innerHTML = (rv ? `<button type="button" role="menuitem" data-a="recv"${rv.on ? '' : ' disabled'}${rv.why ? ` title="${esc(rv.why)}"` : ''}><span class="material-icons">${rv.ico}</span>${esc(rv.t)}</button>` : '')
      + `<button type="button" role="menuitem" disabled><span class="material-icons">person</span>소유자 ${esc(own)}</button><hr>`
      + `<button type="button" role="menuitem" class="danger" data-a="trash" title="${r.mine ? '휴지통으로' : '내 목록에서 빼기 — 시트는 지워지지 않습니다'}"><span class="material-icons">delete_outline</span>${r.mine ? '휴지통으로' : '내 목록에서 빼기'}</button>`;
    m.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-a]'); if(!b || b.disabled) return;
      const a = b.dataset.a; menuClose(true);
      if(a === 'trash') trash(id); });
    document.body.appendChild(m);
    const R = btn.getBoundingClientRect(), h = m.getBoundingClientRect().height;
    m.style.top = ((R.bottom + 4 + h > window.innerHeight) ? Math.max(4, R.top - 4 - h) : R.bottom + 4) + 'px';
    m.style.right = Math.max(4, document.documentElement.clientWidth - R.right) + 'px';
    menuEl = m; menuBtn = btn; btn.setAttribute('aria-expanded', 'true');
    const first = m.querySelector('button:not([disabled])'); if(first) try{ first.focus({ preventScroll: true }); }catch(e){}
  }
  document.addEventListener('click', e => { if(menuEl && !menuEl.contains(e.target)) menuClose(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && menuEl){ e.stopPropagation(); menuClose(true); } }, true);
  window.addEventListener('scroll', () => { if(menuEl) menuClose(); }, { passive: true });
  window.addEventListener('resize', () => { if(menuEl) menuClose(); });

  function render(){
    menuClose();
    const el = host();
    if(!el) return;
    if(S.mode !== 'home'){ el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;

    // [2026-09-19] 인증 확인이 끝나기 전에는 아무 결론도 그리지 않는다 — 비로그인 띠도, 빈 상태도.
    //   로그인 사용자에게 「로그인하면 …」이나 「아직 시트가 없어요」가 한 번 그려지면, 그 화면이
    //   목록이 오기 전까지 남아 사용자는 데이터가 없다고 읽는다. 기다리는 동안은 기존 로딩 문구를 쓴다.
    if(!authReady()){ el.innerHTML = `<div class="empty-state"><p>불러오는 중…</p></div>`; return; }

    const logged = (typeof currentUser !== 'undefined' && !!currentUser);
    el.classList.toggle('is-guest', !logged);
    const aid = () => { if(typeof _stTblAid === 'function') _stTblAid(el.querySelector('.table-wrap')); };   // [2026-11-05] ≤768 머리줄 고정 · 오른쪽 흐림(769 이상은 아무것도 안 한다) → 2026-11-06 ① ≤1199(ST_MOBILE_MQ) · 1200 이상은 아무것도 안 한다
    if(!logged){
      // 비로그인 — 「새로 시작」 둘 + 예시 띠 + 예시 목록(2026-09-23 · 목업 dev_st_sheets5_guest_20260923 ?guest=1).
      //   전에는 로그인 띠 하나뿐이라 화면이 비어 보였다(애드센스 정찰 「비로그인 빈 카드」).
      //   ★ 예시 목록은 Firestore 를 읽지도 쓰지도 않는다 — 전부 이 파일의 EX_ROWS 와 app.js 의 예시 시트 원천에서 만든다.
      //   ★ 로그인했는데 시트가 0 인 경우는 이 갈래가 아니다(아래 「아직 시트가 없습니다」 그대로) — 실제 데이터와 섞지 않는다.
      el.innerHTML = HEAD + STARTS_GUEST + unsavedHTML() + exBandHTML() + exToolbarHTML()
        + `<div class="card sh-listwrap lz-listwrap"><div class="table-wrap"><table class="sh-table sh-list lz-list is-home"><thead><tr>
            ${listHead(thText, 'total')}
          </tr></thead><tbody>${exRows().map(rowHTML).join('')}</tbody></table></div></div>`;
      return;
    }
    if(S.loading){ el.innerHTML = `<div class="empty-state"><p>불러오는 중…</p></div>`; return; }
    if(S.err){
      el.innerHTML = `<div class="empty-state"><h3>목록을 불러오지 못했어요</h3><p>${esc(S.err)}</p>
        <button class="btn btn-outline" onclick="LZSheet.reload()">다시 시도</button></div>`;
      return;
    }

    // [2026-11-06 B] 숫자 열 정렬은 칩을 따라간다 — 「받은」 ↔ 다른 칩으로 바꾸면 내 몫 ↔ 총 분배 정렬로 옮긴다(방향은 그대로)
    if((S.sortKey === 'my' || S.sortKey === 'total') && S.sortKey !== numKey()) S.sortKey = numKey();
    const list = visible();
    const empty = (msg, sub) => `<div class="empty-state"><span class="material-icons icon">receipt_long</span>
          <h3>${msg}</h3><p>${sub}</p></div>`;

    const c = counts();
    // 바닥 — 목업 home2 (5). 왼쪽 개수 · 오른쪽 휴지통.
    //   ★ 두 숫자 모두 counts() 와 visible() 에서 나온다(§3-23 「숫자는 split() 하나에서」).
    //     N = 지금 걸린 칩·검색 뒤 실제로 그려진 행 수 · M = 「전체」 칩과 같은 수.
    //   ★ 「30일 뒤 비워집니다」 보조 글자는 넣지 않는다 — 그 동작이 아직 없다.
    //   ★ 휴지통 화면에서는 왼쪽 개수를 숨긴다(세는 대상이 달라진다 — 목업 주석).
    //   ★ 개수를 숨길 때도 빈 <span> 은 남긴다 — space-between 이 휴지통 버튼을 오른쪽에 두는 것은
    //     왼쪽에 형제가 있을 때뿐이다. :has() 로 정렬을 바꾸는 것보다 마크업이 한 겹 덜 든다.
    const foot = (shown) => `<div class="sh-foot">`
      + (shown == null ? '<span></span>'
         : `<span class="sh-footcnt"><b class="sh-cnt">${shown}</b>개 표시 · 전체 <span class="sh-cnt">${c.all}</span>개</span>`)
      + `<button class="sh-trashbtn" onclick="LZSheet.toggleTrash()"><span class="material-icons">delete_outline</span>휴지통<b class="sh-cnt">${c.trash}</b></button></div>`;

    // 목록 껍데기 — 목업 (4) 491. 목록과 휴지통이 【같은 카드 한 껍데기】 안에서 자리를 바꿔 쓴다.
    //   ★ 안쪽 .table-wrap 은 남긴다. .sh-listwrap 이 overflow:hidden(라운드 모서리에서 머리 배경을 자르는 값)이라
    //     이것을 걷으면 좁은 화면에서 넘친 열이 스크롤도 없이 잘려 안 보인다(≤768 유동 폭에서 실제로 넘친다).
    const wrap = (inner) => `<div class="card sh-listwrap lz-listwrap">${inner}</div>`;

    // 휴지통 — 「같은 자리 바꿔치기」(목업 §G). 새 페이지도 모달도 아니다. 돌아가는 길은 표 머리의 「목록으로」 하나.
    if(S.trash){
      const body = list.length
        ? `<div class="table-wrap"><table class="sh-table sh-trash"><thead><tr>
            <th>이름</th><th>삭제한 날</th><th>남은 일수</th><th class="sh-c-restoreh">복원</th>
          </tr></thead><tbody>${list.map(trashRowHTML).join('')}</tbody></table></div>`
        : `<p class="sh-trash-empty">휴지통이 비어 있습니다</p>`;
      el.innerHTML = HEAD + startsHTML() + unsavedHTML() + toolbarHTML()
        + wrap(`<div class="sh-thead">
             <button class="sh-backbtn" onclick="LZSheet.toggleTrash()"><span class="material-icons">arrow_back</span>목록으로</button>
             <h2 class="sh-thead-t">휴지통</h2></div>` + body)
        + foot(null);
      aid();
      return;
    }

    const pg = pageOf(list);
    const body = list.length
      ? wrap(`<div class="table-wrap"><table class="sh-table sh-list lz-list is-home"><thead><tr>
          ${listHead(th, numKey())}
        </tr></thead><tbody>${pg.rows.map(rowHTML).join('')}</tbody></table></div>`) + pagerHTML(pg.pages)
      : (!S.q && c.all === 0)
        // [2026-09-21 C1c] 시트가 하나도 없다(휴지통 제외) — 안내 한 줄 + 머리의 「새 시트」와 같은 동작의 버튼
        ? `<div class="empty-state sh-empty0"><span class="material-icons icon">receipt_long</span>
            <h3>아직 시트가 없습니다</h3>
            <button type="button" class="btn btn-primary" onclick="LZSheet.newSheet()"><span class="material-icons">add</span>새 시트</button>
            <p>보스에서 번 메소를 수수료 5%를 빼고 공대원 수대로 나누는 정산 계산기입니다. 만든 시트는 계정에 남고 공대원에게 보낼 수 있습니다. <a class="btn-link" href="/guide/settlement.html">사용법 보기</a></p></div>`   // [2026-09-29 도구 설명 자리 확정 ②] 로그인 · 시트 0개에서만 — 시트가 생기면 이 빈 칸과 함께 사라진다
        : empty(S.q ? '찾는 시트가 없어요' : '아직 시트가 없어요',
              S.q ? '다른 낱말로 찾아보세요' : '「새 시트」로 첫 정산을 만들어 보세요');   // 버튼 라벨이 아이콘+「새 시트」라 문구도 맞춘다

    // [2026-09-19 한 장] 남은 탭 안내(④)는 「새로 시작」 아래 · 도구줄 위 — 비로그인 띠와 같은 자리(appbar 목업 ④)
    el.innerHTML = HEAD + startsHTML() + unsavedHTML() + toolbarHTML() + body + foot(list.length ? pg.rows.length : 0);
    // 검색칸 결합 — JS 로 그린 화면은 렌더 뒤 그 조각을 넘긴다(KRDS §3-22)
    try{ if(typeof _searchFieldBind === 'function') _searchFieldBind(el); }catch(e){}
    // [2026-11-05 H④] 목록은 가로로 넘치지 않는다 — 머리줄 복제(_stTblAid)는 휴지통 표에만
  }

  async function reload(){
    S.loading = true; S.err = null; S.dirty = false; render();
    try{ await load(); }
    catch(e){ S.err = (e && e.message) ? e.message : String(e); }
    finally{ S.loading = false; render(); }
  }

  // ── 진입·이탈 ─────────────────────────────────────────────────────────
  //   주소 해석은 app.js 의 _lzSheetRoute 하나만 쓴다. 폼 열기도 app.js 가 한다 — 여기서 다시 만들지 않는다.
  function enter(){
    const r = (typeof _lzSheetRoute === 'function') ? (_lzSheetRoute() || { mode:'home', id:null }) : { mode:'home', id:null };
    S.active = true; S.mode = r.mode; S.id = r.id;
    const form = document.getElementById('settlementForm');

    if(r.mode === 'home'){
      // [2026-11-29 F · a4] 공대 화면 「이 공대 정산시트 보기」 — 표식(app.js _lzGoSheetRaid)이 있으면 한 번만 공대 축을 그 공대로 · 소유 · 상태는 전체(받은 시트도 보이게)
      if(window._lzSheetRaidPre){ S.raid = String(window._lzSheetRaidPre); S.own = 'all'; S.st = 'all'; S.trash = false; S.page = 1; window._lzSheetRaidPre = null; }
      // 홈은 목록이다 — 작성 폼 크롬(탭바·결과바·데모 띠)을 걷는다.
      try{ if(typeof _qsClose === 'function') _qsClose(); }catch(e){}
      if(form) form.style.display = 'none';
      const hist = page() ? page().querySelector(':scope > .card') : null;   // 옛 하단 「정산 내역」 카드
      if(hist) hist.style.display = 'none';
      // [2026-09-19] 저장이 있었으면 다시 읽는다.
      //   ★ 전에는 `render(); if(S.rows === null) reload();` 였다 — S.rows 는 첫 진입에만 null 이라
      //     시트에서 저장하고 돌아오면(뒤로가기 · 「← 정산시트」 · 메뉴, 세 길 모두 이 함수로 온다)
      //     저장 전 목록이 그대로 그려졌다. F5 해야 반영되던 원인이 이 줄이다.
      //   ★ 저장이 없었으면 캐시를 그린다 — 홈을 드나들 때마다 Firestore 를 읽지 않는다.
      //   [2026-09-19] rowsUid 조건이 하나 더 붙었다 — 캐시가 「다른 사람 것」이면(또는 uid 없이 읽은 것이면) 다시 읽는다.
      if(S.rows === null || S.dirty || S.rowsUid !== curUid()) reload();   // reload() 가 「불러오는 중」부터 그린다
      else render();
      return;
    }

    // 작성·보기 — 옛 퀵 시트를 그대로 띄운다(1a 는 함수를 옮기지 않는다).
    const h = host(); if(h){ h.hidden = true; h.innerHTML = ''; }
    const fresh = wantNew; wantNew = false;   // 표식은 진입 한 번에만 쓴다 — 아래가 던져도 다음 진입에 새지 않게 먼저 지운다
    // [20260921 저장방식 · 갈래 B] _qsOn 가드 — app.js 의 같은 호출 둘(showPage·popstate 복원)에는 이미 붙어 있고 여기만 빠져 있었다.
    //   시트 → 시트 이동에서 이 줄이 폼을 빈 1행으로 갈아끼웠고, 그때 수량 칸이 포커스를 잃으며 터지는 change 가
    //   그 빈 폼을 탭 객체에 굳혔다(정찰 저장방식_20260921 §2-A ⑤~⑨ · 보고 1번). 이미 시트 화면이면 다시 세울 것이 없다.
    try{ if(!(typeof _qsOn!=='undefined' && _qsOn) && typeof stOpenStandaloneSheet === 'function') stOpenStandaloneSheet(); }catch(e){}
    if(r.mode === 'new'){
      // [2026-09-19 정산 새시트] 「새 시트」는 버튼을 눌렀을 때만 새로 만든다.
      //   ★ 전에는 이 분기가 없었다(1a 부터) — /new 로 와도 _qsBoot 가 직전 활성 탭(저장된 시트)을 복원만 해서
      //     주소는 /new 인데 화면은 옛 시트였고, 저장이 그 탭의 recId 로 set(merge) 해 옛 시트를 덮었다.
      //   · 표식 있음(홈 카드·머리): _qsBoot 복원이 끝난 【뒤】 빈 탭을 하나 더 만든다 — 명단 없음 · recId:null · 자동 이름.
      //   · 표식 없음(F5·주소 직접 입력·뒤로가기): 복원만. 복원된 탭이 저장된 시트면 _qsLoadTab 끝의 _qsSyncHash 가
      //     주소를 #settlement/{그 id} 로 맞춘다 — 「주소는 /new · 화면은 저장된 시트」를 남기지 않는다.
      //   ★ 불변식: 표식 있는 /new 진입 직후 활성 탭의 recId 는 null 이다. (검증: _dev/tools/regress_sheet_new.py A·B·G)
      if(fresh){ try{ if(typeof _qsNewTab === 'function'){ _qsNewTab(false); if(typeof _qsAutoRaid === 'function') _qsAutoRaid(); } }catch(e){} }   // [2026-12-09] 새 시트 기본 공대
      // [2026-09-19 한 장] 남은 탭 「열어 보기」 — 그 내용을 읽기 전용으로 띄운다(app.js _qsOpenUnsaved). 표식은 한 번만.
      if(wantUnsaved){ const id = wantUnsaved; wantUnsaved = null; try{ if(typeof _qsOpenUnsaved === 'function') _qsOpenUnsaved(id); }catch(e){} }
    }
    if(r.mode === 'doc' && r.id){
      // 그 시트 탭을 활성화한다. 이미 열려 있으면 그 탭으로, 없으면 불러온다.
      try{ if(typeof _qsOpenRecId === 'function') Promise.resolve(_qsOpenRecId(r.id)).catch(()=>{}); }catch(e){}
    }
  }

  function exit(){
    S.active = false;
    const h = host(); if(h){ h.hidden = true; h.innerHTML = ''; }
    // 폼·옛 카드는 app.js 가 다시 그릴 때 자기 상태로 돌린다 — 여기서 되살리지 않는다(exit 는 멱등이어야 한다).
    const p = page();
    if(p){
      const hist = p.querySelector(':scope > .card');
      if(hist) hist.style.display = '';
      const form = document.getElementById('settlementForm');
      if(form && S.mode === 'home') form.style.display = 'none';
    }
  }

  // ── 바깥에서 부르는 것 ────────────────────────────────────────────────
  function go(sub){ try{ if(typeof _lzGoSheet === 'function') _lzGoSheet(sub || ''); }catch(e){} }
  // [2026-09-20 1b-C C1] 옛 공대 정산 행은 시트 화면이 아니라 옛 읽기 전용 화면으로 보낸다.
  //   ★ 새 주소를 만들지 않는다 — 내 정산내역은 페이지 하나(#mysettlement)이고 상세가 아코디언이다.
  //     그래서 「그 페이지로 가서 그 항목을 펼친다」가 지금 있는 가장 얕은 길이다(정찰 §2-3).
  //   ★ 펼칠 대상은 sheets 문서 id 가 아니라 옛 settlements 문서 id(pastId)다.
  //     목록이 아직 안 그려졌을 수 있어 몇 번 되돌아보고, 끝내 없으면 그냥 목록만 보여 준다.
  function openPast(pastId){
    // [2026-11-06] location.hash 대입은 쓰지 않는다 — state 없는 popstate 가 끝 폴백으로 홈에 보낸다(_dev/정찰/공유링크_20261106.md §3)
    const was = allMySettlements;                   // [2026-11-06] 새 목록이 그려진 뒤에 편다 — 전에 본 줄을 먼저 펴면 늦게 온 목록이 다시 그리며 접는다
    showPage('mysettlement', null);
    if(!pastId) return;
    let tries = 0;
    const tick = () => {
      if(++tries > 20) return;                      // 20 × 150ms = 3초까지만 기다린다
      if(allMySettlements === was) return setTimeout(tick, 150);
      const row = document.getElementById('msDetail_' + pastId);
      const card = document.querySelector('#page-mysettlement .ms-card[data-id="' + pastId + '"]');
      if(!row && !card) return setTimeout(tick, 150);
      // 표(PC)와 카드(모바일) 중 지금 보이는 쪽을 연다 — 둘 다 이미 있는 함수다(app.js)
      //   [2026-11-06] 카드로 판정한다 — 접힌 상세 줄은 display:none 이라 offsetParent 가 늘 null 이고, 그걸로 고르면 PC 도 숨은 카드를 열었다
      if(card && card.offsetParent !== null && typeof msToggleCard === 'function'){
        if(!card.classList.contains('is-open')) msToggleCard(pastId);
      } else if(row && typeof msToggleDetail === 'function'){
        if(row.style.display === 'none') msToggleDetail(pastId);
      }
      const el = (card && card.offsetParent !== null) ? card : row;
      if(el && el.scrollIntoView) el.scrollIntoView({ block:'center' });
    };
    setTimeout(tick, 150);
  }
  function open(id){
    const r = (S.rows || []).find(x => x && x.id === id);
    if(r && r.past) return openPast(r.pastId);
    go(id);
  }
  // [2026-09-19 정산 새시트] 홈의 「빈 시트」 카드 · 머리 「+ 새 시트」 — 표식을 세우고 /new 로 간다. 탭은 enter() 가 만든다.
  function newSheet(){ wantNew = true; go('new'); }
  // [2026-12-09 새 시트 기본 공대] app.js _qsAutoRaid 가 읽는 재료 — ctx = 홈 공대 거름(공대 화면 「이 공대 정산시트 보기」가 세운다 · 「전체」 · 「개인」은 없음)
  //   last = 내가 만든 시트 중 공대가 붙은 것의 가장 최근 고친 공대(휴지통 · 옛 공대 정산 제외 · 이미 받은 목록 · 읽기 0 · 저장소 새로 0). 목록을 아직 안 받았으면 null.
  function raidCtx(){
    const ctx = (S.raid && S.raid !== 'all' && S.raid !== 'solo') ? S.raid : null;
    let trash = []; try{ trash = (typeof _trashedIds === 'function') ? _trashedIds() : []; }catch(_){}
    let last = null, at = -1;
    (S.rows || []).forEach(r => { if(r && r.mine && !r.past && r.raidId && trash.indexOf(r.id) < 0 && (r.upd || 0) > at){ at = r.upd || 0; last = r.raidId; } });
    return { ctx, last };
  }
  // [2026-09-29 지난 시트에서] 고르기 모달의 목록(로그인) — 내가 만든 시트만(D1) · 휴지통 · 영구삭제 제외(split) · 옛 공대 정산 포함(D5) · 날짜 최신순(D4).
  //   예시는 서버에 없으므로 따로 거르지 않는다. 명단은 여기서 읽지 않는다 — 모달이 고른 한 장만 읽는다(app.js _qsPsSrc).
  function prevRows(){
    const raids = (typeof allRaids !== 'undefined' && Array.isArray(allRaids)) ? allRaids : [];
    const md = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? (+m[2]) + '/' + (+m[3]) : ''; };
    return split().list.filter(r => r.mine)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || (b.upd - a.upd))
      .map(r => {
        const rd = r.raidId ? raids.find(x => x && x.id === r.raidId) : null;
        return { id: r.id, t: r.title, d: md(r.date), boss: r.boss || '', raid: (rd && rd.name) || '', n: r.count || 0, past: !!r.past };
      });
  }
  function prev(opener){ try{ if(typeof _qsPsOpen === 'function') _qsPsOpen(opener); }catch(e){ console.warn('[지난 시트에서]', e); } }
  // [2026-09-30 B2] 「공대 명단에서」 — 같은 모달의 공대 갈래. 목록 · 명단은 app.js 가 구독 중인 allRaids · allCharacters 에서 거른다(읽기 0).
  function raid(opener){ try{ if(typeof _qsPsOpen === 'function') _qsPsOpen(opener, 'raid'); }catch(e){ console.warn('[공대 명단에서]', e); } }

  // ── [2026-09-19 한 장] 남은 탭 안내(appbar 목업 ④) ────────────────────────────────
  //   옛 탭 키(lz_qsTabs)에 「서버에 없음 + 내용 있음」으로 남은 것만. 자리는 「새로 시작」 아래 · 도구줄 위.
  //   로그인: 열어 보기 · 시트로 저장 · 버리기(두 단계) · 2개 이상이면 「모두 시트로 저장」(결정 2026-09-19 · KRDS §3-0a).
  //   비로그인: 열어 보기 · 버리기만 — 서버에 올릴 수 없다. 남은 것이 0개면 띠가 없고 옛 키는 지워진다(_qsUnsavedPurge).
  function unsavedItems(){ return (typeof _qsUnsavedList === 'function') ? _qsUnsavedList() : []; }
  function unsavedMeta(t){
    const ni = (t.items || []).filter(it => it && (String(it.name || '').trim() || (it.price || 0))).length;
    const nm = (t.members || []).filter(m => m && String(m.name || '').trim()).length;
    const when = t.unsavedAt ? ((typeof _qsMDHM === 'function') ? _qsMDHM(t.unsavedAt) : '') : dateText(t.date);
    return `품목 ${ni} · 인원 ${nm}` + (when ? ` · ${esc(when)} 수정` : '');
  }
  function unsavedHTML(){
    const list = unsavedItems(); if(!list.length) return '';
    const logged = !!curUid();
    // [2026-09-19 보정] 행은 「열어 보기」 하나(버튼은 키보드 진입용 · 행 전체 클릭도 같은 동작). 저장·버리기는 열어 본 화면의 하단 바.
    const rows = list.map(t => {
      const ttl = esc((typeof _stSheetTitle === 'function') ? _stSheetTitle(t) : (t.name || '정산'));
      return `<div class="sh-unsaved-row" data-uid="${esc(t.id)}" onclick="LZSheet.unsavedOpen('${esc(t.id)}')">
        <span class="sh-unsaved-name">${ttl}</span>
        <span class="sh-unsaved-meta">${unsavedMeta(t)}</span>
        <span class="sh-unsaved-act">
          <button type="button" class="btn btn-outline btn-sm" onclick="event.stopPropagation();LZSheet.unsavedOpen('${esc(t.id)}')"><span class="material-icons">open_in_new</span>열어 보기</button>
        </span></div>`;
    }).join('');
    const head = logged
      ? `<div class="sh-unsaved-t">저장하지 않은 시트 ${list.length}개가 이 브라우저에 남아 있어요</div>
         <div class="sh-unsaved-d">시트 탭이 없어지면서 옮겨 온 거예요. 열어 보고 시트로 저장하거나 버릴 수 있어요.</div>`
      : `<div class="sh-unsaved-t">이 브라우저에 남은 시트 ${list.length}개</div>
         <div class="sh-unsaved-d">열어 보고 버릴 수 있어요. 로그인하면 시트로 저장할 수 있어요.</div>`;
    const all = (logged && list.length >= 2) ? `<button type="button" class="btn btn-outline btn-sm" onclick="LZSheet.unsavedKeepAll()">모두 시트로 저장</button>` : '';
    return `<div class="alert alert-info sh-unsaved" role="region" aria-label="저장 안 한 시트">
      <div class="sh-unsaved-head"><span class="material-icons">history</span><div>${head}</div></div>
      <div class="sh-unsaved-list">${rows}</div>
      <div class="sh-unsaved-foot"><span>남은 것이 없어지면 이 띠는 사라져요</span>${all}</div>
    </div>`;
  }
  // 열어 보기 — 같은 시트 화면을 그 내용으로 【교체】해 읽기 전용으로 띄운다(app.js _qsOpenUnsaved · 겹 화면·임시 라우트 없음).
  //   주소는 /new(서버에 없는 문서) · 저장/버리기는 그 화면의 하단 바.
  function unsavedOpen(id){ wantUnsaved = id; go('new'); }
  async function unsavedKeepAll(){
    for(const t of unsavedItems()){ try{ if(typeof _qsUnsavedSave === 'function') await _qsUnsavedSave(t.id); }catch(e){} }
    render();
  }
  // 예시 시트 보기 — 시트 탭 줄의 「예시 불러오기」와 같은 결과. 새 로직을 만들지 않는다.
  //   go('new') 가 stOpenStandaloneSheet→_qsBoot 까지 동기로 끝낸 뒤라 탭이 서 있다.
  function demo(){ go('new'); try{ if(typeof _qsOpenDemoTab === 'function') _qsOpenDemoTab(); }catch(e){} }
  // [2026-09-19 1b-B B1] 축 값 고르기 · 드롭다운 열고 닫기 · 표 머리 정렬 · 「새로 시작」 접기
  function setAxis(k, v){ S.trash = false; S[k] = v; S.openDd = null; S.page = 1; render(); }   // [2026-11-05 H④] 칩을 바꾸면 1쪽
  function toggleDd(k){ S.openDd = (S.openDd === k) ? null : k; render(); }
  function closeDd(){ if(S.openDd){ S.openDd = null; render(); } }
  // 같은 열을 다시 누르면 반전. 다른 열로 옮기면 그 열의 기본 방향으로 — 날짜·금액은 큰 값부터(↓), 글자는 가나다순(↑).
  // [2026-11-06 H④] 같은 열을 세 번째 누르면 기본(날짜 ↓)으로 — 머리에 날짜 열이 없어 돌아갈 길이 없었다(KRDS §3-23).
  function setSort(k){
    const d0 = (k === 'name' || k === 'owner') ? 1 : -1;
    if(S.sortKey !== k){ S.sortKey = k; S.sortDir = d0; }
    else if(k === 'date' || S.sortDir === d0) S.sortDir = -S.sortDir;
    else { S.sortKey = 'date'; S.sortDir = -1; }
    S.page = 1;   // [2026-11-05 H④] 정렬을 바꾸면 1쪽(정렬 뒤에 자른다)
    render();
  }
  function toggleFold(){
    const now = isFolded();
    try{ localStorage.setItem(FOLD_KEY, now ? '0' : '1'); }catch(e){}
    render();
  }
  function toggleTrash(){ S.trash = !S.trash; S.page = 1; render(); }   // 휴지통은 나누지 않는다 · 돌아오면 1쪽
  function search(v){
    S.q = String(v || '');
    // 입력마다 표만 다시 그린다 — 도구줄까지 그리면 포커스가 날아간다.
    if(S.trash){ render(); return; }   // 휴지통 보기에는 검색칸이 없다. 행 모양도 다르다(rowHTML 아님)
    const el = host(); if(!el) return;
    const wrap = el.querySelector('.table-wrap, .empty-state');
    if(!wrap){ render(); return; }
    S.page = 1;   // [2026-11-05 H④] 검색어가 바뀌면 1쪽
    const list = visible();
    if(!list.length){ render(); return; }
    const tb = el.querySelector('.sh-table tbody');
    if(!tb){ render(); return; }
    menuClose();
    const pg = pageOf(list);
    tb.innerHTML = pg.rows.map(rowHTML).join('');
    // 쪽 번호도 같이 — 표만 갈아 끼우면 옛 쪽 수가 남는다(검색칸 포커스를 지키려고 render 는 안 부른다)
    const old = el.querySelector('#shHome .upd-pager, .upd-pager'), nu = pagerHTML(pg.pages);
    if(old) old.outerHTML = nu || '';
    else if(nu){ const w = el.querySelector('.sh-listwrap'); if(w) w.insertAdjacentHTML('afterend', nu); }
    // 바닥의 「N개 표시」도 같이 따라간다 — 표만 갈아 끼우면 이 숫자가 옛 값으로 남는다.
    const shown = el.querySelector('.sh-footcnt .sh-cnt');
    if(shown) shown.textContent = pg.rows.length;
  }
  // 휴지통 세 동작은 app.js 것을 그대로 쓴다(확인창·Firestore 쓰기·currentProfile 갱신이 그 안에 있다).
  //   다시 그리는 시점은 위 'lz:settlements' 알림이 정한다 — 여기서 바로 그리면 옛 상태가 나온다.
  // [2026-09-21 C1c] 남의 시트는 확인 문구가 달라야 한다 — 「30일 후 영구 삭제됩니다」는 시트가 지워진다는 말로 읽힌다.
  //   쓰기 경로는 같다(moveToTrash → users/{me}.deletedSettlements). 문구만 셋째 인자로 넘긴다.
  function trash(id){
    try{
      if(typeof moveToTrash !== 'function') return;
      const r = (S.rows || []).find(x => x && x.id === id);
      if(r && !r.mine) moveToTrash(id, null, '내 목록에서 뺄까요?\n시트는 지워지지 않습니다 · 휴지통에서 30일 안에 되돌릴 수 있어요.');
      else moveToTrash(id);
    }catch(e){}
  }
  function restore(id){ try{ if(typeof restoreFromTrash === 'function') restoreFromTrash(id); }catch(e){} }
  // [2026-09-18 정산1a 보정] 화면에서 부르는 곳이 없다 — 휴지통 행의 「영구삭제」 버튼을 뺐다(목업 §G).
  //   기능은 지우지 않는다: 내 정산내역의 휴지통(renderMyTrash)이 permanentDelete 를 그대로 쓰고,
  //   삭제 동작 통일(KRDS §12-3)이 정해지면 여기로 다시 붙일 자리다.
  function purge(id){   try{ if(typeof permanentDelete === 'function') permanentDelete(id); }catch(e){} }

  // 로그인 확정 알림 — 비로그인 안내를 띄운 뒤 로그인하면 목록으로 바꾼다.
  //   [2026-09-19] 「홈일 때만」 가드를 걷었다. 이 알림은 부팅 중 enter() 보다 먼저 올 수 있고
  //   (app.js 의 onAuthStateChanged 는 DOMContentLoaded 의 setTimeout 보다 앞설 수 있다),
  //   그때 S.active 가 아직 false 라 알림이 통째로 버려졌다. 지금은 캐시를 먼저 무르고,
  //   홈을 보고 있으면 바로 다시 읽는다. 홈이 아니면 rows=null 이 남아 다음 진입이 읽는다.
  //   ★ 계정이 바뀌면 rows 를 즉시 비운다 — 이전 계정 목록이 한 프레임도 보이면 안 된다.
  window.addEventListener('lz:auth', () => {
    if(S.rowsUid !== curUid()){ S.rows = null; S.dirty = true; S.own = null; }   // 고른 소유 값도 계정과 함께 버린다(C1b 1-6)
    if(!(S.active && S.mode === 'home')) return;
    // [2026-09-22 홈 첫 행 당기기] 인증 확정 때 이미 이 계정으로 읽기 시작했으면(아래) 다시 읽지 않는다 —
    //   가는 중이면 그 읽기가 끝나며 그리고, 끝났으면 프로필이 선 지금 한 번 다시 거른다(읽기 0).
    // [20260921 C2-1] _shRecvRefresh — 프로필이 3초를 넘겨 늦게 오면 행은 이미 굳어 있다. render() 는 shape 를
    //   다시 돌지 않으므로 받음 폴백만 여기서 다시 센다(읽기 0 · 켜기만 한다).
    if(S.rowsUid === curUid() && !S.dirty){ if(S.loading) return; if(S.rows !== null){ _shRecvRefresh(); render(); return; } }
    reload();
  });
  // [2026-09-22 홈 첫 행 당기기] 인증 확정 즉시 읽는다 — 시트 두 쿼리에 필요한 것은 uid 하나다.
  //   전에는 'lz:auth' 를 기다렸는데, 그 알림은 app.js 가 users/나(771) → 공대 순서(loadRaidOrder 10745) 두 번을 【직렬로】 읽은 뒤에 난다.
  //   홈과 무관한 2왕복 뒤에야 시트 읽기가 출발해, 인증→첫 행이 4왕복(프로필 · 공대 순서 · 시트 · 소유자 이름)이었다 → 1왕복.
  //   ★ app.js 의 리스너가 먼저 등록돼 있어(app.min.js 가 앞에 실린다) 이 콜백이 돌 때 currentUser·_authSettled 는 이미 서 있다(app.js:734·769).
  //   ★ 홈을 보고 있을 때만 — 다른 페이지로 들어온 사람에게 읽기를 더하지 않는다. 그때는 전처럼 홈 진입(enter)이 읽는다.
  try{
    if(window.firebase && typeof firebase.auth === 'function'){
      firebase.auth().onAuthStateChanged(u => {
        if(!u || !(S.active && S.mode === 'home') || curUid() !== u.uid) return;
        if(S.rowsUid === u.uid && (S.loading || S.rows !== null) && !S.dirty) return;      // 이미 읽었거나 읽는 중
        S.rows = null; S.own = null;
        reload();
      });
    }
  }catch(e){}
  // 개인 목록(숨김·휴지통·영구삭제)이 바뀌면 다시 그린다.
  //   ★ moveToTrash 류는 Firestore 쓰기가 끝난 뒤에야 currentProfile 을 갱신한다 —
  //     부른 직후에 그리면 옛 상태가 그려진다. 그래서 app.js 가 쏘는 알림을 기다린다(_lzSettlementsChanged).
  //   ★ 이 알림은 【프로필 배열】이 바뀐 것이다 — sheets 문서는 그대로라 다시 읽지 않는다. 그리기만 한다.
  window.addEventListener('lz:settlements', () => { if(S.active && S.mode === 'home') render(); });

  // [2026-09-19] sheets 문서가 바뀌었다 — 저장·임시저장·기록 삭제(app.js _lzSheetsChanged).
  //   ★ 위 'lz:settlements' 와 나눈 이유: 저쪽은 프로필 배열이라 다시 그리면 끝이고,
  //     이쪽은 문서가 바뀐 것이라 【다시 읽어야】 한다. 한 알림으로 합치면 휴지통을 누를 때마다
  //     쓸데없는 Firestore 읽기 2건이 따라붙는다.
  //   ★ 홈이 아닐 때(시트 화면에서 저장한 경우)는 버리지 않고 더러움 표시만 남긴다 —
  //     그 표시를 홈 진입(enter)이 보고 다시 읽는다. 버리면 뒤로가기로 돌아왔을 때 옛 목록이 남는다.
  window.addEventListener('lz:sheets', () => {
    S.dirty = true;
    if(S.active && S.mode === 'home') reload();
  });

  (window._lzPages = window._lzPages || {}).settlement = { enter, exit };
  // [2026-09-19 1b-B B1] 드롭다운은 하나만 열린다 — 바깥 클릭·Esc 로 닫는다.
  //   ★ 칩 버튼 자신과 드롭다운 안쪽 클릭은 onclick 에서 stopPropagation 하므로 여기까지 오지 않는다.
  document.addEventListener('click', () => { if(S.active && S.openDd) closeDd(); });
  document.addEventListener('keydown', (e) => { if(e.key === 'Escape' && S.active && S.openDd) closeDd(); });

  window.LZSheet = { enter, exit, go, open, newSheet, raidCtx, demo, render, reload, setAxis, toggleDd, setSort, toggleFold, toggleTrash, search, trash, restore, purge, page: goPage, menu,
    unsavedOpen, unsavedKeepAll, ownerName, prev, prevRows, raid };
})();
