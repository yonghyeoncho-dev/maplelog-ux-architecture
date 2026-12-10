// js/capture-party.js — 원정대 창(MAPLE USER LIST & GUILD → 원정대 탭) 캡처 판독 [2026-10-16 · 엔진만 · 화면 없음]
//   capture-core.js(LzCapture) 위에서 돈다. 모르는 음절은 capture-names.js(LzCaptureNames — 학습 저장소)가 있으면 거기서 찾는다.
//   DOM · Firestore 를 쓰지 않는다. 지연 로드 대상이고 아직 어디서도 싣지 않는다(화면 판에서 붙인다).
//   공개: cpLocate(img) · cpParse(img, rect, glyphs) · cpMatch(cells, roster, extra) — 전부 동기 · 부수효과 없음.
//     glyphs = LzCapture.loadGlyphs() 로 받은 굴림 지문 사전(js/data/glyph-gulim.json). 화면 판: const g = await LzCapture.loadGlyphs();
//   근거: _dev/정찰/원정대캡처_20261016.md(기하 · 글자색 · 아이콘) · _dev/정찰/게임글꼴_20261016.md(이름 글꼴 = 굴림 12px)
//   ★ 창 기하(1배 · 2026-10-16 실측 — exp_1 · 3 · 4 같음)
//     파티 띠 5개 · 띠 높이 16 · 간격 45 · 띠 색 줄 폭 300(정찰 문서의 306 은 띠가 아닌 줄을 함께 잰 값). 파티 영역 = 띠 위끝 + 16 부터 29줄(두 줄 × 14).
//     세로선 x = 왼쪽 안쪽 테두리 X0 · X0+103 · X0+205 · X0+307(칸 폭 102 · 101 · 101).
//   ★ 글자는 「글자색 기준 잉크 비율 > 0.5」로 자른다. 1배 원본은 바탕 디더링(238/255)과 글자색이 또렷이 갈리고,
//     번진 캡처(exp_1 — 번짐 가운데 무게 0.62~0.78 > 0.5)도 같은 문턱에서 원래 비트가 나온다.
(function(){
  'use strict';
  var C = window.LzCapture;

  var BAND_GAP = 45, BAND_RUN = 300, BAND_H = 16, LINE_H = 14, WIN_W = 307, SEP_DX = [0, 103, 205, 307], PARTIES = 5;
  var PAPER = [246.5, 246.5, 246.5];   // 바탕 디더링(238 · 255)의 가운데
  // 이름 글자색(정찰 실측) — 보통 · 원정대장 · 파티장 · 접속 안 함
  var TEXT = [
    { key: 'normal', rgb: [102, 102, 102] },
    { key: 'leader', rgb: [213, 0, 54] },
    { key: 'partyLeader', rgb: [242, 186, 26] },
    { key: 'offline', rgb: [203, 203, 203] }
  ];
  // 아이콘 글자 → 사이트 직업 계열(JOB_TREE 의 계열 이름). 왕관 = 원정대장 표시(직업 글자가 가려진다 → null)
  var LETTER_FAMILY = { W: '전사', M: '마법사', A: '궁수', T: '도적', P: '해적', crown: null };
  // 아이콘 글자 모양 지문 — 아이콘 안쪽 9×9 에서 「몸 색보다 밝은 화소」(접속 안 함 회색 아이콘도 같은 모양 — exp_4 므뎡 M).
  //   그림이 아니라 지문만 둔다(LzCapture.fingerprint). 번진 캡처는 맞지 않을 수 있어 그때는 몸 색으로 가른다.
  //   2026-10-16 exp_4 · exp_3 에서 뽑음(두 장 같은 값).
  var LETTER_FP = {
    '95c109f6cd3abf63:85': 'W', 'bed27271b995dd04:85': 'M', 'a14c57a07c801d93:85': 'A',
    '440250c21fd1a03b:85': 'T', 'a60eeeaa70bf667:85': 'P', 'eeb102b260a606a3:85': 'crown'
  };

  // ── 창 찾기 ─────────────────────────────────────────────────
  function bandLike(d, i){ var r = d[i], g = d[i + 1], b = d[i + 2]; return r >= 100 && r <= 215 && b >= r + 5 && b - r <= 60 && g >= r && g <= b && b < 235; }
  function inkLum(d, i){ return Math.min(d[i], d[i + 1], d[i + 2]) < 230; }
  // 띠 덩어리: 가로로 240px 넘게 이어진 띠 색 줄이 모인 곳 → [{y0, y1, x0, run}]
  function bandBlocks(img){
    var d = img.data, W = img.width, H = img.height, rows = [];
    for(var y = 0; y < H; y++){
      var best = 0, bx = 0, run = 0, st = 0;
      for(var x = 0; x < W; x++){ if(bandLike(d, (y * W + x) * 4)){ if(!run) st = x; run++; if(run > best){ best = run; bx = st; } } else run = 0; }
      rows.push(best >= 240 ? { run: best, x0: bx } : null);
    }
    var out = [], cur = null;
    for(y = 0; y <= H; y++){
      var r = y < H ? rows[y] : null;
      if(r && cur && y - cur.y1 <= 12){ cur.y1 = y + 1; if(r.run > cur.run) cur.run = r.run; }
      else if(r){ if(cur) out.push(cur); cur = { y0: y, y1: y + 1, run: r.run, x0: r.x0 }; }
    }
    if(cur) out.push(cur);
    return out.filter(function(b){ return b.y1 - b.y0 >= 8 && b.y1 - b.y0 <= 24; });
  }
  // 같은 간격으로 이어진 띠 덩어리 중 가장 긴 줄(3개 이상)
  function bandRun(blocks){
    var best = [];
    for(var i = 0; i < blocks.length; i++) for(var j = i + 1; j < blocks.length; j++){
      var gap = blocks[j].y0 - blocks[i].y0; if(gap < 30 || gap > 60) continue;
      var seq = [blocks[i], blocks[j]], last = blocks[j];
      for(var k = j + 1; k < blocks.length && seq.length < PARTIES; k++){
        var g = blocks[k].y0 - last.y0;
        if(Math.abs(g - gap) <= 2){ seq.push(blocks[k]); last = blocks[k]; } else if(g > gap + 2) break;   // 번진 캡처는 띠 위끝이 ±1 흔들린다
      }
      if(seq.length > best.length) best = seq;
    }
    return best.length >= 3 ? best : [];
  }
  // → {x, y, w, h} · 배율 캡처 {scaled:true} · 못 찾음 null
  // [2026-11-10 4K] 찾기 · 읽기 모두 배율을 맞춘 1배 그림에서 — 4K(2배 · 이음매) · 정수 배 캡처도 읽는다. 1배 원본은 그대로(같은 그림 · normalize 가 기억해 두 번 계산 안 함)
  function base(img){ return C.normalize(img).img; }
  function cpLocate(img){
    img = base(img);
    var seq = bandRun(bandBlocks(img));
    if(!seq.length) return null;
    // 간격 = 띠 위끝들의 기울기(최소제곱) · 위끝 = 「위끝 − 간격 × 순번」의 평균
    var n = seq.length, km = (n - 1) / 2, ym = seq.reduce(function(s, b){ return s + b.y0; }, 0) / n, sxy = 0, sxx = 0;
    seq.forEach(function(b, k){ sxy += (k - km) * (b.y0 - ym); sxx += (k - km) * (k - km); });
    var gap = sxy / sxx, run = Math.max.apply(null, seq.map(function(b){ return b.run; }));
    if(Math.abs(gap - BAND_GAP) > 0.5 || Math.abs(run - BAND_RUN) > 6) return { scaled: true, gap: gap, width: run };
    var top = Math.round(seq.reduce(function(s, b, k){ return s + b.y0 - k * BAND_GAP; }, 0) / n), d = img.data, W = img.width, H = img.height;
    // 세로선: 다섯 파티 영역 줄에서 80% 넘게 칠해진 열(안쪽 세로선은 파티 영역 위아래 2줄씩이 비어 29줄 중 25줄)
    var rowsY = [];
    for(var p = 0; p < PARTIES; p++) for(var yy = top + p * BAND_GAP + BAND_H; yy < top + (p + 1) * BAND_GAP && yy < H; yy++) rowsY.push(yy);
    var lineAt = function(x){
      if(x < 0 || x >= W) return false;
      var n = 0; rowsY.forEach(function(y){ if(inkLum(d, (y * W + x) * 4)) n++; });
      return n >= rowsY.length * 0.8;
    };
    var from = Math.max(0, seq[0].x0 - 12), to = Math.min(W - 1, seq[0].x0 + 12);
    for(var x0 = from; x0 <= to; x0++){
      if(SEP_DX.every(function(dx){ return lineAt(x0 + dx); })) return { x: x0, y: top, w: WIN_W, h: BAND_GAP * PARTIES };
    }
    return null;
  }

  // ── 칸 읽기 ─────────────────────────────────────────────────
  function cellBox(rect, party, line, col){
    var x0 = rect.x + SEP_DX[col] + 1;
    return { x0: x0, x1: rect.x + SEP_DX[col + 1], y0: rect.y + (party - 1) * BAND_GAP + BAND_H + 1 + line * LINE_H, h: LINE_H };
  }
  function lum(d, i){ return (d[i] + d[i + 1] + d[i + 2]) / 3; }
  // 아이콘 찾기 — 칸 왼쪽 10px 안에서 세로로 8줄 넘게 칠해진 첫 열 = 아이콘 왼쪽 테두리. 아이콘 = 11×11(바깥 테두리 포함)
  function findIcon(img, b){
    var d = img.data, W = img.width;
    for(var x = b.x0; x < b.x0 + 10; x++){
      var n = 0; for(var y = b.y0; y < b.y0 + 13; y++) if(inkLum(d, (y * W + x) * 4)) n++;
      if(n >= 8) return { x: x, y: b.y0 + 1 };
    }
    return null;
  }
  function hueOf(c){
    var r = c[0], g = c[1], b = c[2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if(mx - mn < 24) return 'gray';
    if(r > g + 60 && r > b + 40) return 'red';
    if(b > r + 40 && g > r) return 'blue';
    if(g > r + 30 && g > b + 15) return 'green';
    if(b > g + 40 && r > g + 15) return 'purple';
    return null;
  }
  // 아이콘 안쪽 9×9 → { letter(지문으로 맞춘 글자 | null), hue, lum }
  function readIcon(img, ic){
    var d = img.data, W = img.width, px = [];
    for(var y = ic.y + 1; y < ic.y + 10; y++) for(var x = ic.x + 1; x < ic.x + 10; x++) px.push((y * W + x) * 4);
    // 몸 색 = 안쪽에서 가장 많은 색(1배) · 번진 캡처는 어두운 쪽 절반의 평균
    var cnt = {}, best = null, bn = 0;
    px.forEach(function(i){ var k = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; cnt[k] = (cnt[k] || 0) + 1; if(cnt[k] > bn){ bn = cnt[k]; best = k; } });
    var body;
    if(bn >= px.length * 0.25) body = best.split(',').map(Number);
    else {
      var sorted = px.slice().sort(function(a, b){ return lum(d, a) - lum(d, b); }).slice(0, px.length >> 1), s = [0, 0, 0];
      sorted.forEach(function(i){ s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; });
      body = s.map(function(v){ return v / sorted.length; });
    }
    var bl = (body[0] + body[1] + body[2]) / 3, bits = px.map(function(i){ return lum(d, i) > bl + 10 ? '1' : '0'; }).join('');
    var fp = C.fingerprint('9x9:' + bits);
    return { letter: Object.prototype.hasOwnProperty.call(LETTER_FP, fp) ? LETTER_FP[fp] : null, fp: fp, hue: hueOf(body), lum: bl };
  }
  // 밝기(Y). 번진 캡처(exp_1)는 밝기는 또렷하고 색만 번진다(색차 축소) — 주황 글자는 RGB 로는 칸 안까지 번지지만 밝기로는 1배 그림 그대로다.
  function luma(r, g, b){ return 0.299 * r + 0.587 * g + 0.114 * b; }
  var PAPER_Y = luma(PAPER[0], PAPER[1], PAPER[2]);
  TEXT.forEach(function(t){ t.y = luma(t.rgb[0], t.rgb[1], t.rgb[2]); });
  // 글자색 고르기 — 바탕에서 뚜렷이 벗어난 화소들이 「바탕 → 그 색」 직선에 가까울수록(색), 밝기 비율 상위 10% 가 1 에 가까울수록(진하기) 그 색.
  //   보통(102)과 접속 안 함(203)은 같은 회색 직선 위라 진하기로만 갈린다.
  function pickText(img, x0, x1, y0, y1){
    var d = img.data, W = img.width, best = null;
    TEXT.forEach(function(t){
      var v = [t.rgb[0] - PAPER[0], t.rgb[1] - PAPER[1], t.rgb[2] - PAPER[2]], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], err = 0, fy = [];
      for(var y = y0; y < y1; y++) for(var x = x0; x < x1; x++){
        var i = (y * W + x) * 4, q = [d[i] - PAPER[0], d[i + 1] - PAPER[1], d[i + 2] - PAPER[2]];
        if(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] < 30 * 30) continue;
        var f = Math.max(0, Math.min(1, (q[0] * v[0] + q[1] * v[1] + q[2] * v[2]) / vv));
        var e0 = q[0] - f * v[0], e1 = q[1] - f * v[1], e2 = q[2] - f * v[2];
        err += Math.sqrt(e0 * e0 + e1 * e1 + e2 * e2);
        fy.push((PAPER_Y - luma(d[i], d[i + 1], d[i + 2])) / (PAPER_Y - t.y));
      }
      if(!fy.length) return;
      fy.sort(function(a, b){ return a - b; });
      var score = err / fy.length + 80 * Math.abs(fy[Math.floor(fy.length * 0.9)] - 1);
      if(!best || score < best.score) best = { t: t, score: score, n: fy.length };
    });
    return best;
  }
  // 이름 칸 → 잉크 마스크(글자색 기준 밝기 비율 > 0.5)
  function inkMask(img, tc){
    var d = img.data, span = PAPER_Y - tc.t.y;
    return function(i){ return (PAPER_Y - luma(d[i], d[i + 1], d[i + 2])) / span > 0.5; };
  }
  // 요소 → x 가 겹치는 묶음(「카」 = ㅋ + ㅏ 는 두 묶음)
  function xGroups(cs){
    var g = [];
    cs.slice().sort(function(a, b){ return a.x0 - b.x0; }).forEach(function(c){
      var l = g[g.length - 1];
      if(l && c.x0 < l.x1){ l.cs.push(c); if(c.x1 > l.x1) l.x1 = c.x1; } else g.push({ x0: c.x0, x1: c.x1, cs: [c] });
    });
    return g;
  }
  function vowelLike(gr){ var b = C.glyph(gr.cs); return b.w <= 4 && b.h >= 11; }
  // 묶음 → 음절. 사전에 있는 조합(1~3 묶음)을 먼저 고르고(동적 계획), 모르는 곳은 capture-core 와 같은 모음 규칙으로 나눈다.
  function segment(groups, map){
    var n = groups.length, dp = [{ cost: 0, prev: -1, fp: null, known: true }];
    function seg(j, i){ var cs = []; for(var k = j; k < i; k++) cs = cs.concat(groups[k].cs); var g = C.glyph(cs); return { fp: C.fingerprint(g.key), w: g.w, cs: cs }; }
    for(var i = 1; i <= n; i++){
      dp[i] = null;
      for(var j = Math.max(0, i - 3); j < i; j++){
        if(!dp[j]) continue;
        var s = seg(j, i), known = Object.prototype.hasOwnProperty.call(map, s.fp), cost;
        if(known) cost = 0;
        else if(i - j === 1) cost = 1;
        else if(i - j === 2 && vowelLike(groups[j + 1]) && !vowelLike(groups[j]) && groups[j + 1].x0 - groups[j].x0 <= 9) cost = 1;
        else continue;
        var c = dp[j].cost + cost;
        if(!dp[i] || c < dp[i].cost) dp[i] = { cost: c, prev: j, fp: s.fp, w: s.w, known: known };
      }
    }
    var out = [];
    for(var at = n; at > 0; at = dp[at].prev) out.unshift({ fp: dp[at].fp, w: dp[at].w, known: dp[at].known, x0: groups[dp[at].prev].x0, x1: groups[at - 1].x1 });
    return out;
  }
  function cropImage(img, x0, y0, w, h){
    var src = img.data, W = img.width, a = new Uint8ClampedArray(w * h * 4);
    for(var y = 0; y < h; y++) for(var x = 0; x < w; x++){ var i = ((y0 + y) * W + x0 + x) * 4, j = (y * w + x) * 4; a[j] = src[i]; a[j + 1] = src[i + 1]; a[j + 2] = src[i + 2]; a[j + 3] = 255; }
    return typeof ImageData === 'function' ? new ImageData(a, w, h) : { width: w, height: h, data: a };
  }
  // 학습 저장소(capture-names · 판매와 같은 굴림 글꼴 사전 'sale')
  function learned(fp, w){
    var N = window.LzCaptureNames;
    if(!N) return null;
    var c = N.read([{ fp: fp, w: w }], 'sale').chars[0];
    return c == null ? null : c;
  }
  function readCell(img, b, map, fps){
    var ic = findIcon(img, b);
    if(!ic) return null;
    var nx0 = ic.x + 12, nx1 = b.x1 - 2, y0 = b.y0, y1 = b.y0 + b.h;
    var tc = pickText(img, nx0, nx1, y0, y1);
    if(!tc) return null;
    var cs = C.comps(img, nx0, y0, nx1, y1, inkMask(img, tc));
    if(!cs.length) return null;
    var syl = segment(xGroups(cs), map), chars = [], unknown = [];
    syl.forEach(function(s, k){
      fps.push(s.fp);
      var ch = s.known ? map[s.fp] : learned(s.fp, s.w);
      if(ch == null){ ch = '?'; unknown.push(k); }
      chars.push(ch);
    });
    var icon = readIcon(img, ic), online = tc.t.key !== 'offline';
    var letter = icon.letter;
    if(!letter){   // 지문이 안 맞으면(번진 캡처) 몸 색으로
      letter = icon.hue === 'red' ? (tc.t.key === 'leader' ? 'crown' : 'W') : icon.hue === 'blue' ? 'M' : icon.hue === 'green' ? 'A' : icon.hue === 'purple' ? 'T'
        : icon.hue === 'gray' && online && icon.lum < 190 ? 'P' : null;
    }
    var xs = cs.reduce(function(m, c){ return [Math.min(m[0], c.x0), Math.max(m[1], c.x1)]; }, [Infinity, -Infinity]);
    return {
      name: chars.join(''), sure: unknown.length === 0, unknown: unknown,
      family: letter && Object.prototype.hasOwnProperty.call(LETTER_FAMILY, letter) ? LETTER_FAMILY[letter] : null,
      online: online, color: tc.t.key,
      syl: syl.map(function(s){ return { fp: s.fp, w: s.w }; }),   // 이름을 고치면 학습 저장소에 쓰는 음절 지문(LzCaptureNames.learn)
      crop: cropImage(img, xs[0], y0, xs[1] - xs[0], LINE_H)
    };
  }
  // → { parties:[{no, members:[cell]}], warnings:[] } · cell = { party, row, col, name, sure, unknown, family, online, crop, color }
  function cpParse(img, rect, glyphs){
    img = base(img);
    var res = { parties: [], warnings: [] };
    rect = rect || cpLocate(img);
    if(!rect){ res.warnings.push('notfound'); return res; }
    if(rect.scaled){ res.warnings.push('scaled'); return res; }
    var map = glyphs && glyphs.sizes && glyphs.sizes['12'] && glyphs.sizes['12'].map;
    if(!map){ res.warnings.push('nodict'); map = {}; }
    var fps = [];
    for(var p = 1; p <= PARTIES; p++){
      var members = [];
      for(var line = 0; line < 2; line++) for(var col = 0; col < 3; col++){
        var b = cellBox(rect, p, line, col);
        if(b.y0 + b.h > img.height || b.x1 > img.width) continue;
        var cell = readCell(img, b, map, fps);
        if(!cell) continue;
        cell.party = p; cell.row = line; cell.col = col;
        members.push(cell);
      }
      if(members.length) res.parties.push({ no: p, members: members });
    }
    // 굴림 사전 적중률이 크게 떨어지면 「글꼴이 바뀐 것 같다」(capture-core glyphHealth — 학습 저장소로 읽은 음절도 「굴림 사전 밖」으로 센다)
    if(glyphs && C.glyphHealth(fps, glyphs, '12').state === 'font') res.warnings.push('font');
    return res;
  }

  // ── 명단 대조 ───────────────────────────────────────────────
  // 이름 비교 — 공백 · 대소문자 무시. 굴림 12px 은 I 와 l 이 같은 그림이라 둘을 같게 본다(사전은 I 로 읽는다).
  function norm(s){ return String(s || '').replace(/\s+/g, '').toLowerCase().replace(/l/g, 'i'); }
  // '?' 는 아무 글자와 같다고 보는 편집 거리
  function dist(read, name){
    var a = Array.from(norm(read).replace(/\?/g, '\u0000')), b = Array.from(norm(name)), prev = [], cur;
    for(var j = 0; j <= b.length; j++) prev[j] = j;
    for(var i = 1; i <= a.length; i++){
      cur = [i];
      for(j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === '\u0000' || a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  // 계열 → 사이트 직업 이름(app.js JOB_TREE 를 그대로 읽는다 — 새 직업 코드를 만들지 않는다)
  //   [2026-10-16] 게임 원정대 창은 배틀메이지(레지스탕스)를 마법사(M) 아이콘으로 그린다(exp_4 므뎡) — 마법사 계열 후보에 레지스탕스를 같이 낸다(app.js PCAP_FAMILY_CATS 와 같은 표)
  var FAMILY_CATS = { '마법사': ['마법사', '레지스탕스'] };
  function jobsOf(family){
    var T = typeof JOB_TREE !== 'undefined' ? JOB_TREE : null;   // eslint-disable-line no-undef
    if(!family || !T) return [];
    var out = [];
    (FAMILY_CATS[family] || [family]).forEach(function(cat){
      if(!T[cat]) return;
      Object.keys(T[cat]).forEach(function(tier){ T[cat][tier].forEach(function(j){ out.push(j[0]); }); });
    });
    return out;
  }
  function person(e, from){ return typeof e === 'string' ? { name: e, cls: null, uid: null, from: from } : { name: e.name, cls: e.cls || null, uid: e.uid || null, from: from }; }
  // → rows[] · row = { cell, status, pick, candidates }
  //   status 우선순위 offline > (같은 이름 두 칸 = check) > listed > auto > new / check(이름에 '?')
  function cpMatch(cells, roster, extra){
    var pool = [];
    (roster || []).forEach(function(r){ pool.push({ p: person(r, 'roster'), raw: r }); });
    (extra || []).forEach(function(e){ pool.push({ p: person(e, 'extra'), raw: e }); });
    var seen = {}, people = pool.filter(function(x){ var k = norm(x.p.name); if(!k || seen[k]) return false; seen[k] = 1; return true; });
    var count = {};
    cells.forEach(function(c){ if(c.sure){ var k = norm(c.name); count[k] = (count[k] || 0) + 1; } });
    return cells.map(function(c){
      var row = { cell: c, status: '', pick: null, candidates: [] };
      if(c.sure){
        var hit = people.filter(function(x){ return norm(x.p.name) === norm(c.name); })[0];
        if(hit && hit.p.from === 'roster'){ row.status = 'listed'; row.pick = Object.assign({}, hit.raw); }
        else if(hit){ row.status = 'auto'; row.pick = { name: hit.p.name, cls: hit.p.cls, uid: hit.p.uid }; }
        else { row.status = 'new'; row.pick = { name: c.name, cls: null }; row.candidates = jobsOf(c.family); }
        if(count[norm(c.name)] > 1) row.status = 'check';
      } else {
        row.status = 'check';
        row.candidates = people.map(function(x){ return { x: x, d: dist(c.name, x.p.name) }; })
          .filter(function(o){ return o.d <= 1; })
          .sort(function(a, b){ return a.d - b.d; })   // 같은 거리는 명단 → 보조 순서 그대로(안정 정렬)
          .map(function(o){ return o.x.p; });
        row.pick = row.candidates[0] ? Object.assign({}, row.candidates[0]) : { name: c.name, cls: null };
      }
      if(c.online === false) row.status = 'offline';
      return row;
    });
  }

  // ── [2026-10-16 화면 ①] 확인 표 → 쓰기 목록(순수 함수 · 시험 _dev/tests/capture/원정대확인표.test.js) ──
  // 캡처를 더 붙이면 줄을 뒤에 합친다 — 같은 이름(공백 · 대소문자 · I/l 무시)은 앞 줄 하나만. '?' 가 섞인 이름은 합치지 않는다.
  function rowKey(r){ var n = (r.pick && r.pick.name) || (r.cell && r.cell.name) || ''; return n.indexOf('?') >= 0 ? '' : norm(n); }
  function cpMergeRows(prev, next){
    var seen = {}, out = (prev || []).slice();
    out.forEach(function(r){ var k = rowKey(r); if(k) seen[k] = 1; });
    (next || []).forEach(function(r){ var k = rowKey(r); if(k && seen[k]) return; if(k) seen[k] = 1; out.push(r); });
    return out;
  }
  // rows = [{ on, name, cls, party, key(명단 줄 키 · listed), read(판독 이름), syl }] · roster = [{ key, name, party, ord }]
  //   → { updates:[{key, party}], adds:[{name, cls, party, ord}], learn:[{syl, name}], invalid:[줄 번호] }
  //   · 체크 해제는 뺀다. 이름이 비었거나 '?' 가 남은 줄은 invalid.
  //   · 명단에 있는 사람(키 또는 같은 이름)은 party 만 — 파티가 같으면 쓰지 않는다. ord · cls · uid 는 그대로.
  //   · 새 사람은 그 파티의 다음 순번부터 하나씩(rsNextOrd 와 같은 규칙: 파티 안 최대 + 1 · 없으면 0). 같은 이름 두 번째는 뺀다.
  //   · 판독 이름과 다르게 넣는 줄만 학습 목록에.
  function cpPlan(rows, roster){
    var plan = { updates: [], adds: [], learn: [], invalid: [] }, byKey = {}, byName = {}, next = {}, seen = {};
    (roster || []).forEach(function(m){
      byKey[m.key] = m; var n = norm(m.name); if(n && !byName[n]) byName[n] = m;
      var p = Number(m.party) || 0, o = Number(m.ord) || 0; next[p] = Math.max(next[p] == null ? 0 : next[p], o + 1);
    });
    (rows || []).forEach(function(r, i){
      if(!r.on) return;
      var name = String(r.name || '').trim(), n = norm(name), p = Number(r.party) || 0;
      if(!name || name.indexOf('?') >= 0){ plan.invalid.push(i); return; }
      if(seen[n]) return;
      seen[n] = 1;
      var m = (r.key && byKey[r.key]) || byName[n];
      if(m){ if((Number(m.party) || 0) !== p) plan.updates.push({ key: m.key, party: p }); }
      else { var o = next[p] || 0; next[p] = o + 1; plan.adds.push({ name: name, cls: r.cls || '', party: p, ord: o }); }
      if(r.syl && r.syl.length && name !== r.read) plan.learn.push({ syl: r.syl, name: name });
    });
    return plan;
  }

  window.LzCaptureParty = { cpLocate: cpLocate, cpParse: cpParse, cpMatch: cpMatch, cpMergeRows: cpMergeRows, cpPlan: cpPlan };
})();
