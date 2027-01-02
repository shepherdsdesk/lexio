/* 렉시오 · 성경 연구 더하기 (1.8.0)
   장 번호 줄 · 원어 미리보기 · 가계도 · 연대표 · 낱말 통계 · 연구 모드
   가계도·연대표 자료: Theographic Bible Metadata (CC BY-SA 4.0) 가공 · 연대는 어셔(Ussher) 전통 연대의 대략값 */
(function(){
const $q=s=>document.querySelector(s);
const E=s=>(typeof esc==="function"?esc(s):String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])));
const get=(k,d)=>{try{return ls.get(k,d)}catch(e){return d}},put=(k,v)=>{try{ls.set(k,v)}catch(e){}};
const vB=x=>Math.floor(x/1e6),vC=x=>Math.floor(x/1000)%1000,vV=x=>x%1000;
const jump=(b,c,v)=>{try{jumpTo(b,c,v||undefined)}catch(e){}};
const bname=b=>BOOKS[b-1]?BOOKS[b-1][0]:"";
const yLab=y=>y<=0?`주전 ${Math.abs(y)||1}`:`주후 ${y}`;
const yr=s=>{const n=parseInt(String(s),10);return isNaN(n)?null:n};
const wide=()=>innerWidth>=1100;

/* ---------- 자료 ---------- */
let FAM=null,FAM_P=null,KO=null,KO_P=null;
function fam(){if(FAM)return Promise.resolve(FAM);if(!FAM_P)FAM_P=fetch("fam.json?v=1").then(r=>r.json()).then(j=>FAM=j).catch(()=>null);return FAM_P}
function lexKo(){if(KO)return Promise.resolve(KO);if(!KO_P)KO_P=fetch("lex-ko.json").then(r=>r.ok?r.json():{}).then(j=>KO=j).catch(()=>KO={});return KO_P}
const geo=()=>window.LXMAP?LXMAP.loadGeo():Promise.resolve(null);
const normS=s=>s?s[0]+(+s.slice(1)):s;

