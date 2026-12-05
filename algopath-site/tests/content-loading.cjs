
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium,webkit,devices}=require('playwright');
const root=process.argv[2],base=process.argv[3],manifest=JSON.parse(fs.readFileSync(path.join(root,'content-manifest.json'),'utf8'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),raw=html.match(/<script type="application\/json" id="apEmbeddedBundle">([\s\S]*?)<\/script>/);
assert(raw,'Missing embedded bundle');
const boot=JSON.parse(raw[1]);assert.deepEqual(boot.manifest,manifest);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const practice=manifest.files.filter(x=>/\/04-practice\/problems\/day\d+.*\.(cpp|java|py)$/.test(x.path));
assert.equal(practice.length,339);
for(const f of practice){const b=Buffer.from(boot.practice[f.sha256]||'','base64');assert.equal(hash(b),f.sha256,f.path);assert.equal(b.length,f.size)}
for(const f of manifest.files.filter(x=>x.textUrl)){assert.equal(hash(fs.readFileSync(path.join(root,f.textUrl))),f.sha256,f.path)}
const target=practice.find(f=>f.path.endsWith('prep-python/04-practice/problems/day1-arrays-prefix-sums/04-max-sum-subarray-equal-endpoints.py'));assert(target);
const open=async(page,f)=>{await page.evaluate(p=>{location.hash='doc/'+encodeURIComponent(p)},f.path);await page.waitForFunction(p=>document.getElementById('docBody')?.dataset.loadedPath===p,f.path);assert.equal(await page.locator('#docBody .ap-code').count()>0,true,f.path);assert.equal(await page.locator('#docBody .empty').count(),0,f.path)};
(async()=>{
// Verify HTTP publication, not just filesystem presence. Bound concurrency.
let ix=0;await Promise.all(Array.from({length:12},async()=>{for(;;){let i=ix++;if(i>=manifest.files.length)return;const f=manifest.files[i];const r=await fetch(new URL(f.url,base));assert(r.ok,f.path+' HTTP '+r.status);assert.equal(hash(Buffer.from(await r.arrayBuffer())),f.sha256,f.path)}}));
console.log('HTTP verified '+manifest.files.length+' source assets; exact embedded bytes verified for '+practice.length+' timed files.');
for(const [name,type,opts,viewport] of [['chromium',chromium,fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{},{width:1440,height:900}],['webkit',webkit,{},{width:390,height:844}]]){
const browser=await type.launch({headless:true,...opts});try{
const context=await browser.newContext({...name==='webkit'?devices['iPhone 13']:{},viewport});const page=await context.newPage();page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
await context.route('**/content-manifest.json',r=>r.abort());await context.route('**/content/**',r=>r.abort());await context.route('https://raw.githubusercontent.com/**',r=>r.abort());
await page.goto(base+'#doc/'+encodeURIComponent(target.path));await page.waitForFunction(p=>document.getElementById('docBody')?.dataset.loadedPath===p,target.path);
const candidates=name==='chromium'?practice:practice.filter(f=>f.path.includes('max-sum-subarray-equal-endpoints'));
for(const f of candidates){await open(page,f);assert(await page.locator('.pat-guide:not(.pat-inline)').count()===1,f.path)}
const alt=page.locator('[data-langdoc]').first();const alternate=await alt.getAttribute('data-target');await alt.click();await page.waitForFunction(p=>document.getElementById('docBody')?.dataset.loadedPath===p,alternate);
await context.unroute('**/content/**');
const lesson=manifest.files.find(f=>f.path.endsWith('prep-cpp/02-concepts/step07-heaps/heap-priority-queue-mastery.md'));assert(lesson?.textUrl);
await context.route('**/'+lesson.textUrl,r=>r.abort());await open(page,lesson);
assert.deepEqual(errors,[]);
console.log(name+' opened '+candidates.length+' timed problem pages with all content requests blocked; language switching and alternate lesson loading passed.');
}finally{await browser.close()}}
})().catch(e=>{console.error(e);process.exitCode=1});
