/* 렉시오 — 강단 도구 (1.7.1)
   · 펜 메모: 원고 보기 위에 아이패드 펜슬(또는 손가락·마우스)로 밑줄·동그라미를 긋고 설교와 함께 저장
   · 속도 안내: 남은 원고와 남은 시간으로 ‘분당 몇 자로 가면 맞는지’ 알려 줌
   · 프롬프터: 큰 글씨가 천천히 올라가는 화면, 좌우 반전, 다른 화면(모니터·TV)에 띄우기, 폰 리모컨 */
(function(){
"use strict";
const $q=s=>document.querySelector(s);
const e_=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const CPM=()=>{try{return Math.max(150,+S.cpm||280)}catch(_){return 280}};
function css(){if($q("#p2Css"))return;const s=document.createElement("style");s.id="p2Css";s.textContent=`
.pinkCv{position:absolute;left:0;top:0;pointer-events:none;z-index:3}
.pulpit.inking .pinkCv{pointer-events:auto;touch-action:none;cursor:crosshair}
.pinkBar{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:64px;z-index:60;gap:6px;align-items:center;background:var(--paper);border:1px solid var(--line2);border-radius:999px;padding:6px 10px;box-shadow:0 10px 30px rgba(0,0,0,.2)}
.pulpit.inking .pinkBar{display:flex}
.pinkBar button{width:30px;height:30px;border-radius:50%;border:2px solid transparent;background:var(--c,#ddd);font-size:12px;color:var(--ink)}
.pinkBar button.on{border-color:var(--ink)}.pinkBar .tx{width:auto;border-radius:999px;padding:0 10px;background:var(--panel);border:1px solid var(--line2)}
.ppace{font-size:12px;color:var(--ink3);margin-left:6px;white-space:nowrap}.ppace b{color:var(--ink)}
.prompter{position:fixed;inset:0;z-index:90;background:#000;color:#f4f1e8;display:flex;flex-direction:column}
.prompter .pv2{flex:1;overflow:hidden;position:relative}
.prompter .pv2 .pvin{padding:42vh 8vw 60vh;font-size:var(--pfs,54px);line-height:1.55;font-family:var(--read,"Noto Serif KR",serif);will-change:transform}
.prompter.mirror .pv2 .pvin{transform:scaleX(-1)}.prompter.flip .pv2 .pvin{transform:scaleY(-1)}.prompter.mirror.flip .pv2 .pvin{transform:scale(-1,-1)}
.prompter h1{font-size:1.1em;margin:0 0 .6em;color:#ffd36b}.prompter h4{font-size:.78em;color:#8fd3ff;margin:1.2em 0 .3em}
.prompter p{margin:0 0 .7em}.prompter .cm-g{color:#9be39b}.prompter .cm-o{color:#ffb35c}.prompter .cm-r{color:#ff8a80}
.prompter .line{position:absolute;left:0;right:0;top:40%;height:0;border-top:2px solid rgba(255,211,107,.55);pointer-events:none}
.prompter .line::before{content:"▶";position:absolute;left:10px;top:-.8em;color:#ffd36b;font-size:22px}
.prompter .pcb{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 12px;background:#111;border-top:1px solid #333;font-size:13px}
.prompter .pcb button{background:#222;color:#eee;border:1px solid #444;border-radius:8px;padding:6px 10px;font-size:13px}
.prompter .pcb button.on{background:#ffd36b;color:#000;border-color:#ffd36b}.prompter .pcb .sp{flex:1}.prompter .pcb span{color:#aaa}
.prompter.hidebar .pcb{opacity:0;transition:opacity .4s}.prompter.hidebar:hover .pcb{opacity:1}`;document.head.appendChild(s)}

/* ---------- 펜 메모 ---------- */
function inkKey(el){const d=el.querySelector(".pdoc");return (el.classList.contains("paged")?"p":"s")+"|"+Math.round(parseFloat(d.style.fontSize)||30)+"|"+Math.round(d.clientWidth/10)}
function setupInk(el){const doc=el.querySelector(".pdoc");if(!doc||el.querySelector(".pinkCv"))return;css();
  if(getComputedStyle(doc).position==="static")doc.style.position="relative";
  const cv=document.createElement("canvas");cv.className="pinkCv";doc.appendChild(cv);const ctx=cv.getContext("2d");
  let col="#d93025",wd=3,erase=false,pen=false,cur=null;
  const data=()=>{SER.pink=SER.pink||{};const k=inkKey(el);return SER.pink[k]=SER.pink[k]||[]};
  const size=()=>{const W=doc.scrollWidth,H=doc.scrollHeight,dpr=Math.min(2,devicePixelRatio||1);if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";ctx.setTransform(dpr,0,0,dpr,0,0)}};
  const paint=()=>{size();ctx.clearRect(0,0,cv.width,cv.height);for(const s of data())stroke(s)};
  const stroke=s=>{const [c,w,pts]=s;if(pts.length<4)return;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap="round";ctx.lineJoin="round";ctx.globalAlpha=c==="#ffd400"?.35:1;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.stroke();ctx.globalAlpha=1};
  const pos=e=>{const r=cv.getBoundingClientRect();return [Math.round(e.clientX-r.left),Math.round(e.clientY-r.top)]};
  cv.addEventListener("pointerdown",e=>{if(!el.classList.contains("inking"))return;if(e.pointerType==="pen")pen=true;if(pen&&e.pointerType==="touch")return;e.preventDefault();cv.setPointerCapture(e.pointerId);
    const [x,y]=pos(e);if(erase){const L=data();for(let i=L.length-1;i>=0;i--){const p=L[i][2];for(let j=0;j<p.length;j+=2)if(Math.abs(p[j]-x)<14&&Math.abs(p[j+1]-y)<14){L.splice(i,1);break}}paint();touch();return}
    cur=[col,col==="#ffd400"?16:wd,[x,y]]});
  cv.addEventListener("pointermove",e=>{if(!cur)return;const [x,y]=pos(e);const p=cur[2];if(Math.abs(p[p.length-2]-x)+Math.abs(p[p.length-1]-y)<2)return;p.push(x,y);ctx.strokeStyle=cur[0];ctx.lineWidth=cur[1];ctx.lineCap="round";ctx.globalAlpha=cur[0]==="#ffd400"?.35:1;ctx.beginPath();ctx.moveTo(p[p.length-4],p[p.length-3]);ctx.lineTo(x,y);ctx.stroke();ctx.globalAlpha=1});
  const end=()=>{if(!cur)return;if(cur[2].length>=4){data().push(cur);touch()}cur=null;paint()};cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
  const bar=document.createElement("div");bar.className="pinkBar";bar.innerHTML=`<button style="--c:#d93025" data-c="#d93025" class="on" title="빨강"></button><button style="--c:#1a5fd1" data-c="#1a5fd1" title="파랑"></button><button style="--c:#ffd400" data-c="#ffd400" title="형광펜"></button><button class="tx" data-er>지우개</button><button class="tx" data-clr>모두 지우기</button><button class="tx" data-done>펜 끄기</button>`;
  el.appendChild(bar);
  bar.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{col=b.dataset.c;erase=false;bar.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))});
  bar.querySelector("[data-er]").onclick=e=>{erase=!erase;e.target.classList.toggle("on",erase)};
  bar.querySelector("[data-clr]").onclick=e=>{if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent="정말 지울까요?";return}SER.pink&&delete SER.pink[inkKey(el)];touch();paint();e.target.textContent="모두 지우기";delete e.target.dataset.sure};
  bar.querySelector("[data-done]").onclick=()=>toggle(false);
  const btn=document.createElement("button");btn.className="btn sm";btn.textContent="펜";btn.title="원고 위에 펜으로 표시하기 (아이패드 펜슬)";
  const pb=el.querySelector(".pbar");const zb=pb&&pb.querySelector("[data-z]");pb&&pb.insertBefore(btn,zb||null);
  function toggle(on){el.classList.toggle("inking",on);btn.classList.toggle("primary",on);if(on)paint()}
  btn.onclick=()=>toggle(!el.classList.contains("inking"));
  new ResizeObserver(()=>paint()).observe(doc);const mo=new MutationObserver(()=>setTimeout(paint,60));mo.observe(doc,{attributes:true,attributeFilter:["style"]});
  setTimeout(paint,300)}

