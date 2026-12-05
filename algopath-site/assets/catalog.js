/* AlgoPath expanded trace catalog: small illustrative inputs, independent of source solutions. */
(function(){
const E=window.AlgoPathExtras;if(!E)return;
const row=(label,values,hot=[],done=[])=>({label,values:values.map(String),hot:hot.filter(i=>i>=0&&i<values.length),done});
const frame=(phase,note,rows=[],state={},graph=null)=>({phase,note,rows,state,graph});
const seq=n=>Array.from({length:n},(_,i)=>i);
function add(module,id,title,description,complexity,flow,make){E.examples.push({module,id,title,description,complexity,flow,make})}
function trace(m,id,title,desc,cost,phases,steps){add(m,id,title,desc,cost,phases,()=>steps.map(([phase,note,rows,state])=>frame(phase,note,rows.map(([label,values,hot=[],done=[]])=>row(label,values,hot,done)),state||{})))}
trace(1,'difference-array','Difference array · range increments','Record two boundaries per update, then accumulate.','O(n+q) time · O(n) space',['Mark boundaries','Accumulate','Return'],[
[0,'Add 3 to indices 1…3; subtract at index 4.',[['Difference',[0,3,0,0,-3,0],[1,4]]]],
[0,'Add 2 to indices 2…4. Index 5 is a sentinel.',[['Difference',[0,3,2,0,-3,-2],[2,5]]]],
[1,'Prefix sums propagate updates through their ranges.',[['Result',[0,3,5,5,2],[0,1,2,3,4]]]],
[2,'Return the first five reconstructed entries.',[['Answer',[0,3,5,5,2]]]]]);
add(1,'kadane','Kadane · maximum subarray','Track the best sum ending at the current index.','O(n) time · O(1) space',['Initialize','Start or extend','Update best'],()=>{let a=[-2,3,-1,4,-5],ending=a[0],best=ending,f=[frame(0,'Initialize with the first value, not zero.',[row('Input',a,[0])],{ending,best})];for(let i=1;i<a.length;i++){let old=ending;ending=Math.max(a[i],ending+a[i]);best=Math.max(best,ending);f.push(frame(2,'max('+a[i]+', '+old+' + '+a[i]+') = '+ending+'.',[row('Input',a,[i])],{ending,best}))}return f});
add(1,'minimum-window-substring','Minimum window substring','Expand until every required multiplicity is met; shrink while valid.','O(|s|+|t|) time · O(alphabet) space',['Expand','Check counts','Shrink','Save best'],()=>{let a=[...'ADOBECODEBANC'],need={A:1,B:1,C:1},counts={},f=[],l=0,missing=3,best='';for(let r=0;r<a.length;r++){let x=a[r];counts[x]=(counts[x]||0)+1;if(need[x]&&counts[x]<=need[x])missing--;f.push(frame(0,'Add '+x+' at index '+r+'.',[row('String',a,seq(r-l+1).map(i=>i+l))],{left:l,right:r,missing,best:best||'—'}));while(!missing){let w=a.slice(l,r+1).join('');if(!best||w.length<best.length){best=w;f.push(frame(3,'Valid window; improve best to '+best+'.',[row('String',a,seq(r-l+1).map(i=>i+l))],{best}))}let y=a[l++];if(need[y]&&counts[y]===need[y])missing++;counts[y]--;f.push(frame(2,'Remove '+y+'; '+(missing?'now missing a required character.':'still valid.'),[row('String',a,seq(r-l+1).map(i=>i+l))],{missing,best}))}}return f});
add(1,'sliding-window-maximum','Sliding window maximum · monotonic deque','Expire old indices; remove dominated values.','O(n) time · O(k) space',['Expire','Pop dominated','Push','Read front'],()=>{let a=[1,3,-1,-3,5,3,6,7],q=[],out=[],f=[],k=3;for(let i=0;i<a.length;i++){while(q.length&&q[0]<=i-k){let j=q.shift();f.push(frame(0,'Expire index '+j+'.',[row('Input',a,[i]),row('Deque indices',[...q])]))}while(q.length&&a[q.at(-1)]<=a[i]){let j=q.pop();f.push(frame(1,a[j]+' is dominated by '+a[i]+'.',[row('Input',a,[j,i]),row('Deque indices',[...q])]))}q.push(i);if(i>=k-1)out.push(a[q[0]]);f.push(frame(i>=k-1?3:2,'Push '+i+(i>=k-1?'; maximum = '+a[q[0]]:'.'),[row('Input',a,seq(Math.min(k,i+1)).map(j=>i-Math.min(k,i+1)+1+j)),row('Deque indices',[...q]),row('Output',[...out])]))}return f});
add(1,'count-subarrays-target-sum','Count subarrays with target sum','Each previous prefix equal to current prefix minus target contributes one subarray.','Expected O(n) time · O(n) space',['Seed zero','Lookup complement','Store prefix'],()=>{let a=[1,-1,2,1],k=2,p=0,n=0,m=new Map([[0,1]]),f=[frame(0,'Seed prefix 0 with count 1.',[row('Input',a),row('Map',['0:1'])],{count:n})];a.forEach((x,i)=>{p+=x;let found=m.get(p-k)||0;n+=found;m.set(p,(m.get(p)||0)+1);f.push(frame(1,'Prefix '+p+'; '+found+' earlier prefixes equal '+(p-k)+'.',[row('Input',a,[i]),row('Map',[...m].map(([k,v])=>k+':'+v))],{prefix:p,count:n}))});return f});
trace(1,'trapping-rain-water','Trapping rain water · two pointers','The side with the lower known maximum determines its water.','O(n) time · O(1) space',['Compare maxima','Account water','Advance'],[
[0,'Start at both ends.',[['Height',[3,0,2,0,4],[0,4]]],{leftMax:3,rightMax:4,water:0}],
[1,'Left maximum is lower. Index 1 holds 3.',[['Height',[3,0,2,0,4],[1]]],{water:3}],
[1,'Index 2 holds 3−2=1.',[['Height',[3,0,2,0,4],[2]]],{water:4}],
[1,'Index 3 holds 3−0=3.',[['Height',[3,0,2,0,4],[3]]],{water:7}],
[2,'Return total water.',[['Answer',[7]]],{answer:7}]]);
trace(2,'implement-lru-cache','LRU cache · hash map + linked list','Map keys to list nodes; the list maintains recency independently of lookup.','Expected O(1) get/put · O(capacity) space',['Lookup','Move to front','Evict tail'],[
[1,'put(1,1), put(2,2): capacity 2.',[['MRU → LRU',['2:2','1:1'],[0]]]],
[1,'get(1) moves key 1 to the front.',[['MRU → LRU',['1:1','2:2'],[0]]],{result:1}],
[2,'put(3,3): remove key 2 from list AND map.',[['MRU → LRU',['3:3','1:1'],[0]]],{evicted:2}],
[0,'get(2) misses; list unchanged.',[['MRU → LRU',['3:3','1:1']]],{result:-1}],
[2,'put(4,4) evicts key 1.',[['MRU → LRU',['4:4','3:3'],[0]]],{evicted:1}]]);
trace(2,'time-based-key-value-store','Time-based key-value store','Append versions and find latest timestamp ≤ query.','Amortized O(1) set with increasing times · O(log n) get',['Append','Find upper bound','Read predecessor'],[
[0,'set(a,foo,1), set(a,bar,4), set(a,baz,8).',[['Timestamps',[1,4,8]],['Values',['foo','bar','baz']]]],
[1,'get(a,6): index 1 is eligible, so search right.',[['Timestamps',[1,4,8],[1]]],{lo:2,hi:3}],
[1,'8 exceeds query; upper bound is index 2.',[['Timestamps',[1,4,8],[2]]],{upper:2}],
[2,'Read predecessor index 1.',[['Values',['foo','bar','baz'],[1]]],{answer:'bar'}]]);
trace(2,'compressed-vector-dot-product','Sparse vector dot product','Merge sorted nonzero positions instead of scanning zeros.','O(a+b) time for a,b nonzeros · O(1) extra space',['Compare indices','Advance smaller','Multiply'],[
[0,'A=[(1,2),(4,3)], B=[(0,5),(4,7)].',[['A',['1:2','4:3'],[0]],['B',['0:5','4:7'],[0]]]],
[1,'Index 0 < 1; advance B.',[['A',['1:2','4:3'],[0]],['B',['0:5','4:7'],[1]]]],
[1,'Index 1 < 4; advance A.',[['A',['1:2','4:3'],[1]],['B',['0:5','4:7'],[1]]]],
[2,'Index 4 matches. Add 3×7.',[['Matching indices',[4]]],{answer:21}]]);
add(3,'z-algorithm','Z algorithm · prefix matches','Reuse the longest known matching segment [l,r].','O(n) time · O(n) space',['Reuse box','Extend match','Update box'],()=>{let a=[...'aabxaab'],z=Array(a.length).fill(0),l=0,r=0,f=[];for(let i=1;i<a.length;i++){if(i<=r)z[i]=Math.min(r-i+1,z[i-l]);while(i+z[i]<a.length&&a[z[i]]===a[i+z[i]])z[i]++;if(i+z[i]-1>r){l=i;r=i+z[i]-1}f.push(frame(2,'Z['+i+'] = '+z[i]+'; box ['+l+','+r+'].',[row('String',a,[i]),row('Z',[...z],[i])],{l,r}))}return f});
trace(3,'rolling-hash','Rolling hash · substring search','Subtract leading contribution, multiply by base, append next symbol.','Expected O(n+m) with collision verification; worst O(nm)',['Hash first window','Roll','Verify match'],[
[0,'Digits 12345, pattern 34, base 10, modulus 101.',[['Digits',[1,2,3,4,5],[0,1]]],{hash:12,target:34}],
[1,'Remove 1×10, multiply remainder by 10, add 3.',[['Digits',[1,2,3,4,5],[1,2]]],{hash:23}],
[1,'Roll: (23−20)×10+4=34.',[['Digits',[1,2,3,4,5],[2,3]]],{hash:34}],
[2,'Hash matches; verify actual digits.',[['Match',[3,4]]],{index:2}]]);
trace(3,'decompress-nested-repeats','Decode nested repeats','A stack retains outer text and repeat counts while parsing brackets.','O(input + intermediate/output construction) time · O(depth + output) space',['Read number','Push context','Close and repeat'],[
[0,'Read 3 in 3[a2[c]].',[['Input',[...'3[a2[c]]'],[0]]],{repeat:3}],
[1,'Save outer empty text and count 3.',[['Context',['("",3)']]],{current:''}],
[1,'Read a, then 2[: save text a and count 2.',[['Context',['("",3)','("a",2)']]],{current:'c'}],
[2,'First ]: repeat c twice and append to a.',[['Context',['("",3)']]],{current:'acc'}],
[2,'Second ]: repeat acc three times.',[['Output',['accaccacc']]],{answer:'accaccacc'}]]);
trace(4,'floyd-cycle','Floyd cycle detection','Slow moves one edge; fast moves two. Meeting reveals a cycle.','O(n) time · O(1) space',['Advance pointers','Meet','Find entry'],[
[0,'List 0→1→2→3→1. Both start at 0.',[['Nodes',[0,1,2,3],[0]]],{slow:0,fast:0}],
[0,'Advance slow to 1, fast to 2.',[['Nodes',[0,1,2,3],[1,2]]],{slow:1,fast:2}],
[0,'Advance slow to 2, fast to 1.',[['Nodes',[0,1,2,3],[1,2]]],{slow:2,fast:1}],
[1,'Both meet at node 3.',[['Nodes',[0,1,2,3],[3]]],{slow:3,fast:3}],
[2,'Reset one pointer to 0; move both one edge. Meet at entry 1.',[['Nodes',[0,1,2,3],[1]]],{entry:1}]]);
trace(4,'largest-rectangle','Largest rectangle in histogram','Pop taller bars when a lower bar fixes the right boundary.','O(n) time · O(n) space',['Push increasing','Pop bar','Calculate width'],[
[0,'Push height 2 at index 0.',[['Heights',[2,1,5,6,2,3],[0]],['Stack',[0]]]],
[1,'Height 1 ends rectangle for 2; area=2. Push 1.',[['Heights',[2,1,5,6,2,3],[1]],['Stack',[1]]],{best:2}],
[0,'Push indices 2 and 3.',[['Heights',[2,1,5,6,2,3],[2,3]],['Stack',[1,2,3]]]],
[2,'At index 4, pop 6: width 1, area 6; pop 5: width 2, area 10.',[['Heights',[2,1,5,6,2,3],[2,3]],['Stack',[1]]],{best:10}],
[0,'Push 4 and 5; append virtual zero to flush.',[['Stack',[1,4,5]]]],
[2,'Remaining areas 3,8,6 cannot beat 10.',[['Answer',[10]]],{best:10}]]);
add(5,'min-threshold-enabling-grid-path','Minimum threshold enabling grid path','Find the smallest threshold whose allowed cells connect start to destination.','O(mn log R) time · O(mn) space',['Pick threshold','BFS feasibility','Narrow bounds'],()=>{let a=[[0,2,5],[1,3,4],[8,2,3]],lo=0,hi=8,f=[];while(lo<hi){let mid=Math.floor((lo+hi)/2),q=[[0,0]],seen=new Set();if(a[0][0]<=mid)seen.add('0,0');else q=[];while(q.length){let [r,c]=q.shift();for(let [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){let x=r+dr,y=c+dc;if(a[x]?.[y]!==undefined&&a[x][y]<=mid&&!seen.has(x+','+y)){seen.add(x+','+y);q.push([x,y])}}}let ok=seen.has('2,2');f.push(frame(1,'Threshold '+mid+(ok?' reaches destination.':' cannot reach destination.'),a.map((v,r)=>row('Row '+r,v,seq(v.length).filter(c=>seen.has(r+','+c)))),{low:lo,high:hi,threshold:mid,reachable:ok}));if(ok)hi=mid;else lo=mid+1}f.push(frame(2,'Smallest feasible threshold is '+lo+'.',a.map((v,r)=>row('Row '+r,v)),{answer:lo}));return f});
trace(5,'binary-search-answer','Binary search on answer · minimum capacity','When feasibility is monotone, find the first true capacity.','O(n log sum) time · O(1) extra space',['Propose capacity','Greedy feasibility','Shrink interval'],[
[1,'Weights [2,3,4,5], 2 days. Capacity 9 is feasible: [2,3,4] and [5].',[['Weights',[2,3,4,5],[0,1,2]]],{lo:5,hi:14,mid:9,days:2}],
[1,'Capacity 7 needs 3 days: [2,3], [4], [5].',[['Weights',[2,3,4,5],[0,1]]],{lo:5,hi:9,mid:7,days:3}],
[1,'Capacity 8 still needs 3 days.',[['Weights',[2,3,4,5],[2]]],{lo:8,hi:9,mid:8,days:3}],
[2,'First feasible capacity is 9.',[['Answer',[9]]],{answer:9}]]);
trace(6,'sweep-line','Sweep line · simultaneous intervals','Convert starts/ends to events and track active count.','O(n log n) time · O(n) space',['Sort events','Apply delta','Track maximum'],[
[0,'Half-open intervals [1,4), [2,5), [4,6). Ends at the same time go first.',[['Events',['1:+1','2:+1','4:-1','4:+1','5:-1','6:-1']]]],
[2,'Start at 1 and 2: active increases to 2.',[['Events',['1:+1','2:+1','4:-1','4:+1','5:-1','6:-1'],[0,1]]],{active:2,peak:2}],
[1,'At 4, one leaves before another starts.',[['Events',['1:+1','2:+1','4:-1','4:+1','5:-1','6:-1'],[2,3]]],{active:2,peak:2}],
[2,'All meetings finish. Two rooms suffice.',[['Events',['5:-1','6:-1'],[0,1]]],{active:0,answer:2}]]);
trace(6,'balanced-cut-overlap-squares-union-area','Balanced cut · overlapping squares','Integrate union of active x-intervals over horizontal strips, then locate half area.','O(n log n) with sweep + compressed segment tree',['Collect y events','Merge active x ranges','Locate half area'],[
[0,'Squares (0,0,2),(1,1,2). Horizontal events y=0,1,2,3.',[['Y boundaries',[0,1,2,3]]]],
[1,'Strip [0,1]: x union [0,2], width 2.',[['Active x ranges',['[0,2]']],['Strip areas',[2]]],{cumulative:2}],
[1,'Strip [1,2]: x union [0,3], width 3, NOT 4.',[['Active x ranges',['[0,2]','[1,3]']],['Strip areas',[2,3]]],{cumulative:5}],
[1,'Strip [2,3]: width 2. Total area 7.',[['Strip areas',[2,3,2]]],{half:3.5}],
[2,'Half area lies in middle strip: 1+(3.5−2)/3=1.5.',[['Y boundaries',[0,1,1.5,2,3],[2]]],{answer:1.5}]]);
trace(7,'k-pairs-smallest-sums','K smallest pair sums · k-way merge','Each first-array element generates a sorted row of pair sums; merge their heads.','O(k log(min(k,m)+1)) time · O(min(k,m)) space',['Seed rows','Pop minimum','Push next'],[
[0,'Arrays A=[1,7,11], B=[2,4,6]. Seed row heads.',[['Heap candidates',['(1,2):3','(7,2):9','(11,2):13']]]],
[1,'Pop (1,2), then push (1,4).',[['Heap candidates',['(1,4):5','(7,2):9','(11,2):13']],['Output',['(1,2)']]]],
[2,'Pop (1,4), push (1,6).',[['Heap candidates',['(1,6):7','(7,2):9','(11,2):13']],['Output',['(1,2)','(1,4)']]]],
[1,'Pop (1,6). Three pairs complete.',[['Output',['(1,2)','(1,4)','(1,6)']]]]]);
trace(7,'sliding-window-average-excluding-top-k','Sliding-window average excluding top K','Maintain largest K and the remaining values with their sum; rebalance on insertion and deletion.','O(n log w) with ordered multisets · O(w) space',['Partition','Slide and rebalance','Read average'],[
[0,'Window [1,3,2], exclude largest one.',[['Keep',[1,2]],['Exclude',[3]]],{sum:3,average:1.5}],
[1,'Remove 1, add 6; 3 returns to kept.',[['Keep',[2,3]],['Exclude',[6]]],{sum:5,average:2.5}],
[1,'Remove 3, add 4.',[['Keep',[2,4]],['Exclude',[6]]],{sum:6,average:3}],
[2,'Return all averages.',[['Output',[1.5,2.5,3]]]]]);
trace(8,'permutations','Backtracking · permutations','Choose unused element, recurse, undo.','O(n·n!) including output · O(n) recursion',['Choose unused','Recurse','Undo'],[
[0,'Input A,B,C. Choose A.',[['Unused',['B','C']],['Path',['A']]]],
[1,'Choose B, then C. Emit ABC.',[['Path',['A','B','C']]],{emitted:'ABC'}],
[2,'Undo C and B; choose C then B.',[['Path',['A','C','B']]],{emitted:'ACB'}],
[2,'Undo A; explore B-root and C-root branches.',[['Remaining outputs',['BAC','BCA','CAB','CBA']]],{total:6}]]);
trace(8,'word-search','Word search · grid backtracking','Track visited cells on the current path; restore on return.','O(mn·3^L) upper bound · O(L) stack excluding visited grid',['Match','Mark visited','Explore / undo'],[
[0,'Find ABCCED in the board.',[['Row 0',['A','B','C','E'],[0]],['Row 1',['S','F','C','S']],['Row 2',['A','D','E','E']]],{matched:'A'}],
[1,'Move right to B then C.',[['Row 0',['A','B','C','E'],[0,1,2]],['Row 1',['S','F','C','S']],['Row 2',['A','D','E','E']]],{matched:'ABC'}],
[2,'Move down to C, down to E.',[['Row 0',['A','B','C','E'],[0,1,2]],['Row 1',['S','F','C','S'],[2]],['Row 2',['A','D','E','E'],[2]]],{matched:'ABCCE'}],
[2,'Move left to D. Entire word matched.',[['Row 2',['A','D','E','E'],[1,2]]],{answer:true}]]);
trace(9,'fenwick-tree','Fenwick tree · prefix sums','Use lowbit(i) to jump between disjoint covered ranges.','O(log n) update/query · O(n) space',['Update ancestors','Read block','Subtract lowbit'],[
[0,'Values [2,1,3,4]; nodes represent sums of lowbit-sized suffixes.',[['Indices',[1,2,3,4]],['Tree',[2,3,3,10]]]],
[1,'Query prefix(3): read tree[3]=3.',[['Tree',[2,3,3,10],[2]]],{sum:3,index:3}],
[2,'3−lowbit(3)=2; read tree[2]=3; then index 0.',[['Tree',[2,3,3,10],[1]]],{sum:6}],
[0,'Add 5 at index 2: update tree[2] and tree[4].',[['Tree',[2,8,3,15],[1,3]]]],
[1,'New prefix(3) is 3+8=11.',[['Answer',[11]]]]]);
trace(9,'ordered-set-balanced-bst','Ordered set · floor and ceiling','Maintain ordered keys for predecessor/successor lookup.','O(log n) with balanced BST · O(n) space',['Search key','Find floor','Find ceiling'],[
[0,'Keys 2,5,8,11; query 6.',[['Sorted keys',[2,5,8,11],[1,2]]]],
[1,'Largest key ≤6 is 5.',[['Sorted keys',[2,5,8,11],[1]]],{floor:5}],
[2,'Smallest key ≥6 is 8.',[['Sorted keys',[2,5,8,11],[2]]],{ceiling:8}]]);
trace(9,'distance-sum-from-every-tree-node','Tree distance sums · rerooting DP','Compute subtree sizes and root distance sum, then reroot across each edge.','O(n) time · O(n) space',['Postorder sizes','Root answer','Reroot'],[
[0,'Tree edges 0–1, 1–2, 1–3. Root at 0.',[['Subtree size',[4,3,1,1]]]],
[1,'Distances from 0 are [0,1,2,2]. Sum=5.',[['Distances',[0,1,2,2]]],{ans0:5}],
[2,'Move root 0→1. Three nodes get one closer; one gets one farther. 5+4−2×3=3.',[['Answers',[5,3,'?','?'],[1]]]],
[2,'Move 1→2 or 1→3: each subtree size 1. 3+4−2=5.',[['Answers',[5,3,5,5],[2,3]]]]]);
trace(9,'autocomplete-trie-topk','Autocomplete trie · weighted top K','Follow prefix, rank matching words by weight and lexicographic ties.','Prefix O(L); enumeration/heap O(M log(k+1)), plus traversal',['Traverse prefix','Rank candidates','Maintain updates'],[
[0,'Insert cat:5, car:3, cart:8, dog:2. Query ca.',[['Candidates',['cat:5','car:3','cart:8'],[0,1,2]]]],
[1,'Top 2 are cart, cat.',[['Ranked',['cart:8','cat:5','car:3'],[0,1]]],{result:'cart, cat'}],
[2,'Update car to 9; update any cached prefix lists.',[['Ranked',['car:9','cart:8','cat:5'],[0,1]]],{result:'car, cart'}],
[2,'Delete cart; remove stale entries.',[['Ranked',['car:9','cat:5'],[0,1]]],{result:'car, cat'}]]);
trace(9,'lowest-common-ancestor','Lowest common ancestor · binary tree','Postorder combines target hits from child subtrees.','O(n) time · O(h) stack',['Search left','Search right','Combine hits'],[
[0,'Tree: 3→5,1; 5→6,2. Find LCA(6,2).',[['Nodes',[3,5,1,6,2],[3,4]]]],
[0,'Child 6 returns a target hit.',[['Hits',['6','—']]]],
[1,'Child 2 returns a target hit.',[['Hits',['6','2']]]],
[2,'Node 5 sees both hits and becomes LCA.',[['Nodes',[3,5,1,6,2],[1]]],{answer:5}]]);
trace(10,'bellman-ford','Bellman–Ford · negative edges','Relax edges up to V−1 times; extra improvement reveals a reachable negative cycle.','O(VE) time · O(V) space',['Initialize','Relax edges','Check extra pass'],[
[0,'Edges A→B(4), A→C(5), B→C(−3). Start A.',[['Distances',[0,'∞','∞']]]],
[1,'Relax A→B and A→C.',[['Distances',[0,4,5],[1,2]]]],
[1,'Relax B→C: 4−3=1 improves C.',[['Distances',[0,4,1],[2]]]],
[2,'No further improvement, no reachable negative cycle.',[['Answer',[0,4,1]]]]]);
trace(10,'floyd-warshall','Floyd–Warshall · all-pairs shortest paths','Allow one additional intermediate vertex per outer loop.','O(V³) time · O(V²) space',['Initialize matrix','Try intermediate','Improve'],[
[0,'A→B=3, B→C=2, A→C=10.',[['A',[0,3,10]],['B',['∞',0,2]],['C',['∞','∞',0]]]],
[1,'Allow B: dist(A,B)+dist(B,C)=5.',[['A',[0,3,10],[1,2]],['B',['∞',0,2],[2]]]],
[2,'Improve A→C to 5.',[['A',[0,3,5],[2]],['B',['∞',0,2]],['C',['∞','∞',0]]]]]);
trace(10,'kruskal','Kruskal · minimum spanning tree','Process edges by increasing weight; DSU avoids cycles.','O(E log E) time · O(V) DSU space',['Sort edges','Union roots','Skip cycle'],[
[0,'Sorted edges AB:1, BC:2, AC:3, CD:4.',[['Edges',['AB:1','BC:2','AC:3','CD:4']]]],
[1,'Add AB, BC. A,B,C connected.',[['Chosen',['AB:1','BC:2']]],{weight:3}],
[2,'AC connects already-connected nodes. Skip.',[['Edges',['AB:1','BC:2','AC:3','CD:4'],[2]]]],
[1,'Add CD. All four connected.',[['Chosen',['AB:1','BC:2','CD:4']]],{answer:7}]]);
trace(10,'prim','Prim · minimum spanning tree','Grow one component using cheapest outgoing edge.','O(E log V) with heap · O(V+E) space',['Start node','Choose crossing edge','Grow tree'],[
[0,'Edges AB:1, AC:3, BC:2, CD:4. Start A.',[['Visited',['A']],['Frontier',['AB:1','AC:3']]]],
[1,'Choose AB:1; add B.',[['Visited',['A','B']],['Frontier',['BC:2','AC:3']]],{weight:1}],
[2,'Choose BC:2; add C.',[['Visited',['A','B','C']],['Frontier',['CD:4']]],{weight:3}],
[2,'Choose CD:4.',[['Visited',['A','B','C','D']]],{answer:7}]]);
trace(10,'bipartite','Bipartite graph · two coloring','Adjacent vertices need opposite colors; conflict implies odd cycle.','O(V+E) time · O(V) space',['Color root','Color neighbors','Check conflict'],[
[0,'Triangle A–B–C–A. Color A red.',[['Colors',['red','?','?'],[0]]]],
[1,'Color B and C blue.',[['Colors',['red','blue','blue'],[1,2]]]],
[2,'Edge B–C has equal colors. Not bipartite.',[['Colors',['red','blue','blue'],[1,2]]],{answer:false}]]);
trace(10,'multi-source-bfs','Multi-source BFS · nearest taxi','Seed every source at distance zero and expand one frontier.','O(mn) time · O(mn) space',['Seed sources','Expand level','Finish distances'],[
[0,'Taxis at (0,0) and (2,2).',[['Row 0',[0,'∞','∞'],[0]],['Row 1',['∞','∞','∞']],['Row 2',['∞','∞',0],[2]]]],
[1,'Adjacent cells get distance 1.',[['Row 0',[0,1,'∞'],[1]],['Row 1',[1,'∞',1],[0,2]],['Row 2',['∞',1,0],[1]]]],
[2,'Remaining cells get distance 2.',[['Row 0',[0,1,2],[2]],['Row 1',[1,2,1],[1]],['Row 2',[2,1,0],[0]]]]]);
trace(10,'clone-graph','Clone graph · original-to-copy map','Create clone once; register before recursion.','O(V+E) time · O(V) auxiliary space',['Create clone','Traverse neighbors','Connect clones'],[
[0,'Original graph A↔B, A↔C, B↔C.',[['Original',['A','B','C']]],{map:'A→A′'}],
[1,'Discover B; create B′ before recursing.',[['Map',['A:A′','B:B′']]]],
[1,'Discover C; A already mapped.',[['Map',['A:A′','B:B′','C:C′']]]],
[2,'Connect clone edges.',[['Clone edges',['A′–B′','A′–C′','B′–C′']]]]]);
trace(10,'tarjan-scc','Strongly connected components · Tarjan','DFS numbers and low-links identify active component roots.','O(V+E) time · O(V) space',['Discover','Propagate low-link','Pop SCC'],[
[0,'Directed A→B→C→A, C→D. Visit A,B,C.',[['Discovery',[0,1,2,'—']],['Stack',['A','B','C']]]],
[1,'C sees active A; low(C)=0. Propagate on return.',[['Low-link',[0,0,0,'—']]]],
[2,'Visit and finish D separately; pop D.',[['Components',['{D}']],['Stack',['A','B','C']]]],
[2,'At A, low=disc. Pop C,B,A together.',[['Components',['{D}','{A,B,C}']]]]]);
trace(10,'bridges','Bridges · DFS low-link','Tree edge u→v is a bridge iff low[v] > discovery[u].','O(V+E) time · O(V) space',['Discover','Back-edge update','Test bridge'],[
[0,'Undirected triangle A–B–C–A plus C–D.',[['Discovery',[0,1,2,3]]]],
[1,'Back edge C–A lowers low(C) to 0. D has no back edge.',[['Low-link',[0,0,0,3]]]],
[2,'low(D)=3 > disc(C)=2, so C–D is a bridge.',[['Bridge',['C–D']]]]]);
trace(11,'coin-change','Coin change · minimum coins','Try each coin and extend an already-solved smaller amount.','O(amount·coins) time · O(amount) space',['Seed zero','Try coin','Update best'],[
[0,'Coins [1,3,4], target 6. dp[0]=0.',[['DP',[0,'∞','∞','∞','∞','∞','∞'],[0]]]],
[2,'Amounts 1,2,3: best counts 1,2,1.',[['DP',[0,1,2,1,'∞','∞','∞'],[1,2,3]]]],
[2,'Amounts 4,5: counts 1,2.',[['DP',[0,1,2,1,1,2,'∞'],[4,5]]]],
[2,'Amount 6 uses coin 3 with dp[3]=1.',[['DP',[0,1,2,1,1,2,2],[6]]],{answer:2}]]);
add(11,'lis','Longest increasing subsequence · tails','tails[len−1] is the minimum ending value for an increasing subsequence of that length.','O(n log n) time · O(n) space',['Read value','Lower bound','Replace or append'],()=>{let a=[10,9,2,5,3,7,101,18],t=[],f=[];a.forEach((v,i)=>{let l=0,r=t.length;while(l<r){let m=(l+r)>>1;if(t[m]<v)l=m+1;else r=m}t[l]=v;f.push(frame(2,'Place '+v+' at lower_bound index '+l+'.',[row('Input',a,[i]),row('Tails',[...t],[l])],{length:t.length}))});return f});
trace(11,'lis-adjacent-diff-at-most-k','LIS with adjacent difference ≤ K','Query max DP among smaller values within distance K; update current value.','O(n log V) time · O(V) or compressed storage',['Query [x−k,x−1]','Add one','Point update'],[
[0,'Input [4,2,1,4,3,4,5,8,15], k=3.',[['Input',[4,2,1,4,3,4,5,8,15],[0]]]],
[2,'Process 4,2,1: each has no earlier legal predecessor.',[['Best by value',['1:1','2:1','4:1']]]],
[1,'Next 4 extends 1 or 2; next 3 extends 1 or 2.',[['Best by value',['1:1','2:1','3:2','4:2']]]],
[2,'Next 4 extends 3; 5 extends 4; 8 extends 5.',[['Best by value',['3:2','4:3','5:4','8:5']]],{best:5}],
[2,'15 has no previous value in [12,14]. Best remains 5.',[['Subsequence',[1,3,4,5,8]]],{answer:5}]]);
trace(11,'odd-even-jump','Odd-even jump · ordered lookup + reverse DP','Find next odd/even destinations; alternate reachability states.','O(n log n) time · O(n) space',['Find destinations','Seed last index','Reverse DP'],[
[0,'A=[10,13,12,14,15]. Odd: smallest ≥ value; even: largest ≤ value among later indices.',[['Array',[10,13,12,14,15]]]],
[0,'Destination arrays; − means no jump.',[['Next odd',[2,3,3,4,'—']],['Next even',['—',2,'—','—','—']]]],
[1,'Last index succeeds with either parity.',[['Odd good',['?','?','?','?',true],[4]],['Even good',['?','?','?','?',true],[4]]]],
[2,'odd[3]=even[4]=true; even[3]=false; odd[2]=even[3]=false.',[['Odd good',['?','?',false,true,true],[2,3]],['Even good',['?','?',false,false,true]]]],
[2,'odd[1]=even[3]=false and odd[0]=even[2]=false.',[['Odd good',[false,false,false,true,true]]],{answer:2}]]);
trace(11,'interval-dp','Interval DP · burst balloons','Choose the last balloon in an interval; its neighbors are fixed.','O(n³) time · O(n²) space',['Pad boundaries','Solve short intervals','Choose last'],[
[0,'For [3,1,5], pad with 1 at both ends.',[['Values',[1,3,1,5,1]]]],
[1,'Single-balloon scores 3,15,5.',[['Singleton scores',[3,15,5]]]],
[1,'Best length-2 intervals each score 30.',[['Length-2 scores',[30,30]]]],
[2,'Full interval: last 3 gives 33, last 1 gives 9, last 5 gives 35.',[['Scores by last',[33,9,35],[2]]],{answer:35}]]);
trace(11,'bitmask-dp','Bitmask DP · assignment','Mask records used jobs; popcount determines next worker.','O(n·2^n) time · O(2^n) space',['Choose mask','Assign free job','Relax'],[
[0,'Cost matrix [[3,1],[2,4]]. dp[00]=0.',[['Masks',['00','01','10','11']],['DP',[0,'∞','∞','∞']]]],
[1,'Worker 0: job0 costs 3, job1 costs 1.',[['DP',[0,3,1,'∞'],[1,2]]]],
[2,'From 01 add job1 cost4→7; from 10 add job0 cost2→3.',[['DP',[0,3,1,3],[3]]],{answer:3}]]);
trace(11,'state-machine-dp','State machine DP · stock trading','Track best value while holding and not holding stock.','O(n) time · O(1) space',['Initialize','Buy or hold','Sell or rest'],[
[0,'Prices [3,1,4,2,5], unlimited trades, no fee.',[['Price',[3,1,4,2,5],[0]]],{cash:0,hold:-3}],
[1,'Price 1: buy cheaper.',[['Price',[3,1,4,2,5],[1]]],{cash:0,hold:-1}],
[2,'Price 4: sell for profit 3.',[['Price',[3,1,4,2,5],[2]]],{cash:3,hold:-1}],
[1,'Price 2: use previous cash 3 to buy.',[['Price',[3,1,4,2,5],[3]]],{cash:3,hold:1}],
[2,'Price 5: sell; cash 6.',[['Price',[3,1,4,2,5],[4]]],{answer:6}]]);
trace(12,'modular-exponentiation','Binary exponentiation · modular power','Square base each round; multiply result only for set bits.','O(log exponent) modular multiplications · O(1) space',['Check bit','Multiply result','Square and shift'],[
[0,'Compute 3^5 mod 7; result 1.',[['Exponent bits',['1','0','1']]],{base:3,e:5,result:1}],
[1,'Lowest bit 1: result=3; square base=2; e=2.',[['Exponent bits',['1','0'],[1]]],{base:2,e:2,result:3}],
[2,'Bit 0: keep result; square base=4; e=1.',[['Exponent bits',['1']]],{base:4,e:1,result:3}],
[1,'Bit 1: result=3×4 mod 7=5; e=0.',[['Answer',[5]]],{answer:5}]]);
trace(12,'sieve','Sieve of Eratosthenes','Mark multiples of each prime starting at p².','O(n log log n) time · O(n) space',['Select prime','Mark multiples','Collect primes'],[
[0,'Find primes through 12.',[['Candidates',seq(11).map(i=>i+2)]]],
[1,'Prime 2 marks 4,6,8,10,12.',[['Candidates',[2,3,'×',5,'×',7,'×',9,'×',11,'×'],[0]]]],
[1,'Prime 3 marks 9; stop when p²>12.',[['Candidates',[2,3,'×',5,'×',7,'×','×','×',11,'×'],[1]]]],
[2,'Unmarked values are prime.',[['Primes',[2,3,5,7,11]]]]]);
trace(12,'bitmask-subsets','Bitmask enumeration · subsets','Each bit indicates whether an element is included.','O(n·2^n) including output · O(n) working space',['Enumerate mask','Test bits','Emit'],[
[0,'Elements A,B,C; masks 000…111.',[['Elements',['A','B','C']]]],
[1,'Mask 101 selects A,C.',[['Bits',[1,0,1],[0,2]],['Subset',['A','C']]]],
[2,'Mask 111 selects all.',[['Bits',[1,1,1],[0,1,2]],['Subset',['A','B','C']]],{total:8}]]);
})();
