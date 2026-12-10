// ═══════════════════════════════════════════════════════════════════
// 대량 자동 수집분 (maplestory.io KMS389/GMS95 교차 조회)
// 수기 관리는 js/item_db_custom.js — 이 파일은 스크립트 산출물
//
// 병합 규칙: 추가 전용. 이미 존재하는 코드는 건드리지 않음.
//   우선순위: item_db.js → item_db_custom.js → 이 파일 → Firestore
//
// 배포: git add 로 경로 명시 (git add -A 금지, R-CC2)
// ═══════════════════════════════════════════════════════════════════
// [2026-07-25] WEAPON 552종 — KMS389 (STEP 6-X)
// [2026-07-25] ARMOR 313종 — KMS389 (STEP 6-X)
// [정책] MEDAL 171종은 의도적 제외(부적절 콘텐츠 포함) — 병합 금지. 원본은 _dev/ext_medal.json에만 보존
const ITEM_DB_EXT = [
[1302001,"톱","Saw",10,{"reqLevel":10,"incPAD":27,"attackSpeed":5,"tuc":7,"price":300,"reqJob":8}], // KMS389
[1302014,"낡은 글라디우스","Old Gladius",0,{"incPAD":10,"attackSpeed":4,"price":1,"reqJob":0}], // KMS389
[1302019,"이름없는검(사무라이검)","Nameless Sword",45,{"reqLevel":45,"reqSTR":145,"incPAD":67,"attackSpeed":5,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1302020,"메이플 소드","Maple Sword",35,{"reqLevel":35,"incPAD":48,"incACC":20,"attackSpeed":5,"tuc":7,"price":5500,"reqJob":0}], // KMS389
[1302024,"신문지 칼","Newspaper Sword",0,{"incPAD":19,"attackSpeed":4,"tuc":7,"price":200,"reqJob":0}], // KMS389
[1302025,"빨강 우산","Red Umbrella",55,{"reqLevel":55,"incPAD":73,"incJump":3,"attackSpeed":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302027,"연두색 우산","Green Umbrella",8,{"reqLevel":8,"reqLUK":10,"incPAD":12,"incMAD":25,"attackSpeed":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302028,"연보라 우산","Light Purple Umbrella",25,{"reqLevel":25,"reqSTR":6,"incPAD":41,"incMAD":39,"attackSpeed":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302029,"베이지 우산","Beige Umbrella",43,{"reqLevel":43,"reqSTR":5,"reqDEX":5,"reqINT":5,"reqLUK":5,"incPAD":60,"incMAD":60,"attackSpeed":5,"tuc":7,"price":12000,"reqJob":0}], // KMS389
[1302030,"메이플 켈트 소드","Maple Soul Singer",43,{"reqLevel":43,"incPAD":60,"incACC":30,"attackSpeed":5,"tuc":7,"price":9600,"reqJob":0}], // KMS389
[1302031,"칠성검","Diao Chan Sword",48,{"reqLevel":48,"reqSTR":4,"reqDEX":4,"reqINT":4,"reqLUK":4,"incPAD":69,"incMAD":60,"incSTR":1,"incDEX":1,"incINT":1,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302035,"메이플 1000일 깃발","Maple Flag : 1000 Days",0,{"incPAD":22,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incEVA":1,"incSpeed":8,"attackSpeed":4,"tuc":7,"price":300,"reqJob":0}], // KMS389
[1302036,"메이플 1000일 깃발","Maple Flag : 1000 Days",0,{"incPAD":30,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incEVA":3,"incSpeed":15,"attackSpeed":4,"tuc":7,"price":900,"reqJob":0}], // KMS389
[1302037,"트럼펫","Trumpet",63,{"reqLevel":63,"incPAD":79,"incMAD":77,"incSTR":1,"incINT":1,"attackSpeed":4,"tuc":7,"price":500,"reqJob":1}], // KMS389
[1302038,"글라디우스","Gladius",20,{"reqLevel":20,"reqSTR":65,"incPAD":57,"incSTR":5,"attackSpeed":5,"tuc":7,"price":3000,"reqJob":1}], // KMS389
[1302039,"쥬얼 쿠아다라","Jeweled Katar",35,{"reqLevel":35,"reqSTR":110,"incPAD":77,"incSTR":5,"attackSpeed":5,"tuc":7,"price":14000,"reqJob":1}], // KMS389
[1302040,"네오코라","Neocora",50,{"reqLevel":50,"reqSTR":155,"incPAD":87,"incSTR":5,"attackSpeed":5,"tuc":7,"price":17000,"reqJob":1}], // KMS389
[1302041,"레드 카타나","Red Katana",60,{"reqLevel":60,"reqSTR":180,"incPAD":93,"incSTR":5,"attackSpeed":4,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1302042,"아츠","Khan",70,{"reqLevel":70,"reqSTR":200,"incPAD":98,"incSTR":5,"attackSpeed":5,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1302043,"글라디우스","Gladius",20,{"reqLevel":20,"reqSTR":65,"incPAD":57,"incSTR":5,"attackSpeed":5,"tuc":5,"price":3000,"reqJob":1}], // KMS389
[1302044,"쥬얼 쿠아다라","Jeweled Katar",35,{"reqLevel":35,"reqSTR":110,"incPAD":77,"incSTR":5,"attackSpeed":5,"tuc":5,"price":14000,"reqJob":1}], // KMS389
[1302045,"네오코라","Neocora",50,{"reqLevel":50,"reqSTR":155,"incPAD":87,"incSTR":5,"attackSpeed":5,"tuc":5,"price":17000,"reqJob":1}], // KMS389
[1302046,"레드 카타나","Red Katana",60,{"reqLevel":60,"reqSTR":180,"incPAD":93,"incSTR":5,"attackSpeed":4,"tuc":5,"price":28000,"reqJob":1}], // KMS389
[1302047,"아츠","Khan",70,{"reqLevel":70,"reqSTR":200,"incPAD":98,"incSTR":5,"attackSpeed":5,"tuc":5,"price":33000,"reqJob":1}], // KMS389
[1302050,"글라디우스","Gladius",20,{"reqLevel":20,"reqSTR":65,"incPAD":47,"attackSpeed":5,"tuc":7,"price":3000,"reqJob":1}], // KMS389
[1302051,"쥬얼 쿠아다라","Jeweled Katar",35,{"reqLevel":35,"reqSTR":110,"incPAD":67,"attackSpeed":5,"tuc":7,"price":14000,"reqJob":1}], // KMS389
[1302052,"네오코라","Neocora",50,{"reqLevel":50,"reqSTR":155,"incPAD":77,"attackSpeed":5,"tuc":7,"price":17000,"reqJob":1}], // KMS389
[1302053,"레드 카타나","Red Katana",60,{"reqLevel":60,"reqSTR":180,"incPAD":83,"attackSpeed":4,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1302054,"아츠","Khan",70,{"reqLevel":70,"reqSTR":200,"incPAD":88,"attackSpeed":5,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1302058,"메이플 우산","Maple Umbrella",30,{"reqLevel":30,"incPAD":45,"incSpeed":12,"attackSpeed":5,"tuc":7,"price":4300,"reqJob":0}], // KMS389
[1302060,"허클의 램프","Huckle's Lamp",0,{"attackSpeed":5,"price":1,"reqJob":0}], // KMS389
[1302064,"메이플 글로리 소드","Maple Glory Sword",64,{"reqLevel":64,"incPAD":81,"incSTR":1,"incACC":35,"attackSpeed":5,"tuc":7,"price":22000,"reqJob":0}], // KMS389
[1302066,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqSTR":95,"incPAD":47,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1302067,"Mapleland 1주년 깃발","Maple 1500 Anniv. Flag",0,{"incPAD":38,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":0}], // KMS389 · [2026-12-09 아이템 DB 1차 · 메랜 정정] 이름 「메이플 1500일 깃발」 → 게임 첨부 이름 「Mapleland 1주년 깃발」(같은 코드 재사용 · 능력치 · 아이콘은 이름 근거로 바꾸지 않음) · 전수조사 §5 A
[1302071,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":67,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":0}], // KMS389
[1302077,"초보 전사의 검","Beginner Warrior's sword",10,{"reqLevel":10,"reqSTR":35,"incPAD":30,"attackSpeed":4,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1302080,"메이플 꼬마전구","Maplemas Lights",25,{"reqLevel":25,"incPAD":43,"incSpeed":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302112,"발록의 아츠","Balrog's Khan ",80,{"reqLevel":80,"reqSTR":230,"incPAD":88,"attackSpeed":5,"tuc":8,"price":33000,"reqJob":1}], // KMS389
[1302113,"발록의 프라우테","Balrog's Fraute ",90,{"reqLevel":90,"reqSTR":250,"incPAD":93,"attackSpeed":5,"tuc":8,"price":38000,"reqJob":1}], // KMS389
[1302119,"페페킹의 커틀러스","King Pepe Cutlass",35,{"reqLevel":35,"reqSTR":110,"incPAD":57,"attackSpeed":5,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1302120,"엔젤 소드","Angel Sword",0,{"incPAD":17,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302124,"메이플 소드","메이플 소드",30,{"reqLevel":30,"incPAD":48,"incACC":20,"attackSpeed":5,"tuc":7,"price":5500,"reqJob":0}], // KMS389
[1302125,"메이플 켈트 소드","메이플 켈트 소드",38,{"reqLevel":38,"incPAD":60,"incACC":30,"attackSpeed":5,"tuc":7,"price":9600,"reqJob":0}], // KMS389
[1302126,"메이플 글로리 소드","메이플 글로리 소드",59,{"reqLevel":59,"incPAD":81,"incSTR":1,"incACC":35,"attackSpeed":5,"tuc":7,"price":22000,"reqJob":0}], // KMS389
[1302132,"돼지치기 막대","Pig Herding Stick",0,{"incPAD":17,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302134,"모험가의 트라우스","Explorer's Traus",30,{"reqLevel":30,"incPAD":57,"incSTR":4,"incEVA":30,"attackSpeed":5,"tuc":7,"price":200,"reqJob":1}], // KMS389
[1302142,"메이플 파이롭 소드","메이플 파이롭 소드",77,{"reqLevel":77,"incPAD":87,"incSTR":2,"incACC":40,"attackSpeed":4,"tuc":7,"price":32000,"reqJob":1}], // KMS389
[1302900,"원킬의 검","One Shot Kill Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302901,"기절의 검","Knock Down Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302902,"슬로우의 검","Slow Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302903,"독의 검","Poison Sword",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302904,"암흑의 검","Dark Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302905,"봉인의 검","Seal Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302906,"결빙의 검","Ice Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302907,"속성강화의 검(F)","Reinforced Attribute Sword (F) ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302908,"보스퇴치의 검","Boss Kill Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302909,"회복의 검","Recovery Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302910,"병약의 검","Sickly Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302911,"크리티컬의 검","Critical Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302912,"몬스터사망의 검","Monster Death Sword ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302913,"속성강화의 검(I)","Reinforced Attribute Sword (I) ",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302914,"속성강화의 검(S)","",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302915,"속성강화의 검(H)","Reinforced Attribute Sword (H)",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1302916,"속성강화의 검(L)","Reinforced Attribute Sword (L)",10,{"reqLevel":10,"incPAD":10,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1312002,"낫","Scythe",15,{"reqLevel":15,"reqLUK":35,"incPAD":32,"attackSpeed":5,"tuc":7,"price":500,"reqJob":8}], // KMS389
[1312018,"벅","Buck",35,{"reqLevel":35,"reqSTR":110,"incPAD":77,"incSTR":5,"attackSpeed":6,"tuc":7,"price":16000,"reqJob":1}], // KMS389
[1312019,"호크헤드","Hawkhead",50,{"reqLevel":50,"reqSTR":155,"incPAD":87,"incSTR":5,"attackSpeed":6,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1312020,"미하일","Mikhail",60,{"reqLevel":60,"reqSTR":180,"incPAD":93,"incSTR":5,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1312021,"리프 엑스","Gaea",70,{"reqLevel":70,"reqSTR":200,"incPAD":98,"incSTR":5,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":1}], // KMS389
[1312022,"벅","Buck",35,{"reqLevel":35,"reqSTR":110,"incPAD":77,"incSTR":5,"attackSpeed":6,"tuc":5,"price":16000,"reqJob":1}], // KMS389
[1312023,"호크헤드","Hawkhead",50,{"reqLevel":50,"reqSTR":155,"incPAD":87,"incSTR":5,"attackSpeed":6,"tuc":5,"price":22000,"reqJob":1}], // KMS389
[1312024,"미하일","Mikhail",60,{"reqLevel":60,"reqSTR":180,"incPAD":93,"incSTR":5,"attackSpeed":6,"tuc":5,"price":33000,"reqJob":1}], // KMS389
[1312025,"리프 엑스","Gaea",70,{"reqLevel":70,"reqSTR":200,"incPAD":98,"incSTR":5,"attackSpeed":6,"tuc":5,"price":38000,"reqJob":1}], // KMS389
[1312026,"벅","Buck",35,{"reqLevel":35,"reqSTR":110,"incPAD":67,"attackSpeed":6,"tuc":7,"price":16000,"reqJob":1}], // KMS389
[1312027,"호크헤드","Hawkhead",50,{"reqLevel":50,"reqSTR":155,"incPAD":77,"attackSpeed":6,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1312028,"미하일","Mikhail",60,{"reqLevel":60,"reqSTR":180,"incPAD":83,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1312029,"리프 엑스","Gaea",70,{"reqLevel":70,"reqSTR":200,"incPAD":88,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":1}], // KMS389
[1312032,"메이플 스틸 엑스","Maple Steel Axe",64,{"reqLevel":64,"incPAD":81,"incSTR":1,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1312033,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqSTR":95,"incPAD":47,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1312034,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":67,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1312042,"발록의 리프 엑스","Balrog's Gaea ",80,{"reqLevel":80,"reqSTR":230,"incPAD":88,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":1}], // KMS389
[1312043,"발록의 비펜니스","Balrog's Vifennis ",90,{"reqLevel":90,"reqSTR":260,"incPAD":93,"attackSpeed":6,"tuc":8,"price":43000,"reqJob":1}], // KMS389
[1312045,"페페킹의 당커","King Pepe Danker",35,{"reqLevel":35,"reqSTR":110,"incPAD":57,"attackSpeed":6,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1312046,"메이플 스틸 엑스","메이플 스틸 엑스",59,{"reqLevel":59,"incPAD":81,"incSTR":1,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1312048,"모험가의 블루 카운터","Explorer's Blue Counter",30,{"reqLevel":30,"incPAD":57,"incSTR":4,"incACC":20,"attackSpeed":5,"tuc":7,"price":200,"reqJob":1}], // KMS389
[1312056,"메이플 파이롭 엑스","메이플 파이롭 엑스",77,{"reqLevel":77,"incPAD":87,"incSTR":2,"incACC":40,"attackSpeed":5,"tuc":7,"price":37000,"reqJob":1}], // KMS389
[1322001,"망치","Hammer",15,{"reqLevel":15,"reqSTR":20,"incPAD":34,"attackSpeed":4,"tuc":7,"price":600,"reqJob":0}], // KMS389
[1322006,"쇠파이프","Steel Pipe",10,{"reqLevel":10,"incPAD":29,"attackSpeed":5,"tuc":7,"price":300,"reqJob":0}], // KMS389
[1322010,"사각 강철 야삽","Square Shovel",15,{"reqLevel":15,"incPAD":34,"attackSpeed":5,"tuc":7,"price":1000,"reqJob":9}], // KMS389
[1322011,"삼각 강철 야삽","Pointed Shovel",20,{"reqLevel":20,"incPAD":39,"attackSpeed":5,"tuc":7,"price":600,"reqJob":9}], // KMS389
[1322013,"위젯 비밀요원 가방","Wizet Secret Agent Suitcase",0,{"incPAD":200,"attackSpeed":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1322032,"철근 해머","Iron Hammer",10,{"reqLevel":10,"reqSTR":35,"incPAD":32,"attackSpeed":5,"tuc":7,"price":500,"reqJob":3}], // KMS389
[1322033,"도깨비 방망이","Goblin Bat",65,{"reqLevel":65,"incPAD":77,"incINT":5,"attackSpeed":5,"tuc":7,"price":22000,"reqJob":0}], // KMS389
[1322035,"워해머","War Hammer",20,{"reqLevel":20,"reqSTR":65,"incPAD":59,"incSTR":5,"attackSpeed":6,"tuc":7,"price":3000,"reqJob":1}], // KMS389
[1322036,"너클메이스","Knuckle Mace",35,{"reqLevel":35,"reqSTR":110,"incPAD":79,"incSTR":5,"attackSpeed":6,"tuc":7,"price":16000,"reqJob":1}], // KMS389
[1322037,"타무스","Tamus",50,{"reqLevel":50,"reqSTR":155,"incPAD":87,"incSTR":5,"attackSpeed":6,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1322038,"스튬","The Judgement",60,{"reqLevel":60,"reqSTR":180,"incPAD":93,"incSTR":5,"attackSpeed":6,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1322039,"골든해머","Heaven's Justice",70,{"reqLevel":70,"reqSTR":200,"incPAD":98,"incSTR":5,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":1}], // KMS389
[1322040,"워해머","War Hammer",20,{"reqLevel":20,"reqSTR":65,"incPAD":59,"incSTR":5,"attackSpeed":6,"tuc":5,"price":3000,"reqJob":1}], // KMS389
[1322041,"너클메이스","Knuckle Mace",35,{"reqLevel":35,"reqSTR":110,"incPAD":79,"incSTR":5,"attackSpeed":6,"tuc":5,"price":16000,"reqJob":1}], // KMS389
[1322042,"타무스","Tamus",50,{"reqLevel":50,"reqSTR":155,"incPAD":87,"incSTR":5,"attackSpeed":6,"tuc":5,"price":22000,"reqJob":1}], // KMS389
[1322043,"스튬","The Judgement",60,{"reqLevel":60,"reqSTR":180,"incPAD":93,"incSTR":5,"attackSpeed":6,"tuc":5,"price":28000,"reqJob":1}], // KMS389
[1322044,"골든해머","Heaven's Justice",70,{"reqLevel":70,"reqSTR":200,"incPAD":98,"incSTR":5,"attackSpeed":6,"tuc":5,"price":38000,"reqJob":1}], // KMS389
[1322046,"워해머","War Hammer",20,{"reqLevel":20,"reqSTR":65,"incPAD":49,"attackSpeed":6,"tuc":7,"price":3000,"reqJob":1}], // KMS389
[1322047,"너클메이스","Knuckle Mace",35,{"reqLevel":35,"reqSTR":110,"incPAD":69,"attackSpeed":6,"tuc":7,"price":16000,"reqJob":1}], // KMS389
[1322048,"타무스","Tamus",50,{"reqLevel":50,"reqSTR":155,"incPAD":77,"attackSpeed":6,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1322049,"스튬","The Judgement",60,{"reqLevel":60,"reqSTR":180,"incPAD":83,"attackSpeed":6,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1322050,"골든해머","Heaven's Justice",70,{"reqLevel":70,"reqSTR":200,"incPAD":88,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":1}], // KMS389
[1322054,"메이플 해버크 해머","Maple Havoc Hammer",64,{"reqLevel":64,"incPAD":81,"incSTR":1,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1322055,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqSTR":95,"incPAD":47,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1322056,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":67,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1322068,"발록의 골든해머","Balrog's Golden Hammer",80,{"reqLevel":80,"reqSTR":230,"incPAD":88,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":1}], // KMS389
[1322069,"발록의 루인해머","Balrog's Runi Hammer",90,{"reqLevel":90,"reqSTR":245,"incPAD":93,"attackSpeed":6,"tuc":8,"price":43000,"reqJob":1}], // KMS389
[1322073,"페페킹의 호스맨즈","King Pepe Heavy Hammer",35,{"reqLevel":35,"reqSTR":110,"incPAD":59,"attackSpeed":6,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1322074,"메이플 해버크 해머","메이플 해버크 해머",59,{"reqLevel":59,"incPAD":81,"incSTR":1,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1322076,"모험가의 젝커","Explorer's Jacker",30,{"reqLevel":30,"incPAD":59,"incSTR":5,"incACC":20,"attackSpeed":6,"tuc":7,"price":200,"reqJob":1}], // KMS389
[1322084,"메이플 파이롭 해머","메이플 파이롭 해머",77,{"reqLevel":77,"incPAD":87,"incSTR":2,"incACC":40,"attackSpeed":5,"tuc":7,"price":37000,"reqJob":1}], // KMS389
[1332024,"무사도","Bushido",55,{"reqLevel":55,"reqSTR":30,"incPAD":70,"attackSpeed":4,"tuc":7,"price":17000,"reqJob":8}], // KMS389
[1332025,"메이플 바그나","Maple Wagner",43,{"reqLevel":43,"incPAD":58,"incACC":10,"incEVA":15,"attackSpeed":4,"tuc":7,"price":9100,"reqJob":8}], // KMS389
[1332029,"쌍고검","Liu Bei Dagger",53,{"reqLevel":53,"reqSTR":4,"reqDEX":4,"reqINT":4,"reqLUK":4,"incPAD":69,"incLUK":2,"incEVA":2,"attackSpeed":3,"tuc":7,"price":28000,"reqJob":0}], // KMS389
[1332030,"부채","Fan",65,{"reqLevel":65,"reqSTR":35,"incPAD":78,"incMHP":100,"attackSpeed":3,"tuc":7,"price":1600,"reqJob":0}], // KMS389
[1332032,"크리스마스 트리","Christmas Tree",10,{"reqLevel":10,"incPAD":22,"incEVA":10,"attackSpeed":4,"tuc":7,"price":200,"reqJob":0}], // KMS389
[1332033,"리프 크로","Reef Claw",20,{"reqLevel":20,"reqLUK":45,"incPAD":55,"incLUK":2,"incACC":5,"attackSpeed":3,"tuc":7,"price":3000,"reqJob":8}], // KMS389
[1332034,"신기타","Shinkita",35,{"reqLevel":35,"reqLUK":95,"incPAD":72,"incLUK":2,"incACC":5,"attackSpeed":5,"tuc":7,"price":25000,"reqJob":8}], // KMS389
[1332035,"게타","Deadly Fin",50,{"reqLevel":50,"reqLUK":150,"incPAD":82,"incLUK":2,"incACC":5,"attackSpeed":4,"tuc":7,"price":28000,"reqJob":8}], // KMS389
[1332036,"칸디네","Kandine",60,{"reqLevel":60,"reqLUK":170,"incPAD":87,"incLUK":2,"incACC":5,"incEVA":3,"attackSpeed":4,"tuc":7,"price":31000,"reqJob":8}], // KMS389
[1332038,"리프 크로","Reef Claw",20,{"reqLevel":20,"reqLUK":45,"incPAD":55,"incLUK":2,"incACC":5,"attackSpeed":3,"tuc":5,"price":3000,"reqJob":8}], // KMS389
[1332039,"신기타","Shinkita",35,{"reqLevel":35,"reqLUK":95,"incPAD":72,"incLUK":2,"incACC":5,"attackSpeed":5,"tuc":5,"price":25000,"reqJob":8}], // KMS389
[1332040,"게타","Deadly Fin",50,{"reqLevel":50,"reqLUK":150,"incPAD":82,"incLUK":2,"incACC":5,"attackSpeed":4,"tuc":5,"price":28000,"reqJob":8}], // KMS389
[1332041,"칸디네","Kandine",60,{"reqLevel":60,"reqLUK":170,"incPAD":87,"incLUK":2,"incACC":5,"incEVA":3,"attackSpeed":4,"tuc":5,"price":31000,"reqJob":8}], // KMS389
[1332043,"리프 크로","Reef Claw",20,{"reqLevel":20,"reqLUK":45,"incPAD":45,"attackSpeed":3,"tuc":7,"price":3000,"reqJob":8}], // KMS389
[1332044,"신기타","Shinkita",35,{"reqLevel":35,"reqLUK":95,"incPAD":62,"attackSpeed":5,"tuc":7,"price":25000,"reqJob":8}], // KMS389
[1332045,"게타","Deadly Fin",50,{"reqLevel":50,"reqLUK":150,"incPAD":72,"attackSpeed":4,"tuc":7,"price":28000,"reqJob":8}], // KMS389
[1332046,"칸디네","Kandine",60,{"reqLevel":60,"reqLUK":170,"incPAD":77,"incEVA":3,"attackSpeed":4,"tuc":7,"price":31000,"reqJob":8}], // KMS389
[1332055,"메이플 다크메이트","Maple Dark Mate",64,{"reqLevel":64,"incPAD":75,"incLUK":1,"incACC":15,"incEVA":20,"attackSpeed":3,"tuc":7,"price":30000,"reqJob":8}], // KMS389
[1332056,"메이플 아수라 대거","Maple Asura Dagger",64,{"reqLevel":64,"incPAD":77,"incSTR":2,"incACC":15,"incEVA":20,"attackSpeed":4,"tuc":7,"price":30000,"reqJob":8}], // KMS389
[1332057,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqLUK":80,"incPAD":45,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":8}], // KMS389
[1332059,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":67,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":8}], // KMS389
[1332063,"초보 도적의 단검","Beginner Thief's short sword",10,{"reqLevel":10,"incPAD":28,"attackSpeed":3,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1332066,"도루코 대거","Razor",5,{"reqLevel":5,"incPAD":20,"attackSpeed":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1332084,"발록의 카타르","Balrog's Angelic Betrayal",80,{"reqLevel":80,"incPAD":85,"attackSpeed":4,"tuc":8,"price":34000,"reqJob":9}], // KMS389
[1332086,"발록의 커세어","Balrog's Cursayer ",90,{"reqLevel":90,"incPAD":90,"attackSpeed":4,"tuc":8,"price":37000,"reqJob":9}], // KMS389
[1332087,"발록의 바키트","Balrog's Varkit ",90,{"reqLevel":90,"reqLUK":230,"incPAD":91,"incEVA":3,"attackSpeed":4,"tuc":8,"price":37000,"reqJob":8}], // KMS389
[1332088,"페페킹의 게파트","King Pepe Gephart",35,{"reqLevel":35,"incPAD":55,"attackSpeed":4,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1332093,"메이플 바그나","메이플 바그나",38,{"reqLevel":38,"incPAD":58,"incACC":10,"incEVA":15,"attackSpeed":4,"tuc":7,"price":9100,"reqJob":8}], // KMS389
[1332094,"메이플 다크메이트","메이플 다크메이트",59,{"reqLevel":59,"incPAD":75,"incLUK":1,"incACC":15,"incEVA":20,"attackSpeed":3,"tuc":7,"price":30000,"reqJob":8}], // KMS389
[1332095,"메이플 아수라 대거","메이플 아수라 대거",59,{"reqLevel":59,"incPAD":77,"incSTR":2,"incACC":15,"incEVA":20,"attackSpeed":4,"tuc":7,"price":30000,"reqJob":8}], // KMS389
[1332100,"나겔링","Nageling",105,{"reqLevel":105,"reqLUK":260,"incPAD":96,"incDEX":1,"incLUK":1,"attackSpeed":4,"tuc":7,"price":48000,"reqJob":8}], // KMS389
[1332102,"로그의 스팅어","Rogue's Stinger",10,{"reqLevel":10,"incPAD":37,"incLUK":2,"attackSpeed":4,"tuc":7,"price":10,"reqJob":8}], // KMS389
[1332103,"모험가의 베즐러드","Explorer's Bazlud",30,{"reqLevel":30,"incPAD":55,"incSTR":5,"incEVA":30,"attackSpeed":4,"tuc":7,"price":200,"reqJob":8}], // KMS389
[1332111,"홍아의 신기타","Ryden Shinkita",50,{"reqLevel":50,"reqLUK":150,"incPAD":69,"attackSpeed":4,"tuc":7,"price":25000,"reqJob":8}], // KMS389
[1332112,"설천도","Snowy Heaven Dagger",20,{"reqLevel":20,"incPAD":45,"attackSpeed":4,"tuc":7,"reqJob":0}], // KMS389
[1332113,"화설천도","Luminous Heaven Dagger",50,{"reqLevel":50,"incPAD":75,"attackSpeed":4,"tuc":7,"reqJob":0}], // KMS389
[1332114,"메이플 파이롭 하프문","메이플 파이롭 하프문",77,{"reqLevel":77,"incPAD":83,"incEVA":25,"attackSpeed":3,"tuc":7,"price":33000,"reqJob":8}], // KMS389
[1342000,"무명도","Champion Katara",20,{"reqLevel":20,"reqLUK":70,"incPAD":20,"incMHP":150,"attackSpeed":3,"tuc":7,"price":900,"reqJob":8}], // KMS389
[1342001,"지천도","Guardian Katara",30,{"reqLevel":30,"reqLUK":100,"incPAD":25,"incMHP":175,"attackSpeed":3,"tuc":7,"price":3100,"reqJob":8}], // KMS389
[1342002,"의천도","Justice Katara",40,{"reqLevel":40,"reqLUK":110,"incPAD":31,"incMHP":200,"attackSpeed":3,"tuc":7,"price":9100,"reqJob":8}], // KMS389
[1342003,"패왕도","Majestic Katara",50,{"reqLevel":50,"reqLUK":150,"incPAD":34,"incMHP":225,"attackSpeed":3,"tuc":7,"price":25000,"reqJob":8}], // KMS389
[1342004,"아슈켈론","Ascalon Katara",60,{"reqLevel":60,"reqLUK":170,"incPAD":40,"incMHP":250,"attackSpeed":3,"tuc":7,"price":28000,"reqJob":8}], // KMS389
[1342005,"천무도","Heavenly Katara",70,{"reqLevel":70,"reqLUK":190,"incPAD":43,"incMHP":280,"attackSpeed":3,"tuc":7,"price":31000,"reqJob":8}], // KMS389
[1342007,"만혈도","Bloodsoaked Katara",90,{"reqLevel":90,"reqLUK":230,"incPAD":48,"incMHP":340,"attackSpeed":3,"tuc":7,"price":37000,"reqJob":8}], // KMS389
[1342008,"유성도","Meteor Katara",100,{"reqLevel":100,"reqLUK":250,"incPAD":52,"incMHP":370,"attackSpeed":3,"tuc":7,"price":43000,"reqJob":8}], // KMS389
[1342010,"청월도","Moonshadow Katara",110,{"reqLevel":110,"reqLUK":270,"incPAD":54,"incMHP":400,"attackSpeed":3,"tuc":7,"price":48000,"reqJob":8}], // KMS389
[1342013,"의천도","의천도",30,{"reqLevel":30,"reqLUK":100,"incPAD":31,"incMHP":200,"attackSpeed":3,"tuc":7,"price":9100,"reqJob":8}], // KMS389
[1342014,"패왕도","패왕도",40,{"reqLevel":40,"reqLUK":110,"incPAD":34,"incMHP":225,"attackSpeed":3,"tuc":7,"price":25000,"reqJob":8}], // KMS389
[1342015,"아슈켈론","아슈켈론",50,{"reqLevel":50,"reqLUK":150,"incPAD":40,"incMHP":250,"attackSpeed":3,"tuc":7,"price":28000,"reqJob":8}], // KMS389
[1342016,"천무도","천무도",60,{"reqLevel":60,"reqLUK":170,"incPAD":43,"incMHP":280,"attackSpeed":3,"tuc":7,"price":31000,"reqJob":8}], // KMS389
[1342017,"용화도","용화도",70,{"reqLevel":70,"reqLUK":190,"incPAD":47,"incMHP":310,"attackSpeed":3,"tuc":7,"price":34000,"reqJob":8}], // KMS389
[1342018,"페페킹의 지천도","King Pepe Guardian Katara",30,{"reqLevel":30,"reqLUK":100,"incPAD":32,"incMHP":175,"attackSpeed":3,"tuc":7,"price":3100,"reqJob":8}], // KMS389
[1342020,"발록의 만혈도","Balrog Bloodsoaked Katara",90,{"reqLevel":90,"reqLUK":230,"incPAD":54,"incMHP":340,"attackSpeed":3,"tuc":8,"price":37000,"reqJob":8}], // KMS389
[1342021,"홍아의 지천도","Ryden Guardian Katara",30,{"reqLevel":30,"reqLUK":100,"incPAD":31,"incMHP":175,"attackSpeed":3,"tuc":7,"price":3100,"reqJob":8}], // KMS389
[1342022,"홍아의 패왕도","Ryden Majestic Katara",50,{"reqLevel":50,"reqLUK":150,"incPAD":42,"incMHP":225,"attackSpeed":3,"tuc":7,"price":25000,"reqJob":8}], // KMS389
[1342023,"설지도","Snowy Earth Katara",20,{"reqLevel":20,"incPAD":25,"incMHP":175,"attackSpeed":3,"tuc":7,"reqJob":0}], // KMS389
[1342024,"화설지도","Luminous Earth Katara",50,{"reqLevel":50,"incPAD":40,"incMHP":250,"attackSpeed":3,"tuc":7,"reqJob":0}], // KMS389
[1342025,"메이플 블레이드","메이플 블레이드",35,{"reqLevel":35,"incPAD":29,"incMHP":188,"attackSpeed":3,"tuc":7,"price":6100,"reqJob":8}], // KMS389
[1342026,"메이플 듀크","메이플 듀크",43,{"reqLevel":43,"incPAD":32,"incMHP":210,"attackSpeed":3,"tuc":7,"price":16000,"reqJob":8}], // KMS389
[1342027,"메이플 크릿트","메이플 크릿트",64,{"reqLevel":64,"incPAD":42,"incMHP":265,"attackSpeed":3,"tuc":7,"price":26000,"reqJob":8}], // KMS389
[1342028,"메이플 파이롭 블레이드","메이플 파이롭 블레이드",77,{"reqLevel":77,"incPAD":46,"incMHP":300,"attackSpeed":3,"tuc":7,"price":30000,"reqJob":8}], // KMS389
[1372017,"가로등","Streetlight",41,{"reqLevel":41,"reqLUK":40,"incPAD":38,"incMAD":56,"incINT":1,"attackSpeed":5,"tuc":7,"price":200,"reqJob":0}], // KMS389
[1372018,"위저드 완드","Wizard Wand",18,{"reqLevel":18,"reqINT":35,"incPAD":30,"incMAD":58,"incINT":5,"attackSpeed":6,"tuc":7,"price":9100,"reqJob":2}], // KMS389
[1372019,"크로미","Cromi",38,{"reqLevel":38,"reqINT":115,"incPAD":39,"incMAD":73,"incINT":5,"attackSpeed":6,"tuc":7,"price":23000,"reqJob":2}], // KMS389
[1372020,"이블테일러","Evil Tale",48,{"reqLevel":48,"reqINT":145,"incPAD":45,"incMAD":83,"incINT":5,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":2}], // KMS389
[1372021,"엔젤윙즈","Angel Wings",58,{"reqLevel":58,"reqINT":175,"incPAD":51,"incMAD":93,"incINT":5,"attackSpeed":6,"tuc":7,"price":29000,"reqJob":2}], // KMS389
[1372022,"위저드 완드","Wizard Wand",18,{"reqLevel":18,"reqINT":35,"incPAD":30,"incMAD":58,"incINT":5,"attackSpeed":6,"tuc":5,"price":9100,"reqJob":2}], // KMS389
[1372023,"크로미","Cromi",38,{"reqLevel":38,"reqINT":115,"incPAD":39,"incMAD":73,"incINT":5,"attackSpeed":6,"tuc":5,"price":23000,"reqJob":2}], // KMS389
[1372024,"이블테일러","Evil Tale",48,{"reqLevel":48,"reqINT":145,"incPAD":45,"incMAD":83,"incINT":5,"attackSpeed":6,"tuc":5,"price":26000,"reqJob":2}], // KMS389
[1372025,"엔젤윙즈","Angel Wings",58,{"reqLevel":58,"reqINT":175,"incPAD":51,"incMAD":93,"incINT":5,"attackSpeed":6,"tuc":5,"price":29000,"reqJob":2}], // KMS389
[1372027,"위저드 완드","Wizard Wand",18,{"reqLevel":18,"reqINT":35,"incPAD":30,"incMAD":48,"attackSpeed":6,"tuc":7,"price":9100,"reqJob":2}], // KMS389
[1372028,"크로미","Cromi",38,{"reqLevel":38,"reqINT":115,"incPAD":39,"incMAD":63,"attackSpeed":6,"tuc":7,"price":23000,"reqJob":2}], // KMS389
[1372029,"이블테일러","Evil Tale",48,{"reqLevel":48,"reqINT":145,"incPAD":45,"incMAD":73,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":2}], // KMS389
[1372030,"엔젤윙즈","Angel Wings",58,{"reqLevel":58,"reqINT":175,"incPAD":51,"incMAD":83,"attackSpeed":6,"tuc":7,"price":29000,"reqJob":2}], // KMS389
[1372034,"메이플 샤이니 완드","Maple Shine Wand",64,{"reqLevel":64,"incPAD":49,"incMAD":80,"incMHP":100,"incMMP":100,"incINT":1,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":2}], // KMS389
[1372043,"초보 마법사의 완드","Beginner Magician's wand",8,{"reqLevel":8,"reqINT":20,"incPAD":16,"incMAD":25,"attackSpeed":6,"tuc":7,"price":1,"reqJob":2}], // KMS389
[1372049,"자쿰의 나뭇가지","Zakum's Tree Branch",10,{"reqLevel":10,"reqINT":4,"reqLUK":4,"incPAD":33,"incMAD":55,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":0}], // KMS389
[1372050,"발록의 마기코라스","Balrog's Magicodar ",88,{"reqLevel":88,"reqINT":265,"incPAD":69,"incMAD":105,"incINT":1,"attackSpeed":6,"tuc":8,"price":36000,"reqJob":2}], // KMS389
[1372051,"발록의 피닉스 완드","Balrog's Phoenix Wand ",78,{"reqLevel":78,"reqINT":235,"incPAD":57,"incMAD":93,"attackSpeed":6,"tuc":8,"price":32000,"reqJob":2}], // KMS389
[1372053,"페페킹의 위저드 완드","King Pepe Wizard Wand",33,{"reqLevel":33,"reqINT":100,"incPAD":33,"incMAD":53,"attackSpeed":6,"tuc":7,"price":1,"reqJob":2}], // KMS389
[1372056,"메이플 샤이니 완드","메이플 샤이니 완드",59,{"reqLevel":59,"incPAD":49,"incMAD":80,"incMHP":100,"incMMP":100,"incINT":1,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":2}], // KMS389
[1372059,"네오 피닉스 완드","Neo Phoenix Wand",83,{"reqLevel":83,"reqINT":235,"incPAD":57,"incMAD":93,"attackSpeed":6,"tuc":7,"price":32000,"reqJob":2}], // KMS389
[1372060,"메지션의 메탈 완드","Magician's Metal Wand",8,{"reqLevel":8,"incPAD":21,"incMAD":33,"incINT":2,"attackSpeed":6,"tuc":7,"price":10,"reqJob":2}], // KMS389
[1372061,"모험가의 크리스탈 완드","Explorer's Crystal Wand",30,{"reqLevel":30,"incPAD":33,"incMAD":53,"incINT":5,"incLUK":4,"attackSpeed":6,"tuc":7,"price":200,"reqJob":2}], // KMS389
[1372062,"딸기맛 소프트 완드","Strawberry Soft Serve Wand",10,{"reqLevel":10,"incPAD":33,"incMAD":53,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":2}], // KMS389
[1372071,"메이플 파이롭 완드","메이플 파이롭 완드",77,{"reqLevel":77,"incPAD":56,"incMAD":91,"incMHP":150,"incMMP":150,"incINT":2,"attackSpeed":5,"tuc":7,"price":31000,"reqJob":2}], // KMS389
[1372073,"카오스 자쿰의 나뭇가지","Chaos Zakum's Tree Branch",50,{"reqLevel":50,"reqINT":9,"reqLUK":9,"incPAD":60,"incMAD":90,"attackSpeed":6,"tuc":7,"price":84000,"reqJob":0}], // KMS389
[1382009,"메이플 스태프","Maple Staff",35,{"reqLevel":35,"incPAD":35,"incMAD":48,"incMHP":100,"attackSpeed":6,"tuc":7,"price":4900,"reqJob":2}], // KMS389
[1382012,"메이플 라마 스태프","Maple Lama Staff",43,{"reqLevel":43,"incPAD":39,"incMAD":58,"incMHP":100,"incMMP":50,"attackSpeed":6,"tuc":7,"price":10000,"reqJob":2}], // KMS389
[1382014,"손가지장","Sun Quan Staff",52,{"reqLevel":52,"reqINT":155,"incPAD":41,"incMAD":70,"incMMP":30,"incINT":3,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":2}], // KMS389
[1382015,"독버섯","Poison Mushroom",30,{"reqLevel":30,"incPAD":30,"incMAD":45,"incMHP":50,"attackSpeed":4,"tuc":7,"price":200,"reqJob":2}], // KMS389
[1382020,"아크 스태프","Arc Staff",35,{"reqLevel":35,"reqINT":108,"incPAD":41,"incMAD":70,"incINT":5,"attackSpeed":8,"tuc":7,"price":12000,"reqJob":2}], // KMS389
[1382021,"쏜즈","Thorns",45,{"reqLevel":45,"reqINT":138,"incPAD":47,"incMAD":80,"incINT":5,"attackSpeed":8,"tuc":7,"price":17000,"reqJob":2}], // KMS389
[1382022,"이블윙즈","Evil Wings",55,{"reqLevel":55,"reqINT":168,"incPAD":53,"incMAD":90,"incINT":5,"attackSpeed":4,"tuc":7,"price":23000,"reqJob":2}], // KMS389
[1382023,"레이든 스태프","Dark Ritual",65,{"reqLevel":65,"reqINT":198,"incPAD":59,"incMAD":100,"incINT":5,"attackSpeed":8,"tuc":7,"price":28000,"reqJob":2}], // KMS389
[1382024,"케이그","Kage",75,{"reqLevel":75,"reqINT":228,"incPAD":65,"incMAD":110,"incINT":5,"attackSpeed":8,"tuc":7,"price":34000,"reqJob":2}], // KMS389
[1382025,"아크 스태프","Arc Staff",35,{"reqLevel":35,"reqINT":108,"incPAD":41,"incMAD":70,"incINT":5,"attackSpeed":8,"tuc":5,"price":12000,"reqJob":2}], // KMS389
[1382026,"쏜즈","Thorns",45,{"reqLevel":45,"reqINT":138,"incPAD":47,"incMAD":80,"incINT":5,"attackSpeed":8,"tuc":5,"price":17000,"reqJob":2}], // KMS389
[1382027,"이블윙즈","Evil Wings",55,{"reqLevel":55,"reqINT":168,"incPAD":53,"incMAD":90,"incINT":5,"attackSpeed":4,"tuc":5,"price":23000,"reqJob":2}], // KMS389
[1382028,"레이든 스태프","Dark Ritual",65,{"reqLevel":65,"reqINT":198,"incPAD":59,"incMAD":100,"incINT":5,"attackSpeed":8,"tuc":5,"price":28000,"reqJob":2}], // KMS389
[1382029,"케이그","Kage",75,{"reqLevel":75,"reqINT":228,"incPAD":65,"incMAD":110,"incINT":5,"attackSpeed":8,"tuc":5,"price":34000,"reqJob":2}], // KMS389
[1382030,"아크 스태프","Arc Staff",35,{"reqLevel":35,"reqINT":108,"incPAD":41,"incMAD":60,"attackSpeed":8,"tuc":7,"price":12000,"reqJob":2}], // KMS389
[1382031,"쏜즈","Thorns",45,{"reqLevel":45,"reqINT":138,"incPAD":47,"incMAD":70,"attackSpeed":8,"tuc":7,"price":17000,"reqJob":2}], // KMS389
[1382032,"이블윙즈","Evil Wings",55,{"reqLevel":55,"reqINT":168,"incPAD":53,"incMAD":80,"attackSpeed":4,"tuc":7,"price":23000,"reqJob":2}], // KMS389
[1382033,"레이든 스태프","Dark Ritual",65,{"reqLevel":65,"reqINT":198,"incPAD":59,"incMAD":90,"attackSpeed":8,"tuc":7,"price":28000,"reqJob":2}], // KMS389
[1382034,"케이그","Kage",75,{"reqLevel":75,"reqINT":228,"incPAD":65,"incMAD":100,"attackSpeed":8,"tuc":7,"price":34000,"reqJob":2}], // KMS389
[1382039,"메이플 위덤 스태프","Maple Wisdom Staff",64,{"reqLevel":64,"incPAD":50,"incMAD":80,"incMHP":150,"incMMP":50,"incINT":1,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":2}], // KMS389
[1382040,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqINT":92,"incPAD":30,"incMAD":44,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":2}], // KMS389
[1382042,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":38,"incMAD":60,"incMHP":50,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"attackSpeed":5,"tuc":7,"price":900,"reqJob":2}], // KMS389
[1382058,"레바테인","Laevateinn",105,{"reqLevel":105,"reqINT":318,"incPAD":77,"incMAD":120,"incMMP":70,"incINT":1,"attackSpeed":8,"tuc":7,"price":47000,"reqJob":2}], // KMS389
[1382066,"발록의 케이그","Balrog's Kage",85,{"reqLevel":85,"reqINT":258,"incPAD":65,"incMAD":100,"attackSpeed":8,"tuc":8,"price":34000,"reqJob":2}], // KMS389
[1382067,"발록의 블루마린","Balrog's Blue Marine ",95,{"reqLevel":95,"reqINT":288,"incPAD":71,"incMAD":110,"attackSpeed":8,"tuc":8,"price":41000,"reqJob":2}], // KMS389
[1382068,"베인윙즈","Bain Wings  ",58,{"reqLevel":58,"incPAD":53,"incMAD":85,"attackSpeed":4,"tuc":7,"price":21000,"reqJob":2}], // KMS389
[1382070,"페페킹의 페탈 스태프","King Pepe Petal Staff",35,{"reqLevel":35,"reqINT":108,"incPAD":38,"incMAD":55,"attackSpeed":8,"tuc":7,"price":1,"reqJob":2}], // KMS389
[1382074,"메이플 스태프","메이플 스태프",30,{"reqLevel":30,"incPAD":35,"incMAD":48,"incMHP":100,"attackSpeed":6,"tuc":7,"price":4900,"reqJob":2}], // KMS389
[1382075,"메이플 라마 스태프","메이플 라마 스태프",38,{"reqLevel":38,"incPAD":39,"incMAD":58,"incMHP":100,"incMMP":50,"attackSpeed":6,"tuc":7,"price":10000,"reqJob":2}], // KMS389
[1382076,"메이플 위덤 스태프","메이플 위덤 스태프",59,{"reqLevel":59,"incPAD":50,"incMAD":80,"incMHP":150,"incMMP":50,"incINT":1,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":2}], // KMS389
[1382093,"메이플 파이롭 스태프","메이플 파이롭 스태프",77,{"reqLevel":77,"incPAD":61,"incMAD":93,"incMHP":200,"incMMP":80,"incINT":2,"attackSpeed":6,"tuc":7,"price":31000,"reqJob":2}], // KMS389
[1382100,"초보 마법사의 스태프","Beginner Magician's Staff",10,{"reqLevel":10,"reqINT":20,"incPAD":21,"incMAD":27,"attackSpeed":8,"tuc":7,"price":1,"reqJob":2}], // KMS389
[1382101,"레볼루션 스태프","Revolution Staff",30,{"reqLevel":30,"incPAD":32,"incMAD":46,"attackSpeed":6,"tuc":7,"price":1,"reqJob":2}], // KMS389
[1402019,"왕푸","Scimitar",20,{"reqLevel":20,"reqSTR":70,"incPAD":60,"incSTR":5,"attackSpeed":6,"tuc":7,"price":7900,"reqJob":1}], // KMS389
[1402020,"호검","Lion's Fang",35,{"reqLevel":35,"reqSTR":115,"incPAD":80,"incSTR":5,"attackSpeed":6,"tuc":7,"price":23000,"reqJob":1}], // KMS389
[1402021,"그리스","Sparta",50,{"reqLevel":50,"reqSTR":155,"incPAD":90,"incSTR":5,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":1}], // KMS389
[1402022,"그륜힐","Doombringer",60,{"reqLevel":60,"reqSTR":190,"incPAD":95,"incSTR":5,"attackSpeed":6,"tuc":7,"price":29000,"reqJob":1}], // KMS389
[1402023,"그레이트 로헨","Heaven's Gate",70,{"reqLevel":70,"reqSTR":220,"incPAD":100,"incSTR":5,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1402024,"왕푸","Scimitar",20,{"reqLevel":20,"reqSTR":70,"incPAD":60,"incSTR":5,"attackSpeed":6,"tuc":5,"price":7900,"reqJob":1}], // KMS389
[1402025,"호검","Lion's Fang",35,{"reqLevel":35,"reqSTR":115,"incPAD":80,"incSTR":5,"attackSpeed":6,"tuc":5,"price":23000,"reqJob":1}], // KMS389
[1402026,"그리스","Sparta",50,{"reqLevel":50,"reqSTR":155,"incPAD":90,"incSTR":5,"attackSpeed":6,"tuc":5,"price":26000,"reqJob":1}], // KMS389
[1402027,"그륜힐","Doombringer",60,{"reqLevel":60,"reqSTR":190,"incPAD":95,"incSTR":5,"attackSpeed":6,"tuc":5,"price":29000,"reqJob":1}], // KMS389
[1402028,"그레이트 로헨","Heaven's Gate",70,{"reqLevel":70,"reqSTR":220,"incPAD":100,"incSTR":5,"attackSpeed":6,"tuc":5,"price":33000,"reqJob":1}], // KMS389
[1402030,"왕푸","Scimitar",20,{"reqLevel":20,"reqSTR":70,"incPAD":50,"attackSpeed":6,"tuc":7,"price":7900,"reqJob":1}], // KMS389
[1402031,"호검","Lion's Fang",35,{"reqLevel":35,"reqSTR":115,"incPAD":70,"attackSpeed":6,"tuc":7,"price":23000,"reqJob":1}], // KMS389
[1402032,"그리스","Sparta",50,{"reqLevel":50,"reqSTR":155,"incPAD":80,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":1}], // KMS389
[1402033,"그륜힐","Doombringer",60,{"reqLevel":60,"reqSTR":190,"incPAD":85,"attackSpeed":6,"tuc":7,"price":29000,"reqJob":1}], // KMS389
[1402034,"그레이트 로헨","Heaven's Gate",70,{"reqLevel":70,"reqSTR":220,"incPAD":90,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1402039,"메이플 소울 로헨","Maple Soul Rohen",64,{"reqLevel":64,"incPAD":83,"incSTR":4,"incACC":35,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":1}], // KMS389
[1402040,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqSTR":100,"incPAD":50,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1402041,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":70,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1402056,"발록의 청운검","Balrog's Blue Screamer ",80,{"reqLevel":80,"reqSTR":250,"incPAD":90,"attackSpeed":6,"tuc":8,"price":33000,"reqJob":1}], // KMS389
[1402057,"발록의 그레이트 로헨","Heaven's Gate of Balrog ",80,{"reqLevel":80,"reqSTR":250,"incPAD":90,"attackSpeed":6,"tuc":8,"price":33000,"reqJob":1}], // KMS389
[1402058,"발록의 참마도","Balrog's Berzerker ",90,{"reqLevel":90,"reqSTR":280,"incPAD":95,"attackSpeed":8,"tuc":8,"price":43000,"reqJob":1}], // KMS389
[1402059,"발록의 라 투핸더","Devil's Sunrise of Balrog ",90,{"reqLevel":90,"reqSTR":280,"incPAD":95,"attackSpeed":6,"tuc":8,"price":43000,"reqJob":1}], // KMS389
[1402062,"베인스워드","Bain Sword ",58,{"reqLevel":58,"incPAD":83,"attackSpeed":5,"tuc":7,"price":25000,"reqJob":1}], // KMS389
[1402064,"페페킹의 하이랜더","King Pepe Highlander",35,{"reqLevel":35,"reqSTR":115,"incPAD":60,"attackSpeed":6,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1402068,"메이플 소울 로헨","메이플 소울 로헨",59,{"reqLevel":59,"incPAD":83,"incSTR":4,"incACC":35,"attackSpeed":6,"tuc":7,"price":26000,"reqJob":1}], // KMS389
[1402073,"아스카론","Askaron",105,{"reqLevel":105,"reqSTR":325,"incPAD":103,"incSTR":1,"incDEX":1,"attackSpeed":6,"tuc":7,"price":54000,"reqJob":1}], // KMS389
[1402074,"네오 그레이트 로헨","Neo Heaven's Gate",85,{"reqLevel":85,"reqSTR":265,"incPAD":93,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":1}], // KMS389
[1402076,"검사의 양손검","",10,{"reqLevel":10,"incPAD":40,"incSTR":2,"attackSpeed":6,"tuc":7,"price":10,"reqJob":1}], // KMS389
[1402077,"모험가의 쟈드","",30,{"reqLevel":30,"incPAD":60,"incSTR":5,"incDEX":4,"attackSpeed":6,"tuc":7,"price":200,"reqJob":1}], // KMS389
[1402085,"메이플 파이롭 로헨","메이플 파이롭 로헨",77,{"reqLevel":77,"incPAD":89,"incSTR":5,"incACC":40,"attackSpeed":6,"tuc":7,"price":32000,"reqJob":1}], // KMS389
[1412011,"메이플 투핸디드 엑스","Maple Dragon Axe",43,{"reqLevel":43,"incPAD":68,"incSTR":3,"incACC":30,"attackSpeed":6,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1412013,"라이징","The Rising",35,{"reqLevel":35,"reqSTR":115,"incPAD":82,"incSTR":5,"attackSpeed":7,"tuc":7,"price":16000,"reqJob":1}], // KMS389
[1412014,"샤이닝","The Shining",50,{"reqLevel":50,"reqSTR":160,"incPAD":92,"incSTR":5,"attackSpeed":6,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1412015,"크로노","Chrono",60,{"reqLevel":60,"reqSTR":190,"incPAD":97,"incSTR":5,"attackSpeed":7,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1412016,"헬리오스","Helios",70,{"reqLevel":70,"reqSTR":220,"incPAD":102,"incSTR":5,"attackSpeed":6,"tuc":7,"price":34000,"reqJob":1}], // KMS389
[1412017,"라이징","The Rising",35,{"reqLevel":35,"reqSTR":115,"incPAD":82,"incSTR":5,"attackSpeed":7,"tuc":5,"price":16000,"reqJob":1}], // KMS389
[1412018,"샤이닝","The Shining",50,{"reqLevel":50,"reqSTR":160,"incPAD":92,"incSTR":5,"attackSpeed":6,"tuc":5,"price":22000,"reqJob":1}], // KMS389
[1412019,"크로노","Chrono",60,{"reqLevel":60,"reqSTR":190,"incPAD":97,"incSTR":5,"attackSpeed":7,"tuc":5,"price":28000,"reqJob":1}], // KMS389
[1412020,"헬리오스","Helios",70,{"reqLevel":70,"reqSTR":220,"incPAD":102,"incSTR":5,"attackSpeed":6,"tuc":5,"price":34000,"reqJob":1}], // KMS389
[1412022,"라이징","The Rising",35,{"reqLevel":35,"reqSTR":115,"incPAD":72,"attackSpeed":7,"tuc":7,"price":16000,"reqJob":1}], // KMS389
[1412023,"샤이닝","The Shining",50,{"reqLevel":50,"reqSTR":160,"incPAD":82,"attackSpeed":6,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1412024,"크로노","Chrono",60,{"reqLevel":60,"reqSTR":190,"incPAD":87,"attackSpeed":7,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1412025,"헬리오스","Helios",70,{"reqLevel":70,"reqSTR":220,"incPAD":92,"attackSpeed":6,"tuc":7,"price":34000,"reqJob":1}], // KMS389
[1412027,"메이플 데몬엑스","Maple Demon Axe",64,{"reqLevel":64,"incPAD":85,"incSTR":4,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1412028,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqSTR":100,"incPAD":52,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1412029,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":70,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1412038,"발록의 헬리오스","Balrog's Helios ",80,{"reqLevel":80,"reqSTR":250,"incPAD":92,"attackSpeed":6,"tuc":8,"price":34000,"reqJob":1}], // KMS389
[1412039,"발록의 클로니안 엑스","Balrog's Colonian Axe ",90,{"reqLevel":90,"reqSTR":280,"incPAD":97,"attackSpeed":6,"tuc":8,"price":40000,"reqJob":1}], // KMS389
[1412042,"페페킹의 니암","King Pepe Niam",35,{"reqLevel":35,"reqSTR":115,"incPAD":62,"attackSpeed":7,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1412043,"메이플 투핸디드 엑스","메이플 투핸디드 엑스",38,{"reqLevel":38,"incPAD":68,"incSTR":3,"incACC":30,"attackSpeed":6,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1412044,"메이플 데몬엑스","메이플 데몬엑스",59,{"reqLevel":59,"incPAD":85,"incSTR":4,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1412047,"모험가의 버드빌","Explorer's Sabretooth",30,{"reqLevel":30,"incPAD":62,"incSTR":5,"incDEX":4,"attackSpeed":7,"tuc":7,"price":200,"reqJob":1}], // KMS389
[1412055,"메이플 파이롭 배틀엑스","메이플 파이롭 배틀엑스",77,{"reqLevel":77,"incPAD":91,"incSTR":5,"incACC":40,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1422011,"사케(일본주)","Sake Bottle",30,{"reqLevel":30,"reqSTR":110,"incPAD":100,"attackSpeed":6,"tuc":7,"price":2300,"reqJob":-1}], // KMS389
[1422014,"메이플 빅 모울","Maple Doom Singer",43,{"reqLevel":43,"incPAD":68,"incSTR":5,"incACC":30,"attackSpeed":7,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1422015,"골든 모울","Golden Mole",35,{"reqLevel":35,"reqSTR":115,"incPAD":82,"incSTR":5,"attackSpeed":7,"tuc":7,"price":17000,"reqJob":1}], // KMS389
[1422016,"플루튬","The Blessing",50,{"reqLevel":50,"reqSTR":160,"incPAD":92,"incSTR":5,"attackSpeed":7,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1422017,"호프만","Gigantic Sledge",60,{"reqLevel":60,"reqSTR":190,"incPAD":97,"incSTR":5,"attackSpeed":7,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1422018,"크롬","The Morningstar",70,{"reqLevel":70,"reqSTR":220,"incPAD":102,"incSTR":5,"attackSpeed":6,"tuc":7,"price":34000,"reqJob":1}], // KMS389
[1422019,"골든 모울","Golden Mole",35,{"reqLevel":35,"reqSTR":115,"incPAD":82,"incSTR":5,"attackSpeed":7,"tuc":5,"price":17000,"reqJob":1}], // KMS389
[1422020,"플루튬","The Blessing",50,{"reqLevel":50,"reqSTR":160,"incPAD":92,"incSTR":5,"attackSpeed":7,"tuc":5,"price":22000,"reqJob":1}], // KMS389
[1422021,"호프만","Gigantic Sledge",60,{"reqLevel":60,"reqSTR":190,"incPAD":97,"incSTR":5,"attackSpeed":7,"tuc":5,"price":28000,"reqJob":1}], // KMS389
[1422022,"크롬","The Morningstar",70,{"reqLevel":70,"reqSTR":220,"incPAD":102,"incSTR":5,"attackSpeed":6,"tuc":5,"price":34000,"reqJob":1}], // KMS389
[1422023,"골든 모울","Golden Mole",35,{"reqLevel":35,"reqSTR":115,"incPAD":72,"attackSpeed":7,"tuc":7,"price":17000,"reqJob":1}], // KMS389
[1422024,"플루튬","The Blessing",50,{"reqLevel":50,"reqSTR":160,"incPAD":82,"attackSpeed":7,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1422025,"호프만","Gigantic Sledge",60,{"reqLevel":60,"reqSTR":190,"incPAD":87,"attackSpeed":7,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1422026,"크롬","The Morningstar",70,{"reqLevel":70,"reqSTR":220,"incPAD":92,"attackSpeed":6,"tuc":7,"price":34000,"reqJob":1}], // KMS389
[1422029,"메이플 벨제트","Maple Belzet",64,{"reqLevel":64,"incPAD":85,"incSTR":6,"incACC":35,"attackSpeed":7,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1422032,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqSTR":95,"incPAD":52,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1422033,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":70,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1422042,"발록의 크롬","Balrog's Morningstar",80,{"reqLevel":80,"reqSTR":250,"incPAD":92,"attackSpeed":6,"tuc":8,"price":34000,"reqJob":1}], // KMS389
[1422043,"발록의 레오마이트","Balrog's Leomite ",90,{"reqLevel":90,"reqSTR":280,"incPAD":97,"attackSpeed":7,"tuc":8,"price":40000,"reqJob":1}], // KMS389
[1422045,"페페킹의 빅해머","King Pepe Big Hammer",35,{"reqLevel":35,"reqSTR":115,"incPAD":62,"attackSpeed":7,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1422046,"메이플 빅 모울","메이플 빅 모울",38,{"reqLevel":38,"incPAD":68,"incSTR":5,"incACC":30,"attackSpeed":7,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1422047,"메이플 벨제트","메이플 벨제트",59,{"reqLevel":59,"incPAD":85,"incSTR":6,"incACC":35,"attackSpeed":7,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1422049,"모험가의 타이탄","Explorer's Titan",30,{"reqLevel":30,"incPAD":62,"incSTR":5,"incDEX":4,"attackSpeed":7,"tuc":7,"price":200,"reqJob":1}], // KMS389
[1422057,"메이플 파이롭 모울","메이플 파이롭 모울",77,{"reqLevel":77,"incPAD":91,"incSTR":7,"incACC":40,"attackSpeed":7,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1432009,"죽창","Bamboo Spear",20,{"reqLevel":20,"incPAD":43,"attackSpeed":5,"tuc":7,"price":3500,"reqJob":0}], // KMS389
[1432012,"메이플 스피어","Maple Impaler",43,{"reqLevel":43,"incPAD":65,"incSTR":1,"incACC":30,"attackSpeed":5,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1432015,"스키_레드","Red Ski",13,{"reqLevel":13,"incPAD":35,"incMHP":50,"attackSpeed":6,"tuc":7,"price":900,"reqJob":0}], // KMS389
[1432016,"스키_오렌지","Orange Ski",33,{"reqLevel":33,"incPAD":55,"incMMP":50,"attackSpeed":6,"tuc":7,"price":900,"reqJob":0}], // KMS389
[1432017,"스키_그린","Green Ski",55,{"reqLevel":55,"incPAD":78,"incSTR":2,"incDEX":2,"attackSpeed":6,"tuc":7,"price":3000,"reqJob":0}], // KMS389
[1432018,"스키_스카이","Sky Ski",85,{"reqLevel":85,"incPAD":94,"incACC":10,"attackSpeed":6,"tuc":7,"price":3000,"reqJob":0}], // KMS389
[1432019,"삼지창","Forked Spear",20,{"reqLevel":20,"reqSTR":70,"incPAD":62,"incSTR":5,"attackSpeed":6,"tuc":7,"price":3300,"reqJob":1}], // KMS389
[1432020,"장팔사모","Serpent's Tongue",35,{"reqLevel":35,"reqSTR":115,"incPAD":82,"incSTR":5,"attackSpeed":6,"tuc":7,"price":17000,"reqJob":1}], // KMS389
[1432021,"십자창","Holy Spear",50,{"reqLevel":50,"reqSTR":160,"incPAD":92,"incSTR":5,"attackSpeed":6,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1432022,"스페판","Redemption",60,{"reqLevel":60,"reqSTR":190,"incPAD":97,"incSTR":5,"incACC":3,"attackSpeed":6,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1432023,"호진공창","Omega Spear",70,{"reqLevel":70,"reqSTR":220,"incPAD":102,"incSTR":5,"attackSpeed":6,"tuc":7,"price":34000,"reqJob":1}], // KMS389
[1432024,"삼지창","Forked Spear",20,{"reqLevel":20,"reqSTR":70,"incPAD":62,"incSTR":5,"attackSpeed":6,"tuc":5,"price":3300,"reqJob":1}], // KMS389
[1432025,"장팔사모","Serpent's Tongue",35,{"reqLevel":35,"reqSTR":115,"incPAD":82,"incSTR":5,"attackSpeed":6,"tuc":5,"price":17000,"reqJob":1}], // KMS389
[1432026,"십자창","Holy Spear",50,{"reqLevel":50,"reqSTR":160,"incPAD":92,"incSTR":5,"attackSpeed":6,"tuc":5,"price":22000,"reqJob":1}], // KMS389
[1432027,"스페판","Redemption",60,{"reqLevel":60,"reqSTR":190,"incPAD":97,"incSTR":5,"incACC":3,"attackSpeed":6,"tuc":5,"price":28000,"reqJob":1}], // KMS389
[1432028,"호진공창","Omega Spear",70,{"reqLevel":70,"reqSTR":220,"incPAD":102,"incSTR":5,"attackSpeed":6,"tuc":5,"price":34000,"reqJob":1}], // KMS389
[1432031,"삼지창","Forked Spear",20,{"reqLevel":20,"reqSTR":70,"incPAD":52,"attackSpeed":6,"tuc":7,"price":3300,"reqJob":1}], // KMS389
[1432032,"장팔사모","Serpent's Tongue",35,{"reqLevel":35,"reqSTR":115,"incPAD":72,"attackSpeed":6,"tuc":7,"price":17000,"reqJob":1}], // KMS389
[1432033,"십자창","Holy Spear",50,{"reqLevel":50,"reqSTR":160,"incPAD":82,"attackSpeed":6,"tuc":7,"price":22000,"reqJob":1}], // KMS389
[1432034,"스페판","Redemption",60,{"reqLevel":60,"reqSTR":190,"incPAD":87,"incACC":3,"attackSpeed":6,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1432035,"호진공창","Omega Spear",70,{"reqLevel":70,"reqSTR":220,"incPAD":92,"attackSpeed":6,"tuc":7,"price":34000,"reqJob":1}], // KMS389
[1432040,"메이플 베리트 스피어","Maple Soul Spear",64,{"reqLevel":64,"incPAD":85,"incSTR":2,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1432041,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqSTR":100,"incPAD":52,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1432042,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":70,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1432054,"발록의 호진공창","Balrog's Omega Spear ",80,{"reqLevel":80,"reqSTR":250,"incPAD":92,"attackSpeed":6,"tuc":8,"price":34000,"reqJob":1}], // KMS389
[1432055,"발록의 페어프로즌","Balrog's Fairfrozen ",90,{"reqLevel":90,"reqSTR":280,"incPAD":97,"attackSpeed":6,"tuc":8,"price":40000,"reqJob":1}], // KMS389
[1432057,"페페킹의 나카마키","King Pepe Nakamaki",35,{"reqLevel":35,"reqSTR":115,"incPAD":62,"attackSpeed":6,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1432058,"메이플 스피어","메이플 스피어",38,{"reqLevel":38,"incPAD":65,"incSTR":1,"incACC":30,"attackSpeed":5,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1432059,"메이플 베리트 스피어","메이플 베리트 스피어",59,{"reqLevel":59,"incPAD":85,"incSTR":2,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1432066,"벨룸 스피어","Bellum Spear",105,{"reqLevel":105,"reqSTR":325,"incPAD":105,"incSTR":1,"incDEX":1,"attackSpeed":6,"tuc":7,"price":54000,"reqJob":1}], // KMS389
[1432067,"모험가의 제코","Explorer's Zeco",30,{"reqLevel":30,"incPAD":62,"incSTR":5,"incDEX":4,"attackSpeed":6,"tuc":7,"price":200,"reqJob":1}], // KMS389
[1432075,"메이플 파이롭 스피어","메이플 파이롭 스피어",77,{"reqLevel":77,"incPAD":91,"incSTR":3,"incACC":40,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":1}], // KMS389
[1442002,"커터문","Eviscerator",120,{"reqLevel":120,"reqSTR":310,"incPAD":102,"attackSpeed":9,"tuc":7,"price":53000,"reqJob":1}], // KMS389
[1442011,"서핑보드","Surfboard",30,{"reqLevel":30,"incPAD":48,"incJump":5,"attackSpeed":8,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442018,"냉동참치","Frozen Tuna",20,{"reqLevel":20,"reqSTR":80,"incPAD":85,"attackSpeed":9,"tuc":7,"price":1600,"reqJob":-1}], // KMS389
[1442021,"노란 대걸레","Yellow Mop",13,{"reqLevel":13,"incPAD":24,"attackSpeed":9,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442022,"흰색 대걸레","White Mop",65,{"reqLevel":65,"reqSTR":230,"incPAD":84,"attackSpeed":6,"tuc":7,"price":12000,"reqJob":0}], // KMS389
[1442023,"남색 대걸레","Maroon Mop",36,{"reqLevel":36,"reqSTR":130,"incPAD":220,"attackSpeed":9,"tuc":7,"price":1,"reqJob":-1}], // KMS389
[1442024,"메이플 폴암","Maple Scorpio",43,{"reqLevel":43,"incPAD":68,"incSTR":2,"incACC":30,"attackSpeed":6,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1442025,"청룡언월도","Guan Yu Pole Arm",48,{"reqLevel":48,"reqSTR":4,"reqDEX":4,"reqINT":4,"reqLUK":4,"incPAD":71,"incSTR":2,"incDEX":2,"incACC":30,"attackSpeed":6,"tuc":7,"price":17000,"reqJob":0}], // KMS389
[1442026,"빨간색 서핑보드","Red Surfboard",95,{"reqLevel":95,"incPAD":99,"incSpeed":5,"attackSpeed":7,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442027,"초록색 서핑보드","Green Surfboard",55,{"reqLevel":55,"incPAD":75,"incDEX":2,"attackSpeed":6,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442028,"검정색 서핑보드","Black Surfboard",45,{"reqLevel":45,"incPAD":64,"incSTR":2,"attackSpeed":6,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442029,"황금색 서핑보드","Gold Surfboard",15,{"reqLevel":15,"incPAD":39,"incJump":5,"attackSpeed":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442031,"구룡도","The Nine Dragons",35,{"reqLevel":35,"reqSTR":115,"incPAD":82,"incSTR":5,"attackSpeed":6,"tuc":7,"price":17000,"reqJob":1}], // KMS389
[1442032,"방천극","Skylar",50,{"reqLevel":50,"reqSTR":160,"incPAD":92,"incSTR":5,"attackSpeed":8,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1442034,"월아산","Eclipse",70,{"reqLevel":70,"reqSTR":220,"incPAD":102,"incSTR":5,"attackSpeed":7,"tuc":7,"price":38000,"reqJob":1}], // KMS389
[1442035,"구룡도","The Nine Dragons",35,{"reqLevel":35,"reqSTR":115,"incPAD":82,"incSTR":5,"attackSpeed":6,"tuc":5,"price":17000,"reqJob":1}], // KMS389
[1442036,"방천극","Skylar",50,{"reqLevel":50,"reqSTR":160,"incPAD":92,"incSTR":5,"attackSpeed":8,"tuc":5,"price":28000,"reqJob":1}], // KMS389
[1442038,"월아산","Eclipse",70,{"reqLevel":70,"reqSTR":220,"incPAD":102,"incSTR":5,"attackSpeed":7,"tuc":5,"price":38000,"reqJob":1}], // KMS389
[1442040,"구룡도","The Nine Dragons",35,{"reqLevel":35,"reqSTR":115,"incPAD":72,"attackSpeed":6,"tuc":7,"price":17000,"reqJob":1}], // KMS389
[1442041,"방천극","Skylar",50,{"reqLevel":50,"reqSTR":160,"incPAD":82,"attackSpeed":8,"tuc":7,"price":28000,"reqJob":1}], // KMS389
[1442043,"월아산","Eclipse",70,{"reqLevel":70,"reqSTR":220,"incPAD":92,"attackSpeed":7,"tuc":7,"price":38000,"reqJob":1}], // KMS389
[1442046,"슈퍼 스노우보드","Super Snowboard",50,{"reqLevel":50,"incPAD":75,"incMAD":75,"incSpeed":20,"attackSpeed":5,"tuc":7,"price":12000,"reqJob":0}], // KMS389
[1442050,"화이트캔디","White Valentine Rose",24,{"reqLevel":24,"incPAD":49,"attackSpeed":6,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442051,"메이플 카르스탄","Maple Karstan",64,{"reqLevel":64,"incPAD":85,"incSTR":3,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1442052,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqSTR":100,"incPAD":52,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1442053,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":70,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1442054,"빨간색 서핑보드","Red Surfboard",15,{"reqLevel":15,"incPAD":39,"incSpeed":5,"attackSpeed":7,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442055,"연두색 서핑보드","Green Surfboard",45,{"reqLevel":45,"incPAD":64,"incSpeed":5,"attackSpeed":6,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442056,"하늘색 서핑보드","Sky Blue Surfboard",55,{"reqLevel":55,"incPAD":75,"incSpeed":5,"attackSpeed":6,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442057,"보라색 서핑보드","Purple Surfboard",95,{"reqLevel":95,"incPAD":99,"incSpeed":5,"attackSpeed":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442074,"발록의 월아산","Balrog's Eclipse ",80,{"reqLevel":80,"reqSTR":250,"incPAD":92,"attackSpeed":7,"tuc":8,"price":38000,"reqJob":1}], // KMS389
[1442075,"발록의 핼버드","Balrog's Hellslayer ",90,{"reqLevel":90,"reqSTR":280,"incPAD":97,"attackSpeed":8,"tuc":8,"price":43000,"reqJob":1}], // KMS389
[1442077,"연습용 폴암","Practice Polearm",10,{"reqLevel":10,"incPAD":30,"attackSpeed":8,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1442078,"베인 폴암","Bain Pole Arm ",58,{"reqLevel":58,"incPAD":86,"attackSpeed":6,"tuc":7,"price":31000,"reqJob":1}], // KMS389
[1442079,"기본 폴암","Basic Polearm ",0,{"incPAD":15,"attackSpeed":8,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1442080,"스틸 폴암","Steel Polearm",30,{"reqLevel":30,"reqSTR":100,"incPAD":62,"attackSpeed":8,"tuc":7,"price":11000,"reqJob":1}], // KMS389
[1442081,"트루의 미스릴 폴암","Tru's Mithril Polearm",28,{"reqLevel":28,"incPAD":52,"attackSpeed":8,"price":1,"reqJob":1}], // KMS389
[1442082,"페페킹의 도끼 폴암","King Pepe Axe Polearm",35,{"reqLevel":35,"reqSTR":115,"incPAD":62,"attackSpeed":8,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1442083,"메이플 폴암","메이플 폴암",38,{"reqLevel":38,"incPAD":68,"incSTR":2,"incACC":30,"attackSpeed":6,"tuc":7,"price":12000,"reqJob":1}], // KMS389
[1442084,"메이플 카르스탄","메이플 카르스탄",59,{"reqLevel":59,"incPAD":85,"incSTR":3,"incACC":35,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":1}], // KMS389
[1442090,"모글레이","Machlear",105,{"reqLevel":105,"reqSTR":325,"incPAD":105,"attackSpeed":6,"tuc":7,"price":55000,"reqJob":1}], // KMS389
[1442091,"네오 월아산","Neo Eclipse",85,{"reqLevel":85,"reqSTR":265,"incPAD":95,"attackSpeed":7,"tuc":7,"price":43000,"reqJob":1}], // KMS389
[1442092,"미스릴 폴암","Mithril Polearm",20,{"reqLevel":20,"reqSTR":20,"incPAD":62,"incSTR":5,"attackSpeed":8,"tuc":7,"price":3300,"reqJob":1}], // KMS389
[1442093,"미스릴 폴암","Mithril Polearm",20,{"reqLevel":20,"reqSTR":20,"incPAD":62,"incSTR":5,"attackSpeed":8,"tuc":5,"price":3300,"reqJob":1}], // KMS389
[1442094,"모험가의 크레센트","Explorer's Crescent Polearm",30,{"reqLevel":30,"incPAD":62,"incSTR":5,"incDEX":4,"attackSpeed":8,"tuc":7,"price":200,"reqJob":1}], // KMS389
[1442104,"메이플 파이롭 핼버드","메이플 파이롭 핼버드",77,{"reqLevel":77,"incPAD":91,"incSTR":4,"incACC":40,"attackSpeed":6,"tuc":7,"price":37000,"reqJob":1}], // KMS389
[1442106,"설빙지도","Blizzard Polearm",30,{"reqLevel":30,"incPAD":60,"incSTR":1,"incACC":15,"attackSpeed":8,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1452016,"메이플 보우","Maple Bow",35,{"reqLevel":35,"incPAD":48,"incSpeed":7,"attackSpeed":5,"tuc":7,"price":6700,"reqJob":4}], // KMS389
[1452018,"마법 파괴 활","Bow of Magical Destruction",65,{"reqLevel":65,"incPAD":78,"incEVA":1,"attackSpeed":6,"tuc":7,"price":28000,"reqJob":4}], // KMS389
[1452022,"메이플 헌터스","Maple Soul Searcher",43,{"reqLevel":43,"incPAD":58,"incSpeed":7,"attackSpeed":5,"tuc":7,"price":6700,"reqJob":4}], // KMS389
[1452023,"조가지궁","Cao Cao Bow",54,{"reqLevel":54,"reqDEX":165,"incPAD":72,"incDEX":2,"incEVA":1,"incSpeed":5,"attackSpeed":5,"tuc":7,"price":28000,"reqJob":4}], // KMS389
[1452025,"메투스 블루","Blue Metus",90,{"reqLevel":90,"reqDEX":245,"incPAD":90,"incDEX":2,"attackSpeed":5,"tuc":7,"price":43000,"reqJob":4}], // KMS389
[1452026,"메투스 블랙","Black Metus",90,{"reqLevel":90,"reqDEX":245,"incPAD":90,"incEVA":5,"incSpeed":8,"attackSpeed":6,"tuc":7,"price":43000,"reqJob":4}], // KMS389
[1452027,"라이덴","Ryden",20,{"reqLevel":20,"reqDEX":65,"incPAD":55,"incDEX":4,"incACC":5,"attackSpeed":6,"tuc":7,"price":7900,"reqJob":4}], // KMS389
[1452028,"올림푸스","Olympus",35,{"reqLevel":35,"reqDEX":110,"incPAD":75,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":7,"price":23000,"reqJob":4}], // KMS389
[1452029,"봉황위궁","Asianic Bow",50,{"reqLevel":50,"reqDEX":160,"incPAD":85,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":7,"price":28000,"reqJob":4}], // KMS389
[1452030,"골든 힌켈","Golden Hinkel",60,{"reqLevel":60,"reqDEX":185,"incPAD":90,"incDEX":2,"incACC":5,"incSpeed":10,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":4}], // KMS389
[1452031,"다크 아룬드","Dark Arund",70,{"reqLevel":70,"reqDEX":205,"incPAD":95,"incDEX":2,"incACC":5,"incSpeed":10,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":4}], // KMS389
[1452032,"라이덴","Ryden",20,{"reqLevel":20,"reqDEX":65,"incPAD":55,"incDEX":4,"incACC":5,"attackSpeed":6,"tuc":5,"price":7900,"reqJob":4}], // KMS389
[1452033,"올림푸스","Olympus",35,{"reqLevel":35,"reqDEX":110,"incPAD":75,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":5,"price":23000,"reqJob":4}], // KMS389
[1452034,"봉황위궁","Asianic Bow",50,{"reqLevel":50,"reqDEX":160,"incPAD":85,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":5,"price":28000,"reqJob":4}], // KMS389
[1452035,"골든 힌켈","Golden Hinkel",60,{"reqLevel":60,"reqDEX":185,"incPAD":90,"incDEX":2,"incACC":5,"incSpeed":10,"attackSpeed":6,"tuc":5,"price":33000,"reqJob":4}], // KMS389
[1452036,"다크 아룬드","Dark Arund",70,{"reqLevel":70,"reqDEX":205,"incPAD":95,"incDEX":2,"incACC":5,"incSpeed":10,"attackSpeed":6,"tuc":5,"price":38000,"reqJob":4}], // KMS389
[1452038,"라이덴","Ryden",20,{"reqLevel":20,"reqDEX":65,"incPAD":45,"incDEX":2,"attackSpeed":6,"tuc":7,"price":7900,"reqJob":4}], // KMS389
[1452039,"올림푸스","Olympus",35,{"reqLevel":35,"reqDEX":110,"incPAD":65,"attackSpeed":6,"tuc":7,"price":23000,"reqJob":4}], // KMS389
[1452040,"봉황위궁","Asianic Bow",50,{"reqLevel":50,"reqDEX":160,"incPAD":75,"attackSpeed":6,"tuc":7,"price":28000,"reqJob":4}], // KMS389
[1452041,"골든 힌켈","Golden Hinkel",60,{"reqLevel":60,"reqDEX":185,"incPAD":80,"incSpeed":10,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":4}], // KMS389
[1452042,"다크 아룬드","Dark Arund",70,{"reqLevel":70,"reqDEX":205,"incPAD":85,"incSpeed":10,"attackSpeed":6,"tuc":7,"price":38000,"reqJob":4}], // KMS389
[1452045,"메이플 간디바 보우","Maple Kandiva Bow",64,{"reqLevel":64,"incPAD":78,"incMHP":100,"incSpeed":10,"attackSpeed":5,"tuc":7,"price":30000,"reqJob":4}], // KMS389
[1452046,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqDEX":95,"incPAD":45,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":4}], // KMS389
[1452048,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":65,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incSpeed":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":4}], // KMS389
[1452051,"초보 궁수의 활","Beginner Bowman's bow",10,{"reqLevel":10,"reqDEX":25,"incPAD":28,"attackSpeed":6,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1452058,"바리사다","Barisetter",105,{"reqLevel":105,"reqDEX":275,"incPAD":98,"incDEX":1,"incACC":1,"attackSpeed":6,"tuc":7,"price":50000,"reqJob":4}], // KMS389
[1452066,"발록의 마린 아룬드","Balrog's Marine Arund",80,{"reqLevel":80,"reqDEX":225,"incPAD":85,"incACC":1,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":4}], // KMS389
[1452067,"발록의 파이어 아룬드","Balrog's Fire Arund ",80,{"reqLevel":80,"reqDEX":225,"incPAD":85,"incEVA":1,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":4}], // KMS389
[1452068,"발록의 골든 아룬드","Balrog's Golden Arund",80,{"reqLevel":80,"reqDEX":225,"incPAD":85,"incJump":3,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":4}], // KMS389
[1452069,"발록의 다크 아룬드","Balrog's Dark Arund ",80,{"reqLevel":80,"reqDEX":225,"incPAD":85,"incSpeed":10,"attackSpeed":6,"tuc":8,"price":38000,"reqJob":4}], // KMS389
[1452070,"발록의 메투스","Balrog's Metus ",90,{"reqLevel":90,"reqDEX":245,"incPAD":90,"incSpeed":12,"attackSpeed":6,"tuc":8,"price":43000,"reqJob":4}], // KMS389
[1452071,"베인 롱보우","Bain Long Bow  ",58,{"reqLevel":58,"incPAD":77,"incSpeed":10,"attackSpeed":6,"tuc":7,"price":28000,"reqJob":4}], // KMS389
[1452073,"페페킹의 레드 바이퍼","King Pepe Red Viper",35,{"reqLevel":35,"reqDEX":110,"incPAD":55,"attackSpeed":6,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1452077,"메이플 보우","메이플 보우",30,{"reqLevel":30,"incPAD":48,"incSpeed":7,"attackSpeed":5,"tuc":7,"price":6700,"reqJob":4}], // KMS389
[1452078,"메이플 헌터스","메이플 헌터스",38,{"reqLevel":38,"incPAD":58,"incSpeed":7,"attackSpeed":5,"tuc":7,"price":6700,"reqJob":4}], // KMS389
[1452079,"메이플 간디바 보우","메이플 간디바 보우",59,{"reqLevel":59,"incPAD":78,"incMHP":100,"incSpeed":10,"attackSpeed":5,"tuc":7,"price":30000,"reqJob":4}], // KMS389
[1452090,"네오 다크 아룬드","Neo Dark Arund",85,{"reqLevel":85,"reqDEX":235,"incPAD":88,"incSpeed":10,"attackSpeed":6,"tuc":7,"price":40000,"reqJob":4}], // KMS389
[1452091,"아처의 활","Archer's Bow",10,{"reqLevel":10,"incPAD":35,"incDEX":3,"attackSpeed":6,"tuc":7,"price":10,"reqJob":4}], // KMS389
[1452092,"모험가의 발터2000","Explorer's Vaulter 2000",30,{"reqLevel":30,"incPAD":55,"incDEX":5,"attackSpeed":6,"tuc":7,"price":200,"reqJob":4}], // KMS389
[1452100,"메이플 파이롭 보우","메이플 파이롭 보우",77,{"reqLevel":77,"incPAD":84,"incMHP":150,"incSpeed":13,"attackSpeed":5,"tuc":7,"price":37000,"reqJob":4}], // KMS389
[1462014,"메이플 크로우","Maple Crow",35,{"reqLevel":35,"incPAD":52,"incSpeed":7,"attackSpeed":5,"tuc":7,"price":6100,"reqJob":4}], // KMS389
[1462019,"메이플 크로스보우","Maple Crossbow",43,{"reqLevel":43,"incPAD":60,"incSpeed":7,"attackSpeed":6,"tuc":7,"price":11000,"reqJob":4}], // KMS389
[1462022,"옐로우 크로우","Yellow Crow",90,{"reqLevel":90,"reqDEX":255,"incPAD":93,"incSpeed":6,"incJump":2,"attackSpeed":6,"tuc":7,"price":500,"reqJob":4}], // KMS389
[1462023,"산양 석궁","Mountain Crossbow",18,{"reqLevel":18,"reqDEX":55,"incPAD":54,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":7,"price":2300,"reqJob":4}], // KMS389
[1462024,"로우어","Rower",35,{"reqLevel":35,"reqDEX":108,"incPAD":78,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":7,"price":20000,"reqJob":4}], // KMS389
[1462025,"골든 크로우","Golden Crow",50,{"reqLevel":50,"reqDEX":160,"incPAD":88,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":4}], // KMS389
[1462026,"그로스야거","Gross Jaeger",60,{"reqLevel":60,"reqDEX":190,"incPAD":93,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":4}], // KMS389
[1462028,"산양 석궁","Mountain Crossbow",18,{"reqLevel":18,"reqDEX":55,"incPAD":54,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":5,"price":2300,"reqJob":4}], // KMS389
[1462029,"로우어","Rower",35,{"reqLevel":35,"reqDEX":108,"incPAD":78,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":5,"price":20000,"reqJob":4}], // KMS389
[1462030,"골든 크로우","Golden Crow",50,{"reqLevel":50,"reqDEX":160,"incPAD":88,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":5,"price":27000,"reqJob":4}], // KMS389
[1462031,"그로스야거","Gross Jaeger",60,{"reqLevel":60,"reqDEX":190,"incPAD":93,"incDEX":2,"incACC":5,"attackSpeed":6,"tuc":5,"price":33000,"reqJob":4}], // KMS389
[1462033,"산양 석궁","Mountain Crossbow",18,{"reqLevel":18,"reqDEX":55,"incPAD":44,"attackSpeed":6,"tuc":7,"price":2300,"reqJob":4}], // KMS389
[1462034,"로우어","Rower",35,{"reqLevel":35,"reqDEX":108,"incPAD":68,"attackSpeed":6,"tuc":7,"price":20000,"reqJob":4}], // KMS389
[1462035,"골든 크로우","Golden Crow",50,{"reqLevel":50,"reqDEX":160,"incPAD":78,"attackSpeed":6,"tuc":7,"price":27000,"reqJob":4}], // KMS389
[1462036,"그로스야거","Gross Jaeger",60,{"reqLevel":60,"reqDEX":190,"incPAD":83,"attackSpeed":6,"tuc":7,"price":33000,"reqJob":4}], // KMS389
[1462040,"메이플 니샤다","Maple Nishada",64,{"reqLevel":64,"incPAD":81,"incMHP":100,"incSpeed":10,"attackSpeed":5,"tuc":7,"price":30000,"reqJob":4}], // KMS389
[1462041,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"reqDEX":95,"incPAD":48,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":4}], // KMS389
[1462043,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":68,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incSpeed":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":4}], // KMS389
[1462063,"발록의 카사 크로우","Balrog's Casa Crow ",90,{"reqLevel":90,"reqDEX":255,"incPAD":93,"incSpeed":11,"attackSpeed":6,"tuc":8,"price":43000,"reqJob":4}], // KMS389
[1462066,"페페킹의 이글 크로","King Pepe Eagle Crow",32,{"reqLevel":32,"reqDEX":100,"incPAD":49,"attackSpeed":5,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1462069,"메이플 크로우","메이플 크로우",30,{"reqLevel":30,"incPAD":52,"incSpeed":7,"attackSpeed":5,"tuc":7,"price":6100,"reqJob":4}], // KMS389
[1462070,"메이플 크로스보우","메이플 크로스보우",38,{"reqLevel":38,"incPAD":60,"incSpeed":7,"attackSpeed":6,"tuc":7,"price":11000,"reqJob":4}], // KMS389
[1462071,"메이플 니샤다","메이플 니샤다",59,{"reqLevel":59,"incPAD":81,"incMHP":100,"incSpeed":10,"attackSpeed":5,"tuc":7,"price":30000,"reqJob":4}], // KMS389
[1462076,"인페르나","Inferna",105,{"reqLevel":105,"reqDEX":285,"incPAD":101,"incDEX":1,"incACC":1,"attackSpeed":6,"tuc":7,"price":50000,"reqJob":4}], // KMS389
[1462077,"모험가의 헤클러","Explorer's Heckler",30,{"reqLevel":30,"incPAD":54,"incDEX":5,"attackSpeed":5,"tuc":7,"price":200,"reqJob":4}], // KMS389
[1462085,"메이플 파이롭 크로우","메이플 파이롭 크로우",77,{"reqLevel":77,"incPAD":87,"incMHP":150,"incSpeed":13,"attackSpeed":5,"tuc":7,"price":37000,"reqJob":4}], // KMS389
[1462092,"초보 사수의 석궁","Beginner Crossbowman's Crossbow",10,{"reqLevel":10,"incPAD":25,"attackSpeed":6,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1462093,"레볼루션 크로스보우","Revolution Crossbow",30,{"reqLevel":30,"incPAD":51,"attackSpeed":6,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1472005,"스틸 이고르","Steel Igor",20,{"reqLevel":20,"reqLUK":50,"incPAD":14,"incPDD":1,"incLUK":1,"attackSpeed":4,"tuc":7,"price":1200,"reqJob":8}], // KMS389
[1472030,"메이플 스론즈","Maple Claw",35,{"reqLevel":35,"incPAD":20,"incEVA":10,"attackSpeed":3,"tuc":7,"price":5500,"reqJob":8}], // KMS389
[1472032,"메이플 칸데오","Maple Kandayo",43,{"reqLevel":43,"incPAD":23,"incEVA":20,"attackSpeed":3,"tuc":7,"price":9100,"reqJob":8}], // KMS389
[1472034,"아다만티움 가즈","Adamantium Guards",20,{"reqLevel":20,"reqLUK":50,"incPAD":23,"incPDD":2,"incLUK":4,"incACC":5,"attackSpeed":4,"tuc":7,"price":4100,"reqJob":8}], // KMS389
[1472035,"다크 슬레인","Dark Slain",35,{"reqLevel":35,"reqLUK":95,"incPAD":31,"incLUK":6,"incACC":5,"incEVA":3,"attackSpeed":4,"tuc":7,"price":13000,"reqJob":8}], // KMS389
[1472036,"다크 기간틱","Dark Gigantic",50,{"reqLevel":50,"reqLUK":140,"incPAD":35,"incLUK":7,"incACC":5,"incEVA":4,"attackSpeed":4,"tuc":7,"price":29000,"reqJob":8}], // KMS389
[1472037,"흑갑충","Black Scarab",60,{"reqLevel":60,"reqLUK":170,"incPAD":39,"incPDD":5,"incLUK":8,"incACC":5,"attackSpeed":4,"tuc":7,"price":34000,"reqJob":8}], // KMS389
[1472038,"코브라스티어","Black Mamba",70,{"reqLevel":70,"reqLUK":200,"incPAD":43,"incPDD":4,"incDEX":5,"incLUK":2,"incACC":5,"attackSpeed":4,"tuc":7,"price":43000,"reqJob":8}], // KMS389
[1472039,"아다만티움 가즈","Adamantium Guards",20,{"reqLevel":20,"reqLUK":50,"incPAD":23,"incPDD":2,"incLUK":4,"incACC":5,"attackSpeed":4,"tuc":5,"price":4100,"reqJob":8}], // KMS389
[1472040,"다크 슬레인","Dark Slain",35,{"reqLevel":35,"reqLUK":95,"incPAD":31,"incLUK":6,"incACC":5,"incEVA":3,"attackSpeed":4,"tuc":5,"price":13000,"reqJob":8}], // KMS389
[1472041,"다크 기간틱","Dark Gigantic",50,{"reqLevel":50,"reqLUK":140,"incPAD":35,"incLUK":7,"incACC":5,"incEVA":4,"attackSpeed":4,"tuc":5,"price":29000,"reqJob":8}], // KMS389
[1472042,"흑갑충","Black Scarab",60,{"reqLevel":60,"reqLUK":170,"incPAD":39,"incPDD":5,"incLUK":8,"incACC":5,"attackSpeed":4,"tuc":5,"price":34000,"reqJob":8}], // KMS389
[1472043,"코브라스티어","Black Mamba",70,{"reqLevel":70,"reqLUK":200,"incPAD":43,"incPDD":4,"incDEX":5,"incLUK":2,"incACC":5,"attackSpeed":4,"tuc":5,"price":43000,"reqJob":8}], // KMS389
[1472045,"아다만티움 가즈","Adamantium Guards",20,{"reqLevel":20,"reqLUK":50,"incPAD":18,"incLUK":2,"attackSpeed":4,"tuc":7,"price":4100,"reqJob":8}], // KMS389
[1472046,"다크 슬레인","Dark Slain",35,{"reqLevel":35,"reqLUK":95,"incPAD":26,"incLUK":4,"incEVA":3,"attackSpeed":4,"tuc":7,"price":13000,"reqJob":8}], // KMS389
[1472047,"다크 기간틱","Dark Gigantic",50,{"reqLevel":50,"reqLUK":140,"incPAD":30,"incLUK":5,"incEVA":4,"attackSpeed":4,"tuc":7,"price":29000,"reqJob":8}], // KMS389
[1472048,"흑갑충","Black Scarab",60,{"reqLevel":60,"reqLUK":170,"incPAD":34,"incPDD":5,"incLUK":6,"attackSpeed":4,"tuc":7,"price":34000,"reqJob":8}], // KMS389
[1472049,"코브라스티어","Black Mamba",70,{"reqLevel":70,"reqLUK":200,"incPAD":38,"incPDD":4,"incDEX":5,"attackSpeed":4,"tuc":7,"price":43000,"reqJob":8}], // KMS389
[1472055,"메이플 스칸다","Maple Skanda",64,{"reqLevel":64,"incPAD":33,"incLUK":3,"incEVA":25,"attackSpeed":3,"tuc":7,"price":30000,"reqJob":8}], // KMS389
[1472056,"메이플 1500일 깃발","Maple 1500 Anniv. Flag",30,{"reqLevel":30,"incPAD":12,"incPDD":2,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":15,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":8}], // KMS389
[1472058,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":28,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incEVA":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":8}], // KMS389
[1472061,"초보 도적의 아대","Beginner Thief Wrist Guards",10,{"reqLevel":10,"incPAD":11,"attackSpeed":6,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1472069,"클립토","Crypto",105,{"reqLevel":105,"reqLUK":305,"incPAD":48,"incDEX":1,"incLUK":1,"attackSpeed":4,"tuc":7,"price":57000,"reqJob":8}], // KMS389
[1472083,"발록의 코브라스티어","Balrog's Black Mamba ",80,{"reqLevel":80,"reqLUK":230,"incPAD":38,"incPDD":4,"incDEX":5,"attackSpeed":4,"tuc":8,"price":43000,"reqJob":8}], // KMS389
[1472084,"발록의 캐스터스","Balrog's Caster ",90,{"reqLevel":90,"reqLUK":260,"incPAD":42,"incPDD":1,"incDEX":5,"attackSpeed":4,"tuc":8,"price":48000,"reqJob":8}], // KMS389
[1472086,"베인바이터","Bain Biter",58,{"reqLevel":58,"incPAD":33,"incPDD":3,"incLUK":4,"attackSpeed":4,"tuc":7,"price":26000,"reqJob":8}], // KMS389
[1472089,"페페킹의 다크 가디언","King Pepe Dark Guardian",35,{"reqLevel":35,"reqLUK":95,"incPAD":20,"incPDD":4,"incLUK":3,"attackSpeed":4,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1472093,"메이플 스론즈","메이플 스론즈",30,{"reqLevel":30,"incPAD":20,"incEVA":10,"attackSpeed":3,"tuc":7,"price":5500,"reqJob":8}], // KMS389
[1472094,"메이플 칸데오","메이플 칸데오",38,{"reqLevel":38,"incPAD":23,"incEVA":20,"attackSpeed":3,"tuc":7,"price":9100,"reqJob":8}], // KMS389
[1472095,"메이플 스칸다","메이플 스칸다",59,{"reqLevel":59,"incPAD":33,"incLUK":3,"incEVA":25,"attackSpeed":3,"tuc":7,"price":30000,"reqJob":8}], // KMS389
[1472101,"네오 코브라스티어","Neo Black Mamba",85,{"reqLevel":85,"reqLUK":245,"incPAD":40,"incPDD":4,"incDEX":5,"attackSpeed":4,"tuc":7,"price":45000,"reqJob":8}], // KMS389
[1472102,"로그의 브론즈 이고르","Rogue's Bronze Igor",10,{"reqLevel":10,"incPAD":14,"incLUK":2,"attackSpeed":4,"tuc":7,"price":10,"reqJob":8}], // KMS389
[1472103,"모험가의 다크 보닌","Explorer's Dark Avarice",30,{"reqLevel":30,"incPAD":22,"incPDD":4,"incLUK":5,"incEVA":30,"attackSpeed":4,"tuc":7,"price":200,"reqJob":8}], // KMS389
[1472111,"메이플 파이롭 스칸다","메이플 파이롭 스칸다",77,{"reqLevel":77,"incPAD":37,"incLUK":4,"incEVA":30,"attackSpeed":3,"tuc":7,"price":41000,"reqJob":8}], // KMS389
[1482005,"실버 메이든","",35,{"reqLevel":35,"incPAD":38,"attackSpeed":6,"tuc":7,"price":5500,"reqJob":16}], // KMS389
[1482014,"초보 해적의 너클","Scallywag Knuckler",10,{"reqLevel":10,"incPAD":20,"attackSpeed":5,"tuc":7,"reqJob":16}], // KMS389
[1482015,"프라임 핸즈","Prime Hands",20,{"reqLevel":20,"incPAD":34,"attackSpeed":5,"tuc":7,"price":3800,"reqJob":16}], // KMS389
[1482016,"데빌클로","Fury Claw",35,{"reqLevel":35,"incPAD":50,"attackSpeed":5,"tuc":7,"price":15000,"reqJob":16}], // KMS389
[1482018,"베이아 크래쉬","Beia Crash",60,{"reqLevel":60,"incPAD":62,"attackSpeed":5,"tuc":7,"price":33000,"reqJob":16}], // KMS389
[1482019,"스틸르노","Steelno",70,{"reqLevel":70,"incPAD":66,"attackSpeed":5,"tuc":7,"price":38000,"reqJob":16}], // KMS389
[1482020,"메이플 너클","Maple Knuckle",35,{"reqLevel":35,"incPAD":38,"incACC":10,"attackSpeed":5,"tuc":7,"price":5500,"reqJob":16}], // KMS389
[1482021,"메이플 스톰 핑거","Maple Storm Finger",43,{"reqLevel":43,"incPAD":46,"incSTR":3,"incACC":20,"attackSpeed":5,"tuc":7,"price":9600,"reqJob":16}], // KMS389
[1482022,"메이플 골든 크로","Maple Golden Claw",64,{"reqLevel":64,"incPAD":60,"incMHP":100,"incSTR":5,"incACC":30,"attackSpeed":5,"tuc":7,"price":31000,"reqJob":16}], // KMS389
[1482025,"분홍색 꽃무늬 튜브","Pink Flower Tube",30,{"reqLevel":30,"incPAD":67,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":16}], // KMS389
[1482031,"발록의 스틸르노","Balrog's Steel Renault",80,{"reqLevel":80,"incPAD":66,"attackSpeed":5,"tuc":8,"price":38000,"reqJob":16}], // KMS389
[1482032,"발록의 백혈귀","Balrog's White Evil ",90,{"reqLevel":90,"incPAD":70,"attackSpeed":5,"tuc":8,"price":42000,"reqJob":16}], // KMS389
[1482037,"페페킹의 실버 메이든","King Pepe Silver Maiden",35,{"reqLevel":35,"incPAD":42,"attackSpeed":6,"tuc":7,"price":1,"reqJob":16}], // KMS389
[1482041,"메이플 너클","메이플 너클",30,{"reqLevel":30,"incPAD":38,"incACC":10,"attackSpeed":5,"tuc":7,"price":5500,"reqJob":16}], // KMS389
[1482042,"메이플 스톰 핑거","메이플 스톰 핑거",38,{"reqLevel":38,"incPAD":46,"incSTR":3,"incACC":20,"attackSpeed":5,"tuc":7,"price":9600,"reqJob":16}], // KMS389
[1482043,"메이플 골든 크로","메이플 골든 크로",59,{"reqLevel":59,"incPAD":60,"incMHP":100,"incSTR":5,"incACC":30,"attackSpeed":5,"tuc":7,"price":31000,"reqJob":16}], // KMS389
[1482051,"크루시오","Crusio",105,{"reqLevel":105,"incPAD":76,"incSTR":1,"incACC":1,"attackSpeed":5,"tuc":7,"price":50000,"reqJob":16}], // KMS389
[1482052,"네오 스틸르노","Neo Steel Renault",85,{"reqLevel":85,"incPAD":68,"attackSpeed":5,"tuc":7,"price":40000,"reqJob":16}], // KMS389
[1482053,"프라임 핸즈","Prime Hands",20,{"reqLevel":20,"incPAD":44,"incSTR":5,"attackSpeed":5,"tuc":7,"price":3800,"reqJob":16}], // KMS389
[1482054,"데빌클로","Fury Claw",35,{"reqLevel":35,"incPAD":60,"incSTR":5,"attackSpeed":5,"tuc":7,"price":15000,"reqJob":16}], // KMS389
[1482056,"베이아 크래쉬","Beia Crash",60,{"reqLevel":60,"incPAD":72,"incSTR":5,"attackSpeed":5,"tuc":7,"price":33000,"reqJob":16}], // KMS389
[1482057,"스틸르노","Steelno",70,{"reqLevel":70,"incPAD":76,"incSTR":5,"attackSpeed":5,"tuc":7,"price":38000,"reqJob":16}], // KMS389
[1482058,"프라임 핸즈","Prime Hands",20,{"reqLevel":20,"incPAD":44,"incSTR":5,"attackSpeed":5,"tuc":5,"price":3800,"reqJob":16}], // KMS389
[1482059,"데빌클로","Fury Claw",35,{"reqLevel":35,"incPAD":60,"incSTR":5,"attackSpeed":5,"tuc":5,"price":15000,"reqJob":16}], // KMS389
[1482061,"베이아 크래쉬","Beia Crash",60,{"reqLevel":60,"incPAD":72,"incSTR":5,"attackSpeed":5,"tuc":5,"price":33000,"reqJob":16}], // KMS389
[1482062,"스틸르노","Steelno",70,{"reqLevel":70,"incPAD":76,"incSTR":5,"attackSpeed":5,"tuc":5,"price":38000,"reqJob":16}], // KMS389
[1482063,"해적의 더블테일 너클","Pirate's Double-Tail Knuckle",10,{"reqLevel":10,"incPAD":26,"incSTR":2,"attackSpeed":5,"tuc":7,"price":10,"reqJob":16}], // KMS389
[1482064,"모험가의 네오자드","Explorer's Neozard",30,{"reqLevel":30,"incPAD":42,"incSTR":5,"incDEX":4,"attackSpeed":6,"tuc":7,"price":200,"reqJob":16}], // KMS389
[1482065,"뽀삐발 너클","Puppy Paw Knuckle",10,{"reqLevel":10,"incPAD":40,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":16}], // KMS389
[1482073,"메이플 파이롭 너클","메이플 파이롭 너클",77,{"reqLevel":77,"incPAD":65,"incMHP":150,"incSTR":8,"incACC":40,"attackSpeed":5,"tuc":7,"price":37000,"reqJob":16}], // KMS389
[1492014,"초보 해적의 건","Pirate's Pistol",10,{"reqLevel":10,"incPAD":16,"attackSpeed":5,"tuc":7,"reqJob":16}], // KMS389
[1492015,"콜드마인드","Cold Mind",20,{"reqLevel":20,"incPAD":31,"attackSpeed":5,"tuc":7,"price":3600,"reqJob":16}], // KMS389
[1492016,"라스펠트건","Mr. Rasfelt",35,{"reqLevel":35,"incPAD":49,"attackSpeed":5,"tuc":7,"price":16000,"reqJob":16}], // KMS389
[1492017,"버닝헬","Burning Hell",50,{"reqLevel":50,"incPAD":58,"attackSpeed":5,"tuc":7,"price":28000,"reqJob":16}], // KMS389
[1492018,"어비스 슈터","Abyss Shooter",60,{"reqLevel":60,"incPAD":62,"attackSpeed":5,"tuc":7,"price":34000,"reqJob":16}], // KMS389
[1492019,"인피티니","Infinity's Wrath",70,{"reqLevel":70,"incPAD":66,"attackSpeed":5,"tuc":7,"price":38000,"reqJob":16}], // KMS389
[1492024,"템페스트","Tempest",105,{"reqLevel":105,"incPAD":76,"incSTR":1,"incACC":1,"attackSpeed":5,"tuc":7,"price":51000,"reqJob":16}], // KMS389
[1492026,"분홍색 꽃무늬 튜브","",30,{"reqLevel":30,"incPAD":67,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incACC":5,"attackSpeed":5,"tuc":7,"price":900,"reqJob":16}], // KMS389
[1492035,"발록의 인피티니","Balrog's Infinity  ",80,{"reqLevel":80,"incPAD":66,"attackSpeed":5,"tuc":8,"price":38000,"reqJob":16}], // KMS389
[1492036,"발록의 피스메이커","Balrog's Peacemaker ",90,{"reqLevel":90,"incPAD":70,"attackSpeed":5,"tuc":8,"price":43000,"reqJob":16}], // KMS389
[1492037,"베인 슈터","Bain Shooter  ",58,{"reqLevel":58,"incPAD":61,"incDEX":6,"attackSpeed":4,"tuc":7,"price":28000,"reqJob":16}], // KMS389
[1492038,"페페킹의 슈팅스타","King Pepe Shooting Star",35,{"reqLevel":35,"incPAD":40,"attackSpeed":5,"tuc":7,"price":1,"reqJob":16}], // KMS389
[1492053,"콜드마인드","Cold Mind",20,{"reqLevel":20,"incPAD":41,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":7,"price":3600,"reqJob":16}], // KMS389
[1492054,"라스펠트건","Mr. Rasfelt",35,{"reqLevel":35,"incPAD":59,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":7,"price":16000,"reqJob":16}], // KMS389
[1492055,"버닝헬","Burning Hell",50,{"reqLevel":50,"incPAD":68,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":7,"price":28000,"reqJob":16}], // KMS389
[1492056,"어비스 슈터","Abyss Shooter",60,{"reqLevel":60,"incPAD":72,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":7,"price":34000,"reqJob":16}], // KMS389
[1492057,"인피티니","Infinity",70,{"reqLevel":70,"incPAD":76,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":7,"price":38000,"reqJob":16}], // KMS389
[1492058,"콜드마인드","Cold Mind",20,{"reqLevel":20,"incPAD":41,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":5,"price":3600,"reqJob":16}], // KMS389
[1492059,"라스펠트건","Mr. Rasfelt",35,{"reqLevel":35,"incPAD":59,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":5,"price":16000,"reqJob":16}], // KMS389
[1492060,"버닝헬","Burning Hell",50,{"reqLevel":50,"incPAD":68,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":5,"price":28000,"reqJob":16}], // KMS389
[1492061,"어비스 슈터","Abyss Shooter",60,{"reqLevel":60,"incPAD":72,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":5,"price":34000,"reqJob":16}], // KMS389
[1492062,"인피티니","Infinity",70,{"reqLevel":70,"incPAD":76,"incDEX":2,"incACC":5,"attackSpeed":5,"tuc":5,"price":38000,"reqJob":16}], // KMS389
[1492063,"해적의 개런드 피스톨","Pirate's Negotiator",10,{"reqLevel":10,"incPAD":22,"incDEX":2,"attackSpeed":5,"tuc":7,"price":10,"reqJob":16}], // KMS389
[1492064,"모험가의 루나 슈터","Explorer's Lunar Shooter",30,{"reqLevel":30,"incPAD":40,"incDEX":5,"incEVA":30,"attackSpeed":5,"tuc":7,"price":200,"reqJob":16}], // KMS389
[1492065,"데저트 이글","Desert Eagle",10,{"reqLevel":10,"incPAD":38,"attackSpeed":5,"tuc":7,"price":1600,"reqJob":16}], // KMS389
[1492073,"메이플 파이롭 슈터","메이플 파이롭 슈터",77,{"reqLevel":77,"incPAD":65,"incMHP":150,"incDEX":6,"incEVA":30,"attackSpeed":5,"tuc":7,"price":37000,"reqJob":16}], // KMS389
[1492080,"레볼루션 건","Revolution Gun",30,{"reqLevel":30,"incPAD":33,"attackSpeed":5,"tuc":7,"price":1,"reqJob":16}], // KMS389
[1000040,"설빙의 투구","Blizzard Helmet",30,{"reqLevel":30,"incPDD":33,"incMDD":33,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1001060,"설빙의 털모자","Snow Ice's Fur Hat",30,{"reqLevel":30,"incPDD":33,"incMDD":33,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002009,"스틸 디펜더 헬멧","Steel Football Helmet",20,{"reqLevel":20,"reqSTR":50,"incPDD":22,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1002011,"아이언 바이킹 헬름","Iron Viking Helm",20,{"reqLevel":20,"reqSTR":50,"incPDD":22,"tuc":7,"price":900,"reqJob":1}], // KMS389
[1002040,"미스릴 캡","Mithril Helmet",12,{"reqLevel":12,"reqSTR":40,"incPDD":18,"tuc":7,"price":600,"reqJob":1}], // KMS389
[1002044,"미스릴 코이프","Mithril Koif",10,{"reqLevel":10,"incPDD":15,"tuc":7,"price":400,"reqJob":1}], // KMS389
[1002046,"레드 본 헬름","Red Bone Helm",42,{"reqLevel":42,"reqSTR":150,"incPDD":42,"incMHP":10,"tuc":7,"price":4300,"reqJob":1}], // KMS389
[1002052,"미스릴 풀 헬름","Mithril Full Helm",15,{"reqLevel":15,"reqSTR":45,"incPDD":20,"tuc":7,"price":700,"reqJob":1}], // KMS389
[1002053,"초록색 가죽 모자","Green Skullcap",5,{"reqLevel":5,"incPDD":5,"tuc":7,"price":8,"reqJob":0}], // KMS389
[1002054,"붉은색 가죽 모자","Red Skullcap",5,{"reqLevel":5,"incPDD":5,"tuc":7,"price":8,"reqJob":0}], // KMS389
[1002056,"미스릴 디펜더 헬멧","Mithril Football Helmet",20,{"reqLevel":20,"reqSTR":50,"incPDD":25,"tuc":7,"price":1100,"reqJob":1}], // KMS389
[1002072,"파란색 사제의 모자","Blue Wizardry Hat",20,{"reqLevel":20,"reqINT":62,"incPDD":5,"incMDD":25,"tuc":7,"price":700,"reqJob":2}], // KMS389
[1002074,"파란색 낡은 고깔 모자","Blue Apprentice Hat",10,{"reqLevel":10,"reqINT":32,"incPDD":5,"incMDD":15,"tuc":7,"price":10,"reqJob":2}], // KMS389
[1002080,"빨간색 두건","Red Bandana",10,{"reqLevel":10,"incPDD":8,"incACC":1,"tuc":7,"price":300,"reqJob":0}], // KMS389
[1002082,"노란색 두건","Yellow Bandana",10,{"reqLevel":10,"incPDD":8,"incDEX":1,"tuc":7,"price":300,"reqJob":0}], // KMS389
[1002087,"미스릴 샤프 헬름","Mithril Sharp Helm",22,{"reqLevel":22,"reqSTR":45,"incPDD":25,"tuc":7,"price":1300,"reqJob":1}], // KMS389
[1002088,"골드 샤프 헬름","Gold Sharp Helm",22,{"reqLevel":22,"reqSTR":45,"incPDD":28,"incSTR":1,"tuc":7,"price":1600,"reqJob":1}], // KMS389
[1002091,"다크 돔","Dark Dome",47,{"reqLevel":47,"reqSTR":160,"incPDD":50,"incSTR":2,"tuc":7,"price":14000,"reqJob":1}], // KMS389
[1002140,"위젯 무적 모자","Wizet Invincible Hat",0,{"incPDD":200,"incMDD":200,"incSTR":999,"incDEX":999,"incINT":999,"incLUK":999,"incACC":200,"incEVA":200,"incSpeed":30,"incJump":50,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002364,"청견랑건","Blue Oriental Fury Hat",90,{"reqLevel":90,"reqINT":278,"incPDD":48,"incMDD":75,"incINT":3,"incLUK":3,"tuc":7,"price":13000,"reqJob":2}], // KMS389
[1002383,"다크 카날 후드","Dark Canal Hood",100,{"reqLevel":100,"reqLUK":260,"incPDD":63,"incMHP":15,"incDEX":3,"incLUK":4,"tuc":7,"price":15000,"reqJob":8}], // KMS389
[1002390,"자쿰의 모자2","Zakum Helmet (2)",50,{"reqLevel":50,"incPDD":79,"incMDD":42,"incSTR":4,"incDEX":4,"incINT":4,"incLUK":4,"incACC":4,"incEVA":4,"tuc":7,"price":33000,"reqJob":0}], // KMS389
[1002399,"블루 바르햇","Blue Varr Hat",100,{"reqLevel":100,"reqINT":308,"incPDD":52,"incMDD":80,"incINT":4,"incLUK":3,"tuc":7,"price":15000,"reqJob":2}], // KMS389
[1002408,"그린 아르나햇","Green Arnah Cap",100,{"reqLevel":100,"reqDEX":310,"incPDD":63,"incMHP":20,"incDEX":6,"tuc":7,"price":15000,"reqJob":4}], // KMS389
[1002424,"빨간색 운동 모자","Red Sporty Cap",5,{"reqLevel":5,"incPDD":3,"incMHP":30,"tuc":7,"price":10,"reqJob":0}], // KMS389
[1002425,"파란색 운동 모자","Blue Sporty Cap",5,{"reqLevel":5,"incPDD":3,"incMMP":30,"tuc":7,"price":10,"reqJob":0}], // KMS389
[1002436,"장로스탄의 모자","Chief Stan Hat",35,{"reqLevel":35,"incPDD":27,"incMDD":13,"tuc":7,"price":5500,"reqJob":0}], // KMS389
[1002452,"검은 별 흰 두건","Black Starry Bandana",20,{"reqLevel":20,"incPDD":15,"incINT":2,"tuc":7,"price":400,"reqJob":0}], // KMS389
[1002453,"흰 별 검은 두건","White Starry Bandana",20,{"reqLevel":20,"incPDD":15,"incMHP":50,"incMMP":50,"tuc":7,"price":400,"reqJob":0}], // KMS389
[1002454,"빨간별 검은 두건","Red Starry Bandana",30,{"reqLevel":30,"incPDD":25,"incSpeed":3,"incJump":3,"tuc":7,"price":600,"reqJob":0}], // KMS389
[1002455,"검은별 빨간 두건","Black Starry Bandana",30,{"reqLevel":30,"incPDD":25,"incACC":10,"tuc":7,"price":600,"reqJob":0}], // KMS389
[1002471,"사냥꾼의 샤프카","Shapka for Hunters",60,{"reqLevel":60,"incPDD":35,"incMMP":30,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":7,"price":7900,"reqJob":0}], // KMS389
[1002483,"도깨비 감투","Goblin Cap",65,{"reqLevel":65,"incPDD":42,"incDEX":3,"incLUK":2,"tuc":7,"price":9100,"reqJob":0}], // KMS389
[1002492,"흰색 야구모자","White Baseball Cap",20,{"reqLevel":20,"incPDD":2,"incSTR":1,"incINT":1,"tuc":7,"price":300,"reqJob":0}], // KMS389
[1002508,"메이플 모자 (기본)","Maple Hat",0,{"incPDD":15,"incMHP":5,"incMMP":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002510,"메이플 모자 (2단계)","Maple Hat",30,{"reqLevel":30,"incPDD":35,"incMDD":50,"incMHP":12,"incMMP":12,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002517,"메이플 2000일 두건","Maple Bandana Red",30,{"reqLevel":30,"incPDD":21,"incMDD":40,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":7,"price":400,"reqJob":0}], // KMS389
[1002554,"무예타이 끈","Muey Thai String",60,{"reqLevel":60,"incPDD":39,"incMHP":15,"incMMP":15,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002571,"데비존의 모자","Lord Pirate's Hat",60,{"reqLevel":60,"incPDD":45,"incMDD":45,"incMHP":30,"incMMP":30,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"incSpeed":3,"incJump":1,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002572,"데비존의 모자","Lord Pirate's Hat",70,{"reqLevel":70,"incPDD":60,"incMDD":60,"incMHP":40,"incMMP":40,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incSpeed":4,"incJump":1,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002573,"평범한 데비존의 모자","Lord Pirate's Hat",80,{"reqLevel":80,"incPDD":70,"incMDD":70,"incMHP":60,"incMMP":60,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incSpeed":5,"incJump":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002574,"무난한 데비존의 모자","",90,{"reqLevel":90,"incPDD":90,"incMDD":90,"incMHP":90,"incMMP":90,"incSTR":5,"incDEX":5,"incINT":5,"incLUK":5,"incSpeed":7,"incJump":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002663,"코-크 모자","Cork hat",10,{"reqLevel":10,"incPDD":35,"incMDD":50,"incMHP":12,"incMMP":12,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":7,"price":2300,"reqJob":0}], // KMS389
[1002699,"할로윈 호박 모자","Halloween Pumpkin Hat",10,{"reqLevel":10,"incPAD":2,"incMAD":2,"price":1,"reqJob":0}], // KMS389
[1002707,"가면신사의 모자","Hat of a Masked Man",10,{"reqLevel":10,"incSTR":4,"incDEX":4,"incINT":4,"incLUK":4,"price":1,"reqJob":0}], // KMS389
[1002728,"루돌프의 뿔","Rudolph's Horn",10,{"reqLevel":10,"incSTR":10,"incDEX":10,"incINT":10,"incLUK":10,"tuc":3,"price":1,"reqJob":0}], // KMS389
[1002737,"화이트 마우스 머리띠","White Mouse Headband",10,{"reqLevel":10,"incPAD":2,"incMAD":2,"price":1,"reqJob":0}], // KMS389
[1002749,"엘프 두건","Bosshunter Helm",70,{"reqLevel":70,"incPDD":180,"incMDD":180,"incSTR":18,"incDEX":18,"incINT":18,"incLUK":18,"incACC":25,"incEVA":25,"tuc":10,"reqJob":0}], // KMS389
[1002758,"메이플 모자 (4단계)","Maple Hat (level 4)",90,{"reqLevel":90,"incPDD":57,"incMDD":70,"incMHP":17,"incMMP":17,"incSTR":4,"incDEX":4,"incINT":4,"incLUK":4,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002762,"칸데룬 변신","Transform to Kanderun",0,{"reqJob":0}], // KMS389
[1002763,"페르젠 변신","Transform to Pergen",0,{"reqJob":0}], // KMS389
[1002764,"헬레나 변신","Transform to Athena Pierce",0,{"reqJob":0}], // KMS389
[1002765,"다크로드 변신","Transform to Dark Lord",0,{"reqJob":0}], // KMS389
[1002766,"유리스 변신","Transform to Euryth",0,{"reqJob":0}], // KMS389
[1002797,"요원 N의 일회용 리시버","Agent N's Disposable Receiver",10,{"reqLevel":10,"incMHP":5,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":6,"price":1,"reqJob":0}], // KMS389
[1002798,"머리위에 떡 하나","A Rice Cake on Top of My Head",10,{"reqLevel":10,"reqSTR":4,"reqDEX":4,"reqINT":4,"reqLUK":4,"incPDD":22,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1002800,"요원 N의 리시버","Agent N's Receiver",30,{"reqLevel":30,"incMHP":10,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"tuc":6,"price":1,"reqJob":0}], // KMS389
[1002812,"달꽃 머리핀","Moon Bloom Hair Pin",0,{"incPAD":3,"incMAD":3,"incSpeed":5,"incJump":3,"price":1,"reqJob":0}], // KMS389
[1002869,"노블레스 우아한 모자","Elegant Noblesse Hat",0,{"incPDD":3,"reqJob":0}], // KMS389
[1002924,"용감한 어린양 모자","Courageous Little Lamb Hat",0,{"incPAD":2,"reqJob":0}], // KMS389
[1002925,"야비한 늑대 모자","Treacherous Wolf Hat ",0,{"incMAD":2,"reqJob":0}], // KMS389
[1002971,"핑크빈 모자","Pink Bean Hat ",13,{"reqLevel":13,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":10,"price":1,"reqJob":0}], // KMS389
[1002980,"고고학자의 모자","Archeologist Hat",13,{"reqLevel":13,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":7,"reqJob":0}], // KMS389
[1002981,"고고학자의 모자","Archeologist Hat",13,{"reqLevel":13,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"tuc":7,"reqJob":0}], // KMS389
[1002990,"페페킹의 블루 그레이트 헬멧","King Pepe Great Blue Helmet",35,{"reqLevel":35,"reqSTR":90,"incPDD":44,"incSTR":2,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1002991,"페페킹의 다크 매티","King Pepe Dark Matty",35,{"reqLevel":35,"reqINT":108,"incMAD":2,"incPDD":18,"incMDD":50,"tuc":7,"price":1,"reqJob":2}], // KMS389
[1002992,"페페킹의 레드 폴레패더햇","King Pepe Red Polefeather Hat",35,{"reqLevel":35,"reqDEX":120,"incPDD":27,"incDEX":2,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1002993,"페페킹의 다크 버글러","King Pepe Dark Burglar",35,{"reqLevel":35,"reqLUK":95,"incPDD":27,"incLUK":2,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1002994,"페페킹의 블루 데네마린","King Pepe Blue Denemarine",35,{"reqLevel":35,"incPDD":27,"incMHP":20,"tuc":7,"price":1,"reqJob":16}], // KMS389
[1003016,"와일드울프의 두건","Wild Wolf Bandana",70,{"reqLevel":70,"incPDD":180,"incMDD":180,"incSTR":18,"incDEX":18,"incINT":18,"incLUK":18,"incACC":25,"incEVA":25,"tuc":10,"reqJob":0}], // KMS389
[1003028,"평범한 밀짚모자","Straw Hat",3,{"reqLevel":3,"incPDD":4,"incACC":1,"tuc":10,"price":10,"reqJob":0}], // KMS389
[1003039,"시간여행자의 써클렛","Time Traveler's Circlet ",93,{"reqLevel":93,"incPDD":120,"incMDD":120,"incMHP":120,"incMMP":120,"incSTR":5,"incDEX":5,"incINT":5,"incLUK":5,"tuc":7,"reqJob":0}], // KMS389
[1003068,"라바나 투구","Ravana Helmet",70,{"reqLevel":70,"incPDD":100,"incMDD":100,"incMHP":60,"incMMP":60,"incSTR":18,"incDEX":18,"incINT":18,"incLUK":18,"incACC":10,"incEVA":10,"incSpeed":5,"incJump":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1003075,"흰색 머리띠","White Headband",3,{"reqLevel":3,"incPDD":5,"incMDD":5,"tuc":7,"reqJob":0}], // KMS389
[1003110,"블루 메이플 반다나","Blue Maple Bandana",13,{"reqLevel":13,"incPDD":17,"incMDD":17,"incEVA":17,"tuc":5,"reqJob":0}], // KMS389
[1003111,"화이트 메이플 반다나","White Maple Bandana",30,{"reqLevel":30,"incPDD":37,"incMDD":37,"incEVA":20,"incJump":7,"tuc":5,"reqJob":0}], // KMS389
[1003112,"카오스 자쿰의 투구","Chaos Zakum Helmet",100,{"reqLevel":100,"incPDD":180,"incMDD":180,"incSTR":21,"incDEX":21,"incINT":21,"incLUK":21,"incACC":35,"incEVA":35,"tuc":10,"price":120000,"reqJob":0}], // KMS389
[1003134,"블랙윙의 모자","Black Wings Hat",0,{"incPDD":30,"incMDD":30,"tuc":5,"reqJob":0}], // KMS389
[1003138,"노바 두건","Nova Bandana",70,{"reqLevel":70,"incPDD":180,"incMDD":180,"incSTR":18,"incDEX":18,"incINT":18,"incLUK":18,"incACC":25,"incEVA":25,"tuc":10,"reqJob":0}], // KMS389
[1003139,"시간여행자의 로렐","Time Traveler's Laurel",105,{"reqLevel":105,"incPDD":180,"incMDD":180,"incMHP":180,"incMMP":180,"incSTR":5,"incDEX":5,"incINT":5,"incLUK":5,"incACC":400,"tuc":7,"reqJob":0}], // KMS389
[1003140,"코스모 두건","Cosmo Bandana",70,{"reqLevel":70,"incPDD":180,"incMDD":180,"incSTR":18,"incDEX":18,"incINT":18,"incLUK":18,"incACC":25,"incEVA":25,"tuc":10,"reqJob":0}], // KMS389
[1003142,"위젯 무적 모자","Wizet Invincible Hat",0,{"incPAD":200,"incMAD":200,"incPDD":200,"incMDD":200,"incSTR":1999,"incDEX":1999,"incINT":1999,"incLUK":1999,"incACC":200,"incEVA":200,"incSpeed":30,"incJump":50,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1003143,"안드로아 두건","Androa Bandana",70,{"reqLevel":70,"incPDD":180,"incMDD":180,"incSTR":18,"incDEX":18,"incINT":18,"incLUK":18,"incACC":25,"incEVA":25,"tuc":10,"reqJob":0}], // KMS389
[1012011,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incSTR":2,"tuc":5,"reqJob":0}], // KMS389
[1012012,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incDEX":2,"tuc":5,"reqJob":0}], // KMS389
[1012013,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incINT":2,"tuc":5,"reqJob":0}], // KMS389
[1012014,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incLUK":2,"tuc":5,"reqJob":0}], // KMS389
[1012015,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incPAD":2,"tuc":5,"reqJob":0}], // KMS389
[1012016,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incPDD":10,"tuc":5,"reqJob":0}], // KMS389
[1012017,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incMAD":2,"tuc":5,"reqJob":0}], // KMS389
[1012018,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incMDD":10,"tuc":5,"reqJob":0}], // KMS389
[1012019,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incEVA":10,"tuc":5,"reqJob":0}], // KMS389
[1012020,"루돌프의 빨간코","Rudolph's Red Nose",0,{"incACC":2,"tuc":5,"reqJob":0}], // KMS389
[1012056,"개코","Doggy Mouth",25,{"reqLevel":25,"incPDD":1,"incEVA":1,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1012058,"힘센 피노키오 코","Tree Branch Nose",10,{"reqLevel":10,"incSTR":4,"tuc":10,"reqJob":0}], // KMS389
[1012059,"민첩한 피노키오 코","Tree Branch Nose",10,{"reqLevel":10,"incDEX":4,"tuc":10,"reqJob":0}], // KMS389
[1012060,"현명한 피노키오 코","Tree Branch Nose",10,{"reqLevel":10,"incINT":4,"tuc":10,"reqJob":0}], // KMS389
[1012061,"행운의 피노키오 코","Tree Branch Nose",10,{"reqLevel":10,"incLUK":4,"tuc":10,"reqJob":0}], // KMS389
[1012076,"웃는 얼굴가면","Smiling Mask",10,{"reqLevel":10,"incSpeed":7,"price":1,"reqJob":0}], // KMS389
[1012077,"우는 얼굴가면","Crying Mask",10,{"reqLevel":10,"incJump":5,"price":1,"reqJob":0}], // KMS389
[1012078,"화내는 얼굴가면","Angry Mask",10,{"reqLevel":10,"incMHP":20,"incMMP":20,"price":1,"reqJob":0}], // KMS389
[1012079,"우울한 얼굴가면","Sad Mask",10,{"reqLevel":10,"incACC":10,"price":1,"reqJob":0}], // KMS389
[1012084,"화이트 마우스 분장","White Mouse Kit",10,{"reqLevel":10,"incSpeed":7,"price":1,"reqJob":0}], // KMS389
[1012086,"화이트 마우스 분장","White Mouse Kit",10,{"reqLevel":10,"incJump":5,"price":1,"reqJob":0}], // KMS389
[1012087,"화이트 마우스 분장","White Mouse Kit",10,{"reqLevel":10,"incMHP":20,"incMMP":20,"price":1,"reqJob":0}], // KMS389
[1012088,"화이트 마우스 분장","White Mouse Kit",10,{"reqLevel":10,"incACC":10,"price":1,"reqJob":0}], // KMS389
[1012098,"메이플 리프","Maple Leaf",0,{"incSTR":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1012101,"메이플 리프","Maple Leaf",0,{"incDEX":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1012102,"메이플 리프","Maple Leaf",0,{"incINT":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1012103,"메이플 리프","Maple Leaf",0,{"incLUK":5,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1012132,"삐약삐약 얼굴장식","Chicky Face Decoration",0,{"incPAD":5,"incMAD":5,"price":1,"reqJob":0}], // KMS389
[1012139,"달래 스티커","Azalea Sticker",0,{"incSTR":2,"incDEX":2,"reqJob":0}], // KMS389
[1012140,"나리 스티커","Forsythia Sticker",0,{"incDEX":2,"incLUK":2,"reqJob":0}], // KMS389
[1012141,"토끼풀 스티커","Clover Sticker",0,{"incINT":2,"incLUK":2,"reqJob":0}], // KMS389
[1012146,"장난감 코","Toy Nose",0,{"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"reqJob":0}], // KMS389
[1012161,"루돌프의 빛나는 코","루돌프의 빛나는 코",30,{"reqLevel":30,"incPDD":50,"incMDD":50,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"incACC":50,"tuc":3,"reqJob":0}], // KMS389
[1012187,"허름한 복면","Shabby Mask",20,{"reqLevel":20,"incPDD":4,"incMDD":4,"incMHP":20,"incMMP":20,"tuc":5,"reqJob":8}], // KMS389
[1012188,"초록색 복면","Green Mask",30,{"reqLevel":30,"incPDD":6,"incMDD":6,"incMHP":30,"incMMP":30,"incACC":1,"incEVA":1,"tuc":5,"reqJob":8}], // KMS389
[1012189,"파란색 복면","Blue Mask",55,{"reqLevel":55,"incPDD":11,"incMDD":11,"incMHP":55,"incMMP":55,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":5,"reqJob":8}], // KMS389
[1012190,"보라색 복면","Purple Mask",70,{"reqLevel":70,"incPDD":14,"incMDD":14,"incMHP":70,"incMMP":70,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":5,"reqJob":8}], // KMS389
[1012191,"듀얼블레이드 복면","Dual Blade Mask",100,{"reqLevel":100,"incPAD":2,"incMAD":2,"incPDD":20,"incMDD":20,"incMHP":100,"incMMP":100,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"tuc":5,"reqJob":8}], // KMS389
[1012201,"보라색 가면무도회","보라색 가면무도회",0,{"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"reqJob":0}], // KMS389
[1032027,"블랙 에메랄드 이어링","Black Emerald Earrings",50,{"reqLevel":50,"incMDD":30,"incMMP":30,"tuc":5,"price":3000,"reqJob":0}], // KMS389
[1032028,"레드 에메랄드 이어링","Red Emerald Earrings",30,{"reqLevel":30,"incMDD":5,"incINT":2,"tuc":5,"price":1600,"reqJob":0}], // KMS389
[1032033,"수호석","Protector Rock",10,{"reqLevel":10,"incMDD":10,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1032040,"메이플 이어링","Maple Earring",20,{"reqLevel":20,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1032041,"메이플 이어링","Maple Earring",40,{"reqLevel":40,"incMDD":20,"incMHP":15,"incMMP":15,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1032042,"메이플 이어링","Maple Earring",70,{"reqLevel":70,"incMDD":50,"incMHP":25,"incMMP":25,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1032047,"코-크 귀고리","Coke Earring",30,{"reqLevel":30,"incMDD":15,"incMHP":10,"incMMP":10,"tuc":5,"price":1600,"reqJob":0}], // KMS389
[1032055,"요원C의 낡은 수신기","Agent C's Old Receiver",10,{"reqLevel":10,"tuc":4,"reqJob":0}], // KMS389
[1032056,"요원C의 낡은 수신기","Agent C's Old Receiver",10,{"reqLevel":10,"incLUK":2,"tuc":4,"reqJob":0}], // KMS389
[1032057,"요원C의 낡은 수신기","Agent C's Old Receiver",10,{"reqLevel":10,"incDEX":2,"tuc":4,"reqJob":0}], // KMS389
[1032058,"요원C의 티타늄 수신기","Agent C's Titanium Receiver",10,{"reqLevel":10,"incDEX":2,"incLUK":2,"tuc":4,"reqJob":0}], // KMS389
[1032059,"코카-콜라 제로 귀고리","Coca-Cola Zero Earrings",30,{"reqLevel":30,"incMDD":15,"incMHP":10,"incMMP":10,"tuc":5,"price":1600,"reqJob":0}], // KMS389
[1032060,"알테어 이어링","Altair Earrings",50,{"reqLevel":50,"incMDD":25,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":5,"reqJob":0}], // KMS389
[1032061,"빛나는 알테어 이어링","Glittering Altaire Earrings",50,{"reqLevel":50,"incMDD":25,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":5,"reqJob":0}], // KMS389
[1032075,"자유로운 영혼의 피어싱","Free Spirit Piercing",45,{"reqLevel":45,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":4,"reqJob":0}], // KMS389
[1032076,"아울 귀고리","Owl Earrings",10,{"reqLevel":10,"incMDD":2,"tuc":5,"reqJob":8}], // KMS389
[1032077,"렉스의 그린 이어링","Rex's Green Earrings",75,{"reqLevel":75,"incMDD":30,"incINT":3,"incLUK":3,"tuc":5,"price":4900,"reqJob":0}], // KMS389
[1032078,"렉스의 레드 이어링","Rex's Red Earrings",75,{"reqLevel":75,"incMDD":30,"incSTR":3,"incDEX":3,"tuc":5,"price":4900,"reqJob":0}], // KMS389
[1032079,"렉스의 블루 이어링","Rex's Blue Earrings",75,{"reqLevel":75,"incMDD":30,"incDEX":3,"incLUK":3,"tuc":5,"price":4900,"reqJob":0}], // KMS389
[1032085,"프론티어 이어링","Frontier Earring",100,{"reqLevel":100,"incMDD":100,"incMMP":100,"incSTR":4,"incDEX":4,"incINT":4,"incLUK":4,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1040036,"파란줄 면 나시","Blue-Striped Undershirt",0,{"incPDD":1,"price":1,"reqJob":0}], // KMS389
[1040145,"페페킹의 금룡의","King Pepe Gold Dragon",35,{"reqLevel":35,"reqSTR":120,"incPDD":45,"incMMP":10,"incDEX":3,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1040146,"페페킹의 다크 레골러","King Pepe Dark Legolier",35,{"reqLevel":35,"reqDEX":115,"incPDD":34,"incMMP":10,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1040147,"페페킹의 블랙 너클베스트","King Pepe Black Knuckle Vest",35,{"reqLevel":35,"reqLUK":95,"incPDD":34,"incMMP":10,"incLUK":3,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1041036,"홍몽","Red Cloth Vest",10,{"reqLevel":10,"incPDD":10,"tuc":7,"price":300,"reqJob":8}], // KMS389
[1041037,"청몽","Blue Cloth Vest",10,{"reqLevel":10,"incPDD":10,"tuc":7,"price":300,"reqJob":8}], // KMS389
[1041038,"흑몽","Black Cloth Vest",10,{"reqLevel":10,"incPDD":10,"tuc":7,"price":300,"reqJob":8}], // KMS389
[1041046,"분홍색 면 나시","Pink Tanktop",0,{"incPDD":1,"price":1,"reqJob":0}], // KMS389
[1041148,"페페킹의 레드 샤크","King Pepe Red Shark",35,{"reqLevel":35,"reqSTR":120,"incPDD":45,"incMMP":10,"incSTR":3,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1041149,"페페킹의 브라운 레골리스","King Pepe Brown Legolas",35,{"reqLevel":35,"reqDEX":115,"incPDD":34,"incMMP":10,"incDEX":3,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1041150,"페페킹의 퍼플 스틸레스","King Pepe Purple Steal",35,{"reqLevel":35,"reqLUK":95,"incPDD":34,"incMMP":10,"incDEX":2,"incLUK":3,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1042003,"위젯 별거없는 정장","Wizet Plain Suit",0,{"price":1,"reqJob":0}], // KMS389
[1042167,"수수한 무사 상의","Simple Warrior Top ",0,{"incPDD":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1042180,"평범한 체크셔츠","Checkered Shirt ",0,{"incPDD":2,"tuc":7,"price":10,"reqJob":0}], // KMS389
[1050008,"베이지 플레로브","Beige Plain Robe",13,{"reqLevel":13,"reqINT":40,"incPDD":16,"incMDD":8,"incMMP":5,"incINT":1,"tuc":10,"price":600,"reqJob":2}], // KMS389
[1050131,"파란색 남자정장","Blue Groomsman's Suit",0,{"price":800,"reqJob":0}], // KMS389
[1050132,"골드색 남자정장","Brown Groomsman's Suit",0,{"price":800,"reqJob":0}], // KMS389
[1050133,"빨간색 남자정장","Red Groomsman's Suit",0,{"price":800,"reqJob":0}], // KMS389
[1050134,"하얀색 남자정장","White Groomsman's Suit",0,{"price":800,"reqJob":0}], // KMS389
[1050155,"페페킹의 화이트 데빌즈 로브","King Pepe White Devil Robe",33,{"reqLevel":33,"reqINT":100,"incPDD":36,"incMDD":18,"incMMP":5,"incINT":4,"incLUK":1,"tuc":10,"price":1,"reqJob":2}], // KMS389
[1050163,"모험가의 크로스 체인메일","Explorer's Crusader Chain Mail",30,{"reqLevel":30,"incPDD":60,"incMDD":20,"incMHP":5,"incSTR":4,"tuc":10,"price":200,"reqJob":1}], // KMS389
[1050164,"모험가의 데빌즈 로브","Explorer's Purple Mail",30,{"reqLevel":30,"incPDD":32,"incMDD":16,"incMMP":5,"incINT":4,"incLUK":1,"tuc":10,"price":200,"reqJob":2}], // KMS389
[1050165,"모험가의 레골라스 슈트","Explorer's Legendary Elf Suit",30,{"reqLevel":30,"incPDD":40,"incMDD":18,"incDEX":4,"incEVA":1,"tuc":10,"price":200,"reqJob":4}], // KMS389
[1050166,"모험가의 너클 베스트 슈트","Explorer's Knuckle Vest Suit",30,{"reqLevel":30,"incPDD":40,"incMDD":18,"incLUK":4,"incEVA":2,"tuc":10,"price":200,"reqJob":8}], // KMS389
[1050169,"설빙의 갑옷","Blizzard Armor",30,{"reqLevel":30,"incPDD":55,"incMDD":55,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":10,"price":1,"reqJob":0}], // KMS389
[1050173,"그린 오버롤 팬츠","Green Overalls",0,{"incPDD":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1050174,"레드 오버롤 팬츠","Red Overalls",0,{"incPDD":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1050175,"브라운 오버롤 팬츠","Brown Overalls",0,{"incPDD":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1051150,"파란색 드레스","Blue Bridesmaid's Dress",0,{"price":800,"reqJob":0}], // KMS389
[1051151,"핑크색 드레스","Pink Bridesmaid's Dress",0,{"price":800,"reqJob":0}], // KMS389
[1051152,"빨간색 드레스","Red Bridesmaid's Dress",0,{"price":800,"reqJob":0}], // KMS389
[1051153,"하얀색 드레스","White Bridesmaid's Dress",0,{"price":800,"reqJob":0}], // KMS389
[1051191,"페페킹의 레드 도로네스 로브","King Pepe Red Doroness Robe",35,{"reqLevel":35,"reqINT":112,"incPDD":36,"incMDD":18,"incINT":4,"incLUK":1,"tuc":10,"price":1,"reqJob":2}], // KMS389
[1051202,"모험가의 퍼플메일","Explorer's Purple Mail",30,{"reqLevel":30,"incPDD":60,"incMDD":20,"incMHP":5,"incSTR":4,"tuc":10,"price":200,"reqJob":1}], // KMS389
[1051203,"모험가의 문라이트","Explorer's Moonlight",30,{"reqLevel":30,"incPDD":32,"incMDD":16,"incMMP":5,"incINT":4,"incLUK":1,"tuc":10,"price":200,"reqJob":2}], // KMS389
[1051204,"모험가의 루이마리","Explorer's Lumati",30,{"reqLevel":30,"incPDD":40,"incMDD":18,"incDEX":4,"incEVA":1,"tuc":10,"price":200,"reqJob":4}], // KMS389
[1051205,"모험가의 퍼플 후르츠","Explorer's Purple Avenger",30,{"reqLevel":30,"incPDD":40,"incMDD":18,"incLUK":4,"incEVA":2,"tuc":10,"price":200,"reqJob":8}], // KMS389
[1051210,"설빙의 갑옷","Blizzard Armor",30,{"reqLevel":30,"incPDD":55,"incMDD":55,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":10,"price":1,"reqJob":0}], // KMS389
[1051214,"그린 오버롤 미니","Mini Green Overalls",0,{"incPDD":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1051215,"레드 오버롤 미니","Mini Red Overalls",0,{"incPDD":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1051216,"브라운 오버롤 미니","Mini Brown Overalls",0,{"incPDD":2,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1052165,"낙하산 요원 슈트","Parachute Agent Suit",10,{"reqLevel":10,"incPDD":10,"incMDD":5,"incMHP":5,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incEVA":5,"tuc":9,"price":1,"reqJob":0}], // KMS389
[1052166,"무적 요원 슈트","Invincible Agent Suit",30,{"reqLevel":30,"incPDD":30,"incMDD":15,"incMHP":10,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"incEVA":10,"tuc":9,"price":1,"reqJob":0}], // KMS389
[1052167,"최강 요원 슈트","Ultimate Agent Suit",50,{"reqLevel":50,"incPDD":50,"incMDD":25,"incMHP":15,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incEVA":15,"tuc":9,"price":1,"reqJob":0}], // KMS389
[1052173,"별것없는 매니저 유니폼","Tacky Manager Uniform",1,{"reqLevel":1,"price":1,"reqJob":0}], // KMS389
[1052177,"노블레스 화려한 로브","Fancy Noblesse Robe",0,{"incPDD":5,"reqJob":0}], // KMS389
[1052202,"핑크빈 슈트","Pink Bean Suit ",13,{"reqLevel":13,"incPDD":30,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incEVA":10,"tuc":12,"price":1,"reqJob":0}], // KMS389
[1052208,"페페킹의 블루 브레이스룩","King Pepe Blue Suspenders Look",35,{"reqLevel":35,"incPDD":45,"incMHP":10,"incSTR":4,"tuc":10,"price":1,"reqJob":16}], // KMS389
[1052217,"구름 로브","Cloud Robe",37,{"reqLevel":37,"incPDD":42,"incMDD":17,"incMHP":10,"incMMP":10,"incACC":5,"incEVA":5,"tuc":10,"reqJob":0}], // KMS389
[1052226,"과거 영웅의 로브","Former Hero Robe",0,{"incPDD":5,"reqJob":0}], // KMS389
[1052235,"모험가의 브레이스룩","Explorer's Brace Look",30,{"reqLevel":30,"incPDD":40,"incMDD":18,"incSTR":3,"incDEX":3,"tuc":10,"price":200,"reqJob":16}], // KMS389
[1052244,"무명의","Cotton Uniform",30,{"reqLevel":30,"incPDD":42,"incDEX":1,"incLUK":1,"tuc":10,"reqJob":8}], // KMS389
[1060026,"파란줄 면 팬티","Blue-Striped Boxers",0,{"incPDD":1,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1060134,"페페킹의 반 백무 바지","King Pepe White Martial Arts Shorts",35,{"reqLevel":35,"reqSTR":115,"incPDD":36,"incMMP":10,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1060135,"페페킹의 다크 레골러 바지","King Pepe Dark Legolier Pants",35,{"reqLevel":35,"reqDEX":115,"incPDD":27,"incMMP":10,"incDEX":1,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1060136,"페페킹의 블랙 너클베스트 바지","King Pepe Black Knucklevest Pants",35,{"reqLevel":35,"reqLUK":95,"incPDD":27,"incMHP":5,"incMMP":10,"incLUK":1,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1060138,"평범한 청반바지","Denim Shorts ",0,{"incPDD":3,"tuc":7,"price":10,"reqJob":0}], // KMS389
[1061030,"청몽 바지","Blue Cloth Pants",10,{"reqLevel":10,"incPDD":9,"tuc":7,"price":300,"reqJob":8}], // KMS389
[1061031,"흑몽 바지","Black Cloth Pants",10,{"reqLevel":10,"incPDD":9,"tuc":7,"price":300,"reqJob":8}], // KMS389
[1061039,"분홍색 면 팬티","Pink Cotton Boxers",0,{"incPDD":1,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1061156,"페페킹의 레드 샤크 치마","King Pepe Red Shark Skirt",35,{"reqLevel":35,"reqSTR":115,"incPDD":36,"incMMP":10,"incSTR":1,"tuc":7,"price":1,"reqJob":1}], // KMS389
[1061157,"페페킹의 브라운 레골리스 바지","King Pepe Brown Legolia Pants",35,{"reqLevel":35,"reqDEX":115,"incPDD":27,"incMMP":10,"incDEX":1,"tuc":7,"price":1,"reqJob":4}], // KMS389
[1061158,"페페킹의 퍼플 스틸레스 바지","King Pepe Purple Steal Pants",35,{"reqLevel":35,"reqLUK":95,"incPDD":27,"incMMP":10,"incLUK":1,"tuc":7,"price":1,"reqJob":8}], // KMS389
[1061160,"평범한 청치마","Denim Skirt ",0,{"incPDD":3,"tuc":7,"price":10,"reqJob":0}], // KMS389
[1062004,"아발란체 바지","Archer Pants",10,{"reqLevel":10,"incPDD":9,"tuc":7,"price":300,"reqJob":4}], // KMS389
[1062007,"위젯 별거없는 정장 바지","Wizet Plain Suit Pants",0,{"price":1,"reqJob":0}], // KMS389
[1062115,"수수한 무사 하의","Simple Warrior Pants",0,{"incPDD":3,"tuc":7,"price":1,"reqJob":0}], // KMS389
[1072021,"레드 쥬얼리 슈즈","Red Jewelry Boots",20,{"reqLevel":20,"reqINT":62,"incPDD":7,"incMDD":3,"incINT":1,"tuc":5,"price":700,"reqJob":2}], // KMS389
[1072034,"그린 잭부츠","Green Jack Boots",25,{"reqLevel":25,"reqDEX":55,"incPDD":13,"incDEX":1,"tuc":5,"price":1200,"reqJob":4}], // KMS389
[1072084,"블루 래피 부츠","Blue Lappy Boots",25,{"reqLevel":25,"reqLUK":65,"incPDD":13,"incLUK":1,"tuc":5,"price":1200,"reqJob":8}], // KMS389
[1072275,"폰라의 슬리퍼","Fonla's Slippers",30,{"reqLevel":30,"incPDD":13,"incMDD":5,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incJump":3,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1072345,"2012 운동회 우승팀 신발","Bosshunter Greaves",80,{"reqLevel":80,"incPDD":40,"incMDD":40,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"incSpeed":5,"tuc":6,"reqJob":0}], // KMS389
[1072360,"한정판 비치샌들","White & Blue Sandals",0,{"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1072366,"낙하산 요원 신발","Parachute Agent Shoes",10,{"reqLevel":10,"incPDD":12,"incMDD":5,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"incJump":3,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1072368,"최강 요원 신발","Ultimate Agent Shoes",10,{"reqLevel":10,"incPDD":13,"incMDD":7,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incJump":3,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1072375,"발록의 가죽 신발","Balrog's Leather Shoes",58,{"reqLevel":58,"incPAD":1,"incMAD":1,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"tuc":6,"reqJob":0}], // KMS389
[1072376,"발록의 털가죽 신발","Balrog's Fur Shoes ",68,{"reqLevel":68,"incPAD":1,"incMAD":1,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"tuc":6,"reqJob":0}], // KMS389
[1072383,"수수한 무사 신발","Musashi Shoes",0,{"incPDD":2,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1072399,"페페킹의 다크 티거","King Pepe Dark Walker",35,{"reqLevel":35,"reqSTR":110,"incPDD":24,"incMMP":20,"incDEX":2,"tuc":5,"price":1,"reqJob":1}], // KMS389
[1072400,"페페킹의 블랙 솔트 슈즈","King Pepe Black Salt Shoes",35,{"reqLevel":35,"reqINT":108,"incPDD":16,"incMDD":8,"incMMP":10,"incINT":2,"incLUK":1,"tuc":5,"price":1,"reqJob":2}], // KMS389
[1072401,"페페킹의 레드 실키부츠","King Pepe Red Silky Boots",35,{"reqLevel":35,"reqDEX":115,"incPDD":22,"incMMP":5,"incDEX":2,"tuc":5,"price":1,"reqJob":4}], // KMS389
[1072402,"페페킹의 블루 라인부츠","King Pepe Blue Lined Boots",35,{"reqLevel":35,"reqLUK":95,"incPDD":22,"incMMP":5,"incDEX":1,"incLUK":1,"tuc":5,"price":1,"reqJob":8}], // KMS389
[1072403,"페페킹의 브라운 로코트 슈즈","King Pepe Brown Pirate Shoes",35,{"reqLevel":35,"incPDD":22,"incSTR":1,"incDEX":1,"incEVA":1,"tuc":5,"price":1,"reqJob":16}], // KMS389
[1072418,"평범한 검정부츠","Black Boots ",0,{"incPDD":2,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1072447,"설빙의 부츠","Blizzard Boots",30,{"reqLevel":30,"incPDD":20,"incMDD":20,"incSpeed":7,"incJump":3,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1072455,"여신의 신발","Goddess Shoes",50,{"reqLevel":50,"incPDD":20,"incMDD":20,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":5,"incJump":5,"tuc":5,"price":10000,"reqJob":0}], // KMS389
[1082021,"그린 모리칸","Green Morrican",20,{"reqLevel":20,"reqINT":62,"incPDD":7,"incINT":1,"tuc":5,"price":1900,"reqJob":2}], // KMS389
[1082027,"블러드 메사나","Blood Mesana",25,{"reqLevel":25,"reqINT":78,"incPDD":9,"incINT":1,"tuc":5,"price":2600,"reqJob":2}], // KMS389
[1082030,"블루 듀오","Blue Duo",15,{"reqLevel":15,"reqLUK":35,"incPDD":4,"tuc":5,"price":900,"reqJob":8}], // KMS389
[1082031,"블랙 듀오","Black Duo",15,{"reqLevel":15,"reqLUK":35,"incPDD":4,"tuc":5,"price":900,"reqJob":8}], // KMS389
[1082032,"브론즈 스틸라인","Bronze Mischief",20,{"reqLevel":20,"reqLUK":50,"incPDD":6,"tuc":5,"price":1600,"reqJob":8}], // KMS389
[1082033,"미스릴 스틸라인","Mithril Mischief",20,{"reqLevel":20,"reqLUK":50,"incPDD":7,"incDEX":1,"tuc":5,"price":1900,"reqJob":8}], // KMS389
[1082137,"레드 아날린","Red Anelin",100,{"reqLevel":100,"reqLUK":260,"incPDD":39,"incMMP":30,"incDEX":3,"incLUK":4,"tuc":5,"price":29000,"reqJob":8}], // KMS389
[1082145,"노란색 노가다 목장갑","Yellow Work Gloves",10,{"reqLevel":10,"incPDD":2,"incINT":1,"tuc":5,"price":600,"reqJob":0}], // KMS389
[1082146,"빨간색 노가다 목장갑","Red Work Gloves",10,{"reqLevel":10,"incPDD":2,"incSTR":1,"tuc":5,"price":600,"reqJob":0}], // KMS389
[1082147,"파랑색 노가다 목장갑","Blue Work Gloves",10,{"reqLevel":10,"incPDD":2,"incDEX":1,"tuc":5,"price":600,"reqJob":0}], // KMS389
[1082148,"보라색 노가다 목장갑","Purple Work Gloves",10,{"reqLevel":10,"incPDD":2,"incLUK":1,"tuc":5,"price":600,"reqJob":0}], // KMS389
[1082232,"여신의 팔찌","Goddess Wristband",50,{"reqLevel":50,"incPAD":1,"incMAD":1,"incPDD":20,"incMDD":10,"tuc":5,"price":10000,"reqJob":0}], // KMS389
[1082244,"요원O의 나일론 글로브","Agent O's Nylon Gloves",10,{"reqLevel":10,"incPAD":2,"incMHP":15,"tuc":4,"price":1,"reqJob":0}], // KMS389
[1082245,"요원O의 레더 글로브","Agent O's Leather Gloves",30,{"reqLevel":30,"incPAD":3,"incMHP":30,"tuc":4,"price":1,"reqJob":0}], // KMS389
[1082252,"메이플 가네샤","Maple Gage",13,{"reqLevel":13,"incPDD":10,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1082254,"머쉬킹의 레더 글로브","Mushking Leather Glove",35,{"reqLevel":35,"incPAD":1,"incMAD":2,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1082262,"드래곤 마스터의 증거","Dragon Master's Proof ",0,{"reqJob":0}], // KMS389
[1082276,"설빙의 장갑","Blizzard Gloves",30,{"reqLevel":30,"incPAD":3,"incMAD":3,"incPDD":10,"incMDD":10,"incACC":20,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1092022,"팔레트","Palette",30,{"reqLevel":30,"incPDD":25,"incLUK":1,"tuc":7,"price":1600,"reqJob":0}], // KMS389
[1092030,"메이플 실드","Maple Shield",20,{"reqLevel":20,"incPDD":10,"incMDD":10,"incEVA":1,"tuc":10,"price":2300,"reqJob":0}], // KMS389
[1092035,"코-크플레이 방패","Cokeplay Shield",30,{"reqLevel":30,"incPDD":12,"incMDD":12,"tuc":7,"price":3000,"reqJob":0}], // KMS389
[1092041,"스킬 습득용 방패","Skill-Earning Shield",120,{"reqLevel":120,"incPDD":10,"price":1,"reqJob":1}], // KMS389
[1092042,"겔러해드 실드","Gellerhead Shield",120,{"reqLevel":120,"reqSTR":370,"incPDD":84,"incMDD":35,"incSTR":7,"incDEX":3,"incEVA":5,"tuc":7,"price":38000,"reqJob":1}], // KMS389
[1092045,"메이플 매지션 실드","Maple Magician shield",64,{"reqLevel":64,"incPDD":31,"incMDD":51,"incINT":2,"tuc":10,"price":23000,"reqJob":2}], // KMS389
[1092046,"메이플 워리어 실드","Maple Warrior shield",64,{"reqLevel":64,"incPDD":53,"incMDD":22,"incSTR":2,"tuc":10,"price":23000,"reqJob":1}], // KMS389
[1092047,"메이플 시브즈 실드","Maple Thief shield",64,{"reqLevel":64,"incPDD":40,"incMDD":10,"incLUK":2,"tuc":10,"price":23000,"reqJob":8}], // KMS389
[1102033,"빨간색 자일즈의 망토","Red Giles Cape",85,{"reqLevel":85,"incPDD":31,"incMDD":36,"tuc":5,"price":30000,"reqJob":0}], // KMS389
[1102041,"분홍색 모험가의 망토","Pink Adventurer Cape",50,{"reqLevel":50,"incPAD":2,"incPDD":7,"incMDD":7,"tuc":5,"price":6700,"reqJob":0}], // KMS389
[1102042,"보라색 모험가의 망토","Purple Adventurer Cape",50,{"reqLevel":50,"incMAD":7,"incPDD":7,"incMDD":7,"tuc":5,"price":6700,"reqJob":0}], // KMS389
[1102043,"갈색 모험가의 망토","Brown Adventurer Cape",50,{"reqLevel":50,"incPDD":15,"incMDD":10,"tuc":5,"price":6700,"reqJob":0}], // KMS389
[1102046,"파란색 실리스의 망토","Blue Musketeer Cape",95,{"reqLevel":95,"incPDD":37,"incMDD":42,"tuc":5,"price":37000,"reqJob":0}], // KMS389
[1102047,"하늘색 실리스의 망토","Turquoise Musketeer Cape",95,{"reqLevel":95,"incPDD":37,"incMDD":42,"tuc":5,"price":37000,"reqJob":0}], // KMS389
[1102048,"빨간색 실리스의 망토","Red Musketeer Cape",95,{"reqLevel":95,"incPDD":39,"incMDD":44,"tuc":5,"price":37000,"reqJob":0}], // KMS389
[1102057,"루디브리엄 망토","Ludibrium Cape",100,{"reqLevel":100,"incPDD":43,"incMDD":48,"tuc":5,"price":33000,"reqJob":0}], // KMS389
[1102061,"산소통","Oxygen Tank",30,{"reqLevel":30,"incPDD":5,"incMDD":5,"tuc":5,"price":4500,"reqJob":0}], // KMS389
[1102064,"도깨비 망토","Goblin Cape",65,{"reqLevel":65,"incPDD":19,"incMDD":19,"incSTR":5,"tuc":5,"price":11000,"reqJob":0}], // KMS389
[1102135,"제뉴미스트의 망토","Zenumist's cape",35,{"reqLevel":35,"incSpeed":5,"incJump":2,"price":1,"reqJob":0}], // KMS389
[1102136,"알카드노의 망토","Alcadno's Cape",35,{"reqLevel":35,"incSpeed":5,"incJump":2,"price":1,"reqJob":0}], // KMS389
[1102166,"메이플 망토","Maple Cape",20,{"reqLevel":20,"incPDD":5,"incMDD":8,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1102167,"메이플 망토","Maple Cape",40,{"reqLevel":40,"incPDD":8,"incMDD":12,"incSpeed":5,"incJump":2,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1102168,"메이플 망토","Maple Cape",70,{"reqLevel":70,"incPDD":23,"incMDD":28,"incSpeed":10,"incJump":5,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1102174,"요원망토","Agent Cape",10,{"reqLevel":10,"incPDD":8,"incMDD":12,"incJump":1,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1102211,"아란의 망토","Bound Wings",0,{"reqJob":0}], // KMS389
[1102226,"해군 장교의 망토","Ensign's Scarf",60,{"reqLevel":60,"incPDD":20,"incMDD":20,"tuc":6,"reqJob":0}], // KMS389
[1102227,"해군 장교의 망토","Captain's Scarf",70,{"reqLevel":70,"incPDD":20,"incMDD":20,"incMHP":20,"incMMP":20,"tuc":7,"reqJob":0}], // KMS389
[1102231,"시리우스 망토","Sirius Cape ",105,{"reqLevel":105,"incPDD":44,"incMDD":49,"tuc":5,"price":38000,"reqJob":0}], // KMS389
[1102246,"설빙의 망토","Blizzard Cape",30,{"reqLevel":30,"incPDD":12,"incMDD":12,"incMHP":30,"incMMP":30,"tuc":5,"price":1,"reqJob":0}], // KMS389
[1102256,"루디브리엄 케이프","Ludibrium Cape",115,{"reqLevel":115,"incPDD":43,"incMDD":48,"incACC":420,"tuc":5,"reqJob":0}], // KMS389
[1112300,"문스톤링 1캐럿","Ring of Moon Stone 1Carats",10,{"reqLevel":10,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incSpeed":5,"reqJob":0}], // KMS389
[1112301,"문스톤링 2캐럿","Ring of Moon Stone: 2 Carats",10,{"reqLevel":10,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"incSpeed":5,"reqJob":0}], // KMS389
[1112302,"문스톤링 3캐럿","Ring of Moon Stone 3Carats",10,{"reqLevel":10,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incSpeed":5,"reqJob":0}], // KMS389
[1112303,"샤이닝스타링 1캐럿","Ring of Shining Star 1Carats",10,{"reqLevel":10,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"incJump":2,"reqJob":0}], // KMS389
[1112304,"샤이닝스타링 2캐럿","Ring of Shining Star 2Carats",10,{"reqLevel":10,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"incJump":2,"reqJob":0}], // KMS389
[1112305,"샤이닝스타링 3캐럿","Ring of Shining Star 3Carats",10,{"reqLevel":10,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"incJump":2,"reqJob":0}], // KMS389
[1112306,"골드하트링 1캐럿","Gold Heart Ring 1Carats",0,{"incMHP":60,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"reqJob":0}], // KMS389
[1112307,"골드하트링 2캐럿","Gold Heart Ring: 2 Carats",0,{"incMHP":60,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"reqJob":0}], // KMS389
[1112308,"골드하트링 3캐럿","Gold Heart Ring: 3 Carats",0,{"incMHP":60,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"reqJob":0}], // KMS389
[1112309,"실버윙링 1캐럿","Ring of Silver Wing 1Carats",0,{"incMMP":60,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"reqJob":0}], // KMS389
[1112310,"실버윙링 2캐럿","Ring of Silver Wing: 2 Carats",0,{"incMMP":60,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"reqJob":0}], // KMS389
[1112311,"실버윙링 3캐럿","Ring of Silver Wing: 3 Carats",0,{"incMMP":60,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"reqJob":0}], // KMS389
[1112400,"연금술사의 반지","Ring of Alchemist",10,{"reqLevel":10,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":1,"reqJob":0}], // KMS389
[1112401,"슈피겔만의 반지","Spiegelmann's Ring",51,{"reqLevel":51,"incPAD":1,"price":960,"reqJob":0}], // KMS389
[1112405,"리린의 반지","Lilin's Ring",10,{"reqLevel":10,"incPAD":3,"incMAD":3,"incMHP":30,"incMMP":30,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"price":1,"reqJob":0}], // KMS389
[1112427,"모험가의 크루얼 링","Explorer's Cruelty Ring",30,{"reqLevel":30,"incPAD":3,"incMAD":1,"incMHP":180,"incMMP":100,"price":1,"reqJob":0}], // KMS389
[1112428,"모험가의 크리티컬 링","Explorer's Critical Ring",30,{"reqLevel":30,"incPAD":2,"incMAD":1,"incMHP":180,"incMMP":100,"price":1,"reqJob":0}], // KMS389
[1112429,"모험가의 매직컬 링","Explorer's Magical Ring",30,{"reqLevel":30,"incPAD":1,"incMAD":5,"incMHP":100,"incMMP":180,"price":1,"reqJob":0}], // KMS389
[1112431,"돌아온탕아의 반지","Returned Friend's Ring",15,{"reqLevel":15,"incSTR":1,"price":1,"reqJob":0}], // KMS389
[1112432,"돌아온탕아의 반지","Returned Friend's Ring",15,{"reqLevel":15,"incMHP":100,"incMMP":100,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"price":1,"reqJob":0}], // KMS389
[1112434,"선도부의 반지","선도부의 반지",15,{"reqLevel":15,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"price":1,"reqJob":0}], // KMS389
[1112445,"레지스탕스 링","Resistance Ring",10,{"reqLevel":10,"incPAD":3,"incMAD":3,"incMHP":30,"incMMP":30,"incSTR":3,"incDEX":3,"incINT":3,"incLUK":3,"price":1,"reqJob":0}], // KMS389
[1122011,"봉인된 타임리스 펜던트","Locked Timeless Pendant",30,{"reqLevel":30,"incPDD":30,"incMDD":30,"incEVA":5,"price":1,"reqJob":0}], // KMS389
[1122013,"고든의 마법인두","Gordon's Magic Iron",50,{"reqLevel":50,"reqJob":0}], // KMS389
[1122015,"메이플 스카프","Maple Scarf",30,{"reqLevel":30,"incPDD":30,"incMDD":30,"tuc":3,"price":1,"reqJob":0}], // KMS389
[1122017,"정령의 펜던트","Pendant of the Spirit",0,{"price":1,"reqJob":0}], // KMS389
[1122058,"슈피겔만의 혼돈 목걸이","Spiegelmann's Necklace of Chaos",51,{"reqLevel":51,"incPAD":1,"incMAD":1,"incPDD":27,"incMDD":27,"incSTR":1,"incDEX":1,"incINT":1,"incLUK":1,"tuc":1,"price":12000,"reqJob":0}], // KMS389 · [2026-12-08] 업횟 3 → 1(메이플랜드 기준 · 사용자 확인 · 첨부 실표본 3건 응답 tuc 1)
[1122073,"아울 펜던트","Owl Earrings",30,{"reqLevel":30,"incPDD":50,"incMDD":50,"incSTR":2,"incDEX":2,"incINT":2,"incLUK":2,"tuc":3,"reqJob":0}], // KMS389
[1122076,"카오스 혼테일의 목걸이","Chaos Horntail Necklace",120,{"reqLevel":120,"incPAD":2,"incMAD":2,"incPDD":140,"incMDD":140,"incSTR":10,"incDEX":10,"incINT":10,"incLUK":10,"incEVA":32,"tuc":3,"price":150000,"reqJob":0}], // KMS389
[1942000,"실버 마스크","Silver Mask",20,{"reqLevel":20,"incPDD":5,"incMDD":8,"incINT":2,"tuc":3,"price":800,"reqJob":2}], // KMS389
[1942001,"골드 마스크","Gold Mask",50,{"reqLevel":50,"incPDD":10,"incMDD":15,"incINT":4,"tuc":3,"price":9600,"reqJob":2}], // KMS389
[1952000,"실버 펜던트","Silver Pendant",20,{"reqLevel":20,"incPDD":5,"incMDD":8,"incLUK":2,"tuc":3,"price":800,"reqJob":2}], // KMS389
[1952001,"골드 펜던트","Gold Pendant",50,{"reqLevel":50,"incPDD":10,"incMDD":15,"incLUK":4,"tuc":3,"price":9600,"reqJob":2}], // KMS389
[1962000,"실버 윙즈","Silver Wings",20,{"reqLevel":20,"incPDD":5,"incMDD":8,"incSpeed":2,"tuc":3,"price":800,"reqJob":2}], // KMS389
[1962001,"골드 윙즈","Gold Wings",50,{"reqLevel":50,"incPDD":10,"incMDD":15,"incSpeed":4,"tuc":3,"price":9600,"reqJob":2}], // KMS389
[1972000,"실버 테일","Silver Tail",20,{"reqLevel":20,"incPDD":5,"incMDD":8,"incJump":2,"tuc":3,"price":800,"reqJob":2}], // KMS389
[1972001,"골드 테일","Gold Tail",50,{"reqLevel":50,"incPDD":10,"incMDD":15,"incJump":4,"tuc":3,"price":9600,"reqJob":2}], // KMS389
];