/* ---------- 속도 안내 ---------- */
function progress(el){const pno=el.querySelector(".pno");if(el.classList.contains("paged")&&pno){const m=/(\d+)\s*\/\s*(\d+)/.exec(pno.textContent);if(m)return(+m[1]-1)/Math.max(1,+m[2]-1)}const v=el.querySelector(".pview");if(!v)return 0;const h=v.scrollHeight-v.clientHeight;return h>0?v.scrollTop/h:0}
function setupPace(el){const box=el.querySelector(".ptimer");if(!box||box.querySelector(".ppace"))return;css();const sp=document.createElement("span");sp.className="ppace";box.appendChild(sp);
  const iv=setInterval(()=>{if(!document.body.contains(el))return clearInterval(iv);const tm=box.querySelector(".ptm");const m=/(\d+):(\d+)/.exec(tm&&tm.textContent||"");const el_=m?(+m[1]+ +m[2]/60):0;
    if(!el_){sp.textContent="";return}const goal=SER.minutes||30;const tot=SER.blocks.reduce((a,b)=>a+(typeof cnt==="function"?cnt(b.text||""):String(b.text||"").replace(/\s/g,"").length),0);const rem=Math.max(0,(1-progress(el))*tot);const left=goal-el_;
    if(left<=0.2){sp.innerHTML=`시간이 다 되었습니다 · 남은 원고 ${Math.round(rem).toLocaleString()}자`;return}
    const need=Math.round(rem/left);const c=CPM();const word=need>c*1.12?"조금 빠르게":need<c*.88?"여유 있게":"지금 속도로";
    sp.innerHTML=`남은 ${Math.round(left)}분에 분당 <b>${need}</b>자 — ${word}`},1000)}

