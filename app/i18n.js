/* 렉시오 — 영문판 (화면 글을 영어로 바꾸는 층)
   설정 › 화면 › 언어에서 English를 고르면 화면의 한글 글귀를 사전(i18n-en.json)으로 바꿉니다.
   성경 본문·원고·주석 내용은 바꾸지 않습니다. */
(function(){
"use strict";
function getLang(){try{return JSON.parse(localStorage.getItem("sw.lang")||'"ko"')||"ko"}catch(_){return "ko"}}
const LANG=getLang();
window.LXLANG=LANG;
/* 언어 고르기 — 설정 화면의 단추 (어느 언어에서든 동작) */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-lg]");if(!b)return;const v=b.dataset.lg;if(v===getLang())return;
  localStorage.setItem("sw.lang",JSON.stringify(v));
  if(v==="en"){try{const pick=LIB.find(x=>/^(BSB|KJV|WEB|ASV)/.test(x.label)&&x.kind!=="c");if(pick&&!/^(BSB|KJV|WEB|ASV)/.test(ST.prim||"")){localStorage.setItem("sw.primKo",JSON.stringify(ST.prim));ST.prim=pick.label;saveView()}}catch(_){}}
  else{try{const k=JSON.parse(localStorage.getItem("sw.primKo")||"null");if(k&&LIB.some(x=>x.label===k)){ST.prim=k;saveView()}}catch(_){}}
  location.reload()},true);
function langRow(){return `<div class="setrow"><span class="l">${LANG==="en"?"Language":"언어 · Language"}<small>${LANG==="en"?"Screen text in English. Bible text and manuscripts are unchanged.":"English를 고르면 메뉴·단추 글이 영어로 바뀝니다"}</small></span><span class="seg sm" style="flex:none;white-space:nowrap"><button data-lg="ko" class="${LANG==="ko"?"on":""}">한국어</button><button data-lg="en" class="${LANG==="en"?"on":""}">English</button></span></div>`}
/* 설정 창이 열리면 화면 탭 맨 위에 언어 줄 넣기 */
function addRow(root){const t=(root||document).querySelector('.stab[data-tab="view"]');if(t&&!t.querySelector("[data-lg]"))t.insertAdjacentHTML("afterbegin",langRow())}
new MutationObserver(()=>addRow()).observe(document.documentElement,{childList:true,subtree:true});
{const c=document.createElement("style");c.textContent=`[data-lg]{white-space:nowrap}div:has(> [data-st]){overflow-x:auto;flex-wrap:nowrap;max-width:100%;scrollbar-width:none}div:has(> [data-st])::-webkit-scrollbar{display:none}[data-st]{white-space:nowrap;flex:none}`;document.head.appendChild(c)}
window.LXI18N={langRow,lang:LANG};
if(LANG!=="en")return;

document.documentElement.lang="en";
const st=document.createElement("style");st.textContent=`html[lang=en] .trBar,html[lang=en] .koDef,html[lang=en] .koPr,html[lang=en] .ubHd .seg,html[lang=en] .bpBtn{display:none!important}html[lang=en] .symTab .lb{writing-mode:vertical-rl;letter-spacing:.04em;word-break:normal;font-size:11.5px}`;document.head.appendChild(st);
/* AI 답도 영어로 */
try{if(typeof CAP!=="undefined"){let raw=CAP.ai;Object.defineProperty(CAP,"ai",{configurable:true,get(){return raw?function(p,o){return raw.call(this,String(p)+"\n\n(Please write your answer in English.)",o)}:raw},set(v){raw=v}})}}catch(_){}

