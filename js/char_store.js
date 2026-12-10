// js/char_store.js — 장비 세팅 시뮬레이터 로컬 저장(2026-12-08 · feat/char-setting-v2-20261207)
//   브라우저 localStorage 한 키(KEY)만 쓴다 · 다른 키는 읽지도 쓰지도 않는다(옛 망가진 값 보관 BAD_KEY 하나만 예외).
//   Firestore 0 · 운영 캐릭터(users.myChars) 0 — 내 캐릭터와는 cid 를 「적어 두기만」 한다(linkCid).
//   저장소 · 시계 · 난수는 부르는 쪽이 넘길 수 있다(시험이 실제 시각에 따라 흔들리지 않게).
//   브라우저: window.CharStore · node: require('./js/char_store.js'). 시험 _dev/tests/charset/char_store.test.js
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.CharStore = factory();
})(typeof self !== 'undefined' ? self : this, function(){
'use strict';

const KEY = 'lz-charset-v1';          // 로그지지 · 세팅 시뮬 · 데이터 판 1
const BAD_KEY = 'lz-charset-v1-bad';  // 읽지 못한 옛 값을 지우지 않고 한 번만 옮겨 둔다
const V = 1;
const APP = 'maplelog-charset';
const LIMIT = { chars: 30, presets: 20, history: 200, name: 30, memo: 200 };
const STATS = ['STR', 'DEX', 'INT', 'LUK'];
const SLOT_IDS = ['weapon','ammo','cap','face','eye','ear','top','overall','bottom','shoes','glove','shield','cape','ring1','ring2','ring3','ring4','pendant','belt','medal'];
const INC = ['incSTR','incDEX','incINT','incLUK','incPAD','incMAD','incPDD','incMDD','incMHP','incMMP','incACC','incEVA','incSpeed','incJump'];
const BUFF_KEY = /^[a-z0-9]{1,12}$/;

let _now = () => Date.now();
let _rand = () => Math.random();
function setClock(fn){ _now = typeof fn === 'function' ? fn : () => Date.now(); }
function setRandom(fn){ _rand = typeof fn === 'function' ? fn : () => Math.random(); }
function uid(p){ let s = ''; while(s.length < 8) s += Math.floor(_rand() * 36).toString(36); return p + '_' + s.slice(0, 8); }

// ── 값 다듬기 — 모르는 칸은 버린다 · 글자는 제어 문자를 걷고 길이를 자른다 ──
const int = (v, lo, hi, d) => { if(v === null || v === undefined || v === '') return d; const n = Number(v); if(!Number.isFinite(n)) return d; return Math.max(lo, Math.min(hi, Math.round(n))); };
const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
function cleanInst(it){
  if(!it || typeof it !== 'object') return null;
  const code = int(it.code, 0, 9999999, 0); if(!code) return null;
  const delta = {}; if(it.delta && typeof it.delta === 'object') INC.forEach(k => { const v = int(it.delta[k], -9999, 9999, 0); if(v) delta[k] = v; });
  return { code, delta, upg: int(it.upg, 0, 99, 0), tucLeft: it.tucLeft == null ? null : int(it.tucLeft, 0, 99, 0),
    kind: it.kind === 'virtual' ? 'virtual' : 'real', origin: ['db','manual','enh'].indexOf(it.origin) >= 0 ? it.origin : 'manual' };
}
function cleanBuffs(b){
  const o = { main: null, stack: null, hero: null }; if(!b || typeof b !== 'object') return o;
  ['main','stack','hero'].forEach(g => { if(typeof b[g] === 'string' && BUFF_KEY.test(b[g])) o[g] = b[g]; });
  return o;
}
function cleanPreset(p){
  if(!p || typeof p !== 'object') return null;
  const equip = {}; if(p.equip && typeof p.equip === 'object') SLOT_IDS.forEach(id => { const x = cleanInst(p.equip[id]); if(x) equip[id] = x; });
  return { id: /^ps_[a-z0-9]{8}$/.test(p.id) ? p.id : uid('ps'), name: str(p.name, LIMIT.name) || '세팅', equip, buffs: cleanBuffs(p.buffs),
    extra: { atk: int(p.extra && p.extra.atk, -999, 9999, 0), mad: int(p.extra && p.extra.mad, -999, 9999, 0) }, updatedAt: int(p.updatedAt, 0, 9e15, 0) };
}
function cleanSnap(h){
  if(!h || typeof h !== 'object' || !h.sum || typeof h.sum !== 'object') return null;
  const n = v => (typeof v === 'number' && Number.isFinite(v)) ? Math.round(v) : null;
  const rg = r => (r && typeof r === 'object' && n(r.min) !== null && n(r.max) !== null) ? { min: n(r.min), max: n(r.max) } : null;
  const s = h.sum;
  const sum = { formula: str(s.formula, 12) || '?', grade: ['A','B','C','D'].indexOf(s.grade) >= 0 ? s.grade : 'D', job: str(s.job, 20), level: int(s.level, 1, 250, 1),
    range: rg(s.range), rangeNoBuff: rg(s.rangeNoBuff), atk: n(s.atk), mad: n(s.mad), STR: n(s.STR), DEX: n(s.DEX), INT: n(s.INT), LUK: n(s.LUK),
    accEq: n(s.accEq), evaEq: n(s.evaEq), buffs: Array.isArray(s.buffs) ? s.buffs.filter(k => typeof k === 'string' && BUFF_KEY.test(k)).slice(0, 3) : [] };
  const equip = {};
  if(h.equip && typeof h.equip === 'object') SLOT_IDS.forEach(id => { const e = h.equip[id]; if(e && typeof e === 'object' && int(e.code, 0, 9999999, 0)) equip[id] = { code: int(e.code, 0, 9999999, 0), name: str(e.name, 40), upg: int(e.upg, 0, 99, 0), kind: e.kind === 'virtual' ? 'virtual' : 'real' }; });
  return { id: /^hs_[a-z0-9]{8}$/.test(h.id) ? h.id : uid('hs'), at: int(h.at, 0, 9e15, 0), presetId: str(h.presetId, 12), presetName: str(h.presetName, LIMIT.name),
    sum, equip, memo: str(h.memo, LIMIT.memo) };
}
function cleanChar(c){
  if(!c || typeof c !== 'object') return null;
  const name = str(c.name, LIMIT.name); if(!name) return null;
  const base = {}; STATS.forEach(s => { base[s] = int(c.base && c.base[s], 0, 32767, 4); });
  let presets = Array.isArray(c.presets) ? c.presets.map(cleanPreset).filter(Boolean).slice(0, LIMIT.presets) : [];
  const seen = new Set(); presets.forEach(p => { while(seen.has(p.id)) p.id = uid('ps'); seen.add(p.id); });
  if(!presets.length) presets = [newPreset('기본 세팅')];
  const history = Array.isArray(c.history) ? c.history.map(cleanSnap).filter(Boolean).slice(-LIMIT.history) : [];
  return { id: /^ch_[a-z0-9]{8}$/.test(c.id) ? c.id : uid('ch'), name, job: str(c.job, 20), family: str(c.family, 10), level: int(c.level, 1, 250, 1),
    fame: (c.fame === null || c.fame === undefined || c.fame === '') ? null : int(c.fame, -30000, 30000, 0),
    linkCid: typeof c.linkCid === 'string' && /^c_[a-z0-9]{8}$/.test(c.linkCid) ? c.linkCid : null,
    base, masteryPct: int(c.masteryPct, 10, 90, 60), presets, cur: presets.some(p => p.id === c.cur) ? c.cur : presets[0].id,
    history, createdAt: int(c.createdAt, 0, 9e15, 0), updatedAt: int(c.updatedAt, 0, 9e15, 0) };
}
function empty(){ return { v: V, chars: [], cur: null, savedAt: 0 }; }
function sanitize(o){
  const s = empty();
  if(!o || typeof o !== 'object') return s;
  const seen = new Set();
  s.chars = (Array.isArray(o.chars) ? o.chars : []).map(cleanChar).filter(Boolean).slice(0, LIMIT.chars);
  s.chars.forEach(c => { while(seen.has(c.id)) c.id = uid('ch'); seen.add(c.id); });
  s.cur = s.chars.some(c => c.id === o.cur) ? o.cur : (s.chars[0] ? s.chars[0].id : null);
  s.savedAt = int(o.savedAt, 0, 9e15, 0);
  return s;
}

// ── 만들기 · 고치기(모두 state 를 바꾸고 돌려준다 · 저장은 save 가 따로) ──
function newPreset(name){ return { id: uid('ps'), name: str(name, LIMIT.name) || '세팅', equip: {}, buffs: { main: null, stack: null, hero: null }, extra: { atk: 0, mad: 0 }, updatedAt: _now() }; }
function newChar(o){
  o = o || {};
  const c = cleanChar(Object.assign({ name: '새 캐릭터', level: 1, masteryPct: Number(o.level) >= 30 ? 60 : 10 }, o, { id: null, presets: null, history: null }));
  c.createdAt = c.updatedAt = _now();
  return c;
}
function charOf(s, id){ return s.chars.find(c => c.id === (id || s.cur)) || null; }
function presetOf(c, id){ return c ? (c.presets.find(p => p.id === (id || c.cur)) || null) : null; }
function addChar(s, o){
  if(s.chars.length >= LIMIT.chars) return { ok: false, err: 'limit' };
  const c = newChar(o); s.chars.push(c); s.cur = c.id; return { ok: true, char: c };
}
function removeChar(s, id){
  const i = s.chars.findIndex(c => c.id === id); if(i < 0) return false;
  s.chars.splice(i, 1); if(s.cur === id) s.cur = s.chars[0] ? s.chars[0].id : null; return true;
}
function addPreset(c, name){
  if(c.presets.length >= LIMIT.presets) return { ok: false, err: 'limit' };
  const p = newPreset(name || ('세팅 ' + (c.presets.length + 1))); c.presets.push(p); c.cur = p.id; c.updatedAt = _now(); return { ok: true, preset: p };
}
function dupPreset(c, id){
  const src = presetOf(c, id); if(!src) return { ok: false, err: 'none' };
  if(c.presets.length >= LIMIT.presets) return { ok: false, err: 'limit' };
  const p = cleanPreset(JSON.parse(JSON.stringify(src))); p.id = uid('ps'); p.name = str(src.name + ' 복사', LIMIT.name); p.updatedAt = _now();
  c.presets.splice(c.presets.indexOf(src) + 1, 0, p); c.cur = p.id; c.updatedAt = _now(); return { ok: true, preset: p };
}
function renamePreset(c, id, name){ const p = presetOf(c, id), n = str(name, LIMIT.name); if(!p || !n) return false; p.name = n; p.updatedAt = c.updatedAt = _now(); return true; }
function deletePreset(c, id){
  if(c.presets.length <= 1) return { ok: false, err: 'last' };   // 마지막 세팅은 지우지 않고 「초기화」를 쓴다
  const i = c.presets.findIndex(p => p.id === id); if(i < 0) return { ok: false, err: 'none' };
  c.presets.splice(i, 1); if(c.cur === id) c.cur = c.presets[Math.max(0, i - 1)].id; c.updatedAt = _now(); return { ok: true };
}
function resetPreset(c, id){ const p = presetOf(c, id); if(!p) return false; p.equip = {}; p.buffs = { main: null, stack: null, hero: null }; p.extra = { atk: 0, mad: 0 }; p.updatedAt = c.updatedAt = _now(); return true; }
function setEquip(c, slot, inst){
  const p = presetOf(c); if(!p || SLOT_IDS.indexOf(slot) < 0) return false;
  if(inst === null){ delete p.equip[slot]; }
  else { const x = cleanInst(inst); if(!x) return false; p.equip[slot] = x; }
  p.updatedAt = c.updatedAt = _now(); return true;
}
function addSnapshot(c, sum, equip, memo){
  const p = presetOf(c);
  const h = cleanSnap({ id: uid('hs'), at: _now(), presetId: p ? p.id : '', presetName: p ? p.name : '', sum, equip, memo });
  if(!h) return null;
  c.history.push(h); if(c.history.length > LIMIT.history) c.history.splice(0, c.history.length - LIMIT.history);
  c.updatedAt = _now(); return h;
}
function removeSnapshot(c, id){ const i = c.history.findIndex(h => h.id === id); if(i < 0) return false; c.history.splice(i, 1); return true; }

// ── 읽기 · 쓰기 ──
//   status: ok · empty · corrupt(읽지 못함 → BAD_KEY 에 옮겨 둠 · 빈 상태로 시작) · newer(더 새 판 — 읽기 전용 · 저장 금지) · unavailable(저장소 없음)
function load(storage){
  if(!storage) return { state: empty(), status: 'unavailable' };
  let raw = null;
  try{ raw = storage.getItem(KEY); }catch(e){ return { state: empty(), status: 'unavailable' }; }
  if(raw == null || raw === '') return { state: empty(), status: 'empty' };
  let o = null;
  try{ o = JSON.parse(raw); }catch(e){ o = null; }
  if(!o || typeof o !== 'object' || !Array.isArray(o.chars)){
    let kept = false;
    try{ if(storage.getItem(BAD_KEY) == null){ storage.setItem(BAD_KEY, raw); kept = true; } }catch(_){}
    return { state: empty(), status: 'corrupt', kept };
  }
  const v = Number(o.v) || 1;                 // v 가 없는 옛 꼴 = 1 로 읽는다
  if(v > V) return { state: sanitize(o), status: 'newer', v };
  return { state: sanitize(o), status: 'ok' };
}
function save(storage, s){
  if(!storage) return { ok: false, err: 'unavailable' };
  const out = sanitize(s); out.savedAt = _now();
  try{ storage.setItem(KEY, JSON.stringify(out)); }
  catch(e){ return { ok: false, err: /quota/i.test(String(e && (e.name || e.message))) ? 'quota' : 'write' }; }
  s.savedAt = out.savedAt;
  return { ok: true, savedAt: out.savedAt };
}

// ── 내보내기 · 가져오기 — 가져오기는 늘 「덧붙이기」(같은 id 가 있어도 덮지 않고 새 id) ──
function exportText(s, charId){
  const chars = (charId ? s.chars.filter(c => c.id === charId) : s.chars).map(c => JSON.parse(JSON.stringify(c)));
  return JSON.stringify({ app: APP, v: V, exportedAt: _now(), chars }, null, 2);
}
function importText(text){
  const errors = [];
  if(typeof text !== 'string' || !text.trim()) return { ok: false, chars: [], errors: ['내용이 비어 있습니다'] };
  if(text.length > 2000000) return { ok: false, chars: [], errors: ['파일이 너무 큽니다(2MB 넘음)'] };
  let o = null; try{ o = JSON.parse(text); }catch(e){ return { ok: false, chars: [], errors: ['JSON 형식이 아닙니다'] }; }
  if(!o || typeof o !== 'object' || o.app !== APP) return { ok: false, chars: [], errors: ['로그지지 세팅 시뮬레이터에서 내보낸 파일이 아닙니다'] };
  if(Number(o.v) > V) return { ok: false, chars: [], errors: ['더 새 판에서 만든 파일입니다(판 ' + o.v + ')'] };
  const src = Array.isArray(o.chars) ? o.chars : [];
  if(!src.length) return { ok: false, chars: [], errors: ['캐릭터가 없습니다'] };
  const chars = [];
  src.forEach((c, i) => { const x = cleanChar(c); if(x) chars.push(x); else errors.push((i + 1) + '번째 캐릭터를 읽지 못해 건너뜀'); });
  return { ok: chars.length > 0, chars, errors };
}
function mergeChars(s, chars){
  const room = LIMIT.chars - s.chars.length;
  const take = chars.slice(0, Math.max(0, room));
  const ids = new Set(s.chars.map(c => c.id));
  take.forEach(c => {
    c = cleanChar(JSON.parse(JSON.stringify(c)));
    if(ids.has(c.id)) c.id = uid('ch');
    ids.add(c.id); c.updatedAt = _now(); s.chars.push(c);
  });
  if(take.length) s.cur = s.chars[s.chars.length - take.length].id;
  return { added: take.length, skipped: chars.length - take.length };
}

return { KEY, BAD_KEY, V, APP, LIMIT, SLOT_IDS, setClock, setRandom, empty, sanitize, newChar, newPreset, charOf, presetOf, addChar, removeChar,
  addPreset, dupPreset, renamePreset, deletePreset, resetPreset, setEquip, addSnapshot, removeSnapshot, load, save, exportText, importText, mergeChars, cleanInst };
});
