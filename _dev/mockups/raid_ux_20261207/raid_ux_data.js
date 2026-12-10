// 공대 UX 프로토타입 — 가상 데이터만. 실제 공대 · 캐릭터 · 디스코드 정보를 옮기지 않았다.
// 기준 날짜 = 2026-12-07(월). 금액 단위 = 만 메소. 정산 금액 칸 이름은 시트 화면 표기를 따른다(2차 · 시트 분석 반영).
(function(){
const FAM_OF = {히어로:'w',팔라딘:'w',다크나이트:'w',불독:'m',썬콜:'m',비숍:'m',보우마스터:'a',신궁:'a',나이트로드:'t',섀도어:'t',바이퍼:'p',캡틴:'p'};
const FAM_NAME = {w:'전사',m:'마법사',a:'궁수',t:'도적',p:'해적'};
const FAM_SHORT = {w:'전',m:'마',a:'궁',t:'도',p:'해'};
const BOSS = {
  ht:{name:'혼테일', img:'8810003'}, zk:{name:'자쿰', img:'8800000'}, pp:{name:'파풀라투스', img:'8500001'},
  pi:{name:'피아누스', img:'8510000'}, bl:{name:'마왕발록', img:'8830000'}, mn:{name:'마뇽', img:'8180000'},
};
// 가상 캐릭터 이름 — 일반 단어 조합(꾸밈 이름)
const NICK = ['새벽검객','달빛궁수','초록버섯','은빛방패','푸른마법사','바다고래','붉은여우','작은별빛','구름다리','하늘물결',
  '단풍잎새','모래시계','솔방울','눈꽃송이','겨울나무','파도소리','노을빛','반딧불','숲속요정','강철심장',
  '번개토끼','유리구슬','봄비소리','밤하늘','조약돌','물망초','은하수','바람개비','들꽃향기','초승달'];
const JOB_SEQ = ['히어로','비숍','보우마스터','나이트로드','팔라딘','썬콜','신궁','섀도어','다크나이트','불독','바이퍼','비숍',
  '보우마스터','캡틴','히어로','썬콜','나이트로드','신궁','팔라딘','비숍','섀도어','불독','다크나이트','보우마스터',
  '히어로','캡틴','썬콜','나이트로드','신궁','비숍'];
const PEOPLE = {}; // id → {name, job} — 탈퇴한 사람도 지난 정산에서 이름이 보이게
NICK.forEach((n,k)=>{ PEOPLE['c'+k] = {name:n, job:JOB_SEQ[k]}; });

function mkMembers(count, offset, roles){
  const out = [];
  for(let i=0;i<count;i++){
    const k = (i+offset)%NICK.length, job = JOB_SEQ[k];
    out.push({ id:'c'+k, name:NICK[k], job, fam:FAM_OF[job], lv: 128 + ((k*7)%32), role: roles[i] || 'member', rate: Math.max(40, 100 - ((k*13)%55)) });
  }
  return out;
}
const ME = 'c0'; // 「새벽검객」 히어로 — 모든 시나리오의 나. 기본 명단에는 없고, 소속일 때 화면이 맨 앞에 넣는다.
const htMembers = mkMembers(23, 1, {0:'leader',1:'vice',2:'vice'});   // c1 달빛궁수 공대장 · c2 · c3 부공대장
const zkMembers = mkMembers(13, 7, {0:'leader',4:'vice'});            // c7 작은별빛 공대장
const ppMembers = mkMembers(2, 14, {});

function rsvpFrom(members, yes, maybe, no){
  const r = {}; let i=0;
  members.forEach(m=>{ r[m.id] = i<yes ? 'yes' : i<yes+maybe ? 'maybe' : i<yes+maybe+no ? 'no' : null; i++; });
  return r;
}
// 정산 참여자 — 나(c0) + 앞에서부터 n-1 명. 이름만 있는 줄(계정 미연결)은 'x:이름'
const partOf = (list, n, withMe) => (withMe ? ['c0'] : []).concat(list.slice(0, n - (withMe?1:0)).map(m=>m.id));

window.RX_DATA = {
  ME, FAM_OF, FAM_NAME, FAM_SHORT, BOSS, PEOPLE, TODAY:'2026-12-07',
  // 시트 금액 칸(화면 표기). 분배 대상 = 판매 합계 − 비용들 · 인당 = 분배 대상 ÷ 인원(버림). 계산 정책은 운영 시트 그대로 — 여기선 보이기만
  // [2차 · 시트 분석 반영] 실제 시트에는 「정산자 수고비 · 용병비」 전용 칸이 없다 — 기타 지출 · 인센으로 적는 구조로 보임(운영자 확인).
  //   여기서는 cutter · merc · etc 를 「기타 지출」 한 줄로 합쳐 보이고, 안쪽 내역만 작은 글씨로 단다.
  COST_LABELS: [['fee','총 수수료'],['cutter','정산자 수고비'],['merc','용병비'],['etc','기타']],
  raids: {
    ht: {
      id:'ht', name:'혼테일 원정대', boss:'ht', kind:'정기', cap:26, members:htMembers,
      days:'수 · 토 20:00', intro:'평일 저녁 정기 혼테일. 공무 · 인레이지 담당 고정, 파티 편성은 전날 공지합니다.',
      cond:'Lv 135 이상 · 혼테일 경험 3회 이상 · 디스코드 음성 필수', split:'균등 분배 · 판매 수수료 공제 후 · 다음 공대 전까지 지급',
      recruit:{open:true, need:[{job:'비숍',n:1},{job:'보우마스터',n:1}]},
      sessions: [
        {id:'ht-1209', date:'2026-12-09', dow:'수', time:'20:00', boss:'ht', cap:24, rsvp:rsvpFrom(htMembers,17,3,1), mine:'yes'},
        {id:'ht-1212', date:'2026-12-12', dow:'토', time:'20:00', boss:'ht', cap:24, rsvp:rsvpFrom(htMembers,9,6,2), mine:null},
        {id:'ht-1216', date:'2026-12-16', dow:'수', time:'20:00', boss:'ht', cap:18, note:'소수 정예 18명', rsvp:rsvpFrom(htMembers,19,2,0), mine:null},
      ],
      notices: [
        {t:'다음 원정대 참가 신청 안내', d:'12.07', pin:true, body:'수요일 일정은 화요일 23시까지 응답해 주세요. 미응답은 편성에서 빠질 수 있습니다.'},
        {t:'12월 공대 운영 규칙 안내', d:'12.01', body:'분배는 정산 확정 뒤 다음 공대 전까지. 수수료 공제 방식은 그대로입니다.'},
        {t:'인레이지 담당 교대', d:'11.28', body:'토요일은 팔라딘 2명이 번갈아 맡습니다.'},
      ],
      // state: est = 작성 중(금액 미확정 · 합계에 안 셈) · final = 정산 확정(분배 진행) · payDone = 분배 완료
      sheets: [
        {id:'e1206', date:'2026-12-06', title:'혼테일 번개', boss:'ht', writer:'c6', state:'est', total:30000, fee:600, cutter:500, merc:0, etc:0, parts:partOf(htMembers,12,true), paid:0, note:'판매 대기 품목 3개'},
        {id:'s1205', date:'2026-12-05', title:'혼테일 정산', boss:'ht', writer:'c0', state:'final', total:55000, fee:1100, cutter:500, merc:600, etc:0, parts:partOf(htMembers,22,true), paid:14, mine:'unpaid'},
        {id:'s1202', date:'2026-12-02', title:'혼테일 정산', boss:'ht', writer:'c1', state:'final', payDone:true, total:59000, fee:1180, cutter:500, merc:920, etc:0, parts:partOf(htMembers,24,true), paid:24, mine:'paid'},
        {id:'s1128', date:'2026-11-28', title:'혼테일 정산', boss:'ht', writer:'c2', state:'final', total:51400, fee:1028, cutter:500, merc:522, etc:0, parts:partOf(htMembers,21,true), paid:17, mine:'unpaid'},
        {id:'s1125', date:'2026-11-25', title:'혼테일 정산', boss:'ht', writer:'c5', state:'final', payDone:true, total:78000, fee:1560, cutter:500, merc:1060, etc:0, parts:partOf(htMembers,24,true), paid:24, mine:'paid'},
        {id:'s1121', date:'2026-11-21', title:'혼테일 정산', boss:'ht', writer:'c1', state:'final', payDone:true, total:50000, fee:1000, cutter:500, merc:0, etc:500, parts:partOf(htMembers,24,true), paid:24, mine:'paid'},
      ],
      // 공대 연결이 빠진 것으로 보이는 시트(raidId 없음 · 참여자 대부분 이 공대원) — 공대장에게만 안내, 연결은 작성자만
      suspect: [{id:'u1130', date:'2026-11-30', title:'혼테일 손님 정산', writer:'c8', parts:8, ofMembers:7}],
      applicants: [
        {name:'물망초', job:'비숍', lv:139, msg:'수요일 · 토요일 둘 다 가능합니다. 혼테일 10회 이상.', when:'오늘 14:20'},
        {name:'은하수', job:'신궁', lv:141, msg:'토요일만 가능해요.', when:'어제 22:05'},
      ],
      log: [
        {d:'12.06', k:'settle', t:'혼테일 번개 정산 작성 시작', s:'구름다리 · 판매 대기 3'},
        {d:'12.05', k:'run', t:'혼테일 진행', s:'참가 22명 · 1시간 12분'},
        {d:'12.05', k:'settle', t:'혼테일 정산 확정', s:'작성 새벽검객 · 분배 진행 중'},
        {d:'12.04', k:'join', t:'바람개비 님 합류', s:'신궁 · 승인 은빛방패'},
        {d:'12.02', k:'run', t:'혼테일 진행', s:'참가 24명'},
        {d:'12.02', k:'settle', t:'혼테일 정산 분배 완료', s:'24명 · 인당 2,350만'},
        {d:'12.01', k:'notice', t:'공지 「12월 공대 운영 규칙 안내」', s:'달빛궁수'},
        {d:'11.28', k:'run', t:'혼테일 진행', s:'참가 21명'},
      ],
      attend: {'11-04':'y','11-07':'y','11-11':'y','11-14':'n','11-18':'y','11-21':'y','11-25':'y','11-28':'y','12-02':'y','12-05':'y'},
    },
    zk: {
      id:'zk', name:'자쿰 수요팟', boss:'zk', kind:'정기', cap:16, members:zkMembers,
      days:'목 21:00', intro:'목요일 밤 자쿰. 처음 오셔도 괜찮아요 — 팔 담당만 정해 드립니다.',
      cond:'Lv 120 이상 · 자쿰 퀘스트 완료', split:'균등 분배 · 당일 지급',
      recruit:{open:true, need:[{job:'썬콜',n:1},{job:'신궁',n:2},{job:'바이퍼',n:1}]},
      sessions: [
        {id:'zk-1210', date:'2026-12-10', dow:'목', time:'21:00', boss:'zk', cap:12, rsvp:rsvpFrom(zkMembers,6,2,3), mine:'maybe'},
        {id:'zk-1217', date:'2026-12-17', dow:'목', time:'21:00', boss:'zk', cap:12, rsvp:rsvpFrom(zkMembers,2,1,0), mine:null},
      ],
      notices: [{t:'목요일 인원 부족 — 지인 손님 환영', d:'12.06', pin:true, body:'이번 주 인원이 부족합니다. 손님 참가도 받습니다.'}],
      sheets: [
        {id:'z1203', date:'2026-12-03', title:'자쿰 정산', boss:'zk', writer:'c7', state:'final', payDone:true, total:10000, fee:200, cutter:200, merc:0, etc:0, parts:partOf(zkMembers,12,true), paid:12, mine:'paid'},
        {id:'z1126', date:'2026-11-26', title:'자쿰 정산', boss:'zk', writer:'c7', state:'final', payDone:true, total:8000, fee:160, cutter:140, merc:0, etc:0, parts:partOf(zkMembers,11,true), paid:11, mine:'paid'},
      ],
      suspect: [], applicants: [],
      log: [
        {d:'12.03', k:'settle', t:'자쿰 정산 분배 완료', s:'12명 · 인당 800만'},
        {d:'12.03', k:'run', t:'자쿰 진행', s:'참가 12명'},
        {d:'11.26', k:'run', t:'자쿰 진행', s:'참가 11명'},
      ],
      attend: {'11-05':'y','11-12':'n','11-19':'y','11-26':'y','12-03':'y'},
    },
    pp: {
      id:'pp', name:'파풀 새벽반', boss:'pp', kind:'임시', cap:6, members:ppMembers,
      days:'일정 미정', intro:'새벽 시간 파풀라투스. 아직 일정을 정하는 중입니다.',
      cond:'Lv 110 이상', split:'균등 분배',
      recruit:{open:false, need:[]},
      sessions: [], notices: [], sheets: [], suspect: [], applicants: [], log: [{d:'12.07', k:'join', t:'공대를 만들었습니다', s:'새벽검객'}], attend:{},
    },
  },
  // 공대에 속하지 않은 개인 정산시트(작성자 · 참여자만 열람) — 열람 권한 없음 상태 검증용
  personalSheets: {
    p1: {id:'p1', date:'2026-12-04', title:'개인 정산 — 자쿰 손님팟', writer:'c9', parts:['c9','c10','c11']},
  },
  others: [
    {id:'pi', name:'피아누스 주말반', boss:'pi', kind:'정기', count:9, cap:12, days:'일 15:00', need:[{job:'비숍',n:1},{job:'나이트로드',n:2}], open:true, next:'12.13(일) 15:00', runs:6, intro:'주말 오후 피아누스. 초행도 설명해 드려요.'},
    {id:'bl', name:'발록 번개 원정', boss:'bl', kind:'임시', count:4, cap:6, days:'한 번 · 12.08(화) 22:00', need:[{job:'히어로',n:1},{job:'비숍',n:1}], open:true, next:'12.08(화) 22:00', runs:0, intro:'오늘 밤 한 번만 모입니다.'},
    {id:'h2', name:'혼테일 2군', boss:'ht', kind:'정기', count:24, cap:24, days:'금 21:00', need:[], open:false, next:'12.11(금) 21:00', runs:11, intro:'정원이 찼습니다.'},
    {id:'mn', name:'마뇽 아침팟', boss:'mn', kind:'정기', count:5, cap:6, days:'매일 08:00', need:[{job:'신궁',n:1}], open:true, next:'12.08(화) 08:00', runs:20, intro:'출근 전 마뇽 한 바퀴.'},
  ],
  personas: {
    guest:  {label:'비로그인', login:false, member:[]},
    newbie: {label:'신규 가입 · 공대 없음(신규 공대장 시작점)', login:true, member:[]},
    member: {label:'공대원 · 12.05 정산 작성자', login:true, member:[{raid:'ht', role:'member'}]},
    leader: {label:'공대장(남이 쓴 정산은 읽기 전용)', login:true, member:[{raid:'ht', role:'leader'}]},
    multi:  {label:'여러 공대(공대원 · 부공대장 · 공대장)', login:true, member:[{raid:'ht', role:'member'},{raid:'zk', role:'vice'},{raid:'pp', role:'leader'}]},
  },
  myChars: [
    {name:'새벽검객', job:'히어로', lv:142, main:true},
    {name:'새벽사제', job:'비숍', lv:131},
  ],
};
})();
