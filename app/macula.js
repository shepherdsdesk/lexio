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
  css();synCss();const b=ST.book,c=ST.ch,v=curV();const H=b<=39;
  B.innerHTML=`<div class="empty">원문 분석 자료를 불러오는 중…</div>`;
  const [d]=await Promise.all([book(b),ko()]);
  if(ST.tab!=="ana"||ST.book!==b||ST.ch!==c||curV()!==v)return;
  if(!d){B.innerHTML=`<div class="empty">원문 분석 자료를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</div>`;return}
  const arr=d[c+"."+v];const maxV=Object.keys(d).filter(k=>k.split(".")[0]==c).length;
  const hd=`<div class="anaHd"><button data-st="-1" title="앞 절">‹</button><b>${e_(BOOKS[b-1][0])} ${c}:${v}</b><span class="muted small">${H?"히브리어(WLC)":"헬라어(SBLGNT)"}</span><span class="sp"></span><span class="seg sm anaMode"><button data-am="w" class="${ST.anaMode==="s"?"":"on"}">낱말 풀이</button><button data-am="s" class="${ST.anaMode==="s"?"on":""}">문장 구조도</button></span><button data-st="1" title="다음 절">›</button></div>`;
  if(ST.anaMode==="s"){B.innerHTML=hd+`<div class="empty">문장 구조를 불러오는 중…</div>`;wire(B,maxV);return renderSyn(B,hd,b,c,v,maxV)}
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
  B.querySelectorAll("[data-am]").forEach(x=>x.onclick=()=>{ST.anaMode=x.dataset.am;try{ls.set("sw.anaMode",ST.anaMode)}catch(_){}render(B)});
  B.querySelectorAll("[data-st]").forEach(x=>x.onclick=()=>{const v=curV()+(+x.dataset.st);if(v<1||v>maxV)return;ST.anaV=v;ST.sel={a:v,b:v};try{saveView()}catch(_){}
    try{renderLeft()}catch(_){}render(B);setTimeout(()=>{const el=document.querySelector(`#left [data-v="${v}"]`);el&&el.scrollIntoView({block:"center"})},40)});
  B.querySelectorAll(".anaTx span[data-i]").forEach(x=>x.onclick=()=>{const i=x.dataset.i;B.querySelectorAll(".anaTx span.on,.anaR.on").forEach(y=>y.classList.remove("on"));x.classList.add("on");
    const r=B.querySelector(`.anaR[data-i="${i}"]`);if(r){r.classList.add("on");r.scrollIntoView({block:"nearest",behavior:"smooth"})}});
  B.querySelectorAll(".anaR").forEach(r=>r.onclick=ev=>{if(ev.target.closest("a"))return;const i=r.dataset.i;B.querySelectorAll(".anaTx span.on,.anaR.on").forEach(y=>y.classList.remove("on"));r.classList.add("on");const t=B.querySelector(`.anaTx span[data-i="${i}"]`);t&&t.classList.add("on")});
  B.querySelectorAll("a[data-s]").forEach(a=>a.onclick=()=>{ST.word=a.dataset.s;ST.tab="orig";try{saveView()}catch(_){}renderStudyTabs();renderStudy()});
  B.querySelectorAll("a[data-j]").forEach(a=>a.onclick=()=>{const [b,c,v]=a.dataset.j.split(".").map(Number);ST.anaV=v;jumpTo(b,c,v);setTimeout(()=>{ST.tab="ana";renderStudyTabs();renderStudy()},60)});
}
/* ---------- 문장 구조도 ---------- */
const SYN={};
function synBook(b){if(SYN[b])return SYN[b];return SYN[b]=fetch("syntax/"+b+".json").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete SYN[b];return null})}
const PR={s:"주어",v:"동사",vc:"연결 동사",o:"목적어",o2:"둘째 목적어",io:"간접 목적어",p:"서술어",adv:"부사어",pp:"전치사구",aux:"보조어",cj:"접속어",x:""};
const CR={adv:"부사절",o:"목적어절",s:"주어절",p:"서술절",io:"간접 목적어절",o2:"둘째 목적어절",v:"동사절"};
function clLabel(cl,top){let r=cl.r||"";let t="";
  if(r.startsWith("mod:")){const k=r.slice(4);t=(PR[k]?PR[k]+"을(를) 꾸미는 절":"꾸미는 절").replace("어을(를)","어를").replace("구을(를)","구를")}else t=CR[r]||(top?"주절":"");
  const m=cl.m==="P"?"분사":cl.m==="N"?"부정사":"";return [t,m].filter(Boolean).join(" · ")}
