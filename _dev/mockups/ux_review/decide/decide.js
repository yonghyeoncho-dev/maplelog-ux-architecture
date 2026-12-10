// [2026-12-10 UX 검토 · 의사결정 · Claude 1] 채택 · 보류 · 수정 요청 + 복수 시안 고르기 + 코멘트 — localStorage 자동 저장 · 탭 사이 덮어쓰기 막기 · 초기화(되돌리기) · 요약 · MD 복사 · MD · JSON 내려받기.
//   외부 전송 0. 상태 = { v, rev, items:{ id:{ d, g:{grp:val|[vals]}, c, t } }, submittedAt }.
(function(){
  'use strict';
  const KEY = 'mlux-review-v1', BACKUP = KEY + '-before-reset', THEME = 'mlux-theme';
  const ITEMS = window.UX_ITEMS, N = ITEMS.length;
  const DEC = { adopt: '채택', hold: '보류', revise: '수정 요청' };
  const FROM = { ia: 'IA 화면', review: '검토 화면' };
  const fromName = s => s.fromLabel || FROM[s.from] || s.from || '검토 화면';
  // 화면별 결정(9 · 10번처럼 한 항목이 여러 시안 화면에 걸칠 때 — panel.js 의 areas)
  const areasOf = (x, s) => Object.entries((s && s.areas) || {}).map(([k, a]) => { const o = x.groups.map(g => g.opts.find(p => p[0] === a.v)).find(Boolean);
    return { area: k, label: a.label || k, decision: a.d || '', decisionLabel: a.d ? DEC[a.d] : '미결정', variant: o ? o[1] : (a.v || ''), comment: a.c || '', decidedAt: a.at ? new Date(a.at).toISOString() : null, decidedIn: a.d ? fromName(a) : null }; });
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const now = () => Date.now();
  const fmt = ms => { const d = new Date(ms), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const blank = () => ({ v: 1, rev: 0, items: {}, submittedAt: 0 });

  // ── 저장소
  let canStore = true;
  try { localStorage.setItem(KEY + '-probe', '1'); localStorage.removeItem(KEY + '-probe'); } catch (_) { canStore = false; }
  function read() {
    if (!canStore) return null;
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 && s.items ? s : null; } catch (_) { return null; }
  }
  let st = read() || blank();
  const it = id => st.items[id] || (st.items[id] = { d: '', g: {}, c: '', t: 0 });
  const empty = x => !x || (!x.d && !x.c && !Object.keys(x.g || {}).some(k => Array.isArray(x.g[k]) ? x.g[k].length : x.g[k]));

  // 다른 탭이 먼저 쓴 내용을 항목별로 합친다 — 더 늦게 고친 쪽이 이긴다. keep = 지금 이 탭이 고치는 항목(내 것 유지).
  function merge(other, keep) {
    if (!other) return [];
    const changed = [];
    for (const id of Object.keys(other.items)) {
      if (id === keep) continue;
      const mine = st.items[id], theirs = other.items[id];
      if (!mine || (theirs.t || 0) > (mine.t || 0)) { st.items[id] = theirs; changed.push(id); }
    }
    if ((other.submittedAt || 0) > (st.submittedAt || 0)) st.submittedAt = other.submittedAt;
    return changed;
  }
  let saveT = 0;
  function save(id) {
    if (!canStore) { stamp(); return; }
    const cur = read();
    if (cur && cur.rev !== st.rev) {            // 그 사이 다른 탭이 썼다 — 덮어쓰지 않고 합친다
      const ch = merge(cur, id);
      if (ch.length) { ch.forEach(renderCard); toast('다른 탭에서 바꾼 ' + ch.length + '개 항목을 합쳤습니다'); }
    }
    st.rev = (cur ? cur.rev : st.rev) + 1;
    try { localStorage.setItem(KEY, JSON.stringify(st)); saveT = now(); } catch (_) { canStore = false; $('dcNoStore').style.display = 'block'; }
    stamp();
  }
  addEventListener('storage', e => {
    if (e.key !== KEY) return;
    const cur = read();
    if (!cur) { st = blank(); renderAll(); toast('다른 탭에서 검토 내용을 초기화했습니다'); return; }
    const a = document.activeElement, keep = a && a.dataset && a.dataset.id ? a.dataset.id : null;
    const ch = merge(cur, keep);
    st.rev = cur.rev;
    if (ch.length) { ch.forEach(renderCard); toast('다른 탭에서 바꾼 ' + ch.length + '개 항목을 불러왔습니다'); }
    stamp();
  });
  function stamp() {
    const done = ITEMS.filter(x => (st.items[x.id] || {}).d).length;
    const cnt = k => ITEMS.filter(x => (st.items[x.id] || {}).d === k).length;
    $('dcProg').textContent = done + ' / ' + N;
    $('dcBar').setAttribute('aria-valuenow', done);
    $('dcBar').firstElementChild.style.width = (done / N * 100) + '%';
    $('dcSum').innerHTML = '<b>검토 ' + done + ' / ' + N + '</b> · 채택 ' + cnt('adopt') + ' · 보류 ' + cnt('hold') + ' · 수정 요청 ' + cnt('revise') + ' · 미검토 ' + (N - done)
      + (st.submittedAt ? '<br>최종 제출 ' + fmt(st.submittedAt) + (ITEMS.some(x => ((st.items[x.id] || {}).t || 0) > st.submittedAt) ? ' · 그 뒤 고친 내용 있음(다시 제출)' : '') : '');
    $('dcSaved').textContent = canStore ? (saveT ? '자동 저장됨 ' + fmt(saveT).slice(11) + ' · 이 브라우저에만' : '이 브라우저에만 저장') : '저장 안 됨(브라우저가 막음)';
  }

  // ── 카드
  function cardHTML(x) {
    const s = st.items[x.id] || { d: '', g: {}, c: '' };
    const badge = (s.d && s.from && s.from !== 'review' ? '<span class="dc-saved">' + esc(fromName(s)) + '에서 제출 ' + (s.at ? fmt(s.at).slice(5) : '') + '</span>' : '')
      + (s.d ? '<span class="sh-badge ' + (s.d === 'adopt' ? 'is-done' : s.d === 'revise' ? 'is-est' : 'is-off') + '">' + DEC[s.d] + '</span>' : '<span class="sh-badge is-off">미검토</span>');
    const links = x.links.map(([t, h]) => '<a class="btn-link" href="../../' + h + '" target="_blank" rel="noopener">' + esc(t) + '<span class="material-icons" aria-hidden="true">open_in_new</span></a>').join('');
    const groups = x.groups.map(g => {
      const v = s.g[g.id];
      const on = o => g.multi ? (Array.isArray(v) && v.includes(o)) : v === o;
      return '<div role="group" aria-label="' + esc(g.label) + '"><p class="dc-grp-l">' + esc(g.label) + '</p><div class="dc-opts">'
        + g.opts.map(([o, t, r]) => '<button type="button" class="btn btn-sm ' + (on(o) ? 'btn-primary' : 'btn-fill') + '" aria-pressed="' + on(o) + '" data-id="' + x.id + '" data-g="' + g.id + '" data-o="' + o + '">'
          + esc(t) + (r ? '<span class="dc-reco">권장</span>' : '') + '</button>').join('') + '</div></div>';
    }).join('');
    return '<div class="dc-head"><span class="dc-no">' + x.no + '</span><h2 id="h-' + x.id + '">' + esc(x.title) + '</h2>' + (x.partial ? '<span class="sh-badge is-est">일부 미완성</span>' : '') + badge + '</div>'
      + '<div class="dc-body' + (x.img ? '' : ' no-img') + '">'
      + (x.img ? '<a class="dc-thumb" href="../../' + (x.links[0] || [])[1] + '" target="_blank" rel="noopener" aria-label="' + esc(x.title) + ' 시안 열기"><img src="img/' + x.img + '.jpg" alt="" loading="lazy" width="640" height="400"></a>' : '')
      + '<div class="dc-txt"><dl><dt>지금과 차이</dt><dd>' + esc(x.diff) + '</dd><dt>장점</dt><dd>' + esc(x.pros) + '</dd><dt>단점</dt><dd>' + esc(x.cons) + '</dd></dl>'
      + '<div class="dc-rec"><b>권장</b> · ' + esc(x.rec) + '</div>' + (x.note ? '<p class="dc-note">' + esc(x.note) + '</p>' : '')
      + (links ? '<div class="dc-links">' + links + '</div>' : '') + '</div></div>'
      + '<div class="dc-pick">' + (areasOf(x, s).length ? '<div><p class="dc-grp-l">화면별 결정</p><ul style="margin:0;padding-left:var(--space-16);line-height:var(--leading-relaxed)">' + areasOf(x, s).map(a => '<li><b>' + esc(a.label) + '</b> — ' + a.decisionLabel + (a.variant ? ' · ' + esc(a.variant) : '') + (a.comment ? '<br><span class="dc-muted">' + esc(a.comment) + '</span>' : '') + '</li>').join('') + '</ul></div>' : '') + groups
      + '<div role="group" aria-label="결정"><p class="dc-grp-l">결정</p><div class="dc-dec">'
      + Object.entries(DEC).map(([k, t]) => '<button type="button" class="btn btn-fill" aria-pressed="' + (s.d === k) + '" data-id="' + x.id + '" data-d="' + k + '">' + t + '</button>').join('') + '</div></div>'
      + '<div class="dc-com"><label for="c-' + x.id + '">코멘트</label><textarea id="c-' + x.id + '" data-id="' + x.id + '" rows="3" placeholder="선택 이유 · 수정 요청 · 개선 의견 · 추가 요구사항">' + esc(s.c) + '</textarea></div></div>';
  }
  function renderCard(id) {
    const x = ITEMS.find(i => i.id === id), el = $('card-' + id); if (!x || !el) return;
    const ta = el.querySelector('textarea'), focused = ta && document.activeElement === ta, sel = focused ? [ta.selectionStart, ta.selectionEnd] : null;
    el.innerHTML = cardHTML(x);
    const d = (st.items[id] || {}).d;
    el.className = 'dc-card' + (d ? ' is-' + d : '');
    if (focused) { const t = el.querySelector('textarea'); t.focus(); t.setSelectionRange(sel[0], sel[1]); }
  }
  function renderAll() {
    $('dcList').innerHTML = ITEMS.map(x => '<section class="dc-card" id="card-' + x.id + '" aria-labelledby="h-' + x.id + '"></section>').join('');
    ITEMS.forEach(x => renderCard(x.id));
    stamp();
  }
  $('dcList').addEventListener('click', e => {
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const x = ITEMS.find(i => i.id === b.dataset.id), s = it(x.id);
    if (b.dataset.d) { s.d = s.d === b.dataset.d ? '' : b.dataset.d; s.at = s.d ? now() : 0; s.from = s.d ? 'review' : ''; }   // 한 번 더 누르면 풀린다
    else {
      const g = x.groups.find(q => q.id === b.dataset.g), o = b.dataset.o;
      if (g.multi) { const a = Array.isArray(s.g[g.id]) ? s.g[g.id] : []; s.g[g.id] = a.includes(o) ? a.filter(v => v !== o) : a.concat(o); }
      else s.g[g.id] = s.g[g.id] === o ? '' : o;
    }
    s.t = now();
    save(x.id); renderCard(x.id);
    const again = document.querySelector('#card-' + x.id + ' button[data-id="' + x.id + '"]' + (b.dataset.d ? '[data-d="' + b.dataset.d + '"]' : '[data-g="' + b.dataset.g + '"][data-o="' + b.dataset.o + '"]'));
    if (again) again.focus();
  });
  let typeT = null;
  $('dcList').addEventListener('input', e => {
    const ta = e.target.closest('textarea[data-id]'); if (!ta) return;
    const s = it(ta.dataset.id); s.c = ta.value; s.t = now();
    clearTimeout(typeT); typeT = setTimeout(() => save(ta.dataset.id), 300);
  });
  $('dcList').addEventListener('focusout', e => { if (e.target.matches('textarea[data-id]')) { clearTimeout(typeT); save(e.target.dataset.id); } });
  addEventListener('pagehide', () => { if (typeT) { clearTimeout(typeT); save(null); } });

  // ── 토스트
  let toastT = 0;
  function toast(t, btn, fn) {
    $('dcToastT').textContent = t;
    const b = $('dcToastB'); b.hidden = !btn; if (btn) { b.textContent = btn; b.onclick = () => { fn(); $('dcToast').classList.remove('show'); }; }
    $('dcToast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('dcToast').classList.remove('show'), btn ? 8000 : 3500);
  }

  // ── 모달
  function openM(id) { $(id).classList.add('show'); $(id).setAttribute('aria-hidden', 'false'); const f = $(id).querySelector('button'); if (f) f.focus(); }
  function closeM(id) { $(id).classList.remove('show'); $(id).setAttribute('aria-hidden', 'true'); }
  document.querySelectorAll('.modal-overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) closeM(o.id); }));
  addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.show').forEach(o => closeM(o.id)); });

  // ── 초기화(직전 상태 보관 → 되돌리기)
  $('dcReset').onclick = () => openM('dcResetModal');
  $('dcResetGo').onclick = () => {
    const prev = JSON.stringify(st);
    try { localStorage.setItem(BACKUP, prev); } catch (_) {}
    const rev = st.rev; st = blank(); st.rev = rev; save(null);
    closeM('dcResetModal'); renderAll();
    toast('검토 내용을 지웠습니다', '되돌리기', () => { const p = JSON.parse(prev); p.rev = st.rev; st = p; save(null); renderAll(); toast('지우기 전으로 되돌렸습니다'); });
  };

  // ── 요약 · 내보내기
  function chosen(x) {
    const s = st.items[x.id] || { g: {} };
    return x.groups.map(g => {
      const v = s.g[g.id], lab = o => { const f = g.opts.find(p => p[0] === o); return f ? f[1] + (f[2] ? '(권장)' : '') : o; };
      const val = g.multi ? (Array.isArray(v) && v.length ? v.map(lab).join(', ') : '') : (v ? lab(v) : '');
      return { group: g.label, value: val };
    });
  }
  function model() {
    const rows = ITEMS.map(x => { const s = st.items[x.id] || {}; return { no: x.no, id: x.id, title: x.title, decision: s.d || '', decisionLabel: s.d ? DEC[s.d] : '미검토', decidedAt: s.d && s.at ? new Date(s.at).toISOString() : null, decidedIn: s.d ? fromName(s) : null, areas: areasOf(x, s), choices: chosen(x), recommended: x.rec, comment: s.c || '', updatedAt: s.t ? new Date(s.t).toISOString() : null }; });
    const by = k => rows.filter(r => r.decision === k);
    return { rows, adopt: by('adopt'), hold: by('hold'), revise: by('revise'), todo: rows.filter(r => !r.decision), done: rows.filter(r => r.decision).length };
  }
  const chTxt = r => r.choices.filter(c => c.value).map(c => c.group + ' = ' + c.value).join(' · ');
  function md() {
    const m = model(), L = [];
    L.push('# MAPLELOG UX 검토 결과', '');
    L.push('- 만든 시각: ' + fmt(now()) + (st.submittedAt ? ' · 최종 제출: ' + fmt(st.submittedAt) : ''));
    L.push('- 진행: ' + m.done + ' / ' + N + ' · 채택 ' + m.adopt.length + ' · 보류 ' + m.hold.length + ' · 수정 요청 ' + m.revise.length + ' · 미검토 ' + m.todo.length);
    L.push('- 출처: https://yonghyeoncho-dev.github.io/maplelog-ux-architecture/ (이 브라우저에 저장된 검토 내용)', '');
    L.push('## 항목별 결과', '', '| # | 항목 | 결정 | 고른 안 |', '|---|---|---|---|');
    m.rows.forEach(r => L.push('| ' + r.no + ' | ' + r.title + ' | ' + r.decisionLabel + (r.decidedIn && r.decidedIn !== '검토 화면' ? ' (' + r.decidedIn + '에서 제출' + (r.decidedAt ? ' ' + fmt(Date.parse(r.decidedAt)).slice(5) : '') + ')' : '') + ' | ' + (chTxt(r) || '—').replace(/\|/g, '/') + ' |'));
    const ar = m.rows.filter(r => r.areas.length);
    if (ar.length) { L.push('', '## 화면별 결정', ''); ar.forEach(r => r.areas.forEach(a => L.push('- ' + r.no + '. ' + r.title + ' › ' + a.label + ': ' + a.decisionLabel + (a.variant ? ' — ' + a.variant : '') + (a.decidedAt ? ' (' + a.decidedIn + ' ' + fmt(Date.parse(a.decidedAt)).slice(5) + ')' : '')))); }
    L.push('', '## 채택한 시안', '');
    (m.adopt.length ? m.adopt : [null]).forEach(r => L.push(r ? '- ' + r.no + '. ' + r.title + (chTxt(r) ? ' — ' + chTxt(r) : '') : '- 없음'));
    L.push('', '## 보류한 항목', '');
    (m.hold.length ? m.hold : [null]).forEach(r => L.push(r ? '- ' + r.no + '. ' + r.title + (chTxt(r) ? ' — ' + chTxt(r) : '') : '- 없음'));
    L.push('', '## 수정 요청', '');
    (m.revise.length ? m.revise : [null]).forEach(r => L.push(r ? '- ' + r.no + '. ' + r.title + (chTxt(r) ? ' — ' + chTxt(r) : '') + (r.comment ? '\n  - 요청: ' + r.comment.replace(/\n/g, '\n    ') : '') : '- 없음'));
    if (m.todo.length) { L.push('', '## 미검토', ''); m.todo.forEach(r => L.push('- ' + r.no + '. ' + r.title)); }
    L.push('', '## 코멘트 전체', '');
    const withC = m.rows.filter(r => r.comment.trim() || r.areas.some(a => a.comment.trim()));
    if (!withC.length) L.push('- 없음');
    withC.forEach(r => { L.push('### ' + r.no + '. ' + r.title + ' (' + r.decisionLabel + ')', ''); if (r.comment.trim()) { r.comment.split('\n').forEach(l => L.push('> ' + l)); L.push(''); }
      r.areas.filter(a => a.comment.trim()).forEach(a => { L.push('- 화면 「' + a.label + '」 (' + a.decisionLabel + ')', ''); a.comment.split('\n').forEach(l => L.push('> ' + l)); L.push(''); }); });
    return L.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
  }
  function json() {
    const m = model();
    return JSON.stringify({ site: 'MAPLELOG UX Architecture', url: 'https://yonghyeoncho-dev.github.io/maplelog-ux-architecture/', exportedAt: new Date().toISOString(),
      submittedAt: st.submittedAt ? new Date(st.submittedAt).toISOString() : null, progress: { reviewed: m.done, total: N, adopt: m.adopt.length, hold: m.hold.length, revise: m.revise.length, todo: m.todo.length },
      items: m.rows }, null, 2) + '\n';
  }
  function sumHTML() {
    const m = model();
    const line = r => '<li><b>' + r.no + '. ' + esc(r.title) + '</b>' + (chTxt(r) ? ' — ' + esc(chTxt(r)) : '') + ' <button type="button" class="btn-link" data-edit="' + r.id + '">수정</button></li>';
    const list = (a, none) => a.length ? '<ul>' + a.map(line).join('') + '</ul>' : '<p class="dc-muted" style="margin:0">' + none + '</p>';
    const withC = m.rows.filter(r => r.comment.trim() || r.areas.some(a => a.comment.trim()));
    const areaC = r => r.areas.filter(a => a.comment.trim() || a.decision).map(a => '<div class="dc-muted">화면 「' + esc(a.label) + '」 · ' + a.decisionLabel + (a.variant ? ' · ' + esc(a.variant) : '') + '</div>' + (a.comment.trim() ? '<div class="dc-quote">' + esc(a.comment) + '</div>' : '')).join('');
    return '<p class="dc-muted" style="margin:0 0 var(--space-8)">검토 ' + m.done + ' / ' + N + ' · 채택 ' + m.adopt.length + ' · 보류 ' + m.hold.length + ' · 수정 요청 ' + m.revise.length + ' · 미검토 ' + m.todo.length + '</p>'
      + (m.todo.length ? '<p class="dc-warn" style="display:block;margin:0 0 var(--space-8)">아직 고르지 않은 항목이 ' + m.todo.length + '개 있습니다. 그대로 제출해도 되고, 「수정」을 눌러 돌아가 고를 수 있습니다.</p>' : '')
      + '<h3>항목별 결과</h3><table><thead><tr><th>#</th><th>항목</th><th>결정</th><th>고른 안</th><th></th></tr></thead><tbody>'
      + m.rows.map(r => '<tr><td>' + r.no + '</td><td>' + esc(r.title) + '</td><td>' + (r.decision ? '<span class="sh-badge ' + (r.decision === 'adopt' ? 'is-done' : r.decision === 'revise' ? 'is-est' : 'is-off') + '">' + r.decisionLabel + '</span>' : '<span class="dc-muted">미검토</span>') + '</td><td>' + esc(chTxt(r) || '—') + '</td><td><button type="button" class="btn-link" data-edit="' + r.id + '">수정</button></td></tr>').join('')
      + '</tbody></table>'
      + '<h3>채택한 시안</h3>' + list(m.adopt, '없음') + '<h3>보류한 항목</h3>' + list(m.hold, '없음') + '<h3>수정 요청</h3>' + list(m.revise, '없음')
      + '<h3>작성한 코멘트</h3>' + (withC.length ? withC.map(r => '<div><b>' + r.no + '. ' + esc(r.title) + '</b> <span class="dc-muted">(' + r.decisionLabel + ')</span> <button type="button" class="btn-link" data-edit="' + r.id + '">수정</button>' + (r.comment.trim() ? '<div class="dc-quote">' + esc(r.comment) + '</div>' : '') + areaC(r) + '</div>').join('') : '<p class="dc-muted" style="margin:0">없음</p>');
  }
  let step = 1;
  function drawSum() {
    $('dcSumTitle').textContent = step === 1 ? '검토 결과 요약' : '최종 제출 — 결과 전달';
    $('dcSumBody').innerHTML = (step === 2 ? '<p class="dc-done">' + fmt(st.submittedAt) + ' 최종 제출로 표시했습니다. 이 사이트는 서버가 없어 <b>결과를 어디로도 보내지 않습니다.</b> 아래에서 Markdown 을 복사하거나 파일로 내려받아 전달해 주세요.</p>' : '') + sumHTML();
    $('dcSumBtns').innerHTML = step === 1
      ? '<button type="button" class="btn btn-fill" data-close>닫고 계속 수정</button><button type="button" class="btn btn-primary" id="dcFinal">최종 제출</button>'
      : '<button type="button" class="btn btn-fill" id="dcBack">다시 수정</button><button type="button" class="btn btn-fill" id="dcMdCopy">Markdown 복사</button><button type="button" class="btn btn-fill" id="dcMdDl">MD 파일 다운로드</button><button type="button" class="btn btn-primary" id="dcJsonDl">JSON 다운로드</button>';
  }
  $('dcSubmit').onclick = () => { step = 1; drawSum(); openM('dcSumModal'); };
  function dl(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
    const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} t.remove(); return ok;
  }
  const stampName = () => fmt(st.submittedAt || now()).replace(/[-: ]/g, '').slice(0, 12);
  $('dcSumModal').addEventListener('click', async e => {
    const ed = e.target.closest('[data-edit]');
    if (ed) { closeM('dcSumModal'); const c = $('card-' + ed.dataset.edit); c.scrollIntoView({ block: 'start' }); const t = c.querySelector('textarea'); if (t) t.focus({ preventScroll: true }); return; }
    const id = e.target.closest('button') && e.target.closest('button').id;
    if (id === 'dcFinal') { st.submittedAt = now(); save(null); step = 2; drawSum(); $('dcSumModal').querySelector('.modal').scrollTop = 0; }
    else if (id === 'dcBack') { step = 1; drawSum(); }
    else if (id === 'dcMdCopy') toast(await copy(md()) ? 'Markdown 을 복사했습니다' : '복사하지 못했습니다 — MD 파일 다운로드를 쓰세요');
    else if (id === 'dcMdDl') { dl('maplelog-ux-review-' + stampName() + '.md', md(), 'text/markdown;charset=utf-8'); toast('MD 파일을 내려받았습니다'); }
    else if (id === 'dcJsonDl') { dl('maplelog-ux-review-' + stampName() + '.json', json(), 'application/json;charset=utf-8'); toast('JSON 파일을 내려받았습니다'); }
  });

  // ── 테마
  const q = new URLSearchParams(location.search);
  let theme = q.get('theme') || (canStore && localStorage.getItem(THEME)) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const applyTheme = () => { document.documentElement.dataset.theme = theme; };
  applyTheme();
  $('dcTheme').onclick = () => { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); try { localStorage.setItem(THEME, theme); } catch (_) {} };

  if (!canStore) $('dcNoStore').style.display = 'block';
  window.__mluxDecide = { md, json, state: () => st };   // 점검용(읽기만)
  renderAll();
})();
