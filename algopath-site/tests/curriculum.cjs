const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const {chromium,webkit}=require('playwright'),root=process.argv[2],base=process.argv[3],manifest=JSON.parse(fs.readFileSync(path.join(root,'content-manifest.json'),'utf8')),files=new Map(manifest.files.map(f=>[f.path,f]));
const read=f=>fs.readFileSync(path.join(root,f.url),'utf8');
for(const f of manifest.files)assert(!/\/99-archive\/|session[-_ ]notes|\/(?:progress|style-spec|learnings|05-coverage-map)\.md$|\/revised-plan-from-|leetcodeExperience\.txt|\/25-day-plan\/week\d+\/day\d+\.md$|\.zip$/i.test(f.path),f.path);
for(const l of ['cpp','java','python']){
const prefix='gl4/google-interview-prep-'+l+'/';
for(const [p,count] of [['01-study-plans/STUDY-PLAN-30-DAYS.md',30],['01-study-plans/STUDY-PLAN-2-WEEKS.md',14],['01-study-plans/EXECUTION-PREP-7-DAY.md',7],['00-start-here/INTERVIEW-DAY-PLAN.md',5]]){
const f=files.get(prefix+p);assert(f,p);const s=read(f);assert.equal((s.match(/^## (?:Day|Block) \d+/gm)||[]).length,count,p);assert(!/claude|session.notes|\/Users\/|Day \d+ \((?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)/i.test(s),p);
for(const m of s.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)){let link=m[1];if(link.startsWith('https:')||link.startsWith('#'))continue;assert(files.has(path.posix.normalize(path.posix.join(path.posix.dirname(f.path),link))),f.path+' '+link)}
if(count===30)assert.equal(new Set(s.match(/P\d{3}/g)).size,110);
}}
const ctx=vm.createContext({window:{}});for(const f of ['pattern-data.js','pattern-assignments.js','patterns.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',f),'utf8'),ctx);
for(const [id,expected] of [['107','P053'],['103','P053'],['560','P002'],['523','P012']])assert.equal(ctx.window.AlgoPathPatterns.numbered('example',id).ids[0],expected);
const tree=manifest.files.find(f=>f.path.includes('prep-python/02-concepts/')&&f.path.endsWith('.md')&&/107 Bottom-up/.test(read(f))&&/103 Zigzag/.test(read(f)));assert(tree,'reported tree table not found');
(async()=>{for(const [name,engine,opts,vp] of [['chromium',chromium,fs.existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{},{width:1440,height:900}],['webkit',webkit,{},{width:390,height:844}]]){
const browser=await engine.launch({headless:true,...opts});try{
const page=await browser.newPage({viewport:vp});page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(base+'#doc/'+encodeURIComponent(tree.path));const button=page.getByRole('button',{name:/Reveal pattern guide: 107 Bottom-up/i}).first();await button.waitFor();await button.click();const dialog=page.locator('.pat-dialog');await dialog.waitFor();assert.match(await dialog.innerText(),/P053/);assert.match(await dialog.innerText(),/reverse the outer list/);assert(await dialog.evaluate(e=>e.clientWidth>250&&e.scrollWidth<=e.clientWidth+2));assert.equal(await page.locator('td .pat-guide').count(),0);await dialog.getByRole('button',{name:'Close',exact:true}).click();
await page.getByRole('button',{name:/Reveal pattern guide: 103 Zigzag/i}).first().click();assert.match(await dialog.innerText(),/P053/);await dialog.getByRole('button',{name:'Close',exact:true}).click();
await page.goto(base+'#plans');for(const title of ['30-day plan','14-day plan','7-day plan','1-day plan'])assert(await page.getByRole('button',{name:new RegExp(title)}).count());
await page.getByRole('button',{name:/30-day plan/}).click();await page.locator('#docBody[data-loaded-path]').waitFor();assert.equal(await page.locator('#docBody h2').filter({hasText:/^Day \d+ —/}).count(),30);await page.locator('#docBody a[href="#patterns/P001"]').first().click();await page.locator('.pat-detail').waitFor();
await page.goto(base+'#doc/'+encodeURIComponent('gl4/google-interview-prep-python/00-start-here/SESSION-NOTES-2026-08-12-google-l4-25-day-plan.md'));assert.match(await page.locator('#view').innerText(),/resource has been retired/);assert.equal(await page.locator('#docBody').count(),0);assert.deepEqual(errors,[]);console.log(name+' curriculum and screenshot regressions passed.');
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
