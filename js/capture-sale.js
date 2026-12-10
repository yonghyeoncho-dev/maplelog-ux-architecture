// js/capture-sale.js — 거래소 판매 목록 캡처 판독 [2026-10-13 · 정산시트 「캡처로 판매 추가」 판]
//   capture-core.js(LzCapture) 위에서 돈다. 화면 그리기는 하지 않는다 — 읽은 줄 목록만 돌려준다(시트 연결은 app.js 의 _stCap*).
//   줄 상태: 「판매 완료」(가격 칸 2개 — 1개당 가격 · 수령 금액. 버튼 「대금수령」 = 아직 안 받음 · 글자 「수령완료」 = 받음) / 「등록 중」(가격 칸 1개 — 아직 안 팔림 · 시트에는 ⏳ 「판매중 (거래소)」 줄로 들어간다 · 2026-10-13 1b-B).
//   수량 = 수령 금액 ÷ (1개당 가격 × 0.95) — 수령 금액은 거래소 수수료 5%를 뺀 돈(2026-10-14 · qtyOf). 맞는 수량이 없으면 비우고 「확인 필요」.
//   글자 사전(TPL)은 거래소 · 상점 캡처 표본에서 뽑은 것 — 거래소 숫자 5×8 · 이름/상점 숫자 5×10(근거 _dev/정찰/캡처숫자대조_20261013.md).
//   [2026-10-13 C] NPC 상점 판매 목록(재구매 탭)도 읽는다(readShop · 코인 + 「메소」 기준점) — 상점판매 0% 줄.
(function(){
  'use strict';
  var C = window.LzCapture;
  var BG = [204, 221, 238], HEAD = [214, 225, 231];
  var SALE_WIDE = 700;   // [2026-11-15 판 p B] 1배로 줄인 그림이 이보다 넓으면 창 폭 기준(판매 창 약 616 · 잘라낸 표본은 586~642)
  var TPL = {"5x10:01110100010000100001011100000100001000011000101110":"3","5x10:01110100011000110001100011000110001100011000101110":"0","5x8:1111110000100001111000001000011000101110":"5","5x8:0111010001000010111000001000011000101110":"3","2x3:010110":",","5x8:0111010001100011000110001100011000101110":"0","3x10:001010010100100100100010010001":"(","9x10:111110010100010010100010010100010011100010010111110010000000010010000000010000000001111110":"만","3x10:100010010001001001001010010100":")","5x8:0111010001100010001000100010001000011111":"2","5x10:01110100011000100001000100010001000100001000011111":"2","5x8:0111010001100011000101111000011000101110":"9","5x8:0011000110010100101010010111110001000010":"4","5x10:01110100011000010000111101000110001100011000101110":"6","8x10:01100000100100011001001001100100000010000001000000100110010010011000100100000110":"%","5x8:1111100001000100001000010001000010000100":"7","5x8:0111010001100001111010001100011000101110":"6","3x8:001111001001001001001001":"1","8x10:01110001100010011000111110001001011100010000000001111110000000010000000100000001":"억","5x8:0111010001100010111010001100011000101110":"8","5x10:00010001100011001010010101001010010111110001000010":"4","2x2:0110":",","5x10:11111100001000010000111101000100001000011000101110":"5"};

  function parseNum(s){ return /^[0-9][0-9,]*$/.test(s || '') ? +s.replace(/,/g, '') : null; }
  // [2026-10-14] 판매 완료 수량 — 수령 금액 = 가격 × 수량 × 0.95(거래소 수수료 5%). 게임 반올림 방식을 몰라 1메소 차이는 맞음으로 본다.
  //   { qty, fee:true } = 수수료 뺀 금액과 맞음(우선 — 수량이 20의 배수면 가격으로도 나누어떨어진다)
  //   { qty, fee:false } = 가격으로만 나누어떨어짐(수수료가 빠지지 않은 금액 — 시트가 확인 필요로 미리 채움) · null = 둘 다 아님
  function qtyOf(price, recv){
    if(!(price > 0 && recv > 0)) return null;
    var qf = Math.round(recv / (price * 0.95)), qn = Math.round(recv / price);
    if(qf >= 1 && Math.abs(price * qf * 0.95 - recv) <= 1) return { qty: qf, fee: true };
    if(qn >= 1 && price * qn === recv) return { qty: qn, fee: false };
    return null;
  }
  // 「(1억2000만)」 → 120000000
  function parseKor(s){
    var t = String(s || '').replace(/[()\s]/g, ''); if(!/^[0-9억만]+$/.test(t)) return null;
    var v = 0, cur = '';
    for(var i = 0; i < t.length; i++){ var ch = t[i]; if(ch === '억'){ v += (+cur || 0) * 1e8; cur = ''; } else if(ch === '만'){ v += (+cur || 0) * 1e4; cur = ''; } else cur += ch; }
    return v + (cur ? +cur : 0);
  }
  // 칸 하나(윗줄 금액 · 아랫줄 「(…만)」) → { value, sure, text, unknown }
  function cellValue(lines){
    var l1 = lines[0] ? C.read(lines[0], TPL) : '', l2 = lines[1] ? C.read(lines[1], TPL) : '';
    var unk = (lines[0] ? C.unknownCount(lines[0], TPL) : 1) + (lines[1] ? C.unknownCount(lines[1], TPL) : 0);
    var v1 = parseNum(l1), v2 = l2 ? parseKor(l2) : null;
    // 윗줄을 읽었으면 그 값. 괄호 줄과 같으면 「확실」. 윗줄이 깨지고 괄호 줄만 읽혔으면 괄호 값을 쓰되 확실하지 않음
    if(v1 != null) return { value: v1, sure: v2 == null ? unk === 0 : v1 === v2, text: l1, unknown: unk };
    if(v2 != null) return { value: v2, sure: false, text: l2, unknown: unk };
    return { value: null, sure: false, text: l1 || l2, unknown: unk || 1 };
  }

  // ── [2026-10-13 C] NPC 상점 판매 목록(상점 창 「판매」 칸 — 아이콘 · 이름 · 코인 + 「○○○ 메소」) ─────────
  //   창 제목 없이 읽는다 — 기준점 = 칸마다 있는 코인 그림(12×12 어두운 테두리 · 안쪽 노랑) + 금액 뒤 「메소」 글자 그림.
  //   줄 배경이 무늬(밝은 색 점)라 거래소처럼 배경 띠로 나누지 않는다 — 글자 · 테두리는 검정 계열(「어두운 화소」 연결 요소).
  //   칸 = 코인 하나 · 코인 오른쪽 = 금액 · 같은 칸 위쪽 줄 = 이름. 같은 이름 그림 · 같은 금액 칸은 한 줄로(수량 = 칸 수).
  //   숫자 사전 SHOP_TPL — 이 화면 글꼴(5×10 · 1 은 2×10)용: 상점 표본의 0 1 4 5 7 8 · 쉼표 · 메 · 소 + 같은 5×10 글꼴(이름 끝 숫자)의 2 3 6.
  //   9 는 아직 표본이 없어 「?」 → 가격 칸 확인 필요(틀린 값은 내지 않는다). 사전은 이 파일 안에만 둔다(밖으로 내보내지 않는다).
  var COIN = '12x12:000111111000001000000100010000000010100000000001100000000001100000000001100000000001100000000001100000000001010000000010001000000100000111111000';
  var SHOP_TPL = (function(){
    var o = {};
    Object.keys(TPL).forEach(function(k){ if(/^5x10:/.test(k) || TPL[k] === ',') o[k] = TPL[k]; });
    o['5x10:01110100011000110001011101000110001100011000101110'] = '8';
    o['9x11:111100101100100101100100101100100101100111101100100101100100101100100101100100101111100101000000101'] = '메';
    o['10x10:0000010000000001000000000100000000101000000100010001100000110000010000000001000000000100001111111111'] = '소';
    o['2x10:01110101010101010101'] = '1';
    o['5x10:11111000010000100010000100001000100001000010000100'] = '7';
    return o;
  })();
  // [2026-10-13] 코인 칸에서 왼쪽부터 이어진 글자 덩어리만 — 빈 틈 12px 넘는 데서 끊는다(이름 안 공백 4px · 금액과 「메소」 사이 5px).
  //   상점 창 · 게임 화면 전체를 찍으면 같은 높이에 옆 창(인벤토리) 글자 · 점 잡음이 있어 이름 · 금액에 섞였다.
  function leftRun(cs, from){
    cs = cs.slice().sort(function(p, q){ return p.x0 - q.x0; });
    var out = [], nx = from;
    for(var i = 0; i < cs.length; i++){ if(cs[i].x0 - nx > 12) break; out.push(cs[i]); if(cs[i].x1 > nx) nx = cs[i].x1; }
    return out;
  }
  function readShop(im){
    var d = im.data, W = im.width, H = im.height;
    var all = C.comps(im, 0, 0, W, H, function(i){ return d[i] + d[i + 1] + d[i + 2] < 120; });
    var coins = all.filter(function(q){
      if(q.w !== 12 || q.h !== 12 || C.glyph([q]).key !== COIN) return false;
      var n = 0, y = 0;   // 안쪽(테두리 안 8×8)이 대부분 노랑 · 주황(채도 높고 붉은 기)
      for(var yy = q.y0 + 2; yy < q.y0 + 10; yy++) for(var xx = q.x0 + 2; xx < q.x0 + 10; xx++){ var i = (yy * W + xx) * 4; n++; if(d[i] > 180 && d[i] - d[i + 2] > 80) y++; }
      return y >= n * 0.6;
    }).sort(function(p, q){ return (p.y0 - q.y0) || (p.x0 - q.x0); });
    var rows = [];
    coins.forEach(function(k){
      // 같은 줄 오른쪽에 코인이 또 있으면(여러 열) 그 앞까지가 이 칸
      var right = coins.reduce(function(m, o){ return (o !== k && Math.abs(o.y0 - k.y0) < 6 && o.x0 > k.x0) ? Math.min(m, o.x0 - 4) : m; }, W);
      var g = C.syllables(leftRun(all.filter(function(q){ return q !== k && q.x0 >= k.x1 && q.x1 <= right && q.y0 >= k.y0 - 1 && q.y1 <= k.y1 + 1 && q.h <= 12; }), k.x1));
      var s = '', j = 0;
      for(; j < g.length; j++){ var ch = Object.prototype.hasOwnProperty.call(SHOP_TPL, g[j].key) ? SHOP_TPL[g[j].key] : '?'; if(ch === '메') break; s += ch; }
      if(!(g[j] && SHOP_TPL[g[j].key] === '메' && g[j + 1] && SHOP_TPL[g[j + 1].key] === '소') || !s) return;   // 코인 + 「메소」가 둘 다 있어야 상점 칸
      var price = parseNum(s);
      var nameCs = leftRun(all.filter(function(q){ return q !== k && q.x0 >= k.x0 - 2 && q.x1 <= right && q.y1 <= k.y0 - 1 && q.y0 >= k.y0 - 20; }), k.x0 - 2);
      var row = { index: rows.length, status: 'shop', price: price, priceSure: price != null, qty: 1, font: 'shop' };
      if(nameCs.length){
        var ng = C.glyph(nameCs);
        row.nameFp = C.fingerprint(ng.key);
        row.nameImg = C.cropURL(im, { x0: ng.x, y0: ng.y, x1: ng.x + ng.w, y1: ng.y + ng.h }, 2);
        row.nameSyl = C.syllables(nameCs).map(function(x){ return { fp: C.fingerprint(x.key), w: x.w }; });
      }
      // 같은 이름 그림 · 같은 금액 칸 → 한 줄(수량 = 칸 수)
      var same = rows.filter(function(r){ return r.nameFp && r.nameFp === row.nameFp && r.price === row.price && price != null; })[0];
      if(same) same.qty++; else rows.push(row);
    });
    rows.forEach(function(r){ r.recv = r.price != null ? r.price * r.qty : null; r.recvSure = r.priceSure; });
    return rows;
  }

  function read(src){
    var norm = C.normalize(src), im = norm.img, d = im.data, W = im.width, H = im.height;
    // [2026-10-13 C] 상점 판매 목록 먼저(코인 기준점) — 잡히면 그 장은 상점이다(여러 장이 섞여 와도 장마다 판정)
    var shop = readShop(im);
    if(shop.length) return { scale: norm.scale.s, kind: 'shop', rows: shop };
    var fb = [], fh = [], y, x;
    for(y = 0; y < H; y++){ var b = 0, h = 0; for(x = 0; x < W; x++){ var i = (y * W + x) * 4; if(C.near(d, i, BG, 8)) b++; else if(C.near(d, i, HEAD, 6)) h++; } fb.push(b / W); fh.push(h / W); }
    function bands(f, th){ var r = [], a = -1; for(var yy = 0; yy <= H; yy++){ var on = yy < H && f[yy] > th; if(on && a < 0) a = yy; if(!on && a >= 0){ r.push([a, yy]); a = -1; } } return r; }
    // [2026-11-15 판 p B · 정찰 캡처4K_20261114 §5 B] 줄 띠 · 아이콘 · 칸 기준을 그림 폭이 아니라 창 폭으로 — 그림이 창보다 넓을 때만(WIDE 넘게).
    //   화면 전체 캡처(1배 1920 · 4K 를 줄인 1920)에서는 판매 창(약 616)이 그림 폭의 30% 에 못 미쳐 줄을 하나도 못 찾았다.
    //   기준 = 바탕색 화소 0.3 × WIDE(=210) — 표본 띠 안 최소 349 · 띠 밖 최대 137. WIDE 이하 그림(잘라낸 판매 목록)은 고치기 전과 같은 식.
    var wide = W > SALE_WIDE, rowBands = bands(fb, wide ? 0.3 * SALE_WIDE / W : 0.3), full = rowBands.reduce(function(m, r){ return Math.max(m, r[1] - r[0]); }, 0);
    // 줄 띠의 바탕색 가로 구간 — 열마다 바탕색이 띠 높이의 30% 넘는 열을 48px 틈까지 이어 묶고 바탕색이 가장 많은 묶음([x0, x1]) · 없으면 null
    //   (창 밖 화면에 같은 색 점 · 조각이 있어도 떨어져 있으면 따로 묶여 빠진다)
    function span(y0, y1){
      var col = new Int32Array(W), need = (y1 - y0) * 0.3, best = null, cur = null, xx, yy;
      for(yy = y0; yy < y1; yy++) for(xx = 0; xx < W; xx++) if(C.near(d, (yy * W + xx) * 4, BG, 8)) col[xx]++;
      for(xx = 0; xx <= W; xx++){
        if(xx < W && col[xx] > need){ if(cur && xx - cur[1] <= 48){ cur[1] = xx; cur[2] += col[xx]; } else { if(cur && (!best || cur[2] > best[2])) best = cur; cur = [xx, xx, col[xx]]; } }
      }
      if(cur && (!best || cur[2] > best[2])) best = cur;
      return best;
    }
    var rows = [], cellsSeen = 0, cellsUnknown = 0;
    rowBands.forEach(function(rb, ri){
      var y0 = rb[0], y1 = rb[1], bh = y1 - y0;
      if(bh < full * 0.8) return;   // 위 · 아래로 잘린 줄은 건너뛴다
      // 창이 그림 안에 박혔으면(이 줄 바탕색 가로 구간 span < 그림 폭의 60%)
      //   그 구간 ± 32 만 보고 아이콘은 구간 왼쪽 절반 안(게임 화면을 넓게 잡은 sold_9 는 판매 창 왼쪽 목록까지 바탕색이라 아이콘이 구간의 42% 자리 — 그런 그림은 구간이 넓어 지금 식 그대로)
      var sp = wide ? span(y0, y1) : null, bx0 = sp ? sp[0] : 0, bx1 = sp ? sp[1] : W - 1, inner = !!sp && (bx1 - bx0) < W * 0.6;
      var X0 = inner ? Math.max(0, bx0 - 32) : 0, X1 = inner ? Math.min(W, bx1 + 33) : W, iconX = inner ? bx0 + (bx1 - bx0) * 0.5 : W * 0.35;
      var cs = C.comps(im, X0, y0, X1, y1, function(i){ return !C.near(d, i, BG, 14); });
      var big = cs.filter(function(c){ return c.h > bh * 0.5 || (c.w >= 30 && c.n / (c.w * c.h) > 0.5); });   // 아이콘 · 버튼 · 스크롤 막대
      var small = cs.filter(function(c){ return big.indexOf(c) < 0 && !big.some(function(bg){ return c.x1 > bg.x0 - 1 && c.x0 < bg.x1 + 1 && c.y1 > bg.y0 - 1 && c.y0 < bg.y1 + 1; }); });
      var icon = big.filter(function(bg){ return bg.x0 < iconX; }).sort(function(p, q){ return q.x1 - p.x1; })[0];
      // [2026-10-14] 칸은 아이콘 오른쪽에서만 — 게임 화면 전체를 찍으면 창 밖(왼쪽) 색 글자 · 점이 첫 칸으로 잡혀 칸이 밀렸다(sold_9)
      var colored = small.filter(function(c){ return c.sat > 60 && (!icon || c.x0 >= icon.x1); }).sort(function(p, q){ return p.x0 - q.x0; });
      var dark = small.filter(function(c){ return c.sat <= 60 && c.mx < 130; });
      var cells = [];
      colored.forEach(function(c){ var l = cells[cells.length - 1]; if(l && c.x0 - l.x1 < 10){ l.cs.push(c); if(c.x1 > l.x1) l.x1 = c.x1; } else cells.push({ x0: c.x0, x1: c.x1, cs: [c] }); });
      var firstX = cells.length ? cells[0].x0 : W;
      var nameCs = dark.filter(function(c){ return c.x1 <= firstX && (!icon || c.x0 >= icon.x1); });
      var tail = cells.length ? dark.filter(function(c){ return c.x0 >= cells[cells.length - 1].x1; }) : [];
      var row = { index: rows.length, status: cells.length >= 2 ? 'sold' : cells.length === 1 ? 'listed' : 'none' };
      if(nameCs.length){
        var g = C.glyph(nameCs);
        row.nameFp = C.fingerprint(g.key);
        row.nameImg = C.cropURL(im, { x0: g.x, y0: g.y, x1: g.x + g.w, y1: g.y + g.h }, 2);
        // [2026-10-13 B] 음절 그림 지문 — 이름 자동 읽기(capture-names.js)가 사전 · DB 와 맞춘다
        row.nameSyl = C.syllables(nameCs).map(function(s){ return { fp: C.fingerprint(s.key), w: s.w }; });
        row.font = 'sale';
      }
      if(row.status === 'none'){ rows.push(row); return; }
      var price = cellValue(C.glyphLines(cells[0].cs));
      cellsSeen++; if(price.unknown) cellsUnknown++;
      row.price = price.value; row.priceSure = price.sure;
      if(row.status === 'sold'){
        var recv = cellValue(C.glyphLines(cells[1].cs));
        cellsSeen++; if(recv.unknown) cellsUnknown++;
        row.recv = recv.value; row.recvSure = recv.sure;
        row.claimed = tail.length > 0;   // 오른쪽에 어두운 글자(「수령완료」) — 아니면 「대금수령」 버튼(아직 안 받음)
        var q = qtyOf(row.price, row.recv);
        row.qty = q && q.fee ? q.qty : null;
        if(q && !q.fee) row.qtyNoFee = q.qty;   // 수수료가 빠지지 않은 금액 — 수량은 비워 두고 후보만 넘긴다
      }
      rows.push(row);
    });
    var res = { scale: norm.scale.s, rows: rows.filter(function(r){ return r.status !== 'none'; }) };
    // 진단 — 줄을 못 찾았거나 글자가 대부분 안 맞으면 이유 하나.
    //   jpegLike = 색이 아주 많고(900 넘게) 줄 배경색이 「정확히」는 거의 없고 「비슷하게」만 많다. 부드러운 확대도 색이 많지만 넓은 바탕은 정확한 색이 남는다.
    //   [2026-11-12] 이 짐작으로는 「JPG」라고 말하지 않는다 — 진짜 PNG(스탯 창처럼 판매 목록이 아닌 창 · 바탕색이 비슷한 다른 창)에도 맞아떨어졌다. 진짜 JPG 는 파일 앞 바이트로 먼저 거른다(capture-core.js readFile).
    //     줄이 없으면 = 「판매 목록을 찾지 못했어요」(일어난 일 그대로 · 확대라고 단정하지 않는다) / 줄은 있는데 글자가 안 맞으면 = jpegLike 면 REASON.unread(원인을 못 가림) · 아니면 REASON.scale.
    var many = C.colorCount(im) > 900, exact = C.colorShare(im, BG, 0), approx = C.colorShare(im, BG, 20);
    var jpegLike = many && approx > 0.05 && exact < approx * 0.5;
    if(!res.rows.length){
      // [2026-11-12] 줄을 못 찾으면 늘 이 문구 — 색 수(many)만으로 「확대 · 축소」라고 하지 않는다(100% 크기 원정대 창 · 게임 전체 화면 PNG 에도 떴다 · 사용자 승인 결정대기 11-12)
      res.reason = '거래소 판매 목록이나 상점 판매 목록을 찾지 못했어요.';   // [2026-10-13 C] 상점 판매 목록도 읽는다
    } else if(cellsSeen && cellsUnknown / cellsSeen >= 0.5){
      res.reason = jpegLike ? C.REASON.unread : C.REASON.scale;
      res.rows = [];
    }
    return res;
  }

  window.LzCaptureSale = { read: read, TPL: TPL, parseKor: parseKor, qtyOf: qtyOf };
})();
