/* 렉시오 성경 지도 (1.6.0)
   지명·인물을 누르면 지도 창 — STEPBible TIPNR(좌표·원어 번호), OpenBible(위치 확실도), Theographic(사건·인물) */
(function(){
"use strict";
const $q=s=>document.querySelector(s);
let GEO=null,GEO_P=null,LF_P=null,MAP=null,LAND=null;
const CONF=["위치 미상","위치 불확실","유력한 위치","확실한 위치"],CCOL=["#9e9e9e","#e06700","#1e5bb8","#2e7d32"];
const norm=s=>s?s[0]+parseInt(s.slice(1),10):"";
function loadGeo(){if(GEO)return Promise.resolve(GEO);if(!GEO_P)GEO_P=fetch("geo.json").then(r=>r.json()).then(j=>GEO=j).catch(()=>null);return GEO_P}
function loadLeaflet(){if(window.L)return Promise.resolve();if(LF_P)return LF_P;
  LF_P=new Promise((ok,no)=>{const l=document.createElement("link");l.rel="stylesheet";l.href="vendor/leaflet.css";document.head.appendChild(l);const s=document.createElement("script");s.src="vendor/leaflet.js";s.onload=()=>ok();s.onerror=no;document.head.appendChild(s)});
  return LF_P.then(()=>fetch("vendor/levant-land.json").then(r=>r.json()).then(j=>LAND=j).catch(()=>{}))}
const vint=(b,c,v)=>b*1000000+c*1000+v;
const refStr=n=>{const b=Math.floor(n/1e6),c=Math.floor(n/1e3)%1000,v=n%1000;return ref(b,c,v,v)};
function pickPlace(strong,b,c,v){const L=(GEO.S[norm(strong)]||[]);if(!L.length)return null;const x=vint(b,c,v);
  for(const i of L)if(GEO.P[i][8].includes(x))return i;
  const simple=L.filter(i=>!/\s/.test(GEO.P[i][0]));if(simple.length!==1)return null;const r=GEO.P[simple[0]][8];
  return r.some(y=>Math.floor(y/1e6)===b)?simple[0]:null}
function pickPerson(strong,b,c,v){const L=(GEO.RS[norm(strong)]||[]);if(!L.length)return null;const x=vint(b,c,v);
  for(const i of L){if(GEO.R[i][2].includes(x))return i}
  if(L.length===1&&(!GEO.R[L[0]][2].length||GEO.R[L[0]][2].some(y=>Math.floor(y/1e6)===b)))return L[0];return null}
const isPlace=s=>GEO&&GEO.S[norm(s)],isPerson=s=>GEO&&GEO.RS[norm(s)];
function markNames(){if(!GEO)return;document.querySelectorAll("#left .w[data-s]").forEach(w=>{const s=w.dataset.s;const vv=w.closest("[data-v]");const v=vv?+vv.dataset.v:1;const pl=isPlace(s)&&pickPlace(s,ST.book,ST.ch,v)!=null;w.classList.toggle("plc",!!pl);const pr=!pl&&isPerson(s)&&(()=>{const r=pickPerson(s,ST.book,ST.ch,v);return r!=null&&GEO.R[r][3].some(x=>GEO.E[x][2].length)})();w.classList.toggle("prs",!!pr)})}

/* ---------- 창 ---------- */
function win(title){let w=$q("#mapWin");if(w){w.querySelector(".fwh b").textContent=title;return w}
  w=LXT.fwin("mapWin",title,`<div class="mapBox"><div class="mapTools"><div class="seg sm" id="mpBase"><button data-b="osm" class="on">지도</button><button data-b="land">윤곽</button></div><span class="sp"></span><button class="btn sm ghost" id="mpCh">이 장의 지명 모두</button></div><div id="mapEl"></div><div class="mapInfo" id="mapInfo"></div></div>`);
  w.classList.add("mapWin");const ro=new ResizeObserver(()=>{MAP&&MAP.invalidateSize()});ro.observe(w);
  w.querySelector("[data-x]").addEventListener("click",()=>{MAP&&MAP.remove();MAP=null});
  w.querySelector("#mpCh").onclick=()=>chapterMap();
  w.querySelectorAll("#mpBase button").forEach(b=>b.onclick=()=>{ls.set("sw.mapBase",b.dataset.b);w.querySelectorAll("#mpBase button").forEach(x=>x.classList.toggle("on",x===b));setBase()});
  const base=ls.get("sw.mapBase","osm");w.querySelectorAll("#mpBase button").forEach(x=>x.classList.toggle("on",x.dataset.b===base));
  return w}
let OSM=null,LANDL=null,LAYER=null;
function setBase(){if(!MAP)return;const b=ls.get("sw.mapBase","osm");
  if(!MAP.getPane("landPane")){MAP.createPane("landPane").style.zIndex=150}
  if(!LANDL&&LAND)LANDL=L.geoJSON(LAND,{pane:"landPane",style:{color:"#b9ab8f",weight:1,fillColor:"#f3ecdc",fillOpacity:1,fillRule:"nonzero"},interactive:false});
  if(!OSM)OSM=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:16,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> · 자료: STEPBible·OpenBible·Theographic'});
  if(LANDL&&!MAP.hasLayer(LANDL))LANDL.addTo(MAP);
  if(b==="osm"&&navigator.onLine!==false){OSM.addTo(MAP)}else if(MAP.hasLayer(OSM))MAP.removeLayer(OSM);
  $q("#mapEl").style.background=b==="osm"?"#aad3df":"#cfe3ea"}
async function ensureMap(title){await loadGeo();await loadLeaflet();const w=win(title);
  if(!MAP){MAP=L.map("mapEl",{zoomControl:true,attributionControl:true,minZoom:4,maxZoom:16,worldCopyJump:false}).setView([31.8,35.2],7);setBase();LAYER=L.layerGroup().addTo(MAP)}
  else{LAYER.clearLayers();setBase()}return w}
function dot(i,label,num){const p=GEO.P[i];const m=L.circleMarker([p[2],p[3]],{radius:num?11:8,color:"#fff",weight:2,fillColor:CCOL[p[5]],fillOpacity:.95}).addTo(LAYER);
  if(label)m.bindTooltip((num?num+". ":"")+label,{permanent:true,direction:"right",offset:[8,0],className:"mapLbl"});m.on("click",()=>showPlace(i,true));return m}
function fitPts(pts,pad){const go=()=>{if(!MAP)return;MAP.invalidateSize();if(pts.length===1)MAP.setView(pts[0],8);else MAP.fitBounds(L.latLngBounds(pts).pad(pad),{maxZoom:10})};go();setTimeout(go,150)}
function evRow(e,k){const E=GEO.E[e];return `<div class="mpEv" data-v="${E[4]}"><span class="d">${fmtYear(E[1])}</span><span class="t">${k?k+". ":""}${esc(E[0])}</span>${E[4]?`<span class="r">${esc(refStr(E[4]))}</span>`:""}</div>`}
function fmtYear(d){const n=parseInt(d,10);if(isNaN(n))return"";return n<0?`주전 ${-n}년`:`주후 ${n}년`}
function bindEv(box){box.querySelectorAll(".mpEv[data-v]").forEach(r=>r.onclick=()=>{const n=+r.dataset.v;if(!n)return;LXT.jumpTo({b:Math.floor(n/1e6),c:Math.floor(n/1e3)%1000,v1:n%1000,v2:n%1000})});
  box.querySelectorAll("[data-pl]").forEach(r=>r.onclick=()=>showPlace(+r.dataset.pl,true));box.querySelectorAll("[data-pr]").forEach(r=>r.onclick=()=>showPerson(+r.dataset.pr))}
async function showPlace(i,keepView){const p=GEO&&GEO.P[i];if(!p)return;await ensureMap("지도 · "+p[1]);
  dot(i,p[1]);if(!keepView||!MAP.getBounds().contains([p[2],p[3]])){const z=p[5]>=2?10:9;MAP.setView([p[2],p[3]],z);setTimeout(()=>{MAP&&(MAP.invalidateSize(),MAP.setView([p[2],p[3]],z))},120)}
  const refs=p[8],evs=p[9];const who=[...new Set(evs.flatMap(e=>GEO.E[e][3]))].slice(0,12);
  $q("#mapInfo").innerHTML=`<div class="mpH"><b>${esc(p[1])}</b><span class="en">${esc(p[0])}</span>${p[4]?`<span class="ty">${esc(p[4])}</span>`:""}<span class="cf" style="--c:${CCOL[p[5]]}">${CONF[p[5]]}</span></div>
   ${p[6]?`<div class="mpM">오늘날: ${esc(p[6])}</div>`:""}${p[11]?`<div class="mpB">${esc(p[11])} <details class="mpEn"><summary class="small muted">영문</summary><span class="small muted">${esc(p[7])}</span></details></div>`:p[7]?`<div class="mpB"><span class="small muted">설명(영문)</span> ${esc(p[7])}</div>`:""}
   ${evs.length?`<div class="mpL">이곳에서 일어난 일</div>${evs.slice(0,8).map(e=>evRow(e)).join("")}`:""}
   ${who.length?`<div class="mpL">이곳에 온 사람</div><div class="mpChips">${who.map(r=>`<button class="chip" data-pr="${r}">${esc(GEO.R[r][1])}</button>`).join("")}</div>`:""}
   <div class="mpL">성경에 나오는 곳 (${refs.length}절)</div><div class="mpRefs">${refs.slice(0,24).map(n=>`<span class="mpEv" data-v="${n}">${esc(refStr(n))}</span>`).join("")}${refs.length>24?`<span class="small muted">외 ${refs.length-24}절</span>`:""}</div>
   <div class="mpFoot"><a class="linkbtn" href="https://www.google.com/maps/@${p[2]},${p[3]},12z" target="_blank" rel="noopener">구글 지도에서 크게 보기 ↗</a></div>`;
  bindEv($q("#mapInfo"));if(p[10])LXT.eastonInto($q("#mapInfo"),p[10])}
async function showPerson(r){const P=GEO&&GEO.R[r];if(!P)return;await ensureMap("지도 · "+P[1]+"의 발자취");
  const evs=P[3].filter(e=>GEO.E[e][2].length);const pts=[];let k=0;const seen=new Map();
  const many=new Set(evs.map(e=>GEO.E[e][2][0])).size>10;evs.forEach(e=>{const l=GEO.E[e][2][0];k++;if(!seen.has(l)){seen.set(l,k);const m=dot(l,many?"":GEO.P[l][1],k);if(many)m.bindTooltip(k+". "+GEO.P[l][1],{direction:"right",offset:[8,0],className:"mapLbl"})}pts.push([GEO.P[l][2],GEO.P[l][3]])});
  if(pts.length>1)L.polyline(pts,{color:"#1e3a8a",weight:2,opacity:.55,dashArray:"6 5"}).addTo(LAYER);
  if(pts.length)fitPts(pts,.2);
  $q("#mapInfo").innerHTML=`<div class="mpH"><b>${esc(P[1])}</b><span class="en">${esc(P[0])}</span><span class="ty">인물</span></div>
   ${P[3].length?`<div class="mpL">생애의 사건 (지도 번호 순서)</div>${(()=>{let n=0;return P[3].map(e=>{const has=GEO.E[e][2].length;if(has)n++;return evRow(e,has?n:"")}).join("")})()}`:`<div class="small muted">연결된 사건 자료가 없습니다.</div>`}`;
  bindEv($q("#mapInfo"));if(P[4])LXT.eastonInto($q("#mapInfo"),P[4])}
async function chapterMap(){await loadGeo();const toks=[...document.querySelectorAll("#left .w[data-s]")];const found=new Map();
  toks.forEach(w=>{if(!isPlace(w.dataset.s))return;const vv=w.closest("[data-v]");const v=vv?+vv.dataset.v:1;const i=pickPlace(w.dataset.s,ST.book,ST.ch,v);if(i!=null&&!found.has(i))found.set(i,v)});
  await ensureMap(`지도 · ${BOOKS[ST.book-1][0]} ${ST.ch}장의 지명`);
  if(!found.size){$q("#mapInfo").innerHTML=`<div class="small muted" style="padding:10px">이 장에는 위치를 아는 지명이 없습니다. (원어 번호가 붙은 성경 — 개역한글S, KJV 등 — 에서 찾습니다)</div>`;return}
  const pts=[];[...found.keys()].forEach(i=>{dot(i,GEO.P[i][1]);pts.push([GEO.P[i][2],GEO.P[i][3]])});fitPts(pts,.3);
  $q("#mapInfo").innerHTML=`<div class="mpL">${BOOKS[ST.book-1][0]} ${ST.ch}장에 나오는 곳 ${found.size}</div><div class="mpChips">${[...found.entries()].sort((a,b)=>a[1]-b[1]).map(([i,v])=>`<button class="chip" data-pl="${i}">${esc(GEO.P[i][1])} <small>${v}절</small></button>`).join("")}</div>`;
  bindEv($q("#mapInfo"))}

/* ---------- 연결 ---------- */
document.addEventListener("click",e=>{const w=e.target.closest&&e.target.closest("#left .w.plc, #left .w.prs");if(!w||!GEO)return;if(w.classList.contains("prs")&&window.LXS2&&LXS2.takePerson(w))return;const vv=w.closest("[data-v]");const v=vv?+vv.dataset.v:1;
  if(w.classList.contains("plc")){const i=pickPlace(w.dataset.s,ST.book,ST.ch,v);if(i!=null)setTimeout(()=>showPlace(i),30)}
  else{const r=pickPerson(w.dataset.s,ST.book,ST.ch,v);if(r!=null&&GEO.R[r][3].some(x=>GEO.E[x][2].length))setTimeout(()=>showPerson(r),30)}},true);
const _rl=window.renderLeft;if(typeof _rl==="function"){window.renderLeft=function(){const r=_rl.apply(this,arguments);try{if(GEO)markNames();else loadGeo().then(markNames)}catch(e){}return r}}
loadGeo().then(markNames);
window.LXMAP={showPlace,showPerson,chapterMap,loadGeo};
})();
