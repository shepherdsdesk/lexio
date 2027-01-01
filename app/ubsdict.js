/* 렉시오 — UBS 원어 사전 (뜻 갈래)
   UBS Dictionary of Biblical Hebrew / Greek New Testament (United Bible Societies, CC BY-SA 4.0)
   원어 탭에서 낱말의 뜻을 갈래별로 보여 주고, 지금 고른 구절에서 쓰인 뜻을 표시합니다. */
(function(){
"use strict";
const $q=s=>document.querySelector(s);
const e_=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const BK={};
function norm(s){const m=String(s||"").match(/^([HG])0*(\d+)/);return m?m[1]+m[2]:""}
function bucket(k){const n=Math.floor(+k.slice(1)/100),f=k[0]+n;if(!BK[f])BK[f]=fetch("ubs/"+f+".json").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete BK[f];return null});return BK[f]}
function vint(b,c,v){return b*1e6+c*1e3+v}
function refLab(n){const b=Math.floor(n/1e6),c=Math.floor(n/1e3)%1000,v=n%1000;try{return (BOOKS[b-1][1]||"")+" "+c+":"+v}catch(_){return c+":"+v}}
function txt(t){return e_(t).replace(/@(\d{7,8})/g,(_,n)=>`<a class="ubR" data-j="${n}">${refLab(+n)}</a>`)}

/* 지금 고른 낱말이 있는 절 기억하기 */
document.addEventListener("click",e=>{const w=e.target.closest&&e.target.closest("#left .w[data-s]");if(!w)return;const vv=w.closest("[data-v]");if(vv)ST.wordAt=vint(ST.book,ST.ch,+vv.dataset.v)},true);

function css(){if($q("#ubCss"))return;const s=document.createElement("style");s.id="ubCss";s.textContent=`
.ubBox{margin-top:10px;border:1px solid var(--line);border-radius:10px;background:var(--panel);padding:10px 12px}
.ubHd{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-bottom:6px}.ubHd .k,.ubHd .seg button{white-space:nowrap}.ubHd .inf{order:3;flex-basis:100%}.ubHd .k{font-size:12px;font-weight:700;color:var(--ink2)}.ubHd .sp{flex:1}
.ubHd .seg button{font-size:11.5px;padding:2px 8px}
.ubS{display:grid;grid-template-columns:22px 1fr;gap:2px 8px;padding:8px 0;border-top:1px dashed var(--line)}
.ubS:first-of-type{border-top:none}
.ubS .n{font-size:12px;font-weight:700;color:var(--ink3);text-align:right;padding-top:1px}
.ubS.here{background:var(--accentSoft);border-radius:8px;border-top-color:transparent;padding:8px 6px}
.ubS .gl{font-weight:700;font-size:13.5px}.ubS .dm{display:inline-block;margin-left:6px;font-size:11px;font-weight:600;color:var(--ink3);border:1px solid var(--line2);border-radius:5px;padding:0 5px;vertical-align:1px}
.ubS .hr{display:inline-block;margin-left:6px;font-size:11px;font-weight:700;color:#fff;background:var(--accent);border-radius:5px;padding:0 6px;vertical-align:1px}
.ubS .df{grid-column:2;font-size:13px;line-height:1.65;color:var(--ink2)}
.ubS .ko{grid-column:2;font-size:13px;line-height:1.65;color:var(--ink)}
.ubS .mt{grid-column:2;font-size:11.5px;color:var(--ink3)}.ubS .mt a{color:var(--ink3);text-decoration:underline dotted;cursor:pointer;margin-left:6px}
.ubS details{grid-column:2;font-size:12.5px;color:var(--ink2)}.ubS details summary{cursor:pointer;color:var(--ink3);font-size:11.5px}
.ubS .rl{grid-column:2;font-size:12px;line-height:1.9}.ubS .rl a,.ubR{color:var(--accent);cursor:pointer;margin-right:8px;text-decoration:underline dotted}
.ubMore{margin-top:4px;font-size:12px}
.ubSt{font-size:11.5px;color:var(--ink3)}
.ubSrc{font-size:11px;color:var(--ink3);margin-top:6px}`;document.head.appendChild(s)}

function senseHTML(m,i,here,ko){const [dom,df,gl,cmt,refs]=m;const k=ko&&ko[i];
  const shown=refs.slice(0,12).map(n=>`<a data-j="${n}">${refLab(n)}</a>`).join("");
  return `<div class="ubS${here?" here":""}" data-i="${i}"><div class="n">${i+1}</div>
   <div><span class="gl">${e_(k&&k.g?k.g:gl.join(", ")||"—")}</span>${dom?`<span class="dm">${e_(k&&k.d?k.d:dom)}</span>`:""}${here?`<span class="hr">이 구절의 뜻</span>`:""}</div>
   ${k&&k.f?`<div class="ko">${e_(k.f)}</div><div class="df" style="font-size:12px;color:var(--ink3)">${txt(df)}</div>`:`<div class="df">${txt(df)}</div>`}
   ${cmt?`<details><summary>번역·해석 메모</summary>${txt(cmt)}</details>`:""}
   <div class="mt">성경에 ${refs.length}번${refs.length?`<a data-show="${i}">구절 보기</a>`:""}</div>
   <div class="rl" data-rl="${i}" hidden>${shown}${refs.length>12?` <span class="muted">외 ${refs.length-12}곳</span>`:""}</div></div>`}

