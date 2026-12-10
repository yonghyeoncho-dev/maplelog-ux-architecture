// 공대 UX 프로토타입(2차) — 화면 · 상태 전환. 운영 코드(js/app.js)와 무관 · 네트워크 쓰기 0.
// 역할 이름은 운영 코드 그대로(guild_master 공대장 · vice_guild_master 부공대장 · member 공대원). 「운영진」 = 공대장 + 부공대장.
// 정산은 새 엔진이 아니다 — 기존 정산시트(sheets)를 공대(raidId)로 모아 보여 주기만 한다. 수정 · 지급 체크 · 분배 완료는 작성자만.
(function(){
'use strict';
const D = window.RX_DATA;
const ME = D.ME;
const ROLE = {leader:'공대장', vice:'부공대장', member:'공대원'};
const TABS = [['home','홈'],['schedule','일정'],['members','공대원'],['party','파티 편성'],['settle','정산'],['log','활동 기록'],['settings','설정']];
const OLD_TABS = {overview:'home', members:'members', sheets:'settle', sheet:'settle', settlements:'settle', guests:'members', applicants:'members', discord:'settings', settings:'settings', trash:'settings'};
const ASSET = '../../../assets/';
const CUR_MONTH = '2026-12';

let S;
function freshState(persona){
  return { persona: persona || 'member', rsvp:{}, applied:{}, rejectedMine:{}, joined:{}, left:{}, kicked:{}, approved:{}, rejected:{}, extraApps:{},
    party:{}, partyDone:{}, pay:{}, payDone:{}, sel:null, open:{}, extraSessions:{}, extraNotices:{}, canceled:{}, mercs:{}, created:{},
    welcome:null, filter:{boss:'all', kind:'all', open:false, q:''}, stf:{month:'all', boss:'all', state:'all', mine:false},
    memFam:'all', partySess:{}, swOpen:false, lastRaid:null, showTags:true, oldLink:null };
}
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
S = freshState(lsGet('rx-persona') || 'member');
if(!D.personas[S.persona]) S.persona = 'member';

const esc = v => String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function man(n){ n = Math.round(n); if(n>=10000){ const e=Math.floor(n/10000), r=n%10000; return e+'억'+(r?' '+r.toLocaleString('ko-KR')+'만':''); } return n.toLocaleString('ko-KR')+'만'; }
const bossImg = (k, cls) => `<img class="${cls||'rx-boss'}" src="${ASSET}boss/${D.BOSS[k].img}.png?v=20260830d" alt="" width="40" height="40">`;
const famOf = job => D.FAM_OF[job] || 'b';
const jobBdg = (job, opt) => `<span class="job-bdg" data-f="${opt&&opt.need?'q':famOf(job)}" title="${esc(job)}${opt&&opt.need?' 모집':''}">${D.FAM_SHORT[famOf(job)]||'?'}</span>`;
const TAGTXT = {exist:'기존 기능', part:'기존 일부', new:'신규 제안'};
const tag = st => `<span class="rx-tag" data-st="${st}">${TAGTXT[st]}</span>`;
const persona = () => D.personas[S.persona];
function findRaid(id){ return D.raids[id] || S.created[id] || null; }
function memberships(){
  const base = persona().member.filter(m=>!S.left[m.raid]);
  Object.keys(S.joined).forEach(id => { if(!S.left[id] && !base.find(m=>m.raid===id)) base.push({raid:id, role:S.joined[id]}); });
  return base;
}
function myRole(rid){ const m = memberships().find(x=>x.raid===rid); return m ? m.role : null; }
const isOps = rid => ['leader','vice'].includes(myRole(rid));
function nameOf(id){ if(id===ME) return D.myChars[0].name; if(id && id.startsWith('ap-')) return id.slice(3); return (D.PEOPLE[id]||{}).name || id; }
function jobOf(id){ if(id===ME) return D.myChars[0].job; return (D.PEOPLE[id]||{}).job || '히어로'; }
function meChar(){ const c = D.myChars[0]; return {id:ME, name:c.name, job:c.job, fam:famOf(c.job), lv:c.lv, rate:88}; }
function members(raid){
  const role = myRole(raid.id);
  let list = raid.members.map(m=>Object.assign({}, m)).filter(m=>!S.kicked[raid.id+'|'+m.id]);
  if(role === 'leader') list.forEach(m=>{ if(m.role==='leader') m.role='vice'; });
  if(role) list.unshift(Object.assign(meChar(), {role}));
  allApps(raid).forEach(a=>{ if(S.approved[raid.id+'|'+a.name] && !S.kicked[raid.id+'|ap-'+a.name]) list.push({id:'ap-'+a.name, name:a.name, job:a.job, fam:famOf(a.job), lv:a.lv, role:'member', rate:null}); });
  return list;
}
const isMemberId = (raid, id) => members(raid).some(m=>m.id===id);
function allApps(raid){ return raid.applicants.concat(S.extraApps[raid.id]||[]); }
function pendingApps(raid){ return allApps(raid).filter(a=>!S.approved[raid.id+'|'+a.name] && !S.rejected[raid.id+'|'+a.name]); }

// ── 일정 · 응답 ──
function sessions(raid, withCanceled){ return raid.sessions.concat(S.extraSessions[raid.id]||[]).filter(s=>withCanceled || !S.canceled[s.id]).sort((a,b)=>a.date<b.date?-1:1); }
function upcoming(raid){ return sessions(raid).filter(s=>dday(s.date)>=0); }
function myRsvp(sess){ return sess.id in S.rsvp ? S.rsvp[sess.id] : sess.mine; }
function rsvpOf(sess, m){ return m.id===ME ? myRsvp(sess) : (sess.rsvp[m.id] || null); }
function mercsOf(sess){ return (S.mercs[sess.id]||[]).map((x,i)=>({id:'m:'+sess.id+i, name:x.name, job:x.job, fam:famOf(x.job), merc:true})); }
function yesList(sess, raid){ return members(raid).filter(m=>rsvpOf(sess,m)==='yes').concat(mercsOf(sess)); }
function counts(sess, raid){ const c = {yes:0, maybe:0, no:0, none:0}; members(raid).forEach(m=>{ c[rsvpOf(sess,m)||'none']++; }); c.yes += mercsOf(sess).length; return c; }
function dday(date){ const a = new Date(D.TODAY+'T00:00:00'), b = new Date(date+'T00:00:00'); return Math.round((b-a)/864e5); }
function ddayTxt(n){ return n===0?'오늘':n===1?'내일':n<0?'지남':'D-'+n; }
function longDate(s){ const [,m,d] = s.date.split('-').map(Number); return `${m}월 ${d}일 ${s.dow}요일 ${s.time}`; }
function shortDate(s){ const [,m,d] = s.date.split('-').map(Number); return `${m}.${String(d).padStart(2,'0')}`; }
const md = iso => { const [,m,d] = iso.split('-'); return `${+m}.${d}`; };

// ── 정산(기존 시트를 공대로 모음) ──
function sheetsOf(raid){ return (raid.sheets||[]).slice().sort((a,b)=>a.date<b.date?1:-1); }
function calc(st){ const cost = D.COST_LABELS.reduce((a,[k])=>a+(st[k]||0),0), dist = st.total - cost; return {cost, dist, per: Math.floor(dist / st.parts.length)}; }
// 분배 완료(payDoneAt) = 작성자의 결재. 미지급이 남아도 누를 수 있다(기존 동작 「완료 · 미지급 n」) — 지급 여부는 줄마다 따로 본다
const isDone = st => !!(st.payDone || S.payDone[st.id]);
const isFinal = st => st.state==='final';
function basePaid(st, pid){
  if(st.payDone) return true;   // 데이터상 완료 시트는 모두 지급된 예시
  if(!isFinal(st)) return false;
  if(pid===ME) return st.mine==='paid';
  const others = st.parts.filter(p=>p!==ME), quota = st.paid - (st.parts.includes(ME) && st.mine==='paid' ? 1 : 0);
  return others.indexOf(pid) < quota;
}
function isPaid(st, pid){ const k = st.id+'|'+pid; return k in S.pay ? S.pay[k] : basePaid(st, pid); }
function paidCount(st){ return st.parts.filter(p=>isPaid(st,p)).length; }
function stState(st){ return !isFinal(st) ? 'est' : isDone(st) ? 'done' : 'paying'; }
function stBadge(st){
  const s = stState(st);
  if(s==='done'){ const left = st.parts.length - paidCount(st); return left ? `<span class="sh-badge is-est">분배 완료 · 미지급 ${left}</span>` : `<span class="sh-badge is-done">분배 완료</span>`; }
  if(s==='paying') return `<span class="sh-badge is-est">분배 중 ${paidCount(st)}/${st.parts.length}</span>`;
  return `<span class="sh-badge is-draft">${st.state==='est'?'예상':'작성 중'}</span>`;
}
function myShare(st){ if(!st.parts.includes(ME)) return null; if(!isFinal(st)) return 'est'; return isPaid(st, ME) ? 'paid' : 'unpaid'; }
function myUnpaid(raid){ if(!myRole(raid.id)) return {sum:0,n:0}; let sum=0,n=0; sheetsOf(raid).forEach(st=>{ if(myShare(st)==='unpaid'){ sum+=calc(st).per; n++; } }); return {sum,n}; }
// 미지급 = 확정 시트의 지급 안 된 줄(분배 완료 뒤 남은 줄 포함 · 시트 칩과 같은 판정 _stPaidTarget && !_stPaidDone)
function raidLeft(raid){ let sum=0, ppl=0, n=0; sheetsOf(raid).forEach(st=>{ if(isFinal(st)){ const left = st.parts.length - paidCount(st); if(left>0){ sum += left*calc(st).per; ppl += left; n++; } } }); return {sum,ppl,n}; }
function unpaidByPerson(raid){ const m = {}; sheetsOf(raid).forEach(st=>{ if(!isFinal(st)) return; const per = calc(st).per; st.parts.forEach(p=>{ if(!isPaid(st,p)){ (m[p] = m[p]||{sum:0,n:0}); m[p].sum += per; m[p].n++; } }); }); return Object.entries(m).sort((a,b)=>b[1].sum-a[1].sum); }
function monthSum(raid, ym){ const l = sheetsOf(raid).filter(st=>isFinal(st) && st.date.startsWith(ym)); return {n:l.length, dist:l.reduce((a,st)=>a+calc(st).dist,0), paying:l.filter(st=>stState(st)==='paying').length}; }
function recentAttend(raid){ const e = Object.entries(raid.attend).filter(([d])=>d>='11-09'); return {all:e.length, y:e.filter(([,v])=>v==='y').length}; }

function toast(msg){ const t = document.getElementById('rxToast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(()=>{ t.hidden = true; }, 2800); }
const PROTO_MSG = '프로토타입 — 실제로 저장되거나 전송되지 않습니다';
function go(h){ if(location.hash === h) render(); else location.hash = h; }

// ── 헤더 · 탑메뉴(운영 순서 그대로) ──
const NAV = [['items','강화 시뮬','inventory_2'],['settlement','정산시트','calculate'],['trade','아이템 거래소','storefront'],['seat','자리 거래','event_seat'],
  ['timer','타이머','timer'],['find','공대 찾기','search'],['my','내 공대','shield'],['myst','내 정산내역','receipt_long'],['mychar','내 캐릭터','person']];
function renderChrome(route){
  const act = route.name==='find' || route.name==='recruit' ? 'find' : route.name==='psheet' ? 'myst' : 'my';
  document.getElementById('rxNav').innerHTML = NAV.map(([id,label,icon]) =>
    `<button type="button" class="nav-item${id===act?' active':''}" data-nav="${id}"${id===act?' aria-current="page"':''} title="${label}"><span class="nav-icon"><span class="material-icons">${icon}</span></span><span class="nav-label">${label}</span></button>`).join('');
  document.getElementById('rxAuth').innerHTML = persona().login
    ? `<button type="button" class="rx-user" data-act="persona-panel" title="프로토타입 사용자 상태 바꾸기"><span class="rx-ava" aria-hidden="true">새</span><span class="rx-user-nm">새벽검객</span></button>`
    : `<button class="discord-btn" type="button" data-act="login"><span class="material-icons" aria-hidden="true">login</span>로그인</button>`;
  document.getElementById('themeIcon').textContent = document.documentElement.getAttribute('data-theme')==='dark' ? 'light_mode' : 'dark_mode';
  document.getElementById('mobilePageTitle').textContent = act==='find' ? '공대 찾기' : act==='myst' ? '정산' : '내 공대';
}

// ── 공대 머리 · 탭 · 전환 ──
function raidHead(raid, tab){
  const role = myRole(raid.id), ms = memberships(), mem = members(raid);
  const swItems = ms.map(m=>{ const r = findRaid(m.raid), nx = upcoming(r)[0], up = myUnpaid(r);
    return `<button type="button" class="rx-sw-item${r.id===raid.id?' is-cur':''}" data-go="#raid/${r.id}/${tab}" role="menuitem">
      ${bossImg(r.boss,'rx-sw-boss')}<span class="rx-sw-tx"><b>${esc(r.name)}</b><small>${ROLE[m.role]} · ${nx?esc(shortDate(nx)+'('+nx.dow+') '+nx.time):'일정 없음'}</small></span>
      ${up.sum?`<span class="rx-sw-due" title="미수령 분배금">${man(up.sum)}</span>`:''}</button>`; }).join('');
  return `<section class="rx-head">
    ${bossImg(raid.boss,'rx-boss rx-boss-lg')}
    <div class="rx-head-id">
      <h1 class="rx-head-nm">${esc(raid.name)}</h1>
      <div class="rx-head-meta"><span class="rx-kind" data-k="${raid.kind}">${raid.kind} 공대</span><span>공대원 ${mem.length}명</span><span>${esc(raid.days)}</span>${role?`<span class="rx-role" data-r="${role}">${ROLE[role]}</span>`:''}</div>
    </div>
    <div class="rx-head-acts">
      ${isOps(raid.id)?`<button type="button" class="btn btn-fill btn-sm" data-act="invite-copy" data-raid="${raid.id}"><span class="material-icons" aria-hidden="true">link</span>초대 링크</button>`:''}
      <div class="rx-sw">
        <button type="button" class="btn btn-fill btn-sm rx-sw-btn" data-act="sw-toggle" aria-haspopup="menu" aria-expanded="${S.swOpen}">공대 전환<span class="material-icons" aria-hidden="true">expand_more</span></button>
        <div class="rx-sw-dd" role="menu" ${S.swOpen?'':'hidden'}>
          <div class="rx-sw-h">내 공대 ${ms.length} <small>· 보던 탭 그대로 전환 · ↑↓ 이동</small></div>${swItems}
          <div class="rx-sw-sep"></div>
          ${ms.length>1?`<button type="button" class="rx-sw-link" data-go="#my" role="menuitem"><span class="material-icons" aria-hidden="true">dashboard</span>내 공대 모아보기</button>`:''}
          <button type="button" class="rx-sw-link" data-go="#find" role="menuitem"><span class="material-icons" aria-hidden="true">search</span>공대 찾기</button>
          <button type="button" class="rx-sw-link" data-go="#create" role="menuitem"><span class="material-icons" aria-hidden="true">add</span>공대 만들기</button>
        </div>
      </div>
    </div>
  </section>
  <nav class="rx-tabs" aria-label="공대 메뉴">${TABS.map(([id,label])=>{
    const badge = id==='members' && isOps(raid.id) ? pendingApps(raid).length : id==='settle' && myUnpaid(raid).n ? myUnpaid(raid).n : 0;
    return `<a href="#raid/${raid.id}/${id}" class="rx-tab${id===tab?' is-on':''}"${id===tab?' aria-current="page"':''}>${label}${badge?`<span class="rx-tab-n">${badge}</span>`:''}</a>`; }).join('')}</nav>`;
}

// ── 공용 조각 ──
function rsvpSeg(sess, size){
  const v = myRsvp(sess);
  const b = (val, label, icon) => `<button type="button" class="rx-seg-b" data-v="${val}" aria-pressed="${v===val}" data-act="rsvp" data-sess="${sess.id}" data-val="${val}"><span class="material-icons" aria-hidden="true">${icon}</span>${label}</button>`;
  return `<div class="rx-seg${size==='lg'?' rx-seg-lg':''}" role="group" aria-label="내 참가 응답">${b('yes','참가','check_circle')}${b('maybe','미정','help')}${b('no','불참','cancel')}</div>`;
}
function famMix(list){ const c = {w:0,m:0,a:0,t:0,p:0}; list.forEach(m=>{ if(c[m.fam]!=null) c[m.fam]++; }); return c; }
function famChips(c){ return `<div class="rx-fam">${Object.keys(c).map(f=>`<span class="rx-fam-i" title="${D.FAM_NAME[f]}"><span class="job-bdg" data-f="${f}">${D.FAM_SHORT[f]}</span>${c[f]}</span>`).join('')}</div>`; }
function famBar(c){ return `<div class="rx-fambar" role="img" aria-label="${Object.keys(c).map(f=>D.FAM_NAME[f]+' '+c[f]).join(', ')}">${Object.keys(c).filter(f=>c[f]).map(f=>`<span data-f="${f}" style="flex:${c[f]}"></span>`).join('')}</div>`; }
function capState(c, sess){ const dn = dday(sess.date); if(c.yes > sess.cap) return {k:'over', n:c.yes-sess.cap}; if(c.yes < sess.cap && dn<=3 && c.yes < sess.cap*0.75) return {k:'short', n:sess.cap-c.yes}; return {k:'ok'}; }
function capChip(cs){ return cs.k==='short' ? `<span class="rx-short"><span class="material-icons" aria-hidden="true">warning</span>인원 부족 · ${cs.n}명 더 필요</span>` : cs.k==='over' ? `<span class="rx-short rx-over"><span class="material-icons" aria-hidden="true">group_add</span>정원 초과 ${cs.n}명 · 대기</span>` : ''; }
function sheetRow(raid, st, opt){
  const s = stState(st), c = calc(st), ms = myShare(st), w = st.writer===ME ? '나' : nameOf(st.writer);
  return `<li><a class="rx-row rx-st-row" href="#raid/${raid.id}/sheet/${st.id}">
    ${opt&&opt.icon?bossImg(raid.boss,'rx-sw-boss'):`<span class="rx-row-d rx-st-d">${md(st.date)}</span>`}
    <span class="rx-row-t">${esc(opt&&opt.icon?raid.name+' · '+st.title:st.title)}<small>${opt&&opt.icon?md(st.date)+' · ':''}${st.parts.length}명 · 판매 ${s==='est'?'(예상) ':''}${man(st.total)} · 작성 ${esc(w)}</small></span>
    <span class="rx-st-per">${s==='est'?'<span class="rx-sub">금액 미확정</span>':`인당 <b>${man(c.per)}</b>`}</span>
    ${ms&&ms!=='est'?`<span class="rx-st-me" data-s="${ms}">${ms==='paid'?'내 몫 받음':'내 몫 미수령'}</span>`:''}
    ${stBadge(st)}<span class="material-icons rx-chev" aria-hidden="true">chevron_right</span>
  </a></li>`;
}

// ── 홈 ──
function nextBlock(raid){
  const ops = isOps(raid.id), list = upcoming(raid), sess = list[0];
  if(!sess){
    return `<section class="rx-sec rx-next is-empty">
      <div class="rx-sec-h"><h2>다음 공대 일정</h2>${tag('new')}</div>
      <div class="rx-empty"><span class="material-icons" aria-hidden="true">event_available</span>
        <p><b>아직 정해진 일정이 없어요.</b><br>${ops?(raid.kind==='정기'?'요일과 시간을 정하면 매주 일정이 자동으로 생깁니다.':'날짜를 정해 공대원에게 참가 응답을 받아 보세요.'):'공대장이 일정을 만들면 여기에 보이고 디스코드로 알려 드려요.'}</p>
        ${ops?`<button type="button" class="btn btn-primary" data-act="new-session" data-raid="${raid.id}">첫 일정 만들기</button>`:''}</div></section>`;
  }
  const c = counts(sess, raid), dn = dday(sess.date), cs = capState(c, sess);
  const need = raid.recruit.need.map(n=>`<span class="rx-need-i">${jobBdg(n.job,{need:1})}${esc(n.job)} ${n.n}</span>`).join('');
  return `<section class="rx-sec rx-next">
    <div class="rx-sec-h"><h2>다음 공대 일정</h2><span class="rx-dd${dn<=1?' is-soon':''}">${ddayTxt(dn)}</span>${tag('new')}</div>
    <div class="rx-next-when">${esc(longDate(sess))}</div>
    <div class="rx-next-sub">${esc(D.BOSS[sess.boss].name)} · 원정대 정원 ${sess.cap}명${list.length>1?` · 그다음 ${esc(shortDate(list[1]))}(${list[1].dow})`:''}</div>
    <div class="rx-prog">
      <div class="rx-prog-l"><span>참가 <b>${c.yes}</b> / ${sess.cap}명</span>${cs.k!=='ok'?capChip(cs):`<span class="rx-sub">미정 ${c.maybe} · 불참 ${c.no}${ops?` · 미응답 ${c.none}`:''}</span>`}</div>
      <div class="rx-bar${cs.k==='short'?' is-short':''}" role="progressbar" aria-label="참가 인원" aria-valuemin="0" aria-valuemax="${sess.cap}" aria-valuenow="${c.yes}"><span style="width:${Math.min(100, c.yes/sess.cap*100)}%"></span></div>
    </div>
    <div class="rx-next-mix"><span class="rx-lbl">참가 구성</span>${famChips(famMix(yesList(sess,raid)))}${need?`<span class="rx-need">모집 ${need}</span>`:''}</div>
    <div class="rx-next-acts">${rsvpSeg(sess,'lg')}<span class="rx-sp"></span>
      ${ops?`<button type="button" class="btn btn-fill" data-act="nudge" data-sess="${sess.id}" ${c.none?'':'disabled'}>미응답 ${c.none}명에게 알림</button>`:''}
      <a class="btn btn-fill" href="#raid/${raid.id}/schedule">일정 상세</a></div>
  </section>`;
}
function statsBlock(raid){
  const ra = recentAttend(raid);
  if(isOps(raid.id)){
    const left = raidLeft(raid), fs = sheetsOf(raid).filter(isFinal), avg = fs.length ? (fs.reduce((a,s)=>a+s.parts.length,0)/fs.length).toFixed(1) : 0;
    return `<section class="rx-sec rx-stats" aria-label="공대 현황">
      <div class="rx-stat"><span class="rx-lbl">최근 4주 진행</span><b class="rx-big">${ra.all}회</b><span class="rx-sub">평균 참가 ${avg}명</span></div>
      <a class="rx-stat rx-stat-link" href="#raid/${raid.id}/settle"><span class="rx-lbl">분배 남은 금액</span><b class="rx-big rx-gold">${left.sum?man(left.sum):'0'}</b><span class="rx-sub">${left.n?`${left.n}건 · ${left.ppl}명 미지급`:'모두 지급'}</span></a>
      <a class="rx-stat rx-stat-link" href="#raid/${raid.id}/members"><span class="rx-lbl">공대원</span><b class="rx-big">${members(raid).length}명</b><span class="rx-sub">신청 대기 ${pendingApps(raid).length}</span></a>
      <div class="rx-stats-tag">${tag('part')}</div></section>`;
  }
  const up = myUnpaid(raid);
  return `<section class="rx-sec rx-stats" aria-label="내 현황">
    <div class="rx-stat"><span class="rx-lbl">최근 4주 참여</span><b class="rx-big">${ra.y}회</b><span class="rx-sub">진행 ${ra.all}회 중</span></div>
    <a class="rx-stat rx-stat-link" href="#raid/${raid.id}/settle"><span class="rx-lbl">미수령 분배금</span><b class="rx-big rx-gold">${up.sum?man(up.sum):'0'}</b><span class="rx-sub">${up.n?`${up.n}건 · 정산 보기`:'모두 받았어요'}</span></a>
    <a class="rx-stat rx-stat-link" href="#raid/${raid.id}/log"><span class="rx-lbl">내 참가율</span><b class="rx-big rx-ok">${ra.all?Math.round(ra.y/ra.all*100)+'%':'—'}</b><span class="rx-sub">${ra.all?`최근 ${ra.all}회 기준`:'아직 기록 없음'}</span></a>
    <div class="rx-stats-tag">${tag('part')}</div></section>`;
}
function todoBlock(raid){
  if(!isOps(raid.id)) return '';
  const items = [], apps = pendingApps(raid), nx = upcoming(raid)[0];
  if(apps.length) items.push(['how_to_reg', `참가 신청 <b>${apps.length}건</b> 승인 대기`, `#raid/${raid.id}/members`, '확인']);
  if(nx){ const c = counts(nx, raid); if(c.none) items.push(['schedule', `${shortDate(nx)} 일정 미응답 <b>${c.none}명</b>`, `#raid/${raid.id}/schedule`, '보기']);
    if(!S.partyDone[nx.id]) items.push(['group_work', `${shortDate(nx)} 파티 편성 전`, `#raid/${raid.id}/party`, '편성']); }
  sheetsOf(raid).filter(st=>stState(st)==='paying').forEach(st=>items.push(['payments', `${md(st.date)} 정산 분배 <b>${paidCount(st)}/${st.parts.length}</b> · 작성 ${esc(st.writer===ME?'나':nameOf(st.writer))}`, `#raid/${raid.id}/sheet/${st.id}`, '보기']));
  if((raid.suspect||[]).length) items.push(['link_off', `공대 연결이 빠진 정산 <b>${raid.suspect.length}건</b>`, `#raid/${raid.id}/settle`, '확인']);
  if(!raid.recruit.open && members(raid).length < 6) items.push(['campaign', '모집 글이 닫혀 있어요 — 공대 찾기에 공개', `#raid/${raid.id}/settings`, '설정']);
  if(!nx) items.push(['event', '첫 일정을 만들어 공대원에게 알려 주세요', 'act:new-session', '만들기']);
  if(members(raid).length < 6) items.push(['person_add', `공대원 ${members(raid).length}명 — 초대 링크로 모아 보세요`, 'act:invite-copy', '링크 복사']);
  if(!items.length) items.push(['task_alt', '지금 처리할 일이 없어요', '', '']);
  return `<section class="rx-sec rx-todo" aria-label="운영할 일">
    <div class="rx-sec-h"><h2>운영할 일</h2><span class="rx-sub">공대장 · 부공대장에게만 보여요</span>${tag('new')}</div>
    <ul class="rx-todo-l">${items.map(([ic,txt,href,btn])=>`<li><span class="material-icons" aria-hidden="true">${ic}</span><span class="rx-todo-t">${txt}</span>${btn?(href.startsWith('act:')?`<button type="button" class="btn btn-sec btn-sm" data-act="${href.slice(4)}" data-raid="${raid.id}">${btn}</button>`:`<a class="btn btn-sec btn-sm" href="${href}">${btn}</a>`):''}</li>`).join('')}</ul>
  </section>`;
}
function noticeBlock(raid){
  const list = (S.extraNotices[raid.id]||[]).concat(raid.notices);
  return `<section class="rx-sec rx-notice">
    <div class="rx-sec-h"><h2>공대 공지</h2>${tag('new')}<span class="rx-sp"></span>${isOps(raid.id)?`<button type="button" class="btn-link" data-act="new-notice" data-raid="${raid.id}">공지 쓰기</button>`:''}</div>
    ${list.length?`<ul class="rx-list">${list.slice(0,3).map((n,i)=>{ const k='n'+raid.id+i, op=S.open[k];
      return `<li><button type="button" class="rx-row" data-act="toggle" data-k="${k}" aria-expanded="${!!op}">${n.pin?'<span class="material-icons rx-pin" aria-label="고정">push_pin</span>':''}<span class="rx-row-t">${esc(n.t)}</span><span class="rx-row-d">${esc(n.d)}</span></button>${op?`<p class="rx-row-body">${esc(n.body)}</p>`:''}</li>`; }).join('')}</ul>`
      :`<p class="rx-none">아직 공지가 없어요.${isOps(raid.id)?' 첫 공지로 운영 규칙이나 정산 방식을 적어 두면 새 공대원이 덜 묻습니다.':''}</p>`}
  </section>`;
}
function weekBlock(raid){
  const days = ['월','화','수','목','금','토','일'], base = new Date('2026-12-07T00:00:00'), ss = sessions(raid);
  const cells = days.map((dw,i)=>{ const d = new Date(base.getTime()+i*864e5), iso = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const s = ss.find(x=>x.date===iso), today = iso===D.TODAY;
    return s ? `<a href="#raid/${raid.id}/schedule" class="rx-wk-d has${today?' is-today':''}" title="${esc(D.BOSS[s.boss].name+' '+s.time)}"><small>${dw}</small><b>${d.getDate()}</b><i data-v="${myRsvp(s)||'none'}"></i></a>`
             : `<span class="rx-wk-d${today?' is-today':''}"><small>${dw}</small><b>${d.getDate()}</b></span>`; }).join('');
  const thisWeek = ss.filter(s=>dday(s.date)>=0 && dday(s.date)<7);
  return `<section class="rx-sec rx-week">
    <div class="rx-sec-h"><h2>이번 주 일정</h2>${tag('new')}</div>
    <div class="rx-wk">${cells}</div>
    <p class="rx-wk-sum">${thisWeek.length?thisWeek.map(s=>`${s.dow} ${s.time} ${esc(D.BOSS[s.boss].name)}`).join(' · '):'이번 주 일정이 없어요'}</p>
    <p class="rx-wk-key"><i data-v="yes"></i>참가 <i data-v="maybe"></i>미정 <i data-v="none"></i>미응답</p>
  </section>`;
}
function viewHome(raid){
  const ms = monthSum(raid, CUR_MONTH), list = sheetsOf(raid).slice(0,3);
  const welcome = S.welcome===raid.id ? `<div class="rx-banner" role="status"><span class="material-icons" aria-hidden="true">celebration</span><span>${myRole(raid.id)==='leader'?`<b>${esc(raid.name)}을(를) 만들었어요.</b> 모집 글을 공개하고 초대 링크로 공대원을 모아 보세요.`:`<b>${esc(raid.name)}에 합류했어요.</b> 다음 일정에 참가 응답을 남기면 공대장이 파티를 짤 때 반영됩니다.`}</span><span class="rx-sp"></span><button type="button" class="btn-text" data-act="welcome-off" aria-label="닫기"><span class="material-icons">close</span></button></div>` : '';
  return `${welcome}${todoBlock(raid)}
  <div class="rx-grid">
    <div class="rx-col-main">${nextBlock(raid)}
      <section class="rx-sec rx-recent"><div class="rx-sec-h"><h2>최근 정산</h2>${tag('part')}<span class="rx-sub">12월 확정 ${ms.n}건${ms.paying?` · 분배 중 ${ms.paying}`:''}${ms.dist?` · 분배 대상 ${man(ms.dist)}`:''}</span><span class="rx-sp"></span><a class="btn-link" href="#raid/${raid.id}/settle">전체 보기</a></div>
        ${list.length?`<ul class="rx-list rx-st">${list.map(st=>sheetRow(raid, st)).join('')}</ul>`:'<p class="rx-none">아직 이 공대에 연결된 정산이 없어요. 공대원 누구든 정산시트를 이 공대로 연결해 쓰면 여기에 모입니다.</p>'}
      </section>
    </div>
    <div class="rx-col-side">${statsBlock(raid)}${noticeBlock(raid)}${weekBlock(raid)}</div>
  </div>`;
}

// ── 일정 ──
function viewSchedule(raid){
  const ops = isOps(raid.id), list = sessions(raid, true);
  const rows = list.map((s,i)=>{ const cancel = !!S.canceled[s.id], c = counts(s, raid), dn = dday(s.date), k = 'ss'+s.id, op = !cancel && (k in S.open ? S.open[k] : i===0), cs = capState(c, s);
    const yes = yesList(s, raid), inList = yes.slice(0, s.cap), wait = yes.slice(s.cap);
    const li = m => `<li${m.id===ME?' class="is-me"':''}>${jobBdg(m.job)}<span>${esc(m.name)}</span>${m.merc?'<span class="rx-merc">용병</span>':''}<small>${esc(m.job)}</small></li>`;
    const groups = [['yes','참가',inList],['wait','대기',wait],['maybe','미정',null],['no','불참',null],['none','미응답',null]].map(([v,l,arr])=>{
      if(v==='wait' && !wait.length) return '';
      const ms = arr || members(raid).filter(m=>(rsvpOf(s,m)||'none')===v);
      if(v==='none' && !ops) return `<div class="rx-rg"><div class="rx-rg-h">${l} <b>${ms.length}</b></div><p class="rx-sub">미응답 명단은 운영진에게만 보여요</p></div>`;
      return `<div class="rx-rg"><div class="rx-rg-h">${l} <b>${ms.length}</b>${v==='wait'?' '+tag('new'):''}</div><ul>${ms.map(li).join('')||'<li class="rx-sub">없음</li>'}</ul></div>`; }).join('');
    return `<li class="rx-ss${op?' is-open':''}${cancel?' is-cancel':''}">
      <div class="rx-ss-row">
        <button type="button" class="rx-ss-date" data-act="toggle" data-k="${k}" aria-expanded="${op}" ${cancel?'disabled':''}><b>${shortDate(s)}</b><small>${s.dow}</small></button>
        <button type="button" class="rx-ss-main" data-act="toggle" data-k="${k}" aria-expanded="${op}" ${cancel?'disabled':''}>
          <span class="rx-ss-t">${esc(D.BOSS[s.boss].name)} ${s.time}${s.note?` <small class="rx-sub">${esc(s.note)}</small>`:''}${cancel?'<span class="sh-badge is-draft">취소됨</span>':`<span class="rx-dd${dn<=1?' is-soon':''}">${ddayTxt(dn)}</span>${capChip(cs)}`}</span>
          ${cancel?'<span class="rx-sub">공대원에게 취소 알림이 나갔어요 · 응답은 기록으로만 남습니다</span>':`<span class="rx-ss-bar"><span class="rx-bar${cs.k==='short'?' is-short':''}"><span style="width:${Math.min(100,c.yes/s.cap*100)}%"></span></span><small>참가 ${c.yes}/${s.cap} · 미정 ${c.maybe}</small></span>`}
        </button>
        ${cancel?(ops?`<button type="button" class="btn btn-fill btn-sm" data-act="uncancel" data-sess="${s.id}">취소 되돌리기</button>`:''):rsvpSeg(s)}
      </div>
      ${op?`<div class="rx-ss-body">${groups}</div>${ops?`<div class="rx-ss-ops"><a class="btn btn-fill btn-sm" href="#raid/${raid.id}/party">파티 편성</a><button type="button" class="btn btn-fill btn-sm" data-act="nudge" data-sess="${s.id}" ${c.none?'':'disabled'}>미응답 ${c.none}명 알림</button><button type="button" class="btn btn-fill btn-sm" data-act="merc" data-sess="${s.id}" data-raid="${raid.id}">용병 추가</button><button type="button" class="btn btn-fill btn-sm" data-act="proto">일정 고치기</button><span class="rx-sp"></span><button type="button" class="btn btn-fill-danger btn-sm" data-act="cancel-sess" data-sess="${s.id}">일정 취소</button></div>`:(myRsvp(s)==='no'&&dday(s.date)<=1?`<p class="rx-sub rx-ss-hint">하루 안에 불참으로 바꿨어요 — 대타를 구했다면 공대장에게 알려 주세요. ${tag('new')}</p>`:'')}`:''}
    </li>`; }).join('');
  return `<section class="rx-sec">
    <div class="rx-sec-h"><h2>일정 · 참가 신청</h2>${tag('new')}<span class="rx-sp"></span>${ops?`<button type="button" class="btn btn-primary btn-sm" data-act="new-session" data-raid="${raid.id}">일정 만들기</button>`:''}</div>
    <p class="rx-sec-desc">${raid.kind==='정기'&&raid.days!=='일정 미정'?`정기 일정 <b>${esc(raid.days)}</b> — 매주 회차가 자동으로 생기고, 공대원은 회차마다 참가 · 미정 · 불참을 고릅니다. 정원을 넘으면 늦게 응답한 사람부터 대기로 갑니다.`:'임시 공대는 날짜를 정할 때마다 회차를 만듭니다.'}</p>
    ${list.length?`<ul class="rx-ss-l">${rows}</ul>`:`<div class="rx-empty"><span class="material-icons" aria-hidden="true">event_available</span><p><b>아직 일정이 없어요.</b></p>${ops?`<button type="button" class="btn btn-primary" data-act="new-session" data-raid="${raid.id}">첫 일정 만들기</button>`:''}</div>`}
  </section>
  <section class="rx-sec rx-note"><span class="material-icons" aria-hidden="true">info</span><p>보스 젠 · 입장 시각 · 쿨타임은 기존 <b>타이머</b>와 디스코드 알림 탭이 그대로 맡습니다. 일정은 「언제 모이나」, 타이머는 「언제 들어갔나」 — 둘을 섞지 않습니다. ${tag('exist')}</p></section>`;
}

// ── 공대원 ──
function viewMembers(raid){
  const ops = isOps(raid.id), all = members(raid), mix = famMix(all), apps = pendingApps(raid);
  const list = S.memFam==='all' ? all.slice() : all.filter(m=>m.fam===S.memFam);
  const order = {leader:0, vice:1, member:2};
  list.sort((a,b)=>(order[a.role]-order[b.role]) || (a.id===ME?-1:b.id===ME?1:0));
  return `${ops?`<section class="rx-sec">
      <div class="rx-sec-h"><h2>참가 신청</h2><span class="rx-cnt">${apps.length}</span>${tag('exist')}<span class="rx-sp"></span><button type="button" class="btn btn-fill btn-sm" data-act="invite-copy" data-raid="${raid.id}"><span class="material-icons" aria-hidden="true">link</span>초대 링크 복사</button></div>
      ${apps.length?`<ul class="rx-list rx-apps">${apps.map(a=>`<li><div class="rx-app-who">${jobBdg(a.job)}<b>${esc(a.name)}</b><small>${esc(a.job)} · Lv ${a.lv} · ${esc(a.when)}</small></div><p class="rx-app-msg">${esc(a.msg)}</p><div class="rx-app-acts"><button type="button" class="btn btn-fill-danger btn-sm" data-act="reject" data-raid="${raid.id}" data-name="${esc(a.name)}">거절</button><button type="button" class="btn btn-primary btn-sm" data-act="approve" data-raid="${raid.id}" data-name="${esc(a.name)}">승인</button></div></li>`).join('')}</ul>`
        :`<p class="rx-none">대기 중인 신청이 없어요. ${raid.recruit.open?'모집 글이 공대 찾기에 공개되어 있습니다.':'모집이 닫혀 있어요 — 설정에서 공대 찾기에 공개할 수 있습니다.'}</p>${raid.recruit.open?`<button type="button" class="btn-link" data-act="proto-app" data-raid="${raid.id}">프로토타입: 신청 1건 도착시키기</button>`:''}`}
    </section>`:''}
  <section class="rx-sec">
    <div class="rx-sec-h"><h2>직업 구성</h2>${tag('new')}</div>
    ${all.length?famBar(mix):''}
    <div class="rx-comp">${famChips(mix)}${raid.recruit.need.length?`<span class="rx-need">모집 중 ${raid.recruit.need.map(n=>`<span class="rx-need-i">${jobBdg(n.job,{need:1})}${esc(n.job)} ${n.n}</span>`).join('')}</span>`:''}</div>
  </section>
  <section class="rx-sec">
    <div class="rx-sec-h"><h2>공대원 명단</h2><span class="rx-cnt">${all.length}</span>${tag('exist')}</div>
    <div class="rx-filter" role="group" aria-label="계열 거르기">${[['all','전체']].concat(Object.keys(D.FAM_NAME).map(f=>[f,D.FAM_NAME[f]])).map(([f,l])=>`<button type="button" class="rx-chip" aria-pressed="${S.memFam===f}" data-act="mem-fam" data-f="${f}">${l}${f!=='all'?` ${mix[f]}`:''}</button>`).join('')}</div>
    <div class="rx-tbl${ops?' has-more':''}" role="table" aria-label="공대원 명단">
      <div class="rx-tr rx-th" role="row"><span role="columnheader">캐릭터</span><span role="columnheader">직업</span><span role="columnheader">Lv</span><span role="columnheader">역할</span><span role="columnheader">참가율</span>${ops?'<span role="columnheader"><span class="rx-vh">메뉴</span></span>':''}</div>
      ${list.map(m=>`<div class="rx-tr${m.id===ME?' is-me':''}" role="row"><span role="cell" class="rx-td-nm">${jobBdg(m.job)}<b>${esc(m.name)}</b>${m.id===ME?'<small class="rx-me">나</small>':''}</span><span role="cell" class="rx-td-job">${esc(m.job)}</span><span role="cell" class="rx-td-lv">Lv ${m.lv}</span><span role="cell"><span class="rx-role" data-r="${m.role}">${ROLE[m.role]}</span></span><span role="cell">${m.rate==null?'<span class="rx-sub">새로 합류</span>':`<span class="rx-rate"><span class="rx-bar rx-bar-s"><span style="width:${m.rate}%"></span></span>${m.rate}%</span>`}</span>${ops?`<span role="cell">${m.id!==ME&&m.role!=='leader'?`<button type="button" class="btn-text rx-more" data-act="member-menu" data-raid="${raid.id}" data-id="${m.id}" aria-label="${esc(m.name)} 관리"><span class="material-icons">more_vert</span></button>`:''}</span>`:''}</div>`).join('')}
    </div>
    <p class="rx-sub rx-mt">참가율 = 최근 회차 중 「참가」로 응답하고 그 회차 정산 명단에 오른 비율 ${tag('new')}</p>
  </section>`;
}

// ── 파티 편성 ──
function autoParty(raid, sess){
  const yes = yesList(sess, raid).slice(0, sess.cap);
  const k = Math.max(1, Math.ceil(yes.length/6)), parties = Array.from({length:k},()=>[]);
  const pri = m => m.job==='비숍' ? 0 : m.fam==='w' ? 1 : m.fam==='m' ? 2 : 3;
  yes.slice().sort((a,b)=>pri(a)-pri(b)).forEach((m,i)=>{ const row = Math.floor(i/k), idx = row%2 ? k-1-(i%k) : i%k; parties[idx].push(m.id); });
  S.party[sess.id] = parties;
}
function viewParty(raid){
  const ops = isOps(raid.id), list = upcoming(raid);
  if(!list.length) return `<section class="rx-sec"><div class="rx-sec-h"><h2>파티 편성</h2>${tag('new')}</div><div class="rx-empty"><span class="material-icons" aria-hidden="true">group_work</span><p><b>편성할 일정이 없어요.</b><br>일정을 만들고 참가 응답이 모이면 그 인원으로 파티를 짭니다.</p></div></section>`;
  const sid = S.partySess[raid.id] && list.find(s=>s.id===S.partySess[raid.id]) ? S.partySess[raid.id] : list[0].id, sess = list.find(s=>s.id===sid);
  const yesAll = yesList(sess, raid), yes = yesAll.slice(0, sess.cap), byId = {}; yesAll.forEach(m=>byId[m.id]=m);
  const parties = S.party[sid] || null, done = !!S.partyDone[sid];
  const assigned = new Set((parties||[]).flat()), pool = yes.filter(m=>!assigned.has(m.id));
  const chip = m => `<button type="button" class="rx-pm${S.sel===m.id?' is-sel':''}${m.id===ME?' is-me':''}" ${ops&&!done?`data-act="pick" data-id="${m.id}"`:'disabled'} aria-pressed="${S.sel===m.id}">${jobBdg(m.job)}<span>${esc(m.name)}</span>${m.merc?'<span class="rx-merc">용병</span>':''}<small>${esc(m.job)}</small></button>`;
  const sessSel = `<div class="rx-filter" role="group" aria-label="일정 고르기">${list.map(s=>`<button type="button" class="rx-chip" aria-pressed="${s.id===sid}" data-act="party-sess" data-raid="${raid.id}" data-sess="${s.id}">${shortDate(s)}(${s.dow}) ${s.time} · 참가 ${counts(s,raid).yes}</button>`).join('')}</div>`;
  if(!ops && !done){
    return `<section class="rx-sec"><div class="rx-sec-h"><h2>파티 편성</h2>${tag('new')}</div>${sessSel}
      <div class="rx-empty"><span class="material-icons" aria-hidden="true">hourglass_top</span><p><b>아직 편성 전이에요.</b><br>공대장이 편성을 확정하면 내 파티가 여기 표시되고 디스코드로 알려 드려요.</p>
      <button type="button" class="btn-link" data-act="proto-party" data-raid="${raid.id}" data-sess="${sid}">프로토타입: 편성된 모습 보기</button></div></section>`;
  }
  const myParty = parties ? parties.findIndex(p=>p.includes(ME)) : -1;
  return `<section class="rx-sec">
    <div class="rx-sec-h"><h2>파티 편성</h2>${tag('part')}${done?'<span class="sh-badge is-done">편성 확정</span>':''}<span class="rx-sp"></span>
      ${ops&&!done?`<button type="button" class="btn btn-fill btn-sm" data-act="auto-party" data-raid="${raid.id}" data-sess="${sid}">자동 편성</button><button type="button" class="btn btn-primary btn-sm" data-act="party-done" data-sess="${sid}" ${parties&&!pool.length?'':'disabled'}>편성 확정 · 알림</button>`:''}
      ${ops&&done?`<button type="button" class="btn btn-fill btn-sm" data-act="party-edit" data-sess="${sid}">다시 편성</button>`:''}
    </div>
    ${sessSel}
    ${yesAll.length>sess.cap?`<p class="rx-sec-desc">${capChip({k:'over',n:yesAll.length-sess.cap})} 정원 ${sess.cap}명까지만 편성합니다. 대기: ${yesAll.slice(sess.cap).map(m=>esc(m.name)).join(', ')}</p>`:''}
    ${!ops&&myParty>=0?`<p class="rx-banner rx-banner-s"><span class="material-icons" aria-hidden="true">flag</span><span>나는 <b>${myParty+1}파티</b>입니다.</span></p>`:''}
    ${ops&&!done?`<p class="rx-sec-desc">${S.sel&&byId[S.sel]?`<b>${esc(byId[S.sel].name)}</b> 선택됨 — 옮길 파티의 「여기로」를 누르세요.`:'이 회차에 「참가」한 사람(용병 포함)만 나옵니다. 「자동 편성」은 비숍을 파티마다 먼저 나누고 계열을 고르게 섞습니다. 캐릭터를 누른 뒤 파티의 「여기로」로 옮길 수 있어요. 한 파티 6명.'}</p>`:''}
    ${ops&&!done?`<div class="rx-pool"><div class="rx-pool-h">미배정 <b>${pool.length}</b> / 편성 대상 ${yes.length}</div><div class="rx-pool-l">${pool.map(chip).join('')||'<span class="rx-sub">모두 배정했어요</span>'}</div></div>`:''}
    <div class="rx-parties">${(parties || Array.from({length:Math.max(1,Math.ceil(yes.length/6))},()=>[])).map((p,i)=>{ const pm = p.map(id=>byId[id]).filter(Boolean);
      return `<div class="rx-party${i===myParty?' is-mine':''}">
        <div class="rx-party-h"><b>${i+1}파티</b><small>${pm.length}/6</small>${pm.length&&!pm.some(m=>m.job==='비숍')?'<span class="rx-short" title="비숍 없음"><span class="material-icons" aria-hidden="true">warning</span>비숍 없음</span>':''}<span class="rx-sp"></span>${ops&&!done&&S.sel?`<button type="button" class="btn btn-sec btn-sm" data-act="move" data-sess="${sid}" data-raid="${raid.id}" data-p="${i}">여기로</button>`:''}</div>
        <div class="rx-party-l">${pm.map(chip).join('')}${Array.from({length:Math.max(0,6-pm.length)},()=>'<span class="rx-pm is-empty">빈 자리</span>').join('')}</div>
        ${pm.length?famChips(famMix(pm)):''}
      </div>`; }).join('')}</div>
    <div class="rx-party-foot"><span class="rx-sub">지금 편성은 공대원 탭(1~5파티 + 기타) · 타이머 원정대 명단(6) · 정산시트(6) 세 곳에 따로 있습니다. 회차 편성 하나를 타이머 · 정산시트가 이어받게 하는 것이 목표입니다(파티 수 상한은 운영자 확인 대기).</span>${tag('part')}<span class="rx-sp"></span><button type="button" class="btn btn-fill btn-sm" data-act="proto" ${done?'':'disabled'}>타이머로 보내기</button></div>
  </section>`;
}

// ── 정산 탭 ──
function viewSettle(raid){
  const ops = isOps(raid.id), up = myUnpaid(raid), left = raidLeft(raid), f = S.stf, all = sheetsOf(raid);
  let list = all;
  if(f.month!=='all') list = list.filter(st=>st.date.startsWith(f.month));
  if(f.boss!=='all') list = list.filter(st=>st.boss===f.boss);
  if(f.state!=='all') list = list.filter(st=>stState(st)===f.state);
  if(f.mine) list = list.filter(st=>st.parts.includes(ME) || st.writer===ME);
  const months = [...new Set(all.map(st=>st.date.slice(0,7)))], bosses = [...new Set(all.map(st=>st.boss))];
  const cum = all.filter(isFinal).reduce((a,st)=>a+calc(st).dist,0), ms = monthSum(raid, CUR_MONTH);
  const groups = {}; list.forEach(st=>{ (groups[st.date.slice(0,7)] = groups[st.date.slice(0,7)]||[]).push(st); });
  const byPerson = unpaidByPerson(raid), mine = byPerson.find(([id])=>id===ME);
  const last = upcoming(raid)[0];
  return `<section class="rx-sec rx-stats rx-stats-row">
      <div class="rx-stat"><span class="rx-lbl">내 미수령 분배금</span><b class="rx-big rx-gold">${up.sum?man(up.sum):'0'}</b><span class="rx-sub">${up.n?up.n+'건 — 작성자가 지급 체크하면 사라져요':'모두 받았어요'}</span></div>
      <div class="rx-stat"><span class="rx-lbl">공대 전체 미지급</span><b class="rx-big">${left.sum?man(left.sum):'0'}</b><span class="rx-sub">${left.n?left.n+'건 · '+left.ppl+'명':'모두 지급'}</span></div>
      <div class="rx-stat"><span class="rx-lbl">12월 분배 대상</span><b class="rx-big">${man(ms.dist)}</b><span class="rx-sub">확정 ${ms.n}건 · 누적 ${man(cum)}</span></div>
      <div class="rx-stats-tag">${tag('new')}</div>
    </section>
    ${ops&&(raid.suspect||[]).length?`<section class="rx-sec rx-warnbox"><span class="material-icons" aria-hidden="true">link_off</span><div><b>공대 연결이 빠진 것 같은 정산 ${raid.suspect.length}건</b><p class="rx-sub">${raid.suspect.map(u=>`${md(u.date)} 「${esc(u.title)}」 · 작성 ${esc(nameOf(u.writer))} · 참여 ${u.parts}명 중 공대원 ${u.ofMembers}명`).join(' / ')}<br>연결은 작성자만 할 수 있어요(남의 시트를 공대에 묶지 않습니다). 작성자에게 연결을 부탁하는 알림을 보낼 수 있어요.</p></div><span class="rx-sp"></span><button type="button" class="btn btn-fill btn-sm" data-act="proto">작성자에게 연결 요청</button>${tag('new')}</section>`:''}
    <section class="rx-sec">
      <div class="rx-sec-h"><h2>정산 목록</h2>${tag('part')}<span class="rx-sub">이 공대에 연결된 정산시트 — 누가 썼든 모입니다</span><span class="rx-sp"></span><button type="button" class="btn btn-fill btn-sm" data-act="start-sheet" data-raid="${raid.id}">이 공대로 정산 쓰기</button></div>
      <div class="rx-filter" role="group" aria-label="달">${['all'].concat(months).map(m=>`<button type="button" class="rx-chip" aria-pressed="${f.month===m}" data-act="stf" data-k="month" data-v="${m}">${m==='all'?'전체 기간':(+m.slice(5))+'월'}</button>`).join('')}
        <span class="rx-fsep" aria-hidden="true"></span>${['all','paying','done','est'].map(s=>`<button type="button" class="rx-chip" aria-pressed="${f.state===s}" data-act="stf" data-k="state" data-v="${s}">${({all:'모든 상태',paying:'분배 중',done:'분배 완료',est:'작성 중 · 예상'})[s]}</button>`).join('')}
        ${bosses.length>1?`<span class="rx-fsep" aria-hidden="true"></span>`+['all'].concat(bosses).map(b=>`<button type="button" class="rx-chip" aria-pressed="${f.boss===b}" data-act="stf" data-k="boss" data-v="${b}">${b==='all'?'모든 보스':esc(D.BOSS[b].name)}</button>`).join(''):''}
        <label class="rx-chk"><input type="checkbox" ${f.mine?'checked':''} data-act="stf-mine"> 내가 낀 정산만</label></div>
      ${Object.keys(groups).length?Object.entries(groups).map(([m,arr])=>`<div class="rx-mgrp"><div class="rx-mgrp-h">${+m.slice(5)}월 <span class="rx-sub">${arr.length}건 · 분배 대상 ${man(arr.filter(isFinal).reduce((a,st)=>a+calc(st).dist,0))}</span></div><ul class="rx-list rx-st">${arr.map(st=>sheetRow(raid, st)).join('')}</ul></div>`).join('')
        :(all.length?'<p class="rx-none">조건에 맞는 정산이 없어요.</p>':'<p class="rx-none">아직 이 공대에 연결된 정산이 없어요. 공대를 마친 뒤 누구든 정산시트를 이 공대로 연결해 쓰면 여기에 모이고, 내 몫과 지급 여부가 함께 보입니다.</p>')}
      <p class="rx-sub rx-mt">「작성 중 · 예상」 정산은 금액이 확정되지 않아 위 합계 · 미수령에 세지 않습니다. 「분배 완료」는 작성자가 분배를 마쳤다고 표시한 상태로 정산 확정과 다르고, 미지급이 남아 있을 수 있어요(남은 금액은 계속 셉니다).</p>
    </section>
    <section class="rx-sec">
      <div class="rx-sec-h"><h2>${ops?'공대원별 미수령':'내 미수령'}</h2>${tag('new')}<span class="rx-sub">${ops?'분배 중인 정산 기준 · 공대장 · 부공대장에게만 전체가 보여요':'다른 공대원의 미수령은 운영진에게만 보여요'}</span></div>
      ${ops?(byPerson.length?`<ul class="rx-list rx-owe">${byPerson.map(([id,v])=>`<li><span class="rx-owe-nm">${jobBdg(jobOf(id))}<b>${esc(nameOf(id))}</b>${id===ME?'<small class="rx-me">나</small>':''}${!isMemberId(raid,id)?'<small class="rx-left">탈퇴</small>':''}</span><span class="rx-sub">${v.n}건</span><b class="rx-gold">${man(v.sum)}</b></li>`).join('')}</ul>`:'<p class="rx-none">미지급이 없어요.</p>')
        :(mine?`<p class="rx-owe-me"><b class="rx-big rx-gold">${man(mine[1].sum)}</b><span class="rx-sub">${mine[1].n}건 · 정산마다 작성자가 다를 수 있어요 — 정산을 눌러 작성자를 확인하세요</span></p>`:'<p class="rx-none">받을 금액이 없어요.</p>')}
    </section>
    ${ops?`<section class="rx-sec rx-flow">
      <div class="rx-sec-h"><h2>공대 끝나고 정산하기</h2>${tag('part')}</div>
      <ol class="rx-steps"><li class="is-done"><b>참가 응답</b><small>회차에서 모임</small></li><li class="is-done"><b>파티 편성</b><small>타이머로 보내기</small></li><li class="is-cur"><b>정산시트</b><small>이 공대로 연결 · 명단 미리 채움</small></li><li><b>확정</b><small>참여자에게 DM</small></li><li><b>분배</b><small>작성자가 지급 체크</small></li></ol>
      <div class="rx-flow-acts"><span class="rx-sub">${last?`${shortDate(last)}(${last.dow}) 참가 ${counts(last,raid).yes}명으로`:'다음 회차 참가자로'} 정산시트를 엽니다 — 기존 「명단으로 정산 시작」 · 확정 DM · 지급 체크 · 분배 완료를 그대로 쓰고, 공대 연결(raidId)만 자동으로 붙입니다.</span><span class="rx-sp"></span><button type="button" class="btn btn-primary" data-act="start-sheet" data-raid="${raid.id}">이 회차 참가자로 정산 시작</button></div>
    </section>`:''}`;
}

// ── 정산시트 보기(공대 소속 · 읽기 전용 / 작성자 편집) ──
function viewSheet(raid, sid){
  const st = sheetsOf(raid).find(x=>x.id===sid);
  if(!st) return denied('이 공대에 연결된 정산이 아니에요', '주소가 바뀌었거나 작성자가 연결을 풀었을 수 있어요.', `#raid/${raid.id}/settle`, '정산 목록');
  const writer = st.writer===ME, s = stState(st), c = calc(st), done = isDone(st), allPaid = paidCount(st)===st.parts.length;
  const banner = !isFinal(st)
    ? `<div class="rx-perm-b is-est"><span class="material-icons" aria-hidden="true">edit_note</span><span><b>${st.state==='est'?'예상 정산':'작성 중'}</b> —${esc(st.note||'금액이 확정되지 않았어요')}. 아래 금액은 예상이고, 공대 합계 · 미수령에 세지 않습니다.${writer?'':' 작성자만 고칠 수 있어요.'}</span></div>`
    : writer ? `<div class="rx-perm-b is-mine"><span class="material-icons" aria-hidden="true">edit</span><span><b>내가 작성한 정산</b> — 지급 체크 · 분배 완료는 여기서 할 수 있어요. 금액 · 품목 수정은 정산시트에서(확정 뒤 수정 정책은 그대로).${!isOps(raid.id)?` 공대원이 쓴 시트를 공대에 연결하는 것은 지금 규칙상 공대장 · 부공대장만 됩니다 — 이 장면은 규칙 변경 뒤의 모습 ${tag('new')}`:''}</span></div>`
    : `<div class="rx-perm-b"><span class="material-icons" aria-hidden="true">lock</span><span><b>읽기 전용</b> — 이 정산은 ${esc(nameOf(st.writer))} 님이 작성했어요. 수정 · 지급 체크 · 확정은 작성자만 할 수 있습니다${isOps(raid.id)?'(공대장 · 부공대장도 같음)':''}.</span></div>`;
  const rows = st.parts.map(p=>{ const pd = isPaid(st,p), k = st.id+'|'+p, gone = p!==ME && !isMemberId(raid,p);
    return `<div class="rx-tr${p===ME?' is-me':''}" role="row"><span role="cell" class="rx-td-nm">${jobBdg(jobOf(p))}<b>${esc(nameOf(p))}</b>${p===ME?'<small class="rx-me">나</small>':''}${gone?'<small class="rx-left">탈퇴</small>':''}</span>
      <span role="cell">${s==='est'?'<span class="rx-sub">예상</span> ':''}${man(c.per)}</span>
      <span role="cell">${s==='est'?'<span class="rx-sub">—</span>':writer&&!done?`<label class="rx-pay-chk"><input type="checkbox" ${pd?'checked':''} data-act="pay" data-k="${k}"> 지급</label>`:`<span class="rx-pay-s" data-s="${pd?'paid':'unpaid'}">${pd?'지급':'미지급'}</span>`}</span></div>`; }).join('');
  return `<a class="btn-link rx-back" href="#raid/${raid.id}/settle"><span class="material-icons" aria-hidden="true">arrow_back</span>정산 목록</a>
  <section class="rx-sec">
    <div class="rx-sheet-h">${bossImg(st.boss,'rx-boss')}<div><h2 class="rx-sheet-t">${md(st.date)} ${esc(st.title)} ${stBadge(st)}</h2>
      <p class="rx-head-meta"><span>작성 ${esc(writer?'나('+nameOf(ME)+')':nameOf(st.writer))}</span><span>참여 ${st.parts.length}명</span><span>공대 ${esc(raid.name)}</span></p></div>
      <span class="rx-sp"></span>${tag('exist')}</div>
    ${banner}
    <div class="rx-sheet-g">
      <dl class="rx-calc" aria-label="분배 계산 — 정산시트 화면 표기">
        <div><dt>총 매출</dt><dd>${s==='est'?'<small>예상</small> ':''}${man(st.total)}</dd></div>
        <div class="is-cost"><dt>− 총 수수료</dt><dd>${man(st.fee||0)}</dd></div>
        <div class="is-sum"><dt>총 순수익</dt><dd>${man(st.total-(st.fee||0))}</dd></div>
        ${(st.cutter||st.merc||st.etc)?`<div class="is-cost"><dt>− 기타 지출<small class="rx-calc-sub">${[['cutter','정산자 수고비'],['merc','용병비'],['etc','기타']].filter(([k])=>st[k]).map(([k,l])=>l+' '+man(st[k])).join(' · ')} · 칸 구성 운영자 확인</small></dt><dd>${man((st.cutter||0)+(st.merc||0)+(st.etc||0))}</dd></div>`:''}
        <div><dt>인센 합계 · 벌금 합계</dt><dd>0 · 0</dd></div>
        <div class="is-sum"><dt>실제 분배(조정된 풀)</dt><dd>${man(c.dist)}</dd></div>
        <div><dt>참여 인원</dt><dd>${st.parts.length}명</dd></div>
        <div class="is-per"><dt>1인당 평균</dt><dd class="rx-gold">${man(c.per)}</dd></div>
      </dl>
      <div class="rx-sheet-pay">
        <div class="rx-sec-h"><h3>지급</h3>${s!=='est'?`<span class="rx-sub">${paidCount(st)}/${st.parts.length}명 지급</span>`:''}<span class="rx-sp"></span>${writer&&s==='paying'?`<button type="button" class="btn btn-fill btn-sm" data-act="proto">안 받은 분 문구 복사</button>`:''}</div>
        <div class="rx-tbl rx-paytbl" role="table" aria-label="참여자 지급"><div class="rx-tr rx-th" role="row"><span role="columnheader">참여자</span><span role="columnheader">몫</span><span role="columnheader">지급</span></div>${rows}</div>
        <p class="rx-sub rx-mt">계산식 · 수수료 · 수고비 · 용병비 정책은 기존 정산시트 그대로입니다(이 화면은 보여 주기만). 이름만 적힌 줄은 계정에 자동으로 붙이지 않습니다.</p>
      </div>
    </div>
    <div class="rx-sheet-acts">
      <button type="button" class="btn btn-fill" data-act="proto">${writer?'정산시트에서 편집':'정산시트에서 보기(읽기 전용)'}</button>
      <span class="rx-sp"></span>
      ${writer&&s==='paying'?`<button type="button" class="btn btn-primary" data-act="pay-done" data-sid="${st.id}">분배 완료${allPaid?'':` (미지급 ${st.parts.length-paidCount(st)})`}</button>`:''}
      ${done?`<span class="rx-sub">분배 완료 — 이후 줄 체크는 잠깁니다(기존 동작)${allPaid?'':` · 미지급 ${st.parts.length-paidCount(st)}명은 남은 금액으로 계속 셉니다`}</span>`:''}
    </div>
  </section>`;
}
function denied(title, body, back, backLabel){
  return `<section class="rx-sec rx-entry rx-denied"><span class="material-icons" aria-hidden="true">lock</span><h1 class="rx-h1">${esc(title)}</h1><p class="rx-lead">${esc(body)}</p><div class="rx-entry-acts"><a class="btn btn-fill" href="${back}">${esc(backLabel)}</a></div></section>`;
}
function viewPersonalSheet(pid){
  const p = D.personalSheets[pid];
  if(!p) return denied('없는 정산시트예요', '주소를 다시 확인해 주세요.', '#my', '내 공대');
  const can = p.writer===ME || p.parts.includes(ME);
  if(!can) return denied('열람 권한이 없어요', '공대에 속하지 않은 개인 정산시트는 작성자와 참여자만 볼 수 있어요. 공대원이라도 참여하지 않았으면 열리지 않습니다(기존 권한 그대로).', '#my', '내 공대') + `<p class="rx-sub rx-center">${tag('exist')} 프로토타입 예시: 「${esc(p.title)}」 · 작성 ${esc(nameOf(p.writer))}</p>`;
  return '';
}
function viewLeft(raid){
  return `<section class="rx-sec rx-entry rx-denied"><span class="material-icons" aria-hidden="true">logout</span><h1 class="rx-h1">${esc(raid.name)}에서 나왔어요</h1>
    <p class="rx-lead">이 공대의 일정 · 명단 · 정산 목록은 더 볼 수 없어요. 내가 참여한 지난 정산의 내 몫은 「내 정산내역」에 그대로 남고, 참여자로서 그 시트는 계속 열람할 수 있어요(기존 참여자 권한).</p>
    <div class="rx-entry-acts"><button type="button" class="btn btn-fill" data-act="proto">내 정산내역</button><a class="btn btn-primary" href="#find">다른 공대 찾기</a></div>
    <p class="rx-sub">추방된 경우도 같아요. 아직 받지 않은 분배금이 있으면 그 정산의 작성자에게 문의하세요. ${tag('new')}</p></section>`;
}

// ── 활동 기록 ──
function monthGrid(y, m, att, label){
  const first = new Date(y, m-1, 1), days = new Date(y, m, 0).getDate(), pad = (first.getDay()+6)%7;
  let cells = ''; for(let i=0;i<pad;i++) cells += '<span></span>';
  for(let d=1; d<=days; d++){ const k = String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'), v = att[k];
    cells += `<span class="rx-cal-d${v?' is-'+v:''}${(y+'-'+k)===D.TODAY?' is-today':''}" title="${m}.${d}${v==='y'?' 참가':v==='n'?' 불참':''}">${d}</span>`; }
  return `<div class="rx-cal"><div class="rx-cal-h">${label}</div><div class="rx-cal-g"><small>월</small><small>화</small><small>수</small><small>목</small><small>금</small><small>토</small><small>일</small>${cells}</div></div>`;
}
function viewLog(raid){
  const ICON = {settle:'payments', run:'sports_esports', join:'person_add', notice:'campaign'};
  const mine = !!myRole(raid.id), att = raid.attend, all = Object.values(att), y = all.filter(v=>v==='y').length;
  return `<div class="rx-grid">
    <div class="rx-col-main"><section class="rx-sec">
      <div class="rx-sec-h"><h2>공대 활동</h2>${tag('new')}</div>
      ${raid.log.length?`<ul class="rx-tl">${raid.log.map(l=>`<li data-k="${l.k}"><span class="material-icons" aria-hidden="true">${ICON[l.k]}</span><div><b>${esc(l.t)}</b><small>${esc(l.s)}</small></div><span class="rx-row-d">${l.d}</span></li>`).join('')}</ul>`:'<p class="rx-none">아직 기록이 없어요.</p>'}
      <p class="rx-sub rx-mt">진행 · 정산 · 합류 · 공지가 생기면 자동으로 쌓입니다(직접 쓰지 않음).</p>
    </section></div>
    <div class="rx-col-side">${mine?`<section class="rx-sec">
      <div class="rx-sec-h"><h2>내 출석</h2>${tag('new')}</div>
      ${all.length?`<p class="rx-att"><b class="rx-big rx-ok">${Math.round(y/all.length*100)}%</b><span class="rx-sub">최근 두 달 ${all.length}회 중 ${y}회 참가</span></p>
      ${monthGrid(2026,11,att,'11월')}${monthGrid(2026,12,att,'12월')}
      <p class="rx-wk-key"><i class="rx-cal-k is-y"></i>참가 <i class="rx-cal-k is-n"></i>불참</p>`:'<p class="rx-none">아직 출석 기록이 없어요.</p>'}
    </section>`:''}</div>
  </div>`;
}

// ── 설정 ──
function viewSettings(raid){
  const role = myRole(raid.id);
  if(role !== 'leader'){
    return `<section class="rx-sec"><div class="rx-sec-h"><h2>이 공대 알림</h2>${tag('part')}</div>
      <ul class="rx-set">
        <li><label><input type="checkbox" checked> 새 일정이 생기면 디스코드 DM</label></li>
        <li><label><input type="checkbox" checked> 응답 마감 하루 전 미응답이면 알림</label></li>
        <li><label><input type="checkbox" checked> 정산이 확정되면 내 몫 알림</label></li>
        <li><label><input type="checkbox"> 공지가 올라오면 알림</label></li>
      </ul>
      <p class="rx-sub">정산 확정 DM · 보스 젠 알림은 지금도 있습니다. 일정 · 공지 알림은 신규 제안입니다.</p></section>
    ${role==='vice'?`<section class="rx-sec"><div class="rx-sec-h"><h2>부공대장 권한</h2>${tag('part')}</div><p class="rx-sec-desc">부공대장은 일정 · 공지 · 참가 승인 · 파티 편성을 할 수 있고, 공대 정보 · 권한은 공대장만 바꿉니다. 정산 수정 · 지급 체크는 역할과 관계없이 그 정산의 작성자만 합니다.</p></section>`:''}
    <section class="rx-sec"><div class="rx-sec-h"><h2>공대 나가기</h2>${tag('exist')}</div><p class="rx-sec-desc">나가도 내가 참여한 지난 정산의 내 몫은 「내 정산내역」에 남습니다.</p><button type="button" class="btn btn-fill-danger btn-sm" data-act="leave" data-raid="${raid.id}">공대 나가기</button></section>`;
  }
  return `<section class="rx-sec"><div class="rx-sec-h"><h2>공대 정보</h2>${tag('exist')}</div>
      <div class="rx-form">
        <label><span>공대 이름</span><input class="rx-in" value="${esc(raid.name)}"></label>
        <div class="rx-fld"><span>대표 이미지 — 보스 도트 아이콘 또는 올린 그림 ${tag('part')}</span><div class="rx-bosspick">${Object.keys(D.BOSS).map(k=>`<button type="button" class="rx-bp${raid.boss===k?' is-on':''}" aria-pressed="${raid.boss===k}" data-act="proto" title="${D.BOSS[k].name}">${bossImg(k,'rx-sw-boss')}</button>`).join('')}<button type="button" class="rx-bp" data-act="proto" title="그림 올리기" aria-label="그림 올리기"><span class="material-icons" aria-hidden="true">add_photo_alternate</span></button></div></div>
        <div class="rx-fld"><span>공대 종류 ${tag('new')}</span><div class="rx-filter"><button type="button" class="rx-chip" aria-pressed="${raid.kind==='정기'}" data-act="proto">정기 — 매주 같은 요일</button><button type="button" class="rx-chip" aria-pressed="${raid.kind==='임시'}" data-act="proto">임시 — 그때그때</button></div></div>
      </div></section>
    <section class="rx-sec"><div class="rx-sec-h"><h2>모집 · 초대</h2>${tag('part')}</div>
      <ul class="rx-set">
        <li><label><input type="checkbox" ${raid.recruit.open?'checked':''} data-act="recruit-open" data-raid="${raid.id}"> 공대 찾기에 모집 글 공개</label><small>비로그인도 볼 수 있어요. 공대원 이름 · 사진 · 금액은 공개하지 않습니다.</small></li>
      </ul>
      <div class="rx-sec-h rx-mt"><h3>초대 링크</h3>${tag('new')}</div>
      <div class="rx-invite"><code>maplelog.gg/r/${raid.id}-x7k2</code><button type="button" class="btn btn-fill btn-sm" data-act="invite-copy" data-raid="${raid.id}">복사</button><button type="button" class="btn-fill-danger btn btn-sm" data-act="proto">이 링크 폐기</button><button type="button" class="btn-link" data-act="proto">새 링크 만들기</button></div>
      <ul class="rx-set rx-mt">
        <li><span class="rx-set-k">들어온 사람</span><span class="rx-filter rx-filter-in"><button type="button" class="rx-chip" aria-pressed="true" data-act="proto">승인 대기(지금과 같음)</button><button type="button" class="rx-chip" aria-pressed="false" data-act="proto">바로 합류</button></span><small>기본값은 운영자 결정 대기 — 시안은 지금과 같은 승인 대기로 둡니다.</small></li>
        <li><span class="rx-set-k">만료</span><span class="rx-filter rx-filter-in"><button type="button" class="rx-chip" aria-pressed="false" data-act="proto">1일</button><button type="button" class="rx-chip" aria-pressed="true" data-act="proto">7일</button><button type="button" class="rx-chip" aria-pressed="false" data-act="proto">없음</button></span></li>
        <li><span class="rx-set-k">사용 횟수</span><span class="rx-filter rx-filter-in"><button type="button" class="rx-chip" aria-pressed="false" data-act="proto">1회</button><button type="button" class="rx-chip" aria-pressed="true" data-act="proto">10회</button><button type="button" class="rx-chip" aria-pressed="false" data-act="proto">제한 없음</button></span><small>정원(${raid.cap}명)이 차면 링크도 막힙니다 · 이미 가입한 사람은 다시 합류하지 않음 · 링크로는 항상 「공대원」으로만 들어옵니다(권한 상승 없음).</small></li>
      </ul></section>
    <section class="rx-sec"><div class="rx-sec-h"><h2>역할별 권한</h2>${tag('part')}</div>
      <div class="rx-tbl rx-perm" role="table" aria-label="역할별 권한"><div class="rx-tr rx-th" role="row"><span role="columnheader">할 수 있는 일</span><span role="columnheader">공대장</span><span role="columnheader">부공대장</span><span role="columnheader">공대원</span></div>
      ${[['일정 만들기 · 고치기 · 취소',1,1,0],['참가 신청 승인 · 거절',1,1,0],['파티 편성',1,1,0],['공대 정산 목록 · 시트 열람(읽기)',1,1,1],['정산 수정 · 지급 체크 · 분배 완료','작성자','작성자','작성자'],['공지 쓰기',1,1,0],['공대원 내보내기',1,1,0],['공대 정보 · 권한 · 해체',1,0,0]].map(r=>`<div class="rx-tr" role="row"><span role="cell">${r[0]}</span>${r.slice(1).map(v=>`<span role="cell">${v===1?'<span class="material-icons rx-ok" aria-label="가능">check</span>':v===0?'<span class="rx-sub" aria-label="불가">—</span>':`<span class="rx-sub">${v}만</span>`}</span>`).join('')}</div>`).join('')}</div></section>
    <section class="rx-sec"><div class="rx-sec-h"><h2>디스코드 채널 연결</h2>${tag('new')}</div><p class="rx-sec-desc">공대 디스코드 채널에 새 일정 · 편성 · 정산 확정을 올립니다. 지금은 개인 DM 만 있고 채널 연동은 없습니다.</p><button type="button" class="btn btn-discord btn-sm" data-act="proto">채널 연결</button></section>`;
}

// ── 내 공대(모아보기 · 빈 상태 · 비로그인) ──
function viewMy(){
  const p = persona(), ms = memberships();
  if(!p.login){
    return `<section class="rx-sec rx-entry">
      <h1 class="rx-h1">내 공대</h1>
      <p class="rx-lead">디스코드로 로그인하면 가입한 공대의 일정 · 참가 응답 · 내 분배금을 한곳에서 봅니다.</p>
      <ol class="rx-steps rx-steps-s"><li><b>공대 찾기</b><small>모집 글은 로그인 없이 볼 수 있어요</small></li><li><b>참가 신청</b><small>캐릭터 · 가능한 날 · 한마디</small></li><li><b>승인되면 합류</b><small>여기서 일정 · 분배금 확인</small></li></ol>
      <div class="rx-entry-acts"><a class="btn btn-fill" href="#find">공대 찾기</a><button type="button" class="btn btn-discord" data-act="login">디스코드로 로그인</button></div>
      <p class="rx-sub">기존 「내 공대」 비로그인 화면(C안)을 이어 씁니다. ${tag('exist')}</p></section>`;
  }
  if(!ms.length){
    const ap = Object.keys(S.applied), rj = Object.keys(S.rejectedMine);
    return `<section class="rx-sec rx-entry">
      <h1 class="rx-h1">내 공대</h1>
      <p class="rx-lead"><b>아직 가입한 공대가 없어요.</b> 모집 중인 공대에 신청하거나, 직접 공대를 만들어 초대 링크로 공대원을 모을 수 있어요.</p>
      ${ap.length||rj.length?`<div class="rx-pending"><div class="rx-sec-h"><h2>신청한 공대</h2>${tag('exist')}</div><ul class="rx-list">${ap.concat(rj).map(id=>{ const r = findRaid(id)||D.others.find(o=>o.id===id), rej = !!S.rejectedMine[id];
        return `<li><a class="rx-row" href="#r/${id}">${bossImg(r.boss,'rx-sw-boss')}<span class="rx-row-t">${esc(r.name)}<small>${rej?'공대장이 거절했어요':`신청 ${esc(S.applied[id].when)} · 캐릭터 ${esc(S.applied[id].char)}`}</small></span>${rej?'<span class="sh-badge is-draft">거절됨</span>':'<span class="sh-badge is-est">승인 대기</span>'}</a></li>`; }).join('')}</ul></div>`:''}
      <div class="rx-entry-acts"><a class="btn btn-primary" href="#find">공대 찾기</a><a class="btn btn-fill" href="#create">공대 만들기</a></div>
      <p class="rx-sub">초대 링크를 받았다면 링크를 열면 바로 합류 화면으로 갑니다 — <a class="btn-link" href="#invite/ht">예시 초대 링크 열기</a></p>
    </section>
    <section class="rx-sec"><div class="rx-sec-h"><h2>지금 모집 중</h2><span class="rx-sp"></span><a class="btn-link" href="#find">전체 보기</a></div>${findRows(allRecruits().filter(r=>r.open).slice(0,3))}</section>`;
  }
  const all = [];
  ms.forEach(m=>{ const r = findRaid(m.raid); sessions(r).filter(s=>dday(s.date)>=0 && dday(s.date)<14).forEach(s=>all.push({r, s})); });
  all.sort((a,b)=>a.s.date<b.s.date?-1:a.s.date>b.s.date?1:a.s.time<b.s.time?-1:1);
  const need = all.filter(({s})=>dday(s.date)<7 && !myRsvp(s)).length;
  const dueSum = ms.reduce((a,m)=>a+myUnpaid(findRaid(m.raid)).sum,0);
  const recent = []; ms.forEach(m=>{ const r = findRaid(m.raid); sheetsOf(r).slice(0,3).forEach(st=>recent.push({r, st})); });
  recent.sort((a,b)=>a.st.date<b.st.date?1:-1);
  return `<div class="rx-my-h"><h1 class="rx-h1">내 공대 <span class="rx-cnt">${ms.length}</span></h1>${tag('new')}<span class="rx-sp"></span><a class="btn btn-fill btn-sm" href="#find">공대 찾기</a><a class="btn btn-fill btn-sm" href="#create">공대 만들기</a></div>
  <div class="rx-grid">
    <div class="rx-col-main"><section class="rx-sec">
      <div class="rx-sec-h"><h2>다가오는 내 일정</h2><span class="rx-sub">2주 · 모든 공대</span>${need?`<span class="rx-need-tag">응답 필요 ${need}</span>`:''}</div>
      ${all.length?`<ul class="rx-list rx-agenda">${all.map(({r,s})=>{ const c = counts(s,r), cs = capState(c,s); return `<li><div class="rx-ag-row">
        <span class="rx-ss-date"><b>${shortDate(s)}</b><small>${s.dow}</small></span>${bossImg(r.boss,'rx-sw-boss')}
        <a class="rx-row-t" href="#raid/${r.id}/schedule">${esc(r.name)} ${s.time}${!myRsvp(s)&&dday(s.date)<7?' <span class="rx-need-tag">응답 필요</span>':''}<small>참가 ${c.yes}/${s.cap}${cs.k==='short'?' · <span class="rx-short-t">인원 부족</span>':cs.k==='over'?' · <span class="rx-short-t">정원 초과</span>':''} · ${ROLE[myRole(r.id)]}</small></a>
        ${rsvpSeg(s)}</div></li>`; }).join('')}</ul>`:'<p class="rx-none">2주 안에 일정이 없어요.</p>'}
    </section>
    <section class="rx-sec"><div class="rx-sec-h"><h2>최근 정산</h2>${tag('part')}<span class="rx-sub">모든 공대 · 누르면 그 정산으로</span></div>
      ${recent.length?`<ul class="rx-list rx-st">${recent.slice(0,5).map(({r,st})=>sheetRow(r, st, {icon:true})).join('')}</ul>`:'<p class="rx-none">아직 정산이 없어요.</p>'}</section>
    </div>
    <div class="rx-col-side">
      <section class="rx-sec rx-stats"><div class="rx-stat"><span class="rx-lbl">미수령 분배금 합계</span><b class="rx-big rx-gold">${dueSum?man(dueSum):'0'}</b><span class="rx-sub">${ms.map(m=>{ const u = myUnpaid(findRaid(m.raid)); return u.sum?`${esc(findRaid(m.raid).name)} ${man(u.sum)}`:''; }).filter(Boolean).join(' · ')||'모두 받았어요'}</span></div><div class="rx-stats-tag">${tag('part')}</div></section>
      <section class="rx-sec"><div class="rx-sec-h"><h2>공대</h2><span class="rx-sub">최근 방문 순</span></div><ul class="rx-list">${ms.slice().sort((a,b)=>(b.raid===S.lastRaid)-(a.raid===S.lastRaid)).map(m=>{ const r = findRaid(m.raid), nx = upcoming(r)[0], ops = isOps(r.id), up = myUnpaid(r);
        const todo = ops ? pendingApps(r).length + (nx?counts(nx,r).none:1) : 0;
        return `<li><a class="rx-row" href="#raid/${r.id}/home">${bossImg(r.boss,'rx-sw-boss')}<span class="rx-row-t">${esc(r.name)}<small>${ROLE[m.role]} · ${nx?esc(shortDate(nx)+'('+nx.dow+') '+nx.time):'일정 없음'}${up.sum?` · 미수령 ${man(up.sum)}`:''}</small></span>${ops&&todo?`<span class="rx-tab-n" title="운영할 일">${todo}</span>`:''}<span class="material-icons rx-chev" aria-hidden="true">chevron_right</span></a></li>`; }).join('')}</ul></section>
    </div>
  </div>`;
}

// ── 공대 만들기(기존 생성 칸 + 정기/임시 · 일정 · 모집 직업) ──
function viewCreate(){
  if(!persona().login) return `<section class="rx-sec rx-entry"><h1 class="rx-h1">공대 만들기</h1><p class="rx-lead">공대를 만들려면 디스코드 로그인이 필요해요.</p><div class="rx-entry-acts"><button type="button" class="btn btn-discord" data-act="login">디스코드로 로그인</button></div></section>`;
  const jobs = ['비숍','히어로','팔라딘','다크나이트','썬콜','불독','보우마스터','신궁','나이트로드','섀도어','바이퍼','캡틴'];
  return `<a class="btn-link rx-back" href="#my"><span class="material-icons" aria-hidden="true">arrow_back</span>내 공대</a>
  <section class="rx-sec rx-entry">
    <h1 class="rx-h1">공대 만들기 ${tag('part')}</h1>
    <p class="rx-lead">기존 공대 만들기(이름 · 보스 · 정원 · 설명)에 정기/임시 · 모임 시간 · 모집 직업을 더한 시안입니다. 만든 뒤 설정에서 모두 바꿀 수 있어요.</p>
    <div class="rx-form rx-mt">
      <label><span>공대 이름</span><input class="rx-in" id="rxCrName" value="새벽 혼테일" maxlength="20"></label>
      <div class="rx-fld"><span>대표 보스(도트 아이콘)</span><div class="rx-bosspick" role="radiogroup" aria-label="대표 보스">${Object.keys(D.BOSS).map((k,i)=>`<button type="button" class="rx-bp${i===0?' is-on':''}" role="radio" aria-checked="${i===0}" data-act="cr-boss" data-v="${k}" title="${D.BOSS[k].name}">${bossImg(k,'rx-sw-boss')}</button>`).join('')}</div></div>
      <div class="rx-fld"><span>공대 종류 ${tag('new')}</span><div class="rx-filter" role="radiogroup" aria-label="공대 종류"><label class="rx-chk rx-chk-b"><input type="radio" name="rxCrKind" value="정기" checked> 정기 — 매주 같은 요일</label><label class="rx-chk rx-chk-b"><input type="radio" name="rxCrKind" value="임시"> 임시 — 그때그때</label></div></div>
      <div class="rx-form-2"><div class="rx-fld"><span>모이는 요일 ${tag('new')}</span><div class="rx-filter">${['월','화','수','목','금','토','일'].map(d=>`<label class="rx-chk rx-chk-b"><input type="checkbox" name="rxCrDay" value="${d}" ${d==='화'||d==='금'?'checked':''}> ${d}</label>`).join('')}</div></div><label><span>시간</span><input class="rx-in" type="time" id="rxCrTime" value="21:00"></label></div>
      <label><span>공대 정원</span><input class="rx-in" type="number" id="rxCrCap" value="24" min="2" max="200"></label>
      <div class="rx-fld"><span>모집 직업 ${tag('new')}</span><div class="rx-filter">${jobs.map(j=>`<label class="rx-chk rx-chk-b"><input type="checkbox" name="rxCrNeed" value="${j}" ${j==='비숍'?'checked':''}> ${j}</label>`).join('')}</div></div>
      <label class="rx-chk"><input type="checkbox" id="rxCrOpen" checked> 만들자마자 공대 찾기에 모집 글 공개</label>
      <label><span>소개</span><textarea class="rx-in" id="rxCrIntro" rows="3">새벽 시간 혼테일 정기 공대입니다.</textarea></label>
      <div class="rx-entry-acts"><a class="btn btn-fill" href="#my">취소</a><button type="button" class="btn btn-primary" data-act="create-save">공대 만들기</button></div>
    </div>
  </section>`;
}

// ── 공대 찾기 ──
function allRecruits(){
  const own = Object.values(D.raids).concat(Object.values(S.created)).filter(r=>r.recruit.open || myRole(r.id)).map(r=>({id:r.id, name:r.name, boss:r.boss, kind:r.kind, count:members(r).length, cap:r.cap, days:r.days, need:r.recruit.need, open:r.recruit.open, next:(()=>{ const n = upcoming(r)[0]; return n?`${shortDate(n)}(${n.dow}) ${n.time}`:'일정 미정'; })(), runs:recentAttend(r).all, intro:r.intro}));
  return own.concat(D.others);
}
function findRows(list){
  if(!list.length) return '<div class="rx-empty"><span class="material-icons" aria-hidden="true">search_off</span><p><b>조건에 맞는 공대가 없어요.</b><br>거르기를 줄이거나 직접 공대를 만들어 보세요.</p></div>';
  return `<ul class="rx-list rx-find">${list.map(r=>{ const role = myRole(r.id), ap = S.applied[r.id];
    return `<li><a class="rx-row rx-find-row" href="#r/${r.id}">${bossImg(r.boss)}
      <span class="rx-find-main"><span class="rx-find-t"><b>${esc(r.name)}</b><span class="rx-kind" data-k="${r.kind}">${r.kind}</span>${role?`<span class="rx-role" data-r="${role}">가입한 공대</span>`:ap?'<span class="sh-badge is-est">신청함</span>':r.open?'<span class="rx-open">모집 중</span>':'<span class="rx-closed">모집 마감</span>'}</span>
      <small>${esc(D.BOSS[r.boss].name)} · ${esc(r.days)} · 다음 ${esc(r.next)}</small></span>
      <span class="rx-find-need">${r.need.length?r.need.map(n=>`<span class="rx-need-i">${jobBdg(n.job,{need:1})}${esc(n.job)} ${n.n}</span>`).join(''):'<span class="rx-sub">—</span>'}</span>
      <span class="rx-find-cnt"><b>${r.count}</b>/${r.cap}<small>공대원</small></span>
      <span class="material-icons rx-chev" aria-hidden="true">chevron_right</span></a></li>`; }).join('')}</ul>`;
}
function viewFind(){
  const f = S.filter, bosses = ['all','ht','zk','pi','pp','bl','mn'];
  let list = allRecruits();
  if(f.boss!=='all') list = list.filter(r=>r.boss===f.boss);
  if(f.kind!=='all') list = list.filter(r=>r.kind===f.kind);
  if(f.open) list = list.filter(r=>r.open);
  if(f.q) list = list.filter(r=>(r.name+D.BOSS[r.boss].name+r.need.map(n=>n.job).join('')).includes(f.q));
  const p = persona(), ap = Object.keys(S.applied);
  return `<div class="rx-find-h"><h1 class="rx-h1">공대 찾기 ${tag('part')}</h1><p class="rx-lead">메이플랜드 정기 · 임시 원정대 모집. 모집 글은 로그인 없이 볼 수 있어요.</p></div>
  <div class="rx-grid">
    <div class="rx-col-main"><section class="rx-sec">
      <div class="rx-find-tools">
        <label class="rx-search"><span class="material-icons" aria-hidden="true">search</span><input type="search" placeholder="공대 이름 · 보스 · 직업(예: 비숍)" value="${esc(f.q)}" data-act="find-q" aria-label="공대 검색"></label>
        <div class="rx-filter" role="group" aria-label="보스">${bosses.map(b=>`<button type="button" class="rx-chip" aria-pressed="${f.boss===b}" data-act="f-boss" data-v="${b}">${b==='all'?'전체 보스':esc(D.BOSS[b].name)}</button>`).join('')}</div>
        <div class="rx-filter" role="group" aria-label="공대 종류">${['all','정기','임시'].map(k=>`<button type="button" class="rx-chip" aria-pressed="${f.kind===k}" data-act="f-kind" data-v="${k}">${k==='all'?'정기 · 임시':k}</button>`).join('')}<label class="rx-chk"><input type="checkbox" ${f.open?'checked':''} data-act="f-open"> 모집 중만</label></div>
      </div>
      <div class="rx-find-cols" aria-hidden="true"><span>공대</span><span>모집 직업</span><span>공대원</span></div>
      ${findRows(list)}
    </section></div>
    <div class="rx-col-side">
      ${p.login?`<section class="rx-sec"><div class="rx-sec-h"><h2>내 신청</h2>${tag('exist')}</div>${ap.length?`<ul class="rx-list">${ap.map(id=>{ const r = findRaid(id)||D.others.find(o=>o.id===id); return `<li><a class="rx-row" href="#r/${id}">${bossImg(r.boss,'rx-sw-boss')}<span class="rx-row-t">${esc(r.name)}<small>${esc(S.applied[id].when)}</small></span><span class="sh-badge is-est">승인 대기</span></a></li>`; }).join('')}</ul>`:'<p class="rx-none">신청한 공대가 없어요. 신청하면 승인 여부를 여기서 볼 수 있어요(지금은 「내 설정 › 신청 현황」에 있음).</p>'}</section>`
        :`<section class="rx-sec"><div class="rx-sec-h"><h2>신청하려면</h2></div><p class="rx-sec-desc">모집 글은 누구나 볼 수 있고, 참가 신청은 디스코드 로그인 뒤에 할 수 있어요.</p><button type="button" class="btn btn-discord btn-sm" data-act="login">디스코드로 로그인</button></section>`}
      <section class="rx-sec"><div class="rx-sec-h"><h2>공대를 운영하나요?</h2></div><p class="rx-sec-desc">공대를 만들고 초대 링크 하나로 공대원을 모으세요. 일정 · 참가 응답 · 편성 · 정산이 한 화면에 이어집니다.</p><a class="btn btn-fill btn-sm" href="#create">공대 만들기</a></section>
    </div>
  </div>`;
}

// ── 모집 상세 · 참가 신청 ──
function dayOptions(days){
  if(/^한 번/.test(days)) return [days.replace(/^한 번 · /,'')];
  if(days==='일정 미정') return ['협의'];
  const m = days.match(/^(.+?)\s(\d{1,2}:\d{2})$/); if(!m) return [days];
  return m[1].split('·').map(d=>d.trim()+' '+m[2]);
}
function viewRecruit(id){
  const r = allRecruits().find(x=>x.id===id); if(!r) return `<p class="rx-none">없는 모집 글입니다. <a class="btn-link" href="#find">공대 찾기</a></p>`;
  const raid = findRaid(id), p = persona(), role = myRole(id), ap = S.applied[id], rej = S.rejectedMine[id];
  const mem = raid ? members(raid) : null, mix = mem ? famMix(mem) : null;
  const leader = raid ? (mem.find(m=>m.role==='leader')||{}).name || '공대장' : '공대장';
  const nx = raid ? upcoming(raid)[0] : null, needJobs = r.need.map(n=>n.job);
  let panel;
  if(!p.login) panel = `<div class="rx-apply-h">참가 신청</div><p class="rx-sec-desc">신청은 디스코드 로그인 뒤에 할 수 있어요. 로그인해도 이 화면으로 돌아옵니다.</p><button type="button" class="btn btn-discord rx-wide" data-act="login">디스코드로 로그인하고 신청</button>`;
  else if(role) panel = `<div class="rx-apply-h">가입한 공대예요</div><p class="rx-sec-desc">${ROLE[role]}로 활동 중입니다.</p><a class="btn btn-primary rx-wide" href="#raid/${id}/home">공대 홈으로</a>`;
  else if(rej) panel = `<div class="rx-apply-h">신청이 거절됐어요 <span class="sh-badge is-draft">거절됨</span></div><p class="rx-sec-desc">공대장 메모: 「이번 모집은 비숍만 받아요」(가상). 같은 공대에 다시 신청할 수 있어요.</p><div class="rx-apply-acts"><a class="btn btn-fill btn-sm" href="#find">다른 공대 찾기</a><button type="button" class="btn btn-primary btn-sm" data-act="reapply" data-id="${id}">다시 신청</button></div>`;
  else if(ap) panel = `<div class="rx-apply-h">신청 완료 <span class="sh-badge is-est">승인 대기</span></div><p class="rx-sec-desc">${esc(ap.char)}(${esc(ap.job)}) · ${esc(ap.when)} 신청.<br>승인되면 디스코드 DM 으로 알려 드리고, 「내 공대」에 바로 나타납니다.</p>
    <div class="rx-apply-acts"><button type="button" class="btn btn-fill-danger btn-sm" data-act="cancel-apply" data-id="${id}">신청 취소</button><span class="rx-sp"></span>${raid?`<button type="button" class="btn-link" data-act="proto-approve" data-id="${id}">프로토타입: 승인</button><button type="button" class="btn-link" data-act="proto-reject" data-id="${id}">프로토타입: 거절</button>`:''}</div>`;
  else if(!r.open) panel = `<div class="rx-apply-h">모집 마감</div><p class="rx-sec-desc">지금은 신청을 받지 않아요. 정원이 찼거나 공대장이 모집을 닫았어요.</p><button type="button" class="btn btn-primary rx-wide" disabled>참가 신청</button>`;
  else panel = `<div class="rx-apply-h">참가 신청 ${tag('part')}</div>
    <div class="rx-form" id="rxApplyForm">
      <label><span>캐릭터</span><select class="krds-select rx-in" id="rxApChar">${D.myChars.map(c=>`<option value="${esc(c.name)}">${esc(c.name)} · ${esc(c.job)} Lv ${c.lv}${needJobs.includes(c.job)?' · 모집 직업':''}</option>`).join('')}</select><small class="rx-sub">「내 캐릭터」에 등록한 캐릭터에서 고릅니다. ${tag('exist')}</small></label>
      <fieldset><legend>참가 가능한 날 ${tag('new')}</legend><div class="rx-filter">${dayOptions(r.days).map(d=>`<label class="rx-chk rx-chk-b"><input type="checkbox" checked> ${esc(d)}</label>`).join('')}</div></fieldset>
      <label><span>한마디</span><textarea class="rx-in" rows="3" id="rxApMsg" placeholder="경험 · 가능한 시간 · 하고 싶은 말"></textarea></label>
      <button type="button" class="btn btn-primary rx-wide" data-act="apply" data-id="${id}">참가 신청</button>
      <small class="rx-sub">신청하면 공대장에게 디스코드 알림이 갑니다(신규 — 지금은 알림 없음).</small>
    </div>`;
  return `<a class="btn-link rx-back" href="#find"><span class="material-icons" aria-hidden="true">arrow_back</span>공대 찾기</a>
  <section class="rx-head rx-head-pub">${bossImg(r.boss,'rx-boss rx-boss-lg')}<div class="rx-head-id"><h1 class="rx-head-nm">${esc(r.name)}</h1>
    <div class="rx-head-meta"><span class="rx-kind" data-k="${r.kind}">${r.kind} 공대</span><span>${esc(D.BOSS[r.boss].name)}</span><span>공대원 ${r.count}/${r.cap}</span>${r.open?'<span class="rx-open">모집 중</span>':'<span class="rx-closed">모집 마감</span>'}</div></div>
    <div class="rx-head-acts"><button type="button" class="btn btn-fill btn-sm" data-act="share" data-id="${id}"><span class="material-icons" aria-hidden="true">share</span>공유</button></div></section>
  <div class="rx-grid">
    <div class="rx-col-main">
      <section class="rx-sec"><div class="rx-sec-h"><h2>소개</h2>${tag('part')}</div><p class="rx-intro">${esc(r.intro)}</p>
        <dl class="rx-dl"><dt>일정</dt><dd>${esc(r.days)}${nx?` · 다음 ${esc(longDate(nx))}`:''}</dd>
        <dt>공대장</dt><dd>${esc(leader)}</dd>
        ${raid&&raid.cond?`<dt>참가 조건</dt><dd>${esc(raid.cond)}</dd>`:''}${raid?`<dt>정산 방식</dt><dd>${esc(raid.split)}</dd>`:''}</dl></section>
      <section class="rx-sec"><div class="rx-sec-h"><h2>모집 직업 · 구성</h2>${tag('new')}</div>
        ${r.need.length?`<div class="rx-needbig">${r.need.map(n=>`<span class="rx-needbig-i">${jobBdg(n.job,{need:1})}<b>${esc(n.job)}</b><small>${n.n}자리</small></span>`).join('')}</div>`:'<p class="rx-none">지금 모집 중인 직업이 없어요.</p>'}
        ${mix&&mem.length?`<div class="rx-sub rx-mt">지금 공대원 계열</div>${famBar(mix)}${famChips(mix)}`:''}
      </section>
      <section class="rx-sec"><div class="rx-sec-h"><h2>최근 활동</h2>${tag('new')}</div>
        <div class="rx-stats rx-stats-row rx-stats-flat"><div class="rx-stat"><span class="rx-lbl">최근 4주 진행</span><b class="rx-big">${r.runs}회</b></div>${raid?`<div class="rx-stat"><span class="rx-lbl">최근 정산</span><b class="rx-big">${sheetsOf(raid).filter(isFinal)[0]?md(sheetsOf(raid).filter(isFinal)[0].date):'—'}</b></div>`:''}</div>
        <p class="rx-sub">공개 화면에는 횟수 · 날짜만 보이고 금액 · 공대원 이름은 보이지 않습니다.</p></section>
    </div>
    <aside class="rx-col-side"><section class="rx-sec rx-apply" id="rxApply">${panel}</section></aside>
  </div>
  ${p.login && !role && !ap && !rej && r.open ? `<div class="rx-mbar"><span><b>${esc(r.name)}</b><small>${r.need.map(n=>n.job+' '+n.n).join(' · ')||'모집 중'}</small></span><button type="button" class="btn btn-primary" data-act="scroll-apply">참가 신청</button></div>`:''}`;
}

// ── 초대 링크로 들어온 화면 ──
function viewInvite(id){
  const raid = findRaid(id); if(!raid) return denied('만료되었거나 폐기된 초대 링크예요', '공대장에게 새 링크를 받아 주세요.', '#find', '공대 찾기');
  const p = persona(), role = myRole(id), mem = members(raid), nx = upcoming(raid)[0], leader = (mem.find(m=>m.role==='leader')||{}).name || '공대장';
  return `<section class="rx-sec rx-inv">
    <div class="rx-inv-top">${tag('part')}</div>
    ${bossImg(raid.boss,'rx-boss rx-boss-xl')}
    <p class="rx-sub">${esc(leader)} 님이 초대했어요</p>
    <h1 class="rx-h1">${esc(raid.name)}</h1>
    <p class="rx-head-meta rx-inv-meta"><span class="rx-kind" data-k="${raid.kind}">${raid.kind} 공대</span><span>공대원 ${mem.length}명</span><span>${esc(raid.days)}</span></p>
    ${nx?`<div class="rx-inv-next"><span class="rx-lbl">다음 일정</span><b>${esc(longDate(nx))}</b><small>참가 ${counts(nx,raid).yes}/${nx.cap}</small></div>`:''}
    ${famChips(famMix(mem))}
    ${role?`<div class="rx-inv-acts"><a class="btn btn-primary" href="#raid/${id}/home">이미 가입한 공대 — 공대 홈으로</a></div>`:p.login?`<div class="rx-form rx-inv-form"><label><span>가입할 캐릭터</span><select class="krds-select rx-in" id="rxInvChar">${D.myChars.map(c=>`<option>${esc(c.name)} · ${esc(c.job)} Lv ${c.lv}</option>`).join('')}</select></label><button type="button" class="btn btn-primary rx-wide" data-act="join" data-id="${id}">합류 신청</button></div>`:`<div class="rx-inv-acts"><button type="button" class="btn btn-discord" data-act="login">디스코드로 로그인하고 합류</button></div>`}
    <p class="rx-sub">지금 시안은 「승인 대기」 방식(기존과 같음) — 공대장이 「바로 합류」를 고르면 승인 없이 들어옵니다. 링크로는 항상 공대원으로만 들어오고, 로그인 전에는 공대원 이름 · 금액을 보이지 않습니다.</p>
  </section>`;
}

// ── 라우팅(옛 딥링크 보존) ──
function parse(){
  const h = (location.hash || '#my').slice(1).split('/');
  if(h[0]==='raids' && h[1]){ return {name:'raid', id:h[1], tab:OLD_TABS[h[2]] || 'home', old:'#'+h.join('/')}; }
  if(h[0]==='guild' && h[1]) return {name:'recruit', id:h[1], old:'#'+h.join('/')};
  if(h[0]==='find' || h[0]==='raids' || h[0]==='guild') return {name:'find'};
  if(h[0]==='create') return {name:'create'};
  if(h[0]==='r' && h[1]) return {name:'recruit', id:h[1]};
  if(h[0]==='invite' && h[1]) return {name:'invite', id:h[1]};
  if(h[0]==='sheet' && h[1]) return {name:'psheet', id:h[1]};
  if(h[0]==='raid' && h[1]) return h[2]==='sheet' && h[3] ? {name:'raid', id:h[1], tab:'settle', sheet:h[3]} : {name:'raid', id:h[1], tab:h[2]||'home'};
  return {name:'my'};
}
function render(){
  let route = parse();
  const ms = memberships();
  if(route.old && S.oldLink !== route.old){ S.oldLink = route.old; setTimeout(()=>toast('옛 주소 '+route.old+' → 새 화면으로 옮겼어요(딥링크 보존)'), 0); }
  if(route.name==='my' && ms.length===1) route = {name:'raid', id:ms[0].raid, tab:'home'};
  let leftRaid = null;
  if(route.name==='raid' && !myRole(route.id)){
    if(S.left[route.id] && findRaid(route.id)) leftRaid = findRaid(route.id);
    else if(route.sheet) route = {name:'denied-sheet', id:route.id};
    else route = findRaid(route.id) ? {name:'recruit', id:route.id} : {name:'my'};
  }
  if(route.name==='raid' && !TABS.find(t=>t[0]===route.tab)) route.tab = 'home';
  renderChrome(route);
  const app = document.getElementById('rxApp');
  let html;
  if(leftRaid) html = viewLeft(leftRaid);
  else if(route.name==='find') html = viewFind();
  else if(route.name==='create') html = viewCreate();
  else if(route.name==='recruit') html = viewRecruit(route.id);
  else if(route.name==='invite') html = viewInvite(route.id);
  else if(route.name==='psheet') html = viewPersonalSheet(route.id);
  else if(route.name==='denied-sheet') html = denied('열람 권한이 없어요', '공대 정산시트는 그 공대의 공대원(과 기존 참여자)만 볼 수 있어요.', '#find', '공대 찾기');
  else if(route.name==='raid'){ const raid = findRaid(route.id); S.lastRaid = raid.id;
    const V = {home:viewHome, schedule:viewSchedule, members:viewMembers, party:viewParty, settle:viewSettle, log:viewLog, settings:viewSettings}[route.tab];
    html = raidHead(raid, route.tab) + `<div class="rx-view" data-tab="${route.tab}">${route.sheet ? viewSheet(raid, route.sheet) : V(raid)}</div>`; }
  else html = viewMy();
  app.innerHTML = html;
  app.classList.toggle('rx-hide-tags', !S.showTags);
  document.title = ({find:'공대 찾기', create:'공대 만들기', recruit:'모집 상세', invite:'초대', psheet:'정산시트', 'denied-sheet':'권한 없음', my:'내 공대'})[route.name] || (findRaid(route.id)||{}).name || '공대';
  document.title += ' · 공대 UX 프로토타입';
  renderProto();
}

// ── 프로토타입 패널 ──
function renderProto(){
  document.getElementById('rxPersonaOpts').innerHTML = Object.entries(D.personas).map(([k,v])=>`<label class="rx-proto-opt"><input type="radio" name="rxPersona" value="${k}" ${S.persona===k?'checked':''}> ${esc(v.label)}</label>`).join('');
  const links = [['#find','공대 찾기'],['#r/ht','모집 상세'],['#create','공대 만들기'],['#my','내 공대'],['#raid/ht/home','공대 홈'],['#raid/ht/schedule','일정'],['#raid/ht/members','공대원'],['#raid/ht/party','파티 편성'],['#raid/ht/settle','정산'],['#raid/ht/sheet/s1205','정산(내가 작성)'],['#raid/ht/sheet/s1128','정산(남이 작성)'],['#raid/ht/sheet/e1206','정산(작성 중)'],['#sheet/p1','개인 시트(권한 없음)'],['#raid/ht/log','활동 기록'],['#raid/ht/settings','설정'],['#invite/ht','초대 링크'],['#raids/ht/sheets','옛 주소 예시']];
  document.getElementById('rxProtoLinks').innerHTML = links.map(([h,l])=>`<a href="${h}">${l}</a>`).join('');
  document.getElementById('rxShowTags').checked = S.showTags;
}
function setPersona(k){ const keep = {showTags:S.showTags, filter:S.filter}; S = Object.assign(freshState(k), keep); lsSet('rx-persona', k); }

// ── 모달 ──
let lastFocus = null;
function modal(html){
  let m = document.getElementById('rxModal');
  if(!m){ m = document.createElement('div'); m.id = 'rxModal'; m.className = 'rx-modal'; document.body.appendChild(m); }
  lastFocus = document.activeElement;
  m.innerHTML = `<div class="rx-modal-bg" data-act="modal-close"></div><div class="rx-modal-box" role="dialog" aria-modal="true" aria-labelledby="rxModalT">${html}</div>`;
  m.hidden = false; const f = m.querySelector('input,select,textarea,button.btn-primary,button.btn-danger-solid'); if(f) f.focus();
}
function closeModal(){ const m = document.getElementById('rxModal'); if(m && !m.hidden){ m.hidden = true; if(lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); } }
function confirmModal(title, body, act, data, label){
  modal(`<h2 class="rx-modal-t" id="rxModalT">${esc(title)}</h2><p class="rx-sec-desc">${body}</p><div class="rx-modal-acts"><button type="button" class="btn btn-fill" data-act="modal-close">취소</button><button type="button" class="btn btn-danger-solid" data-act="${act}" ${Object.entries(data).map(([k,v])=>`data-${k}="${esc(v)}"`).join(' ')}>${esc(label)}</button></div>`);
}
function sessionModal(rid){
  const raid = findRaid(rid);
  modal(`<h2 class="rx-modal-t" id="rxModalT">일정 만들기 ${tag('new')}</h2>
    <div class="rx-form">
      <fieldset><legend>반복</legend><div class="rx-filter"><label class="rx-chk rx-chk-b"><input type="radio" name="rxRep" value="once" ${raid.kind==='임시'?'checked':''}> 한 번</label><label class="rx-chk rx-chk-b"><input type="radio" name="rxRep" value="weekly" ${raid.kind==='정기'?'checked':''}> 매주 같은 요일</label></div></fieldset>
      <div class="rx-form-2"><label><span>날짜</span><input class="rx-in" type="date" id="rxSsDate" value="2026-12-14"></label><label><span>시간</span><input class="rx-in" type="time" id="rxSsTime" value="21:00"></label></div>
      <div class="rx-form-2"><label><span>보스</span><select class="krds-select rx-in" id="rxSsBoss">${Object.keys(D.BOSS).map(k=>`<option value="${k}" ${k===raid.boss?'selected':''}>${D.BOSS[k].name}</option>`).join('')}</select></label><label><span>원정대 정원</span><input class="rx-in" type="number" id="rxSsCap" value="${raid.boss==='ht'?24:raid.boss==='zk'?12:6}" min="1" max="30"></label></div>
      <label class="rx-chk"><input type="checkbox" checked> 공대원에게 디스코드로 알리기</label>
    </div>
    <div class="rx-modal-acts"><button type="button" class="btn btn-fill" data-act="modal-close">취소</button><button type="button" class="btn btn-primary" data-act="session-save" data-raid="${rid}">만들기</button></div>`);
}

// ── 이벤트 ──
function findSess(id){ for(const r of Object.values(D.raids).concat(Object.values(S.created))){ const s = sessions(r, true).find(x=>x.id===id); if(s) return {s, r}; } return {}; }
function allSheet(sid){ for(const r of Object.values(D.raids)){ const st = (r.sheets||[]).find(x=>x.id===sid); if(st) return st; } return null; }
document.addEventListener('click', e=>{
  if(e.target.closest('#rxProto')) return;
  const nav = e.target.closest('[data-nav]');
  if(nav){ const id = nav.dataset.nav;
    if(id==='find') go('#find'); else if(id==='my') go('#my'); else toast('「'+nav.textContent.trim()+'」는 이 프로토타입 범위 밖입니다(운영 화면 그대로)');
    return; }
  const g = e.target.closest('[data-go]'); if(g){ S.swOpen = false; go(g.dataset.go); return; }
  const a = e.target.closest('[data-act]');
  if(!a){ if(S.swOpen && !e.target.closest('.rx-sw')){ S.swOpen = false; render(); } return; }
  if(a.tagName==='INPUT') return;
  const act = a.dataset.act, rid = a.dataset.raid;
  switch(act){
    case 'login': setPersona('newbie'); toast('프로토타입: 디스코드 로그인한 것으로 봅니다(신규 가입 · 공대 없음)'); render(); break;
    case 'persona-panel': togglePanel(true); break;
    case 'sw-toggle': S.swOpen = !S.swOpen; render(); if(S.swOpen){ const f = document.querySelector('.rx-sw-item'); if(f) f.focus(); } break;
    case 'rsvp': { const sid = a.dataset.sess, v = a.dataset.val, cur = myRsvp(findSess(sid).s); S.rsvp[sid] = cur===v ? null : v; render();
      toast(S.rsvp[sid] ? `응답: ${({yes:'참가',maybe:'미정',no:'불참'})[S.rsvp[sid]]} — ${PROTO_MSG}` : '응답을 지웠어요'); break; }
    case 'toggle': S.open[a.dataset.k] = !(a.getAttribute('aria-expanded')==='true'); render(); break;
    case 'nudge': toast('미응답 공대원에게 디스코드 DM 을 보내는 자리입니다 — '+PROTO_MSG); break;
    case 'invite-copy': toast('초대 링크를 복사했어요(가상 주소) — 받은 사람은 「초대 링크 화면」으로 들어옵니다'); break;
    case 'share': toast('모집 글 주소를 복사했어요(가상 주소) — 디스코드에 붙이면 미리보기 카드가 뜨는 자리'); break;
    case 'new-session': sessionModal(rid || S.lastRaid); break;
    case 'session-save': { const date = document.getElementById('rxSsDate').value || '2026-12-14', dow = '일월화수목금토'[new Date(date+'T00:00:00').getDay()];
      (S.extraSessions[rid] = S.extraSessions[rid]||[]).push({id:rid+'-x'+Date.now(), date, dow, time:document.getElementById('rxSsTime').value||'21:00', boss:document.getElementById('rxSsBoss').value, cap:+document.getElementById('rxSsCap').value||6, rsvp:{}, mine:null});
      closeModal(); toast('일정을 만들었어요(이 화면에서만) — '+PROTO_MSG); render(); break; }
    case 'cancel-sess': confirmModal('이 일정을 취소할까요?', '공대원에게 취소 알림이 나가고, 받은 응답은 기록으로만 남습니다. 되돌릴 수 있어요.', 'cancel-sess-ok', {sess:a.dataset.sess}, '일정 취소'); break;
    case 'cancel-sess-ok': S.canceled[a.dataset.sess] = true; closeModal(); toast('일정을 취소했어요 — 공대원에게 알림이 나가는 자리'); render(); break;
    case 'uncancel': delete S.canceled[a.dataset.sess]; render(); break;
    case 'merc': modal(`<h2 class="rx-modal-t" id="rxModalT">용병 추가 ${tag('new')}</h2><p class="rx-sec-desc">공대원이 아닌 사람을 이 회차에만 넣습니다. 계정과 연결하지 않고 이름만 남깁니다(정산시트 용병비 줄과 같은 뜻 — 운영자 확인 대기).</p><div class="rx-form"><div class="rx-form-2"><label><span>캐릭터 이름</span><input class="rx-in" id="rxMcName" value="지나가던비숍"></label><label><span>직업</span><select class="krds-select rx-in" id="rxMcJob">${Object.keys(D.FAM_OF).map(j=>`<option ${j==='비숍'?'selected':''}>${j}</option>`).join('')}</select></label></div></div><div class="rx-modal-acts"><button type="button" class="btn btn-fill" data-act="modal-close">취소</button><button type="button" class="btn btn-primary" data-act="merc-save" data-sess="${a.dataset.sess}">추가</button></div>`); break;
    case 'merc-save': (S.mercs[a.dataset.sess] = S.mercs[a.dataset.sess]||[]).push({name:document.getElementById('rxMcName').value||'용병', job:document.getElementById('rxMcJob').value}); closeModal(); toast('용병을 이 회차에 넣었어요'); render(); break;
    case 'new-notice': modal(`<h2 class="rx-modal-t" id="rxModalT">공지 쓰기 ${tag('new')}</h2><div class="rx-form"><label><span>제목</span><input class="rx-in" id="rxNtT" value="이번 주 편성 안내"></label><label><span>내용</span><textarea class="rx-in" id="rxNtB" rows="4">파티 편성은 화요일 22시에 확정합니다.</textarea></label><label class="rx-chk"><input type="checkbox" id="rxNtPin"> 맨 위에 고정</label><label class="rx-chk"><input type="checkbox" checked> 공대원에게 디스코드로 알리기</label></div><div class="rx-modal-acts"><button type="button" class="btn btn-fill" data-act="modal-close">취소</button><button type="button" class="btn btn-primary" data-act="notice-save" data-raid="${rid}">올리기</button></div>`); break;
    case 'notice-save': (S.extraNotices[rid] = S.extraNotices[rid]||[]).unshift({t:document.getElementById('rxNtT').value||'공지', d:'12.07', pin:document.getElementById('rxNtPin').checked, body:document.getElementById('rxNtB').value}); closeModal(); toast('공지를 올렸어요(이 화면에서만)'); render(); break;
    case 'modal-close': closeModal(); break;
    case 'approve': S.approved[rid+'|'+a.dataset.name] = true; toast(a.dataset.name+' 님을 승인했어요 — '+PROTO_MSG); render(); break;
    case 'reject': S.rejected[rid+'|'+a.dataset.name] = true; toast(a.dataset.name+' 님의 신청을 거절했어요'); render(); break;
    case 'proto-app': (S.extraApps[rid] = S.extraApps[rid]||[]).push({name:'은하수'+((S.extraApps[rid]||[]).length+1), job:'비숍', lv:136, msg:'공대 찾기에서 보고 신청합니다.', when:'방금'}); toast('신청 1건이 도착했어요(가상)'); render(); break;
    case 'member-menu': { const r = findRaid(rid), m = members(r).find(x=>x.id===a.dataset.id); if(!m) break;
      modal(`<h2 class="rx-modal-t" id="rxModalT">${esc(m.name)} 님</h2><p class="rx-sec-desc">${esc(m.job)} · ${ROLE[m.role]}</p><div class="rx-modal-list">${myRole(rid)==='leader'?`<button type="button" class="btn btn-fill" data-act="proto">${m.role==='vice'?'부공대장 해제':'부공대장으로 지정'}</button>`:''}<button type="button" class="btn btn-fill-danger" data-act="kick" data-raid="${rid}" data-id="${m.id}">공대에서 내보내기</button></div><div class="rx-modal-acts"><button type="button" class="btn btn-fill" data-act="modal-close">닫기</button></div>`); break; }
    case 'kick': { const r = findRaid(rid); confirmModal(nameOf(a.dataset.id)+' 님을 내보낼까요?', '명단 · 일정 · 공대 정산 목록에서 빠집니다. 이미 참여한 지난 정산의 몫과 기록은 그대로 남고(이름 옆 「탈퇴」), 본인은 참여자로서 그 시트를 계속 볼 수 있어요.', 'kick-ok', {raid:rid, id:a.dataset.id}, '내보내기'); break; }
    case 'kick-ok': S.kicked[rid+'|'+a.dataset.id] = true; closeModal(); toast(nameOf(a.dataset.id)+' 님을 내보냈어요'); render(); break;
    case 'leave': confirmModal('공대에서 나갈까요?', '이 공대의 일정 · 명단 · 정산 목록을 더 볼 수 없어요. 내가 참여한 지난 정산의 내 몫은 내 정산내역에 남습니다.', 'leave-ok', {raid:rid}, '나가기'); break;
    case 'leave-ok': S.left[rid] = true; closeModal(); go('#raid/'+rid+'/home'); break;
    case 'mem-fam': S.memFam = a.dataset.f; render(); break;
    case 'party-sess': S.partySess[rid] = a.dataset.sess; S.sel = null; render(); break;
    case 'auto-party': autoParty(findRaid(rid), findSess(a.dataset.sess).s); S.sel = null; render(); break;
    case 'pick': S.sel = S.sel===a.dataset.id ? null : a.dataset.id; render(); break;
    case 'move': { const sid = a.dataset.sess, to = +a.dataset.p, r = findRaid(rid), s = findSess(sid).s; let ps = S.party[sid];
      if(!ps){ ps = S.party[sid] = Array.from({length:Math.max(1,Math.ceil(Math.min(s.cap, yesList(s,r).length)/6))},()=>[]); }
      if(ps[to].length>=6 && !ps[to].includes(S.sel)){ toast('한 파티는 6명까지예요'); S.sel = null; render(); break; }
      ps.forEach(p=>{ const i = p.indexOf(S.sel); if(i>=0) p.splice(i,1); });
      ps[to].push(S.sel); S.sel = null; render(); break; }
    case 'party-done': S.partyDone[a.dataset.sess] = true; toast('편성을 확정했어요 — 공대원에게 알림이 나가는 자리 · '+PROTO_MSG); render(); break;
    case 'party-edit': S.partyDone[a.dataset.sess] = false; render(); break;
    case 'proto-party': autoParty(findRaid(rid), findSess(a.dataset.sess).s); S.partyDone[a.dataset.sess] = true; render(); break;
    case 'stf': S.stf[a.dataset.k] = a.dataset.v; render(); break;
    case 'start-sheet': toast('기존 정산시트가 「'+findRaid(rid).name+'」에 연결된 채로 열립니다(작성자 = 나) — '+PROTO_MSG); break;
    case 'pay-done': { const st = allSheet(a.dataset.sid); if(!st || st.writer!==ME) break; const left = st.parts.length - paidCount(st);
      if(left) confirmModal('미지급 '+left+'명이 남아 있어요', '그래도 분배 완료로 표시할까요? 기존 정산시트처럼 「분배 완료 · 미지급 '+left+'」로 남고, 줄 체크는 잠깁니다. 남은 금액은 공대 미지급 · 개인 미수령에 계속 셉니다.', 'pay-done-ok', {sid:st.id}, '분배 완료');
      else { S.payDone[st.id] = true; toast('분배를 완료했습니다'); render(); } break; }
    case 'pay-done-ok': S.payDone[a.dataset.sid] = true; closeModal(); toast('분배 완료로 표시했어요(미지급 남음)'); render(); break;
    case 'apply': { const c = D.myChars.find(x=>x.name===document.getElementById('rxApChar').value) || D.myChars[0];
      S.applied[a.dataset.id] = {char:c.name, job:c.job, when:'방금'}; delete S.rejectedMine[a.dataset.id]; toast('참가 신청을 보냈어요 — '+PROTO_MSG); render(); window.scrollTo({top:0}); break; }
    case 'cancel-apply': delete S.applied[a.dataset.id]; toast('신청을 취소했어요'); render(); break;
    case 'proto-reject': delete S.applied[a.dataset.id]; S.rejectedMine[a.dataset.id] = true; toast('공대장이 신청을 거절했어요(가상)'); render(); break;
    case 'reapply': delete S.rejectedMine[a.dataset.id]; render(); break;
    case 'proto-approve': case 'join': { const id = a.dataset.id; delete S.applied[id]; S.joined[id] = 'member'; delete S.left[id]; S.welcome = id; if(act==='join') toast('합류 신청을 보냈어요 — 시안은 바로 합류로 보여 줍니다(기본값은 운영자 결정 대기)'); go('#raid/'+id+'/home'); break; }
    case 'welcome-off': S.welcome = null; render(); break;
    case 'scroll-apply': document.getElementById('rxApply').scrollIntoView({behavior:'smooth', block:'start'}); break;
    case 'f-boss': S.filter.boss = a.dataset.v; render(); break;
    case 'f-kind': S.filter.kind = a.dataset.v; render(); break;
    case 'cr-boss': document.querySelectorAll('[data-act="cr-boss"]').forEach(b=>{ const on = b===a; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on)); }); break;
    case 'create-save': { const name = (document.getElementById('rxCrName').value || '').trim(); if(!name){ toast('공대 이름을 적어 주세요'); document.getElementById('rxCrName').focus(); break; }
      const boss = (document.querySelector('[data-act="cr-boss"].is-on')||{}).dataset?.v || 'ht', kind = (document.querySelector('input[name="rxCrKind"]:checked')||{}).value || '정기';
      const days = [...document.querySelectorAll('input[name="rxCrDay"]:checked')].map(x=>x.value), time = document.getElementById('rxCrTime').value || '21:00';
      const need = [...document.querySelectorAll('input[name="rxCrNeed"]:checked')].map(x=>({job:x.value, n:1}));
      const id = 'nw' + (Object.keys(S.created).length+1);
      S.created[id] = {id, name, boss, kind, cap:+document.getElementById('rxCrCap').value||24, members:[], days: kind==='정기'&&days.length ? days.join(' · ')+' '+time : '일정 미정',
        intro:document.getElementById('rxCrIntro').value, cond:'', split:'균등 분배', recruit:{open:document.getElementById('rxCrOpen').checked, need}, sessions:[], notices:[], sheets:[], suspect:[], applicants:[], log:[{d:'12.07', k:'join', t:'공대를 만들었습니다', s:'새벽검객'}], attend:{}};
      S.joined[id] = 'leader'; S.welcome = id; go('#raid/'+id+'/home'); break; }
    case 'proto': toast(PROTO_MSG); break;
  }
});
document.addEventListener('change', e=>{
  const a = e.target.closest('[data-act]'); if(!a) return;
  if(a.dataset.act==='pay'){ const st = allSheet(a.dataset.k.split('|')[0]); if(!st || st.writer!==ME || isDone(st)){ a.checked = !a.checked; toast('지급 체크는 작성자만 할 수 있어요'); return; }
    S.pay[a.dataset.k] = a.checked; render(); toast(a.checked?'지급으로 표시했어요 — '+PROTO_MSG:'미지급으로 되돌렸어요'); const el = document.querySelector(`input[data-k="${a.dataset.k}"]`); if(el) el.focus(); }
  if(a.dataset.act==='f-open'){ S.filter.open = a.checked; render(); }
  if(a.dataset.act==='stf-mine'){ S.stf.mine = a.checked; render(); }
  if(a.dataset.act==='recruit-open'){ const r = findRaid(a.dataset.raid); r.recruit.open = a.checked; toast(a.checked?'공대 찾기에 모집 글을 공개했어요':'모집 글을 닫았어요'); render(); }
});
let qT; document.addEventListener('input', e=>{ if(e.target.dataset && e.target.dataset.act==='find-q'){ clearTimeout(qT); const v = e.target.value; qT = setTimeout(()=>{ S.filter.q = v.trim(); render(); const i = document.querySelector('[data-act="find-q"]'); if(i){ i.focus(); i.setSelectionRange(v.length, v.length); } }, 250); } });
document.addEventListener('keydown', e=>{
  if(e.key==='Escape'){ closeModal(); if(S.swOpen){ S.swOpen=false; render(); const b = document.querySelector('.rx-sw-btn'); if(b) b.focus(); } togglePanel(false); return; }
  const dd = e.target.closest && e.target.closest('.rx-sw-dd');
  if(dd && (e.key==='ArrowDown' || e.key==='ArrowUp')){ e.preventDefault(); const items = [...dd.querySelectorAll('[role="menuitem"]')], i = items.indexOf(e.target); const n = items[(i + (e.key==='ArrowDown'?1:-1) + items.length) % items.length]; if(n) n.focus(); }
  const md2 = document.getElementById('rxModal');
  if(e.key==='Tab' && md2 && !md2.hidden){ const f = [...md2.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled && x.offsetParent!==null); if(!f.length) return; const first = f[0], last = f[f.length-1];
    if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); } else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); } }
});

