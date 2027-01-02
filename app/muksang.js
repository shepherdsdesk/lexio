/* 렉시오 — 매일의 묵상 원고 틀과 메일 보내기
   촬영표(shepherdsdesk/muksang)의 '매일의 묵상 작성하기'에서 일정을 받아 원고를 엽니다.
   원고 표시: 〔자막〕은 초록, 《강조》는 주황으로 워드 파일에 나갑니다. index.html 다음에 불러옵니다. */
(function(){
const PLACE="매일의 묵상",SERIES="오늘의 양식편";
if(TYPES.some(t=>t.id==="muksang"))return;
PLACES.splice(2,0,[PLACE,10]);
/* 목표 시간 10분 (이미 만든 원고가 8분·12분이면 10분으로) */
function to12(){try{if(SER&&SER.place===PLACE&&(+SER.minutes===8||+SER.minutes===12)){SER.minutes=10;saveLocal();const m=document.getElementById("sMin");if(m)m.value=10;renderFooter()}}catch(_){}}
setTimeout(to12,0);
if(typeof loadSermon==="function"){const oL=loadSermon;window.loadSermon=function(){const r=oL.apply(this,arguments);Promise.resolve(r).then(to12);return r}}
TYPES.splice(4,0,{id:"muksang",nm:"매일의 묵상",ds:"영상 촬영용 짧은 묵상 원고. 자막 표시와 메일 보내기",place:PLACE,st:"muksang"});
STRUCTS.splice(4,0,{id:"muksang",nm:"매일의 묵상 (촬영 원고)",ds:"인사 → 여는 이야기 → 말씀 → 교훈 → 고백과 축복 → 기도, 약 2,800자",blocks:[
 ["인사","평안을 묻고 오늘의 은혜를 구하는 두 문장"],
 ["여는 이야기","오늘의 양식 예화나 삶의 장면으로 시작해 본문으로 잇기"],
 ["말씀","본문을 두세 번에 나누어 자막으로 넣고, 그 사이에 뜻을 풀기"],
 ["교훈과 적용","이 말씀이 주는 한두 가지 교훈. 교훈 문장은 자막으로 표시"],
 ["고백과 축복","함께 고백할 한 문장(자막)과 하루를 축복하는 말"],
 ["기도","감사, 회개, 간구. 예수님의 이름으로 마무리"]]});

const mine=()=>!!SER&&SER.type==="muksang",mk=()=>SER.mk||{};
const DOW="일월화수목금토",D=s=>{const d=new Date(s+"T00:00");return isNaN(d)?null:d};
const md=s=>{const d=D(s);return d?`${d.getMonth()+1}월 ${d.getDate()}일`:""},mdw=s=>{const d=D(s);return d?`${md(s)}(${DOW[d.getDay()]})`:""};
const who=o=>(o.name+" "+(o.role===undefined?"목사":o.role)).trim();
const air=()=>mk().air||SER.date;

/* ---------- 본문 표기 읽기: '창세기 1:1, 9-10', '시편 127:1-128:2', '막 4:35-41; 6:48-51' ---------- */
function parseRef(t){
  const m=/^\s*([1-3]?\s*[가-힣]+[1-3]?[가-힣]*)\s*(\d.*)$/.exec(t||"");if(!m)return null;
  const nm=m[1].replace(/\s/g,"").replace(/1(?=서$)/,"일").replace(/2(?=서$)/,"이").replace(/3(?=서$)/,"삼"),b=BOOKMAP[nm];if(!b)return null;
  let c=0;const rs=[];
  for(const p of m[2].split(/[,;]/).map(x=>x.trim()).filter(Boolean)){
    const r=/^(?:(\d+)\s*:\s*)?(\d+)(?:\s*[-~–]\s*(?:(\d+)\s*:\s*)?(\d+))?$/.exec(p);if(!r)return null;
    if(r[1])c=+r[1];if(!c)return null;const v1=+r[2],c2=r[3]?+r[3]:c,v2=r[4]?+r[4]:v1;
    if(c2===c)rs.push([c,v1,v2]);else{rs.push([c,v1,200]);for(let k=c+1;k<c2;k++)rs.push([k,1,200]);rs.push([c2,1,v2]);c=c2}
  }
  return rs.length?{b,rs}:null;
}
function refOf(p){return (p&&p.mref)||(p?{b:p.b,rs:[[p.c,p.v1,p.v2]]}:null)}
async function versesOf(p,tr){
  const R=refOf(p);if(!R||!tr)return[];try{await need([tr])}catch(e){}
  const out=[];for(const[c,a,z]of R.rs)for(let v=a;v<=z;v++){const t=verseText(tr,R.b,c,v);if(t)out.push({c,v,t});else if(z===200)break}
  return out;
}
const fill0=passageFill;
passageFill=async function(force){ // 떨어진 절로 된 본문은 정해진 절만 채웁니다
  const p=SER&&SER.passage;if(!p||!p.mref)return fill0(force);if(!LIB.length)return false;
  const tr=(p.tr&&byLabel(p.tr))?p.tr:defaultTr();if(!tr||(!force&&p.text&&p.text.length&&p.tr===tr))return false;
  const cur=SER,vs=await versesOf(p,tr);if(!vs.length||cur.passage!==p)return false;
  const many=new Set(vs.map(x=>x.c)).size>1;p.text=vs.map(x=>[many?x.c+":"+x.v:x.v,x.t]);p.tr=tr;saveLocal();return true;
};
function mkPassage(t){const R=parseRef(t);if(!R)return null;const[c,a]=R.rs[0],last=R.rs.filter(r=>r[0]===c).pop();
  return{b:R.b,c,v1:a,v2:last[2]===200?a:last[2],label:t.trim(),mref:R}}

/* ---------- 촬영표에서 받은 일정으로 원고 열기 ---------- */
const key=o=>o.air+"|"+o.name;
/* 일정이 바뀌면 본문과 날짜를 새것으로 바꾸고 무엇이 달라졌는지 적어 둡니다. 쓴 글은 건드리지 않습니다 */
function renew(S,n){
  const o=S.mk,c=[],w=x=>x.film?mdw(x.film)+" "+x.time:"미정";
  if(o.text!==n.text){c.push(`본문: ${o.text||"미정"} → ${n.text||"미정"}`);const p=mkPassage(n.text);if(p)S.passage=p}
  if(o.film!==n.film||o.time!==n.time)c.push(`촬영: ${w(o)} → ${w(n)}`);
  S.mk=n;if(c.length)S.mkn=[...(S.mkn||[]),...c].slice(-6);return c.length}
let lastLook={};
async function look(){ // 미디어팀 시트를 직접 확인합니다 (촬영표를 연 적이 있는 기기에서만)
  const S=SER,o=S&&S.mk,k=(()=>{try{return localStorage.getItem("muksang-k")}catch(e){}})();
  if(!mine()||!o||!o.air||!/^[0-9a-f]{32}$/.test(k||"")||Date.now()-(lastLook[S.id]||0)<5*60000)return;lastLook[S.id]=Date.now();
  try{
    if(!window.MKS)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="../../muksang/sheet.js?v=2";s.onload=ok;s.onerror=no;document.head.append(s)});
    const K=await crypto.subtle.importKey("raw",Uint8Array.from(k.match(/../g),x=>parseInt(x,16)),"AES-GCM",false,["decrypt"]);
    await MKS.setup(b=>crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},K,b.slice(12)));
    const s=await MKS.read(),r=[...s.rows,...s.open].find(x=>x.air===o.air);if(!r||SER!==S||S.mk!==o)return;
    let ch=0;if(r.name!==o.name){const t=`담당: ${o.name} → ${r.name}`;if(!(S.mkn||[]).includes(t)&&!S.mkw){S.mkn=[...(S.mkn||[]),t];S.mkw=1;ch=1}}
    else ch=renew(S,{...o,role:MKS.role(r.name),film:r.film||o.film,time:r.time||o.time,text:r.text==="미정"?"":r.text});
    if(!ch)return;saveLocal();if(S.passage&&LIB.length)await passageFill();if(SER!==S)return;renderHead();if(S.stage===4&&$(".mkbar"))bar();
  }catch(e){console.warn("촬영 일정 확인",e)}
}
function take(){
  const m=/^#mk=([\w-]+)$/.exec(location.hash);if(!m)return;
  history.replaceState(null,"",location.pathname+location.search);
  let o;try{o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))))}catch(e){return toast("일정을 읽지 못했습니다. 촬영표에서 다시 눌러 주세요",3500)}
  if(/^[0-9a-f]{32}$/.test(o.k||""))try{localStorage.setItem("muksang-k",o.k)}catch(e){}
  const s=x=>String(x||"").slice(0,120);o={name:s(o.name),film:s(o.film),time:s(o.time),text:s(o.text),air:s(o.air),to:s(o.to),title:s(o.title).trim(),role:o.role===undefined?"목사":s(o.role)};
  if(!o.name||!D(o.air)||!D(o.film))return;
  try{saveLocal()}catch(e){}
  const old=LIST.map(x=>ls.get("sw.s."+x.id,null)).find(x=>x&&x.mk&&key(x.mk)===key(o));
  if(old){const auto=(old.mk.title||"");renew(old,o);if(o.title&&(!(old.title||"").trim()||old.title===auto))old.title=o.title;ls.set("sw.s."+old.id,old);loadSermon(old.id);toast("쓰시던 원고를 열었습니다")}
  else{
    const blank=!SER.title&&!SER.passage&&!SER.bigIdea&&!SER.notes&&!SER.type&&!SER.blocks.some(b=>(b.text||"").trim());
    if(!blank)SER=newSermonRaw();
    SER.mk=o;SER.title=o.title;SER.type="muksang";SER.date=o.air;SER.place=PLACE;SER.minutes=10;SER.passage=mkPassage(o.text);applyStruct("muksang");SER.stage=4;
    saveLocal();loadSermon(SER.id);toast(`${md(o.air)} 송출 원고를 새로 열었습니다`);
  }
  const ix=ls.get("sw.mk",{});ix[key(o)]=1;ls.set("sw.mk",ix);
  if(SER.passage){ST.book=SER.passage.b;ST.ch=SER.passage.c;ST.sel=null;saveView();if(LIB.length)renderLeft()}
  if(SER.passage&&LIB.length)passageFill().then(ok=>ok&&renderHead());
  showRight(true);
}