/* ---------- 스타일 ---------- */
function css(){if($q("#s2css"))return;const st=document.createElement("style");st.id="s2css";st.textContent=`
.chRow{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding:1px 0 2px}.chRow::-webkit-scrollbar{display:none}
.chRow button{flex:none;min-width:30px;height:26px;padding:0 6px;border:1px solid var(--line);background:var(--paper);color:var(--ink2);border-radius:7px;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.chRow button.on{background:var(--accent);border-color:var(--accent);color:#fff}
.chRow button:hover:not(.on){border-color:var(--line2);color:var(--ink)}
#hvPop{position:fixed;z-index:70;max-width:300px;background:var(--paper);border:1px solid var(--line2);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.16);padding:9px 11px;font-size:13px;line-height:1.5;pointer-events:none;color:var(--ink)}
#hvPop .hvL{font-size:19px;line-height:1.3}#hvPop .hvL.heb{direction:rtl;font-family:"SBL Hebrew","Ezra SIL","Noto Serif Hebrew",serif}
#hvPop .hvX{color:var(--ink3);font-size:12px}#hvPop .hvK{margin-top:3px;font-weight:600}#hvPop .hvD{margin-top:3px;color:var(--ink2);font-size:12px}
#hvPop .hvS{color:var(--ink3);font-size:11px;margin-left:4px}
.mpEn{display:inline}.mpEn summary{display:inline;cursor:pointer;list-style:none}.mpEn summary::-webkit-details-marker{display:none}.mpEn[open] summary{margin-right:4px}
/* 공통 판 */
.s2{font-size:var(--studySize,14px);color:var(--ink)}
.s2 .s2Hd{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.s2 .s2In{flex:1;min-width:140px;height:32px;border:1px solid var(--line2);border-radius:8px;padding:0 10px;background:var(--paper);color:var(--ink);font-size:13px}
.s2 .s2Lab{font-size:12px;color:var(--ink3);font-weight:600;margin:10px 0 6px}
.s2 .s2Chips{display:flex;flex-wrap:wrap;gap:5px}
.s2 .s2Chips button{border:1px solid var(--line);background:var(--paper);color:var(--ink2);border-radius:999px;padding:3px 10px;font-size:12.5px}
.s2 .s2Chips button:hover{border-color:var(--accent);color:var(--accent)}
.s2 .s2Note{font-size:11.5px;color:var(--ink3);margin-top:12px;line-height:1.5}
.s2 .s2Res{display:flex;flex-direction:column;gap:2px;margin-top:4px;max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:4px}
.s2 .s2Res[hidden]{display:none}
.s2 .s2Res button{text-align:left;border:none;background:transparent;padding:5px 8px;border-radius:6px;color:var(--ink);font-size:13px}
.s2 .s2Res button:hover{background:var(--accentSoft)}
.s2 small.dis{color:var(--ink3);font-size:11px;margin-left:4px}
/* 가계도 */
.ftRow{display:grid;grid-template-columns:52px 1fr;gap:8px;align-items:start;padding:8px 0;border-top:1px dashed var(--line)}
.ftRow:first-child{border-top:none}
.ftRow .k{font-size:11.5px;color:var(--ink3);font-weight:700;padding-top:7px}
.ftRow .v{display:flex;flex-wrap:wrap;gap:6px}
.ftB{border:1px solid var(--line2);background:var(--paper);color:var(--ink);border-radius:8px;padding:5px 10px;font-size:13.5px;font-weight:600;min-width:64px;text-align:center}
.ftB:hover{border-color:var(--accent);color:var(--accent)}
.ftB.me{background:var(--accent);border-color:var(--accent);color:#fff;cursor:default}
.ftB small{display:block;font-weight:400;font-size:10.5px;color:var(--ink3);max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ftB.me small{color:rgba(255,255,255,.8)}
.ftB.more{font-weight:400;color:var(--ink3);min-width:0}
.ftLine{font-size:12.5px;color:var(--ink2);line-height:1.9;margin-top:6px}
.ftLine a{color:var(--ink2);cursor:pointer;text-decoration:none;border-bottom:1px dotted var(--line2)}.ftLine a:hover{color:var(--accent)}
.ftAct{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
/* 연대표 */
.tlBox{position:relative;border:1px solid var(--line);border-radius:10px;overflow:auto;background:var(--paper);max-height:var(--tlH,520px)}
.tlIn{position:relative}
.tlAx{position:sticky;top:0;z-index:3;height:26px;background:var(--panel);border-bottom:1px solid var(--line)}
.tlAx span{position:absolute;top:6px;font-size:10.5px;color:var(--ink3);transform:translateX(-50%);white-space:nowrap;font-variant-numeric:tabular-nums}
.tlAx i{position:absolute;bottom:0;width:1px;height:5px;background:var(--line2)}
.tlLane{position:relative;border-bottom:1px solid var(--line)}
.tlLane .ln{position:sticky;left:0;z-index:2;display:inline-block;background:var(--panel);font-size:11px;font-weight:700;color:var(--ink3);padding:3px 8px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);border-bottom-right-radius:6px}
.tlIt{position:absolute;height:20px;line-height:20px;font-size:11.5px;white-space:nowrap;border-radius:5px;padding:0 6px;cursor:pointer;color:var(--ink);background:var(--accentSoft);border:1px solid transparent;overflow:visible}
.tlIt:hover{border-color:var(--accent)}
.tlIt.era{text-align:center;background:transparent;border:1px solid var(--line2);color:var(--ink2);cursor:default;overflow:hidden;text-overflow:ellipsis}
.tlEv{position:absolute;height:18px;line-height:18px;font-size:11px;white-space:nowrap;cursor:pointer;color:var(--ink2);padding-left:10px}
.tlEv:before{content:"";position:absolute;left:0;top:6px;width:6px;height:6px;border-radius:50%;background:var(--accent)}
.tlEv:hover{color:var(--accent)}
.tlEv.dot{width:6px;padding:0;overflow:hidden;color:transparent}
.tlNow{position:absolute;top:0;bottom:0;width:0;border-left:2px solid var(--gold,#b8860b);z-index:4;pointer-events:none}
.tlNow b{position:sticky;top:30px;display:inline-block;margin-left:4px;background:var(--gold,#b8860b);color:#fff;font-size:10.5px;padding:1px 6px;border-radius:4px;white-space:nowrap}
.tlBar{display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap}
/* 통계 */
.stSum{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px}
.stSum div{flex:1;min-width:90px;border:1px solid var(--line);border-radius:8px;padding:8px 10px}
.stSum b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.stSum span{font-size:11.5px;color:var(--ink3)}
.stChart{display:grid;grid-template-columns:repeat(66,1fr);align-items:end;gap:1px;height:120px;border-bottom:1px solid var(--line2);padding-top:6px}
.stChart button{border:none;padding:0;background:var(--accent);opacity:.85;border-radius:2px 2px 0 0;min-height:0;cursor:pointer}
.stChart button.nt{background:var(--gold,#b8860b)}
.stChart button.z{background:transparent;cursor:default}
.stChart button:hover:not(.z){opacity:1;outline:1px solid var(--ink)}
.stAx{display:grid;grid-template-columns:39fr 27fr;font-size:11px;color:var(--ink3);margin-top:3px}.stAx span:last-child{text-align:right}
.stTop{display:flex;flex-direction:column;gap:3px;margin-top:6px}
.stTop button{display:grid;grid-template-columns:110px 1fr 36px;gap:8px;align-items:center;border:none;background:transparent;padding:3px 4px;border-radius:6px;font-size:12.5px;color:var(--ink);text-align:left}
.stTop button:hover{background:var(--accentSoft)}
.stTop i{display:block;height:8px;border-radius:4px;background:var(--accent);opacity:.75}
.stTop em{font-style:normal;color:var(--ink3);text-align:right;font-variant-numeric:tabular-nums}
.stVs{margin-top:8px;display:flex;flex-direction:column;gap:4px;max-height:260px;overflow:auto}
.stVs button{text-align:left;border:1px solid var(--line);background:var(--paper);border-radius:7px;padding:6px 8px;font-size:12.5px;color:var(--ink2);line-height:1.5}
.stVs button b{color:var(--ink);margin-right:6px}
/* 지명 목록 */
.plL{display:flex;flex-direction:column;gap:6px}
.plL button{display:block;text-align:left;border:1px solid var(--line);background:var(--paper);border-radius:8px;padding:7px 10px;color:var(--ink)}
.plL button:hover{border-color:var(--accent)}
.plL b{font-size:14px}.plL span{display:block;font-size:12.5px;color:var(--ink2);margin-top:2px}.plL em{font-style:normal;font-size:11px;color:var(--ink3);margin-left:6px}
/* 연구 모드 */
.rmBtn{display:inline-flex;align-items:center;gap:5px}
.rmBtn svg{width:14px;height:14px}
.rmBtn.on{background:var(--accent);border-color:var(--accent);color:#fff}
.rxP{display:none}
@media (min-width:1100px){
body.rmode .main{grid-template-columns:minmax(0,1fr) 0!important}
body.rmode #right{display:none!important}
body.rmode #left{display:grid!important;visibility:visible!important;order:0!important;grid-template-columns:var(--rmCols,minmax(0,1.05fr) minmax(0,1fr) minmax(0,1fr));grid-template-rows:auto minmax(0,1fr) auto;border-right:none}
body.rmode #left>.lhead{grid-column:1;grid-row:1}
body.rmode #left>.ltext{grid-column:1;grid-row:2}
body.rmode #left>.selbar{grid-column:1;grid-row:3}
body.rmode #left>.study{grid-column:2;grid-row:1/4;height:auto!important;max-height:none!important;min-height:0;border-top:none;border-left:1px solid var(--line)}
body.rmode #left>.study .sgrip,body.rmode #stMin{display:none!important}
body.rmode #left>.study.min .sbody{display:block}
body.rmode .rxP{display:flex;flex-direction:column;grid-row:1/4;min-width:0;min-height:0;border-left:1px solid var(--line);background:var(--paper)}
body.rmode .rxP.x2{grid-column:4}body.rmode .rxP.x1{grid-column:3}
}
.rxH{display:flex;align-items:center;gap:2px;padding:4px 8px;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}.rxH::-webkit-scrollbar{display:none}
.rxH button.t{border:none;background:transparent;padding:6px 10px;font-size:13px;font-weight:600;color:var(--ink3);border-radius:7px;white-space:nowrap;flex:none}
.rxH button.t.on{color:var(--accent);background:var(--accentSoft)}
.rxB{flex:1;overflow:auto;padding:14px 16px 24px;min-height:0}
@media (max-width:1099px){.rmBtn,.rxP{display:none!important}}
`;document.head.appendChild(st)}

/* ---------- 1. 장 번호 줄 ---------- */
function chRow(){const L=$q("#left .lhead");if(!L||L.querySelector(".chRow")||typeof BOOKS==="undefined")return;const n=BOOKS[ST.book-1][2];if(n<2)return;
  const d=document.createElement("div");d.className="chRow";d.setAttribute("aria-label","장 고르기");
  d.innerHTML=Array.from({length:n},(_,i)=>`<button data-c="${i+1}" class="${i+1===ST.ch?"on":""}" title="${E(bname(ST.book))} ${i+1}장">${i+1}</button>`).join("");
  L.appendChild(d);d.onclick=e=>{const b=e.target.closest("button[data-c]");if(!b)return;const c=+b.dataset.c;if(c===ST.ch)return;ST.ch=c;go()};
  const on=d.querySelector(".on");if(on)requestAnimationFrame(()=>{d.scrollLeft=on.offsetLeft-d.clientWidth/2+on.offsetWidth/2})}

