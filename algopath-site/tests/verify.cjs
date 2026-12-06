
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const dir=process.argv[2];assert(dir,'Pass generated site directory');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'content-manifest.json'),'utf8'));
const ctx=vm.createContext({window:{}});for(const f of ['extras.js','catalog.js','hard-problems.js','learning.js'])vm.runInContext(fs.readFileSync(path.join(dir,'assets',f),'utf8'),ctx,{filename:f});
const E=ctx.window.AlgoPathExtras,ids=new Set();let frames=0;
for(const d of E.examples){assert(!ids.has(d.id));ids.add(d.id);const ff=d.make();assert(ff.length);frames+=ff.length;for(const f of ff){assert(f.phase>=0&&f.phase<d.flow.length,d.id);assert(typeof f.note==='string'&&f.note.trim().length>0);assert(E.teaching[d.id],'Missing individual teaching invariant: '+d.id);assert(E.diagramSVG(f,d.id)||f.graph,'Missing semantic diagram: '+d.id);for(const r of f.rows)assert(r.hot.every(i=>i>=0&&i<r.values.length),d.id)}}
const hist=E.examples.find(d=>d.id==='largest-rectangle').make();assert.equal(hist.at(-1).state.best,3);assert(hist.some(f=>f.diagram.rect?.width===3&&f.diagram.rect.area===3));assert(hist.every(f=>E.diagramSVG(f,'largest-rectangle').includes('data-concept-kind="histogram"')));
const pal=E.examples.find(d=>d.id==='palindrome-center').make();assert.equal(pal.at(-1).diagram.best.length,4);assert(pal.some(f=>f.diagram.g===1&&f.diagram.l===0&&f.diagram.r===3&&f.diagram.match));assert(pal.every(f=>E.diagramSVG(f,'palindrome-center').includes('data-concept-kind="palindrome"')));
for(const [id,kind] of [['prefix-sum','prefix'],['hash-design','hash-map'],['union-find','dsu'],['linear-dp','dp-choice'],['fenwick-tree','fenwick']]){const d=E.examples.find(x=>x.id===id);assert(d.make().some(f=>E.diagramSVG(f,id).includes('data-concept-kind="'+kind+'"')),id)}
for(const [id,kind] of [['floyd-cycle','linked-cycle'],['two-heaps','two-heaps'],['backtracking','recursion-tree'],['sweep-line','sweep'],['trapping-rain-water','water'],['bellman-ford','graph-topology'],['earliest-fully-connected-time','dynamic-graph'],['two-sequence-dp','dp-table']]){const d=E.examples.find(x=>x.id===id);assert(d.make().every(f=>E.diagramSVG(f,id).includes('data-concept-kind="'+kind+'"')),id)}
for(const [id,kind] of [['string-matching','string-prefix'],['z-algorithm','string-prefix'],['implement-lru-cache','lru'],['knapsack','knapsack'],['binary-search-answer','capacity'],['time-based-key-value-store','version-timeline']]){const d=E.examples.find(x=>x.id===id);assert(d.make().every(f=>E.diagramSVG(f,id).includes('data-concept-kind="'+kind+'"')),id)}
for(const file of ['pattern-data.js','lesson-guide.js'])vm.runInContext(fs.readFileSync(path.join(dir,'assets',file),'utf8'),ctx,{filename:file});
assert.equal(ctx.window.AlgoPathPatternData.patterns.length,110);
for(const p of ctx.window.AlgoPathPatternData.patterns){const id=ctx.window.AlgoPathLessons.visual[p.id];assert(ids.has(id),'Missing exact concept mapping: '+p.id);const example=E.examples.find(d=>d.id===id);assert(example.make().every(f=>E.diagramSVG(f,id)||f.graph),p.id);}
assert.equal(Object.keys(E.teaching).length,E.examples.length);
const deque=E.examples.find(d=>d.id==='sliding-window-maximum').make();for(const fr of deque){assert(fr.rows.some(r=>r.label==='Output'));assert(Number.isInteger(fr.state.left)&&Number.isInteger(fr.state.right));}assert.equal(deque.at(-1).rows.find(r=>r.label==='Output').values.join(','),'3,3,5,5,6,7');
assert(E.examples.find(d=>d.id==='monotonic-stack').make().at(-1).rows.some(r=>r.label==='Stack indices'&&r.values.join(',')==='2,3'));
for(let i=1;i<=12;i++)for(const q of E.questions(i))assert(ids.has(q[1]),q[1]);
let count=0,exact=0,related=0,overview=0,concept=0;
for(const f of manifest.files){assert(!f.path.split('/').some(p=>p.toLowerCase()==='.ds_store'),'macOS metadata leaked into manifest: '+f.path);const b=fs.readFileSync(path.join(dir,f.url));assert.equal(b.length,f.size,f.path);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256,f.path);count++;if(/\/04-practice\/problems\/day\d+.*\.(cpp|java|py)$/.test(f.path)||/\/02-concepts\/step\d+.*\.md$/.test(f.path)){let m=E.match(f.path);assert(m&&ids.has(m.id),f.path);if(m.kind==='exact')exact++;else if(m.kind==='related')related++;else if(m.kind==='overview')overview++;else concept++}}
assert.equal(E.examples.find(d=>d.id==='minimum-window-substring').make().at(-1).state.best,'BANC');
assert.equal(E.examples.find(d=>d.id==='min-threshold-enabling-grid-path').make().at(-1).state.answer,3);
assert.equal(E.examples.find(d=>d.id==='earliest-fully-connected-time').make().at(-1).state.answer,5);
for(const [s,l] of [['int x = 2; // note\nreturn x;','cpp'],['x = 7 // 2\n# comment','python'],['public static void main(String[] a){}','java']])assert.equal(E.tokenize(s,l).map(t=>t.v).join(''),s);
console.log(JSON.stringify({filesVerified:count,examples:E.examples.length,frames,decisionQuestions:E.examples.length,exactProblemFiles:exact,relatedProblemFiles:related,overviewProblemFiles:overview,conceptDocuments:concept}));
