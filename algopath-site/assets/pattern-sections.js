/* Rank original Markdown headings using explicit pattern terminology. */
(function(){
'use strict';
const aliases=[
'prefix sum|prefix sums|range sum|split balance','prefix state|prefix sum.*hash|subarray sum.*k|subarray sum.*target|prefix.*frequenc','fixed.*window|fixed.size|size k window','variable.*window|longest.*substring|minimum window|expand.*shrink','exactly k|at most k|atmost','two.pointer|sorted merge','read.write|partition|compaction|dutch national','difference array|range addition','matrix traversal|in.place.*matrix|game of life|spiral','2d prefix|2.d prefix|rectang.*sum|two.dimensional prefix','kadane|maximum subarray|extend or restart','prefix.*(xor|mod|parity|remainder)|divisible subarray',
'hashing fundamentals|frequency map|hash map|canonical key|anagram','complement|two sum|pair counting','keyed.*prefix|min.*prefix.*key|equal endpoints','lru|recency','time.based|versioned|timestamp','event simulation|turnstile|event queue','undo|redo|change log','sparse|iterator|compressed vector','hit counter|rolling.*time|rate limiter','ordered index|multi.index|waitlist',
'kmp|prefix function|failure function','z.algorithm|z.function','rolling hash|rabin.karp','parsing|token|decode string|nested repeat','wildcard|glob matching','palindrom|center expansion',
'linked list.*revers|reverse.*list|rewir|dummy node','fast.slow|slow.fast|cycle detection|floyd','stack|parentheses|bracket','monotonic stack|next greater|next smaller','histogram|contribution|subarray minimum','monotonic deque|sliding window max',
'binary search|lower.bound|upper.bound','binary search on answer|first feasible|parametric|monotone predicate','rotated|peak|median.*sorted|partition search','merge intervals|interval union','sweep line|sweep.line|meeting rooms|overlap count','earliest finish|interval scheduling|activity selection','room assignment|resource assignment|busy.*free|meeting rooms','geometry|union area|area.*cut','greedy|exchange argument',
'top.k|bounded heap|kth largest','k.way|smallest pairs|heap frontier','two heaps|running median','sliding.*median|sliding.*rank|exclude.*top','quickselect|bucket',
'backtracking|subsets|permutations','word search|path.local|grid backtrack','interactive|oracle|black.box','minimax|game theory|win.lose',
'tree traversal|inorder|preorder|postorder|level order','common ancestor|lca|ancestor','reroot|tree dp|subtree','trie|autocomplete','segment tree|lazy propagation','fenwick|binary indexed tree|order statistic|count smaller','ordered set|balanced bst|multiset|predecessor','binary lifting',
'bfs.*shortest|shortest.*bfs|bfs on an adjacency|unweighted shortest','flood fill|connected component|dfs on|component counting','multi.source bfs|nearest.*source','dijkstra','minimax|bottleneck|modified dijkstra','bellman.ford','0.1 bfs','floyd.warshall','topolog|kahn|indegree','union.find|disjoint set|dsu','rollback|dynamic connectivity','kruskal|prim|minimum spanning','bipartite|matching|vertex cover','low.link|tarjan|kosaraju|bridges|strongly connected','state.space|expanded.state|bfs.*mask','clone graph|deep copy.*graph',
'linear dp|house robber|take.skip','lis|increasing subsequence|patience','knapsack|subset sum|coin change','grid dp|unique paths','lcs|edit distance|two.sequence','interval dp|partition dp|burst balloon','bitmask dp|mask dp','state.machine|stock.*dp','digit dp','memoiz|odd.even jump',
'bit manipulation|xor|bitmask','gcd|euclid|sieve|modular|number theory','reservoir','inclusion.exclusion|combinator','merge sort|quick sort|divide.and.conquer','reverse.*paint|range overwrite|range assignment','arithmetic slice|contiguous run|run.length','doubled array|frequency.*greedy','weighted interval','required node|through.*node|meeting point','prefix.*(min|max)|first.*violat','matrix histogram|maximal rectangle','rle|run.length.*(rank|merge)','canonical|lexicographic','remove k digits|monotonic.*budget','remove.*ends|prefix.*suffix','stream.*grid|frontier.*component','weighted random|weighted sampling','combinatorial generation|pruning','dp optimization|range.*transition|lis.*segment','validate.*tree|parent array','aho.corasick|stream.*match','shuffle|random.*exclusion','blocked.*node|edge filter|restricted.*graph'
];
const rules=aliases.map(s=>new RegExp('(?:^|\\b)(?:'+s+')(?:\\b|$)','i'));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cache;
function source(){if(window.AlgoPathPublicIndex)return Promise.resolve(window.AlgoPathPublicIndex);return cache??=fetch('./pattern-source-index.json').then(r=>{if(!r.ok)throw Error('index unavailable');return r.json()}).catch(()=>({headings:[]}))}
function rank(db,p,lang){
const rx=rules[Number(p.id.slice(1))-1];if(!rx)return [];
return (db.headings||[]).filter(h=>h.path.includes('prep-'+lang+'/')&&rx.test(h.heading)).map(h=>{
let score=0;const section=Number(h.path.match(/\/step(\d\d)/)?.[1]);if(section===p.module)score+=8;
if(/fundamentals|toolkit|mastery|topic-maps/.test(h.path))score+=3;
if(h.level>=2)score+=4;
if(/core|template|implementation|algorithm|pattern|invariant/.test(h.heading.toLowerCase()))score+=2;
if(/problem.pattern.map|problem-index|edge.case|follow.up|quiz|exercises|assigned.problems/.test(h.path+' '+h.heading.toLowerCase()))score-=9;
return {...h,score}
}).sort((a,b)=>b.score-a.score||a.path.localeCompare(b.path)||a.heading.localeCompare(b.heading)).filter((h,i,a)=>a.findIndex(x=>x.path===h.path&&x.anchor===h.anchor)===i).slice(0,4)
}
function render(host,p,db,lang,limit=4){
let hits=rank(db,p,lang).slice(0,limit);
host.innerHTML=hits.length?hits.map(h=>'<a class="pat-section-link" data-pat-link="section" href="#doc/'+encodeURIComponent(h.path)+'?anchor='+encodeURIComponent(h.anchor)+'"><b>'+esc(h.heading)+'</b><small>'+esc(h.path.split('/02-concepts/')[1])+' · Jump to section ↗</small></a>').join(''):'<p class="pat-muted">No specific heading matched in this language. Use the original family guide above.</p>';
}
function fill(host,ids,lang,limit=4){source().then(db=>{if(!host.isConnected)return;host.replaceChildren();for(const id of ids){const p=window.AlgoPathPatternData.patterns.find(x=>x.id===id);if(!p)continue;const section=document.createElement('div');section.className='pat-section-group';if(ids.length>1){const label=document.createElement('b');label.textContent=id+' · '+p.title;section.append(label)}const div=document.createElement('div');render(div,p,db,lang,limit);section.append(div);host.append(section)}})}
window.AlgoPathPatternSections={rank,fill,source,rules};
})();
