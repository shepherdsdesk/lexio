/* 렉시오 — 원문 분석 (MACULA Hebrew·Greek, CC BY 4.0)
   절마다 원문 낱말의 문법·역할, 대명사가 가리키는 말을 보여 줍니다. */
(function(){
"use strict";
const CACHE={},KO={v:null,p:null};
const $q=s=>document.querySelector(s);
const e_=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function book(b){if(CACHE[b])return CACHE[b];return CACHE[b]=fetch("macula/"+b+".json").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete CACHE[b];return null})}
function ko(){if(KO.v)return Promise.resolve(KO.v);if(!KO.p)KO.p=fetch("lex-ko.json").then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>KO.v=j);return KO.p}
const FN={w:"그리고 (접속사 와우)",l:"~에게, ~을 위하여 (전치사 레)",b:"~안에, ~으로 (전치사 베)",k:"~처럼, ~같이 (전치사 케)",a:"그 (정관사)",q:"~인가? (의문의 헤)",x:"(덧붙은 글자)",n:"(덧붙은 눈)",e:"그것 (강세 접미사)",d:"~로 (방향의 헤)"};
function sufKo(c){const p=c[0],g=c[1],n=c[2];if(p==="1")return n==="p"?"우리":"나";if(p==="2")return (n==="p"?"너희":"너")+(g==="f"?"(여)":"");if(p==="3")return n==="p"?(g==="f"?"그녀들":"그들"):(g==="f"?"그녀·그것":"그·그것");return "대명 접미사"}
function koOf(s){if(s&&s[0]==="~"){const c=s.slice(1);return [c[0]==="S"?sufKo(c.slice(1))+" (접미 대명사)":(FN[c]||""),""]}const v=KO.v&&KO.v[s];if(!v)return ["",""];return Array.isArray(v)?v:[v,""]}

/* ---------- 문법 풀이 ---------- */
const GC={N:"주격",G:"속격",D:"여격",A:"대격",V:"호격"},GN={S:"단수",P:"복수"},GG={M:"남성",F:"여성",N:"중성"};
const GT={P:"현재",I:"미완료",F:"미래",A:"부정과거",R:"완료",L:"과거완료"};
const GV={A:"능동",M:"중간",P:"수동",E:"중간/수동",D:"중간(디포넌트)",O:"수동(디포넌트)",N:"중간/수동(디포넌트)",Q:"수동",X:"없음"};
const GM={I:"직설법",S:"가정법",O:"희구법",M:"명령법",N:"부정사",P:"분사",R:"명령법(분사)"};
const GP={P:"인칭대명사",R:"관계대명사",D:"지시대명사",C:"상호대명사",F:"재귀대명사",K:"상관대명사",I:"의문대명사",X:"부정대명사",Q:"상관·의문대명사",S:"소유대명사"};
const GW={N:"명사",A:"형용사",T:"관사",V:"동사",CONJ:"접속사",PREP:"전치사",ADV:"부사",PRT:"불변화사",COND:"조건 접속사",INJ:"감탄사",HEB:"히브리어 음역",ARAM:"아람어 음역"};
function cng(x){if(!x)return "";const m=x.match(/^([NGDAV])([SP])([MFN])?/);if(!m)return "";return [GC[m[1]],GG[m[3]],GN[m[2]]].filter(Boolean).join(" ")}
function grk(mo){
  if(!mo)return "";const p=mo.split("-");const h=p[0];
  if(h==="V"){const t=p[1]||"";const m=t.match(/^(2?)([PIFARL])([A-Z])([A-Z])/);if(!m)return "동사";
    let s="동사 · "+(m[1]?"제2 ":"")+GT[m[2]]+" "+(GV[m[3]]||"")+" "+(GM[m[4]]||"");
    const r=p[2]||"";const pn=r.match(/^([123])([SP])/);if(pn)s+=" · "+pn[1]+"인칭 "+GN[pn[2]];else if(r)s+=" · "+cng(r);return s.replace(/\s+/g," ")}
  if(GP[h]){const r=p[1]||"";const pn=r.match(/^([123])([NGDAV])?([SP])?/);if(pn&&h!=="S")return GP[h]+" · "+pn[1]+"인칭 "+[GC[pn[2]],GN[pn[3]]].filter(Boolean).join(" ");
    if(h==="S"){return GP[h]+" · "+r[0]+"인칭"}return GP[h]+" · "+cng(r)}
  if(h==="N"||h==="A"||h==="T"){const r=p[1]||"";if(/^PRI|^LI|^OI|^NUI/.test(r))return GW[h]+(r==="PRI"?" · 고유명사(격변화 없음)":" · 격변화 없음");return GW[h]+" · "+cng(r)+(p[2]==="C"?" · 비교급":p[2]==="S"?" · 최상급":"")}
  return GW[h]||mo}
