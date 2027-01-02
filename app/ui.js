/* 렉시오 — 화면 정리 (1.7.2)
   기능은 그대로 두고 자리만 종류별로 모읍니다.
   · ⋯ 메뉴: 원고 / 내 자료 / 내보내기·인쇄 / 설정 / 도움말
   · 성경 지도 → 장 제목 옆 ‘지도’, 성경 사전 → 원어 탭·⌘K
   · 내보내기 창 하나에 워드·한글·PDF·자막·주보·사랑방 나눔지
   · 설정 › 백업·기기 에 자동 백업 폴더·기기끼리 맞추기·설정 옮기기·악보·설치 / 설정 찾기
   · 강단 화면 막대: 타이머·펜·가−·가+·보기 ▾·닫기 / 맨 위 ‘강단 ▾’
   · ⌘K 에 모든 기능 */
(function(){
"use strict";
const $q=s=>document.querySelector(s);
const ck=id=>{const b=document.getElementById(id);if(b)b.click()};
function css(){if($q("#uiCss"))return;const s=document.createElement("style");s.id="uiCss";s.textContent=`
.moreMenu{max-height:calc(100vh - 120px);max-height:calc(100dvh - 120px);overflow-y:auto;overscroll-behavior:contain}
.moreMenu .uiLab{font-size:11px;font-weight:700;color:var(--ink3);padding:8px 14px 3px;letter-spacing:.02em}
.moreMenu .uiLab:first-child{padding-top:4px}
.moreMenu .uiGone{display:none!important}
.moreMenu .mic.uiIc{display:inline-grid;place-items:center;width:22px;height:22px;font-size:0;color:var(--ink2);flex:none}.moreMenu .mi:hover .mic.uiIc{color:var(--accent)}
.uiDrop{position:relative;display:inline-flex}
.uiPop{position:absolute;right:0;top:calc(100% + 6px);z-index:70;min-width:190px;background:var(--paper);border:1px solid var(--line2);border-radius:12px;box-shadow:0 14px 36px rgba(0,0,0,.18);padding:6px;display:flex;flex-direction:column;gap:2px}
.uiPop[hidden]{display:none}
.uiPop>button{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:none;background:none;border-radius:8px;padding:9px 10px;font-size:14px;color:var(--ink);cursor:pointer;white-space:nowrap}
.uiPop>button:hover{background:var(--accentSoft)}.uiPop>button small{margin-left:auto;font-size:11.5px;color:var(--ink3)}
.pulpit .uiPop{background:var(--pbg,#fbf8f1);color:inherit}.pulpit.dark .uiPop{background:#1c1b19;border-color:#444}.pulpit .uiPop>button{color:inherit}
.pulpit .uiPop>.btn{justify-content:flex-start;border:none;background:none;font-size:14px;padding:9px 10px;border-radius:8px;width:100%}
.pulpit .uiPop>.btn:hover{background:rgba(128,128,128,.15)}
.xfmt.x8{grid-template-columns:repeat(4,1fr)}@media(max-width:560px){.xfmt.x8{grid-template-columns:repeat(2,1fr)}}
.setFind{display:flex;margin:0 0 10px}.setFind input{flex:1;border:1px solid var(--line2);border-radius:9px;padding:8px 12px;background:var(--panel);font-size:14px}
.setFinding .setTabs{opacity:.35;pointer-events:none}.setFinding .stab{display:block!important}.setFinding .setrow.uiNo,.setFinding .stab>p,.setFinding .stab>h4{display:none!important}
.uiMapBtn{margin-left:6px}
.chTitle .uiMapBtn{font-family:var(--ui,inherit);font-size:12px;font-weight:600;color:var(--accent);background:none;border:1px solid color-mix(in srgb,var(--accent) 35%,transparent);border-radius:999px;padding:2px 10px;cursor:pointer;vertical-align:3px;white-space:nowrap;line-height:1.5}`;document.head.appendChild(s)}

/* ---------- 1. ⋯ 메뉴 ---------- */
const IC={
 mgWeek:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13.5v2.5l1.8 1.2"/>',
 mgVer:'<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/><path d="M12 8v4.2l3 1.8"/>',
 mgSide:'<rect x="3.5" y="4.5" width="7.5" height="15" rx="1.5"/><rect x="13" y="4.5" width="7.5" height="15" rx="1.5"/>',
 tHist:'<path d="M4 20h16"/><rect x="5.5" y="11" width="3" height="6.5" rx=".6"/><rect x="10.5" y="6.5" width="3" height="11" rx=".6"/><rect x="15.5" y="13.5" width="3" height="4" rx=".6"/>',
 tAfter:'<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 3v3h6V3M8.8 13l2.2 2.2 4.2-4.4"/>',
 tIllus:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.3 1 2.2h5.2c0-.9.4-1.7 1-2.2A6 6 0 0 0 12 3z"/>',
 tVocab:'<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M8 16.5l4-9 4 9M9.6 13h4.8"/>',
 tVnote:'<path d="M6 3.5h12v17l-6-4-6 4z"/>',
 bExport:'<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13"/>',
 bPrint:'<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="1.8"/><rect x="7" y="13" width="10" height="7.5" rx=".8"/>',
 bSet:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
 tCmd:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
 tTour:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><path d="M12 17.2h.01"/>',
 s2Mode:'<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M9 4.5v15M15 4.5v15"/>',
 s2Tl:'<path d="M3.5 12h17"/><circle cx="7" cy="12" r="1.8"/><circle cx="13" cy="12" r="1.8"/><path d="M7 8V5M13 16v3M18 8V5"/>',
 s2Ft:'<rect x="9" y="3.5" width="6" height="4.5" rx="1"/><rect x="3.5" y="16" width="6" height="4.5" rx="1"/><rect x="14.5" y="16" width="6" height="4.5" rx="1"/><path d="M12 8v4M6.5 16v-4h11v4"/>',
 s2St:'<path d="M4 20h16"/><path d="M6.5 17V11M10.5 17V6M14.5 17v-8M18.5 17v-4"/>',
 bNews:'<path d="M12 3.5l2.3 5.2 5.2 2.3-5.2 2.3L12 18.5l-2.3-5.2L4.5 11l5.2-2.3z"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const GROUPS=[["원고",["mgWeek","mgVer","mgSide","tHist","tAfter"]],["성경 연구",["s2Mode","s2Tl","s2Ft","s2St"]],["내 자료",["tIllus","tVocab","tVnote"]],["내보내기·인쇄",["bExport","bPrint"]],["설정",["bSet"]],["도움말",["tCmd","tTour","bNews"]]];
const GONE=["tMap","tDict","tShare","tSlide","tHs","tAuto","bInstall","mgSet","dvSync","mgImpM"];
const RENAME={bExport:"내보내기",tCmd:"명령 찾기  ⌘K"};
function menu(){const m=$q("#moreMenu");if(!m)return false;const need=["tCmd","mgWeek","dvSync"];if(need.some(id=>!document.getElementById(id)))return false;css();
  m.querySelectorAll(".miLab,.miSep,.uiLab").forEach(x=>x.remove());
  const used=new Set();const frag=document.createDocumentFragment();
  GROUPS.forEach(([lab,ids])=>{const L=document.createElement("div");L.className="uiLab";L.textContent=lab;frag.appendChild(L);
    ids.forEach(id=>{const b=document.getElementById(id);if(!b)return;used.add(id);b.classList.remove("uiGone");if(RENAME[id]){const ic=b.querySelector(".mic");b.textContent="";if(ic)b.appendChild(ic);b.append(RENAME[id])}const ic=b.querySelector(".mic");if(ic&&IC[id]&&!ic.dataset.svg){ic.innerHTML=svg(id);ic.dataset.svg=1;ic.classList.add("uiIc")}frag.appendChild(b)})});
  [...m.querySelectorAll(".mi")].forEach(b=>{if(!used.has(b.id))b.classList.add("uiGone");frag.appendChild(b)});
  m.appendChild(frag);m.dataset.ui=1;return true}

/* ---------- 2. 장 제목 옆 ‘지도’ ---------- */
function mapBtn(){const h=$q("#left .chTitle");if(!h||h.querySelector(".uiMapBtn")||!window.LXMAP)return;if(window.LXBP){try{LXBP.css();LXBP.addBtn()}catch(_){}}const v=h.querySelector(".bpBtn:not(.uiMapBtn)");
  const b=document.createElement("button");b.className="bpBtn uiMapBtn";b.textContent="⌖ 지도";b.title="이 장에 나오는 곳을 지도에서 보기";b.onclick=e=>{e.stopPropagation();try{LXMAP.chapterMap()}catch(_){ck("tMap")}};
  if(v)v.after(b);else h.appendChild(b)}
if(typeof renderLeft==="function"){const o=renderLeft;window.renderLeft=function(){const r=o.apply(this,arguments);setTimeout(mapBtn,20);return r}}

/* ---------- 3. 내보내기 창 ---------- */
function exportCards(){const x=$q(".xfmt");if(!x||x.dataset.ui)return;x.dataset.ui=1;x.classList.add("x8");
  const card=(id,b,s,fn)=>{const e=document.createElement("button");e.id=id;e.innerHTML=`<b>${b}</b><small>${s}</small>`;e.onclick=()=>{closeModal();setTimeout(fn,120)};return e};
  const pr=$q("#xPr");x.appendChild(card("xSlide","자막·주보","예배 자막 · 주보 요약",()=>ck("tSlide")));x.appendChild(card("xShare","사랑방 나눔지","JPG · 카톡 · 인쇄",()=>ck("tShare")));
  const t=$q("#xTxt");if(t){const row=t.closest(".fitem");const c=document.createElement("button");c.id="xTxtC";c.innerHTML=`<b>텍스트</b><small>.txt · 글자만</small>`;c.onclick=()=>t.click();x.appendChild(c);if(row)row.style.display="none"}
  if(pr)x.appendChild(pr)}
if(typeof openExport==="function"){const o=openExport;window.openExport=function(){const r=o.apply(this,arguments);setTimeout(()=>{exportCards();setTimeout(exportCards,60)},0);return r}}

/* ---------- 4. 설정: 백업·기기 / 설정 찾기 ---------- */
function settingsUI(){const tabs=$q(".setTabs");if(!tabs)return;const md=tabs.closest(".modal")||tabs.parentElement;if(md.querySelector(".setFind"))return;css();
  const tb=tabs.querySelector('[data-st="info"]');if(tb)tb.textContent="백업·기기";
  const info=md.querySelector('.stab[data-tab="info"]');
  if(info){const rows=[["자동 백업 폴더","원고가 바뀌면 5분 안에 고른 폴더에 저절로 백업","폴더 정하기","tAuto"],["기기끼리 맞추기","맥과 아이패드에서 설교를 서로 주고받기","연결하기","dvSync"],["설정 옮기기","글꼴·예배 순서 틀·나의 구조 같은 설정만 파일로","열기","mgSet"],["새찬송가 악보 넣기","가진 악보 그림을 이 기기에 넣기","넣기","tHs"]];
    const bi=document.getElementById("bInstall");if(bi&&!bi.classList.contains("hidden"))rows.push(["이 기기에 설치","홈 화면·독에서 앱처럼 열기","설치","bInstall"]);
    const first=info.querySelector(".setrow");const frag=document.createDocumentFragment();
    rows.forEach(([t,s,btn,id])=>{if(!document.getElementById(id))return;const r=document.createElement("div");r.className="setrow";r.innerHTML=`<span class="l">${t}<small>${s}</small></span><button class="btn sm">${btn}</button>`;r.querySelector("button").onclick=()=>{closeModal();setTimeout(()=>ck(id),120)};frag.appendChild(r)});
    if(first)first.after(frag);else info.prepend(frag)}
  const f=document.createElement("div");f.className="setFind";f.innerHTML=`<input type="search" placeholder="설정 찾기 — 예: 글꼴, 악보, 백업" aria-label="설정 찾기">`;tabs.before(f);
  const inp=f.querySelector("input");inp.oninput=()=>{const q=inp.value.trim().toLowerCase();md.classList.toggle("setFinding",!!q);
    md.querySelectorAll(".stab .setrow").forEach(r=>r.classList.toggle("uiNo",!!q&&!r.textContent.toLowerCase().includes(q)))}}
new MutationObserver(()=>{const t=$q(".setTabs");if(t&&!(t.closest(".modal")||document).querySelector(".setFind"))settingsUI();const x=$q(".xfmt");if(x&&!x.dataset.ui)exportCards()}).observe(document.body,{childList:true,subtree:true});

/* ---------- 5. 강단 화면 막대 ---------- */
function dropdown(label,title){const w=document.createElement("span");w.className="uiDrop";w.innerHTML=`<button class="btn sm" title="${title||""}">${label}</button><div class="uiPop" hidden></div>`;
  const b=w.firstChild,p=w.lastChild;b.onclick=e=>{e.stopPropagation();p.hidden=!p.hidden};document.addEventListener("click",e=>{if(!w.contains(e.target))p.hidden=true},true);return {w,p}}
function pulpitBar(){const el=$q(".pulpit");if(!el||el.dataset.ui)return;const bar=el.querySelector(".pbar");if(!bar)return;
  const want=["[data-pg]","[data-f]","[data-d]"];const pr=[...bar.querySelectorAll("button")].find(b=>b.textContent==="프롬프터");const phone=bar.querySelector("[data-rm]");
  if(!pr||!phone)return;el.dataset.ui=1;css();
  const {w,p}=dropdown("보기 ▾","페이지·흐림·밤낮·프롬프터·폰 리모컨");
  const add=(btn,lab)=>{if(!btn)return;if(lab)btn.textContent=lab;btn.addEventListener("click",()=>setTimeout(()=>{if(!btn.hasAttribute("data-f"))p.hidden=true},0));p.appendChild(btn)};
  add(bar.querySelector("[data-pg]"),"페이지로 넘겨 보기");add(bar.querySelector("[data-f]"),"위쪽 흐림");add(bar.querySelector("[data-d]"),"밤 / 낮");add(pr,"프롬프터");add(phone,"폰 리모컨");
  const x=bar.querySelector("[data-x]");bar.insertBefore(w,x)}
new MutationObserver(()=>{const p=$q(".pulpit");if(p&&!p.dataset.ui)setTimeout(pulpitBar,200)}).observe(document.body,{childList:true});

/* ---------- 6. 맨 위 ‘강단 ▾’ ---------- */
function topBar(){const bp=$q("#bPulpit");if(!bp||bp.dataset.ui)return;bp.dataset.ui=1;css();const rh=$q("#bRehearse");
  const {w,p}=dropdown("강단 ▾","설교 원고 보기 · 프롬프터 · 리허설");w.id="uiStage";const top=w.firstChild;top.className="btn";top.id="bStage";
  bp.before(w);bp.style.display="none";if(rh)rh.style.display="none";
  const item=(t,s,fn)=>{const b=document.createElement("button");b.innerHTML=`${t}${s?`<small>${s}</small>`:""}`;b.onclick=()=>{p.hidden=true;fn()};p.appendChild(b)};
  item("설교 원고 보기","큰 글씨",()=>bp.click());
  item("프롬프터","자막기 화면",()=>{bp.click();setTimeout(()=>window.LXP2&&LXP2.openPrompter(),500)});
  if(rh&&!rh.dataset.off)item("리허설","3D 본당",()=>rh.click());
  const st=document.createElement("style");st.textContent=`@media (max-width:560px){#bStage{font-size:0!important;padding-left:10px;padding-right:10px}#bStage::after{content:'강단';font-size:13px}}`;document.head.appendChild(st)}

/* ---------- 7. ⌘K 에 모든 기능 ---------- */
window.LXCMDS=function(){const L=[["이번 주 설교","week",()=>ck("mgWeek")],["판 기록 · 되돌리기","versions history undo",()=>ck("mgVer")],["두 설교 나란히","side compare",()=>ck("mgSide")],
  ["휴지통","trash deleted",()=>{ck("bList");setTimeout(()=>{const b=document.querySelector('.mgTabs [data-v="trash"]');b&&b.click()},200)}],["설교 달력","calendar",()=>{ck("bList");setTimeout(()=>{const b=document.querySelector('.mgTabs [data-v="cal"]');b&&b.click()},200)}],
  ["예전 원고 불러오기","import docx hwpx",()=>ck("mgImpM")],["설정 옮기기","settings export",()=>ck("mgSet")],["기기끼리 맞추기","sync devices",()=>ck("dvSync")],
  ["성경 지도 (이 장)","map",()=>ck("tMap")],["성경 사전 (이스턴)","dictionary",()=>ck("tDict")],["자막·주보 내보내기","slides bulletin",()=>ck("tSlide")],["사랑방 나눔지","sharing",()=>ck("tShare")],
  ["자동 백업 폴더","auto backup",()=>ck("tAuto")],["새찬송가 악보 넣기","hymn scores",()=>ck("tHs")],["프롬프터","prompter teleprompter",()=>{openPulpit();setTimeout(()=>window.LXP2&&LXP2.openPrompter(),500)}],
  ["받아쓰기","dictation voice",()=>window.LXDEV&&LXDEV.start()],["리허설 (3D 본당)","rehearsal",()=>ck("bRehearse")],["이 기기에 설치","install",()=>ck("bInstall")]];
  if(!$q("#bRehearse")||$q("#bRehearse").dataset.off)L.splice(L.findIndex(x=>x[1]==="rehearsal"),1);return L};

function boot(){if(typeof SER==="undefined"||!SER){setTimeout(boot,300);return}const rh=$q("#bRehearse");if(rh&&getComputedStyle(rh).display==="none"&&!rh.dataset.checked){rh.dataset.off=1}if(rh)rh.dataset.checked=1;
  topBar();const ok=menu();mapBtn();if(!ok)setTimeout(boot,400);else{setTimeout(menu,3000);setTimeout(menu,7000)}}
setTimeout(boot,300);
window.LXUI={menu,topBar,pulpitBar,mapBtn};
})();
