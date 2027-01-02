/* 렉시오 도구 모음 (1.5.0)
   ⌘K 명령 창 · 장절 바로 가기 · 처음 안내 · 원고 보관 안전장치(자동 백업 폴더)
   예화 창고 · 설교 이력/같은 본문 알림 · 사랑방 나눔지 · 강단 타이머 · 폰 리모컨
   자막·주보 내보내기 · 장절 연구 노트 · 원어 단어장 · 설교 뒤 기록
   index.html 다음에 불러옵니다. */
(function(){
"use strict";
const $q=s=>document.querySelector(s);
const allSermons=()=>LIST.map(m=>{const s=ls.get("sw.s."+m.id,null);return s}).filter(Boolean);
const fmtDate=d=>{if(!d)return"";const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d);return m?`${m[1]}.${+m[2]}.${+m[3]}`:d};
const plainOf=t=>expandAbbr(t||"").replace(/[〔〕⟦⟧⦃⦄《》⸨⸩⟪⟫⟬⟭]/g,"").replace(WORK_RE,"");
const cut=(t,n)=>{t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n-1)+"…":t};
const rangeHit=(p,b,c,v1,v2)=>p&&p.b===b&&p.c===c&&!(p.v2<v1||p.v1>v2);

/* ---------- ⋯ 메뉴에 도구 더하기 ---------- */
const MENU=[
  ["tCmd","⌘","명령 찾기  ⌘K",()=>openCmd()],
  ["tMap","⌖","성경 지도 (이 장의 지명)",()=>window.LXMAP&&LXMAP.chapterMap()],
  ["tIllus","❝","예화 창고",()=>openIllus()],
  ["tHist","◷","설교 이력",()=>openHistory()],
  ["tShare","▤","사랑방 나눔지",()=>openShare()],
  ["tSlide","▭","자막·주보 내보내기",()=>openSlides()],
  ["tAfter","✓","설교 뒤 기록",()=>openAfter()],
  ["tDict","Ⓓ","성경 사전 (이스턴)",()=>openDict()],
  ["tVocab","α","원어 단어장",()=>openVocab()],
  ["tVnote","✎","장절 연구 노트",()=>openVnotes()],
  ["tHs","♫","새찬송가 악보 넣기",()=>openHsImport()],
  ["tAuto","⟳","자동 백업 폴더",()=>openAutoBak()],
  ["tTour","?","처음 안내",()=>openTour(true)]];
function addMenu(){const m=$q("#moreMenu");if(!m||$q("#tCmd"))return;const ref=$q("#bNews");
  const sep=document.createElement("div");sep.className="miSep";m.insertBefore(sep,ref);
  MENU.forEach(([id,ic,lb,fn])=>{const b=document.createElement("button");b.className="mi";b.id=id;b.innerHTML=`<span class="mic">${ic}</span>${lb}`;b.onclick=()=>{m.hidden=true;fn()};m.insertBefore(b,ref)});
  const sep2=document.createElement("div");sep2.className="miSep";m.insertBefore(sep2,ref)}

/* ---------- 장절 바로 가기 ---------- */
function parseRefAny(t){t=String(t||"").trim().replace(/\s+/g," ");
  const r=/^([1-3]?\s?[가-힣]+)\s*(\d{1,3})\s*(?:[:：.]|장\s*)?\s*(\d{1,3})?(?:\s*[-~]\s*(\d{1,3}))?\s*절?$/.exec(t);if(!r)return null;
  const name=r[1].replace(/\s/g,"");const b=BOOKMAP[name];if(!b)return null;const c=+r[2];if(c<1||c>BOOKS[b-1][2])return null;
  const v1=r[3]?+r[3]:0,v2=r[4]?+r[4]:v1;return{b,c,v1,v2:Math.max(v1,v2)}}
function jumpTo(R){ST.book=R.b;ST.ch=R.c;ST.sel=R.v1?{a:R.v1,b:R.v2||R.v1}:null;saveView();try{if(innerWidth<=900)showRight(false)}catch(e){}renderLeft();
  if(R.v1)setTimeout(()=>{const el=document.querySelector(`#left [data-v="${R.v1}"]`);el&&el.scrollIntoView({block:"center",behavior:"smooth"});try{markSel();renderSelbar()}catch(e){}},60);
  toast(ref(R.b,R.c,R.v1||1,R.v2||R.v1||1).replace(/:1$/,"장")+"으로 갑니다",1200)}

/* ---------- ⌘K 명령 창 ---------- */
function cmdList(){const L=[
  ["설교 목록","sermon list",()=>$q("#bList")&&$q("#bList").click()],
  ["새 설교","new",()=>{try{newSermon()}catch(e){}}],
  ["설교 원고 보기 (강단)","pulpit",()=>openPulpit()],
  ["마인드맵","mind map",()=>openMindMap()],
  ["인쇄","print",()=>openPrint()],
  ["내보내기 · 백업","export backup",()=>$q("#bExport")&&$q("#bExport").click()],
  ["지금 백업하기","backup",()=>fullBackup()],
  ["설정","settings",()=>$q("#bSet")&&$q("#bSet").click()],
  ["화면 배치","layout",()=>openLayoutPop()],
  ["자료실","library",()=>$q("#bLib")&&$q("#bLib").click()],
  ["연구 메모 열기","memo",()=>toggleNotes(true)],
  ["기호 패널 열기","symbols",()=>toggleSym&&toggleSym(true)],
  ...MENU.filter(m=>m[0]!=="tCmd").map(m=>[m[2],"",m[3]]),
  ["새로워진 점","news",()=>showNews(true)],...(window.LXCMDS?window.LXCMDS():[])];
  return L.map(([n,k,f])=>({n,k,f,g:"기능"}))}
let CMD=null;
function openCmd(){
  if(CMD){CMD.remove();CMD=null}
  const el=document.createElement("div");el.className="cmdScrim";el.innerHTML=`<div class="cmdBox"><input id="cmdQ" placeholder="기능 이름, 설교 제목, 또는 ‘요3:16’ 같은 장절" autocomplete="off"><div class="cmdList" id="cmdL"></div><div class="cmdFoot"><span>↑↓ 고르기 · Enter 실행 · Esc 닫기</span><span>⌘K</span></div></div>`;
  document.body.appendChild(el);CMD=el;const inp=$q("#cmdQ"),L=$q("#cmdL");let items=[],cur=0;
  const close=()=>{el.remove();CMD=null};el.onclick=e=>{if(e.target===el)close()};
  const draw=()=>{const q=inp.value.trim(),qc=/^[ㄱ-ㅎ\s]+$/.test(q)?q.replace(/\s/g,""):"";items=[];
    const R=parseRefAny(q);if(R)items.push({g:"장절",n:`${BOOKS[R.b-1][0]} ${R.c}장${R.v1?" "+R.v1+(R.v2>R.v1?"-"+R.v2:"")+"절":""}로 가기`,f:()=>jumpTo(R)});
    const m=x=>!q||x.toLowerCase().includes(q.toLowerCase())||(qc&&chosung(x.replace(/\s/g,"")).includes(qc));
    cmdList().forEach(c=>{if(m(c.n)||(q&&c.k.includes(q.toLowerCase())))items.push(c)});
    if(q)LIST.filter(s=>m((s.title||"")+" "+(s.passage||""))).slice(0,8).forEach(s=>items.push({g:"설교",n:`${s.title||"제목 없는 설교"}`,d:`${s.passage||""} · ${fmtDate(s.date)} ${s.place||""}`,f:()=>loadSermon(s.id)}));
    cur=Math.min(cur,Math.max(0,items.length-1));
    L.innerHTML=items.length?items.map((it,i)=>`<div class="cmdIt ${i===cur?"on":""}" data-i="${i}"><span class="cg">${it.g}</span><span class="cn">${esc(it.n)}</span>${it.d?`<span class="cd">${esc(it.d)}</span>`:""}</div>`).join(""):`<div class="cmdEmpty">찾는 것이 없습니다</div>`;
    L.querySelectorAll(".cmdIt").forEach(d=>{d.onmousemove=()=>{if(cur!==+d.dataset.i){cur=+d.dataset.i;L.querySelectorAll(".cmdIt").forEach(x=>x.classList.toggle("on",x===d))}};d.onclick=()=>run(+d.dataset.i)})};
  const run=i=>{const it=items[i];if(!it)return;close();setTimeout(()=>it.f(),10)};
  inp.oninput=()=>{cur=0;draw()};
  inp.onkeydown=e=>{if(e.key==="ArrowDown"){e.preventDefault();cur=Math.min(items.length-1,cur+1);draw();scrollCur()}else if(e.key==="ArrowUp"){e.preventDefault();cur=Math.max(0,cur-1);draw();scrollCur()}else if(e.key==="Enter"){e.preventDefault();run(cur)}else if(e.key==="Escape"){e.preventDefault();close()}};
  const scrollCur=()=>{const o=L.querySelector(".cmdIt.on");o&&o.scrollIntoView({block:"nearest"})};
  draw();setTimeout(()=>inp.focus(),10);
}
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&!e.altKey&&(e.key==="k"||e.key==="K")){e.preventDefault();if(CMD){CMD.remove();CMD=null}else if(!document.querySelector(".pulpit"))openCmd()}});