/* ---------- 연구 모드 단추 ---------- */
const RM_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M9 4.5v15M15 4.5v15"/></svg>';
function rmBtn(){if($q("#left .lhead .rmBtn"))return;const rows=document.querySelectorAll("#left .lhead .row");const host=$q("#left .lhead .nvC")||rows[1];if(!host)return;
  const b=document.createElement("button");b.className="btn sm rmBtn"+(RM.on?" on":"");b.type="button";b.title=RM.on?"글쓰기 화면으로 돌아가기":"연구 모드 — 원고 칸을 접고 성경과 연구 창을 나란히 펼칩니다";b.setAttribute("aria-label",b.title);b.innerHTML=RM_IC;
  b.onclick=()=>setRM(!RM.on);host.appendChild(b)}

/* ---------- 2. 원어 미리보기 ---------- */
let hvT=null,hvW=null;
const hvOn=()=>get("sw.hover",1)&&matchMedia("(hover:hover) and (pointer:fine)").matches;
function hvHide(){clearTimeout(hvT);hvW=null;const p=$q("#hvPop");if(p)p.remove()}
function hvShow(w){const s=w.dataset.s;if(!s||/^[HG]0*$/.test(s))return;const L=s[0],n=+s.slice(1);const lx=(typeof LEX!=="undefined"&&LEX)&&(L==="H"?LEX.H:LEX.G);const d=lx&&lx[n];
  const paint=()=>{if(hvW!==w)return;const raw=KO&&KO[L+n];const g=Array.isArray(raw)?raw[0]:raw;
    const forms=(typeof IDX!=="undefined")&&IDX.ready&&IDX.ko&&IDX.ko[s]?Object.entries(IDX.ko[s]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]):[];
    if(!d&&!g)return;let p=$q("#hvPop");if(!p){p=document.createElement("div");p.id="hvPop";document.body.appendChild(p)}
    const def=d&&d[3]?String(d[3]).replace(/\s+/g," "):"";
    p.innerHTML=`${d?`<div><span class="hvL ${L==="H"?"heb":""}">${E(d[0])}</span><span class="hvS">${L==="H"?"히":"헬"} ${E(s)}</span></div><div class="hvX">${E(d[1])}${d[2]?" · "+E(d[2]):""}</div>`:`<div class="hvX">${E(s)}</div>`}
      ${g?`<div class="hvK">${E(g)}</div>`:""}${forms.length?`<div class="hvD">옮긴 말: ${forms.map(E).join(", ")}</div>`:""}${!g&&def?`<div class="hvD">${E(def.length>110?def.slice(0,109)+"…":def)}</div>`:""}`;
    const r=w.getBoundingClientRect();const pw=p.offsetWidth,ph=p.offsetHeight;let x=r.left,y=r.bottom+6;if(x+pw>innerWidth-8)x=innerWidth-pw-8;if(y+ph>innerHeight-8)y=r.top-ph-6;p.style.left=Math.max(8,x)+"px";p.style.top=Math.max(8,y)+"px"};
  if(KO)paint();else lexKo().then(paint)}
function hvBind(){const box=$q("#ltext");if(!box||box.dataset.hv)return;box.dataset.hv=1;
  box.addEventListener("mouseover",e=>{if(!hvOn())return;const w=e.target.closest(".w[data-s]");if(!w||w===hvW)return;hvHide();hvW=w;hvT=setTimeout(()=>hvShow(w),380)});
  box.addEventListener("mouseout",e=>{const w=e.target.closest(".w[data-s]");if(w&&!w.contains(e.relatedTarget))hvHide()});
  box.addEventListener("scroll",hvHide,{passive:true});box.addEventListener("mousedown",hvHide)}

/* ---------- 3. 가계도 ---------- */
const pnm=i=>{const p=FAM.P[i];return p[0]||p[1].replace(/\s*\(.*\)$/,"")};
const pdis=i=>{const m=FAM.P[i][1].match(/\((.*)\)$/);return m?m[1]:""};
const pbox=(i,me)=>`<button class="ftB${me?" me":""}" data-fp="${i}" title="${E(FAM.P[i][1])}">${E(pnm(i))}${pdis(i)?`<small>${E(pdis(i))}</small>`:""}</button>`;
const NOTP=/^(God|Lord|Holy Spirit|Spirit)$/;
function chapPeople(){if(!FAM)return[];return(FAM.C[String(ST.book*1000+ST.ch)]||[]).filter(i=>!NOTP.test(FAM.P[i][1])).slice(0,24)}
function personFor(strong,v){if(!FAM)return null;const L=FAM.S[normS(strong)];if(!L||!L.length)return null;if(L.length===1)return L[0];
  const x=ST.book*1e6+ST.ch*1000+(v||1);let best=L[0],bd=Infinity;L.forEach(i=>{const f=FAM.P[i][10];const d=(f<=x?x-f:1e9+f-x)-FAM.P[i][11]*1000;if(d<bd){bd=d;best=i}});return best}
function treeHTML(i){const p=FAM.P[i];const uniq=a=>[...new Set(a)].filter(x=>x!==i);
  const par=uniq([...p[3],...p[4]]);const gp=uniq(par.flatMap(x=>[...FAM.P[x][3],...FAM.P[x][4]]));
  const sib=uniq(p[7]),pa=uniq(p[5]),ch=uniq(p[6]);
  const list=(a,n)=>a.slice(0,n).map(x=>pbox(x)).join("")+(a.length>n?`<span class="ftB more">외 ${a.length-n}명</span>`:"");
  const row=(k,v)=>v?`<div class="ftRow"><div class="k">${k}</div><div class="v">${v}</div></div>`:"";
  const chain=[];let c=i,g=0;while(g<40){const f=FAM.P[c][3][0];if(f==null||chain.includes(f)||NOTP.test(FAM.P[f][1]))break;chain.push(f);c=f;g++}
  const line=chain.length>1?`<div class="s2Lab">계보 (아버지 쪽, ${chain.length}대)</div><div class="ftLine">${chain.reverse().map(x=>`<a data-fp="${x}">${E(pnm(x))}</a>`).join(" › ")} › <b>${E(pnm(i))}</b></div>`:"";
  const none=!par.length&&!sib.length&&!pa.length&&!ch.length;
  return `<div class="ftTree">${row("조부모",list(gp,8))}${row("부모",list(par,6))}${row("본인",pbox(i,1)+(pa.length?`<span class="ftB more">배우자</span>`+list(pa,6):""))}${row("형제",list(sib,12))}${row("자녀",list(ch,16))}</div>
   ${none?`<div class="s2Note">이 인물은 성경에 가족 관계가 기록되어 있지 않습니다.</div>`:""}${line}
   <div class="ftAct">${p[10]?`<button class="btn sm" data-fa="go">성경에서 보기 · ${E(bname(vB(p[10])))} ${vC(p[10])}:${vV(p[10])}</button>`:""}${p[12]>=0&&window.LXMAP?`<button class="btn sm" data-fa="map">발자취 지도</button>`:""}<button class="btn sm" data-fa="dict">사전</button></div>
   <div class="s2Note">${p[11]}개 구절에 나옵니다. 가족 관계 자료: Theographic Bible Metadata (CC BY-SA). 같은 이름의 다른 인물은 작은 글씨(영문 구분)로 나눕니다.</div>`}
