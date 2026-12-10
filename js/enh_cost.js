// js/enh_cost.js — 강화 기대 비용 계산 모듈(2026-11-29 야간 판 D · feat/enh-cost-20261129)
//   순수 계산만: DOM 0 · Firestore 0 · 시세 0(가격은 사람이 넣은 값만). 앱은 강화 시뮬 「강화 기대 비용」 구역을 처음 펼칠 때만 이 파일을 받는다(app.js ENH_COST_SRC · 2026-11-30 E3).
//   브라우저: window.EnhCost · node: require('./js/enh_cost.js').
//
// ── 규칙 근거 — 전부 js/app.js(master e196b9d2)에서 옮겼다. 여기 없는 규칙(파괴 · 백의 · 순백 · 30/70%)은 앱에 없다 ──
//   R1 일반 주문서 _enhCast(app.js:18356): 업횟(tuc) 1 차감 · 성공·실패 무관 · 성공 = Math.random()*100 < rate ·
//      성공하면 effects(고정값)를 더한다 · 실패하면 아무것도 안 바뀐다(파괴 · 스탯 감소 없음).
//   R2 확률 칸은 10 · 60 · 65 · 100(_parseScroll app.js:17228 · _ENH_CARDS app.js:17201) + 메이플 무기 70(app.js:17202 · 수치 = 같은 부위 60%).
//   R3 혼돈의 주문서 60%(_enhCastChaos app.js:18371): 성공하면 「지금 0 보다 큰 스탯」마다 _CHAOS_TABLE(app.js:17166)로 굴림 ·
//      HP·MP 는 ×10(_GRADE_10TO1 app.js:17645) · 0 아래로 못 간다(깎인 만큼만 변동) · 실패는 업횟만.
//   R4 비용 _enhCostTotal(app.js:18435) = 아이템 수 × 아이템 단가 + Σ 주문서 사용 수 × 단가 · R(_enhReset app.js:18412)마다 아이템 +1.
//   R5 가격 입력 기본 = 빈칸(app.js:18452 placeholder 「단가」 · hist.price 0) — 이 모듈은 빈칸(null)과 0 을 구별한다.
//   제외: 드래곤의 돌(1회 · 첫 주문서 전 · 업횟 3 이상 — 상태가 하나 더 늘어 이번 모델 밖) · 제작(메이커 10% 파괴는 주문서가 아니라 제작 규칙).
//   boom(실패 시 파괴 확률)은 시험용 일반 칸이다 — 앱 데이터에는 이 값을 가진 주문서가 없다(기본 0).
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnhCost = factory();
})(typeof self !== 'undefined' ? self : this, function(){
'use strict';

const CHAOS_RATE = 60;                                           // app.js:17165
const CHAOS_TABLE = [[5,0.99],[4,1.98],[3,10.21],[2,15.87],[1,19.31],[0,18.38],[-1,13.7],[-2,8.0],[-3,3.65],[-4,2.97],[-5,4.94]];   // app.js:17166
const CHAOS_X10 = ['incMHP','incMMP'];                           // app.js:17645 _GRADE_10TO1
const EPS = 1e-12;
const EPS_R = 1e-10;                                             // 갱신 분포 꼬리를 끊는 질량(1 - 누적)

// ── 입력 정리 ──
function price(v){   // 빈칸 · null · undefined = 모름(null) · 그 밖은 0 이상 정수(메소)
  if(v === null || v === undefined || v === '') return null;
  if(typeof v === 'number') return Number.isFinite(v) ? Math.max(0, Math.round(v)) : null;
  // [2026-11-30 E2] 숫자가 하나도 없는 글(공백 · 「-」 · 글자)은 모름 — 전에는 Number('') = 0 이라 「공짜」로 계산됐다.
  //   글은 앱 단가 칸과 같은 방식(_enhCostPrice app.js:18441 — 숫자 아닌 글자를 다 지우고 정수로)이라 같은 칸을 같이 써도 값이 같다.
  const d = String(v).replace(/[^\d]/g, '');
  if(!d) return null;
  return parseInt(d, 10);
}
function normParams(p){
  if(!p || typeof p !== 'object') throw new Error('params 없음');
  const tuc = Math.max(0, Math.floor(Number(p.tuc) || 0));
  const start = Number(p.start) || 0, target = Number(p.target);
  if(!Number.isFinite(target)) throw new Error('target 숫자 아님');
  const scrolls = (p.scrolls || []).map((s, i) => {
    const kind = s.kind === 'chaos' ? 'chaos' : 'fixed';
    // [2026-11-30 E2] 혼돈은 확률을 안 주면 앱 값(CHAOS_RATE) — 전에는 0 이 되어 「절대 성공 못 함」으로 조용히 계산됐다
    const rawRate = (kind === 'chaos' && (s.rate === undefined || s.rate === null || s.rate === '')) ? CHAOS_RATE : s.rate;
    const rate = Math.min(100, Math.max(0, Number(rawRate) || 0));
    const boom = Math.min(1, Math.max(0, Number(s.boom) || 0));
    return { id: s.id != null ? String(s.id) : String(i), label: s.label || String(s.id != null ? s.id : i), kind, rate,
      gain: kind === 'fixed' ? (Number(s.gain) || 0) : 0, mult: kind === 'chaos' ? (Number(s.mult) || 1) : 1, boom, price: price(s.price) };
  });
  return { tuc, start, target, scrolls, itemPrice: price(p.itemPrice) };
}

// ── 한 번 바르기의 결과 목록(정확) — [확률, 새 값, 파괴됨] ──
function outcomes(sc, v){
  const p = sc.rate / 100, out = [];
  if(p > 0){
    if(sc.kind === 'fixed') out.push([p, v + sc.gain, false]);
    else if(v > 0){                                                 // R3 가진 스탯만
      const m = new Map();
      for(const [d, pp] of CHAOS_TABLE){ let dd = d * sc.mult; if(v + dd < 0) dd = -v; m.set(v + dd, (m.get(v + dd) || 0) + p * pp / 100); }
      for(const [nv, q] of m) out.push([q, nv, false]);
    } else out.push([p, v, false]);
  }
  const f = 1 - p;
  if(f > 0){
    if(sc.boom > 0) out.push([f * sc.boom, v, true]);
    if(sc.boom < 1) out.push([f * (1 - sc.boom), v, false]);
  }
  return out;
}

// ── 정책 → 판정 함수 decide(t, v): 'S'(목표 도달 · 멈춤) · 'F'(실패 · 버림) · 주문서 번호 ──
//   fixed: seq[t] 를 바른다(seq 가 짧으면 마지막 것을 반복) · stop = 'all'(다 바르고 판정) | 'hit'(도달하면 멈춤) | 'hitOrDead'(도달 또는 불가능이면 멈춤 · 기본)
//   table: 최적화가 만든 표 { 't|v': 번호 | 'F' }
function maxReach(P, seq, t, v){
  for(let k = t; k < P.tuc; k++){
    const sc = P.scrolls[seq[Math.min(k, seq.length - 1)]];
    if(sc.rate <= 0) continue;
    if(sc.kind === 'fixed') v += Math.max(0, sc.gain);
    else if(v > 0) v += 5 * sc.mult;
  }
  return v;
}
function makeDecider(P, policy){
  const T = P.target;
  if(policy.type === 'table'){
    return (t, v) => {
      if(v >= T) return 'S';
      if(t >= P.tuc) return 'F';
      const a = policy.table[t + '|' + v];
      return a === undefined ? 'F' : a;
    };
  }
  const ids = P.scrolls.map(s => s.id);
  const seqIds = policy.seq || (policy.scroll != null ? [policy.scroll] : []);
  const seq = seqIds.map(id => { const j = ids.indexOf(String(id)); if(j < 0) throw new Error('주문서 없음: ' + id); return j; });
  if(!seq.length && P.tuc > 0) throw new Error('정책에 주문서가 없음');
  const stop = policy.stop || 'hitOrDead';
  return (t, v) => {
    if(stop !== 'all' && v >= T) return 'S';
    if(t >= P.tuc) return v >= T ? 'S' : 'F';
    if(stop === 'hitOrDead' && maxReach(P, seq, t, v) < T) return 'F';
    return seq[Math.min(t, seq.length - 1)];
  };
}

// ── 한 아이템 시도의 정확 분포(전방 DP) — weights 가 있으면 (값, 누적 가중) 상태로 성공 · 실패 가중 분포도 낸다 ──
//   weights = { item: 정수, scroll: [정수…] } — 메소 · 주문서 수 · 아이템 수를 같은 길로 센다
function attempt(P, decide, weights){
  const n = P.scrolls.length, expN = new Array(n).fill(0);
  const finals = new Map();                                         // 값 → [성공 확률, 실패 확률]
  const succ = new Map(), fail = new Map();                         // 가중 → 확률
  const wI = weights ? weights.item : 0;
  let cur = new Map([[P.start, new Map([[wI, 1]])]]), pS = 0, pF = 0, pDestroyed = 0;
  const add = (m, k, q) => m.set(k, (m.get(k) || 0) + q);
  for(let t = 0; t <= P.tuc && cur.size; t++){
    const next = new Map();
    for(const [v, cm] of cur){
      const a = decide(t, v);
      let tot = 0; for(const q of cm.values()) tot += q;
      if(a === 'S' || a === 'F'){
        const fv = finals.get(v) || [0, 0]; fv[a === 'S' ? 0 : 1] += tot; finals.set(v, fv);
        if(a === 'S') pS += tot; else pF += tot;
        if(weights) for(const [c, q] of cm) add(a === 'S' ? succ : fail, c, q);
        continue;
      }
      expN[a] += tot;
      const dw = weights ? weights.scroll[a] : 0;
      for(const [q, nv, dead] of outcomes(P.scrolls[a], v)){
        if(dead){
          pF += tot * q; pDestroyed += tot * q;
          const fv = finals.get(v) || [0, 0]; fv[1] += tot * q; finals.set(v, fv);
          if(weights) for(const [c, qq] of cm) add(fail, c + dw, qq * q);
          continue;
        }
        let m = next.get(nv); if(!m){ m = new Map(); next.set(nv, m); }
        for(const [c, qq] of cm) add(m, c + dw, qq * q);
      }
    }
    cur = next;
  }
  return { pS, pF, pDestroyed, expN, finals, succ, fail };
}

// ── 성공할 때까지 반복(갱신 과정)의 총 가중 분포 — T = s + f * T 를 정수 격자에서 그대로 푼다(정확 · 꼬리 1e-12 에서 끊음) ──
function gcd(a, b){ while(b){ [a, b] = [b, a % b]; } return a; }
function renewal(succ, fail, cap){
  cap = cap || 2e6;
  let g = 0; for(const m of [succ, fail]) for(const k of m.keys()) if(k > 0) g = gcd(g, k);
  let pS = 0; for(const q of succ.values()) pS += q;
  if(pS <= EPS) return null;
  if(g === 0) return { unit: 1, pmf: new Float64Array([1]), cum: new Float64Array([1]), truncated: false };   // 전부 0
  const s = [...succ].map(([k, q]) => [k / g, q]), f = [...fail].map(([k, q]) => [k / g, q]).filter(([k]) => k > 0);
  let f0 = 0; for(const [k, q] of fail) if(k === 0) f0 += q;
  const sArr = new Map(s.map(([k, q]) => [k, q]));
  let pmf = new Float64Array(1024), cum = new Float64Array(1024), acc = 0, c = 0;
  for(; c < cap; c++){
    if(c >= pmf.length){ const np = new Float64Array(pmf.length * 2); np.set(pmf); pmf = np; const nc = new Float64Array(cum.length * 2); nc.set(cum); cum = nc; }
    let x = sArr.get(c) || 0;
    for(const [k, q] of f) if(k <= c) x += q * pmf[c - k];
    x /= (1 - f0);
    pmf[c] = x; acc += x; cum[c] = acc;
    if(acc >= 1 - EPS_R) { c++; break; }
  }
  return { unit: g, pmf: pmf.subarray(0, c), cum: cum.subarray(0, c), truncated: acc < 1 - EPS_R };
}
function rQuantile(R, q){
  if(!R) return null;
  for(let i = 0; i < R.cum.length; i++) if(R.cum[i] >= q - 1e-9) return i * R.unit;
  return null;                                                       // 계산 한도 안에서 못 닿음
}
function rCdf(R, x){
  if(!R) return null;
  const i = Math.floor(x / R.unit + 1e-9);
  if(i < 0) return 0;
  if(i >= R.cum.length) return R.truncated ? null : 1;
  return Math.min(1, R.cum[i]);
}
function qKey(q){ return 'p' + String(+(q * 100).toFixed(1)); }   // 0.5 → p50 · 0.885 → p88.5
// [2026-11-30 E2] log1p — p 가 아주 작으면 Math.log(1 - p) 가 자릿수를 잃는다(p = 1e-10 에서 P50 이 574 개 모자랐다 · 독립 검산기로 찾음)
function geomQuantile(p, q){ if(p >= 1) return 1; if(p <= 0) return null; return Math.max(1, Math.ceil(Math.log1p(-q) / Math.log1p(-p) - 1e-9)); }

// ── 평가: 정책 하나의 해석적 기대값 + 목표 확률 + 정확 분위수 ──
function evaluate(params, policy, opts){
  const P = normParams(params), decide = makeDecider(P, policy || { type: 'fixed', scroll: (P.scrolls[0] || {}).id });
  const qs = (opts && opts.quantiles) || [0.5, 0.9];
  const A = attempt(P, decide, null);
  const used = A.expN.map((e, j) => e > EPS ? P.scrolls[j].id : null).filter(Boolean);
  const missing = [];
  if(P.itemPrice === null) missing.push('item');
  P.scrolls.forEach((s, j) => { if(A.expN[j] > EPS && s.price === null) missing.push(s.id); });
  const priced = missing.length === 0;
  const expScrollsTotal = A.expN.reduce((a, b) => a + b, 0);
  const attemptCost = priced ? P.itemPrice + P.scrolls.reduce((a, s, j) => a + A.expN[j] * s.price, 0) : null;
  const finals = [...A.finals].map(([v, [ps, pf]]) => ({ v, pSucc: ps, pFail: pf })).sort((a, b) => a.v - b.v);
  const out = {
    pSuccess: A.pS, pDestroyed: A.pDestroyed, used, missingPrices: missing, finals,
    perAttempt: { expScrolls: Object.fromEntries(P.scrolls.map((s, j) => [s.id, A.expN[j]])), expScrollsTotal, expCost: attemptCost },
    untilSuccess: null, reason: null
  };
  if(A.pS <= EPS){ out.reason = 'unreachable'; return out; }
  const qObj = R => Object.fromEntries(qs.map(q => [qKey(q), rQuantile(R, q)]));
  // 주문서 수 분포(가격 무관) — 아이템 0 · 주문서 1
  const Ac = attempt(P, decide, { item: 0, scroll: P.scrolls.map(() => 1) });
  const Rc = renewal(Ac.succ, Ac.fail, opts && opts.cap);
  let Rm = null;
  if(priced){ const Am = attempt(P, decide, { item: P.itemPrice, scroll: P.scrolls.map(s => s.price || 0) }); Rm = renewal(Am.succ, Am.fail, opts && opts.cap); }
  out.untilSuccess = {
    expItems: 1 / A.pS,
    expScrolls: Object.fromEntries(P.scrolls.map((s, j) => [s.id, A.expN[j] / A.pS])),   // 왈드 등식 — 시도마다 독립 · 같은 분포
    expScrollsTotal: expScrollsTotal / A.pS,
    expCost: priced ? attemptCost / A.pS : null,
    q: {
      items: Object.fromEntries(qs.map(q => [qKey(q), geomQuantile(A.pS, q)])),
      scrolls: qObj(Rc),
      cost: priced ? qObj(Rm) : null
    },
    costCdf: priced ? (x => rCdf(Rm, x)) : null
  };
  return out;
}

// ── 최적 정책 ──
//   prob: 아이템 한 개로 목표에 닿을 확률을 가장 크게(가격 불필요). 같으면 높은 확률 주문서 → 앞 순서.
//   cost: 기대 총비용(아이템 재구매 포함)을 가장 작게 — 아무 때나 버리고 새로 살 수 있다(첫 상태 제외).
//         가격을 넣은 주문서만 후보 · 아이템 가격이 없으면 못 푼다. Dinkelbach 반복(정책 평가 → λ 갱신)이라 λ 가 줄기만 한다.
function candidates(P, needPrice){ return P.scrolls.map((s, j) => j).filter(j => !needPrice || P.scrolls[j].price !== null); }
function optimizeProb(params, opts){
  const P = normParams(params), cand = candidates(P, opts && opts.pricedOnly);
  const memo = new Map(), table = {};
  const V = (t, v) => {
    if(v >= P.target) return 1;
    if(t >= P.tuc) return 0;
    const key = t + '|' + v; if(memo.has(key)) return memo.get(key);
    let best = -1, bj = 'F';
    for(const j of cand){
      let e = 0; for(const [q, nv, dead] of outcomes(P.scrolls[j], v)) if(!dead) e += q * V(t + 1, nv);
      if(e > best + EPS || (Math.abs(e - best) <= EPS && bj !== 'F' && P.scrolls[j].rate > P.scrolls[bj].rate)){ best = e; bj = j; }
    }
    if(best <= EPS){ best = 0; bj = 'F'; }
    memo.set(key, best); table[key] = bj; return best;
  };
  const p = V(0, P.start);
  return { policy: { type: 'table', table }, pSuccess: p };
}
function optimizeCost(params, opts){
  const P = normParams(params);
  if(P.itemPrice === null) return { policy: null, reason: 'noItemPrice' };
  const cand = candidates(P, true);
  const excluded = P.scrolls.filter(s => s.price === null).map(s => s.id);
  const P2 = Object.assign({}, params);
  const start = optimizeProb(params, { pricedOnly: true });
  if(start.pSuccess <= EPS) return { policy: null, reason: 'unreachable', excluded };
  let policy = start.policy, lam = evaluate(P2, policy).untilSuccess.expCost, iter = 0;
  for(; iter < 100; iter++){
    const memo = new Map(), table = {};
    const J = (t, v) => {
      if(v >= P.target) return 0;
      if(t >= P.tuc) return lam;
      const key = t + '|' + v; if(memo.has(key)) return memo.get(key);
      let best = Infinity, bj = 'F';
      for(const j of cand){
        const sc = P.scrolls[j];
        let e = sc.price; for(const [q, nv, dead] of outcomes(sc, v)) e += q * (dead ? lam : J(t + 1, nv));
        if(best === Infinity || e < best - EPS * Math.max(1, best) || (Math.abs(e - best) <= EPS * Math.max(1, best) && bj !== 'F' && (sc.price < P.scrolls[bj].price || (sc.price === P.scrolls[bj].price && sc.rate > P.scrolls[bj].rate)))){ best = e; bj = j; }
      }
      if(t > 0 && lam < best - 1e-9 * Math.max(1, lam)){ best = lam; bj = 'F'; }   // 버리고 새로 사는 편이 싸다
      memo.set(key, best); table[key] = bj; return best;
    };
    J(0, P.start);
    const np = { type: 'table', table };
    const ev = evaluate(P2, np);
    if(!ev.untilSuccess) break;
    const nl = ev.untilSuccess.expCost;
    policy = np;
    if(nl >= lam - 1e-9 * Math.max(1, lam)){ lam = Math.min(lam, nl); break; }
    lam = nl;
  }
  return { policy, expCost: lam, iterations: iter + 1, excluded };
}

// ── 몬테카를로(독립 구현) — 앱의 굴림 방식을 그대로 따라 한다(누적 빼기 · Math.random 자리에 씨앗 난수) ──
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function chaosRoll(rng){ let r = rng() * 100; for(const [d, p] of CHAOS_TABLE){ r -= p; if(r < 0) return d; } return -5; }   // app.js:17167 _chaosRoll
function simulate(params, policy, opts){
  const P = normParams(params), decide = makeDecider(P, policy);
  const runs = (opts && opts.runs) || 20000, rng = mulberry32((opts && opts.seed) || 1), maxAttempts = (opts && opts.maxAttempts) || 1e5;
  let priced = P.itemPrice !== null;                                // 쓴 주문서 가운데 빈칸 단가가 하나라도 있으면 비용 = null
  const items = new Float64Array(runs), scrolls = new Float64Array(runs), cost = new Float64Array(runs);
  let attempts = 0, attemptScrolls = 0, incomplete = 0;
  const perType = new Float64Array(P.scrolls.length);
  for(let r = 0; r < runs; r++){
    let it = 0, ns = 0, cs = 0, done = false;
    while(!done && it < maxAttempts){
      it++; attempts++; cs += P.itemPrice || 0;
      let v = P.start, t = 0;
      for(;;){
        const a = decide(t, v);
        if(a === 'S'){ done = true; break; }
        if(a === 'F') break;
        const sc = P.scrolls[a];
        t++; ns++; attemptScrolls++; perType[a]++;
        if(sc.price === null) priced = false; else cs += sc.price;
        if(rng() * 100 < sc.rate){
          if(sc.kind === 'fixed') v += sc.gain;
          else if(v > 0){ let d = chaosRoll(rng) * sc.mult; if(v + d < 0) d = -v; v += d; }
        } else if(sc.boom > 0 && rng() < sc.boom) break;              // 파괴 — 시험용 칸
      }
    }
    if(!done){ incomplete++; break; }                                  // 못 닿는 목표 — 더 돌리지 않는다
    items[r] = it; scrolls[r] = ns; cost[r] = cs;
  }
  // [2026-11-30 E2] 끝나지 않음 = 한 판이 maxAttempts 개를 넘김(못 닿거나 아주 드묾) — 성공률 0 이라 단정하지 않게 이유를 붙인다
  if(incomplete) return { method: 'monteCarlo', runs, seed: (opts && opts.seed) || 1, incomplete, pSuccess: 0, reason: 'maxAttempts' };
  const stat = a => { let m = 0; for(const x of a) m += x; m /= a.length; let s2 = 0; for(const x of a) s2 += (x - m) * (x - m); const sd = Math.sqrt(s2 / Math.max(1, a.length - 1)); return { mean: m, se: sd / Math.sqrt(a.length) }; };
  const quant = (a, q) => { const s = Float64Array.from(a).sort(); return s[Math.min(s.length - 1, Math.max(0, Math.ceil(q * s.length) - 1))]; };
  const qs = (opts && opts.quantiles) || [0.5, 0.9];
  const qo = a => Object.fromEntries(qs.map(q => [qKey(q), quant(a, q)]));
  // [2026-11-30 E2] keep = 앞 판 몇 개를 그대로(한 판씩 보기) · budget = 예산을 넘긴 판의 비율(정확 계산 risk.pOverBudget 과 맞대 보는 값)
  const keep = Math.max(0, Math.min(runs, (opts && opts.keep) || 0)), budget = opts ? price(opts.budget) : null;
  let over = 0; if(priced && budget !== null) for(const x of cost) if(x > budget) over++;
  return {
    method: 'monteCarlo', runs, seed: (opts && opts.seed) || 1, incomplete,
    pSuccess: runs / attempts,
    sample: Array.from({ length: keep }, (_, r) => ({ items: items[r], scrolls: scrolls[r], cost: priced ? cost[r] : null })),
    pOverBudget: priced && budget !== null ? over / runs : null,
    perAttemptScrolls: attemptScrolls / attempts,
    items: Object.assign(stat(items), { q: qo(items) }),
    scrolls: Object.assign(stat(scrolls), { q: qo(scrolls) }),
    cost: priced ? Object.assign(stat(cost), { q: qo(cost) }) : null,
    perType: Object.fromEntries(P.scrolls.map((s, j) => [s.id, perType[j] / runs]))
  };
}

// ── 보고(2026-11-30 E2) — 화면에 그대로 옮길 수 있게 칸을 나눈다. 전부 정확 계산(method 'exact') · 몬테카를로는 simulate 를 따로 부른다 ──
//   inputs   : 사람이 넣은 단가(빈칸 = null · 자동 가격 없음) · 이 정책이 실제로 쓰는데 단가가 빈 칸(missingPrices) · 예산
//   oneItem  : 아이템 한 개로 목표에 닿을 확률 · 못 닿을 확률 · 한 개에 쓰는 주문서 평균
//   expected : 성공할 때까지(실패하면 새로 사서 다시) 아이템 · 주문서 · 비용 평균 — 단가가 하나라도 비면 cost = null
//   risk     : 한 개 실패 확률 · 아이템 · 주문서 · 비용 분위수(P50 · P90 · P95 · P99) · 예산을 넘길 확률 · 「나쁜 경우」 = worstQ 분위수(기본 P99 = 100번 중 1번은 이보다 더 든다)
function report(params, policy, opts){
  const o = opts || {}, worstQ = o.worstQ || 0.99;
  const qs = [...new Set([0.5, 0.9, 0.95, worstQ].concat(o.quantiles || []))].sort((a, b) => a - b);
  const P = normParams(params), ev = evaluate(params, policy, { quantiles: qs, cap: o.cap });
  const budget = price(o.budget);
  const inputs = { itemPrice: P.itemPrice, scrolls: P.scrolls.map(s => ({ id: s.id, label: s.label, price: s.price })), missingPrices: ev.missingPrices, budget };
  const oneItem = { pSuccess: ev.pSuccess, pFail: 1 - ev.pSuccess, expScrolls: ev.perAttempt.expScrollsTotal, expScrollsBy: ev.perAttempt.expScrolls, finals: ev.finals };
  if(!ev.untilSuccess) return { method: 'exact', inputs, oneItem, expected: null, risk: null, reason: ev.reason };
  const u = ev.untilSuccess, k = qKey(worstQ);
  const cdfB = (budget !== null && u.costCdf) ? u.costCdf(budget) : null;
  return {
    method: 'exact', inputs, oneItem,
    expected: { items: u.expItems, scrolls: u.expScrollsTotal, scrollsBy: u.expScrolls, cost: u.expCost },
    risk: {
      pFailOneItem: 1 - ev.pSuccess,
      q: u.q,                                                        // { items · scrolls · cost(null = 단가 빈칸) } × p50 · p90 · p95 · p99
      pOverBudget: cdfB === null ? null : Math.max(0, 1 - cdfB),    // 예산 안에 못 끝낼 확률(정확 분포 · 계산 한도 밖이면 null)
      worst: { q: worstQ, items: u.q.items[k], scrolls: u.q.scrolls[k], cost: u.q.cost ? u.q.cost[k] : null }
    },
    reason: null
  };
}

// ── 직접 만들기 vs 완제품 사기(가격은 사람이 넣은 값만) ──
function buildVsBuy(ev, buyPrice){
  const b = price(buyPrice);
  if(!ev || !ev.untilSuccess || ev.untilSuccess.expCost === null || b === null) return null;
  const e = ev.untilSuccess.expCost;
  return { buy: b, buildExp: e, diff: e - b, pBuildCheaper: ev.untilSuccess.costCdf ? ev.untilSuccess.costCdf(b) : null };
}

return { CHAOS_RATE, CHAOS_TABLE, CHAOS_X10, normParams, outcomes, makeDecider, evaluate, optimizeProb, optimizeCost, simulate, report, buildVsBuy, renewal, price, geomQuantile, mulberry32 };
});
