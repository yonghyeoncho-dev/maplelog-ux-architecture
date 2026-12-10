// [2026-12-10 UX 검토 · 비교 시안 화면마다 결정 서랍 · Claude 1] 화면 → 결정 카드 · 지금 보는 안 읽기(detect). panel.js 의 mluxDock 을 부른다.
//   새 시안 · 새 축 0 — 각 시안이 이미 가진 상태(주소 쿼리 · 눌린 버튼)만 읽는다. 빌드(build_ux_pages.js)가 아래 화면에만 items.js · panel.js · mount.js 를 얹는다.
(function(){
  'use strict';
  const q = (k, d) => new URLSearchParams(location.search).get(k) || d;
  const pressed = sel => { const b = document.querySelector(sel); return b ? b.dataset.v || b.dataset.k || '' : ''; };
  const P = location.pathname;
  const at = s => P.endsWith(s);
  let cards = null, from = '', label = '';
  if (at('/c3_review/main.html')) {
    from = 'main'; label = '메인 2.0 비교 화면';
    cards = [
      { id: 'main', detect: { home: () => q('home', 'C'), hs: () => q('hs', '0') } },
      { id: 'frame', detect: { frame: () => q('frame', 'ASIS') } },
      { id: 'nav', detect: { nav: () => q('nav', 'ASIS') } },
      { id: 'ads', detect: { collapse: () => q('collapse', '0') === '1' ? 'collapse' : 'keep' } },
    ];
  } else if (at('/c3_review/') || at('/c3_review/index.html')) {
    from = 'c3'; label = '프레임 · 메뉴 · 통합검색 비교 화면';
    cards = [
      { id: 'frame', detect: { frame: () => q('frame', 'ASIS') } },
      { id: 'nav', detect: { nav: () => q('nav', 'ASIS') } },
      { id: 'search' },
      { id: 'ia', detect: { ia: () => q('ia', 'base') === 'alt' ? 'alt' : 'base' } },
    ];
  } else if (at('/dev_nav_proto_20261210.html')) {
    from = 'navproto'; label = 'GNB · LNB · 메가메뉴 캡처 비교';
    const k = () => pressed('#vt .btn-primary');
    cards = [
      { id: 'nav', detect: { nav: () => { const v = k(); return v === 'D-alt' ? 'D' : v === 'ALL' ? '' : v; } } },
      { id: 'ia', detect: { ia: () => { const v = k(); return v === 'D-alt' ? 'alt' : v && v !== 'ALL' ? 'base' : ''; } } },
    ];
  } else if (at('/ux_review/ad_layout/') || at('/ux_review/ad_layout/index.html')) {
    from = 'ads'; label = '광고 배치 비교';
    cards = [{ id: 'ads', detect: { collapse: () => { const v = pressed('.al-g[data-k="collapse"] [aria-pressed="true"]'); return v === '1' ? 'collapse' : v === '0' ? 'keep' : ''; } } }];
  } else if (at('/timer_v2_20261210/') || at('/timer_v2_20261210/index.html')) {
    from = 'timer'; label = '타이머 2.0';
    cards = [
      { id: 'timer', area: 'timer', areaLabel: '타이머 2.0', groups: ['timer', 'extras'], detect: { timer: () => ({ a: 'A', b: 'B', rec: 'REC' })[q('v', 'b')] || '' } },
      { id: 'svchome' },
    ];
  } else if (at('/timer_v2_20261210/portlet.html')) {
    from = 'portlet'; label = '내 보스 목록형 · 포틀릿형';
    cards = [{ id: 'timer', area: 'layout', areaLabel: '내 보스 보기(목록형 · 포틀릿형)', groups: ['layout'], detect: { layout: () => q('m', 'portlet') === 'list' ? 'list' : 'portlet' } }];
  } else if (at('/timer_v2_20261210/myboss_cd.html')) {
    from = 'myboss'; label = '내 보스 찾기 C · D';
    cards = [{ id: 'timer', area: 'myboss', areaLabel: '내 보스 고르기(C 검색 · D 목록)', groups: ['myboss'], detect: { myboss: () => q('k', 'd').toUpperCase() === 'C' ? 'C' : 'D' } }];
  } else if (at('/dev_myboss_search_20261210.html')) {
    from = 'myboss'; label = '내 보스 찾기 캡처';
    cards = [{ id: 'timer', area: 'myboss', areaLabel: '내 보스 고르기(C 검색 · D 목록)', groups: ['myboss'] }];
  } else if (at('/raid_ux_20261207/') || at('/raid_ux_20261207/index.html') || at('/dev_raid_recruit_20261210.html')) {
    from = 'raid'; label = '공대 UX';
    cards = [{ id: 'raid', area: 'raid', areaLabel: '공대 UX 2차', groups: ['raid2'] }];
  } else if (at('/my_portlet_20261210/') || at('/my_portlet_20261210/index.html')) {
    from = 'my'; label = 'MY 포틀릿';
    cards = [{ id: 'raid', area: 'my', areaLabel: 'MY 메인 고정', groups: ['my'] }];
  } else if (at('/mychar_p134_20261210/') || at('/mychar_p134_20261210/index.html') || at('/mychar_charset_20261208/') || at('/mychar_charset_20261208/index.html')) {
    from = 'mychar'; label = '내 캐릭터';
    cards = [{ id: 'raid', area: 'mychar', areaLabel: '내 캐릭터', groups: [] }];
  } else if (at('/discord_settings_20261210/') || at('/discord_settings_20261210/index.html')) {
    from = 'discord'; label = 'Discord 설정';
    cards = [{ id: 'raid', area: 'discord', areaLabel: 'Discord 설정', groups: ['discord'], detect: { discord: () => ({ an: 'ga-an', ga: 'ga', na: 'na', da: 'da' })[document.body.dataset.v] || '' } }];
  } else if (at('/service_home_20261211/') || at('/service_home_20261211/index.html')) {
    from = 'svchome'; label = '서비스별 홈(공대 · 정산 · 강화·아이템)';
    cards = [{ id: 'svchome', area: 'svchome', areaLabel: '서비스별 홈 시안', groups: ['raidhome', 'settlehome', 'itemhome'], detect: {} }];
  }
  if (!cards || !window.mluxDock) return;
  const me = document.currentScript && document.currentScript.src;
  const review = me ? me.replace(/mount\.js(\?.*)?$/, '') : '';
  const go = () => window.mluxDock(cards, { from, fromLabel: label, reviewHref: review });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
})();