/* ---------- 처음 안내 ---------- */
function openTour(force){
  if(!force&&ls.get("sw.tour",0))return;ls.set("sw.tour",1);
  const steps=[["1","본문 고르기","왼쪽 성경에서 구절을 누르고 ‘설교 본문으로’를 누르세요. 단어를 누르면 원어 뜻과 같은 원어가 쓰인 구절이 아래에 나옵니다."],
    ["2","종류와 구조 고르기","주일·새벽·심방 같은 설교 종류와 대지 구조를 고르면 원고 칸(블록)이 준비됩니다. 내 구조를 만들어 둘 수도 있습니다."],
    ["3","쓰고, 보고, 전하기","원고를 쓰면서 / 를 치면 약어·기호·성경 구절을 넣을 수 있습니다. 다 쓰면 ‘설교 원고 보기’로 강단에서 보고, 마인드맵·나눔지·자막으로도 냅니다."]];
  let i=0;const draw=()=>{const [n,t,d]=steps[i];$q("#tourB").innerHTML=`<div class="tourDots">${steps.map((s,j)=>`<i class="${j===i?"on":""}"></i>`).join("")}</div><div class="tourN">${n}</div><h3>${t}</h3><p>${d}</p>`;
    $q("#tourPrev").style.visibility=i?"visible":"hidden";$q("#tourNext").textContent=i<steps.length-1?"다음":"시작하기"};
  modal("렉시오 처음 쓰기",`<div class="tourBody" id="tourB"></div><p class="small muted" style="text-align:center;margin-top:10px">언제든 ⋯ 메뉴 › 처음 안내, 또는 ⌘K로 다시 볼 수 있습니다</p>`,
   `<button class="btn ghost" id="tourPrev">이전</button><span style="flex:1"></span><button class="btn primary" id="tourNext">다음</button>`,()=>{
    $q("#tourPrev").onclick=()=>{i=Math.max(0,i-1);draw()};$q("#tourNext").onclick=()=>{if(i<steps.length-1){i++;draw()}else closeModal()};draw()});
}

/* ---------- 원고 보관 안전장치 ---------- */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
function daysSinceBackup(){let last=0;try{last=+localStorage.getItem("sw.lastBackup")||0}catch(e){}const auto=ls.get("sw.autoBakAt",0);last=Math.max(last,auto);return last?Math.floor((Date.now()-last)/864e5):null}
function backupBanner(){
  if($q("#bakBar"))return;const has=LIST.some(m=>(m.chars||0)>200);if(!has)return;const d=daysSinceBackup();if(d!==null&&d<7)return;
  const today=new Date().toISOString().slice(0,10);if(ls.get("sw.bakBarDay","")===today)return;
  const el=document.createElement("div");el.id="bakBar";el.className="bakBar";
  el.innerHTML=`<span>${d===null?"원고를 아직 한 번도 백업하지 않았습니다.":`마지막 백업 후 ${d}일이 지났습니다.`} 원고는 이 기기의 브라우저 안에만 있습니다.</span><button class="btn sm primary" id="bbNow">지금 백업</button><button class="btn sm ghost" id="bbAuto">자동 백업 폴더</button><button class="iconbtn" id="bbX" title="오늘은 그만">✕</button>`;
  document.body.appendChild(el);$q("#bbNow").onclick=()=>{fullBackup();el.remove()};$q("#bbAuto").onclick=()=>{el.remove();openAutoBak()};$q("#bbX").onclick=()=>{ls.set("sw.bakBarDay",today);el.remove()}}
const AB_KEY="__autoBakDir";let AB_DIR=null,AB_T=null;
async function abBlob(){const sermons=allSermons();const settings={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("sw.")&&!BAK_SKIP.test(k))settings[k]=localStorage.getItem(k)}}catch(e){}
  const enc=new TextEncoder();const manifest={app:"lexio",format:2,version:LX_VERSION,created:Date.now(),sermons:sermons.length,files:[],settings,auto:true};
  return makeZip([{name:"manifest.json",bytes:enc.encode(JSON.stringify(manifest))},{name:"sermons.json",bytes:enc.encode(JSON.stringify(sermons))}])}
async function abWrite(){if(!AB_DIR)return false;try{if((await AB_DIR.queryPermission({mode:"readwrite"}))!=="granted")return false;
  const blob=await abBlob();const name="렉시오_자동백업_"+new Date().toISOString().slice(0,10)+".zip";const fh=await AB_DIR.getFileHandle(name,{create:true});const w=await fh.createWritable();await w.write(blob);await w.close();
  ls.set("sw.autoBakAt",Date.now());ls.set("sw.autoBakSig",LIST.reduce((a,m)=>Math.max(a,m.updated||0),0));return true}catch(e){return false}}
async function abLoad(){if(!("showDirectoryPicker" in window))return;try{const r=await IDB.get(AB_KEY);if(r&&r.handle)AB_DIR=r.handle}catch(e){}
  if(AB_DIR)AB_T=setInterval(async()=>{const sig=LIST.reduce((a,m)=>Math.max(a,m.updated||0),0);if(sig>ls.get("sw.autoBakSig",0))await abWrite()},5*60*1000)}
async function openAutoBak(){
  const can="showDirectoryPicker" in window;let perm="";if(AB_DIR){try{perm=await AB_DIR.queryPermission({mode:"readwrite"})}catch(e){}}
  const at=ls.get("sw.autoBakAt",0);
  modal("자동 백업 폴더",`<p>폴더를 한 번 정해 두면, 원고가 바뀔 때마다 5분 안에 <b>그날의 백업 파일</b>(렉시오_자동백업_날짜.zip)이 그 폴더에 저절로 저장됩니다.</p>
   <p class="small muted">맥의 <b>Google Drive</b>나 <b>iCloud Drive</b> 폴더를 고르면 구글 드라이브·아이클라우드에도 함께 보관됩니다. 자동 백업에는 원고와 설정이 들어가고, 성경 파일은 ‘지금 백업’으로 따로 받으세요.</p>
   ${can?`<div class="abBox"><div><b>${AB_DIR?esc(AB_DIR.name):"아직 정하지 않음"}</b><div class="small muted">${AB_DIR?(perm==="granted"?(at?"마지막 자동 백업: "+new Date(at).toLocaleString("ko-KR"):"켜져 있습니다"):"이 창을 열 때마다 한 번 ‘다시 켜기’가 필요합니다 (브라우저 보안)"):"크롬·엣지에서 쓸 수 있습니다"}</div></div>
     <span style="flex:1"></span>${AB_DIR&&perm!=="granted"?`<button class="btn sm primary" id="abOn">다시 켜기</button>`:""}<button class="btn sm ${AB_DIR?"ghost":"primary"}" id="abPick">${AB_DIR?"폴더 바꾸기":"폴더 고르기"}</button>${AB_DIR?`<button class="btn sm ghost" id="abOff">끄기</button>`:""}</div>`
   :`<div class="abBox"><div><b>이 브라우저(사파리 등)는 폴더 자동 저장을 지원하지 않습니다.</b><div class="small muted">크롬이나 엣지에서 렉시오를 열면 쓸 수 있습니다. 대신 7일마다 백업 알림을 띄웁니다.</div></div></div>`}`,
   `<button class="btn ghost" id="abNow">지금 백업 (전체)</button><button class="btn primary" data-close>닫기</button>`,()=>{
    $q("#abNow").onclick=()=>fullBackup();
    const pick=$q("#abPick");pick&&(pick.onclick=async()=>{try{const d=await window.showDirectoryPicker({mode:"readwrite",id:"lexio-backup"});AB_DIR=d;await IDB.put({name:AB_KEY,handle:d});
      if(await abWrite()){toast("자동 백업을 켰고, 첫 백업을 저장했습니다");if(!AB_T)abLoad()}closeModal();setTimeout(openAutoBak,200)}catch(e){}});
    const on=$q("#abOn");on&&(on.onclick=async()=>{try{if((await AB_DIR.requestPermission({mode:"readwrite"}))==="granted"){await abWrite();toast("자동 백업을 다시 켰습니다")}}catch(e){}closeModal();setTimeout(openAutoBak,200)});
    const off=$q("#abOff");off&&(off.onclick=async()=>{AB_DIR=null;clearInterval(AB_T);AB_T=null;try{await IDB.put({name:AB_KEY,handle:null})}catch(e){}closeModal();toast("자동 백업을 껐습니다")})});
}

/* ---------- 예화 창고 ---------- */
function illusAll(){const out=[];const seen=new Map();
  allSermons().forEach(s=>{(s.blocks||[]).forEach(b=>{const re=/⦃([^⦃⦄]+)⦄/g;let m;while((m=re.exec(b.text||""))){const t=plainOf(m[1]).trim();if(t.length<2)continue;const k=t.replace(/\s/g,"").slice(0,40);
    const use={sid:s.id,title:s.title||"제목 없는 설교",date:s.date,place:s.place,block:b.title};if(seen.has(k))seen.get(k).uses.push(use);else{const it={t,uses:[use]};seen.set(k,it);out.push(it)}}})});
  (ls.get("sw.illus",[])||[]).forEach(x=>{const k=x.t.replace(/\s/g,"").slice(0,40);if(seen.has(k)){seen.get(k).mine=x.id;seen.get(k).tag=x.tag}else{const it={t:x.t,uses:[],mine:x.id,tag:x.tag};seen.set(k,it);out.push(it)}});
  out.forEach(it=>it.uses.sort((a,b)=>(b.date||"").localeCompare(a.date||"")));return out}
