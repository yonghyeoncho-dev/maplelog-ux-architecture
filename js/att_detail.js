// js/att_detail.js — [2026-12-08 Claude 1 · 첨부 아이템 작 상세 운영 이식] 고확 첨부 장비 작 상세 팝오버(PC) · 가운데 창(터치)
//   원본: _dev/rnd/attach_item/proto/att_detail.js(연구 · 실표본 51 · 화면 회귀 124/124 · 정찰 _dev/정찰/첨부아이템_작상세_20261208.md) — 모델 · 화면 같음 · 스타일만 css/styles.css(#attDetail · KRDS §3-62)로 옮김
//   원천 = 고확 문서 attEq(att v1 · 수신기 attach.cjs toAtt) + 로그지지 아이템 DB 기본값(_itemStats) · 실패 횟수 · 주문서 이력 = 원본에 없음 → 늘 「확인 불가」 · 만들지 않음
//   DB 에 없는 장비 = 기본 · 변화 「—」(만들지 않음) · DB 업횟 없음 = 전체 · 사용 「확인 불가」 · 기본 업횟은 DB 값만(응답 tuc 는 쓰지 않음 — 칸자르 규칙)
(function(root){
  'use strict';
  const KEYS = [['incSTR','STR'],['incDEX','DEX'],['incINT','INT'],['incLUK','LUK'],['incPAD','공격력'],['incMAD','마력'],['incPDD','물리방어력'],['incMDD','마법방어력'],
                ['incACC','명중률'],['incEVA','회피율'],['incSpeed','이동속도'],['incJump','점프력'],['incMHP','HP'],['incMMP','MP'],['incCraft','손재주']];
  const KSET = new Set(KEYS.map(k => k[0]));
  // 원본 칸 뜻을 실표본으로 아직 맞추지 못한 칸(정찰 첨부아이템 §9-1: 이동속도 미확인 · HP · MP · 손재주 미관측) — 값은 보이되 † 로 표시
  // [2026-12-08 50건 실증] MP(칸 7 · 판별 표본 3 · 기본값과 같음 2) · 이동속도(칸 14 · 기본값과 같음 3)는 근거 확보 → 정식. HP(칸 6 · 판별 표본 0 — 소거법만) · 손재주(칸 15 · 표본 0)는 † 유지
  const UNVERIFIED = new Set(['incMHP','incCraft']);
  // 강화보석 추가 옵션 코드(attach.cjs EXTRA 와 같은 표 · 6xxx 1단 · 16xxx 2단 · 26xxx 3단)
  const GEM_K = ['incPAD','incMAD','incACC','incEVA','incSpeed','incJump','incMHP','incMMP','incSTR','incINT','incLUK','incDEX','reqLevel'];
  const GEM_V = { 0: [1,1,1,1,1,1,10,10,1,1,1,1,-1], 1: [2,2,3,3,3,2,20,20,3,3,3,3,-2], 2: [3,3,5,5,5,3,30,30,5,5,5,5,-3] };
  function gemOf(c){
    if(!Number.isSafeInteger(c)) return null;
    const tier = c >= 26000 && c <= 26012 ? 2 : c >= 16000 && c <= 16012 ? 1 : c >= 6000 && c <= 6012 ? 0 : -1;
    if(tier < 0) return null;
    const i = c % 1000, k = GEM_K[i];
    return { code: c, k, label: k === 'reqLevel' ? '요구 레벨' : (KEYS.find(x => x[0] === k) || [k, k])[1], v: GEM_V[tier][i], tier: tier + 1 };
  }
  // 모양 검사 — app.js _ghAttMeta 와 같은 조건(틀리면 null = 기존 툴팁)
  function validAtt(a){
    const n = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
    if(!a || typeof a !== 'object' || Array.isArray(a) || a.v !== 1 || !n(a.u, 30) || !n(a.r, 30)) return false;
    if(!a.s || typeof a.s !== 'object' || Array.isArray(a.s) || !Array.isArray(a.x) || a.x.length > 3) return false;
    if(!Object.keys(a.s).every(k => KSET.has(k) && Number.isInteger(a.s[k]) && a.s[k] !== 0 && Math.abs(a.s[k]) <= 9999)) return false;
    return a.x.every(c => !!gemOf(c));
  }
  function attDetail(base, a){
    if(!validAtt(a)) return null;
    const b = base && typeof base === 'object' ? base : null;
    const tuc = b && Number.isInteger(b.tuc) && b.tuc >= 0 ? b.tuc : null;
    const fits = tuc != null && a.u + a.r <= tuc;
    const up = { total: tuc, remaining: a.r, success: a.u, used: fits ? tuc - a.r : null, fail: null,
                 why: tuc == null ? 'no-db-tuc' : fits ? null : 'over-db-tuc' };
    const rows = [];
    for(const [k, label] of KEYS){
      const bv = b ? (Number.isFinite(b[k]) ? b[k] : 0) : null;
      const has = Object.prototype.hasOwnProperty.call(a.s, k);
      if(!has && !(bv)) continue;                 // 둘 다 0 — 줄 없음
      const cur = has ? a.s[k] : 0;                // attEq 는 0 을 빼고 싣는다(수신기 계약) — 없으면 실제 0
      rows.push({ k, label, base: bv, cur, diff: bv == null ? null : cur - bv, unverified: UNVERIFIED.has(k) });
    }
    rows.sort((x, y) => (y.diff ? 1 : 0) - (x.diff ? 1 : 0));   // 변화 있는 줄 먼저(안정 정렬 · 같은 무리 안은 원래 순서)
    return { up, rows, gems: a.x.map(gemOf), history: null, itemLevel: Number.isInteger(a.lv) ? a.lv : null };
  }
  const api = { attDetail, validAtt, gemOf, KEYS, UNVERIFIED };
  if(typeof module === 'object' && module.exports){ module.exports = api; return; }
  root.LzAttDetail = api;

  // ───────────── 화면(브라우저에서만) ─────────────
  const doc = root.document;
  const SEL = 'a.hm-mk-it[data-mk-c][data-mk-att][data-mk-eq]', ROOTS = '#hmMkTop, #page-gohwak';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const touch = () => !!(root.matchMedia && root.matchMedia('(hover: none)').matches);
  // 스타일 = css/styles.css 「#attDetail」(KRDS §3-62)

  function info(code, fallbackName){
    const row = typeof ITEM_DB !== 'undefined' && Array.isArray(ITEM_DB) ? ITEM_DB.find(r => r[0] === code) : null;
    const base = row && typeof _itemStats === 'function' ? _itemStats(code) : null;
    return { row, base, name: row ? row[1] : fallbackName };   // [2026-12-09] 분류 · 레벨 · 아이콘은 시뮬 툴팁(_renderItemTip)이 그린다
  }
  function html(code, linkName, att){
    const I = info(code, linkName), d = attDetail(I.base, att);
    if(!d) return null;
    // [2026-12-09 첨부 장비 = 시뮬 표기] 머리 = 강화 시뮬 상세와 같은 완성품 툴팁(app.js _renderItemTip · 'dark' = 테마 토큰 · 시뮬 #itemDetailBody 와 같은 모양)
    //   능력치 = _ghAttMeta(실제 값 · (+N) · 남은 업횟 · 강화보석 줄) · 이름 색 · 등급 띠 = _ghAttGrade → _enhGrade(시뮬과 같은 판정 · KRDS §3-9) · 판정 불가 · 흰색 = 기본 글자색 · 띠 없음
    // [2026-12-09 사용자 · 툴팁 간소화] 아이템창만 — 작 상태 · 옵션 변화 표 · 보석 요약 · 설명 줄을 뺀다(모델 attDetail 은 그대로 · 입력 검사에 씀).
    //   누름 고정 · 터치 가운데 창에서만 아이템 정보 링크 한 줄(첨부 링크 누름은 이동 대신 창을 열므로 그 길을 남긴다 · 오버에서는 숨김)
    const meta = typeof root._ghAttMeta === 'function' ? root._ghAttMeta(I.base, att) : null;
    const g = meta && typeof root._ghAttGrade === 'function' ? root._ghAttGrade(I.base, att) : null;
    if(g) meta._grade = g;
    const tip = meta && typeof root._renderItemTip === 'function' ? root._renderItemTip(code, { metaInfo: meta, description: { name: I.name } }, 'dark') : '<div class="ad-sub">' + esc(I.name) + '</div>';
    return '<div class="ad-hd"><div class="ad-tt" data-ad-grade="' + (g ? g.key : '') + '">' + tip +
      (I.row ? '' : '<div class="ad-sub">아이템 DB 에 없음</div>') + '</div>' +
      '<button type="button" class="ad-x" aria-label="닫기">✕</button></div>' +
      '<div class="ad-ft"><a href="#item/' + Number(code) + '">아이템 정보 · 강화 시뮬 →</a></div>';
  }

  let el = null, back = null, cur = null, seq = 0, closeT = 0;   // cur = { a, mode: 'hover' | 'pin' | 'modal' }
  function ensure(){
    if(el) return el;
    back = doc.createElement('div'); back.id = 'attDetailBack'; doc.body.appendChild(back);
    el = doc.createElement('div'); el.id = 'attDetail'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '첨부 장비 상세'); doc.body.appendChild(el);
    el.addEventListener('mouseenter', () => { clearTimeout(closeT); });
    el.addEventListener('mouseleave', e => { if(cur && cur.mode === 'hover' && !(e.relatedTarget && cur.a.contains(e.relatedTarget))) close(); });
    el.addEventListener('click', e => { if(e.target.closest('.ad-x')){ e.preventDefault(); close(); } else if(e.target.closest('a')) close(); });
    back.addEventListener('click', e => { e.preventDefault(); close(); });
    return el;
  }
  function place(){
    if(!cur || !el) return;
    if(cur.mode === 'modal'){ el.style.left = el.style.top = ''; el.style.maxHeight = ''; return; }
    // 링크를 가리지 않는다 — 아래 · 위 중 넓은 쪽에 두고(아래 우선) 그 쪽 공간보다 길면 높이를 줄여 안에서 스크롤
    const r = cur.a.getBoundingClientRect(), W = root.innerWidth, H = root.innerHeight, m = 8, g = 6;
    el.style.maxHeight = '';
    const w = el.offsetWidth, h = el.offsetHeight, below = H - m - (r.bottom + g), above = r.top - g - m;
    const down = h <= below || below >= above, room = Math.max(120, down ? below : above), hh = Math.min(h, room);
    el.style.maxHeight = room + 'px';
    el.style.left = Math.max(m, Math.min(r.left, W - w - m)) + 'px';
    el.style.top = (down ? r.bottom + g : r.top - g - hh) + 'px';
  }
  async function open(a, att, mode){
    const my = ++seq; clearTimeout(closeT);
    try{ if(typeof loadItemDB === 'function') await loadItemDB(); }catch(_){ /* DB 못 받으면 DB 없음 표시 */ }
    if(my !== seq || !a.isConnected) return;
    const h = html(Number(a.getAttribute('data-mk-c')), a.textContent.trim().replace(/^\[(.*)\]$/, '$1'), att);   // 첨부 링크 글자는 [이름] 괄호째 — DB 에 없을 때 이름으로만 쓴다
    if(!h) return;
    if(typeof root.itemTipHide === 'function') root.itemTipHide();   // 기존 툴팁이 떠 있으면 내린다(겹침 0)
    ensure(); el.innerHTML = h; el.dataset.code = a.getAttribute('data-mk-c');
    el.className = 'on ' + mode; back.classList.toggle('on', mode === 'modal');
    cur = { a, mode }; el.scrollTop = 0; place();
    if(mode !== 'hover'){ const x = el.querySelector('.ad-x'); if(x) x.focus({ preventScroll: true }); }
  }
  function close(){ ++seq; clearTimeout(closeT); cur = null; if(el){ el.className = ''; el.innerHTML = ''; } if(back) back.classList.remove('on'); }
  function hit(t){
    const a = t && t.closest ? t.closest(SEL) : null;
    if(!a || !a.closest(ROOTS)) return null;
    let att = null; try{ att = JSON.parse(a.getAttribute('data-mk-eq')); }catch(_){ return null; }
    return validAtt(att) ? { a, att } : null;   // 깨진 값 = 기존 툴팁에 맡긴다
  }
  // 창 단계(capture)에서 먼저 받아 기존 고확 툴팁(document 단계)으로 넘기지 않는다 — 실제 첨부 링크에서만
  root.addEventListener('mouseover', e => {
    if(touch()) return; const h = hit(e.target); if(!h) return;
    e.stopPropagation();
    if(cur && (cur.mode !== 'hover' || cur.a === h.a)){ clearTimeout(closeT); return; }
    open(h.a, h.att, 'hover');
  }, true);
  root.addEventListener('mouseout', e => {
    const h = hit(e.target); if(!h) return; e.stopPropagation();
    if(cur && cur.mode === 'hover' && cur.a === h.a && !(e.relatedTarget && (h.a.contains(e.relatedTarget) || (el && el.contains(e.relatedTarget))))){ clearTimeout(closeT); closeT = setTimeout(close, 120); }
  }, true);
  root.addEventListener('focusin', e => { if(touch()) return; const h = hit(e.target); if(!h) return; e.stopPropagation(); if(!cur || cur.mode === 'hover') open(h.a, h.att, 'hover'); }, true);
  root.addEventListener('focusout', e => { const h = hit(e.target); if(!h) return; e.stopPropagation(); if(cur && cur.mode === 'hover' && cur.a === h.a) close(); }, true);
  root.addEventListener('click', e => {
    const h = hit(e.target);
    if(h){ e.preventDefault(); e.stopPropagation();
      if(cur && cur.a === h.a && cur.mode !== 'hover') close(); else open(h.a, h.att, touch() ? 'modal' : 'pin'); return; }
    if(cur && cur.mode === 'pin' && el && !el.contains(e.target)) close();   // 바깥 누름(전파는 막지 않는다 — 누른 것은 원래대로 동작)
  }, true);
  root.addEventListener('keydown', e => { if(cur && e.key === 'Escape') close(); }, true);
  root.addEventListener('scroll', e => { if(!cur || (el && el.contains(e.target))) return; if(cur.mode === 'hover') close(); else place(); }, { capture: true, passive: true });
  root.addEventListener('resize', () => place());
  setInterval(() => { if(cur && cur.mode === 'hover' && !cur.a.isConnected) close(); }, 400);   // 실시간 갱신으로 링크가 바뀌면 떠 있는 오버 팝오버를 거둔다(고정 · 가운데 창은 그대로)
  api.open = open; api.close = close; api.state = () => cur && { mode: cur.mode, code: el && el.dataset.code };
})(typeof window !== 'undefined' ? window : globalThis);