/* ---------- 쓰기 도구 줄 ---------- */
const stage0=renderStage;
renderStage=function(){stage0();if(mine()&&SER.stage===4){bar();look()}};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)look()});setInterval(()=>{if(!document.hidden)look()},5*60000);
function bar(){
  const G=$("#stage"),o=mk(),e=document.createElement("div"),was=$(".mkbar");if(was)was.remove();e.className="mkbar";
  const see=o.air&&localStorage.getItem("muksang-k");
  e.innerHTML=`${o.film?`<div class="mkinfo"><b>${esc(who(o))}</b><span>촬영 ${mdw(o.film)} ${esc(o.time)}</span><span>송출 ${mdw(o.air)}</span></div>`:""}${(SER.mkn||[]).length?`<div class="mkchg" role="status"><div><b>촬영 일정이 바뀌었습니다</b>${SER.mkn.map(t=>`<span>${esc(t)}</span>`).join("")}<small>쓰신 글은 그대로 두었습니다. 본문이 바뀌었으면 원고도 고쳐 주세요.</small></div><button class="btn" data-k="ok">확인</button></div>`:""}
   <div class="mkbtns">${see?`<button class="btn mkSee" data-k="see" title="${esc(md(air()))} 송출분 오늘의 양식 묵상지를 옆에 띄워 놓고, 보면서 원고를 씁니다"><i class="c0"></i>오늘의 양식 보기</button>`:""}<button class="btn" data-k="verse">본문 넣기</button><button class="btn mkCap" data-k="cap" title="고른 글을 〔자막〕으로 — 워드 파일에서 초록 글씨"><i class="c1"></i>자막</button><button class="btn mkEm" data-k="em" title="고른 글을 《강조》로 — 워드 파일에서 주황 글씨"><i class="c2"></i>강조</button><button class="btn primary" data-k="send">메일 보내기</button></div>`;
  e.addEventListener("mousedown",x=>{if(x.target.closest("button"))x.preventDefault()});
  e.onclick=x=>{const k=x.target.closest("[data-k]");if(k)({ok:()=>{delete SER.mkn;saveLocal();bar()},see:page,verse,cap:()=>mark("〔","〕","자막으로 띄울"),em:()=>mark("《","》","강조할"),send})[k.dataset.k]()};
  G.prepend(e);
}
/* 오늘의 양식: 원고를 쓰면서 볼 수 있도록 끌어 옮기고 크기를 바꾸는 떠 있는 창 */
function page(){
  let w=document.getElementById("mkWin");if(w){w.classList.remove("min");w.style.zIndex=60;return}
  w=document.createElement("div");w.id="mkWin";w.className="mkwin";
  w.innerHTML=`<div class="mkwh" title="끌어서 옮기기"><b>오늘의 양식</b><span class="mkwd">${esc(md(air()))} 본문</span><span class="sp"></span>
    <button class="mkwb" data-w="left" title="왼쪽 성경 자리에 맞추기">◧</button><button class="mkwb" data-w="min" title="접기">—</button><button class="mkwb" data-w="x" title="닫기">✕</button></div>
   <iframe class="mkpage" title="오늘의 양식 묵상지" src="../../muksang/?v=${encodeURIComponent(air())}"></iframe><div class="mkwr" title="끌어서 크기 바꾸기"></div>`;
  document.body.appendChild(w);
  const save=()=>{const r=w.getBoundingClientRect();ls.set("sw.mkWin",{x:r.left,y:r.top,w:r.width,h:r.height})};
  const fit=()=>{const L=document.getElementById("left");const r=L&&L.offsetParent?L.getBoundingClientRect():{left:12,top:64,width:Math.min(520,innerWidth-24),height:innerHeight-80};
    Object.assign(w.style,{left:r.left+8+"px",top:r.top+8+"px",width:Math.max(320,r.width-16)+"px",height:Math.max(320,r.height-16)+"px"});save()};
  const st=ls.get("sw.mkWin",null);
  if(st&&st.w>200&&st.x<innerWidth-80&&st.y<innerHeight-60)Object.assign(w.style,{left:Math.max(0,st.x)+"px",top:Math.max(0,st.y)+"px",width:st.w+"px",height:st.h+"px"});else fit();
  const drag=(el,fn)=>el.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;e.preventDefault();const r=w.getBoundingClientRect(),x0=e.clientX,y0=e.clientY;w.classList.add("moving");
    const mv=ev=>fn(r,ev.clientX-x0,ev.clientY-y0),up=()=>{w.classList.remove("moving");removeEventListener("pointermove",mv);removeEventListener("pointerup",up);save()};addEventListener("pointermove",mv);addEventListener("pointerup",up)});
  drag(w.querySelector(".mkwh"),(r,dx,dy)=>{w.style.left=Math.min(innerWidth-80,Math.max(-r.width+120,r.left+dx))+"px";w.style.top=Math.min(innerHeight-40,Math.max(0,r.top+dy))+"px"});
  drag(w.querySelector(".mkwr"),(r,dx,dy)=>{w.style.width=Math.max(300,r.width+dx)+"px";w.style.height=Math.max(240,r.height+dy)+"px"});
  w.querySelector(".mkwh").addEventListener("dblclick",e=>{if(!e.target.closest("button"))w.classList.toggle("min")});
  w.onclick=e=>{const b=e.target.closest("[data-w]");if(!b)return;const k=b.dataset.w;if(k==="x")w.remove();else if(k==="min")w.classList.toggle("min");else{w.classList.remove("min");fit()}};
}
function put(ta,a,b,txt,s,e){ta.focus();ta.setSelectionRange(a,b);let ok=false;try{ok=document.execCommand("insertText",false,txt)}catch(x){}
  if(!ok){ta.setRangeText(txt,a,b,"end");ta.dispatchEvent(new Event("input"))}ta.setSelectionRange(s,e);lastPos=e}
