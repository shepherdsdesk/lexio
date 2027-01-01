/* 렉시오 — 원고 관리 (1.7.0)
   판 기록·휴지통 · 설교 목록(원고 전체 검색·시리즈·달력) · 한글(HWPX) 내보내기 · 예전 원고 불러오기
   이번 주 설교 · 인쇄 틀 · 두 설교 나란히 · 설정 옮기기 */
(function(){
"use strict";
const $q=s=>document.querySelector(s);
const e_=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const S_=id=>ls.get("sw.s."+id,null);
const fmtT=t=>{const d=new Date(t),p=n=>String(n).padStart(2,"0");return `${d.getMonth()+1}월 ${d.getDate()}일 ${p(d.getHours())}:${p(d.getMinutes())}`};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const ymd=d=>{const p=n=>String(n).padStart(2,"0");return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
const textOf=s=>s?(s.blocks||[]).map(b=>(b.title||"")+"\n"+(b.text||"")).join("\n"):"";
const charsOf=s=>s?(s.blocks||[]).reduce((a,b)=>a+cnt(b.text||""),0):0;
function pace(){try{if(typeof S!=="undefined"&&+S.cpm>100)return +S.cpm}catch(_){}return 280}

/* 목록 정보에 시리즈·분량 목표 더하기 */
if(typeof metaOf==="function"){const o=metaOf;window.metaOf=function(s){const m=o.apply(this,arguments);m.series=s.series||"";m.minutes=s.minutes||0;return m}}
function refreshMeta(){let ch=false;LIST.forEach((m,i)=>{if(m.series===undefined||m.minutes===undefined){const s=S_(m.id);if(s){LIST[i]=metaOf(s);ch=true}}});if(ch)ls.set("sw.list",LIST)}

function css(){if($q("#mgCss"))return;const s=document.createElement("style");s.id="mgCss";s.textContent=`
.mgTabs{display:flex;gap:6px;margin-bottom:10px}.mgTabs .seg{flex:1;display:flex}.mgTabs .seg button{flex:1}
.mgBar{display:flex;gap:6px;align-items:center;margin-bottom:8px}.mgBar input{flex:1;min-width:0;border:1px solid var(--line2);border-radius:9px;padding:8px 12px;background:var(--panel)}
.mgChips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.mgChips button{font-size:12px;border:1px solid var(--line2);background:var(--paper);border-radius:999px;padding:3px 10px;color:var(--ink2)}
.mgChips button.on{background:var(--accent);border-color:var(--accent);color:#fff}
.mgRow{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px;cursor:pointer;align-items:center}
.mgRow:hover{border-color:var(--accent)}.mgRow b{font-size:14px}.mgRow .s{font-size:12px;color:var(--ink3);grid-column:1}.mgRow .hit{grid-column:1/3;font-size:12px;color:var(--ink2);background:var(--accentSoft);border-radius:6px;padding:3px 8px}
.mgRow .a{grid-row:1/3;grid-column:2;display:flex;gap:4px}.mgRow .a .btn{padding:4px 8px;font-size:12px}
.mgSer{display:inline-block;font-size:11px;font-weight:700;color:var(--accent);border:1px solid color-mix(in srgb,var(--accent) 40%,transparent);border-radius:5px;padding:0 5px;margin-right:6px;vertical-align:1px}
.mgCal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.mgCal .h{font-size:11.5px;text-align:center;color:var(--ink3);padding:2px 0}
.mgCal .d{min-height:64px;border:1px solid var(--line);border-radius:8px;padding:3px 4px;font-size:11px;overflow:hidden}.mgCal .d.o{opacity:.35}.mgCal .d.t{border-color:var(--accent)}
.mgCal .d i{font-style:normal;color:var(--ink3)}.mgCal .d a{display:block;margin-top:2px;padding:1px 4px;border-radius:4px;background:var(--accentSoft);color:var(--ink);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mgCalH{display:flex;align-items:center;gap:8px;margin-bottom:8px}.mgCalH b{flex:1;text-align:center}
.mgVer{display:grid;grid-template-columns:1fr auto;gap:2px 8px;padding:8px 10px;border:1px solid var(--line);border-radius:9px;margin-bottom:6px;cursor:pointer}.mgVer.on{border-color:var(--accent);background:var(--accentSoft)}
.mgVer .s{font-size:12px;color:var(--ink3)}
.mgDiff{max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:9px;padding:10px;font-size:13.5px;line-height:1.8;white-space:pre-wrap;background:var(--paper)}
.mgDiff ins{background:#dff3dc;text-decoration:none;color:#1d5e1a}.mgDiff del{background:#fbe1dd;color:#9c2b1d}.mgDiff .bh{font-weight:700;color:var(--accent);margin-top:8px}
.mgVerWrap{display:grid;grid-template-columns:230px 1fr;gap:10px}@media(max-width:700px){.mgVerWrap{grid-template-columns:1fr}}
.mgWk{padding:9px 12px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px;cursor:pointer}.mgWk .t{display:flex;gap:8px;align-items:baseline}.mgWk .t b{flex:1}
.mgWk .bar{height:6px;border-radius:4px;background:var(--line);margin-top:6px;overflow:hidden}.mgWk .bar i{display:block;height:100%;background:var(--accent)}
.mgWk.late .bar i{background:#d9822b}
#wkBanner{position:fixed;left:50%;transform:translateX(-50%);bottom:110px;z-index:46;display:flex;align-items:center;gap:10px;background:var(--paper);border:1px solid var(--line2);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.15);padding:9px 12px;font-size:13px;max-width:calc(100vw - 20px)}
#wkBanner .x{border:none;background:none;color:var(--ink3);font-size:15px}
.sbsBody{padding:10px 14px;overflow:auto;height:100%;box-sizing:border-box;font-family:var(--read,inherit);font-size:14.5px;line-height:1.85}
.sbsBody h3{font-size:13.5px;color:var(--accent);margin:14px 0 4px}.sbsBody p{margin:0 0 8px;white-space:pre-wrap}
.sbsTop{display:flex;gap:6px;padding:8px 12px;border-bottom:1px solid var(--line)}.sbsTop select{flex:1;min-width:0}
.mgNote{font-size:12px;color:var(--ink3);margin-top:8px;line-height:1.6}
#printArea.l-2col .pcol{column-count:2;column-gap:10mm}#printArea.l-2col h1{column-span:all}#printArea.l-2col .pm,#printArea.l-2col .pbig{column-span:all}
.prPre{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px}.prPre button{border:1px solid var(--line2);background:var(--paper);border-radius:9px;padding:7px 4px;font-size:12.5px;line-height:1.35}
.prPre button small{display:block;font-size:10.5px;color:var(--ink3)}.prPre button.on{border-color:var(--accent);background:var(--accentSoft)}
@media(max-width:520px){.prPre{grid-template-columns:repeat(2,1fr)}}`;document.head.appendChild(s)}

/* ================= 설교 목록 ================= */
let LV={view:"list",q:"",ser:"",ym:null};
function openList2(){css();refreshMeta();
  modal("설교 목록",`<div class="mgTabs"><div class="seg sm"><button data-v="list">목록</button><button data-v="cal">달력</button><button data-v="trash">휴지통</button></div></div><div id="mgBody"></div>`,
   `<button class="btn ghost" id="mgImp">예전 원고 불러오기</button><span style="flex:1"></span><button class="btn primary" id="lNew">+ 새 설교</button>`,()=>{
    document.querySelectorAll(".mgTabs [data-v]").forEach(b=>b.onclick=()=>{LV.view=b.dataset.v;draw()});
    $q("#lNew").onclick=()=>{SER=newSermon();saveLocal();renderRight();closeModal()};
    $q("#mgImp").onclick=()=>{closeModal();setTimeout(openImport,150)};
    draw()})}
function draw(){document.querySelectorAll(".mgTabs [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===LV.view));
  const B=$q("#mgBody");if(!B)return;if(LV.view==="cal")return drawCal(B);if(LV.view==="trash")return drawTrash(B);drawListView(B)}
function drawListView(B){
  const series=[...new Set(LIST.map(m=>m.series).filter(Boolean))].sort();
  B.innerHTML=`<div class="mgBar"><input id="mgQ" placeholder="제목·본문·예배·시리즈·원고 내용으로 찾기" value="${e_(LV.q)}"></div>
   ${series.length?`<div class="mgChips"><button data-s="" class="${LV.ser?"":"on"}">전체</button>${series.map(s=>`<button data-s="${e_(s)}" class="${LV.ser===s?"on":""}">${e_(s)}</button>`).join("")}</div>`:""}<div id="mgL"></div>`;
  const q=B.querySelector("#mgQ");q.oninput=()=>{LV.q=q.value;fill()};
  B.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{LV.ser=b.dataset.s;drawListView(B)});
  fill();setTimeout(()=>q.focus(),30);
  function fill(){const f=LV.q.trim();const L=B.querySelector("#mgL");
    let items=LIST.filter(m=>!LV.ser||m.series===LV.ser).map(m=>{if(!f)return {m};const head=[m.title,m.passage,m.place,m.series].join(" ");if(head.includes(f))return {m};
      const s=S_(m.id);const t=textOf(s);const i=t.indexOf(f);if(i<0)return null;return {m,hit:t.slice(Math.max(0,i-24),i+f.length+30).replace(/\s+/g," ")}}).filter(Boolean)
      .sort((a,b)=>(b.m.updated||0)-(a.m.updated||0));
    L.innerHTML=items.length?items.map(({m,hit})=>`<div class="mgRow" data-id="${m.id}"><div><b>${m.series?`<span class="mgSer">${e_(m.series)}</span>`:""}${e_(m.title||"제목 없는 설교")}</b>${m.id===SER.id?` <span class="chip on">작성 중</span>`:""}</div>
      <div class="s">${e_(m.passage||"본문 미정")} · ${e_(m.date||"")} ${e_(m.place||"")} · ${(m.chars||0).toLocaleString()}자</div>
      <div class="a"><button class="btn ghost" data-ser="${m.id}" title="시리즈로 묶기">시리즈</button><button class="btn ghost" data-dup="${m.id}">복제</button><button class="btn ghost" data-del="${m.id}">휴지통</button></div>
      ${hit?`<div class="hit">…${e_(hit)}…</div>`:""}</div>`).join(""):`<div class="empty">${f?"찾는 설교가 없습니다.":"아직 설교가 없습니다."}</div>`;
    L.querySelectorAll(".mgRow").forEach(r=>r.onclick=e=>{if(e.target.closest("button"))return;loadSermon(r.dataset.id);closeModal()});
    L.querySelectorAll("[data-dup]").forEach(b=>b.onclick=()=>{const s=S_(b.dataset.dup);if(!s)return;const n=JSON.parse(JSON.stringify(s));n.id=uid();n.title=(s.title||"설교")+" (복사본)";n.updated=Date.now();SER=n;saveLocal();try{saveRemote()}catch(_){}renderRight();closeModal();toast("복제했습니다")});
    L.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent="정말?";b.style.color="var(--bad)";return}delSermon(b.dataset.del);fill()});
    L.querySelectorAll("[data-ser]").forEach(b=>b.onclick=()=>setSeries(b.dataset.ser))}}