function renderTree(host,i){css();if(!FAM){host.innerHTML=`<div class="empty"><span class="spin"></span> 가계도 자료를 여는 중…</div>`;fam().then(()=>FAM?renderTree(host,i):host.innerHTML='<div class="empty">가계도 자료를 열지 못했습니다.</div>');return}
  if(i==null)i=get("sw.s2ft",null);if(i==null||!FAM.P[i]){const cp=chapPeople();i=cp.length?cp[0]:FAM.P.findIndex(p=>p[1]==="Abraham")}
  put("sw.s2ft",i);host.dataset.ftp=i;const cp=chapPeople();
  host.innerHTML=`<div class="s2"><div class="s2Hd"><input class="s2In" data-fq placeholder="인물 찾기 (예: 보아스, 다윗, Ruth)"></div><div class="s2Res" hidden></div>
   ${cp.length?`<div class="s2Lab">${E(bname(ST.book))} ${ST.ch}장의 인물</div><div class="s2Chips">${cp.map(x=>`<button data-fp="${x}">${E(pnm(x))}</button>`).join("")}</div>`:""}
   <div class="s2Lab">${E(pnm(i))}의 가족</div>${treeHTML(i)}</div>`;
  const inp=host.querySelector("[data-fq]"),res=host.querySelector(".s2Res");
  inp.oninput=()=>{const q=inp.value.trim().toLowerCase();if(!q){res.hidden=true;return}const out=[];FAM.P.forEach((p,k)=>{if(out.length>=30)return;if((p[0]&&p[0].includes(q))||p[1].toLowerCase().includes(q))out.push(k)});
    out.sort((a,b)=>FAM.P[b][11]-FAM.P[a][11]);res.hidden=false;res.innerHTML=out.length?out.map(k=>`<button data-fp="${k}">${E(pnm(k))}<small class="dis">${E(FAM.P[k][1])} · ${FAM.P[k][11]}구절</small></button>`).join(""):`<div class="small muted" style="padding:6px">찾는 인물이 없습니다</div>`};
  host.onclick=e=>{const a=e.target.closest("[data-fp]");if(a&&a!==host){renderTree(host,+a.dataset.fp);return}const f=e.target.closest("[data-fa]");if(!f)return;const p=FAM.P[i];
    if(f.dataset.fa==="go")jump(vB(p[10]),vC(p[10]),vV(p[10]));else if(f.dataset.fa==="map")LXMAP.showPerson(p[12]);else if(f.dataset.fa==="dict"&&window.LXT)LXT.openDict(p[0]||p[1].replace(/\s*\(.*\)$/,""))}}

/* ---------- 4. 연대표 ---------- */
const T2U=[[-1010,-1055],[-930,-975],[-716,-726],[-586,-588],[-500,-500]];
const tu=y=>{for(let k=0;k<T2U.length-1;k++){const[a,A]=T2U[k],[b,B]=T2U[k+1];if(y<=b||k===T2U.length-2)return Math.round(A+(y-a)*(B-A)/(b-a))}return y};
const K=(n,a,b,bk,ch)=>({n,a:tu(a),b:tu(b),r:[bk,ch]});const U=(n,a,b,bk,ch)=>({n,a,b,r:[bk,ch]});
const LANES=[
 ["시대",[U("창조와 족장 이전",-4004,-1996,1,1),U("족장 시대",-1996,-1706,1,12),U("애굽 체류",-1706,-1491,2,1),U("광야",-1491,-1451,4,1),U("정복·사사",-1451,-1095,6,1),U("통일 왕국",-1095,-975,9,9),U("분열 왕국",-975,-588,11,12),U("포로기",-588,-536,12,25),U("귀환·바사",-536,-332,15,1),U("헬라",-332,-63,27,8),U("로마",-63,-5,42,2),U("예수님의 생애",-5,30,40,1),U("초대 교회",30,100,44,1)],1],
 ["족장·지도자",[U("아브라함",-1996,-1821,1,12),U("이삭",-1896,-1716,1,21),U("야곱",-1836,-1689,1,25),U("요셉",-1745,-1635,1,37),U("모세",-1571,-1451,2,2),U("여호수아",-1491,-1426,6,1)]],
 ["사사",[U("옷니엘",-1405,-1365,7,3),U("에훗",-1325,-1285,7,3),U("드보라",-1285,-1245,7,4),U("기드온",-1245,-1205,7,6),U("입다",-1143,-1137,7,11),U("엘리",-1156,-1116,9,1),U("삼손",-1136,-1117,7,13),U("사무엘",-1116,-1095,9,3)]],
 ["통일 왕국·유다 왕",[K("사울",-1050,-1010,9,9),K("다윗",-1010,-970,10,1),K("솔로몬",-970,-930,11,1),K("르호보암",-930,-913,11,12),K("아비얌",-913,-910,11,15),K("아사",-910,-869,11,15),K("여호사밧",-872,-848,11,22),K("여호람",-848,-841,12,8),K("아달랴",-841,-835,12,11),K("요아스",-835,-796,12,12),K("아마샤",-796,-767,12,14),K("웃시야",-792,-740,12,15),K("요담",-750,-732,12,15),K("아하스",-735,-716,12,16),K("히스기야",-716,-686,12,18),K("므낫세",-697,-642,12,21),K("아몬",-642,-640,12,21),K("요시야",-640,-609,12,22),K("여호야김",-609,-598,12,23),K("여호야긴",-598,-597,12,24),K("시드기야",-597,-586,12,24)]],
 ["이스라엘(북) 왕",[K("여로보암",-930,-909,11,12),K("나답",-909,-908,11,15),K("바아사",-908,-886,11,15),K("엘라",-886,-885,11,16),K("오므리",-885,-874,11,16),K("아합",-874,-853,11,16),K("아하시야",-853,-852,11,22),K("요람",-852,-841,12,3),K("예후",-841,-814,12,9),K("여호아하스",-814,-798,12,13),K("요아스",-798,-782,12,13),K("여로보암 2세",-793,-753,12,14),K("스가랴·살룸",-753,-752,12,15),K("므나헴",-752,-742,12,15),K("브가히야",-742,-740,12,15),K("베가",-740,-732,12,15),K("호세아",-732,-722,12,17)]],
 ["선지자",[K("엘리야",-875,-848,11,17),K("엘리사",-848,-797,12,2),K("요나",-785,-775,32,1),K("아모스",-765,-755,30,1),K("호세아",-755,-715,28,1),K("이사야",-740,-681,23,1),K("미가",-735,-700,33,1),K("나훔",-663,-612,34,1),K("스바냐",-640,-621,36,1),K("예레미야",-627,-580,24,1),K("하박국",-609,-598,35,1),U("다니엘",-606,-534,27,1),U("에스겔",-595,-574,26,1),U("학개",-520,-520,37,1),U("스가랴",-520,-518,38,1),U("말라기",-433,-424,39,1),U("세례 요한",26,29,40,3)]],
 ["포로 후·신약",[U("스룹바벨",-536,-515,15,2),U("에스더",-483,-473,17,1),U("에스라",-458,-440,15,7),U("느헤미야",-446,-432,16,1),U("베드로",30,67,44,2),U("바울",34,67,44,9),U("요한",30,96,43,1)]]];