const HS={qal:"칼",niphal:"니팔",piel:"피엘",pual:"푸알",hiphil:"히필",hophal:"호팔",hithpael:"히트파엘",polel:"폴렐",polal:"폴랄",hithpolel:"히트폴렐",poel:"포엘",poal:"포알",pilpel:"필펠",polpal:"폴팔",hithpalpel:"히트팔펠",pulal:"풀랄",palel:"팔렐",pealal:"페알랄",nithpael:"니트파엘",pilel:"필렐","qal passive":"칼 수동",
  peal:"페알",peil:"페일",pael:"파엘",haphel:"하펠",aphel:"아펠",shaphel:"샤펠",saphel:"사펠",hithpeel:"히트페엘",hithpaal:"히트파알",ithpeel:"이트페엘",ithpaal:"이트파알",hishtaphel:"히쉬타펠",ithpoel:"이트포엘"};
const HT={p:"완료(카탈)",q:"연속 완료(웨카탈)",i:"미완료(이크톨)",w:"연속 미완료(와이크톨)",h:"청유형",j:"지시형",v:"명령형",r:"능동 분사",s:"수동 분사",a:"부정사 절대형",c:"부정사 연계형"};
const HP={1:"1인칭",2:"2인칭",3:"3인칭"},HG={m:"남성",f:"여성",c:"공성",b:"양성"},HN={s:"단수",p:"복수",d:"쌍수"},HST={a:"절대형",c:"연계형",d:"한정형"};
function heb(mo,stem){
  if(!mo)return "";const c=mo[0],t=mo[1]||"";
  const pgn=s=>[HP[s[0]],HG[s[1]],HN[s[2]]].filter(Boolean).join(" ");
  const gns=s=>[HG[s[0]],HN[s[1]],HST[s[2]]].filter(Boolean).join(" ");
  if(c==="V"){const ty=mo[2];let s="동사 · "+(HS[stem]||stem||"")+" "+(HT[ty]||"");const rest=mo.slice(3);
    if("rs".includes(ty))s+=" · "+gns(rest);else if(!"ac".includes(ty))s+=" · "+pgn(rest);return s.replace(/\s+/g," ").replace(/ · $/,"")}
  if(c==="N")return (t==="p"?"고유명사":t==="g"?"민족명사":"명사")+" · "+gns(mo.slice(2));
  if(c==="A")return ({a:"형용사",c:"기수",o:"서수",g:"민족 형용사"}[t]||"형용사")+" · "+gns(mo.slice(2));
  if(c==="P")return ({d:"지시대명사",f:"부정대명사",i:"의문대명사",p:"인칭대명사",r:"관계대명사"}[t]||"대명사")+(t==="p"?" · "+pgn(mo.slice(2)):"");
  if(c==="S")return t==="p"?"접미 대명사 · "+pgn(mo.slice(2)):({d:"방향의 헤",h:"덧붙은 헤",n:"덧붙은 눈"}[t]||"접미사");
  if(c==="R")return t==="d"?"전치사(+관사)":"전치사";
  if(c==="C")return "접속사";if(c==="D")return "부사";
  if(c==="T")return ({a:"긍정어",d:"정관사",e:"권유어",i:"의문사",j:"감탄사",m:"지시어",n:"부정어",o:"목적격 표지(에트)",r:"관계사"}[t]||"불변화사");
  return mo}
const ROLE={s:"주어",v:"동사",vc:"연결 동사",o:"목적어",o2:"둘째 목적어",io:"간접 목적어",p:"서술어",adv:"부사어",aux:"보조어"};

