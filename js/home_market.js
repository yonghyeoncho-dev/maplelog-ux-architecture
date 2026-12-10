// js/home_market.js — 메인 A+ 「실시간 고확 · 시세」 부품(2026-12-05 · feat/aplus-home-20261205 · 승인 목업 design/gohwak-market-ux-20261205 8bcd7e37 · KRDS §3-60)
//   배치와 무관한 부품만: 데이터 정리(adapt) · 공급 판정(supply) · 마크업(renderTop · renderVol). DOM 읽기 0 · Firestore 0 · 네트워크 0.
//   원천 연결은 js/app.js _hmMarket(HOME_MARKET_DORMANT = true 면 그리지도 읽지도 않는다) — 이 파일은 넘겨받은 값만 그린다(실데이터 연결부와 UI 분리).
//   브라우저: window.HomeMarket · node: require('./js/home_market.js').
//
// ── 데이터 약속(adapt 입력 — 앱이 Firestore 문서를 이 모양으로 넘긴다 · undefined = 아직 · null = 없음 · {error} = 실패) ──
//   gh       : [{ ts(ms), ch('CH07'), msg(원문), itemId(숫자|null) }]       ← gohwak (world == 'bonworld' · ts 내림차순 · 10건)
//   ghStatus : { alive(bool), lastBeat(ms) }                                ← meta/gohwak_status
//   rank     : { up:[{c, n, p, chg}], down:[…], vol:[{c, n, v, chg, s:[14일 평균가]}], updatedAt(ms) }  ← 제안 문서 priceRank/bonworld(수집기 계산 · 미구현 · 결정대기)
//   trades   : [{ c, n, price, qty, ts, opt }]                              ← trades (world == 'bonworld' · ts 내림차순 · 10건)
//   priceMeta: { alive(bool), lastIngestAt(ms), provenance }                ← priceMeta/bonworld
//
// ── 규칙(사용자 결정 2026-12-05) ──
//   · 고확 줄 = 채널 | 본문(아이템명 강조 · 상세 링크) | 시각 HH:MM:SS — 유형 배지 · 판매/구매 · 호가 · 상대 시간 없음 · 원문 가격 · 문장 그대로
//   · 체결 순위는 거래 데이터 기준 — 조회 인기(home_trend)와 이름 · 자리를 섞지 않는다. 제목은 TITLES(체결가) · 실데이터 갱신 검증 뒤 TITLES_LIVE(실시간 시세)로 바꿀 수 있게 둔다.
//   · 공급 상태: 불러오는 중 · 미수신 · 오류 · 수신 중 · 갱신 지연 · 수집 중단 — 중단 · 지연이면 마지막 확인 시각까지의 줄만 보인다.
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.HomeMarket = factory();
})(typeof self !== 'undefined' ? self : this, function(){
'use strict';

const GH_N = 10, RANK_N = 5, VOL_N = 10, TR_N = 10;
const GH_DELAY_MS = 60000, PRICE_DELAY_MS = 10 * 60000;   // 고확 박동 1분 · 시세는 app.js _MK_TH 와 같은 10분
const TITLES = { gh: '실시간 고확', up: '체결가 상승 TOP 5', down: '체결가 하락 TOP 5', vol: '거래량 TOP 10', trades: '최근 거래' };
const TITLES_LIVE = Object.assign({}, TITLES, { up: '실시간 시세 상승 TOP 5', down: '실시간 시세 하락 TOP 5' });   // 실데이터 갱신 검증 뒤 확정(지금은 쓰지 않는다)
const BASIS = '거래 데이터 기준 · 24시간';
const ICON = c => 'https://maplestory.io/api/GMS/255/item/' + c + '/icon';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => (n < 10 ? '0' : '') + n;
const hms = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()); };
const num = n => (n == null || !isFinite(n)) ? '-' : Math.round(n).toLocaleString('ko-KR');
const ms = v => v == null ? 0 : (typeof v === 'number' ? v : (v.toMillis ? v.toMillis() : (v instanceof Date ? v.getTime() : 0)));
const isErr = v => !!(v && typeof v === 'object' && !Array.isArray(v) && v.error);

// 공급 판정 — 원천 하나(고확 · 시세)마다 하나. 블록은 이 결과만 본다.
function supply(meta, docs, now, delayMs, lastKey){
  if(isErr(docs) || isErr(meta)) return { k: 'error' };
  if(docs === undefined || meta === undefined) return { k: 'loading' };
  const last = ms(meta && meta[lastKey]);
  if(!meta && (docs == null || (Array.isArray(docs) && !docs.length))) return { k: 'none' };
  if(meta && meta.alive === false) return { k: 'dead', last };
  if(!last) return docs && (!Array.isArray(docs) || docs.length) ? { k: 'ok', last: 0 } : { k: 'none' };
  return { k: now - last > delayMs ? 'delay' : 'ok', last };
}
const upTo = (s, rows, key) => (s.k === 'dead' || s.k === 'delay') && s.last ? rows.filter(r => ms(r[key]) <= s.last) : rows;

