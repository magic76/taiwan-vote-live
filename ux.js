(()=>{
"use strict";
const mobile=matchMedia("(max-width:700px)"),reduce=matchMedia("(prefers-reduced-motion: reduce)");
const scrollToPanel=id=>$(id).scrollIntoView({behavior:reduce.matches?"instant":"smooth",block:"start"});
$("jumpDetail").onclick=()=>scrollToPanel("countyPanel");
let expanded=false;
$("countyListToggle").onclick=()=>{expanded=!expanded;for(const id of ["cities","citySearchWrap"])$(id).classList.toggle("mobile-collapsed",!expanded);$("countyListToggle").setAttribute("aria-expanded",String(expanded));$("countyListToggle").textContent=expanded?"收起縣市列表":"展開 22 縣市列表"};
function filter(){const q=norm($("citySearch").value.trim());let n=0;for(const [c,name] of COUNTIES){const yes=norm(name).includes(q);$("b"+c).hidden=!yes;if(yes)n++}$("cityCount").textContent=n+" 縣市";let empty=$("cityNoMatch");if(!n&&!empty){empty=el("p","找不到符合的縣市","city-no-match");empty.id="cityNoMatch";$("cities").append(empty)}else if(n&&empty)empty.remove()}
$("citySearch").oninput=filter;
for(const a of document.querySelectorAll(".quick-nav a"))a.addEventListener("click",()=>{for(const x of document.querySelectorAll(".quick-nav a"))x.removeAttribute("aria-current");a.setAttribute("aria-current","true")});
const panels=[...document.querySelectorAll(".quick-nav a")].map(a=>$(a.getAttribute("href").slice(1)));
if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{const best=entries.filter(x=>x.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];if(best)for(const a of document.querySelectorAll(".quick-nav a")){if(a.getAttribute("href")==="#"+best.target.id)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")}}, {rootMargin:"-60px 0px -60% 0px"});for(const p of panels)observer.observe(p)}
// Extract displayed snapshot while replay is active; never mix live summary and historical detail.
const before=render;
render=function(){
 before();
 const replay=!$("replayBanner").hidden,quick=$("quickResult"),r=state.get(selected);
 $("quickCounty").textContent=names.get(selected);
 if(replay){quick.textContent="歷史回放 · 詳情見下方";$("raceOverview").hidden=true;$("districtProgress").hidden=true;return}
 const l=r?.rows.find(x=>x.elected)||lead(r);
 quick.textContent=l?(l.elected?"官方標示當選":"目前領先")+" · "+l.name+" · "+nf.format(l.votes)+" 票":r?"已送 "+r.sent+"/"+r.total+" 投開票所":failures.has(selected)?"尚未取得官方資料":"等待開票資料";
 const box=$("raceOverview"),progress=$("districtProgress");box.hidden=!r;progress.hidden=!r;if(!r)return;
 const total=r.rows.reduce((s,x)=>s+x.votes,0),pct=r.sent/r.total*100,gap=r.rows.length>1?r.rows[0].votes-r.rows[1].votes:null;
 const values=[["已取得有效票",nf.format(total)],["已送投開票所",pct.toFixed(1)+"%"],["前兩名票差",gap===null?"—":nf.format(gap)]];
 box.replaceChildren(...values.map(([label,value])=>{const b=el("div",undefined,"overview-item");b.append(el("small",label),el("strong",value));return b}));
 $("districtFill").style.width=pct+"%";progress.querySelector("[role=progressbar]").setAttribute("aria-valuenow",pct.toFixed(1));
};
const beforeSelect=select;select=function(c){beforeSelect(c);if(mobile.matches&&document.activeElement?.closest("#cities"))scrollToPanel("countyPanel")};
render();
})();