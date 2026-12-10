// js/enh_cost_ui.js — 강화 시뮬 「강화 기대 비용」 구역의 화면(2026-11-30 E3 · 브랜치 feat/enh-cost-ui-20261130)
//   app.js 의 _ecLoad 가 이 구역을 처음 펼칠 때 js/enh_cost.js(계산)와 함께 받는다 — 첫 로딩에 없다(버스터 = app.js ENH_COST_UI_SRC).
//   app.js 전역(_enh · _ec · _ecPrice · _ecPaint · _enhCostPrice · _enhRenderCost · _imEsc · _STAT_LABEL · _SCROLL_INC_KEYS …)을 함수 안에서만 읽는다(최상위 실행 0 · DOM · Firestore 0).
//   승인 목업 = _dev/정찰/claude/stabilize-20261130/E2_mockup_강화기대비용.html(안정화 판 E2) · 결정 · 규칙은 app.js 「[2026-11-30 E3] 강화 기대 비용」 머리말.
//   시뮬 계산(_enhCast · _enhCastChaos · _enhCostTotal …)은 읽기만 한다 · 가격은 _ecPrice 한 곳에서만 받는다.
'use strict';
const _ecNf = n => Math.round(n).toLocaleString('ko-KR');
function _ecPct(p){
  if(p===null || p===undefined) return '—';
  if(p>=0.9999995) return '100%';
  if(p<=0) return '0%';
  if(p>=0.0001) return (p*100).toFixed(p>=0.1?1:2)+'%';
  return '약 '+_ecNf(1/p)+'분의 1';
}
const _ecMeso = v => v===null || v===undefined ? '—' : _ecNf(v)+' 메소';
const _ecNum = (v, d) => v===null || v===undefined ? '—' : (d ? v.toLocaleString('ko-KR', { maximumFractionDigits:d }) : _ecNf(v));
const _ecInt = s => { const d=String(s==null?'':s).replace(/[^\d-]/g,''); return d==='' || d==='-' ? null : parseInt(d,10); };
function _ecStartOf(k){   // 지금 값 기본 — 기본 + 정옵 + 제작(주문서 · 알 · 성장은 뺀다 — 업횟을 다 쓰기 전 값)
  let v=(Number(_enh.base[k])||0)+(Number(_enh.opt[k])||0);
  if(_enh.craft && _enh.craft.done) v+=Number(_enh.craftAdd[k])||0;
  return v;
}
function _ecFamily(){   // 고른 계열 — 확률마다 한 장(같은 확률이 둘이면 뒤 것 · _enhRender 의 byRate 와 같다)
  const byRate={}; (_enh.byStat[_enh.statType]||[]).forEach(s=>byRate[s.rate]=s);
  return Object.values(byRate).sort((a,b)=>a.rate-b.rate);
}
function _ecKeys(){   // 목표 스탯 — 계열이 올리는 스탯 + (혼돈 대상이면) 지금 0 보다 큰 스탯
  const keys=[];
  for(const s of _ecFamily()) for(const k of _SCROLL_INC_KEYS) if((s.effects[k]||0)>0 && !keys.includes(k)) keys.push(k);
  if(_enh.chaosOK) for(const k of _SCROLL_INC_KEYS) if(_ecStartOf(k)>0 && !keys.includes(k)) keys.push(k);
  return keys;
}
function _ecScrolls(k){   // id = 사용 내역 단가 키(확률 숫자 · 'chaos') — 단가를 한 칸으로 같이 쓴다
  const out=_ecFamily().filter(s=>(s.effects[k]||0)>0).map(s=>({ id:String(s.rate), code:s.code, rate:s.rate, gain:s.effects[k], name:s.label||s.name }));
  if(_enh.chaosOK) out.push({ id:'chaos', code:_CHAOS_CODE, kind:'chaos', rate:_CHAOS_RATE, mult:_GRADE_10TO1.has(k)?10:1, name:'혼돈의 주문서 60%' });
  return out;
}
const _ecRateLb = s => s.kind ? '혼돈 60%' : (s.code===_MARBLE_CODE?'구슬 ':'')+s.rate+'%';   // 사용 내역 줄 이름과 같다
function _ecPrep(){   // 계열 · 카드가 바뀌었을 때 — 목표 스탯이 그대로 있으면 둔다
  _ec.keys=_ecKeys();
  if(!_ec.keys.includes(_ec.key)){
    _ec.key=['incPAD','incMAD','incSTR','incDEX','incINT','incLUK'].find(k=>_ec.keys.includes(k)) || _ec.keys[0] || null;
    _ec.startSet=_ec.targetSet=false;
  }
  _ecKeyPrep();
}
function _ecKeyPrep(){   // 목표 스탯이 정해진 뒤 — 주문서 목록 · 기본값 · 전략(기본 = 일반 60% 만 · 없으면 첫 줄)
  _ec.list=_ec.key?_ecScrolls(_ec.key):[];
  if(!_ecPolOpts().some(o=>o[0]===_ec.pol)){ const w=_ecPolDefault(); _ec.pol=w?'s:'+w.id:'prob'; }
  _ecDefaults();
}
function _ecDefaults(){   // 사람이 안 고친 칸만 — 지금 값 = _ecStartOf · 목표 = 지금 + 업횟의 60% 를 가장 큰 일반 주문서로 붙인 만큼(목업 E2 와 같은 식)
  const k=_ec.key; if(!k) return false;   //   단, 기본 전략(고정 한 장)이 업횟을 다 성공해도 못 닿는 값이면 그 끝값으로 낮춘다(첫 화면이 「닿을 수 없다」가 되지 않게)
  let ch=false;
  if(!_ec.startSet){ const v=_ecStartOf(k); if(v!==_ec.start){ _ec.start=v; ch=true; } }
  if(!_ec.targetSet){
    const best=_ec.list.filter(s=>!s.kind).reduce((a,s)=>Math.max(a,s.gain),0) || (_GRADE_10TO1.has(k)?10:1);
    let add=Math.max(1, Math.round(best*_enh.tucMax*0.6));
    const fx=_ecPolDefault();   // 기본 전략 기준(사람이 전략을 바꿔도 목표는 그대로 — 같은 목표로 견준다)
    if(fx && !fx.kind) add=Math.min(add, fx.gain*_enh.tucMax);
    const t=(_ec.start||0)+add;
    if(t!==_ec.target){ _ec.target=t; ch=true; }
  }
  return ch;
}
function _ecPolDefault(){ return _ec.list.find(s=>s.rate===60 && !s.kind) || _ec.list[0] || null; }   // 기본 전략 = 일반 60% 만(결정 E2 ①) · 없으면 첫 줄
function _ecDefaultsOut(){ if(_ecDefaults()){ const a=document.getElementById('ecStart'), b=document.getElementById('ecTarget'); if(a) a.value=_ec.start; if(b) b.value=_ec.target; } }
function _ecPolOpts(){
  return _ec.list.map(s=>['s:'+s.id, _ecRateLb(s)+' 만'])
    .concat([['prob','확률 최대(상태마다 고름)'],['cost','비용 최소(늦으면 버리고 새로)']]);
}
function _ecSyncPrices(){   // 이 구역 단가 칸 = 같은 출처 값(타자 중인 칸은 두고)
  const a=document.activeElement;
  document.querySelectorAll('#ecPrices .ec-in').forEach(el=>{
    const p=_ecPrice(el.dataset.p);
    if(el!==a){ const w=p===null?'':String(p); if(el.value!==w) el.value=w; }
    el.classList.toggle('is-unknown', p===null);
  });
}
function _ecBodyHTML(){
  const E=_imEsc, k=_ec.key, nm=(ITEM_DB.find(r=>r[0]===_enh.code)||[])[1]||'아이템';
  const notes=[];
  if(_enh.chaosOK) notes.push('혼돈 60% 대상 — 스탯 변동 확률은 원본 게임 데이터 기준(메랜 공지 미기재)');
  if(_enh.cards.some(c=>c[0]===65)) notes.push('65% 칸은 2026-12-01 00:00 까지');
  if(_isMapleWeapon(_enh.code)) notes.push('메이플 무기 — 3주년 70% 만');
  if(_enh.code===_MARBLE_TARGET) notes.push('구슬 60% — 확률은 메랜디비 기준');
  if(_enh.egg) notes.push('드래곤의 돌은 이 계산에 없음');
  if(_isGrowItem(_enh.code)) notes.push('시간 조각 · 성장은 이 계산에 없음');
  const fam=_enh.statType ? `계열 <b>${E(_scrollLineLabel(_enh.statType))}</b>(주문서 강화에서 고른 것) · ` : '';
  const sel=(id, f, opts, cur)=>`<select id="${id}" class="krds-select" onchange="_ecIn('${f}',this.value)">`+opts.map(([v,t])=>`<option value="${E(v)}"${v===cur?' selected':''}>${E(t)}</option>`).join('')+`</select>`;
  const numIn=(id, f, v)=>`<input id="${id}" class="ec-in" type="text"${_lzNumMode()} autocomplete="off" value="${v===null||v===undefined?'':E(v)}" oninput="_ecIn('${f}',this.value)">`;
  const priceRow=(pk, lb, sub)=>`<div class="ec-price"><span>${E(lb)}<small>${E(sub)}</small></span><input class="ec-in" type="text"${_lzNumMode()} autocomplete="off" data-p="${E(pk)}" placeholder="빈칸" oninput="_ecPriceIn('${E(pk)}',this)"></div>`;
  const kl=k ? (_STAT_LABEL[k]||k) : '';
  const prices=priceRow('item','아이템 한 개',nm)
    + _ec.list.map(s=>priceRow(s.id, _ecRateLb(s), s.kind ? '0 보다 큰 스탯만 굴림' : kl+' +'+s.gain+' · '+s.name)).join('');
  if(!k) return `<p class="ec-meta">이 아이템은 목표로 잡을 스탯이 없습니다(주문서가 올리는 스탯 · 0 보다 큰 스탯 없음).</p>`;
  return `<p class="ec-meta">주문서 규칙은 강화 시뮬과 같다 — 성공 · 실패 무관 업횟 1 차감 · 실패하면 변화 없음(파괴 없음) · 혼돈 60% 는 0 보다 큰 스탯만 −5 ~ +5(HP · MP ×10) · 실패하면 새 아이템을 사서 다시(R).</p>`
    + `<div class="ec-card"><div class="ec-sec">목표</div><div class="ec-body">`
    +   `<p class="ec-item">${fam}업그레이드 가능 ${_enh.tucMax}회${notes.length?'<br><span class="ec-tag">'+E(notes.join(' · '))+'</span>':''}</p>`
    +   `<div class="ec-row2"><div class="ec-f"><label for="ecKey">목표 스탯</label>${sel('ecKey','key',_ec.keys.map(x=>[x,_STAT_LABEL[x]||x]),k)}</div>`
    +   `<div class="ec-f"><label for="ecPol">전략</label>${sel('ecPol','pol',_ecPolOpts(),_ec.pol)}</div></div>`
    +   `<div class="ec-row2"><div class="ec-f"><label for="ecStart">지금 값(정옵 · 제작 포함)</label>${numIn('ecStart','start',_ec.start)}</div>`
    +   `<div class="ec-f"><label for="ecTarget">목표 값(이상)</label>${numIn('ecTarget','target',_ec.target)}</div></div>`
    +   `<div class="ec-f"><label for="ecStop">멈추는 규칙(한 장씩 바르기 전략)</label>${sel('ecStop','stop',[['hitOrDead','목표에 닿거나 못 닿게 되면 멈춤'],['hit','목표에 닿으면 멈춤'],['all','끝까지 다 바르고 판정']],_ec.stop)}</div>`
    + `</div></div>`
    + `<div class="ec-card"><div class="ec-sec">단가 · 예산 <span class="ec-tag">직접 입력 · 빈칸 = 모름 · 0 = 공짜 · 사용 내역 단가와 같은 칸</span></div><div class="ec-body">`
    +   `<div id="ecPrices">${prices}</div>`
    +   `<div class="ec-price"><span>예산<small>이 안에 끝날지 본다</small></span>${numIn('ecBudget','budget',_ec.budget).replace('class="ec-in"','class="ec-in" placeholder="빈칸"')}</div>`
    +   `<p class="ec-note">시세는 자동으로 넣지 않는다. 빈칸이면 비용 칸이 비고 확률 · 장수만 나온다.</p>`
    + `</div></div>`
    + `<div class="ec-card"><div class="ec-sec">아이템 한 개로 목표 달성 <span class="ec-badge is-exact">정확 계산</span></div><div class="ec-body"><div class="ec-tiles" id="ecOne"></div><p class="ec-note" id="ecOneNote"></p></div></div>`
    + `<div class="ec-card"><div class="ec-sec">성공할 때까지 — 평균 <span class="ec-badge is-exact">정확 계산 · 기대값</span></div><div class="ec-body"><div class="ec-tiles" id="ecExp"></div><p class="ec-note" id="ecExpNote"></p></div></div>`
    + `<div class="ec-card"><div class="ec-sec">실패 위험 <span class="ec-badge is-exact">정확 계산 · 분포</span></div>`
    +   `<div class="ec-body"><p class="ec-big" id="ecRiskLead"></p></div>`
    +   `<div class="ec-scroll"><table><thead><tr><th>얼마나 드나</th><th><span class="ec-long">절반 </span>P50</th><th><span class="ec-long">10번 중 9번 </span>P90</th><th><span class="ec-long">20번 중 19번 </span>P95</th><th><span class="ec-long">100번 중 99번 </span>P99</th></tr></thead><tbody id="ecRisk"></tbody></table></div>`
    +   `<div class="ec-body"><p class="ec-note">P90 = 10번 중 9번은 이 안에 끝난다 · P99 = 100번 중 99번.</p><p class="ec-note" id="ecRiskNote"></p></div></div>`
    + `<div class="ec-card ec-fold${_ec.simOpen?'':' collapsed'}" id="ecSimCard">`
    +   `<div class="ec-sec tog" id="ecSimHead" role="button" tabindex="0" aria-expanded="${_ec.simOpen?'true':'false'}" onclick="_ecSimToggle()" onkeydown="_ecKey(event,_ecSimToggle)">모의 실행 <span class="ec-badge is-sim">시뮬레이션 · 무작위</span> <span class="ec-tag">정확 계산과 다른 길로 같은 규칙을 직접 굴려 본다</span><span class="sp"></span><span class="itd-caret">▾</span></div>`
    +   `<div class="ec-fold-body"><div class="ec-body"><div class="ec-acts">`
    +     `<div class="ec-f"><label for="ecSeed">씨앗</label>${numIn('ecSeed','seed',_ec.seed)}</div>`
    +     `<div class="ec-f"><label for="ecRuns">판 수</label>${sel('ecRuns','runs',[['2000','2,000'],['20000','20,000']],_ec.runs)}</div>`
    +     `<button type="button" class="btn btn-fill" id="ecSimBtn" onclick="_ecSim()">다시 굴리기</button>`
    +   `</div><p class="ec-note" id="ecSimNote"></p></div>`
    +   `<div class="ec-scroll"><table><thead><tr><th>지표</th><th>정확 계산</th><th>모의 실행</th></tr></thead><tbody id="ecSimCmp"></tbody></table></div>`
    +   `<div class="ec-body"><p class="ec-note">앞 10판 — 한 판 = 목표에 닿을 때까지 산 아이템 · 바른 주문서 · 쓴 메소</p></div>`
    +   `<div class="ec-scroll"><table><thead><tr><th>판</th><th>아이템</th><th>주문서</th><th>비용</th></tr></thead><tbody id="ecSimRuns"></tbody></table></div></div>`
    + `</div>`;
}
function _ecIn(f, v){
  if(!_ec) return;
  if(f==='key'){ _ec.key=v; _ec.startSet=_ec.targetSet=false; _ecKeyPrep(); _ecPaint(); return; }   // 목업 setKey(true) — 지금 · 목표 값을 새 스탯 기본으로
  if(f==='start'){ _ec.start=_ecInt(v); _ec.startSet=true; }
  else if(f==='target'){ _ec.target=_ecInt(v); _ec.targetSet=true; }
  else _ec[f]=v;
  if(f==='seed') return;               // 씨앗은 「다시 굴리기」에서만
  if(f==='runs'){ _ecSim(); return; }
  _ecQueue();
}
function _ecPriceIn(k, el){ _enhCostPrice(k, el.value); _enhRenderCost(); }   // 같은 출처 — 사용 내역 합계 · 칸도 같이 바뀐다
function _ecQueue(){ if(!_ec) return; clearTimeout(_ec.t); _ec.t=setTimeout(_ecRun, 60); }
function _ecSimToggle(){
  if(!_ec) return;
  _ec.simOpen=!_ec.simOpen;
  const c=document.getElementById('ecSimCard'), h=document.getElementById('ecSimHead');
  if(c) c.classList.toggle('collapsed', !_ec.simOpen);
  if(h) h.setAttribute('aria-expanded', _ec.simOpen?'true':'false');
  if(_ec.simOpen) _ecSim();
}
function _ecParams(){
  return { tuc:_enh.tucMax, start:_ec.start||0, target:_ec.target, itemPrice:_ecPrice('item'),
    scrolls:_ec.list.map(s=>({ id:s.id, label:_ecRateLb(s), kind:s.kind, rate:s.rate, gain:s.gain, mult:s.mult, price:_ecPrice(s.id) })) };
}
function _ecPolicy(P){
  const EC=window.EnhCost, v=_ec.pol;
  if(v.indexOf('s:')===0) return { policy:{ type:'fixed', scroll:v.slice(2), stop:_ec.stop }, label:null };
  if(v==='prob') return { policy:EC.optimizeProb(P).policy, label:'확률 최대' };
  const o=EC.optimizeCost(P);
  if(!o.policy) return { policy:null, why:o.reason==='noItemPrice' ? '비용 최소는 아이템 단가가 있어야 고를 수 있다.' : '단가를 넣은 주문서만으로는 목표에 못 닿는다.' };
  return { policy:o.policy, label:'비용 최소', excluded:o.excluded };
}
const _ecTile = (k, v, s) => `<div class="ec-tile"><div class="k">${_imEsc(k)}</div><div class="v">${v}</div>${s?`<div class="s">${s}</div>`:''}</div>`;
function _ecOut(id, html){ const el=document.getElementById(id); if(el) el.innerHTML=html; }
function _ecClearOut(msg){
  _ec.last=null;
  ['ecOne','ecExp','ecExpNote','ecRisk','ecRiskLead','ecRiskNote'].forEach(id=>_ecOut(id,''));
  _ecOut('ecOneNote', _imEsc(msg||'')); _ecSimClear('');
}
function _ecSimClear(msg){ _ecOut('ecSimCmp',''); _ecOut('ecSimRuns',''); _ecOut('ecSimNote', _imEsc(msg||'')); }
function _ecRun(){
  if(!_ec || !_ec.open || !_ec.ready || !document.getElementById('ecOne')) return;
  const EC=window.EnhCost, E=_imEsc, P=_ecParams();
  const sig=JSON.stringify([P, _ec.pol, _ec.stop, _ec.budget]);
  if(sig===_ec.sig) return;
  _ec.sig=sig;
  const stopEl=document.getElementById('ecStop'); if(stopEl) stopEl.disabled=_ec.pol.indexOf('s:')!==0;
  const bEl=document.getElementById('ecBudget'); if(bEl) bEl.classList.toggle('is-unknown', !String(_ec.budget||'').trim());
  if(P.target===null){ _ecClearOut('목표 값을 넣어 주세요.'); return; }
  if(!P.scrolls.length){ _ecClearOut('이 스탯을 올리는 주문서가 없다.'); return; }
  let pf, r;
  try{
    pf=_ecPolicy(P);
    if(!pf.policy){ _ecClearOut(pf.why); return; }
    r=EC.report(P, pf.policy, { budget:_ec.budget });
  }catch(e){ _ecClearOut('계산하지 못했습니다 — 입력을 확인해 주세요.'); return; }
  _ec.last={ P, policy:pf.policy, r };
  const lab=id=>{ const s=_ec.list.find(x=>x.id===id); return s ? (s.kind?'혼돈':_ecRateLb(s)) : id; };
  const o=r.oneItem;
  _ecOut('ecOne', _ecTile('한 개로 성공', _ecPct(o.pSuccess)) + _ecTile('한 개로 실패', _ecPct(o.pFail)) + _ecTile('한 개에 바르는 주문서', _ecNum(o.expScrolls,2)+'장', '평균'));
  _ecOut('ecOneNote', E((pf.label ? pf.label+' 전략 · ' : '') + (P.start>=P.target ? '이미 목표 이상이다.' : '') + (_ec.list.some(s=>s.kind) && P.start<=0 ? ' 혼돈은 지금 값이 0 이면 굴리지 않는다.' : '')));
  if(!r.expected){
    _ecOut('ecExp','');
    _ecOut('ecExpNote', o.pSuccess>0
      ? '<span class="ec-warn">이 전략으로는 사실상 목표에 닿지 않는다</span>(한 개로 성공할 확률이 1조분의 1 아래).'
      : '<span class="ec-warn">이 전략으로는 목표에 닿을 수 없다</span>(업횟 '+P.tuc+'회를 다 성공해도 모자람).');
    _ecOut('ecRisk',''); _ecOut('ecRiskLead',''); _ecOut('ecRiskNote','');
    _ecSimClear('목표에 닿지 않아 굴리지 않았다.'); return;
  }
  const e=r.expected, miss=r.inputs.missingPrices;
  const by=Object.entries(e.scrollsBy).filter(([, n])=>n>1e-9).map(([id, n])=>lab(id)+' '+_ecNum(n,1)).join(' · ');
  _ecOut('ecExp', _ecTile('아이템', _ecNum(e.items,2)+'개', '실패하면 새로 산다') + _ecTile('주문서', _ecNum(e.scrolls,1)+'장', E(by))
    + _ecTile('비용', e.cost===null ? '—' : _ecMeso(e.cost), e.cost===null ? '<span class="ec-warn">단가 필요: '+E(miss.map(m=>m==='item'?'아이템':lab(m)).join(' · '))+'</span>' : '아이템 + 주문서'));
  _ecOut('ecExpNote', E('평균 = 오래 반복했을 때의 평균이다. 한 번의 도전은 이보다 훨씬 싸거나 비쌀 수 있다 — 아래 실패 위험을 같이 본다.' + (pf.excluded && pf.excluded.length ? ' 단가가 빈 주문서는 비용 최소 후보에서 뺐다.' : '')));
  const q=r.risk.q, ks=['p50','p90','p95','p99'];
  const rowQ=(name, obj)=>`<tr><td>${name}</td>${ks.map(kk=>`<td>${obj && obj[kk]!==null && obj[kk]!==undefined ? _ecNf(obj[kk]) : '—'}</td>`).join('')}</tr>`;
  _ecOut('ecRisk', rowQ('비용', q.cost) + rowQ('주문서(장)', q.scrolls) + rowQ('아이템(개)', q.items));
  const w=r.risk.worst;
  let lead=`한 개로 끝내지 못할 확률 <b>${_ecPct(r.risk.pFailOneItem)}</b>.`;
  if(r.risk.pOverBudget!==null) lead+=` 예산 ${_ecNf(r.inputs.budget)} 메소 안에 못 끝낼 확률 <b class="${r.risk.pOverBudget>0.5?'ec-warn':''}">${_ecPct(r.risk.pOverBudget)}</b>.`;
  else if(r.inputs.budget!==null) lead+=' 예산을 보려면 단가가 다 있어야 한다.';
  _ecOut('ecRiskLead', lead);
  _ecOut('ecRiskNote', E('나쁜 경우(100번 중 1번은 이보다 더 든다): ' + (w.cost!==null ? _ecMeso(w.cost)+' · ' : '') + '주문서 '+_ecNum(w.scrolls)+'장 · 아이템 '+_ecNum(w.items)+'개. 분포는 정확 계산이다(표본 아님).'));
  _ecSim();
}
// 모의 실행 — 정확 계산과 겹치지 않는 길(앱처럼 한 장씩 난수로 굴린다). 접혀 있으면 굴리지 않는다
function _ecSim(){
  if(!_ec || !_ec.simOpen || !_ec.last || !_ec.last.r.expected || !document.getElementById('ecSimCmp')) return;
  const EC=window.EnhCost, runs=Number(_ec.runs)||2000, seed=_ecInt(_ec.seed)||1, r=_ec.last.r;
  const work=r.expected.items*runs;
  if(work>3e6){ _ecSimClear(`성공이 너무 드물어 ${_ecNf(runs)}판을 굴리면 아이템 ${_ecNf(work)}개를 사야 한다 — 건너뛴다(정확 계산은 그대로 맞다).`); return; }
  const s=EC.simulate(_ec.last.P, _ec.last.policy, { seed, runs, keep:10, budget:_ec.budget, quantiles:[0.5,0.9,0.99] });
  if(s.incomplete){ _ecSimClear('한 판이 끝나지 않았다(시도 한도).'); return; }
  const cq=r.risk.q.cost;
  const rows=[
    ['한 개로 성공(시도당)', _ecPct(r.oneItem.pSuccess), _ecPct(s.pSuccess)],
    ['아이템 평균', _ecNum(r.expected.items,2), _ecNum(s.items.mean,2)],
    ['주문서 평균', _ecNum(r.expected.scrolls,1), _ecNum(s.scrolls.mean,1)],
    ['비용 평균', _ecMeso(r.expected.cost), s.cost ? _ecMeso(s.cost.mean) : '—'],
    ['비용 P90', cq ? _ecMeso(cq.p90) : '—', s.cost ? _ecMeso(s.cost.q.p90) : '—'],
    ['예산 넘김', _ecPct(r.risk.pOverBudget), _ecPct(s.pOverBudget)]
  ];
  _ecOut('ecSimCmp', rows.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td></tr>`).join(''));
  _ecOut('ecSimRuns', s.sample.map((x, i)=>`<tr><td>${i+1}</td><td>${_ecNf(x.items)}</td><td>${_ecNf(x.scrolls)}</td><td>${x.cost===null?'—':_ecNf(x.cost)}</td></tr>`).join(''));
  _ecOut('ecSimNote', _imEsc(`씨앗 ${seed} · ${_ecNf(runs)}판 — 같은 씨앗이면 같은 결과. 평균의 표준오차 ±${s.cost ? _ecNf(s.cost.se)+' 메소' : _ecNum(s.scrolls.se,2)+'장'}. 판 수가 적으면 정확 계산과 조금 다르다.`));
}
