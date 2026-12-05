/* Reading position and scrollspy, isolated per document. */
(function(){
'use strict';
let dispose=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function stop(){if(dispose){dispose();dispose=null}}
function mount(body,path){
stop();
const toc=document.getElementById('tocLinks'),panel=toc?.closest('details'),top=document.querySelector('.topbar');
if(!body||!toc||!panel||!top)return;
const sections=[...toc.querySelectorAll('a[data-heading]')].map(link=>({link,heading:document.getElementById(link.dataset.heading)})).filter(x=>x.heading&&body.contains(x.heading));
const progress=document.createElement('div');progress.className='ap-reading-progress';
progress.innerHTML='<div class="ap-reading-label"><span>Page progress</span><strong data-read-percent>0%</strong></div><div class="ap-reading-track" role="progressbar" aria-label="Page reading position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div><p class="ap-reading-position">Reading position</p>';
panel.insertBefore(progress,toc);
const strip=document.createElement('div');strip.className='ap-reading-strip';
strip.innerHTML='<div class="ap-reading-toptrack" aria-hidden="true"><span></span></div><button class="ap-reading-mobile" type="button" aria-label="Open current page contents"><span class="ap-reading-mobile-title">On this page</span><strong>0%</strong><span aria-hidden="true">▾</span></button>';
top.append(strip);top.classList.add('ap-has-reading');
toc.setAttribute('role','navigation');toc.setAttribute('aria-label','On this page');
const base='#doc/'+encodeURIComponent(path);
for(const {link,heading} of sections)link.setAttribute('href',base+'?anchor='+encodeURIComponent(heading.id));
const meter=progress.querySelector('[role=progressbar]'),fill=meter.firstElementChild,percent=progress.querySelector('[data-read-percent]'),position=progress.querySelector('.ap-reading-position'),mobile=strip.querySelector('button'),title=mobile.querySelector('.ap-reading-mobile-title'),mobilePercent=mobile.querySelector('strong'),topFill=strip.querySelector('.ap-reading-toptrack span');
let raf=0,active=-2,lastPct=-1,dead=false,observer=null;
function offset(){return Math.ceil(Math.max(top.getBoundingClientRect().bottom,strip.getBoundingClientRect().bottom))+14}
function follow(link){
if(!panel.open||!link)return;
const a=link.getBoundingClientRect(),b=toc.getBoundingClientRect();
if(toc.clientHeight&&a.height&&(a.top<b.top+8||a.bottom>b.bottom-8)){
toc.scrollTop=clamp(toc.scrollTop+a.top-b.top-(toc.clientHeight-a.height)/2,0,Math.max(0,toc.scrollHeight-toc.clientHeight));
}
}
function update(){
raf=0;if(dead||!body.isConnected)return;
const margin=offset();body.style.setProperty('--ap-reading-offset',margin+'px');
const rect=body.getBoundingClientRect(),vh=window.innerHeight,available=Math.max(1,vh-margin),distance=Math.max(1,rect.height-available);
const atEnd=rect.bottom<=vh+2;
const pct=atEnd&&rect.top<=vh?100:clamp(Math.floor((margin-rect.top)/distance*100),0,99);
if(pct!==lastPct){lastPct=pct;percent.textContent=pct+'%';mobilePercent.textContent=pct+'%';meter.setAttribute('aria-valuenow',String(pct));fill.style.width=pct+'%';topFill.style.width=pct+'%'}
let idx=sections.length?0:-1;
for(let i=0;i<sections.length;i++){if(sections[i].heading.getBoundingClientRect().top<=margin+24)idx=i;else break}
if(atEnd&&rect.top<=margin&&sections.length)idx=sections.length-1;
if(idx!==active){
active=idx;const current=sections[idx];let level=current?Number(current.heading.tagName[1]):0;const parents=new Set();
for(let j=idx-1;j>=0&&level>1;j--){const n=Number(sections[j].heading.tagName[1]);if(n<level){parents.add(j);level=n}}
sections.forEach(({link},i)=>{link.classList.toggle('ap-current-heading',i===idx);link.classList.toggle('ap-parent-heading',parents.has(i));if(i===idx)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
position.textContent=current?'Section '+(idx+1)+' of '+sections.length:'Reading source';
title.textContent=current?current.heading.textContent.trim():'Reading source';mobile.title=title.textContent;follow(current?.link);
}
}
function schedule(){if(!dead&&!raf)raf=requestAnimationFrame(update)}
function opened(){schedule();if(panel.open)requestAnimationFrame(()=>{if(!dead)follow(sections[active]?.link)})}
mobile.onclick=()=>{
panel.open=true;const y=panel.getBoundingClientRect().top+window.scrollY-offset();
window.scrollTo({top:Math.max(0,y),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});opened()
};
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});panel.addEventListener('toggle',opened);body.addEventListener('load',schedule,true);
if(typeof ResizeObserver==='function'){observer=new ResizeObserver(schedule);observer.observe(body);observer.observe(top)}
dispose=()=>{dead=true;if(raf)cancelAnimationFrame(raf);observer?.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);panel.removeEventListener('toggle',opened);body.removeEventListener('load',schedule,true);strip.remove();progress.remove();top.classList.remove('ap-has-reading');body.style.removeProperty('--ap-reading-offset')};
update();
}
window.AlgoPathReading={mount,stop};
})();
