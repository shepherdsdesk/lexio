/* 렉시오 — 원고 속 성경 구절 자동 연결
   원고에 '롬 8:28', '요한복음 3장 16절' 처럼 쓰면 밑줄이 생기고,
   그 위에 마우스를 올리거나(컴퓨터) 그 자리를 누르면(아이패드·폰) 본문이 바로 뜹니다.
   원고 보기(강단)에서도 같은 구절을 누르면 본문이 뜹니다. */
(function(){
"use strict";
const $q=s=>document.querySelector(s);
const e_=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NAMES=Object.keys(BOOKMAP).sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|");
const SRC=`(?<![가-힣A-Za-z])(${NAMES})\\s?(\\d{1,3})\\s?(?:[:：]\\s?(\\d{1,3})(?:\\s?[-~–]\\s?(\\d{1,3}))?|장\\s?(\\d{1,3})\\s?절?(?:\\s?[-~–]\\s?(\\d{1,3})\\s?절?)?)`;
const re=()=>new RegExp(SRC,"g");
function parse(m){const b=BOOKMAP[m[1]];const c=+m[2];const v1=+(m[3]||m[5]);const v2=+(m[4]||m[6]||v1);
  if(!b||c<1||c>BOOKS[b-1][2]||!v1)return null;return {b,c,v1,v2:Math.max(v1,v2)}}
function find(text){const out=[];const r=re();let m;while((m=r.exec(text))){const R=parse(m);if(R)out.push({i:m.index,n:m[0].length,R})}return out}

/* ---------- 원고 칸: 밑줄 ---------- */
if(typeof tamHTML==="function"){const o=tamHTML;window.tamHTML=function(v){const h=o.apply(this,arguments);
  return h.replace(/(<[^>]+>)|([^<]+)/g,(x,tag,txt)=>tag?tag:txt.replace(re(),(m,...g)=>parse([m,...g])?`<span class="rfL">${m}</span>`:m))}}
function css(){if($q("#rfCss"))return;const s=document.createElement("style");s.id="rfCss";s.textContent=`
.tam .rfL,.pdoc .rfL,.rfV .rfL{text-decoration:underline dotted color-mix(in srgb,var(--accent) 70%,transparent);text-decoration-thickness:1.5px;text-underline-offset:3px}
.pdoc .rfL,.rfV .rfL{cursor:pointer;color:inherit}
#rfPop{position:fixed;z-index:95;width:min(380px,calc(100vw - 20px));max-height:min(320px,55vh);display:flex;flex-direction:column;background:var(--paper);border:1px solid var(--line2);border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.22);font-size:14px}
#rfPop .rh{display:flex;align-items:center;gap:8px;padding:9px 12px 6px;border-bottom:1px solid var(--line)}
#rfPop .rh b{font-size:13.5px}#rfPop .rh .muted{font-size:11.5px}#rfPop .rh .sp{flex:1}
#rfPop .rb{padding:8px 12px;overflow:auto;line-height:1.75;font-family:var(--read,inherit)}
#rfPop .rb sup{color:var(--accent);font-weight:700;margin-right:3px;font-size:11px}
#rfPop .rf{display:flex;gap:6px;padding:8px 12px;border-top:1px solid var(--line)}
#rfPop .rf .btn{flex:1;white-space:nowrap}`;document.head.appendChild(s)}
css();

let pop=null,hideT=0,cur=null;
function label(R){try{return ref(R.b,R.c,R.v1,R.v2)}catch(_){return BOOKS[R.b-1][0]+" "+R.c+":"+R.v1+(R.v2>R.v1?"-"+R.v2:"")}}
function verses(R){const L=ST.prim;const out=[];for(let v=R.v1;v<=R.v2&&v<=R.v1+30;v++){let t="";try{t=verseText(L,R.b,R.c,v)}catch(_){}out.push([v,t])}return out}
function plainLab(){try{const it=byLabel(ST.prim);return it?it.label:ST.prim}catch(_){return ST.prim||""}}
function clean(t){return String(t||"").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim()}
function show(R,rect,opt){clearTimeout(hideT);if(!pop){pop=document.createElement("div");pop.id="rfPop";document.body.appendChild(pop);
    pop.addEventListener("mouseenter",()=>clearTimeout(hideT));pop.addEventListener("mouseleave",()=>hide(250))}
  cur={R,opt};const vs=verses(R);const has=vs.some(x=>x[1]);
  pop.innerHTML=`<div class="rh"><b>${e_(label(R))}</b><span class="muted">${e_(plainLab())}</span><span class="sp"></span><button class="iconbtn" data-x title="닫기">✕</button></div>
   <div class="rb">${has?vs.map(([v,t])=>t?`<sup>${v}</sup>${e_(clean(t))} `:"").join(""):`<span class="muted">이 번역에서 본문을 찾지 못했습니다. 성경 자료가 열려 있는지 확인해 주세요.</span>`}</div>
   ${document.querySelector(".pview")&&!(opt&&opt.ta)?"":`<div class="rf"><button class="btn sm" data-go>성경에서 열기</button>${opt&&opt.ta&&has?`<button class="btn sm" data-ins>본문 넣기</button>`:""}</div>`}`;
  const W=pop.offsetWidth,H=pop.offsetHeight;let x=Math.min(Math.max(10,rect.left),innerWidth-W-10);let y=rect.bottom+6;if(y+H>innerHeight-10)y=Math.max(10,rect.top-H-6);
  pop.style.left=x+"px";pop.style.top=y+"px";pop.style.display="flex";
  pop.querySelector("[data-x]").onclick=()=>hide(0);
  const gb=pop.querySelector("[data-go]");if(gb)gb.onclick=()=>{hide(0);try{if(innerWidth<=900&&typeof showRight==="function")showRight(false)}catch(_){}jumpTo(R.b,R.c,R.v1,R.v2)};
  const ib=pop.querySelector("[data-ins]");if(ib)ib.onclick=()=>{const ta=opt.ta;let end=ta.value.indexOf("\n",opt.end);if(end<0)end=ta.value.length;const txt="\n“"+vs.filter(x=>x[1]).map(x=>clean(x[1])).join(" ")+"”";
    ta.focus();ta.setSelectionRange(end,end);try{document.execCommand("insertText",false,txt)}catch(_){}if(!ta.value.includes(txt.trim())){ta.value=ta.value.slice(0,end)+txt+ta.value.slice(end);ta.dispatchEvent(new Event("input",{bubbles:true}))}
    hide(0)}}
function hide(ms){clearTimeout(hideT);hideT=setTimeout(()=>{if(pop)pop.style.display="none";cur=null},ms||0)}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&pop&&pop.style.display!=="none")hide(0)});
document.addEventListener("pointerdown",e=>{if(pop&&pop.style.display!=="none"&&!pop.contains(e.target)&&!(e.target.closest&&e.target.closest(".rfL,textarea")))hide(0)});

