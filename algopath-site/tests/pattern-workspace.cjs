
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const {chromium,webkit,devices}=require('playwright');
const root=process.argv[2],base=process.argv[3],db=JSON.parse(fs.readFileSync(path.join(root,'pattern-source-index.json'),'utf8'));
const context=vm.createContext({window:{}});for(const f of ['pattern-data.js','pattern-sections.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',f),'utf8'),context);
const P=context.window.AlgoPathPatternData.patterns,S=context.window.AlgoPathPatternSections;
for(const lang of ['cpp','java','python']){let matched=P.filter(p=>S.rank(db,p,lang).length);assert(matched.length>=70,lang+' only '+matched.length+' matched patterns');console.log(lang+': '+matched.length+'/'+P.length+' patterns matched to actual source headings');}
(async()=>{for(const [name,type,opts,viewport] of [['chromium',chromium,fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{},{width:1440,height:900}],['webkit',webkit,{},{width:390,height:844}]]){
const browser=await type.launch({headless:true,...opts});try{
const page=await browser.newPage({...name==='webkit'?devices['iPhone 13']:{},viewport,reducedMotion:'reduce'});page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
let calls=0;await page.route('https://pythontutor.com/**',r=>{calls++;return r.fulfill({status:200,contentType:'text/html',body:'<html>Execution integration fixture</html>'})});
for(const id of ['P004','P032','P063','P064','P069','P078']){await page.goto(base+'#patterns/'+id);const a=page.locator('.pat-section-link[href*="?anchor="]').first();await a.waitFor();const href=await a.getAttribute('href'),anchor=decodeURIComponent(href.split('?anchor=')[1]);await a.click();await page.waitForFunction(id=>document.getElementById(id)&&document.querySelector('#docBody')?.dataset.loadedPath,anchor);assert(await page.locator('#docBody').count()===1)}
for(const lang of ['cpp','java','python']){const f=db.practice.find(x=>x.path.includes('prep-'+lang+'/')&&/minimum-window-substring\.(cpp|java|py)$/.test(x.path));assert(f);
await page.goto(base+'#doc/'+encodeURIComponent(f.path));await page.locator('[data-edit-practice]').click();const editor=page.locator('[data-practice-code]');await editor.waitFor();const original=await editor.inputValue();assert(original.length>100);const code=lang==='python'?'print(42)':lang==='java'?'public class Demo { public static void main(String[] a){System.out.println(42);} }':'#include <iostream>\nint main(){std::cout<<42;}';
await editor.fill(code);await page.locator('[data-practice-run]').click();assert.match(await page.locator('[data-practice-status]').innerText(),/Confirm/);assert.equal(await page.locator('[data-practice-result] iframe').count(),0);
await page.locator('[data-practice-consent]').check();await page.locator('[data-practice-run]').click();const src=await page.locator('[data-practice-result] iframe').getAttribute('src');assert.equal(new URLSearchParams(src.split('#')[1]).get('code'),code);
await page.locator('[data-practice-reset]').click();assert.equal(await editor.inputValue(),original);assert.equal(await page.locator('[data-practice-result] iframe').count(),0);
await editor.fill(code);await page.locator('[data-practice-debug]').click();await page.locator('#dbgLive [data-code]').waitFor();assert.equal(await page.locator('#dbgLive [data-code]').inputValue(),code);
await page.goto(base+'#doc/'+encodeURIComponent(f.path));await page.locator('[data-edit-practice]').click();assert.equal(await page.locator('[data-practice-code]').inputValue(),code);await page.locator('[data-practice-reset]').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
let guide=page.locator('.pat-guide:not(.pat-inline)').first();await guide.locator('summary').click();await guide.locator('.pat-section-link').first().waitFor();}
assert.deepEqual(errors,[]);console.log(name+' original heading links, editable code, run consent, exact code transfer, reset and drafts passed. External execution intercepted, not independently tested.');
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