/* ---------- 프롬프터 ---------- */
function promptHTML(){const p=SER.passage;const cm=t=>(typeof cmEditor==="function"?cmEditor(e_(t)):e_(t)).replace(/[〔〕《》⟦⟧⦃⦄⸨⸩⟪⟫⟬⟭]/g,"");
  const clean=t=>{try{t=expandAbbr(t||"");if(typeof WORK_RE!=="undefined")t=t.replace(WORK_RE,"")}catch(_){}return t};
  return `<h1>${e_(SER.title||"")}</h1>${p?`<h4>${e_(p.label)}</h4>`:""}`+SER.blocks.map(b=>`<h4>${e_(b.title||"")}</h4>`+clean(b.text).split(/\n{2,}/).filter(x=>x.trim()).map(x=>`<p>${cm(x).replace(/\n/g,"<br>")}</p>`).join("")).join("")}
let PR=null;
function openPrompter(){css();if(PR)return;const st=Object.assign({fs:54,cpm:CPM(),mirror:false,flip:false},ls.get("sw.prompter",{}));
  const el=document.createElement("div");el.className="prompter"+(st.mirror?" mirror":"")+(st.flip?" flip":"");el.style.setProperty("--pfs",st.fs+"px");
  el.innerHTML=`<div class="pv2"><div class="pvin">${promptHTML()}</div><div class="line"></div></div><div class="pcb"><button data-k="play">▶ 시작</button><button data-k="sd">느리게</button><span class="spd"></span><button data-k="su">빠르게</button><button data-k="fd">가−</button><button data-k="fu">가+</button><button data-k="mir" class="${st.mirror?"on":""}">좌우 반전</button><button data-k="flip" class="${st.flip?"on":""}">위아래 반전</button><span class="sp"></span><button data-k="win">다른 화면에 띄우기</button><button data-k="x">닫기 (Esc)</button></div>`;
  (document.querySelector(".pulpit")||document.body).prepend(el);
  const V=el.querySelector(".pv2"),IN=el.querySelector(".pvin");let run=false,last=0,y=0,raf=0,chars=Math.max(1,IN.textContent.replace(/\s/g,"").length);
  const pxPerSec=()=>{const h=IN.scrollHeight-V.clientHeight*1.0;return h/Math.max(1,chars)*st.cpm/60};
  const spd=el.querySelector(".spd");const showSpd=()=>{spd.textContent=`분당 ${st.cpm}자`};showSpd();
  const apply=()=>{V.scrollTop=y;sendWin()};
  const loop=t=>{if(!run)return;if(last)y+=pxPerSec()*(t-last)/1000;last=t;const max=IN.scrollHeight-V.clientHeight;if(y>=max){y=max;play(false)}apply();raf=requestAnimationFrame(loop)};
  function play(on){run=on;last=0;el.querySelector('[data-k="play"]').textContent=on?"❚❚ 멈춤":"▶ 시작";el.classList.toggle("hidebar",on);if(on)raf=requestAnimationFrame(loop);else cancelAnimationFrame(raf)}
  const save=()=>ls.set("sw.prompter",{fs:st.fs,cpm:st.cpm,mirror:st.mirror,flip:st.flip});
  let win=null,bc=null;try{bc=new BroadcastChannel("lexio-prompter")}catch(_){}
  function sendWin(){if(!bc||!win||win.closed)return;const max=IN.scrollHeight-V.clientHeight;bc.postMessage({t:"pos",r:max>0?y/max:0})}
  function sendAll(){if(!bc)return;bc.postMessage({t:"load",html:IN.innerHTML,fs:st.fs,mirror:st.mirror,flip:st.flip});sendWin()}
  if(bc)bc.onmessage=e=>{if(e.data&&e.data.t==="ready")sendAll()};
  const K={play:()=>play(!run),sd:()=>{st.cpm=Math.max(80,st.cpm-20);showSpd();save()},su:()=>{st.cpm=Math.min(700,st.cpm+20);showSpd();save()},
    fd:()=>{st.fs=Math.max(24,st.fs-4);el.style.setProperty("--pfs",st.fs+"px");save();sendAll()},fu:()=>{st.fs=Math.min(120,st.fs+4);el.style.setProperty("--pfs",st.fs+"px");save();sendAll()},
    mir:b=>{st.mirror=!st.mirror;el.classList.toggle("mirror",st.mirror);b.classList.toggle("on",st.mirror);save();sendAll()},flip:b=>{st.flip=!st.flip;el.classList.toggle("flip",st.flip);b.classList.toggle("on",st.flip);save();sendAll()},
    win:()=>{win=window.open("prompter.html","lexioPrompter","width=1280,height=720");if(!win)toast("새 창이 막혔습니다 — 브라우저에서 팝업을 허용해 주세요");else setTimeout(sendAll,800)},x:()=>close()};
  el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>K[b.dataset.k](b));
  const key=e=>{if(!document.body.contains(el))return;if(e.key==="Escape"){close();e.preventDefault()}else if(e.key===" "){play(!run);e.preventDefault()}else if(e.key==="ArrowUp"){K.su();e.preventDefault()}else if(e.key==="ArrowDown"){K.sd();e.preventDefault()}};
  addEventListener("keydown",key,true);
  V.addEventListener("wheel",e=>{y=Math.max(0,Math.min(IN.scrollHeight-V.clientHeight,y+e.deltaY));apply();e.preventDefault()},{passive:false});
  let ty=null;V.addEventListener("touchstart",e=>{ty=e.touches[0].clientY},{passive:true});V.addEventListener("touchmove",e=>{if(ty==null)return;const d=ty-e.touches[0].clientY;ty=e.touches[0].clientY;y=Math.max(0,y+d);apply()},{passive:true});
  /* 폰 리모컨: ‘다음/이전’은 화면 넘김(이 .pview가 먼저 잡힘), ‘타이머’는 시작·멈춤 */
  V.addEventListener("scroll",()=>{if(Math.abs(V.scrollTop-y)>2){y=V.scrollTop;sendWin()}});
  const PV=document.querySelector(".pulpit .pview");const step=d=>{y=Math.max(0,Math.min(IN.scrollHeight-V.clientHeight,y+d*V.clientHeight*0.5));apply()};
  const nb=document.querySelector(".pulpit [data-next]"),pbb=document.querySelector(".pulpit [data-prev]");const nH=()=>step(1),pH=()=>step(-1);
  if(nb)nb.addEventListener("click",nH);if(pbb)pbb.addEventListener("click",pH);
  let lastPV=PV?PV.scrollTop:0;const pvH=()=>{const d=PV.scrollTop-lastPV;lastPV=PV.scrollTop;if(d)step(d>0?1:-1)};if(PV)PV.addEventListener("scroll",pvH);
  const tmb=document.querySelector(".pulpit [data-tm]");const tmH=()=>play(!run);if(tmb)tmb.addEventListener("click",tmH);
  function close(){play(false);removeEventListener("keydown",key,true);if(nb)nb.removeEventListener("click",nH);if(pbb)pbb.removeEventListener("click",pH);if(PV)PV.removeEventListener("scroll",pvH);if(tmb)tmb.removeEventListener("click",tmH);try{bc&&bc.postMessage({t:"close"});bc&&bc.close()}catch(_){}el.remove();PR=null}
  PR={el,close};}
function hook(){const el=$q(".pulpit");if(!el||el.dataset.p2)return;el.dataset.p2=1;css();
  const pb=el.querySelector(".pbar");if(pb){const b=document.createElement("button");b.className="btn sm";b.textContent="프롬프터";b.title="큰 글씨가 천천히 올라가는 화면 (좌우 반전·다른 화면)";b.onclick=openPrompter;const zb=pb.querySelector("[data-z]");pb.insertBefore(b,zb||null)}
  setTimeout(()=>{setupInk(el);setupPace(el)},120)}
new MutationObserver(()=>{const p=$q(".pulpit");if(p&&!p.dataset.p2)hook();if(p&&!p.querySelector(".ppace"))setupPace(p)}).observe(document.body,{childList:true,subtree:false});
window.LXP2={openPrompter,promptHTML};
})();
