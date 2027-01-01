/* 렉시오 — 받아쓰기 · 기기끼리 맞추기 (1.7.1)
   · 받아쓰기: 말하면 지금 쓰는 원고 칸에 글로 들어갑니다 (브라우저의 음성 인식)
   · 기기끼리 맞추기: 맥과 아이패드(또는 두 컴퓨터)에서 렉시오를 함께 열고 연결 번호를 맞추면,
     서로 없는 설교와 더 최근에 고친 설교를 주고받습니다. 서버에 원고를 올리지 않고 두 기기가 직접 주고받습니다. */
(function(){
"use strict";
const $q=s=>document.querySelector(s);
const e_=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function css(){if($q("#dvCss"))return;const s=document.createElement("style");s.id="dvCss";s.textContent=`
#fDict.on{background:#c62828;border-color:#c62828;color:#fff;animation:dvPulse 1.4s infinite}@keyframes dvPulse{50%{opacity:.75}}
#dvLive{position:fixed;left:50%;transform:translateX(-50%);bottom:112px;z-index:46;max-width:min(640px,calc(100vw - 24px));background:var(--paper);border:1px solid var(--line2);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.15);padding:8px 12px;font-size:13.5px;color:var(--ink2)}
#dvLive i{font-style:normal;color:var(--ink3)}
.syCode{font-size:34px;font-weight:800;letter-spacing:.12em;text-align:center;margin:8px 0}
.syQr{display:flex;justify-content:center}.syQr svg{width:180px;height:180px}
.syLog{font-size:12.5px;color:var(--ink2);line-height:1.7;margin-top:8px;max-height:180px;overflow:auto}
.syIn{display:flex;gap:6px}.syIn input{flex:1;font-size:20px;letter-spacing:.1em;text-align:center;border:1px solid var(--line2);border-radius:9px;padding:8px}`;document.head.appendChild(s)}

/* ---------------- 받아쓰기 ---------------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,on=false,live=null,target=null;
function fix(t){return t.replace(/\s*(마침표|온점)\s*/g,". ").replace(/\s*쉼표\s*/g,", ").replace(/\s*물음표\s*/g,"? ").replace(/\s*느낌표\s*/g,"! ").replace(/\s*(새 줄|줄 바꿈|줄바꿈)\s*/g,"\n").replace(/\s*(새 문단|문단 바꿈)\s*/g,"\n\n")}
function insert(t){const ta=target&&document.body.contains(target)?target:(typeof lastTA!=="undefined"&&lastTA&&document.body.contains(lastTA)?lastTA:document.querySelector(".block textarea"));if(!ta)return;
  ta.focus();const s=ta.selectionStart,before=ta.value.slice(0,s);const sp=before&&!/[\s\n]$/.test(before)&&!/^[.,?!\n]/.test(t)?" ":"";
  try{document.execCommand("insertText",false,sp+t)}catch(_){ta.value=before+sp+t+ta.value.slice(ta.selectionEnd);ta.dispatchEvent(new Event("input",{bubbles:true}))}}
function start(){if(!SR)return toast("이 브라우저는 받아쓰기를 지원하지 않습니다 — 사파리·크롬에서 써 주세요",3500);css();
  target=(typeof lastTA!=="undefined"&&lastTA&&document.body.contains(lastTA))?lastTA:document.querySelector(".block textarea");if(!target)return toast("먼저 원고 칸을 한 번 눌러 주세요");
  rec=new SR();rec.lang="ko-KR";rec.continuous=true;rec.interimResults=true;on=true;
  live=document.createElement("div");live.id="dvLive";live.innerHTML=`<i>듣는 중… ‘마침표’, ‘쉼표’, ‘새 줄’, ‘새 문단’이라고 말하면 그대로 들어갑니다.</i>`;document.body.appendChild(live);
  rec.onresult=e=>{let fin="",tmp="";for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript;else tmp+=r[0].transcript}
    if(fin)insert(fix(fin.trim()));live.innerHTML=tmp?e_(tmp):`<i>듣는 중…</i>`};
  rec.onerror=e=>{if(e.error==="not-allowed")toast("마이크 사용을 허락해 주세요",3000);else if(e.error!=="no-speech")toast("받아쓰기 오류: "+e.error)};
  rec.onend=()=>{if(on)try{rec.start()}catch(_){stop()}};try{rec.start()}catch(_){}
  const b=$q("#fDict");if(b){b.classList.add("on");b.textContent="받아쓰기 끄기"}}