function mark(L,R,what){
  const ta=lastTA&&lastTA.isConnected?lastTA:null;let a=ta?ta.selectionStart:0,b=ta?ta.selectionEnd:0;const v=ta?ta.value:"";
  while(a<b&&/\s/.test(v[a]))a++;while(b>a&&/\s/.test(v[b-1]))b--;
  if(!ta||a===b)return toast(`원고에서 ${what} 부분을 먼저 고르세요`);
  const t=v.slice(a,b);
  if(v[a-1]===L&&v[b]===R)return put(ta,a-1,b+1,t,a-1,b-1);
  const clean=t.split(L).join("").split(R).join("");
  if(t[0]===L&&t[t.length-1]===R)return put(ta,a,b,clean,a,a+clean.length);
  put(ta,a,b,L+clean+R,a,a+clean.length+2);
}
async function verse(){
  const p=SER.passage;if(!p)return toast("본문이 아직 없습니다. 왼쪽 성경에서 절을 고른 뒤 ‘설교 본문으로’를 누르세요",3500);
  const ta=lastTA&&lastTA.isConnected?lastTA:null,pos=ta?ta.selectionStart:null;
  const tr=verseLabel();const vs=await versesOf(p,tr);if(!vs.length)return toast("성경을 여는 중입니다. 잠시 뒤 다시 눌러 주세요",3000);
  modal(`본문 넣기 · ${esc(p.label)}`,`${/개역개정/.test(tr)?"":`<p class="small" style="color:var(--bad)">이 기기에는 개역개정이 없어 <b>${esc(tr)}</b> 본문이 들어갑니다. 넣은 뒤 개역개정으로 고쳐 주세요.</p>`}<div class="mkvs">${vs.map((x,i)=>`<label><input type="checkbox" value="${i}"><b>${x.c}:${x.v}</b><span>${esc(x.t)}</span></label>`).join("")}</div>`,
   `<button class="btn" id="mkAll">모두 고르기</button><button class="btn primary" id="mkIn">자막으로 넣기</button>`,()=>{
    const box=[...document.querySelectorAll(".mkvs input")];$("#mkAll").onclick=()=>{const on=box.some(x=>!x.checked);box.forEach(x=>x.checked=on)};
    $("#mkIn").onclick=()=>{
      const pick=box.filter(x=>x.checked).map(x=>vs[+x.value]);if(!pick.length)return toast("넣을 절을 골라 주세요");
      const gs=[];for(const x of pick){const g=gs[gs.length-1],l=g&&g[g.length-1];if(l&&l.c===x.c&&l.v+1===x.v)g.push(x);else gs.push([x])}
      const ab=BOOKS[p.b-1][1],txt=gs.map(g=>g.length>1?`〔[${ab}${g[0].c}:${g[0].v}-${g[g.length-1].v}]\n${g.map(x=>x.v+" "+x.t).join("\n")}〕`:`〔[${ab}${g[0].c}:${g[0].v}] ${g[0].t}〕`).join("\n\n");
      closeModal();
      const T=ta&&ta.isConnected?ta:(document.querySelectorAll(".block textarea")[2]||document.querySelector(".block textarea"));if(!T)return;
      const q=T===ta?pos:T.value.length,b4=T.value.slice(0,q),af=T.value.slice(q),full=(b4&&!b4.endsWith("\n")?"\n":"")+txt+(af&&!af.startsWith("\n")?"\n":"");
      put(T,q,q,full,q+full.length,q+full.length);lastTA=T;toast("본문을 자막으로 넣었습니다")};
  });
}