const SEG=[[-4100,-2000,.1],[-2000,-1000,.9],[-1000,-400,1.8],[-400,-10,.45],[-10,100,14]];
const STEP=[1000,100,50,200,10];
function X(y){let x=0;for(const[a,b,s]of SEG){if(y<=b)return x+Math.max(0,y-a)*s;x+=(b-a)*s}return x}
const TW=SEG.reduce((t,[a,b,s])=>t+(b-a)*s,0)+160;
function stack(items,w,rows){const ends=[];return items.map(it=>{const x0=X(it.a),x1=Math.max(X(it.b),x0+w(it));let r=ends.findIndex(e=>e<x0-4);if(r<0){if(ends.length<rows){r=ends.length;ends.push(0)}else r=-1}if(r>=0)ends[r]=x1;return Object.assign({},it,{x0,x1,row:r})})}
const BOOKYR={8:-1312,18:-1520,19:-1040,20:-1000,21:-977,22:-1014,25:-588,29:-800,31:-587,45:57,46:56,47:57,48:53,49:61,50:61,51:61,52:53,53:53,54:64,55:66,56:64,57:62,58:64,59:45,60:64,61:66,62:90,63:90,64:90,65:65,66:96};
function nowYear(evs){const key=ST.book*1000+ST.ch;let ys=evs.filter(e=>Math.floor(e.v/1000)===key).map(e=>e.y);
  if(!ys.length){let bd=1e9;evs.forEach(e=>{if(vB(e.v)!==ST.book)return;const d=Math.abs(vC(e.v)-ST.ch);if(d<bd){bd=d;ys=[e.y]}else if(d===bd)ys.push(e.y)})}
  if(!ys.length){LANES.slice(1).forEach(([,its])=>its.forEach(it=>{if(it.r[0]===ST.book&&it.r[1]<=ST.ch)ys.push(it.a)}))}
  if(!ys.length&&BOOKYR[ST.book]!=null)ys=[BOOKYR[ST.book]];
  if(!ys.length)return null;ys.sort((a,b)=>a-b);return ys[Math.floor(ys.length/2)]}
function renderTimeline(host){css();host.innerHTML=`<div class="empty"><span class="spin"></span> 연대표를 그리는 중…</div>`;
  geo().then(g=>{const evs=g&&g.E?g.E.map((e,i)=>({n:e[0],y:yr(e[1]),v:e[4],i})).filter(e=>e.y!=null&&e.y>=-4100&&e.y<=100):[];
   const ny=nowYear(evs);
   const axis=[];let x=0;SEG.forEach(([a,b,s],k)=>{const st=STEP[k];for(let y=Math.ceil(a/st)*st;y<b;y+=st){if(y===0)continue;axis.push(`<i style="left:${X(y)+8}px"></i><span style="left:${X(y)+8}px">${yLab(y)}</span>`)}});
   let lanesH="";LANES.forEach(([nm,its,era])=>{const st=stack(its.map(it=>Object.assign({},it,{b:Math.max(it.b,it.a)})),it=>era?0:it.n.length*12+14,era?1:3);const rows=Math.max(1,...st.map(s=>s.row+1));
     lanesH+=`<div class="tlLane" style="height:${rows*24+26}px"><span class="ln">${E(nm)}</span>${st.filter(s=>s.row>=0).map(s=>{const w=Math.max(X(s.b)-X(s.a),era?0:s.n.length*12+12);return `<div class="tlIt${era?" era":""}" style="left:${s.x0+8}px;top:${22+s.row*24}px;width:${Math.max(w,8)}px" ${era?"":`data-r="${s.r[0]},${s.r[1]}"`} title="${E(s.n)} · ${yLab(s.a)}${s.b!==s.a?"–"+yLab(s.b).replace(/^주[전후] /,""):""}">${E(s.n)}</div>`}).join("")}</div>`});
   const est=stack(evs.map(e=>({n:e.n,a:e.y,b:e.y,v:e.v})),it=>it.n.length*11.5+16,6);
   const erows=6;lanesH+=`<div class="tlLane" style="height:${erows*20+26}px"><span class="ln">성경의 사건 (${evs.length})</span>${est.map(s=>`<div class="tlEv${s.row<0?" dot":""}" style="left:${s.x0+8-3}px;top:${22+(s.row<0?erows-1:s.row)*20}px" data-v="${s.v}" title="${E(s.n)} · ${yLab(s.a)} · ${E(bname(vB(s.v)))} ${vC(s.v)}:${vV(s.v)}">${E(s.n)}</div>`).join("")}</div>`;
   host.innerHTML=`<div class="s2"><div class="tlBar"><span class="small muted">${ny!=null?`지금 읽는 ${E(bname(ST.book))} ${ST.ch}장 ≈ ${yLab(ny)}`:"이 장은 연대를 정하기 어렵습니다"}</span><span style="flex:1"></span>${ny!=null?`<button class="btn sm" data-tn>지금 읽는 곳으로</button>`:""}<button class="btn sm" data-tj="-1996">족장</button><button class="btn sm" data-tj="-1010">왕국</button><button class="btn sm" data-tj="-588">포로</button><button class="btn sm" data-tj="0">신약</button></div>
    <div class="tlBox"><div class="tlIn" style="width:${TW}px"><div class="tlAx">${axis.join("")}</div>${lanesH}${ny!=null?`<div class="tlNow" style="left:${X(ny)+8}px"><b>지금 읽는 곳</b></div>`:""}</div></div>
    <div class="s2Note">막대와 사건을 누르면 그 성경 본문으로 갑니다. 연대는 어셔(Ussher) 전통 연대를 바탕으로 한 대략값이며, 학자마다 다를 수 있습니다. 주전 2000년 이전과 신구약 중간기는 좁게, 예수님과 초대 교회 시대는 넓게 그렸습니다. 사건 자료: Theographic Bible Metadata (CC BY-SA).</div></div>`;
   const box=host.querySelector(".tlBox");const fit=()=>{const r=host.getBoundingClientRect();const h=Math.max(300,(host.closest(".rxB,.fwb")||host).clientHeight-90);box.style.setProperty("--tlH",h+"px")};fit();
   const to=y=>{box.scrollLeft=Math.max(0,X(y)+8-box.clientWidth/2)};to(ny!=null?ny:-1010);
   host.querySelectorAll("[data-tj]").forEach(b=>b.onclick=()=>to(+b.dataset.tj));const tn=host.querySelector("[data-tn]");tn&&(tn.onclick=()=>to(ny));
   box.onclick=e=>{const it=e.target.closest("[data-r]");if(it){const[b,c]=it.dataset.r.split(",").map(Number);jump(b,c);return}const ev=e.target.closest("[data-v]");if(ev){const v=+ev.dataset.v;jump(vB(v),vC(v),vV(v))}}})}