/* 원고 칸: 누르거나 커서가 구절 위에 있으면 */
function mirrorOf(ta){const m=ta.previousElementSibling;return m&&m.classList.contains("tam")?m:null}
function atCaret(ta){const p=ta.selectionStart;if(p!==ta.selectionEnd)return null;const L=find(ta.value);const k=L.findIndex(x=>p>=x.i&&p<=x.i+x.n);return k<0?null:{k,hit:L[k]}}
function rectFor(ta,k){const m=mirrorOf(ta);const sp=m&&m.querySelectorAll(".rfL")[k];if(sp){const rs=sp.getClientRects();if(rs.length)return rs[rs.length-1]}const r=ta.getBoundingClientRect();return {left:r.left+12,top:r.top,bottom:r.top+28}}
function onCaret(e){const ta=e.target;if(!(ta instanceof HTMLTextAreaElement)||!ta.closest("#blocks,.blocks,.block"))return;
  const a=atCaret(ta);if(!a){if(pop&&cur&&cur.opt&&cur.opt.ta===ta)hide(0);return}
  show(a.hit.R,rectFor(ta,a.k),{ta,end:a.hit.i+a.hit.n})}
document.addEventListener("click",onCaret,true);
document.addEventListener("keyup",e=>{if(/^Arrow|Home|End/.test(e.key))onCaret(e)},true);
/* 컴퓨터: 마우스를 올리면 */
let mvT=0,lastK=-1;
document.addEventListener("mousemove",e=>{const ta=e.target;if(!(ta instanceof HTMLTextAreaElement))return;const m=mirrorOf(ta);if(!m)return;
  if(mvT)return;mvT=setTimeout(()=>{mvT=0},60);
  const sps=[...m.querySelectorAll(".rfL")];let k=-1,rect=null;
  for(let i=0;i<sps.length&&k<0;i++)for(const r of sps[i].getClientRects()){if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top-2&&e.clientY<=r.bottom+2){k=i;rect=r;break}}
  if(k<0){lastK=-1;if(pop&&pop.style.display!=="none"&&cur&&cur.opt&&cur.opt.hover)hide(350);return}
  if(k===lastK&&pop&&pop.style.display!=="none")return;lastK=k;
  const L=find(ta.value);const hit=L[k];if(!hit)return;clearTimeout(hideT);
  hideT=setTimeout(()=>show(hit.R,rect,{ta,end:hit.i+hit.n,hover:true}),280)},true);

/* ---------- 원고 보기(강단)·미리보기: 글 속 구절을 누를 수 있게 ---------- */
function linkify(root){if(!root)return;
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/\d/.test(n.nodeValue)&&!n.parentElement.closest(".rfL,script,style,textarea,button")?1:3});
  const L=[];let n;while((n=tw.nextNode()))L.push(n);
  for(const t of L){const hits=find(t.nodeValue);if(!hits.length)continue;const f=document.createDocumentFragment();let p=0;
    for(const h of hits){f.appendChild(document.createTextNode(t.nodeValue.slice(p,h.i)));const s=document.createElement("span");s.className="rfL";s.dataset.r=[h.R.b,h.R.c,h.R.v1,h.R.v2].join(".");s.textContent=t.nodeValue.substr(h.i,h.n);f.appendChild(s);p=h.i+h.n}
    f.appendChild(document.createTextNode(t.nodeValue.slice(p)));t.parentNode.replaceChild(f,t)}}
document.addEventListener("click",e=>{const s=e.target.closest&&e.target.closest(".rfL[data-r]");if(!s)return;e.stopPropagation();const [b,c,v1,v2]=s.dataset.r.split(".").map(Number);show({b,c,v1,v2},s.getBoundingClientRect(),null)},true);
let lkT=0;new MutationObserver(()=>{if(lkT)return;lkT=setTimeout(()=>{lkT=0;document.querySelectorAll(".pdoc").forEach(linkify)},150)}).observe(document.body,{childList:true,subtree:true});
window.LXREF={find,show,linkify};
})();
