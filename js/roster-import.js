// js/roster-import.js — 공대 「편성 불러오기」(P3 · 2026-12-03 · 승인 목업 _dev/mockups/raid_p3_import_20261203.html)
//   다른 공대 · 지난 정산 시트 · 타이머 방 원정대 명단의 파티를 이 공대 명단에 맞춰 비교한 뒤, 확인을 거쳐 party 만 바꾼다.
//   ★ 기존 편성 흐름은 건드리지 않는다 — 이 파일은 새 모달 하나다. 들어가는 길 = 「내 공대」 카드 ⋯ 메뉴 한 줄(app.js lzRosterImport) 뿐
//     (공대 안 화면 · 편성표 도구줄 · 공대원 탭에는 아무것도 얹지 않는다 — 2026-11-12 「건드리지 않음」 · 2026-12-03 Q1 ②).
//   ★ 쓰는 것은 raids/{id}/characters/{id} 의 {party, updatedAt} 하나 — updateMemberParty(app.js)와 같은 칸 · 같은 길(규칙 변경 0).
//     순번(entryOrder) · 역할 · 참여 여부 · 이름 · 직업은 안 건드린다. 지우는 사람 0. 한 batch(원자적).
//   ★ 자동 변환 없음 — 원천의 6파티 · 파티 없음(0 · 기타)은 건너뜀으로 표시하고 옮기지 않는다.
//   ★ 되돌리기는 메모리 + sessionStorage 에만 둔다(Firestore 기록 0). 되돌릴 때 지금 값이 「적용한 값」 그대로인 사람만 돌린다.
//   브라우저: window.RosterImport · node: require('./js/roster-import.js')(순수 함수만 · 검산 _dev/tests/scripts/roster_import.test.js).
//   받는 법: app.js lzRosterImport 가 쓸 때만 받는다(_lzLoadScript · enh_cost.js 와 같은 늦게 받기).
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.RosterImport = factory();
})(typeof self !== 'undefined' ? self : this, function(){
'use strict';

// ══ 순수 함수 ═══════════════════════════════════════════════════════════════════════
const MAX_PARTY = 5, CAP = 6;   // 공대 화면은 1~5 + 기타(공대원 표 select) · 한 파티 6명(메이플 파티 정원)
const VALID = ['1', '2', '3', '4', '5'];

// 지금 명단의 파티 — 값이 없으면 화면이 '1' 로 읽는다(app.js 편성표 grParties · 표 select 와 같다)
function curParty(c){ const p = c && c.party; return (p == null || p === '') ? '1' : String(p); }
const isUnassigned = p => VALID.indexOf(p) < 0;   // '기타' · 그 밖 = 미배정 자리

// 원천 한 줄의 파티 읽기 — 옮길 수 있는 값(1~5)이면 {to}, 아니면 {skip, why}. 변환하지 않는다(Q4).
function readSrcParty(raw){
  const s = (raw == null) ? '' : String(raw).trim();
  if(VALID.indexOf(s) >= 0) return { to: s };
  if(/^\d+$/.test(s) && Number(s) > MAX_PARTY) return { skip: 'range', why: s + '파티는 공대 편성표에 없음 — 건너뜀' };
  return { skip: 'range', why: '원천에서 파티가 없음(기타) — 건너뜀' };
}

// 원천 → [{name, party}] 어댑터 (party 는 원천에 적힌 그대로의 글자)
const fromChars = chars => (chars || []).filter(c => c && String(c.name || '').trim()).map(c => ({ name: String(c.name).trim(), party: curParty(c) }));
const fromSheet = parts => (parts || []).filter(p => p && String(p.name || '').trim() && !p.demo).map(p => ({ name: String(p.name).trim(), party: (p.party == null || p.party === '') ? '0' : String(p.party) }));
const fromTimer = pcs => (pcs || []).filter(p => p && String(p.name || '').trim()).map(p => ({ name: String(p.name).trim(), party: String(Number(p.party) || 0) }));

// 판정 — 입력: current[{id,name,party,status}] · source[{name,party}] · opts{mode:'A'|'B', dup:{이름:'1'~'5'|'skip'}, locked:{id:true}}
//   kind: need(원천에 같은 이름이 두 번 — 고르기 전) · missing(지금 명단에 없음 · 탈퇴 포함) · range(원천 파티를 못 옮김) · absent(불참) ·
//         locked(권한 없음 — 부공대장이 공대장 캐릭터는 못 바꾼다) · same(같은 파티) · kept(방식 A — 이미 편성됨) · chg(바뀜)
function analyze(current, source, opts){
  opts = opts || {}; const mode = opts.mode === 'B' ? 'B' : 'A', dup = opts.dup || {}, locked = opts.locked || {};
  const byName = {}; (current || []).forEach(c => { if(c && c.name != null && !(c.name in byName)) byName[c.name] = c; });
  const cnt = {}; (source || []).forEach(r => { cnt[r.name] = (cnt[r.name] || 0) + 1; });
  const rows = [], seen = {}, dupInfo = {};
  (source || []).forEach(r => {
    const name = r.name; let raw = r.party;
    if(cnt[name] > 1){
      if(seen[name]) return; seen[name] = 1;
      const opt = source.filter(x => x.name === name).map(x => x.party).filter((v, i, a) => a.indexOf(v) === i);
      dupInfo[name] = opt;
      const ch = dup[name];
      if(ch == null || ch === 'skip') { rows.push({ k: 'need', name, m: byName[name] || null, opts: opt, why: '원천에 두 번 나옴 — 고르세요' }); return; }
      raw = ch;
    }
    const m = byName[name];
    if(!m){ rows.push({ k: 'missing', name, raw, why: '지금 명단에 없음 · 이름이 바뀌었거나 탈퇴 — 건너뜀' }); return; }
    const sp = readSrcParty(raw), from = curParty(m);
    if(sp.skip){ rows.push({ k: 'range', name, m, from, id: m.id, why: sp.why }); return; }
    if(m.status === '불참'){ rows.push({ k: 'absent', name, m, from, to: sp.to, id: m.id, why: '불참으로 표시된 사람 — 옮기지 않음' }); return; }
    if(sp.to === from){ rows.push({ k: 'same', name, m, from, to: sp.to, id: m.id, why: '같은 파티' }); return; }
    if(mode === 'A' && !isUnassigned(from)){ rows.push({ k: 'kept', name, m, from, to: sp.to, id: m.id, why: '이미 편성됨 — 「미배정만」이라 그대로 둠' }); return; }
    if(locked[m.id]){ rows.push({ k: 'locked', name, m, from, to: sp.to, id: m.id, why: '권한 없음 — 공대장 캐릭터는 공대장만 바꿀 수 있음' }); return; }
    rows.push({ k: 'chg', name, m, from, to: sp.to, id: m.id, why: isUnassigned(from) ? '미배정 → 새로 배치' : '파티 이동' });
  });
  // 중복을 고른 줄도 고른 값을 다시 바꿀 수 있게 후보를 달아 둔다(화면이 select 를 계속 보여 준다)
  rows.forEach(r => { if(dupInfo[r.name]){ r.opts = dupInfo[r.name]; r.dupChosen = dup[r.name]; } });
  return rows;
}

// 적용 계획 — off{id:true} 는 줄마다 뺀 사람. over = 이번 불러오기로 정원을 넘게 되는 파티(원래 넘던 파티는 안 건다)
function plan(current, rows, off){
  off = off || {};
  const chg = rows.filter(r => r.k === 'chg' && !off[r.id]);
  const before = {}, after = {}; (current || []).forEach(c => { before[c.id] = curParty(c); after[c.id] = before[c.id]; });
  chg.forEach(r => { after[r.id] = r.to; });
  const sz = o => { const s = {}; Object.keys(o).forEach(k => { s[o[k]] = (s[o[k]] || 0) + 1; }); return s; };
  const sb = sz(before), sa = sz(after);
  const over = Object.keys(sa).filter(p => !isUnassigned(p) && sa[p] > CAP && sa[p] > (sb[p] || 0)).sort();
  const need = rows.filter(r => r.k === 'need').length;
  const inSrc = {}; rows.forEach(r => { inSrc[r.name] = 1; });
  const notIn = (current || []).filter(c => !inSrc[c.name]);
  return { chg, after, over, need, notIn, blocked: need > 0 || over.length > 0 || chg.length === 0 };
}

// 쓰기 목록 — 계획의 바뀌는 사람만 {id, party}. 쓰기 직전 guardWrites 가 한 번 더 거른다.
const buildWrites = p => p.chg.map(r => ({ id: r.id, party: r.to }));
// 쓰기 직전 거름 — 이 공대 문서(inRaid) · 허용 id(allow) 안 · 권한 잠금 아님 · 옮길 값이 1~5(되돌리기는 원래 값 아무 글자) · 지금 값과 다름. 어긋난 것은 쓰지 않고 버린다.
function guardWrites(list, ctx){
  const allow = ctx.allow || {}, inRaid = ctx.inRaid || {}, locked = ctx.locked || {}, cur = ctx.cur || {};
  const okParty = ctx.restore ? (p => typeof p === 'string' && p !== '') : (p => VALID.indexOf(p) >= 0);   // 되돌리기는 원래 값(기타 등)으로 돌아갈 수 있다 · 옮기기는 1~5 만
  return (list || []).filter(w => allow[w.id] && inRaid[w.id] && !locked[w.id] && okParty(w.party) && cur[w.id] !== w.party);
}

// 되돌리기 — applied[{id,name,from,to}] · now{id:지금 파티}. 지금 값이 적용한 값 그대로인 사람만 from 으로 돌린다.
function undoPlan(applied, now){
  const restore = [], skipped = [];
  (applied || []).forEach(a => { if(now[a.id] === a.to) restore.push({ id: a.id, name: a.name, party: a.from, was: a.to }); else skipped.push({ id: a.id, name: a.name, now: now[a.id] }); });
  return { restore, skipped };
}

const pLabel = p => (p === '기타' || isUnassigned(String(p))) ? '기타' : p + '파티';
const API = { MAX_PARTY, CAP, curParty, isUnassigned, readSrcParty, fromChars, fromSheet, fromTimer, analyze, plan, buildWrites, guardWrites, undoPlan, pLabel };

// ══ 화면 · 쓰기 (브라우저 전용) ═══════════════════════════════════════════════════════
if(typeof document === 'undefined') return API;

const UNDO_KEY = 'lz_ri_undo';
let ST = null, _undo = null;   // _undo = {raidId, at, applied}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const toast = (m, t, a) => { try{ showToast(m, t, a); }catch(_){} };
function undoLoad(raidId){
  if(_undo && _undo.raidId === raidId) return _undo;
  try{ const o = JSON.parse(sessionStorage.getItem(UNDO_KEY) || 'null'); if(o && o.raidId === raidId && Array.isArray(o.applied) && o.applied.length) return (_undo = o); }catch(_){}
  return null;
}
function undoSave(o){ _undo = o; try{ if(o) sessionStorage.setItem(UNDO_KEY, JSON.stringify(o)); else sessionStorage.removeItem(UNDO_KEY); }catch(_){} }

// 지금 공대 · 내 권한 — 규칙과 같은 축(canEditTab('members') = 공대장 · 부공대장 · 사이트마스터 · app.js _rdAxis)
function env(raidId){
  const uid = currentUser && currentUser.uid, role = (currentProfile && currentProfile.role) || 'none';
  const raid = allRaids.find(r => r.id === raidId) || null;
  const ax = raid ? _rdAxis(raid, role, uid) : { leader: false, master: false };
  return { uid, role, raid, canEdit: !!(raid && uid && canEditTab('members', role, raid, uid)), master: !!ax.master };
}
const chars = raidId => allCharacters.filter(c => c.raidId === raidId);

async function loadLockedIds(raidId, e){
  if(e.master) return {};
  const lead = {}; if(e.raid && e.raid.ownerUid) lead[e.raid.ownerUid] = 1;
  try{
    const snap = await db.collection('raids').doc(raidId).collection('members').get();
    snap.forEach(d => { const r = (d.data() || {}).roleInRaid; if(r === 'guild_master' || r === 'vice_guild_master') lead[d.id] = 1; });
  }catch(err){ console.warn('[편성 불러오기] 공대장 목록 읽기 실패 — 공대 소유자만 잠금', err && (err.code || err)); }
  // 규칙 _canManageChar: 부공대장은 공대장 · 부공대장 캐릭터(내 것 포함)를 못 바꾼다 — 그 캐릭터는 미리보기에서 「권한 없음」으로 건너뜀
  const out = {}; chars(raidId).forEach(c => { if(c.uid && lead[c.uid]) out[c.id] = true; });
  return out;
}

async function gatherSources(raidId){
  const list = [], errs = [];
  const mine = (typeof _mrGetMyRaidIds === 'function') ? _mrGetMyRaidIds() : new Set();
  allRaids.filter(r => r.id !== raidId && mine.has(r.id)).forEach(r => {
    const cs = chars(r.id).filter(c => String(c.name || '').trim());
    if(cs.length) list.push({ id: 'r:' + r.id, kind: 'S1', icon: 'groups', t: r.name || '공대', s: '내 다른 공대 · ' + cs.length + '명', data: fromChars(cs) });
  });
  try{
    const rows = (window.LZSheet && LZSheet.prevRows) ? LZSheet.prevRows() : [];
    rows.filter(r => r.n > 0).slice(0, 12).forEach(r => list.push({ id: 's:' + r.id, kind: 'S2', icon: 'receipt_long', t: r.t || '정산 시트', s: '지난 정산 시트 · ' + r.n + '명' + (r.d ? ' · ' + r.d : ''), lazy: 'sheet', ref: r.id }));
  }catch(err){ errs.push('sheet'); }
  try{
    const snap = await db.collection('timerRooms').where('raidId', '==', raidId).get();
    snap.docs.forEach(d => { const v = d.data() || {}; if(v.hidden === true) return;
      list.push({ id: 't:' + d.id, kind: 'S3', icon: 'timer', t: v.name || '타이머 방', s: '타이머 방 원정대 명단 · 읽기만', lazy: 'timer', ref: d.id }); });
  }catch(err){ errs.push('timer'); console.warn('[편성 불러오기] 타이머 방 목록 읽기 실패', err && (err.code || err)); }
  list.push({ id: 'p:paste', kind: 'S4', icon: 'content_paste', t: '디스코드 편성표 글 붙여넣기', s: '다음 판에 열립니다', off: true });
  return { list, errs };
}
async function loadSourceData(s){
  if(s.data) return s.data;
  if(s.lazy === 'sheet'){
    const snap = await db.collection('sheets').doc(s.ref).get();
    if(!snap.exists) throw new Error('시트 없음');
    s.data = fromSheet((snap.data() || {}).participants);
  } else if(s.lazy === 'timer'){
    const snap = await db.collection('timerRooms').doc(s.ref).collection('timers').get();
    const pcs = []; snap.forEach(d => { if(String(d.id).indexOf('pc:') === 0) pcs.push(d.data() || {}); });
    s.data = fromTimer(pcs);
  }
  return s.data || [];
}

// ── 그리기 ──
const chip = p => '<span class="st-party-sel st-party-ro" data-party="' + (isUnassigned(String(p)) ? 'other' : p) + '">' + pLabel(p) + '</span>';
function steps(n){ return '<div class="ri-steps">' + ['고르기', '비교하기', '확인 · 적용'].map((x, i) => '<span class="' + (i + 1 === n ? 'on' : '') + '">' + (i + 1) + ' ' + x + '</span>').join('<span class="material-icons" aria-hidden="true">chevron_right</span>') + '</div>'; }
function paint(html, wide){
  let m = $('riModal');
  if(!m){
    document.body.insertAdjacentHTML('beforeend', '<div class="modal-overlay" id="riModal"><div class="modal ri-modal" role="dialog" aria-modal="true" aria-labelledby="riTtl"><div id="riBody"></div></div></div>');
    m = $('riModal'); m.addEventListener('click', onClick); m.addEventListener('change', onChange);
    if(typeof _lzModalWatch === 'function') _lzModalWatch(m);
  }
  m.querySelector('.modal').classList.toggle('ri-wide', !!wide);
  $('riBody').innerHTML = html;
  if(!m.classList.contains('show')) m.classList.add('show');
}
function close(){ const m = $('riModal'); if(m) m.classList.remove('show'); }
const board = (map, chgIds, cs) => {
  const ps = []; Object.keys(map).forEach(id => { if(ps.indexOf(map[id]) < 0) ps.push(map[id]); });
  ps.sort((a, b) => (isUnassigned(a) ? 99 : +a) - (isUnassigned(b) ? 99 : +b));
  return '<div class="gr-parties">' + ps.map(p => { const ms = cs.filter(c => map[c.id] === p);
    return '<div class="card"><div class="gr-ph">' + chip(p) + '<small>' + ms.length + '명</small></div><div class="gr-mems">' + ms.map((c, i) =>
      '<div class="gr-mem is-ro' + (chgIds && chgIds[c.id] ? ' ri-chg' : '') + '"><span class="gr-no">' + (i + 1) + '</span><span class="gr-job">' + esc(c.cls || '-') + '</span><span class="gr-nm">' + esc(c.name) + '</span><span class="gr-lv">Lv.' + esc(String(c.level || 0)) + '</span></div>').join('') + '</div></div>'; }).join('') + '</div>';
};

function viewPick(){
  const undo = undoLoad(ST.raidId);
  let h = '<h2 id="riTtl">편성 불러오기</h2><div class="ri-sub">' + esc(ST.raid.name || '') + ' · 이 단계에서는 아무것도 바뀌지 않습니다.</div>' + steps(1);
  if(undo) h += '<div class="ri-note ri-undo"><span class="material-icons" aria-hidden="true">undo</span><span>방금 불러온 편성(<b>' + undo.applied.length + '명</b>)을 되돌릴 수 있어요.</span><button type="button" class="btn btn-sm btn-outline" data-a="undo-open">되돌리기</button></div>';
  const real = ST.sources.filter(s => !s.off);
  if(!real.length && !ST.errs.length){
    return h + '<div class="ri-rows"><div class="ri-empty"><span class="material-icons" aria-hidden="true">folder_off</span><b>가져올 편성이 없어요</b>내 다른 공대 · 지난 정산 시트 · 타이머 방 어디에도 이름이 있는 편성이 아직 없습니다.<br>다른 공대에 편성하거나 정산 시트를 저장하면 여기에 나타납니다.</div></div><div class="modal-actions"><button class="btn btn-fill" type="button" data-a="close">닫기</button></div>';
  }
  if(ST.errs.length) h += '<div class="ri-note is-err ri-first"><span class="material-icons" aria-hidden="true">error_outline</span><span><b>' + (ST.errs.indexOf('sheet') >= 0 ? '정산 시트' : '') + (ST.errs.length > 1 ? ' · ' : '') + (ST.errs.indexOf('timer') >= 0 ? '타이머 방' : '') + ' 목록을 불러오지 못했어요.</b> 네트워크를 확인하고 다시 시도하세요. 지금 편성은 그대로입니다.</span><button type="button" class="btn btn-sm btn-outline" data-a="retry">다시 시도</button></div>';
  h += '<div class="ri-rows" role="radiogroup" aria-label="불러올 곳">' + ST.sources.map(s => { const on = ST.pick === s.id;
    return '<button type="button" class="ps-row" role="radio" aria-checked="' + on + '"' + (s.off ? ' aria-disabled="true"' : ' data-a="pick" data-id="' + esc(s.id) + '"') + '><span class="material-icons" aria-hidden="true">' + (on ? 'radio_button_checked' : 'radio_button_unchecked') + '</span><span class="ps-row-mid"><span class="ps-row-t">' + esc(s.t) + '</span><span class="ps-row-s">' + esc(s.s) + '</span></span><span class="material-icons ri-ic" aria-hidden="true">' + s.icon + '</span></button>'; }).join('') + '</div>'
    + '<div class="ri-note"><span class="material-icons" aria-hidden="true">shield</span><span>이름이 같은 공대원만 맞춥니다. 명단에 없는 사람은 추가하지 않고, 불러온다고 지워지는 사람도 없습니다. 바꾸는 것은 <b>파티</b> 하나뿐입니다.</span></div>'
    + '<div class="modal-actions"><button class="btn btn-fill" type="button" data-a="close">취소</button><button class="btn btn-primary" type="button" data-a="compare"' + (ST.pick ? '' : ' disabled') + '>비교하기</button></div>';
  return h;
}
function lineHTML(r){
  const from = r.m ? chip(r.from) : '<span class="none">—</span>';
  let to = r.to != null ? chip(r.to) : '<span class="none">—</span>', chk = '<span></span>';
  if(r.k === 'chg') chk = '<input type="checkbox" data-a="off" data-id="' + esc(r.id) + '" aria-label="' + esc(r.name) + ' 옮기기"' + (ST.off[r.id] ? '' : ' checked') + '>';
  if(r.opts) to = '<select data-a="dup" data-name="' + esc(r.name) + '" aria-label="' + esc(r.name) + ' 파티 고르기"><option value="skip">고르기…</option>' + r.opts.map(o => '<option value="' + esc(o) + '"' + (r.dupChosen === o ? ' selected' : '') + '>' + esc(pLabel(o)) + '로</option>').join('') + '</select>';
  if(r.k === 'missing' || r.k === 'range') to = '<span class="none">—</span>';
  return '<div class="ri-line' + (['absent', 'missing', 'kept', 'range', 'locked'].indexOf(r.k) >= 0 ? ' is-off' : '') + '" data-k="' + r.k + '">' + chk + '<span class="nm"><b>' + esc(r.name) + '</b></span>' + from + '<span class="arw material-icons" aria-hidden="true">arrow_forward</span>' + to + '<span class="why">' + esc(r.why) + '</span></div>';
}
const sec = (t, sub, rows, open) => rows.length ? '<details class="ri-sec"' + (open ? ' open' : '') + '><summary><span class="material-icons" aria-hidden="true">chevron_right</span>' + t + ' <small>' + rows.length + '명 · ' + sub + '</small></summary><div class="ri-rows">' + rows.map(lineHTML).join('') + '</div></details>' : '';
function compute(){
  const cur = chars(ST.raidId).map(c => ({ id: c.id, name: c.name, party: c.party, status: c.status, cls: c.cls, level: c.level }));
  const rows = analyze(cur, ST.data, { mode: ST.mode, dup: ST.dup, locked: ST.locked });
  return { cur, rows, p: plan(cur, rows, ST.off) };
}
function viewPreview(){
  const { cur, rows, p } = compute(), g = k => rows.filter(r => r.k === k);
  const skip = g('missing').concat(g('absent'), g('range'), g('locked')), same = g('same').concat(g('kept'));
  const src = ST.sources.find(s => s.id === ST.pick);
  let h = '<h2 id="riTtl">편성 불러오기 · 비교</h2><div class="ri-sub">' + esc(src.t) + ' → ' + esc(ST.raid.name || '') + ' · 아직 아무것도 바뀌지 않았습니다.</div>' + steps(2);
  h += '<div class="ri-sum"><span class="ri-c c-chg">바뀜 ' + p.chg.length + '</span><span class="ri-c c-same">그대로 ' + same.length + '</span><span class="ri-c c-skip">건너뜀 ' + skip.length + '</span>' + (p.need ? '<span class="ri-c c-need">확인 필요 ' + p.need + '</span>' : '') + (p.over.length ? '<span class="ri-c c-need">정원 초과 ' + p.over.map(pLabel).join(' · ') + '</span>' : '') + '</div>';
  h += '<div class="ri-mode ri-rows" role="radiogroup" aria-label="적용 방식">' + [['A', '미배정(기타)인 사람만 배치', '이미 파티가 있는 사람은 건드리지 않음 · 기본'], ['B', '편성대로 옮기기', '지금 파티와 다른 사람을 목록대로 옮김 · 줄마다 빼기 가능']].map(x =>
    '<button type="button" class="ps-row" role="radio" aria-checked="' + (ST.mode === x[0]) + '" data-a="mode" data-v="' + x[0] + '"><span class="material-icons" aria-hidden="true">' + (ST.mode === x[0] ? 'radio_button_checked' : 'radio_button_unchecked') + '</span><span class="ps-row-mid"><span class="ps-row-t">' + x[1] + '</span><span class="ps-row-s">' + x[2] + '</span></span></button>').join('') + '</div>';
  h += '<div class="gr-tools"><span class="gr-sw"><button type="button" class="' + (ST.view === 'list' ? 'is-on' : '') + '" data-a="view" data-v="list">변경 목록</button><button type="button" class="' + (ST.view === 'side' ? 'is-on' : '') + '" data-a="view" data-v="side">나란히 보기</button></span></div>';
  if(ST.view === 'list'){
    h += sec('확인 필요', '고르기 전에는 적용할 수 없음', g('need'), true) + sec('바뀌는 사람', '체크한 사람만 옮김', g('chg'), true) + sec('건너뜀', '명단에 없음 · 불참 · 범위 밖 · 권한 없음', skip, true) + sec('그대로', '같은 파티이거나 이미 편성됨', same, false)
      + (p.chg.length === 0 && !p.need ? '<div class="ri-note"><span class="material-icons" aria-hidden="true">info</span><span>바뀌는 사람이 없습니다.' + (ST.mode === 'A' ? ' 적용 방식을 「편성대로 옮기기」로 바꿔 보세요.' : '') + '</span></div>' : '');
  } else {
    const chgIds = {}, before = {}; p.chg.forEach(r => { chgIds[r.id] = 1; }); cur.forEach(c => { before[c.id] = API.curParty(c); });
    h += '<div class="ri-cmp"><div><h3>지금 편성</h3>' + board(before, null, cur) + '</div><div><h3>적용 후 <span class="ri-c c-chg">바뀐 사람</span></h3>' + board(p.after, chgIds, cur) + '</div></div>';
  }
  h += '<div class="ri-note"><span class="material-icons" aria-hidden="true">info</span><span>불러올 편성에 없는 공대원 <b>' + p.notIn.length + '명</b>' + (p.notIn.length ? '(' + p.notIn.slice(0, 8).map(c => esc(c.name)).join(' · ') + (p.notIn.length > 8 ? ' …' : '') + ')' : '') + '은 지금 파티 그대로입니다. 순번 · 역할 · 참여 여부는 건드리지 않습니다.</span></div>';
  const say = p.need ? '<b>확인 필요 ' + p.need + '건</b>을 먼저 고르세요' : (p.over.length ? '<b>' + p.over.map(pLabel).join(' · ') + '</b> 정원(' + CAP + '명)을 넘습니다' : (p.chg.length ? '<b>' + p.chg.length + '명</b>의 파티가 바뀝니다 · 지우는 사람 0명' : '바뀌는 사람이 없습니다'));
  return h + '<div class="ri-foot"><span class="say">' + say + '</span><span class="sp"></span><button class="btn btn-fill" type="button" data-a="back">이전</button><button class="btn btn-primary" type="button" data-a="confirm"' + (p.blocked ? ' disabled' : '') + '>적용하기…</button></div>';
}
function viewConfirm(){
  const { p } = compute();
  return '<h2 id="riTtl">이렇게 바꿀까요?</h2><div class="ri-sub">아래 ' + p.chg.length + '명의 파티만 바뀝니다. 이 창에서 적용하기 전에는 저장된 것이 없습니다.</div>' + steps(3)
    + '<div class="ri-facts"><div><b>' + p.chg.length + '</b>바뀌는 사람</div><div class="zero"><b>0</b>지우는 사람</div><div class="zero"><b>0</b>순번 · 역할 변경</div></div>'
    + '<div class="ri-chg-list">' + p.chg.map(r => '<div class="l"><b>' + esc(r.name) + '</b>' + chip(r.from) + '<span class="material-icons ri-arw" aria-hidden="true">arrow_forward</span>' + chip(r.to) + '</div>').join('') + '</div>'
    + '<div class="ri-note"><span class="material-icons" aria-hidden="true">undo</span><span>적용 뒤 토스트의 <b>되돌리기</b>로, 그 뒤에는 「내 공대」 카드 ⋯ → 편성 불러오기에서 원래대로 돌릴 수 있습니다(이 탭을 닫기 전까지).</span></div>'
    + (ST.fail ? '<div class="ri-note is-err"><span class="material-icons" aria-hidden="true">error_outline</span><span><b>저장하지 못했어요 · 바뀐 사람은 없습니다.</b> 다시 시도하세요.</span></div>' : '')
    + '<div class="modal-actions"><button class="btn btn-fill" type="button" data-a="back2" data-lz-focus>취소</button><button class="btn btn-primary" type="button" data-a="apply">' + p.chg.length + '명 적용</button></div>';
}
function viewUndo(){
  const u = undoLoad(ST.raidId), now = {}; chars(ST.raidId).forEach(c => { now[c.id] = API.curParty(c); });
  const up = undoPlan(u.applied, now); ST.undoPlan = up;
  return '<h2 id="riTtl">되돌리기</h2><div class="ri-sub">방금 불러오기로 바꾼 ' + u.applied.length + '명 중 ' + up.restore.length + '명을 돌릴 수 있어요.</div>'
    + '<div class="ri-chg-list">' + up.restore.map(r => '<div class="l"><b>' + esc(r.name) + '</b>' + chip(r.was) + '<span class="material-icons ri-arw" aria-hidden="true">arrow_forward</span>' + chip(r.party) + '</div>').join('')
    + up.skipped.map(r => '<div class="l"><b>' + esc(r.name) + '</b><span class="ri-skipwhy">그 사이 ' + (r.now ? pLabel(r.now) + '로 ' : '') + '바뀜 — 건너뜀</span></div>').join('') + '</div>'
    + (up.skipped.length ? '<div class="ri-note is-warn"><span class="material-icons" aria-hidden="true">info</span><span>다른 공대장이 그 뒤에 직접 바꾼 사람은 그 값을 지키려고 되돌리지 않습니다.</span></div>' : '')
    + (ST.fail ? '<div class="ri-note is-err"><span class="material-icons" aria-hidden="true">error_outline</span><span><b>저장하지 못했어요 · 바뀐 사람은 없습니다.</b></span></div>' : '')
    + '<div class="modal-actions"><button class="btn btn-fill" type="button" data-a="back3">닫기</button><button class="btn btn-primary" type="button" data-a="undo-do"' + (up.restore.length ? '' : ' disabled') + '>' + up.restore.length + '명 되돌리기</button></div>';
}
function viewNoperm(){
  return '<h2 id="riTtl">편성 불러오기</h2><div class="ri-note is-warn ri-first"><span class="material-icons" aria-hidden="true">lock</span><span><b>공대장 · 부공대장만 쓸 수 있어요.</b> 공대원은 편성표를 볼 수만 있습니다. 편성을 바꾸고 싶으면 공대장에게 요청하세요.</span></div><div class="modal-actions"><button class="btn btn-fill" type="button" data-a="close">닫기</button></div>';
}
function render(){
  const v = ST.view0;
  if(v === 'pick') paint(viewPick(), false);
  else if(v === 'preview') paint(viewPreview(), true);
  else if(v === 'confirm') paint(viewConfirm(), false);
  else if(v === 'undo') paint(viewUndo(), false);
  else if(v === 'noperm') paint(viewNoperm(), false);
}

// ── 쓰기 — 한 batch · {party, updatedAt} 뿐 ──
// allowIds = 계획(plan)에서 직접 뽑은 id — 쓰기 목록(buildWrites)과 따로 센다. 목록이 어긋나도 계획 밖 id 는 여기서 걸린다.
async function commit(raidId, list, allowIds, restore){
  const cs = chars(raidId), cur = {}, inRaid = {}, allow = {};
  cs.forEach(c => { cur[c.id] = API.curParty(c); inRaid[c.id] = true; });
  allowIds.forEach(id => { allow[id] = true; });
  const safe = API.guardWrites(list, { allow, inRaid, locked: ST.locked || {}, cur, restore: !!restore });
  if(!safe.length) return [];
  const batch = db.batch(), ts = firebase.firestore.FieldValue.serverTimestamp();
  safe.forEach(w => batch.update(db.collection('raids').doc(raidId).collection('characters').doc(w.id), { party: w.party, updatedAt: ts }));
  await batch.commit();
  safe.forEach(w => { const m = allCharacters.find(c => c.id === w.id); if(m) m.party = w.party; });   // 구독이 오기 전에 화면 · 되돌리기 판정이 맞도록(grCommit 과 같은 방식)
  return safe;
}
async function doApply(){
  const { rows, p } = compute(); void rows;
  const writes = API.buildWrites(p);
  ST.fail = false;
  try{
    const done = await commit(ST.raidId, writes, p.chg.map(r => r.id));
    const doneIds = {}; done.forEach(w => { doneIds[w.id] = 1; });
    const applied = p.chg.filter(r => doneIds[r.id]).map(r => ({ id: r.id, name: r.name, from: r.from, to: r.to }));
    undoSave({ raidId: ST.raidId, at: Date.now(), applied });
    close();
    toast(applied.length + '명의 파티를 바꿨어요', 'success', { label: '되돌리기', fn: () => open(ST0.raidId, 'undo') });
  }catch(err){
    console.warn('[편성 불러오기] 저장 실패', err && (err.code || err));
    ST.fail = true; ST.view0 = 'confirm'; render();
    toast('저장하지 못했어요 · 바뀐 사람은 없습니다', 'error');
  }
}
async function doUndo(){
  const u = undoLoad(ST.raidId), now = {}; chars(ST.raidId).forEach(c => { now[c.id] = API.curParty(c); });
  const up = undoPlan(u.applied, now);
  ST.fail = false;
  try{
    const done = await commit(ST.raidId, up.restore.map(r => ({ id: r.id, party: r.party })), up.restore.map(r => r.id), true);
    undoSave(null); close();
    toast('원래대로 돌렸어요 · ' + done.length + '명' + (up.skipped.length ? ' (그 사이 바뀐 ' + up.skipped.length + '명은 건너뜀)' : ''), 'success');
  }catch(err){
    console.warn('[편성 불러오기] 되돌리기 실패', err && (err.code || err));
    ST.fail = true; ST.view0 = 'undo'; render();
    toast('저장하지 못했어요 · 바뀐 사람은 없습니다', 'error');
  }
}

// ── 이벤트 ──
let ST0 = null;
async function onClick(ev){
  const t = ev.target.closest('[data-a]'); if(!t || t.disabled) return;
  const a = t.dataset.a;
  if(a === 'close') close();
  else if(a === 'pick'){ ST.pick = t.dataset.id; render(); }
  else if(a === 'retry'){ ST.sources = []; ST.errs = []; const g = await gatherSources(ST.raidId); ST.sources = g.list; ST.errs = g.errs; render(); }
  else if(a === 'compare'){
    const s = ST.sources.find(x => x.id === ST.pick); if(!s) return;
    t.disabled = true; t.textContent = '불러오는 중…';
    try{ ST.data = await loadSourceData(s); ST.mode = 'A'; ST.dup = {}; ST.off = {}; ST.view = 'list'; ST.view0 = 'preview'; render(); }
    catch(err){ console.warn('[편성 불러오기] 원천 읽기 실패', err && (err.code || err)); ST.errs = ['read']; ST.view0 = 'pick'; render(); toast('편성을 불러오지 못했어요 — 다시 시도해 주세요', 'error'); }
  }
  else if(a === 'mode'){ ST.mode = t.dataset.v; ST.off = {}; render(); }
  else if(a === 'view'){ ST.view = t.dataset.v; render(); }
  else if(a === 'back'){ ST.view0 = 'pick'; render(); }
  else if(a === 'confirm'){ ST.fail = false; ST.view0 = 'confirm'; render(); }
  else if(a === 'back2'){ ST.view0 = 'preview'; render(); }
  else if(a === 'apply'){ t.disabled = true; await doApply(); }
  else if(a === 'undo-open'){ ST.fail = false; ST.view0 = 'undo'; render(); }
  else if(a === 'undo-do'){ t.disabled = true; await doUndo(); }
  else if(a === 'back3'){ ST.view0 = 'pick'; render(); }
}
function onChange(ev){
  const t = ev.target.closest('[data-a]'); if(!t) return;
  if(t.dataset.a === 'off'){ ST.off[t.dataset.id] = !t.checked; render(); }
  else if(t.dataset.a === 'dup'){ ST.dup[t.dataset.name] = t.value; render(); }
}

// ── 진입 — raidId 의 「내 공대」 카드 ⋯ 메뉴(app.js lzRosterImport). start 'undo' 면 되돌리기 칸부터 ──
async function open(raidId, start){
  if(!currentUser) return false;
  const e = env(raidId);
  ST0 = { raidId };
  ST = { raidId, raid: e.raid || {}, sources: [], errs: [], pick: null, data: [], mode: 'A', dup: {}, off: {}, view: 'list', view0: 'pick', locked: {}, fail: false };
  if(!e.raid){ toast('공대를 찾지 못했어요', 'error'); return false; }
  if(!e.canEdit){ ST.view0 = 'noperm'; render(); return true; }
  if(start === 'undo' && undoLoad(raidId)){ ST.locked = await loadLockedIds(raidId, e); ST.view0 = 'undo'; render(); return true; }
  paint('<h2 id="riTtl">편성 불러오기</h2><div class="ri-empty"><span class="material-icons" aria-hidden="true">hourglass_empty</span>목록을 불러오는 중…</div>', false);
  const [locked, g] = await Promise.all([loadLockedIds(raidId, e), gatherSources(raidId)]);
  ST.locked = locked; ST.sources = g.list; ST.errs = g.errs; ST.view0 = 'pick'; render();
  return true;
}
API.open = open; API.close = close; API.hasUndo = id => !!undoLoad(id);
return API;
});