async function koOf(key){try{return await IDB.get("tr:"+key)}catch(_){return null}}
async function translate(key,e,st){
  if(!CAP.ai){st.textContent="AI 연결이 필요합니다 — 설정 › 글쓰기 › AI에서 키를 넣어 주세요";return null}
  st.textContent="번역하는 중…";
  const lines=e.m.map((m,i)=>`${i+1}\t${m[2].join(", ")}\t${m[0]}\t${m[1].replace(/@\d+/g,"")}`).join("\n");
  const p=`아래는 성경 원어 ${e_(e.l)}의 영어 사전 뜻 갈래입니다. 각 줄은 "번호<TAB>영어 낱말 뜻<TAB>의미 분류<TAB>정의"입니다.
한국 목회자가 읽을 수 있게 자연스러운 한국어로 옮기되, 성경 용어는 개역개정 표현을 따르세요.
출력은 입력과 같은 줄 수로, 각 줄을 "번호<TAB>한국어 낱말 뜻(쉼표로)<TAB>의미 분류 한국어<TAB>정의 한국어" 형식으로만 쓰세요. 다른 말은 쓰지 마세요.

${lines}`;
  try{const r=await CAP.ai(p,{});const out={};String(r&&r.text||"").split("\n").forEach(l=>{const c=l.split("\t");const i=parseInt(c[0],10)-1;if(i>=0&&c.length>=4)out[i]={g:c[1].trim(),d:c[2].trim(),f:c.slice(3).join(" ").trim()}});
    if(!Object.keys(out).length)throw new Error("답을 읽지 못했습니다");try{await IDB.put("tr:"+key,out)}catch(_){}st.textContent="번역 저장됨 — 다음부터 바로 열립니다";return out}
  catch(err){st.textContent="번역하지 못했습니다: "+(err&&err.message||"");return null}}

async function inject(){
  const B=$q("#sbody");if(!B||ST.tab!=="orig"||!ST.word||B.querySelector(".ubBox"))return;
  const k=norm(ST.word);if(!k)return;const word=ST.word;
  const d=await bucket(k);if(!d||!d[k]||ST.tab!=="orig"||ST.word!==word||B.querySelector(".ubBox"))return;
  css();const e=d[k];const at=ST.wordAt||0;const key="ubs|"+k;
  let ko=await koOf(key);const pref=ls.get("sw.trPref","")==="ko";
  const hereI=e.m.findIndex(m=>m[4].includes(at));
  const box=document.createElement("div");box.className="ubBox";
  const draw=(useKo)=>{const order=e.m.map((m,i)=>i);const L=useKo&&ko?ko:null;const lim=box._all?order.length:Math.min(order.length,4);
    let vis=order.slice(0,lim);if(hereI>=0)vis=[hereI].concat(vis.filter(i=>i!==hereI));
    box.querySelector(".ubList").innerHTML=vis.map(i=>senseHTML(e.m[i],i,i===hereI,L)).join("")+(order.length>lim?`<button class="linkbtn ubMore">뜻 갈래 ${order.length-lim}개 더 보기</button>`:"");
    wire()};
  box.innerHTML=`<div class="ubHd"><span class="k">뜻 갈래 · UBS 원어 사전</span><span class="muted small inf">${e_(e.l)}${e.p.length?" · "+e_(e.p.join(", ")):""} · ${e.m.length}갈래</span><span class="sp"></span><span class="seg sm"><button data-m="en" class="${ko&&pref?"":"on"}">원문</button><button data-m="ko" class="${ko&&pref?"on":""}">한글로 보기</button></span></div>
   <div class="ubSt"></div><div class="ubList"></div><div class="ubSrc">UBS Dictionary of ${k[0]==="H"?"Biblical Hebrew":"the Greek New Testament"} © United Bible Societies, CC BY-SA 4.0</div>`;
  const st=box.querySelector(".ubSt");let mode=ko&&pref?"ko":"en";
  function wire(){
    box.querySelectorAll("[data-show]").forEach(a=>a.onclick=()=>{const r=box.querySelector(`[data-rl="${a.dataset.show}"]`);r.hidden=!r.hidden;a.textContent=r.hidden?"구절 보기":"접기"});
    box.querySelectorAll("a[data-j]").forEach(a=>a.onclick=()=>{const n=+a.dataset.j;const b=Math.floor(n/1e6),c=Math.floor(n/1e3)%1000,v=n%1000;ST.wordAt=n;(window.LXT&&LXT.jumpTo||jumpTo)(b,c,v)});
    const mb=box.querySelector(".ubMore");if(mb)mb.onclick=()=>{box._all=true;draw(mode==="ko")}}
  box.querySelectorAll("[data-m]").forEach(b=>b.onclick=async()=>{const m=b.dataset.m;ls.set("sw.trPref",m);box.querySelectorAll("[data-m]").forEach(x=>x.classList.toggle("on",x===b));
    if(m==="ko"&&!ko){ko=await translate(key,e,st);if(!ko){box.querySelector('[data-m="en"]').classList.add("on");b.classList.remove("on");return}}
    mode=m;draw(m==="ko")});
  const anchor=B.querySelector(".koDef")||B.querySelector(".def");
  if(anchor&&anchor.parentNode===B)anchor.insertAdjacentElement("afterend",box);else B.appendChild(box);
  draw(mode==="ko")}

if(typeof renderStudy==="function"){const o=renderStudy;window.renderStudy=function(){const r=o.apply(this,arguments);try{if(ST.tab==="orig"&&ST.word)setTimeout(inject,30)}catch(_){}return r}}
window.LXUBS={inject};
})();