function openIllus(){
  let q="",only="";const draw=()=>{const A=illusAll().filter(it=>(!q||(it.t+" "+(it.tag||"")+" "+it.uses.map(u=>u.title).join(" ")).includes(q))&&(!only||(only==="unused"?!it.uses.length:it.uses.some(u=>u.place===only))));
    A.sort((a,b)=>((b.uses[0]||{}).date||"9").localeCompare((a.uses[0]||{}).date||"9"));
    $q("#ilL").innerHTML=A.length?A.map((it,i)=>{const u=it.uses[0];const here=SER&&it.uses.some(x=>x.sid===SER.id);const samePlace=SER&&SER.place&&it.uses.some(x=>x.place===SER.place&&x.sid!==SER.id);
      return `<div class="ilIt"><div class="ilT">${esc(cut(it.t,180))}</div><div class="ilM">${it.uses.length?it.uses.slice(0,3).map(x=>`<span class="ilU" data-open="${x.sid}">${esc(fmtDate(x.date))} ${esc(x.place||"")} · ${esc(cut(x.title,18))}</span>`).join("")+(it.uses.length>3?`<span class="small muted">외 ${it.uses.length-3}번</span>`:""):`<span class="ilNew">아직 쓰지 않음</span>`}
       ${samePlace?`<span class="ilWarn">이 예배(${esc(SER.place)})에서 이미 씀</span>`:""}${here?`<span class="ilHere">이 설교에 있음</span>`:""}<span class="sp"></span>${it.mine?`<button class="linkbtn" data-del="${it.mine}">지우기</button>`:""}<button class="btn sm" data-ins="${i}">원고에 넣기</button></div></div>`}).join(""):`<div class="empty" style="padding:30px">예화가 없습니다. 원고에서 예화 부분을 ⦃ ⦄로 감싸면(기호 › 예화) 여기에 저절로 모입니다.</div>`;
    $q("#ilN").textContent=`예화 ${A.length}개`;
    $q("#ilL").querySelectorAll("[data-ins]").forEach(b=>b.onclick=()=>{const it=A[+b.dataset.ins];closeModal();insertText("⦃"+it.t+"⦄");toast("예화를 넣었습니다")});
    $q("#ilL").querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{closeModal();loadSermon(b.dataset.open)});
    $q("#ilL").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{ls.set("sw.illus",(ls.get("sw.illus",[])||[]).filter(x=>x.id!==b.dataset.del));draw()})};
  const places=[...new Set(LIST.map(m=>m.place).filter(Boolean))];
  modal("예화 창고",`<div class="ilBar"><input id="ilQ" placeholder="예화 찾기 (낱말, 설교 제목)"><select id="ilF"><option value="">모든 예배</option><option value="unused">아직 쓰지 않은 것</option>${places.map(p=>`<option>${esc(p)}</option>`).join("")}</select><span class="small muted" id="ilN"></span></div>
    <div class="ilList" id="ilL"></div>
    <details class="ilAdd"><summary>예화 직접 적어 두기</summary><textarea id="ilNew" rows="3" placeholder="나중에 쓸 예화나 이야기를 적어 두세요"></textarea><div style="display:flex;gap:8px;margin-top:6px"><input id="ilTag" placeholder="주제 (예: 기도, 감사)" style="flex:1"><button class="btn sm primary" id="ilSave">창고에 넣기</button></div></details>`,
   `<button class="btn primary" data-close>닫기</button>`,()=>{document.querySelector(".scrim .modal").classList.add("wideModal");
    $q("#ilQ").oninput=e=>{q=e.target.value.trim();draw()};$q("#ilF").onchange=e=>{only=e.target.value;draw()};
    $q("#ilSave").onclick=()=>{const t=$q("#ilNew").value.trim();if(!t)return;const a=ls.get("sw.illus",[])||[];a.unshift({id:uid(),t,tag:$q("#ilTag").value.trim(),at:Date.now()});ls.set("sw.illus",a);$q("#ilNew").value="";$q("#ilTag").value="";draw();toast("창고에 넣었습니다")};draw()});
}

/* ---------- 설교 이력 · 같은 본문 알림 ---------- */
function samePassage(p,exceptId){if(!p)return[];return allSermons().filter(s=>s.id!==exceptId&&s.passage&&rangeHit(s.passage,p.b,p.c,p.v1,p.v2)).sort((a,b)=>(b.date||"").localeCompare(a.date||""))}
function passageAlert(){if(!SER||!SER.passage)return;const L=samePassage(SER.passage,SER.id);if(!L.length)return;const s=L[0];
  const el=document.createElement("div");el.className="psAlert";el.innerHTML=`<span>이 본문은 <b>${esc(fmtDate(s.date))} ${esc(s.place||"")}</b>에서 ‘${esc(cut(s.title||"제목 없는 설교",20))}’로 설교했습니다${L.length>1?` (모두 ${L.length}번)`:""}.</span><button class="btn sm" id="psSee">지난 원고 보기</button><button class="iconbtn" id="psX">✕</button>`;
  const old=$q(".psAlert");old&&old.remove();document.body.appendChild(el);$q("#psSee").onclick=()=>{el.remove();openOld(s.id)};$q("#psX").onclick=()=>el.remove();setTimeout(()=>el.remove(),15000)}
function fwin(id,title,html){let w=$q("#"+id);if(w)w.remove();w=document.createElement("div");w.id=id;w.className="fwin";const P=ls.get("sw.fwin."+id,null);
  w.innerHTML=`<div class="fwh"><b>${esc(title)}</b><span style="flex:1"></span><button class="iconbtn" data-x title="닫기">✕</button></div><div class="fwb">${html}</div><div class="fwr"></div>`;document.body.appendChild(w);
  if(P){Object.assign(w.style,{left:P.l+"px",top:P.t+"px",width:P.w+"px",height:P.h+"px"})}
  const save=()=>{const r=w.getBoundingClientRect();ls.set("sw.fwin."+id,{l:r.left,t:r.top,w:r.width,h:r.height})};
  const fit=()=>{const r=w.getBoundingClientRect();const W=Math.min(r.width,innerWidth-16),H=Math.min(r.height,innerHeight-24);w.style.width=W+"px";w.style.height=H+"px";const L=Math.max(8,Math.min(r.left,innerWidth-W-8)),T=Math.max(8,Math.min(r.top,innerHeight-H-8));w.style.left=L+"px";w.style.top=T+"px"};requestAnimationFrame(fit);addEventListener("resize",()=>{if(document.body.contains(w))fit()});
  w.querySelector("[data-x]").onclick=()=>w.remove();
  const drag=(h,fn)=>h.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;e.preventDefault();const r=w.getBoundingClientRect(),x0=e.clientX,y0=e.clientY;const mv=ev=>fn(r,ev.clientX-x0,ev.clientY-y0);const up=()=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up);save()};addEventListener("pointermove",mv);addEventListener("pointerup",up)});
  drag(w.querySelector(".fwh"),(r,dx,dy)=>{w.style.left=Math.max(0,Math.min(innerWidth-80,r.left+dx))+"px";w.style.top=Math.max(0,Math.min(innerHeight-40,r.top+dy))+"px"});
  drag(w.querySelector(".fwr"),(r,dx,dy)=>{w.style.width=Math.max(280,r.width+dx)+"px";w.style.height=Math.max(200,r.height+dy)+"px"});return w}
function openOld(id){const s=ls.get("sw.s."+id,null);if(!s)return;
  fwin("oldWin",`${fmtDate(s.date)} ${s.place||""} · ${s.title||"제목 없는 설교"}`,`<div class="oldMeta">${esc(s.passage?s.passage.label:"")}${s.bigIdea?` · ${esc(s.bigIdea)}`:""}</div>${(s.blocks||[]).map(b=>`<h4>${esc(b.title||"")}</h4><div class="oldT">${cmClean(esc(expandAbbr(b.text||"")))}</div>`).join("")}<div style="margin-top:14px"><button class="btn sm" id="oldOpen">이 설교 열기</button></div>`);
  $q("#oldOpen").onclick=()=>{$q("#oldWin").remove();loadSermon(id)}}
