
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const root=process.argv[2],base=process.argv[3],manifest=JSON.parse(fs.readFileSync(path.join(root,'content-manifest.json'),'utf8'));
for(const f of ['Geist-Variable.woff2','GeistMono-Variable.woff2']){
 const bytes=fs.readFileSync(path.join(root,'assets/fonts',f));
 assert.equal(bytes.subarray(0,4).toString(),'wOF2');
}
assert(fs.statSync(path.join(root,'assets/fonts/LICENSE-Geist.txt')).size>100);
const target=manifest.files.find(f=>f.path.endsWith('prep-python/04-practice/problems/day1-arrays-prefix-sums/04-max-sum-subarray-equal-endpoints.py'));assert(target);
(async()=>{for(const [name,type,opts,viewport] of [['chromium',chromium,fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{},{width:1440,height:900}],['webkit',webkit,{},{width:390,height:844}]]){
 const browser=await type.launch({headless:true,...opts});
 try{
 const page=await browser.newPage({...name==='webkit'?devices['iPhone 13']:{},viewport});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'#doc/'+encodeURIComponent(target.path));
 await page.locator('.ap-code .ap-code-src').first().waitFor();
 const result=await page.evaluate(async()=>{
 const loaded=await Promise.all([document.fonts.load('400 15px "Geist Sans"'),document.fonts.load('400 13px "Geist Mono"')]);await document.fonts.ready;
 const get=s=>getComputedStyle(document.querySelector(s)).fontFamily;
 return {loaded:loaded.map(a=>a.some(f=>f.status==='loaded')),body:get('body'),heading:get('h1'),code:get('.ap-code-src'),gutter:get('.ap-code-num'),overflow:document.documentElement.scrollWidth-innerWidth}
 });
 assert.deepEqual(result.loaded,[true,true]);assert.match(result.body,/^"?Geist Sans/);assert.match(result.heading,/^"?Geist Sans/);assert.match(result.code,/^"?Geist Mono/);assert.match(result.gutter,/^"?Geist Mono/);assert(result.overflow<=2);
 await page.goto(base+'#debugger');await page.locator('.dbg-line>span').first().waitFor();
 assert.match(await page.locator('.dbg-line>span').first().evaluate(e=>getComputedStyle(e).fontFamily),/^"?Geist Mono/);
 await page.locator('[data-live]').click();assert.match(await page.locator('[data-code]').evaluate(e=>getComputedStyle(e).fontFamily),/^"?Geist Mono/);
 assert.deepEqual(errors,[]);console.log(name+' Geist Sans/Mono actual font loading, code typography and debugger passed.');
 }finally{await browser.close()}
}})().catch(e=>{console.error(e);process.exitCode=1});