/* ---------- 5. 낱말 통계 ---------- */
function primIt(){try{const it=byLabel(ST.prim);return it}catch(e){return null}}
function stripT(t){return String(t||"").replace(/<[^>]*>/g,"").replace(/[〔〕⟦⟧⦃⦄《》⸨⸩⟪⟫⟬⟭]/g,"")}
function renderStats(host,qv){css();if(qv==null)qv=host.dataset.sq||(ST.word||get("sw.s2st",""));host.dataset.sq=qv;
  host.innerHTML=`<div class="s2"><div class="s2Hd"><input class="s2In" data-sqi placeholder="낱말이나 원어 번호 (예: 사랑, 은혜, G26, H2617)" value="${E(qv)}"><button class="btn sm" data-sgo>세기</button>${ST.word&&ST.word!==qv?`<button class="btn sm" data-sw>고른 원어 ${E(ST.word)}</button>`:""}</div><div data-sout></div></div>`;
  const inp=host.querySelector("[data-sqi]"),out=host.querySelector("[data-sout]");
  const run=()=>{const q=inp.value.trim();if(q)put("sw.s2st",q);host.dataset.sq=q;count(q,out)};
  host.querySelector("[data-sgo]").onclick=run;inp.onkeydown=e=>{if(e.key==="Enter")run()};const sw=host.querySelector("[data-sw]");sw&&(sw.onclick=()=>{inp.value=ST.word;run()});
  if(qv)count(qv,out);else out.innerHTML=`<div class="s2Note">낱말을 넣으면 성경 66권에 어떻게 퍼져 있는지 보여 줍니다. 성경 본문에서 원어 낱말을 누른 뒤 ‘고른 원어’를 누르면 원어 번호로 셉니다.</div>`}
async function count(qs,out){const strong=/^[HGhg]\d{1,5}$/.test(qs);const hits=new Map(),per=new Array(67).fill(0);let total=0,label="";
  out.innerHTML=`<div class="empty"><span class="spin"></span> 세는 중…</div>`;
  if(strong){const s=qs[0].toUpperCase()+(+qs.slice(1));if(typeof IDX==="undefined"||!IDX.ready){try{await buildIndex()}catch(e){}}
    const key=IDX&&IDX.occ?Object.keys(IDX.occ).find(k=>normS(k)===s):null;if(!key){out.innerHTML=`<div class="s2Note">${typeof IDX==="undefined"||!IDX.ready?"원어 번호로 세려면 원어 연결 성경(개역한글S·KJV 등)이 필요합니다.":"이 번호는 성경에 나오지 않습니다."}</div>`;return}
    IDX.occ[key].forEach(v=>{hits.set(v,1);per[vB(v)]++});total=IDX.occ[key].length;label=`${IDX.label||"원어 본문"} · ${key}`;
    const lx=(typeof LEX!=="undefined"&&LEX)&&(s[0]==="H"?LEX.H:LEX.G);const d=lx&&lx[+s.slice(1)];const forms=IDX.ko&&IDX.ko[key]?Object.entries(IDX.ko[key]).sort((a,b)=>b[1]-a[1]).slice(0,10):[];
    label+=d?` · ${d[0]} (${d[1]})`:"";out.dataset.forms=JSON.stringify(forms)}
  else{const it=primIt();if(!it){out.innerHTML=`<div class="s2Note">성경을 먼저 열어 주세요.</div>`;return}if(!isOpen(it))await need([it.label]);
    const rows=q(it,"select book,chapter,verse,btext from Bible where btext like ?",["%"+qs+"%"]);const re=new RegExp(qs.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"g");
    rows.forEach(([b,c,v,t])=>{const n=(stripT(t).match(re)||[]).length;if(!n)return;const k=b*1e6+c*1000+v;hits.set(k,n);per[b]++;total+=n});label=it.label;out.dataset.forms="[]"}
  const vs=[...hits.keys()].sort((a,b)=>a-b);if(!vs.length){out.innerHTML=`<div class="s2Note">‘${E(qs)}’을(를) ${E(label)}에서 찾지 못했습니다.</div>`;return}
  const ot=vs.filter(v=>vB(v)<=39).length,nt=vs.length-ot;const max=Math.max(...per.slice(1));
  const chs=new Map();vs.forEach(v=>{const k=Math.floor(v/1000);chs.set(k,(chs.get(k)||0)+1)});const topC=[...chs.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8);
  const topB=per.map((n,b)=>[b,n]).slice(1).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,8);const forms=JSON.parse(out.dataset.forms||"[]");
  out.innerHTML=`<div class="small muted">${E(label)}</div>
   <div class="stSum"><div><b>${vs.length.toLocaleString()}</b><span>구절</span></div>${strong?"":`<div><b>${total.toLocaleString()}</b><span>번 나옴</span></div>`}<div><b>${ot.toLocaleString()}</b><span>구약</span></div><div><b>${nt.toLocaleString()}</b><span>신약</span></div></div>
   <div class="s2Lab">66권에 퍼진 모양 (막대를 누르면 그 책의 구절)</div>
   <div class="stChart">${per.slice(1).map((n,k)=>`<button class="${n?"":"z"}${k>=39?" nt":""}" style="height:${n?Math.max(3,n/max*100):0}%" data-sb="${k+1}" title="${E(bname(k+1))} ${n}구절"></button>`).join("")}</div><div class="stAx"><span>창세기 … 말라기</span><span>마태복음 … 요한계시록</span></div>
   ${forms.length?`<div class="s2Lab">이렇게 옮겼습니다</div><div class="s2Chips">${forms.map(([w,c])=>`<button data-sf="${E(w)}">${E(w)} <small class="dis">${c}</small></button>`).join("")}</div>`:""}
   <div class="s2Lab">많이 나오는 책</div><div class="stTop">${topB.map(([b,n])=>`<button data-sb="${b}"><span>${E(bname(b))}</span><i style="width:${n/topB[0][1]*100}%"></i><em>${n}</em></button>`).join("")}</div>
   <div class="s2Lab">많이 나오는 장</div><div class="s2Chips">${topC.map(([k,n])=>`<button data-sc="${k}">${E(BOOKS[Math.floor(k/1000)-1][1]||bname(Math.floor(k/1000)))} ${k%1000}장 <small class="dis">${n}</small></button>`).join("")}</div>
   <div data-svs></div>`;
  const it=primIt();const vsBox=out.querySelector("[data-svs]");
  const showBook=b=>{const L=vs.filter(v=>vB(v)===b);vsBox.innerHTML=`<div class="s2Lab">${E(bname(b))} · ${L.length}구절</div><div class="stVs">${L.slice(0,200).map(v=>{let t="";try{t=it&&isOpen(it)?stripT((q(it,"select btext from Bible where book=? and chapter=? and verse=?",[vB(v),vC(v),vV(v)])[0]||[""])[0]):""}catch(e){}return `<button data-sv="${v}"><b>${vC(v)}:${vV(v)}</b>${E(t.length>90?t.slice(0,89)+"…":t)}</button>`}).join("")}</div>`;vsBox.scrollIntoView({block:"nearest"})};
  out.onclick=e=>{const b=e.target.closest("[data-sb]");if(b&&!b.classList.contains("z")){showBook(+b.dataset.sb);return}const c=e.target.closest("[data-sc]");if(c){const k=+c.dataset.sc;jump(Math.floor(k/1000),k%1000);return}
    const v=e.target.closest("[data-sv]");if(v){const x=+v.dataset.sv;jump(vB(x),vC(x),vV(x));return}const f=e.target.closest("[data-sf]");if(f){const h=out.closest("[data-s2k]")||out.parentElement.parentElement;renderStats(h,f.dataset.sf)}}}