async function delSermon(id){LIST=LIST.filter(x=>x.id!==id);ls.set("sw.list",LIST);try{localStorage.removeItem("sw.s."+id)}catch(e){}
  if(CAP.db&&CAP.uid){try{await CAP.db.collection("data/users/"+CAP.uid).doc("s_"+id).delete()}catch(e){}}
  if(SER.id===id){SER=LIST.length?S_(LIST[0].id)||newSermon():newSermon();renderRight()}
  toast(window.LXSTORE&&LXSTORE.ok()?"휴지통으로 옮겼습니다 — 30일 안에 되살릴 수 있습니다":"삭제했습니다",2600)}
function setSeries(id){const s=S_(id);if(!s)return;const all=[...new Set(LIST.map(m=>m.series).filter(Boolean))];
  const box=document.createElement("div");box.className="mgBar";box.innerHTML=`<input id="mgSerIn" list="mgSerL" placeholder="시리즈 이름 (예: 로마서 강해)" value="${e_(s.series||"")}"><datalist id="mgSerL">${all.map(x=>`<option value="${e_(x)}">`).join("")}</datalist><button class="btn sm primary" id="mgSerOk">저장</button>`;
  const row=document.querySelector(`.mgRow[data-id="${id}"]`);if(!row)return;row.after(box);const inp=box.querySelector("input");inp.focus();
  const ok=()=>{s.series=inp.value.trim();ls.set("sw.s."+id,s);const i=LIST.findIndex(x=>x.id===id);if(i>=0){LIST[i]=metaOf(s);ls.set("sw.list",LIST)}if(SER.id===id)SER.series=s.series;box.remove();draw()};
  box.querySelector("#mgSerOk").onclick=ok;inp.onkeydown=e=>{if(e.key==="Enter")ok()}}