function stop(){on=false;try{rec&&rec.stop()}catch(_){}rec=null;live&&live.remove();live=null;const b=$q("#fDict");if(b){b.classList.remove("on");b.textContent="받아쓰기"}}
function addDictBtn(){const f=$q("#fFocus");if(!f||$q("#fDict")||!SR)return;const b=document.createElement("button");b.className="btn";b.id="fDict";b.textContent=on?"받아쓰기 끄기":"받아쓰기";if(on)b.classList.add("on");
  b.title="말하면 원고 칸에 글로 들어갑니다";b.onmousedown=e=>e.preventDefault();b.onclick=()=>on?stop():start();f.before(b)}
if(typeof renderFooter==="function"){const o=renderFooter;window.renderFooter=function(){const r=o.apply(this,arguments);try{addDictBtn()}catch(_){}return r}}

/* ---------------- 기기끼리 맞추기 ---------------- */
function loadJS(src){return new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
let SY=null;
function metas(){return LIST.map(m=>({id:m.id,u:m.updated||0}))}
function getS(id){return ls.get("sw.s."+id,null)}
function putS(s){ls.set("sw.s."+s.id,s);const i=LIST.findIndex(x=>x.id===s.id);const m=metaOf(s);if(i>=0)LIST[i]=m;else LIST.push(m);LIST.sort((a,b)=>(b.updated||0)-(a.updated||0));ls.set("sw.list",LIST);if(SER&&SER.id===s.id&&(s.updated||0)>(SER.updated||0)){SER=s;renderRight()}}
function wire(c,log,done){let sent=0,got=0,mine=null,theirs=null,finished=false;
  const fin=()=>{if(finished)return;finished=true;log(`끝났습니다 — 보낸 설교 <b>${sent}편</b>, 받은 설교 <b>${got}편</b>`);done&&done(sent,got)};
  c.on("data",d=>{if(!d||!d.t)return;
    if(d.t==="list"){theirs=d.m;const T=new Map(theirs.map(x=>[x.id,x.u]));const need=metas().filter(x=>!T.has(x.id)||x.u>T.get(x.id));
      log(`상대 기기 설교 ${theirs.length}편 · 이쪽에서 보낼 것 ${need.length}편`);
      need.forEach(x=>{const s=getS(x.id);if(s){c.send({t:"s",s});sent++}});c.send({t:"end"})}
    else if(d.t==="s"){const s=d.s;if(!s||!s.id||!Array.isArray(s.blocks))return;const loc=getS(s.id);if(!loc||(s.updated||0)>(loc.updated||0)){putS(s);got++;log(`받음: ${e_(s.title||"제목 없는 설교")}`)}}
    else if(d.t==="end"){c.theirsDone=true;if(c.mineDone)fin()}});
  c.on("open",()=>{log("연결되었습니다. 설교를 맞추는 중…");c.send({t:"list",m:metas()})});
  const origSend=c.send.bind(c);c.send=o=>{origSend(o);if(o&&o.t==="end"){c.mineDone=true;if(c.theirsDone)fin()}};
  c.on("error",e=>log("연결 오류: "+e_(e&&e.type||e)));c.on("close",()=>{if(!finished)log("연결이 끊어졌습니다")})}
async function openSync(){css();
  try{await loadJS("vendor/peerjs.min.js");await loadJS("vendor/qrcode.js")}catch(e){return toast("연결 파일을 불러오지 못했습니다 — 인터넷을 확인해 주세요")}
  modal("기기끼리 맞추기",`<p class="small" style="line-height:1.75">맥과 아이패드처럼 두 기기에서 렉시오를 함께 열고, 한쪽에서 <b>연결 번호 만들기</b>, 다른 쪽에서 그 <b>번호 넣기</b>를 하세요. 서로 없는 설교와 더 최근에 고친 설교를 주고받습니다.</p>
   <div class="seg" style="display:flex;margin:8px 0"><button data-m="host" class="on" style="flex:1">연결 번호 만들기</button><button data-m="join" style="flex:1">번호 넣기</button></div><div id="syBox"></div><div class="syLog" id="syLog"></div>
   <p class="mgNote" style="font-size:12px;color:var(--ink3);margin-top:8px">두 기기 모두 인터넷이 되어야 합니다. 원고는 서버에 남지 않고 두 기기 사이로만 오갑니다. 지운 설교는 맞추지 않습니다(각 기기의 휴지통에 남습니다).</p>`,
   `<button class="btn primary" data-close>닫기</button>`,()=>{
    const log=m=>{const L=$q("#syLog");if(L){L.innerHTML+=`<div>${m}</div>`;L.scrollTop=1e9}};
    const host=()=>{stopSync();const code=String(Math.floor(100000+Math.random()*900000));const peer=new Peer("lexio-sync-"+code,{debug:0});SY={peer};
      const url=location.href.replace(/[#?].*$/,"")+"#sync="+code;const qr=qrcode(0,"M");qr.addData(url);qr.make();
      $q("#syBox").innerHTML=`<div class="syCode">${code}</div><div class="syQr">${qr.createSvgTag({cellSize:5,margin:2})}</div><p class="small muted" style="text-align:center">다른 기기에서 ‘번호 넣기’에 이 번호를 넣거나, 카메라로 QR을 비추세요.</p>`;
      peer.on("connection",c=>{wire(c,log)});peer.on("error",e=>log("연결 오류: "+e_(e.type||"")))};
    const join=(pre)=>{$q("#syBox").innerHTML=`<div class="syIn"><input id="syCodeIn" inputmode="numeric" maxlength="6" placeholder="6자리 번호" value="${pre||""}"><button class="btn primary" id="syGo">연결</button></div>`;
      const go=()=>{const code=$q("#syCodeIn").value.replace(/\D/g,"");if(code.length!==6)return toast("6자리 번호를 넣어 주세요");stopSync();const peer=new Peer(undefined,{debug:0});SY={peer};
        peer.on("open",()=>{const c=peer.connect("lexio-sync-"+code,{reliable:true});wire(c,log)});peer.on("error",e=>log("연결 오류: "+e_(e.type||"")+(e.type==="peer-unavailable"?" — 번호를 확인하거나 상대 기기에서 창이 열려 있는지 보세요":"")))};
      $q("#syGo").onclick=go;if(pre)go()};
    document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-m]").forEach(x=>x.classList.toggle("on",x===b));b.dataset.m==="host"?host():join()});
    const pre=(location.hash.match(/sync=(\d{6})/)||[])[1];if(pre){document.querySelector('[data-m="join"]').click();join(pre);history.replaceState(null,"",location.pathname)}else host()})}
function stopSync(){if(SY){try{SY.peer.destroy()}catch(_){}SY=null}}
function addMenu(){const m=$q("#moreMenu");if(!m||$q("#dvSync"))return;const after=$q("#mgSet");const b=document.createElement("button");b.className="mi";b.id="dvSync";b.innerHTML=`<span class="mic">⇄</span>기기끼리 맞추기`;b.onclick=()=>{m.hidden=true;openSync()};
  if(after)after.after(b);else m.insertBefore(b,m.firstChild)}
function boot(){if(typeof LIST==="undefined"||!$q("#moreMenu")||!$q("#mgSet")){setTimeout(boot,400);return}addMenu();addDictBtn();if(/sync=\d{6}/.test(location.hash))setTimeout(openSync,1500)}
boot();
window.LXDEV={openSync,start,stop};
})();
