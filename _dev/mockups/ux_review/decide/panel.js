// [2026-12-10 UX 검토 · 화면 안 바로 결정 · Claude 1] 공통 결정 부품 — IA 화면(인라인) · 비교 시안 화면(오른쪽 서랍) 같은 카드 · 같은 저장.
//   mluxPanel(el, cards, opt)  — 인라인(ia.html)
//   mluxDock(cards, opt)       — 오른쪽 서랍 + 고정 알약(비교 시안들 · mount.js 가 화면마다 부름)
//   card = 'itemId' | { id, area, areaLabel, groups:[groupId…], detect:{ groupId: () => 값 } }
//     detect = 지금 화면이 보여 주는 안을 읽는 함수 — 시안을 바꾼 뒤 「채택하고 제출」을 누르면 다시 고르지 않아도 그 안이 제출된다(패널에서 직접 고르면 그 값이 이긴다 · 화면이 바뀌면 다시 화면을 따른다).
//     area = 한 항목이 여러 화면에 걸칠 때(9 · 10번) 화면별 결정 · 코멘트를 따로 남긴다(items[id].areas[area]). 항목 결정(d)은 마지막 제출을 따른다.
//   저장 = 검토 화면(decide.js)과 같은 localStorage 레코드 { d, g, c, t, at, from, areas }. 외부 전송 0.
(function(){
  'use strict';
  const KEY = 'mlux-review-v1';
  const DEC = { adopt: '채택', hold: '보류', revise: '수정 요청' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = ms => { const d = new Date(ms), p = n => String(n).padStart(2, '0'); return (d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const badge = d => d ? '<span class="sh-badge ' + (d === 'adopt' ? 'is-done' : d === 'revise' ? 'is-est' : 'is-off') + '">' + DEC[d] + '</span>' : '<span class="sh-badge is-off">미결정</span>';
  function read() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 && s.items ? s : null; } catch (_) { return null; } }
  // 한 항목만 고쳐 쓴다 — 저장된 최신 상태를 읽고 그 항목만 바꿔 rev 를 올린다(다른 항목 · 다른 탭 고침은 그대로)
  function write(id, patch, area, areaPatch) {
    const cur = read() || { v: 1, rev: 0, items: {}, submittedAt: 0 };
    const prev = cur.items[id] || { d: '', g: {}, c: '', t: 0 };
    const next = Object.assign({}, prev, patch, { g: Object.assign({}, prev.g, (patch && patch.g) || {}), t: Date.now() });
    if (area) next.areas = Object.assign({}, prev.areas, { [area]: Object.assign({}, (prev.areas || {})[area], areaPatch) });
    cur.items[id] = next; cur.rev = (cur.rev || 0) + 1;
    try { localStorage.setItem(KEY, JSON.stringify(cur)); return next; } catch (_) { return null; }
  }
  function rec(id) { const s = read(); return (s && s.items[id]) || { d: '', g: {}, c: '', t: 0 }; }

  const CSS = '.mp-wrap{display:grid;gap:var(--space-12);grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}'
    + '.mp-dock .mp-wrap{grid-template-columns:1fr}'
    + '.mp-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-lg);padding:var(--space-16);display:grid;gap:var(--space-12);align-content:start;color:var(--text);font-size:var(--text-sm);text-align:left}'
    + '.mp-card.is-adopt{border-color:var(--color-success)}.mp-card.is-revise{border-color:var(--color-warn)}'
    + '.mp-head{display:flex;align-items:center;gap:var(--space-8);flex-wrap:wrap}.mp-head h3{margin:0;font-size:var(--text-md);flex:1 1 auto;line-height:var(--leading-normal)}'
    + '.mp-no{width:24px;height:24px;border-radius:50%;background:var(--accent);color:var(--krds-gray-0);display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:var(--text-xs);flex:none}'
    + '.mp-area{font-size:var(--text-xs);color:var(--text-sub);font-weight:400;display:block}'
    + '.mp-rec{background:var(--accent-light);border-radius:var(--radius);padding:var(--space-8) var(--space-12);line-height:var(--leading-relaxed);margin:0}.mp-rec b{color:var(--accent)}'
    + '.mp-l{font-weight:600;margin:0 0 var(--space-6);line-height:var(--leading-normal)}.mp-l small{font-weight:400;color:var(--text-sub);margin-left:var(--space-4)}'
    + '.mp-opts{display:flex;flex-wrap:wrap;gap:var(--space-6)}.mp-opts .btn{min-height:36px}'
    + '.mp-opts .btn[aria-pressed="true"]::before{content:"\\2713";margin-right:var(--space-4)}'
    + '.mp-reco{font-size:var(--text-2xs);font-weight:700;color:var(--accent);margin-left:var(--space-4)}.btn-primary .mp-reco{color:inherit}'
    + '.mp-card textarea{width:100%;box-sizing:border-box;min-height:72px;padding:var(--space-8) var(--space-12);border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text);font:inherit;font-size:var(--text-base);line-height:var(--leading-relaxed);resize:vertical}'
    + '.mp-card textarea:focus{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent)}'
    + '.mp-acts{display:flex;flex-wrap:wrap;gap:var(--space-8)}.mp-acts .btn{min-height:44px}'
    + '.mp-done{border-radius:var(--radius);padding:var(--space-8) var(--space-12);line-height:var(--leading-relaxed);margin:0}'
    + '.mp-done.is-adopt{background:var(--color-success-bg);color:var(--color-success)}.mp-done.is-hold{background:var(--surface-alt);color:var(--text)}.mp-done.is-revise{background:var(--color-warn-bg);color:var(--color-warn)}'
    + '.mp-done a{color:inherit}.mp-msg{font-size:var(--text-xs);color:var(--color-warn);margin:0;display:none}'
    + '.mp-pill{position:fixed;right:16px;bottom:16px;z-index:9000;min-height:48px;box-shadow:0 4px 16px rgba(0,0,0,.25);max-width:calc(100vw - 32px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.mp-dock{position:fixed;top:0;right:0;bottom:0;width:420px;max-width:100vw;z-index:9001;background:var(--bg);border-left:1px solid var(--border);box-shadow:-8px 0 32px rgba(0,0,0,.18);display:none;flex-direction:column;font-family:inherit}'
    + '.mp-dock.show{display:flex}'
    + '.mp-dhead{display:flex;align-items:center;gap:var(--space-8);padding:var(--space-12) var(--space-16);border-bottom:1px solid var(--border);background:var(--card-bg);color:var(--text)}'
    + '.mp-dhead b{flex:1;font-size:var(--text-md)}.mp-dbody{flex:1;overflow:auto;padding:var(--space-12)}'
    + '.mp-dnote{font-size:var(--text-xs);color:var(--text-sub);margin:0 0 var(--space-12);line-height:var(--leading-relaxed)}'
    + '@media (max-width:768px){.mp-wrap{grid-template-columns:1fr}.mp-card textarea{font-size:16px}.mp-acts .btn{flex:1 1 auto;justify-content:center}'   // 16px = KRDS R2-1 iOS 입력 확대 방지
    + '.mp-pill{bottom:76px;right:12px}.mp-dock{top:auto;left:0;width:auto;height:88vh;border-left:0;border-top:1px solid var(--border);border-radius:var(--radius-lg) var(--radius-lg) 0 0}}';

  function cssOnce() { if (!document.getElementById('mpCss')) { const s = document.createElement('style'); s.id = 'mpCss'; s.textContent = CSS; document.head.appendChild(s); } }
  const norm = c => typeof c === 'string' ? { id: c } : c;

  // 공통 카드 묶음 — el 안에 카드를 그리고 고르기 · 제출 · 코멘트를 처리한다
  function mount(el, cardsIn, opt) {
    const ITEMS = window.UX_ITEMS || [];
    const cards = cardsIn.map(norm).map(c => Object.assign({ x: ITEMS.find(i => i.id === c.id) }, c)).filter(c => c.x);
    const over = {};   // 패널에서 직접 고른 값 { key: { groupId: { v, seen } } } — 화면이 다른 안으로 바뀌면(seen 과 다르면) 풀린다
    const key = c => c.id + (c.area ? ':' + c.area : '');
    const hid = c => key(c).replace(':', '-');
    const groupsOf = c => c.groups ? c.groups.map(g => c.x.groups.find(q => q.id === g)).filter(Boolean) : c.x.groups;
    const seenOf = (c, g) => { try { return c.detect && c.detect[g.id] ? c.detect[g.id]() || '' : ''; } catch (_) { return ''; } };
    function cur(c, g) {   // 지금 눌려 보일 값
      const o = (over[key(c)] || {})[g.id], seen = seenOf(c, g);
      if (o && o.seen === seen) return { v: o.v, src: 'pick' };
      if (seen) return { v: seen, src: 'view' };
      const r = rec(c.id);
      return { v: (r.g || {})[g.id] || (g.multi ? [] : ''), src: 'saved' };
    }
    const state = c => { const r = rec(c.id); return c.area ? Object.assign({ d: '', c: '' }, (r.areas || {})[c.area]) : r; };
    function cardHTML(c) {
      const x = c.x, s = state(c), gs = groupsOf(c), g0 = gs.filter(g => !g.multi)[0];
      const v0 = g0 ? cur(c, g0).v : '', n0 = g0 && v0 ? (g0.opts.find(o => o[0] === v0) || [])[1] : '';
      const groups = gs.map(g => {
        const cv = cur(c, g), on = o => g.multi ? (Array.isArray(cv.v) && cv.v.includes(o)) : cv.v === o;
        const hint = g.multi ? '여럿 고르기' : cv.src === 'view' ? '지금 보고 있는 안 — 자동' : cv.src === 'pick' ? '직접 고름' : (c.detect && c.detect[g.id] ? '' : '안 고르기');
        return '<div role="group" aria-label="' + esc(g.label) + '"><p class="mp-l">' + esc(g.label) + (hint ? '<small>' + hint + '</small>' : '') + '</p><div class="mp-opts">'
          + g.opts.map(([o, t, rc]) => '<button type="button" class="btn btn-sm ' + (on(o) ? 'btn-primary' : 'btn-fill') + '" aria-pressed="' + on(o) + '" data-g="' + g.id + '" data-pick="' + o + '">' + esc(t) + (rc ? '<span class="mp-reco">권장</span>' : '') + '</button>').join('') + '</div></div>';
      }).join('');
      const doneG = c.area ? s.v : (g0 ? (s.g || {})[g0.id] : '');
      const where = s.from === opt.from ? (opt.fromLabel || '이 화면') : s.from === 'review' ? '검토 화면' : (s.fromLabel || '다른 화면');
      const done = s.d ? '<p class="mp-done is-' + s.d + '" role="status"><b>제출 완료 · ' + DEC[s.d] + '</b>' + (s.d === 'adopt' && g0 && doneG ? ' — ' + esc((g0.opts.find(o => o[0] === doneG) || [])[1] || doneG) : '')
        + (s.at ? ' · ' + hm(s.at) : '') + (s.from ? ' · ' + esc(where) + '에서' : '')
        + '<br>11항목 검토 · MD/JSON 내보내기에 들어갑니다. <a href="' + esc(opt.reviewHref) + '#card-' + x.id + '" target="_blank" rel="noopener">검토 화면에서 보기</a></p>' : '';
      return '<section class="mp-card' + (s.d ? ' is-' + s.d : '') + '" data-k="' + key(c) + '" aria-labelledby="mp-h-' + hid(c) + '">'
        + '<div class="mp-head"><span class="mp-no">' + x.no + '</span><h3 id="mp-h-' + hid(c) + '">' + esc(x.title) + (c.area ? '<span class="mp-area">이 화면: ' + esc(c.areaLabel) + '</span>' : '') + '</h3>' + badge(s.d) + '</div>'
        + '<p class="mp-rec"><b>권장</b> · ' + esc(x.rec) + '</p>' + groups
        + '<div><label class="mp-l" for="mp-c-' + hid(c) + '" style="display:block">코멘트</label><textarea id="mp-c-' + hid(c) + '" data-com rows="3" placeholder="선택 이유 · 수정 요청 · 개선 의견 · 추가 요구사항">' + esc(s.c) + '</textarea></div>'
        + '<div class="mp-acts"><button type="button" class="btn btn-primary" data-act="adopt">' + (g0 ? (n0 ? '「' + esc(n0) + '」 채택하고 제출' : '이 안 채택하고 제출') : '채택하고 제출') + '</button>'
        + '<button type="button" class="btn btn-fill" data-act="hold">보류로 제출</button><button type="button" class="btn btn-fill" data-act="revise">수정 요청으로 제출</button></div>'
        + '<p class="mp-msg" data-msg></p>' + done + '</section>';
    }
    let sig = '';
    const signature = () => cards.map(c => groupsOf(c).map(g => seenOf(c, g)).join(',')).join('|');
    function draw(focusSel) {
      const a = document.activeElement, keepTa = a && el.contains(a) && a.matches('textarea[data-com]') ? [a.id, a.selectionStart, a.selectionEnd, a.value] : null;
      el.innerHTML = '<div class="mp-wrap">' + cards.map(cardHTML).join('') + '</div>';
      sig = signature();
      if (keepTa) { const t = document.getElementById(keepTa[0]); if (t) { t.value = keepTa[3]; t.focus(); t.setSelectionRange(keepTa[1], keepTa[2]); } }
      if (focusSel) { const f = el.querySelector(focusSel); if (f) { if (!f.matches('button,textarea,a')) f.tabIndex = -1; f.focus(); } }
      if (opt.onDraw) opt.onDraw();
    }
    const cardOf = b => cards.find(c => key(c) === b.closest('.mp-card').dataset.k);
    function comWrite(c, v) {
      const s = state(c); if ((s.c || '') === v) return;
      if (c.area) write(c.id, {}, c.area, { c: v }); else write(c.id, { c: v });
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !el.contains(b) || !b.closest('.mp-card')) return;
      const c = cardOf(b), sel = '.mp-card[data-k="' + key(c) + '"]';
      if (b.dataset.pick) {   // 직접 고르기 — 바로 저장(결정은 그대로 · 제출 버튼이 결정)
        const g = c.x.groups.find(q => q.id === b.dataset.g), o = b.dataset.pick;
        const n = g.multi ? (a => a.includes(o) ? a.filter(v => v !== o) : a.concat(o))(cur(c, g).v.slice()) : o;
        write(c.id, { g: { [g.id]: n } }); (over[key(c)] = over[key(c)] || {})[g.id] = { v: n, seen: seenOf(c, g) };
        draw(sel + ' [data-g="' + g.id + '"][data-pick="' + o + '"]'); return;
      }
      const act = b.dataset.act; if (!act) return;
      const gs = groupsOf(c), g0 = gs.filter(g => !g.multi)[0], vals = {};
      gs.forEach(g => { const v = cur(c, g).v; if (g.multi ? v.length : v) vals[g.id] = v; });
      if (act === 'adopt' && g0 && !vals[g0.id]) { const m = el.querySelector(sel + ' [data-msg]'); m.textContent = '먼저 「' + g0.label + '」에서 채택할 안을 고르세요.'; m.style.display = 'block'; el.querySelector(sel + ' [data-pick]').focus(); return; }
      const com = el.querySelector(sel + ' textarea[data-com]').value, at = Date.now(), from = opt.from || 'page';
      const ok = c.area
        ? write(c.id, { d: act, g: vals, at, from, fromLabel: opt.fromLabel }, c.area, { d: act, c: com, at, from, label: c.areaLabel, v: g0 ? vals[g0.id] || '' : '' })
        : write(c.id, { d: act, g: vals, c: com, at, from, fromLabel: opt.fromLabel });
      if (!ok) { const m = el.querySelector(sel + ' [data-msg]'); m.textContent = '이 브라우저가 저장을 막고 있어 제출하지 못했습니다.'; m.style.display = 'block'; return; }
      delete over[key(c)]; draw(sel + ' .mp-done');
    });
    let tT = null;
    el.addEventListener('input', e => { const t = e.target.closest('textarea[data-com]'); if (!t) return; const c = cardOf(t); clearTimeout(tT); tT = setTimeout(() => comWrite(c, t.value), 300); });
    el.addEventListener('focusout', e => { const t = e.target.closest && e.target.closest('textarea[data-com]'); if (t) { clearTimeout(tT); comWrite(cardOf(t), t.value); } });
    addEventListener('storage', e => { if (e.key === KEY) draw(); });
    if (cards.some(c => c.detect)) setInterval(() => { if (signature() !== sig) draw(); }, 500);   // 시안 전환을 따라간다
    draw();
    return { cards, cur, groupsOf, draw };
  }

  window.mluxPanel = function (el, cards, opt) { cssOnce(); return mount(el, cards, Object.assign({ reviewHref: 'decide/' }, opt)); };

  window.mluxDock = function (cards, opt) {
    cssOnce();
    opt = Object.assign({ reviewHref: '' }, opt);
    const pill = document.createElement('button'); pill.type = 'button'; pill.className = 'btn btn-primary mp-pill'; pill.id = 'mpPill'; pill.setAttribute('aria-expanded', 'false'); pill.setAttribute('aria-controls', 'mpDock');
    const dock = document.createElement('aside'); dock.className = 'mp-dock'; dock.id = 'mpDock'; dock.setAttribute('aria-label', '이 화면에서 결정');
    dock.innerHTML = '<div class="mp-dhead"><b>이 화면에서 결정</b><a class="btn btn-fill btn-sm" href="' + esc(opt.reviewHref) + '" target="_blank" rel="noopener">11항목 검토 · 제출</a><button type="button" class="btn btn-fill btn-sm" id="mpClose">닫기</button></div>'
      + '<div class="mp-dbody"><p class="mp-dnote">위 시안을 바꾸면 「지금 보고 있는 안」이 따라 바뀝니다. 채택 · 보류 · 수정 요청을 누르면 이 브라우저에 바로 저장되고 11항목 검토 · MD/JSON 내보내기에 들어갑니다. 외부로 보내지 않습니다.</p><div id="mpBody"></div></div>';
    document.body.appendChild(dock); document.body.appendChild(pill);
    let api = null;
    function label() {
      if (!api) return;
      const c = api.cards[0]; if (!c) return;
      const g0 = api.groupsOf(c).filter(g => !g.multi)[0], v = g0 ? api.cur(c, g0).v : '';
      const n = g0 && v ? (g0.opts.find(o => o[0] === v) || [])[1] : '';
      const done = api.cards.filter(k => { const r = rec(k.id); return k.area ? ((r.areas || {})[k.area] || {}).d : r.d; }).length;
      pill.textContent = '결정하기' + (n ? ' · 지금: ' + n : '') + ' · ' + done + '/' + api.cards.length;
    }
    api = mount(dock.querySelector('#mpBody'), cards, Object.assign({}, opt, { onDraw: () => label() }));
    label();
    const open = v => { dock.classList.toggle('show', v); pill.style.display = v ? 'none' : ''; pill.setAttribute('aria-expanded', String(v)); if (v) { const f = dock.querySelector('#mpClose'); if (f) f.focus(); } else pill.focus(); };
    pill.onclick = () => open(true);
    dock.querySelector('#mpClose').onclick = () => open(false);
    addEventListener('keydown', e => { if (e.key === 'Escape' && dock.classList.contains('show')) open(false); });
    if (/[?&]decide=1\b/.test(location.search)) open(true);
    window.__mluxDock = { open, api };
  };
})();
