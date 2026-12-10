// js/roster-text.js — 디스코드 파티편성표 글 읽기 [2026-11-12 · 엔진만 · 화면 없음]
//   붙여 넣은 글 → 파티 묶음 · 직업 · 역할 · 손님 · 빈자리 줄. AI 가 아니라 규칙 파서다(같은 글은 늘 같은 결과).
//   DOM · Firestore · 전역 상태를 쓰지 않는다. 아직 어디서도 싣지 않는다(화면 판에서 붙인다 — capture-party.js 가 들어온 순서와 같다).
//   공개: LzRosterText.parse(text, opts) · LzRosterText.jobNames(JOB_TREE)
//     opts.jobs  = 직업 이름 배열(없으면 app.js JOB_TREE 를 읽는다 — 새 직업 코드를 만들지 않는다)
//     opts.abbr  = { 줄임말: 직업 이름 } — 안 넘기면 기본 표 ABBR(사용자 확인 2026-11-12 · _dev/sample/roster/README.md 와 같은 표). {} 를 넘기면 줄임말 없이 읽는다
//     opts.roles = 아는 역할 낱말(기본 ['유혹']) — 여기 없는 낱말이 직업 자리에 오면 역할로 넣되 「확인 필요」로 세운다(줄임말을 역할로 잘못 읽는 것을 막는다)
//   근거: 설계 _dev/설계/파티편성판_설계_20261112.md 4-1 · 읽기 규칙 _dev/sample/roster/README.md(사용자 답 2026-11-12) · 시험 _dev/tests/roster/편성표글.test.js
//   ★ 읽기 규칙
//     · 파티 머리 = 「N파티」가 든 줄(앞의 이모지 · 「근격」 · 「원격」 같은 앞말은 버린다) · 「미배정」 · 「기타」 = 파티 0 · 「예약손님」 · 「손님」 머리 = 파티 0 + 손님
//     · 사람 줄 A 「직업 - 닉네임」(구분자는 양쪽에 빈칸이 있는 첫 「 - 」) · B 「레벨 직업 닉네임」(앞 숫자 = 레벨 — 버린다)
//     · 직업 자리 낱말: 직업 사전 → 줄임말 → 「격수」(사람 있음 · 직업 미정 · 비숍 외) → 그 밖 = 역할. 「공대장」류는 역할로 넣지 않는다(방장 · 공대 정보에서 끌어온다) → 확인 필요
//     · 「직업 -」(닉네임 없음) = 빈자리 · 직업 없이 아이디만 = 손님(앞에 레벨 숫자는 있어도 된다)
//     · 머리 줄 · 멘션(@…) · 「(수정됨)」 꼬리표 · 빈 줄은 뺀다. 못 읽은 줄은 버리지 않는다 — status 'check'
(function(){
  'use strict';

  var ANY_JOB = ['격수'];                       // 직업 이름이 아니다 — 비숍이 아닌 아무 직업(딜러 칸)
  var NOT_ROLE = ['공대장', '부공대장', '파티장', '원정대장', '방장'];   // 저장 칸 role 에 쓰지 않는 말
  var DEFAULT_ROLES = ['유혹'];
  // [2026-11-12 사용자 확인] 직업 줄임말 — 이 일곱만. 「다크」 · 「캡」은 일부러 뺐다(캡틴은 전체 이름 그대로 · 사전에 있다). 값은 JOB_TREE 표기 그대로
  //   ★ 「숍」 = 비숍 — 「격수 = 비숍 외」 규칙과 엮인다. 표를 고치면 시험(_dev/tests/roster/편성표글.test.js)의 숍 · 격수 줄을 같이 본다
  var ABBR = { '나로': '나이트로드', '보마': '보우마스터', '불독': '아크메이지(불,독)', '썬콜': '아크메이지(썬,콜)', '닼나': '다크나이트', '배메': '배틀메이지', '숍': '비숍' };

  function jobNames(tree){
    var out = [];
    if(!tree) return out;
    Object.keys(tree).forEach(function(cat){ Object.keys(tree[cat]).forEach(function(tier){ tree[cat][tier].forEach(function(j){ out.push(j[0]); }); }); });
    return out;
  }
  // 글자 · 숫자 · 빈칸과 줄 판정에 쓰는 기호만 남긴다(이모지 · 장식 기호 제거)
  function plain(s){ return String(s).replace(/[^\p{L}\p{N}\s()\[\]\/\-@.,:~_]/gu, ' ').replace(/\s+/g, ' ').trim(); }
  function clean(line){
    return String(line).replace(/\(\s*수정됨\s*\)/g, ' ')                // 디스코드 꼬리표
      .replace(/(^|\s)@\S+/g, ' ')                                        // 멘션
      .replace(/\s+/g, ' ').trim();
  }
  // 파티 머리 → {party, guest} · 아니면 null
  function headOf(line){
    var p = plain(line);
    if(/^(미배정|기타)$/.test(p)) return { party: 0, guest: false };
    if(/^(예약\s*손님|손님)\s*:?$/.test(p)) return { party: 0, guest: true };
    // 앞말 둘까지(근격 · 원격 …) + 「N파티」 + 뒤의 인원 표기((6명) · 5/6) — 그 밖의 글자가 붙으면 머리가 아니다
    var m = /^(?:[^\s\d]\S*\s+){0,2}(\d{1,2})\s*파티(?:\s*[(\[]?\s*\d+\s*(?:명|\/\s*\d+)\s*[)\]]?)?$/.exec(p);
    return m ? { party: Number(m[1]), guest: false } : null;
  }

  function parse(text, opts){
    opts = opts || {};
    var jobs = opts.jobs || (typeof JOB_TREE !== 'undefined' ? jobNames(JOB_TREE) : []);   // eslint-disable-line no-undef
    var abbr = opts.abbr || ABBR, roles = opts.roles || DEFAULT_ROLES;
    var isJob = {}; jobs.forEach(function(j){ isJob[j] = 1; });
    // 직업 자리 낱말 → {cls} | {any} | {role, sure} | {bad}
    function word(w){
      if(isJob[w]) return { cls: w };
      if(Object.prototype.hasOwnProperty.call(abbr, w) && abbr[w]) return { cls: abbr[w] };
      if(ANY_JOB.indexOf(w) >= 0) return { any: w };
      if(NOT_ROLE.indexOf(w) >= 0) return { bad: true };
      return { role: w, sure: roles.indexOf(w) >= 0 };
    }
    var res = { rows: [], parties: [], dropped: [] };
    var cur = null;   // 지금 파티 머리
    function push(raw, o){
      var row = { party: cur ? cur.party : 0, name: o.name || '', cls: o.cls || '', role: o.role || '',
        guest: !!(o.guest || (cur && cur.guest && !o.vacant)), vacant: !!o.vacant, raw: raw, status: o.check ? 'check' : 'ok' };
      if(o.note) row.note = o.note;
      res.rows.push(row);
    }
    function check(raw){ push(raw, { check: true }); }
    // 직업 자리 낱말 w 와 이름 name(없으면 빈자리)으로 한 줄
    function person(raw, w, name){
      var k = word(w);
      if(k.bad) return check(raw);
      var o = { name: name || '', vacant: !name };
      if(k.cls) o.cls = k.cls;
      if(k.any) o.note = k.any;
      if(k.role){ o.role = k.role; if(!k.sure) o.check = true; }
      push(raw, o);
    }

    String(text == null ? '' : text).split(/\r?\n/).forEach(function(line0){
      var raw = line0.trim();
      if(!raw) return;
      var head = headOf(raw);
      if(head){ cur = head; if(res.parties.indexOf(head.party) < 0) res.parties.push(head.party); return; }
      var line = clean(raw).replace(/^[^\p{L}\p{N}]+/u, '');   // 줄 앞 장식(이모지 · 글머리 기호)만 뗀다 — 닉네임 안의 기호는 그대로 둔다
      if(!line){ res.dropped.push(raw); return; }
      // A — 「직업 - 닉네임」 · 「직업 -」(빈자리)
      var a = /^(.*?)\s+-(?:\s+(.*))?$/.exec(line);
      if(a){
        var left = a[1].replace(/^\d{1,3}\s+/, '').trim(), right = (a[2] || '').trim();
        if(!left || /\s/.test(left)){ if(cur) check(raw); else res.dropped.push(raw); return; }
        if(!cur){ check(raw); return; }   // 파티 머리보다 앞에 온 사람 줄 — 버리지 않는다
        person(raw, left, right);
        return;
      }
      // B — 「레벨 직업 닉네임」 · 「(레벨) 아이디」(손님)
      var t = line.split(' ').filter(Boolean);
      var hadLv = t.length > 1 && /^\d{1,3}$/.test(t[0]);
      if(hadLv) t.shift();
      if(!cur){
        // 머리 줄(「11/12 혼테일 …」 · 「@공대원 …」)은 뺀다. 사람 줄 꼴(레벨 + 직업 + 이름)만 확인 필요로 남긴다
        if(hadLv && t.length === 2 && (word(t[0]).cls || word(t[0]).any)) check(raw); else res.dropped.push(raw);
        return;
      }
      if(t.length === 1){
        var k1 = word(t[0]);
        if(/^\d+$/.test(t[0]) || k1.cls || k1.any || k1.bad) check(raw);     // 숫자만 · 직업만(구분자 없는 빈자리인지 알 수 없다)
        else push(raw, { name: t[0], guest: true });                           // 직업 없이 아이디만 = 손님
        return;
      }
      if(t.length === 2){ person(raw, t[0], t[1]); return; }
      check(raw);   // 낱말이 많다 — 사람이 본다
    });
    return res;
  }

  window.LzRosterText = { parse: parse, jobNames: jobNames, ABBR: ABBR };
})();
