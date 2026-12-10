// js/char_calc.js — 장비 세팅 시뮬레이터 계산 엔진(2026-12-08 · feat/char-setting-v2-20261207)
//   순수 계산만: DOM 0 · 저장 0 · Firestore 0 · 앱 전역 읽기 0. 아이템 · 버프 값은 부르는 쪽이 넘긴다(lookup · buffDefs).
//   브라우저: window.CharCalc · node: require('./js/char_calc.js'). 시험 _dev/tests/charset/*.test.js
//
// ── 공식 근거 · 검증 등급(A 게임 화면 일치 · B 자료/독립 계산 일치 · 화면 대조 전 · C 근거 부족 · D 지원 안 함) ──
//   정답표 _dev/정찰/캐릭터세팅_정답표_20261208.md · 표본 _dev/sample/test_stat.html(stat_1 노버프 · stat_3 사이다 + 비약 + 용사20)
//   F1 물리 최대 = ⌊(주 × 배율 + 부) × 총공격력 ÷ 100⌋ · 최소 = ⌊(주 × 배율 × 0.9 × 숙련도 + 부) × 총공격력 ÷ 100⌋
//      — 나이트로드 · 아대(3.6 · LUK / STR+DEX · 숙련 60%)로 A. 다른 무기 배율은 일반 메이플 공식 모음 기준 B · 두 모션 무기는 C.
//      버림 · 소수 오차 보정(+1e-9)은 app.js mcCalcAtk 와 같다(같은 입력 같은 값 — 교차 시험 char_calc_cross.test.js).
//   F2 메이플 용사 = 순수(AP) 스탯 × 10%(20) · 15%(30) 버림을 그 스탯에 더한다 — 20 은 A(LUK +89 · DEX +2 · STR +0) · 30 은 B.
//   F3 총공격력 = 착용 중인 장비(투사체 포함) 공격력 합 + 버프 + 직접 입력 — 장비 하나하나를 화면과 맞춘 표본은 없다(합 126 만 A).
//   F4 버프 묶음 = 메인 하나 · 중첩 하나 · 용사 하나(app.js MC_BUFF 의 g) — 같은 묶음 두 개는 계산에 넣지 않는다.
//   F5 착용 조건 = 레벨 · 직업 비트(1 전사 2 마법사 4 궁수 8 도적 16 해적 · 0 공용) · 스탯(순수 + 다른 착용 장비) · 인기도 — B.
//      한 장비가 빠지면 그 스탯 덕에 입던 다른 장비도 빠질 수 있어 바뀌지 않을 때까지 다시 본다.
//   명중 · 회피의 「스탯 몫」 공식은 표본 두 장에서 차이만 맞고 상수를 모른다 → C · 계산하지 않는다(장비 합만 돌려준다).
//   마법 공격 범위 · 배틀메이지 · 카타라 · 초보자 → D(범위를 만들지 않는다).
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.CharCalc = factory();
})(typeof self !== 'undefined' ? self : this, function(){
'use strict';

const FORMULA = 'cc1';                        // 성장 기록에 함께 적는 공식 판 — 공식을 바꾸면 올린다
const STATS = ['STR', 'DEX', 'INT', 'LUK'];
const INC = ['incSTR','incDEX','incINT','incLUK','incPAD','incMAD','incPDD','incMDD','incMHP','incMMP','incACC','incEVA','incSpeed','incJump'];
const REQ_STAT = { reqSTR:'STR', reqDEX:'DEX', reqINT:'INT', reqLUK:'LUK' };
const FAMILY_BIT = { '전사':1, '마법사':2, '궁수':4, '도적':8, '해적':16 };
const GRADE_ORDER = { A:0, B:1, C:2, D:3 };
const worse = (a, b) => (GRADE_ORDER[a] >= GRADE_ORDER[b] ? a : b);
const fl = v => Math.floor(v + 1e-9);        // app.js mcCalcAtk 와 같은 버림(3754.7999… 가 정수 경계에서 1 작아지지 않게)

// ── 직업 → 계열(앱 _jobCategory 가 시그너스 · 레지스탕스로 묶는 이름만 여기서 푼다) ──
const JOB_FAMILY = { '노블레스':'초보자', '소울마스터':'전사', '플레임위자드':'마법사', '윈드브레이커':'궁수', '나이트워커':'도적', '스트라이커':'해적', '배틀메이지':'배틀메이지' };
function familyOf(job, given){
  if(JOB_FAMILY[job]) return JOB_FAMILY[job];
  if(given && (FAMILY_BIT[given] || given === '초보자')) return given;
  return given || '';
}

// ── 장비 부위(코드 앞자리 = app.js _ITEM_SLOT_NAMES) ──
//   반지 칸 수 4 는 일반 메이플 기준(메이플랜드 확인 전 · C) — 화면이 그렇게 적는다.
const SLOTS = [
  { id:'weapon',  name:'무기',     pfx:[130,131,132,133,134,137,138,140,141,142,143,144,145,146,147,148,149] },
  { id:'ammo',    name:'투사체',   pfx:[206,207,233] },
  { id:'cap',     name:'모자',     pfx:[100] },
  { id:'face',    name:'얼굴장식', pfx:[101] },
  { id:'eye',     name:'눈장식',   pfx:[102] },
  { id:'ear',     name:'귀고리',   pfx:[103] },
  { id:'top',     name:'상의',     pfx:[104] },
  { id:'overall', name:'한벌옷',   pfx:[105] },
  { id:'bottom',  name:'하의',     pfx:[106] },
  { id:'shoes',   name:'신발',     pfx:[107] },
  { id:'glove',   name:'장갑',     pfx:[108] },
  { id:'shield',  name:'방패',     pfx:[109] },
  { id:'cape',    name:'망토',     pfx:[110] },
  { id:'ring1',   name:'반지 1',   pfx:[111] },
  { id:'ring2',   name:'반지 2',   pfx:[111] },
  { id:'ring3',   name:'반지 3',   pfx:[111] },
  { id:'ring4',   name:'반지 4',   pfx:[111] },
  { id:'pendant', name:'펜던트',   pfx:[112] },
  { id:'belt',    name:'벨트',     pfx:[113] },
  { id:'medal',   name:'훈장',     pfx:[114] }
];
const SLOT_BY_ID = {}; SLOTS.forEach(s => { SLOT_BY_ID[s.id] = s; });
const pfxOf = code => Math.floor(code / 10000);   // 장비 = 앞 세 자리(130) · 투사체 = 207 · 233 · 화살 206
function slotsForCode(code){ const p = pfxOf(code); return SLOTS.filter(s => s.pfx.indexOf(p) >= 0).map(s => s.id); }

// ── 무기 ──
//   k = 스탯 창 배율 · k2 = 다른 모션 배율(두 모션 무기) · main / sub = 주 · 부 스탯(없으면 계열 기본)
const WEAPON = {
  130:{ t:'한손검',   k:4.0,           g:'B' },
  131:{ t:'한손도끼', k:4.4, k2:3.2,   g:'C', note:'베기 4.4 · 찌르기 3.2 — 스탯 창이 어느 쪽인지 확인 전' },
  132:{ t:'한손둔기', k:4.4, k2:3.2,   g:'C', note:'베기 4.4 · 찌르기 3.2 — 스탯 창이 어느 쪽인지 확인 전' },
  133:{ t:'단검',     k:3.6,           g:'B' },
  134:{ t:'카타라',   k:0,             g:'D', note:'메이플랜드 직업 확인 전' },
  137:{ t:'완드',     k:0, magic:true, g:'D', note:'마법 공격 범위는 아직 계산하지 않습니다' },
  138:{ t:'스태프',   k:0, magic:true, g:'D', note:'마법 공격 범위는 아직 계산하지 않습니다' },
  140:{ t:'두손검',   k:4.6,           g:'B', twoHand:true },
  141:{ t:'두손도끼', k:4.8, k2:3.4,   g:'C', twoHand:true, note:'베기 4.8 · 찌르기 3.4 — 스탯 창이 어느 쪽인지 확인 전' },
  142:{ t:'두손둔기', k:4.8, k2:3.4,   g:'C', twoHand:true, note:'베기 4.8 · 찌르기 3.4 — 스탯 창이 어느 쪽인지 확인 전' },
  143:{ t:'창',       k:5.0, k2:3.0,   g:'C', twoHand:true, note:'찌르기 5.0 · 베기 3.0 — 스탯 창이 어느 쪽인지 확인 전' },
  144:{ t:'폴암',     k:5.0, k2:3.0,   g:'C', twoHand:true, note:'베기 5.0 · 찌르기 3.0 — 스탯 창이 어느 쪽인지 확인 전' },
  145:{ t:'활',       k:3.4,           g:'B', twoHand:true, ammo:2060 },
  146:{ t:'석궁',     k:3.6,           g:'B', twoHand:true, ammo:2061 },
  147:{ t:'아대',     k:3.6,           g:'A', ammo:207, shieldUnsure:true },
  148:{ t:'너클',     k:4.8,           g:'B', main:'STR', sub:['DEX'], shieldUnsure:true },
  149:{ t:'건',       k:3.6,           g:'B', main:'DEX', sub:['STR'], ammo:233, shieldUnsure:true }
};
const FAMILY_STAT = {
  '전사':  { main:'STR', sub:['DEX'] },
  '궁수':  { main:'DEX', sub:['STR'] },
  '도적':  { main:'LUK', sub:['STR','DEX'] },
  '해적':  { main:'STR', sub:['DEX'] },          // 무기가 정한다(너클 STR · 건 DEX) — 무기 없으면 범위 없음
  '마법사':{ main:'INT', sub:['LUK'] }
};
// 계열이 쓸 수 있는 무기(범위 계산 대상) — 직업 비트 검사와 별도로 「이 계열의 공식」이 있는지만 본다
const FAMILY_WEAPONS = { '전사':[130,131,132,140,141,142,143,144], '궁수':[145,146], '도적':[133,147], '해적':[148,149], '마법사':[137,138] };
function weaponInfo(code){ if(!code) return null; const w = WEAPON[pfxOf(code)]; return w ? Object.assign({ pfx: pfxOf(code) }, w) : null; }
function ammoFits(weaponCode, ammoCode){
  const w = weaponInfo(weaponCode); if(!w || !w.ammo || !ammoCode) return false;
  const a = String(ammoCode);
  return String(w.ammo).length === 4 ? a.slice(0, 4) === String(w.ammo) : Math.floor(ammoCode / 10000) === w.ammo;
}

// ── 버프 ──
//   buffDefs = { 키: { g:'main'|'stack'|'hero', atk?, p?, acc?, name } } — 앱이 MC_BUFF 를 그대로 넘긴다(값을 여기 베끼지 않는다).
//   등급: 용사20 = A · 사이다 + 비약 + 용사20 묶음 = A(stat_3) · 그 밖 = B(프로젝트 확정 값 · 화면 대조 전).
const BUFF_GRADE = { h20:'A' };
const BUFF_VERIFIED_SETS = [['cider','elix','h20'], ['h20']];
const BUFF_SIDE = { cider:{ acc:-5 } };     // 사이다 명중 −5 — stat_3 「(540-5)」 파랑(정찰 D-21) · A
function resolveBuffs(sel, defs){
  const out = [], s = sel || {}, d = defs || {};
  ['main','stack','hero'].forEach(g => {
    const k = s[g]; const x = k && d[k];
    if(x && x.g === g) out.push(Object.assign({ key:k }, x, BUFF_SIDE[k] || {}));   // 묶음이 틀린 키는 넣지 않는다(mcCalcAtk 와 같다)
  });
  return out;
}
function buffGrade(list){
  if(!list.length) return 'A';
  const keys = list.map(b => b.key).sort().join(',');
  if(BUFF_VERIFIED_SETS.some(v => v.slice().sort().join(',') === keys)) return 'A';
  return list.reduce((g, b) => worse(g, BUFF_GRADE[b.key] || 'B'), 'A');
}

// ── 입력 정리 ──
const int = (v, lo, hi, d) => { if(v === null || v === undefined || v === '') return d; const n = Number(v); if(!Number.isFinite(n)) return d; return Math.max(lo, Math.min(hi, Math.round(n))); };
function cleanDelta(delta){
  const o = {}; if(!delta || typeof delta !== 'object') return o;
  INC.forEach(k => { const v = int(delta[k], -9999, 9999, 0); if(v) o[k] = v; });
  return o;
}
function cleanBuild(b){
  b = b || {};
  const base = {}; STATS.forEach(s => { base[s] = int(b.base && b.base[s], 0, 32767, 4); });
  const equip = {};
  const src = (b.equip && typeof b.equip === 'object') ? b.equip : {};
  Object.keys(src).forEach(id => {
    const it = src[id]; if(!SLOT_BY_ID[id] || !it) return;
    const code = int(it.code, 0, 9999999, 0); if(!code) return;
    equip[id] = { code, delta: cleanDelta(it.delta), upg: int(it.upg, 0, 99, 0), tucLeft: it.tucLeft == null ? null : int(it.tucLeft, 0, 99, 0),
      kind: it.kind === 'virtual' ? 'virtual' : 'real', origin: ['db','manual','enh'].indexOf(it.origin) >= 0 ? it.origin : 'manual' };
  });
  return {
    job: String(b.job || ''), family: familyOf(String(b.job || ''), b.family),
    level: int(b.level, 1, 250, 1),
    fame: (b.fame === null || b.fame === undefined || b.fame === '') ? null : int(b.fame, -30000, 30000, 0),
    base, masteryPct: int(b.masteryPct, 10, 90, 10),
    equip, buffs: b.buffs || {}, extra: { atk: int(b.extra && b.extra.atk, -999, 9999, 0), mad: int(b.extra && b.extra.mad, -999, 9999, 0) }
  };
}

// ── 장비 하나의 실제 능력치 = DB 기본 + 사용자가 적은 증감(강화 · 옵션) ──
function itemEff(inst, lookup){
  const row = (lookup && lookup(inst.code)) || null;
  const base = (row && row.stats) || null;
  const eff = {};
  INC.forEach(k => { const v = ((base && typeof base[k] === 'number') ? base[k] : 0) + (inst.delta[k] || 0); if(v) eff[k] = v; });
  return { row, base, eff, noStats: !base };
}

// ── 착용 판정(고정점) ──
function equipState(b, lookup){
  const items = {}, warn = [];
  Object.keys(b.equip).forEach(id => {
    const inst = b.equip[id], x = itemEff(inst, lookup);
    items[id] = { slot:id, code:inst.code, name: (x.row && x.row.name) || ('#' + inst.code), inst, base:x.base, eff:x.eff, noStats:x.noStats, on:true, why:[], note:[] };
  });
  const it = id => items[id];
  // 부위 · 함께 못 입는 것 · 투사체 — 한 번에 정해진다
  Object.keys(items).forEach(id => {
    const x = items[id];
    if(slotsForCode(x.code).indexOf(id) < 0){ x.on = false; x.why.push('부위가 맞지 않음'); }
    if(x.noStats) x.note.push('능력치 미수록 — 직접 적은 값만 반영');
  });
  if(it('overall') && it('overall').on){ ['top','bottom'].forEach(id => { if(it(id) && it(id).on){ it(id).on = false; it(id).why.push('한벌옷과 함께 입을 수 없음'); } }); }
  const wpn = it('weapon') && it('weapon').on ? weaponInfo(it('weapon').code) : null;
  if(it('shield') && it('shield').on && wpn){
    if(wpn.twoHand){ it('shield').on = false; it('shield').why.push('두손 무기와 함께 쓸 수 없음'); }
    else if(wpn.shieldUnsure || wpn.pfx === 138) it('shield').note.push(wpn.t + '와 방패를 함께 쓸 수 있는지 확인 전(C)');
  }
  if(it('ammo') && it('ammo').on && !ammoFits(it('weapon') && it('weapon').on ? it('weapon').code : 0, it('ammo').code)){ it('ammo').on = false; it('ammo').why.push('지금 무기에 쓰는 투사체가 아님'); }
  // 레벨 · 직업 · 스탯 · 인기도 — 다른 착용 장비 스탯을 빌린 장비가 연쇄로 빠질 수 있어 바뀌지 않을 때까지
  const bit = FAMILY_BIT[b.family] || (b.family === '배틀메이지' ? 2 : 0);
  const reqFail = (x) => {
    const r = x.base || {}, why = [];
    if(typeof r.reqLevel === 'number' && r.reqLevel > b.level) why.push('레벨 ' + r.reqLevel + ' 필요');
    if(typeof r.reqJob === 'number'){
      if(r.reqJob < 0) x.note.push('직업 제한 값이 이상함(' + r.reqJob + ') — 막지 않음');
      else if(r.reqJob > 0 && !(r.reqJob & bit)) why.push('이 직업은 착용 불가');
    }
    const tot = {}; STATS.forEach(s => { tot[s] = b.base[s]; });
    Object.keys(items).forEach(id => { const y = items[id]; if(y === x || !y.on) return; STATS.forEach(s => { tot[s] += (y.eff['inc' + s] || 0); }); });
    Object.keys(REQ_STAT).forEach(k => { if(typeof r[k] === 'number' && r[k] > 0 && tot[REQ_STAT[k]] < r[k]) why.push(REQ_STAT[k] + ' ' + r[k] + ' 필요'); });
    if(typeof r.reqPOP === 'number' && r.reqPOP > 0){
      if(b.fame === null){ if(x.note.indexOf('인기도 미입력 — 인기도 ' + r.reqPOP + ' 조건 확인 안 함') < 0) x.note.push('인기도 미입력 — 인기도 ' + r.reqPOP + ' 조건 확인 안 함'); }
      else if(b.fame < r.reqPOP) why.push('인기도 ' + r.reqPOP + ' 필요');
    }
    return why;
  };
  for(let round = 0; round < 40; round++){
    let changed = false;
    Object.keys(items).forEach(id => { const x = items[id]; if(!x.on) return; const why = reqFail(x); if(why.length){ x.on = false; x.why = x.why.concat(why); changed = true; } });
    if(!changed) break;
  }
  if(wpn && wpn.note) warn.push(wpn.t + ': ' + wpn.note);
  return { items, warn };
}

// ── 범위 ──
function rangeOf(family, wpn, tot, atk, masteryPct){
  if(!wpn || wpn.g === 'D' || wpn.magic) return null;
  const fs = FAMILY_STAT[family]; if(!fs || (FAMILY_WEAPONS[family] || []).indexOf(wpn.pfx) < 0) return null;
  const main = wpn.main || fs.main, sub = wpn.sub || fs.sub;
  if(!(atk > 0)) return null;
  const m = masteryPct / 100, M = tot[main], S = sub.reduce((a, k) => a + tot[k], 0);
  const one = k => ({ max: fl((M * k + S) * atk / 100), min: fl((M * k * 0.9 * m + S) * atk / 100) });
  const r = one(wpn.k);
  if(wpn.k2) r.alt = Object.assign({ k: wpn.k2 }, one(wpn.k2));
  r.k = wpn.k; r.main = main; r.sub = sub.slice();
  return r;
}

// ── 계산 본체 ──
//   opt.lookup(code) → { name, stats } | null   · opt.buffDefs = MC_BUFF 꼴
function compute(build, opt){
  opt = opt || {};
  const b = cleanBuild(build);
  const st = equipState(b, opt.lookup);
  const buffs = resolveBuffs(b.buffs, opt.buffDefs);
  const hero = buffs.find(x => x.g === 'hero');
  const p = hero ? (Number(hero.p) || 0) : 0;
  const isMagic = b.family === '마법사';
  const sum = k => Object.keys(st.items).reduce((a, id) => a + (st.items[id].on ? (st.items[id].eff[k] || 0) : 0), 0);
  const stats = {};
  STATS.forEach(s => { const eq = sum('inc' + s), bf = fl(b.base[s] * p); stats[s] = { base: b.base[s], equip: eq, buff: bf, total: b.base[s] + eq + bf, noBuff: b.base[s] + eq }; });
  const buffAtk = isMagic ? 0 : buffs.reduce((a, x) => a + (Number(x.atk) || 0), 0);
  const buffMad = isMagic ? buffs.reduce((a, x) => a + (Number(x.atk) || 0) + (Number(x.mad) || 0), 0) : buffs.reduce((a, x) => a + (Number(x.mad) || 0), 0);
  const atk = { equip: sum('incPAD'), buff: buffAtk, extra: b.extra.atk };
  atk.noBuff = atk.equip + atk.extra; atk.total = atk.noBuff + atk.buff;
  const mad = { equip: sum('incMAD'), buff: buffMad, extra: b.extra.mad };
  mad.noBuff = mad.equip + mad.extra; mad.total = mad.noBuff + mad.buff;
  const wItem = st.items.weapon && st.items.weapon.on ? st.items.weapon : null;
  const wpn = wItem ? weaponInfo(wItem.code) : null;
  const tot = {}, totNo = {}; STATS.forEach(s => { tot[s] = stats[s].total; totNo[s] = stats[s].noBuff; });
  const range = rangeOf(b.family, wpn, tot, atk.total, b.masteryPct);
  const rangeNoBuff = rangeOf(b.family, wpn, totNo, atk.noBuff, b.masteryPct);
  // 등급 — 공식(계열 · 무기) · 버프 중 나쁜 쪽
  const why = [];
  let fGrade = 'D';
  if(!wpn) why.push(wItem === null && st.items.weapon ? '무기가 착용 조건을 못 채움' : '무기 없음');
  else if(b.family === '배틀메이지' || b.family === '초보자' || b.family === '') why.push((b.family || '직업') + ' 공식은 아직 지원하지 않습니다');
  else if(isMagic || wpn.magic) why.push('마법 공격 범위는 아직 계산하지 않습니다');
  else if((FAMILY_WEAPONS[b.family] || []).indexOf(wpn.pfx) < 0) why.push(b.family + ' 계열 공식이 없는 무기(' + wpn.t + ')');
  else fGrade = wpn.g;
  if(fGrade !== 'D' && JOB_FAMILY[b.job]){ fGrade = worse(fGrade, 'B'); why.push('시그너스는 모험가와 같은 공식으로 계산(화면 대조 전)'); }
  const bGrade = buffGrade(buffs);
  let grade = fGrade === 'D' ? 'D' : worse(fGrade, bGrade);
  if(range && fGrade === 'A' && b.masteryPct !== 60) why.push('숙련도 ' + b.masteryPct + '% — 화면 대조는 60% 만');
  if(range && b.extra.atk) why.push('직접 입력한 공격력 ' + b.extra.atk + ' 포함');
  if(range && Object.keys(st.items).some(id => st.items[id].on && st.items[id].noStats)) why.push('능력치 미수록 장비가 있음');
  if(range && bGrade !== 'A') why.push('버프 수치는 화면 대조 전(B)');
  const warnings = st.warn.slice();
  if(wpn && wpn.ammo && !(st.items.ammo && st.items.ammo.on)) warnings.push(wpn.t + ' — 투사체를 넣지 않았습니다(공격력에 투사체 몫 없음)');
  const accBuff = buffs.reduce((a, x) => a + (Number(x.acc) || 0), 0);
  return {
    formula: FORMULA, family: b.family, job: b.job, level: b.level, masteryPct: b.masteryPct,
    weapon: wpn ? { type: wpn.t, k: wpn.k, k2: wpn.k2 || null, grade: wpn.g, note: wpn.note || '' } : null,
    items: Object.keys(st.items).map(id => { const x = st.items[id]; return { slot:id, code:x.code, name:x.name, on:x.on, why:x.why, note:x.note, eff:x.eff, noStats:x.noStats, kind:x.inst.kind, origin:x.inst.origin, upg:x.inst.upg, tucLeft:x.inst.tucLeft }; }),
    stats, atk, mad,
    acc: { equip: sum('incACC'), buff: accBuff, grade: 'C' }, eva: { equip: sum('incEVA'), grade: 'C' },
    pdd: sum('incPDD'), mdd: sum('incMDD'), hp: sum('incMHP'), mp: sum('incMMP'), speed: sum('incSpeed'), jump: sum('incJump'),
    buffs: buffs.map(x => ({ key: x.key, g: x.g, name: x.name || x.key, atk: Number(x.atk) || 0, p: Number(x.p) || 0, acc: Number(x.acc) || 0, grade: BUFF_GRADE[x.key] || 'B' })),
    range, rangeNoBuff, grade, gradeFormula: fGrade, gradeBuffs: bGrade, why, warnings
  };
}

// ── 비교(전 · 후) — 숫자 칸마다 차이 · 범위는 비율도 ──
const CMP_ROWS = [
  ['max', '최대 스공', r => r.range && r.range.max], ['min', '최소 스공', r => r.range && r.range.min],
  ['atk', '공격력', r => r.atk.total], ['mad', '마력', r => r.mad.total],
  ['STR', 'STR', r => r.stats.STR.total], ['DEX', 'DEX', r => r.stats.DEX.total], ['INT', 'INT', r => r.stats.INT.total], ['LUK', 'LUK', r => r.stats.LUK.total],
  ['accEq', '장비 명중', r => r.acc.equip], ['evaEq', '장비 회피', r => r.eva.equip]
];
function compare(before, after){
  return CMP_ROWS.map(([k, label, get]) => {
    const a = before ? get(before) : null, b = after ? get(after) : null;
    const has = typeof a === 'number' && typeof b === 'number';
    return { key:k, label, a: typeof a === 'number' ? a : null, b: typeof b === 'number' ? b : null,
      d: has ? b - a : null, pct: has && a > 0 ? Math.round((b - a) / a * 10000) / 100 : null };
  });
}
// 스냅샷(성장 기록 · 공유 카드)용 요약 — 계산 결과에서 숫자만
function summary(r){
  return { formula: r.formula, grade: r.grade, job: r.job, level: r.level,
    range: r.range ? { min: r.range.min, max: r.range.max } : null, rangeNoBuff: r.rangeNoBuff ? { min: r.rangeNoBuff.min, max: r.rangeNoBuff.max } : null,
    atk: r.atk.total, mad: r.mad.total, STR: r.stats.STR.total, DEX: r.stats.DEX.total, INT: r.stats.INT.total, LUK: r.stats.LUK.total,
    accEq: r.acc.equip, evaEq: r.eva.equip, buffs: r.buffs.map(b => b.key) };
}
// 요약끼리 비교(성장 기록) — compute 결과 모양이 아니라 summary 모양
function compareSummary(a, b){
  const get = (s, k) => (k === 'max' || k === 'min') ? (s && s.range ? s.range[k] : null) : (s ? s[k] : null);
  return CMP_ROWS.map(([k, label]) => {
    const x = get(a, k), y = get(b, k), has = typeof x === 'number' && typeof y === 'number';
    return { key:k, label, a: typeof x === 'number' ? x : null, b: typeof y === 'number' ? y : null, d: has ? y - x : null, pct: has && x > 0 ? Math.round((y - x) / x * 10000) / 100 : null };
  });
}

return { FORMULA, STATS, INC, SLOTS, SLOT_BY_ID, WEAPON, FAMILY_BIT, FAMILY_WEAPONS, JOB_FAMILY, BUFF_GRADE,
  familyOf, slotsForCode, weaponInfo, ammoFits, resolveBuffs, cleanBuild, compute, compare, summary, compareSummary };
});