/* ---------- 6. 이 장의 지명 (한글 설명) ---------- */
function renderPlaces(host){css();host.innerHTML=`<div class="empty"><span class="spin"></span> 지명을 찾는 중…</div>`;
  geo().then(g=>{if(!g){host.innerHTML='<div class="empty">지도 자료를 열지 못했습니다.</div>';return}const lo=ST.book*1e6+ST.ch*1000,hi=lo+999;const L=[];
    g.P.forEach((p,i)=>{const r=(p[8]||[]).filter(v=>v>lo&&v<=hi);if(r.length)L.push([i,r[0],r.length])});L.sort((a,b)=>a[1]-b[1]);
    host.innerHTML=`<div class="s2"><div class="s2Hd"><span class="small muted">${E(bname(ST.book))} ${ST.ch}장에 나오는 곳 ${L.length}</span><span style="flex:1"></span>${window.LXMAP?`<button class="btn sm" data-pm>지도로 보기</button>`:""}</div>
     ${L.length?`<div class="plL">${L.map(([i,v])=>{const p=g.P[i];return `<button data-pi="${i}"><b>${E(p[1])}</b><em>${vV(v)}절${p[4]?" · "+E(p[4]):""}</em><span>${E(p[11]||p[7]||"")}</span></button>`}).join("")}</div>`:`<div class="s2Note">이 장에는 위치를 아는 지명이 없습니다.</div>`}
     <div class="s2Note">지명을 누르면 지도에서 보여 줍니다. 설명은 영문 자료(TIPNR·OpenBible)를 우리말로 옮긴 것입니다.</div></div>`;
    host.onclick=e=>{if(e.target.closest("[data-pm]")){LXMAP.chapterMap();return}const b=e.target.closest("[data-pi]");if(b&&window.LXMAP)LXMAP.showPlace(+b.dataset.pi)}})}

/* ---------- 7. 사전 (칸 안에서) ---------- */
let EAS=null,EAS_P=null;const eas=()=>EAS?Promise.resolve(EAS):(EAS_P||(EAS_P=fetch("easton.json").then(r=>r.json()).then(j=>EAS=j).catch(()=>({}))));
function renderDict(host,term){css();Promise.all([eas(),geo(),lexKo()]).then(([D,g])=>{const ko={};
  if(g){g.P.forEach(p=>{if(p[10]&&p[1])ko[p[1]]=p[10]});g.R.forEach(r=>{if(r[4]&&r[1])ko[r[1]]=r[4]})}
  const keys=Object.keys(D);term=term||host.dataset.dt||"";host.dataset.dt=term;
  host.innerHTML=`<div class="s2"><div class="s2Hd"><input class="s2In" data-dq placeholder="낱말 찾기 (예: 베들레헴, 언약, Covenant)" value="${E(term)}"></div><div class="s2Res" hidden></div><div data-dout></div></div>`;
  const inp=host.querySelector("[data-dq]"),res=host.querySelector(".s2Res"),out=host.querySelector("[data-dout]");
  const show=t=>{host.dataset.dt=t;res.hidden=true;out.innerHTML=D[t]?`<div class="esBox" style="border:none"><div class="s2Lab">이스턴 성경 사전 · ${E(t)}</div><div class="esTx">${D[t]}</div></div>`:"";const box=out.querySelector(".esBox");if(box&&window.LXT)LXT.trBar(box,D[t],"easton|"+t,t)};
  inp.oninput=()=>{const q=inp.value.trim();if(!q){res.hidden=true;return}const ql=q.toLowerCase();const out2=[];
    Object.entries(ko).forEach(([k,t])=>{if(out2.length<12&&k.includes(q)&&D[t])out2.push([k,t])});keys.forEach(t=>{if(out2.length<30&&t.toLowerCase().startsWith(ql))out2.push([t,t])});
    res.hidden=false;res.innerHTML=out2.length?out2.map(([k,t])=>`<button data-dk="${E(t)}">${E(k)}${k!==t?`<small class="dis">${E(t)}</small>`:""}</button>`).join(""):`<div class="small muted" style="padding:6px">사전에 없습니다. 한글 낱말은 지명·인물만 찾을 수 있습니다 — 영어로 넣어 보세요.</div>`};
  res.onclick=e=>{const b=e.target.closest("[data-dk]");if(b)show(b.dataset.dk)};
  if(term&&D[term])show(term);else if(!term)out.innerHTML=`<div class="s2Note">이스턴 성경 사전(영문, 3,900여 항목)에서 찾습니다. 지명·인물은 한글 이름으로도 찾을 수 있고, ‘한글로 보기’를 누르면 AI가 우리말로 옮깁니다(번역은 기기에 저장되어 다음부터 바로 열립니다).</div>`})}

/* ---------- 따로 여는 창 (연구 모드 밖) ---------- */
const KINDS=[["tl","연대표"],["ft","가계도"],["st","낱말 통계"],["pl","이 장의 지명"],["dc","사전"]];
function paint(kind,host){host.setAttribute("data-s2k",kind);host.onclick=null;if(kind==="tl")renderTimeline(host);else if(kind==="ft")renderTree(host,host.dataset.ftp?+host.dataset.ftp:null);else if(kind==="st")renderStats(host);else if(kind==="pl")renderPlaces(host);else if(kind==="dc")renderDict(host)}
function openWin(kind,arg){css();if(RM.on&&wide()){const k=RM.panes.indexOf(kind);if(k<0){RM.panes[RM.panes.length-1]=kind;saveRM();buildPanes()}const h=$q(`#rx${RM.panes.indexOf(kind)} .rxB`);if(h){if(kind==="ft"&&arg!=null)renderTree(h,arg);else if(kind==="st"&&arg!=null)renderStats(h,arg)}return}
  const nm=(KINDS.find(k=>k[0]===kind)||[,""])[1];const w=LXT.fwin("s2w_"+kind,nm,`<div data-s2host style="padding:12px 14px"></div>`);const h=(w||document).querySelector("[data-s2host]")||$q("#s2w_"+kind+" [data-s2host]");if(!h)return;
  if(kind==="ft"&&arg!=null){h.dataset.ftp=arg}if(kind==="st"&&arg!=null)h.dataset.sq=arg;paint(kind,h);const win=$q("#s2w_"+kind);if(win&&kind==="tl"&&!get("sw.fwin.s2w_tl",null)){win.style.width=Math.min(innerWidth-40,900)+"px";win.style.left="20px"}}

