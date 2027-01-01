/* 렉시오 — 원고 저장소 (원고 안전)
   · 설교 원고를 브라우저의 작은 칸(localStorage, 약 5MB) 대신 큰 저장소(IndexedDB)에 둡니다.
   · 설교를 지우면 30일 동안 휴지통에 남습니다.
   · 고쳐 쓰는 동안 10분마다 판을 남겨 두어, 지난 판과 비교하거나 되돌릴 수 있습니다.
   앱의 다른 코드는 예전처럼 localStorage("sw.s.<id>")를 쓰고, 이 파일이 그 길을 가로채 큰 저장소로 보냅니다.
   index.html 본 스크립트보다 먼저 불러옵니다. */
(function(){
"use strict";
const P="sw.s.",DBN="lexio-data",VGAP=10*60*1000,VMAX=40,TRASH_DAYS=30;
const SS=new Map();            // "sw.s.<id>" → JSON 문자열
const S=Storage.prototype,oGet=S.getItem,oSet=S.setItem,oDel=S.removeItem;
let db=null,ok=false;
const lastV={};                // id → 마지막 판 시각
function idb(){return new Promise(res=>{try{const q=indexedDB.open(DBN,1);q.onupgradeneeded=()=>{const d=q.result;
    d.createObjectStore("sermons",{keyPath:"id"});d.createObjectStore("trash",{keyPath:"id"});
    const v=d.createObjectStore("versions",{keyPath:"k"});v.createIndex("sid","sid")};
  q.onsuccess=()=>res(q.result);q.onerror=()=>res(null);q.onblocked=()=>res(null)}catch(e){res(null)}})}
function st(name,mode){return db.transaction(name,mode||"readonly").objectStore(name)}
function req(r){return new Promise(res=>{r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)})}
const W={};function putLater(id){clearTimeout(W[id]);W[id]=setTimeout(()=>{const j=SS.get(P+id);if(j==null||!db)return;
  try{st("sermons","readwrite").put({id,json:j,t:Date.now()})}catch(e){try{oSet.call(localStorage,P+id,j)}catch(_){}}
  snap(id,j)},400)}
function snap(id,j,force){if(!db)return;const now=Date.now();if(!force&&lastV[id]&&now-lastV[id]<VGAP)return;lastV[id]=now;
  try{st("versions","readwrite").put({k:id+"|"+now,sid:id,t:now,json:j})}catch(e){}
  prune(id)}
async function listV(id){if(!db)return [];const r=await req(st("versions").index("sid").getAll(id));return (r||[]).sort((a,b)=>b.t-a.t)}
async function prune(id){const L=await listV(id);if(L.length<=VMAX)return;const s=st("versions","readwrite");L.slice(VMAX).forEach(v=>{try{s.delete(v.k)}catch(_){}})}

/* localStorage 길 가로채기 (sw.s.* 만) */
function hook(){
  S.getItem=function(k){if(this===localStorage&&typeof k==="string"&&k.startsWith(P)&&SS.has(k))return SS.get(k);return oGet.call(this,k)};
  S.setItem=function(k,v){if(this===localStorage&&typeof k==="string"&&k.startsWith(P)){const id0=k.slice(P.length);if(!lastV[id0]&&SS.has(k)&&SS.get(k)!==String(v))snap(id0,SS.get(k),true);SS.set(k,String(v));putLater(k.slice(P.length));try{oDel.call(localStorage,k)}catch(_){}return}return oSet.call(this,k,v)};
  S.removeItem=function(k){if(this===localStorage&&typeof k==="string"&&k.startsWith(P)){const id=k.slice(P.length),j=SS.get(k);SS.delete(k);clearTimeout(W[id]);
      if(db){try{if(j!=null)st("trash","readwrite").put({id,json:j,t:Date.now()});st("sermons","readwrite").delete(id)}catch(_){}}
      try{oDel.call(localStorage,k)}catch(_){}return}return oDel.call(this,k)};
}
async function boot(){
  db=await idb();if(!db)return;   // 큰 저장소를 못 쓰는 환경이면 예전 방식 그대로
  hook();
  const all=await req(st("sermons").getAll())||[];for(const r of all)SS.set(P+r.id,r.json);
  // 예전 칸(localStorage)에 있던 원고 옮기기 — 같은 원고가 양쪽에 있으면 더 최근 것
  const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(P))keys.push(k)}
  for(const k of keys){const j=oGet.call(localStorage,k);if(j==null)continue;let newer=true;
    if(SS.has(k)){try{newer=(JSON.parse(j).updated||0)>=(JSON.parse(SS.get(k)).updated||0)}catch(_){}}
    if(newer)SS.set(k,j);
    const id=k.slice(P.length);const w=await req(st("sermons","readwrite").put({id,json:SS.get(k),t:Date.now()}));
    if(w!==null)oDel.call(localStorage,k)}
  // 휴지통 30일 넘은 것 비우기
  const tr=await req(st("trash").getAll())||[];const old=Date.now()-TRASH_DAYS*864e5;for(const t of tr)if(t.t<old)try{st("trash","readwrite").delete(t.id)}catch(_){}
  ok=true}
async function trashList(){if(!db)return [];return ((await req(st("trash").getAll()))||[]).sort((a,b)=>b.t-a.t)}
async function restore(id){if(!db)return null;const t=await req(st("trash").get(id));if(!t)return null;S.setItem.call(localStorage,P+id,t.json);await req(st("trash","readwrite").delete(id));try{return JSON.parse(t.json)}catch(_){return null}}
async function purge(id){if(!db)return;await req(st("trash","readwrite").delete(id));const L=await listV(id);const s=st("versions","readwrite");L.forEach(v=>{try{s.delete(v.k)}catch(_){}})}
async function usage(){let n=0,b=0;SS.forEach(j=>{n++;b+=j.length*2});let v=0;if(db){const a=await req(st("versions").getAll())||[];a.forEach(x=>v+=x.json.length*2)}return {n,bytes:b,versions:v}}
window.LXSTORE={ready:boot().catch(()=>{}),ok:()=>ok,versions:listV,snap:(id)=>{const j=SS.get(P+id);if(j)snap(id,j,true)},trash:trashList,restore,purge,usage,ids:()=>[...SS.keys()].map(k=>k.slice(P.length))};
})();
