/* 렉시오 — 성경 개관 영상 (BibleProject 한국어)
   각 장 제목 옆 ‘▶ 개관 영상’을 누르면 그 책의 한국어 개관 영상을 작은 창에서 봅니다.
   영상은 BibleProject 유튜브에서 그대로 재생합니다(내려받거나 고치지 않음). */
(function(){
"use strict";
/* 책 번호 → [시작 장, 끝 장, 유튜브 ID, 제목] */
const V={1:[[1,11,"dLv2ndgXrbo"],[12,50,"p4Oh-rbc9rE"]],2:[[1,18,"PrTbYx6KbtY"],[19,40,"ze0bIlO5p1w"]],3:"OUPcm3QGt7Y",4:"Q0Lac54urBU",5:"HOA8818FdYc",6:"9MmKvOItPds",7:"2rnPxn2aeN0",8:"jB2au0FGgjo",
 9:"gZ9Jf2FeZJQ",10:"QYuSYPIfFPA",11:["jIcsdztsKBE","열왕기상하"],12:["jIcsdztsKBE","열왕기상하"],13:["AgRvk1qOAgg","역대상하"],14:["AgRvk1qOAgg","역대상하"],15:["IxHJN4cOl-c","에스라-느헤미야"],16:["IxHJN4cOl-c","에스라-느헤미야"],
 17:"e4rGAPgtBbc",18:"SoOSMWGuDxk",19:"amAZ8ewil7g",20:"WPAs3uHoPDI",21:"8bnFXIKuq3U",22:"jLA7P-L9NgU",23:[[1,39,"b0-A9qEu5ug"],[40,66,"592AmPSM2P8"]],24:"ErL1bUKQIIY",25:"twumxE5HxYU",
 26:[[1,33,"IO9XplZBcvk"],[34,48,"T_dn5VhU73E"]],27:"clI5OYY4lVo",28:"M669lzWgN5k",29:"4ucQjbVb4oE",30:"FOH4qvNr9O8",31:"znmT4B8j4xA",32:"P6bSRsI4rY0",33:"cES-IDPeU4E",34:"qhJQqrm2pUw",
 35:"BRbdfL0u4hQ",36:"WWIQaLlsCjo",37:"j-S26FNz_XY",38:"l8CdmoLKq3E",39:"KxJb21AxVqI",
 40:[[1,13,"cbabreYd34Q"],[14,28,"Va-eFIztMxU"]],41:"hKtkrVwvFoo",42:[[1,9,"szex2l67GwQ"],[10,24,"FJ2cCWKxgfM"]],43:[[1,12,"FV55I_rX4Kg"],[13,21,"bVRSuGbY5-s"]],44:[[1,12,"kOCqsPst9Ag"],[13,28,"_rJ89EhnwSQ"]],
 45:[[1,4,"PT4C0ley074"],[5,16,"k5i6Dk-afp0"]],46:"SoxLSx5DOjg",47:"xZFXdP7CCcc",48:"IRaMP5i4ROc",49:"1Cvb3mjw7WQ",50:"P2stOv4EuD8",51:"PToo8H3ESmI",52:"78mjPkm3gNU",53:"aSvUcBhd4hQ",
 54:"TPaaXttsgzY",55:"3dkgqj64kS8",56:"tdTrkbn8plI",57:"FF52ylLRH3g",58:"_y4X0Y1nu5E",59:"kGLyLhRuxWs",60:"5te24c_61aI",61:"Ii-v2hGv-zk",62:["cMKPbDZhToo","요한1~3서"],63:["cMKPbDZhToo","요한1~3서"],64:["cMKPbDZhToo","요한1~3서"],
 65:"ggYH-spyKHY",66:[[1,11,"ue4ZFykrMJ8"],[12,22,"TV36boVNZOk"]]};
const ALL={ot:["-nbwEZJSvW0","구약 전체 개요"],nt:["K801qW6Easc","신약 전체 개요"]};
function parts(b){const v=V[b];const nm=BOOKS[b-1][0];if(!v)return [];if(typeof v==="string")return [{id:v,t:nm+" 개요"}];
  if(Array.isArray(v)&&typeof v[0]==="string")return [{id:v[0],t:v[1]+" 개요"}];return v.map(([a,z,id])=>({id,a,z,t:`${nm} ${a}~${z}장 개요`}))}
function pick(b,c){const P=parts(b);return P.find(p=>p.a==null||(c>=p.a&&c<=p.z))||P[0]}
const src=id=>`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&cc_load_policy=1&hl=ko&cc_lang_pref=ko`;
function css(){if(document.getElementById("bpCss"))return;const s=document.createElement("style");s.id="bpCss";s.textContent=`
.bpBtn{margin-left:10px;font-family:var(--ui,inherit);font-size:12px;font-weight:600;color:var(--accent);background:none;border:1px solid color-mix(in srgb,var(--accent) 35%,transparent);border-radius:999px;padding:2px 10px;cursor:pointer;vertical-align:3px;white-space:nowrap}
.bpBtn:hover{background:var(--accentSoft)}
.bpWrap{display:flex;flex-direction:column;gap:8px;height:100%;padding:10px 12px;box-sizing:border-box}
.bpFrame{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:10px;overflow:hidden;flex:none}
.bpFrame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.bpList{display:flex;flex-wrap:wrap;gap:6px}.bpList button{font-size:12px;border:1px solid var(--line2);background:var(--card,#fff);border-radius:8px;padding:4px 10px;cursor:pointer;color:var(--ink2)}
.bpList button.on{background:var(--accent);border-color:var(--accent);color:#fff}
.bpNote{font-size:11px;color:var(--ink3);line-height:1.6}`;document.head.appendChild(s)}
function open(b,c){css();const cur=pick(b,c);if(!cur)return;const P=parts(b);
  const others=[...P,{id:(b<=39?ALL.ot:ALL.nt)[0],t:(b<=39?ALL.ot:ALL.nt)[1]}];
  const w=LXT.fwin("bpWin","성경 개관 영상 · "+BOOKS[b-1][0],`<div class="bpWrap"><div class="bpFrame"><iframe src="${src(cur.id)}" title="${cur.t}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <div class="bpList">${others.map(p=>`<button data-id="${p.id}" class="${p.id===cur.id?"on":""}">${p.t}</button>`).join("")}</div>
    <div class="bpNote">영상: BibleProject(바이블프로젝트) 한국어 · 자막은 영상의 CC 단추로 켜고 끌 수 있습니다 · bibleproject.com</div></div>`);
  if(!ls.get("sw.fwin.bpWin",null)){const W=Math.min(560,innerWidth-16);w.style.width=W+"px";w.style.height=Math.min(Math.round((W-24)*9/16)+175,innerHeight-24)+"px"}
  w.querySelectorAll("[data-id]").forEach(x=>x.onclick=()=>{w.querySelector("iframe").src=src(x.dataset.id);w.querySelectorAll("[data-id]").forEach(y=>y.classList.toggle("on",y===x))})}
function addBtn(){const h=document.querySelector("#left .chTitle");if(!h||h.querySelector(".bpBtn")||!V[ST.book])return;css();
  const b=document.createElement("button");b.className="bpBtn";b.textContent="▶ 개관 영상";b.title="이 책의 바이블프로젝트 한국어 개관 영상";b.onclick=e=>{e.stopPropagation();open(ST.book,ST.ch)};h.appendChild(b)}
if(typeof renderLeft==="function"){const o=renderLeft;window.renderLeft=function(){const r=o.apply(this,arguments);try{setTimeout(addBtn,0)}catch(_){}return r}}
setTimeout(addBtn,500);
/* 어떤 길로 본문이 그려져도(다른 프로그램에서 넘어온 경우 포함) 단추가 붙도록 */
(function watch(){const L=document.getElementById("left");if(!L){setTimeout(watch,400);return}let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{addBtn();window.LXUI&&LXUI.mapBtn&&LXUI.mapBtn()},30)}).observe(L,{childList:true,subtree:true})})();
window.LXBP={open,pick,addBtn,css};
})();
