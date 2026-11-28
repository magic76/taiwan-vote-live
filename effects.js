(()=>{
"use strict";
const previous=new Map(), effects=new Map(), previousStats=new Map(), previousBars=new Map();
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
let lastSelected=selected,lastReplay=false, eventTimer=0;
const liveView=()=>$("replayBanner").hidden;
const winner=r=>r?.rows.find(x=>x.elected)||null;
const keyLead=r=>lead(r)?.no??null;
function tick(){
 const ms=START-Date.now(),count=$("countdown");count.hidden=ms<=0;
 if(ms>0){const sec=Math.ceil(ms/1000),pad=n=>String(n).padStart(2,"0");$("countdownValue").textContent=pad(Math.floor(sec/3600))+":"+pad(Math.floor(sec/60)%60)+":"+pad(sec%60)}
 const status=$("status").closest(".status");
 status.classList.toggle("is-fetching",busy);
 status.classList.toggle("is-waiting",ms>0);
 status.classList.toggle("is-live",ms<=0&&state.size>0&&!busy&&[...state].some(([c,r])=>!stale(c,r)));
 status.classList.toggle("is-error",ms<=0&&!busy&&attempted&&(!state.size||[...state].every(([c,r])=>stale(c,r))));
 $("coverage").hidden=ms>0;
 $("coverageText").textContent=state.size+" / 22";
 $("coverageTrack").setAttribute("aria-valuenow",String(state.size));
 $("coverageFill").style.width=state.size/22*100+"%";
}
function pulse(node,cls){if(!node||reduce.matches)return;node.classList.remove(cls);void node.getBoundingClientRect();node.classList.add(cls);setTimeout(()=>node.classList.remove(cls),1500)}
function announce(events){if(!events.length)return;const r=$("eventRibbon");r.replaceChildren();const title=el("strong","開票動態　");r.append(title,document.createTextNode(events.slice(0,2).join(" ｜ ")+(events.length>2?" ＋其他 "+(events.length-2)+" 筆":"")));r.hidden=false;pulse(r,"fx-event");clearTimeout(eventTimer);eventTimer=setTimeout(()=>{r.hidden=true},10000)}
const baseRender=render;
render=function(){
 baseRender();tick();const live=liveView(),changedSelection=lastSelected!==selected,changedReplay=lastReplay!==!live;
 if(changedSelection||changedReplay)pulse($("detail"),"fx-selection");
 lastSelected=selected;lastReplay=!live;
 if(!live){$("eventRibbon").hidden=true;return}
 const now=Date.now(),events=[];
 for(const [c,r] of state){
  const old=previous.get(c),oldWin=winner(old),newWin=winner(r);
  if(old){
   const oldRows=new Map(old.rows.map(x=>[x.no,x])),deltas=new Map();
   for(const row of r.rows){const prev=oldRows.get(row.no);if(prev&&prev.votes!==row.votes)deltas.set(row.no,row.votes-prev.votes)}
   const shift=keyLead(old)!==null&&keyLead(r)!==null&&keyLead(old)!==keyLead(r);
   const declared=Boolean(newWin&&(!oldWin||oldWin.no!==newWin.no));
   if(deltas.size||shift||declared||old.sent!==r.sent){
    effects.set(c,{deltas,expires:now+1800});
    if($("mapMode").value==="party")pulse($("p"+c),shift||declared?"fx-lead":"fx-updated");
    if(declared)events.push(names.get(c)+" "+newWin.name+" · 官方標示當選");
    else if(shift)events.push(names.get(c)+" "+lead(r).name+" · 目前領先");
   }
  }else if(newWin)events.push(names.get(c)+" "+newWin.name+" · 官方標示當選");
  previous.set(c,r);
 }
 for(const card of $("stats").querySelectorAll(".stat")){const label=card.firstElementChild.textContent,value=card.querySelector("strong").textContent,old=previousStats.get(label);if(old&&old!==value&&!changedReplay)pulse(card,"fx-changed");previousStats.set(label,value)}
 const effect=effects.get(selected);
 for(const row of $("detail").querySelectorAll(".candidate")){
   const id=Number(row.dataset.candidateNo),bar=row.querySelector(".bar i"),key=selected+":"+id,oldWidth=previousBars.get(key),width=bar?.style.width;
   if(bar&&oldWidth&&oldWidth!==width&&!changedSelection&&!changedReplay&&!reduce.matches&&bar.animate)bar.animate([{width:oldWidth},{width}],{duration:500,easing:"ease-out"});
   if(width)previousBars.set(key,width);
   const delta=effect&&effect.expires>now?effect.deltas.get(id):null;row.querySelector(".vote-delta")?.remove();
   if(delta&&!changedReplay){const n=el("span",(delta>0?"+":"−")+nf.format(Math.abs(delta)),"vote-delta");n.title="與前次有效票數差異";row.querySelector(".votes").append(n);pulse(row,"fx-updated");setTimeout(()=>n.remove(),Math.max(0,effect.expires-Date.now()))}
 }
 for(const [c,v] of effects)if(v.expires<=now)effects.delete(c);
 announce(events);
};
new MutationObserver(tick).observe($("status"),{childList:true,characterData:true,subtree:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick()});
setInterval(()=>{if(!document.hidden)tick()},1000);
render();
})();