// [2026-12-10 메인 2.0 비교 · Claude 3] 가짜 DB(_fake_firebase_boot.js 의 window.__DB)에 고확 「예시」 기록을 넣는다 — 메인 시안 모두가 같은 고확 칸을 보게(빈 칸이면 첫 화면 비교가 틀어진다).
//   운영 읽기 0 · 쓰기 0. 닉네임 · 말 · 횟수는 모두 「예시」(실측 아님). 아이템 이름 · 코드는 item-pop.json 에 있는 실제 아이템.
//   실시간 검색어는 C6 실측 표본(하루 59건 · 2줄)과 같은 「2줄」 — 3줄 미만 숨김 규칙이 보이게.
(function(){
  const DB = window.__DB; if(!DB) return;
  const now = Date.now(), ts = ms => ({ toMillis: () => ms, seconds: Math.floor(ms / 1000), toDate: () => new Date(ms) });
  const W = 'unconfirmed';
  const IT = [[2044706, '아대 공격력 주문서 65%'], [1302109, '플레어 소드'], [1092049, '드래곤 칸쟈르'], [1082138, '다크 아날린'], [1072361, '리버스 그라베'], [1402009, '나무 야구 방망이']];
  const SAY = ['팝니다 귓 주세요', '삽니다 가격 제시', '교환 원해요', '급처합니다'];
  DB.gohwak = Array.from({ length: 14 }, (_, i) => { const it = IT[i % IT.length];
    return { id: 'G' + i, d: { world: W, ts: ts(now - (i * 4 + 1) * 60000), ch: String(1 + i % 6), nick: '예시닉' + (i + 1), msg: '[예시] ' + it[1] + ' ' + SAY[i % SAY.length], item: it[1], itemId: it[0], type: 'gohwak' } }; });
  DB.meta = (DB.meta || []).concat([{ id: 'gohwak_status', d: { world: W, alive: true, lastBeat: ts(now - 30000) } }]);
  DB.gohwakRank = [{ id: W, d: { updatedAt: ts(now - 120000), windowH: 24,
    mentions: { rows: IT.map((x, i) => ({ c: x[0], n: x[1], cnt: 9 - i, r: i + 1 })) },
    keywords: { rows: [{ k: '예시 검색어 하나', cnt: 2, r: 1 }, { k: '예시 검색어 둘', cnt: 2, r: 2 }] },
    live: { src: 'search', windowH: 3, rows: [{ t: 'k', k: '예시 검색어 하나', q: 2, s: 2, r: 1 }, { t: 'k', k: '예시 검색어 둘', q: 2, s: 2, r: 2 }] } } }];
})();
// 개인 상자(메인 C안 · 개인화 띠)용 — 로그인 U1 의 보스 기록 셋 · 받을 몫 둘(예시). 운영 읽기 · 쓰기 0.
(function(){
  const DB = window.__DB; if(!DB) return;
  const now = Date.now(), H = 3600000, u = DB.users && DB.users.find(x => x.id === 'U1'); if(!u) return;
  const cb = (name, h) => ({ name, color: 'var(--accent)', cooldownHours: h, reset: h > 24 ? Math.round(h / 24) + '일' : '24시간', resetBadge: 'badge-blue', days: [0, 1, 2, 3, 4, 5, 6], custom: true });
  u.d.customBosses = [cb('자쿰', 24), cb('혼테일', 24), cb('베르가모트', 168)];
  // 같은 보스 · 캐릭터 둘(키 「보스|캐릭터」 · TB_SEP) — 상자가 캐릭터 이름으로 가르는지 보이게(C2)
  u.d.bossTimers = { '자쿰': now - 25 * H, '혼테일|새벽검객': now - 23.5 * H, '혼테일|별빛사제': now - 20 * H, '베르가모트': now - 72 * H };
  u.d.bossOrder = ['자쿰', '혼테일|새벽검객', '혼테일|별빛사제', '베르가모트'];
  (DB.sheets || []).filter(s => s.id === 'S12' || s.id === 'S13').forEach(s => { s.d.participants[0].paid = false; });
})();
