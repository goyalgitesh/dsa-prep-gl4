
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root=process.argv[2],base=process.argv[3],manifest=JSON.parse(fs.readFileSync(path.join(root,'content-manifest.json'),'utf8'));
const heap=manifest.files.find(f=>f.path.endsWith('/step07-heaps/heap-priority-queue-mastery.md')&&f.path.includes('prep-cpp/'));
assert(heap,'Original heap mastery guide (reported issue) missing');
const cpp=manifest.files.find(f=>f.path.includes('prep-cpp/04-practice/problems/')&&f.path.endsWith('minimum-window-substring.cpp'));assert(cpp);
const langDocs=['cpp','java','python'].map(l=>manifest.files.find(f=>f.path.includes('prep-'+l+'/02-concepts/')&&f.path.endsWith('/sliding-window/01-fundamentals.md')));assert(langDocs.every(Boolean));
const url=f=>base+'#doc/'+encodeURIComponent(f.path);
async function assertNoPageOverflow(page,label){const info=await page.evaluate(()=>({width:window.innerWidth,scroll:document.documentElement.scrollWidth,view:document.querySelector('#view')?.scrollWidth,offenders:[...document.querySelectorAll('#view *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+2&&!e.closest('.table-scroll,.ap-code-scroll,pre,svg')}).slice(0,10).map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'',right:Math.round(e.getBoundingClientRect().right)}))}));assert(info.scroll<=info.width+2,label+' document overflow '+JSON.stringify(info))}
async function reader(page,label,mobile){
await page.goto(url(heap));await page.locator('.table-scroll table').first().waitFor();await page.locator('.ap-code .ap-code-line').first().waitFor();
await assertNoPageOverflow(page,label+' heap guide');
const layout=await page.evaluate(()=>{
const t=document.querySelector('.table-scroll'),cell=t.querySelector('tbody tr td:first-child'),block=[...document.querySelectorAll('.ap-code')].find(b=>b.querySelector('.ap-code-meta')?.textContent.includes('37 lines'))||document.querySelector('.ap-code');
const sizes=[...block.querySelectorAll('.ap-code-src,.ap-code-src span,.ap-code-num')].map(e=>Number.parseFloat(getComputedStyle(e).fontSize));
const text=cell.textContent.trim(),range=document.createRange();range.selectNodeContents(cell);
const rects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0);
return {column:cell.getBoundingClientRect().width,tableWidth:t.scrollWidth,containerWidth:t.clientWidth,wrap:getComputedStyle(cell).overflowWrap,wordBreak:getComputedStyle(cell).wordBreak,word:text,wordLines:new Set(rects.map(r=>Math.round(r.y))).size,minFont:Math.min(...sizes),maxFont:Math.max(...sizes),textAdjust:getComputedStyle(document.documentElement).webkitTextSizeAdjust,codeWidth:block.clientWidth,blockOverflow:block.scrollWidth};
});
assert(layout.column>=100,label+' first column collapsed '+JSON.stringify(layout));assert.equal(layout.word,'repeated');assert(layout.wordLines<=1,label+' word wrapped '+JSON.stringify(layout));assert.equal(layout.wordBreak,'normal');assert.notEqual(layout.wrap,'anywhere');assert(layout.maxFont-layout.minFont<0.1,label+' inconsistent code fonts '+JSON.stringify(layout));assert(layout.minFont>=12&&layout.maxFont<=14,label+' code font size '+JSON.stringify(layout));assert(layout.blockOverflow<=layout.codeWidth+2,label+' code escapes shell '+JSON.stringify(layout));
if(mobile)assert(layout.tableWidth>layout.containerWidth,label+' expected horizontal table scrolling');
const wrap=page.locator('.ap-code [data-ap-wrap]').first(),initial=await wrap.getAttribute('aria-pressed');if(mobile)assert.equal(initial,'true',label+' mobile default wrap');
await wrap.click();assert.notEqual(await wrap.getAttribute('aria-pressed'),initial);await wrap.click();assert.equal(await wrap.getAttribute('aria-pressed'),initial);
const scroll=await page.locator('.table-scroll').first().evaluate(el=>{el.scrollLeft=el.scrollWidth;return {left:el.scrollLeft,width:el.scrollWidth,client:el.clientWidth}});if(scroll.width>scroll.client+2)assert(scroll.left>0,label+' table cannot scroll');
await page.locator('#theme').click();await assertNoPageOverflow(page,label+' theme');
if(mobile){const toc=page.locator('.ap-toc-panel');assert.equal(await toc.getAttribute('open'),null);await toc.locator('summary').click();await toc.locator('#tocLinks a').first().click();assert.equal(await toc.getAttribute('open'),null)}
console.log(label+' exact heap regression '+JSON.stringify(layout));
}
(async()=>{
for(const [engine,type,launch] of [['chromium',chromium,fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}],['webkit',webkit,{}]]){
const browser=await type.launch({headless:true,...launch});
try{
for(const viewport of [{width:320,height:700},{width:390,height:844},{width:768,height:1024},{width:1024,height:768},{width:1440,height:900}]){
const mobile=viewport.width<=600, label=engine+' '+viewport.width+'px';
const context=await browser.newContext({...((engine==='webkit'&&mobile)?devices['iPhone 13']:{}),viewport,deviceScaleFactor:mobile?3:1});
const page=await context.newPage();page.setDefaultTimeout(25000);const errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url())});
await page.goto(base);await page.waitForFunction(()=>document.body.innerText.includes('Published repository'));
await reader(page,label,mobile);
if(viewport.width===320){await page.goto(url(cpp));await page.locator('.coach-source-actions').waitFor();await assertNoPageOverflow(page,label+' practice source actions');}
if(viewport.width===390||viewport.width===1440){
for(const f of langDocs){await page.goto(url(f));await page.locator('.ap-code .ap-token-keyword').first().waitFor();await assertNoPageOverflow(page,label+' '+f.path)}
await page.goto(url(cpp));await page.locator('.coach-source-actions').waitFor();assert(await page.locator('.coach-source-actions a').count()===2);await assertNoPageOverflow(page,label+' practice source actions');await page.locator('.ap-reader-lab summary').click();await page.locator('.ap-lab-title').waitFor();await page.locator('[data-lab=next]').click();await assertNoPageOverflow(page,label+' practice');
for(const route of ['home','roadmap','plans','practice','visuals','revision','library','progress',...Array.from({length:12},(_,i)=>'module/'+i)]){await page.goto(base+'#'+route);await page.waitForFunction(()=>document.querySelector('#view h1')&&document.querySelector('#view h1').textContent.trim().length>0);await assertNoPageOverflow(page,label+' route '+route)}
await page.locator('#searchOpen').click();await page.locator('#searchInput').fill('heap');await page.locator('#searchResults .file-row').first().waitFor();await assertNoPageOverflow(page,label+' search');await page.locator('#searchClose').click();
if(mobile){await page.locator('#menu').click();await page.locator('#sidebar.open').waitFor();await page.locator('#backdrop').click({position:{x:viewport.width-8,y:100}});await page.locator('#sidebar:not(.open)').waitFor()}
}
assert.deepEqual(errors,[],label+' browser errors');await context.close();
}
}finally{await browser.close()}
}
console.log('Responsive UI regression passed: Chromium and WebKit; 320, 390, 768, 1024, 1440px; heap guide, table scroll, consistent token fonts, wrap controls, themes, all 12 modules, major routes, three languages, search and mobile navigation.');
})().catch(e=>{console.error(e);process.exitCode=1});
