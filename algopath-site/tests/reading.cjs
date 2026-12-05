
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root=process.argv[2],base=process.argv[3],manifest=JSON.parse(fs.readFileSync(path.join(root,'content-manifest.json'),'utf8'));
const f=manifest.files.find(x=>x.path.includes('prep-cpp/02-concepts/step10-graphs/')&&x.path.endsWith('/graph-topic-maps/01-traversal-components.md'));assert(f);
const doc=base+'#doc/'+encodeURIComponent(f.path);
(async()=>{for(const [name,type,opts,viewport] of [['chromium',chromium,fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{},{width:1440,height:900}],['webkit',webkit,{},{width:390,height:844}]]){
const browser=await type.launch({headless:true,...opts});try{
const page=await browser.newPage({...name==='webkit'?devices['iPhone 13']:{},viewport,reducedMotion:'reduce'});page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(doc);await page.locator('#tocLinks a[aria-current=location]').waitFor({state:'attached'});assert.equal(await page.locator('#docNotes').count(),0);assert.equal(await page.getByText('Personal notes',{exact:true}).count(),0);
const links=page.locator('#tocLinks a[data-heading]');assert(await links.count()>20);
const active=page.locator('#tocLinks a[aria-current=location]'),meter=page.locator('.ap-reading-track');
assert.equal(await meter.getAttribute('aria-valuenow'),'0');
const target=links.filter({hasText:'2.4 DFS, iterative'}).first(),id=await target.getAttribute('data-heading');assert(id);const href=await target.getAttribute('href');assert(href.includes('?anchor='));
await page.evaluate(id=>document.getElementById(id).scrollIntoView(),id);
await page.waitForFunction(id=>document.querySelector('#tocLinks a[aria-current=location]')?.dataset.heading===id,id);
assert(Number(await meter.getAttribute('aria-valuenow'))>0);assert(await page.locator('#tocLinks .ap-parent-heading').count()>0);
if(name==='webkit'){assert(await page.locator('.ap-reading-mobile').isVisible());assert.match(await page.locator('.ap-reading-mobile-title').innerText(),/DFS, iterative/);await page.locator('.ap-reading-mobile').click();assert(await page.locator('.ap-toc-panel').getAttribute('open')!==null)}
const target2=links.filter({hasText:'6.1 LC 200'}).first(),id2=await target2.getAttribute('data-heading');await target2.click();await page.waitForFunction(id=>document.querySelector('#tocLinks a[aria-current=location]')?.dataset.heading===id,id2);
if(name==='webkit')assert.equal(await page.locator('.ap-toc-panel').getAttribute('open'),null);
await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.waitForFunction(()=>document.querySelector('.ap-reading-track')?.getAttribute('aria-valuenow')==='100');assert.equal(await active.getAttribute('data-heading'),await links.last().getAttribute('data-heading'));
await page.goto(base+href);await page.waitForFunction(id=>document.querySelector('#tocLinks a[aria-current=location]')?.dataset.heading===id,id);
await page.locator('#theme').click();assert(await active.count()===1);
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));
await page.goto(base+'#home');await page.locator('.ap-reading-strip').waitFor({state:'detached'});assert.equal(await page.locator('.ap-reading-progress').count(),0);
await page.goto(doc);await page.locator('#tocLinks a[aria-current=location]').waitFor({state:'attached'});assert.equal(await page.locator('.ap-reading-strip').count(),1);assert.deepEqual(errors,[]);
console.log(name+' reading regression passed: exact graph lesson, active headings, progress, deep links, notes removal, mobile navigation, cleanup.');
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