let D=null,DN=null;
const HAN=/[\uac00-\ud7a3]/;
const SKIP="script,style,textarea,[contenteditable],#ltext [data-v],#left .w,.cmt,.esTx,.anaTx,.ow,.noTr,.edBody,.blk .ed,.cm-content,.pv .body,.lemma,.dcV";
const NUM=/\d+(?:[.,:]\d+)*/g;
function tr(t){
  const k=t.trim();if(!k||!HAN.test(k))return null;
  if(D[k]!=null)return D[k];
  const sm=k.match(/^([^\uac00-\ud7a3A-Za-z0-9]*)(.*?)([\s:…·.!?)\]]*)$/);if(sm&&sm[2]&&sm[2]!==k&&D[sm[2]]!=null)return sm[1]+D[sm[2]]+sm[3];
  // 숫자 자리 바꿔 찾기
  const nums=k.match(NUM);
  if(nums){const kn=k.replace(NUM,"{n}");if(DN[kn]!=null){let i=0;return DN[kn].replace(/\{n\}/g,()=>nums[i++]||"")}
    // 숫자로 나뉜 조각 하나하나
    const parts=k.split(/(\d+(?:[.,:]\d+)*)/);let ok=true;const out=parts.map(p=>{if(!p||/^\d/.test(p))return p;const q=p.trim();if(!HAN.test(q))return p;const v=D[q];if(v==null){ok=false;return p}return (p.startsWith(" ")?" ":"")+v+(p.endsWith(" ")?" ":"")});
    if(ok)return out.join("").replace(/(\d)([A-Za-z(])/g,"$1 $2")}
  // ' · ' 로 나뉜 조각
  if(/ · | — |\s\/\s/.test(k)){const seg=k.split(/( · | — | \/ )/);let ok=true;const out=seg.map(p=>{if(/^( · | — | \/ )$/.test(p)||!HAN.test(p))return p;const v=tr(p);if(v==null){ok=false;return p}return v});if(ok)return out.join("")}
  // 앞뒤 기호 떼고
  const m=k.match(/^([\s\W]*?)(.*?)([\s:…·.!?)\]]*)$/u);if(m&&m[2]!==k&&D[m[2]]!=null)return m[1]+D[m[2]]+m[3];
  const tk=k.split(/\s+/);if(tk.length>1&&tk.length<=6){const o=tk.map(x=>HAN.test(x)?D[x]:x);if(o.every(x=>x!=null))return o.join(" ")}
  return null}
function doText(n){const v=n.nodeValue;const r=tr(v);if(r==null)return;const lead=v.match(/^\s*/)[0],tail=v.match(/\s*$/)[0];const nv=lead+r+tail;if(nv!==v)n.nodeValue=nv}
const ATTR=["placeholder","title","aria-label"];
function doEl(el){for(const a of ATTR){const v=el.getAttribute&&el.getAttribute(a);if(v&&HAN.test(v)){const r=tr(v);if(r!=null&&r!==v)el.setAttribute(a,r)}}}
function skip(el){return el&&el.closest&&el.closest(SKIP)}
function walk(root){
  if(root.nodeType===3){if(!skip(root.parentElement))doText(root);return}
  if(root.nodeType!==1)return;
  if(skip(root)){if(root.matches&&root.matches("textarea,input"))doEl(root);return}
  doEl(root);root.querySelectorAll&&root.querySelectorAll("[placeholder],[title],[aria-label]").forEach(e=>{if(!e.closest("#ltext [data-v]"))doEl(e)});
  const it=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>HAN.test(n.nodeValue)&&!skip(n.parentElement)?1:3});
  let n;const L=[];while((n=it.nextNode()))L.push(n);L.forEach(doText)}
let busy=false;
const mo=new MutationObserver(ms=>{if(!D||busy)return;busy=true;try{for(const m of ms){if(m.type==="characterData")walk(m.target);else if(m.type==="attributes")doEl(m.target);else m.addedNodes.forEach(walk)}}finally{busy=false}});
function start(){walk(document.body);document.title=document.title.replace(/렉시오/g,"Lexio");mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR})}
fetch("i18n-en.json").then(r=>r.json()).then(j=>{D=j;DN={};for(const [k,v] of Object.entries(j))if(/\d/.test(k))DN[k.replace(NUM,"{n}")]=v.replace(NUM,"{n}");
  if(document.body)start();else document.addEventListener("DOMContentLoaded",start)}).catch(()=>{});
})();
