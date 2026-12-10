// 목업(제품 코드 아님) — 내 캐릭터 P1 · P3 · P4 를 【실제 화면】(가짜 firebase · c3_review/app.html?mc=new) 위에 얹는다. mc=now 는 지금 그대로(이 파일을 싣지 않음).
//   2026-12-10 · Claude 3 · 사용자 답 「P1~P4 한 연계 과제 — P1 · P3 · P4 실제 화면 목업 · P4 = 공통 검색 부품 · 기존 데이터 구조 · 서버 변경 · 추가 읽기 0」.
//   ★ 데이터 · 판정은 앱 것 그대로 — 캐릭터 = window._myCharsData · 내 보스 = _bossTimers · _bossOrder · _bossDaily(키 「보스|이름」 · TB_SEP) · 아이템 = ITEM_DB · ITEM_HIDDEN · _itemSearchRank(강화 시뮬 판 거르기)
//   ★ 구현 안(이 목업이 흉내 내는 것):
//     P1 공용 함수 하나 _mcPickList() + _mcPickLabel(c) — 차례 = 내 캐릭터 화면(대표 계정 묶음 → 대표 → order → 나머지 계정 ACCOUNT_ORDER) · 글 = 「이름 · 직업 · Lv.N」(레벨 모르면 「Lv ?」)
//        쓰는 곳 넷: 공대 신청(openApplyModal) · 공대 만들기(_rCharInit) · 내 보스 캐릭터 칸(_tbCharsRegistered · _tbChRender) · 세팅 시뮬 고르기(charset.js myChars · headHTML · emptyHTML)
//        select 값(배열 번호 · cid)은 그대로 — 차례와 글만 바뀐다(저장 모양 0)
//     P3 mcFormSave 안 — 이름이 바뀌고 옛 이름 줄(「보스|옛이름」)이 있으면 확인창 한 번: 「옮기고 저장」 = 그 줄 키를 새 이름으로(users 문서 한 번 쓰기 — 캐릭터 저장과 같은 쓰기에 묶음) · 「이름만 저장」 = 줄은 옛 이름에 남음
//        새 이름 줄이 이미 있는 보스는 옮기지 않는다(덮어쓰기 0 · 확인창에 적음) · × · Esc · 빈 공간 = 폼으로 돌아감(저장 0 · 공통 층이 show 만 뗀다)
//     P4 세팅 시뮬 장비 찾기 칸 = 검색칸 §3-22(.search-field · 칸 안 돋보기 · 지우기) · 라벨은 aria-label 로 · 결과 줄은 지금 그대로(그림 · 이름 · Lv · 한 줄 능력치 · 바꾸면 차이)
//        「전체 보기」 = 강화 시뮬 검색 판(#itemSearchOv · .iov-*) 모양 그대로 — 그 칸 부위 아이템만 · 고르면 세팅 시뮬의 「고르기」(data-cs-act=pick)를 그대로 부른다
(function(){
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chars = () => (window._myCharsData || []).filter(Boolean);

  // ── P1 · 공용 차례 · 글 ──
  window._mcPickList = function(){
    const all = chars().map((d, idx) => ({ d, idx })).filter(x => x.d.name && !x.d.demo);
    const rep = all.find(x => x.idx === 0);
    const repAcc = (rep && rep.d.account) || ACCOUNT_ORDER.find(a => all.some(x => x.d.account === a));
    const order = repAcc ? [repAcc, ...ACCOUNT_ORDER.filter(a => a !== repAcc)] : ACCOUNT_ORDER.slice();
    const out = [];
    for(const acc of order){
      const g = all.filter(x => x.d.account === acc);
      g.sort((a, b) => { if(a.idx === 0) return -1; if(b.idx === 0) return 1; return (a.d.order ?? a.idx) - (b.d.order ?? b.idx); });
      out.push(...g);
    }
    out.push(...all.filter(x => !x.d.account));
    return out;
  };
  const lv = d => Number(d.level) > 0 ? 'Lv.' + Number(d.level) : 'Lv ?';
  window._mcPickLabel = d => (d.name || '(이름 없음)') + ' · ' + (d.cls || '직업 미정') + ' · ' + lv(d);
  const rank = () => { const m = new Map(); _mcPickList().forEach((x, i) => m.set(x.idx, i)); return m; };

  // 숫자 값(배열 번호) select 를 공용 차례 · 글로 — 숫자 아닌 칸(직접 입력 · 구분선)은 끝에 그대로
  function reorderIdxSelect(sel){
    if(!sel) return;
    const r = rank(), cur = sel.value;
    const opts = [...sel.options], num = opts.filter(o => /^\d+$/.test(o.value)), rest = opts.filter(o => !/^\d+$/.test(o.value));
    num.forEach(o => { const d = chars()[+o.value]; if(d) o.textContent = _mcPickLabel(d); });
    num.sort((a, b) => (r.get(+a.value) ?? 99) - (r.get(+b.value) ?? 99));
    [...num, ...rest].forEach(o => sel.appendChild(o));
    sel.value = cur;
  }
  // ① 공대 신청
  const _openApply = window.openApplyModal;
  window.openApplyModal = function(){ const out = _openApply.apply(this, arguments); reorderIdxSelect(document.getElementById('applyCharSelect')); return out; };
  // ② 공대 만들기
  const _rInit = window._rCharInit;
  window._rCharInit = async function(){ const out = await _rInit.apply(this, arguments); reorderIdxSelect(document.getElementById('rCharSelect')); return out; };
  // ③ 내 보스 캐릭터 칸 — 등록분 차례 · 보조 글 「직업 · Lv.N | Lv ?」
  window._tbCharsRegistered = () => _mcPickList().map(x => ({ name: String(x.d.name).trim(), cls: x.d.cls || '', level: x.d.level || 0, photo: x.d.photo || '', reg: true }));
  const _tbRender = window._tbChRender;
  window._tbChRender = function(){
    _tbRender.apply(this, arguments);
    if(!_tbChBox) return;
    _tbChBox.querySelectorAll('.st-ac-row[data-i]').forEach(row => {
      const c = _tbChHits[+row.dataset.i]; if(!c || !c.reg) return;
      let m = row.querySelector('.meta'); if(!m){ m = document.createElement('span'); m.className = 'meta'; row.appendChild(m); }
      m.textContent = (c.cls || '직업 미정') + ' · ' + (Number(c.level) > 0 ? 'Lv.' + c.level : 'Lv ?');
    });
  };
  // ④ 세팅 시뮬 고르기 — 「내 캐릭터에서 가져오기」 두 곳(머리 · 빈 화면). 값 = cid 또는 'i'+배열 번호(charset.js myChars 의 key)
  function fixCharset(root){
    const r = rank(), byKey = new Map(chars().map((d, i) => [d.cid || ('i' + i), i]));
    root.querySelectorAll('select[data-cs-act="pickChar"] optgroup, select[data-cs-act="importMy"]').forEach(box => {
      if(box.dataset.p1) return; box.dataset.p1 = '1';
      const opts = [...box.querySelectorAll('option')].filter(o => o.value && o.value !== '__new');
      const key = o => o.value.replace(/^my:/, '');
      opts.forEach(o => { const i = byKey.get(key(o)); if(i != null) o.textContent = _mcPickLabel(chars()[i]); });
      opts.sort((a, b) => (r.get(byKey.get(key(a))) ?? 99) - (r.get(byKey.get(key(b))) ?? 99)).forEach(o => box.appendChild(o));
    });
    // 머리 고르기(.cs-my)는 글이 길어진 만큼 넓어진다 — 375 에서 옆 세팅 고르기가 화면 밖으로 밀렸다(실측 415px). 구현 때 CSS 두 줄: 폰에서 .cs-head-meta { min-width: 0; max-width: 100% } · .cs-head-meta .cs-my { flex: 1 1 0; min-width: 0 }
    const my = root.querySelector('.cs-head-meta select.cs-my');
    if(my && matchMedia('(max-width:768px)').matches){ my.style.flex = '1 1 0'; my.style.minWidth = '0'; my.parentElement.style.minWidth = '0'; my.parentElement.style.maxWidth = '100%'; }
  }

  // ── P3 · 이름 바꾸면 내 보스 줄 옮기기 ──
  const rowsOf = name => {
    const keys = new Set([...Object.keys(_bossTimers || {}), ...Object.keys(_bossDaily || {}), ...(_bossOrder || [])]);
    return [...keys].filter(k => _tbParseKey(k).char === name);
  };
  function moveRows(oldN, newN){
    const moved = [], kept = [];
    rowsOf(oldN).forEach(k => {
      const boss = _tbParseKey(k).boss, nk = boss + TB_SEP + newN;
      if(nk in (_bossTimers || {}) || nk in (_bossDaily || {}) || (_bossOrder || []).includes(nk)){ kept.push(boss); return; }
      if(k in _bossTimers){ _bossTimers[nk] = _bossTimers[k]; delete _bossTimers[k]; }
      if(k in _bossDaily){ _bossDaily[nk] = _bossDaily[k]; delete _bossDaily[k]; }
      _bossOrder = _bossOrder.map(x => x === k ? nk : x);
      moved.push(boss);
    });
    return { moved, kept };
  }
  function p3Modal(oldN, newN, rows, done){
    document.getElementById('pxP3Modal')?.remove();
    const clash = rows.filter(k => { const nk = _tbParseKey(k).boss + TB_SEP + newN; return nk in (_bossTimers || {}) || (_bossOrder || []).includes(nk); });
    const li = rows.map(k => { const b = _tbParseKey(k).boss, cl = clash.includes(k);
      return '<li>' + esc(b) + ' · ' + esc(oldN) + (cl ? ' <span style="color:var(--text-sub)">— 「' + esc(newN) + '」 줄이 이미 있어 옮기지 않아요</span>' : '') + '</li>'; }).join('');
    document.body.insertAdjacentHTML('beforeend',
      '<div class="modal-overlay" id="pxP3Modal"><div class="modal" style="max-width:440px;">'
      + '<h2 style="font-size:var(--text-lg);margin-bottom:8px;">내 보스 줄도 새 이름으로 옮길까요?</h2>'
      + '<p style="font-size:var(--text-base);font-weight:600;margin-bottom:4px;">「' + esc(oldN) + '」 → 「' + esc(newN) + '」</p>'
      + '<p style="font-size:var(--text-sm);margin-bottom:4px;">옛 이름으로 적힌 내 보스 줄 ' + rows.length + '개</p>'
      + '<ul style="font-size:var(--text-sm);line-height:1.8;margin:0 0 8px 18px;padding:0;">' + li + '</ul>'
      + '<p style="font-size:var(--text-sm);color:var(--text-sub);line-height:1.7;margin-bottom:20px;">옮기면 타이머 · 순서가 그대로 따라가요. 이름만 저장하면 이 줄들은 옛 이름으로 남아요.</p>'
      + '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;">'
      + '<button type="button" class="btn btn-fill" data-p3="name">이름만 저장</button>'
      + '<button type="button" class="btn btn-primary" data-p3="move" data-lz-focus>옮기고 저장</button></div></div></div>');
    const m = document.getElementById('pxP3Modal');
    if(typeof _lzModalWatch === 'function') _lzModalWatch(m);   // 공통 층(포커스 · Esc · 트랩) — Esc 는 숨은 「취소」를 누른다
    m.addEventListener('click', e => { const b = e.target.closest('[data-p3]'); if(!b) return;
      m.classList.remove('show'); setTimeout(() => m.remove(), 0); done(b.dataset.p3); });
    m.classList.add('show');
  }
  const _save = window.mcFormSave;
  window.mcFormSave = async function(){
    const f = _mcForm; if(!f) return _save.apply(this, arguments);
    const arr = chars(), editing = f.slot >= 0 && f.slot < arr.length;
    const oldN = editing ? String(arr[f.slot].name || '').trim() : '', newN = String(f.name || '').trim();
    const dup = newN && arr.some((x, i) => i !== f.slot && String(x.name || '').trim() === newN);   // P2 가 막을 자리 — 확인창보다 P2 알림이 먼저
    const rows = editing && newN && oldN !== newN && !dup ? rowsOf(oldN) : [];
    if(!rows.length) return _save.apply(this, arguments);
    p3Modal(oldN, newN, rows, how => {
      if(how === 'move'){ const r = moveRows(oldN, newN); window.__p3Last = r; }
      _save();
    });
  };

  // ── P4 · 세팅 시뮬 장비 찾기 칸 = 검색칸 §3-22 + 「전체 보기」 판 ──
  function fixSearch(root){
    const inp = root.querySelector('.cs-search input[data-cs-q]'); if(!inp || inp.closest('.search-field')) return;
    const lab = inp.closest('label'), span = lab && lab.querySelector('span');
    const txt = span ? span.textContent : '아이템 찾기';
    const f = document.createElement('label');
    f.className = 'search-field' + (inp.value ? ' has-value' : ''); f.style.flex = '1 1 260px';
    inp.classList.add('search-input'); inp.setAttribute('aria-label', txt); inp.placeholder = txt + ' — 이름 · 별칭 · 코드';
    lab.replaceWith(f); f.appendChild(inp);
    f.insertAdjacentHTML('beforeend', '<svg class="search-field-ico" aria-hidden="true"><use href="#ic-search"/></svg>'
      + '<button type="button" class="search-field-clear" aria-label="지우기"' + (inp.value ? '' : ' hidden') + '><span class="material-icons">close</span></button>');
    f.querySelector('.search-field-clear').addEventListener('click', e => { e.preventDefault(); inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); });
    inp.addEventListener('input', () => { f.classList.toggle('has-value', !!inp.value); f.querySelector('.search-field-clear').hidden = !inp.value; });
    const all = document.createElement('button');
    all.type = 'button'; all.className = 'btn btn-fill btn-sm'; all.id = 'pxP4All'; all.textContent = '전체 보기';
    all.addEventListener('click', () => p4Open(inp.value));
    f.after(all);
  }
  let ov = null, ovRows = [];
  const slotNow = () => { const s = document.querySelector('#page-charset .cs-slot.is-sel[data-slot]'); return s ? s.dataset.slot : ''; };
  // [사용자 결정 2026-12-10 ①] 「내 직업 · 레벨만」 거르기 = 세팅 시뮬 목록과 같은 규칙(레벨 · 직업 비트)으로 유지 · 판 머리 칩 한 번으로 풀기 · 풀면 못 끼는 장비는 「지금 못 낌」 표시
  let fitOn = true;
  function curChar(){ const st = window.__charset && window.__charset.state(); return st ? st.chars.find(c => c.id === st.cur) : null; }
  function why(code){   // 못 끼는 까닭 — 없으면 ''
    const c = curChar(); if(!c) return '';
    const s = (typeof _itemStats === 'function' && _itemStats(code)) || {}, row = ITEM_DB.find(r => r[0] === code) || [];
    const CC = window.CharCalc, fam = CC.familyOf(c.job, typeof _jobCategory === 'function' ? _jobCategory(c.job) : ''), bit = CC.FAMILY_BIT[fam] || (fam === '배틀메이지' ? 2 : 0);
    const need = s.reqLevel || row[3] || 0, out = [];
    if(need > c.level) out.push('Lv ' + need + ' 필요');
    if(typeof s.reqJob === 'number' && s.reqJob > 0 && !(s.reqJob & bit)) out.push('다른 직업');
    return out.join(' · ');
  }
  function p4Rows(q){
    const id = slotNow(), CC = window.CharCalc, S = CC && CC.SLOT_BY_ID;
    const pf = !S || !S[id] ? [] : (id === 'top' || id === 'overall') ? S.top.pfx.concat(S.overall.pfx) : S[id].pfx;
    const qn = _itemSearchNorm(q || ''), an = qn ? _itemAliasNeedles(qn) : null;
    return ITEM_DB.filter(r => !ITEM_HIDDEN.has(r[0]) && pf.indexOf(Math.floor(r[0] / 10000)) >= 0 && (!qn || _itemSearchRank(r, qn, an) < 3) && (!fitOn || !why(r[0]))).sort((x, y) => (y[3] || 0) - (x[3] || 0) || x[0] - y[0]).slice(0, 60);   // 차례 = 세팅 시뮬 목록과 같게(레벨 높은 것부터)
  }
  function p4Render(){
    const q = ov.querySelector('#itemOvInput').value;
    ovRows = p4Rows(q);
    ov.querySelector('#pxP4Cnt').textContent = ovRows.length >= 60 ? '60개+' : ovRows.length + '개';
    const chip = ov.querySelector('#pxP4Fit'); chip.classList.toggle('active', fitOn); chip.setAttribute('aria-pressed', String(fitOn));
    ov.querySelector('#pxP4FitTx').textContent = fitOn ? '끄면 앞으로 낄 장비도 보여요' : '못 끼는 장비는 「지금 못 낌」으로 표시';
    ov.querySelector('#itemOvResult').innerHTML = ovRows.length ? ovRows.map(r => { const sub = _itemSubParts(r[0]), w = fitOn ? '' : why(r[0]);
      return '<div class="iov-row" data-code="' + r[0] + '" role="option"' + (w ? ' data-unfit="1"' : '') + '><img src="' + _itemIconURL(r[0]) + '" alt="" onerror="this.style.visibility=\'hidden\'">'
        + '<span class="iov-nm">' + esc(r[1]) + '</span>'
        + (w ? '<span class="meta" style="color:var(--color-danger);font-weight:600;">지금 못 낌 · ' + esc(w) + '</span>'
             : '<span class="meta" aria-hidden="true">' + esc(['Lv ' + (r[3] || 0)].concat(sub).join(' · ')) + '</span>') + '</div>'; }).join('')
      : '<div class="iov-empty">' + (fitOn ? '맞는 아이템이 없습니다 — 「내 직업 · 레벨만」을 끄면 앞으로 낄 장비도 보여요' : '찾은 아이템이 없습니다') + '</div>';
  }
  function p4Close(){ if(ov){ ov.remove(); ov = null; } }
  function p4Open(q){
    p4Close();
    const cb = document.querySelector('#page-charset [data-cs-fit]'); fitOn = cb ? cb.checked : true;   // 처음 = 세팅 시뮬 목록의 거르기와 같게
    ov = document.createElement('div'); ov.id = 'itemSearchOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', '장비 찾기');
    const name = (document.querySelector('#page-charset .cs-slot.is-sel') || {}).getAttribute?.('aria-label') || '';
    ov.innerHTML = '<div class="iov-head"><input id="itemOvInput" type="search" autocomplete="off" aria-label="장비 찾기" placeholder="이름 · 별칭 · 코드" value="' + esc(q || '') + '"'
      + ' style="flex:1 1 auto;min-width:0;height:40px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text);font-size:16px;font-family:inherit;box-sizing:border-box;">'
      + '<button type="button" class="iov-esc" id="pxP4Close" style="flex:0 0 auto;height:36px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text-sub);font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;">닫기</button></div>'
      + '<div id="pxP4FitRow" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 14px;border-bottom:1px solid var(--border);">'
      + '<button type="button" class="item-tab" id="pxP4Fit" aria-pressed="true">내 직업 · 레벨만</button>'
      + '<span id="pxP4FitTx" style="font-size:var(--text-xs);color:var(--text-sub);"></span></div>'
      + '<div class="iov-body"><section class="iov-sec"><h4><span class="iov-t">' + esc(name.split(' — ')[0] || '이 칸') + ' 아이템 <span id="pxP4Cnt"></span></span></h4><div id="itemOvResult" role="listbox"></div></section></div>';
    document.body.appendChild(ov);
    const phone = matchMedia('(max-width:768px)').matches, head = ov.querySelector('.iov-head'), res = ov.querySelector('#itemOvResult');
    ov.classList.toggle('iov-full', phone);
    if(phone){ ov.style.cssText = 'display:block;'; res.style.maxHeight = 'none'; }
    else {
      const sr = document.getElementById('pxP4All').closest('.cs-search').getBoundingClientRect(), a = document.getElementById('pxP4All').closest('.cs-row').getBoundingClientRect(), w = Math.max(sr.width, 320);   // 서랍 폭 그대로(서랍 밖으로 안 나가게)
      ov.style.cssText = 'display:block;left:' + Math.min(sr.left, innerWidth - w - 16) + 'px;top:' + (a.bottom + 8) + 'px;width:' + w + 'px;';
      head.style.cssText = 'display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--border);background:var(--surface);';
      res.style.maxHeight = Math.max(180, Math.min(384, innerHeight - (a.bottom + 8) - head.offsetHeight - ov.querySelector('#pxP4FitRow').offsetHeight - 110)) + 'px';
    }
    p4Render(); loadItemDB().then(() => { if(ov) p4Render(); });
    const i = ov.querySelector('#itemOvInput');
    i.addEventListener('input', p4Render);
    ov.querySelector('#pxP4Fit').addEventListener('click', () => { fitOn = !fitOn; p4Render(); });
    i.addEventListener('keydown', e => { if(e.key === 'Escape') p4Close(); });
    ov.querySelector('#pxP4Close').addEventListener('click', p4Close);
    res.addEventListener('click', e => { const row = e.target.closest('.iov-row[data-code]'); if(!row) return;
      const root = document.getElementById('page-charset'), b = document.createElement('button');   // 세팅 시뮬의 「고르기」를 그대로 — 같은 위임 처리기
      b.type = 'button'; b.hidden = true; b.dataset.csAct = 'pick'; b.dataset.code = row.dataset.code;
      (root.querySelector('.cs-search') || root).appendChild(b); b.click(); b.remove(); p4Close(); });
    i.focus();
  }
  document.addEventListener('mousedown', e => { if(ov && !e.target.closest('#itemSearchOv') && !e.target.closest('#pxP4All')) p4Close(); });

  // 세팅 시뮬은 바뀔 때마다 통째로 다시 그린다 — 그때마다 다시 얹는다
  const mo = new MutationObserver(() => { const r = document.getElementById('page-charset'); if(r){ fixCharset(r); fixSearch(r); } });
  mo.observe(document.body, { childList: true, subtree: true });
})();
