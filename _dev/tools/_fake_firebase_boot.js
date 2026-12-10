// [2026-12-03 Track D] 운영 주소 fetch 차단 — 도구가 route 로 cloudfunctions.net 을 막는 걸 깜빡해도 운영 함수 · Firestore 에 요청이 새지 않게 페이지 안에서 한 번 더 막는다.
//   (2026-12-03 설정 › 알림 시험에서 checkGuildMembership 이 운영으로 나가 401 을 받은 일). 막힌 요청은 window.__EXTREQ 에 남고 앱에는 401 이 돌아간다(앱의 「판정 보류」 길과 같다).
//   막는 곳: cloudfunctions.net · run.app · firestore/identitytoolkit/securetoken/firebasestorage.googleapis.com · firebaseio.com · discord.com/api. maplestory.io 같은 제3자 이미지 서버는 건드리지 않는다.
(function(){
  const PROD = /^https?:\/\/([^/]*\.)?(cloudfunctions\.net|run\.app|firebaseio\.com|discord\.com\/api)|^https?:\/\/(firestore|identitytoolkit|securetoken|firebasestorage)\.googleapis\.com/;
  const real = window.fetch; window.__EXTREQ = [];
  if (typeof real !== 'function') return;
  window.fetch = function (u, o) {
    const url = typeof u === 'string' ? u : ((u && u.url) || String(u));
    if (PROD.test(url)) { window.__EXTREQ.push(url); return Promise.resolve(new Response('{"error":"blocked_by_test_harness"}', { status: 401, headers: { 'Content-Type': 'application/json' } })); }
    return real.apply(this, arguments);
  };
})();
// [2026-09-28] window.__GUEST = true 면 인증 복원 결과가 null(비로그인) — 비로그인 화면 전수(_dev/tools/guest_routes.py)용. 기본은 그대로 U1 로그인.
// 계측용 가짜 firebase — 진짜 로그인 분기(onAuthStateChanged(user))를 태우고, 모든 Firestore 요청을 시각과 함께 적는다. 네트워크 0 · 쓰기는 기록만.
//   window.__LAT  : 요청 1건당 지연(ms) — 왕복 시간 흉내
//   window.__AUTHMS: 인증 복원까지(ms)
//   window.__FS   : [{kind:'get'|'query'|'listen'|'write', col, desc, t0, t1, n}]
(function(){
  const LOG = window.__FS = [];
  const LAT = () => (window.__LAT == null ? 40 : window.__LAT);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const now = () => Math.round(performance.now());
  const ts = ms => ({ toMillis: () => ms, seconds: Math.floor(ms / 1000), toDate: () => new Date(ms) });
  const NOW = 1758400000000;

  // ── 데이터: 사이트마스터 U1 · 홈 17행(내가 만든 12 + 받은 5 · 남의 소유자 3명) · 인원 15명씩 · raids 9 · characters 49 · members 29
  const names = '가나다라마바사아자차카타파하거'.split('');
  const mkSheet = (i, owner, st) => ({ id: 'S' + i, d: {
    ownerUid: owner, status: st, title: '9/' + (1 + i) + ' 정산 ' + i, date: '2026-09-' + String(1 + i).padStart(2, '0'), boss: i % 2 ? '자쿰' : '혼테일', note: '',
    raidId: null, items: [{ kind: 'item', name: '파프니르 ' + i, price: 45000000, supplyCount: 1, sellMethod: '교환', note: '', itemId: null, netProfit: 42750000 },
                         { kind: 'expense', name: '물약값', price: 1200000, supplyCount: 1, sellMethod: '교환', note: '', itemId: null, netProfit: -1200000 }],
    participants: names.map((n, k) => Object.assign({ name: n + '캐릭' + i, party: String(1 + k % 3), incentive: 0, penalty: 0, alloc: 100, alive: true, paid: k < 4, note: '', perGold: 2770000 }, k === 0 ? { uid: 'U1' } : {})),
    participantUids: ['U1'], receivedBy: [], count: 15, totalGold: 41550000, perGold: 2770000,
    createdAt: ts(NOW - i * 86400000), updatedAt: ts(NOW - i * 86400000) } });
  const sheets = [];
  for (let i = 0; i < 12; i++) sheets.push(mkSheet(i, 'U1', i < 3 ? 'draft' : 'final'));
  for (let i = 12; i < 17; i++) sheets.push(mkSheet(i, ['U2', 'U3', 'U4'][i % 3], 'final'));
  for (let i = 17; i < 40; i++) sheets.push(mkSheet(i, 'U9', 'final'));          // 남의 것 — 쿼리에 안 걸려야 한다
  sheets.filter(s => s.d.ownerUid === 'U9').forEach(s => { s.d.participantUids = ['U9']; });
  const DB = window.__DB = {
    sheets,
    users: [{ id: 'U1', d: { name: '사이트마스터', role: 'master', loginType: 'discord', discordId: '1', status: 'active', photo: '', myChars: [], raidOrder: [], purgedSettlements: [], deletedSettlements: [] } },
            { id: 'U2', d: { name: '공대장A' } }, { id: 'U3', d: { name: '공대장B' } }, { id: 'U4', d: { name: '공대장C' } }],
    raids: Array.from({ length: 9 }, (_, i) => ({ id: 'R' + i, d: { name: '공대' + i, ownerUid: 'U1', ownerName: '사이트마스터', boss: '자쿰', createdAt: ts(NOW - i * 1e8) } })),
    'cg:characters': Array.from({ length: 49 }, (_, i) => ({ id: 'C' + i, d: { name: '캐릭' + i, raidId: 'R' + (i % 5), status: '참여', uid: null } })),
    members: Array.from({ length: 29 }, (_, i) => ({ id: 'M' + i, d: { name: '멤버' + i } })),
    config: [{ id: 'site', d: {} }], settings: [{ id: 'global', d: {} }],
  };

  const docSnap = (col, rec, id) => ({ id: rec ? rec.id : id, exists: !!rec, data: () => (rec ? rec.d : undefined), get: k => (rec ? rec.d[k] : undefined),
    ref: docRef(col, rec ? rec.id : id), metadata: { fromCache: false, hasPendingWrites: false } });
  const qSnap = (col, recs) => { const docs = recs.map(r => docSnap(col, r));
    return { empty: !docs.length, size: docs.length, docs, forEach: f => docs.forEach(f), docChanges: () => docs.map((d, i) => ({ type: 'added', doc: d, newIndex: i, oldIndex: -1 })), metadata: { fromCache: false } }; };

  async function op(kind, col, desc, fn){
    const e = { kind, col, desc, t0: now() }; LOG.push(e);
    if (window.__STACK) e.st = (new Error().stack || '').split('\n').filter(l => /\/js\/(app|sheet|trade)/.test(l)).slice(0, 4)
      .map(l => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\/js\//, '').replace(/\?v=\w+/, ''));
    await wait(LAT());
    const r = fn(); e.t1 = now(); e.n = (r && r.size != null) ? r.size : ((r && r.exists != null) ? (r.exists ? 1 : 0) : null);
    return r;
  }
  // [2026-11-08 판 B1] publicProfiles — DB.publicProfiles 가 없으면 DB.users 에서 공개 칸만 떠서 만든다(진짜 함수 syncPublicProfile 과 같은 칸 · 매번 새로 떠서 users 변경을 따라간다)
  const PUB_KEYS = [['name','name'],['photo','photo'],['discordId','discordId'],['discordUsername','discordUsername'],['role','role'],['badges','badges'],['joinedAt','createdAt']];
  const rows = col => { if (col !== 'publicProfiles' || DB.publicProfiles) return DB[col] || [];
    return (DB.users || []).map(r => { const o = {}; PUB_KEYS.forEach(([t, f]) => { if (r.d[f] != null) o[t] = r.d[f]; }); return { id: r.id, d: o }; }); };
  function run(col, wh){
    let recs = rows(col).slice();
    wh.forEach(([f, o, v]) => { recs = recs.filter(r => { const x = f === '__name__' ? r.id : r.d[f];
      if (o === '==') return x === v; if (o === 'array-contains') return Array.isArray(x) && x.indexOf(v) >= 0; if (o === 'in') return v.indexOf(x) >= 0; return true; }); });
    return recs;
  }
  // [2026-12-08 공대 2.0] 운영 규칙 흉내 — 공대 일정(raids/{id}/runs · rsvp) 읽기와 시트 「raidId 만」 쿼리는 운영 규칙(57da641a)에 갈래가 없어 거부된다.
  //   window.__RV_RULES = true 면 후보 규칙(_dev/rules_deploy/raid_v2_20261208)처럼 통과시킨다(regress_raid_v2 가 켠다). 나머지 시험은 옛 그대로 = 운영과 같다.
  const rvDeny = (col, wh) => !window.__RV_RULES && (/^raids\/[^/]+\/runs(\/[^/]+\/rsvp)?$/.test(col)
    || (col === 'sheets' && wh.some(w => w[0] === 'raidId') && !wh.some(w => w[0] === 'ownerUid' || w[0] === 'participantUids')));
  function query(col, wh, lim){
    const q = {
      where: (f, o, v) => query(col, wh.concat([[f, o, v]]), lim), orderBy: () => q, startAfter: () => q, endBefore: () => q, limitToLast: () => q,
      limit: n => query(col, wh, n),
      get: () => op('query', col, wh.map(w => w[0] + w[1] + (Array.isArray(w[2]) ? '[…]' : w[2])).join(' & ') || '(전체)', () => { if (rvDeny(col, wh)) throw Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' }); let r = run(col, wh); if (lim) r = r.slice(0, lim); return qSnap(col, r); }),
      onSnapshot: (a, b) => { const cb = typeof a === 'function' ? a : (a && a.next) || b; let dead = false;
        op('listen', col, wh.map(w => w[0] + w[1] + w[2]).join(' & ') || '(전체)', () => qSnap(col, run(col, wh))).then(s => { if (!dead && cb) try { cb(s); } catch (e) { (window.__ERR = window.__ERR || []).push('listen ' + col + ': ' + e.message); } });
        LIS.push({ col, wh, cb, dead: () => dead });   // [2026-11-19 판 ap] __FIRE(col) 가 다시 쏜다
        return () => { dead = true; }; },
      count: () => ({ get: () => op('query', col, 'count', () => ({ data: () => ({ count: run(col, wh).length }) })) }),
      doc: id => docRef(col, id || ('auto' + Math.random().toString(36).slice(2, 8))),
      add: d => op('write', col, 'add', () => { const id = 'NEW' + (DB[col] = DB[col] || []).length; DB[col].push({ id, d: stamp(d) }); return docRef(col, id); }),
    };
    return q;
  }
  // [2026-11-19 판 ap] 리스너 다시 쏘기 — 「그 컬렉션 문서가 바뀌었다」를 흉내낸다. window.__DB 를 고친 뒤 __FIRE('raids') 처럼 부른다.
  //   살아 있는 같은 컬렉션 리스너 전부에 지금 DB 로 만든 결과를 준다. 기록은 kind 'refire'(get · query 가 아님 — 읽기 횟수 표에서 따로 센다).
  const LIS = [];
  window.__FIRE = col => { LIS.filter(l => l.col === col && !l.dead() && l.cb).forEach(l => {
    LOG.push({ kind: 'refire', col, desc: l.wh.map(w => w[0] + w[1] + w[2]).join(' & ') || '(전체)', t0: now(), t1: now(), n: run(col, l.wh).length });
    try { l.cb(qSnap(col, run(col, l.wh))); } catch (e) { (window.__ERR = window.__ERR || []).push('refire ' + col + ': ' + e.message); } }); };
  const stamp = d => { const o = Object.assign({}, d); Object.keys(o).forEach(k => { if (o[k] === 'TS') o[k] = ts(Date.now()); }); return o; };
  function docRef(col, id){
    const find = () => rows(col).find(r => r.id === id);
    return { id, path: col + '/' + id,
      get: () => op('get', col, id, () => docSnap(col, find(), id)),
      set: (d, o) => op('write', col, 'set ' + id, () => { let r = find(); if (!r) { (DB[col] = DB[col] || []).push(r = { id, d: {} }); } r.d = (o && o.merge) ? Object.assign({}, r.d, stamp(d)) : stamp(d); }),
      update: d => op('write', col, 'update ' + id + ' [' + Object.keys(d).join(',') + ']', () => { const r = find(); if (r) r.d = Object.assign({}, r.d, stamp(d)); }),
      delete: () => op('write', col, 'delete ' + id, () => { DB[col] = (DB[col] || []).filter(r => r.id !== id); }),
      onSnapshot: (a, b) => { const cb = typeof a === 'function' ? a : (a && a.next) || b; let dead = false;
        op('listen', col, 'doc ' + id, () => docSnap(col, find(), id)).then(s => { if (!dead && cb) try { cb(s); } catch (e) { (window.__ERR = window.__ERR || []).push('listen doc ' + col + ': ' + e.message); } });
        return () => { dead = true; }; },
      collection: sub => query(col + '/' + id + '/' + sub, [], 0) };
  }
  const fs = () => ({ collection: n => query(n, [], 0), collectionGroup: n => query('cg:' + n, [], 0), doc: p => { const a = p.split('/'); return docRef(a[0], a[1]); },
    runTransaction: async fn => fn({ get: r => r.get(), set: (r, d, o) => r.set(d, o), update: (r, d) => r.update(d), delete: r => r.delete() }),
    batch: () => { const ops = []; return { set: (r, d, o) => ops.push(() => r.set(d, o)), update: (r, d) => ops.push(() => r.update(d)), delete: r => ops.push(() => r.delete()), commit: () => Promise.all(ops.map(f => f())) }; },
    settings: () => {}, enablePersistence: () => Promise.resolve() });
  // [2026-09-29] FieldPath.documentId() — 사용자 캐시(_uWarm)의 where(documentId,'in',…) 가 이 가짜에 없어 uid 가 든 시트를 열면 pageerror 가 났다(도구 결함).
  fs.FieldPath = { documentId: () => '__name__' };
  fs.FieldValue = { serverTimestamp: () => 'TS', delete: () => undefined, arrayUnion: (...a) => a, arrayRemove: (...a) => [], increment: n => n };
  fs.Timestamp = { now: () => ts(Date.now()), fromDate: d => ts(+d), fromMillis: m => ts(m) };

  const user = { uid: 'U1', isAnonymous: false, displayName: '사이트마스터', email: '', photoURL: '', providerData: [],
    getIdTokenResult: async () => ({ claims: { role: 'master' } }), getIdToken: async () => 'tok' };
  const authCbs = []; let authTimer = null, authFired = false;
  const authObj = { currentUser: null,
    // 진짜 SDK 처럼 — 인증 복원은 한 번 일어나고, 그 순간 등록된 리스너 전부에게 【등록 순서대로 · 같은 때】 알린다.
    onAuthStateChanged: cb => { authCbs.push(cb);
      if (authFired) { Promise.resolve().then(() => cb(window.__GUEST ? null : user)); return () => {}; }
      if (!authTimer) authTimer = setTimeout(() => { authFired = true; authObj.currentUser = window.__GUEST ? null : user; window.__AUTH_T = now();
        authCbs.forEach(f => { try { f(window.__GUEST ? null : user); } catch (e) { (window.__ERR = window.__ERR || []).push('auth: ' + e.message); } }); }, window.__AUTHMS == null ? 150 : window.__AUTHMS);
      return () => {}; },
    signInAnonymously: () => Promise.resolve({ user }), signOut: () => Promise.resolve(), setPersistence: () => Promise.resolve(), signInWithCustomToken: () => Promise.resolve({ user }) };
  window.firebase = { initializeApp: () => ({}), app: () => ({}), apps: [{}],
    auth: Object.assign(() => authObj, { Auth: { Persistence: { LOCAL: 'l' } } }), firestore: fs,
    analytics: () => ({ logEvent: () => {}, setUserProperties: () => {} }),
    storage: () => ({ ref: () => ({ put: () => Promise.resolve(), getDownloadURL: () => Promise.resolve(''), delete: () => Promise.resolve() }), refFromURL: () => ({ delete: () => Promise.resolve() }) }),
    functions: () => ({ httpsCallable: () => () => Promise.resolve({ data: {} }) }) };
})();
