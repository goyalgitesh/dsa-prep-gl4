/* Additional repository-specific hard problem traces. */
(function(){
const E=window.AlgoPathExtras;if(!E)return;
const row=(label,values,hot=[])=>({label,values:values.map(String),hot,done:[]});
function T(module,id,title,description,complexity,flow,steps){E.examples.push({module,id,title,description,complexity,flow,make:()=>steps.map(([phase,note,rows,state])=>({phase,note,rows:rows.map(([l,v,h])=>row(l,v,h)),state:state||{},graph:null}))})}
T(10,'earliest-fully-connected-time','Earliest fully connected time · edge deletion variant','Friend and unfriend logs change the active graph. Plain DSU cannot remove edges.','Illustrative rebuild: O(q(V+E)) time worst case; offline segment-tree + rollback DSU can improve this',['Sort logs','Apply add/remove','Check components'],[
[0,'Four people. Process logs by timestamp, preserving input order on ties.',[['People',[0,1,2,3]],['Active edges',[]]],{components:4}],
[1,'t=1 FRIEND(0,1); t=2 FRIEND(1,2).',[['Active edges',['0–1','1–2']]],{components:2}],
[1,'t=3 UNFRIEND(1,2). Removing this bridge splits the component.',[['Active edges',['0–1']]],{components:3}],
[2,'t=4 FRIEND(2,3). Two disjoint pairs remain.',[['Active edges',['0–1','2–3']]],{components:2}],
[2,'t=5 FRIEND(1,2). Recompute reachability: all four connected.',[['Active edges',['0–1','1–2','2–3']]],{answer:5}]]);
T(7,'top-k-subset-sums-descending','Top K subset sums · heap of exclusions','Start with total weight; enumerate smallest excluded subset sums without generating all subsets.','O(n log n + k log(k+1)) time · O(k+n) space',['Sort weights','Pop smallest exclusion','Generate successors'],[
[0,'Weights [1,2,3], total 6, k=4. Empty exclusion yields 6. Seed heap (sum=1,index=0).',[['Weights',[1,2,3]],['Heap exclusions',['1@0']],['Output',[6]]]],
[1,'Pop exclusion 1. Output 6−1=5. Push exclude {1,2} sum 3 and replace with {2} sum 2.',[['Heap exclusions',['2@1','3@1']],['Output',[6,5]]]],
[2,'Pop exclusion 2. Output 4. Push {2,3} sum 5 and {3} sum 3.',[['Heap exclusions',['3@1','3@2','5@2']],['Output',[6,5,4]]]],
[1,'Pop either exclusion sum 3. Output 3, including multiplicity if later needed.',[['Output',[6,5,4,3]]],{answer:'6, 5, 4, 3'}]]);
T(7,'median-of-merged-rle-arrays','Median of sorted RLE arrays','Merge runs by value, count rank ranges without expanding repeated elements.','O(a+b) time for a,b runs · O(1) extra space',['Count total','Merge runs','Locate middle ranks'],[
[0,'A=[(1,2),(5,1)], B=[(2,3)]. Total N=6; zero-based middle ranks 2 and 3.',[['A',['1×2','5×1']],['B',['2×3']]],{N:6}],
[1,'Value 1 covers ranks 0 and 1. Skip both in one step.',[['Run',['1×2']]],{nextRank:2}],
[2,'Value 2 covers ranks 2,3,4, including both medians.',[['Run',['2×3']]],{middle1:2,middle2:2}],
[2,'Return (2+2)/2=2 without decompression.',[['Answer',[2]]],{answer:2}]]);
T(10,'find-all-recipes-producible','Recipe dependencies · topological processing','Track missing ingredients; available supplies and completed recipes trigger dependent recipes.','O(total ingredients + recipes + supplies) expected time and space',['Seed supplies','Decrease missing counts','Produce and propagate'],[
[0,'bread needs flour,yeast; sandwich needs bread,meat; cake needs eggs. Supply flour,yeast,meat.',[['Missing counts',[2,2,1]],['Available',['flour','yeast','meat']]]],
[1,'Process flour, yeast, meat. bread missing=0; sandwich missing=1; cake missing=1.',[['Missing counts',[0,1,1]],['Ready',['bread']]]],
[2,'Produce bread; decrement sandwich to 0.',[['Missing counts',[0,0,1]],['Ready',['sandwich']],['Produced',['bread']]]],
[2,'Produce sandwich. cake stays blocked by eggs. Return in original recipe order.',[['Produced',['bread','sandwich']]]]]);
T(9,'count-smaller-elements-to-right','Count smaller elements to the right · BIT','Compress values, scan right to left, query strictly lower ranks before inserting current rank.','O(n log n) time · O(n) space',['Compress ranks','Query smaller','Insert current'],[
[0,'Input [5,2,6,1]. Ranks: 1→1, 2→2, 5→3, 6→4.',[['Input',[5,2,6,1]],['Frequency',[0,0,0,0]]]],
[2,'Read 1 (rank1): query rank0=0; insert rank1.',[['Frequency',[1,0,0,0],[0]],['Answer',['?','?','?',0]]]],
[2,'Read 6: query ranks1…3=1; insert rank4.',[['Frequency',[1,0,0,1],[3]],['Answer',['?','?',1,0]]]],
[2,'Read 2: query rank1=1; insert rank2.',[['Frequency',[1,1,0,1],[1]],['Answer',['?',1,1,0]]]],
[2,'Read 5: query ranks1…2=2. Strictly smaller excludes equal ranks.',[['Answer',[2,1,1,0]]]]]);
T(2,'compute-turnstile-crossing-times','Turnstile · two queues and idle jumps','Keep entry and exit queues; previous direction has priority unless the turnstile was idle.','O(n) time · O(n) space',['Enqueue arrivals','Choose priority','Jump idle gaps'],[
[0,'Arrivals [0,0,1,5], directions [enter,exit,enter,exit]. At t=0, idle previously.',[['Entry queue',[0]],['Exit queue',[1]]]],
[1,'Exit wins when previously idle: person 1 crosses at 0.',[['Answer',['?',0,'?','?']]]],
[1,'At t=1, exit queue empty. Enter queue [0,2]; person 0 crosses.',[['Entry queue',[0,2],[0]],['Answer',[1,0,'?','?']]]],
[1,'At t=2, previous enter wins. Person 2 crosses.',[['Answer',[1,0,2,'?']]]],
[2,'No waiting people: jump to t=5 and reset idle priority. Person 3 crosses.',[['Answer',[1,0,2,5]]]]]);
T(4,'largest-single-color-rectangle','Largest single-color rectangle · row histograms','For each player, accumulate consecutive owned cells above each row and solve histogram maximum.','O(P·R·C) time · O(C) working space',['Choose color','Update heights','Monotonic stack area'],[
[0,'For color A, rows B A A C / B A A B / C C A A / B B C C.',[['Row 0',['B','A','A','C'],[1,2]],['Heights',[0,1,1,0]]],{best:2}],
[1,'Second row extends both A columns.',[['Row 1',['B','A','A','B'],[1,2]],['Heights',[0,2,2,0],[1,2]]],{area:4,best:4}],
[1,'Third row resets col1, extends col2, begins col3.',[['Row 2',['C','C','A','A'],[2,3]],['Heights',[0,0,3,1]]],{best:4}],
[2,'Last row has no A. Repeat for B and C; neither exceeds 4.',[['Largest area per color',['A:4','B:2','C:2']]],{answer:4}]]);
T(5,'minimize-max-height-grid-path','Minimize maximum terrain height · minimax Dijkstra','Use path cost max(previous cost, next height), not additive edge distance.','O(mn log(mn)) time · O(mn) space',['Seed start cost','Pop minimum bottleneck','Relax max cost'],[
[0,'Distinct grid [[0,4,6],[1,2,5],[8,3,7]]. Start cost is 0.',[['Row 0',[0,4,6],[0]],['Row 1',[1,2,5]],['Row 2',[8,3,7]]],{frontier:'(0,0):0'}],
[1,'Pop start; relax (1,0) with 1 and (0,1) with 4.',[['Heap',['(1,0):1','(0,1):4']]]],
[2,'Via (1,0) and (1,1), bottleneck 2; via (2,1), bottleneck 3.',[['Row 1',[1,2,5],[0,1]],['Row 2',[8,3,7],[1]]],{bestSoFar:3}],
[2,'Destination height 7 itself forces lower bound 7. Route through 1,2,3 reaches it with cost 7.',[['Path heights',[0,1,2,3,7]]],{answer:7}]]);
})();