function openHistory(){
  const A=allSermons().filter(s=>s.title||(s.blocks||[]).some(b=>(b.text||"").trim()));const years=[...new Set(A.map(s=>(s.date||"").slice(0,4)).filter(Boolean))].sort().reverse();let Y=years[0]||String(new Date().getFullYear()),P="";
  const draw=()=>{const L=A.filter(s=>(s.date||"").startsWith(Y)&&(!P||s.place===P)).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    const cnt={};L.forEach(s=>{if(s.passage)cnt[s.passage.b]=(cnt[s.passage.b]||0)+1});const mx=Math.max(1,...Object.values(cnt));
    const byPlace={};L.forEach(s=>{const k=s.place||"정하지 않음";byPlace[k]=(byPlace[k]||0)+1});
    $q("#hiB").innerHTML=`<div class="hiSum">${Object.entries(byPlace).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span class="hiChip"><b>${v}</b> ${esc(k)}</span>`).join("")||`<span class="small muted">이 해에 쓴 설교가 없습니다</span>`}</div>
      <div class="hiLab">성경 66권 — 진할수록 많이 설교함</div>
      <div class="hiBooks">${BOOKS.map((b,i)=>{const n=cnt[i+1]||0;return `<div class="hiBk ${i===39?"nt":""}" title="${b[0]} ${n}번" style="--a:${n?0.18+0.82*n/mx:0};${n&&n/mx>0.45?"color:#fff":""}"><span>${b[1]}</span>${n?`<i>${n}</i>`:""}</div>`}).join("")}</div>
      <div class="hiLab">설교 ${L.length}편</div>
      <div class="hiList">${L.map(s=>`<div class="hiRow" data-id="${s.id}"><span class="d">${esc(fmtDate(s.date))}</span><span class="p">${esc(s.place||"")}</span><span class="t">${esc(s.title||"제목 없는 설교")}</span><span class="r">${esc(s.passage?s.passage.label:"본문 미정")}</span><span class="m">${s.after&&s.after.dur?s.after.dur+"분":""}</span></div>`).join("")}</div>`;
    $q("#hiB").querySelectorAll(".hiRow").forEach(r=>r.onclick=()=>{closeModal();openOld(r.dataset.id)})};
  const places=[...new Set(A.map(s=>s.place).filter(Boolean))];
  modal("설교 이력",`<div class="ilBar"><div class="seg sm" id="hiY">${(years.length?years:[Y]).map(y=>`<button data-y="${y}">${y}년</button>`).join("")}</div><select id="hiP"><option value="">모든 예배</option>${places.map(p=>`<option>${esc(p)}</option>`).join("")}</select></div><div id="hiB"></div>`,
   `<button class="btn primary" data-close>닫기</button>`,()=>{document.querySelector(".scrim .modal").classList.add("wideModal");
    const sy=()=>document.querySelectorAll("#hiY button").forEach(b=>b.classList.toggle("on",b.dataset.y===Y));document.querySelectorAll("#hiY button").forEach(b=>b.onclick=()=>{Y=b.dataset.y;sy();draw()});sy();
    $q("#hiP").onchange=e=>{P=e.target.value;draw()};draw()});
}

/* ---------- 사랑방 나눔지 ---------- */
function shareData(){const s=SER;const core=[];(s.blocks||[]).forEach(b=>{const re=/⟦([^⟦⟧]+)⟧/g;let m;while((m=re.exec(b.text||"")))core.push(plainOf(m[1]).trim())});
  const pts=(s.blocks||[]).map(b=>b.title||"").filter(t=>t&&!/^(서론|결론|기도|광고|도입|마무리)/.test(t));
  const pv=s.passage?(s.passage.text&&s.passage.text.length?s.passage.text:passageText(s.passage).map((t,i)=>[s.passage.v1+i,t])):[];
  return{title:s.title||"",ref:s.passage?s.passage.label:"",verses:pv,big:s.bigIdea||core[0]||"",core:core.slice(0,3),pts}}
function defQs(d){return[`오늘 본문(${d.ref||"본문"})에서 마음에 남는 단어나 구절은 무엇인가요?`,d.pts[0]?`‘${cut(d.pts[0],28)}’ — 이 말씀이 내 삶의 어떤 부분을 비추나요?`:"오늘 말씀에서 하나님은 어떤 분으로 보이시나요?",`“${cut(d.big||"오늘의 중심 메시지",40)}” — 이번 주에 이 말씀대로 살 작은 한 가지를 나눠 봅시다.`,"서로를 위해 기도할 제목을 나누고 함께 기도합시다."]}
function openShare(){
  if(!SER||!SER.blocks.length)return toast("원고를 먼저 써 주세요");const d=shareData();const saved=SER.share||{};let qs=saved.qs||defQs(d);let title=saved.title||"사랑방 나눔";
  const prev=()=>{$q("#shP").innerHTML=shareHTML(d,qs,title)};
  modal("사랑방 나눔지",`<div class="shWrap"><div class="shEd"><label class="mmsL">머리글<input id="shTi" value="${esc(title)}"></label><div class="mmsL">나눔 질문 <span class="small muted">· 고쳐 쓸 수 있습니다</span></div><div id="shQs"></div>
     <div style="display:flex;gap:6px;margin-top:6px"><button class="btn sm ghost" id="shAdd">+ 질문</button><button class="btn sm ghost" id="shDef">처음 질문으로</button>${CAP.ai?`<button class="btn sm gold" id="shAi">AI로 질문 만들기</button>`:""}</div></div>
     <div class="shPrevWrap"><div class="shPaper" id="shP"></div></div></div>`,
   `<button class="btn ghost" id="shCopy">글로 복사 (카톡)</button><button class="btn ghost" id="shJpg">그림(JPG) 저장</button><button class="btn ghost" id="shPrint">인쇄</button><button class="btn primary" data-close>닫기</button>`,()=>{
    document.querySelector(".scrim .modal").classList.add("wideModal");
    const save=()=>{SER.share={qs,title};touch()};
    const qd=()=>{$q("#shQs").innerHTML=qs.map((x,i)=>`<div class="shQ"><span>${i+1}</span><textarea data-i="${i}" rows="2">${esc(x)}</textarea><button class="mmX" data-x="${i}">✕</button></div>`).join("");
      $q("#shQs").querySelectorAll("textarea").forEach(t=>t.oninput=()=>{qs[+t.dataset.i]=t.value;save();prev()});$q("#shQs").querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{qs.splice(+b.dataset.x,1);save();qd();prev()})};
    $q("#shTi").oninput=e=>{title=e.target.value;save();prev()};$q("#shAdd").onclick=()=>{qs.push("");save();qd();prev()};$q("#shDef").onclick=()=>{qs=defQs(d);save();qd();prev()};
    const ai=$q("#shAi");ai&&(ai.onclick=async()=>{ai.disabled=true;ai.textContent="만드는 중…";try{const r=await CAP.ai(`다음 설교로 교회 소그룹(사랑방) 나눔 질문 4개를 한국어로 만들어 주세요. 관찰 1개, 적용 2개, 기도 1개 순서로, 한 줄에 하나씩 번호 없이 질문만 쓰세요.\n제목: ${d.title}\n본문: ${d.ref}\n중심 메시지: ${d.big}\n대지: ${d.pts.join(" / ")}\n핵심 문장: ${d.core.join(" / ")}`,{});
      const L=String(r.text||"").split(/\n+/).map(x=>x.replace(/^[\s\d.)\-•*]+/,"").trim()).filter(x=>x.length>4).slice(0,5);if(L.length){qs=L;save();qd();prev()}}catch(e){toast("AI 질문을 만들지 못했습니다: "+(e.message||""))}ai.disabled=false;ai.textContent="AI로 질문 만들기"});
    $q("#shCopy").onclick=async()=>{const t=shareText(d,qs,title);try{await navigator.clipboard.writeText(t);toast("나눔지를 글로 복사했습니다 — 카톡에 붙여 넣으세요")}catch(e){toast("복사하지 못했습니다")}};
    $q("#shJpg").onclick=async()=>{const b=await shareJPG(d,qs,title);download((d.title||"나눔지")+"_사랑방나눔.jpg",b,"image/jpeg")};
    $q("#shPrint").onclick=()=>{let A=$q("#printArea");if(!A){A=document.createElement("div");A.id="printArea";document.body.appendChild(A)}A.className="";A.innerHTML=`<div class="shPrint">${shareHTML(d,qs,title)}</div>`;const done=()=>{setTimeout(()=>{A.innerHTML=""},800);removeEventListener("afterprint",done)};addEventListener("afterprint",done);setTimeout(()=>print(),60)};
    qd();prev()});
}
function shareHTML(d,qs,title){return `<div class="shHead">${esc(title)}</div><h2>${esc(d.title||"제목 없는 설교")}</h2><div class="shRef">${esc(d.ref)}</div>
  ${d.verses.length?`<div class="shVerses">${d.verses.map(([v,t])=>`<sup>${v}</sup>${esc(t)} `).join("")}</div>`:""}
  ${d.big?`<div class="shBig">${esc(d.big)}</div>`:""}${d.pts.length?`<div class="shPts">${d.pts.map((p,i)=>`<div><b>${i+1}</b> ${esc(p)}</div>`).join("")}</div>`:""}
  <div class="shQh">함께 나눠요</div><ol class="shOl">${qs.filter(Boolean).map(q=>`<li>${esc(q)}</li>`).join("")}</ol>`}
function shareText(d,qs,title){return [`[${title}] ${d.title}`,d.ref,"",d.verses.map(([v,t])=>`${v} ${t}`).join(" "),"",d.big?"▶ "+d.big:"",d.pts.length?d.pts.map((p,i)=>`${i+1}. ${p}`).join("\n"):"","","함께 나눠요",qs.filter(Boolean).map((q,i)=>`${i+1}) ${q}`).join("\n")].filter((x,i,a)=>x!==""||a[i-1]!=="").join("\n").trim()}
function wrapLines(ctx,text,maxW){const out=[];String(text).split("\n").forEach(par=>{let line="";for(const ch of [...par]){const t=line+ch;if(ctx.measureText(t).width>maxW&&line){const sp=line.lastIndexOf(" ");if(sp>line.length*0.6){out.push(line.slice(0,sp));line=line.slice(sp+1)+ch}else{out.push(line);line=ch}}else line=t}out.push(line)});return out}
async function shareJPG(d,qs,title){const W=1080,P=80,F="'Apple SD Gothic Neo','Noto Sans KR',sans-serif",SF="'Noto Serif KR','AppleMyungjo',serif";const c=document.createElement("canvas");c.width=W;c.height=4000;const x=c.getContext("2d");
  let y=P;const put=(t,font,col,lh,gap,indent)=>{x.font=font;x.fillStyle=col;wrapLines(x,t,W-P*2-(indent||0)).forEach(l=>{y+=lh;x.fillText(l,P+(indent||0),y)});y+=gap||0};
  x.fillStyle="#fffdf8";x.fillRect(0,0,W,4000);
  put(title,`600 26px ${F}`,"#b38a3a",34,14);put(d.title||"제목 없는 설교",`700 46px ${F}`,"#1e3a8a",58,6);put(d.ref,`400 26px ${F}`,"#8a8273",34,26);
  if(d.verses.length){x.fillStyle="#f4efe4";const y0=y;const lines=(()=>{x.font=`400 28px ${SF}`;return wrapLines(x,d.verses.map(([v,t])=>v+" "+t).join(" "),W-P*2-40)})();x.fillRect(P,y0,W-P*2,lines.length*44+36);y+=8;put(d.verses.map(([v,t])=>v+" "+t).join(" "),`400 28px ${SF}`,"#3b342b",44,30,20)}
  if(d.big)put("“"+d.big+"”",`700 32px ${F}`,"#c62828",44,24);
  d.pts.forEach((p,i)=>put(`${i+1}.  ${p}`,`600 28px ${F}`,"#1e3a8a",40,4));y+=26;
  x.fillStyle="#1e3a8a";x.fillRect(P,y,W-P*2,3);y+=24;put("함께 나눠요",`700 32px ${F}`,"#1e3a8a",42,10);
  qs.filter(Boolean).forEach((q,i)=>put(`${i+1})  ${q}`,`400 28px ${F}`,"#2b2620",42,14,0));y+=P;
  const o=document.createElement("canvas");o.width=W;o.height=Math.max(1080,y);o.getContext("2d").drawImage(c,0,0);return new Promise(r=>o.toBlob(r,"image/jpeg",0.92))}

/* ---------- 자막·주보 내보내기 ---------- */
function slidesOf(){const d=shareData();const S=[];S.push({k:"title",a:d.title||"설교",b:d.ref});
  const vs=d.verses;for(let i=0;i<vs.length;i+=2){const g=vs.slice(i,i+2);S.push({k:"verse",a:g.map(([v,t])=>`${v} ${t}`).join("\n"),b:SER.passage?`${BOOKS[SER.passage.b-1][0]} ${SER.passage.c}:${g[0][0]}${g.length>1?"-"+g[g.length-1][0]:""}`:d.ref})}
  if(d.big)S.push({k:"big",a:d.big,b:"오늘의 말씀"});d.pts.forEach((p,i)=>S.push({k:"pt",a:p,b:`${i+1}`}));d.core.filter(c=>c!==d.big).forEach(c=>S.push({k:"core",a:c,b:""}));return S}
async function slideJPG(s,dark){const W=1920,H=1080,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");const F="'Apple SD Gothic Neo','Noto Sans KR',sans-serif";
  x.fillStyle=dark?"#0f1830":"#ffffff";x.fillRect(0,0,W,H);const fg=dark?"#ffffff":"#1b1b1b",sub=dark?"#d4b26a":"#8a6a2a";
  const fs=s.k==="title"?96:s.k==="verse"?60:s.k==="pt"?84:72;x.font=`${s.k==="verse"?500:700} ${fs}px ${F}`;const L=wrapLines(x,s.a,W-320);const lh=fs*1.45;let y=H/2-(L.length*lh)/2+fs*0.8-(s.b?30:0);
  x.textAlign="center";x.fillStyle=fg;L.forEach(l=>{x.fillText(l,W/2,y);y+=lh});
  if(s.b){x.font=`500 44px ${F}`;x.fillStyle=sub;x.fillText(s.k==="pt"?`${s.b}대지`:s.b,W/2,s.k==="title"?y+30:Math.min(H-90,y+40))}
  return new Promise(r=>c.toBlob(b=>b.arrayBuffer().then(a=>r(new Uint8Array(a))),"image/jpeg",0.92))}
function bulletinText(){const d=shareData();return [`설교: ${d.title}`,`본문: ${d.ref}`,d.big?`중심 메시지: ${d.big}`:"",...d.pts.map((p,i)=>`${i+1}. ${p}`),"",d.core.length?"핵심 문장":"",...d.core.map(c=>"· "+c)].filter((x,i,a)=>x!==""||a[i-1]!=="").join("\n").trim()}
function openSlides(){
  if(!SER||!SER.blocks.length)return toast("원고를 먼저 써 주세요");const S=slidesOf();let dark=ls.get("sw.slDark",true);
  const draw=()=>{$q("#slG").innerHTML=S.map((s,i)=>`<div class="slTh ${dark?"dk":""}"><div class="a k-${s.k}">${esc(cut(s.a,120)).replace(/\n/g,"<br>")}</div>${s.b?`<div class="b">${esc(s.k==="pt"?s.b+"대지":s.b)}</div>`:""}<span class="n">${i+1}</span></div>`).join("")};
  modal("자막·주보 내보내기",`<div class="ilBar"><b>예배 자막</b><span class="small muted">본문은 두 절씩, 중심 메시지·대지·핵심 문장 한 장씩 — 1920×1080</span><span style="flex:1"></span><div class="seg sm"><button id="slD">어두운 바탕</button><button id="slL">밝은 바탕</button></div></div>
    <div class="slGrid" id="slG"></div><div class="ilBar" style="margin-top:14px"><b>주보 설교 요약</b></div><textarea id="slBul" rows="7" style="width:100%">${esc(bulletinText())}</textarea>`,
   `<button class="btn ghost" id="slTxt">자막 글 복사</button><button class="btn ghost" id="slBulC">주보 요약 복사</button><button class="btn primary" id="slZip">자막 그림(JPG) 받기</button>`,()=>{
    document.querySelector(".scrim .modal").classList.add("wideModal");
    const sd=()=>{$q("#slD").classList.toggle("on",dark);$q("#slL").classList.toggle("on",!dark);draw()};$q("#slD").onclick=()=>{dark=true;ls.set("sw.slDark",true);sd()};$q("#slL").onclick=()=>{dark=false;ls.set("sw.slDark",false);sd()};sd();
    $q("#slTxt").onclick=async()=>{try{await navigator.clipboard.writeText(S.map(s=>s.a+(s.b?"\n"+(s.k==="pt"?s.b+"대지":s.b):"")).join("\n\n"));toast("자막 글을 복사했습니다 — 한 장씩 빈 줄로 나뉩니다")}catch(e){}};
    $q("#slBulC").onclick=async()=>{try{await navigator.clipboard.writeText($q("#slBul").value);toast("주보 요약을 복사했습니다")}catch(e){}};
    $q("#slZip").onclick=async()=>{const b=$q("#slZip");b.disabled=true;b.textContent="만드는 중…";const ents=[];for(let i=0;i<S.length;i++)ents.push({name:String(i+1).padStart(2,"0")+".jpg",bytes:await slideJPG(S[i],dark)});
      const z=await makeZip(ents);await download((SER.title||"설교")+"_자막.zip",z,"application/zip");b.disabled=false;b.textContent="자막 그림(JPG) 받기"}});
}

/* ---------- 강단 타이머 · 폰 리모컨 ---------- */
const TM={t0:0,acc:0,run:false,iv:null};
function sermonChars(){return (SER.blocks||[]).reduce((a,b)=>a+cnt(b.text||""),0)}
function pulpitProgress(el){const pno=el.querySelector(".pno");if(el.classList.contains("paged")&&pno){const m=/(\d+)\s*\/\s*(\d+)/.exec(pno.textContent);if(m)return(+m[1]-1)/Math.max(1,+m[2]-1)}const v=el.querySelector(".pview");if(!v)return 0;const h=v.scrollHeight-v.clientHeight;return h>0?v.scrollTop/h:0}
function tmElapsed(){return TM.acc+(TM.run?Date.now()-TM.t0:0)}
const mmss=ms=>{const s=Math.floor(ms/1000);return`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
function hookPulpit(){const el=$q(".pulpit");if(!el||el.dataset.tools)return;el.dataset.tools=1;const bar=el.querySelector(".pbar");if(!bar)return;
  TM.acc=0;TM.run=false;
  const box=document.createElement("span");box.className="ptimer";box.innerHTML=`<button class="btn sm" data-tm title="타이머 시작·멈춤">▶ 시작</button><span class="ptm" title="지난 시간 / 목표">0:00</span><span class="ptp" title="남은 원고 예상 시간"></span><button class="btn sm ghost" data-rm title="폰으로 넘기기">폰</button>`;
  bar.insertBefore(box,bar.firstChild.nextSibling);const btn=box.querySelector("[data-tm]"),tm=box.querySelector(".ptm"),tp=box.querySelector(".ptp");
  const tick=()=>{if(!document.body.contains(el)){clearInterval(TM.iv);rmStop();return}const e=tmElapsed(),goal=(SER.minutes||30)*60000;const prog=pulpitProgress(el);const totalMin=sermonChars()/Math.max(150,S.cpm||280);
    const remain=Math.max(0,(1-prog)*totalMin);tm.textContent=`${mmss(e)} / ${SER.minutes||30}:00`;tp.textContent=`남은 원고 약 ${Math.round(remain)}분`;
    const expectEnd=e/60000+remain,diff=expectEnd-(SER.minutes||30);box.className="ptimer "+(!TM.run&&!e?"":diff>3?"late":diff>0.5?"warn":"ok");rmSend({t:"st",e,goal,remain:Math.round(remain),cls:box.className})};
  btn.onclick=()=>{if(TM.run){TM.acc+=Date.now()-TM.t0;TM.run=false;btn.textContent="▶ 이어서";afterPrompt()}else{TM.t0=Date.now();TM.run=true;btn.textContent="❚❚ 멈춤"}tick()};
  box.querySelector("[data-rm]").onclick=()=>openRemote(el);
  clearInterval(TM.iv);TM.iv=setInterval(tick,1000);tick()}
