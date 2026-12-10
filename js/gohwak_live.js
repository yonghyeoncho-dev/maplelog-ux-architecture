// js/gohwak_live.js — 고확 중심 A+ (2026-12-06 · feat/aplus-home-20261205 · 승인 목업 design/gohwak-market-ux-20261205 8bcd7e37 · KRDS §3-60 · §3-61)
//   ① 메인 첫 줄 = 실시간 고확 | 실시간 검색어 TOP 5(고확 검색 · 3시간) / 아이템 트렌드 TOP 5(강화 시뮬 조회 · 주간)   (renderMain · 2026-12-09 기준 정정)
//   ② 고확 다시보기 #gohwak = 피드(채널 | 닉네임 | 본문 | 날짜 · 시각) + 인기 검색 키워드 TOP 10(위 · 고확 검색 24시간) + 많이 언급된 아이템 TOP 10(아래)   (페이지 조종 · 브라우저만)
//   부품(위쪽 · 순수 함수)은 DOM 0 · Firestore 0 — node 시험이 require 한다. 원천 연결은 js/app.js window._ghData 한 곳(GOHWAK_DORMANT = true 면 이 파일도 받지 않는다).
//   고확 원문은 고치지 않는다 — 가격 가공 · 판매/구매 분류 · 호가 · 유형 배지 · 채널별 순위 없음(사용자 결정 2026-12-05 · 2026-12-06).
//
// ── 데이터 약속(undefined = 아직 · null = 없음 · {error} = 실패) ──
//   gh       : [{ id, ts(ms), ch, nick, msg, itemId(숫자|null), item(이름|''), items?:[{c, n, s, e}] }]   ← gohwak (world == 'bonworld' · ts 내림차순)
//              items = 수집기 Item Resolver(collector/core/item_resolver.js)가 아이템 DB 코드로 확정한 것만(신뢰도 문턱 위) · s/e = 원문 글자 위치(없으면 null)
//              items 가 없는 옛 문서는 itemId · item(공급원이 준 것)로 그린다 — 원문 msg 는 어느 쪽이든 그대로
//   ghStatus : { alive, lastBeat(ms) }                                              ← meta/gohwak_status
//   rank     : { updatedAt(ms), windowH, mentions:{ sample, rows:[{c, n, cnt}] }, keywords:{ sample, rows:[{k, cnt, prev(앞 창 순위|null)}] } }
//              ← gohwakRank/bonworld(집계기 scripts/gohwak-rank.js 가 만든다 · 화면은 다 센 결과만 읽는다)
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.GohwakLive = factory();
})(typeof self !== 'undefined' ? self : this, function(){
'use strict';

const MAIN_N = 10, SIDE_N = 5, RAIL_N = 10, FEED_N = 200, MORE_N = 100, MIN_ROWS = 3;
const GH_DELAY_MS = 60000, RANK_DELAY_MS = 26 * 3600000, LIVE_DELAY_MS = 30 * 60000;   // [2026-12-07] 실시간 검색어 = 10분 갱신 · 30분 넘게 그대로면 「갱신 지연」   // 고확 박동 1분 · 순위 문서 26시간(집계 = 하루 1회 KST 00:00 · 2026-12-06 · 여유 2시간)
const ICON = c => 'https://maplestory.io/api/GMS/255/item/' + c + '/icon';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => (n < 10 ? '0' : '') + n;
const hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const hms = t => hm(t) + ':' + p2(new Date(t).getSeconds());
const mdhms = t => { const d = new Date(t); return p2(d.getMonth() + 1) + '.' + p2(d.getDate()) + ' ' + hms(t); };
const num = n => (n == null || !isFinite(n)) ? '-' : Math.round(n).toLocaleString('ko-KR');
const ms = v => v == null ? 0 : (typeof v === 'number' ? v : (v.toMillis ? v.toMillis() : (v instanceof Date ? v.getTime() : 0)));
const isErr = v => !!(v && typeof v === 'object' && !Array.isArray(v) && v.error);

// ── 검색어 정리 · 공개 순위 제외(화면 기록과 집계기가 같은 함수를 쓴다) ──
//   개인정보로 볼 만한 것은 공개 순위에서 뺀다: 숫자 다섯 자리 이상(전화 · 계좌 · 아이디) · @ · 주소 · 디스코드 태그 · 오픈채팅 · 카톡 아이디.
//   닉네임은 집계기가 고확 닉네임 목록과 맞춰 한 번 더 뺀다(scripts/gohwak-rank.js) — 닉네임 검색은 처음부터 기록하지 않는다.
const PRIV = [/\d[\d\s.-]{3,}\d/, /@/, /https?:|www\.|\.(com|net|kr|gg|io|me)\b/i, /#\d{3,}/, /오픈\s*채팅|open\.?kakao|카톡\s*아이디|카톡\s*id|디코\s*id|디스코드\s*id/i];
function normTerm(s){ return String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase(); }
//   글자 모양 = 규칙(firestore.rules ghSearch)과 같은 집합 — 한글 · 영소문자 · 숫자 · 띄어쓰기 · % + ( ) · - 만. 규칙이 막을 쓰기를 화면이 먼저 보내지 않는다(2026-12-06 쓰기 방어).
const KW_RE = /^[0-9a-z가-힣ㄱ-ㅎㅏ-ㅣ %+()·-]+$/;
function termOK(k){ k = normTerm(k); return k.length >= 2 && k.length <= 20 && KW_RE.test(k) && !PRIV.some(r => r.test(k)); }

// ── [2026-12-07 메인 데이터 정정] 실시간 검색어 = 고확에서 생긴 관심 두 갈래를 한 순위로(강화 시뮬 데이터와 섞지 않음) ──
//   ⓐ 언급: 고확 본문 · 첨부 아이템(집계기 mentions — 같은 사람 · 같은 아이템 30분 1번 · 한 사람 몫 3 · 말한 사람 2명 이상)
//   ⓑ 검색: 고확 검색창에서 사람이 실행한 검색어(ghSearch — 같은 말 30분 1번 · 3회 미만 · 개인정보 꼴 · 닉네임 · 고확에 안 나온 말 제외)
//   점수 = 언급 × 1 + 검색 × 2(검색은 사람이 일부러 찾은 것 · 언급보다 드물다 — 둘 다 이미 반복 · 도배 걸러진 수). 검색어가 아이템 이름과 같으면 그 아이템 줄에 더한다.
//   열쇠 = 'i:코드' 또는 'k:말'(앞 창 순위와 견줄 때 같은 열쇠)
const LIVE_W = { mention: 1, search: 2 };
function liveKey(v){ return v.t === 'i' ? 'i:' + v.c : 'k:' + normTerm(v.k); }
//   nameOf(말) → { c, n } — 정식 이름 · 별칭 · 줄임말(자투 → 자쿰의 투구 · 집계기가 아이템 DB 로 만든다) · 없으면 이름 그대로만 비교(띄어쓰기 무시)
const liveCk = s => normTerm(s).replace(/\s+/g, '');
function liveMerge(mentions, keywords, nameOf){
  const out = new Map(), byName = new Map();
  (mentions || []).forEach(x => { if(!x || x.c == null || !x.n) return; const v = { t: 'i', c: Number(x.c), n: String(x.n), m: Math.max(0, Number(x.cnt) || 0), q: 0 }; out.set(liveKey(v), v); byName.set(liveCk(v.n), v); });
  (keywords || []).forEach(x => {
    if(!x || !x.k || !termOK(x.k)) return;
    const k = normTerm(x.k), q = Math.max(0, Number(x.cnt) || 0); if(!q) return;
    let v = byName.get(liveCk(k));
    if(!v && typeof nameOf === 'function'){ const hit = nameOf(k); if(hit && hit.c != null && hit.n){ v = out.get('i:' + Number(hit.c)) || { t: 'i', c: Number(hit.c), n: String(hit.n), m: 0, q: 0 }; out.set(liveKey(v), v); byName.set(liveCk(k), v); } }
    if(v){ v.q += q; return; }
    const w = out.get('k:' + k) || { t: 'k', k, m: 0, q: 0 }; w.q += q; out.set('k:' + k, w);
  });
  return [...out.values()].map(v => Object.assign(v, { s: v.m * LIVE_W.mention + v.q * LIVE_W.search })).filter(v => v.s > 0)
    .sort((a, b) => b.s - a.s || b.q - a.q || String(a.n || a.k).localeCompare(String(b.n || b.k), 'ko')).map((v, i) => Object.assign(v, { r: i + 1 }));
}

// ── 공급 판정 ──
// [2026-12-09 수신 상태 정정] 「수신 중」 = 수집기 박동(lastBeat)이 살아 있고 · 실제로 새 고확(가장 새 ts)이 그 시간대 기준 안에 들어온 때만.
//   박동만 살아 있고 새 글이 없으면 지연 · 중단으로 본다(2026-12-09 19:31~20:07 KST 박동 정상 · 새 글 0 인데 「수신 중」이던 것). 읽기 0 — 이미 받는 피드 첫 줄 · 상태 문서만 쓴다.
//   시간대 기준 = 실측(운영 gohwak ts 13,209건 · 12-06 23:20 ~ 12-09 20:09 KST · 알려진 장애 넷 뺌 · _dev/정찰/고확수신상태_20261209.md):
//     한산(KST 05~07시) 정상 최대 간격 992초 → 지연 20분 · 중단 40분 / 보통(03~04 · 08~16시) 최대 299초 → 8분 · 20분 / 붐빔(17~02시) 최대 137초 → 5분 · 15분(건강 점검 「가장 새 고확 > 15분」과 같음)
//     기준 시간대 = 마지막 고확 시각 · 지금 가운데 더 너그러운 쪽(한산한 새벽에 시작된 공백이 아침에 지연으로 바뀌지 않게)
//   상태: ok 수신 중 · delay 수신 지연(새 글 늦음) · check 연결 상태 확인 중(박동 1분 넘게 늦음) · stop 일시 중단(alive:false · 박동 5분 끊김 · 새 글 중단 기준 넘음)
const GH_BANDS = { quiet: { delay: 20 * 60000, stop: 40 * 60000 }, day: { delay: 8 * 60000, stop: 20 * 60000 }, busy: { delay: 5 * 60000, stop: 15 * 60000 } };
const GH_BEAT_STOP_MS = 5 * 60000;
const kstHour = t => (new Date(t).getUTCHours() + 9) % 24;
const ghBand = t => { const h = kstHour(t); return h >= 5 && h <= 7 ? GH_BANDS.quiet : (h >= 17 || h <= 2 ? GH_BANDS.busy : GH_BANDS.day); };
function ghLimits(data, now){ const a = ghBand(data), b = ghBand(now); return a.stop >= b.stop ? a : b; }
function supply(meta, docs, now){
  if(isErr(docs) || isErr(meta)) return { k: 'error' };
  if(docs === undefined || meta === undefined) return { k: 'loading' };
  const last = ms(meta && meta.lastBeat);
  const data = Array.isArray(docs) ? docs.reduce((m, r) => Math.max(m, ms(r && r.ts)), 0) : 0;   // 실제 마지막 수신 = 가장 새 고확 ts
  if(!data) return meta && meta.alive === false ? { k: 'stop', last, data } : { k: 'none' };
  if(meta && meta.alive === false) return { k: 'stop', last, data };
  const L = ghLimits(data, now), age = now - data;
  if((last && now - last > GH_BEAT_STOP_MS) || age > L.stop) return { k: 'stop', last, data };
  if(last && now - last > GH_DELAY_MS) return { k: 'check', last, data };
  return { k: age > L.delay ? 'delay' : 'ok', last, data };
}
function rankSup(rank, now){
  if(isErr(rank)) return { k: 'error' };
  if(rank === undefined) return { k: 'loading' };
  if(!rank) return { k: 'none' };
  const last = ms(rank.updatedAt);
  return { k: last && now - last > RANK_DELAY_MS ? 'delay' : 'ok', last };
}
const upTo = (s, rows) => (s.k === 'stop' || s.k === 'check') && s.last ? rows.filter(r => ms(r.ts) <= s.last) : rows;   // 중단 · 박동 늦음이면 마지막 박동 시각까지만
const blocked = s => s.k === 'loading' || s.k === 'none' || s.k === 'error';

function adapt(input, opts){
  input = input || {}; opts = opts || {};
  const now = opts.now || Date.now(), n = opts.n || MAIN_N;
  const gs = supply(input.ghStatus, input.gh, now), rs = rankSup(input.rank, now);
  const rk = input.rank && !isErr(input.rank) ? input.rank : {};
  const rows = (o, ok) => (o && Array.isArray(o.rows) ? o.rows : []).filter(ok);
  // [2026-12-07] 여러 줄 고확은 한 행 · 줄 수만큼 자리를 쓴다(메인 10줄 = 일반 고확 10건 · 3줄 고확은 본문 그대로 3줄)
  const take = []; let used = 0;
  if(Array.isArray(input.gh)) for(const r of mergeLines(upTo(gs, input.gh))){ if(used >= n) break; take.push(r); used += r.lines ? r.lines.length : 1; }
  return { now, gh: { sup: gs, rows: take },
    rank: { sup: rs, windowH: Number(rk.windowH) || 24,
      mentions: rows(rk.mentions, r => r && r.c != null && r.n && r.cnt > 0),
      keywords: rows(rk.keywords, r => r && r.k && termOK(r.k)),   // 공개 순위 제외는 집계기에서 하지만 화면도 한 번 더 거른다
      // [2026-12-07 메인 데이터 정정] 실시간 검색어 — 집계기 live(prev 있음)가 있으면 그것 · 없으면(옛 집계기) 같은 셈(liveMerge)으로 화면에서 합침 · prev 를 모르니 변동 표시 없음(est)
      liveH: rk.live && Number(rk.live.windowH) || 0,   // 집계기 live 창(3) · 없으면 0(화면 합침 = 순위 문서 창)
      liveFb: !!(rk.live && rk.live.src === 'search' && rk.live.fb),   // [2026-12-09 검색 순위 문턱 ③] 3시간 미달 → 집계기가 24시간 결과로 채움(windowH 24 · 1줄부터)
      liveSup: rk.live && Array.isArray(rk.live.rows) && rs.k === 'ok' && rs.last && now - rs.last > LIVE_DELAY_MS ? { k: 'delay', last: rs.last } : rs,
      live: liveRows(rk, rows) } };
}
// [2026-12-09 순위 기준 정정 · 사용자 지시] 실시간 검색어 = 고확 검색 기록만(언급을 섞지 않는다) — 집계기 live.src === 'search' 면 그대로.
//   옛 집계기 문서(언급 + 검색 합친 live · VM 반영 전)는 줄의 검색 수 q 만으로 다시 매긴다(q 0 = 언급만으로 오른 줄 → 뺌 · 앞 창 순위를 모르니 변동 칸 비움 est)
//   live 가 아예 없으면(더 옛 집계기) 인기 검색 키워드(24시간)로 — 창 글은 순위 문서 창 그대로 · 검색이 없으면 빈 상태(언급으로 채우지 않음)
function liveRows(rk, rows){
  const ok = r => r && (r.t === 'i' ? r.c != null && r.n : r.t === 'k' && r.k && termOK(r.k));
  if(rk.live && Array.isArray(rk.live.rows)){
    const list = rows(rk.live, ok);
    if(rk.live.src === 'search') return list;
    return list.map(r => Object.assign({}, r, { m: 0, q: Math.max(0, Number(r.q) || 0) })).filter(r => r.q > 0)
      .map(r => Object.assign(r, { s: r.q * LIVE_W.search })).sort((a, b) => b.q - a.q || String(a.n || a.k).localeCompare(String(b.n || b.k), 'ko'))
      .slice(0, 10).map((r, i) => Object.assign(r, { r: i + 1, est: true }));
  }
  return liveMerge([], rows(rk.keywords, r => r && r.k && termOK(r.k))).slice(0, 10).map(v => Object.assign(v, { est: true }));
}

const BADGE = { ok: '<span class="sh-badge is-done">수신 중</span>', delay: '<span class="sh-badge is-est">수신 지연</span>', check: '<span class="sh-badge is-off">연결 상태 확인 중</span>', stop: '<span class="sh-badge is-stop">일시 중단</span>',   // [2026-12-09] 네 상태
  none: '<span class="sh-badge is-off">미수신</span>', error: '<span class="sh-badge is-stop">오류</span>', loading: '<span class="sh-badge is-off">불러오는 중</span>' };
const MSG = { loading: '불러오는 중입니다.', none: '아직 받은 기록이 없습니다.', error: '불러오지 못했습니다. 잠시 뒤 다시 확인해 주세요.' };
const PULSE = s => s.k === 'ok' ? 'on' : (s.k === 'delay' || s.k === 'check' ? 'warn' : 'off');

// 원문의 [아이템명] 한 곳만 강조 — 아이템 DB 에 있는 코드면 상세 링크
// 줄의 아이템 목록 — items(Resolver 확정) 가 있으면 그것 · 없으면 옛 itemId 하나
//   [2026-12-07 첨부 아이템] eq = 문서 attEq(실제 첨부 장비 · ghPublish 가 검사) — 첨부 표시(att)이면서 문서 itemId(공급원 원본 첨부)와 같은 코드인 줄에만 붙인다(본문 언급 · 일반 채팅 [이름] 은 받지 않음)
function itemsOf(r){
  const eqOf = (c, att) => att && r.attEq && typeof r.attEq === 'object' && r.type === 'item' && Number(r.itemId) === c ? r.attEq : null;
  const withEq = x => { const eq = eqOf(x.c, x.att); return eq ? Object.assign(x, { eq }) : x; };
  if(r && Array.isArray(r.items) && r.items.length) return r.items.filter(x => x && Number.isInteger(Number(x.c))).map(x => withEq({ c: Number(x.c), n: x.n || '', s: Number.isInteger(x.s) ? x.s : null, e: Number.isInteger(x.e) ? x.e : null, att: x.att === true }));
  return r && r.itemId != null ? [withEq({ c: Number(r.itemId), n: r.item || '', s: null, e: null, att: r.type === 'item' })] : [];   // 옛 문서의 itemId = 공급원이 준 아이템 확성기 첨부
}
// [2026-12-07 여러 줄 고확] 같은 닉 · 채널 · 시각(ms) 묶음(ln · lnN — 수집기 markLines)이 다 모였을 때만 한 행으로 — 줄은 ln 순서(위 → 아래).
//   하나라도 모자라거나 번호가 겹치면 합치지 않고 따로 둔다(근거 부족 = 독립 고확). 행 id = 첫 줄 id · lines = [{ msg, items }]
function mergeLines(rows){
  if(!Array.isArray(rows)) return rows;
  const key = r => String(r.nick) + '\u0000' + String(r.ch) + '\u0000' + ms(r.ts);
  const ok = r => r && Number.isInteger(r.lnN) && r.lnN >= 2 && r.lnN <= 3 && Number.isInteger(r.ln) && r.ln >= 0 && r.ln < r.lnN;
  // [2026-12-07 중복 표시] ln 이전(12-07 12:15 KST 전 · expireAt 12-14 까지) 문서 = 줄 번호가 없다 — 같은 닉 · 채널 · 같은 ms · 고성능(gohwak) 줄이 2~3건이면 한 원천 응답의 여러 줄 고확이다
  //   (원천 id 가 한 응답 안에서 1씩 늘고 · 다른 고확은 ms 가 겹치지 않는다 — 정찰 메인정산은화_20261207 §1). 순서 = 원천 id 오름차순(= 위 → 아래 · 요아민초 묶음 대조).
  //   운영 문서는 고치지 않고 화면에서만 묶는다. 시각이 다른 같은 글(다시 보낸 고확)은 그대로 따로.
  const old = r => r && r.ln == null && r.lnN == null && r.type === 'gohwak' && r.id != null;
  const bucket = new Map(), oldB = new Map();
  rows.forEach(r => { const b = ok(r) ? bucket : (old(r) ? oldB : null); if(!b) return; const k = key(r); if(!b.has(k)) b.set(k, []); b.get(k).push(r); });
  const done = new Set(), out = [];
  const merged = ls => Object.assign({}, ls[0], { ids: ls.map(x => x.id), lines: ls.map(x => ({ msg: x.msg, items: itemsOf(x), type: x.type })) });
  rows.forEach(r => {
    if(!r) return;
    const g = ok(r) ? bucket.get(key(r)) : null;
    if(g && g.length === r.lnN && g.every(x => x.lnN === r.lnN) && new Set(g.map(x => x.ln)).size === r.lnN){
      const k = key(r); if(done.has(k)) return; done.add(k);
      out.push(merged(g.slice().sort((a, b) => a.ln - b.ln)));
      return;
    }
    const og = old(r) ? oldB.get(key(r)) : null;
    if(og && og.length >= 2 && og.length <= 3 && new Set(og.map(x => String(x.id))).size === og.length){
      const k = 'o' + key(r); if(done.has(k)) return; done.add(k);
      const sid = x => String(x.id).replace(/^mp_/, '');
      out.push(merged(og.slice().sort((a, b) => sid(a).length - sid(b).length || (sid(a) < sid(b) ? -1 : sid(a) > sid(b) ? 1 : 0))));
      return;
    }
    out.push(r);
  });
  return out;
}
const rowItems = r => r && r.lines ? [].concat.apply([], r.lines.map(l => l.items)) : itemsOf(r);
const rowText = r => r && r.lines ? r.lines.map(l => l.msg).join('\n') : (r ? r.msg : '');
// [2026-12-07] 확성기 종류 아이콘(채널 왼쪽 · 마우스 오버 = 종류 이름) — 원천 kind 3 = 고성능 확성기(type gohwak) · kind 8 = 아이템 확성기(type item) · 같은 ms 3줄 묶음 = 3줄 확성기.
//   모르는 종류(type 없음 · 2줄 묶음 · 줄마다 다른 type)는 아이콘 없이 빈 칸(줄 맞춤만). 그림 = assets/icon/{코드}.png(maplestory.io GMS 83 을 한 번 받아 둔 정적 파일 · 반복 호출 없음)
const MEGA_V = '20261207a';
const MEGA = { gohwak: [5072000, '고성능 확성기'], item: [5076000, '아이템 확성기'], triple: [5077000, '3줄 확성기'] };
function megaOf(r){
  if(!r) return null;
  if(r.lines) return r.lines.length === 3 && r.lines.every(l => l.type === 'gohwak') ? 'triple' : null;
  return r.type === 'gohwak' || r.type === 'item' ? r.type : null;
}
function megaHTML(r){
  const k = megaOf(r); if(!k) return '<span class="hm-mk-mega" aria-hidden="true"></span>';
  const m = MEGA[k];
  return '<span class="hm-mk-mega"><img src="assets/icon/' + m[0] + '.png?v=' + MEGA_V + '" alt="' + m[1] + '" title="' + m[1] + '" width="20" height="20" decoding="async"></span>';
}
// 본문 강조 — 위치(s/e)가 있는 아이템은 그 글자를 · 위치 없는 아이템(공급원 itemId)은 첫 [괄호]를 아이템 링크로. 원문 글자는 바꾸지 않는다(괄호만 걷음 — 예전과 같음)
function msgHTML(msg, items, known, href){
  const text = String(msg == null ? '' : msg);
  const list = Array.isArray(items) ? items : (items != null ? [{ c: items, s: null, e: null, att: true }] : []);   // 옛 모양(숫자 하나) = 공급원 itemId = 첨부
  // data-mk-att = 공급원이 「첨부」라고 알려 준 아이템(툴팁이 「기본 능력치」 안내를 붙인다 · 실제 강화 · 옵션은 원천에 없음 — 정찰 고확구조_20261207 P0)
  //   [2026-12-07 디자인 확정] 원문 글자는 하나도 걷지 않는다 — 본문에서 알아본 아이템은 그 글자에 링크 색만 · 첨부 아이템은 원문 [이름] 을 괄호째 링크.
  //   아이템 DB 에 없는 코드 · 못 알아본 [괄호] 는 강조하지 않는다(누를 곳 · 툴팁이 없으니 링크 색을 쓰지 않음). 본문에 아이템 그림 넣지 않음(그림은 툴팁에서만).
  //   [2026-12-07 사용자 결정 · 첨부 아이템] 강조 · 툴팁은 실제 첨부(공급원 원본 첨부 = att)에만 — 괄호 밖 이름 · 원본 첨부 없는 [괄호] = 일반 채팅(원문 글자 그대로 · 링크 없음).
  //   일반 채팅의 아이템(items · body)은 검색 · 아이템 거르기 · 언급 순위 집계에는 그대로 쓴다(filterRows · rowItems · 집계기) — 화면에서 첨부 장비로 보이지 않게만.
  const ok = x => x && x.c != null && x.att === true && known(x.c);
  //   data-mk-eq = 실제 첨부 장비(attEq JSON) — 첨부 링크에만 · 툴팁이 (+N) · 실제 능력치 · 남은 업횟으로 그린다(없으면 지금처럼 기본 능력치 안내)
  const link = (x, t) => '<a class="hm-mk-it" href="' + esc(href(x.c)) + '" data-mk-c="' + Number(x.c) + '"' + (x.att ? ' data-mk-att="1"' : '') + (x.att && x.eq ? ' data-mk-eq="' + esc(JSON.stringify(x.eq)) + '"' : '') + '>' + esc(t) + '</a>';
  const spans = [];
  list.forEach(x => { if(ok(x) && Number.isInteger(x.s) && Number.isInteger(x.e) && x.e > x.s && x.e <= text.length && !spans.some(y => x.s < y.e && y.s < x.e)) spans.push(x); });
  spans.sort((a, b) => a.s - b.s);
  const loose = list.find(x => ok(x) && !spans.includes(x));   // 위치 없는 아이템(공급원 itemId) = 첫 [괄호]
  let bracketDone = false, out = '', at = 0;
  const plain = seg => seg.replace(/\[([^\]]{1,40})\]|[^[]+|\[/g, (m, nm) => {
    if(nm == null || bracketDone || !loose) return esc(m);
    bracketDone = true; return loose.att ? link(loose, m) : '[' + link(loose, nm) + ']';
  });
  spans.forEach(x => {
    let s0 = x.s, e0 = x.e;
    if(text[s0 - 1] === '[' && text[e0] === ']'){ bracketDone = true; if(x.att){ s0--; e0++; } }   // 첨부는 [이름] 통째로 · 본문 언급은 이름 글자만(괄호는 원문 그대로 남음)
    out += plain(text.slice(at, s0)) + link(x, text.slice(s0, e0)); at = e0;
  });
  return out + plain(text.slice(at));
}
// 행 본문 — 여러 줄 고확은 줄마다 그 줄의 아이템으로 강조하고 <br> 로 잇는다(공백 · 장식 글자는 CSS is-ml 이 그대로 보인다)
function bodyHTML(r, o){
  return r.lines ? r.lines.map(l => msgHTML(l.msg, l.items, o.known, o.href)).join('<br>') : msgHTML(r.msg, itemsOf(r), o.known, o.href);
}
// [2026-12-07 메인 UX 모바일 ①] 「월드 미확인」 칩은 화면에서 걷었다(메인 · 다시보기) — 정상이면 「수신 중」 하나 · 지연 · 중단 · 오류는 BADGE 그대로.
//   world 칸 · 'unconfirmed' 분류 · opts.unc 는 그대로 둔다(데이터 정책 변경 아님 · 본섭으로 바꾸지 않음)
function norm(o){
  o = o || {};
  return { iconURL: o.iconURL || ICON, href: o.href || (c => '#item/' + c), known: o.known || (() => true), ghHref: o.ghHref || '#gohwak',
    itemHref: o.itemHref || (c => '#gohwak?item=' + c), kwHref: o.kwHref || (k => '#gohwak?q=' + encodeURIComponent(k)), onItem: o.onItem || 0, onKw: o.onKw || '', kw: o.kw !== false, narrow: !!o.narrow, unc: !!o.unc };
}

// ── 순위 두 칸(메인 TOP 5 · 다시보기 TOP 10 이 같은 부품) ──
// [2026-12-09 검색 순위 문턱 ③] min = 보여 줄 최소 줄 — 언급 · 3시간 실시간 검색어 = MIN_ROWS(3) · 검색 키워드(24시간 · 말마다 2회) · 24시간으로 채운 실시간 검색어 = 1
function rankBody(s, rows, li, cls, empty, min){
  if(blocked(s)) return '<p class="mr-msg" role="status">' + (s.k === 'none' ? '아직 집계하지 않았습니다.' : MSG[s.k]) + '</p>';
  if(rows.length < (min || MIN_ROWS)) return '<p class="mr-msg">' + (empty || '표본이 적어 아직 순위를 매기지 않습니다.') + '</p>';
  return '<ol class="mr-rk hm-mk-rk' + cls + '">' + rows.map(li).join('') + '</ol>';
}
// [2026-12-07 메인 UX ② 순위 문구] 「최근 24시간 · 12:15 갱신」 — 갱신 시각 = 순위 문서를 실제로 만든 때(s.last · 하루 1회 KST 0시 + 집계기 시작 때).
//   오늘이 아니면 날짜를 붙인다(「12.6 00:00 갱신」) · 시각을 모르면 「매일 0시 갱신」. 「고확 본문 · 고확 검색 · 집계」 같은 안쪽 용어는 뺐다
const mdhm = t => { const d = new Date(t); return (d.getMonth() + 1) + '.' + d.getDate() + ' ' + hm(t); };
const sameDay = (a, b) => { const x = new Date(a), y = new Date(b); return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate(); };
const rankBasis = (r, s, now) => '<span class="mr-basis">최근 ' + r.windowH + '시간 · ' + (s.last ? (sameDay(s.last, now || Date.now()) ? hm(s.last) : mdhm(s.last)) + ' 갱신' : '매일 0시 갱신') + '</span>';
function mentionsHTML(m, n, opts){
  const o = norm(opts), r = m.rank, s = r.sup;
  const li = (x, i) => '<li><a href="' + esc(o.itemHref(x.c)) + '" data-gh-item="' + Number(x.c) + '"' + (o.onItem === Number(x.c) ? ' class="is-on" aria-current="true"' : '') + ' title="「' + esc(x.n) + '」 고확 보기">'
    + '<span class="n">' + (i + 1) + '</span><img src="' + esc(o.iconURL(x.c)) + '" alt="" width="24" height="24" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
    + '<span class="nm">' + esc(x.n) + '</span><span class="hm-mk-p">' + num(x.cnt) + '회</span></a></li>';
  return '<article class="mr-panel hm-mk-fill' + (s.k === 'delay' ? ' is-stale' : '') + '"><div class="mr-ph hm-mk-ph"><h3>많이 언급된 아이템 TOP ' + n + '</h3>' + rankBasis(r, s, opts && opts.now) + '</div>'
    + rankBody(s, r.mentions.slice(0, n), li, '', '아직 많이 언급된 아이템이 없어요.') + '</article>';
}
function chgHTML(x, i){
  const r = i + 1, p = Number(x.prev) || 0;
  if(!p) return '<span class="chg new">NEW</span>';
  if(p > r) return '<span class="chg up"><span class="g">▲</span>' + (p - r) + '</span>';
  if(p < r) return '<span class="chg dn"><span class="g">▼</span>' + (r - p) + '</span>';
  return '<span class="chg eq">−</span>';
}
function keywordsHTML(m, n, opts){
  const o = norm(opts), r = m.rank, s = r.sup;
  const li = (x, i) => '<li><a href="' + esc(o.kwHref(x.k)) + '" data-gh-kw="' + esc(x.k) + '"' + (o.onKw && normTerm(o.onKw) === normTerm(x.k) ? ' class="is-on" aria-current="true"' : '') + ' title="「' + esc(x.k) + '」로 고확 검색">'
    + '<span class="n">' + (i + 1) + '</span><span class="nm">' + esc(x.k) + '</span>' + chgHTML(x, i) + '</a></li>';
  return '<article class="mr-panel hm-mk-fill' + (s.k === 'delay' ? ' is-stale' : '') + '"><div class="mr-ph hm-mk-ph"><h3>인기 검색 키워드 TOP ' + n + '</h3>' + rankBasis(r, s, opts && opts.now) + '</div>'
    + rankBody(s, r.keywords.slice(0, n), li, ' is-kw', '아직 인기 검색어가 없어요.', 1) + '</article>';
}

// ── [2026-12-07 메인 데이터 정정] 오른쪽 = 실시간 검색어(고확) · 아이템 트렌드(강화 시뮬) — 두 데이터는 섞지 않는다 · 칸은 제목 + 구분선(<section>) ──
function liveChg(x, i){ return x.est || x.prev === undefined ? '<span class="chg"></span>' : chgHTML(x, i); }
function liveHTML(m, n, opts){
  const o = norm(opts), r = m.rank, s = r.liveSup || r.sup, rows = (r.live || []).slice(0, n);
  const li = (x, i) => x.t === 'i'
    ? '<li><a href="' + esc(o.itemHref(x.c)) + '" data-gh-item="' + Number(x.c) + '" title="「' + esc(x.n) + '」 고확 보기"><span class="n">' + (i + 1) + '</span><span class="nm">' + esc(x.n) + '</span>' + liveChg(x, i) + '</a></li>'
    : '<li><a href="' + esc(o.kwHref(x.k)) + '" data-gh-kw="' + esc(x.k) + '" title="「' + esc(x.k) + '」로 고확 검색"><span class="n">' + (i + 1) + '</span><span class="nm">' + esc(x.k) + '</span>' + liveChg(x, i) + '</a></li>';
  return '<section aria-labelledby="hmLiveH"' + (s.k === 'delay' ? ' class="is-stale"' : '') + '><div class="mr-ph hm-mk-ph"><h3 id="hmLiveH">실시간 검색어</h3>' + rankBasis(r.liveH ? { windowH: r.liveH } : r, s, opts && opts.now) + '</div>'
    + rankBody(s, rows, li, ' is-kw', '아직 실시간 검색어가 없어요.', r.liveFb ? 1 : MIN_ROWS) + '</section>';
}
// 상태 글 = js/home_trend.js STATE_MSG 와 같은 글(단위 시험이 둘을 맞춰 본다) · 변동 읽는 글 = 옛 트렌드 블록 rowHTML say 와 같은 꼴
const TREND_MSG = { error: '아이템 트렌드를 불러오지 못했습니다. 잠시 뒤 다시 확인해 주세요.', stale: '최근 집계를 준비하고 있습니다.', empty: '아직 집계된 아이템 조회 기록이 없습니다.' };
const TREND_SAY = { up: x => x.d + '계단 오름', dn: x => x.d + '계단 내림', eq: () => '변동 없음', new: () => '새로 진입' };
const TREND_CHG = { up: x => '<span class="chg up"><span class="g">▲</span>' + x.d + '</span>', dn: x => '<span class="chg dn"><span class="g">▼</span>' + x.d + '</span>', eq: () => '<span class="chg eq">−</span>', new: () => '<span class="chg new">NEW</span>' };
// t = js/home_trend.js adapt 모델(/item-pop.json · 강화 시뮬 아이템 조회 주간 순위 · prev = 지난주) · basis = 기간 글
function trendHTML(t, n, opts){
  const o = norm(opts), basis = opts && opts.trendBasis ? '<span class="mr-basis">' + esc(opts.trendBasis) + '</span>' : '';
  let body;
  if(!t) body = '<p class="mr-msg" role="status">불러오는 중입니다.</p>';
  else if(t.state !== 'ok' || !Array.isArray(t.top) || !t.top.length) body = '<p class="mr-msg" role="status">' + (TREND_MSG[t.state] || TREND_MSG.empty) + '</p>';
  // 순위 숫자 = 데이터 r 그대로(숨김 아이템을 걸러도 다시 매기지 않음 · 옛 블록 규칙) · 읽는 글 = 「n위 이름, 변동」
  else body = '<ol class="mr-rk hm-mk-rk">' + t.top.slice(0, n).map((x, i) => { const r = Number(x.r) || (i + 1), say = x.chg && TREND_SAY[x.chg.kind] ? ', ' + TREND_SAY[x.chg.kind](x.chg) : '';
    return '<li><a href="' + esc(o.href(x.c)) + '" data-trend-c="' + Number(x.c) + '" aria-label="' + esc(r + '위 ' + x.n + say) + '" title="「' + esc(x.n) + '」 강화 시뮬">'
    + '<span class="n">' + r + '</span><img src="' + esc(o.iconURL(x.c)) + '" alt="" width="24" height="24" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
    + '<span class="nm">' + esc(x.n) + '</span>' + (x.chg && TREND_CHG[x.chg.kind] ? TREND_CHG[x.chg.kind](x.chg) : '<span class="chg"></span>') + '</a></li>'; }).join('') + '</ol>';
  return '<section aria-labelledby="hmTrendSideH"><div class="mr-ph hm-mk-ph"><h3 id="hmTrendSideH">아이템 트렌드</h3>' + basis + '</div>' + body + '</section>';
}

// ── ① 메인 첫 줄 ──
function ghRowMain(r, o){
  // [2026-12-07 디자인 확정] 확성기 | 채널 | 닉네임 | 본문 | 시간 — 닉네임은 고확 다시보기 닉네임 검색으로(기록 안 함 · 다시보기 줄의 .ghr-nk 그대로)
  return '<div class="hm-mk-gh-row' + (r.lines ? ' is-ml' : '') + '">' + megaHTML(r) + '<span class="hm-mk-ch">' + esc(r.ch || 'CH—') + '</span>'
    + '<a class="ghr-nk" href="#gohwak?q=' + encodeURIComponent(r.nick || '') + '&amp;mode=nick" title="이 닉네임으로 검색">' + esc(r.nick || '—') + '</a>'
    + '<span class="hm-mk-m">' + bodyHTML(r, o) + '</span>'
    + '<time class="hm-mk-t" datetime="' + new Date(ms(r.ts)).toISOString() + '">' + hms(ms(r.ts)) + '</time></div>';
}
// [2026-12-07] 메인 고확 칸 = 칸마다(data-hm) 바꾼다 — 검색칸 입력 · 포커스 · 열린 아이템 툴팁이 실시간 갱신에 지워지지 않게(처음 한 번만 renderMain 전체)
function mainParts(m, opts){
  const o = norm(opts), s = m.gh.sup;
  return {
    stale: s.k === 'stop',
    head: '<span class="hm-mk-pulse ' + PULSE(s) + '" aria-hidden="true"></span><h3 id="hmMkGhH">실시간 고확</h3>' + (BADGE[s.k] || '')
      + '<a class="btn btn-outline btn-sm" href="' + esc(o.ghHref) + '">고확 다시보기<span class="material-icons" aria-hidden="true">chevron_right</span></a>',
    list: blocked(s) ? '<p class="mr-msg hm-mk-gh-msg" role="status">' + MSG[s.k] + '</p>'
      : (m.gh.rows.length ? m.gh.rows.map(r => ghRowMain(r, o)).join('') : '<p class="mr-msg hm-mk-gh-msg">최근 고확이 없습니다.</p>'),
    side: liveHTML(m, SIDE_N, opts) + trendHTML(opts && opts.trend, SIDE_N, opts),   // [2026-12-07] 실시간 검색어 · 아이템 트렌드 각 5줄(두 칸 높이 ≈ 왼쪽 고확 10줄) — 옛 언급 · 키워드 두 카드를 합침(다시보기 레일은 그대로)
  };
}
const MAIN_PH = '아이템 · 닉네임 · 고확 검색';
function renderMain(m, opts){
  const o = norm(opts), p = mainParts(m, opts);
  return '<div class="hm-mk-top">'
    + '<article class="mr-panel hm-mk-gh' + (p.stale ? ' is-stale' : '') + '" aria-labelledby="hmMkGhH" data-hm="card"><header class="hm-mk-gh-h" data-hm="head">' + p.head + '</header>'
    // 고확 전용 검색(통합 검색과 따로) — 엔터 · 「검색」 단추 = 고확 다시보기 검색으로(기록은 그때 한 번 · 입력마다 아님 · 2026-12-07 단추 추가)
    + '<div class="ghr-tools"><form class="ghr-form" data-hm-form role="search"><label class="search-field"><input class="search-input" type="search" name="q" maxlength="40" autocomplete="off" placeholder="' + MAIN_PH + '" aria-label="고확 검색">'
    + '<svg class="search-field-ico" aria-hidden="true"><use href="#ic-search"/></svg><button type="button" class="search-field-clear" aria-label="지우기" hidden><span class="material-icons" aria-hidden="true">close</span></button></label><button type="submit" class="btn btn-primary btn-sm"><span class="material-icons" aria-hidden="true">search</span>검색</button></form></div>'
    + '<div class="hm-mk-gh-list" data-hm="list">' + p.list + '</div></article>'
    + '<div class="hm-mk-side" data-hm="side">' + p.side + '</div></div>';
}

// ── ② 고확 다시보기 ──
function filterRows(rows, f){
  f = f || {}; const q = normTerm(f.q), item = Number(f.item) || 0;
  // [2026-12-07] 「내용」 검색은 본문(여러 줄은 모든 줄) · 닉네임 둘 다 본다(메인 검색칸 「아이템 · 닉네임 · 고확 검색」 → 이 모드) · 「닉네임」 모드는 닉네임만
  return (rows || []).filter(r => (!item || rowItems(r).some(x => x.c === item)) && (!q || (f.mode === 'nick' ? normTerm(r.nick).includes(q) : (normTerm(rowText(r)).includes(q) || normTerm(r.nick).includes(q)))));
}
function rowHTML(r, o){
  return '<div class="ghr-row' + (r.lines ? ' is-ml' : '') + '">' + megaHTML(r) + '<span class="hm-mk-ch">' + esc(r.ch || 'CH—') + '</span>'
    + '<button type="button" class="ghr-nk" data-gh-nick="' + esc(r.nick) + '" title="이 닉네임으로 검색">' + esc(r.nick || '—') + '</button>'
    + '<span class="hm-mk-m ghr-m">' + bodyHTML(r, o) + '</span>'
    + '<time class="hm-mk-t" datetime="' + new Date(ms(r.ts)).toISOString() + '">' + mdhms(ms(r.ts)) + '</time></div>';
}
// 피드 칸 — st = { sup, rows(보이는 전체), f(검색 · 아이템), itemName, pending, paused, more(이전 더 있음), loadingMore }
function feedHTML(st, opts){
  const o = norm(opts), s = st.sup;
  if(blocked(s)) return '<p class="mr-msg ghr-msg" role="status">' + MSG[s.k] + '</p>';
  const all = upTo(s, st.rows || []), a = filterRows(all, st.f);
  const q = st.f && st.f.q, item = st.f && Number(st.f.item);
  const list = a.length ? '<div class="ghr-list">' + a.map(r => rowHTML(r, o)).join('') + '</div>'
    : '<p class="mr-msg ghr-msg">' + (q || item ? (q ? '「' + esc(q) + '」 ' : '') + '검색 결과가 없습니다.' : '최근 고확이 없습니다.') + '</p>';
  const foot = '<div class="ghr-foot"><span class="ghr-cnt">' + (q || item ? '불러온 ' + num(all.length) + '건 중 ' + num(a.length) + '건' : '최근 ' + num(all.length) + '건') + '</span>'
    + (st.more ? '<button type="button" class="btn btn-outline btn-sm" data-gh-act="more"' + (st.loadingMore ? ' disabled' : '') + '>' + (st.loadingMore ? '불러오는 중…' : '이전 고확 더 보기') + '</button>' : '') + '</div>';
  return list + foot;
}
function chipsHTML(st){
  const f = st.f || {}, out = [];
  if(Number(f.item)) out.push('<span class="sh-fchip on">아이템: ' + esc(st.itemName || ('#' + f.item)) + ' <button type="button" class="btn-link" data-gh-act="item-clear" aria-label="아이템 거르기 지우기">×</button></span>'
    + '<a class="btn btn-text btn-sm" href="#item/' + Number(f.item) + '">아이템 정보 · 강화 시뮬 →</a>');   // [2026-12-06] 같은 아이템 DB 코드 — 상세(= 강화 시뮬)로
  if(f.q) out.push('<span class="sh-fchip on">' + (f.mode === 'nick' ? '닉네임' : '내용') + ': ' + esc(f.q) + ' <button type="button" class="btn-link" data-gh-act="q-clear" aria-label="검색 지우기">×</button></span>');
  return out.join('');
}
function headHTML(st){
  const s = st.sup;
  return '<span class="hm-mk-pulse ' + (st.paused ? 'off' : PULSE(s)) + '" aria-hidden="true"></span><h2 id="ghrH">실시간 고확</h2>' + (BADGE[s.k] || '')
    + '<span class="ghr-sp"></span><button type="button" class="btn btn-sm ' + (st.paused ? 'btn-primary' : 'btn-fill') + '" data-gh-act="pause" aria-pressed="' + !!st.paused + '">' + (st.paused ? '다시 받기' : '일시정지') + '</button>';
}
function newbarText(n){ return '새 고확 ' + num(n) + '건 · 눌러서 보기'; }
// 페이지 뼈대 — 한 번 그리고, 그 뒤로는 칸마다(data-ghr) 바꾼다(검색칸 포커스 · 입력 유지)
function pageHTML(st){
  const f = st.f || {};
  return '<div class="top-bar"><div><h1 class="page-title">고확 다시보기</h1><p class="page-desc">' + (st.unc ? '메이플랜드 고확을 실시간으로 보고 내용 · 닉네임으로 찾아요.' : '메이플랜드 본섭 고확을 실시간으로 보고 내용 · 닉네임으로 찾아요.') + '</p></div></div>'
    + '<div class="ghr-split"><section class="mr-panel ghr-feed" aria-labelledby="ghrH">'
    + '<header class="hm-mk-gh-h" data-ghr="head">' + headHTML(st) + '</header>'
    + '<div class="ghr-tools"><span class="trd-seg" role="group" aria-label="검색 대상">'
    + '<button type="button" class="trd-fchip' + (f.mode !== 'nick' ? ' on' : '') + '" data-gh-mode="content" aria-pressed="' + (f.mode !== 'nick') + '">내용</button>'
    + '<button type="button" class="trd-fchip' + (f.mode === 'nick' ? ' on' : '') + '" data-gh-mode="nick" aria-pressed="' + (f.mode === 'nick') + '">닉네임</button></span>'
    + '<form class="ghr-form" data-gh-form role="search"><label class="search-field"><input class="search-input" type="search" name="q" autocomplete="off" value="' + esc(f.q || '') + '" placeholder="' + (f.mode === 'nick' ? '닉네임 검색' : '아이템명 · 내용 검색') + '" aria-label="고확 검색">'
    + '<svg class="search-field-ico" aria-hidden="true"><use href="#ic-search"/></svg><button type="button" class="search-field-clear" aria-label="지우기" hidden><span class="material-icons" aria-hidden="true">close</span></button></label><button type="submit" class="btn btn-primary btn-sm"><span class="material-icons" aria-hidden="true">search</span>검색</button></form></div>'
    + '<div class="ghr-chips" data-ghr="chips"' + (chipsHTML(st) ? '' : ' hidden') + '>' + chipsHTML(st) + '</div>'
    + '<button type="button" class="ghr-newbar" data-gh-act="flush"' + (st.pending ? '' : ' hidden') + '>' + newbarText(st.pending || 0) + '</button>'
    + '<div class="ghr-body" data-ghr="feed">' + feedHTML(st) + '</div></section>'
    + '<aside class="ghr-rail" data-ghr="rail" aria-label="고확 순위"></aside></div>';
}
// [2026-12-09 순위 기준 정정] 다시보기 레일 = 인기 검색 키워드 TOP 10(위 · 고확 검색 24시간) · 많이 언급된 아이템 TOP 10(아래 · 본문 언급 그대로)
function railHTML(m, opts){ return (norm(opts).kw ? keywordsHTML(m, RAIL_N, opts) : '') + mentionsHTML(m, RAIL_N, opts); }

const API = { LIVE_W, liveKey, liveMerge, liveHTML, trendHTML, TREND_MSG, itemsOf, mergeLines, rowItems, rowText, megaOf, megaHTML, MEGA, MEGA_V, MAIN_PH, mainParts, bodyHTML, adapt, supply, rankSup, renderMain, mentionsHTML, keywordsHTML, railHTML, msgHTML, filterRows, rowHTML, feedHTML, chipsHTML, headHTML, pageHTML, newbarText,
  normTerm, termOK, KW_RE, MAIN_N, SIDE_N, RAIL_N, FEED_N, MORE_N, MIN_ROWS, GH_DELAY_MS, RANK_DELAY_MS, GH_BANDS, GH_BEAT_STOP_MS, ghLimits };

// ═══ 페이지 조종(브라우저만) — #gohwak · #gohwak?q=… · ?mode=nick · ?item=<코드> ═══
//   원천은 window._ghData(app.js) 뿐 — 들어올 때 구독 · 나갈 때 거둔다(다른 화면에서 읽기 0). 상태(검색 · 아이템 · 일시정지)는 sessionStorage 'lz.gh' + 주소.
//   검색 기록(인기 검색 키워드 원천)은 「내용」 검색만 · 엔터/돋보기(제출)만 · 입력 중 글자 · 주소 · 새로고침 · 키워드 누름 · 관리자 · 자동화 브라우저는 기록 안 함(2026-12-09) · 같은 말은 30분에 한 번 · 공개 제외 말은 보내지 않는다.
//   닉네임 검색 · 순위 칸 누름 · 주소로 들어온 검색은 기록하지 않는다(자기 강화 · 개인정보).
if(typeof document !== 'undefined' && typeof window !== 'undefined'){
  const SS = 'lz.gh', LOGGED = 'lz.gh.logged', LOG_GAP = 30 * 60000;
  const ss = { get(k){ try{ return JSON.parse(sessionStorage.getItem(k) || 'null'); }catch(_){ return null; } }, set(k, v){ try{ sessionStorage.setItem(k, JSON.stringify(v)); }catch(_){ /* 사생활 창 */ } } };
  const P = { on: false, unsubs: [], gh: undefined, live: [], shown: [], older: [], status: undefined, rank: undefined, f: { q: '', mode: 'content', item: 0 }, paused: false, more: true, loadingMore: false, tick: 0, itemName: '' };
  const root = () => document.querySelector('#page-gohwak [data-ghr-root]');
  const $ = k => { const r = root(); return r && r.querySelector('[data-ghr="' + k + '"]'); };
  const D = () => window._ghData;
  const opt = () => ({ iconURL: window._itemIconURL || ICON, href: c => '#item/' + c,
    known: c => { const db = window.ITEM_DB; return !db || !db.length || db.some(x => x[0] === c); }, onItem: Number(P.f.item) || 0, onKw: P.f.mode === 'nick' ? '' : P.f.q, kw: !(D() && D().kwOn === false), unc: !!(D() && D().unc) });
  const save = () => ss.set(SS, { q: P.f.q, mode: P.f.mode, item: P.f.item, paused: P.paused });
  function hashFor(){
    const u = new URLSearchParams();
    if(P.f.item) u.set('item', P.f.item);
    if(P.f.q){ u.set('q', P.f.q); if(P.f.mode === 'nick') u.set('mode', 'nick'); }
    const s = u.toString(); return '#gohwak' + (s ? '?' + s : '');
  }
  function syncHash(){ const h = hashFor(); if(location.hash !== h){ try{ history.replaceState(history.state, '', location.pathname + location.search + h); }catch(_){ /* 무시 */ } } }
  function readHash(){
    const m = (location.hash || '').match(/^#gohwak\?(.*)$/); if(!m) return false;
    const u = new URLSearchParams(m[1]);
    P.f = { q: (u.get('q') || '').slice(0, 40), mode: u.get('mode') === 'nick' ? 'nick' : 'content', item: Number(u.get('item')) || 0 };
    return true;
  }
  const rows = () => { const seen = new Set(), out = []; (P.paused ? P.shown : P.live).concat(P.older).forEach(r => { if(!seen.has(r.id)){ seen.add(r.id); out.push(r); } }); return out; };
  const pending = () => { if(!P.paused) return 0; const s = new Set(P.shown.map(r => r.id)); return P.live.filter(r => !s.has(r.id) && (!P.shown.length || r.ts > P.shown[0].ts)).length; };
  function itemName(){
    const c = Number(P.f.item); if(!c) return '';
    const fromRank = P.rank && P.rank.mentions && (P.rank.mentions.rows || []).find(x => x.c === c);
    const fromRow = rows().map(r => itemsOf(r).find(x => x.c === c && x.n)).find(Boolean);
    const db = window.ITEM_DB || [], fromDb = db.find(x => x[0] === c);
    return (fromRank && fromRank.n) || (fromRow && fromRow.n) || (fromDb && fromDb[1]) || '';
  }
  function feedState(){ const m = adapt({ gh: P.gh, ghStatus: P.status }); return { sup: m.gh.sup, rows: mergeLines(rows()), f: P.f, itemName: itemName(), pending: pending(), paused: P.paused, more: P.more, loadingMore: P.loadingMore, unc: !!(D() && D().unc) }; }
  function paint(part){
    const r = root(); if(!r || !P.on) return;
    if(r.firstElementChild && (!part || part === 'feed') && tipHeld(r)){ P.dirty = true; if(part === 'feed') return; part = 'rail'; }   // 아이템 툴팁이 열린 동안 피드는 그대로(줄이 밀려 툴팁이 엉뚱한 줄을 가리키지 않게) · 닫히면 다시 그림
    const st = feedState();
    if(!r.firstElementChild){ r.innerHTML = pageHTML(st); if(typeof window._searchFieldBind === 'function') window._searchFieldBind(r); }
    if(!part || part === 'feed'){
      const h = $('head'); if(h) h.innerHTML = headHTML(st);
      const c = $('chips'); if(c){ const x = chipsHTML(st); c.innerHTML = x; c.hidden = !x; }
      const nb = r.querySelector('.ghr-newbar'); if(nb){ nb.hidden = !st.pending; nb.textContent = newbarText(st.pending); }
      const fd = $('feed'); if(fd) fd.innerHTML = feedHTML(st, opt());
      r.querySelectorAll('[data-gh-mode]').forEach(b => { const on = b.getAttribute('data-gh-mode') === P.f.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      const inp = r.querySelector('.search-input'); if(inp){ if(document.activeElement !== inp && inp.value !== P.f.q){ inp.value = P.f.q; inp.dispatchEvent(new Event('input')); } inp.placeholder = P.f.mode === 'nick' ? '닉네임 검색' : '아이템명 · 내용 검색'; }
    }
    if(!part || part === 'rail'){ const rl = $('rail'); if(rl) rl.innerHTML = railHTML(adapt({ rank: P.rank }), opt()); }
  }
  function logSearch(term){ if(P.f.mode !== 'nick') logTerm(term); }
  // [2026-12-07] 메인 고확 검색칸도 같은 길(ghSearchLog · 같은 말 30분에 한 번 · 공개 제외 말은 안 보냄)
  function logTerm(term){
    if(!termOK(term) || !D() || typeof D().logSearch !== 'function') return;
    const k = normTerm(term), now = Date.now(), seen = ss.get(LOGGED) || {};
    if(seen[k] && now - seen[k] < LOG_GAP) return;
    seen[k] = now; Object.keys(seen).forEach(x => { if(now - seen[x] > LOG_GAP) delete seen[x]; }); ss.set(LOGGED, seen);
    try{ D().logSearch(k); }catch(_){ /* 기록 실패는 화면에 영향 없음 */ }
  }
  function setQ(q, opts){ P.f.q = String(q || '').slice(0, 40); save(); syncHash(); paint('feed'); paint('rail'); if(opts && opts.log) logSearch(P.f.q); }
  function subscribe(){
    const d = D(); if(!d) return;
    const keep = (fn) => P.unsubs.push(fn);
    keep(d.feed(FEED_N, list => { P.gh = P.live = list; if(!P.paused) P.shown = list; paint('feed'); }, () => { P.gh = { error: true }; P.live = []; paint('feed'); }));
    keep(d.status(v => { P.status = v; paint('feed'); }, () => { P.status = { error: true }; paint('feed'); }));
    keep(d.rank(v => { P.rank = v; paint('rail'); paint('feed'); }, () => { P.rank = { error: true }; paint('rail'); }));
    P.tick = setInterval(() => { if(!document.hidden) paint('feed'); }, 30000);   // 박동이 끊겨도 「갱신 지연」으로 바뀌게
  }
  function close(){ P.unsubs.forEach(u => { try{ u(); }catch(_){ /* 무시 */ } }); P.unsubs = []; if(P.tick){ clearInterval(P.tick); P.tick = 0; } P.on = false; }
  function enter(){
    const was = P.on;
    if(!readHash()){ const s = ss.get(SS); if(s){ P.f = { q: s.q || '', mode: s.mode === 'nick' ? 'nick' : 'content', item: Number(s.item) || 0 }; P.paused = !!s.paused; } }
    syncHash(); save();
    if(!was){ P.on = true; P.gh = undefined; P.live = []; P.shown = []; P.older = []; P.status = undefined; P.rank = undefined; P.more = true; const r = root(); if(r) r.innerHTML = ''; subscribe(); }
    paint();
  }
  function exit(){
    close();
    if(/^#gohwak(\?|$)/.test(location.hash || '')){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(_){ /* 무시 */ } }
  }
  function loadMore(){
    const d = D(), all = rows(); if(!d || P.loadingMore || !all.length) return;
    P.loadingMore = true; paint('feed');
    d.older(all[all.length - 1].ts, MORE_N).then(list => { P.older = P.older.concat(list); P.more = list.length >= MORE_N; }, () => {}).then(() => { P.loadingMore = false; paint('feed'); });
  }
  document.addEventListener('click', e => {
    const r = root(); if(!r || !P.on || !r.contains(e.target)) return;
    const t = e.target.closest('[data-gh-act],[data-gh-mode],[data-gh-nick],[data-gh-item],[data-gh-kw]'); if(!t) return;
    if(t.hasAttribute('data-gh-item')){ e.preventDefault(); const c = Number(t.getAttribute('data-gh-item')); P.f.item = P.f.item === c ? 0 : c; save(); syncHash(); paint(); return; }
    if(t.hasAttribute('data-gh-kw')){ e.preventDefault(); P.f.mode = 'content'; setQ(t.getAttribute('data-gh-kw')); return; }
    if(t.hasAttribute('data-gh-nick')){ P.f.mode = 'nick'; setQ(t.getAttribute('data-gh-nick')); return; }
    if(t.hasAttribute('data-gh-mode')){ P.f.mode = t.getAttribute('data-gh-mode') === 'nick' ? 'nick' : 'content'; save(); syncHash(); paint(); return; }
    const a = t.getAttribute('data-gh-act');
    if(a === 'pause'){ P.paused = !P.paused; if(!P.paused) P.shown = P.live; else P.shown = P.live.slice(); save(); paint('feed'); }
    else if(a === 'flush'){ P.shown = P.live.slice(); paint('feed'); }
    else if(a === 'more') loadMore();
    else if(a === 'item-clear'){ P.f.item = 0; save(); syncHash(); paint(); }
    else if(a === 'q-clear') setQ('');
  });
  document.addEventListener('input', e => {
    const r = root(); if(!r || !P.on || !e.target.matches || !e.target.matches('#page-gohwak .search-input')) return;
    const v = e.target.value; P.f.q = v.slice(0, 40); save(); syncHash(); paint('feed'); paint('rail');
    // [2026-12-09 순위 기준 정정] 입력은 피드만 거른다 — 기록하지 않는다(옛 「2초 멈춤」 기록 걷음 · 입력 중 글자 제외). 기록은 엔터 · 돋보기(submit) 한 번뿐
  });
  document.addEventListener('submit', e => {
    if(!e.target.matches || !e.target.matches('#page-gohwak [data-gh-form]')) return;
    e.preventDefault(); const inp = e.target.querySelector('.search-input'); setQ(inp ? inp.value : '', { log: true });
  });
  // ── [2026-12-07] 메인 고확 검색칸 → 고확 다시보기 검색(#gohwak?q=) · 기록은 여기서 한 번(다시보기는 주소로 들어온 검색을 기록하지 않는다) ──
  document.addEventListener('submit', e => {
    if(!e.target.matches || !e.target.matches('#hmMkTop [data-hm-form]')) return;
    e.preventDefault();
    const inp = e.target.querySelector('.search-input'), q = String(inp ? inp.value : '').trim().slice(0, 40);
    if(q) logTerm(q);
    P.f = { q, mode: 'content', item: 0 }; save();
    location.hash = q ? '#gohwak?q=' + encodeURIComponent(q) : '#gohwak';
  });

  // ── [2026-12-07] 고확 본문 아이템 툴팁 — 강화 시뮬 아이템 목록과 같은 툴팁(js/app.js window._ghItemTip → _renderItemTip · _positionItemTip 재사용) ──
  //   PC: 마우스 오버 · 키보드 포커스 = 열기 · 벗어남 · 포커스 잃음 · ESC · 스크롤 = 닫기 · 누름 = 아이템 상세(= 강화 시뮬) 이동
  //   터치: 누름 = 열기(이동 안 함 · 툴팁 안 「아이템 정보 · 강화 시뮬」 로 이동) · 같은 것 다시 · 바깥 누름 = 닫기
  //   열린 동안 그 칸의 실시간 갱신을 미룬다(tipHeld) — 닫히면 미룬 것을 그린다(onTipFree). 마우스 오버마다 Firestore 읽기 0(아이템 DB 는 처음 한 번 받은 것)
  const TIP_SEL = 'a.hm-mk-it[data-mk-c]', TIP_ROOTS = '#hmMkTop, #page-gohwak';
  const touch = () => !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
  let tipA = null; const tipFree = new Set();
  function tipHeld(scope){ return !!(tipA && tipA.isConnected && (!scope || (typeof scope === 'string' ? tipA.closest(scope) : scope.contains(tipA)))); }
  function anchorOf(t){ const a = t && t.closest ? t.closest(TIP_SEL) : null; return a && a.closest(TIP_ROOTS) ? a : null; }
  function tipOn(a, fromTap){
    if(typeof window._ghItemTip !== 'function') return;
    let eq = null; try{ eq = a.hasAttribute('data-mk-eq') ? JSON.parse(a.getAttribute('data-mk-eq')) : null; }catch(_){ eq = null; }   // 깨진 값 = 지금 툴팁
    tipA = a; window._ghItemTip(a, Number(a.getAttribute('data-mk-c')), a.hasAttribute('data-mk-att'), !!fromTap, eq);
  }
  function tipOff(){
    if(!tipA) return; tipA = null;
    if(typeof window._ghItemTipCancel === 'function') window._ghItemTipCancel();
    if(typeof window.itemTipHide === 'function') window.itemTipHide();
    if(P.dirty){ P.dirty = false; paint('feed'); }
    tipFree.forEach(fn => { try{ fn(); }catch(_){ /* 무시 */ } });
  }
  document.addEventListener('mouseover', e => { if(touch()) return; const a = anchorOf(e.target); if(a && a !== tipA) tipOn(a); });
  document.addEventListener('mouseout', e => { if(tipA && !touch() && e.target.closest && e.target.closest(TIP_SEL) === tipA && !(e.relatedTarget && tipA.contains(e.relatedTarget))) tipOff(); });
  document.addEventListener('focusin', e => { if(touch()) return; const a = anchorOf(e.target); if(a && a !== tipA) tipOn(a); });   // 터치 누름의 포커스는 아래 click 이 받는다(열자마자 닫히지 않게)
  document.addEventListener('focusout', e => { if(tipA && e.target === tipA && !touch()) tipOff(); });
  document.addEventListener('keydown', e => { if(tipA && e.key === 'Escape') tipOff(); });
  window.addEventListener('scroll', () => { if(tipA) tipOff(); }, { passive: true, capture: true });
  document.addEventListener('click', e => {
    const a = anchorOf(e.target);
    if(a && touch()){ e.preventDefault(); if(a === tipA) tipOff(); else tipOn(a, true); return; }
    if(tipA && !(e.target.closest && e.target.closest('#itemTip') && !e.target.closest('a'))) tipOff();   // 데스크톱 누름(이동) · 툴팁 안 링크 · 바깥 누름 = 닫기
  });
  API.tipHeld = tipHeld;
  API.onTipFree = fn => { tipFree.add(fn); return () => tipFree.delete(fn); };

  API._page = { enter, exit, state: P, logTerm };   // 회귀가 읽는 자리
  (window._lzPages = window._lzPages || {}).gohwak = { enter, exit };
}
return API;
});