function adapt(input, opts){
  input = input || {}; opts = opts || {};
  const now = opts.now || Date.now();
  const gs = supply(input.ghStatus, input.gh, now, GH_DELAY_MS, 'lastBeat');
  const ps = supply(input.priceMeta, input.rank, now, PRICE_DELAY_MS, 'lastIngestAt');
  const ts = supply(input.priceMeta, input.trades, now, PRICE_DELAY_MS, 'lastIngestAt');
  const gh = Array.isArray(input.gh) ? upTo(gs, input.gh, 'ts').slice(0, GH_N) : [];
  const rk = input.rank && !isErr(input.rank) ? input.rank : {};
  const clean = (a, n) => (Array.isArray(a) ? a : []).filter(r => r && r.c != null && r.n).slice(0, n);
  const tr = Array.isArray(input.trades) ? upTo(ts, input.trades, 'ts').slice(0, TR_N) : [];
  return { now, gh: { sup: gs, rows: gh }, up: { sup: ps, rows: clean(rk.up, RANK_N) }, down: { sup: ps, rows: clean(rk.down, RANK_N) },
    vol: { sup: ps, rows: clean(rk.vol, VOL_N) }, trades: { sup: ts, rows: tr }, provenance: String((input.priceMeta && input.priceMeta.provenance) || '') };
}

const BADGE = { ok: '<span class="sh-badge is-done">수신 중</span>', delay: '<span class="sh-badge is-est">갱신 지연</span>', dead: '<span class="sh-badge is-stop">수집 중단</span>',
  none: '<span class="sh-badge is-off">미수신</span>', error: '<span class="sh-badge is-stop">오류</span>', loading: '<span class="sh-badge is-off">불러오는 중</span>' };
const MSG = { loading: '불러오는 중입니다.', none: '아직 받은 기록이 없습니다.', error: '불러오지 못했습니다. 잠시 뒤 다시 확인해 주세요.' };
const blocked = s => s.k === 'loading' || s.k === 'none' || s.k === 'error';
// 원문의 [아이템명] 한 곳만 강조 — 아이템 DB 에 있는 코드면 상세 링크(옛 gohwak.js msgHtml 과 같은 판정)
function msgHTML(msg, itemId, known, href){
  let done = false;
  return esc(msg).replace(/\[([^\]]{1,40})\]/g, (m, nm) => {
    if(done) return m; done = true;
    return itemId != null && known(itemId) ? '<a class="hm-mk-it" href="' + esc(href(itemId)) + '" data-mk-c="' + Number(itemId) + '">' + nm + '</a>' : '<b class="hm-mk-it">' + nm + '</b>';
  });
}
function spark(a){
  const v = (a || []).filter(x => x != null && isFinite(x)); if(v.length < 2) return '';
  const w = 56, h = 20, mn = Math.min(...v), mx = Math.max(...v), rg = (mx - mn) || 1;
  const pts = v.map((x, i) => (i * (w - 2) / (v.length - 1) + 1).toFixed(1) + ',' + (h - 2 - (h - 4) * (x - mn) / rg).toFixed(1)).join(' ');
  return '<svg class="hm-mk-spark" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><polyline points="' + pts + '"/></svg>';
}
const chgHTML = p => (p == null || !isFinite(p)) ? '<span class="chg"></span>'
  : '<span class="chg ' + (p > 0 ? 'hm-mk-up' : (p < 0 ? 'hm-mk-dn' : 'eq')) + '">' + (p > 0 ? '▲' : (p < 0 ? '▼' : '')) + Math.abs(p).toFixed(1) + '%</span>';