function afterPrompt(){const m=Math.round(tmElapsed()/60000);if(m<1)return;SER.after=Object.assign({},SER.after,{dur:m,date:SER.after&&SER.after.date||new Date().toISOString().slice(0,10)});touch();toast(`설교 시간 ${m}분을 ‘설교 뒤 기록’에 적어 두었습니다`,3000)}
let RM=null;
function pulpitCmd(el,c){if(!el||!document.body.contains(el))return;if(c==="next"||c==="prev"){const b=el.querySelector(c==="next"?"[data-next]":"[data-prev]");if(el.classList.contains("paged")&&b)b.click();else{const v=el.querySelector(".pview");v&&v.scrollBy({top:(c==="next"?1:-1)*v.clientHeight*0.8,behavior:"smooth"})}}
  else if(c==="timer"){const b=el.querySelector("[data-tm]");b&&b.click()}}
function rmSend(o){if(!RM||!RM.conns)return;RM.conns.forEach(c=>{try{c.open&&c.send(o)}catch(e){}})}
function rmStop(){if(RM){try{RM.peer.destroy()}catch(e){}RM=null}}
function loadJS(src){return new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
async function openRemote(el){
  try{await loadJS("vendor/peerjs.min.js");await loadJS("vendor/qrcode.js")}catch(e){return toast("리모컨 파일을 불러오지 못했습니다")}
  if(!RM){const code=String(Math.floor(100000+Math.random()*900000));const peer=new Peer("lexio-rm-"+code,{debug:0});RM={code,peer,conns:[]};
    peer.on("connection",c=>{RM.conns.push(c);c.on("data",d=>{if(d&&d.c)pulpitCmd(el,d.c)});c.on("open",()=>{toast("폰이 연결되었습니다",1500);rmSend({t:"hi",title:SER.title||""})});c.on("close",()=>{RM&&(RM.conns=RM.conns.filter(x=>x!==c))})});
    peer.on("error",e=>{toast("리모컨 연결 오류: "+(e.type||""));rmStop()})}
  const url=location.href.replace(/[#?].*$/,"").replace(/index\.html$/,"").replace(/\/?$/,"/")+"remote.html?c="+RM.code;
  const qr=qrcode(0,"M");qr.addData(url);qr.make();
  const ov=document.createElement("div");ov.className="rmOv";ov.innerHTML=`<div class="rmCard"><h3>폰으로 원고 넘기기</h3><div class="rmQr">${qr.createSvgTag({cellSize:6,margin:2})}</div><p>폰 카메라로 QR을 비추거나, 폰에서 아래 주소를 여세요.</p><div class="rmUrl">${esc(url)}</div><div class="rmCode">연결 번호 <b>${RM.code}</b></div><p class="small muted">두 기기 모두 인터넷이 연결되어 있어야 합니다. 원고 내용은 보내지 않고 넘기기 신호만 오갑니다.</p><button class="btn primary" data-x>닫기</button></div>`;
  el.appendChild(ov);ov.querySelector("[data-x]").onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove()}}
const _op=window.openPulpit;if(typeof _op==="function"){window.openPulpit=function(){const r=_op.apply(this,arguments);setTimeout(hookPulpit,30);return r}}
new MutationObserver(()=>{const p=$q(".pulpit");if(p&&!p.dataset.tools)hookPulpit()}).observe(document.body,{childList:true});

/* ---------- 설교 뒤 기록 ---------- */
function openAfter(){
  if(!SER)return;const a=Object.assign({date:SER.date||new Date().toISOString().slice(0,10)},SER.after||{});const ch=sermonChars();
  const recs=allSermons().filter(s=>s.after&&s.after.dur>0).map(s=>({cpm:(s.blocks||[]).reduce((x,b)=>x+cnt(b.text||""),0)/s.after.dur})).filter(r=>r.cpm>80&&r.cpm<600);
  const avg=recs.length?Math.round(recs.reduce((x,r)=>x+r.cpm,0)/recs.length):0;
  modal("설교 뒤 기록",`<div class="afGrid"><label>설교한 날<input type="date" id="afD" value="${esc(a.date||"")}"></label><label>걸린 시간<span><input type="number" id="afM" min="1" max="180" value="${a.dur||""}" style="width:80px"> 분</span></label>
    <label class="w">회중 반응 · 느낀 점<textarea id="afR" rows="3" placeholder="예: 예화에서 반응이 컸음, 2대지가 길었음">${esc(a.react||"")}</textarea></label>
    <label class="w">다음에 고칠 점<textarea id="afF" rows="2">${esc(a.fix||"")}</textarea></label>
    <label class="w">녹음·영상 링크<input id="afL" value="${esc(a.link||"")}" placeholder="https://"></label></div>
    <div class="afSpeed">${a.dur?`이번 설교: 원고 ${ch.toLocaleString()}자 · ${a.dur}분 → <b>분당 ${Math.round(ch/a.dur)}자</b><br>`:""}${avg?`기록된 설교 ${recs.length}편의 평균 속도: <b>분당 ${avg}자</b> (지금 설정 ${S.cpm}자) <button class="btn sm" id="afApply">설정에 적용</button>`:"설교 시간을 몇 번 기록하면 나의 실제 설교 속도를 알려 드립니다."}</div>`,
   `<button class="btn ghost" data-close>닫기</button><button class="btn primary" id="afSave">저장</button>`,()=>{
    $q("#afSave").onclick=()=>{SER.after={date:$q("#afD").value,dur:+$q("#afM").value||0,react:$q("#afR").value,fix:$q("#afF").value,link:$q("#afL").value.trim()};touch();closeModal();toast("설교 뒤 기록을 저장했습니다")};
    const ap=$q("#afApply");ap&&(ap.onclick=()=>{S.cpm=avg;ls.set("sw.settings",S);try{applySettings();renderFooter()}catch(e){}toast(`설교 속도를 분당 ${avg}자로 맞췄습니다`);closeModal()})});
}

/* ---------- 장절 연구 노트 ---------- */
const VN=()=>ls.get("sw.vnotes",[])||[];
function vnFor(b,c,v1,v2){return VN().filter(n=>n.b===b&&n.c===c&&!(n.v2<v1||n.v1>v2))}
function vnEdit(r,id){const L=VN();const n=id?L.find(x=>x.id===id):null;const R=n||r;
  modal(`연구 노트 · ${ref(R.b,R.c,R.v1,R.v2)}`,`<p class="small muted">이 노트는 설교가 아니라 <b>이 장절</b>에 붙습니다. 나중에 같은 본문을 열면 다시 보입니다.</p><textarea id="vnT" rows="8" style="width:100%" placeholder="관찰, 원어, 주석에서 얻은 것, 떠오른 생각">${esc(n?n.t:"")}</textarea>
    ${vnFor(R.b,R.c,R.v1,R.v2).filter(x=>!n||x.id!==n.id).map(x=>`<div class="vnOld"><div class="small muted">${ref(x.b,x.c,x.v1,x.v2)} · ${new Date(x.at).toLocaleDateString("ko-KR")}</div>${esc(x.t).replace(/\n/g,"<br>")}</div>`).join("")}`,
   `${n?`<button class="linkbtn" id="vnDel" style="color:var(--bad);margin-right:auto">지우기</button>`:""}<button class="btn ghost" data-close>취소</button><button class="btn primary" id="vnS">저장</button>`,()=>{
    $q("#vnS").onclick=()=>{const t=$q("#vnT").value.trim();let A=VN();if(n){A=A.map(x=>x.id===n.id?{...x,t,at:Date.now()}:x).filter(x=>x.t)}else if(t)A.unshift({id:uid(),b:R.b,c:R.c,v1:R.v1,v2:R.v2,t,at:Date.now()});ls.set("sw.vnotes",A);closeModal();renderLeft();toast("연구 노트를 저장했습니다")};
    const d=$q("#vnDel");d&&(d.onclick=()=>{ls.set("sw.vnotes",VN().filter(x=>x.id!==n.id));closeModal();renderLeft()});setTimeout(()=>$q("#vnT").focus(),30)})}
function openVnotes(){let q="";const draw=()=>{const L=VN().filter(n=>!q||n.t.includes(q)||ref(n.b,n.c,n.v1,n.v2).includes(q)).sort((a,b)=>a.b-b.b||a.c-b.c||a.v1-b.v1);
    $q("#vnL").innerHTML=L.length?L.map(n=>`<div class="vnIt"><div class="vnR" data-go="${n.id}">${ref(n.b,n.c,n.v1,n.v2)}</div><div class="vnTx">${esc(cut(n.t,220))}</div><button class="linkbtn" data-ed="${n.id}">고치기</button></div>`).join(""):`<div class="empty" style="padding:30px">아직 노트가 없습니다. 왼쪽 성경에서 절을 누르고, 아래에 뜨는 ‘노트’를 누르세요.</div>`;
    $q("#vnL").querySelectorAll("[data-go]").forEach(x=>x.onclick=()=>{const n=VN().find(y=>y.id===x.dataset.go);closeModal();jumpTo({b:n.b,c:n.c,v1:n.v1,v2:n.v2})});
    $q("#vnL").querySelectorAll("[data-ed]").forEach(x=>x.onclick=()=>{closeModal();setTimeout(()=>vnEdit(null,x.dataset.ed),200)})};
  modal("장절 연구 노트",`<div class="ilBar"><input id="vnQ" placeholder="노트 찾기 (낱말, ‘요 3’)"></div><div class="ilList" id="vnL"></div>`,`<button class="btn primary" data-close>닫기</button>`,()=>{document.querySelector(".scrim .modal").classList.add("wideModal");$q("#vnQ").oninput=e=>{q=e.target.value.trim();draw()};draw()})}
function markVerses(){const L=VN().filter(n=>n.b===ST.book&&n.c===ST.ch);if(!L.length)return;document.querySelectorAll("#left [data-v]").forEach(el=>{const v=+el.dataset.v;if(!el.matches(".verse,.cmpv"))return;el.classList.toggle("hasNote",L.some(n=>v>=n.v1&&v<=n.v2))})}
const _rl=window.renderLeft;if(typeof _rl==="function"){window.renderLeft=function(){const r=_rl.apply(this,arguments);try{markVerses()}catch(e){}return r}}
const _sb=window.renderSelbar;if(typeof _sb==="function"){window.renderSelbar=function(){const r=_sb.apply(this,arguments);try{const bar=$q("#selbar"),R=selRange();if(bar&&R&&!bar.querySelector("#sbNote")){const has=vnFor(R.b,R.c,R.v1,R.v2);const b=document.createElement("button");b.className="btn sm"+(has.length?" gold":"");b.id="sbNote";b.textContent=has.length?`노트 ${has.length}`:"노트";b.title="이 장절에 연구 노트 붙이기";b.onclick=()=>vnEdit(R,has.length===1?has[0].id:null);const x=bar.querySelector("#sbX");bar.insertBefore(b,x)}}catch(e){}return r}}
const _rn=window.renderNotes;if(typeof _rn==="function"){window.renderNotes=function(){const r=_rn.apply(this,arguments);try{const P=$q("#notePanel"),p=SER&&SER.passage;if(P&&p){const L=vnFor(p.b,p.c,p.v1,p.v2);if(L.length){const d=document.createElement("div");d.className="vnPanel";d.innerHTML=`<div class="vnPh">이 본문의 장절 노트 ${L.length}개</div>${L.map(n=>`<div class="vnPi" data-ed="${n.id}"><b>${ref(n.b,n.c,n.v1,n.v2)}</b> ${esc(cut(n.t,90))}</div>`).join("")}`;const ta=P.querySelector("#notesTA");P.insertBefore(d,ta);d.querySelectorAll("[data-ed]").forEach(x=>x.onclick=()=>vnEdit(null,x.dataset.ed))}}}catch(e){}return r}}

/* ---------- 한글로 보기 (AI 번역, 기기에 저장) ---------- */
function plainForTr(html){const d=document.createElement("div");d.innerHTML=String(html).replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n\n");return (d.textContent||"").replace(/\n{3,}/g,"\n\n").trim()}
function chunks(t,max){const P=t.split(/\n\s*\n/);const out=[];let cur="";for(const p of P){if((cur+"\n\n"+p).length>max&&cur){out.push(cur);cur=p}else cur=cur?cur+"\n\n"+p:p}if(cur)out.push(cur);
  return out.flatMap(c=>c.length<=max*1.6?[c]:c.match(new RegExp("[\\s\\S]{1,"+max+"}(?=\\s|$)","g"))||[c])}
async function trGet(key){try{const r=await IDB.get("tr:"+key);return r&&r.text||null}catch(e){return null}}
async function trPut(key,text){try{await IDB.put({name:"tr:"+key,text,at:Date.now()})}catch(e){}}
async function aiTranslate(src,key,onPart){const hit=await trGet(key);if(hit){onPart&&onPart(hit,1);return hit}
  const parts=chunks(src,2400);let out=[];
  for(let i=0;i<parts.length;i++){const r=await CAP.ai(`다음은 19~20세기 영어 성경 주석(또는 성경 사전)의 한 부분입니다. 한국 목회자가 설교 준비에 읽도록 자연스러운 한국어로 번역하세요.
규칙: 1) 성경 본문 인용은 개역개정 문체로. 2) 히브리어·헬라어·라틴어 단어는 원문 그대로 두고 필요하면 괄호에 뜻. 3) 성경 장절 표기(예: 1Ki_13:1, Gen 24:33)는 한국어 약칭(왕상 13:1, 창 24:33)으로. 4) 인명·지명은 개역 표기로. 5) 설명이나 머리말 없이 번역문만, 문단 나눔 유지.
---
${parts[i]}`,{});const t=String(r.text||"").trim();out.push(t);onPart&&onPart(out.join("\n\n"),(i+1)/parts.length)}
  const all=out.join("\n\n");await trPut(key,all);return all}
const trHTML=t=>esc(t).split(/\n\s*\n/).map(p=>`<p>${p.replace(/\n/g,"<br>")}</p>`).join("");
function trBar(host,html,key,label){if(host.querySelector(".trBar"))return;const latin=(plainForTr(html).match(/[A-Za-z]/g)||[]).length,hang=(plainForTr(html).match(/[가-힣]/g)||[]).length;if(latin<40||hang>latin)return;
  const bar=document.createElement("div");bar.className="trBar";bar.innerHTML=`<div class="seg sm"><button data-m="en" class="on">원문</button><button data-m="ko">한글로 보기</button></div><span class="trSt small muted"></span>`;
  const body=host.querySelector(".cmt,.esTx");host.insertBefore(bar,body);const st=bar.querySelector(".trSt");const orig=body.innerHTML;let ko=null;
  const show=m=>{bar.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));if(m==="en"){body.innerHTML=orig;body.classList.remove("ko")}else if(ko){body.innerHTML=trHTML(ko);body.classList.add("ko")}};
  trGet(key).then(h=>{if(h){ko=h;st.textContent="번역 저장됨";if(ls.get("sw.trPref","")==="ko")show("ko")}else if(ls.get("sw.trPref","")==="ko"&&CAP.ai&&document.body.contains(bar))bar.querySelector('[data-m="ko"]').click()});
  bar.querySelector('[data-m="en"]').onclick=()=>{ls.set("sw.trPref","en");show("en")};
  bar.querySelector('[data-m="ko"]').onclick=async()=>{ls.set("sw.trPref","ko");if(ko)return show("ko");if(!CAP.ai){st.innerHTML="AI 연결이 필요합니다 — 설정 › 글쓰기 › AI에서 키를 넣어 주세요";return}
    st.textContent="번역하는 중…";bar.querySelector('[data-m="ko"]').classList.add("on");bar.querySelector('[data-m="en"]').classList.remove("on");
    try{ko=await aiTranslate(plainForTr(orig),key,(t,f)=>{if(f<1)st.textContent=`번역하는 중… ${Math.round(f*100)}%`;body.innerHTML=trHTML(t);body.classList.add("ko")});st.textContent="번역 저장됨 — 다음부터 바로 열립니다";show("ko")}
    catch(e){st.textContent="번역하지 못했습니다: "+(e.message||"");show("en")}}}
/* ---------- 이스턴 성경 사전 ---------- */
let EAS=null,EAS_P=null;
function easton(){if(EAS)return Promise.resolve(EAS);if(!EAS_P)EAS_P=fetch("easton.json").then(r=>r.json()).then(j=>EAS=j).catch(()=>({}));return EAS_P}
function eastonHTML(term){const t=EAS&&EAS[term];if(!t)return"";return `<details class="esBox"><summary>이스턴 성경 사전 · <b>${esc(term)}</b></summary><div class="esTx">${trHTML(t)}</div></details>`}
function eastonInto(host,term){if(!term)return;easton().then(()=>{if(!EAS[term]||host.querySelector(".esBox"))return;host.insertAdjacentHTML("beforeend",eastonHTML(term));const box=host.querySelector(".esBox");box.addEventListener("toggle",()=>{if(box.open)trBar(box,EAS[term],"easton|"+term,term)},{once:true})})}
async function openDict(q0){await easton();const geo=window.LXMAP?await LXMAP.loadGeo():null;const ko={};
  if(geo&&geo.ES&&LEXKO)for(const [s,t] of Object.entries(geo.ES)){const v=LEXKO[s];const g=Array.isArray(v)?v[0]:v;if(g&&/\(이름\)/.test(g))ko[g.replace(" (이름)","")]=t}
  const keys=Object.keys(EAS).sort();let q=q0||"";
  const draw=()=>{const ql=q.toLowerCase();const hits=q?[...new Set([...Object.keys(ko).filter(k=>k.includes(q)).map(k=>ko[k]),...keys.filter(k=>k.toLowerCase().includes(ql))])].slice(0,80):keys.slice(0,40);
    $q("#dcL").innerHTML=hits.map(k=>`<button class="dcK" data-k="${esc(k)}">${esc(k)}</button>`).join("")||`<div class="small muted">찾는 낱말이 없습니다</div>`;
    $q("#dcL").querySelectorAll(".dcK").forEach(b=>b.onclick=()=>{$q("#dcL").querySelectorAll(".dcK").forEach(x=>x.classList.toggle("on",x===b));const v=$q("#dcV");v.innerHTML=`<h3>${esc(b.dataset.k)}</h3><div class="esTx">${trHTML(EAS[b.dataset.k])}</div>`;trBar(v,EAS[b.dataset.k],"easton|"+b.dataset.k,b.dataset.k)})};
  modal("성경 사전 (이스턴)",`<div class="ilBar"><input id="dcQ" placeholder="한글 이름(예: 베냐민) 또는 영어 낱말(예: Ark, Baptism)" value="${esc(q)}"></div><div class="dcWrap"><div class="dcL" id="dcL"></div><div class="dcV" id="dcV"><p class="small muted">왼쪽에서 낱말을 고르세요. 이스턴 성경 사전(1897, 퍼블릭 도메인) 약 4천 항목 — ‘한글로 보기’로 번역해 읽을 수 있습니다.</p></div></div>`,`<button class="btn primary" data-close>닫기</button>`,()=>{
    document.querySelector(".scrim .modal").classList.add("wideModal");$q("#dcQ").oninput=e=>{q=e.target.value.trim();draw()};draw()})}
/* ---------- 새찬송가 악보 묶음 ---------- */
function openHsImport(){const n=hsCount();
  modal("새찬송가 악보 넣기",`<p>장 번호로 이름 붙은 악보 그림(예: <b>001.jpg ~ 645.jpg</b>)을 한 번 넣어 두면, 예배 순서에서 찬송 장수를 고를 때 악보가 저절로 붙고 원고 보기·인쇄에서 함께 넘겨 봅니다.</p>
   <div class="abBox"><div><b>${n?`지금 ${n}장이 들어 있습니다`:"아직 넣은 악보가 없습니다"}</b><div class="small muted">악보 그림은 저작권이 있어 렉시오에 담아 배포하지 않습니다. 가지고 계신 파일을 이 기기에만 넣습니다.</div></div></div>
   <div class="hsBtns"><button class="btn primary" id="hsZip">압축 파일(.zip) 고르기</button><button class="btn" id="hsFold">폴더 고르기</button></div>
   <input type="file" id="hsZipF" accept=".zip,image/*" multiple hidden><input type="file" id="hsFoldF" webkitdirectory multiple hidden>
   <p class="small muted">하위 폴더(0, 1, 2…)로 나뉘어 있어도 괜찮습니다. 645장(약 110MB)은 기기에 따라 1~2분 걸립니다. 기기마다 한 번씩 넣어야 하고, 전체 백업에도 들어가지 않습니다.</p>`,
   `<button class="btn primary" data-close>닫기</button>`,()=>{
    const go=async e=>{const fs=e.target.files;if(!fs||!fs.length)return;closeModal();const k=await importHymnScores(fs);e.target.value="";if(k)setTimeout(openHsImport,400)};
    $q("#hsZip").onclick=()=>$q("#hsZipF").click();$q("#hsFold").onclick=()=>$q("#hsFoldF").click();$q("#hsZipF").onchange=go;$q("#hsFoldF").onchange=go})}
/* ---------- 원어 한글 뜻 ---------- */
let LEXKO=null,LEXKO_P=null;
function lexKo(){if(LEXKO)return Promise.resolve(LEXKO);if(!LEXKO_P)LEXKO_P=fetch("lex-ko.json").then(r=>r.ok?r.json():{}).then(j=>LEXKO=j).catch(()=>LEXKO={});return LEXKO_P}
function koBox(){const B=$q("#sbody");if(!B||ST.tab!=="orig"||!ST.word||B.querySelector(".koDef"))return;const s=ST.word;
  const ai=(ls.get("sw.lexAI",{})||{})[s];const raw=LEXKO&&LEXKO[s];const g=Array.isArray(raw)?raw[0]:raw;const pr=Array.isArray(raw)?raw[1]:"";
  if(pr){const lm=B.querySelector(".lemma");if(lm&&!B.querySelector(".koPr")){const sp=document.createElement("div");sp.className="koPr";sp.innerHTML=`<span>한글 발음</span><b>${esc(pr)}</b>`;const xl=B.querySelector(".xlit")||lm;xl.parentNode.insertBefore(sp,xl.nextSibling)}}
  const d=document.createElement("div");d.className="def koDef";
  d.innerHTML=`<div class="k">한글 뜻</div>${g?`<div class="koG">${esc(g)}</div>`:`<div class="small muted">이 단어는 한글 뜻 자료가 아직 없습니다. 아래 ‘개역 번역’을 참고하세요.</div>`}${ai?`<div class="koAi">${esc(ai).replace(/\n/g,"<br>")}</div>`:""}${CAP.ai&&!ai?`<button class="linkbtn" id="koAiB">AI로 자세한 한글 풀이 보기</button>`:""}`;
  const first=B.querySelector(".def");if(first)first.parentNode.insertBefore(d,first);else B.appendChild(d);
  const b=d.querySelector("#koAiB");b&&(b.onclick=async()=>{b.textContent="풀이를 만드는 중…";b.disabled=true;const L=s[0],e=lexOf(s)||[];
    try{const r=await CAP.ai(`성경 원어 ${L==="H"?"히브리어":"헬라어"} 단어 ${s} (${e[0]||""}, ${e[1]||""})의 뜻을 한국 목회자가 설교 준비에 쓰도록 한국어로 4~5줄로 풀어 주세요. 기본 뜻, 성경에서의 주요 용법, 신학적 의미 순서로 쓰고 꾸밈말은 빼세요. 영어 정의: ${e[3]||""}`,{});
      const m=ls.get("sw.lexAI",{})||{};m[s]=String(r.text||"").trim();ls.set("sw.lexAI",m);d.remove();koBox()}catch(err){b.textContent="풀이를 만들지 못했습니다";b.disabled=false}})}
lexKo();
/* ---------- 원어 단어장 ---------- */
const VC=()=>ls.get("sw.vocab",[])||[];
function vocabLog(){if(!ST.word)return;const L=VC();const i=L.findIndex(x=>x.s===ST.word);const now=Date.now();const r=selRange&&selRange();const where=r?ref(r.b,r.c,r.v1,r.v2):ref(ST.book,ST.ch,1,1).replace(/:1$/,"장");
  if(i>=0){L[i].at=now;L[i].n=(L[i].n||1)+1;L[i].where=where;L.unshift(L.splice(i,1)[0])}else L.unshift({s:ST.word,at:now,n:1,where,star:0});ls.set("sw.vocab",L.filter(x=>x.star).concat(L.filter(x=>!x.star)).slice(0,400))}
function lexOf(s){const L=s[0],n=+s.slice(1);const e=(L==="H"?LEX.H:LEX.G)||{};return e[n]||null}
const _rs=window.renderStudy;if(typeof _rs==="function"){window.renderStudy=function(){const r=_rs.apply(this,arguments);try{if(ST.tab==="cmt"){const B=$q("#sbody"),c=B&&B.querySelector(".cmt");if(c&&ST.cmtRef)trBar(B,c.innerHTML,"cmt|"+ST.cmt+"|"+ST.book+"."+ST.ch+"."+(ST.cmtIdx||0),ST.cmt)}
      if(ST.tab==="orig"&&ST.word){vocabLog();if(LEXKO)koBox();else lexKo().then(koBox);(window.LXMAP?LXMAP.loadGeo():Promise.resolve(null)).then(g=>{const B=$q("#sbody");if(g&&g.ES&&B&&ST.tab==="orig")eastonInto(B,g.ES[ST.word.replace(/^([HG])0*/,"$1")])});const B=$q("#sbody"),it=VC().find(x=>x.s===ST.word);if(B&&!B.querySelector(".vcStar")){const b=document.createElement("button");b.className="btn sm vcStar"+(it&&it.star?" on":"");b.textContent=it&&it.star?"★ 단어장에 있음":"☆ 단어장에 담기";b.onclick=()=>{const L=VC();const x=L.find(y=>y.s===ST.word);if(x){x.star=x.star?0:1;ls.set("sw.vocab",L)}b.classList.toggle("on");b.textContent=x&&x.star?"★ 단어장에 있음":"☆ 단어장에 담기";toast(x&&x.star?"단어장에 담았습니다":"단어장에서 뺐습니다",1000)};B.insertBefore(b,B.firstChild)}}}catch(e){}return r}}
function openVocab(){lexKo();let tab="star",q="";const draw=()=>{let L=VC();if(tab==="star")L=L.filter(x=>x.star);if(q)L=L.filter(x=>{const d=lexOf(x.s);return x.s.toLowerCase().includes(q.toLowerCase())||(d&&(d.join(" ").toLowerCase().includes(q.toLowerCase())))});
    $q("#vcL").innerHTML=L.length?L.map(x=>{const d=lexOf(x.s)||[];return `<div class="vcIt"><span class="vcS">${x.s}</span><span class="vcW ${x.s[0]==="H"?"heb":"grk"}">${esc(d[0]||"")}</span><span class="vcX">${esc((LEXKO&&Array.isArray(LEXKO[x.s])&&LEXKO[x.s][1])||d[1]||"")}</span><span class="vcG">${esc(cut((LEXKO&&(Array.isArray(LEXKO[x.s])?LEXKO[x.s][0]:LEXKO[x.s]))||[d[3],d[4]].filter(Boolean).join(" · "),70))}</span><span class="vcN">${esc(x.where||"")}${x.n>1?` · ${x.n}번`:""}</span><button class="iconbtn" data-st="${x.s}" title="별표">${x.star?"★":"☆"}</button><button class="btn sm" data-op="${x.s}">보기</button></div>`}).join(""):`<div class="empty" style="padding:30px">${tab==="star"?"별표한 단어가 없습니다. 원어 탭에서 ‘☆ 단어장에 담기’를 누르세요.":"아직 본 단어가 없습니다."}</div>`;
    $q("#vcL").querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{const L2=VC();const x=L2.find(y=>y.s===b.dataset.st);x.star=x.star?0:1;ls.set("sw.vocab",L2);draw()});
    $q("#vcL").querySelectorAll("[data-op]").forEach(b=>b.onclick=()=>{closeModal();ST.word=b.dataset.op;ST.tab="orig";ST.studyMin=false;try{renderStudyTabs();renderStudy()}catch(e){}})};
  modal("원어 단어장",`<div class="ilBar"><div class="seg sm"><button data-t="star">별표한 단어</button><button data-t="all">최근 본 단어</button></div><input id="vcQ" placeholder="찾기 (원어, 뜻, G25)"></div><div class="ilList" id="vcL"></div>`,`<button class="btn primary" data-close>닫기</button>`,()=>{document.querySelector(".scrim .modal").classList.add("wideModal");
    const st=()=>document.querySelectorAll("[data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===tab));document.querySelectorAll(".ilBar [data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;st();draw()});st();$q("#vcQ").oninput=e=>{q=e.target.value.trim();draw()};draw()})}