/* ---------- 원고를 색 조각으로 나누기 ---------- */
const abbr0=expandAbbr,strip=t=>t.replace(/[〔〕《》]/g,"");
expandAbbr=function(t){t=abbr0(t);return t&&mine()?strip(t):t}; // 강단 보기, 복사, 인쇄에는 표시 없이
const finalText=b=>abbr0(b.text||"").replace(WORK_RE,"").replace(/[ \t]+\n/g,"\n").trim();
function runs(t){const out=[];let c=0,e=0,buf="";const push=()=>{if(buf)out.push({t:buf,k:e?2:c?1:0});buf=""};
  for(const ch of t){if(ch==="〔"){push();c=1}else if(ch==="〕"){push();c=0}else if(ch==="《"){push();e=1}else if(ch==="》"){push();e=0}else buf+=ch}push();return out}
function heads(){
  const d=D(air()),p=SER.passage;let r=p?p.label:"";const one=/^(\D+?)\s*(\d+):([\d,\s-]+)$/.exec(r.replace(/^요한([123])서/,(m,n)=>"요한"+"일이삼"[n-1]+"서"));if(one)r=`${one[1]} ${one[2]}장 ${one[3].trim()}절`;
  return[d?`${d.getFullYear()}년 ${md(air())} 매일의 묵상(${SERIES})`:`매일의 묵상(${SERIES})`,[SER.title||"제목 없음",r].filter(Boolean).join(" / ")];
}
const body=()=>SER.blocks.map(b=>({h:/기도/.test(b.title)?"기도":"",t:finalText(b)})).filter(x=>x.t);
const COL=["","017000","F27100"];
async function docx(apple){ // apple: Pages에서 글꼴 경고가 뜨지 않게 애플 글꼴로
  const F=apple?"Apple SD Gothic Neo":"Malgun Gothic";
  const X=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"");
  const run=(t,k,bold)=>`<w:r><w:rPr>${k||bold?"<w:b/><w:bCs/>":""}${k?`<w:color w:val="${COL[k]}"/>`:""}</w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const P=(inner,right)=>`<w:p>${right?'<w:pPr><w:jc w:val="right"/></w:pPr>':""}${inner}</w:p>`;
  const[h1,h2]=heads();let b=P(run(h1,0,1),1)+P("")+P(run(h2,0,1));
  for(const x of body()){b+=P("");if(x.h)b+=P(run(x.h,0,1));let line="";for(const r of runs(x.t))r.t.split("\n").forEach((s,i)=>{if(i){b+=P(line);line=""}if(s)line+=run(s,r.k)});b+=P(line)}
  const W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',R="http://schemas.openxmlformats.org/officeDocument/2006/relationships",C="application/vnd.openxmlformats-officedocument.wordprocessingml.";
  const enc=new TextEncoder(),f=(n,t)=>({name:n,bytes:enc.encode(H+t)});
  const z=await makeZip([
   f("[Content_Types].xml",`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${C}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${C}styles+xml"/></Types>`),
   f("_rels/.rels",`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`),
   f("word/_rels/document.xml.rels",`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/></Relationships>`),
   f("word/document.xml",`<w:document ${W}><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`),
   f("word/styles.xml",`<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${F}" w:hAnsi="${F}" w:eastAsia="${apple?F:"맑은 고딕"}" w:cs="${F}"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="ko-KR" w:eastAsia="ko-KR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="0" w:line="336" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`)]);
  return new Blob([z],{type:C+"document"});
}
const docx0=docxBlob;docxBlob=function(){return mine()?docx():docx0()}; // 내보내기 › 워드도 같은 모양으로

