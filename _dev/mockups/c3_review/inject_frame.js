// [2026-12-10 통합 UX 검토 · Claude 3] 프레임 A/B/C · 가상 광고 슬롯 골격 — 진짜 앱 위에 얹는다(app.html). 제품 코드 0 · 광고 요청 0.
//   기준: _dev/인계/UX아키텍처_총괄_20261210.md §6(프레임 영역 · 프레임 A/B/C · 화면 유형 F01~F08). 슬롯 크기 · 폭(px)은 C5 광고 조사 · OP.GG 측정 뒤 C1 이 표에 채운다 —
//   지금 값은 자리 표시(SLOT 표 한 곳)일 뿐 · 확정 아님.
//   frame: ASIS(지금 그대로) · A 포털 중심 · B ERP 업무 중심 · C 공통 GNB + 화면 유형별 가변
//   ad: normal(채워짐) · empty(빈 슬롯 = 접힘) · loading(늦은 로딩 = 자리만 잡힘)
(function(){
  const q = new URLSearchParams(location.search);
  const FRAME = (q.get('frame') || 'ASIS').toUpperCase();
  // [12-10] home= (메인 2.0 비교)와 같이 쓰면 — 광고 상태 · 라벨 · 빈칸 · 앵커를 vslot(H1)과 같은 뜻으로 맞추고, 앵커는 vslot 하나만 · 메인 화면 광고 칸은 메인 2.0 규칙(H1 하나 · 첫 화면 밖)이 이긴다
  const MAINV = !!q.get('home'), AD0 = q.get('ad') || 'normal';
  const AD = MAINV ? ({ filled:'normal', blocked:'empty' }[AD0] || AD0) : AD0;
  // C5 규격(master _dev/정찰/광고아키텍처_20261210.md §5 · §5-1) — 사용자 결정 비교 전환: 라벨 · 본문 예약 높이 · 차단 빈칸 접기 · 앵커
  const LABEL = MAINV ? q.get('label') === '1' : q.get('label') !== '0', RESERVE = q.get('reserve') !== '0', ANCHOR = q.get('anchor') !== '0';   // 앵커 기본 켜짐(운영 · 12-07 결정)
  const COLLAPSE = MAINV ? (AD0 === 'empty' || q.get('collapse') === '1') : q.get('collapse') !== '0';   // vslot 과 같음: 미수신 = 늘 접음 · 차단 = 접기 켰을 때만
  if (!MAINV) document.documentElement.style.setProperty('--lz-anchor-h', ANCHOR ? (124 + 8) + 'px' : '0px');
  if (!MAINV && ANCHOR && innerWidth <= 768){ const a = document.createElement('div'); a.className = 'px-anchor'; a.textContent = '앵커 광고(지금 운영 흉내) · 약 124'; document.addEventListener('DOMContentLoaded', () => document.body.appendChild(a)); if (document.body) document.body.appendChild(a); }
  if (FRAME === 'ASIS') return;
  // 화면 → 유형(§6-3 초안 · 배정은 C2 · C3)
  const FTYPE = { dashboard:'F01', items:'F04', charset:'F04', settlement:'F04', raids:'F03', 'myraids-v2':'F03', guild:'F03', 'raid-detail':'F03', mysettlement:'F03',
                  trade:'F03', 'horntail-timer':'F05', todayboss:'F05', hunt:'F05', gohwak:'F02', mychar:'F06', mysettings:'F06', me:'F06' };
  // 슬롯 크기 — 띠(inline) · 본문(end · m)은 C5 규격 · rail · lnb 는 C5 표 밖(자리 표시 · 프레임 A/B 를 보이려는 것)
  const band = () => innerWidth >= 1033 ? [970, 90] : innerWidth >= 791 ? [728, 90] : [320, 100];
  const body = () => innerWidth <= 768 ? [300, 250] : [728, 90];
  const SLOT = { rail:() => [160, 600], inline:band, end:body, lnb:() => [160, 250], m:() => [300, 250] };
  const ID = { rail:'R1', inline:'B1', end:'C1', lnb:'L1', m:'M1' };
  // 프레임 × 유형 → 놓을 칸(모바일 F07 = 본문 사이 한 칸 · 앵커 0 · 작은 창 F08 = 0)
  const RULE = {
    A: { F01:['inline', 'rail'], F02:['end', 'rail'], F03:['end', 'rail'], F04:['rail'], F05:[], F06:['end', 'rail'] },
    B: { F01:['lnb', 'end'], F02:['lnb', 'end'], F03:['lnb', 'end'], F04:['lnb'], F05:[], F06:['lnb', 'end'] },
    C: { F01:['inline', 'rail'], F02:['rail', 'end'], F03:['end'], F04:[], F05:[], F06:['end'] },
  }[FRAME] || {};
  const css = document.createElement('style');
  css.textContent = `
  .px-ad{box-sizing:border-box;display:flex;align-items:center;justify-content:center;margin:var(--space-16) auto;border:1px dashed var(--border);border-radius:var(--radius);
    color:var(--text-sub);font-size:var(--text-xs);background:repeating-linear-gradient(135deg,var(--surface) 0 10px,var(--surface-alt, var(--card-bg)) 10px 20px);position:relative}
  .px-ad::before{content:'광고';position:absolute;top:4px;left:6px;font-size:var(--text-2xs, 11px);font-weight:700;color:var(--text-sub)}
  .px-portlet{box-sizing:border-box;margin:var(--space-16) 0;min-height:120px;display:flex;align-items:center;justify-content:center;border:2px dashed var(--accent);border-radius:var(--radius-lg);color:var(--accent);font-size:var(--text-sm);background:var(--accent-light)}
  .px-ad.px-nolabel::before{content:none}
  .px-ad.px-loading{background:var(--surface-alt, var(--surface));animation:pxPulse 1.2s ease-in-out infinite}
  .px-ad.px-empty{height:0 !important;min-height:0;margin:0 auto;border:0;overflow:hidden}
  .px-ad.px-empty-keep{background:none;border-color:transparent}
  .px-anchor{position:fixed;left:0;right:0;bottom:0;height:124px;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:var(--surface-alt, var(--surface));border-top:1px dashed var(--border);color:var(--text-sub);font-size:var(--text-xs)}
  @media (min-width:769px){ .px-anchor{display:none} }
  @keyframes pxPulse{50%{opacity:.5}}
  .px-rail{position:fixed;top:calc(var(--header-h) + 64px);z-index:20;margin:0}
  .px-lnbbox{position:fixed;left:0;top:calc(var(--header-h) + 52px);bottom:0;width:208px;background:var(--card-bg);border-right:1px solid var(--border);padding:var(--space-12) var(--space-8);z-index:29;display:flex;flex-direction:column}
  .px-lnbbox .px-ad{margin:auto auto var(--space-8)}
  body.px-frame-b .layout > .main{padding-left:224px}
  .px-frame-tag{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + var(--lz-anchor-h,0px));z-index:300;background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius-pill);padding:4px 10px;font-size:var(--text-xs);color:var(--text-sub)}
  @media (max-width:768px){ .px-rail,.px-lnbbox{display:none} body.px-frame-b .layout > .main{padding-left:0} }
  `;
  document.head.appendChild(css);
  const tag = document.createElement('div'); tag.className = 'px-frame-tag'; document.body.appendChild(tag);
  const slot = (kind, extra) => { const [w, h0] = SLOT[kind](); const d = document.createElement('div');
    const isBody = kind === 'end' || kind === 'm';
    // 로딩 예약 높이 — 띠 90/100 · 본문 280(폰 250) · 본문 예약 「없음」이면 0(지금 운영 = 광고가 오면 그 높이)
    const h = AD === 'loading' ? (isBody ? (RESERVE ? (innerWidth <= 768 ? 250 : 280) : 0) : h0) : h0;
    const st = AD === 'normal' ? 'filled' : AD;
    d.className = (MAINV ? '' : 'lz-ad ') + 'px-ad px-ad-' + kind   // home= 이면 lz-ad 빼기 — vslot 이 .lz-ad[data-lz-ad] 를 모두 다시 채워(창 크기 바꿀 때 레일에 970 띠) 프레임 칸을 덮던 것
       + (AD === 'loading' ? ' px-loading' : '') + (AD === 'empty' ? (COLLAPSE ? ' px-empty' : ' px-empty-keep') : '') + (LABEL ? '' : ' px-nolabel') + (extra ? ' ' + extra : '');
    d.dataset.lzAd = ID[kind]; d.dataset.lzAdState = st;
    d.style.width = 'min(100%, ' + w + 'px)'; d.style.height = h + 'px'; if (!h) d.style.border = '0';
    d.textContent = AD === 'normal' ? '광고 · ' + ID[kind] + ' · ' + w + '×' + h0 + (kind === 'rail' || kind === 'lnb' ? ' · C5 표 밖' : '') : ''; return d; };
  const curPage = () => { const p = document.querySelector('.page-section.active'); return p ? p.id.replace(/^page-/, '') : 'dashboard'; };
  function render(){
    document.querySelectorAll('.px-ad, .px-lnbbox, .px-portlet').forEach(n => n.remove());
    // 배치(C5 §5-1): 화면당 띠 하나 · 첫 도구 아래 · 위아래 16 · 모달 · 메가메뉴 · 검색 판 · PIP · 타이머 조작 줄 안 0(F05 = 0)
    const cp = curPage(), mob = innerWidth <= 768, small = innerWidth < 640;
    const ft = small && !mob ? 'F08' : mob ? 'F07' : (FTYPE[cp] || 'F02');
    const base = FTYPE[cp] || 'F02';
    let kinds = RULE[base] || [];
    if (ft === 'F08') kinds = [];
    const mainAd = MAINV && cp === 'dashboard';   // 메인 2.0 광고 규칙 우선 — 메인 광고 수 지금과 같음(H1 하나 · vslot) · 첫 화면 밖 → 프레임의 띠(B1) · 레일(R1) · 끝(C1) · 폰 칸(M1) · LNB 칸(L1) 모두 0 · 프레임 B 옆 메뉴 상자만 남김
    if (mainAd) kinds = kinds.filter(k => k === 'lnb');
    const page = document.querySelector('.page-section.active');
    tag.textContent = '프레임 ' + FRAME + ' · ' + base + (mob ? '→F07' : ft === 'F08' ? '→F08' : '') + (mainAd ? ' · 메인 광고 = H1 하나(메인 2.0 규칙 우선)' : ' · 광고 ' + ({ normal:'정상', empty:'빈 슬롯', loading:'로딩' }[AD] || AD)) + (LABEL ? '' : ' · 라벨 없음') + (RESERVE ? '' : ' · 예약 없음') + (COLLAPSE ? '' : ' · 빈칸 그대로') + (ANCHOR ? ' · 앵커 켜짐' : '');
    if (!page) return;
    if (base === 'F06'){ const pt = document.createElement('div'); pt.className = 'px-portlet'; pt.textContent = '포틀릿 영역(개인화 · 공통 부품 규격 C2 대기) — 자리만';
      const first = page.firstElementChild; first ? first.after(pt) : page.prepend(pt); }
    if (mob){   // F07 — 본문 사이 한 칸 · 앵커 0 · 작업형 · 실시간형은 0
      if (!mainAd && !['F04', 'F05'].includes(base) && kinds.length){ const s = slot('m'); const first = page.firstElementChild; first ? first.after(s) : page.prepend(s); }
      return;
    }
    document.body.classList.toggle('px-frame-b', FRAME === 'B');
    for (const k of kinds){
      if (k === 'inline'){ const s = slot('inline'); const first = page.firstElementChild; first ? first.after(s) : page.prepend(s); }
      else if (k === 'end') page.appendChild(slot('end'));
      else if (k === 'rail'){
        const free = (innerWidth - Math.min(page.getBoundingClientRect().width || 1200, 1200)) / 2;   // 본문 바깥 여백 — 모자라면 레일이 먼저 빠진다(작업 공간 보호)
        if (free >= 160 + 32){ const s = slot('rail', 'px-rail'); s.style.right = Math.max(16, (free - 160) / 2) + 'px'; document.body.appendChild(s); }
      }
      else if (k === 'lnb'){
        if (document.querySelector('.px-lnb:not([hidden])')){ if (!mainAd){ const s = slot('lnb'); document.querySelector('.px-lnb').appendChild(s); } }
        else { const box = document.createElement('div'); box.className = 'px-lnbbox'; box.innerHTML = '<div style="font-size:var(--text-xs);color:var(--text-sub);padding:var(--space-8)">옆 메뉴 자리(내비 C 와 짝)</div>'; if (!mainAd) box.appendChild(slot('lnb')); document.body.appendChild(box);
          // 위 머리 줄(머리 · 메뉴 · 하위 줄 — 메뉴 D 는 줄이 하나 더) 밑에서 시작 — 고정 「머리 + 52」 는 하위 줄에 가렸다(12-10 점검 lnb-hits-header)
          const tops = [...document.querySelectorAll('body *')].filter(el => { if (el.closest('.px-lnbbox, .px-rail, .px-frame-tag, .px-anchor, #vsAnchor')) return false; const p = getComputedStyle(el).position; return p === 'fixed' || p === 'sticky'; })
            .map(el => el.getBoundingClientRect()).filter(r => r.top < 240 && r.height > 0 && r.height < 200 && r.width > innerWidth * 0.5).map(r => r.bottom);
          if (tops.length) box.style.top = Math.round(Math.max(...tops)) + 'px'; }
      }
    }
  }
  let last = '';
  setInterval(() => { const k = curPage() + '|' + innerWidth + '|' + !!document.querySelector('.px-lnb:not([hidden])'); if (k !== last){ last = k; setTimeout(render, 150); } }, 300);
  addEventListener('resize', () => { last = ''; });
})();