function koPhrase(st){if(!st||window.LXLANG==="en")return "";const out=[];for(const s of st.split(" ")){if(/^(G846|G3739|G3588|H853|H834)$/.test(s))continue;const g=(koOf(s)[0]||"").split(/[,;·]/)[0].trim();if(g&&!out.includes(g))out.push(g)}return out.slice(0,4).join(" / ")}
function hasV(node,x){if(Array.isArray(node))return x>=node[3]&&x<=node[4];return node.p.some(p=>hasV(p,x))}
function chip(p,cur,multi){const [r,tx,gl,a,z,st]=p;const on=cur>=a&&cur<=z;const k=koPhrase(st);
  return `<span class="syP r-${r}${multi?(on?" cur":" dim"):""}">${PR[r]?`<i>${PR[r]}</i>`:""}<b>${e_(tx)}</b><em>${e_(String(gl).replace(/\./g," "))}${k?` · ${e_(k)}`:""}</em></span>`}
function clHTML(cl,cur,multi,depth,conj){
  const lists=cl.p.filter(Array.isArray),kids=cl.p.filter(x=>!Array.isArray(x));
  const coord=lists.every(p=>p[0]==="cj")&&kids.length>0;
  if(coord){let out="",cj="";for(const p of cl.p){if(Array.isArray(p)){cj=(cj+" "+p[1]).trim();continue}out+=clHTML(Object.assign({},p,{r:p.r||cl.r}),cur,multi,depth,cj);cj=""}
    if(cj)out+=`<div class="syC" style="--d:${depth}"><div class="syLine"><span class="syCj">${e_(cj)}</span></div></div>`;return out}
  let line="",subs="",n=0,pend="";
  for(const p of cl.p){
    if(Array.isArray(p)){if(p[0]==="cj"&&!line){pend=(pend+" "+p[1]).trim();continue}line+=chip(p,cur,multi)}
    else{n++;line+=`<span class="syRef">↳${n}</span>`;subs+=clHTML(Object.assign({},p,{_n:n}),cur,multi,depth+1,"")}}
  const lab=clLabel(cl,depth===0);const cjx=(conj?conj+" ":"")+pend;
  return `<div class="syC${depth?" sub":""}" style="--d:${depth}"><div class="syLab">${cl._n?`<span class="syNo">${cl._n}</span>`:""}${lab?e_(lab):""}${cjx?`<span class="syCj">${e_(cjx.trim())}</span>`:""}</div><div class="syLine">${line}</div></div>${subs}`}