/* ---------- 같은 본문 알림: setPassage에 잇기 ---------- */
const _sp=window.setPassage;if(typeof _sp==="function"){window.setPassage=function(){const r=_sp.apply(this,arguments);setTimeout(passageAlert,400);return r}}

/* ---------- 시작 ---------- */
function refillPassage(){try{const p=SER&&SER.passage;if(p&&p.text&&p.text.length){const it=byLabel(p.tr);if(it&&it.kind==="s"&&!p.fixed1){p.fixed1=1;passageFill(true).then(ok=>{if(ok){try{renderHead()}catch(e){}}})}}}catch(e){}}
const _ls=window.loadSermon;if(typeof _ls==="function"){window.loadSermon=function(){const r=_ls.apply(this,arguments);setTimeout(refillPassage,300);return r}}
function boot(){if(typeof LIST==="undefined"||!$q("#moreMenu")){setTimeout(boot,300);return}addMenu();abLoad();setTimeout(refillPassage,2500);setTimeout(()=>{if(!LIST.some(m=>(m.chars||0)>0))openTour(false);else ls.set("sw.tour",1);backupBanner()},1500)}
boot();
window.LXT={eastonInto,trBar,openDict,fwin,openHsImport,openCmd,openIllus,openHistory,openShare,openSlides,openAfter,openVocab,openVnotes,openAutoBak,openTour,jumpTo,parseRefAny};
})();
