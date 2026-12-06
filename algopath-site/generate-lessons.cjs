// Build self-contained language editions from original source files.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2], manifest=JSON.parse(fs.readFileSync(path.join(root,'content-manifest.json'),'utf8')), db=JSON.parse(fs.readFileSync(path.join(root,'pattern-source-index.json'),'utf8'));
const c=vm.createContext({window:{}});for(const f of ['pattern-data.js','pattern-assignments.js','pattern-sections.js','pattern-traces.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',f),'utf8'),c);
const {patterns,assignments}=c.window.AlgoPathPatternData,S=c.window.AlgoPathPatternSections,T=c.window.AlgoPathLessonTraces;
const langOf=p=>p.match(/prep-(cpp|java|python)\//)?.[1],modOf=p=>Number(p.match(/\/step(\d\d)/)?.[1]),read=f=>fs.readFileSync(path.join(root,f.url),'utf8'),stem=p=>p.split('/').pop().replace(/^\d+-/,'').replace(/\.(cpp|java|py)$/i,'').toLowerCase();
const tags={cpp:/^(cpp|c\+\+|cxx|cc|c\+\+17)$/i,java:/^java$/i,python:/^(python|py|python3)$/i};
const docs=[],blocks=[],practice=[],references=[];
for(const f of manifest.files){const lang=langOf(f.path);if(!lang)continue;
if(f.path.includes('/04-practice/reference-solutions/')){const code=read(f),id=code.match(/P\d{3}/)?.[0];if(id)references.push({path:f.path,lang,id,code});continue}
if(/\/04-practice\/problems\/day\d+.*\.(cpp|java|py)$/.test(f.path)){const a=assignments[stem(f.path)];if(a){const code=read(f);if(!/TODO:\s*design your interface,\s*implement,\s*and test/i.test(code))practice.push({path:f.path,lang,a,code})}continue}
if(!f.path.includes('/02-concepts/')||!f.path.endsWith('.md'))continue;
const src=read(f),lines=src.split(/\r?\n/),module=modOf(f.path);let heading='',ancestors=[],section=[],fence=null,code=[];
const doc={path:f.path,lang,module,title:lines.find(l=>/^#\s/.test(l))?.replace(/^#\s+/,'')||f.path.split('/').pop()};docs.push(doc);
for(let i=0;i<lines.length;i++){const l=lines[i];
if(fence){if(new RegExp('^\\s*'+fence.char+'{'+fence.count+',}\\s*$').test(l)){if(tags[lang].test(fence.tag)&&code.join('\n').trim().length>=35)blocks.push({...doc,heading:fence.heading,parents:fence.parents,code:code.join('\n'),prose:fence.prose,line:fence.line});fence=null;code=[]}else code.push(l);continue}
let m=l.match(/^\s*(\x60{3,}|~{3,})\s*([^\s]*)/);if(m){fence={char:m[1][0],count:m[1].length,tag:m[2],heading,parents:ancestors.map(x=>x.text),prose:section.join('\n').trim().slice(-2200),line:i+2};continue}
m=l.match(/^(#{1,4})\s+(.+)$/);if(m){heading=m[2].replace(/[*\x60]/g,'').trim();ancestors=ancestors.filter(x=>x.level<m[1].length);ancestors.push({level:m[1].length,text:heading});section=[]}else if(l.trim())section.push(l)
}}
const lessons={};let exact=0,related=0;
for(const p of patterns){assert(T[p.id]?.steps.length>=3,p.id);lessons[p.id]={};
for(const lang of ['cpp','java','python']){
const rx=S.rules[Number(p.id.slice(1))-1],same=blocks.filter(b=>b.lang===lang),ranked=same.map(b=>{let h=rx.test(b.heading),parent=b.parents.some(x=>rx.test(x)),file=rx.test(b.title+' '+b.path.split('/').pop().replace(/-/g,' '));let score=(h?12:0)+(parent?4:0)+(file?6:0)+(b.module===p.module?5:0)+(/template|core algorithm|implementation/i.test(b.heading)?3:0)-(/quiz|mistake|wrong|pitfall|counterexample/i.test(b.heading)?12:0)-(b.code.length>9000?5:0);return {...b,score,match:h||parent||file}}).filter(b=>b.match&&b.score>=10).sort((a,b)=>b.score-a.score||a.code.length-b.code.length);
const pr=practice.find(x=>x.lang===lang&&x.a.ids[0]===p.id);
const chosen=ranked[0];let snippets=[];const curated=same.find(b=>b.prose.includes('CURATED_STANDALONE_EXAMPLE')&&b.path.includes('/02-concepts/')&&b.path.includes(({P023:'string-matching/01-fundamentals.md',P039:'intervals/05-sweep-line-practice.md',P057:'segment-tree/01-fundamentals.md',P058:'segment-tree/02-fenwick-tree.md',P059:'ordered-set-balanced-bst/01-fundamentals.md',P089:'reservoir-sampling/01-fundamentals.md'})[p.id]||'__no_curated_example__'));if(curated)snippets.push({kind:'Curated standalone concept example with CI checks',path:curated.path,heading:curated.heading,line:curated.line,code:curated.code,prose:curated.prose.replace('<!-- CURATED_STANDALONE_EXAMPLE -->','')});const verified=references.find(r=>r.lang===lang&&r.id===p.id);if(verified)snippets.push({kind:'Curated reference with automated oracle tests',path:verified.path,heading:stem(verified.path),code:verified.code,prose:'This standalone reference includes an independent test harness. Its input contract may be narrower than other variants of the pattern.'});
if(chosen){snippets.push({kind:'Terminology-matched concept excerpt (not independently verified)',path:chosen.path,heading:chosen.heading,line:chosen.line,code:chosen.code,prose:chosen.prose});exact++}
if(pr){snippets.push({kind:'Mapped practice source (not independently verified)',path:pr.path,heading:stem(pr.path).replace(/-/g,' '),code:pr.code,prose:pr.a.reason});if(!chosen)exact++}
if(!snippets.length){let fallback=same.filter(x=>x.module===p.module).sort((a,b)=>a.code.length-b.code.length).find(x=>x.code.length>120);assert(fallback,p.id+' '+lang);snippets.push({kind:'Related family excerpt (not an exact implementation)',path:fallback.path,heading:fallback.heading,line:fallback.line,code:fallback.code,prose:fallback.prose});related++}
const refs=[...new Set([...snippets.map(x=>x.path),...S.rank(db,p,lang).map(x=>x.path),...docs.filter(x=>x.lang===lang&&x.module===p.module&&/mastery|toolkit|fundamentals|framework/i.test(x.path)).slice(0,3).map(x=>x.path)])].slice(0,7).map(path=>({path,title:docs.find(x=>x.path===path)?.title||path.split('/').pop()}));
lessons[p.id][lang]={snippets,refs};
}}
assert.equal(Object.keys(lessons).length,110);
fs.writeFileSync(path.join(root,'assets/pattern-lessons-data.js'),'window.AlgoPathLessonData='+JSON.stringify(lessons).replace(/</g,'\\u003c')+';\n');
console.log('Generated 330 language editions; '+exact+' have a phrase-matched concept or mapped practice implementation; '+related+' contain explicitly labeled related-family excerpts.');
