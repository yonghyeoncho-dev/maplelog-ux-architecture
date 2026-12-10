// js/charset.js — 세팅 시뮬레이터 화면 #charset (2026-12-08 · feat/char-setting-v2-20261207 · KRDS §3-63)
//   계산 = js/char_calc.js(CharCalc) · 저장 = js/char_store.js(CharStore · localStorage 한 키) · 모양 = css/charset.css(처음 들어올 때 받는다)
//   ★ Firestore 읽기 0 · 쓰기는 한 곳뿐 — 「등록 스공에 반영」 확인창에서 사용자가 누를 때만 내 캐릭터 저장 경로(app.js _mcPersist · users/{나}.myChars)로
//     그 캐릭터의 skillAtk · atkSrc 를 바꾼다(사용자 승인 2026-12-08 · A 바로 · B 체크 뒤 · C/D 불가). 그 밖에는 내 캐릭터를 읽어 「가져오기」만(cid 를 적어 둔다).
//   ★ 마이로그 · 내 캐릭터 카드가 읽는 요약 — localStorage 'lz-charset-v1-card'({cid: 범위 · 등급 · 세팅 이름}) · 저장할 때마다 다시 쓴다(카드가 아이템 DB 를 받지 않게)
//   ★ 앱에서 빌려 읽기만 하는 것(바꾸지 않는다): ITEM_DB · loadItemDB · _itemIconURL · _itemSlotName · _enhGrade · 아이템 툴팁(_ensureItemTip · _renderItemTip · _positionItemTip · itemTipHide)
//     · JOB_TREE · _jobCategory · _isMagicJob · MC_BUFF · MC_BUFF_ROWS · _mcBuffIcon · _myCharsData · _h2cLoad · showToast · 강화 시뮬 상태(_enh · _enhVirtualStats · _enhUsed)
//   ★ 강화 시뮬 연결 — 강화 화면 코드는 그대로. 「강화 시뮬에서 강화」를 누르면 그 아이템 상세를 열고, 이 파일이 _enh 를 읽기만 해서 결과를 모은다(아래 「강화 연결」).
//   app.js 전역은 함수 안에서만 읽는다(trade.js · mylog.js 와 같은 규약).
(function(){
  'use strict';
  const V = '20261209d';
  const SRC = { calc: 'js/char_calc.js?v=' + V, store: 'js/char_store.js?v=' + V, css: 'css/charset.css?v=' + V };
  const ENH_KEY = 'lz-charset-v1-enh';
  const CARD_KEY = 'lz-charset-v1-card';  // localStorage — 연결된 캐릭터마다 지금 세팅 계산 요약(마이로그 · 내 캐릭터 카드가 읽기만 한다)     // sessionStorage — 강화 시뮬로 간 사이 결과(탭을 닫으면 사라진다)
  const SLOT_ORDER = ['weapon','ammo','cap','face','eye','ear','top','overall','bottom','shoes','glove','shield','cape','pendant','belt','medal','ring1','ring2','ring3','ring4'];
  const EDIT_MAIN = [['incPAD','공격력'],['incMAD','마력'],['incSTR','STR'],['incDEX','DEX'],['incINT','INT'],['incLUK','LUK']];
  const EDIT_MORE = [['incACC','명중'],['incEVA','회피'],['incPDD','물리방어'],['incMDD','마법방어'],['incMHP','HP'],['incMMP','MP'],['incSpeed','이동속도'],['incJump','점프력']];
  const GRADE = { A:['A','화면 검증'], B:['B','자료 기준'], C:['C','미검증'], D:['D','지원 안 함'] };
  const S = { ready: false, loading: null, st: null, status: '', sel: 'weapon', q: '', fit: true, cmp: '', ha: '', hb: '', memo: '', saveT: 0, saved: '', prev: null, enh: null, enhT: 0, last: null, png: null, busy: false,
    layer: null, gtab: 'eq', dt: null, cf: null, _cf: null, prevMax: null, editInfo: false, basis: 'buff', ack: false, _shown: null };   // layer = drawer · sheet · save · apply

  const E = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const n0 = v => (Number(v) || 0).toLocaleString('en-US');
  const sgn = v => (v > 0 ? '+' : '') + n0(v);
  const icon = n => '<span class="material-icons" aria-hidden="true">' + n + '</span>';
  // [2026-12-09 2.0] 공용 토스트(아래 80px)는 이 화면에서 장비창 · 능력치창 가운데를 덮는다 — 이 화면에서 낸 것만 위(고정 머리 바로 아래)로 옮기고 누름은 통과(단추 없는 알림만 씀). showToast 자체는 그대로.
  const toast = m => { try{ if(typeof showToast !== 'function') return; showToast(m); const t = document.getElementById('_toast');
    if(t){ t.style.bottom = 'auto'; t.style.top = matchMedia('(max-width: 768px)').matches ? 'calc(var(--header-h, 48px) + var(--space-6))' : 'calc(var(--header-h, 52px) + 52px + var(--space-8))'; t.style.pointerEvents = 'none'; } }catch(_){} };
  const CC = () => window.CharCalc, ST = () => window.CharStore;
  const root = () => document.querySelector('#page-charset [data-cs-root]');
  const active = () => { const p = document.getElementById('page-charset'); return !!(p && p.classList.contains('active')); };
  const ls = () => { try{ return window.localStorage; }catch(_){ return null; } };
  const pad = v => String(v).padStart(2, '0');
  const when = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };

  // ── 받기(계산 · 저장 · 모양) ──
  function loadCss(){
    return new Promise(res => {
      if(document.querySelector('link[data-cs-css]')) return res(true);
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = SRC.css; l.setAttribute('data-cs-css', '1');
      l.onload = () => res(true); l.onerror = () => res(false); document.head.appendChild(l);
    });
  }
  function deps(){
    if(S.loading) return S.loading;
    const js = (src, ok) => (typeof _lzLoadScript === 'function' ? _lzLoadScript(src, ok) : Promise.resolve(ok()));
    S.loading = Promise.all([js(SRC.calc, () => !!window.CharCalc), js(SRC.store, () => !!window.CharStore), loadCss(),
      (typeof loadItemDB === 'function' ? loadItemDB().then(() => true, () => false) : Promise.resolve(false))])
      .then(r => { if(!r[0] || !r[1]){ S.loading = null; return false; } boot(); return true; });
    return S.loading;
  }
  function boot(){
    if(S.ready) return;
    const r = ST().load(ls());
    S.st = r.state; S.status = r.status; S.ready = true;
    if(r.status === 'corrupt') toast('저장된 세팅을 읽지 못해 새로 시작합니다' + (r.kept ? ' — 옛 내용은 따로 보관했습니다' : ''));
    try{ const e = JSON.parse(sessionStorage.getItem(ENH_KEY) || 'null'); if(e && e.code && e.slot) S.enh = e; }catch(_){}
  }

  // ── 아이템 · 직업 · 버프(앱 것을 읽기만) ──
  let _db = null, _dbLen = -1;
  function db(){
    const src = (typeof ITEM_DB !== 'undefined' && Array.isArray(ITEM_DB)) ? ITEM_DB : [];
    if(_db && _dbLen === src.length) return _db;
    _db = new Map(); src.forEach(r => { if(Array.isArray(r) && !_db.has(r[0])) _db.set(r[0], { code: r[0], name: r[1], lv: r[3] || 0, stats: (r[4] && typeof r[4] === 'object') ? r[4] : null }); });
    _dbLen = src.length; return _db;
  }
  const lookup = code => db().get(code) || null;
  const iconURL = code => (typeof _itemIconURL === 'function' ? _itemIconURL(code) : '');
  function jobs(){
    const out = []; if(typeof JOB_TREE !== 'object') return out;
    Object.keys(JOB_TREE).forEach(cat => { const names = []; Object.keys(JOB_TREE[cat]).forEach(t => JOB_TREE[cat][t].forEach(x => names.push(x[0]))); out.push([cat, names]); });
    return out;
  }
  const famOf = cls => CC().familyOf(cls, typeof _jobCategory === 'function' ? _jobCategory(cls) : '');
  const isMagic = cls => (typeof _isMagicJob === 'function' && typeof _jobCategory === 'function') ? _isMagicJob(cls, _jobCategory(cls)) : false;
  const buffDefs = () => (typeof MC_BUFF === 'object' ? MC_BUFF : {});
  const buffRows = cls => (typeof MC_BUFF_ROWS === 'object' ? MC_BUFF_ROWS[isMagic(cls) ? 'mag' : 'atk'] : [[], []]);
  const buffIcon = k => (typeof _mcBuffIcon === 'function' ? _mcBuffIcon(k) : '');
  // 장비 이름 색 · 등급(KRDS §3-9) — 앱 공용 판정만 쓴다(직접 만들지 않음).
  //   [2026-12-09 2.0] 남은 업횟을 알면 고확 첨부 장비와 같은 판정(_ghAttGrade · 판정 불가면 null → 시뮬 판정)
  //   · 아니면 _enhGrade(delta, 미강화 여부) — 둘째 인자를 꼭 넘긴다(빠지면 강화 시뮬 화면 상태 _enhUntouched() 를 읽었다 · 이 화면만의 고침)
  function gradeOf(inst){
    if(!inst) return null;
    const d = inst.delta || {}, has = Object.keys(d).length > 0, untouched = !inst.upg && !has;
    try{
      if(typeof _ghAttGrade === 'function' && Number.isInteger(inst.tucLeft)){
        const base = (lookup(inst.code) || {}).stats || {}, s = {};
        // 키 = DB 행 · 델타의 inc* 전부(손재주 등 계산 엔진 INC 밖 키도 — 빠지면 _ghAttGrade 가 「현재 0」으로 보고 차이로 센다)
        Array.from(new Set(Object.keys(base).concat(Object.keys(d)))).filter(k => /^inc/.test(k)).forEach(k => { const v = (typeof base[k] === 'number' ? base[k] : 0) + (d[k] || 0); if(v) s[k] = v; });
        // 남은 업횟을 알면 첨부 판정(Claude 6 계약 2026-12-09) — null = 판정 보류(업횟 모름 · 순정인데 능력치 다름 · HP/이속/점프 차이 등) → 기본 이름색 · 등급 띠 없음. _enhGrade 로 넘기지 않는다
        return _ghAttGrade(base, { v: 1, s, u: inst.upg || 0, r: inst.tucLeft, x: [] }) || null;
      }
      // 남은 업횟 모름(직접 적은 값 · 강화 시뮬 결과) = 강화 시뮬과 같은 판정 — 순정 여부는 인스턴스로 넘긴다(다른 화면 상태 안 읽음)
      return typeof _enhGrade === 'function' ? _enhGrade(d, untouched) : null;
    }catch(_){ return null; }
  }

  // ── 지금 캐릭터 · 세팅 · 계산 ──
  const ch = () => (S.st ? ST().charOf(S.st) : null);
  const ps = () => ST().presetOf(ch());
  function buildOf(c, p){
    const ok = new Set([].concat.apply([], buffRows(c.job))), b = {};   // 이 직업 표(격수 · 마법사)에 있는 키만 — 직업을 바꾼 뒤 남은 다른 표 키가 계산에 섞이지 않게(내 캐릭터 _mcBuffsOf 와 같은 규칙)
    ['main','stack','hero'].forEach(g => { const k = p.buffs && p.buffs[g]; b[g] = (k && ok.has(k)) ? k : null; });
    return { job: c.job, family: famOf(c.job), level: c.level, fame: c.fame, base: c.base, masteryPct: c.masteryPct, equip: p.equip, buffs: b, extra: p.extra };
  }
  const calc = (c, p) => CC().compute(buildOf(c, p), { lookup, buffDefs: buffDefs() });

  // ── 저장(바뀔 때마다 0.3초 뒤 한 번) ──
  function dirty(){
    if(S.status === 'newer'){ S.saved = '읽기 전용(더 새 판에서 저장한 데이터)'; return; }
    clearTimeout(S.saveT);
    S.saveT = setTimeout(() => {
      const r = ST().save(ls(), S.st);
      if(r.ok){ S.saved = '자동 저장 ' + when(r.savedAt).slice(11); writeCards(); }
      else { S.saved = r.err === 'quota' ? '저장 실패 — 브라우저 저장 공간이 부족합니다(내보내기로 백업하세요)' : '저장 실패 — 이 브라우저에서는 저장할 수 없습니다'; toast(S.saved); }
      const el = root() && root().querySelector('[data-cs-saved]'); if(el) el.textContent = S.saved;
    }, 300);
  }
  // 카드 요약 — 연결된 캐릭터마다 지금 세팅(마지막으로 연 세팅)의 계산 결과. 내 캐릭터 · 마이로그 카드가 「세팅 계산」 칸에 쓴다
  function writeCards(){
    const L = ls(); if(!L || !S.st) return;
    const out = {};
    S.st.chars.forEach(c => { if(!c.linkCid || out[c.linkCid]) return; const p = ST().presetOf(c); if(!p) return;
      try{ const r = calc(c, p); out[c.linkCid] = { n: c.presets.length, preset: p.name, grade: r.grade, min: r.range ? r.range.min : null, max: r.range ? r.range.max : null, f: r.formula, at: Date.now() }; }catch(_){} });
    try{ L.setItem(CARD_KEY, JSON.stringify(out)); }catch(_){}
  }
  function change(fn, keepPrev){
    const c = ch(), p = ps();
    if(c && p && !keepPrev) S.prev = { char: JSON.parse(JSON.stringify(c)), preset: JSON.parse(JSON.stringify(p)) };
    S.prevMax = S.last && S.last.range ? S.last.range.max : null;   // 스공 줄 「방금 바꾼 것」
    fn(); dirty(); render();
  }

  // ── 그리기 조각 ──
  //   [2026-12-08 UI 2.0] 목업 mockup/mychar-charset-20261208(사용자 승인) 구조 — 머리(캐릭터 · 등록 스공 · 세팅 칩) · 게임 장비창 · 능력치 · 버프 · 오른쪽 결과 카드
  //   · 장비 서랍(PC 오른쪽 · 막지 않음 / 폰 아래 시트) · 결과 시트(비교 · 성장 기록) · 저장 확인창 · 등록 스공 반영 확인창. 폰 = 장비 | 능력치 | 버프 탭 + 아래 결과 줄
  const chip = (g, extra) => { const x = GRADE[g] || GRADE.D; return '<span class="nb-chip cs-grade is-' + x[0].toLowerCase() + '" title="검증 등급 ' + x[0] + ' — ' + x[1] + '">' + x[0] + ' · ' + x[1] + (extra || '') + '</span>'; };
  const kindChip = k => '<span class="nb-chip cs-kind' + (k === 'virtual' ? ' is-virtual' : '') + '">' + (k === 'virtual' ? '가상' : '실제') + '</span>';
  const diffHTML = (d, pct) => {
    if(d === null || d === undefined) return '<span class="cs-diff">—</span>';
    if(!d) return '<span class="cs-diff">0</span>';
    return '<span class="cs-diff ' + (d > 0 ? 'is-up' : 'is-down') + '">' + (d > 0 ? '▲ ' : '▼ ') + n0(Math.abs(d)) + (pct !== null && pct !== undefined ? ' (' + (pct > 0 ? '+' : '') + pct + '%)' : '') + '</span>';
  };
  const itemIcon = (code, cls) => code ? '<img class="' + (cls || 'cs-ico') + '" src="' + E(iconURL(code)) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<span class="' + (cls || 'cs-ico') + ' is-none">' + icon('add') + '</span>';
  function statLine(eff){
    const order = [['incPAD','공'],['incMAD','마'],['incSTR','STR'],['incDEX','DEX'],['incINT','INT'],['incLUK','LUK']];
    const parts = order.filter(([k]) => eff && eff[k]).map(([k, l]) => l + ' ' + sgn(eff[k]));
    return parts.slice(0, 3).join(' · ');
  }
  const isRef = g => g === 'B' || g === 'C';                     // 숫자는 보이되 「참고값」(점선 밑줄 + 칩) — D 는 숫자를 내지 않는다
  const pctOf = (d, base) => base ? Math.round(d / base * 1000) / 10 : null;
  const artURL = job => (typeof JOB_ART === 'object' && JOB_ART && JOB_ART[job] && typeof _mcArtURL === 'function') ? _mcArtURL(JOB_ART[job]) : '';
  const artHTML = (job, cls) => { const u = artURL(job); return '<span class="' + cls + '" aria-hidden="true">' + (u ? '<img src="' + E(u) + '" alt="" loading="lazy" onerror="this.remove()">' : icon('person')) + '</span>'; };
  const MAIN_STAT = { 전사: 'STR', 궁수: 'DEX', 도적: 'LUK', 마법사: 'INT' };   // 화면 표시(「주」 표)만 — 계산은 char_calc 가 한다 · 해적은 무기가 정한다
  function mainStat(c, p){
    const w = p.equip.weapon && CC().weaponInfo(p.equip.weapon.code);
    return (famOf(c.job) === '해적' ? (w && w.main) : MAIN_STAT[famOf(c.job)]) || null;
  }
  const linkedOf = c => (c && c.linkCid ? myChars().find(m => m.cid === c.linkCid) || null : null);
  const lastSnap = c => (c.history.length ? c.history[c.history.length - 1] : null);
  const srcText = m => { const s = m && m.atkSrc; return s && s.by === 'charset' && s.v === m.skillAtk ? '세팅 시뮬 반영 · ' + (s.preset || '세팅') + (s.at ? ' · ' + when(s.at).slice(0, 10) : '') : '직접 입력'; };
  const changedRows = (c, r) => { const h = lastSnap(c); return h ? CC().compareSummary(h.sum, CC().summary(r)).filter(x => x.d) : null; };
  const scrim = cls => '<div class="cs-scrim' + (cls ? ' ' + cls : '') + '" data-cs-act="close" aria-hidden="true"></div>';
  const closeBtn = () => '<button type="button" class="cs-x" data-cs-act="close" aria-label="닫기">' + icon('close') + '</button>';

  // [2026-12-09 2.0 · 인게임 창] 머리 — 제목 · 캐릭터 고르기(새 캐릭터 · 내 캐릭터에서 가져오기를 같은 칸 안에) · 세팅 고르기(폰) · 계산 판 · 저장 상태
  //   폰: 「‹ 마이로그」(연결 캐릭터) · 제목 작게 · 고르기 두 칸 한 줄 — 첫 화면에서 장비창이 보이게(목업 C안 · 사용자 승인 2026-12-09)
  function headHTML(){
    const c = S.ready && S.st ? ch() : null;
    const mine = c ? myChars().filter(m => !(m.cid && S.st.chars.some(x => x.linkCid === m.cid))) : [];
    const pick = c ? '<select class="krds-select cs-my" data-cs-act="pickChar" aria-label="캐릭터 바꾸기">' + S.st.chars.map(x => '<option value="' + E(x.id) + '"' + (x.id === c.id ? ' selected' : '') + '>' + E(x.name) + ' · ' + E(x.job || '직업 미정') + ' ' + x.level + '</option>').join('') +
        '<option value="__new">＋ 새 캐릭터</option>' + (mine.length ? '<optgroup label="내 캐릭터에서 가져오기">' + mine.map(m => '<option value="my:' + E(m.key) + '">' + E(m.name) + ' · Lv ' + E(m.level || '?') + '</option>').join('') + '</optgroup>' : '') + '</select>' +
      '<select class="krds-select cs-psel" data-cs-act="pickPreset" aria-label="세팅 바꾸기">' + c.presets.map(x => '<option value="' + E(x.id) + '"' + (x.id === c.cur ? ' selected' : '') + '>' + E(x.name) + '</option>').join('') + '<option value="__new">＋ 새 세팅</option></select>' : '';
    const back = c && c.linkCid ? '<a class="cs-back" href="#me/chars">' + icon('arrow_back') + '마이로그</a>' : '';
    return '<div class="top-bar cs-top"><div class="cs-top-t">' + back + '<h1 class="page-title">세팅 시뮬레이터</h1><p class="page-desc">장비 · 버프를 바꿔 보며 스공을 계산합니다 · 세팅은 이 브라우저에만 저장됩니다</p></div>' +
      '<div class="cs-head-meta">' + pick + '<span class="nb-chip cs-fchip">계산 판 ' + E(CC().FORMULA) + '</span><span class="cs-saved" data-cs-saved>' + E(S.saved || (S.status === 'newer' ? '읽기 전용' : '')) + '</span></div></div>';
  }
  function emptyHTML(){
    const mine = myChars();
    return '<div class="card cs-empty"><h2 class="cs-h">캐릭터를 만들어 시작하세요</h2><p class="cs-sub">직업 · 레벨 · 순수 스탯을 넣고 장비를 고르면 스공이 바로 계산됩니다. 저장은 이 브라우저에만 됩니다.</p>' +
      '<div class="cs-acts"><button type="button" class="btn btn-primary" data-cs-act="newChar">' + icon('person_add') + '새 캐릭터</button>' +
      (mine.length ? '<select class="krds-select" data-cs-act="importMy" aria-label="내 캐릭터에서 가져오기"><option value="">내 캐릭터에서 가져오기…</option>' + mine.map(c => '<option value="' + E(c.key) + '">' + E(c.name) + ' · Lv ' + E(c.level || '?') + ' · ' + E(c.cls || '직업 미정') + '</option>').join('') + '</select>' : '') +
      '<button type="button" class="btn btn-fill" data-cs-act="import">' + icon('upload_file') + '가져오기(JSON)</button></div></div>';
  }
  function myChars(){
    return (window._myCharsData || []).map((c, i) => [c, i]).filter(([c]) => c && c.name && !c.demo)
      .map(([c, i]) => ({ key: c.cid || ('i' + i), cid: c.cid || null, name: c.name, cls: c.cls || '', level: Number(c.level) || 0, skillAtk: Number(c.skillAtk) || 0, main: i === 0, atkSrc: (c.atkSrc && typeof c.atkSrc === 'object') ? c.atkSrc : null }));
  }
  function crumbHTML(c){
    if(!c.linkCid) return '';
    return '<nav class="cs-crumb" aria-label="위치"><a class="btn-link" href="#me/chars">' + icon('arrow_back') + '마이로그 캐릭터</a><span aria-hidden="true">›</span><span>' + E(c.name) + '</span><span aria-hidden="true">›</span><b>세팅 시뮬</b></nav>';
  }
  // 등록 스공과 차이 — 0 이면 「등록과 같음」(마이로그 카드와 같은 말 · 발견 ⑤)
  const vsHTML = (d, base) => d === null || d === undefined ? '<span class="cs-diff">—</span>' : d === 0 ? '<span class="cs-diff">등록과 같음</span>' : diffHTML(d, pctOf(d, base));
  const gMini = g => { const x = GRADE[g] || GRADE.D; return '<span class="nb-chip cs-grade is-' + x[0].toLowerCase() + '" title="검증 등급 ' + x[0] + ' — ' + x[1] + '">' + x[0] + '</span>'; };
  // ── 스공 줄(PC · 게임 창 위) — 등록 스공 | 예상 스공(버프 포함) | 등록과 차이 | 저장 · 반영 · 비교 + 세팅 칩 ──
  //   [발견 ④] 등록 스공과 연결 안내를 한 칸으로 합침(같은 말 두 번 걷음)
  function skHTML(c, p, r){
    const m = linkedOf(c), g = r.grade, rg = r.range, nb = r.rangeNoBuff, chg = changedRows(c, r);
    const reg = m ? '<div class="cs-reg"><span class="cs-lb">등록 스공</span><b>' + (m.skillAtk ? n0(m.skillAtk) : '없음') + '</b><span class="cs-lb">' + E(srcText(m)) + ' · 계산값으로 저절로 바뀌지 않습니다</span></div>'
      : '<div class="cs-reg is-none"><span class="cs-lb">등록 스공</span><span class="cs-lb">' + (c.linkCid ? '연결한 내 캐릭터가 지금 계정의 목록에 없습니다' : '내 캐릭터와 연결한 캐릭터만 비교 · 반영해요') + '</span></div>';
    const calcC = '<div class="cs-calc"><span class="cs-lb">예상 스공 · ' + E(p.name) + '</span>' + (rg
      ? '<div class="cs-range' + (isRef(g) ? ' is-ref' : '') + '"><span class="cs-range-v">' + n0(rg.min) + ' ~ ' + n0(rg.max) + '</span>' + chip(g) + (isRef(g) ? '<span class="nb-chip cs-refchip">참고값</span>' : '') + '</div>' +
        '<span class="cs-lb">' + (nb && (nb.min !== rg.min || nb.max !== rg.max) ? '버프 전 ' + n0(nb.min) + ' ~ ' + n0(nb.max) : '켠 버프 없음') + '</span>'
      : '<div class="cs-range is-none"><span class="cs-range-v">계산하지 않아요</span>' + chip('D') + '</div>') + '</div>';
    const lastD = S.prevMax !== null && rg ? rg.max - S.prevMax : null;
    const vs = m ? '<div class="cs-vsd"><span class="cs-lb">등록과 차이(최대)</span><b>' + vsHTML(rg && m.skillAtk ? rg.max - m.skillAtk : null, m.skillAtk) + '</b>' + (lastD ? '<span class="cs-lb">방금 바꾼 것 ' + diffHTML(lastD) + '</span>' : '') + '</div>' : '';
    const acts = '<div class="cs-sk-act"><button type="button" class="btn btn-fill" data-cs-act="saveDlg">' + icon('save') + '세팅 저장</button>' +
      (m ? '<button type="button" class="btn btn-primary" data-cs-act="applyDlg">' + icon('sync_alt') + '등록 스공에 반영…</button>' : '') +
      '<button type="button" class="btn-link" data-cs-act="sheet">비교 · 성장 기록</button></div>';
    const st = chg === null ? '아직 기록 없음' : chg.length ? '마지막 기록 이후 ' + chg.length + '곳 바뀜' : '마지막 기록과 같음';
    const chips = c.presets.map(x => '<button type="button" class="cs-pchip' + (x.id === p.id ? ' is-on' : '') + '" data-cs-act="preset" data-id="' + E(x.id) + '" aria-pressed="' + (x.id === p.id) + '">' + (x.id === p.id ? icon('check') : '') + E(x.name) + '</button>').join('') +
      '<button type="button" class="cs-pchip is-add" data-cs-act="newPreset">' + icon('add') + '새 세팅</button>';
    return '<section class="card cs-sk" aria-label="스공"><div class="cs-sk-row">' + reg + calcC + vs + acts + '</div>' +
      '<div class="cs-presets" role="group" aria-label="세팅">' + chips + '<span class="cs-dirty' + (chg && chg.length ? ' is-on' : '') + '">' + (chg && chg.length ? icon('edit') : '') + E(st) + '</span></div></section>';
  }
  // ── 폰 띠 — 장비 | 스탯 · 예상 최대 · 저장 · 반영(머리 아래 sticky · 아래 고정 막대 없음 → 장비창을 덮지 않음 · 발견 ③ 한 번에) ──
  function stripHTML(c, r){
    const m = linkedOf(c), rg = r.range, d = rg && m && m.skillAtk ? rg.max - m.skillAtk : null;
    const tab = (t, l) => '<button type="button" role="tab" aria-selected="' + (S.gtab === t) + '" class="' + (S.gtab === t ? 'is-on' : '') + '" data-cs-act="gtab" data-tab="' + t + '">' + l + '</button>';
    return '<div class="cs-strip"><div class="cs-seg" role="tablist" aria-label="창 바꾸기">' + tab('eq', '장비') + tab('st', '스탯') + '</div>' +
      '<div class="cs-strip-v" aria-label="예상 최대 스공"><b class="' + (isRef(r.grade) ? 'is-ref' : '') + '">' + (rg ? n0(rg.max) : '계산 안 함') + '</b><span>' + (m ? (m.skillAtk ? vsHTML(d, m.skillAtk) : '등록 없음') + ' ' : '') + gMini(r.grade) + '</span></div>' +
      '<button type="button" class="btn btn-fill" data-cs-act="saveDlg">저장</button>' + (m ? '<button type="button" class="btn btn-primary" data-cs-act="applyDlg">반영</button>' : '') + '</div>';
  }
  // ── 게임 장비창 — 메이플랜드 장비창 배치(칸 좌표 = 원본 UI 픽셀 측정 · spec.json · 정찰 _dev/정찰/메이플랜드_원본대조_20261209.md)
  //   [x, y(창 단위), 칸 id, 칸 글(원본 흐린 글), 한국어 이름, 계산 밖 칸 종류] · 그림 0 — 틀 · 바탕은 CSS 로 다시 그림(원본 그림 안 씀)
  const GW_SLOTS = [[39,36,'cap','CAP','모자'],[6,69,'medal','MEDAL','훈장'],[39,69,'face','FOREHEAD','얼굴장식'],[105,69,'ring1','RING','반지 1'],[138,69,'ring2','RING','반지 2'],
    [72,102,'eye','EYE ACC','눈장식'],[105,102,'ear','EAR ACC','귀고리'],[6,135,'cape','MANTLE','망토'],[39,135,'top','CLOTHES','상의 · 한벌옷'],[72,135,'pendant','PENDANT','펜던트'],
    [105,135,'weapon','WEAPON','무기'],[138,135,'shield','SHIELD','방패'],[6,168,'glove','GLOVES','장갑'],[39,168,'bottom','PANTS','하의'],[72,168,'belt','BELT','벨트'],
    [105,168,'ring3','RING','반지 3'],[138,168,'ring4','RING','반지 4'],[72,201,'shoes','SHOES','신발'],[138,201,null,'PET MP','펫 MP 물약','pet'],
    [6,234,null,'TAMING MOB','라이딩','mount'],[39,234,null,'SADDLE','안장','mount'],[72,234,null,'MOB EQUIP','라이딩 장비','mount'],[105,234,null,'PET ACC','펫 장비','pet'],[138,234,null,'PET HP','펫 HP 물약','pet']];
  const GW_SIL = '<svg class="gw-sil" viewBox="0 0 175 286" aria-hidden="true"><g fill="none" stroke="var(--gw-sil)" stroke-width="2" stroke-linecap="round">' +
    '<circle cx="96" cy="92" r="24"/><path d="M80 112 Q72 130 74 150 M112 112 Q120 130 118 150 M74 150 Q70 175 78 196 M118 150 Q124 175 114 196 M86 196 L84 232 M106 196 L108 232"/></g></svg>';
  const gwPos = (x, y) => 'left:calc(' + x + ' * var(--u));top:calc(' + y + ' * var(--u))';
  function slotBtn(sid, by, p, st, lab){
    const meta = CC().SLOT_BY_ID[sid], x = by[sid], on = S.layer === 'drawer' && S.sel === sid, sty = st ? ' style="' + st + '"' : '';
    if(sid === 'bottom' && p.equip.overall && !x) return '<button type="button" class="gs cs-slot is-blk" data-cs-act="sel" data-slot="bottom"' + sty + ' aria-label="하의 — 한벌옷을 입고 있어요(하의를 고르면 한벌옷이 빠져요)"><span class="gs-l">' + lab + '</span></button>';
    if(!x) return '<button type="button" class="gs cs-slot is-empty' + (on ? ' is-sel' : '') + '" data-cs-act="sel" data-slot="' + sid + '"' + sty + ' aria-label="' + E(meta.name) + ' — 비어 있음" title="' + E(meta.name) + '"><span class="gs-l">' + lab + '</span></button>';
    const inst = p.equip[sid], g = gradeOf(inst), gc = g && g.key && g.key !== 'white' ? ' style="color:var(--grade-' + g.key + ')"' : '';
    const al = meta.name + ' — ' + x.name + (x.upg ? ' +' + x.upg : '') + (g && g.key !== 'white' ? ' · ' + g.name : '') + (x.kind === 'virtual' ? ' · 가상' : '') + (x.on ? '' : ' · 착용 안 됨(' + (x.why[0] || '') + ')');
    return '<button type="button" class="gs cs-slot is-on' + (on ? ' is-sel' : '') + (x.on ? '' : ' is-off') + (x.kind === 'virtual' ? ' is-virtual' : '') + '" data-cs-act="sel" data-slot="' + sid + '" data-itemcode="' + x.code + '"' + sty + ' aria-label="' + E(al) + '">' +
      '<img src="' + E(iconURL(x.code)) + '" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'is-noimg\');this.remove()"><span class="gs-nm" aria-hidden="true">' + E(x.name) + '</span>' + (x.upg ? '<span class="gs-up"' + gc + '>+' + x.upg + '</span>' : '') +
      (x.kind === 'virtual' ? '<span class="gs-v">가상</span>' : '') + (x.on ? '' : '<span class="gs-x" aria-hidden="true">!</span>') + '</button>';
  }
  function eqWinHTML(c, p, r){
    const by = {}; r.items.forEach(x => { by[x.slot] = x; });
    const cell = s => s[2] ? slotBtn(s[2] === 'top' && p.equip.overall ? 'overall' : s[2], by, p, gwPos(s[0], s[1]), s[3])
      : '<div class="gs is-' + s[5] + '" style="' + gwPos(s[0], s[1]) + '" role="img" aria-label="' + s[4] + ' — 세팅 계산과 무관" title="' + s[4] + ' — 세팅 계산과 무관"><span class="gs-l">' + s[3] + '</span></div>';
    return '<div class="gw-eq-wrap"><section class="gw gw-eq cs-eq" aria-label="장비창 — 칸을 누르면 바꿀 수 있어요"><div class="gw-title">EQUIPMENT INVENTORY</div><div class="gw-band"></div>' + GW_SIL + GW_SLOTS.map(cell).join('') + '</section>' +
      '<div class="gw-extra">' + slotBtn('ammo', by, p, '', 'AMMO') + '<span class="gx-long">투사체 — 게임에서는 소비창에 있어요(계산에 필요해 창 밖 칸)</span><span class="gx-short">투사체</span></div></div>';
  }
  // ── 게임 스탯창 · DETAIL — 메이플랜드 캡처 측정(2배 · 창 원점 9,9 · spec.json statWindow.mapleland) ──
  //   순수 스탯 = 칸 안 입력 + − ↑(↑ 는 원본 자리 · − 는 웹 추가) · 이름 · 직업 · 레벨 · 인기도 = 누르면 「세팅 관리」 정보 칸 · 길드 · 경험치 · AP · 자동배분 = 미지원(지어내지 않음)
  const GW_Y = { name: 32.5, job: 50.5, level: 68.5, guild: 86.5, hp: 104.5, mp: 122.5, exp: 140.5, fame: 158.5, STR: 234.5, DEX: 252.5, INT: 270.5, LUK: 288.5 };
  const NA = t => '<span class="na">' + t + '</span>';
  const gwTop = y => 'top:calc(' + y + ' * var(--u))';
  const gwRow = (cls, lb, y, v, f) => '<div class="gw-lb ' + cls + '" style="' + gwTop(y) + '">' + lb + '</div>' +
    (f ? '<button type="button" class="gw-vl is-btn" style="' + gwTop(y) + '" data-cs-act="infoOpen" data-f="' + f + '" aria-label="' + lb + ' 고치기">' + v + '</button>' : '<div class="gw-vl" style="' + gwTop(y) + '">' + v + '</div>');
  const gwUp = (y, cls, attrs, lab, t) => '<button type="button" class="gw-up' + cls + '" style="' + gwTop(y + 3.5) + '" ' + attrs + ' aria-label="' + lab + '">' + t + '</button>';
  function stWinHTML(c, p, r){
    const mk = mainStat(c, p);
    const stv = k => { const s = r.stats[k], bonus = s.total - (Number(c.base[k]) || 0);
      return '<b>' + n0(s.total) + '</b><span class="sub">(<input class="gw-in" type="number" inputmode="numeric" min="0" max="32767" data-cs-base="' + k + '" value="' + c.base[k] + '" aria-label="순수 ' + k + '">' + (bonus ? (bonus > 0 ? '+' : '−') + n0(Math.abs(bonus)) : '') + ')</span>' + (k === mk ? '<span class="gw-main" title="주 스탯">주</span>' : ''); };
    const pink = (k, lb, v, f) => gwRow('c-pink', lb, GW_Y[k], v, f);
    return '<section class="gw gw-st cs-stats" aria-label="캐릭터 스탯"><div class="gw-title">CHARACTER STAT</div><div class="gw-band"></div>' +
      pink('name', '이름', E(c.name), 'name') + pink('job', '직업', E(c.job || '직업 미정'), 'job') + pink('level', '레벨', String(c.level), 'level') + pink('guild', '길드', NA('미지원')) +
      pink('hp', 'HP', '장비 ' + sgn(r.hp) + ' ' + NA('· 기본 확인 불가')) + gwUp(GW_Y.hp, ' is-gray', 'disabled title="미지원"', 'HP 올리기 — 미지원', '↑') +
      pink('mp', 'MP', '장비 ' + sgn(r.mp) + ' ' + NA('· 기본 확인 불가')) + gwUp(GW_Y.mp, ' is-gray', 'disabled title="미지원"', 'MP 올리기 — 미지원', '↑') +
      pink('exp', '경험치', NA('미지원')) + pink('fame', '인기도', c.fame === null ? NA('모름') : String(c.fame), 'fame') +
      '<div class="gw-ap"><b>ABILITY POINT</b><div class="gw-ap-box">—</div><button type="button" class="gw-auto" disabled title="자동 배분 규칙 미지원">자동배분<small>미지원</small></button></div>' +
      CC().STATS.map(k => gwRow('c-green', k, GW_Y[k], stv(k)) + gwUp(GW_Y[k], ' is-dn', 'data-cs-act="bump" data-k="' + k + '" data-d="-1"', '순수 ' + k + ' 1 내리기', '−') + gwUp(GW_Y[k], '', 'data-cs-act="bump" data-k="' + k + '" data-d="1"', '순수 ' + k + ' 1 올리기', '↑')).join('') +
      '<div class="gw-bar"></div><button type="button" class="gw-bt" data-cs-act="dt" aria-expanded="' + dtOpen() + '">DETAIL ' + (dtOpen() ? '◂' : '▸') + '</button></section>';
  }
  function dtWinHTML(c, r){
    const rg = r.range, Y = k => 7.5 + 18 * k;
    const v = [
      ['공격력', (rg ? n0(rg.min) + ' ~ ' + n0(rg.max) : NA('계산 안 함')) + gMini(r.grade)],
      ['물리방어력', '장비 ' + sgn(r.pdd) + ' ' + NA('· 기본 미확인')],
      ['마력', n0(r.mad.total) + (isMagic(c.job) ? ' ' + NA('· 마법 스공 미지원') : '')],
      ['마법방어력', '장비 ' + sgn(r.mdd) + ' ' + NA('· 기본 미확인')],
      ['명중률', '장비 ' + sgn(r.acc.equip) + (r.acc.buff ? ' <span class="sub">· 버프 ' + sgn(r.acc.buff) + '</span>' : '') + gMini('C')],
      ['회피율', '장비 ' + sgn(r.eva.equip) + gMini('C')],
      ['손재주', NA('미지원')], ['이동속도', (100 + (r.speed || 0)) + '% ' + NA('· 상한 미확인')], ['점프력', (100 + (r.jump || 0)) + '% ' + NA('· 상한 미확인')]];
    return '<section class="gw gw-dt" aria-label="상세 능력치">' + v.map((x, i) => gwRow('', x[0], Y(i), x[1])).join('') +
      '<div class="gw-bar"></div><button type="button" class="gw-bt" data-cs-act="dt" aria-label="상세 닫기">◂</button></section>';
  }
  // ── 장비 서랍(고치기 · 바꾸기) ──
  function drawerHTML(c, p, r){
    const meta = CC().SLOT_BY_ID[S.sel]; if(!meta) return '';
    return scrim('is-drawer') + '<aside class="cs-drawer" role="dialog" aria-modal="false" aria-label="' + E(meta.name) + ' 바꾸기" data-cs-layer>' +
      '<div class="cs-layer-h"><h2 class="cs-h">' + E(meta.name) + '</h2><span class="cs-sub">예상 최대 ' + (r.range ? '<b>' + n0(r.range.max) + '</b>' : '—') + '</span>' + closeBtn() + '</div>' +
      '<div class="cs-layer-b">' + editHTML(r, p) + '</div></aside>';
  }
  function editHTML(r, p){
    const id = S.sel, meta = CC().SLOT_BY_ID[id]; if(!meta) return '';
    const inst = p.equip[id], x = r.items.find(i => i.slot === id);
    let h = '<div class="cs-edit" aria-label="' + E(meta.name) + ' 고치기">';
    if(inst && x){
      const row = lookup(inst.code), base = (row && row.stats) || {}, g = gradeOf(inst);   // 이름 색 · 등급 = 앱 공용 판정(KRDS §3-9)
      h += '<div class="cs-edit-h"><span class="cs-edit-item" data-itemcode="' + inst.code + '" data-cs-tip="' + id + '">' + itemIcon(inst.code, 'cs-ico is-lg') + '<b' + (g && g.key !== 'white' ? ' style="color:var(--grade-' + g.key + ')"' : '') + '>' + E(x.name) + (inst.upg ? ' (+' + inst.upg + ')' : '') + '</b>' + kindChip(inst.kind) + (g && g.key !== 'white' ? '<span class="nb-chip">' + E(g.name) + ' ' + (g.sum > 0 ? '+' : '') + g.sum + '</span>' : '') + '</span></div>';
      if(!x.on) h += '<p class="cs-warn">' + icon('block') + '착용 안 됨 — ' + E(x.why.join(' · ')) + '</p>';
      x.note.forEach(nt => { h += '<p class="cs-note">' + icon('info') + E(nt) + '</p>'; });
      const field = ([k, l]) => { const b = typeof base[k] === 'number' ? base[k] : 0, v = b + (inst.delta[k] || 0);
        return '<label class="cs-f is-num"><span>' + E(l) + (b ? ' <small>기본 ' + n0(b) + '</small>' : '') + '</span><input class="rd-form-input" type="number" data-cs-stat="' + k + '" value="' + v + '"></label>'; };
      const more = EDIT_MORE.filter(([k]) => base[k] || inst.delta[k]);
      h += '<div class="cs-grid">' + EDIT_MAIN.map(field).join('') + more.map(field).join('') + '</div>';
      const rest = EDIT_MORE.filter(([k]) => !(base[k] || inst.delta[k]));
      if(rest.length) h += '<details class="cs-more"><summary>다른 능력치 칸</summary><div class="cs-grid">' + rest.map(field).join('') + '</div></details>';
      h += '<div class="cs-grid"><label class="cs-f is-num"><span>강화 성공(+N)</span><input class="rd-form-input" type="number" min="0" max="99" data-cs-inst="upg" value="' + inst.upg + '"></label>' +
        '<label class="cs-f is-num"><span>남은 업횟' + (typeof base.tuc === 'number' ? ' <small>기본 ' + base.tuc + '</small>' : '') + '</span><input class="rd-form-input" type="number" min="0" max="99" data-cs-inst="tucLeft" placeholder="모름" value="' + (inst.tucLeft === null ? '' : inst.tucLeft) + '"></label>' +
        '<label class="cs-f"><span>장비 구분</span><select class="krds-select" data-cs-inst="kind"><option value="real"' + (inst.kind === 'real' ? ' selected' : '') + '>실제 착용 장비</option><option value="virtual"' + (inst.kind === 'virtual' ? ' selected' : '') + '>가상 장비(시뮬)</option></select></label></div>' +
        '<p class="cs-sub">' + (inst.origin === 'enh' ? '강화 시뮬 결과에서 온 값' : inst.origin === 'db' ? 'DB 기본 능력치(순정)' : '직접 적은 값') + (x.noStats ? ' · 이 아이템은 DB 에 능력치가 없어 적은 값만 계산합니다' : '') + '</p>' +
        '<div class="cs-acts"><button type="button" class="btn btn-fill btn-sm" data-cs-act="toEnh">' + icon('auto_fix_high') + '강화 시뮬에서 강화</button>' +
        '<button type="button" class="btn btn-fill btn-sm" data-cs-act="pure">순정으로</button>' +
        '<button type="button" class="btn btn-fill-danger btn-sm" data-cs-act="unequip">빼기</button></div>';
    } else h += '<p class="cs-sub">비어 있는 칸이에요 — 아래에서 골라 넣으세요</p>';
    h += searchHTML(id) + '</div>';
    return h;
  }
  function searchHTML(id){
    return '<div class="cs-search"><div class="cs-row"><label class="cs-f is-wide"><span>' + (ps().equip[id] ? '다른 아이템으로 바꾸기' : '아이템 찾기') + '</span>' +
      '<input class="rd-form-input" type="search" data-cs-q placeholder="이름으로 찾기(예: 일비, 스틸)" value="' + E(S.q) + '" autocomplete="off"></label>' +
      '<label class="cs-check"><input type="checkbox" data-cs-fit' + (S.fit ? ' checked' : '') + '> 내 직업 · 레벨에 맞는 것만</label></div>' +
      '<p class="cs-sub">오른쪽 숫자 = 순정으로 바꾸면 예상 최대 스공이 얼마나 달라지는지(같은 계산)</p>' +
      '<ul class="cs-ac" data-cs-ac role="listbox" aria-label="찾은 아이템">' + resultsHTML(id) + '</ul></div>';
  }
  const pfxFor = id => (id === 'top' || id === 'overall') ? CC().SLOT_BY_ID.top.pfx.concat(CC().SLOT_BY_ID.overall.pfx) : CC().SLOT_BY_ID[id].pfx;
  const slotFor = (id, code) => (id === 'top' || id === 'overall') ? (CC().SLOT_BY_ID.overall.pfx.indexOf(Math.floor(code / 10000)) >= 0 ? 'overall' : 'top') : id;
  function results(id){
    const c = ch(), fam = famOf(c.job), bit = CC().FAMILY_BIT[fam] || (fam === '배틀메이지' ? 2 : 0), pf = pfxFor(id);
    // [2026-12-10 후속 점검] 찾기 = 강화 시뮬 검색과 같은 판정(_itemSearchRank · 별칭 · 코드 · 영문 이름 · 숨김 제외) — 앱 함수가 없으면 옛 글자 포함 판정
    const q = S.q.trim().toLowerCase().replace(/\s+/g, '');
    const appQ = typeof _itemSearchRank === 'function' && typeof _itemSearchNorm === 'function' && typeof ITEM_DB !== 'undefined';
    const qn = appQ ? _itemSearchNorm(S.q) : '', an = appQ && qn && typeof _itemAliasNeedles === 'function' ? _itemAliasNeedles(qn) : null;
    const hidden = typeof ITEM_HIDDEN !== 'undefined' && ITEM_HIDDEN && typeof ITEM_HIDDEN.has === 'function' ? ITEM_HIDDEN : null;
    const rows = appQ && qn ? new Map(ITEM_DB.map(r => [r[0], r])) : null, rank = new Map();
    const out = [];
    for(const it of db().values()){
      if(pf.indexOf(Math.floor(it.code / 10000)) < 0) continue;
      if(hidden && hidden.has(it.code)) continue;
      if(rows){ const k = _itemSearchRank(rows.get(it.code) || [it.code, it.name, ''], qn, an); if(k >= 3) continue; rank.set(it.code, k); }
      else if(q && String(it.name).toLowerCase().replace(/\s+/g, '').indexOf(q) < 0) continue;
      if(S.fit){
        const s = it.stats || {};
        if((s.reqLevel || it.lv || 0) > c.level) continue;
        if(typeof s.reqJob === 'number' && s.reqJob > 0 && !(s.reqJob & bit)) continue;
        if(id === 'ammo'){ const w = ps().equip.weapon; if(!w || !CC().ammoFits(w.code, it.code)) continue; }
      }
      out.push(it);
    }
    out.sort((a, b) => (rank.get(a.code) || 0) - (rank.get(b.code) || 0) || ((b.stats && b.stats.reqLevel) || b.lv || 0) - ((a.stats && a.stats.reqLevel) || a.lv || 0) || a.code - b.code);   // 같음 · 앞부분 · 들어 있음 순 → 그 안은 레벨 높은 순(옛 차례)
    return out;
  }
  // 후보 하나를 순정으로 끼우면 예상 최대가 얼마나 달라지나 — 같은 엔진 · 같은 세팅(그 칸만 바꿈) · 저장 0
  function swapDelta(code){
    const c = ch(), p = ps(), r0 = S.last; if(!r0 || !r0.range) return null;
    const id = slotFor(S.sel, code), eq = Object.assign({}, p.equip);
    if(id === 'overall'){ delete eq.top; delete eq.bottom; }
    if(id === 'top' || id === 'bottom') delete eq.overall;
    eq[id] = { code, delta: {}, upg: 0, tucLeft: null, kind: 'virtual', origin: 'db' };
    const r1 = calc(c, Object.assign({}, p, { equip: eq }));
    return r1.range ? r1.range.max - r0.range.max : null;
  }
  function resultsHTML(id){
    const list = results(id);
    if(!list.length) return '<li class="cs-ac-empty">' + (S.fit ? '맞는 아이템이 없습니다 — 「내 직업 · 레벨에 맞는 것만」을 끄면 더 보입니다' : '찾은 아이템이 없습니다') + '</li>';
    const cur = ps().equip[id];
    const row = it => { const s = it.stats || {}, d = cur && cur.code === it.code ? null : swapDelta(it.code);
      return '<li><button type="button" class="cs-ac-row' + (cur && cur.code === it.code ? ' is-cur' : '') + '" data-cs-act="pick" data-code="' + it.code + '" data-itemcode="' + it.code + '" role="option" aria-selected="' + !!(cur && cur.code === it.code) + '">' + itemIcon(it.code) +
        '<span class="cs-slot-tx"><span class="cs-slot-nm">' + E(it.name) + '</span><small>Lv ' + (s.reqLevel || it.lv || 0) + (it.stats ? (statLine(s) ? ' · ' + E(statLine(s)) : '') : ' · 능력치 미수록') + '</small></span>' +
        (cur && cur.code === it.code ? '<span class="cs-sub">지금 착용</span>' : d !== null ? diffHTML(d) : '') + '</button></li>'; };
    const more = (n, all) => all > n ? '<li class="cs-ac-empty">' + n0(all - n) + '개 더 있음 — 이름을 더 적어 좁혀 주세요</li>' : '';
    // [발견 ①] 무기 — 지금 무기와 같은 종류만 먼저 · 다른 종류는 접어 두고 바꾸면 확인창(투사체 빠짐 · 계산 등급 바뀜)
    const w = id === 'weapon' && cur ? Math.floor(cur.code / 10000) : 0;
    if(w){
      const same = list.filter(it => Math.floor(it.code / 10000) === w), other = list.filter(it => Math.floor(it.code / 10000) !== w), wt = (CC().WEAPON[w] || {}).t || '';
      return '<li class="cs-ac-grp">같은 무기 종류' + (wt ? '(' + E(wt) + ')' : '') + ' ' + n0(same.length) + '개</li>' + same.slice(0, 40).map(row).join('') + more(Math.min(40, same.length), same.length) +
        (other.length ? '<li class="cs-ac-other"><details' + (S.q.trim() ? ' open' : '') + '><summary>다른 무기 종류 ' + n0(other.length) + '개 — 바꾸면 투사체가 빠지고 계산 등급이 바뀔 수 있어요</summary><ul class="cs-ac">' + other.slice(0, 30).map(row).join('') + more(Math.min(30, other.length), other.length) + '</ul></details></li>' : '');
    }
    return list.slice(0, 40).map(row).join('') + more(Math.min(40, list.length), list.length);
  }
  // ── 계산 근거 카드(PC 오른쪽 · 폰은 창 아래) — 착용 안 됨 · 마지막 기록 뒤 바뀐 것 · 공식 메모 · 숙련도 · 직접 공격력 ──
  function calcCardHTML(c, p, r){
    const m = linkedOf(c), a = r.atk, last = lastSnap(c), chg = changedRows(c, r), off = r.items.filter(x => !x.on);
    const mReg = m ? '<div class="cs-calc-m"><span class="cs-lb">등록 스공</span><b>' + (m.skillAtk ? n0(m.skillAtk) : '없음') + '</b><span class="cs-lb">' + E(srcText(m)) + '</span></div>' : '';
    return '<section class="card cs-calcc" aria-label="계산 근거"><div class="cs-card-h"><h2 class="cs-h">계산 근거</h2><button type="button" class="btn-link" data-cs-act="sheet">비교 · 성장 기록</button></div>' + mReg +
      (off.length ? '<p class="cs-warn">' + icon('block') + '착용 안 되는 장비 ' + off.length + '개 — 계산에서 빠졌어요(' + E(off.map(x => CC().SLOT_BY_ID[x.slot].name).join(' · ')) + ')</p>' : '') +
      '<dl class="cs-kv"><div><dt>공격력</dt><dd>' + n0(a.equip) + (a.buff ? ' + ' + n0(a.buff) : '') + (a.extra ? ' + ' + n0(a.extra) : '') + ' = ' + n0(a.total) + '</dd></div><div><dt>무기</dt><dd>' + (r.weapon ? E(r.weapon.type) + ' · 배율 ' + r.weapon.k : '—') + '</dd></div></dl>' +
      '<div class="cs-lb">' + (last ? '마지막 기록(' + E(when(last.at).slice(5)) + ') 이후 바뀐 것' + (chg.length ? '' : ' — 없음') : '아직 기록이 없어요 — 「세팅 저장」으로 지금을 남겨 두세요') + '</div>' +
      (chg && chg.length ? '<div class="cs-chg">' + chg.map(x => '<span>' + E(x.label) + ' ' + diffHTML(x.d) + '</span>').join('') + '</div>' : '') +
      '<div class="cs-grid"><label class="cs-f is-num"><span>숙련도 %</span><input class="rd-form-input" type="number" min="10" max="90" step="5" data-cs-f="masteryPct" value="' + c.masteryPct + '"></label>' +
      '<label class="cs-f is-num"><span>직접 공격력</span><input class="rd-form-input" type="number" data-cs-extra="atk" value="' + p.extra.atk + '"></label>' +
      '<label class="cs-f is-num"><span>직접 마력</span><input class="rd-form-input" type="number" data-cs-extra="mad" value="' + p.extra.mad + '"></label></div>' +
      notesHTML(r.why.concat(r.warnings)) + '<p class="cs-note">' + icon('verified') + E(basisText(r)) + ' · 계산 판 ' + E(r.formula) + '</p>' +
      '<p class="cs-note">' + icon('info') + '명중 · 회피는 장비 합만 보여요 — 스탯으로 오르는 몫은 공식을 확인하지 못했습니다(C)</p></section>';
  }
  // ── 세팅 관리 카드 — 캐릭터 정보 고치기 · 세팅 복제 · 이름 · 비우기 · 지우기 · 내보내기 · 가져오기 · 스펙 카드(옛 머리 카드 도구 그대로) ──
  function manageHTML(c, p){
    const m = linkedOf(c), jobOpts = jobs().map(([cat, names]) => '<optgroup label="' + E(cat) + '">' + names.map(nm => '<option' + (nm === c.job ? ' selected' : '') + '>' + E(nm) + '</option>').join('') + '</optgroup>').join('');
    const info = S.editInfo ? '<div class="cs-info"><div class="cs-row"><label class="cs-f is-wide"><span>이름</span><input class="rd-form-input" data-cs-f="name" maxlength="30" value="' + E(c.name) + '"></label>' +
      '<label class="cs-f is-wide"><span>직업</span><select class="krds-select" data-cs-f="job"><option value="">직업 고르기</option>' + jobOpts + '</select></label>' +
      '<label class="cs-f is-num"><span>레벨</span><input class="rd-form-input" type="number" min="1" max="250" data-cs-f="level" value="' + c.level + '"></label>' +
      '<label class="cs-f is-num"><span>인기도</span><input class="rd-form-input" type="number" data-cs-f="fame" placeholder="모름" value="' + (c.fame === null ? '' : c.fame) + '"></label></div>' +
      '<div class="cs-acts"><span class="cs-sub">' + (m ? '여기서 고친 이름 · 레벨은 세팅 시뮬에만 적용돼요(내 캐릭터는 그대로)' : '세팅 시뮬 안에서만 쓰는 캐릭터예요') + '</span><button type="button" class="btn btn-fill-danger btn-sm" data-cs-act="delChar">캐릭터 지우기</button></div></div>' : '';
    return '<section class="card cs-manage" aria-label="세팅 관리"><div class="cs-card-h"><h2 class="cs-h">세팅 관리</h2><span class="cs-sub">' + E(c.name) + ' · 세팅 ' + c.presets.length + '개 · <button type="button" class="btn-link" data-cs-act="info" aria-expanded="' + !!S.editInfo + '">' + (S.editInfo ? '정보 닫기' : '정보 고치기') + '</button></span></div>' + info +
      '<div class="cs-tools" role="group" aria-label="세팅 관리"><button type="button" class="btn btn-fill btn-sm" data-cs-act="dupPreset">' + icon('content_copy') + '복제</button>' +
      '<button type="button" class="btn btn-fill btn-sm" data-cs-act="renamePreset">' + icon('edit') + '이름 바꾸기</button>' +
      '<button type="button" class="btn btn-fill-danger btn-sm" data-cs-act="resetPreset">비우기</button>' +
      '<button type="button" class="btn btn-fill-danger btn-sm" data-cs-act="delPreset">세팅 지우기</button></div>' +
      '<div class="cs-tools" role="group" aria-label="파일 · 이미지"><button type="button" class="btn btn-fill btn-sm" data-cs-act="export">' + icon('download') + '내보내기</button>' +
      '<button type="button" class="btn btn-fill btn-sm" data-cs-act="import">' + icon('upload_file') + '가져오기</button>' +
      '<button type="button" class="btn btn-fill btn-sm" data-cs-act="card">' + icon('image') + '스펙 카드</button></div></section>';
  }
  function notesHTML(list){ return list.length ? '<ul class="cs-notes">' + list.map(t => '<li>' + icon('info') + E(t) + '</li>').join('') + '</ul>' : ''; }
  function buffsHTML(c, p, r){
    const rows = buffRows(c.job), defs = buffDefs();
    const btn = k => { const x = defs[k]; if(!x) return ''; const on = p.buffs[x.g] === k;
      return '<button type="button" class="mcx-bb-btn' + (on ? ' on' : '') + '" data-cs-act="buff" data-buff="' + k + '" aria-pressed="' + on + '" title="' + E(x.name) + '"><img src="' + E(buffIcon(k)) + '" alt="' + E(x.name) + '">' + (x.v ? '<span class="mcx-bb-badge">' + x.v + '</span>' : '') + '</button>'; };
    const on = r.buffs.map(b => E(b.name) + (b.atk ? ' +' + b.atk : '') + (b.p ? ' ' + Math.round(b.p * 100) + '%' : '') + ' <small class="cs-g is-' + b.grade.toLowerCase() + '">' + b.grade + '</small>').join(' · ');
    return '<section class="card cs-buffs" aria-label="버프"><div class="cs-card-h"><h2 class="cs-h">버프 · 도핑</h2><button type="button" class="btn-link" data-cs-act="buffOff">모두 끄기</button></div>' +
      '<div class="mcx-bb" role="group" aria-label="버프"><div class="mcx-bb-tray">' + rows[0].map(btn).join('') + '</div><div class="mcx-bb-tray is-etc">' + rows[1].map(btn).join('') + '</div></div>' +
      '<p class="cs-sub">' + (on || '버프 없음') + '</p><p class="cs-sub">같은 묶음(메인 · 중첩 · 용사)은 하나만 켜집니다 · 값은 내 캐릭터 버프 표와 같습니다' + (isMagic(c.job) ? ' · 마법사 표는 마력에 더합니다' : '') + '</p></section>';
  }
  // ── 결과 카드(PC 오른쪽 고정 · 폰은 결과 시트 안) ──
  function basisText(r){
    if(!r.range) return '이 경우 스공은 공식을 확인한 뒤 계산합니다';
    return r.grade === 'A' ? '이 직업 · 무기 공식은 게임 화면과 맞춰 봤어요(A)' : r.grade === 'B' ? '자료 기준 계산 — 게임 화면과 아직 맞춰 보지 않았어요(B) · 참고로만 보세요' : '확인되지 않은 부분이 있어요(C) · 참고로만 보세요';
  }
  function resHTML(c, p, r, inSheet){
    const m = linkedOf(c), g = r.grade, rg = r.range, nb = r.rangeNoBuff, chg = changedRows(c, r), last = lastSnap(c);
    const big = rg ? '<div class="cs-range' + (isRef(g) ? ' is-ref' : '') + '"><span class="cs-range-v">' + n0(rg.min) + ' ~ ' + n0(rg.max) + '</span></div><div class="cs-chips">' + chip(g) + (isRef(g) ? '<span class="nb-chip cs-refchip">참고값 · 실제와 다를 수 있음</span>' : '') + '</div>'
      : '<div class="cs-range is-none"><span class="cs-range-v">계산하지 않아요</span>' + chip('D') + '</div>';
    const nbRow = rg && nb && (nb.min !== rg.min || nb.max !== rg.max) ? '<div class="cs-res-row"><span class="cs-lb">버프 전</span><b>' + n0(nb.min) + ' ~ ' + n0(nb.max) + '</b></div>' : '';
    const vs = m ? '<div class="cs-vs"><span class="cs-lb">등록 스공과 비교(최대 기준)</span><div class="cs-vs-n">' + (m.skillAtk ? n0(m.skillAtk) : '없음') + icon('arrow_forward') + (rg ? n0(rg.max) : '—') + '</div>' +
      (rg && m.skillAtk ? diffHTML(rg.max - m.skillAtk, pctOf(rg.max - m.skillAtk, m.skillAtk)) : '') + '</div>' : '';
    const off = r.items.filter(x => !x.on);
    const offH = off.length ? '<p class="cs-warn">' + icon('block') + '착용 안 되는 장비 ' + off.length + '개 — 계산에서 빠졌어요(' + E(off.map(x => CC().SLOT_BY_ID[x.slot].name).join(' · ')) + ')</p>' : '';
    const chgH = '<div class="cs-lb">' + (last ? '마지막 기록(' + E(when(last.at).slice(5)) + ') 이후 바뀐 것' + (chg.length ? '' : ' — 없음') : '아직 기록이 없어요 — 「세팅 저장」으로 지금을 남겨 두세요') + '</div>' +
      (chg && chg.length ? '<div class="cs-chg">' + chg.map(x => '<span>' + E(x.label) + ' ' + diffHTML(x.d) + '</span>').join('') + '</div>' : '');
    return '<aside class="card cs-res" aria-label="계산 결과"><div class="cs-lb">예상 스공 · ' + E(p.name) + '</div>' + big + nbRow + vs + offH + chgH +
      '<div class="cs-res-act"><button type="button" class="btn btn-primary" data-cs-act="saveDlg">' + icon('save') + '세팅 저장</button>' +
      (m ? '<button type="button" class="btn btn-fill" data-cs-act="applyDlg">' + icon('sync_alt') + '등록 스공에 반영…</button>' : '') +
      (inSheet ? '' : '<button type="button" class="btn-link" data-cs-act="sheet">자세히 비교 · 성장 기록</button>') + '</div>' +
      notesHTML(r.why.concat(r.warnings)) + '<p class="cs-note">' + icon('verified') + E(basisText(r)) + ' · 계산 판 ' + E(r.formula) + '</p></aside>';
  }
  // ── 결과 시트 — 비교 · 성장 기록(폰은 결과 카드도 여기) ──
  function cmpTargets(c, p){
    const t = [['nobuff', '버프 끈 상태(도핑 전)']];
    if(S.prev && S.prev.char.id === c.id && S.prev.preset.id === p.id) t.unshift(['prev', '직전 변경 전']);
    c.presets.filter(x => x.id !== p.id).forEach(x => t.push(['ps:' + x.id, '다른 세팅 · ' + x.name]));
    c.history.slice().reverse().forEach(h => t.push(['hs:' + h.id, '기록 · ' + when(h.at) + (h.memo ? ' · ' + h.memo.slice(0, 16) : '')]));
    return t;
  }
  function cmpHTML(c, p, r){
    const t = cmpTargets(c, p);
    if(!t.some(x => x[0] === S.cmp)) S.cmp = t[0][0];
    let rows, note = '';
    if(S.cmp === 'nobuff'){ const b = JSON.parse(JSON.stringify(p)); b.buffs = { main: null, stack: null, hero: null }; rows = CC().compare(calc(c, b), r); }
    else if(S.cmp === 'prev'){ rows = CC().compare(calc(S.prev.char, S.prev.preset), r); }
    else if(S.cmp.indexOf('ps:') === 0){ const o = c.presets.find(x => 'ps:' + x.id === S.cmp); rows = CC().compare(calc(c, o), r); }
    else { const h = c.history.find(x => 'hs:' + x.id === S.cmp); rows = CC().compareSummary(h.sum, CC().summary(r)); if(h.sum.formula !== CC().FORMULA) note = '기록 계산 판 ' + h.sum.formula + ' · 지금 ' + CC().FORMULA + ' — 공식이 달라 차이가 날 수 있습니다'; }
    return '<section class="cs-sec cs-cmp" aria-label="비교"><div class="cs-card-h"><h3 class="cs-h3">비교</h3><select class="krds-select" data-cs-act="cmp" aria-label="비교 대상">' + t.map(x => '<option value="' + E(x[0]) + '"' + (x[0] === S.cmp ? ' selected' : '') + '>' + E(x[1]) + '</option>').join('') + '</select></div>' +
      '<div class="cs-tbl"><table><thead><tr><th></th><th class="r">비교 대상</th><th class="r">지금</th><th class="r">차이</th></tr></thead><tbody>' +
      rows.map(x => '<tr><th scope="row">' + x.label + '</th><td class="r">' + (x.a === null ? '—' : n0(x.a)) + '</td><td class="r">' + (x.b === null ? '—' : n0(x.b)) + '</td><td class="r">' + diffHTML(x.d, (x.key === 'max' || x.key === 'min') ? x.pct : null) + '</td></tr>').join('') +
      '</tbody></table></div>' + (note ? '<p class="cs-note">' + icon('info') + E(note) + '</p>' : '') + '</section>';
  }
  function equipChanges(a, b){
    const out = [];
    SLOT_ORDER.forEach(id => { const x = a && a[id], y = b && b[id];
      const lab = e => e ? e.name + (e.upg ? ' (+' + e.upg + ')' : '') + (e.kind === 'virtual' ? ' · 가상' : '') : '없음';
      if((x && x.code) !== (y && y.code) || (x && x.upg) !== (y && y.upg) || (x && x.kind) !== (y && y.kind)) out.push(CC().SLOT_BY_ID[id].name + ': ' + lab(x) + ' → ' + lab(y)); });
    return out;
  }
  function histHTML(c){
    const H = c.history;
    const rows = H.slice().reverse().map((h, i) => {
      const prevH = H[H.length - 2 - i] || null, mx = h.sum.range ? h.sum.range.max : null, pmx = prevH && prevH.sum.range ? prevH.sum.range.max : null;
      const d = (mx !== null && pmx !== null) ? mx - pmx : null, pct = d !== null && pmx ? Math.round(d / pmx * 10000) / 100 : null;
      const chg = prevH ? equipChanges(prevH.equip, h.equip) : [];
      return '<li class="cs-hrow"><div class="cs-hmain"><span class="cs-hdate">' + E(when(h.at)) + '</span><b>' + (h.sum.range ? n0(h.sum.range.min) + ' ~ ' + n0(h.sum.range.max) : '스공 없음') + '</b>' +
        (prevH ? diffHTML(d, pct) : '<span class="cs-sub">첫 기록</span>') + '<span class="cs-sub">' + E(h.presetName) + ' · Lv ' + h.sum.level + ' · 공 ' + n0(h.sum.atk) + ' · 판 ' + E(h.sum.formula) + '</span>' +
        '<button type="button" class="btn-link cs-hdel" data-cs-act="delSnap" data-id="' + E(h.id) + '" aria-label="이 기록 지우기">' + icon('delete') + '</button></div>' +
        (h.memo ? '<p class="cs-hmemo">' + E(h.memo) + '</p>' : '') + (chg.length ? '<ul class="cs-hchg">' + chg.map(t => '<li>' + E(t) + '</li>').join('') + '</ul>' : '') + '</li>';
    }).join('');
    let pair = '';
    if(H.length >= 2){
      const ids = H.map(h => h.id);
      if(ids.indexOf(S.ha) < 0) S.ha = ids[ids.length - 2];
      if(ids.indexOf(S.hb) < 0) S.hb = ids[ids.length - 1];
      const A = H.find(h => h.id === S.ha), B = H.find(h => h.id === S.hb), opt = sel => H.map(h => '<option value="' + E(h.id) + '"' + (h.id === sel ? ' selected' : '') + '>' + E(when(h.at)) + (h.memo ? ' · ' + E(h.memo.slice(0, 14)) : '') + '</option>').join('');
      const rows2 = CC().compareSummary(A.sum, B.sum), chg = equipChanges(A.equip, B.equip);
      pair = '<div class="cs-pair"><div class="cs-row"><label class="cs-f"><span>앞 기록</span><select class="krds-select" data-cs-act="ha">' + opt(S.ha) + '</select></label><label class="cs-f"><span>뒤 기록</span><select class="krds-select" data-cs-act="hb">' + opt(S.hb) + '</select></label></div>' +
        '<div class="cs-tbl"><table><thead><tr><th></th><th class="r">앞</th><th class="r">뒤</th><th class="r">차이</th></tr></thead><tbody>' + rows2.map(x => '<tr><th scope="row">' + x.label + '</th><td class="r">' + (x.a === null ? '—' : n0(x.a)) + '</td><td class="r">' + (x.b === null ? '—' : n0(x.b)) + '</td><td class="r">' + diffHTML(x.d, (x.key === 'max' || x.key === 'min') ? x.pct : null) + '</td></tr>').join('') + '</tbody></table></div>' +
        (chg.length ? '<ul class="cs-hchg">' + chg.map(t => '<li>' + E(t) + '</li>').join('') + '</ul>' : '<p class="cs-sub">장비 변화 없음</p>') +
        (A.sum.formula !== B.sum.formula ? '<p class="cs-note">' + icon('info') + '두 기록의 계산 판이 다릅니다(' + E(A.sum.formula) + ' · ' + E(B.sum.formula) + ')</p>' : '') + '</div>';
    }
    return '<section class="cs-sec cs-hist" aria-label="성장 기록"><div class="cs-card-h"><h3 class="cs-h3">성장 기록</h3><button type="button" class="btn btn-fill btn-sm" data-cs-act="saveDlg">' + icon('bookmark_add') + '지금 세팅 저장</button></div>' +
      '<p class="cs-sub">저장한 순간의 값만 남습니다 · 지난 기록을 만들어 넣지 않습니다</p>' +
      (H.length ? '<ul class="cs-hlist">' + rows + '</ul>' : '<p class="cs-sub">아직 기록이 없습니다 — 세팅을 바꿀 때마다 「세팅 저장」을 누르면 변화가 쌓입니다.</p>') + pair + '</section>';
  }
  function sheetHTML(c, p, r){
    return scrim() + '<section class="cs-sheet" role="dialog" aria-modal="true" aria-label="계산 결과 · ' + E(c.name) + '" data-cs-layer>' +
      '<div class="cs-layer-h"><h2 class="cs-h">계산 결과 · ' + E(c.name) + '</h2>' + closeBtn() + '</div>' +
      '<div class="cs-layer-b"><div class="cs-sheet-res">' + resHTML(c, p, r, true) + '</div>' + cmpHTML(c, p, r) + histHTML(c) + '</div></section>';
  }
  // ── 저장 확인창 — 성장 기록에 남긴다(이 브라우저 · 등록 스공 그대로) ──
  function saveDlgHTML(c, p, r){
    return scrim() + '<section class="cs-dlg" role="dialog" aria-modal="true" aria-labelledby="csDlgT" data-cs-layer><div class="cs-layer-h"><h2 class="cs-h" id="csDlgT">세팅 저장</h2>' + closeBtn() + '</div>' +
      '<p class="cs-sub">지금 세팅 「' + E(p.name) + '」을 성장 기록에 남겨요 — 이 브라우저에만 저장되고 등록 스공은 바뀌지 않아요</p>' +
      '<div class="cs-dlg-big' + (isRef(r.grade) ? ' is-ref' : '') + '">' + (r.range ? n0(r.range.min) + ' ~ ' + n0(r.range.max) : '스공 계산 안 함') + '</div><div class="cs-chips">' + chip(r.grade) + '</div>' +
      '<label class="cs-f"><span>메모(선택)</span><input class="rd-form-input" data-cs-memo maxlength="200" placeholder="예: 장공 7작 끼움" value="' + E(S.memo) + '"></label>' +
      '<div class="cs-dlg-f"><button type="button" class="btn btn-fill" data-cs-act="close">취소</button><button type="button" class="btn btn-primary" data-cs-act="snap">' + icon('bookmark_add') + '저장</button></div></section>';
  }
  // ── 등록 스공 반영 확인창 — A 바로 · B 체크 뒤 · C/D 불가 · 기본 기준 「버프 포함 최대」 · 쓰기는 사용자가 누를 때 한 번(내 캐릭터 저장 경로 _mcPersist) ──
  const SK_MAX = 30000;   // 내 캐릭터 스공 칸과 같은 상한(app.js mcSetAtk · mcFormSave)
  function applyInfo(c, p, r){
    const m = linkedOf(c), basis = S.basis === 'nobuff' ? 'nobuff' : 'buff', rg = basis === 'nobuff' ? r.rangeNoBuff : r.range;
    const v = rg ? rg.max : null, g = r.grade;
    let block = '';
    if(!m) block = '내 캐릭터와 연결된 캐릭터만 반영할 수 있어요';
    else if(!rg) block = '스공을 계산하지 않은 세팅은 반영할 수 없어요';
    else if(g === 'C' || g === 'D') block = '확인되지 않은 공식(' + g + ')으로 낸 값은 반영할 수 없어요';
    else if(v > SK_MAX) block = n0(SK_MAX) + '을 넘는 값은 등록할 수 없어요';
    else if(v === m.skillAtk) block = '등록 스공이 이미 같은 값이에요';
    return { m, basis, v, g, block, needAck: g === 'B' };
  }
  function applyDlgHTML(c, p, r){
    const a = applyInfo(c, p, r), m = a.m, can = !a.block && (!a.needAck || S.ack);
    const opt = (k, l, sub, rg) => '<label class="cs-opt' + (a.basis === k ? ' is-on' : '') + '"><input type="radio" name="csBasis" data-cs-basis="' + k + '"' + (a.basis === k ? ' checked' : '') + (rg ? '' : ' disabled') + '>' +
      '<span class="cs-opt-t"><b>' + l + '</b><small>' + sub + '</small></span><b class="cs-opt-v">' + (rg ? n0(rg.max) : '—') + '</b></label>';
    return scrim() + '<section class="cs-dlg" role="dialog" aria-modal="true" aria-labelledby="csDlgT" data-cs-layer><div class="cs-layer-h"><h2 class="cs-h" id="csDlgT">등록 스공을 바꿀까요?</h2>' + closeBtn() + '</div>' +
      '<div class="cs-ap-big"><s aria-label="지금 등록 스공">' + (m && m.skillAtk ? n0(m.skillAtk) : '없음') + '</s>' + icon('arrow_forward') + '<b aria-label="바뀔 값">' + (a.v !== null ? n0(a.v) : '—') + '</b></div>' +
      '<div class="cs-ap-g">' + chip(a.g) + '<span class="cs-sub">' + E(basisText(r)) + '</span></div>' + notesHTML(r.why) +
      '<div class="cs-opts" role="radiogroup" aria-label="반영 기준">' + opt('buff', '버프 포함 최대', '지금 켠 버프 기준 · 게임 능력치 창과 같은 기준', r.range) + opt('nobuff', '버프 전 최대', '도핑 없이', r.rangeNoBuff) + '</div>' +
      (a.needAck && !a.block ? '<div class="cs-ap-warn">' + icon('warning') + '<div><b>게임 화면과 아직 맞춰 보지 않은 공식(B)이에요</b><span>실제 스공과 다를 수 있어요 — 공대장이 이 값을 보고 판단하니 확인하고 반영하세요</span>' +
        '<label class="cs-check"><input type="checkbox" data-cs-ack' + (S.ack ? ' checked' : '') + '> 실제와 다를 수 있음을 알고 반영합니다</label></div></div>' : '') +
      (a.block ? '<p class="cs-warn">' + icon('block') + E(a.block) + '</p>' : '') +
      '<p class="cs-note">' + icon('groups') + '공대 모집 · 지원서에 보이는 스공이 이 값으로 바뀝니다 · 출처 「세팅 시뮬 · ' + E(p.name) + '」가 함께 적혀요 · 언제든 내 캐릭터에서 직접 고칠 수 있어요</p>' +
      '<div class="cs-dlg-f"><button type="button" class="btn btn-fill" data-cs-act="close">취소</button><button type="button" class="btn btn-primary" data-cs-act="applyGo"' + (can ? '' : ' disabled') + '>' + (a.v !== null && !a.block ? n0(a.v) + '(으)로 바꾸기' : '바꿀 수 없음') + '</button></div></section>';
  }
  function enhBannerHTML(){
    const e = S.enh; if(!e || !e.last) return '';
    const c = S.st.chars.find(x => x.id === e.charId); if(!c) return '';
    return '<div class="card cs-enh-note" role="status">' + icon('auto_fix_high') + '<span>강화 시뮬 결과가 있습니다 — ' + E(c.name) + ' · ' + E(CC().SLOT_BY_ID[e.slot].name) + ' · ' + E((lookup(e.code) || {}).name || e.code) + ' ' + E(enhText(e.last)) + '</span>' +
      '<button type="button" class="btn btn-primary btn-sm" data-cs-act="enhApply">세팅에 적용</button><button type="button" class="btn btn-fill btn-sm" data-cs-act="enhDrop">버리기</button></div>';
  }
  function layerHTML(c, p, r){
    if(S.layer === 'sheet') return sheetHTML(c, p, r);
    if(S.layer === 'save') return saveDlgHTML(c, p, r);
    if(S.layer === 'apply') return linkedOf(c) ? applyDlgHTML(c, p, r) : '';
    return '';
  }
  // 무기 종류가 바뀌는 고르기 — 확인창(투사체 빠짐 · 계산 등급 · 예상 최대) · 서랍 위에 뜬다(발견 ①)
  function confirmHTML(){
    const x = S.cf; if(!x) return '';
    return '<div class="cs-scrim is-cf" data-cs-act="cfClose" aria-hidden="true"></div><section class="cs-dlg cs-cf" role="dialog" aria-modal="true" aria-labelledby="csCfT" data-cs-cf><div class="cs-layer-h"><h2 class="cs-h" id="csCfT">무기 종류가 바뀌어요</h2><button type="button" class="cs-x" data-cs-act="cfClose" aria-label="닫기">' + icon('close') + '</button></div>' +
      '<div class="cs-tbl"><table><tbody><tr><th scope="row">무기</th><td class="r">' + E(x.fromT) + ' → ' + E(x.toT) + '</td></tr>' + (x.ammo ? '<tr><th scope="row">투사체</th><td class="r">' + E(x.ammo) + ' → 빠짐</td></tr>' : '') +
      '<tr><th scope="row">계산 등급</th><td class="r">' + x.g0 + ' → ' + x.g1 + '</td></tr><tr><th scope="row">예상 최대 스공</th><td class="r">' + (x.m0 === null ? '—' : n0(x.m0)) + ' → ' + (x.m1 === null ? '—' : n0(x.m1)) + '</td></tr></tbody></table></div>' +
      (x.g1 !== x.g0 ? '<p class="cs-warn">' + icon('warning') + E(x.toT) + ' 계산은 ' + E(GRADE[x.g1][1]) + '(' + x.g1 + ')이라 등록 스공 반영에 제한이 생길 수 있어요</p>' : '') +
      '<div class="cs-dlg-f"><button type="button" class="btn btn-fill" data-cs-act="cfClose">취소</button><button type="button" class="btn btn-primary" data-cs-act="cfGo">바꾸기</button></div></section>';
  }
  const isMob = () => matchMedia('(max-width: 768px)').matches;
  const dtOpen = () => (S.dt === null ? !isMob() : S.dt);
  function html(){
    if(!S.ready) return '<p class="cs-sub">불러오는 중…</p>';
    const c = ch();
    if(!c){ S.layer = null; S.cf = null; return headHTML() + emptyHTML(); }
    const p = ps(), r = calc(c, p); S.last = r;
    return headHTML() + enhBannerHTML() + crumbHTML(c) + skHTML(c, p, r) + stripHTML(c, r) +
      '<div class="cs-sim"><div class="cs-gcol"><div class="cs-game t-' + S.gtab + (dtOpen() ? ' dt-open' : '') + '">' + eqWinHTML(c, p, r) + stWinHTML(c, p, r) + dtWinHTML(c, r) + '</div>' +
      '<p class="cs-unoff">로그지지 시뮬레이터 · 비공식 — 게임 화면이 아니에요<span class="cs-unoff-lg"> · +N 색 = 강화 등급 · 점선 칸 = 가상 장비 · 붉은 테 = 착용 안 됨</span></p></div>' +
      '<div class="cs-help">' + (S.layer === 'drawer' ? drawerHTML(c, p, r) : '') + buffsHTML(c, p, r) + calcCardHTML(c, p, r) + manageHTML(c, p) + '</div></div>' +
      '<div class="cs-layer' + (S.layer ? ' is-' + S.layer : '') + '">' + layerHTML(c, p, r) + '</div>' + confirmHTML();
  }
  // 창 배율 --u(창 단위 1 = u px) — PC: 게임 창 칸 폭에 맞춤(1 ~ 1.8) · 폰: 장비창 + 오른쪽 투사체 칸이 폭에, 장비창(286) + 비공식 줄이 첫 화면 남은 높이에 맞게
  //   폰은 고정 부품(앵커 광고 --lz-anchor-h)이 장비 칸을 덮지 않는 것이 먼저 — 높이가 모자라면 칸을 줄인다(칸 하한 36px · 작은 화면은 위 줄도 줄임: charset.css max-height 700)
  const U_MIN = 36 / 31;
  function fit(){
    const el = root(), g = el && el.querySelector('.cs-game'); if(!g) return;
    let u;
    if(isMob()){
      const ad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lz-anchor-h')) || 0;
      const nt = el.querySelector('.cs-unoff'), note = (nt ? nt.getBoundingClientRect().height + parseFloat(getComputedStyle(nt).marginTop) : 0) + 2;
      const top = g.getBoundingClientRect().top + (window.scrollY || 0);
      const wCap = Math.min(2, g.parentElement.clientWidth / 210), hCap = (innerHeight - ad - top - note) / 286;
      u = Math.max(Math.min(U_MIN, wCap), Math.min(wCap, hCap));
    } else u = Math.max(1, Math.min(1.8, g.parentElement.clientWidth / (dtOpen() ? 520 : 358)));
    el.style.setProperty('--u', u.toFixed(3) + 'px');
  }
  function render(){
    const el = root(); if(!el || !active()) return;
    const f = document.activeElement, key = f && el.contains(f) ? (['data-cs-f','data-cs-stat','data-cs-base','data-cs-extra','data-cs-inst','data-cs-memo','data-cs-q','data-cs-basis','data-cs-ack'].map(a => f.hasAttribute(a) ? '[' + a + (f.getAttribute(a) ? '="' + f.getAttribute(a) + '"' : '') + ']' : '').join('') || (f.getAttribute('data-cs-act') ? '[data-cs-act="' + f.getAttribute('data-cs-act') + '"]' + (f.dataset.slot ? '[data-slot="' + f.dataset.slot + '"]' : '') + (f.dataset.buff ? '[data-buff="' + f.dataset.buff + '"]' : '') + (f.dataset.k ? '[data-k="' + f.dataset.k + '"][data-d="' + f.dataset.d + '"]' : '') + (f.dataset.tab ? '[data-tab="' + f.dataset.tab + '"]' : '') : '')) : '';
    const opened = S.layer && S.layer !== S._shown; S._shown = S.layer;
    const cfOpen = !!S.cf && S._cf !== S.cf; S._cf = S.cf;
    el.innerHTML = html(); fit();
    document.documentElement.classList.toggle('cs-lock', (!!S.layer && S.layer !== 'drawer') || !!S.cf);   // 막는 층(시트 · 확인창)이 떠 있으면 뒤 화면 스크롤을 멈춘다
    if(cfOpen){ const b = el.querySelector('[data-cs-cf] [data-cs-act=cfGo]'); if(b){ try{ b.focus({ preventScroll: true }); }catch(_){} } return; }
    if(opened){
      const d = S.layer === 'drawer' && !isMob() && el.querySelector('.cs-help .cs-drawer');   // PC 서랍은 도우미 칸 제자리 — 화면 밖이면 보이게(≥1200)
      if(d && getComputedStyle(d).position === 'relative'){ const rc = d.getBoundingClientRect(); if(rc.top < 0 || rc.top > innerHeight - 120){ try{ d.scrollIntoView({ block: 'start' }); }catch(_){} } }
      const b = ['[data-cs-memo]', '[data-cs-q]', '.cs-x'].map(x => el.querySelector('[data-cs-layer] ' + x)).find(Boolean); if(b){ try{ b.focus({ preventScroll: true }); }catch(_){} } return;
    }   // 처음 초점 — 메모 · 찾기 · 닫기 순
    if(key){ const b = el.querySelector(key); if(b){ try{ b.focus({ preventScroll: true }); if(b.setSelectionRange && b.type === 'search'){ const n = b.value.length; b.setSelectionRange(n, n); } }catch(_){} } }
  }

  // ── 동작 ──
  function newChar(o){
    const r = ST().addChar(S.st, Object.assign({ name: '새 캐릭터', job: '', level: 1 }, o || {}));
    if(!r.ok){ toast('캐릭터는 ' + ST().LIMIT.chars + '개까지 만들 수 있습니다'); return; }
    S.sel = 'weapon'; S.prev = null; S.layer = null; dirty(); render();
  }
  function importMy(key){
    const m = myChars().find(x => x.key === key); if(!m) return;
    const have = m.cid ? S.st.chars.find(c => c.linkCid === m.cid) : null;
    if(have){ S.st.cur = have.id; dirty(); render(); toast('이미 가져온 캐릭터입니다 — 그 캐릭터를 열었습니다'); return; }
    newChar({ name: m.name, job: m.cls, family: famOf(m.cls), level: m.level || 1, linkCid: m.cid, masteryPct: m.level >= 30 ? 60 : 10 });
    toast('「' + m.name + '」을 가져왔습니다 — ' + (m.level ? '' : '레벨 · ') + '순수 스탯은 직접 넣어 주세요(내 캐릭터에는 ' + (m.level ? '' : '레벨 · ') + '스탯이 없습니다)');   // [2026-12-10] 레벨 안 적은 캐릭터는 Lv 1 로 시작 — 레벨도 넣으라고 알림
  }
  function pick(code, sure){
    const c = ch(), p = ps(), id = slotFor(S.sel, code);   // 상의 칸은 상의 · 한벌옷 둘 다 고른다 — 코드 앞자리로 칸을 정한다
    const w0 = p.equip.weapon, pf = x => Math.floor(x / 10000);
    if(id === 'weapon' && w0 && pf(w0.code) !== pf(code) && !sure){   // [발견 ①] 무기 종류가 바뀌면 먼저 확인창 — 같은 엔진으로 바꾼 뒤 값을 미리 보여 준다(저장 0)
      const eq = Object.assign({}, p.equip, { weapon: { code, delta: {}, upg: 0, tucLeft: null, kind: 'real', origin: 'db' } });
      const am = eq.ammo && !CC().ammoFits(code, eq.ammo.code) ? eq.ammo : null; if(am) delete eq.ammo;
      const r0 = S.last || calc(c, p), r1 = calc(c, Object.assign({}, p, { equip: eq }));
      S.cf = { code, fromT: (CC().WEAPON[pf(w0.code)] || {}).t || '', toT: (CC().WEAPON[pf(code)] || {}).t || '', ammo: am ? ((lookup(am.code) || {}).name || '') : '', g0: r0.grade, g1: r1.grade, m0: r0.range ? r0.range.max : null, m1: r1.range ? r1.range.max : null };
      return render();
    }
    S.q = ''; S.sel = id;
    change(() => {
      ST().setEquip(c, id, { code, delta: {}, upg: 0, tucLeft: null, kind: 'real', origin: 'db' });
      if(id === 'overall'){ ['top','bottom'].forEach(s => { if(p.equip[s]){ delete p.equip[s]; toast('한벌옷을 입어 상의 · 하의를 뺐습니다'); } }); }
      if((id === 'top' || id === 'bottom') && p.equip.overall){ delete p.equip.overall; toast('상의 · 하의를 입어 한벌옷을 뺐습니다'); }
      if(id === 'weapon'){ const w = CC().weaponInfo(code); if(w && w.twoHand && p.equip.shield){ delete p.equip.shield; toast('두손 무기라 방패를 뺐습니다'); }
        if(p.equip.ammo && !CC().ammoFits(code, p.equip.ammo.code)){ delete p.equip.ammo; toast('무기에 맞지 않는 투사체를 뺐습니다'); } }
      if(id === 'shield' && p.equip.weapon){ const w = CC().weaponInfo(p.equip.weapon.code); if(w && w.twoHand) toast('두손 무기와 방패는 함께 쓸 수 없습니다 — 방패는 계산에서 빠집니다'); }
    });
  }
  function setStat(k, val){
    const p = ps(), inst = p.equip[S.sel]; if(!inst) return;
    const row = lookup(inst.code), base = (row && row.stats && typeof row.stats[k] === 'number') ? row.stats[k] : 0;
    const v = Number(val); if(!Number.isFinite(v)) return render();
    change(() => { const d = Object.assign({}, inst.delta); const dv = Math.round(v) - base; if(dv) d[k] = dv; else delete d[k];
      ST().setEquip(ch(), S.sel, Object.assign({}, inst, { delta: d, origin: inst.origin === 'enh' ? 'enh' : 'manual' })); });
  }
  async function exportFile(){
    const c = ch(); const txt = ST().exportText(S.st, c ? c.id : null);
    try{
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
      a.download = '로그지지_세팅_' + (c ? c.name : '전체') + '.json'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('내보냈습니다(이 캐릭터의 세팅 · 기록)');
    }catch(e){ toast('내보내기에 실패했습니다'); }
    window.__charset.lastExport = txt;
  }
  function importFile(){
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
    inp.onchange = () => { const f = inp.files && inp.files[0]; if(!f) return; const rd = new FileReader(); rd.onload = () => importText(String(rd.result || '')); rd.onerror = () => toast('파일을 읽지 못했습니다'); rd.readAsText(f); };
    inp.click();
  }
  function importText(text){
    if(S.status === 'newer'){ toast('읽기 전용 상태에서는 가져올 수 없습니다'); return { ok: false }; }
    const r = ST().importText(text);
    if(!r.ok){ toast('가져오지 못했습니다 — ' + r.errors[0]); return r; }
    const m = ST().mergeChars(S.st, r.chars);
    dirty(); render();
    toast('캐릭터 ' + m.added + '개를 덧붙였습니다' + (m.skipped ? ' · 자리가 없어 ' + m.skipped + '개 건너뜀' : '') + (r.errors.length ? ' · 읽지 못한 ' + r.errors.length + '개 건너뜀' : ''));
    return Object.assign({ added: m.added }, r);
  }
  function snap(){
    const c = ch(), p = ps(), r = S.last || calc(c, p);
    const eq = {}; r.items.forEach(x => { eq[x.slot] = { code: x.code, name: x.name, upg: x.upg, kind: x.kind }; });
    const h = ST().addSnapshot(c, CC().summary(r), eq, S.memo);
    if(!h){ toast('기록하지 못했습니다'); return; }
    S.memo = ''; if(S.layer === 'save') S.layer = null; dirty(); render(); toast('지금 세팅을 성장 기록에 남겼습니다');
  }

  // ── 강화 연결(강화 시뮬 코드는 그대로 · _enh 를 읽기만) ──
  const enhText = l => (l.upg ? '+' + l.upg + ' · ' : '') + (Object.keys(l.delta).length ? Object.keys(l.delta).map(k => ({ incPAD:'공', incMAD:'마', incSTR:'STR', incDEX:'DEX', incINT:'INT', incLUK:'LUK', incACC:'명중', incEVA:'회피', incPDD:'물방', incMDD:'마방', incMHP:'HP', incMMP:'MP', incSpeed:'이속', incJump:'점프' }[k] || k) + ' ' + sgn(l.delta[k])).join(' · ') : '순정과 같음');
  function enhSave(){ try{ if(S.enh) sessionStorage.setItem(ENH_KEY, JSON.stringify(S.enh)); else sessionStorage.removeItem(ENH_KEY); }catch(_){} }
  function enhRead(){
    const e = S.enh; if(!e) return;
    let cur = null; try{ cur = (typeof _enh !== 'undefined') ? _enh : null; }catch(_){ cur = null; }
    if(cur && cur.code === e.code && typeof _enhVirtualStats === 'function'){
      const v = _enhVirtualStats(), base = cur.base || {}, delta = {};
      CC().INC.forEach(k => { const d = (typeof v[k] === 'number' ? v[k] : 0) - (typeof base[k] === 'number' ? base[k] : 0); if(d) delta[k] = d; });
      const used = typeof _enhUsed === 'function' ? _enhUsed() : 0;
      e.last = { delta, upg: cur.plus || 0, tucLeft: typeof cur.tuc === 'number' ? cur.tuc : null, used };
      enhSave();
    }
    enhBar();
  }
  function enhBar(){
    let bar = document.getElementById('csEnhBar');
    const e = S.enh, onItem = e && new RegExp('^#item/' + e.code + '$').test(location.hash || '');
    if(!onItem){ if(bar) bar.remove(); return; }
    if(!bar){ bar = document.createElement('div'); bar.id = 'csEnhBar'; bar.className = 'cs-enh-bar'; bar.setAttribute('role', 'status'); document.body.appendChild(bar);
      bar.addEventListener('click', ev => { const b = ev.target.closest('[data-cs-act]'); if(!b) return; act(b.getAttribute('data-cs-act'), b); }); }
    const txt = '세팅 시뮬 연결 중 · ' + CC().SLOT_BY_ID[e.slot].name + ' — ' + (e.last ? enhText(e.last) : '주문서를 발라 보세요');
    const h = icon('link') + '<span>' + E(txt) + '</span><button type="button" class="btn btn-primary btn-sm" data-cs-act="enhApply">세팅에 적용하고 돌아가기</button><button type="button" class="btn btn-fill btn-sm" data-cs-act="enhCancel">취소</button>';
    if(bar.getAttribute('data-h') !== h){ bar.innerHTML = h; bar.setAttribute('data-h', h); }
  }
  function enhWatch(){ clearInterval(S.enhT); if(!S.enh) return; S.enhT = setInterval(() => { if(!S.enh){ clearInterval(S.enhT); enhBar(); return; } enhRead(); }, 400); }
  function toEnh(){
    const c = ch(), p = ps(), inst = p.equip[S.sel]; if(!inst) return;
    S.enh = { charId: c.id, presetId: p.id, slot: S.sel, code: inst.code, last: null }; enhSave(); enhWatch();
    location.hash = '#item/' + inst.code;
  }
  function enhApply(){
    const e = S.enh; if(!e) return;
    enhRead();
    const c = S.st.chars.find(x => x.id === e.charId), p = c && c.presets.find(x => x.id === e.presetId);
    if(!c || !p){ toast('강화를 시작한 세팅을 찾지 못했습니다'); S.enh = null; enhSave(); enhBar(); return; }
    const l = e.last || { delta: {}, upg: 0, tucLeft: null };
    S.st.cur = c.id; c.cur = p.id; S.sel = e.slot;
    S.prev = { char: JSON.parse(JSON.stringify(c)), preset: JSON.parse(JSON.stringify(p)) }; S.cmp = 'prev'; S.layer = 'sheet';   // 돌아오면 결과 시트에서 「직전 변경 전」과 바로 비교
    ST().setEquip(c, e.slot, { code: e.code, delta: l.delta, upg: l.upg, tucLeft: l.tucLeft, kind: 'virtual', origin: 'enh' });
    S.enh = null; enhSave(); clearInterval(S.enhT); enhBar(); dirty();
    toast('강화 결과를 세팅에 넣었습니다 — 「직전 변경 전」과 비교합니다');
    if(!/^#charset/.test(location.hash || '')) location.hash = '#charset'; else render();
  }
  function enhCancel(){ S.enh = null; enhSave(); clearInterval(S.enhT); enhBar(); render(); }

  // ── 등록 스공 반영 — 사용자가 확인창에서 누를 때 한 번 · 대상 = 이 세팅 캐릭터의 linkCid 와 같은 내 캐릭터 한 명(쓰는 순간 다시 찾는다) ──
  async function applyGo(){
    const c = ch(), p = c && ps(); if(!c || !p) return;
    const r = calc(c, p), a = applyInfo(c, p, r);
    if(a.block || (a.needAck && !S.ack)){ render(); return; }
    const arr = (window._myCharsData || []).filter(Boolean);
    const i = arr.findIndex(x => x && !x.demo && x.cid && x.cid === c.linkCid);
    if(i < 0 || arr.some(x => x && x.demo)){ toast('내 캐릭터에서 이 캐릭터를 찾지 못해 반영하지 않았습니다'); return; }
    if(typeof _mcPersist !== 'function'){ toast('지금은 반영할 수 없습니다 — 새로고침해 주세요'); return; }
    const old = Number(arr[i].skillAtk) || 0;
    arr[i].skillAtk = a.v; arr[i].manual = true;
    arr[i].atkSrc = { by: 'charset', v: a.v, preset: String(p.name).slice(0, 30), grade: a.g, basis: a.basis, formula: r.formula, at: Date.now() };
    window._myCharsData = arr;
    S.layer = null; S.ack = false; render();
    toast('등록 스공을 ' + n0(old) + ' → ' + n0(a.v) + '(으)로 바꿨습니다');   // 저장이 실패하면 _mcPersist 가 제 안내를 뒤에 띄운다
    try{ await _mcPersist(); }catch(e){ console.error('[charset apply]', e); }
    writeCards(); render();
  }

  // ── 스펙 카드(이미지) ──
  function cardHTML(c, p, r){
    const pr = r.range;
    const rows = SLOT_ORDER.map(id => r.items.find(x => x.slot === id)).filter(Boolean).filter(x => x.on).map(x => {
      const g = gradeOf(p.equip[x.slot]), gc = g && g.key && g.key !== 'white' ? ' style="color:var(--grade-' + g.key + ')"' : '';
      return '<li><img src="' + E(iconURL(x.code)) + '" alt="" crossorigin="anonymous"><span class="cs-cd-slot">' + E(CC().SLOT_BY_ID[x.slot].name) + '</span><span class="cs-cd-nm"' + gc + '>' + E(x.name) + (x.upg ? ' (+' + x.upg + ')' : '') + '</span>' +
        (x.kind === 'virtual' ? '<span class="nb-chip cs-kind is-virtual">가상</span>' : '') + '<span class="cs-cd-st">' + E(statLine(x.eff)) + '</span></li>'; }).join('');
    const buffs = r.buffs.map(b => '<img src="' + E(buffIcon(b.key)) + '" alt="' + E(b.name) + '" title="' + E(b.name) + '">').join('');
    const virt = r.items.some(x => x.on && x.kind === 'virtual');
    return '<div class="cs-cd" data-cs-card><div class="cs-cd-top"><span class="cs-cd-brand">MAPLELOG <small>로그지지 · 세팅 시뮬레이터</small></span><span class="cs-cd-date">' + E(when(Date.now()).slice(0, 10)) + '</span></div>' +
      '<div class="cs-cd-who"><b>' + E(c.name) + '</b><span>Lv ' + c.level + ' · ' + E(c.job || '직업 미정') + '</span></div>' +
      '<div class="cs-cd-range"><span class="cs-cd-lab">스공</span><b>' + (pr ? n0(pr.min) + ' ~ ' + n0(pr.max) : '계산 안 됨') + '</b>' + chip(r.grade) + '</div>' +
      (r.rangeNoBuff && pr && r.buffs.length ? '<div class="cs-cd-sub">버프 전 ' + n0(r.rangeNoBuff.min) + ' ~ ' + n0(r.rangeNoBuff.max) + (buffs ? '<span class="cs-cd-buffs">' + buffs + '</span>' : '') + '</div>' : '') +
      '<div class="cs-cd-stats">' + ['STR','DEX','INT','LUK'].map(k => '<div><span>' + k + '</span><b>' + n0(r.stats[k].total) + '</b></div>').join('') + '<div><span>공격력</span><b>' + n0(r.atk.total) + '</b></div><div><span>마력</span><b>' + n0(r.mad.total) + '</b></div>' +
      '<div><span>장비 명중</span><b>' + sgn(r.acc.equip) + '</b></div><div><span>장비 회피</span><b>' + sgn(r.eva.equip) + '</b></div></div>' +
      '<ul class="cs-cd-eq">' + (rows || '<li class="cs-cd-none">착용한 장비가 없습니다</li>') + '</ul>' +
      '<div class="cs-cd-foot">세팅 「' + E(p.name) + '」 · 계산 판 ' + E(r.formula) + (virt ? ' · 가상 장비 포함' : '') + (r.grade !== 'A' ? ' · ' + E(GRADE[r.grade][1]) + ' 계산' : '') + ' · 명중 · 회피는 장비 합 · maplelog.gg</div></div>';
  }
  async function makeCard(mode){
    if(S.busy) return; const c = ch(), p = ps(); if(!c) return;
    S.busy = true;
    try{
      if(typeof _h2cLoad !== 'function' || !(await _h2cLoad())){ toast('이미지 모듈을 불러오지 못했습니다 — 잠시 뒤 다시 시도해 주세요'); return; }
      const r = calc(c, p), theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const host = document.createElement('div'); host.className = 'cs-cd-host'; host.setAttribute('aria-hidden', 'true'); host.innerHTML = cardHTML(c, p, r);
      const card = host.firstChild; card.setAttribute('data-theme', theme);
      card.querySelectorAll('img[src*="maplestory.io"]').forEach(im => { const s = im.getAttribute('src') || ''; im.setAttribute('src', s + (s.indexOf('?') < 0 ? '?' : '&') + 'cors=1'); });   // 정산 결과 이미지와 같은 처방(app.js _qsCapture 주석)
      document.body.appendChild(host);
      await Promise.all([...card.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(res => { im.onload = im.onerror = res; setTimeout(res, 8000); })));
      try{ if(document.fonts && document.fonts.ready) await document.fonts.ready; }catch(_){}
      const bg = getComputedStyle(card).backgroundColor || (theme === 'dark' ? '#1a1d23' : '#ffffff');
      const cv = await html2canvas(card, { scale: 2, backgroundColor: bg, useCORS: true, imageTimeout: 15000, logging: false });
      host.remove();
      const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
      if(!blob){ toast('이미지를 만들지 못했습니다'); return; }
      S.png = { w: cv.width, h: cv.height, bytes: blob.size, theme };
      window.__charset.png = S.png;
      if(mode === 'copy' && navigator.clipboard && window.ClipboardItem){
        try{ await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); toast('스펙 카드를 복사했습니다 — 디스코드에 붙여 넣으세요'); return; }catch(_){ /* 막힌 브라우저는 내려받기로 */ }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '로그지지_스펙카드_' + c.name + '.png'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('스펙 카드를 내려받았습니다');
    }catch(e){ console.error('[charset card]', e); toast('이미지를 만들지 못했습니다'); }
    finally{ S.busy = false; document.querySelectorAll('.cs-cd-host').forEach(x => x.remove()); }
  }

  function act(a, b){
    const c = ch(), p = c ? ps() : null;
    switch(a){
      case 'newChar': return newChar();
      case 'delChar':
        if(!c) return;
        if(!confirm('「' + c.name + '」 캐릭터와 세팅 ' + c.presets.length + '개 · 기록 ' + c.history.length + '개를 이 브라우저에서 지울까요? 되돌릴 수 없습니다(내 캐릭터 · 공대 정보는 그대로)')) return;
        ST().removeChar(S.st, c.id); S.prev = null; dirty(); return render();
      case 'sel': S.sel = b.dataset.slot; S.q = ''; S.layer = 'drawer'; return render();
      case 'close': S.layer = null; S.ack = false; return render();
      case 'sheet': S.layer = 'sheet'; return render();
      case 'saveDlg': S.layer = 'save'; return render();
      case 'applyDlg': S.basis = 'buff'; S.ack = false; S.layer = 'apply'; return render();
      case 'applyGo': return applyGo();
      case 'info': S.editInfo = !S.editInfo; return render();
      case 'gtab': S.gtab = b.dataset.tab === 'st' ? 'st' : 'eq'; return render();
      case 'dt': S.dt = !dtOpen(); return render();
      case 'infoOpen': {   // 스탯창 이름 · 직업 · 레벨 · 인기도 칸 → 세팅 관리 카드의 정보 칸(그 칸에 초점)
        S.editInfo = true; render();
        const f = root() && root().querySelector('.cs-info [data-cs-f="' + (b.dataset.f || 'level') + '"]');
        if(f){ try{ f.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); }catch(_){} }
        return;
      }
      case 'cfClose': S.cf = null; return render();
      case 'cfGo': { const x = S.cf; S.cf = null; if(x) pick(x.code, true); return; }
      case 'preset': if(!c || b.dataset.id === c.cur) return; c.cur = b.dataset.id; S.prev = null; S.prevMax = null; dirty(); return render();
      case 'bump': { const k = b.dataset.k, d = Number(b.dataset.d) || 0; if(!c || CC().STATS.indexOf(k) < 0) return;
        return change(() => { c.base[k] = Math.max(0, Math.min(32767, (Number(c.base[k]) || 0) + d)); c.updatedAt = Date.now(); }); }
      case 'pick': return pick(Number(b.dataset.code));
      case 'unequip': return change(() => ST().setEquip(c, S.sel, null));
      case 'pure': return change(() => { const i = p.equip[S.sel]; if(i) ST().setEquip(c, S.sel, Object.assign({}, i, { delta: {}, upg: 0, tucLeft: null, origin: 'db' })); });
      case 'toEnh': return toEnh();
      case 'enhApply': return enhApply();
      case 'enhCancel': case 'enhDrop': return enhCancel();
      case 'buff': { const k = b.dataset.buff, x = buffDefs()[k]; if(!x) return; return change(() => { p.buffs[x.g] = p.buffs[x.g] === k ? null : k; p.updatedAt = Date.now(); }); }
      case 'buffOff': return change(() => { p.buffs = { main: null, stack: null, hero: null }; p.updatedAt = Date.now(); });
      case 'newPreset': { const r = ST().addPreset(c); if(!r.ok) return toast('세팅은 ' + ST().LIMIT.presets + '개까지 만들 수 있습니다'); S.prev = null; dirty(); return render(); }
      case 'dupPreset': { const r = ST().dupPreset(c, p.id); if(!r.ok) return toast('세팅은 ' + ST().LIMIT.presets + '개까지 만들 수 있습니다'); S.prev = null; dirty(); return render(); }
      case 'renamePreset': { const nm = prompt('세팅 이름', p.name); if(nm === null) return; if(!ST().renamePreset(c, p.id, nm)) return toast('이름을 적어 주세요'); dirty(); return render(); }
      case 'resetPreset':
        if(!confirm('「' + p.name + '」의 장비 · 버프 · 직접 입력을 모두 비울까요?')) return;
        return change(() => ST().resetPreset(c, p.id));
      case 'delPreset': {
        if(c.presets.length <= 1) return toast('마지막 세팅은 지울 수 없습니다 — 「초기화」를 쓰세요');
        if(!confirm('「' + p.name + '」 세팅을 지울까요? 되돌릴 수 없습니다')) return;
        ST().deletePreset(c, p.id); S.prev = null; dirty(); return render();
      }
      case 'export': return exportFile();
      case 'import': return importFile();
      case 'card': return makeCard('save');
      case 'snap': return snap();
      case 'delSnap': { if(!confirm('이 기록을 지울까요?')) return; ST().removeSnapshot(c, b.dataset.id); dirty(); return render(); }
    }
  }
  // 고르기(select) · 칸(input change)
  function onChange(ev){
    const t = ev.target; if(!root() || !root().contains(t)) return;
    const c = ch(), p = c ? ps() : null, a = t.getAttribute('data-cs-act');
    if(a === 'pickChar'){   // 캐릭터 고르기 칸 하나 — 「＋ 새 캐릭터」 · 「내 캐릭터에서 가져오기」 묶음도 같은 칸(2.0)
      const v = t.value;
      if(v === '__new'){ t.value = c ? c.id : ''; return newChar(); }
      if(v.indexOf('my:') === 0){ t.value = c ? c.id : ''; return importMy(v.slice(3)); }
      S.st.cur = v; S.prev = null; S.prevMax = null; S.sel = 'weapon'; S.layer = null; S.cf = null; dirty(); return render();
    }
    if(a === 'pickPreset'){   // 폰 세팅 고르기 — PC 의 세팅 칩과 같은 일
      const v = t.value;
      if(v === '__new'){ t.value = p ? p.id : ''; return act('newPreset', t); }
      if(c && v !== c.cur){ c.cur = v; S.prev = null; S.prevMax = null; dirty(); } return render();
    }
    if(t.hasAttribute('data-cs-basis')){ S.basis = t.getAttribute('data-cs-basis'); return render(); }
    if(t.hasAttribute('data-cs-ack')){ S.ack = t.checked; return render(); }
    if(a === 'importMy'){ const v = t.value; t.value = ''; return importMy(v); }
    if(a === 'cmp'){ S.cmp = t.value; return render(); }
    if(a === 'ha'){ S.ha = t.value; return render(); }
    if(a === 'hb'){ S.hb = t.value; return render(); }
    if(t.hasAttribute('data-cs-fit')){ S.fit = t.checked; return render(); }
    const f = t.getAttribute('data-cs-f');
    if(f){
      return change(() => {
        if(f === 'name'){ const v = String(t.value).trim().slice(0, 30); if(v) c.name = v; }
        else if(f === 'job'){ c.job = t.value; c.family = famOf(t.value); p.buffs = { main: null, stack: null, hero: null }; }
        else if(f === 'level'){ const v = Math.round(Number(t.value)); if(Number.isFinite(v)) c.level = Math.max(1, Math.min(250, v)); }
        else if(f === 'fame'){ c.fame = t.value === '' ? null : Math.max(-30000, Math.min(30000, Math.round(Number(t.value) || 0))); }
        else if(f === 'masteryPct'){ const v = Math.round(Number(t.value)); if(Number.isFinite(v)) c.masteryPct = Math.max(10, Math.min(90, v)); }
        c.updatedAt = Date.now();
      }, f === 'name');
    }
    const bs = t.getAttribute('data-cs-base');
    if(bs) return change(() => { const v = Math.round(Number(t.value)); if(Number.isFinite(v)) c.base[bs] = Math.max(0, Math.min(32767, v)); c.updatedAt = Date.now(); });
    const ex = t.getAttribute('data-cs-extra');
    if(ex) return change(() => { const v = Math.round(Number(t.value)); p.extra[ex] = Number.isFinite(v) ? Math.max(-999, Math.min(9999, v)) : 0; p.updatedAt = Date.now(); });
    const sk = t.getAttribute('data-cs-stat');
    if(sk) return setStat(sk, t.value);
    const ik = t.getAttribute('data-cs-inst');
    if(ik){ const inst = p.equip[S.sel]; if(!inst) return;
      return change(() => { const o = Object.assign({}, inst);
        if(ik === 'kind') o.kind = t.value === 'virtual' ? 'virtual' : 'real';
        else if(ik === 'tucLeft') o.tucLeft = t.value === '' ? null : Math.max(0, Math.min(99, Math.round(Number(t.value) || 0)));
        else o.upg = Math.max(0, Math.min(99, Math.round(Number(t.value) || 0)));
        ST().setEquip(c, S.sel, o); }); }
  }
  function onInput(ev){
    const t = ev.target; if(!root() || !root().contains(t)) return;
    if(t.hasAttribute('data-cs-q')){ S.q = t.value; const ul = root().querySelector('[data-cs-ac]'); if(ul) ul.innerHTML = resultsHTML(S.sel); return; }
    if(t.hasAttribute('data-cs-memo')){ S.memo = t.value; }
  }
  // 아이템 툴팁 — 앱의 같은 요소 · 같은 렌더러 · 같은 위치 규칙(고확 아이템 툴팁과 같은 쓰임)
  function tipShow(el){
    const code = Number(el.getAttribute('data-itemcode')); if(!code || typeof _renderItemTip !== 'function' || typeof _ensureItemTip !== 'function') return;
    const row = lookup(code); if(!row) return;
    const slotEl = el.closest('[data-slot]') || el.closest('[data-cs-tip]'), slot = slotEl ? (slotEl.dataset.slot || slotEl.getAttribute('data-cs-tip')) : null;
    const inst = slot && ch() ? ps().equip[slot] : null;
    const meta = Object.assign({}, row.stats || {});
    let note = null;
    if(inst && inst.code === code){
      CC().INC.forEach(k => { const v = (typeof meta[k] === 'number' ? meta[k] : 0) + (inst.delta[k] || 0); if(v) meta[k] = v; else delete meta[k]; });
      if(inst.upg) meta._enhPlus = inst.upg;
      if(inst.tucLeft !== null) meta.tuc = inst.tucLeft;
      const g = gradeOf(inst); if(g) meta._grade = g;
      note = [inst.kind === 'virtual' ? '가상 장비(시뮬)' : '실제 착용 장비', inst.origin === 'enh' ? '강화 시뮬 결과 값' : inst.origin === 'db' ? 'DB 기본 능력치' : '직접 적은 값'];
    }
    if(!row.stats) note = (note || []).concat(['DB 에 능력치가 없는 아이템']);
    const tip = _ensureItemTip();
    try{ if(typeof _itemTipActiveCode !== 'undefined') _itemTipActiveCode = code; }catch(_){}
    tip.innerHTML = _renderItemTip(code, { metaInfo: meta }, undefined, { note });
    tip.style.display = 'block'; if(typeof _positionItemTip === 'function') _positionItemTip(el);
    requestAnimationFrame(() => { tip.style.opacity = '1'; tip.style.transform = 'scale(1)'; });
  }
  function tipHide(){ if(typeof itemTipHide === 'function') itemTipHide(); }

  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('#page-charset [data-cs-act]'); if(!b || b.tagName === 'SELECT') return;
    act(b.getAttribute('data-cs-act'), b);
  });
  document.addEventListener('change', onChange);
  document.addEventListener('input', onInput);
  // 툴팁은 PC 배치(>768) + 마우스 기기에서만 — 폰 배치에서는 아이템 정보가 아래 시트(장비 서랍 · 능력치 칸 · 기본값)에 있어 툴팁이 고치기 칸을 덮지 않게 한다
  const canHover = () => { try{ return matchMedia('(hover: hover) and (min-width: 769px)').matches; }catch(_){ return true; } };
  document.addEventListener('mouseover', ev => { if(!canHover()) return; const el = ev.target && ev.target.closest && ev.target.closest('#page-charset [data-itemcode]'); if(el && !el.contains(ev.relatedTarget)) tipShow(el); });
  document.addEventListener('mouseout', ev => { const el = ev.target && ev.target.closest && ev.target.closest('#page-charset [data-itemcode]'); if(el && !el.contains(ev.relatedTarget)) tipHide(); });
  window.addEventListener('hashchange', () => { if(S.enh) enhBar(); });
  document.addEventListener('keydown', ev => { if(ev.key !== 'Escape' || !active()) return; if(S.cf){ S.cf = null; render(); } else if(S.layer){ S.layer = null; S.ack = false; render(); } });
  let _rz = 0; const refit = () => { clearTimeout(_rz); _rz = setTimeout(() => { if(active() && S.ready) fit(); }, 120); };
  window.addEventListener('resize', refit);
  try{ let _ah = ''; new MutationObserver(() => { const h = document.documentElement.style.getPropertyValue('--lz-anchor-h'); if(h !== _ah){ _ah = h; refit(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] }); }catch(_){}   // 앵커 광고가 늦게 뜨거나 접히면(app.js _lzAnchorWatch 가 --lz-anchor-h 를 고친다) 폰 창 배율을 다시 맞춘다

  // ── 들어오기 · 나가기 — #charset · #charset?cid=c_xxxxxxxx(마이로그 캐릭터 카드에서 들어오는 자리) ──
  async function enter(){
    if(!/^#charset(\?|$)/.test(location.hash || '')){ try{ history.replaceState(history.state, '', location.pathname + location.search + '#charset'); }catch(_){} }
    const el = root(); if(el && !S.ready) el.innerHTML = '<p class="cs-sub">불러오는 중…</p>';
    const ok = await deps();
    if(!ok){ if(el) el.innerHTML = '<div class="card"><p>세팅 시뮬레이터를 불러오지 못했습니다 — 새로고침해 주세요.</p></div>'; return; }
    const m = (location.hash || '').match(/[?&]cid=(c_[a-z0-9]{8})/);
    if(m){ const have = S.st.chars.find(c => c.linkCid === m[1]); if(have) S.st.cur = have.id; else if(myChars().some(x => x.cid === m[1])) importMy(m[1]); }
    if(S.enh){ enhRead(); enhWatch(); }
    render();
  }
  function exit(){
    tipHide(); S.layer = null; document.documentElement.classList.remove('cs-lock');
    if(/^#charset(\?|$)/.test(location.hash || '')){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(_){} }
  }
  // 통합 인터페이스 — 다른 화면(마이로그 카드 · 공대)이 부를 자리. 지금은 이 화면 안에서만 쓰인다.
  window.CharSet = {
    open(cid){ location.hash = '#charset' + (cid ? '?cid=' + encodeURIComponent(cid) : ''); },
    // 계산 스공 제안 — 쓰지 않는다. 통합 판에서 「계산값을 등록 스공으로 사용」 확인창이 이 값을 보여 주고 사용자가 누를 때만 users.myChars 에 쓴다.
    proposeSkillAtk(cid){
      if(!S.ready) return null; const c = S.st.chars.find(x => x.linkCid === cid); if(!c) return null;
      const r = calc(c, ST().presetOf(c)); if(!r.range) return null;
      return { cid, value: r.range.max, basis: r.buffs.length ? 'buff:' + r.buffs.map(b => b.key).join('+') : 'nobuff', grade: r.grade, formula: r.formula, preset: ST().presetOf(c).name };
    }
  };
  window.__charset = { state: () => S.st, result: () => S.last, status: () => S.status, enh: () => S.enh, importText, png: null, lastExport: '' };
  (window._lzPages = window._lzPages || {}).charset = { enter, exit };
})();