function drawCal(B){const t=today();if(!LV.ym)LV.ym=[t.getFullYear(),t.getMonth()];const [y,mo]=LV.ym;
  const first=new Date(y,mo,1),start=new Date(y,mo,1-first.getDay());const by={};LIST.forEach(m=>{if(m.date)(by[m.date]=by[m.date]||[]).push(m)});
  let cells="";for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=ymd(d);
    cells+=`<div class="d${d.getMonth()!==mo?" o":""}${k===ymd(t)?" t":""}"><i>${d.getDate()}</i>${(by[k]||[]).map(m=>`<a data-id="${m.id}" title="${e_((m.place||"")+" "+(m.title||""))}">${e_(m.place?m.place.replace(/예배|기도/,"")+" ":"")}${e_(m.title||m.passage||"제목 없음")}</a>`).join("")}</div>`}
  B.innerHTML=`<div class="mgCalH"><button class="btn sm ghost" data-m="-1">‹</button><b>${y}년 ${mo+1}월</b><button class="btn sm ghost" data-m="1">›</button></div><div class="mgCal">${"일월화수목금토".split("").map(x=>`<div class="h">${x}</div>`).join("")}${cells}</div>
   <p class="mgNote">설교 정보의 ‘날짜’로 놓입니다. 달력에서 설교를 누르면 엽니다.</p>`;
  B.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{const d=new Date(y,mo+(+b.dataset.m),1);LV.ym=[d.getFullYear(),d.getMonth()];drawCal(B)});
  B.querySelectorAll("a[data-id]").forEach(a=>a.onclick=()=>{loadSermon(a.dataset.id);closeModal()})}
async function drawTrash(B){if(!(window.LXSTORE&&LXSTORE.ok())){B.innerHTML=`<div class="empty">이 브라우저에서는 휴지통을 쓸 수 없습니다.</div>`;return}
  const T=await LXSTORE.trash();const left=t=>Math.max(0,30-Math.floor((Date.now()-t)/864e5));
  B.innerHTML=T.length?T.map(t=>{let s={};try{s=JSON.parse(t.json)}catch(_){}return `<div class="mgRow" data-id="${t.id}"><div><b>${e_(s.title||"제목 없는 설교")}</b></div>
    <div class="s">${e_(s.passage&&s.passage.label||"")} · 지운 날 ${fmtT(t.t)} · ${left(t.t)}일 뒤 완전히 지워짐</div>
    <div class="a"><button class="btn ghost" data-rs="${t.id}">되살리기</button><button class="btn ghost" data-pg="${t.id}">완전히 지우기</button></div></div>`}).join("")+`<p class="mgNote">지운 설교는 30일 동안 여기에 남습니다.</p>`:`<div class="empty">휴지통이 비어 있습니다.</div>`;
  B.querySelectorAll("[data-rs]").forEach(b=>b.onclick=async()=>{const s=await LXSTORE.restore(b.dataset.rs);if(s){const i=LIST.findIndex(x=>x.id===s.id);const m=metaOf(s);if(i>=0)LIST[i]=m;else LIST.unshift(m);ls.set("sw.list",LIST);try{if(CAP.db&&CAP.uid)await CAP.db.collection("data/users/"+CAP.uid).doc("s_"+s.id).set(s)}catch(_){}toast("되살렸습니다")}drawTrash(B)});
  B.querySelectorAll("[data-pg]").forEach(b=>b.onclick=async()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent="되살릴 수 없습니다. 지울까요?";b.style.color="var(--bad)";return}await LXSTORE.purge(b.dataset.pg);drawTrash(B)})}