/* ---------- 화면 ---------- */
function css(){if($q("#anaCss"))return;const st=document.createElement("style");st.id="anaCss";st.textContent=`
.anaHd{display:flex;align-items:center;gap:6px;margin-bottom:8px}.anaHd b{font-size:14px}.anaHd .sp{flex:1}
.anaHd button{border:1px solid var(--line);background:var(--card,#fff);border-radius:7px;width:30px;height:28px;color:var(--ink2)}
.anaTx{padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--accentSoft);line-height:2;font-size:19px;margin-bottom:8px}
.anaTx.heb{direction:rtl;text-align:right;font-family:"SBL Hebrew","Ezra SIL","Noto Serif Hebrew",serif;font-size:22px}
.anaTx.grk{font-family:"SBL Greek","Gentium Plus","Noto Serif",serif}
.anaTx span{cursor:pointer;border-radius:4px;padding:0 1px}.anaTx span:hover,.anaTx span.on{background:var(--accent);color:#fff}
.anaTx span.rf{box-shadow:inset 0 -2px 0 var(--accent)}
.anaOpt{display:flex;gap:6px;align-items:center;margin-bottom:8px;font-size:12px;color:var(--ink3)}
.anaRows{display:flex;flex-direction:column;gap:4px}
.anaR{display:grid;grid-template-columns:minmax(70px,1fr) 1.2fr 1.6fr;gap:2px 10px;padding:7px 10px;border:1px solid var(--line);border-radius:8px;align-items:baseline;cursor:pointer}
.anaR.on{border-color:var(--accent);background:var(--accentSoft)}
.anaR .ow{font-size:17px;grid-row:span 2}.anaR .ow.heb{direction:rtl;text-align:right;font-family:"SBL Hebrew","Ezra SIL","Noto Serif Hebrew",serif;font-size:19px}
.anaR .ow.grk{font-family:"SBL Greek","Gentium Plus","Noto Serif",serif}
.anaR .ko{font-weight:700;font-size:13px}.anaR .en{font-size:12px;color:var(--ink3)}
.anaR .gm{font-size:12px;color:var(--ink2)}.anaR .rl{display:inline-block;font-size:11px;font-weight:700;color:var(--accent);border:1px solid var(--accent);border-radius:5px;padding:0 4px;margin-right:4px}
.anaR .ref{grid-column:2/4;font-size:12.5px;color:var(--ink2)}.anaR .ref a{color:var(--accent);cursor:pointer;text-decoration:underline dotted}
.anaR .ref .w{font-family:"SBL Greek","SBL Hebrew","Noto Serif",serif}
.anaR .lk{grid-column:2/4;font-size:11.5px}.anaR .lk a{color:var(--ink3);cursor:pointer;margin-right:10px;text-decoration:underline dotted}
.anaSum{font-size:12.5px;color:var(--ink2);margin:0 0 8px;padding:7px 10px;border-radius:8px;background:var(--bg2,rgba(0,0,0,.03))}
.anaSrc{font-size:11px;color:var(--ink3);margin-top:10px}
@media (max-width:700px){.anaR{grid-template-columns:1fr 1.4fr}.anaR .ow{grid-row:auto}.anaR .gm,.anaR .ref,.anaR .lk{grid-column:1/3}}
`;document.head.appendChild(st)}
function curV(){return (ST.sel&&ST.sel.a)||ST.anaV||1}
function sep(a,H){a=a||"";if(H)return a;return /\s$/.test(a)?a:a+" "}
function groupWords(arr){const g=[];for(const e of arr){const last=g[g.length-1];if(last&&last.n===e[0])last.p.push(e);else g.push({n:e[0],p:[e]})}return g}
function refTxt(r,b){if(!r)return "";return r.map(x=>{const bb=x[4]||b;const lab=(bb===ST.book?"":BOOKS[bb-1][1]+" ")+x[2]+":"+x[3];
  return `<bdi class="w">${e_(x[0])}</bdi> (${e_(x[1])}) <a data-j="${bb}.${x[2]}.${x[3]}">${lab}</a>`}).join(", ")}
