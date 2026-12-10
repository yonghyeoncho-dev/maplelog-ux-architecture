// ============================================
// 금칙어 로더
// config/forbidden-words/*.txt 를 읽어 검증
// ============================================

(function() {
  let _cachedWords = null;

  const CATEGORIES = ['system', 'scam', 'inappropriate', 'custom'];

  function parseWordFile(text) {
    return text
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .filter(line => !line.startsWith('#'))
      .filter(line => !line.startsWith('──'));
  }

  async function loadForbiddenWords() {
    if (_cachedWords) return _cachedWords;

    const allWords = new Set();

    for (const category of CATEGORIES) {
      try {
        const response = await fetch(`./config/forbidden-words/${category}.txt`);
        if (!response.ok) {
          console.warn(`[금칙어] ${category}.txt 로드 실패 (${response.status})`);
          continue;
        }
        const text = await response.text();
        const words = parseWordFile(text);
        words.forEach(word => {
          const normalized = word.toLowerCase().trim();
          if (normalized.length > 0) allWords.add(normalized);
        });
        console.log(`[금칙어] ${category}.txt: ${words.length}개 로드`);
      } catch (err) {
        console.warn(`[금칙어] ${category} 로드 실패:`, err);
      }
    }

    _cachedWords = Array.from(allWords);
    console.log(`[금칙어] 총 ${_cachedWords.length}개 활성화`);
    return _cachedWords;
  }

  // 금칙어 검증 — 전역으로 노출
  window.validateForbiddenWords = async function(name) {
    if (!name) return { valid: true };

    const words = await loadForbiddenWords();
    const normalized = name.toLowerCase().replace(/\s/g, '');

    for (const word of words) {
      if (normalized.includes(word)) {
        return { valid: false, error: '사용할 수 없는 단어가 포함되어 있습니다.' };
      }
    }

    return { valid: true };
  };

  // ── 디버깅용 전역 함수 ──────────────────────────

  window.testForbiddenWord = async function(word) {
    const result = await window.validateForbiddenWords(word);
    const status = result.valid ? '✅ 사용 가능' : '❌ 차단됨';
    console.log(`${status}: "${word}"`);
    return result.valid;
  };

  window.reloadForbiddenWords = function() {
    _cachedWords = null;
    console.log('[금칙어] 캐시 초기화 완료. 다음 검증부터 새 파일 로드.');
  };

  window.countForbiddenWords = async function() {
    const words = await loadForbiddenWords();
    console.log(`[금칙어] 현재 ${words.length}개 활성화`);
    return words.length;
  };

  // ============================================
  // 메이플 감성 치환 (시발 -> 어머)
  // config/maple-filter.json
  // ============================================
  let _replaceMap = null;   // [[from, to], ...] 길이 내림차순

  async function loadReplaceMap() {
    if (_replaceMap) return _replaceMap;
    try {
      const res = await fetch('./config/maple-filter.json');
      if (!res.ok) { console.warn(`[치환] maple-filter.json 로드 실패 (${res.status})`); _replaceMap = []; return _replaceMap; }
      const json = await res.json();
      const rep = (json && json.replacements) || {};
      _replaceMap = Object.keys(rep)
        .filter(k => k && k !== 'etc')
        .map(k => [k.toLowerCase(), rep[k]])
        .sort((a, b) => b[0].length - a[0].length);  // 긴 단어 우선
      console.log(`[치환] maple-filter ${_replaceMap.length}개 로드`);
    } catch (err) {
      console.warn('[치환] 로드 실패:', err);
      _replaceMap = [];
    }
    return _replaceMap;
  }

  function _escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // 텍스트 내 비속어를 순화어로 치환 (대소문자 무시, 원문 가독성 유지)
  window.purifyText = async function(text) {
    if (!text) return text || '';
    const map = await loadReplaceMap();
    let out = text;
    for (const [from, to] of map) {
      const re = new RegExp(_escapeRe(from), 'gi');
      out = out.replace(re, to);
    }
    return out;
  };

  window.reloadMapleFilter = function() {
    _replaceMap = null;
    console.log('[치환] 캐시 초기화 완료.');
  };
})();