/* ================= 판 기록 ================= */
function paras(s){const out=[];(s.blocks||[]).forEach(b=>{out.push({h:1,t:b.title||""});String(b.text||"").split(/\n+/).forEach(p=>{if(p.trim())out.push({t:p})})});return out}
function diffHTML(a,b){// a: 옛 판, b: 지금 — 문단 단위 LCS
  const A=paras(a),B=paras(b),n=A.length,m=B.length,K=(x)=>(x.h?"#":"")+x.t;const L=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=K(A[i])===K(B[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  let i=0,j=0,h="",ch=0;const one=(x,tag)=>x.h?`<div class="bh">${tag?`<${tag}>`:""}${e_(x.t)}${tag?`</${tag}>`:""}</div>`:`<div>${tag?`<${tag}>`:""}${e_(x.t)}${tag?`</${tag}>`:""}</div>`;
  while(i<n||j<m){if(i<n&&j<m&&K(A[i])===K(B[j])){h+=one(A[i]);i++;j++}else if(j<m&&(i>=n||L[i][j+1]>=L[i+1][j])){h+=one(B[j],"ins");j++;ch++}else{h+=one(A[i],"del");i++;ch++}}
  return {h,ch}}
async function openVersions(){css();if(!(window.LXSTORE&&LXSTORE.ok()))return toast("이 브라우저에서는 판 기록을 쓸 수 없습니다");
  saveLocal();const V=await LXSTORE.versions(SER.id);
  modal("판 기록 — "+(SER.title||"제목 없는 설교"),V.length?`<div class="mgVerWrap"><div id="mgVL">${V.map((v,i)=>{let s={};try{s=JSON.parse(v.json)}catch(_){}return `<div class="mgVer" data-i="${i}"><b>${fmtT(v.t)}</b><span class="s">${charsOf(s).toLocaleString()}자</span><span class="s" style="grid-column:1/3">${e_(s.title||"")}</span></div>`}).join("")}</div>
   <div><div class="small muted" id="mgVI" style="margin-bottom:6px">왼쪽에서 판을 고르면 지금 원고와 달라진 곳을 보여 줍니다. <ins style="background:#dff3dc;text-decoration:none">초록</ins>은 그 뒤에 더한 글, <del style="background:#fbe1dd">빨강</del>은 그 뒤에 지운 글입니다.</div><div class="mgDiff" id="mgD"></div></div></div>`
   :`<div class="empty">아직 남은 판이 없습니다. 원고를 고쳐 쓰면 10분마다 판이 남습니다.</div>`,
   `<button class="btn ghost" id="mgSnap">지금 판 남기기</button><span style="flex:1"></span><button class="btn primary" id="mgBack" disabled>이 판으로 되돌리기</button>`,()=>{
    let pick=null;
    document.querySelectorAll(".mgVer").forEach(r=>r.onclick=()=>{document.querySelectorAll(".mgVer").forEach(x=>x.classList.toggle("on",x===r));const v=V[+r.dataset.i];try{pick=JSON.parse(v.json)}catch(_){pick=null}
      if(!pick)return;const d=diffHTML(pick,SER);$q("#mgD").innerHTML=d.ch?d.h:`<div class="muted">지금 원고와 같습니다.</div>`+d.h;$q("#mgBack").disabled=false});
    $q("#mgSnap").onclick=()=>{LXSTORE.snap(SER.id);toast("지금 판을 남겼습니다");closeModal();setTimeout(openVersions,200)};
    $q("#mgBack").onclick=()=>{if(!pick)return;LXSTORE.snap(SER.id);const keep=SER.id;SER=JSON.parse(JSON.stringify(pick));SER.id=keep;SER.updated=Date.now();saveLocal();try{saveRemote()}catch(_){}renderRight();closeModal();toast("그 판으로 되돌렸습니다 — 되돌리기 전 원고도 판 기록에 남아 있습니다",3200)};
    const f=document.querySelector(".mgVer");if(f)f.click()})}

/* ================= 한글(HWPX) 내보내기 ================= */
let TPL=null;
async function hwpxBlob(){if(!TPL)TPL=await (await fetch("vendor/hwpx-tpl.json")).json();
  const D=sermonParts(),X=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  let pid=1;const run=(t,c)=>String(t).split("\n").map((l,i)=>`<hp:run charPrIDRef="${c}">${i?'<hp:ctrl><hp:lineBreak/></hp:ctrl>':""}<hp:t>${X(l)}</hp:t></hp:run>`).join("");
  const P=(runs,pp)=>`<hp:p id="${pid++}" paraPrIDRef="${pp}" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0">${runs}</hp:p>`;
  let body="";if(D.meta)body+=P(run(D.meta,12),TPL.pp.body);if(D.big)body+=P(run(D.big,9),TPL.pp.body);
  for(const x of D.parts){body+=P(run(x.h,8)+(x.sub?run("  "+x.sub,12):""),TPL.pp.head);
    for(const chunk of String(x.text||"").split(/\n{2,}/).filter(c=>c.trim())){const segs=cmSegs(chunk);
      const CM={"017000":10,"e06700":11,"c62828":14,"1e5bb8":15,"8a8a8a":16};body+=P(segs.map(g=>run(g.t,g.col?(CM[String(g.col).toLowerCase()]||11):(x.kind==="block"?9:13))).join(""),x.kind==="block"?TPL.pp.body:TPL.pp.small)}}
  const sec=TPL.secHead+`<hp:run charPrIDRef="7"><hp:t>${X(D.title)}</hp:t></hp:run></hp:p>`+body+`</hs:sec>`;
  const now=new Date().toISOString().replace(/\.\d+Z$/,"Z");
  const hpf=TPL.files["Contents/content.hpf"].replace("<opf:title/>",`<opf:title>${X(D.title)}</opf:title>`).replace(/synthetic-fixture-author/g,"렉시오").replace(/2025-09-17T04:3\d:\d\dZ/g,now);
  const enc=new TextEncoder();const png=Uint8Array.from(atob(TPL.png),c=>c.charCodeAt(0));
  const get=k=>k==="Contents/section0.xml"?sec:k==="Contents/content.hpf"?hpf:k==="Preview/PrvText.txt"?String(D.title).slice(0,200):TPL.files[k];
  const entries=TPL.order.map(k=>({name:k,bytes:k.endsWith(".png")?png:enc.encode(get(k))}));
  const b=await makeZip(entries);return new Blob([b],{type:"application/hwp+zip"})}
function addHwpxButton(){const d=$q("#xDocx");if(!d||$q("#xHwpx"))return;const b=document.createElement("button");b.id="xHwpx";b.innerHTML=`<b>한글</b><small>.hwpx · 한글에서 바로 열기</small>`;
  if(d.disabled)b.disabled=true;d.after(b);b.onclick=async()=>{try{const bl=await hwpxBlob();const nm=(SER.title||"설교").replace(/[\\/:*?"<>|]/g,"").slice(0,60)||"설교";download(nm+".hwpx",bl,"application/hwp+zip")}catch(e){console.error(e);toast("한글 파일을 만들지 못했습니다")}}}
if(typeof openExport==="function"){const o=openExport;window.openExport=function(){const r=o.apply(this,arguments);setTimeout(addHwpxButton,0);return r}}

/* ================= 예전 원고 불러오기 ================= */
async function readDocx(buf){const E=await unzipEntries(buf);const doc=E.find(e=>e.name==="word/document.xml");if(!doc)throw new Error("워드 문서를 읽지 못했습니다");
  const x=new TextDecoder().decode(doc.bytes||doc.data);const out=[];
  for(const p of x.split(/<w:p[ >]/).slice(1)){const st=(p.match(/<w:pStyle w:val="([^"]+)"/)||[])[1]||"";let t="";p.replace(/<w:t[^>]*>([^<]*)<\/w:t>|<w:br\/>|<w:tab\/>/g,(m,a)=>{t+=a!=null?a:(m==="<w:tab/>"?"\t":"\n");return m});
    t=t.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,"&");out.push({t,ti:/^Title$/i.test(st),h:/^(Heading|제목)/i.test(st)||/^[0-9]$/.test(st)})}
  return out}
async function readHwpx(buf){const E=await unzipEntries(buf);const secs=E.filter(e=>/^Contents\/section\d+\.xml$/.test(e.name)).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));if(!secs.length)throw new Error("한글 문서를 읽지 못했습니다");
  const out=[];for(const s of secs){const x=new TextDecoder().decode(s.bytes||s.data);for(const p of x.split(/<hp:p[ >]/).slice(1)){let t="";p.replace(/<hp:t>([^<]*)<\/hp:t>|<hp:t\/>|<hp:lineBreak\/>/g,(m,a)=>{t+=a!=null?a:(m.includes("lineBreak")?"\n":"");return m});
    t=t.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&");out.push({t,h:false})}}return out}
function toSermon(name,P){P=P.filter((p,i)=>p.t.trim()||i);const s=newSermonRaw();const title=name.replace(/\.(docx|hwpx|txt|md)$/i,"");
  s.title=title;s.stage=4;let cur={id:uid(),title:"원고",hint:"",text:""};const blocks=[];
  const push=()=>{cur.text=cur.text.replace(/\n{3,}/g,"\n\n").trim();if(cur.text||blocks.length===0&&cur.title!=="원고")blocks.push(cur)};
  let first=true,n=0;for(const p of P){const t=p.t.trim();if(!t){cur.text+="\n";continue}n++;
    if(p.ti||(first&&t.length<60&&!p.h&&P.length>3)){s.title=t;first=false;continue}first=false;
    const md=n<=3&&t.match(/^(\d{4}-\d{2}-\d{2})(\s*·.*)?$/);if(md){s.date=md[1];const pl=(md[2]||"").split("·").map(x=>x.trim()).filter(x=>x&&!/분$/.test(x));if(pl[0]&&!/^[0-9]/.test(pl[0]))s.place=pl[0];continue}
    const isHead=p.h||(/^(\d+[.)]|[①-⑩]|[ⅠⅡⅢⅣⅤ]|첫째|둘째|셋째|넷째|서론|결론|본론|적용)\s*\S{0,30}$/.test(t)&&t.length<40);
    if(isHead){push();cur={id:uid(),title:t.slice(0,40),hint:"",text:""}}else cur.text+=t+"\n\n"}
  push();s.blocks=blocks.length?blocks:[{id:uid(),title:"원고",hint:"",text:P.map(p=>p.t).join("\n")}];s.created=s.updated=Date.now();return s}
function openImport(){css();
  modal("예전 원고 불러오기",`<p class="small" style="line-height:1.7">워드(.docx), 한글(.hwpx), 글자 파일(.txt)로 써 둔 지난 원고를 렉시오 설교로 가져옵니다. 여러 파일을 한꺼번에 고를 수 있습니다.</p>
   <ul class="mgNote" style="padding-left:18px"><li>첫 줄이 짧으면 제목으로, ‘1.’ ‘첫째’ ‘서론’처럼 시작하는 짧은 줄이나 워드의 제목 스타일은 단락(블록) 이름으로 나눕니다.</li>
   <li>예전 한글 파일(.hwp)은 바로 읽지 못합니다. 한글에서 <b>다른 이름으로 저장 › HWPX</b>로 저장한 뒤 불러오세요.</li><li>원본 파일은 바뀌지 않습니다.</li></ul>
   <input type="file" id="mgFiles" multiple accept=".docx,.hwpx,.txt,.md" style="margin-top:8px"><div id="mgImpRes" class="mgNote"></div>`,
   `<button class="btn ghost" data-close>닫기</button>`,()=>{
    $q("#mgFiles").onchange=async e=>{const files=[...e.target.files];const R=$q("#mgImpRes");let ok=0,bad=[];let last=null;
      for(const f of files){try{let P;const buf=await f.arrayBuffer();
          if(/\.docx$/i.test(f.name))P=await readDocx(buf);else if(/\.hwpx$/i.test(f.name))P=await readHwpx(buf);else if(/\.hwp$/i.test(f.name))throw new Error("예전 .hwp 형식");else P=new TextDecoder().decode(buf).replace(/^\ufeff/,"").split(/\r?\n/).map(t=>({t,h:false}));
          const s=toSermon(f.name,P);const keep=SER;SER=s;saveLocal();SER=keep;last=s;ok++}catch(err){bad.push(f.name+" ("+(err.message||"읽지 못함")+")")}}
      R.innerHTML=`<b>${ok}편</b>을 가져왔습니다.${bad.length?`<br>가져오지 못한 파일: ${bad.map(e_).join(", ")}`:""}${last?`<br><button class="btn sm primary" id="mgOpenLast" style="margin-top:6px">방금 가져온 설교 열기</button>`:""}`;
      const b=$q("#mgOpenLast");if(b)b.onclick=()=>{loadSermon(last.id);closeModal()}}})}

/* ================= 이번 주 설교 ================= */
function upcoming(){const t=today(),end=new Date(t);end.setDate(t.getDate()+7);
  return LIST.filter(m=>{if(!m.date)return false;const d=new Date(m.date+"T00:00:00");return d>=t&&d<=end}).sort((a,b)=>a.date.localeCompare(b.date)).map(m=>{
    const goal=Math.max(1,(m.minutes||30)*pace());const pc=Math.min(100,Math.round((m.chars||0)/goal*100));const d=new Date(m.date+"T00:00:00");const days=Math.round((d-t)/864e5);return {m,pc,days}})}
const dLab=n=>n===0?"오늘":n===1?"내일":n+"일 뒤";
function openWeek(){css();const U=upcoming();
  modal("이번 주 설교",U.length?U.map(({m,pc,days})=>`<div class="mgWk${pc<Math.max(0,100-days*15)?" late":""}" data-id="${m.id}"><div class="t"><b>${e_(m.title||"제목 없는 설교")}</b><span class="small muted">${e_(m.place||"")} · ${e_(m.date)} (${dLab(days)})</span></div>
    <div class="small muted">${e_(m.passage||"본문 미정")} · ${(m.chars||0).toLocaleString()}자 / 목표 ${m.minutes||30}분 약 ${((m.minutes||30)*pace()).toLocaleString()}자 · <b>${pc}%</b></div><div class="bar"><i style="width:${pc}%"></i></div></div>`).join("")
   +`<p class="mgNote">설교 정보의 ‘날짜’가 오늘부터 7일 안인 설교입니다. 주황 막대는 날짜에 비해 분량이 적은 설교입니다.</p>`
   :`<div class="empty">앞으로 7일 안에 날짜가 잡힌 설교가 없습니다.<br><span class="small">설교 정보에서 날짜를 정하면 여기에 모입니다.</span></div>`,
   `<button class="btn primary" data-close>닫기</button>`,()=>{document.querySelectorAll(".mgWk").forEach(r=>r.onclick=()=>{loadSermon(r.dataset.id);closeModal()})})}
function weekBanner(){if(ls.get("sw.wkDay","")===ymd(today()))return;const U=upcoming().filter(x=>x.pc<100);if(!U.length)return;css();
  const b=document.createElement("div");b.id="wkBanner";b.innerHTML=`<span>이번 주 준비할 설교 <b>${U.length}편</b> — ${U.slice(0,2).map(x=>`${e_(x.m.place||x.m.title||"설교")} ${x.pc}%`).join(", ")}${U.length>2?" …":""}</span><button class="btn sm" id="wkGo">보기</button><button class="x" title="오늘은 그만 보기">✕</button>`;
  document.body.appendChild(b);ls.set("sw.wkDay",ymd(today()));b.querySelector("#wkGo").onclick=()=>{b.remove();openWeek()};b.querySelector(".x").onclick=()=>b.remove();setTimeout(()=>b.remove(),12000)}

/* ================= 인쇄 틀 ================= */
const PRE={pulpit:{t:"강단용",d:"큰 글씨",o:{size:"18",lh:"2.3",memo:false,order:false,big:true,brk:false},lay:""},memo:{t:"메모 여백",d:"오른쪽 빈칸",o:{size:"13",lh:"1.9",memo:true,order:true,big:true},lay:""},
  bulletin:{t:"주보 요약",d:"작은 글씨 2단",o:{size:"11",lh:"1.6",memo:false,order:false,big:true,scores:false},lay:"l-2col"},pocket:{t:"수첩 크기",d:"A5",o:{size:"11",lh:"1.6",memo:false,order:true,big:true,scores:false},lay:"a5"}};
if(typeof openPrint==="function"){const o=openPrint;window.openPrint=function(){const r=o.apply(this,arguments);setTimeout(()=>{const box=$q(".prOpts");if(!box||$q(".prPre"))return;css();const cur=ls.get("sw.printLay","");
    const d=document.createElement("div");d.className="prPre";d.innerHTML=Object.entries(PRE).map(([k,p])=>`<button data-p="${k}" class="${ls.get("sw.printPre","")===k?"on":""}">${p.t}<small>${p.d}</small></button>`).join("");box.prepend(d);
    const map={size:"#prS",lh:"#prL"},chk={order:"#prO",big:"#prB",memo:"#prM",brk:"#prK",scores:"#prSc"};
    d.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{const p=PRE[b.dataset.p];for(const[k,v]of Object.entries(p.o)){if(map[k]&&$q(map[k]))$q(map[k]).value=v;if(chk[k]&&$q(chk[k])){$q(chk[k]).checked=v;$q(chk[k]).dispatchEvent(new Event("change"))}}
      ls.set("sw.printPre",b.dataset.p);ls.set("sw.printLay",p.lay);d.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))});
    box.querySelectorAll("select,input").forEach(x=>x.addEventListener("change",e=>{if(e.isTrusted){ls.set("sw.printPre","");ls.set("sw.printLay","");d.querySelectorAll("button").forEach(y=>y.classList.remove("on"))}}))},0);return r}}
if(typeof doPrint==="function"){const o=doPrint;window.doPrint=async function(){const lay=ls.get("sw.printLay","");const A0=$q("#printArea");const pg=document.createElement("style");
  if(lay==="a5")pg.textContent="@page{size:A5;margin:12mm}";document.head.appendChild(pg);
  const r=await o.apply(this,arguments);const A=$q("#printArea");if(A&&lay==="l-2col")A.classList.add("l-2col");
  const done=()=>{pg.remove();removeEventListener("afterprint",done)};addEventListener("afterprint",done);setTimeout(done,60000);return r}}

/* ================= 두 설교 나란히 ================= */
function openSide(id){css();const others=LIST.filter(m=>m.id!==SER.id);if(!others.length)return toast("나란히 볼 다른 설교가 없습니다");
  const same=SER.passage&&others.find(m=>m.passage&&SER.passage.label&&m.passage===SER.passage.label);const pick=id||(same||others[0]).id;
  const w=LXT.fwin("sbsWin","나란히 보기",`<div style="display:flex;flex-direction:column;height:100%"><div class="sbsTop"><select class="sel" id="sbsSel">${others.map(m=>`<option value="${m.id}" ${m.id===pick?"selected":""}>${e_((m.date||"")+" · "+(m.title||"제목 없는 설교")+(m.passage?" ("+m.passage+")":""))}</option>`).join("")}</select><button class="btn sm" id="sbsOpen">이 설교 열기</button></div><div class="sbsBody" id="sbsB"></div></div>`);
  if(!ls.get("sw.fwin.sbsWin",null)){w.style.width=Math.min(460,innerWidth-16)+"px";w.style.height=Math.min(innerHeight-100,760)+"px"}
  const show=()=>{const s=S_($q("#sbsSel").value);const B=$q("#sbsB");if(!s){B.innerHTML="";return}
    B.innerHTML=`<h2 style="margin:0 0 4px;font-size:18px">${e_(s.title||"제목 없는 설교")}</h2><div class="small muted">${e_([s.passage&&s.passage.label,s.date,s.place].filter(Boolean).join(" · "))}</div>${s.bigIdea?`<p style="margin-top:8px;color:var(--ink2)"><b>중심 메시지</b> ${e_(s.bigIdea)}</p>`:""}`+
      (s.blocks||[]).map(b=>`<h3>${e_(b.title||"")}</h3>${String(b.text||"").split(/\n{2,}/).filter(x=>x.trim()).map(x=>`<p>${e_(x)}</p>`).join("")}`).join("")};
  $q("#sbsSel").onchange=show;$q("#sbsOpen").onclick=()=>{const id=$q("#sbsSel").value;w.remove();loadSermon(id)};show()}

/* ================= 설정 옮기기 ================= */
const SKIP=/^sw\.(s\.|list$|cur$|view$|fwin\.|seenVer$|tour$|bakBarDay$|wkDay$|wordAt|trPref$)/;
function settingsObj(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("sw.")&&!SKIP.test(k)&&!/key|token|secret/i.test(k))o[k]=localStorage.getItem(k)}return o}
function openSettingsMove(){css();const o=settingsObj();
  modal("설정 옮기기",`<p class="small" style="line-height:1.75">글꼴·색·화면 배치, 나의 구조·나의 설교 종류, 예배 순서 틀, 약어, 교독문, 인쇄 설정처럼 <b>설정만</b> 파일 하나로 내보내 새 기기나 다른 목사님께 넘깁니다. 설교 원고와 성경 자료는 들어가지 않습니다.</p>
   <p class="mgNote">AI 키 같은 개인 열쇠는 빼고 내보냅니다. 지금 설정 항목: ${Object.keys(o).length}개</p>`,
   `<button class="btn" id="stIn">설정 파일 불러오기</button><span style="flex:1"></span><button class="btn primary" id="stOut">설정 내보내기</button><input type="file" id="stFile" accept=".json" hidden>`,()=>{
    $q("#stOut").onclick=()=>{const blob=new Blob([JSON.stringify({lexio:"settings",v:1,at:new Date().toISOString(),data:settingsObj()},null,1)],{type:"application/json"});download("렉시오_설정_"+ymd(new Date())+".json",blob,"application/json")};
    $q("#stIn").onclick=()=>$q("#stFile").click();
    $q("#stFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(j.lexio!=="settings"||!j.data)throw 0;let n=0;for(const[k,v]of Object.entries(j.data)){if(k.startsWith("sw.")&&!SKIP.test(k)){localStorage.setItem(k,v);n++}}
        closeModal();toast(`설정 ${n}개를 불러왔습니다 — 화면을 다시 엽니다`,2000);setTimeout(()=>location.reload(),1600)}catch(_){toast("렉시오 설정 파일이 아닙니다")}}})}

