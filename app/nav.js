/* 렉시오 · 성경 창 머리 정리 (1.8.1)
   권·장 단추 = 구절 입력칸(창 1:1 ↵) · 한 줄/두 줄 자동 · 글자 크기 ‘가’ 하나로 */
(function(){
const $q=s=>document.querySelector(s);
const E=s=>(typeof esc==="function"?esc(s):String(s==null?"":s));
const get=(k,d)=>{try{return ls.get(k,d)}catch(e){return d}},put=(k,v)=>{try{ls.set(k,v)}catch(e){}};
const unit=b=>b===19?"편":"장";
const label=()=>`${BOOKS[ST.book-1][0]} ${ST.ch}${unit(ST.book)}`;

function css(){if($q("#nvcss"))return;const st=document.createElement("style");st.id="nvcss";st.textContent=`
.lhead .row.nvR1{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}
.nvA,.nvB,.nvC{display:flex;align-items:center;gap:4px;flex:none}
.nvB{gap:6px}.nvC{margin-left:auto}
.nvR1.nv2 .nvB{order:3;flex:1 1 100%;justify-content:space-between}
.nvRef{height:34px;padding:0 12px;border:1px solid var(--line2);border-radius:9px;background:var(--paper);color:var(--ink);font-size:15px;font-weight:600;white-space:nowrap;display:inline-flex;align-items:center;gap:6px}
.nvRef:after{content:"";border:4px solid transparent;border-top:5px solid currentColor;margin-top:5px;opacity:.6}
.nvRef:hover{border-color:var(--accent)}
.nvIn{height:34px;width:150px;padding:0 10px;border:1.5px solid var(--accent);border-radius:9px;background:var(--paper);color:var(--ink);font-size:15px;outline:none}
.nvB #primSel{max-width:130px;height:34px}
.nvB .seg button{height:32px}
.nvC .iconbtn,.nvZ,.nvC .rmBtn{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;padding:0;border-radius:9px}
.nvZ{border:1px solid transparent;background:transparent;color:var(--ink2);font-size:15px;font-weight:700}
.nvZ:hover{background:var(--accentSoft)}
.nvC .rmBtn{border:1px solid var(--line2);background:var(--paper);color:var(--ink2)}
.nvC .rmBtn.on{background:var(--accent);border-color:var(--accent);color:#fff}
.nvC .rmBtn svg{width:17px;height:17px}
.lhead .row.nvHide{display:none}
.nvPop{position:fixed;z-index:60;background:var(--paper);border:1px solid var(--line2);border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.18);padding:10px;width:340px;max-width:calc(100vw - 16px);max-height:min(70vh,520px);overflow:auto;font-size:13px;color:var(--ink)}
.nvHint{padding:7px 10px;border-radius:8px;background:var(--accentSoft);color:var(--accent);font-weight:600;font-size:13px}
.nvHint.no{background:transparent;color:var(--ink3);font-weight:400;padding:4px 2px}
.nvLab{display:flex;align-items:center;font-size:11.5px;font-weight:700;color:var(--ink3);margin:10px 0 5px}
.nvLab a{margin-left:auto;font-weight:600;color:var(--accent);cursor:pointer}
.nvChips{display:flex;flex-wrap:wrap;gap:4px}
.nvChips button{border:1px solid var(--line);background:var(--paper);color:var(--ink2);border-radius:999px;padding:3px 10px;font-size:12.5px}
.nvGrid{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
.nvGrid.bk{grid-template-columns:repeat(6,1fr)}
.nvGrid button{height:30px;border:1px solid var(--line);background:var(--paper);color:var(--ink2);border-radius:7px;font-size:12.5px;font-variant-numeric:tabular-nums;padding:0}
.nvGrid button.on{background:var(--accent);border-color:var(--accent);color:#fff}
.nvGrid button:hover:not(.on),.nvChips button:hover{border-color:var(--accent);color:var(--accent)}
.nvZP{width:250px}
.nvZR{display:flex;align-items:center;gap:8px;padding:6px 2px}
.nvZR span{flex:1;color:var(--ink2)}.nvZR b{min-width:26px;text-align:center;font-variant-numeric:tabular-nums}
.nvZR button{width:32px;height:30px;border:1px solid var(--line2);background:var(--paper);border-radius:7px;color:var(--ink)}
.stabs [data-zs]{display:none!important}
body.rmode .vsplit{display:none!important}
`;document.head.appendChild(st)}

/* ---------- 최근 본 곳 ---------- */
function remember(){const L=get("sw.navRecent",[]).filter(x=>!(x[0]===ST.book&&x[1]===ST.ch));L.unshift([ST.book,ST.ch]);put("sw.navRecent",L.slice(0,9))}

/* ---------- 머리 다시 놓기 ---------- */
function tidy(){const H=$q("#left .lhead");if(!H||H.dataset.nv)return;const rows=H.querySelectorAll(":scope > .row");const r1=rows[0],r2=rows[1];if(!r1)return;
  H.dataset.nv=1;css();
  const pv=$q("#pv"),nx=$q("#nx"),bk=$q("#bkSel"),ch=$q("#chSel"),find=$q("#findBtn"),seg=r1.querySelector(".seg"),prim=$q("#primSel");
  const A=document.createElement("div");A.className="nvA";const B=document.createElement("div");B.className="nvB";const C=document.createElement("div");C.className="nvC";
  const ref=document.createElement("button");ref.className="nvRef";ref.type="button";ref.textContent=label();ref.title="구절로 바로 가기 — 예: 창 1:1 (단축키 /)";ref.onclick=()=>openRef();
  if(pv)A.appendChild(pv);A.appendChild(ref);if(nx)A.appendChild(nx);
  if(prim){[...prim.options].forEach(o=>{o.textContent=o.textContent.replace(/\s*·\s*원어연결$/,"")});prim.title="번역본";B.appendChild(prim)}if(seg)B.appendChild(seg);
  if(find)C.appendChild(find);const z=document.createElement("button");z.className="nvZ";z.type="button";z.textContent="가";z.title="글자 크기";z.onclick=()=>openZoom(z);C.appendChild(z);
  const rm=H.querySelector(".rmBtn");if(rm)C.appendChild(rm);
  const keep=[bk,ch].filter(Boolean);[...r1.children].forEach(x=>{if(!keep.includes(x))x.remove()});keep.forEach(x=>{x.hidden=true;x.style.display="none";H.appendChild(x)});
  r1.classList.add("nvR1");r1.append(A,B,C);
  if(r2){const vis=[...r2.children].some(x=>x.matches("button,select,.seg")&&x.offsetParent!==null);r2.classList.toggle("nvHide",!vis)}
  const chr=H.querySelector(".chRow");if(chr)chr.remove();
  document.querySelectorAll(".stabs .t").forEach(b=>{const t=b.dataset.t;if(t==="occ"){b.textContent="용례";b.title="용례·관련 구절"}else if(t==="ana"){b.textContent="분석";b.title="원문 분석"}});
  fit();}
function fit(){const r1=$q(".nvR1");if(!r1)return;r1.classList.remove("nv2");const kids=[...r1.children].filter(k=>k.offsetParent!==null);const w=kids.reduce((s,k)=>s+k.getBoundingClientRect().width,0)+(kids.length-1)*8;r1.classList.toggle("nv2",w>r1.clientWidth+1)}
new ResizeObserver(()=>fit()).observe(document.documentElement);

/* ---------- 구절 입력 ---------- */
let POP=null;
function closePop(){if(POP){POP.remove();POP=null}const i=$q(".nvIn");if(i){const b=$q(".nvRef");if(b)b.style.display="";i.remove()}document.removeEventListener("pointerdown",outside,true)}
function outside(e){if(POP&&(POP.contains(e.target)||e.target.closest(".nvIn,.nvRef,.nvZ")))return;closePop()}
function place(anchor,pop){const r=anchor.getBoundingClientRect();const w=pop.offsetWidth;let x=Math.min(r.left,innerWidth-w-8);pop.style.left=Math.max(8,x)+"px";pop.style.top=(r.bottom+6)+"px"}
function parse(t){t=String(t||"").trim();if(!t)return null;
  if(/^\d{1,3}(\s*[:：.]\s*\d{1,3}(\s*[-~]\s*\d{1,3})?)?$/.test(t))t=BOOKS[ST.book-1][1]+" "+t;
  let R=window.LXT&&LXT.parseRefAny?LXT.parseRefAny(t):null;if(R)return R;
  const nm=t.replace(/\s/g,"");const b=typeof BOOKMAP!=="undefined"?BOOKMAP[nm]:null;if(b)return{b,c:1,v1:0,v2:0};return null}
function says(R){return `${BOOKS[R.b-1][0]} ${R.c}${unit(R.b)}${R.v1?` ${R.v1}${R.v2&&R.v2!==R.v1?"~"+R.v2:""}절`:""}`}
function go(R){closePop();if(window.LXT&&LXT.jumpTo)LXT.jumpTo(R);else{ST.book=R.b;ST.ch=R.c;renderLeft()}}
function openRef(){closePop();const b=$q(".nvRef");if(!b)return;
  const inp=document.createElement("input");inp.className="nvIn";inp.placeholder="창 1:1";inp.setAttribute("aria-label","구절로 가기");inp.autocomplete="off";inp.spellcheck=false;
  b.style.display="none";b.after(inp);inp.focus();
  POP=document.createElement("div");POP.className="nvPop";document.body.appendChild(POP);let view="ch",vb=ST.book;
  const draw=()=>{const q=inp.value.trim();const R=parse(q);const rec=get("sw.navRecent",[]).filter(x=>!(x[0]===ST.book&&x[1]===ST.ch)).slice(0,6);
    let body="";
    if(q)body+=R?`<div class="nvHint">엔터 → ${E(says(R))}로 이동</div>`:`<div class="nvHint no">예: 창 1:1 · 요 3:16-18 · 시 23 · 창세기 1장 1절</div>`;
    else body+=`<div class="nvHint no">책 이름과 장·절을 치고 엔터 — 예: 창 1:1, 요 3:16</div>`;
    if(rec.length&&!q)body+=`<div class="nvLab">최근 본 곳</div><div class="nvChips">${rec.map(([bb,cc])=>`<button data-go="${bb},${cc}">${E(BOOKS[bb-1][1])} ${cc}</button>`).join("")}</div>`;
    const fl=q&&!R?q.replace(/\s/g,""):"";
    if(view==="bk"||fl){const bl=BOOKS.map((x,i)=>[x,i+1]).filter(([x])=>!fl||x[0].startsWith(fl)||x[1].startsWith(fl));
      body+=`<div class="nvLab">${fl?"맞는 책":"책 고르기"}${fl?"":`<a data-v="ch">‹ ${E(BOOKS[vb-1][0])}</a>`}</div>`;
      const part=(a,z,t)=>{const L=bl.filter(([,i])=>i>=a&&i<=z);return L.length?`<div class="nvLab" style="margin-top:6px">${t}</div><div class="nvGrid bk">${L.map(([x,i])=>`<button data-bk="${i}" class="${i===ST.book?"on":""}" title="${E(x[0])}">${E(x[1])}</button>`).join("")}</div>`:""};
      body+=part(1,39,"구약")+part(40,66,"신약");if(!bl.length)body+=`<div class="nvHint no">그런 이름의 책이 없습니다</div>`}
    else{const n=BOOKS[vb-1][2];body+=`<div class="nvLab">${E(BOOKS[vb-1][0])} · ${n}${unit(vb)}<a data-v="bk">다른 책 고르기</a></div><div class="nvGrid">${Array.from({length:n},(_,i)=>`<button data-go="${vb},${i+1}" class="${vb===ST.book&&i+1===ST.ch?"on":""}">${i+1}</button>`).join("")}</div>`}
    POP.innerHTML=body;place(inp,POP)};
  draw();inp.oninput=draw;
  inp.onkeydown=e=>{if(e.key==="Escape"){e.preventDefault();closePop();return}if(e.key==="Enter"){e.preventDefault();const R=parse(inp.value);if(R)go(R);else if(inp.value.trim()){POP.querySelector(".nvHint")&&(POP.querySelector(".nvHint").textContent="찾을 수 없는 구절입니다 — 예: 창 1:1");}}};
  POP.addEventListener("pointerdown",e=>{if(e.target.closest("button,a"))e.preventDefault()});
  POP.onclick=e=>{const g=e.target.closest("[data-go]");if(g){const[bb,cc]=g.dataset.go.split(",").map(Number);go({b:bb,c:cc,v1:0,v2:0});return}
    const k=e.target.closest("[data-bk]");if(k){vb=+k.dataset.bk;view="ch";inp.value="";draw();inp.focus();return}
    const v=e.target.closest("[data-v]");if(v){view=v.dataset.v;draw();inp.focus()}};
  setTimeout(()=>document.addEventListener("pointerdown",outside,true),0)}

/* ---------- 글자 크기 ---------- */
function openZoom(btn){if(POP&&POP.classList.contains("nvZP")){closePop();return}closePop();POP=document.createElement("div");POP.className="nvPop nvZP";document.body.appendChild(POP);
  const draw=()=>{POP.innerHTML=`<div class="nvZR"><span>성경 글자</span><button data-z="r,-1" aria-label="성경 글자 작게">−</button><b>${S.readSize}</b><button data-z="r,1" aria-label="성경 글자 크게">+</button></div><div class="nvZR"><span>연구 창 글자</span><button data-z="s,-1" aria-label="연구 창 글자 작게">−</button><b>${S.studySize}</b><button data-z="s,1" aria-label="연구 창 글자 크게">+</button></div>`;place(btn,POP)};
  draw();POP.onclick=e=>{const b=e.target.closest("[data-z]");if(!b)return;const[k,d]=b.dataset.z.split(",");if(k==="r")S.readSize=Math.max(14,Math.min(30,S.readSize+(+d)));else S.studySize=Math.max(12,Math.min(24,S.studySize+(+d)));applySettings();try{ls.set("sw.settings",S)}catch(x){}draw()};
  setTimeout(()=>document.addEventListener("pointerdown",outside,true),0)}

/* ---------- 단축키 · 검색창에서도 구절 ---------- */
document.addEventListener("keydown",e=>{const t=e.target;const typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if(t&&t.id==="fq"&&e.key==="Enter"){const R=parse(t.value);if(R&&/\d/.test(t.value)){e.preventDefault();e.stopImmediatePropagation();go(R)}return}
  if(((e.key==="/"&&!typing)||((e.metaKey||e.ctrlKey)&&(e.key==="l"||e.key==="L")))&&$q(".nvRef")&&$q(".nvRef").offsetParent!==null&&!(($q("#scrim")&&getComputedStyle($q("#scrim")).display!=="none"))){e.preventDefault();openRef()}},true);

/* ---------- 연결 ---------- */
const _rl=window.renderLeft;
if(typeof _rl==="function")window.renderLeft=function(){closePop();const r=_rl.apply(this,arguments);try{tidy();remember();if(ST.book===19){const h=$q('#left .chTitle');const t=h&&[...h.childNodes].find(x=>x.nodeType===3&&/장\s*$/.test(x.nodeValue));if(t)t.nodeValue=t.nodeValue.replace(/장(\s*)$/,'편$1')}}catch(e){console.warn(e)}return r};
let n=0;const iv=setInterval(()=>{n++;tidy();const v=$q("#vsplit");v&&v.removeAttribute("title");if(n>20)clearInterval(iv)},500);
window.LXNAV={openRef,fit};
})();
