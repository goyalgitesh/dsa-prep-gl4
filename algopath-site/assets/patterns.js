/* Pattern-first learning workspace. Source mappings are recommendations, not official interview labels. */
(function(){
'use strict';
const D=window.AlgoPathPatternData;if(!D)return;
const {patterns,families,assignments}=D,byId=new Map(patterns.map(p=>[p.id,p]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stem=p=>p.split('/').pop().replace(/^\d+-/,'').replace(/\.(cpp|java|py)$/i,'').toLowerCase();
const lookup=p=>/\/04-practice\/problems\/day\d+.*\.(cpp|java|py)$/i.test(p)?assignments[stem(p)]:null;
const norm=s=>String(s??'').toLowerCase().replace(/^\d+(?:\.\d+)+\s+/,'').replace(/^(?:lc\s*)?\d+[\s.:\-–—]+/,'').replace(/\bpart\s*\d+\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const lc=s=>String(s).match(/^\s*(?:LC\s*)?(\d{1,4})\s+[A-Za-z]/i)?.[1];
const human=s=>s.replace(/-/g,' ').replace(/\b[a-z]/g,x=>x.toUpperCase());
const route=id=>'patterns/'+id;
const chip=id=>byId.has(id)?'<a class="pat-chip" href="#'+route(id)+'" data-pat-link="'+id+'"><b>'+id+'</b> '+esc(byId.get(id).title)+'</a>':'';
const guideLink=p=>'<a href="#module/'+(p.module-1)+'" data-pat-link="module/'+(p.module-1)+'">Open original module '+String(p.module).padStart(2,'0')+' →</a>';
const fileLink=p=>'#doc/'+encodeURIComponent(p);
let sourceData=null,promise=null;
function source(){if(window.AlgoPathPublicIndex)return Promise.resolve(window.AlgoPathPublicIndex);if(!promise)promise=fetch('./pattern-source-index.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Source index unavailable');return r.json()}).then(d=>sourceData=d).catch(()=>sourceData={practice:[],sourceRows:[]});return promise}
const rules=[
['P071',/rollback|dynamic connectivity.*delet|unfriend/],['P092',/reverse paint|range overwrite|last write/],['P065',/minimax|bottleneck|minimi[sz]e.*max.*(edge|height|path)/],['P063',/multi.source.*bfs|nearest.*source/],['P067',/0[-– ]1 bfs/],['P066',/bellman|negative edge|bounded.*stops/],['P068',/floyd.warshall/],['P076',/clone graph|old\s*[→-]+[> ]*new|deep cop.*graph/],['P074',/low.link|tarjan|kosaraju|strongly connected|articulation|bridge edge/],['P072',/kruskal|minimum spanning|prim.s algorithm|\bmst\b/],['P073',/bipartite|augmenting path|k[oö]nig|vertex cover/],['P069',/topolog|kahn|indegree|dependency order|prerequisite/],['P070',/union.find|\bdsu\b|disjoint set/],['P075',/state.*bfs|bfs.*state|visited.mask|bitmask.*bfs/],['P064',/dijkstra|non.negative weight/],['P061',/\bbfs\b|shortest hops|unweighted shortest/],['P062',/\bdfs\b|flood.fill|connected component|count islands|border.first|border.elimination/],['P055',/reroot|tree dp|subtree dp/],['P060',/binary lift/],['P054',/\blca\b|common ancestor|ancestor chain/],['P053',/tree traversal|inorder|preorder|postorder|level.order|right.side view/],['P056',/\btrie\b|autocomplete/],['P058',/fenwick|\bbit\b.*(rank|tree|prefix)|order.statistic|count smaller/],['P057',/segment tree|lazy propagation/],['P059',/ordered set|ordered map|multiset|balanced bst|predecessor|successor/],['P017',/time.based|versioned|timestamp.*binary search/],['P016',/\blru\b|hash.*doubly linked/],['P019',/undo|redo|change log/],['P021',/hit counter|rolling time/],['P018',/turnstile|two.queue|event simulation|simulate arrivals/],['P022',/multi.index|waitlist/],['P020',/sparse vector|iterator|compressed vector/],['P108',/stream.*pattern|aho.corasick/],['P098',/matrix histogram|maximal rectangle|single.color rectangle/],['P033',/histogram|contribution count|subarray minimum/],['P034',/monotonic deque|sliding.window max|sliding.window min/],['P101',/greedy stack|monotonic stack.*budget/],['P032',/monotonic stack|next greater|next smaller/],['P030',/fast.slow|slow.fast|floyd.s cycle/],['P029',/linked list|reverse links|dummy node/],['P031',/\bstack\b|nested bracket/],['P095',/weighted interval|interval.*profit.*dp/],['P041',/two.heap.*schedul|free.*busy|room assignment|resource assignment/],['P042',/union area|area.*cut|geometry sweep/],['P039',/sweep.line|sweep line|peak overlap|concurrency|meeting rooms/],['P038',/merge intervals|interval union/],['P040',/earliest.finish|sort by end|interval schedul/],['P047',/sliding.*(rank|median|top k)|exclude.*top/],['P046',/two.heaps|running median/],['P045',/k.way|heap frontier|k.*smallest pairs/],['P099',/run.length.*merge|rle.*median/],['P044',/top.?k|bounded heap|size.k heap|kth largest|k.th largest/],['P048',/quickselect|bucket sort/],['P036',/binary search on answer|parametric search|monotone predicate|first feasible/],['P037',/rotated.*search|median.*sorted|partition point|peak search/],['P035',/binary search|lower.bound|upper.bound/],['P024',/\bz.algorithm\b|z.function/],['P023',/\bkmp\b|prefix.function|failure function/],['P025',/rolling hash|rabin.karp/],['P027',/wildcard|glob matching|regex matching/],['P028',/expand.around.center|palindromic substring/],['P026',/parsing|tokeniz|decode string|nested repeat|string formatting/],['P052',/minimax.*game|game theory|perfect play|win.lose/],['P051',/interactive|black.box|oracle|query budget/],['P050',/word search|path.local|grid backtrack/],['P049',/backtracking|subset enumeration|permutation generation/],['P106',/range.max.*dp|dp.*segment tree|monotone.*dp/],['P085',/digit dp/],['P083',/bitmask dp|dp.*mask/],['P082',/interval dp|partition dp|burst balloon/],['P084',/state.machine|stock dp|hold.*cash/],['P086',/odd.even jump|memoiz|top.down dp/],['P078',/\blis\b|increasing subsequence|patience sort|envelope nesting/],['P079',/knapsack|subset.sum|coin change/],['P081',/\blcs\b|edit distance|two.sequence|two.string dp/],['P080',/grid dp|unique paths|rolling row/],['P077',/linear dp|house robber|take.skip|skip.take|no.adjacent/],['P011',/kadane|extend or restart|max.*subarray sum/],['P012',/prefix.*(xor|parity|mod|remainder)/],['P002',/prefix.*(hash|count map|freq)|subarray sum.*(?:target|equal)/],['P015',/keyed.*prefix|minimum prefix.*value/],['P010',/2d prefix|two.dimensional prefix/],['P008',/difference array|range addition/],['P005',/atmost|at most.*at most|exactly k distinct/],['P003',/fixed.*window|window.*fixed.size/],['P004',/sliding window|shrink.*window|minimum window|two.pointer.*window/],['P001',/prefix.sum|prefix.suffix|running balance/],['P007',/read.write|cyclic sort|dutch national|partition pointer|in.place marking/],['P006',/two.pointer|sorted merge/],['P009',/matrix traversal|bit encoding|game of life|in.place.*grid/],['P094',/doubled array|greedy.*consum/],['P014',/complement|two sum|pair count/],['P013',/hash.map|hash.set|frequency|anagram|signature|hashing/],['P100',/canonical|custom comparator|lexicographic order/],['P093',/arithmetic slice|run length|contiguous run/],['P089',/reservoir sampl/],['P104',/weighted random/],['P090',/inclusion.exclusion|combinatoric/],['P088',/euclid|gcd|sieve|modular|number theory/],['P087',/\bxor\b|bitmask|bit manipulation|bit.pack/],['P091',/merge sort|quick sort|divide.and.conquer|inversion count/],['P043',/\bgreedy\b/]
];
function classify(text){text=String(text||'').toLowerCase();let hits=[];for(const [id,re] of rules)if(re.test(text))hits.push(id);if(hits.includes('P063')||hits.includes('P067')||hits.includes('P075'))hits=hits.filter(x=>x!=='P061');if(hits.includes('P065'))hits=hits.filter(x=>x!=='P064');if(hits.includes('P002')||hits.includes('P012')||hits.includes('P010'))hits=hits.filter(x=>x!=='P001');if(hits.includes('P036')||hits.includes('P037'))hits=hits.filter(x=>x!=='P035');if(hits.includes('P034')||hits.includes('P003'))hits=hits.filter(x=>x!=='P004');if(hits.includes('P032')||hits.includes('P033')||hits.includes('P101'))hits=hits.filter(x=>x!=='P031');return [...new Set(hits)].slice(0,4)}
const knownLC={
1:['P014','Look up the complement of the current value before inserting it.'],
3:['P004','A unique-character window can be repaired by moving its left boundary; track last positions or counts.'],
20:['P031','Closing brackets must match the most recent unmatched opener.'],
49:['P013','Group strings by a canonical letter-count or sorted-letter signature.'],
56:['P038','Sort intervals by start and merge intersecting ranges.'],
76:['P004','Expand until all required multiplicities are present; shrink while valid.'],
84:['P033','Find the nearest shorter boundaries of each histogram bar.'],
90:['P049','Sort choices and skip equal siblings at the same recursion depth.'],
94:['P053','Visit left subtree, node, then right subtree.'],
98:['P053','Propagate allowable lower and upper bounds, not just the parent comparison.'],
102:['P053','Freeze the queue size at the start of a level; process exactly those nodes before advancing.'],
103:['P053','Use the same frozen-size BFS as level order; reverse the collected values on odd levels, not the traversal queue.'],
107:['P053','Collect complete levels with frozen-size BFS, then reverse the outer list of levels.'],
104:['P053','Compute depth from the maximum child depth or count BFS levels.'],
110:['P053','Return subtree height and reject any node whose child heights differ by more than one.'],
113:['P053','Maintain a root-to-current path, subtract values, and undo path mutations when returning.'],
124:['P055','Combine child gains at each node, while returning only one downward branch to its parent.'],
133:['P076','Register each clone before traversing neighbors to preserve cycles and shared identities.'],
141:['P030','Advance fast and slow pointers; a meeting by identity indicates a cycle.'],
146:['P016','Combine a map for lookup with a doubly linked list for recency.'],
167:['P006','Sorted pair sums allow safe elimination of one endpoint.'],
198:['P077','Choose current plus two-back optimum or skip to previous optimum.'],
199:['P053','Process by level and collect the last node at each depth, or use right-first DFS.'],
200:['P062','Each unseen land component contributes one; traverse its four-neighbor region.'],
206:['P029','Save next before reversing each link.'],
207:['P069','Prerequisites form a directed graph; all courses are feasible iff no cycle blocks the order.'],
208:['P056','Shared character prefixes are represented by paths through trie nodes.'],
210:['P069','Emit zero-indegree courses and decrement outgoing neighbors.'],
215:['P044','Keep K largest values in a bounded min-heap or use selection.'],
230:['P053','Inorder traversal of a BST produces sorted keys.'],
236:['P054','Combine subtree ancestor results; the first common branching ancestor is the LCA.'],
239:['P034','Expire window indices and remove dominated values from a monotone deque.'],
257:['P053','Track the root-to-leaf path with DFS; output at leaves.'],
289:['P009','Compute each new cell using old-generation values; encode both states before committing.'],
295:['P046','Maintain two ordered halves with balanced sizes and read their extremes.'],
300:['P078','Maintain minimum tails by length and binary search replacement positions.'],
303:['P001','Precompute prefix sums and subtract boundary totals.'],
304:['P010','Use inclusion-exclusion over padded two-dimensional prefixes.'],
307:['P058','A Fenwick tree or segment tree supports point updates and range sum queries.'],
309:['P084','Hold, sell and cooldown states enforce legal stock transitions.'],
312:['P082','Choose the last balloon popped in an interval so its external boundaries are fixed.'],
315:['P058','Scan from right to left and query frequencies below the current rank.'],
322:['P079','Unbounded coin reuse means transitions may use the same denomination repeatedly.'],
373:['P045','Sorted pair-sum rows define a monotone heap frontier.'],
394:['P026','Nested repetitions require saved outer text and repeat counts.'],
416:['P079','Select a subset with sum half the total using descending 0/1 DP.'],
424:['P004','A window is feasible if length minus its highest letter count fits the replacement budget.'],
435:['P040','Keep compatible intervals by earliest finish to maximize retained intervals.'],
480:['P047','Window expiration and median queries require deletion-aware balanced partitions.'],
523:['P012','Equal prefix remainders imply a divisible subarray; store earliest index and require length at least two. Handle k=0 if permitted.'],
543:['P055','Postorder heights combine into a candidate diameter through each node.'],
547:['P062','Traverse each unseen connected component, or union connected nodes.'],
560:['P002','Count earlier prefix sums equal to current sum minus target; negative numbers invalidate ordinary sum windows.'],
662:['P053','Assign normalized complete-tree indices at each BFS level and subtract endpoints.'],
684:['P070','An edge that joins nodes already in the same DSU component creates a cycle.'],
704:['P035','Maintain a sorted search interval and discard the impossible half.'],
739:['P032','A warmer temperature resolves pending smaller temperatures on a monotone stack.'],
743:['P064','Nonnegative weighted shortest paths from one source use Dijkstra.'],
827:['P062','Label each island, then sum unique neighboring components for each candidate flip.'],
834:['P055','Compute subtree sizes and distances, then reroot using the size transfer equation.'],
904:['P004','Keep a contiguous window with at most two distinct values.'],
981:['P017','Store sorted timestamps for each key; binary search the latest not exceeding query time.'],
994:['P063','Seed every rotten orange at time zero and expand simultaneously.'],
1004:['P004','Maintain a window with at most K zeros.'],
1011:['P036','Capacity feasibility is monotone; find the first capacity allowing all shipments in D days.'],
1094:['P039','Passenger pickups and drop-offs are signed interval events; track active passengers.'],
1143:['P081','DP over two prefixes chooses match or skips one character.'],
1161:['P053','Sum exactly one level at a time and track the maximum.'],
1631:['P065','Minimize the maximum height difference along the route, not the sum.'],
2402:['P041','Use available-room IDs and busy-room finish times as two separate heap orders.']
};
function numbered(title,number){const n=String(number||'').match(/^\s*(\d{1,4})(?:\s|$)/)?.[1]||lc(title);let k=knownLC[n];return k?{ids:[k[0]],reason:k[1],kind:'curated'}:null}
function contextMatch(title,insight,heading,path){
let ids=classify(insight||'');
if(!ids.length&&/\/step09-/.test(path)&&/level.order|frozen.size|zigzag|bottom.up.*bfs/i.test(heading))ids=['P053'];
if(!ids.length)return null;
const primary=byId.get(ids[0]);
return {ids,reason:insight||('This row is under “'+heading+'”. Start with '+primary.title+' and verify its invariant against the problem statement.'),kind:insight?'source':'context',source:path};
}
function tableGuide(cell,title,a){
if(!a?.ids?.length)return;
const button=document.createElement('button');button.type='button';button.className='pat-table-trigger';button.textContent='Pattern guide ↗';button.setAttribute('aria-label','Reveal pattern guide: '+title);cell.append(button);
button.onclick=()=>{
const dialog=document.createElement('dialog');dialog.className='pat-dialog';dialog.setAttribute('aria-label','Pattern guide: '+title);
const header=document.createElement('div');header.className='pat-dialog-head';const heading=document.createElement('strong');heading.textContent=title;const close=document.createElement('button');close.className='btn';close.type='button';close.textContent='Close';header.append(heading,close);
const content=guide(a,true);content.open=true;dialog.append(header,content);document.body.append(dialog);
const cleanup=()=>{dialog.remove();if(button.isConnected)button.focus({preventScroll:true})};
close.onclick=()=>dialog.close();dialog.addEventListener('close',cleanup,{once:true});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();else if(e.target.closest('a[href^="#"]'))dialog.close()});dialog.showModal();
};
}
function findNamed(title,path,db){
const n=norm(title);if(n.length<4)return null;const known=numbered(title);if(known)return known;
let pr=db.practice.find(x=>norm(x.title)===n&&lookup(x.path))||db.practice.find(x=>norm(stem(x.path))===n&&lookup(x.path));
if(pr)return {...lookup(pr.path),kind:'practice',source:pr.path};
let number=lc(title);const records=db.sourceRows.filter(x=>norm(x.title)===n||(number&&lc(x.title)===number&&norm(x.title)===n));
const lang=path?.match(/prep-(cpp|java|python)\//)?.[1];
const row=records.find(x=>x.path.includes('prep-'+lang+'/')&&classify(x.insight).length)||records.find(x=>classify(x.insight).length)||records[0];
if(row)return {ids:classify(row.insight),reason:row.insight,kind:'source',source:row.path,anchor:row.anchor};
return null
}
function sourceFor(row,path){return row.source?'<a class="pat-source-link" href="'+fileLink(row.source)+(row.anchor?'?anchor='+encodeURIComponent(row.anchor):'')+'" data-pat-link="doc/'+encodeURIComponent(row.source)+(row.anchor?'?anchor='+encodeURIComponent(row.anchor):'')+'">Original repository mapping ↗</a>':''}
function detailContent(a){
let ids=a.ids||[];return '<div class="pat-reason"><b>'+(a.kind==='source'?'Repository insight · suggested numbered matches':'Why this pattern fits')+'</b><p>'+esc(a.reason)+'</p>'+sourceFor(a)+'</div>'+(ids.length?'<div class="pat-links">'+ids.map(chip).join('')+'</div>'+ids.slice(0,1).map(id=>{let p=byId.get(id);return '<div class="pat-mini"><b>Recognize it next time</b><p>'+esc(p.cue)+'</p><b>Reusable template</b><code>'+esc(p.template)+'</code><b>Check the disqualifier</b><p>'+esc(p.avoid)+'</p></div>'}).join(''):'<p class="pat-muted">The original insight is shown, but no reliable numbered match has been assigned. <a href="#patterns" data-pat-link="patterns">Compare the pattern catalog →</a></p>')
}
function guide(a,compact=false){
const d=document.createElement('details');d.className='pat-guide'+(compact?' pat-inline':'');d.innerHTML='<summary>'+(compact?'Reveal pattern guide':'<span><span class="eyebrow">RECOGNITION FIRST</span><strong>Which pattern solves this?</strong></span><span class="pat-reveal">Reveal guide ↓</span>')+'</summary><div class="pat-guide-inner"><p class="pat-muted">Try to name the pattern, explain the invariant and rule out alternatives before revealing the guide.</p>'+detailContent(a)+'</div>';if(a.ids?.length&&!compact){const slot=document.createElement('div');slot.className='pat-direct-sections';slot.innerHTML='<b>Read the original pattern section</b><div data-pat-sections>Loading section links…</div>';d.querySelector('.pat-guide-inner').append(slot);let loaded=false;d.addEventListener('toggle',()=>{if(d.open&&!loaded){loaded=true;window.AlgoPathPatternSections?.fill(slot.lastElementChild,a.ids,getLang(),1)}})}return d
}
function unresolved(title,reason){return {ids:[],reason:reason||'Read the constraints and identify the objective, input structure, monotonicity, state and required complexity. This item has not been reliably mapped to a numbered pattern.',kind:'unmapped'}}
function annotate(body,path,raw){
if(!body||body.dataset.patterns==='1')return;body.dataset.patterns='1';
const a=lookup(path);
if(a){const guideEl=guide({...a,kind:'practice'});const intro=body.querySelector('.ap-problem-intro');if(intro)intro.after(guideEl);else body.prepend(guideEl)}
const lesson=Number(path.match(/\/02-concepts\/step(\d\d)/)?.[1]||0);
if(lesson&&!a){const family=document.createElement('div');family.className='pat-family-banner';family.innerHTML='<div><b>Pattern-first reading</b><p>Identify the trigger, invariant and constraints before reading code.</p></div><a class="btn" href="#patterns/family/'+lesson+'" data-pat-link="patterns/family/'+lesson+'">Browse numbered family patterns →</a>';const h=body.querySelector('h1');if(h)h.after(family);else body.prepend(family)}
const tables=[...body.querySelectorAll('table')];
const headings=[...body.querySelectorAll('h2,h3,h4')].filter(h=>!h.closest('.ap-study,.ap-lab,.ap-problem-intro,.pat-guide'));
source().then(db=>{if(!body.isConnected)return;
for(const table of tables){const head=table.tHead?.rows[0]||table.rows[0];if(!head)continue;const headers=[...head.cells].map(x=>x.textContent.trim().toLowerCase());const pi=headers.findIndex(x=>/^(problem(?:s| name| \/.*)?|question|leetcode problem|lc problem|title)$/.test(x));const qi=headers.findIndex(x=>/pattern|key insight|approach|technique|variant|solution idea|^why$|^edit$|^delta$/.test(x));const ni=headers.findIndex(x=>/^(lc|lc id|leetcode id|id|#)$/.test(x));if(pi<0)continue;const preceding=[...body.querySelectorAll('h1,h2,h3,h4')].filter(h=>h.compareDocumentPosition(table)&Node.DOCUMENT_POSITION_FOLLOWING).at(-1)?.textContent||'';
for(const row of [...table.rows].filter(r=>r!==head)){const cell=row.cells[pi];if(!cell||cell.querySelector('.pat-inline'))continue;const title=cell.textContent.trim();if(!title||title==='—')continue;const insight=qi>=0&&qi!==pi?row.cells[qi]?.textContent.trim():'';let m=numbered(title,ni>=0?row.cells[ni]?.textContent:'')||findNamed(title,path,db);
if(!m?.ids?.length)m=contextMatch(title,insight,preceding,path);
if(m?.ids?.length)tableGuide(cell,title,m)
}}
for(const h of headings){const title=h.textContent.trim(),explicit=/\bLC\s*\d+|\b(?:problem|question)\s+\d+|^\d+\.\s+.+/.test(title);let found=findNamed(title,path,db);let patternLine='';
for(let node=h.nextElementSibling,j=0;node&&j<4&&!/^H[1-4]$/.test(node.tagName);node=node.nextElementSibling,j++){if(node.tagName==='P'){let m=node.textContent.match(/(?:^|\n)Pattern\s*:\s*([^\n]+?)(?=\s*Key Insight\s*:|$)/i);if(m){patternLine=m[1];break}}}
if(patternLine&&found?.kind!=='practice')found={ids:classify(patternLine),reason:patternLine,kind:'source',source:path};
if(found?.ids?.length&&(explicit||patternLine||/problem-bank/.test(path))&&!h.nextElementSibling?.classList.contains('pat-guide'))h.after(guide(found,true));
// Unmapped headings stay unannotated; never insert a generic empty guide.
}
if(/\/problem-bank\/allProblems\.txt$/i.test(path)){const panel=document.createElement('section');panel.className='pat-bank';panel.innerHTML='<h2>Historical reference only</h2><p>Raw text is not a reviewed question bank. Use the structured, validated exercise index for practice, and confirm the contract of any problem you choose from this file.</p><a class="btn primary" href="#coach/practice">Open structured blind practice</a>';body.prepend(panel)}

})
}
const dirs={1:'step01-arrays-two-pointers-windows',2:'step02-hashing-and-design',3:'step03-strings',4:'step04-linked-lists-stacks',5:'step05-binary-search',6:'step06-intervals-greedy',7:'step07-heaps',8:'step08-recursion-backtracking',9:'step09-trees-tries-range-structures',10:'step10-graphs',11:'step11-dynamic-programming',12:'step12-math-bits-randomization'};
function getLang(){return document.getElementById('language')?.value||'cpp'}
function originalLinks(p){let root='gl4/google-interview-prep-'+getLang()+'/02-concepts/'+dirs[p.module];return '<div class="pat-links">'+guideLink(p)+'<a href="#folder/'+encodeURIComponent(root)+'">Browse all original family guides →</a></div>'}
function allFiles(db){return db.practice.filter(x=>x.path.includes('prep-'+getLang()+'/'))}
function listRelated(db,p){const files=allFiles(db).filter(x=>lookup(x.path)?.ids.includes(p.id));return files.length?files.map(x=>'<div class="pat-related-row"><a href="#coach/attempt/'+encodeURIComponent(x.path)+'"><b>'+esc(x.title)+'</b> · Attempt blind →</a><span>'+esc(lookup(x.path).reason)+'</span><a href="'+fileLink(x.path)+'">Original exercise</a>'+(x.referencePath?' · <a href="'+fileLink(x.referencePath)+'">Reference with tests</a>':'')+'</div>').join(''):'<p class="pat-muted">No timed file is explicitly mapped to this variation yet. See the original concept guide and repository pattern maps.</p>'}
function detail(host,p){
host.innerHTML='<div class="pat-detail"><div class="pat-toolbar"><a href="#patterns">← All numbered patterns</a><a href="#patterns/drill">Recognition drill →</a></div><div class="pat-hero"><div class="eyebrow">'+p.id+' · '+esc(families[p.module])+'</div><h2>'+esc(p.title)+'</h2><p>'+esc(p.cue)+'</p></div><div class="pat-steps"><div><b>1. Recognize</b><p>'+esc(p.cue)+'</p></div><div><b>2. Apply</b><code>'+esc(p.template)+'</code></div><div><b>3. Validate</b><p>'+esc(p.avoid)+'</p></div></div><div class="pat-example"><b>Worked mini-example</b><p>'+esc(p.example)+'</p></div><div data-full-lesson></div><h3>Original tutorials & full templates</h3>'+originalLinks(p)+'<div class="pat-direct-sections"><b>Jump to the original Markdown section</b><div data-pat-sections>Loading section links…</div></div><h3>Practice this pattern</h3><div data-related>Loading mapped practice…</div><h3>Repository problem-map references</h3><p class="pat-muted">Source-derived insights, indexed by pattern phrases. These may include hybrid alternatives; not claims of official Google frequency.</p><div data-references>Loading source maps…</div></div>';
window.AlgoPathLessons?.mount(host.querySelector('[data-full-lesson]'),p,getLang());window.AlgoPathCoach?.patternPanel(host.querySelector('[data-full-lesson]'),p,getLang());window.AlgoPathPatternSections?.fill(host.querySelector('[data-pat-sections]'),[p.id],getLang());source().then(db=>{if(!host.isConnected)return;host.querySelector('[data-related]').innerHTML=listRelated(db,p);let rows=db.sourceRows.filter(x=>x.path.includes('prep-'+getLang()+'/')&&classify(x.insight).includes(p.id));const unique=new Map();for(const r of rows){let k=norm(r.title);if(!unique.has(k))unique.set(k,r)}rows=[...unique.values()];const box=host.querySelector('[data-references]');box.innerHTML='<p class="pat-muted">'+rows.length+' indexed references in selected language</p><div data-ref-list></div>';const target=box.querySelector('[data-ref-list]');let count=40;function draw(){target.innerHTML=rows.slice(0,count).map(r=>'<a class="pat-related-row" href="'+fileLink(r.path)+(r.anchor?'?anchor='+encodeURIComponent(r.anchor):'')+'"><b>'+esc(r.title)+'</b><span>'+esc(r.insight)+'</span></a>').join('')||'<p class="pat-muted">No phrase-matched references. Browse the original guide above.</p>';if(rows.length>count){let b=document.createElement('button');b.className='btn';b.textContent='Show more references';b.onclick=()=>{count+=40;draw()};target.append(b)}}draw()})
}
function drill(host){host.innerHTML='<div class="pat-toolbar"><a href="#patterns">← Catalog</a></div><div class="pat-hero"><h2>60-second recognition drill</h2><p>Choose a pattern before seeing the explanation. Hybrids can have more than one valid ID; this drill checks the editorial recommendation, not every possible solution.</p></div><div data-drill>Loading practice index…</div>';source().then(db=>{if(!host.isConnected)return;let files=allFiles(db).filter(x=>lookup(x.path));if(!files.length){host.querySelector('[data-drill]').textContent='Practice index unavailable. Open the timed problem files directly.';return}let i=0,score=0,attempts=0;const el=host.querySelector('[data-drill]');function draw(){let f=files[i],a=lookup(f.path);el.innerHTML='<div class="pat-drill"><div class="eyebrow">QUESTION '+(i+1)+' / '+files.length+' · '+score+'/'+attempts+' matched</div><h3>'+esc(f.title)+'</h3>'+(f.prompt?'<div class="pat-prompt">'+esc(f.prompt)+'</div>':'')+'<p class="pat-muted">Try the statement before opening its source. </p><a href="#coach/attempt/'+encodeURIComponent(f.path)+'">Open blind practice →</a><label>Pick your candidate pattern<select aria-label="Choose a pattern"><option value="">Select pattern…</option>'+patterns.map(p=>'<option value="'+p.id+'">'+p.id+' · '+esc(p.title)+'</option>').join('')+'</select></label><div class="actions"><button class="btn primary" data-check>Check recognition</button><button class="btn" data-skip>Next problem →</button></div><div data-feedback aria-live="polite"></div></div>';let sel=el.querySelector('select'),check=el.querySelector('[data-check]');check.onclick=()=>{if(!sel.value)return;attempts++;let ok=a.ids.includes(sel.value);if(ok)score++;check.disabled=true;sel.disabled=true;el.querySelector('[data-feedback]').innerHTML='<h3>'+(ok?'Matches a recommended pattern':'Compare with the recommended patterns')+'</h3>'+detailContent({...a,kind:'practice'})};el.querySelector('[data-skip]').onclick=()=>{i=(i+1)%files.length;draw()}}draw()})}
function page(host,sub){
if(sub==='drill'){drill(host);return}if(byId.has(sub)){detail(host,byId.get(sub));return}
host.innerHTML='<div class="pat-hero"><div class="eyebrow">THE ALGORITHM RECOGNITION PLAYBOOK</div><h2>Statement → invariant → pattern → template</h2><p>Start with the structure and constraints, not a memorized question. Learn the cue, validate the invariant, adapt the template, and dry-run the edge cases.</p><div class="actions"><a class="btn primary" href="#patterns/drill">Start recognition drill →</a><a class="btn" href="#doc/'+encodeURIComponent('gl4/google-interview-prep-'+getLang()+'/01-study-plans/25-day-plan/02-PATTERN-DECISION-TREE.md')+'">Original decision tree ↗</a></div></div><div class="pat-filters"><input type="search" aria-label="Search patterns" placeholder="Search ID, trigger, algorithm or template…"><select aria-label="Pattern family"><option value="0">All 12 families</option>'+families.slice(1).map((f,i)=>'<option value="'+(i+1)+'">'+String(i+1).padStart(2,'0')+' · '+esc(f)+'</option>').join('')+'</select><select aria-label="Study priority"><option value="">All priorities</option><option>Must know</option><option>Follow-up / extension</option><option>CP bonus</option></select></div><p data-count class="pat-muted"></p><div data-grid class="pat-grid"></div>';
const q=host.querySelector('input'),f=host.querySelector('select'),priority=host.querySelector('[aria-label="Study priority"]'),tier=p=>window.AlgoPathCurriculum?.tier(p.id)||'Follow-up / extension',grid=host.querySelector('[data-grid]');function draw(){let terms=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean),n=Number(f.value),shown=patterns.filter(p=>(!n||p.module===n)&&(!priority.value||tier(p)===priority.value)&&terms.every(t=>[p.id,p.title,p.cue,p.template,p.example,p.avoid].join(' ').toLowerCase().includes(t)));host.querySelector('[data-count]').textContent=shown.length+' of '+patterns.length+' numbered patterns · stable IDs shared across languages';grid.innerHTML=shown.map(p=>'<a class="pat-card" href="#'+route(p.id)+'"><span class="pat-id">'+p.id+' · '+esc(families[p.module])+' · '+esc(tier(p))+'</span><b>'+esc(p.title)+'</b><span>'+esc(p.cue)+'</span><small>Example: '+esc(p.example)+'</small><span class="pat-open">Recognition guide & template →</span></a>').join('')||'<div class="empty">No matching pattern. Try a shorter trigger phrase.</div>'}if(/^family\/\d+$/.test(sub))f.value=sub.split('/')[1];q.oninput=draw;f.onchange=draw;priority.onchange=draw;draw()
}
window.AlgoPathPatterns={lookup,classify,annotate,page,patterns,assignments,numbered};
})();