/* ---------- 연구 모드 ---------- */
const RM={on:false,panes:["tl"]};
function loadRM(){const s=get("sw.rmode",null);if(s){RM.on=!!s.on;RM.panes=Array.isArray(s.panes)&&s.panes.length?s.panes.slice(0,2):["tl"]}}
function saveRM(){put("sw.rmode",{on:RM.on,panes:RM.panes})}
function buildPanes(){document.querySelectorAll(".rxP").forEach(x=>x.remove());const L=$q("#left");if(!L||!RM.on||!$q("#study"))return;
  const n=RM.panes.length;document.body.style.setProperty("--rmCols",n>1?"minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)":"minmax(0,1.05fr) minmax(0,1fr) minmax(0,1fr)");
  RM.panes.forEach((kind,k)=>{const P=document.createElement("section");P.className="rxP x"+(k+1);P.id="rx"+k;
    P.innerHTML=`<div class="rxH">${KINDS.map(([id,nm])=>`<button class="t ${id===kind?"on":""}" data-k="${id}">${nm}</button>`).join("")}<span style="flex:1"></span>${n<2&&innerWidth>=1800?`<button class="iconbtn" data-add title="칸 하나 더 펼치기">＋</button>`:""}${n>1?`<button class="iconbtn" data-rm title="이 칸 닫기">✕</button>`:""}</div><div class="rxB"></div>`;
    L.appendChild(P);const B=P.querySelector(".rxB");paint(kind,B);
    P.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{RM.panes[k]=b.dataset.k;saveRM();P.querySelectorAll("[data-k]").forEach(x=>x.classList.toggle("on",x===b));paint(b.dataset.k,B)});
    const a=P.querySelector("[data-add]");a&&(a.onclick=()=>{RM.panes.push(RM.panes[0]==="ft"?"st":"ft");saveRM();buildPanes()});
    const r=P.querySelector("[data-rm]");r&&(r.onclick=()=>{RM.panes.splice(k,1);saveRM();buildPanes()})})}
function setRM(on){RM.on=on;saveRM();document.body.classList.toggle("rmode",on);if(on){ST.studyMin=false;const s=$q("#study");s&&s.classList.remove("min")}
  const b=$q(".rmBtn");if(b){b.classList.toggle("on",on);b.title=on?"글쓰기 화면으로 돌아가기":"연구 모드 — 원고 칸을 접고 성경과 연구 창을 나란히 펼칩니다";b.setAttribute("aria-label",b.title)}buildPanes();
  if(on&&!wide())toast("연구 모드는 넓은 화면(가로 1100px 이상)에서 펼쳐집니다");else toast(on?"연구 모드 — 원고 칸을 접었습니다":"글쓰기 화면으로 돌아왔습니다",1400);
  const m=$q("#s2Mode");if(m){const ic=m.querySelector(".mic");m.textContent="";if(ic)m.appendChild(ic);m.append(on?"글쓰기 화면으로":"연구 모드")}}

/* ---------- 본문 다시 그릴 때 ---------- */
function refreshPanes(){if(!RM.on)return;RM.panes.forEach((kind,k)=>{const B=$q(`#rx${k} .rxB`);if(!B){buildPanes();return}if(kind==="tl"||kind==="pl"||kind==="ft")paint(kind,B)})}
const _rl=window.renderLeft;
if(typeof _rl==="function"){window.renderLeft=function(){const r=_rl.apply(this,arguments);try{css();rmBtn();hvBind();const k=ST.book*1000+ST.ch;if(RM.on){if(!$q(".rxP"))buildPanes();else if(k!==hostKey){hostKey=k;refreshPanes()}}hostKey=k}catch(e){console.warn(e)}return r}}
let hostKey=0;

/* 본문의 인물 낱말을 누르면 가계도 칸이 따라옵니다 */
window.LXS2={takePerson(w){if(!RM.on||!wide()||!FAM)return false;const k=RM.panes.indexOf("ft");if(k<0)return false;const vv=w.closest("[data-v]");const i=personFor(w.dataset.s,vv?+vv.dataset.v:1);if(i==null)return false;const B=$q(`#rx${k} .rxB`);if(!B)return false;renderTree(B,i);return true},
  open:openWin,setRM,get on(){return RM.on},renderTree,renderTimeline,renderStats,renderPlaces,renderDict};

/* ---------- 메뉴·명령 ---------- */
const MI=[["s2Mode","연구 모드",()=>setRM(!RM.on)],["s2Tl","연대표",()=>openWin("tl")],["s2Ft","가계도",()=>openWin("ft")],["s2St","낱말 통계",()=>openWin("st")]];
function addMenu(){const m=$q("#moreMenu");if(!m||$q("#s2Mode"))return!!m;MI.forEach(([id,lb,fn])=>{const b=document.createElement("button");b.className="mi";b.id=id;b.innerHTML=`<span class="mic">▦</span>${id==="s2Mode"&&RM.on?"글쓰기 화면으로":lb}`;b.onclick=()=>{m.hidden=true;fn()};m.appendChild(b)});return true}
const _cm=window.LXCMDS;window.LXCMDS=function(){const L=_cm?_cm():[];return L.concat([["연구 모드 (원고 접고 연구 창 펼치기)","research mode study",()=>setRM(!RM.on)],["연대표","timeline chronology",()=>openWin("tl")],["가계도","family tree genealogy",()=>openWin("ft")],["낱말 통계","word statistics count",()=>openWin("st")],["이 장의 지명 (한글 설명)","places",()=>openWin("pl")],[get("sw.hover",1)?"원어 미리보기 끄기":"원어 미리보기 켜기","hover preview",()=>{const v=get("sw.hover",1)?0:1;put("sw.hover",v);toast(v?"마우스를 올리면 원어를 미리 보여 줍니다":"원어 미리보기를 껐습니다")}]])};

/* ---------- 시작 ---------- */
loadRM();css();
if(RM.on)document.body.classList.add("rmode");
let tries=0;const iv=setInterval(()=>{tries++;addMenu();if($q("#left .lhead")){rmBtn();hvBind();if(RM.on&&!$q(".rxP"))buildPanes()}if(tries>40)clearInterval(iv)},500);
fam();
})();
