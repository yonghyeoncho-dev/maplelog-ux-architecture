// [2026-12-10 UX 검토 · 화면 안 바로 결정 · Claude 1] 사용자 지시 「IA 화면에서 직접 결정 · 이 안 채택하고 제출 · 보류 · 수정 요청 독립 제출 · 즉시 저장 · 11항목 검토와 연결 · MD/JSON 포함」.
//   window.mluxPanel(el, ['ia', 'common'], { from: 'ia', fromLabel: 'IA 화면', reviewHref: 'decide/' })
//   저장 = 검토 화면(decide.js)과 같은 localStorage 키 · 같은 레코드 { d, g, c, t } + at(제출 시각) · from(제출한 화면). 항목별 「더 늦게 고친 쪽이 이김」 합치기도 같다. 외부 전송 0.
(function(){
  'use strict';
  const KEY = 'mlux-review-v1';
  const DEC = { adopt: '채택', hold: '보류', revise: '수정 요청' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = ms => { const d = new Date(ms), p = n => String(n).padStart(2, '0'); return (d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  function read() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 && s.items ? s : null; } catch (_) { return null; } }
  // 한 항목만 고쳐 쓴다 — 저장된 최신 상태를 읽고 그 항목만 바꿔 rev 를 올린다(다른 항목 · 다른 탭 고침은 그대로 남는다)
  function write(id, patch) {
    const cur = read() || { v: 1, rev: 0, items: {}, submittedAt: 0 };
    const prev = cur.items[id] || { d: '', g: {}, c: '', t: 0 };
    cur.items[id] = Object.assign({}, prev, patch, { g: Object.assign({}, prev.g, patch.g || {}), t: Date.now() });
    cur.rev = (cur.rev || 0) + 1;
    try { localStorage.setItem(KEY, JSON.stringify(cur)); return cur.items[id]; } catch (_) { return null; }
  }
  const CSS = '.mp-wrap{display:grid;gap:var(--space-12);grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}'
    + '.mp-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-lg);padding:var(--space-16);display:grid;gap:var(--space-12);align-content:start}'
    + '.mp-card.is-adopt{border-color:var(--color-success)}.mp-card.is-revise{border-color:var(--color-warn)}'
    + '.mp-head{display:flex;align-items:center;gap:var(--space-8);flex-wrap:wrap}.mp-head h3{margin:0;font-size:var(--text-md);flex:1 1 auto}'
    + '.mp-rec{background:var(--accent-light);border-radius:var(--radius);padding:var(--space-8) var(--space-12);line-height:var(--leading-relaxed);margin:0}.mp-rec b{color:var(--accent)}'
    + '.mp-l{font-weight:600;margin:0 0 var(--space-6)}.mp-opts{display:flex;flex-wrap:wrap;gap:var(--space-6)}.mp-opts .btn{min-height:36px}'
    + '.mp-opts .btn[aria-pressed="true"]::before{content:"check";font-family:"Material Icons";font-size:var(--icon-sm);margin-right:var(--space-4);line-height:1}'
    + '.mp-reco{font-size:var(--text-2xs);font-weight:700;color:var(--accent);margin-left:var(--space-4)}.btn-primary .mp-reco{color:inherit}'
    + '.mp-card textarea{width:100%;box-sizing:border-box;min-height:72px;padding:var(--space-8) var(--space-12);border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text);font:inherit;font-size:var(--text-base);line-height:var(--leading-relaxed);resize:vertical}'
    + '.mp-card textarea:focus{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent)}'
    + '.mp-acts{display:flex;flex-wrap:wrap;gap:var(--space-8)}.mp-acts .btn{min-height:44px}'
    + '.mp-done{border-radius:var(--radius);padding:var(--space-8) var(--space-12);line-height:var(--leading-relaxed);margin:0}'
    + '.mp-done.is-adopt{background:var(--color-success-bg);color:var(--color-success)}.mp-done.is-hold{background:var(--surface-alt);color:var(--text)}.mp-done.is-revise{background:var(--color-warn-bg);color:var(--color-warn)}'
    + '.mp-done a{color:inherit}.mp-msg{font-size:var(--text-xs);color:var(--color-warn);margin:0;display:none}'
    + '@media (max-width:768px){.mp-wrap{grid-template-columns:1fr}.mp-card textarea{font-size:16px}.mp-acts .btn{flex:1 1 auto;justify-content:center}}';   /* 16px = KRDS R2-1 iOS 입력 확대 방지 */

  window.mluxPanel = function (el, ids, opt) {
    opt = opt || {};
    const ITEMS = window.UX_ITEMS || [];
    if (!document.getElementById('mpCss')) { const s = document.createElement('style'); s.id = 'mpCss'; s.textContent = CSS; document.head.appendChild(s); }
    const draft = {};   // 아직 제출 안 한 안 고르기(즉시 저장도 한다 — 「선택만 보이고 끝」 아님)
    function rec(id) { const s = read(); return (s && s.items[id]) || { d: '', g: {}, c: '', t: 0 }; }
    function card(x) {
      const r = rec(x.id), g0 = x.groups.filter(g => !g.multi)[0];
      const pickVal = g0 ? (draft[x.id] != null ? draft[x.id] : (r.g || {})[g0.id] || '') : '';
      const pickName = g0 && pickVal ? (g0.opts.find(o => o[0] === pickVal) || [])[1] : '';
      const done = r.d ? '<p class="mp-done is-' + r.d + '" role="status"><b>제출 완료 · ' + DEC[r.d] + '</b>' + (r.d === 'adopt' && g0 && (r.g || {})[g0.id] ? ' — ' + esc((g0.opts.find(o => o[0] === r.g[g0.id]) || [])[1] || '') : '')
        + (r.at ? ' · ' + hm(r.at) : '') + (r.from ? ' · ' + esc(r.from === opt.from ? (opt.fromLabel || r.from) + '에서' : '검토 화면에서') : '')
        + '<br>11항목 검토 · MD/JSON 내보내기에 들어갑니다. <a href="' + esc(opt.reviewHref || 'decide/') + '#card-' + x.id + '" target="_blank" rel="noopener">검토 화면에서 보기</a></p>' : '';
      return '<section class="mp-card' + (r.d ? ' is-' + r.d : '') + '" data-id="' + x.id + '" aria-labelledby="mp-h-' + x.id + '">'
        + '<div class="mp-head"><span class="dc-no" style="width:24px;height:24px;border-radius:50%;background:var(--accent);color:var(--krds-gray-0);display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:var(--text-xs)">' + x.no + '</span>'
        + '<h3 id="mp-h-' + x.id + '">' + esc(x.title) + '</h3>' + (r.d ? '<span class="sh-badge ' + (r.d === 'adopt' ? 'is-done' : r.d === 'revise' ? 'is-est' : 'is-off') + '">' + DEC[r.d] + '</span>' : '<span class="sh-badge is-off">미결정</span>') + '</div>'
        + '<p class="mp-rec"><b>권장</b> · ' + esc(x.rec) + '</p>'
        + (g0 ? '<div role="group" aria-label="' + esc(g0.label) + '"><p class="mp-l">' + esc(g0.label) + ' — 안 고르기</p><div class="mp-opts">'
          + g0.opts.map(([o, t, rc]) => '<button type="button" class="btn btn-sm ' + (pickVal === o ? 'btn-primary' : 'btn-fill') + '" aria-pressed="' + (pickVal === o) + '" data-pick="' + o + '">' + esc(t) + (rc ? '<span class="mp-reco">권장</span>' : '') + '</button>').join('') + '</div></div>' : '')
        + '<div><label class="mp-l" for="mp-c-' + x.id + '" style="display:block">코멘트</label><textarea id="mp-c-' + x.id + '" data-com rows="3" placeholder="선택 이유 · 수정 요청 · 개선 의견 · 추가 요구사항">' + esc(r.c) + '</textarea></div>'
        + '<div class="mp-acts">'
        + '<button type="button" class="btn btn-primary" data-act="adopt"' + '>' + (g0 ? (pickName ? '「' + esc(pickName) + '」 채택하고 제출' : '이 안 채택하고 제출') : '채택하고 제출') + '</button>'
        + '<button type="button" class="btn btn-fill" data-act="hold">보류로 제출</button>'
        + '<button type="button" class="btn btn-fill" data-act="revise">수정 요청으로 제출</button></div>'
        + '<p class="mp-msg" data-msg></p>' + done + '</section>';
    }
    function draw(focusSel) {
      const a = document.activeElement, keepTa = a && a.matches && a.matches('textarea[data-com]') ? [a.id, a.selectionStart, a.selectionEnd, a.value] : null;
      el.innerHTML = '<div class="mp-wrap">' + ids.map(id => ITEMS.find(x => x.id === id)).filter(Boolean).map(card).join('') + '</div>';
      if (keepTa) { const t = document.getElementById(keepTa[0]); if (t) { t.value = keepTa[3]; t.focus(); t.setSelectionRange(keepTa[1], keepTa[2]); } }
      if (focusSel) { const f = el.querySelector(focusSel); if (f) f.focus(); }
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const c = b.closest('.mp-card'), id = c.dataset.id, x = ITEMS.find(i => i.id === id), g0 = x.groups.filter(g => !g.multi)[0];
      const com = c.querySelector('textarea[data-com]').value;
      if (b.dataset.pick) {           // 안 고르기 — 바로 저장(결정은 그대로 · 제출 버튼으로 결정)
        draft[id] = b.dataset.pick; write(id, { g: { [g0.id]: b.dataset.pick } }); draw('.mp-card[data-id="' + id + '"] [data-pick="' + b.dataset.pick + '"]'); return;
      }
      const act = b.dataset.act; if (!act) return;
      const pick = g0 ? (draft[id] != null ? draft[id] : (rec(id).g || {})[g0.id]) : null;
      if (act === 'adopt' && g0 && !pick) { const m = c.querySelector('[data-msg]'); m.textContent = '먼저 「' + g0.label + '」에서 채택할 안을 고르세요.'; m.style.display = 'block'; c.querySelector('[data-pick]').focus(); return; }
      const patch = { d: act, c: com, at: Date.now(), from: opt.from || 'page' };
      if (g0 && pick) patch.g = { [g0.id]: pick };
      if (!write(id, patch)) { const m = c.querySelector('[data-msg]'); m.textContent = '이 브라우저가 저장을 막고 있어 제출하지 못했습니다.'; m.style.display = 'block'; return; }
      delete draft[id]; draw('.mp-card[data-id="' + id + '"] .mp-done');
      const d = el.querySelector('.mp-card[data-id="' + id + '"] .mp-done'); if (d) { d.tabIndex = -1; d.focus(); }
    });
    let tT = null;
    el.addEventListener('input', e => {
      const t = e.target.closest('textarea[data-com]'); if (!t) return;
      const id = t.closest('.mp-card').dataset.id;
      clearTimeout(tT); tT = setTimeout(() => { if (rec(id).c !== t.value) write(id, { c: t.value }); }, 300);
    });
    el.addEventListener('focusout', e => { const t = e.target.closest && e.target.closest('textarea[data-com]'); if (t) { clearTimeout(tT); const id = t.closest('.mp-card').dataset.id; if (rec(id).c !== t.value) write(id, { c: t.value }); } });
    addEventListener('storage', e => { if (e.key === KEY) draw(); });   // 검토 화면 · 다른 탭에서 바꾸면 바로 보인다
    draw();
  };
})();