function togglePanel(force){ const pnl = document.getElementById('rxProtoPanel'), pill = document.getElementById('rxProtoPill'); const show = force==null ? pnl.hidden : force; pnl.hidden = !show; pill.setAttribute('aria-expanded', String(show)); }
document.getElementById('rxProtoPill').addEventListener('click', ()=>togglePanel());
document.getElementById('rxPersonaOpts').addEventListener('change', e=>{ if(e.target.name==='rxPersona'){ setPersona(e.target.value); render(); toast('사용자 상태: '+D.personas[e.target.value].label); } });
document.getElementById('rxShowTags').addEventListener('change', e=>{ S.showTags = e.target.checked; render(); });
document.getElementById('rxReset').addEventListener('click', ()=>{ setPersona(S.persona); render(); toast('처음 상태로 돌렸어요'); });
document.getElementById('themeToggle').addEventListener('click', ()=>{ const h = document.documentElement, t = h.getAttribute('data-theme')==='dark' ? 'light' : 'dark'; h.setAttribute('data-theme', t); lsSet('rx-theme', t); renderChrome(parse()); });
document.querySelector('.topnav-logo').addEventListener('click', ()=>go('#find'));
window.addEventListener('hashchange', ()=>{ S.swOpen = false; S.sel = null; render(); window.scrollTo({top:0}); });
(function(){ const q = new URLSearchParams(location.search); if(q.get('p') && D.personas[q.get('p')]) setPersona(q.get('p')); if(q.get('t')) document.documentElement.setAttribute('data-theme', q.get('t')); })();
render();
})();
