// js/capture-core.js — 게임 캡처 읽기 공용 엔진 [2026-10-13 · 정산시트 「캡처로 판매 추가」 판]
//   화면과 무관한 것만 둔다: 이미지 받기 · 거부(JPEG · 정수가 아닌 배율) · 배율 맞추기 · 창 찾기(기준점) · 글자 자르기 · 글자 그림 대조 · 이름 그림 기억.
//   ★ AI OCR 이 아니다. 화소 글꼴을 흑백 비트로 바꿔 「완전히 같은 그림」만 글자로 읽는다(틀린 숫자 대신 「?」).
//   ★ 이미지는 메모리에서만 쓴다. 저장 · 전송하지 않는다(이름 그림 기억은 비트에서 만든 지문 문자열만 localStorage 에 둔다).
//   ★ 사전(글자 그림 → 글자)은 사용처가 넘긴다 — 거래소 숫자(capture-sale.js) · 나중에 스탯 창(내 캐릭터 판).
//   근거: _dev/정찰/캡처숫자대조_20261013.md · _dev/정찰/내캐릭터정리_20261013.md D절
(function(){
  'use strict';

  // ── 사람이 읽을 거부 문장 — 사용처 판독기도 같은 문장을 쓴다
  var REASON = {
    // [2026-11-12] jpeg = 파일 앞 바이트(FF D8 FF)가 진짜 JPG 일 때만(readFile). 색 수로 짐작한 「JPG」 진단은 걷었다 — 진짜 PNG(스탯 창 · 4K 캡처)에도 떴다(_dev/정찰/캡처4K_20261110.md)
    jpeg:   '게임 스크린샷(JPG)은 글자가 뭉개져 읽을 수 없어요 · Win+Shift+S 로 잡아 붙여 넣어 주세요',
    unread: '글자를 찾지 못했어요 · 창 전체가 아니라 해당 창만 잡아 보세요',   // 줄은 찾았는데 글자가 안 맞고 원인을 못 가릴 때(JPG 가 아닌 파일 · 붙여 넣은 캡처)
    scale:  '확대 · 축소된 캡처라 글자를 못 읽어요. 게임 화면 배율 100%로 다시 찍어 주세요(2배 · 3배 확대는 괜찮아요).',
    notimg: '그림 파일이 아니에요. 게임 화면을 캡처한 PNG를 넣어 주세요.',
    decode: '그림을 열지 못했어요. 다른 캡처로 다시 해 주세요.'
  };

  // ── 이미지 받기 ─────────────────────────────────────────────
  // 클립보드 · 끌어 놓기의 DataTransfer 에서 그림 파일만 꺼낸다
  function filesFromTransfer(dt){
    var out = [];
    if(!dt) return out;
    var items = dt.items ? Array.prototype.slice.call(dt.items) : [];
    items.forEach(function(it){ if(it.kind === 'file' && /^image\//.test(it.type)){ var f = it.getAsFile(); if(f) out.push(f); } });
    if(!out.length && dt.files) Array.prototype.forEach.call(dt.files, function(f){ if(/^image\//.test(f.type)) out.push(f); });
    return out;
  }
  // [2026-11-12] 진짜 JPG 인지 — 파일 앞 3바이트 FF D8 FF. 이름 · 형식 글자는 안 믿는다(PNG 를 .jpg 로 바꾼 파일은 읽고 · JPG 를 .png 로 바꾼 파일은 거부).
  //   붙여 넣은 캡처(클립보드 그림)는 브라우저가 PNG 로 넘겨서 여기에 안 걸린다 · 앞 바이트를 못 읽으면 JPG 가 아닌 것으로 보고 그대로 연다
  function isJpeg(file){
    try{
      return file.slice(0, 3).arrayBuffer().then(function(b){ var u = new Uint8Array(b); return u.length === 3 && u[0] === 0xFF && u[1] === 0xD8 && u[2] === 0xFF; }, function(){ return false; });
    }catch(e){ return Promise.resolve(false); }
  }
  // 파일(Blob) → { name, type, imageData } · 실패하면 { error }
  function readFile(file){
    return new Promise(function(resolve){
      if(!file || !/^image\//.test(file.type || '')) return resolve({ name: file && file.name, error: REASON.notimg });
      isJpeg(file).then(function(jpg){
        if(jpg) return resolve({ name: file.name, type: file.type, error: REASON.jpeg, code: 'jpeg' });
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function(){
          try{
            var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
            var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
            resolve({ name: file.name || '붙여넣은 캡처', type: file.type, imageData: g.getImageData(0, 0, c.width, c.height) });
          }catch(e){ resolve({ name: file.name, error: REASON.decode }); }
          URL.revokeObjectURL(url);
        };
        img.onerror = function(){ URL.revokeObjectURL(url); resolve({ name: file.name, error: REASON.decode }); };
        img.src = url;
      });
    });
  }
  function readFiles(files){ return Promise.all(Array.prototype.map.call(files || [], readFile)); }

  // 붙여넣기 — 글자 입력칸에 「글자」를 붙일 때는 건드리지 않는다(그림이 있을 때만 가로챈다)
  //   when() 이 false 면 무시(그 화면이 아닐 때). 반환값 = 떼기 함수.
  function bindPaste(onFiles, when){
    function h(e){
      if(when && !when()) return;
      var files = filesFromTransfer(e.clipboardData);
      if(!files.length) return;
      e.preventDefault();
      onFiles(files, 'paste');
    }
    document.addEventListener('paste', h);
    return function(){ document.removeEventListener('paste', h); };
  }
  // 끌어 놓기 — el 위로 그림 파일을 끌면 받는다(줄 끌기 같은 다른 drop 과 섞이지 않게 「파일」이 있을 때만)
  function bindDrop(el, onFiles, when){
    function hasFiles(e){ var t = e.dataTransfer && e.dataTransfer.types; return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0; }
    function over(e){ if((when && !when()) || !hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }
    function drop(e){ if((when && !when()) || !hasFiles(e)) return; e.preventDefault(); var f = filesFromTransfer(e.dataTransfer); if(f.length) onFiles(f, 'drop'); }
    el.addEventListener('dragover', over); el.addEventListener('drop', drop);
    return function(){ el.removeEventListener('dragover', over); el.removeEventListener('drop', drop); };
  }

  // ── 배율 ────────────────────────────────────────────────────
  // s×s 묶음이 거의 다(97%) 한 색이면 s배 최근접 확대(시작 위치 s² 가지 중 가장 좋은 것). 아니면 1배.
  //   화소 글꼴 1배 캡처는 2×2 묶음이 70~76% 만 한 색이다(정찰 실측). u2 는 진단용으로 같이 돌려준다.
  function uniformAt(img, s, px, py, step){
    var d = img.data, W = img.width, H = img.height, n = 0, u = 0;
    for(var y = py; y + s <= H; y += s * step) for(var x = px; x + s <= W; x += s){
      var i = (y * W + x) * 4, ok = 1;
      for(var dy = 0; dy < s && ok; dy++) for(var dx = 0; dx < s; dx++){ var k = ((y + dy) * W + x + dx) * 4; if(d[k] !== d[i] || d[k + 1] !== d[i + 1] || d[k + 2] !== d[i + 2]){ ok = 0; break; } }
      n++; u += ok;
    }
    return n ? u / n : 0;
  }
  function bestUniform(img, s){
    var best = { u: 0, px: 0, py: 0 };
    for(var py = 0; py < s; py++) for(var px = 0; px < s; px++){ var u = uniformAt(img, s, px, py, 3); if(u > best.u) best = { u: u, px: px, py: py }; }
    return best;
  }
  function scaleOf(img){
    var u2 = bestUniform(img, 2);
    var cands = [4, 3, 2];
    for(var j = 0; j < cands.length; j++){
      var s = cands[j], b = s === 2 ? u2 : bestUniform(img, s);
      if(b.u >= 0.97) return { s: s, px: b.px, py: b.py, u: b.u, u2: u2.u };
    }
    return { s: 1, px: 0, py: 0, u: u2.u, u2: u2.u };
  }
  // 정수 배율 줄이기 — 묶음의 왼쪽 위 화소
  function down(img, sc){
    if(!sc || sc.s === 1) return img;
    var s = sc.s, d = img.data, W = img.width, H = img.height, w = Math.floor((W - sc.px) / s), h = Math.floor((H - sc.py) / s), o = new ImageData(w, h);
    for(var y = 0; y < h; y++) for(var x = 0; x < w; x++){
      var i = ((sc.py + y * s) * W + sc.px + x * s) * 4, j = (y * w + x) * 4;
      o.data[j] = d[i]; o.data[j + 1] = d[i + 1]; o.data[j + 2] = d[i + 2]; o.data[j + 3] = 255;
    }
    return o;
  }
  // ── [2026-11-10 4K] 2배 + 이음매 — 4K · 배율 150% 화면에서 게임이 정확한 2배 최근접으로 그리되 세로 한 곳에 줄이 하나 더(또는 덜) 끼어
  //   이음매 위아래의 2×2 짝이 한 칸 어긋난다(_dev/정찰/캡처4K_20261110.md). 그림 전체 한 위상인 scaleOf 는 이걸 1배로 본다.
  //   그래서 줄(행 · 열)마다 짝을 따로 고른다: 줄 i 가 아랫줄과 더 같으면(다른 화소가 적으면) 짝 = 한 줄 · 앞 짝만큼 앞줄과 같으면 셋째 = 버림 · 아니면 홀로 = 그대로.
  //   받아들임 = 두 축 모두 남는 줄이 원본의 0.47~0.53 · 홀로 남은 줄 20% 이하(FHD 1배 표본 26장은 0.53~0.63 · 28~47% 라 걸러진다). 아니면 1배 그대로.
  var SEAM_RATIO = [0.47, 0.53], SEAM_SINGLE = 0.2, SEAM_MIN = 40;
  // 이웃 줄과 다른 화소 수(RGB) — axis 'y' = 행 k 와 k+1 · 'x' = 열 k 와 k+1
  function lineDiff(img, axis){
    var d = img.data, W = img.width, H = img.height, out, x, y, i;
    if(axis === 'y'){
      out = new Float64Array(Math.max(0, H - 1));
      for(y = 0; y < H - 1; y++){ var s = 0; for(x = 0; x < W; x++){ i = (y * W + x) * 4; var j = i + W * 4; if(d[i] !== d[j] || d[i + 1] !== d[j + 1] || d[i + 2] !== d[j + 2]) s++; } out[y] = s; }
    } else {
      out = new Float64Array(Math.max(0, W - 1));
      for(y = 0; y < H; y++) for(x = 0; x < W - 1; x++){ i = (y * W + x) * 4; if(d[i] !== d[i + 4] || d[i + 1] !== d[i + 5] || d[i + 2] !== d[i + 6]) out[x]++; }
    }
    return out;
  }
  // 줄 짝짓기 → { map: 남길 원본 줄 번호[], singles }
  function pairLines(df, n, m){
    var map = [], i = 0, singles = 0, prev = null, tol = Math.max(1, m * 0.002);
    while(i < n){
      if(i < n - 1 && (i >= n - 2 || df[i] <= df[i + 1])){ map.push(i); prev = df[i]; i += 2; }
      else if(i > 0 && prev != null && df[i - 1] <= prev + tol) i += 1;   // 앞 짝과 같은 셋째 줄
      else { map.push(i); singles++; i += 1; }
    }
    return { map: map, singles: singles };
  }
  // → { s:2, seam:true, xmap, ymap, … } 또는 null(이음매 2배가 아님)
  function seamScale(img){
    var W = img.width, H = img.height;
    if(W < SEAM_MIN || H < SEAM_MIN) return null;
    var Y = pairLines(lineDiff(img, 'y'), H, W), X = pairLines(lineDiff(img, 'x'), W, H);
    var ry = Y.map.length / H, rx = X.map.length / W, sy = Y.singles / Y.map.length, sx = X.singles / X.map.length;
    if(ry < SEAM_RATIO[0] || ry > SEAM_RATIO[1] || rx < SEAM_RATIO[0] || rx > SEAM_RATIO[1] || sy > SEAM_SINGLE || sx > SEAM_SINGLE) return null;
    return { s: 2, seam: true, px: 0, py: 0, xmap: X.map, ymap: Y.map, ry: ry, rx: rx, sy: sy, sx: sx };
  }
  function downSeam(img, sc){
    var d = img.data, W = img.width, xm = sc.xmap, ym = sc.ymap, w = xm.length, h = ym.length, o = new ImageData(w, h);
    for(var y = 0; y < h; y++) for(var x = 0; x < w; x++){
      var i = (ym[y] * W + xm[x]) * 4, j = (y * w + x) * 4;
      o.data[j] = d[i]; o.data[j + 1] = d[i + 1]; o.data[j + 2] = d[i + 2]; o.data[j + 3] = 255;
    }
    return o;
  }
  // 배율을 맞춘 1배 그림 · 배율 정보. [2026-11-10 4K] 정수 배가 아니면 2배 + 이음매를 한 번 더 본다 ·
  //   같은 그림은 한 번만 계산한다(판매 · 원정대 판독기가 같은 캡처를 각각 부른다 — 큰 캡처는 줄 비교가 무겁다)
  var _norm = typeof WeakMap === 'function' ? new WeakMap() : null;
  function normalize(img){
    if(_norm && _norm.has(img)) return _norm.get(img);
    var sc = scaleOf(img), out;
    // [2026-11-15 판 p B · 정찰 캡처4K_20261114 §5 C] 정수 2배로 받았어도 균일이 1 아래면 이음매 갈래를 한 번 더(받아들여지면 그쪽) —
    //   잘라낸 캡처에서 이음매가 끝 쪽이면 그림 대부분이 한 위상이라 97% 를 넘겨 「정수 2배」로 받고 이음매 너머 줄이 반 칸 어긋났다
    if(sc.s === 1 || (sc.s === 2 && sc.u < 1)){ var q = seamScale(img); if(q){ q.u = sc.u; q.u2 = sc.u2; out = { img: downSeam(img, q), scale: q }; } }
    if(!out) out = { img: down(img, sc), scale: sc };
    if(_norm) _norm.set(img, out);
    return out;
  }

  // ── 색 · 창 찾기 ─────────────────────────────────────────────
  function near(d, i, c, t){ return Math.abs(d[i] - c[0]) <= t && Math.abs(d[i + 1] - c[1]) <= t && Math.abs(d[i + 2] - c[2]) <= t; }
  // 한 색이 그림에서 차지하는 비율(허용 오차 t) — JPEG 진단(정확한 색은 없고 비슷한 색만 많다)
  function colorShare(img, c, t){
    var d = img.data, n = 0, m = 0;
    for(var i = 0; i < d.length; i += 16){ n++; if(near(d, i, c, t)) m++; }
    return n ? m / n : 0;
  }
  // 색 가짓수(7칸마다 한 화소를 본다) — 게임 UI 1배 캡처는 수백 개, JPEG · 부드러운 확대는 1천~1만 개(정찰 실측: 원본 165~290 · JPEG 2,400~13,700)
  function colorCount(img){
    var d = img.data, W = img.width, H = img.height, s = new Set();
    for(var y = 0; y < H; y++) for(var x = (y % 7); x < W; x += 7){ var i = (y * W + x) * 4; s.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); }
    return s.size;
  }
  // 기준점 그림(키 「폭x높이:비트」 · mode dark | white)이 한 화소도 안 틀리는 첫 자리
  function onPx(mode, d, i){ return mode === 'dark' ? (d[i] + d[i + 1] + d[i + 2]) < 120 : (d[i] >= 250 && d[i + 1] >= 250 && d[i + 2] >= 250); }
  function findAnchor(img, a){
    if(!a || !a.key) return null;
    var p = a.key.split(':'), wh = p[0].split('x'), w = +wh[0], h = +wh[1], bits = p[1], d = img.data, W = img.width, H = img.height;
    var first = bits.indexOf('1'), fx = first % w, fy = (first / w) | 0;
    for(var y = 0; y + h <= H; y++) for(var x = 0; x + w <= W; x++){
      if(!onPx(a.mode, d, ((y + fy) * W + x + fx) * 4)) continue;
      var ok = true;
      for(var k = 0; k < bits.length && ok; k++){ var xx = x + (k % w), yy = y + ((k / w) | 0); if((bits[k] === '1') !== onPx(a.mode, d, (yy * W + xx) * 4)) ok = false; }
      if(ok) return { x: x, y: y };
    }
    return null;
  }

  // ── 글자 자르기 ─────────────────────────────────────────────
  // 연결 요소(8방향) — mask(i) 가 참인 화소. 영역 [x0,x1)×[y0,y1)
  function comps(img, x0, y0, x1, y1, mask){
    var d = img.data, W = img.width, ww = x1 - x0, seen = new Uint8Array(ww * (y1 - y0)), out = [];
    function at(x, y){ return (y - y0) * ww + (x - x0); }
    for(var y = y0; y < y1; y++) for(var x = x0; x < x1; x++){
      if(seen[at(x, y)] || !mask((y * W + x) * 4)) continue;
      var st = [x, y], px = [], a = x, b = x, c = y, e = y, sat = 0, mx = 0, rs = 0, gs = 0, bs = 0;
      seen[at(x, y)] = 1;
      while(st.length){
        var cy = st.pop(), cx = st.pop(); px.push(cx, cy);
        var i = (cy * W + cx) * 4, hi = Math.max(d[i], d[i + 1], d[i + 2]), lo = Math.min(d[i], d[i + 1], d[i + 2]);
        sat += hi - lo; mx += hi; rs += d[i]; gs += d[i + 1]; bs += d[i + 2];
        if(cx < a) a = cx; if(cx > b) b = cx; if(cy < c) c = cy; if(cy > e) e = cy;
        for(var dy = -1; dy <= 1; dy++) for(var dx = -1; dx <= 1; dx++){
          var nx = cx + dx, ny = cy + dy;
          if(nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || seen[at(nx, ny)] || !mask((ny * W + nx) * 4)) continue;
          seen[at(nx, ny)] = 1; st.push(nx, ny);
        }
      }
      var n = px.length / 2;
      out.push({ x0: a, y0: c, x1: b + 1, y1: e + 1, w: b - a + 1, h: e - c + 1, n: n, px: px, sat: sat / n, mx: mx / n, rgb: [rs / n, gs / n, bs / n] });
    }
    return out;
  }
  // 요소 묶음 → 흑백 그림 하나(키 「폭x높이:비트」)
  function glyph(cs){
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    cs.forEach(function(c){ if(c.x0 < x0) x0 = c.x0; if(c.y0 < y0) y0 = c.y0; if(c.x1 > x1) x1 = c.x1; if(c.y1 > y1) y1 = c.y1; });
    var w = x1 - x0, h = y1 - y0, m = new Uint8Array(w * h);
    cs.forEach(function(c){ for(var k = 0; k < c.px.length; k += 2) m[(c.px[k + 1] - y0) * w + (c.px[k] - x0)] = 1; });
    return { key: w + 'x' + h + ':' + Array.prototype.join.call(m, ''), w: w, h: h, x: x0, y: y0 };
  }
  // 요소 → 줄(빈 행으로 나눔) → 글자(x 범위가 한 열이라도 겹치는 요소끼리 한 글자: 「만」 = ㅁ+ㅏ+ㄴ).
  //   열 투영으로 자르면 쉼표가 앞 숫자에 붙는다(빈 열 없이 바로 옆 열) — 그래서 요소 단위로 묶는다.
  function lineParts(cs){
    var ys = {}, Y0 = Infinity, Y1 = -Infinity;
    cs.forEach(function(c){ for(var k = 1; k < c.px.length; k += 2) ys[c.px[k]] = 1; if(c.y0 < Y0) Y0 = c.y0; if(c.y1 > Y1) Y1 = c.y1; });
    var lines = [], a = -1;
    for(var y = Y0; y <= Y1; y++){ var on = y < Y1 && ys[y]; if(on && a < 0) a = y; if(!on && a >= 0){ lines.push([a, y]); a = -1; } }
    return lines.map(function(l){
      var mine = cs.filter(function(c){ return c.y0 >= l[0] && c.y0 < l[1]; }).sort(function(p, q){ return p.x0 - q.x0; }), groups = [];
      mine.forEach(function(c){ var g = groups[groups.length - 1]; if(g && c.x0 < g.x1){ g.cs.push(c); if(c.x1 > g.x1) g.x1 = c.x1; } else groups.push({ x0: c.x0, x1: c.x1, cs: [c] }); });
      return { y0: l[0], y1: l[1], groups: groups };
    });
  }
  function glyphLines(cs){
    if(!cs.length) return [];
    return lineParts(cs).map(function(l){ return { y0: l.y0, y1: l.y1, glyphs: l.groups.map(function(g){ return glyph(g.cs); }) }; });
  }
  // [2026-10-13 B] 이름 줄 → 음절 그림. 이름 글꼴은 고정 폭이다(1배 기준 한글 12px · 숫자 · 괄호 6px · 공백 4px — 표본 실측).
  //   x 가 겹치는 요소 = 한 조각(「스」 = ㅅ+ㅡ). 옆으로 붙는 모음 조각(폭 ≤4 · 높이 ≥11 — ㅏ ㅓ ㅣ ㅐ 의 세로 획)은
  //   앞 조각 시작 +9px 안이면 같은 음절(「마」 = ㅁ+ㅏ · 「터」 = ㅌ+ㅓ · 「태」 = ㅌ+ㅐ). 숫자(높이 10) · 괄호로 시작한 조각에는 붙이지 않는다.
  //   여러 줄이면 줄 순서대로 이어 붙인다. 반환 = [{key,w,h,x,y}] (glyph 와 같은 꼴)
  function syllables(cs){
    if(!cs.length) return [];
    var out = [];
    lineParts(cs).forEach(function(l){
      var syl = [];
      l.groups.forEach(function(g){
        var b = glyph(g.cs), vowel = b.w <= 4 && b.h >= 11, s = syl[syl.length - 1];
        if(s && !s.v0 && vowel && g.x0 - s.x0 <= 9) s.cs = s.cs.concat(g.cs);
        else syl.push({ x0: g.x0, v0: vowel, cs: g.cs.slice() });
      });
      syl.forEach(function(s){ out.push(glyph(s.cs)); });
    });
    return out;
  }
  // 대조 — 키가 똑같을 때만 그 글자. 모르면 「?」(근사 대조는 「6」을 「5」로 읽은 적이 있어 쓰지 않는다)
  function read(line, dict){ return line.glyphs.map(function(g){ return Object.prototype.hasOwnProperty.call(dict, g.key) ? dict[g.key] : '?'; }).join(''); }
  function unknownCount(line, dict){ return line.glyphs.filter(function(g){ return !Object.prototype.hasOwnProperty.call(dict, g.key); }).length; }

  // ── 이름 그림 지문 · 기억 ────────────────────────────────────
  // 비트 문자열 → 짧은 지문(FNV-1a 32 두 번 · 길이 덧붙임). 같은 그림 = 같은 지문(2배 캡처도 1배로 줄인 뒤라 같다)
  function fingerprint(s){
    var h1 = 0x811c9dc5, h2 = 0x01000193 ^ s.length;
    for(var i = 0; i < s.length; i++){ var c = s.charCodeAt(i); h1 ^= c; h1 = Math.imul(h1, 16777619) >>> 0; h2 ^= c + i; h2 = Math.imul(h2, 2246822519) >>> 0; }
    return h1.toString(16) + h2.toString(16) + ':' + s.length;
  }
  var MEM_PREFIX = 'lz-cap:';
  function memAll(ns){ try{ var v = JSON.parse(localStorage.getItem(MEM_PREFIX + ns) || '{}'); return (v && typeof v === 'object') ? v : {}; }catch(e){ return {}; } }
  function memGet(ns, fp){ var m = memAll(ns); return Object.prototype.hasOwnProperty.call(m, fp) ? m[fp] : null; }
  function memSet(ns, fp, value){
    try{
      var m = memAll(ns); m[fp] = value;
      var keys = Object.keys(m); if(keys.length > 2000) keys.slice(0, keys.length - 2000).forEach(function(k){ delete m[k]; });   // 끝없이 늘지 않게
      localStorage.setItem(MEM_PREFIX + ns, JSON.stringify(m));
      return true;
    }catch(e){ return false; }
  }
  // ── [2026-10-16] 굴림 지문 사전(js/data/glyph-gulim.json · 만드는 곳 _dev/tools/build_glyph_dict.py) ──
  //   게임 이름 글꼴 = 굴림 12px · 거래소 가격 숫자 = 굴림 11px(비트맵 완전 일치 — _dev/정찰/게임글꼴_20261016.md).
  //   사전에는 지문 → 글자만 있다(그림 없음). 지문 = fingerprint(「폭x높이:비트열」) — 빌드 도구와 같은 값(_dev/tests/capture/글꼴지문.test.js).
  //   이 판은 싣기만 한다 — 읽기에 쓰는 것은 원정대 판독기 판.
  function glyphFp(w, h, bits){ return fingerprint(w + 'x' + h + ':' + bits); }
  var GLYPH_SRC = 'js/data/glyph-gulim.json?v=20261016a';
  var _glyphs = null;
  // → Promise<사전 | null>(못 받으면 null · 다음에 다시 받는다)
  function loadGlyphs(){
    if(!_glyphs) _glyphs = fetch(GLYPH_SRC).then(function(r){ if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .catch(function(){ _glyphs = null; return null; });
    return _glyphs;
  }
  // 글꼴 바뀜 점검 자리 — 한 장의 글자 지문 중 굴림 사전(1차)에 있는 비율. 글자가 충분한데(8개 이상) 절반 미만이면 state 'font'
  //   (= 게임 글꼴이 바뀐 것 같다 → 캡처 학습 사전(lz-cap: · 사이트 DICT)을 보조로 쓴다). 지금은 부르는 곳이 없다.
  var GLYPH_MIN_N = 8, GLYPH_MIN_RATE = 0.5;
  function glyphHealth(fps, dict, size){
    var map = dict && dict.sizes && dict.sizes[size] && dict.sizes[size].map, n = (fps || []).length, hit = 0;
    if(map) fps.forEach(function(f){ if(Object.prototype.hasOwnProperty.call(map, f)) hit++; });
    var rate = n ? hit / n : 0;
    return { n: n, hit: hit, rate: rate, state: !map ? 'nodict' : (n >= GLYPH_MIN_N && rate < GLYPH_MIN_RATE) ? 'font' : 'ok' };
  }
  if(typeof fetch === 'function') loadGlyphs();   // 캡처 도구를 실을 때 같이 받아 둔다(capture-core 는 캡처를 쓸 때만 늦게 실린다 — 첫 화면 요청 수 그대로)

  // 1배 그림의 한 구역을 보이기용 그림 주소로(확인 표의 「읽은 이름 그림」)
  function cropURL(img, b, pad){
    pad = pad == null ? 2 : pad;
    var x0 = Math.max(0, b.x0 - pad), y0 = Math.max(0, b.y0 - pad), w = Math.min(img.width, b.x1 + pad) - x0, h = Math.min(img.height, b.y1 + pad) - y0;
    if(w <= 0 || h <= 0) return '';
    var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(img, -x0, -y0, x0, y0, w, h);
    return c.toDataURL('image/png');
  }

  window.LzCapture = {
    REASON: REASON,
    filesFromTransfer: filesFromTransfer, readFile: readFile, readFiles: readFiles, bindPaste: bindPaste, bindDrop: bindDrop,
    scaleOf: scaleOf, down: down, normalize: normalize, near: near, colorShare: colorShare, colorCount: colorCount, findAnchor: findAnchor,
    comps: comps, glyph: glyph, glyphLines: glyphLines, syllables: syllables, read: read, unknownCount: unknownCount,
    fingerprint: fingerprint, memAll: memAll, memGet: memGet, memSet: memSet, cropURL: cropURL,
    glyphFp: glyphFp, loadGlyphs: loadGlyphs, glyphHealth: glyphHealth
  };
})();