async function render(B){
  css();const b=ST.book,c=ST.ch,v=curV();const H=b<=39;
  B.innerHTML=`<div class="empty">원문 분석 자료를 불러오는 중…</div>`;
  const [d]=await Promise.all([book(b),ko()]);
  if(ST.tab!=="ana"||ST.book!==b||ST.ch!==c||curV()!==v)return;
  if(!d){B.innerHTML=`<div class="empty">원문 분석 자료를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</div>`;return}
  const arr=d[c+"."+v];const maxV=Object.keys(d).filter(k=>k.split(".")[0]==c).length;
  const hd=`<div class="anaHd"><button data-st="-1" title="앞 절">‹</button><b>${e_(BOOKS[b-1][0])} ${c}:${v}</b><span class="muted small">원문 분석 · ${H?"히브리어(WLC)":"헬라어(SBLGNT)"}</span><span class="sp"></span><button data-st="1" title="다음 절">›</button></div>`;
  if(!arr){B.innerHTML=hd+`<div class="empty">이 절은 원문 분석 자료에 없습니다. (본문 절 구분이 다를 수 있습니다)</div>`;wire(B,maxV);return}
  const G=groupWords(arr),cls=H?"heb":"grk";
  const refs=arr.filter(e=>e[7]);
  const tx=G.map((g,i)=>`<span data-i="${i}" class="${g.p.some(e=>e[7])?"rf":""}">${e_(g.p.map(e=>e[1]).join(""))}</span>${e_(sep(g.p[g.p.length-1][2],H))}`).join("");
  const sum=refs.length?`<div class="anaSum">이 절에서 가리키는 말이 있는 낱말 <b>${refs.length}</b>개 — `+refs.slice(0,4).map(e=>`<b><bdi>${e_(e[1])}</bdi></b>(${e_(e[5])}) → <bdi>${e_(e[7][0][0])}</bdi>(${e_(e[7][0][1])})`).join(" · ")+(refs.length>4?" …":"")+`</div>`:"";
  const rows=G.map((g,i)=>`<div class="anaR" data-i="${i}">`+g.p.map((e,k)=>{
      const s=e[3];let [kg,kp]=koOf(s);if(window.LXLANG==="en"){kg=s&&s[0]==="~"?"":"";kp=""}const gm=H?heb(e[4],e[9]):grk(e[4]);
      return `${k?"<div style='grid-column:1/4;border-top:1px dashed var(--line);margin:3px 0'></div>":""}<div class="ow ${cls}">${e_(e[1])}</div>
       <div><div class="ko">${e_(kg||e[5]||"—")}</div><div class="en">${e_(e[5]||"")}${kp?" · "+e_(kp):""}</div></div>
       <div class="gm">${e[6]&&ROLE[e[6]]&&e[6]!=="v"?`<span class="rl">${ROLE[e[6]]}</span>`:""}${e_(gm)}</div>
       ${e[7]?`<div class="ref">↳ 가리키는 말: ${refTxt(e[7],b)}</div>`:""}
       ${e[8]?`<div class="ref">↳ 주어: ${refTxt(e[8],b)}</div>`:""}
       ${s&&s[0]!=="~"?`<div class="lk"><a data-s="${s}">원어 사전 ${s}</a></div>`:""}`}).join("")+`</div>`).join("");
  B.innerHTML=hd+`<div class="anaTx ${cls}">${tx}</div>`+sum+`<div class="anaOpt">낱말을 누르면 아래 풀이로 이동합니다 · 밑줄 = 가리키는 말이 있는 낱말</div><div class="anaRows">${rows}</div>
   <div class="anaSrc">자료: MACULA ${H?"Hebrew (WLC)":"Greek (SBLGNT)"} © Biblica, CC BY 4.0 · 한글 뜻은 렉시오 원어 사전 기준</div>`;
  wire(B,maxV)}
function wire(B,maxV){
  B.querySelectorAll("[data-st]").forEach(x=>x.onclick=()=>{const v=curV()+(+x.dataset.st);if(v<1||v>maxV)return;ST.anaV=v;ST.sel={a:v,b:v};try{saveView()}catch(_){}
    try{renderLeft()}catch(_){}render(B);setTimeout(()=>{const el=document.querySelector(`#left [data-v="${v}"]`);el&&el.scrollIntoView({block:"center"})},40)});
  B.querySelectorAll(".anaTx span[data-i]").forEach(x=>x.onclick=()=>{const i=x.dataset.i;B.querySelectorAll(".anaTx span.on,.anaR.on").forEach(y=>y.classList.remove("on"));x.classList.add("on");
    const r=B.querySelector(`.anaR[data-i="${i}"]`);if(r){r.classList.add("on");r.scrollIntoView({block:"nearest",behavior:"smooth"})}});
  B.querySelectorAll(".anaR").forEach(r=>r.onclick=ev=>{if(ev.target.closest("a"))return;const i=r.dataset.i;B.querySelectorAll(".anaTx span.on,.anaR.on").forEach(y=>y.classList.remove("on"));r.classList.add("on");const t=B.querySelector(`.anaTx span[data-i="${i}"]`);t&&t.classList.add("on")});
  B.querySelectorAll("a[data-s]").forEach(a=>a.onclick=()=>{ST.word=a.dataset.s;ST.tab="orig";try{saveView()}catch(_){}renderStudyTabs();renderStudy()});
  B.querySelectorAll("a[data-j]").forEach(a=>a.onclick=()=>{const [b,c,v]=a.dataset.j.split(".").map(Number);ST.anaV=v;(window.LXT&&LXT.jumpTo||jumpTo)(b,c,v);setTimeout(()=>{ST.tab="ana";renderStudyTabs();renderStudy()},60)});
}
/* 절을 고르면 분석도 따라가기 */
if(typeof renderSelbar==="function"){const o=renderSelbar;window.renderSelbar=function(){const r=o.apply(this,arguments);try{if(ST.tab==="ana"&&ST.sel&&ST.sel.a!==ST._anaLast){ST._anaLast=ST.sel.a;const B=$q("#sbody");B&&render(B)}}catch(_){}return r}}
window.LXANA={render,heb,grk};
})();