function synCss(){if($q("#synCss"))return;const st=document.createElement("style");st.id="synCss";st.textContent=`
.anaHd .anaMode{order:5;flex-basis:100%;display:flex}.anaHd .anaMode button{flex:1;white-space:nowrap;font-size:12px;padding:4px 8px}
#sbody .anaHd{flex-wrap:wrap}
.sySen{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:10px;background:var(--card,transparent)}
.sySen .syTop{font-size:11.5px;color:var(--ink3);margin-bottom:4px}
.syC{margin-left:calc(var(--d) * 16px);padding:6px 0 6px 0;border-top:1px dashed var(--line)}
.syC:first-of-type{border-top:none}
.syC.sub{padding-left:10px;border-left:2px solid color-mix(in srgb,var(--accent) 45%,transparent);border-top:none;margin-top:2px}
.syLab{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:var(--accent);min-height:0}
.syLab:empty{display:none}
.syNo{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:var(--accent);color:#fff;font-size:10.5px}
.syCj{font-weight:600;color:var(--ink2);font-family:"SBL Greek","SBL Hebrew","Noto Serif",serif;font-size:13px}
.syLine{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
.syLine.heb{direction:rtl}
.syP{display:inline-flex;flex-direction:column;border:1px solid var(--line2);border-radius:8px;padding:3px 8px;background:var(--paper);min-width:0;max-width:100%}
.syP i{font-style:normal;font-size:10.5px;font-weight:700;color:var(--ink3)}
.syP b{font-family:"SBL Greek","SBL Hebrew","Ezra SIL","Noto Serif",serif;font-weight:500;font-size:16px;line-height:1.35}
.syP em{font-style:normal;font-size:11px;color:var(--ink3);line-height:1.3}
.syP.r-s{border-color:#8fb3d9}.syP.r-s i{color:#2f6aa8}
.syP.r-v,.syP.r-vc{border-color:#d99a8f}.syP.r-v i,.syP.r-vc i{color:#b24a39}
.syP.r-o,.syP.r-o2,.syP.r-io{border-color:#9fc79a}.syP.r-o i,.syP.r-o2 i,.syP.r-io i{color:#3f7f38}
.syP.r-p{border-color:#cdb27a}.syP.r-p i{color:#8a6a1f}
.syP.cur{box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 35%,transparent)}
.syP.dim{opacity:.55}
.syRef{align-self:center;font-size:11px;font-weight:700;color:var(--accent)}
.syKey{display:flex;flex-wrap:wrap;gap:8px;font-size:11px;color:var(--ink3);margin:2px 0 8px}
.syKey span::before{content:"";display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:4px;vertical-align:-1px;border:2px solid var(--c)}`;document.head.appendChild(st)}
async function renderSyn(B,hd,b,c,v,maxV){synCss();const [d]=await Promise.all([synBook(b),ko()]);
  if(ST.tab!=="ana"||ST.anaMode!=="s"||ST.book!==b||ST.ch!==c||curV()!==v)return;
  const H=b<=39;if(!d){B.innerHTML=hd+`<div class="empty">문장 구조 자료를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</div>`;wire(B,maxV);return}
  const ids=d.V[c+"."+v]||[];const cur=c*1000+v;
  if(!ids.length){B.innerHTML=hd+`<div class="empty">이 절의 문장 구조 자료가 없습니다.</div>`;wire(B,maxV);return}
  const sens=ids.map(i=>{const S=d.S[i];let a=1e9,z=0;(function f(n){if(Array.isArray(n)){if(n[3]){a=Math.min(a,n[3]);z=Math.max(z,n[4])}}else n.p.forEach(f)})(S);
    const multi=z>a;const lab=multi?`이 문장은 ${Math.floor(a/1000)}:${a%1000}~${Math.floor(z/1000)}:${z%1000}에 걸쳐 있습니다 · 지금 절은 진하게`:"";
    return `<div class="sySen"><div class="syTop">${lab}</div>${S.p.map(cl=>clHTML(cl,cur,multi,0,"")).join("")}</div>`}).join("");
  B.innerHTML=hd+`<div class="syKey"><span style="--c:#2f6aa8">주어</span><span style="--c:#b24a39">동사</span><span style="--c:#3f7f38">목적어</span><span style="--c:#8a6a1f">서술어</span><span style="--c:var(--accent)">↳ 딸린 절</span></div>`+sens.replace(/class="syLine"/g,H?'class="syLine heb"':'class="syLine"')+
   `<div class="anaSrc">자료: MACULA ${H?"Hebrew (WLC)":"Greek (SBLGNT)"} 구문 트리 © Biblica, CC BY 4.0 · 한글 뜻은 렉시오 원어 사전 기준</div>`;wire(B,maxV)}
/* 절을 고르면 분석도 따라가기 */
if(typeof renderSelbar==="function"){const o=renderSelbar;window.renderSelbar=function(){const r=o.apply(this,arguments);try{if(ST.tab==="ana"&&ST.sel&&ST.sel.a!==ST._anaLast){ST._anaLast=ST.sel.a;const B=$q("#sbody");B&&render(B)}}catch(_){}return r}}
try{ST.anaMode=ls.get("sw.anaMode","w")}catch(_){}
window.LXANA={render,heb,grk,renderSyn};
})();
