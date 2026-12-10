/* 가상 광고 슬롯 — 메인 2.0 비교 시안(C3)이 그대로 끼워 쓰는 것. 규칙 _dev/정찰/메인광고규칙_20261210.md
 * 쓰는 법: 운영 css/styles.css 를 먼저 싣고, 광고 자리에 운영과 같은 상자를 둔다.
 *   <div class="lz-ad hm-ad" data-lz-ad="H1" data-kind="band"></div>
 *   <script src="(상대 경로)/ad_layout/vslot.js"></script>
 * 상태: 주소 ?ad=filled|loading|empty|blocked&anchor=1|0&label=0|1&collapse=0|1 또는 lzVslot.apply({...}).
 * 광고 스크립트 · 외부 요청 0. 색은 :root 토큰만. 운영 코드 아님.
 */
(function(){
  const css = `
  .lz-ad .vs-ins{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;vertical-align:top;border-radius:var(--radius);font-size:var(--text-xs);color:var(--text-sub);text-decoration:none}
  .lz-ad[data-vs-state="filled"] .vs-ins{border:1px dashed var(--text-sub)}
  .lz-ad[data-vs-state="loading"] .vs-ins{background:var(--surface-alt)}
  .lz-ad .vs-wrap{display:inline-block;vertical-align:top;text-align:left}
  .lz-ad .vs-wrap > ins{display:flex}
  .lz-ad .vs-inline{display:flex;width:100%}
  .lz-ad.hm-ad{margin-top:calc(var(--space-16) * 10)}   /* 운영 #page-dashboard .hm-ad 그대로 — 위 여백 160(바로가기 · 조작과 150 이상) */
  .lz-ad .vs-label{font-size:var(--text-2xs);color:var(--text-sub);line-height:18px;height:18px}
  .vs-anchor{position:fixed;left:0;right:0;bottom:0;height:124px;z-index:100000;box-sizing:border-box;background:var(--surface-alt);border-top:2px dashed var(--color-danger);display:flex;align-items:center;justify-content:center;color:var(--text-sub);font-size:var(--text-xs)}
  body.vs-anchor-on{padding-bottom:var(--lz-anchor-h,0px)}
  .vs-over{outline:2px solid var(--color-danger);outline-offset:-2px}`;
  const q = new URLSearchParams(location.search);
  let cfg = { ad: q.get('ad') || 'filled', anchor: q.get('anchor') !== '0', label: q.get('label') === '1', collapse: q.get('collapse') === '1' };
  const narrow = () => innerWidth <= 768;   // 앵커 = 모바일 앵커(사용자 확정 ON)

  function fill(box){
    const st = cfg.ad, id = box.dataset.lzAd, kind = box.dataset.kind || 'band';
    box.dataset.vsState = st; box.innerHTML = '';
    if(st === 'empty' || (st === 'blocked' && cfg.collapse)) return;   // 미수신 = 운영도 접음 · 차단 = 접기 켰을 때만
    const label = cfg.label ? '<div class="vs-label">광고</div>' : '';
    if(kind === 'band'){   // 띠 = 운영 ins.lz-ad-band 단계 크기(970×90 · 728×90 · 320×100) · 로딩 · 차단도 같은 크기(차단 = 빈칸)
      box.innerHTML = '<div class="vs-wrap">' + label + '<ins class="lz-ad-band vs-ins"></ins></div>';
      const ins = box.querySelector('ins');
      if(st === 'filled'){ const r = ins.getBoundingClientRect(); ins.textContent = '광고 · ' + id + ' · ' + Math.round(r.width) + '×' + Math.round(r.height); }
      return;
    }
    const H = narrow() ? 250 : 280;   // 본문 inline(메인에는 안 씀 · 하위 쪽 비교용)
    const h = st === 'filled' ? H : 0;
    box.innerHTML = label + '<div class="vs-ins vs-inline" style="height:' + h + 'px">' + (st === 'filled' ? '광고 · ' + id + ' · 높이 ' + H : '') + '</div>';
  }

  function anchor(){
    const on = cfg.anchor && narrow();
    document.documentElement.style.setProperty('--lz-anchor-h', on ? '132px' : '0px');   // 운영 _lzAnchorWatch = 앵커 높이 124 + 8
    document.body.classList.toggle('vs-anchor-on', on);
    let a = document.getElementById('vsAnchor');
    if(on && !a){ a = document.createElement('div'); a.id = 'vsAnchor'; a.className = 'vs-anchor'; a.textContent = '앵커 광고 흉내(구글 자동 · ON 확정 · 폰 ≈124)'; document.body.appendChild(a); }
    if(!on && a) a.remove();
  }

  function measure(){
    const slots = [...document.querySelectorAll('.lz-ad[data-lz-ad]')].map(b => {
      const r = b.getBoundingClientRect(), y = r.top + scrollY;
      return { id: b.dataset.lzAd, top: Math.round(y), height: Math.round(r.height), firstScreen: y < innerHeight && r.height > 0 };
    });
    // 밑 고정 부품 = position:fixed 이고 화면 밑에 붙은 것(앵커 흉내 제외) — 앵커와 겹치는 px
    const aH = cfg.anchor && narrow() ? 124 : 0, parts = [];
    document.querySelectorAll('body *').forEach(el => {
      if(el.id === 'vsAnchor' || getComputedStyle(el).position !== 'fixed') return;
      const r = el.getBoundingClientRect(); if(!r.height || r.bottom < innerHeight - 200) return;
      const ov = Math.min(Math.round(r.height), Math.max(0, Math.round(r.bottom - (innerHeight - aH))));
      el.classList.toggle('vs-over', ov > 0 && aH > 0);
      parts.push({ el: el.id || el.className, bottomGap: Math.round(innerHeight - r.bottom), overlap: aH ? ov : 0 });
    });
    return { cfg: Object.assign({}, cfg), width: innerWidth, firstScreenSlots: slots.filter(s => s.firstScreen).map(s => s.id), slots, parts, overflow: document.documentElement.scrollWidth > innerWidth };
  }

  function apply(next){
    if(next) cfg = Object.assign({}, cfg, next);
    anchor();
    document.querySelectorAll('.lz-ad[data-lz-ad]').forEach(fill);
    return measure();
  }

  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  window.lzVslot = { apply, measure };
  const go = () => apply();
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(go, 150); });
})();
