// js/capture-names.js — 캡처 이름 자동 읽기 [2026-10-13 · 정산시트 캡처 통합 B]
//   capture-core.js(LzCapture) 위에서 돈다. AI OCR 이 아니다 — 음절 그림(화소 글꼴 흑백 비트)이 사전과 「완전히 같을」 때만 그 글자다.
//   ① 사이트 사전 DICT(표본 정답에서 모은 「음절 그림 지문 → 글자」 · 글꼴별) + 이 브라우저가 배운 것(localStorage lz-cap:name-syl-<글꼴>)
//   ② 읽은 문자열(모르는 음절 「?」)을 아이템 DB 이름과 맞춘다 — 공백 무시 · 글자 수 같음 · 아는 자리 모두 일치.
//      모르는 자리 글자는 ⓐ 사전에 그림이 이미 있는 글자가 아니어야 하고(그 글자였다면 그림이 같았다) ⓑ 폭이 맞아야 한다(한글 7 이상 · 그 밖 8 이하).
//   ③ 후보가 하나뿐이고 아는 자리가 절반 이상 · 모르는 음절이 1개 이하일 때만 자동 확정 — 아니면 사람이 고른다(오확정 0 이 먼저).
//      모르는 음절 상한은 정답이 DB 에 없을 때를 막는다 — 반쪽 사전 시험에서 「[마스터리북]???30」(연막탄)이 「일루전 30」으로(≤2 로 막음),
//      「[마스터리북]?리?드30」(블리자드)이 「홀리 실드 30」으로(8장 4:4 나눔 · ≤1 로 막음 · 2026-10-13) 좁혀졌다.
//   ④ 사람이 고르면 그 줄의 음절 그림 → 글자를 이 브라우저 사전에 더한다(글자 수가 같고 이미 아는 그림과 어긋나지 않을 때만).
//   근거: _dev/정찰/캡처숫자대조_20261013.md · 교차 검증 수치는 커밋 기록.
(function(){
  'use strict';
  var C = window.LzCapture;
  // 사이트 사전 — 지문(capture-core fingerprint(음절 그림 키)) → 글자. 이름 글꼴은 거래소 · 상점이 같다 — 사전 하나(sale)를 같이 쓴다.
  //   sale — 이름 89음절(거래소 캡처 24줄 + 상점 캡처 14줄 정답 · 충돌 0). 2026-10-13 결정 ① — 상점 이름 사전을 합쳤다
  //   (상점 표본에 나온 거래소 사전 글자 6자 — 메 · 스 · 터 · 파 · 마 · 크 — 음절 그림이 모두 같았다).
  var DICT = { sale: {"b7e64ddf8480bcc6:38":"[","16c0952aae511072:127":"마","bee993c05d1212f9:106":"스","7861194ead2ef5f0:104":"터","9f98240b716d2101:104":"리","b424f9bc4347cbd4:116":"북","4db727a75e21d3d2:38":"]","cf3426d9c085d475:104":"피","b88bf9dd6825c4ed:104":"니","48da1ddd47b37f81:104":"쉬","9d90d40d690ad7c:116":"블","6e361817542b62e8:106":"로","a27d0f6b62045829:116":"우","1e3b2011c1f353ad:55":"3","458550b39d05161:55":"0","d92047cbde1450:106":"드","52a1a64885b32d04:104":"래","486521d0d22ed548:116":"곤","92e98292e85b27b6:127":"완","e0b8fa3a27890648:104":"메","72814a6587c49581:104":"이","2ebfa26688959138:116":"플","fc0128541de901f8:116":"용","5d3026e7af5f1245:127":"사","eb4554b51d797d59:55":"2","9109651f14cbeb1c:106":"트","17e878f4e26b37ac:116":"혼","c7e1bafe4437fbac:116":"돈","116b6a53a7495995:104":"의","94b35f8936d5c31d:116":"주","9efd088afe0a6f34:116":"문","c8fcba5eb9db3114:104":"서","1de21a2d7efc16ad:55":"6","d5877f323629590f:85":"%","866d9c20d144b7d8:104":"생","fd8ac600d9490988:116":"츄","9da7fad72fec0b01:104":"어","b463071a691c2dc8:116":"클","847f6ca432855bc:104":"레","d0b834f85403f6c9:106":"모","7124e8926fe90efc:104":"에","a1361f38caa93d8e:127":"라","efb17ca99a36394c:106":"크","8690a61ca82f6f80:104":"귀","e0f2e1423e28b816:127":"장","d39060785e9a36e4:104":"식","aedbb17e91466a9:116":"행","fb752eeed470fe78:116":"운","ead728119c8659e5:104":"집","39894ea5e62941d9:116":"중","4c3878bef01ca0c:116":"순","df09f38b41038d2d:116":"록","9020ee62da3ca52c:116":"유","48cf1f61cbb488ad:127":"황","62eae0a0150ce9b0:116":"슬","37b8e00aecbe4ad4:104":"엘","752802155d99ead1:104":"릭","471d684ec0072:127":"파","344fa9c9f5cb387d:104":"워","95aaa8c31cd99dbd:104":"태","8a3b1f999dfdd5c8:106":"프","5e47d9d6818069ce:127":"나","88d6d2a7a276eb65:104":"핑","6fdc9ed269a85868:104":"연","6aa2fbfe89c48726:127":"막","ad39794b5ba70485:127":"탄","65adc08f1cd658c9:127":"자","fb209a7ff450ed1:116":"루","2894d06427affac:104":"인","18d3d2614a8a0359:116":"해","2c21f413c564c11:104":"머","eef86cc29b8bcde0:116":"투","fc214070c3816a08:104":"캐","72511206560b641a:127":"타","ad2ae4a76d3d1634:106":"토","8c78de3c72643e0:106":"호","1b40c9e4c03fde76:127":"가","7a7f907ca290cba0:104":"네","9f41bfd68e088c06:127":"샤","a31b55fa316b8b16:127":"와","7ad1a6442901e37c:104":"번","aa88df905eecdaca:127":"발","cce360b135ba45fd:116":"톱","19d0410095e5e5d8:116":"붉","6ad06bb68b5f1120:116":"은","17e193f7c1478aac:106":"고","3cc4a2ad805c338d:127":"깔","4650a4132a7b9021:127":"날","dab1aced441d8815:104":"개"} };
  var ALIAS = { shop: 'sale' };   // 상점 글꼴 = 거래소 글꼴 — 사이트 사전 · 이 브라우저가 배운 것(lz-cap:name-syl-sale) 모두 같이 쓴다
  function fk(font){ return ALIAS[font] || font; }
  var NS = { sale: 'name-syl-sale' };
  var HANGUL = /[가-힣]/;
  function has(o, k){ return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function ns(font){ font = fk(font); return NS[font] || ('name-syl-' + font); }
  function charOf(font, fp){ var d = DICT[fk(font)]; if(has(d, fp)) return d[fp]; return C.memGet(ns(font), fp); }
  // 그림이 하나라도 있는 글자 — 사이트 사전 + 이 브라우저
  function knownChars(font){
    var s = new Set(), d = DICT[fk(font)] || {}, l = C.memAll(ns(font));
    Object.keys(d).forEach(function(k){ s.add(d[k]); });
    Object.keys(l).forEach(function(k){ s.add(l[k]); });
    return s;
  }
  function read(syl, font){
    var chars = (syl || []).map(function(s){ return charOf(font, s.fp); });
    return { chars: chars, text: chars.map(function(c){ return c == null ? '?' : c; }).join('') };
  }
  // DB 색인 — 공백 뺀 글자 수별(ITEM_DB 행 [id, 한글명, …])
  var _idx = null, _idxDb = null, _idxN = -1;
  function index(db){
    if(_idx && _idxDb === db && _idxN === db.length) return _idx;
    _idx = new Map(); _idxDb = db; _idxN = db.length;
    db.forEach(function(r){
      if(!r || !r[1]) return;
      var ch = Array.from(String(r[1]).replace(/\s+/g, '')); if(!ch.length) return;
      var a = _idx.get(ch.length); if(!a) _idx.set(ch.length, a = []);
      a.push({ id: r[0], name: String(r[1]), ch: ch });
    });
    return _idx;
  }
  // → { text, n, known, cands:[{id,name}], auto:{id,name}|null }
  function match(syl, font, db){
    var rd = read(syl, font), n = rd.chars.length, known = rd.chars.filter(function(c){ return c != null; }).length;
    var res = { text: rd.text, n: n, known: known, cands: [], auto: null };
    if(!n || !db || !db.length) return res;
    var kc = knownChars(font);
    (index(db).get(n) || []).forEach(function(r){
      for(var i = 0; i < n; i++){
        var c = rd.chars[i], ch = r.ch[i];
        if(c != null){ if(c !== ch) return; continue; }
        if(kc.has(ch)) return;
        var w = syl[i].w; if(HANGUL.test(ch) ? w < 7 : w > 8) return;
      }
      res.cands.push({ id: r.id, name: r.name });
    });
    if(res.cands.length === 1 && known * 2 >= n && n - known <= 1) res.auto = res.cands[0];
    return res;
  }
  // 사람이 고른 이름으로 배운다 — 돌려주는 값 = 새로 배운 음절 수(0 = 배우지 않음)
  function learn(syl, font, name){
    var ch = Array.from(String(name || '').replace(/\s+/g, ''));
    if(!syl || !syl.length || ch.length !== syl.length) return 0;
    for(var i = 0; i < syl.length; i++){ var c = charOf(font, syl[i].fp); if(c != null && c !== ch[i]) return 0; }   // 어긋나면(자르기나 고르기가 틀렸다) 하나도 안 배운다
    var n = 0;
    syl.forEach(function(s, k){ if(charOf(font, s.fp) == null && C.memSet(ns(font), s.fp, ch[k])) n++; });
    return n;
  }

  window.LzCaptureNames = { DICT: DICT, read: read, match: match, learn: learn };
})();