/* ---------- 보내기: 로그인 없이 각자 본인 메일로 ---------- */
function fileName(){const o=mk(),d=o.film&&D(o.film);
  const n=d?`${String(d.getFullYear()).slice(2)}년 ${md(o.film)} 촬영 매일의 묵상(${SERIES})_${who(o)}(${md(o.air)})`:`매일의 묵상_${SER.title||"원고"}`;
  return n.replace(/[\\/:*?"<>|]/g,"").slice(0,90)+".docx"}
async function send(){
  const o=mk(),cur=SER,name=fileName(),blob=await docx(),file=new File([blob],name,{type:blob.type}),phone=matchMedia("(pointer:coarse)").matches;
  let share=false;try{share=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  const raw=SER.blocks.map(b=>b.text||"").join("\n"),n=c=>raw.split(c).length,warn=[];
  if(!SER.title)warn.push("제목이 비어 있습니다.");if(!SER.passage)warn.push("본문이 정해지지 않았습니다.");
  const em=SER.blocks.filter(b=>!finalText(b)).map(b=>b.title);if(em.length)warn.push(`비어 있는 칸: ${em.join(", ")}`);
  if(n("〔")!==n("〕")||n("《")!==n("》"))warn.push("자막이나 강조 표시의 짝이 맞지 않습니다.");
  if((raw.match(WORK_RE)||[]).length)warn.push("【나중에】 같은 작업 표시가 남아 있습니다. 파일에서는 빠집니다.");
  const sub=o.name?`매일의 묵상 ${SERIES} - ${who(o)} (${md(o.air)} 송출)`:`매일의 묵상 원고 - ${SER.title||""}`;
  const txt=()=>[o.name?`안녕하세요. ${who(o)}입니다.`:"안녕하세요.","매일의 묵상 원고를 첨부하여 보내드립니다.","초록색 글씨는 자막, 주황색 글씨는 강조할 부분입니다.","",...heads()[1]?["제목과 본문: "+heads()[1]]:[],...(o.film?[`촬영일: ${mdw(o.film)} ${o.time}`,`송출일: ${mdw(o.air)}`]:[]),"","감사합니다."].join("\n");
  const[h1,h2]=heads(),pv=`<p class="r"><b>${esc(h1)}</b></p><p><b>${esc(h2)}</b></p>`+body().map(x=>`<p>${x.h?`<b>${x.h}</b>\n`:""}${runs(x.t).map(r=>r.k?`<b class="k${r.k}">${esc(r.t)}</b>`:esc(r.t)).join("")}</p>`).join("");
  const mailBtns=`<a class="btn ${phone&&share?"":"primary"}" id="mkG" target="_blank" rel="noopener">Gmail로 쓰기</a><a class="btn" id="mkM">다른 메일 앱으로 쓰기</a>`;
  modal("미디어팀에 원고 보내기",`${warn.length?`<div class="mkwarn">${warn.map(esc).join("<br>")}</div>`:""}
   <label class="mkf">받는 곳<input id="mkTo" type="email" value="${esc(o.to||ls.get("sw.mkTo",""))}" placeholder="받는 메일 주소"></label>
   <label class="mkf">메일 제목<input id="mkSub" value="${esc(sub)}"></label>
   <div class="mkf">원고 파일<span class="mkfile">${esc(name)}</span></div>
   ${share&&phone?`<button class="btn primary mkbig" id="mkS">파일 붙여서 보내기</button><p class="small muted">쓰시는 메일 앱을 고르시면 원고가 붙어서 열립니다. 받는 주소는 복사해 두었으니 받는 사람 칸에 붙여넣으세요.</p>`:""}
   <div class="mktwo">${mailBtns}</div><p class="small muted">누르면 원고가 워드 파일로 저장되고 본인 메일의 쓰기 창이 열립니다. 저장된 파일을 메일에 넣고 보내기를 누르세요.</p>
   <p class="small" id="mkMsg" role="status" style="color:var(--accent)"></p>
   <details class="mkpv" ${phone?"":"open"}><summary>보낼 원고 미리 보기</summary><div>${pv}</div></details>`,
   `<button class="btn" id="mkP" hidden>Pages로 열기</button><button class="btn" id="mkD">워드 파일만 저장</button><button class="btn" data-close>닫기</button>`,()=>{
    const q=encodeURIComponent,to=$("#mkTo"),su=$("#mkSub"),msg=$("#mkMsg");
    const link=()=>{const t=to.value.trim(),s=su.value.trim(),b=txt();$("#mkG").href=`https://mail.google.com/mail/?view=cm&fs=1&to=${q(t)}&su=${q(s)}&body=${q(b)}`;$("#mkM").href=`mailto:${t}?subject=${q(s)}&body=${q(b.replace(/\n/g,"\r\n"))}`};
    to.oninput=()=>{ls.set("sw.mkTo",to.value.trim());if(cur.mk){cur.mk.to=to.value.trim();touch()}link()};su.oninput=link;link();
    const AP=/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent),pg=$("#mkP");pg.hidden=!AP;
    if(AP)docx(true).then(b=>{const nm=name.replace(/\.docx$/," (Pages용).docx"),pf=new File([b],nm,{type:b.type});pg.onclick=async()=>{
      if(phone){try{if(navigator.canShare&&navigator.canShare({files:[pf]})){await navigator.share({files:[pf]});msg.textContent="목록에서 Pages를 고르면 열립니다.";return}}catch(x){if(x&&x.name==="AbortError")return}}
      download(nm,b,b.type);msg.textContent=phone?"파일을 저장했습니다. 파일 앱에서 누른 뒤 공유에서 Pages를 고르세요.":"파일을 저장했습니다. 오른쪽 클릭 › 다음으로 열기 › Pages로 여세요. Pages 형식이 필요하면 그대로 저장하시면 됩니다."}});
    const need1=e=>{if(!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(to.value.trim())){e.preventDefault();to.focus();msg.textContent="받는 메일 주소를 먼저 적어 주세요.";return true}};
    const save=()=>download(name,blob,blob.type);
    $("#mkG").onclick=$("#mkM").onclick=e=>{if(need1(e))return;save();msg.textContent="워드 파일을 저장했습니다. 열린 메일 창에 파일을 넣고 보내기를 눌러 주세요."};
    $("#mkD").onclick=save;
    const s=$("#mkS");s&&(s.onclick=async e=>{if(need1(e))return;const c=navigator.clipboard?navigator.clipboard.writeText(to.value.trim()).catch(()=>{}):null;
      try{await navigator.share({files:[file],title:su.value.trim(),text:txt()});msg.textContent="메일 앱에서 보내기까지 누르셔야 전송됩니다."}catch(x){if(x&&x.name!=="AbortError")msg.textContent="열지 못했습니다. 아래 버튼으로 보내 주세요."}await c});
  });
}

const st=document.createElement("style");st.textContent=`
.mkbar{position:sticky;top:0;z-index:4;display:grid;gap:10px;margin:12px 0;padding:12px;background:var(--panel);border:1px solid var(--line2);border-radius:var(--radius)}
.mkchg{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:8px;background:var(--goldSoft);color:var(--ink);font-size:14px;line-height:1.55}.mkchg>div{flex:1;display:grid}.mkchg small{color:var(--ink2);font-size:13px}
.mkinfo{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:13.5px;color:var(--ink2)}.mkinfo b{color:var(--ink)}
.mkbtns{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}.mkbtns .btn,.mktwo .btn,.mkbig{display:flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:0 6px;white-space:nowrap;text-decoration:none}
.mkbtns i{width:10px;height:10px;border-radius:50%}.mkbtns .c1{background:#017000}.mkbtns .c2{background:#f27100}.mkbtns .c0{display:none}
.mkbtns .mkCap{background:#eaf5ea;border-color:#8fc28f;color:#0d5c0d}.mkbtns .mkCap:hover{background:#dcefdc;border-color:#017000}
.mkbtns .mkEm{background:#fff2e5;border-color:#f3b47c;color:#a54f00}.mkbtns .mkEm:hover{background:#ffe6cc;border-color:#f27100}
body.night .mkbtns .mkCap{background:#173a1d;border-color:#2f6b38;color:#a9e0ae}body.night .mkbtns .mkEm{background:#3d2611;border-color:#7a4a1c;color:#ffc58f}
.mkwin{position:fixed;z-index:60;display:flex;flex-direction:column;background:var(--paper);border:1px solid var(--line2);border-radius:12px;box-shadow:0 18px 48px rgba(0,0,0,.22);overflow:hidden;min-width:300px}
.mkwin.moving iframe{pointer-events:none}.mkwin.moving{opacity:.96}
.mkwh{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;border-bottom:1px solid var(--line);background:var(--panel);cursor:grab;user-select:none;touch-action:none}
.mkwh b{font-size:14px}.mkwh .mkwd{font-size:12.5px;color:var(--ink3)}.mkwh .sp{flex:1}
.mkwb{width:30px;height:28px;border:none;background:none;border-radius:7px;color:var(--ink2);cursor:pointer;font-size:14px}.mkwb:hover{background:var(--accentSoft);color:var(--accent)}
.mkwin .mkpage{flex:1;height:auto;min-height:0}
.mkwr{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,var(--line2) 50%,var(--line2) 60%,transparent 60%,transparent 70%,var(--line2) 70%,var(--line2) 80%,transparent 80%)}
.mkwin.min{height:auto!important}.mkwin.min .mkpage,.mkwin.min .mkwr{display:none}
@media(max-width:620px){.mkwin{left:6px!important;right:6px;width:auto!important;top:auto!important;bottom:6px;height:60vh!important}.mkwr,[data-w=left]{display:none}}
.mkpage{display:block;width:100%;height:68vh;border:0;background:#fff}
.mkvs{display:grid;gap:0}.mkvs label{display:grid;grid-template-columns:22px 52px 1fr;gap:8px;align-items:start;padding:10px 0;border-bottom:1px solid var(--line);line-height:1.6;cursor:pointer}.mkvs input{width:18px;height:18px;margin-top:3px}
.mkf{display:grid;gap:4px;margin-bottom:12px;font-size:13px;color:var(--ink2)}.mkf input,.mkfile{width:100%;min-height:40px;padding:8px 12px;border:1px solid var(--line2);border-radius:8px;background:var(--paper);color:var(--ink);font:inherit;font-size:15px;box-sizing:border-box}.mkfile{word-break:break-all;background:var(--panel)}
.mktwo{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mkbig{width:100%}
.mkwarn{margin-bottom:12px;padding:10px 12px;border-radius:8px;background:var(--goldSoft);color:var(--ink);font-size:14px;line-height:1.6}
.mkpv summary{cursor:pointer;font-weight:600;padding:8px 0}.mkpv>div{max-height:300px;overflow:auto;padding:14px 16px;border:1px solid var(--line2);border-radius:8px;background:#fff;color:#222;font-size:14px;line-height:1.7}.mkpv p{white-space:pre-wrap;margin:0 0 1em}.mkpv .r{text-align:right}.mkpv .k1{color:#017000}.mkpv .k2{color:#d96200}
@media(max-width:620px){.mkbar{display:contents}.mkinfo{margin:12px 2px}.mkbtns{position:sticky;top:0;z-index:4;gap:6px;margin:0 0 12px;padding:8px;background:var(--panel);border:1px solid var(--line2);border-radius:var(--radius)}.mkbtns .btn{min-height:44px;padding:0 2px;font-size:13px;line-height:1.25;white-space:normal;text-align:center;word-break:keep-all}}`;
document.head.appendChild(st);
/* 촬영표가 '이어서 작성하기'를 가릴 수 있게, 실제로 쓴 글이 있는 묵상 원고를 적어 둡니다 (원고는 큰 저장소에 있어 촬영표가 직접 못 봅니다) */
const wrote=s=>!!(s&&s.mk&&((s.title||"").trim()!==(s.mk.title||"")||(s.blocks||[]).some(b=>(b.text||"").trim())));
function index(){try{const L=LIST.map(x=>x.id===SER.id?SER:ls.get("sw.s."+x.id,null)).filter(wrote).map(s=>key(s.mk)),j=JSON.stringify([...new Set(L)]);if(localStorage.getItem("sw.mkw")!==j)localStorage.setItem("sw.mkw",j)}catch(e){}}
const save0=saveLocal;let was=null;
saveLocal=function(){const r=save0.apply(this,arguments);if(SER&&SER.mk){const w=SER.id+wrote(SER);if(w!==was){was=w;index()}}return r};
addEventListener("pagehide",()=>{if(SER)index()});
/* 렉시오가 원고를 다 불러온 뒤에 받습니다. 먼저 받으면 불러온 원고가 덮어씁니다 */
function ready(n){if(!SER){if(n<400)setTimeout(ready,50,n+1);return}addEventListener("hashchange",take);take();index();if(mine()&&SER.stage===4&&!$(".mkbar"))renderStage()}
ready(0);
})();
