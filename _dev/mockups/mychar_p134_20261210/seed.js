// [2026-12-10 내 캐릭터 P1 · P3 · P4 목업 · Claude 3] 가짜 DB(_fake_firebase_boot.js 의 window.__DB)에 로그인 U1 의 캐릭터 다섯 · 내 보스 줄을 넣는다. 운영 읽기 0 · 쓰기 0.
//   배열 차례(저장 차례)와 내 캐릭터 화면 차례(대표 계정 묶음 → 대표 → order)가 다르게 — P1 「차례를 내 캐릭터 화면과 같게」가 보이도록.
//   레벨 안 적은 캐릭터 하나(단풍궁수) — 「Lv ?」 · 별빛사제 줄 둘(혼테일 · 자쿰) — P3 이름 바꾸기 흐름. 이름 · 기록은 모두 예시.
(function(){
  const DB = window.__DB; if(!DB) return;
  const u = DB.users && DB.users.find(x => x.id === 'U1'); if(!u) return;
  const now = Date.now(), H = 3600000;
  const c = (name, cls, role, level, account, order) => ({ name, cls, role, level, account, order, manual: true, skillAtk: level ? level * 31 : 0 });
  u.d.myChars = [
    c('새벽검객', '히어로', '전사', 120, 'nexon', 0),      // 0 = 대표
    c('단풍궁수', '보우마스터', '궁수', 0, 'google', 0),   // 레벨 모름
    c('별빛사제', '비숍', '법사', 110, 'nexon', 2),
    c('바다해적', '바이퍼', '해적', 75, 'naver', 0),
    c('구름도적', '나이트로드', '도적', 95, 'nexon', 1),
  ];
  const cb = (name, h) => ({ name, color: 'var(--accent)', cooldownHours: h, reset: '24시간', resetBadge: 'badge-blue', days: [0, 1, 2, 3, 4, 5, 6], custom: true });
  u.d.customBosses = [cb('자쿰', 24), cb('혼테일', 24)];
  u.d.bossTimers = { '혼테일|새벽검객': now - 23.5 * H, '혼테일|별빛사제': now - 20 * H, '자쿰|별빛사제': now - 30 * H, '자쿰|구름도적': now - 26 * H };
  u.d.bossOrder = ['혼테일|새벽검객', '혼테일|별빛사제', '자쿰|별빛사제', '자쿰|구름도적'];
})();
