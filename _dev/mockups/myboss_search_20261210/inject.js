// 목업(제품 코드 아님) — 내 보스 「보스 추가」 C안을 【실제 내 보스 화면】 위에 얹는다. _dev/tools/shots_myboss_search.py 가 진짜 앱(가짜 firebase)에 넣어 찍는다.
//   2026-12-10 사용자 C안 확정 · Claude 1 고침 지시: 돋보기 = 강화 시뮬 아이템 검색 판(#itemSearchOv)을 본뜬 【팝업】(위 검색칸 + 그림 · 이름 · 회색 보조 글자 줄).
//   ★ 데이터 · 판정은 앱 것 그대로 부른다 — 목록 TB_PRESET(released:false 핑크빈 제외) · 그림 _tbIco(_tbPresetIco) · 쿨타임 글자 _tbCdTxt · 거르기 _tbPresetHit(자동완성과 같은 규칙)
//     · 「등록됨」 getAllBosses() · 고르면 #tbAdd 값 + _tbAcSyncIco()(지금 자동완성으로 고를 때와 같은 아이콘) → 캐릭터 칸 · 등록은 기존 「등록」.
//   ★ 모양: 강화 시뮬 판의 규칙(#itemSearchOv · .iov-*)을 그대로 빌리려고 이 목업 판에 같은 id 를 붙였다(목업 전용).
//     구현 안: id 에 묶인 규칙을 공용 클래스로 뺀다(예: .lz-sov — 시뮬 판 · 보스 판이 같이 씀) → KRDS §3 등재. 최근검색 · 즐겨찾기 칸은 보스 판에 없음(30종).
//   ★ 폰(≤768): 시뮬 CSS 에 남아 있는 전체 화면 판(.iov-full — 위 검색칸 + 닫기 · 아래 목록) 규칙을 그대로 쓴다.
//     사실: 지금 시뮬은 폰에서도 검색바 아래 드롭다운이다(app.js 「전체화면 시트안은 철회됨」 · .iov-full 은 쓰는 곳 없는 규칙). 보스 판은 팝업 안 검색칸이 있어 전체 화면 판이 맞다.
//   ★ PC 에서 판 머리(검색칸 + 닫기)를 보이게 하는 줄 · 돋보기 단추 자리 · #tbAdd 오른쪽 여백은 구현 때 새 CSS 몇 줄(아래 인라인 = 그 값).
(function(){
  const $ = id => document.getElementById(id);
  const add = $('tbAdd'), wrap = add && add.closest('.tb-addwrap');
  if(!add || !wrap) throw new Error('내 보스 화면이 아님');
  // ① 칸 안 오른쪽 돋보기 — 검색칸 §3-22 의 칸 안 둥근 단추(.search-field-clear 28px) + #ic-search 스프라이트(Material Symbols 새 이름 0)
  add.style.paddingRight = '36px';
  // ③ 칸 폭 고정 — 고른 뒤 칸 안 아이콘(왼쪽 여백 38px)이 들어와도 칸이 늘지 않게(전에는 PC 에서 팀 코드가 26px 밀렸다).
  //   구현 = #page-todayboss .st-topbar .tb-addwrap 의 flex 를 늘지 않는 기준 폭으로(아래는 지금 닫힌 상태 폭을 그대로 고정 — 값 하나 · 새 클래스 0). 폰(≤768)은 원래 줄을 꽉 채워 영향 없음.
  if(!window.matchMedia('(max-width:768px)').matches){ wrap.style.flex = '0 0 ' + Math.round(wrap.getBoundingClientRect().width) + 'px'; }
  const mag = document.createElement('button');
  mag.type = 'button'; mag.className = 'search-field-clear'; mag.id = 'mkBossMag';
  mag.setAttribute('aria-label', '지원 보스 목록 열기'); mag.title = '지원 보스 전체 보기';
  mag.style.cssText = 'top:50%;transform:translateY(-50%);color:var(--text-sub);';
  mag.innerHTML = '<svg width="18" height="18" aria-hidden="true"><use href="#ic-search"/></svg>';
  wrap.appendChild(mag);

  const list = () => TB_PRESET.filter(p => p.released !== false);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let ov = null, rows = [], sel = 0;
  function render(q){
    const have = new Set(getAllBosses().map(b => b.name));
    rows = list().filter(p => !q || _tbPresetHit(p, q));
    sel = Math.min(sel, Math.max(0, rows.length - 1));
    ov.querySelector('#mkBossCnt').textContent = rows.length + '종';
    ov.querySelector('#mkBossRows').innerHTML = rows.length ? rows.map((p, i) =>
      `<div class="iov-row" data-i="${i}"${i === sel ? ' style="background:var(--surface)"' : ''} role="option" aria-selected="${i === sel}">`
      + _tbIco(_tbPresetIco(p))
      + `<span class="iov-nm">${esc(p.name)}</span>`
      + `<span class="meta">${have.has(p.name) ? '등록됨 · ' : ''}${esc(_tbCdTxt(p))}</span></div>`).join('')
      : '<div class="iov-empty">찾는 보스가 없습니다 — 칸에 직접 적어 등록할 수 있어요</div>';
  }
  function place(){
    const phone = window.matchMedia('(max-width:768px)').matches;
    ov.classList.toggle('iov-full', phone);
    const head = ov.querySelector('.iov-head');
    const res = ov.querySelector('#itemOvResult');
    if(phone){ ov.style.cssText = 'display:block;'; head.style.cssText = ''; res.style.maxHeight = 'none'; return; }   // 전체 화면 판은 판 몸통이 스크롤(목록 높이 제한 없음)
    const r = wrap.getBoundingClientRect(), w = Math.max(r.width, 400);
    ov.style.cssText = `display:block;left:${Math.min(r.left, innerWidth - w - 16)}px;top:${r.bottom + 8}px;width:${w}px;`;
    // PC 머리 = 폰 판 머리와 같은 값(구현 때 공용 클래스로)
    head.style.cssText = 'display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--border);background:var(--surface);';
    // 판이 화면 밑으로 나가지 않게 — 시뮬 판의 _itemOvPosition 과 같은 생각(남은 높이로 목록 높이를 깎는다 · 384 = 시뮬 결과 8줄 상한)
    res.style.maxHeight = Math.max(180, Math.min(384, innerHeight - (r.bottom + 8) - head.offsetHeight - 70)) + 'px';
  }
  window.__mkBossOpen = q => {
    if(!ov){
      ov = document.createElement('div'); ov.id = 'itemSearchOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', '보스 찾기');
      ov.innerHTML = '<div class="iov-head"><input id="itemOvInput" type="search" placeholder="보스 이름 — 자쿰, 혼테일, 피아…" autocomplete="off" aria-label="보스 찾기"'
        + ' style="flex:1 1 auto;min-width:0;height:40px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text);font-size:16px;font-family:inherit;box-sizing:border-box;">'
        + '<button type="button" class="iov-esc" id="mkBossClose" style="flex:0 0 auto;height:36px;padding:0 12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--card-bg);color:var(--text-sub);font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;">닫기</button></div>'
        + '<div class="iov-body"><section class="iov-sec" id="itemOvResWrap"><h4><span class="iov-t">지원 보스 <span id="mkBossCnt"></span></span></h4>'
        + '<div id="itemOvResult" role="listbox"><div id="mkBossRows"></div></div></section></div>';
      document.body.appendChild(ov);
      ov.querySelector('#itemOvInput').addEventListener('input', e => { sel = 0; render(e.target.value.trim()); });
      ov.querySelector('#mkBossClose').onclick = () => window.__mkBossClose();
      ov.addEventListener('click', e => { const r = e.target.closest('.iov-row'); if(r) window.__mkBossPick(+r.dataset.i); });
    }
    const inp = ov.querySelector('#itemOvInput'); inp.value = q || ''; sel = 0;
    render(inp.value.trim()); place(); inp.focus();
  };
  window.__mkBossClose = () => { if(ov) ov.style.display = 'none'; };
  window.__mkBossPick = i => {
    const p = rows[i]; if(!p) return;
    window.__mkBossClose();
    add.value = p.name;
    _tbAcSyncIco();                       // 지금 자동완성으로 고를 때와 같은 칸 안 아이콘
    $('tbChar') && $('tbChar').focus();
  };
  mag.onclick = () => window.__mkBossOpen('');
})();