function rankPanel(title, blk, o, kind){
  const s = blk.sup, rows = blk.rows;
  const body = blocked(s) ? '<p class="mr-msg" role="status">' + MSG[s.k] + '</p>'
    : (!rows.length ? '<p class="mr-msg">체결이 적어 아직 순위를 매기지 않습니다.</p>'
    : '<ol class="mr-rk hm-mk-rk' + (kind === 'vol' ? ' has-spark' : '') + '">' + rows.map((r, i) => '<li><a href="' + esc(o.href(r.c)) + '" data-mk-c="' + Number(r.c) + '">'
      + '<span class="n">' + (i + 1) + '</span><img src="' + esc(o.iconURL(r.c)) + '" alt="" width="24" height="24" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
      + '<span class="nm">' + esc(r.n) + '</span><span class="hm-mk-p">' + (kind === 'vol' ? num(r.v) + '건' : num(r.p)) + '</span>' + (kind === 'vol' ? spark(r.s) : '') + chgHTML(r.chg) + '</a></li>').join('') + '</ol>');
  return '<article class="mr-panel hm-mk-fill' + (s.k === 'dead' ? ' is-stale' : '') + '"><div class="mr-ph"><h3>' + esc(title) + '</h3><span class="mr-basis">' + BASIS + '</span></div>' + body + '</article>';
}
function titlesOf(o){ return o.titles === 'live' ? TITLES_LIVE : TITLES; }
function norm(o){ o = o || {}; return { titles: o.titles, iconURL: o.iconURL || ICON, href: o.href || (c => '#item/' + c), known: o.known || (() => true), ghHref: o.ghHref || '#gohwak' }; }

// 첫 줄 — 실시간 고확(왼쪽 · 크게) | 체결가 상승 TOP 5 / 하락 TOP 5(오른쪽 위아래 · 높이 맞춤)
function renderTop(m, opts){
  const o = norm(opts), T = titlesOf(o), s = m.gh.sup;
  const pulse = s.k === 'ok' ? 'on' : (s.k === 'delay' ? 'warn' : 'off');
  const rows = blocked(s) ? '<p class="mr-msg hm-mk-gh-msg" role="status">' + MSG[s.k] + '</p>'
    : (m.gh.rows.length ? m.gh.rows.map(r => '<div class="hm-mk-gh-row"><span class="hm-mk-ch">' + esc(r.ch || 'CH—') + '</span><span class="hm-mk-m">' + msgHTML(r.msg, r.itemId, o.known, o.href) + '</span>'
      + '<time class="hm-mk-t" datetime="' + new Date(ms(r.ts)).toISOString() + '">' + hms(ms(r.ts)) + '</time></div>').join('') : '<p class="mr-msg hm-mk-gh-msg">최근 고확이 없습니다.</p>');
  return '<div class="hm-mk-top">'
    + '<article class="mr-panel hm-mk-gh' + (s.k === 'dead' ? ' is-stale' : '') + '" aria-labelledby="hmMkGhH"><header class="hm-mk-gh-h"><span class="hm-mk-pulse ' + pulse + '" aria-hidden="true"></span><h3 id="hmMkGhH">' + esc(T.gh) + '</h3>' + (BADGE[s.k] || '') + '</header>'
    + '<div class="hm-mk-gh-list">' + rows + '</div><footer class="hm-mk-gh-f"><a class="btn btn-text btn-sm" href="' + esc(o.ghHref) + '">고확 다시보기 →</a></footer></article>'
    + '<div class="hm-mk-side">' + rankPanel(T.up, m.up, o, 'up') + rankPanel(T.down, m.down, o, 'down') + '</div></div>';
}
// 아래 줄 — 거래량 TOP 10 | 최근 거래(트렌드 다음)
function renderVol(m, opts){
  const o = norm(opts), T = titlesOf(o), s = m.trades.sup;
  const tr = blocked(s) ? '<p class="mr-msg" role="status">' + MSG[s.k] + '</p>'
    : (m.trades.rows.length ? '<ol class="hm-mk-tr">' + m.trades.rows.map(r => '<li><a href="' + esc(o.href(r.c)) + '" data-mk-c="' + Number(r.c) + '"><img src="' + esc(o.iconURL(r.c)) + '" alt="" width="20" height="20" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
      + '<span class="nm">' + esc(r.n) + (r.opt ? ' <small>' + esc(r.opt) + '</small>' : '') + '</span><b class="hm-mk-p">' + num(r.price) + '</b><time class="hm-mk-t">' + hms(ms(r.ts)).slice(0, 5) + '</time></a></li>').join('') + '</ol>'
      : '<p class="mr-msg">체결이 아직 없습니다.</p>');
  return '<div class="hm-mk-vol">' + rankPanel(T.vol, m.vol, o, 'vol')
    + '<article class="mr-panel hm-mk-fill' + (s.k === 'dead' ? ' is-stale' : '') + '"><div class="mr-ph"><h3>' + esc(T.trades) + '</h3><span class="mr-basis">거래 데이터 기준</span>' + (BADGE[s.k] && s.k !== 'ok' ? BADGE[s.k] : '') + '</div>' + tr + '</article></div>';
}
return { adapt, supply, renderTop, renderVol, msgHTML, TITLES, TITLES_LIVE, GH_N, RANK_N, VOL_N, TR_N, GH_DELAY_MS, PRICE_DELAY_MS };
});