/* ================= 메뉴 ================= */
const ITEMS=[["mgWeek","◔","이번 주 설교",openWeek],["mgVer","↺","판 기록 (되돌리기)",openVersions],["mgSide","⫴","두 설교 나란히",()=>openSide()],["mgImpM","⇩","예전 원고 불러오기",openImport],["mgSet","⚙","설정 옮기기",openSettingsMove]];
function addMenu(){const m=$q("#moreMenu");if(!m||$q("#mgWeek"))return;const ref=$q("#bExport")||m.firstChild;
  const lab=document.createElement("div");lab.className="miLab";lab.textContent="원고 관리";lab.style.cssText="font-size:11px;font-weight:700;color:var(--ink3);padding:6px 12px 2px";m.insertBefore(lab,ref);
  ITEMS.forEach(([id,ic,lb,fn])=>{const b=document.createElement("button");b.className="mi";b.id=id;b.innerHTML=`<span class="mic">${ic}</span>${lb}`;b.onclick=()=>{m.hidden=true;fn()};m.insertBefore(b,ref)});
  const sp=document.createElement("div");sp.className="miSep";m.insertBefore(sp,ref)}
function labels(){const m=$q("#moreMenu");if(!m)return;const mk=(t,before)=>{if(!before||before.previousElementSibling&&before.previousElementSibling.dataset.lab===t)return;const l=document.createElement("div");l.className="miLab";l.dataset.lab=t;l.textContent=t;l.style.cssText="font-size:11px;font-weight:700;color:var(--ink3);padding:6px 12px 2px";m.insertBefore(l,before)};
  mk("파일·설정",$q("#bExport"));const tc=$q("#tCmd");if(tc){const sep=tc.previousElementSibling;mk("연구 도구",tc);if(sep&&sep.classList.contains("miSep")){}}
  if(!$q("#mgMenuCss")){const st=document.createElement("style");st.id="mgMenuCss";st.textContent=".moreMenu{max-height:calc(100vh - 120px);max-height:calc(100dvh - 120px);overflow-y:auto;overscroll-behavior:contain}";document.head.appendChild(st)}}
function bindList(){const b=$q("#bList");if(b)b.onclick=openList2;window.openList=openList2}
function boot(){if(typeof LIST==="undefined"||!$q("#moreMenu")||!SER){setTimeout(boot,300);return}bindList();addMenu();setTimeout(()=>{bindList();labels();weekBanner()},2500);setTimeout(labels,6000)}
boot();
window.LXMG={openList:openList2,openVersions,openWeek,openSide,openImport,openSettingsMove,hwpxBlob,diffHTML,toSermon};
})();
