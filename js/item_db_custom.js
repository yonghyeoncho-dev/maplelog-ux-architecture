// ═══════════════════════════════════════════════════════════════════
// 메랜 전용 신규 아이템 (maplestory.io 미수록분) — 수기 관리 파일
// 배치: js/item_db_custom.js
//
// 행 형식: [코드, 한글명, 영문명(검색용, 없으면 ""), 요구레벨, 스탯객체]
//   - 코드: 실제 게임 코드를 모르면 분류 프리픽스에 맞춘 가상 코드 사용
//     (장비분류 자동 판정: 100모자 101얼굴장식 102눈장식 103귀고리 104상의
//      105한벌옷 106하의 107신발 108장갑 109방패 110망토 111반지 112펜던트
//      130~149 무기. 가상 코드는 x끝 9901부터 역순 권장 — 실코드 충돌 회피)
//   - 스탯 키: reqLevel reqSTR reqDEX reqINT reqLUK reqPOP reqJob(0=공용)
//              incPAD incMAD incPDD incMDD incMHP incMMP incSTR incDEX incINT incLUK
//              incACC incEVA incSpeed incJump attackSpeed tuc
//   - icon: "assets/items/파일명.png" 지정 시 그 이미지 사용 (미지정 시 숨김)
//     게임 스크린샷에서 아이콘만 잘라 assets/items/ 에 넣으면 됨
//
// 수정 후: git add -A && git commit && git push && firebase deploy --only hosting
// ═══════════════════════════════════════════════════════════════════
// [2026-07-25] 미적재 장비 47건 보충 — KMS/389·GMS/95·GMS/64 조회 (STEP 6)
// [2026-07-25] 신규 아이템 113종 추가 — 타임리스·리버스·크림슨·레이븐 계열 (STEP 6-K)
const ITEM_DB_CUSTOM = [
  [1022073, "금이 간 안경", "Broken Glasses", 45, {"reqLevel":45, "reqJob":0, "incSTR":1, "incDEX":1, "incINT":1, "incLUK":1, "tuc":3, "icon":"assets/items/1022073.png"}],   // item_db.js 행은 {reqJob:0} 뿐 — 보충 경로(_mergeItemDBCustom). 메랜 실측 올스탯 1
  [1019901, "얼음결정 페이스페인팅", "", 90, {"reqLevel":90, "reqJob":0, "incSTR":3, "incDEX":3, "incINT":3, "incLUK":3, "incMHP":30, "incMMP":30, "tuc":3, "icon":"assets/items/1019901.png"}],
  [1002656, "화이트 하이드후드", "White Identity", 60, {"reqLevel":60,"reqDEX":100,"reqLUK":170,"incPDD":39,"incLUK":4,"tuc":7,"price":55000,"reqJob":8}],   // GMS95
  [1002780, "타임리스 콘라드 헨켈", "Timeless Conrad Henkel", 120, {"reqLevel":120,"reqDEX":370,"incPDD":75,"incMHP":30,"incSTR":3,"incDEX":7,"tuc":7,"price":170000,"reqJob":4}],   // GMS64
  [1002801, "레이븐 닌자 두건", "Raven Ninja Bandana", 60, {"reqLevel":60,"incPDD":8,"incSTR":2,"incDEX":3,"incLUK":3,"incEVA":7,"tuc":7,"price":1,"reqJob":0}],   // GMS95
  // ── [2026-10-13] 말레이시아 업데이트 — 시드 14종(투구 2 · 보스 전리품 2 · 상점 음식 10). 원천 GMS/95 · 정찰 _dev/정찰/말레이시아_아이템_20261013.md
  //   KMS 에 말레이시아 코드가 없어(284 · 335 · 389) 한글명 공식 원천이 없다 — 음식 · 투구는 사용자가 게임에서 본 이름, 발은 직역(임시 · 게임 확인 필요).
  //   only(고유) · tradeBlock(교환 불가)은 DB 필드가 없어 뺐다. price 는 io 상점 판매가(게임 상점 구매가가 아니다). 아이콘은 _itemIconURL 기본 경로(GMS/255) 200 확인.
  //   투구 — GMS95 는 4종(1003023 INT · 1003024 LUK · 1003025 DEX · 1003026 STR)이지만 메랜은 2종(사용자 게임 확인 10/13).
  //   4스탯만 메랜 정옵(타르가 INT·LUK 17 / 스칼리온 STR·DEX 17 — 자쿰의 투구 올스탯 15 보다 두 옵션 +2), 나머지는 GMS95 값. 1003024 · 1003026 은 행 없음
  [1003023, "타르가 투구", "Targa Hat", 80, {"reqLevel":80,"incPDD":120,"incMDD":155,"incMMP":25,"incSTR":15,"incDEX":15,"incINT":17,"incLUK":17,"incACC":19,"incEVA":19,"incJump":3,"tuc":10,"price":600000,"reqJob":0}],   // GMS95 + 메랜 4스탯
  [1003025, "스칼리온 투구", "Scarlion Hat", 80, {"reqLevel":80,"incPDD":155,"incMDD":120,"incMHP":25,"incSTR":17,"incDEX":17,"incINT":15,"incLUK":15,"incACC":19,"incEVA":19,"incJump":3,"tuc":10,"price":600000,"reqJob":0}],   // GMS95 + 메랜 4스탯
  [2022203, "락사", "Laksa", null, {"price":400}],   // GMS95 · HP 800
  [2022204, "호키엔 미", "Hokkien Mee", null, {"price":600}],   // GMS95 · HP 1200
  [2022205, "당근 케이크", "Carrot Cake", null, {"price":900}],   // GMS95 · HP 1800
  [2022206, "치킨 라이스", "Chicken Rice", null, {"price":1100}],   // GMS95 · HP 2200
  [2022207, "사테", "Satay", null, {"price":1300}],   // GMS95 · HP 2600
  [2022209, "람부탄", "Rambutan", null, {"price":800}],   // GMS95 · MP 800
  [2022210, "용과", "Dragon Fruit", null, {"price":1600}],   // GMS95 · MP 1600
  [2022211, "두리안", "Durian", null, {"price":3200}],   // GMS95 · MP 3200
  [2022476, "치킨 카피탄", "Chicken Kapitan", null, {"price":2100}],   // GMS95 · HP 4000
  [2022477, "미 시암", "Mee Siam", null, {"price":4600}],   // GMS95 · MP 4000
  [4001241, "타르가의 발", "Targa's Foot", null, {"price":3}],   // GMS95 · 한글명 임시
  [4001242, "스칼리온 보스의 발", "Scarlion Boss's Foot", null, {"price":4}],   // GMS95 · 한글명 임시
  // ── [2026-10-13] 말레이시아 보류분 18종 — 한글명은 나무위키 「말레이시아(메이플스토리)」 표기 대조(사용자 확인), 값은 GMS/95.
  //   몹 전리품 14(4000465~4000478 · 말레이시아 몹 14종 연속 구간) + 음식 4. 계속 보류: 2022479 · 2022480(한글 미확정) · 2022212 · 2022213(메랜 상점에 없음)
  [2022208, "구아바", "Guava", null, {"price":500}],   // GMS95 · MP 500
  [2022214, "페퍼 크랩", "Pepper Crab", null, {"price":1600}],   // GMS95 · 공격력 +8 · 5분
  [2022215, "칠리 크랩", "Chili Crab", null, {"price":3400}],   // GMS95 · 공격력 +8 · 10분
  [2022478, "로작", "Rojak", null, {"price":1600}],   // GMS95 · HP 1000 · MP 1000
  [4000465, "코코넛 껍질", "Coconut Husk", null, {"price":50}],   // GMS95 · Chlorotrap
  [4000466, "레밥", "Rebab", null, {"price":55}],   // GMS95
  [4000467, "노란색 가발", "Yellow Wig", null, {"price":60}],   // GMS95 · Dark Fission
  [4000468, "누군가의 타이어", "Somebody's Tire", null, {"price":65}],   // GMS95 · Oly Oly
  [4000469, "스카프", "Scarf", null, {"price":70}],   // GMS95
  [4000470, "긴 모자", "Tall Hat", null, {"price":70}],   // GMS95
  [4000471, "로데오의 주인", "Rodeo's Master", null, {"price":75}],   // GMS95 · Rodeo
  [4000472, "챠머의 플루트", "Charmer's Flute", null, {"price":80}],   // GMS95 · Charmer
  [4000473, "찌그러진 나무통", "Dented Barrel", null, {"price":90}],   // GMS95
  [4000474, "럭키 햇", "Lucky Hat", null, {"price":100}],   // GMS95 · Froscola
  [4000475, "럭키 버스 티켓", "Lucky Bus Ticket", null, {"price":110}],   // GMS95
  [4000476, "장난감 비행기", "Toy Plane", null, {"price":115}],   // GMS95
  [4000477, "바이킹 헬멧", "Viking Helmet", null, {"price":120}],   // GMS95
  [4000478, "나무 포니테일", "Wooden Pony Tail", null, {"price":130}],   // GMS95 · Gallopera
  [1052076, "블랙 로타네브", "Blue Czar", 108, {"reqLevel":108,"reqINT":325,"incPDD":92,"incMDD":46,"incMMP":50,"incINT":8,"incLUK":4,"tuc":10,"price":32000,"reqJob":2}],   // KMS389
  [1072369, "물컹물컹한 신발", "Squishy Shoes", 20, {"reqLevel":20,"incPDD":10,"incMDD":5,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":3,"tuc":5,"reqJob":0}],   // KMS389
  [1082192, "브라운 쥬얼드", "Brown Jeweled", 35, {"reqLevel":35,"incPDD":12,"tuc":5,"price":7500,"reqJob":16}],   // KMS389
  [1082283, "튼튼한 기계 장갑", "Strong Machine Gloves", 90, {"reqLevel":90,"incPDD":30,"incMDD":30,"tuc":5,"price":27000,"reqJob":0}],   // KMS389
  [1092050, "칸자르", "Khanjar", 80, {"reqLevel":80,"reqSTR":60,"reqDEX":120,"incPAD":7,"incPDD":3,"incMDD":1,"incLUK":1,"tuc":7,"price":100000,"reqJob":8}],   // GMS95
  [1092061, "크로스하이더", "Crossheider", 100, {"reqLevel":100,"reqSTR":310,"incPDD":80,"incMDD":30,"incSTR":5,"tuc":7,"price":1100000,"reqJob":1}],   // GMS95
  [1122014, "부보안관 은뱃지", "Silver Deputy Star", 50, {"reqLevel":50,"incPDD":35,"incMDD":35,"incMHP":100,"incMMP":100,"incSTR":5,"incDEX":5,"incINT":5,"incLUK":5,"tuc":3,"price":150000,"reqJob":0}],   // GMS95
  [1122059, "나리케인의 징표", "Mark of Naricain", 110, {"reqLevel":110,"incPAD":10,"incMAD":10,"incMHP":300,"incMMP":300,"incSTR":5,"incDEX":5,"incINT":5,"incLUK":5,"incACC":15,"incSpeed":5,"incJump":5,"price":1,"reqJob":0}],   // GMS95
  // [2026-10-08] 허리띠 5종 — 113 벨트 대역(_ITEM_SLOT_NAMES 113). maplestory.io 미수록이라 수기. 전 직업 · 업횟 3 · 메랜 실측값
  [1132000, "흰색 허리띠", "White Belt", 25, {"reqLevel":25,"incPDD":10,"incMDD":10,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incEVA":3,"tuc":3,"reqJob":0}],
  [1132001, "노란색 허리띠", "Yellow Belt", 35, {"reqLevel":35,"incPDD":20,"incMDD":20,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"incEVA":6,"tuc":3,"reqJob":0}],
  [1132002, "파란색 허리띠", "Blue Belt", 45, {"reqLevel":45,"incPDD":30,"incMDD":30,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incEVA":9,"tuc":3,"reqJob":0}],
  [1132003, "빨간색 허리띠", "Red Belt", 60, {"reqLevel":60,"incPDD":40,"incMDD":40,"incSTR":4,"incDEX":4,"incINT":4,"incLUK":4,"incEVA":12,"tuc":3,"reqJob":0}],
  [1132004, "검은색 허리띠", "Black Belt", 75, {"reqLevel":75,"incPAD":1,"incMAD":4,"incPDD":50,"incMDD":50,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incEVA":15,"tuc":3,"reqJob":0}],
  [1142002, "퀘스트 매니아 훈장", "Quest Mania", 0, {"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incEVA":10,"incJump":10,"reqJob":0}],   // KMS389
  [1302068, "오닉스 블레이드", "", 45, {"reqLevel":45,"reqSTR":145,"incPAD":67,"attackSpeed":5,"tuc":7,"price":100000,"reqJob":1}],   // GMS95
  [1322062, "해골분쇄자", "Crushed Skull", 120, {"reqLevel":120,"reqSTR":300,"incPAD":115,"incACC":12,"attackSpeed":6,"tuc":7,"price":1500000,"reqJob":1}],   // GMS95
  [1332023, "용천권", "Dragon's Tail", 80, {"reqLevel":80,"reqLUK":210,"incPAD":85,"attackSpeed":4,"tuc":7,"price":34000,"reqJob":8}],   // KMS389
  [1332077, "레이븐즈 비크", "Raven's Beak", 80, {"reqLevel":80,"reqSTR":60,"reqDEX":120,"incPAD":85,"incLUK":2,"attackSpeed":5,"tuc":7,"price":1,"reqJob":8}],   // GMS95
  [1332078, "밤의 레이븐즈 비크", "Night Raven's Beak", 90, {"reqLevel":90,"reqDEX":130,"reqLUK":230,"incPAD":92,"incLUK":2,"attackSpeed":5,"tuc":7,"price":1,"reqJob":8}],   // GMS95
  [1332079, "여명의 레이븐즈 비크", "Dawn Raven's Beak", 90, {"reqLevel":90,"reqSTR":60,"reqDEX":130,"incPAD":95,"incLUK":4,"attackSpeed":5,"tuc":7,"price":1,"reqJob":8}],   // GMS95
  [1332080, "황혼의 레이븐즈 비크", "Dusk Raven's Beak", 80, {"reqLevel":80,"reqSTR":60,"reqDEX":120,"incPAD":85,"incLUK":3,"incEVA":7,"attackSpeed":5,"tuc":7,"price":1,"reqJob":8}],   // GMS95
  [1382045, "파이어 스태프", "Fire Staff", 103, {"reqLevel":103,"reqLUK":105,"incPAD":72,"incMAD":118,"incINT":1,"incLUK":1,"attackSpeed":4,"tuc":7,"price":68000,"reqJob":2}],   // GMS95
  [1382046, "포이즌 스태프", "Fire Staff", 103, {"reqLevel":103,"reqLUK":105,"incPAD":72,"incMAD":118,"incINT":2,"attackSpeed":4,"tuc":7,"price":68000,"reqJob":2}],   // GMS95
  [1382047, "아이스 스태프", "Ice Staff", 103, {"reqLevel":103,"reqLUK":105,"incPAD":72,"incMAD":118,"incINT":1,"incLUK":1,"attackSpeed":4,"tuc":7,"price":68000,"reqJob":2}],   // GMS95
  [1382048, "라이트닝 스태프", "Lighting Staff", 103, {"reqLevel":103,"reqLUK":105,"incPAD":72,"incMAD":118,"incLUK":2,"attackSpeed":4,"tuc":7,"price":68000,"reqJob":2}],   // GMS95
  [1382060, "크림슨 아르카논", "Crimson Arcanon Staff", 100, {"reqLevel":100,"reqINT":303,"reqLUK":98,"incPAD":72,"incMAD":117,"incINT":4,"attackSpeed":6,"tuc":7,"price":1200000,"reqJob":2}],   // GMS95
  [1402000, "양손검", "Two-handed Sword", 20, {"reqLevel":20,"reqSTR":70,"incPAD":40,"attackSpeed":6,"tuc":7,"price":1000,"reqJob":1}],   // KMS389
  [1402006, "하이랜더", "Lionheart", 35, {"reqLevel":35,"reqSTR":115,"incPAD":55,"attackSpeed":4,"tuc":7,"price":16000,"reqJob":1}],   // KMS389
  [1402007, "쟈드", "Zard", 40, {"reqLevel":40,"reqSTR":130,"incPAD":60,"attackSpeed":6,"tuc":7,"price":21000,"reqJob":1}],   // KMS389
  [1402008, "클러디", "Broadsword", 25, {"reqLevel":25,"reqSTR":85,"incPAD":45,"attackSpeed":6,"tuc":7,"price":1800,"reqJob":1}],   // KMS389
  [1402029, "금쇄봉", "Aluminum Bat", 45, {"reqLevel":45,"incPAD":65,"incACC":8,"attackSpeed":6,"tuc":7,"price":1,"reqJob":0}],   // GMS95
  [1402048, "레이븐즈 윙", "Raven's Wing", 80, {"reqLevel":80,"reqSTR":250,"incPAD":90,"incSTR":2,"attackSpeed":6,"tuc":7,"price":1,"reqJob":1}],   // GMS95
  [1402049, "밤의 레이븐즈 윙", "Night Raven's Wing", 90, {"reqLevel":90,"reqSTR":265,"reqDEX":95,"incPAD":96,"incSTR":2,"attackSpeed":5,"tuc":7,"price":1,"reqJob":1}],   // GMS95
  [1402050, "여명의 레이븐즈 윙", "Dawn Raven's Wing", 90, {"reqLevel":90,"reqSTR":280,"incPAD":99,"incSTR":4,"attackSpeed":6,"tuc":7,"price":1,"reqJob":1}],   // GMS95
  [1402051, "황혼의 레이븐즈 윙", "Dusk Raven's Wing", 80, {"reqLevel":80,"reqSTR":250,"incPAD":90,"incSTR":3,"incACC":20,"attackSpeed":6,"tuc":7,"price":1,"reqJob":1}],   // GMS95
  [1422031, "파란색 물개 쿠션", "Blue Seal Cushion", 105, {"reqLevel":105,"reqSTR":290,"incPAD":102,"incSTR":5,"incACC":1,"attackSpeed":7,"tuc":7,"price":1500,"reqJob":1}],   // GMS95
  [1432056, "스톰시어 스피어", "Stormshear", 100, {"reqLevel":100,"reqSTR":310,"incPAD":102,"incSTR":5,"attackSpeed":7,"tuc":7,"price":1100000,"reqJob":1}],   // GMS95
  [1442017, "블러드 스노우보드", "Blood Snowboard", 60, {"reqLevel":60,"incPAD":78,"attackSpeed":6,"tuc":7,"price":1,"reqJob":0}],   // KMS389
  [1442068, "크림슨 아크글레이브", "Crimson Arcglaive Polearm", 100, {"reqLevel":100,"reqSTR":300,"reqDEX":80,"incPAD":102,"incMAD":89,"incSTR":2,"incSpeed":5,"attackSpeed":6,"tuc":7,"price":1200000,"reqJob":0}],   // GMS95
  [1452060, "크림슨 아크랜서", "Crimson Arclancer Bow", 100, {"reqLevel":100,"reqSTR":115,"reqDEX":255,"incPAD":95,"incDEX":2,"incSpeed":5,"attackSpeed":5,"tuc":7,"price":1100000,"reqJob":4}],   // GMS95
  [1462052, "레이븐즈 아이", "Raven's Eye", 80, {"reqLevel":80,"reqSTR":80,"reqDEX":240,"incPAD":90,"incDEX":2,"attackSpeed":6,"tuc":7,"price":1,"reqJob":4}],   // GMS95
  [1462053, "밤의 레이븐즈 아이", "Night Raven's Eye", 90, {"reqLevel":90,"reqSTR":70,"reqDEX":280,"incPAD":90,"incDEX":4,"attackSpeed":5,"tuc":7,"price":1,"reqJob":4}],   // GMS95
  [1462054, "여명의 레이븐즈 아이", "Dawn Raven's Eye", 90, {"reqLevel":90,"reqSTR":90,"reqDEX":255,"incPAD":95,"incDEX":4,"attackSpeed":6,"tuc":7,"price":1,"reqJob":4}],   // GMS95
  [1462055, "황혼의 레이븐즈 아이", "Dusk Raven's Eye", 80, {"reqLevel":80,"reqSTR":80,"reqDEX":245,"incPAD":90,"incMHP":50,"incDEX":2,"attackSpeed":6,"tuc":7,"price":1,"reqJob":4}],   // GMS95
  [1472072, "레이븐즈 클로", "Raven's Claw", 80, {"reqLevel":80,"reqDEX":120,"reqLUK":230,"incPAD":38,"incPDD":5,"incLUK":3,"incEVA":7,"attackSpeed":5,"tuc":7,"price":1,"reqJob":8}],   // GMS95
  [1472073, "밤의 레이븐즈 클로", "Night Raven's Claw", 90, {"reqLevel":90,"reqLUK":300,"incPAD":40,"incPDD":5,"incLUK":2,"attackSpeed":3,"tuc":7,"price":1,"reqJob":8}],   // GMS95
  [1472074, "여명의 레이븐즈 클로", "Dawn Raven's Claw", 90, {"reqLevel":90,"reqDEX":130,"reqLUK":260,"incPAD":45,"incPDD":5,"incLUK":2,"attackSpeed":4,"tuc":7,"price":1,"reqJob":8}],   // GMS95
  [1472075, "황혼의 레이븐즈 클로", "Dusk Raven's Claw", 80, {"reqLevel":80,"reqDEX":120,"reqLUK":230,"incPAD":38,"incPDD":5,"incLUK":2,"attackSpeed":4,"tuc":7,"price":1,"reqJob":8}],   // GMS95
  [1482008, "세라핌즈", "Seraphim", 60, {"reqLevel":60,"incPAD":58,"attackSpeed":5,"tuc":7,"price":27000,"reqJob":16}],   // KMS389
  [1002776, "타임리스 휀넬", "Timeless Fennel", 120, {"reqLevel":120,"reqSTR":330,"incPDD":120,"incSTR":7,"tuc":7,"price":35000,"reqJob":1}],   // KMS389
  [1002777, "타임리스 코럴", "Timeless Coral", 120, {"reqLevel":120,"reqINT":368,"incPDD":60,"incMDD":90,"incMMP":25,"incINT":7,"incLUK":5,"tuc":7,"price":20000,"reqJob":2}],   // KMS389
  [1002778, "타임리스 라피드", "Timeless Rapido", 120, {"reqLevel":120,"reqDEX":370,"incPDD":75,"incMHP":30,"incSTR":3,"incDEX":7,"tuc":7,"price":20000,"reqJob":4}],   // KMS389
  [1002779, "타임리스 차이브", "Timeless Chive", 120, {"reqLevel":120,"reqLUK":300,"incPDD":75,"incMHP":30,"incDEX":4,"incLUK":6,"tuc":7,"price":22000,"reqJob":8}],   // KMS389
  [1002790, "리버스 휀넬", "Reverse Fennel", 120, {"reqLevel":120,"reqSTR":330,"incPDD":120,"incSTR":6,"tuc":7,"price":35000,"reqJob":1}],   // KMS389
  [1002791, "리버스 코럴", "Reverse Coral", 120, {"reqLevel":120,"reqINT":368,"incPDD":60,"incMDD":90,"incMMP":25,"incINT":6,"incLUK":5,"tuc":7,"price":20000,"reqJob":2}],   // KMS389
  [1002792, "리버스 라피드", "Reverse Rapido", 120, {"reqLevel":120,"reqDEX":370,"incPDD":75,"incMHP":30,"incSTR":3,"incDEX":6,"tuc":7,"price":20000,"reqJob":4}],   // KMS389
  [1002793, "리버스 차이브", "Reverse Chive", 120, {"reqLevel":120,"reqLUK":300,"incPDD":75,"incMHP":30,"incDEX":4,"incLUK":5,"tuc":7,"price":22000,"reqJob":8}],   // KMS389
  [1002794, "리버스 콘라드 헨켈", "Reverse Conrad Henkel", 120, {}],   // 한글명 확정(2026-07-30) — 넥슨 공지·나무위키 교차확인. 스탯 {} 는 파이프라인 구멍(별건)
  [1012200, "리버스 듀얼블레이드 마스크", "Reverse Dual Blade Mask", 100, {"reqLevel":100,"incPAD":2,"incMAD":2,"incPDD":20,"incMDD":20,"incMHP":100,"incMMP":100,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"tuc":5,"reqJob":8}],   // 한글명 추정(2026-07-30) — 국내 표기 출처 없음. 직역. 2.0 듀블 오픈 시 인게임 확인 후 정정
  [1052155, "타임리스 타라곤", "Timeless Taragon", 120, {"reqLevel":120,"reqSTR":370,"incPDD":196,"incSTR":9,"incDEX":7,"incACC":3,"tuc":10,"price":41000,"reqJob":1}],   // KMS389
  [1052156, "타임리스 미스트 블루", "Timeless Myst Blue", 118, {"reqLevel":118,"reqINT":355,"incPDD":100,"incMDD":50,"incMMP":50,"incINT":9,"incLUK":4,"tuc":10,"price":37000,"reqJob":2}],   // KMS389
  [1052157, "타임리스 에버뉴", "Timeless Evernew", 120, {"reqLevel":120,"reqDEX":370,"incPDD":125,"incSTR":6,"incDEX":9,"incEVA":3,"tuc":10,"price":39000,"reqJob":4}],   // KMS389
  [1052158, "타임리스 프린지드", "Timeless Prinsid", 120, {"reqLevel":120,"reqLUK":300,"incPDD":125,"incDEX":5,"incLUK":8,"incEVA":4,"tuc":10,"price":39000,"reqJob":8}],   // KMS389
  [1052159, "타임리스 부르군트", "Timeless Burgunt", 120, {"reqLevel":120,"incPDD":125,"incMHP":30,"incSTR":8,"incDEX":8,"tuc":10,"price":39000,"reqJob":16}],   // KMS389
  [1052160, "리버스 타라곤", "Reverse Taragon", 120, {"reqLevel":120,"reqSTR":370,"incPDD":196,"incSTR":8,"incDEX":7,"incACC":3,"tuc":10,"price":41000,"reqJob":1}],   // KMS389
  [1052161, "리버스 미스트 블루", "Reverse Myst Blue", 118, {"reqLevel":118,"reqINT":355,"incPDD":100,"incMDD":50,"incMMP":50,"incINT":8,"incLUK":4,"tuc":10,"price":37000,"reqJob":2}],   // KMS389
  [1052162, "리버스 에버뉴", "Reverse Evernew", 120, {"reqLevel":120,"reqDEX":370,"incPDD":125,"incSTR":6,"incDEX":8,"incEVA":3,"tuc":10,"price":39000,"reqJob":4}],   // KMS389
  [1052163, "리버스 프린지드", "Reverse Prinsid", 120, {"reqLevel":120,"reqLUK":300,"incPDD":125,"incDEX":5,"incLUK":7,"incEVA":4,"tuc":10,"price":39000,"reqJob":8}],   // KMS389
  [1052164, "리버스 부르군트", "Reverse Burgunt", 120, {"reqLevel":120,"incPDD":125,"incMHP":30,"incSTR":7,"incDEX":7,"tuc":10,"price":39000,"reqJob":16}],   // KMS389
  [1072355, "타임리스 그라베", "Timeless Grabbe", 120, {"reqLevel":120,"reqSTR":390,"incPDD":84,"incSTR":6,"incDEX":3,"incACC":1,"tuc":5,"price":27000,"reqJob":1}],   // KMS389
  [1072356, "타임리스 카바티나", "Timeless Cabatina", 120, {"reqLevel":120,"reqINT":368,"incMAD":1,"incPDD":47,"incMDD":23,"incINT":5,"incLUK":4,"tuc":5,"price":21000,"reqJob":2}],   // KMS389
  [1072357, "타임리스 론타노", "Timeless Rontano", 120, {"reqLevel":120,"reqDEX":370,"incPDD":70,"incSTR":3,"incDEX":6,"incEVA":1,"tuc":5,"price":23000,"reqJob":4}],   // KMS389
  [1072358, "타임리스 문스티드", "Timeless Moonsteed", 120, {"reqLevel":120,"reqLUK":300,"incPDD":70,"incDEX":4,"incLUK":5,"incEVA":1,"tuc":5,"price":25000,"reqJob":8}],   // KMS389
  [1072359, "타임리스 파라온", "Timeless Faraon", 120, {"reqLevel":120,"incPDD":70,"incSTR":5,"incDEX":5,"incEVA":1,"tuc":5,"price":23000,"reqJob":16}],   // KMS389
  [1072361, "리버스 그라베", "Reverse Grabbe", 120, {"reqLevel":120,"reqSTR":390,"incPDD":84,"incSTR":5,"incDEX":3,"incACC":1,"tuc":5,"price":27000,"reqJob":1}],   // KMS389
  [1072362, "리버스 카바티나", "Reverse Cabatina", 120, {"reqLevel":120,"reqINT":368,"incMAD":1,"incPDD":47,"incMDD":23,"incINT":4,"incLUK":4,"tuc":5,"price":21000,"reqJob":2}],   // KMS389
  [1072363, "리버스 론타노", "Reverse Rontano", 120, {"reqLevel":120,"reqDEX":370,"incPDD":70,"incSTR":3,"incDEX":5,"incEVA":1,"tuc":5,"price":23000,"reqJob":4}],   // KMS389
  [1072364, "리버스 문스티드", "Reverse Moonsteed", 120, {"reqLevel":120,"reqLUK":300,"incPDD":70,"incDEX":4,"incLUK":4,"incEVA":1,"tuc":5,"price":25000,"reqJob":8}],   // KMS389
  [1072365, "리버스 파라온", "Reverse Faraon", 120, {"reqLevel":120,"incPDD":70,"incSTR":4,"incDEX":4,"incEVA":1,"tuc":5,"price":23000,"reqJob":16}],   // KMS389
  [1082218, "드래곤 건틀렛", "Dragon Gauntlet", 70, {"reqLevel":70,"reqSTR":240,"incPDD":29,"incSTR":4,"incACC":1,"tuc":5,"price":170000,"reqJob":1}],   // 한글명 추정(2026-07-30) — 국내 표기 출처 없음. 직역. 인게임 확인 후 정정
  [1082234, "타임리스 베르가못", "Timeless Bergamot", 120, {"reqLevel":120,"reqSTR":390,"incPDD":51,"incMMP":25,"incSTR":7,"incDEX":4,"tuc":5,"price":36000,"reqJob":1}],   // KMS389
  [1082235, "타임리스 헤르모사", "Timeless Hermosa", 120, {"reqLevel":120,"reqINT":368,"incPDD":50,"incMDD":17,"incMMP":15,"incINT":6,"incLUK":6,"tuc":5,"price":36000,"reqJob":2}],   // KMS389
  [1082236, "타임리스 프레스토", "Timeless Presto", 120, {"reqLevel":120,"reqDEX":340,"incPDD":48,"incMMP":30,"incSTR":5,"incDEX":7,"tuc":5,"price":36000,"reqJob":4}],   // KMS389
  [1082237, "타임리스 루바브", "Timeless Lubav", 120, {"reqLevel":120,"reqLUK":300,"incPDD":46,"incMMP":30,"incDEX":6,"incLUK":7,"tuc":5,"price":36000,"reqJob":8}],   // KMS389
  [1082238, "타임리스 차알스톤", "Timeless Charlston", 120, {"reqLevel":120,"incPDD":48,"incMHP":20,"incSTR":6,"incDEX":6,"tuc":5,"price":37000,"reqJob":16}],   // KMS389
  [1082239, "리버스 베르가못", "Reverse Bergamot", 120, {"reqLevel":120,"reqSTR":390,"incPDD":51,"incMMP":25,"incSTR":6,"incDEX":4,"tuc":5,"price":36000,"reqJob":1}],   // KMS389
  [1082240, "리버스 헤르모사", "Reverse Hermosa", 120, {"reqLevel":120,"reqINT":368,"incPDD":50,"incMDD":17,"incMMP":15,"incINT":5,"incLUK":5,"tuc":5,"price":36000,"reqJob":2}],   // KMS389
  [1082241, "리버스 프레스토", "Reverse Presto", 120, {"reqLevel":120,"reqDEX":340,"incPDD":48,"incMMP":30,"incSTR":5,"incDEX":6,"tuc":5,"price":36000,"reqJob":4}],   // KMS389
  [1082242, "리버스 루바브", "Reverse Lubav", 120, {"reqLevel":120,"reqLUK":300,"incPDD":46,"incMMP":30,"incDEX":6,"incLUK":6,"tuc":5,"price":36000,"reqJob":8}],   // KMS389
  [1082243, "리버스 차알스톤", "Reverse Charlston", 120, {"reqLevel":120,"incPDD":48,"incMHP":20,"incSTR":5,"incDEX":5,"tuc":5,"price":37000,"reqJob":16}],   // KMS389
  [1092049, "드래곤 칸쟈르", "Dragon Khanjar", 120, {"reqLevel":120,"reqSTR":75,"reqDEX":150,"incPAD":15,"incPDD":5,"incMDD":2,"incLUK":2,"tuc":7,"price":300000,"reqJob":8}],   // 한글명 추정(2026-07-30) — 국내 표기 출처 없음. 직역. 인게임 확인 후 정정 · [2026-12-09 아이템 DB 1차 · 메랜 정정] 「드래곤 칸자르」 → 게임 첨부 이름 「드래곤 칸쟈르」(9건 · 단검 1332049 는 게임에서도 「드래곤 칸자르」 1건 — 이름이 갈려 검색 하나에 하나) · 전수조사 §5 B
  [1092057, "타임리스 프렐류드", "Timeless Prelude", 120, {"reqLevel":120,"reqINT":368,"incPDD":60,"incMDD":110,"incINT":5,"tuc":7,"price":38000,"reqJob":2}],   // KMS389
  [1092058, "타임리스 카이트 실드", "Timeless Kite Shield", 120, {"reqLevel":120,"reqSTR":370,"incPDD":100,"incMDD":35,"incSTR":7,"incDEX":5,"incEVA":5,"tuc":7,"price":38000,"reqJob":1}],   // KMS389
  [1092059, "타임리스 리스트", "Timeless List", 120, {"reqLevel":120,"reqLUK":300,"incPDD":84,"incLUK":5,"tuc":7,"price":38000,"reqJob":8}],   // KMS389
  [1092060, "블루 드래곤 실드", "Blue Dragon Shield", 110, {"reqLevel":110,"reqSTR":340,"incPDD":78,"incMDD":30,"incSTR":7,"incDEX":4,"incEVA":5,"tuc":7,"price":33000,"reqJob":1}],   // KMS389
  [1102172, "타임리스 문라이트", "Timeless Moonlight", 120, {"reqLevel":120,"incPDD":55,"incMDD":60,"tuc":5,"price":54000,"reqJob":0}],   // KMS389
  [1102205, "크림슨하트 망토", "Crimsonheart Cloak", 90, {"reqLevel":90,"incPDD":35,"incMDD":40,"incSTR":4,"incDEX":4,"incINT":4,"incLUK":4,"tuc":8,"reqJob":0}],   // 한글명 추정(2026-07-30) — 국내 표기 출처 없음. 직역. 인게임 확인 후 정정
  [1122012, "타임리스 펜던트", "Timeless Pendant", 140, {"reqLevel":140,"incPDD":126,"incMDD":126,"incSTR":9,"incDEX":9,"incINT":9,"incLUK":9,"incEVA":28,"tuc":3,"price":43000,"reqJob":0}],   // KMS389
  [1122080, "드래곤 로드 목걸이", "Dragon Lord Necklace", 120, {"reqLevel":120,"incSTR":4,"incDEX":4,"incINT":4,"incLUK":4,"tuc":1,"price":300000,"reqJob":0}],   // 한글명 추정(2026-07-30) — 국내 표기 출처 없음. 직역. 인게임 확인 후 정정
  [1142156, "드래곤 마스터", "Dragon Master ", 60, {"reqLevel":60,"incMHP":160,"incMMP":160,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"reqJob":0}],   // KMS389
  [1142157, "드래곤 마스터", "Dragon Master ", 100, {"reqLevel":100,"incMHP":200,"incMMP":200,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"reqJob":0}],   // KMS389
  [1212012, "리버스 데드엔드", "", 120, {"reqLevel":120,"reqINT":355,"incPAD":81,"incMAD":133,"attackSpeed":6,"tuc":7,"price":54000,"reqJob":2}],   // KMS389
  [1222012, "리버스 퍼플드래곤", "", 120, {"reqLevel":120,"incPAD":82,"attackSpeed":5,"tuc":7,"price":58000,"reqJob":16}],   // KMS389
  [1232012, "리버스 그림시커", "", 120, {"reqLevel":120,"reqSTR":370,"incPAD":110,"attackSpeed":6,"tuc":7,"price":67000,"reqJob":1}],   // KMS389
  [1242012, "리버스 샤프트헤드", "", 120, {"reqLevel":120,"incPAD":82,"attackSpeed":5,"tuc":7,"price":58000,"reqJob":24}],   // KMS389
  [1302086, "리버스 엑서큐서너스", "Reverse Executioners", 120, {"reqLevel":120,"reqSTR":340,"incPAD":108,"attackSpeed":5,"tuc":7,"price":70000,"reqJob":1}],   // KMS389
  [1312038, "리버스 버디슈", "Reverse Bardiche", 120, {"reqLevel":120,"reqSTR":350,"incPAD":108,"attackSpeed":6,"tuc":7,"price":60000,"reqJob":1}],   // KMS389
  [1322061, "리버스 알라르간도", "Reverse Allargando", 120, {"reqLevel":120,"reqSTR":290,"incPAD":108,"attackSpeed":6,"tuc":7,"price":52000,"reqJob":1}],   // KMS389
  [1332037, "용천권", "Dragon's Tail", 70, {"reqLevel":70,"reqLUK":190,"incPAD":95,"incLUK":2,"incACC":5,"attackSpeed":4,"tuc":7,"price":34000,"reqJob":8}],   // KMS389
  [1332042, "용천권", "Dragon's Tail", 70, {"reqLevel":70,"reqLUK":190,"incPAD":95,"incLUK":2,"incACC":5,"attackSpeed":4,"tuc":5,"price":34000,"reqJob":8}],   // KMS389
  [1332047, "용천권", "Dragon's Tail", 70, {"reqLevel":70,"reqLUK":190,"incPAD":85,"attackSpeed":4,"tuc":7,"price":34000,"reqJob":8}],   // KMS389
  [1332073, "타임리스 페스카즈", "Timeless Pescas", 120, {"reqLevel":120,"incPAD":107,"attackSpeed":4,"tuc":7,"price":53000,"reqJob":9}],   // KMS389
  [1332074, "타임리스 킬릭", "Timeless Killic", 120, {"reqLevel":120,"reqLUK":290,"incPAD":105,"attackSpeed":4,"tuc":7,"price":53000,"reqJob":8}],   // KMS389
  [1332075, "리버스 페스카즈", "Reverse Pescas", 120, {"reqLevel":120,"incPAD":105,"attackSpeed":4,"tuc":7,"price":53000,"reqJob":9}],   // KMS389
  [1332076, "리버스 킬릭", "Reverse Killic", 120, {"reqLevel":120,"reqLUK":290,"incPAD":103,"attackSpeed":4,"tuc":7,"price":53000,"reqJob":8}],   // KMS389
  [1332085, "발록의 용천권", "Dragon's Tail of Balrog ", 80, {"reqLevel":80,"reqLUK":210,"incPAD":85,"attackSpeed":4,"tuc":8,"price":34000,"reqJob":8}],   // KMS389
  [1342006, "용화도", "Blazing Dragon Katara", 80, {"reqLevel":80,"reqLUK":210,"incPAD":47,"incMHP":310,"attackSpeed":3,"tuc":7,"price":34000,"reqJob":8}],   // KMS389
  [1342009, "용연도", "Dragon Katara", 105, {"reqLevel":105,"reqLUK":260,"incPAD":53,"attackSpeed":3,"tuc":7,"price":45000,"reqJob":8}],   // KMS389
  [1342011, "타임리스 코션", "Timeless Katara", 120, {"reqLevel":120,"reqLUK":290,"incPAD":58,"attackSpeed":3,"tuc":7,"price":53000,"reqJob":8}],   // KMS389
  [1342012, "리버스 코션", "Reverse Katara", 120, {"reqLevel":120,"reqLUK":290,"incPAD":57,"attackSpeed":3,"tuc":7,"price":53000,"reqJob":8}],   // KMS389
  [1342019, "발록의 용화도", "Balrog Blazing Dragon Katara", 80, {"reqLevel":80,"reqLUK":210,"incPAD":52,"incMHP":310,"attackSpeed":3,"tuc":8,"price":34000,"reqJob":8}],   // KMS389
  [1362017, "리버스 페르소나", "", 120, {"reqLevel":120,"reqLUK":360,"incPAD":108,"attackSpeed":5,"tuc":7,"price":70000,"reqJob":8}],   // KMS389
  [1372044, "타임리스 엔릴 티어", "Timeless Enreal Tear", 118, {"reqLevel":118,"reqINT":355,"incPAD":82,"incMAD":138,"attackSpeed":6,"tuc":7,"price":54000,"reqJob":2}],   // KMS389
  [1372045, "리버스 엔릴 티어", "Reverse Enreal Tear", 118, {"reqLevel":118,"reqINT":355,"incPAD":81,"incMAD":133,"attackSpeed":6,"tuc":7,"price":54000,"reqJob":2}],   // KMS389
  [1382057, "타임리스 에아스 핸드", "Timeless Aeas Hand", 120, {"reqLevel":120,"reqINT":363,"incPAD":88,"incMAD":140,"attackSpeed":8,"tuc":7,"price":55000,"reqJob":2}],   // KMS389
  [1382059, "리버스 에아스 핸드", "Reverse Aeas Hand", 120, {"reqLevel":120,"reqINT":363,"incPAD":86,"incMAD":135,"attackSpeed":8,"tuc":7,"price":55000,"reqJob":2}],   // KMS389
  [1402047, "리버스 니플하임", "Reverse Nibleheim", 120, {"reqLevel":120,"reqSTR":370,"incPAD":110,"attackSpeed":6,"tuc":7,"price":67000,"reqJob":1}],   // KMS389
  [1402286, "블래스트 리버스 니플하임", "", 120, {"reqLevel":120,"reqSTR":370,"incPAD":110,"attackSpeed":6,"tuc":7,"price":67000,"reqJob":1}],   // KMS389
  [1412034, "리버스 타바르진", "Reverse Tabarzin", 120, {"reqLevel":120,"reqSTR":370,"incPAD":112,"attackSpeed":6,"tuc":7,"price":67000,"reqJob":1}],   // KMS389
  [1422038, "리버스 벨로체", "Reverse Bellocce", 120, {"reqLevel":120,"reqSTR":370,"incPAD":112,"attackSpeed":7,"tuc":7,"price":58000,"reqJob":1}],   // KMS389
  [1432047, "타임리스 알슈피스", "Timeless Alchupiz", 120, {"reqLevel":120,"reqSTR":370,"incPAD":114,"attackSpeed":6,"tuc":7,"price":59000,"reqJob":1}],   // KMS389
  [1432049, "리버스 알슈피스", "Reverse Alchupiz", 120, {"reqLevel":120,"reqSTR":370,"incPAD":112,"attackSpeed":6,"tuc":7,"price":59000,"reqJob":1}],   // KMS389
  [1442033, "황룡도", "The Gold Dragon", 60, {"reqLevel":60,"reqSTR":190,"incPAD":97,"incSTR":5,"attackSpeed":8,"tuc":7,"price":33000,"reqJob":1}],   // KMS389
  [1442037, "황룡도", "The Gold Dragon", 60, {"reqLevel":60,"reqSTR":190,"incPAD":97,"incSTR":5,"attackSpeed":8,"tuc":5,"price":33000,"reqJob":1}],   // KMS389
  [1442042, "황룡도", "The Gold Dragon", 60, {"reqLevel":60,"reqSTR":190,"incPAD":87,"attackSpeed":8,"tuc":7,"price":33000,"reqJob":1}],   // KMS389
  [1442063, "타임리스 디에스이라에", "Timeless Diesra", 120, {"reqLevel":120,"reqSTR":370,"incPAD":114,"attackSpeed":8,"tuc":7,"price":64000,"reqJob":1}],   // KMS389
  [1442067, "리버스 디에스이라에", "Reverse Diesra", 120, {"reqLevel":120,"reqSTR":370,"incPAD":112,"attackSpeed":8,"tuc":7,"price":64000,"reqJob":1}],   // KMS389
  [1452057, "타임리스 엔가우", "Timeless Engaw", 120, {"reqLevel":120,"reqDEX":305,"incPAD":107,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":58000,"reqJob":4}],   // KMS389
  [1452059, "리버스 엔가우", "Reverse Engaw", 120, {"reqLevel":120,"reqDEX":305,"incPAD":105,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":58000,"reqJob":4}],   // KMS389
  [1462027, "다크 샬리트", "Dark Raven", 70, {"reqLevel":70,"reqDEX":210,"incPAD":98,"incDEX":2,"incACC":5,"incSpeed":10,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":4}],   // KMS389
  [1462032, "다크 샬리트", "Dark Raven", 70, {"reqLevel":70,"reqDEX":210,"incPAD":98,"incDEX":2,"incACC":5,"incSpeed":10,"attackSpeed":6,"tuc":5,"price":38000,"reqJob":4}],   // KMS389
  [1462037, "다크 샬리트", "Dark Raven", 70, {"reqLevel":70,"reqDEX":210,"incPAD":88,"incSpeed":10,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":4}],   // KMS389
  [1462050, "타임리스 블랙뷰티", "Timeless Black Beauty", 120, {"reqLevel":120,"reqDEX":330,"incPAD":110,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":58000,"reqJob":4}],   // KMS389
  [1462051, "리버스 블랙뷰티", "Reverse Black Beauty", 120, {"reqLevel":120,"reqDEX":330,"incPAD":108,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":58000,"reqJob":4}],   // KMS389
  [1462059, "발록의 마린 샬리트", "Balrog's Marine Raven ", 80, {"reqLevel":80,"reqDEX":240,"incPAD":88,"incACC":1,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":4}],   // KMS389
  [1462060, "발록의 파이어 샬리트", "Balrog's Fire Raven ", 80, {"reqLevel":80,"reqDEX":240,"incPAD":88,"incEVA":1,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":4}],   // KMS389
  [1462061, "발록의 골든 샬리트", "Balrog's Golden Raven ", 80, {"reqLevel":80,"reqDEX":240,"incPAD":88,"incJump":3,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":4}],   // KMS389
  [1462062, "발록의 다크 샬리트", "Balrog's Dark Raven", 80, {"reqLevel":80,"reqDEX":240,"incPAD":88,"incSpeed":10,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":4}],   // KMS389
  [1472068, "타임리스 람피온", "Timeless Lampion", 120, {"reqLevel":120,"reqLUK":350,"incPAD":56,"incLUK":8,"incEVA":8,"attackSpeed":4,"tuc":7,"price":65000,"reqJob":8}],   // KMS389
  [1472071, "리버스 람피온", "Reverse Lampion", 120, {"reqLevel":120,"reqDEX":160,"reqLUK":350,"incPAD":54,"incLUK":8,"incEVA":8,"attackSpeed":4,"tuc":7,"price":65000,"reqJob":8}],   // KMS389 · [2026-12-09 메랜 정정 · 아이템 DB 1차] reqDEX 0 → 160 — 사람이 연 화면이 받은 응답 itemMeta(attach 가지 fixtures/preview_reverse_lampion_p0.txt) · 전수조사 research/item-audit-20261208 §1
  [1482023, "타임리스 에퀴녹스", "Timeless Equinox", 120, {"reqLevel":120,"incPAD":84,"attackSpeed":5,"tuc":7,"price":58000,"reqJob":16}],   // KMS389
  [1482024, "리버스 에퀴녹스", "Reverse Equinox", 120, {"reqLevel":120,"incPAD":82,"attackSpeed":5,"tuc":7,"price":58000,"reqJob":16}],   // KMS389
  [1492023, "타임리스 블라인드니스", "Timeless Blindness", 120, {"reqLevel":120,"incPAD":84,"attackSpeed":5,"tuc":7,"price":59000,"reqJob":16}],   // KMS389
  [1492025, "리버스 블라인드니스", "Reverse Blindness", 120, {"reqLevel":120,"incPAD":82,"attackSpeed":5,"tuc":7,"price":59000,"reqJob":16}],   // KMS389
  [1522016, "리버스 피오니", "", 120, {"reqLevel":120,"reqDEX":305,"incPAD":105,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":58000,"reqJob":4}],   // KMS389
  [1532016, "리버스 셀베이션", "", 120, {"reqLevel":120,"incPAD":112,"incPDD":88,"attackSpeed":8,"tuc":7,"price":58000,"reqJob":16}],   // KMS389
  [1902041, "2단계 드래곤", "Stage 2 Dragon", 80, {"reqLevel":80,"reqJob":0}],   // KMS389
  [1902042, "3단계 드래곤", "Stage 3 Dragon ", 120, {"reqLevel":120,"reqJob":0}],   // KMS389
  [1942002, "리버스 마스크", "Reverse Mask", 120, {"reqLevel":120,"incPDD":20,"incMDD":30,"incINT":6,"tuc":3,"price":32000,"reqJob":2}],   // KMS389
  [1952002, "리버스 펜던트", "Reverse Pendant", 120, {"reqLevel":120,"incPDD":20,"incMDD":30,"incLUK":6,"tuc":3,"price":32000,"reqJob":2}],   // KMS389
  [1962002, "리버스 윙즈", "Reverse Wings", 120, {"reqLevel":120,"incPDD":20,"incMDD":30,"incSpeed":6,"tuc":3,"price":32000,"reqJob":2}],   // KMS389
  [1972002, "리버스 테일", "Reverse Tail", 120, {"reqLevel":120,"incPDD":20,"incMDD":30,"incJump":6,"tuc":3,"price":32000,"reqJob":2}],   // KMS389

  // ── 해적 무기(너클·건) 촉진제·주문서 — GMS/64 원천 실측 등록 (2026-07-28) ──
  // 로컬 ITEM_DB 부재는 원천 부재가 아니라 빌드 누락이었다: build_items_stats.py 는 ITEM_DB_INLINE 의
  // 기존 코드 목록에 스탯만 덧붙이는 스크립트라, 최초 목록에 없던 코드는 이후 빌드에서도 계속 빠진다.
  // 한글명은 기존 16종·주문서 파서 규칙(「<부위> <계열> 주문서 <확률>%」)을 따랐다. 계열은 '명중률'이 아니라 '명중치'(무기 표준).
  [4130016, "너클 제작의 촉진제", "Knuckler Production Stimulator", null, {"price":20000}],
  [4130017, "건 제작의 촉진제",  "Gun Production Stimulator",       null, {"price":20000}],
  // 메랜(빅뱅 이전) 확률 3종만 등록 — 원천의 30%/40%/70%는 이후 패치분이라 제외
  [2044800, "너클 공격력 주문서 100%", "Scroll for Knuckler for Attack 100%", null, {"incPAD":1,"price":1}],
  [2044801, "너클 공격력 주문서 60%",  "Scroll for Knuckler for Attack 60%",  null, {"incPAD":2,"incSTR":1,"price":1}],
  [2044802, "너클 공격력 주문서 10%",  "Scroll for Knuckler for ATT",         null, {"incPAD":5,"incSTR":3,"incPDD":1,"price":1}],
  [2044805, "너클 명중치 주문서 100%", "Scroll for Knuckle for Accuracy 100%", null, {"incACC":1,"price":1}],
  [2044807, "너클 명중치 주문서 60%",  "Scroll for Knuckle for Accuracy 60%",  null, {"incACC":3,"incPAD":1,"incDEX":2,"price":1}],
  [2044809, "너클 명중치 주문서 10%",  "Scroll for Knuckle for Accuracy 10%",  null, {"incACC":5,"incPAD":3,"incDEX":3,"price":1}],
  [2044900, "건 공격력 주문서 100%",   "Scroll for Gun for Attack 100%", null, {"incPAD":1,"price":1}],
  [2044901, "건 공격력 주문서 60%",    "Scroll for Gun for Attack 60%",  null, {"incPAD":2,"incACC":1,"price":1}],
  [2044902, "건 공격력 주문서 10%",    "Scroll for Gun for ATT",         null, {"incPAD":5,"incACC":3,"incDEX":1,"price":1}],

  // ── 카타라 주문서 — 너클·건과 같은 빌드 누락(2043300 단검 다음이 2043700 완드로 건너뜀) ──
  // 원천: GMS/95 Scroll for Katara (2026-07-29 실측 등록) — GMS/64 에는 부재(듀블 이전 버전)
  // 원천에 공격력 계열만 존재해 '명중치'는 없다. 수치 구성은 단검(2043300~2)과 동일 패턴(PAD/LUK/PDD).
  // 빅뱅 이후 확률 2043404(15%)는 메랜에 없어 제외. 2043403(65%)은 2026-10-31 아래 65% 묶음에 등록.
  [2043400, "카타라 공격력 주문서 100%", "Scroll for Katara for ATT 100%", null, {"incPAD":1,"price":1}],
  [2043401, "카타라 공격력 주문서 60%",  "Scroll for Katara for ATT 60%",  null, {"incPAD":2,"incLUK":1,"price":1}],
  [2043402, "카타라 공격력 주문서 10%",  "Scroll for Katara for ATT 10%",  null, {"incPAD":5,"incLUK":3,"incPDD":1,"price":1}],

  // ── [2026-10-31] 무기 공격력 · 마력 주문서 65% 17종 — 일반 무기 칸 X(app.js _ENH_CARDS · 2026-12-01 00시 KST 만료 _ENH65_UNTIL · 정찰 _dev/정찰/65주문서_20261031.md) ──
  // 메랜 3주년 카산드라 교환(60% 1장 + 3주년 주문서 조각 1 + 300,000 메소 · 사용자 게임 캡처). 메이플 무기는 3주년 전용 70% 만(app.js _ENH_CARDS_MAPLE · 65% 없음 · 2026-10-31 정정).
  // 원천: 성공률 · 스탯 = maplestory.io GMS/64 metaInfo(success 65) · 너클 · 건 · 카타라는 GMS/64 에 없어 GMS/95. 한글명 = KMS/389.
  //   효과는 17종 모두 같은 부위 60% 와 같다. 아이콘은 _itemIconURL 기본 경로(GMS/255 · 17종 200 실측)라 icon 필드를 두지 않는다.
  //   2043403 의 KMS 이름은 「블레이드 공격력 주문서 65%」 — 사이트 부위 이름 「카타라」로 등록하고, 블레이드는 app.js _SCROLL_PART_ALIAS 에 별칭으로 둔다.
  [2043011, "한손검 공격력 주문서 65%",   "Scroll for One-Handed Sword for ATT",   null, {"incPAD":2,"incSTR":1,"price":1}],
  [2043106, "한손도끼 공격력 주문서 65%", "Scroll for One-Handed Axe for ATT 65%", null, {"incPAD":2,"incSTR":1,"price":1}],
  [2043206, "한손둔기 공격력 주문서 65%", "Scroll for One-Handed BW for ATT 65%",  null, {"incPAD":2,"incSTR":1,"price":1}],
  [2043306, "단검 공격력 주문서 65%",     "Scroll for Dagger for ATT 65%",         null, {"incPAD":2,"incLUK":1,"price":1}],
  [2043403, "카타라 공격력 주문서 65%",   "Scroll for Katara for ATT 65%",         null, {"incPAD":2,"incLUK":1,"price":1}],
  [2043706, "완드 마력 주문서 65%",       "Scroll for Wand for Magic Attack 65%",  null, {"incMAD":2,"incINT":1,"price":1}],
  [2043806, "스태프 마력 주문서 65%",     "Scroll for Staff for Magic Attack 65%", null, {"incMAD":2,"incINT":1,"price":1}],
  [2044006, "두손검 공격력 주문서 65%",   "Scroll for Two-Handed Sword for ATT 65%", null, {"incPAD":2,"incSTR":1,"price":1}],
  [2044106, "두손도끼 공격력 주문서 65%", "Scroll for Two-Handed Axe for ATT 65%", null, {"incPAD":2,"incSTR":1,"price":1}],
  [2044206, "두손둔기 공격력 주문서 65%", "Scroll for Two-Handed BW for ATT 65%",  null, {"incPAD":2,"incSTR":1,"price":1}],
  [2044306, "창 공격력 주문서 65%",       "Scroll for Spear for ATT 65%",          null, {"incPAD":2,"incSTR":1,"price":1}],
  [2044406, "폴암 공격력 주문서 65%",     "Scroll for Pole Arm for ATT 65%",       null, {"incPAD":2,"incSTR":1,"price":1}],
  [2044506, "활 공격력 주문서 65%",       "Scroll for Bow for ATT 65%",            null, {"incPAD":2,"incACC":1,"price":1}],
  [2044606, "석궁 공격력 주문서 65%",     "Scroll for Crossbow for ATT 65%",       null, {"incPAD":2,"incACC":1,"price":1}],
  [2044706, "아대 공격력 주문서 65%",     "Scroll for Claw for ATT 65%",           null, {"incPAD":2,"incACC":1,"price":1}],
  [2044811, "너클 공격력 주문서 65%",     "Scroll for Knuckles for ATT 65%",       null, {"incPAD":2,"incSTR":1,"price":1}],
  [2044906, "건 공격력 주문서 65%",       "Gun ATT Scroll 65%",                    null, {"incPAD":2,"incACC":1,"price":1}],

  // ── [2026-10-13] 혼돈의 주문서 60% — 시뮬 카드(app.js _CHAOS_CODE)만 있고 DB 행이 없어 검색에 안 나왔다 ──
  // 원천: 이름 · 분류 · price — GMS/95(Chaos Scroll 60% · Use/Special Scroll · price 1) · 한글명 KMS/389 「혼돈의 주문서 60%」(설명의 확률표가 시뮬 _CHAOS_TABLE 과 같다).
  // 고정 스탯이 없어 inc* 를 넣지 않는다. 이름이 「<부위> <계열> 주문서 <확률>%」 규칙 밖이라 _parseScroll 이 건너뛴다(일반 주문서 계열에 섞이지 않음).
  // desc · drop — 메랜 업데이트 공지(2026-10-13 사용자 캡처). desc = 게임 툴팁 원문 그대로, drop = 공지의 드롭 몬스터(캡처가 14종에서 잘림 · 더 있을 수 있음).
  //   두 필드는 _renderItemTip 이 있을 때만 이름 아래에 그린다(이 행만 쓴다).
  [2049100, "혼돈의 주문서 60%", "Chaos Scroll 60%", null, {"price":1,
    "desc":"펜던트, 벨트, 반지, 얼굴장식, 눈장식, 어깨장식에 사용하여 현재 옵션을 더 좋거나 나쁘게 조정한다. 성공률:60%",
    "drop":["주니어 네키","좀비버섯","짜증내는 좀비버섯","북치는 토끼","큐브슬라임","팬더테니","콜드아이","세르프","카파 드레이크","삼단지","라이오너","달곰","와일드카고","호문"]}],

  // 리버스·타임리스 제작 재료. 원천: GMS/95 "Piece of Time" [Rare Ore] — 4020000~8 원석 계열의 다음 자리라 분류가 같다.
  // price 2000 은 원천 실측(흑수정의 원석 1500과 동일 계열). 한글명은 인게임 정식 명칭.
  // GMS/64 아이콘 404, 255 정상 — _itemIconURL 의 255 기본 경로 그대로 사용 (2026-07-28)
  [4020009, "시간 조각", "Piece of Time", null, {"price":2000}],

  // ── [2026-08-13] 해적 마스터리북 27종 보충 ──────────────────────────
  // item_db.js가 2290096(메이플 용사 20)에서 끊겨 2290097~2290124 구간이 통째로 누락돼 있었다.
  // 한글명: maplestory.io KMS/284 · 영문명: GMS/255 전수 조회(2026-08-13). 27종 모두 API 응답 확인.
  //   - KMS 원문은 "[마스터리북]드래곤…"처럼 붙어 있으나, 기존 DB 표기(2290002 등)에 맞춰 대괄호 뒤 공백 삽입.
  //   - GMS 원문에는 레벨 숫자가 없어(예: "[Mastery Book] Dragon Strike") 기존 DB 형식대로 뒤에 20/30을 붙였다.
  //   - reqLevel=null, stats={"price":1} 는 기존 마스터리북 행과 동일.
  // 2290109(추정 윈드 부스터 30)는 KMS·GMS 양쪽 모두 500을 반환해 제외 — 인게임 확인 후 별도 추가.
  [2290097, "[마스터리북] 드래곤 스트라이크 20", "[Mastery Book] Dragon Strike 20", null, {"price":1}],
  [2290098, "[마스터리북] 드래곤 스트라이크 30", "[Mastery Book] Dragon Strike 30", null, {"price":1}],
  [2290099, "[마스터리북] 에너지 오브 20", "[Mastery Book] Energy Orb 20", null, {"price":1}],
  [2290100, "[마스터리북] 에너지 오브 30", "[Mastery Book] Energy Orb 30", null, {"price":1}],
  [2290101, "[마스터리북] 슈퍼 트랜스폼 20", "[Mastery Book] Super Transformation 20", null, {"price":1}],
  [2290102, "[마스터리북] 데몰리션 20", "[Mastery Book] Demolition 20", null, {"price":1}],
  [2290103, "[마스터리북] 데몰리션 30", "[Mastery Book] Demolition 30", null, {"price":1}],
  [2290104, "[마스터리북] 스내치 20", "[Mastery Book] Snatch 20", null, {"price":1}],
  [2290105, "[마스터리북] 스내치 30", "[Mastery Book] Snatch 30", null, {"price":1}],
  [2290106, "[마스터리북] 피스트 20", "[Mastery Book] Barrage 20", null, {"price":1}],
  [2290107, "[마스터리북] 피스트 30", "[Mastery Book] Barrage 30", null, {"price":1}],
  [2290108, "[마스터리북] 윈드 부스터 20", "[Mastery Book] Speed Infusion 20", null, {"price":1}],
  [2290110, "[마스터리북] 타임 리프 20", "[Mastery Book] Time Leap 20", null, {"price":1}],
  [2290111, "[마스터리북] 타임 리프 30", "[Mastery Book] Time Leap 30", null, {"price":1}],
  [2290112, "[마스터리북] 속성강화 20", "[Mastery Book] Elemental Boost 20", null, {"price":1}],
  [2290113, "[마스터리북] 속성강화 30", "[Mastery Book] Elemental Boost 30", null, {"price":1}],
  [2290114, "[마스터리북] 서포트 옥토퍼스 20", "[Mastery Book] Wrath of the Octopi 20", null, {"price":1}],
  [2290115, "[마스터리북] 에어 스트라이크 20", "[Mastery Book] Air Strike 20", null, {"price":1}],
  [2290116, "[마스터리북] 에어 스트라이크 30", "[Mastery Book] Air Strike 30", null, {"price":1}],
  [2290117, "[마스터리북] 래피드 파이어 20", "[Mastery Book] Rapid Fire 20", null, {"price":1}],
  [2290118, "[마스터리북] 래피드 파이어 30", "[Mastery Book] Rapid Fire 30", null, {"price":1}],
  [2290119, "[마스터리북] 배틀쉽 캐논 20", "[Mastery Book] Battleship Cannon 20", null, {"price":1}],
  [2290120, "[마스터리북] 배틀쉽 캐논 30", "[Mastery Book] Battleship Cannon 30", null, {"price":1}],
  [2290121, "[마스터리북] 배틀쉽 토르페도 20", "[Mastery Book] Battleship Torpedo 20", null, {"price":1}],
  [2290122, "[마스터리북] 배틀쉽 토르페도 30", "[Mastery Book] Battleship Torpedo 30", null, {"price":1}],
  [2290123, "[마스터리북] 마인드 컨트롤 20", "[Mastery Book] Hypnotize 20", null, {"price":1}],
  [2290124, "[마스터리북] 어드밴스드 호밍 20", "[Mastery Book] Bullseye 20", null, {"price":1}],

  // ── [2026-08-13] 전 직업 마스터리북 37종 보충 (2290125~2290161) ──────
  // 한글명·영문명 모두 maplestory.io KMS/284 · GMS/255 전수 대조(37종 전건 응답). 한글명은 API와 100% 일치.
  //   - 2290125 한글은 "메이플용사"(붙임)가 공식 표기다. 2290096의 "메이플 용사 20"(띄움)과 다르지만
  //     원본 데이터가 그렇다 — 검색은 토큰 AND 매칭이라 "메이플 용사 30"으로도 잡힌다.
  //   - 2290129 영문은 API 원문이 "[Mastery Book]High Mastery 30"으로 대괄호 뒤 공백이 빠져 있어 보정했다.
  //   - 2290152 영문은 API 원문이 "…Blessing of the Onyx 30"이나 한글명이 "오닉스의 축복 25"라 25로 맞췄다.
  [2290125, "[마스터리북] 메이플용사 30", "[Mastery Book] Maple Warrior 30", null, {"price":1}],
  [2290126, "[마스터리북] 오버 스윙 20", "[Mastery Book] Overswing 20", null, {"price":1}],
  [2290127, "[마스터리북] 오버 스윙 30", "[Mastery Book] Overswing 30", null, {"price":1}],
  [2290128, "[마스터리북] 하이 마스터리 20", "[Mastery Book] High Mastery 20", null, {"price":1}],
  [2290129, "[마스터리북] 하이 마스터리 30", "[Mastery Book] High Mastery 30", null, {"price":1}],
  [2290130, "[마스터리북] 프리즈 스탠딩 20", "[Mastery Book] Freeze Standing 20", null, {"price":1}],
  [2290131, "[마스터리북] 프리즈 스탠딩 30", "[Mastery Book] Freeze Standing 30", null, {"price":1}],
  //   - 2290132/2290133 한글은 게임 표기 「피니쉬 블로우」(2026-10-13 판매 화면 캡처 · 결정대기). 영문은 API 원문 그대로.
  [2290132, "[마스터리북] 피니쉬 블로우 20", "[Mastery Book] Final Blow 20", null, {"price":1}],
  [2290133, "[마스터리북] 피니쉬 블로우 30", "[Mastery Book] Final Blow 30", null, {"price":1}],
  [2290134, "[마스터리북] 하이 디펜스 20", "[Mastery Book] High Defense 20", null, {"price":1}],
  [2290135, "[마스터리북] 하이 디펜스 30", "[Mastery Book] High Defense 30", null, {"price":1}],
  [2290136, "[마스터리북] 콤보 템페스트 20", "[Mastery Book] Combo Tempest 20", null, {"price":1}],
  [2290137, "[마스터리북] 콤보 템페스트 30", "[Mastery Book] Combo Tempest 30", null, {"price":1}],
  [2290138, "[마스터리북] 콤보 배리어 20", "[Mastery Book] Combo Barrier 20", null, {"price":1}],
  [2290139, "[마스터리북] 콤보 배리어 30", "[Mastery Book] Combo Barrier 30", null, {"price":1}],
  [2290140, "[마스터리북] 일루전 20", "[Mastery Book] Illusion 20", null, {"price":1}],
  [2290141, "[마스터리북] 일루전 30", "[Mastery Book] Illusion 30", null, {"price":1}],
  [2290142, "[마스터리북] 플레임 휠 20", "[Mastery Book] Flame Wheel 20", null, {"price":1}],
  [2290143, "[마스터리북] 플레임 휠 30", "[Mastery Book] Flame Wheel 30", null, {"price":1}],
  [2290144, "[마스터리북] 매직 마스터리 20", "[Mastery Book] Magic Mastery 20", null, {"price":1}],
  [2290145, "[마스터리북] 매직 마스터리 30", "[Mastery Book] Magic Mastery 30", null, {"price":1}],
  [2290146, "[마스터리북] 블레이즈 20", "[Mastery Book] Blaze 20", null, {"price":1}],
  [2290147, "[마스터리북] 블레이즈 30", "[Mastery Book] Blaze 30", null, {"price":1}],
  [2290148, "[마스터리북] 다크 포그 20", "[Mastery Book] Dark Fog 20", null, {"price":1}],
  [2290149, "[마스터리북] 다크 포그 30", "[Mastery Book] Dark Fog 30", null, {"price":1}],
  [2290150, "[마스터리북] 소울 스톤 20", "[Mastery Book] Soul Stone 20", null, {"price":1}],
  [2290151, "[마스터리북] 오닉스의 축복 20", "[Mastery Book] Blessing of the Onyx 20", null, {"price":1}],
  [2290152, "[마스터리북] 오닉스의 축복 25", "[Mastery Book] Blessing of the Onyx 25", null, {"price":1}],
  [2290153, "[마스터리북] 슬래시 스톰 20", "[Mastery Book] Slash Storm 20", null, {"price":1}],
  [2290154, "[마스터리북] 토네이도 스핀 20", "[Mastery Book] Tornado Spin 20", null, {"price":1}],
  [2290155, "[마스터리북] 미러 이미징 20", "[Mastery Book] Mirror Image 20", null, {"price":1}],
  [2290156, "[마스터리북] 플라잉 어썰터 20", "[Mastery Book] Flying Assaulter 20", null, {"price":1}],
  [2290157, "[마스터리북] 베놈 30", "[Mastery Book] Venom 30", null, {"price":1}],
  [2290158, "[마스터리북] 몬스터 봄 30", "[Mastery Book] Monster Bomb 30", null, {"price":1}],
  [2290159, "[마스터리북] 블레이드 퓨리 30", "[Mastery Book] Blade Fury 30", null, {"price":1}],
  [2290160, "[마스터리북] 더미 이펙트 30", "[Mastery Book] Mirrored Target 30", null, {"price":1}],
  [2290161, "[마스터리북] 쏜즈 이펙트 30", "[Mastery Book] Thorns 30", null, {"price":1}],
  // ── [2026-11-27] 네오도쿄 11.27 · 수치 GMS/200 · 이름 메랜 표기 · 레벨업 제외 — 스피어 글레이브 15 · 플레어 글레이브 14(단검 없음 · 1332083 은 JMS 에서 다른 아이템) · 저지먼트 · 크리스탈 일비 표창 · 아머 피어싱 불릿.
  //   원본 JMS(KMS 미수록). 요구 능력치는 GMS/200 값(보조 요구치 포함 · 메랜 화면 확인 전) — 바뀌면 reqSTR~reqLUK 네 칸만 고친다. 아이콘은 기본 경로(GMS/255) 32개 200 확인. 정찰 _dev/정찰/네오도쿄아이템_20261127.md
  [1302108, "스피어 소드", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":325,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":105,"incSTR":2,"attackSpeed":4,"tuc":7,"price":60000,"reqJob":1}],   // JMS368 スフィアグレイヴ · 한손검 · 수치 GMS200 · [2026-12-09 아이템 DB 1차 · 메랜 정정] 이름 「스피어 글레이브」 → 게임 첨부 이름 「스피어 소드」(4건 · 한손검만 · 다른 종류는 기록 없어 그대로) · Claude 1 결정 B · 전수조사 §5 B
  [1302109, "플레어 소드", "Flairgrave", 115, {"reqLevel":115,"reqSTR":325,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":105,"incSTR":2,"attackSpeed":4,"tuc":7,"price":60000,"reqJob":1}],   // JMS368 フレアグレイヴ · 한손검 · 수치 GMS200 · [2026-12-09 아이템 DB 1차 · 메랜 정정] 이름 「플레어 글레이브」 → 게임 첨부 이름 「플레어 소드」(3건 · 한손검만 · 다른 종류는 기록 없어 그대로) · Claude 1 결정 B · 전수조사 §5 B
  [1312040, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":335,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":105,"incSTR":2,"attackSpeed":5,"tuc":7,"price":58000,"reqJob":1}],   // JMS368 スフィアグレイヴ · 한손도끼 · 수치 GMS200
  [1312041, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":335,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":105,"incSTR":2,"attackSpeed":5,"tuc":7,"price":58000,"reqJob":1}],   // JMS368 フレアグレイヴ · 한손도끼 · 수치 GMS200
  [1322066, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":283,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":105,"incSTR":2,"attackSpeed":4,"tuc":7,"price":54000,"reqJob":1}],   // JMS368 スフィアグレイヴ · 한손둔기 · 수치 GMS200
  [1322067, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":283,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":105,"incSTR":2,"attackSpeed":4,"tuc":7,"price":54000,"reqJob":1}],   // JMS368 フレアグレイヴ · 한손둔기 · 수치 GMS200
  [1332082, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":0,"reqDEX":155,"reqINT":0,"reqLUK":280,"incPAD":105,"incLUK":8,"attackSpeed":4,"tuc":7,"price":51000,"reqJob":8}],   // JMS368 スフィアグレイヴ · 단검 · 수치 GMS200
  [1372047, "스피어 글레이브", "Light Beam Saver", 113, {"reqLevel":113,"reqSTR":0,"reqDEX":0,"reqINT":450,"reqLUK":0,"incPAD":75,"incMAD":115,"incINT":2,"incMHP":250,"attackSpeed":6,"tuc":7,"price":53000,"reqJob":2}],   // JMS368 スフィアグレイヴ · 완드 · 수치 GMS200
  [1372048, "플레어 글레이브", "Flairgrave", 113, {"reqLevel":113,"reqSTR":0,"reqDEX":0,"reqINT":450,"reqLUK":0,"incPAD":75,"incMAD":115,"incINT":2,"incMHP":250,"attackSpeed":6,"tuc":7,"price":53000,"reqJob":2}],   // JMS368 フレアグレイヴ · 완드 · 수치 GMS200
  [1382063, "스피어 스태프", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":0,"reqDEX":0,"reqINT":344,"reqLUK":80,"incPAD":78,"incMAD":123,"incLUK":2,"incMHP":50,"attackSpeed":4,"tuc":7,"price":52000,"reqJob":2}],   // JMS368 スフィアグレイヴ · 스태프 · 수치 GMS200 · [2026-12-10 아이템 DB 3차 · 결정 B] 이름 = 게임 첨부 이름 「스피어 스태프」(1건 · 스피어 소드 · 플레어 소드와 같은 규칙)
  [1382064, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":0,"reqDEX":0,"reqINT":344,"reqLUK":80,"incPAD":78,"incMAD":123,"incLUK":2,"incMHP":50,"attackSpeed":4,"tuc":7,"price":52000,"reqJob":2}],   // JMS368 フレアグレイヴ · 스태프 · 수치 GMS200
  [1402054, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":108,"incSTR":2,"attackSpeed":6,"tuc":7,"price":60000,"reqJob":1}],   // JMS368 スフィアグレイヴ · 두손검 · 수치 GMS200
  [1402055, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":108,"incSTR":2,"attackSpeed":6,"tuc":7,"price":60000,"reqJob":1}],   // JMS368 フレアグレイヴ · 두손검 · 수치 GMS200
  [1412036, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":110,"incSTR":2,"attackSpeed":6,"tuc":7,"price":58000,"reqJob":1}],   // JMS368 スフィアグレイヴ · 두손도끼 · 수치 GMS200
  [1412037, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":110,"incSTR":2,"attackSpeed":6,"tuc":7,"price":58000,"reqJob":1}],   // JMS368 フレアグレイヴ · 두손도끼 · 수치 GMS200
  [1422040, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":110,"incSTR":2,"attackSpeed":7,"tuc":7,"price":57000,"reqJob":1}],   // JMS368 スフィアグレイヴ · 두손둔기 · 수치 GMS200
  [1422041, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":110,"incSTR":2,"attackSpeed":7,"tuc":7,"price":57000,"reqJob":1}],   // JMS368 フレアグレイヴ · 두손둔기 · 수치 GMS200
  [1432051, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":110,"incSTR":2,"attackSpeed":7,"tuc":7,"price":58000,"reqJob":1}],   // JMS368 スフィアグレイヴ · 창 · 수치 GMS200
  [1432052, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":110,"incSTR":2,"attackSpeed":7,"tuc":7,"price":58000,"reqJob":1}],   // JMS368 フレアグレイヴ · 창 · 수치 GMS200
  [1442072, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":110,"incSTR":2,"attackSpeed":8,"tuc":7,"price":62000,"reqJob":1}],   // JMS368 スフィアグレイヴ · 폴암 · 수치 GMS200
  [1442073, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":355,"reqDEX":0,"reqINT":0,"reqLUK":0,"incPAD":110,"incSTR":2,"attackSpeed":8,"tuc":7,"price":62000,"reqJob":1}],   // JMS368 フレアグレイヴ · 폴암 · 수치 GMS200
  [1452063, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":120,"reqDEX":295,"reqINT":0,"reqLUK":0,"incPAD":103,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":56000,"reqJob":4}],   // JMS368 スフィアグレイヴ · 활 · 수치 GMS200
  [1452064, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":120,"reqDEX":295,"reqINT":0,"reqLUK":0,"incPAD":103,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":56000,"reqJob":4}],   // JMS368 フレアグレイヴ · 활 · 수치 GMS200
  [1462057, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":115,"reqDEX":315,"reqINT":0,"reqLUK":0,"incPAD":105,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":48000,"reqJob":4}],   // JMS368 スフィアグレイヴ · 석궁 · 수치 GMS200
  [1462058, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":115,"reqDEX":315,"reqINT":0,"reqLUK":0,"incPAD":105,"incSpeed":12,"attackSpeed":6,"tuc":7,"price":48000,"reqJob":4}],   // JMS368 フレアグレイヴ · 석궁 · 수치 GMS200
  [1472078, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":0,"reqDEX":115,"reqINT":0,"reqLUK":335,"incPAD":52,"incLUK":8,"incEVA":7,"attackSpeed":4,"tuc":7,"price":62000,"reqJob":8}],   // JMS368 スフィアグレイヴ · 아대 · 수치 GMS200
  [1472079, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":0,"reqDEX":115,"reqINT":0,"reqLUK":335,"incPAD":52,"incLUK":8,"incEVA":7,"attackSpeed":4,"tuc":7,"price":62000,"reqJob":8}],   // JMS368 フレアグレイヴ · 아대 · 수치 GMS200
  [1482035, "플레어 글레이브", "Flairgrave", 115, {"reqLevel":115,"reqSTR":315,"reqDEX":115,"reqINT":0,"reqLUK":0,"incPAD":80,"incSTR":2,"attackSpeed":5,"tuc":7,"price":900,"reqJob":16}],   // JMS368 フレアグレイヴ · 너클 · 수치 GMS200
  [1482036, "스피어 글레이브", "Light Beam Saver", 115, {"reqLevel":115,"reqSTR":315,"reqDEX":115,"reqINT":0,"reqLUK":0,"incPAD":80,"incSTR":2,"attackSpeed":5,"tuc":7,"price":900,"reqJob":16}],   // JMS368 スフィアグレイヴ · 너클 · 수치 GMS200
  [1492031, "저지먼트", "Judgement", 115, {"reqLevel":115,"reqSTR":115,"reqDEX":325,"reqINT":0,"reqLUK":0,"incPAD":80,"incDEX":2,"attackSpeed":5,"tuc":7,"price":58000,"reqJob":16}],   // JMS368 ジャッジメント · 건 · 수치 GMS200
  [2070016, "크리스탈 일비 표창", "Crystal Ilbi Throwing-Stars", null, {"reqLevel":120,"incPAD":30}],   // JMS368 水晶の手裏剣 · 수치 GMS200 · [2026-12-08] 공격력 29 → 30(메이플랜드 — 템차트 고확 미리보기 실응답 itemMeta.incPAD 30 · 설명 「공격력 +30」 · fixtures/preview_crystal_ilbi_nonequip.txt) · 요구 레벨(응답 120 · DB 50)은 전수조사 「추가 확인 필요」 · [2026-12-09 메랜 정정 · 아이템 DB 1차] reqLevel 50 → 120 — 같은 화면 응답 itemMeta(fixtures/preview_crystal_ilbi_nonequip.txt) · 전수조사 §1
  [2330007, "아머 피어싱 불릿", "Armor-Piercing Bullet", null, {"reqLevel":50,"incPAD":22,"price":1}],   // JMS368 アーマーピアシングブレット · 수치 GMS200
  // ── [2026-11-27] 네오도쿄 11.27 제작 재료 6종 — 이름은 사람이 템차트에서 본 메랜 표기(결정 4), 코드는 JMS/368 이름 + ItemMake(제작표) 재료 코드로 확인 · 값 GMS/200 · 아이콘 기본 경로 200.
  //   현자의 돌은 4032170(JMS 賢者の石 · 플레어 글레이브 재료) — 4021021(KMS 「현자의 돌」 · 분해 재료)은 다른 아이템이라 넣지 않음. 절제된 분노는 item_db.js 2070018 에 이미 있음.
  [4031912, "크리스탈 일비 표창 제작 매뉴얼", "Crystal Ilbi Forging Manual", null, {"price":1}],   // JMS368 クリスタルの手裏剣製法書 · GMS200
  [4032168, "나노플랜트 Ω", "Nano Plant (Omega)", null, {"price":1}],   // JMS368 ナノプラント(Ω) · 플레어 글레이브 · 크리스탈 일비 재료
  [4032170, "현자의 돌", "Wiseman Stone", null, {"price":1}],   // JMS368 賢者の石 · 플레어 글레이브 재료(ItemMake)
  [4032171, "성자의 돌", "Saint Stone", null, {"price":1}],   // JMS368 聖者の石 · 스피어 글레이브 재료(ItemMake) · 크리스탈 일비 재료
  [4260003, "중급 몬스터 결정C", "Intermediate Monster Crystal 1", null, {"price":1}],   // KMS389 같은 이름 · 71~80 레벨 몬스터 전리품 결정
  [4260005, "중급 몬스터 결정A", "Intermediate Monster Crystal 3", null, {"price":1}],   // KMS389 같은 이름 · 91~100 레벨 몬스터 전리품 결정
  // ── [2026-11-29] 네오도쿄 기타템 4종 — 정산시트 품목(사용자 2026-11-28) · 이름 메랜 표기(사용자 화면) · 코드 JMS/368 이름 · 값 GMS/200 · 아이콘 기본 경로 200 · 정찰 _dev/정찰/네오도쿄_기타템_20261128.md
  [4032166, "나노플랜트 γ", "Nano Plant (Y)", null, {"price":1}],   // JMS368 ナノプラント(γ) · 기존 4032168 나노플랜트 Ω 와 다른 아이템
  [4020012, "봉인된 성자의 돌", "Sealed Saint Stone", null, {"price":1}],   // JMS368 封印された聖者の石 · 기존 4032171 성자의 돌과 다른 아이템
  [4020011, "봉인된 현자의 돌", "Sealed Wiseman Stone", null, {"price":1}],   // JMS368 封印された賢者の石 · 기존 4032170 현자의 돌과 다른 아이템
  [4032157, "베르가모트의 기름통", "Vergamot Oil Tank", null, {"price":1}],   // JMS368 移動要塞ベルガモットのオイルタンク
  // [2026-12-07] 네오도쿄 은화 — JMS368 銀貨「未来のトウキョウでの一般的な通貨」 · GMS176/200 · EMS92 · SEA162 Silver Coin(기타 · 퀘스트 · 판매가 1) · 아이콘 = 기본 경로(GMS/255 200).
  //   「은화 주머니」는 공개 판에 없는 메랜 전용 아이템(2430203 = GMS 「Giant Bunny Riding Skill 30-Day Coupon」 — 다른 아이템) · 코드 확인 전에는 넣지 않는다(결정대기 2026-12-07).
  //   본문 낱말 「은화」는 고확 인식 줄임말에 넣지 않는다 — 고확의 「은화 550」은 대개 은화 주머니 시세(이름 4글자 미만은 [괄호] · 첨부만 잇는다 · collector/core/item_resolver.js)
  [4032181, "은화", "Silver Coin", null, {"price":1}],
];
