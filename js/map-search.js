/* ══════════════════════════════════════════════════════════════════════════
   map-search.js — 사냥터 검색 부품 (2026-09-01)
   목업: _dev/mockups/mockup_map_search_v1_20260901.html
   확인 페이지: _dev/mockups/dev_map_search_20260901.html

   쓰는 법
     MapSearch.attach(inputEl, {
       onPick(map) { … },   // 골랐을 때. map 은 data/maps_mapleland.json 의 항목 그대로
       onClear() { … }      // × 로 되돌렸을 때(선택)
     });

   지금은 어느 화면에도 붙어 있지 않다 — 버프 방이 생기면 그 모달의 마지막 칸에 얹는다.

   왜 아이템 자동완성(_stAcSearch, js/app.js:12467)을 일반화하지 않았나
     그쪽은 ITEM_DB 전역과 row 배열 인덱스(r[1])에 박혀 있고 선택 콜백도 정산 품목 배열에 묶여 있다
     (정찰 §8-1 의 결론). 일반화하려면 정산 품목 입력의 동작을 건드려야 하는데
     지시서가 「아이템 검색 동작이 바뀌면 안 된다」고 못 박았다. 그래서 이 부품은 독립이다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var MAX = 5;          // 목록은 5줄에서 끊는다 — 스크롤 없음. 없으면 더 치라는 뜻.
  var MIN_LEN = 2;      // 1자 이하는 목록 자체를 띄우지 않는다.

  var _maps = null;     // 로드된 맵 배열
  var _loading = null;  // 진행 중인 fetch 약속(중복 요청 방지)

  // 정규화 — 전각/반각 통일(NFKC) → 공백 전부 제거 → 소문자.
  //   seed 는 「개미굴 1」, 사람이 치는 건 「개미굴1」이다. 둘을 같게 봐야 한다.
  function norm(s) {
    return String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, '').toLowerCase();
  }

  // 정규화하면서 「정규화 문자열의 i번째가 원문의 몇 번째였는지」를 같이 만든다.
  //   일치 부분을 원문 위에 굵게 칠하려면 이 되돌림 표가 필요하다(공백을 지웠으므로 자리가 밀린다).
  function normWithMap(s) {
    var src = String(s == null ? '' : s);
    var out = '';
    var idx = [];
    for (var i = 0; i < src.length; i++) {
      var c = src[i].normalize('NFKC').replace(/\s+/g, '').toLowerCase();
      for (var j = 0; j < c.length; j++) { out += c[j]; idx.push(i); }
    }
    return { norm: out, idx: idx };
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function load() {
    if (_maps) return Promise.resolve(_maps);
    if (_loading) return _loading;
    var url = window.MapSearch.dataURL;
    _loading = fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (json) {
      _maps = (json && json.maps) || [];
      return _maps;
    }).catch(function (e) {
      console.warn('[MapSearch] 맵 목록을 불러오지 못했습니다:', e.message);
      _maps = [];
      return _maps;
    });
    return _loading;
  }

  // 앞글자 일치(rank 0) → 포함 일치(rank 1). 같은 rank 안에서는 맞은 이름이 짧은 것이 먼저.
  //   이름과 별칭을 함께 본다 — 별칭 표는 seed 만이 관리한다(코드에 별칭을 쓰지 않는다).
  //   [2026-11-08 사냥터 자리] max — 자를 줄 수(안 주면 MAX 5). 거래 자리 검색 드롭다운이 더 받아 7줄 넘게 스크롤한다(js/trade.js).
  function search(q, max) {
    var n = norm(q);
    if (n.length < MIN_LEN || !_maps) return [];
    var hits = [];
    for (var i = 0; i < _maps.length; i++) {
      var m = _maps[i];
      var keys = [m.name].concat(m.aliases || []);
      var best = null;
      for (var k = 0; k < keys.length; k++) {
        var kn = norm(keys[k]);
        if (!kn) continue;
        var rank = kn.indexOf(n) === 0 ? 0 : (kn.indexOf(n) > 0 ? 1 : -1);
        if (rank < 0) continue;
        if (!best || rank < best.rank || (rank === best.rank && kn.length < best.len)) {
          best = { rank: rank, len: kn.length };
        }
      }
      if (best) hits.push({ map: m, rank: best.rank, len: best.len, ord: i });
    }
    hits.sort(function (a, b) {
      return a.rank - b.rank || a.len - b.len || a.ord - b.ord;
    });
    return hits.slice(0, max > 0 ? max : MAX).map(function (h) { return h.map; });
  }

  // 이름 안에서 친 글자에 해당하는 자리만 굵게. 별칭으로 걸린 건(「죽숲」→「죽은 나무의 숲 1」)
  //   이름에 그 글자가 없으므로 강조 없이 그대로 낸다.
  function nameHTML(name, q) {
    var n = norm(q);
    if (!n) return esc(name);
    var nm = normWithMap(name);
    var p = nm.norm.indexOf(n);
    if (p < 0) return esc(name);
    var s = nm.idx[p];
    var e = nm.idx[p + n.length - 1] + 1;
    return esc(name.slice(0, s)) + '<mark>' + esc(name.slice(s, e)) + '</mark>' + esc(name.slice(e));
  }

  // 줄 왼쪽 아이콘 — 방 목록의 _htRoomIcon(js/app.js:19387) 사냥터 갈래와 같은 3단이다.
  //   몹(assets/mob) → 맵(assets/map) → 이니셜. 두 번째 단으로 내리는 일은 _htIconFB 가 한다.
  //   ★ <img> 는 반드시 <span class="tr-gi …"> 안에 둔다. _htIconFB 는 parentNode.className 을
  //     통째로 덮어쓰므로, 줄에 직접 붙이면 .mapsearch-row 가 사라지고 그 줄만 마우스 선택이
  //     조용히 죽는다(선택이 closest('.mapsearch-row') + dataset.i 로 돌기 때문이다).
  //   ★ onerror 에 존재 가드를 둔다 — 확인 페이지(_dev/mockups/dev_map_search_20260901.html)는
  //     이 파일만 로드해서 가드가 없으면 ReferenceError 로 폴백 사슬이 통째로 죽는다.
  //   ★ 줄의 data-i(행 번호)와 <img> 의 data-i(폴백 글자)는 서로 다른 엘리먼트다 — 겹치지 않는다.
  function iconHTML(m) {
    var init = esc(String(m.name || '?').trim().charAt(0) || '?');
    var on = ' onerror="typeof _htIconFB===\'function\' && _htIconFB(this)"';
    if (m.mobImage) {
      return '<span class="tr-gi is-mob"><img src="' + esc(m.mobImage) + '" alt="" loading="lazy"'
        + ' data-fb="' + esc(m.image || '') + '" data-i="' + init + '"' + on + '></span>';
    }
    if (m.image) {
      return '<span class="tr-gi is-map"><img src="' + esc(m.image) + '" alt="" loading="lazy"'
        + ' data-i="' + init + '"' + on + '></span>';
    }
    return '<span class="tr-gi">' + init + '</span>';
  }

  function attach(input, opts) {
    if (!input || input._mapSearchAttached) return;
    input._mapSearchAttached = true;
    opts = opts || {};

    // 입력칸을 감싸는 상자를 만들어 목록·카드가 붙을 자리를 확보한다.
    var wrap = document.createElement('div');
    wrap.className = 'mapsearch-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    input.classList.add('mapsearch-input');
    input.setAttribute('autocomplete', 'off');

    var list = document.createElement('div');
    list.className = 'mapsearch-list';
    list.style.display = 'none';
    wrap.appendChild(list);

    var card = null;    // 골랐을 때 입력칸 자리에 놓이는 카드
    var hits = [];
    var sel = -1;

    function closeList() {
      list.style.display = 'none';
      list.innerHTML = '';
      input.classList.remove('mapsearch-open');
      hits = [];
      sel = -1;
    }

    function render(q) {
      if (!hits.length) {
        list.innerHTML = '<div class="mapsearch-none">맞는 맵이 없어요</div>';
      } else {
        list.innerHTML = hits.map(function (m, i) {
          return '<div class="mapsearch-row' + (i === sel ? ' on' : '') + '" data-i="' + i + '">'
            + iconHTML(m)
            + '<span class="mapsearch-region">' + esc(m.region) + ':</span> '
            + '<span class="mapsearch-name">' + nameHTML(m.name, q) + '</span>'
            + '</div>';
        }).join('');
      }
      list.style.display = '';
      input.classList.add('mapsearch-open');
    }

    function onInput() {
      var q = input.value;
      if (norm(q).length < MIN_LEN) { closeList(); return; }
      load().then(function () {
        if (norm(input.value).length < MIN_LEN) { closeList(); return; }
        hits = search(input.value);
        sel = hits.length ? 0 : -1;
        render(input.value);
      });
    }

    function pick(i) {
      var m = hits[i];
      if (!m) return;
      closeList();
      showCard(m);
      if (typeof opts.onPick === 'function') opts.onPick(m);
    }

    function showCard(m) {
      input.style.display = 'none';
      card = document.createElement('div');
      card.className = 'mapsearch-card';
      var sub = [m.region, m.streetName].filter(Boolean).join(' · ');
      card.innerHTML = '<div class="mapsearch-card-nm"><b>' + esc(m.name) + '</b>'
        + '<span>' + esc(sub) + '</span></div>'
        + '<button type="button" class="mapsearch-card-rm" aria-label="지우기">×</button>';
      card.querySelector('.mapsearch-card-rm').addEventListener('click', clear);
      wrap.insertBefore(card, list);
    }

    // × — 확인 안 묻는다. 빈 입력칸으로 되돌린다.
    function clear() {
      if (card) { card.remove(); card = null; }
      input.style.display = '';
      input.value = '';
      closeList();
      input.focus();
      if (typeof opts.onClear === 'function') opts.onClear();
    }

    input.addEventListener('input', onInput);
    input.addEventListener('focus', function () { if (norm(input.value).length >= MIN_LEN) onInput(); });

    input.addEventListener('keydown', function (e) {
      var open = list.style.display !== 'none';
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!open || !hits.length) return;
        e.preventDefault();
        sel = e.key === 'ArrowDown'
          ? (sel + 1) % hits.length
          : (sel <= 0 ? hits.length - 1 : sel - 1);
        render(input.value);
        return;
      }
      if (e.key === 'Enter') {
        // 목록이 없을 때도 막는다 — 모달 안이라 폼 제출로 새면 방이 만들어져 버린다.
        e.preventDefault();
        if (open && hits.length) pick(sel < 0 ? 0 : sel);
        return;
      }
      if (e.key === 'Escape') {
        if (!open) return;
        e.stopPropagation();     // 목록이 열려 있으면 Esc 는 목록만 닫는다(모달까지 닫지 않게)
        closeList();
      }
    });

    // 행은 mousedown 으로 받는다 — click 을 기다리면 blur 가 먼저 와서 목록이 사라진다.
    list.addEventListener('mousedown', function (e) {
      var row = e.target.closest('.mapsearch-row');
      if (!row) return;
      e.preventDefault();
      pick(Number(row.dataset.i));
    });

    // 바깥 클릭 — 목록만 닫고 친 글자는 남긴다.
    document.addEventListener('mousedown', function (e) {
      if (list.style.display === 'none') return;
      if (wrap.contains(e.target)) return;
      closeList();
    });
  }

  window.MapSearch = {
    // [20260921 사냥터아이콘] ?v= 버스터 — JSON 이 바뀌면 여기 값을 올린다.
    //   안 올리면 브라우저가 옛 JSON(mapId null)을 계속 들고 있어, 배포해도 그 맵이 이니셜 글자로 남는다.
    //   확인 페이지처럼 경로가 다른 곳에서는 이 값을 통째로 갈아 끼운다.
    dataURL: 'data/maps_mapleland.json?v=20260923a',
    attach: attach,
    // 확인·시험용. 화면 코드는 attach 하나만 쓰면 된다.
    _load: load,
    _search: search
  };
})();
