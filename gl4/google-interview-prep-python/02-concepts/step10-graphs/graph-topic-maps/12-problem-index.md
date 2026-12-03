# GRAPHS — Problem Index (Google L4 Final Revision)

Fast lookup companion to files 01–11. One row per problem, 143 problems, each appears exactly once.
Secondary families are named inside the approach column.

File map: 01 traversal · 02 cycles · 03 toposort · 04 BFS shortest paths · 05 Dijkstra/Bellman/Floyd ·
06 DSU · 07 MST · 08 bipartite · 09 Euler/bridges/SCC · 10 state-space · 11 trees.

Notation: V nodes, E edges, R×C grid, α = inverse Ackermann (treat as O(1)).

---

## 0. Family census — where the 143 problems live

| § | Family | File | Count | The sentence in the statement that routes here |
|---|---|---|---|---|
| 1 | Traversal, flood fill, components | 01 | 22 | "how many groups / islands", "is there a path", "copy the graph" |
| 2 | Cycle detection | 02 | 11 | "does it loop", "which edge to remove", "eventually safe" |
| 3 | Toposort and DAG DP | 03 | 14 | "prerequisites", "build order", "minimum semesters", "unique order" |
| 4 | BFS unweighted / 0-1 / multi-source | 04 | 6 | "minimum steps", "free unless", "spreads simultaneously" |
| 5 | Dijkstra / Bellman-Ford / Floyd / bottleneck | 05 | 24 | "minimum cost", "at most k stops", "all pairs", "maximise the minimum" |
| 6 | Disjoint Set Union | 06 | 24 | "merge by shared X", "queries sorted by a threshold", "things get removed" |
| 7 | Minimum spanning tree | 07 | 4 | "connect everything at minimum total cost" |
| 8 | Bipartite, colouring, matching | 08 | 4 | "two groups", "enemies apart", "pair them up" |
| 9 | Euler, bridges, articulation, SCC | 09 | 5 | "use every edge once", "which removal disconnects" |
| 10 | State-space, bitmask, games | 10 | 7 | "visit every node", n ≤ 15, "both play optimally" |
| 11 | Trees as graphs | 11 | 6 | n−1 edges, "for every node as root", "diameter" |
| 12 | MISC — not really graphs | — | 16 | looks like a graph, is not |

Complexity floors worth quoting from memory:

| Tool | Time | Space | Hard precondition |
|---|---|---|---|
| BFS / DFS | O(V+E) | O(V) | none |
| 0-1 BFS (deque) | O(V+E) | O(V) | weights ∈ {0,1} only |
| Dijkstra (lazy heap) | O(E log V) | O(V+E) | all weights ≥ 0 |
| Bellman-Ford | O(V·E) | O(V) | none; K rounds ⇒ ≤ K edges |
| Floyd–Warshall | O(V³) | O(V²) | k outermost |
| DSU (rank + compression) | O(E α) | O(V) | no deletions, ever |
| Kruskal / Prim | O(E log E) / O(V²) | O(V) | undirected, connected for a spanning tree |
| Tarjan bridges / APs | O(V+E) | O(V) | skip the parent edge, not the node |
| Bitmask BFS/DP | O(2ⁿ·n) or O(2ⁿ·n²) | O(2ⁿ·n) | n ≤ ~20 |

---

## 1. Traversal, flood fill, connected components → file 01

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 200 | Number of Islands | grid flood fill | count maximal 4-connected blobs of '1' | DFS/BFS from every unvisited '1', sink as you go | O(RC) | marking visited on pop instead of push → same cell queued many times | count islands if input streams in (→ DSU, LC 305); diagonal connectivity; 8 directions |
| 695 | Max Area of Island | grid flood fill + accumulate | "largest island area" | flood fill returning 1 + sum(children) | O(RC) | returning area from the loop instead of the recursion; double counting a cell visited twice | do it iteratively; do it without mutating the grid |
| 130 | Surrounded Regions | flood fill from the border | flip 'O' unless touching the edge | DFS from all border 'O' marking safe, then flip the rest | O(RC) | starting from interior 'O' and trying to prove enclosure — always start from the border | LC 1020 enclaves; LC 1254 closed islands; why border-first is O(RC) and interior-first is not |
| 1020 | Number of Enclaves | border flood fill | count land cells unreachable from the border | same as 130, count survivors | O(RC) | counting islands instead of cells | return the count of islands too |
| 1254 | Number of Closed Islands | border flood fill | islands of 0 fully inside | sink border-connected 0s, then count remaining blobs | O(RC) | forgetting that the sea is 0 here, not 1 | what if the grid is a torus (wrap-around) |
| 694 | Number of Distinct Islands | flood fill + canonical shape | "distinct shapes", translation only | flood fill recording offsets from the anchor, hash the path/offset string | O(RC) | using absolute coordinates in the key — every island then looks unique | allow rotation/reflection (→ 711) |
| 711 | Number of Distinct Islands II | flood fill + canonicalization | shapes equal under rotation + reflection | generate 8 transforms, normalize each to min-corner, take the lexicographically smallest | O(RC log RC) | forgetting reflections (only 4 rotations) or not re-normalizing after transform | prove the 8 transforms are the whole dihedral group |
| 827 | Making A Large Island | flood fill + island id map | flip at most one 0, maximize island | label islands with ids and sizes, then for each 0 sum the distinct neighbor ids + 1 | O(RC) | summing duplicate ids when two neighbors are the same island — dedupe the ids per cell | all-1s grid edge case; flip up to two 0s |
| 959 | Regions Cut By Slashes | flood fill on a 3× upscale | '/' and '\' cut a cell | expand each cell to a 3×3 block, draw the slash, count 0-regions (or DSU on 4 triangles) | O(9·N²) | using 2× upscale — diagonals then leak through the corner | do it with DSU on 4 triangles per cell |
| 3619 | Count Islands With Total Value Divisible by K | flood fill + accumulate | "island sum divisible by k" | flood fill summing values, test sum % k == 0 | O(RC) | overflow on the sum (not an issue for Python ints; use long in Java) | k up to 1e9, values up to 1e9 |
| 2658 | Maximum Number of Fish in a Grid | flood fill + accumulate | best connected water blob by fish sum | flood fill sum over cells > 0, take max | O(RC) | starting a fill from a 0 cell and reporting 0 as an answer | make it multi-start with a budget of moves |
| 1267 | Count Servers that Communicate | looks grid-graph, actually counting | server counts if it shares a row or column | row counts + column counts, then a second pass | O(RC) | writing a full DFS — connectivity is not what is asked, sharing a line is | now require actual connectivity (then it is a real flood fill) |
| 133 | Clone Graph | traversal + identity map | deep copy an undirected graph | DFS/BFS with `old → new` hash map, create the node on first visit | O(V+E) | recursing before inserting into the map → infinite loop on a cycle | iterative version; clone a graph with weights; why the map must be written before recursing |
| 547 | Number of Provinces | components on adjacency matrix | n×n matrix, count groups | DFS over rows, or DSU over i<j pairs | O(V²) | iterating edges as if it were a list — it is a matrix, so V² is the floor | switch to DSU and support online friendship events |
| 323 | Number of Connected Components | components on an edge list | plain "how many components" | build adjacency, DFS from every unvisited node — or DSU, answer = n − successful unions | O(V+E) | forgetting the outer loop over all nodes → only one component counted | do it with DSU; handle self-loops and duplicate edges |
| 1971 | Find if Path Exists in Graph | reachability | single source→dest reachability | BFS/DFS, or DSU find(s) == find(t) | O(V+E) | recursive DFS stack overflow at V = 2·10⁵ — use an explicit stack or BFS | many queries on a static graph → precompute component ids |
| 841 | Keys and Rooms | reachability from node 0 | rooms contain keys to other rooms | DFS/BFS from 0, answer = visited count == n | O(V+E) | treating it as undirected — keys are directed edges | which minimum set of extra keys makes it complete |
| 2101 | Detonate the Maximum Bombs | build directed graph then reach | "chain reaction", ranges | O(n²) build: i→j if dist(i,j) ≤ r_i; DFS from each node, take max reached | O(V³) worst / O(V²) per source | using r_i + r_j (overlap) instead of r_i only — reachability is one-directional | squared distance to avoid sqrt; overflow in dist² (not an issue for Python ints) |
| 2685 | Count the Number of Complete Components | components + edge count per component | "complete" = every pair connected | per component collect (nodes v, edges e) via DFS or DSU, complete iff e == v(v−1)/2 | O(V+E) | counting each undirected edge twice — halve it, or count from the DSU edge tally | verify without counting edges (degree == v−1 for all) |
| 2492 | Minimum Score of a Path Between Two Cities | component min-edge | path may reuse edges, min edge on it | component containing 1 and n, answer = min edge inside it | O(V+E) | running Dijkstra — reuse of edges makes the whole component reachable, so it is not a path problem | why revisiting allowed collapses this to a component scan |
| 3532 | Path Existence Queries in a Graph I | implicit-adjacency components | sorted array, edge iff \|diff\| ≤ maxDiff | single scan: new component when nums[i] − nums[i−1] > maxDiff; compare component ids | O(V + Q) | building the O(V²) edge set explicitly → TLE | unsorted input; maxDiff varying per query (→ 3534) |
| 1466 | Reorder Routes to Make All Paths Lead to City Zero | traversal on a tree with edge direction flags | n−1 edges, reorient toward the root | build both directions with a flag, DFS from 0, count edges traversed in the forward direction | O(V) | forgetting the parent check and bouncing back along the edge you came from | reorient toward an arbitrary root k; rerooting flavour |

### Must reproduce cold — LC 200 Number of Islands

Invariant to say aloud: **a cell is marked visited at the moment it is discovered (pushed), never when it is popped.**
Grid = graph, cell = node, 4 neighbours = edges; the outer double loop supplies the "for every component" sweep.
Each cell is enqueued at most once, so total work is O(RC) regardless of the number of islands.
State the recursion depth risk out loud: worst case RC deep on a 300×300 grid — offer the BFS/explicit-stack variant.
Follow-up you should pre-empt: streaming edges/land additions → this becomes DSU (LC 305), not repeated flood fill.

---

## 2. Cycle detection → file 02

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 141 | Linked List Cycle | Floyd tortoise–hare | "does the list loop" | slow +1, fast +2, meeting ⇒ cycle | O(n) / O(1) | dereferencing `fast.next` without checking `fast` first | do it with O(1) space and no mutation; hashset alternative and why it is worse |
| 142 | Linked List Cycle II | Floyd + entry point | "return the node where it starts" | after the meeting, reset one pointer to head, advance both by 1, they meet at the entry | O(n) / O(1) | starting phase two from the meeting point for both pointers | prove the head-to-entry = meeting-to-entry distance claim |
| 287 | Find the Duplicate Number | Floyd on array-as-graph | nums[i] ∈ [1,n], one duplicate, read-only | treat i → nums[i] as a functional graph, cycle entrance = duplicate | O(n) / O(1) | using nums[0] as the start after mapping — index 0 must not be inside the cycle | binary search on value (count ≤ mid) version; why sorting/marking is disallowed |
| 261 | Graph Valid Tree | undirected acyclic + connected | "is this a valid tree" | check E == V−1 AND connected (one DFS) — or DSU with no failed union | O(V+E) | checking only acyclicity, or only connectivity — a tree needs both | multiple components each a tree = forest; count trees in a forest |
| 684 | Redundant Connection | undirected cycle, which edge | tree + one extra edge, return the extra one | DSU in input order, return the first edge whose endpoints already share a root | O(E α) | returning the last edge of the list, or the smallest edge — the spec wants the last one that closes a cycle in input order | do it with DFS instead; then 685 with directions |
| 685 | Redundant Connection II | directed, two cases | rooted tree + one extra directed edge | find a node with two parents; if none, remove the cycle edge; if there is one, remove whichever of the two candidate parent-edges keeps it acyclic | O(V α) | collapsing the two cases into one — two-parents and cycle can co-occur, and then only one candidate is legal | enumerate the three shapes on the whiteboard before coding |
| 802 | Find Eventual Safe States | cycle-free reachability | "all paths lead to a terminal" | Kahn on the reversed graph from out-degree-0 nodes — or DFS with 3-colour marking | O(V+E) | using a plain boolean visited in DFS: a node visited on another path is not proof of safety, only a finished-safe colour is | why the reversed-graph peel is the same as colouring |
| 1059 | All Paths from Source Lead to Destination | cycle + sink check | every path must end at destination | DFS with colours: fail on a grey revisit (cycle), fail on a dead end ≠ destination, destination must have out-degree 0 | O(V+E) | forgetting destination must be a sink, and forgetting nodes with no outgoing edges other than destination are failures | infinite-path case; multiple destinations |
| 1559 | Detect Cycles in 2D Grid | undirected grid cycle with parent skip | same-letter cycle of length ≥ 4 in a grid | DFS carrying the parent cell, a visit to an already-visited same-letter cell that is not the parent ⇒ cycle | O(RC) | skipping "the previous cell" by value rather than by coordinate — two neighbours can share a letter | why length ≥ 4 comes free from the parent skip |
| 2127 | Maximum Employees to Be Invited to a Meeting | functional graph, cycles + chains | each node has exactly one out-edge | Kahn-peel the non-cycle nodes; for cycles of length 2 add the two longest in-chains, else take max cycle length | O(V) | mixing the two regimes — 2-cycles sum with chains, longer cycles do not | why cycles ≥ 3 cannot absorb chains at a round table |
| 2360 | Longest Cycle in a Graph | functional graph, longest cycle | edges[i] = one successor or −1 | iterative walk with a global visit timestamp per start; cycle length = current time − time first seen | O(V) | resetting the timestamp map per start → O(V²); or not distinguishing "seen this run" from "seen earlier" | shortest cycle instead; general (non-functional) graph needs BFS per node |

---

## 3. Topological sort and DAG DP → file 03

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 207 | Course Schedule | cycle in a directed graph | "can you finish all courses" | Kahn: push indegree-0, pop and decrement; answer = processed == V | O(V+E) | building the edge in the wrong direction — prereq → course, not course → prereq | return the order (→ 210); DFS-with-pathVis version; duplicate edges |
| 210 | Course Schedule II | toposort order | "return any valid order" | Kahn, collect pop order; empty if processed < V | O(V+E) | returning a partial order on a cycle instead of an empty array | lexicographically smallest order (min-heap instead of queue) |
| 269 | Alien Dictionary | toposort on characters | dictionary sorted in an unknown alphabet | compare adjacent words char by char, first mismatch gives one edge, then Kahn over the 26 letters | O(total chars) | the prefix case: if `w1` is longer than `w2` and `w2` is a prefix of `w1`, the input is invalid — return "" | multiple valid orders → return all/lexicographically smallest; unseen letters must still appear |
| 444 | Sequence Reconstruction | toposort uniqueness | "is the supersequence unique" | Kahn; unique iff the queue holds exactly one node at every step and the order matches | O(V+E) | checking only that a valid order exists — uniqueness is the queue-size-1 condition | count the number of distinct topological orders |
| 1136 | Parallel Courses | toposort by levels | "minimum semesters" | Kahn level by level, answer = number of levels; −1 if a cycle | O(V+E) | counting nodes instead of levels; forgetting the cycle check | limit k courses per semester (→ 1494, becomes bitmask/NP-hard flavour) |
| 2115 | Find All Possible Recipes from Given Supplies | toposort on a bipartite-ish dependency graph | recipes need ingredients, ingredients may be recipes | ingredient → recipe edges, indegree = number of missing ingredients, seed the queue with the supplies | O(total ingredients) | treating every unknown ingredient as satisfiable, or not putting supplies in a set first | cyclic recipes; report which recipes are impossible and why |
| 2050 | Parallel Courses III | DAG longest path DP | "minimum time, unlimited parallelism" | Kahn with `finish[v] = max(finish[u]) + time[v]`, answer = max finish | O(V+E) | relaxing before all predecessors are done — only update when indegree hits 0 | why longest path is easy on a DAG and NP-hard in general |
| 1857 | Largest Color Value in a Directed Graph | DAG DP with 26 counters | path score = max colour frequency | Kahn carrying `cnt[v][26] = max over preds`, then +1 for v's own colour | O(26·(V+E)) | returning a value on a cyclic graph — must return −1; and forgetting to add v's own colour after the max | reduce the 26 to a bitmask; memory-optimised DFS+memo version |
| 2192 | All Ancestors of a Node in a DAG | ancestor closure | "list all ancestors" | DFS from each source marking reachable descendants (push the source id), or Kahn propagating bitsets | O(V·E) | propagating parent sets by copy at every node → memory blow-up; use the per-source DFS instead | V up to 10⁵ (bitset per node is too big) |
| 1462 | Course Schedule IV | reachability closure | many "is u a prerequisite of v" queries | Floyd–Warshall on booleans, or BFS/DFS from every node | O(V³) or O(V·E) | doing a fresh BFS per query instead of precomputing the closure | V = 10⁴ (then per-query BFS or bitset closure) |
| 1203 | Sort Items by Groups Respecting Dependencies | two-level toposort | items grouped, order inside and across groups | give each ungrouped item its own group; toposort groups, then toposort items inside each group, concatenate | O(V+E) | assigning all ungrouped items to one shared group id — that invents constraints | cycle possible at either level; report which level failed |
| 2392 | Build a Matrix With Conditions | two independent toposorts | row conditions and column conditions | toposort rows, toposort columns, place value v at (rowPos[v], colPos[v]) | O(k² + E) | thinking the two orders interact — they are independent; and forgetting unconstrained values still need a slot | k=400 with dense conditions; detect an impossible input |
| 1557 | Minimum Number of Vertices to Reach All Nodes | indegree only | "smallest set reaching every node" | answer = all nodes with indegree 0 | O(V+E) | running any traversal at all — the DAG guarantee makes indegree-0 both necessary and sufficient | prove necessity and sufficiency; what breaks if cycles are allowed |
| 329 | Longest Increasing Path in a Matrix | implicit DAG, DFS + memo | strictly increasing path, any start | memoised DFS: `len(cell) = 1 + max(len(higher neighbour))` — the increasing constraint makes it acyclic | O(RC) | no memo (exponential), or resetting the memo per start cell | Kahn/peeling version by indegree; allow equal values (then it is cyclic and the problem changes) |

### Must reproduce cold — LC 207 / 210 Course Schedule I & II

Invariant to say aloud: **a node is emitted only when its indegree reaches 0, i.e. every prerequisite is already emitted.**
Edge direction is prereq → course. Getting this backwards still "works" on symmetric test cases and fails on the real ones.
Cycle test is `processed_count < V` — no separate detection pass, and on a cycle 210 returns an empty array, not a partial order.
Both are O(V+E) time and O(V+E) space; the DFS alternative needs the three-state colour array (`pathVis`), not a plain visited.
Follow-up to pre-empt: lexicographically smallest order = swap the queue for a min-heap, O(V+E log V).

### Must reproduce cold — LC 269 Alien Dictionary

Invariant to say aloud: **only the first differing character between two adjacent words yields an edge; everything after it is unconstrained.**
Every distinct character in the input must appear in the output even if it has no edges — seed the node set from all words first.
The prefix case is the whole trick: `["abc","ab"]` is invalid input (return ""), and it is not caught by cycle detection.
Cycle ⇒ return ""; ambiguity (multiple valid orders) ⇒ still return any one, unless the interviewer asks for all.
Complexity O(sum of word lengths) with a 26-node graph — say the alphabet is bounded, so the graph part is O(1)-ish.

### Must reproduce cold — LC 329 Longest Increasing Path in a Matrix

Invariant to say aloud: **the strictly-increasing constraint makes the implicit graph a DAG, so memo values are final and need no visited set.**
`len(r,c) = 1 + max(len of the 4 neighbours with a strictly greater value)`, default 1.
No `visited` array is needed — that is the point; a cycle is impossible because values strictly increase along any path.
O(RC) time, O(RC) space; each cell computed once, four edge lookups each.
Follow-up: switch to Kahn peeling by "number of smaller neighbours" if the interviewer bans recursion.

---

## 4. BFS on unweighted / 0-1 / multi-source graphs → file 04

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 1368 | Min Cost to Make at Least One Valid Path in a Grid | 0-1 BFS | following the arrow is free, turning costs 1 | deque BFS: the arrow direction pushes to the front (cost 0), the other three to the back (cost 1) | O(RC) | using a plain queue with a cost array — level order breaks once edges have two weights | why 0-1 BFS keeps the deque sorted; Dijkstra as the fallback O(RC log RC) |
| 2290 | Minimum Obstacle Removal to Reach Corner | 0-1 BFS | empty cell free, obstacle costs 1 | deque BFS, 0 to front, 1 to back | O(RC) | popping a stale entry and re-expanding — check `d > dist[cell]` and skip | k obstacle types with weights 0..k (→ Dijkstra) |
| 3286 | Find a Safe Walk Through a Grid | 0-1 BFS on health | health decreases only on unsafe cells | 0-1 BFS minimising damage; reachable iff `health − damage(end) ≥ 1` | O(RC) | comparing against `> 0` after already subtracting the final cell twice, or forgetting the start cell's own damage | maximise remaining health along all paths; state = (cell, health) version |
| 2045 | Second Minimum Time to Reach Destination | BFS levels + traffic lights | strictly second smallest arrival time | BFS keeping the two best distances per node, then simulate the signal: if `(t / change)` is odd, wait until `(t/change + 1) · change` | O(V+E) | reporting `shortest + 2` blindly — it is only that when a strictly longer path does not exist; and applying the traffic rule at the destination | k-th minimum time; why dist1/dist2 per node suffices |
| 3243 | Shortest Distance After Road Addition Queries I | BFS per query | new shortcut added, re-answer each time | BFS from 0 after each added edge (n, q small) | O(q·(V+E)) | rebuilding the adjacency list from scratch per query instead of appending | n = 10⁵ (then the DSU/interval-jump trick of the II variant) |
| 1298 | Maximum Candies You Can Get from Boxes | BFS over unlocked state | boxes contain keys and other boxes | queue of reachable boxes + a set of held keys; re-scan the deferred boxes whenever a new key arrives | O(V + E) | dropping a box you could not open yet and never revisiting it — keep a "found but locked" set | prove the re-scan converges; ordering does not affect the total |

---

## 5. Weighted shortest paths — Dijkstra / Bellman-Ford / Floyd / bottleneck → file 05

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 743 | Network Delay Time | plain Dijkstra | "time for the signal to reach all nodes" | min-heap Dijkstra from k, answer = max dist, −1 if any is INF | O(E log V) | forgetting the unreachable check (max over INF) and returning a garbage number | negative delays (→ Bellman-Ford); return the slowest node too |
| 787 | Cheapest Flights Within K Stops | Bellman-Ford, bounded rounds | "at most k stops" | K+1 rounds of relaxation on a **copy** of dist per round | O(K·E) | relaxing in place — one round then leaks multi-edge paths; or plain Dijkstra, which discards a costlier-but-shorter-hop path | Dijkstra on state (node, stops); exactly k stops instead of at most |
| 1334 | Find the City With the Smallest Number of Neighbors at a Threshold Distance | Floyd–Warshall | all-pairs, V ≤ 100 | Floyd, then count `dist[i][j] ≤ threshold` per row, tie-break by the largest index | O(V³) | putting k in the inner loop instead of outermost — the DP over "intermediate set" collapses | V = 10⁴ (→ Dijkstra per node); tie-break direction |
| 1514 | Path with Maximum Probability | Dijkstra maximising a product | edge weights are probabilities | max-heap Dijkstra, relax with `p[u] · w`, first pop of the target is final | O(E log V) | using a min-heap, or `-log` without care for p = 0; probabilities ≤ 1 is what makes the greedy valid | why the popped-is-final invariant survives multiplication by factors ≤ 1 |
| 1631 | Path With Minimum Effort | minimise the max edge (bottleneck) | "effort = maximum absolute difference" | Dijkstra where `relax = max(cur, |Δ|)` — or binary search the answer + BFS — or sort edges + DSU until start/end join | O(RC log RC) | summing the differences instead of taking the max | all three tools and when each wins; return the path itself |
| 778 | Swim in Rising Water | minimise the max cell | "least time until you can swim to the end" | Dijkstra on `max(cur, grid[nxt])` — or binary search t + BFS — or DSU adding cells in increasing height | O(RC log RC) | treating it as a sum-cost path | prove the three formulations agree; return the arrival time per cell |
| 1102 | Path With Maximum Minimum Value | maximise the min cell | "score = minimum value on the path" | max-heap Dijkstra on `min(cur, grid[nxt])` — or DSU on cells sorted descending | O(RC log RC) | using a min-heap out of habit and getting the worst path | 8-directional; k-th best score |
| 2812 | Find the Safest Path in a Grid | multi-source BFS then maximise the min | "safeness = distance to the nearest thief" | multi-source BFS from all thieves for the distance field, then max-min Dijkstra/DSU/binary search on it | O(RC log RC) | computing distance with a single-source BFS per thief → O(RC · thieves) | Chebyshev instead of Manhattan distance; return the path |
| 3419 | Minimize the Maximum Edge Weight of Graph | binary search + reverse reachability | "every node reaches node 0, out-degree ≤ threshold" | binary search the weight cap, BFS/DFS on **reversed** edges from 0 keeping only edges ≤ cap; the out-degree bound is never binding | O(E log W) | forgetting to reverse the graph — "all reach 0" is reachability in the reverse direction | prove the threshold constraint is vacuous; parametric search vs sorted-edge sweep |
| 399 | Evaluate Division | weighted DFS on ratios | a/b given, ask c/d | build a weighted graph both ways (w and 1/w), DFS/BFS multiplying along the path | O(Q·(V+E)) | not returning −1 for an unknown variable, only for a disconnected pair | weighted DSU with ratio compression → near O(1) per query; floating-point drift |
| 3387 | Maximize Amount After Two Days of Conversions | product path, two graphs | rates on day 1 then day 2 | DFS/Dijkstra product from start on day 1's graph, then from every reachable node on day 2's reversed rates, take the max | O(V·E) | ignoring that day 2's conversions can go backwards (use 1/rate edges) | k days; cycles that multiply above 1 (arbitrage) |
| 2577 | Minimum Time to Visit a Cell In a Grid | Dijkstra with parity waiting | cells open only at or after a time | Dijkstra with `t = max(grid[nxt], cur+1)` plus a parity fix: `t += (t − grid[nxt]) % 2` — impossible if both cells adjacent to (0,0) exceed 1 | O(RC log RC) | missing the "wiggle in place to burn 2 units" parity adjustment | why you can always waste exactly 2 units; the early-impossible check |
| 3341 | Find Minimum Time to Reach Last Room I | Dijkstra with a wait floor | rooms have earliest-entry times | Dijkstra with `relax = max(cur, moveTime[nxt]) + 1` | O(RC log RC) | using `cur + 1` and ignoring the room's opening time | move cost alternating 1/2 (→ 3342) |
| 3342 | Find Minimum Time to Reach Last Room II | Dijkstra with alternating cost | move cost alternates 1 then 2 | same as 3341 but cost = 1 + ((r+c) & 1), determined by the cell's parity | O(RC log RC) | tracking parity as extra state — it is fully determined by (r+c), so no state doubling is needed | prove the parity is positional; general k-cycle costs |
| 1976 | Number of Ways to Arrive at Destination | Dijkstra + path counting | "count shortest paths, mod 1e9+7" | Dijkstra; on `<` set ways = ways[u], on `==` add ways[u] | O(E log V) | counting on a stale pop, or forgetting the mod on the addition | count second-shortest paths; why the DAG of tight edges is acyclic |
| 2203 | Minimum Weighted Subgraph With at Most Two Sources | 3 × Dijkstra meet-in-the-middle | two sources must both reach a destination | Dijkstra from src1, from src2, and from dest on the **reversed** graph; answer = min over v of the three sums | O(E log V) | one Dijkstra from dest on the forward graph; and INF handling (use `math.inf` or a large int; Python ints don't overflow, but INF must still not be treated as a real distance) | k sources; return the subgraph edges |
| 1786 | Number of Restricted Paths From First to Last Node | Dijkstra then DAG DP | "restricted" = strictly decreasing distance to n | Dijkstra from n, then memoised DFS/DP counting paths over edges with `dist[u] > dist[v]` | O(E log V) | running the DP before Dijkstra finishes, or counting over all edges (cyclic) instead of the decreasing ones | prove the restricted edge set is a DAG; iterative DP in sorted-dist order |
| 2699 | Modify Graph Edge Weights | Dijkstra + constructive assignment | some edges are −1, hit an exact target | set all −1 to 1, Dijkstra; then process candidate edges one at a time, raising one to close the gap exactly, re-running Dijkstra | O(E² log V) | assigning all unknown edges at once — you must re-check after each because the shortest path can change | prove the greedy one-edge-at-a-time is sufficient; impossibility conditions |
| 499 | The Maze III | Dijkstra with lexicographic tie-break | ball rolls until a wall, output the path string | Dijkstra on (distance, path string) with the pair comparison; roll to the stop before enqueuing | O(RC log RC · L) | comparing strings before distances, or stopping the roll one cell early/late at the hole | store the path as a parent chain instead of strings; memory cost |
| 1928 | Minimum Cost to Reach Destination in Time | DP over (node, time) | max time budget, minimise fee | `dp[t][v]` = min fee to be at v at time t, iterate t from 0 to maxTime — or Dijkstra on (fee, node, time) | O(maxTime · E) | using plain Dijkstra on fee only — the cheapest path can exceed the time budget | maxTime = 10⁹ (then Dijkstra on state with pruning); passing exactly at maxTime |
| 2977 | Minimum Cost to Convert String II | Floyd/Dijkstra on substrings + string DP | substring replacements with costs | map original/changed strings to ids, all-pairs shortest cost between ids, then `dp[i]` over cut positions with a trie/hash for candidate lengths | O(m³ + n·m) | rebuilding the pair costs inside the DP; and forgetting the "skip if characters already match" transition | 2976 is the single-character version; overlapping substitutions must not overlap |
| 2976 | Minimum Cost to Convert String I | Floyd on 26 nodes | single-char substitutions with costs | Floyd–Warshall on a 26×26 matrix, then sum per position, −1 if any is INF | O(26³ + n) | taking the direct cost only, ignoring that a cheaper multi-hop conversion may exist | 2977 substring version; unicode alphabet size |
| 3650 | Minimum Cost Path with Edge Reversals | Dijkstra on an augmented graph | you may traverse an edge backwards at 2× cost | add a reverse edge of weight 2w for every forward edge w, run Dijkstra once | O(E log V) | doubling the node set for a "reversed?" flag — unnecessary, since the reversal is per-edge and unlimited | limit the number of reversals to k (then state = (node, reversals)) |
| 3534 | Path Existence Queries in a Graph II | sorted array + greedy jumps | edge iff \|diff\| ≤ maxDiff, queries ask minimum hops | sort with original indices, precompute the farthest reachable index per position, then binary lifting / sparse table over the jump function | O(V log V + Q log V) | BFS per query (→ TLE at 10⁵), or forgetting to map back to original indices after sorting | why greedy farthest-jump is optimal on the line; the I variant is just component ids |

### Must reproduce cold — LC 743 Network Delay Time

Invariant to say aloud: **when a node is popped from the min-heap its distance is final — this holds only because all weights are ≥ 0.**
Lazy Dijkstra: push (dist, node), on pop skip if `d > dist[node]`; no decrease-key needed.
Answer is `max(dist)` over all nodes and `-1` if any node is still INF — that unreachable check is the most commonly dropped line.
O(E log V) time, O(V+E) space. State that the heap can hold up to E entries.
Follow-up: one negative delay breaks the popped-is-final invariant → Bellman-Ford O(V·E).

### Must reproduce cold — LC 787 Cheapest Flights Within K Stops

Invariant to say aloud: **after round i, `dist[v]` is the cheapest cost to v using at most i edges** — so K+1 rounds is exactly the stop budget.
Copy `dist` into `tmp` at the start of each round and relax from `dist` into `tmp`; relaxing in place lets a single round chain two edges.
Dijkstra on cost alone is wrong: a more expensive path with fewer stops can be the only feasible one.
The correct Dijkstra variant keeps state `(cost, node, stopsUsed)` and allows revisiting a node with a smaller stop count.
O(K·E) time, O(V) space; say the numbers (n ≤ 100, K ≤ 100) to justify choosing Bellman-Ford over the state Dijkstra.

### Must reproduce cold — LC 399 Evaluate Division

Invariant to say aloud: **a/b is the product of edge weights along any path from a to b; consistency of the input makes the path choice irrelevant.**
Build both directions: a→b with w and b→a with 1/w. DFS multiplying, visited set to avoid looping.
Return −1.0 when either variable is absent from the graph **and** when they are in different components — both cases, not just one.
`a/a` is 1.0 only if `a` exists; a missing variable is still −1.0.
Follow-up: weighted DSU storing the ratio to the representative gives near-O(1) queries — mention path compression must scale the ratio.

---

## 6. Disjoint Set Union → file 06

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 305 | Number of Islands II | incremental DSU on a grid | land is added one cell at a time | DSU over R·C ids; on each addLand, count += 1 then subtract 1 per successful union with an existing land neighbour | O(k α) | re-running flood fill per query → O(k·RC); or double-counting when two neighbours are already joined | removals of land (→ reverse time); return the largest island after each step |
| 721 | Accounts Merge | DSU keyed by a shared property | accounts merge if they share any email | union all emails inside one account, map email → owner name, group by root, sort each group | O(N log N) | unioning account indices only and losing the email→account link; forgetting to sort the emails in each group | streaming accounts; case-insensitive emails |
| 737 | Sentence Similarity II | DSU on words, transitive | similarity is transitive (unlike 734) | union each similar pair, then compare word by word: equal or same root | O(N + P) | using a pair set instead of DSU — 734 is non-transitive, 737 is | why 734 needs no DSU; unequal sentence lengths ⇒ false immediately |
| 839 | Similar String Groups | DSU with an O(L) similarity test | groups of anagram-ish strings | for every pair test "differs in exactly 0 or 2 positions", union; count roots | O(N²·L) | writing an edit-distance test — the definition is exactly-two-swapped, nothing else | N large with short strings → bucket by wildcard patterns |
| 947 | Most Stones Removed with Same Row or Column | DSU on row/column labels | "stones share a row or column" | union `row r` with `col c + 10000` for each stone; answer = stones − number of roots | O(N α) | unioning stone indices pairwise in O(N²), or colliding the row and column id spaces | prove the answer is always size − components |
| 952 | Largest Component Size by Common Factor | DSU on prime factors | "share a common factor > 1" | for each number union it with each of its prime factors (trial divide to √n), then count the largest group by original numbers | O(N √M α) | counting group sizes by factor roots instead of by the input numbers; forgetting the number itself when it is prime | sieve of smallest prime factor to speed up; numbers up to 10⁵ |
| 990 | Satisfiability of Equality Equations | DSU, two passes | equations "a==b" and "a!=b" | process all `==` first, then check no `!=` pair shares a root | O(N α) | interleaving the two kinds — an inequality seen early may be satisfiable after later unions | add `<` relations (then it becomes toposort, not DSU) |
| 1061 | Lexicographically Smallest Equivalent String | DSU with a min representative | equivalence classes of letters, output smallest | union by **smallest character** as the representative, not by rank; then map every char to its root | O(N α) | union by rank/size — the representative then is not the smallest letter and the output is wrong | why this is the one case where you deliberately drop union-by-rank |
| 1101 | The Earliest Moment Everyone Become Friends | DSU with a component counter | "when does everyone become connected" | sort logs by timestamp, union, return the timestamp when the component count reaches 1 | O(N log N) | returning the timestamp of the last log instead of the one that completed the merge | streaming logs out of order; when does it split (→ reverse time) |
| 1202 | Smallest String With Swaps | DSU + sort inside each group | swaps are unlimited within pairs | union swap pairs, gather the indices and characters per root, sort both, write back | O(N log N) | sorting the whole string, or assuming pairs form contiguous runs | prove any permutation inside a component is achievable |
| 1319 | Number of Operations to Make Network Connected | DSU, components − 1 | "minimum cables to move" | answer = components − 1, and −1 if `edges < n − 1` | O(E α) | forgetting the impossibility check on the edge count | count the redundant cables too |
| 1579 | Remove Max Number of Edges to Keep Graph Fully Traversable | two parallel DSUs | Alice edges, Bob edges, shared edges | process type-3 first in **both** DSUs, then type-1 in Alice's and type-2 in Bob's; answer = total − used; −1 unless both end with 1 component | O(E α) | processing type-1/2 before type-3 — a shared edge then looks redundant when it was the cheap one | k users instead of 2; why type-3-first is greedy-optimal |
| 1632 | Rank Transform of a Matrix | DSU + per-value toposort | ranks tied across a shared row/column | group cells by value, DSU the cells of equal value sharing a row/column, rank = 1 + max(rowMax, colMax) of the group, update both maxima | O(RC log RC α) | ranking cells independently — ties in the same row/column must receive the same rank | prove the value-ascending sweep is safe |
| 1697 | Checking Existence of Edge Length Limited Paths | offline DSU, sorted queries | "is there a path with all edges < limit" | sort edges and queries by weight, sweep adding edges below the limit, answer with find | O((E+Q) log) | answering queries in input order — you must sort and then restore the original order | online queries (→ Kruskal reconstruction tree / max-edge LCA) |
| 1970 | Last Day Where You Can Still Cross | reverse-time DSU | water floods day by day, when is crossing lost | iterate days backwards adding land, DSU with virtual top and bottom nodes, answer = the first day the two connect | O(RC α) | forward simulation with re-BFS per day → O(days·RC); DSU cannot delete, hence the reverse | binary search on the day + BFS as the alternative |
| 2092 | Find All People With Secret | time-grouped DSU with rollback | meetings at timestamps, secret spreads | sort meetings by time, union each same-time batch, then **reset** the members of that batch who do not know the secret | O(M log M) | not resetting within the batch — a non-knower stays wrongly attached and leaks the secret backwards in time | why per-batch rollback is required and per-meeting is not enough |
| 2421 | Number of Good Paths | DSU in value order | path endpoints equal, all interior values ≤ them | sort nodes by value, add edges whose both endpoints are ≤ the current value, count pairs by the per-root tally of max-valued nodes | O(V log V) | counting pairs before finishing all unions at the current value; forgetting the n single-node paths | prove processing in ascending value keeps interiors valid |
| 2503 | Maximum Number of Points From Grid Queries | offline sorted sweep | queries ask "cells reachable with all values < q" | sort queries ascending, min-heap BFS from (0,0) popping cells below the threshold, carry the running count between queries | O(RC log RC + Q log Q) | restarting the traversal per query; or DSU without the value ordering | DSU over sorted cells as an equivalent solution |
| 2948 | Make Lexicographically Smallest Array by Swapping Elements | grouping by a sorted-adjacency chain | swap allowed if \|a−b\| ≤ limit | sort values, break groups where the gap > limit, then write each group's sorted values back into its sorted positions | O(N log N) | treating the relation as a general graph and building O(N²) edges | prove transitivity through the sorted chain |
| 3108 | Minimum Cost Walk in Weighted Graph | DSU with an aggregated component value | walk may reuse edges, cost is the AND of all edges | per component AND all its edge weights (AND only ever drops), answer = that value, or 0 when s == t | O(E α) | trying to find a path — unlimited reuse means the whole component's AND is achievable | why AND is monotone decreasing; OR/XOR variants |
| 3607 | Power Grid Maintenance | DSU + per-component heap/set | stations go offline, queries ask the smallest live one in the component | DSU over the original graph, one ordered set (or lazy heap) per root, delete on offline events | O((V+Q) log V) | rebuilding components after an offline event — components never change, only membership does | k-th smallest live station; bring stations back online |
| 803 | Bricks Falling When Hit | reverse-time DSU with a virtual roof | bricks are erased, count what falls | remove all hits first, DSU the survivors with a virtual roof node, then add hits back in reverse, each add's fall count = Δ(roof size) − 1 | O(RC α) | forgetting the `− 1` for the re-added brick itself, and the case where the hit cell was already empty (answer 0) | forward simulation cost; multiple roofs |
| 765 | Couples Holding Hands | DSU / permutation cycles | minimum swaps to pair couples | union the couple ids sitting in each seat pair; answer = pairs − components (each cycle of length k costs k−1) | O(N α) | counting mismatched seats instead of cycles | prove min swaps = n − cycles; greedy swap-into-place gives the same number |
| 924 | Minimize Malware Spread | DSU with an infected count per component | remove one infected node, minimise the spread | DSU all nodes, count infected per root; the answer is the smallest-index infected node that is **alone** in its component, else the smallest index overall | O(V² α) | picking the largest component regardless of how many infected it holds — removing one of two infected saves nothing | 928 (also delete the node's edges); ties broken by index |

### Must reproduce cold — LC 721 Accounts Merge

Invariant to say aloud: **the union key is the shared email, not the account index** — two accounts merge because an email is common to both.
Union the first email of an account with each of its other emails; keep a separate `email → name` map for output.
Group emails by `find(email)`, sort each group lexicographically, prepend the name. Sorting is the dominant cost.
O(N·L log N) with union by rank plus path compression; state that α is effectively constant so the sort dominates.
Follow-up: same name does **not** imply the same person — say this explicitly, it is the point of the problem.

---

## 7. Minimum spanning tree → file 07

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 1584 | Min Cost to Connect All Points | MST on a complete graph | "connect all points, minimum total cost" | Prim on the dense graph without materialising edges (O(V²)), or Kruskal over all V² pairs | O(V²) | building and sorting 10⁶ edges when V² Prim needs no edge list | Manhattan MST in O(V log V); why MST and not shortest path |
| 1489 | Find Critical and Pseudo-Critical Edges in MST | MST edge classification | "critical" vs "pseudo-critical" | compute the MST weight; per edge, force-exclude → weight grows ⇒ critical; force-include → weight equal ⇒ pseudo-critical | O(E² α) | not resetting the DSU between the two trials per edge | do it with bridges on the equal-weight groups; duplicate weights |
| 3613 | Minimize Maximum Component Cost | Kruskal prefix / binary search | "split into ≤ k components, minimise the largest edge kept" | sort edges ascending and add while components > k — the last added edge is the answer (or binary search the cap + count components) | O(E log E) | adding edges descending, or stopping at components == k − 1 | minimise the largest component *sum* instead (much harder) |
| 3600 | Maximize Spanning Tree Stability with Upgrades | MST + binary search on the bottleneck | must-include edges, k weight doublings allowed | binary search the minimum kept weight; feasibility = mandatory edges acyclic and enough doublings to lift the small edges | O(E log E log W) | letting a mandatory edge form a cycle (instant −1), or spending an upgrade on an edge already above the cap | why maximising the minimum edge is a bottleneck spanning tree |

---

## 8. Bipartite, colouring, matching → file 08

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 785 | Is Graph Bipartite? | 2-colouring | "split nodes into two sets, no edge inside a set" | BFS/DFS colouring 0/1, conflict on an equal-coloured neighbour ⇒ false | O(V+E) | not looping over every start node — a disconnected part can be the non-bipartite one | odd cycle equivalence; return the two sets |
| 886 | Possible Bipartition | 2-colouring on a dislike graph | "put people into two groups, enemies apart" | build the dislike graph, 2-colour it | O(V+E) | building the graph from "likes" instead of dislikes; missing components | three groups instead of two (NP-hard, say so) |
| 2493 | Divide Nodes Into the Maximum Number of Groups | bipartite check + BFS layering | groups so every edge joins consecutive groups | reject if any component is non-bipartite; else per component take the max BFS depth over all its start nodes, sum over components | O(V·E) | doing one BFS per component instead of one per node — the deepest layering can start anywhere | V = 500 makes the per-node BFS affordable; say the bound |
| 1820 | Maximum Number of Accepted Invitations | bipartite matching | "each boy invites one girl, maximise pairings" | Kuhn's augmenting-path algorithm (Hopcroft–Karp if pushed) | O(V·E) | greedy first-come matching without augmenting paths — it is not optimal | why augmenting paths terminate; weighted version → min-cost flow |

---

## 9. Euler paths, bridges, articulation points, SCC → file 09

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 332 | Reconstruct Itinerary | Euler path (Hierholzer) | "use every ticket exactly once" | sort each destination list, Hierholzer consuming edges, push the node on the way out, reverse the result | O(E log E) | plain backtracking with a used[] array — exponential; and forgetting to reverse the post-order output | why the reverse post-order is the Euler path; multiple valid itineraries |
| 2097 | Valid Arrangement of Pairs | Euler path with a start rule | chain pairs so end == next start | start at the node with `outdeg − indeg == 1` (else anywhere on the cycle), Hierholzer over edges | O(E) | starting at pairs[0][0] — only valid when the graph is a single Euler circuit | existence conditions for directed Euler path vs circuit |
| 753 | Cracking the Safe | de Bruijn sequence / Euler circuit | "shortest string containing every k-length combination" | nodes = (n−1)-length prefixes, edges = digits; Hierholzer for the Euler circuit, or greedy DFS over unused suffixes | O(kⁿ) | trying every permutation, or a visited set on nodes instead of on edges | length of the answer is kⁿ + n − 1; prove minimality |
| 1192 | Critical Connections in a Network | bridges (Tarjan) | "which edges disconnect the graph" | DFS with `disc[]` and `low[]`; edge (u,v) is a bridge iff `low[v] > disc[u]` | O(V+E) | skipping the parent by node id instead of by edge id — parallel edges then vanish; and using `≥` instead of `>` | articulation points (`low[v] >= disc[u]`, root special case); parallel edges |
| 1568 | Minimum Number of Days to Disconnect Island | articulation points, bounded answer | "days to disconnect the island" | the answer is 0, 1 or 2: 0 if already disconnected/empty, 1 if an articulation cell exists (or land count ≤ 1... check by removal), else 2 | O((RC)²) or O(RC) with Tarjan | not proving the cap of 2 — a corner cell always has ≤ 2 land neighbours | prove the upper bound of 2; single-cell and two-cell islands |

### Must reproduce cold — LC 1192 Critical Connections

Invariant to say aloud: **`low[v]` is the lowest discovery time reachable from v's subtree using at most one back edge; the edge (u,v) is a bridge exactly when `low[v] > disc[u]`.**
Two arrays, one timer, one DFS: set `disc[v] = low[v] = timer++`, recurse into children updating `low[u] = min(low[u], low[v])`, and for a non-parent visited neighbour use `low[u] = min(low[u], disc[v])` — `disc`, not `low`.
Skip the parent **edge**, not the parent node — with parallel edges the node check wrongly reports a bridge.
`>` for bridges, `>=` for articulation points; the DFS root is an articulation point iff it has ≥ 2 DFS children.
O(V+E) time and space; mention recursion depth at V = 10⁵ and offer the iterative version.

---

## 10. State-space search, bitmask, and games → file 10

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 847 | Shortest Path Visiting All Nodes | BFS on (node, mask) | "visit every node", n ≤ 12, revisits allowed | BFS from all n start states, state = (node, visitedMask), stop when mask is full | O(2ⁿ·n²) | one visited array per node instead of per (node, mask) — you then block a legal revisit with a different mask | why BFS not DFS; TSP with weights → Held–Karp DP |
| 1494 | Parallel Courses II | bitmask DP with a k-subset choice | "at most k courses per semester" | dp over taken masks; per state enumerate subsets of the available mask with popcount ≤ k | O(3ⁿ) | greedily taking the k courses with the most dependents — provably wrong | why greedy fails (construct the counterexample); n ≤ 15 bound |
| 1349 | Maximum Students Taking Exam | bitmask DP over rows | seats block diagonal neighbours | dp[row][mask], mask valid if no adjacent bits and it fits the broken seats; transition checks the two diagonals against the previous row | O(R·4^C) | checking the same row's diagonals, or forgetting that vertical neighbours are allowed | C up to 8 only; profile DP framing |
| 1931 | Painting a Grid With Three Different Colors | bitmask/base-3 DP over columns | 3 colours, m ≤ 5, n up to 1000 | enumerate valid single-column colourings (base 3), precompute compatible pairs, DP across columns | O(3^m · 3^m + n·pairs) | using base 2 for 3 colours; not precomputing the compatibility matrix and recomputing it per column | m and n swapped (pick the smaller as the column); count mod 1e9+7 |
| 2065 | Maximum Path Quality of a Graph | bounded DFS with a budget | maxTime ≤ 100, edge cost ≥ 10 ⇒ ≤ 10 edges | plain DFS carrying (node, timeLeft, gathered), add a node's value only on first visit, revisits allowed | O(4^10) | subtracting a node's value on backtrack incorrectly — use a visit counter, add on 0→1 and decrement on the way out | why the edge-weight lower bound bounds the depth; without it the search explodes |
| 913 | Cat and Mouse | game BFS from terminal states | two players, optimal play, draw possible | states (mouse, cat, turn); BFS backwards from known wins/losses, a state is decided when any child wins for the mover or all children lose | O(V³) | forward minimax with memo — cycles make it return a wrong draw; and forgetting the 2·V·V move cap for draws | 1728 grid version; why retrograde analysis is the right frame |
| 1728 | Cat and Mouse II | game DP on (mouse, cat, turn, steps) | jumps of bounded length, 1000-step limit | memoised DP over (mouse, cat, turn) with a step budget of ~2·R·C, or retrograde BFS | O(RC·RC·steps) | using the literal 1000-step bound as the state dimension without pruning → TLE/MLE | prove a smaller step bound suffices; food reachable in one jump |

### Must reproduce cold — LC 847 Shortest Path Visiting All Nodes

Invariant to say aloud: **the state is (current node, bitmask of visited nodes), not the node alone — revisiting a node with a richer mask is progress, not a loop.**
Seed the queue with all n states `(i, 1 << i)` at distance 0; the graph is undirected and connected, so a solution always exists.
`visited[node][mask]` is a 2-D array of size n · 2ⁿ; the first time you pop a state with `mask == (1<<n) − 1` the distance is the answer.
O(2ⁿ · n²) time and O(2ⁿ · n) space with n ≤ 12 — say the numbers so the exponential is clearly acceptable.
Follow-up: with edge weights this becomes Held–Karp / TSP DP, same state space but Dijkstra or DP instead of BFS.

---

## 11. Trees as graphs → file 11

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 310 | Minimum Height Trees | leaf peeling to the centroid | "which roots minimise the height" | repeatedly strip all degree-1 nodes; the last 1 or 2 nodes are the answer | O(V) | peeling one leaf at a time instead of a whole layer; missing the n == 1 and n == 2 base cases | prove at most 2 centroids; the 2×BFS diameter alternative |
| 834 | Sum of Distances in Tree | rerooting DP | "answer for every node as root" | pass 1 (post-order): subtree count and subtree distance sum; pass 2 (pre-order): `ans[child] = ans[parent] + (n − 2·count[child])` | O(V) | running a BFS per node → O(V²); or getting the rerooting sign wrong | derive the transfer formula on the board; weighted edges |
| 1361 | Validate Binary Tree Nodes | tree validity from child arrays | given left/right child arrays, is it one valid tree | exactly one node with indegree 0 (the root), every other indegree exactly 1, and all V nodes reachable from the root | O(V) | checking indegrees only and missing a disjoint cycle elsewhere — reachability is required too | do it with DSU; n-ary version |
| 2477 | Minimum Fuel Cost to Report to the Capital | tree DFS with seat accounting | representatives travel to node 0, cars seat `seats` | post-order returning the people count; cost += ceil(people / seats) per edge | O(V) | float division instead of ceiling (use `-(-a // b)` or `(a + b - 1) // b`) | why greedy per-edge is optimal; seats = 1 sanity check |
| 2603 | Collect Coins in a Tree | double leaf peeling | "collect all coins from within distance 2" | strip coin-less leaves repeatedly, then peel exactly 2 more layers, answer = 2 × remaining edges | O(V) | peeling more or fewer than 2 layers, or forgetting the answer is edges × 2 (round trip) | distance k instead of 2; prove the two-phase peel |
| 3203 | Find Minimum Diameter After Merging Two Trees | tree diameter + merge formula | join two trees with one edge, minimise the diameter | diameter of each via 2×BFS/DFS; answer = `max(d1, d2, ceil(d1/2) + ceil(d2/2) + 1)` | O(V₁ + V₂) | forgetting the `max` against the individual diameters, or using floor for the radii | why joining at the centres is optimal; merging k trees |

---

## 12. MISC — graph-shaped but not graph problems

These arrive wearing graph clothes. The honest routing is in the family column. Saying "this is not
actually a graph problem, here is why" out loud is worth more than a correct BFS.

| LC # | Name | Family/variant | Recognition cue | Optimal approach | Complexity | #1 trap | Likely follow-up |
|---|---|---|---|---|---|---|---|
| 128 | Longest Consecutive Sequence | looks like DSU/components, actually a hashset | "longest run of consecutive integers" | put everything in a hashset; start a count only at x where `x−1` is absent | O(N) | writing DSU (works, but O(N α) with 10× the code), or scanning from every element → O(N²) | prove each element is visited at most twice; sorted-input version is trivial |
| 202 | Happy Number | looks like a number problem, actually Floyd | "does the digit process loop forever" | slow/fast on `next = sum of squared digits`, cycle without hitting 1 ⇒ false | O(log n) | using a hashset (fine, but O(cycle) space) and missing that the cycle always exists | prove the values stay bounded, so a cycle is guaranteed |
| 352 | Data Stream as Disjoint Intervals | looks like DSU, actually interval merging | insert values, report merged intervals | ordered map keyed by interval start; on insert check the predecessor and successor for adjacency and merge | O(log N) per op | doing DSU over the value range — unbounded values break it; or an O(N) merge scan per insert | value range 10⁹; count of intervals as a separate query |
| 1461 | Check If a String Contains All Binary Codes of Size K | looks like de Bruijn/Euler, actually a sliding window | "does it contain all 2^k binary codes" | sliding window of length k with a rolling hash into a bitset/hashset, answer = distinct count == 2^k | O(N) | building the de Bruijn graph, or early-returning false when `n − k + 1 < 2^k` is forgotten as a shortcut | the constructive twin is LC 753 (that one really is Euler) |
| 3666 | Minimum Operations to Equalize Binary String | looks like a graph, actually greedy over a small state space | flip exactly k bits per operation | reason on the count of ones only — state is a single integer, BFS/greedy over the reachable counts with parity and range bounds | O(N) after the reduction | building a state graph over the string itself (2ⁿ states) instead of over the count of ones | prove the count of ones is a sufficient state; parity impossibility |
| 2573 | Find the String with LCP | looks like a grid graph, actually greedy construction + verify | given the LCP matrix, rebuild the string | assign the smallest unused letter greedily wherever `lcp[i][j] > 0` links positions, then recompute the LCP and verify it matches exactly | O(N²) | trusting the construction without the verification pass — inconsistent inputs must return "" | why the greedy letter assignment is forced; DSU as the grouping step |
| 631 | Design Excel Sum Formula | looks like a graph, actually design + dependency propagation | cells hold sums of ranges, updates cascade | store per cell either a value or a formula's multiset of dependencies; on set, recompute dependents transitively (DFS over the dependency edges) | O(cells) per op | recomputing the whole sheet on every set; or missing that overlapping ranges count a cell multiple times | cycle detection on formulas; lazy vs eager recompute |
| 3481 | Apply Substitutions | looks like a graph, actually memoised substitution DFS | `%key%` placeholders expand recursively | DFS expanding each key once with memoisation (or toposort the key dependencies) | O(total output length) | re-expanding a key at every occurrence → exponential blow-up; no cycle guard | detect a cyclic substitution; output size bounds |
| 797 | All Paths From Source to Target | looks like BFS, actually plain DAG DFS enumeration | "return **all** paths", DAG guaranteed | backtracking DFS pushing/popping the current path | O(2^V · V) | adding a visited set — it prunes legal distinct paths, and a DAG needs none | cycles present (then paths are infinite); count paths instead of listing them |
| 2497 | Maximum Star Sum of a Graph | looks like a subgraph search, actually a top-k neighbour scan | pick a centre plus ≤ k neighbours | per node sort its neighbours' values descending, add while positive up to k | O(E log E) | including negative neighbour values to fill the quota of k | k = 0 case; centre value can be negative and still be the answer |
| 2359 | Find Closest Node to Given Two Nodes | functional graph, but no general traversal | each node has ≤ 1 out-edge | walk from each of the two nodes recording step counts (bounded by V), then pick the min of `max(d1, d2)`, tie-break by the smaller index | O(V) | using BFS on a general graph and paying for the adjacency build; or looping forever inside a cycle without a step cap | prove the walk terminates in ≤ V steps; three starting nodes |
| 2242 | Maximum Score of a Node Sequence | looks like path search, actually an edge-centric top-3 scan | sequence of exactly 4 connected nodes | for each edge (u,v) try the top-3 highest-scoring neighbours of u and of v, skipping overlaps | O(E) | taking only the single best neighbour — it can collide with the other endpoint, so 3 is the minimum safe number | prove 3 candidates suffice; length-5 sequences |
| 277 | Find the Celebrity | looks like a graph, actually candidate elimination | n people, `knows(a,b)` oracle | single pass: if `knows(cand, i)` then `cand = i`; then verify the candidate against everyone | O(N) calls | skipping the verification pass — the survivor is only a candidate, not proven | prove at most one celebrity exists; minimise the oracle call count |
| 997 | Find the Town Judge | looks like a graph, actually degree counting | "trusted by everyone, trusts nobody" | score = indegree − outdegree per node; the judge has `n − 1` | O(E) | running a traversal; or missing the n == 1 with no edges case | multiple judges impossible — prove it |
| 1791 | Find Center of Star Graph | looks like a graph, actually O(1) | star graph guaranteed | the node shared by `edges[0]` and `edges[1]` | O(1) | building an adjacency list to compute degrees | verify the input really is a star |
| 1411 | Number of Ways to Paint N×3 Grid | looks like graph colouring, actually a 2-class DP | 3 colours, no adjacent equal, n rows | classify each row as ABA (6 ways) or ABC (6 ways); recurrence `a' = 3a + 2b`, `b' = 2a + 2b` | O(N) | enumerating all 3³ = 27 rows and pairing them at runtime instead of collapsing to two classes | derive the transfer coefficients; matrix power for n = 10¹⁸ |

---

## Silly mistakes checklist — the 15 that actually cost points

Read this last before the interview. Each line is a specific bug, not advice.

1. **Visited on pop instead of on push.** In BFS you must mark the node when you enqueue it. Marking on
   dequeue lets the same node enter the queue once per incoming edge — the answer often stays correct while
   the complexity silently becomes O(V·E). Applies to LC 200, 2290, 847, and every multi-source BFS.

2. **Multi-source BFS started without marking the sources.** Push every source at distance 0 **and** mark
   them all before the loop. The classic rotten-oranges bug is pushing all the rotten cells but only marking
   them as they pop, which double-counts a cell reached by two sources. Same for LC 2812's thief field.

3. **Parent skip in undirected cycle DFS done by node instead of by edge.** `if (nxt == parent) continue;`
   breaks on parallel edges — two edges between u and v are a real cycle but the check swallows them. Pass the
   incoming edge index. This is the standard LC 1192 failure and it also bites LC 261 and 1559.

4. **Directed cycle detection with a plain `visited`.** Directed graphs need two marks: `visited` (ever seen)
   and `pathVis`/grey (on the current recursion stack). A node seen on a previous branch is not a cycle.
   Equally wrong: forgetting to clear `pathVis` on the way out of the recursion, which invents cycles. LC 207,
   802, 1059.

5. **`k` not the outermost loop in Floyd–Warshall.** The DP is over "intermediate vertices allowed ⊆ first k",
   so `for k { for i { for j` is the only correct nesting. Any other order gives paths that are almost right,
   which is the worst kind of wrong. LC 1334, 1462, 2976.

6. **`INF + w` overflow.** Floyd and Bellman-Ford add two distances, so in Java/C++ `INT_MAX` as INF wraps negative and
   invents shortcuts. In Python use `math.inf` (or a `1e9`-scale INF), or skip the relaxation when either endpoint is
   still INF. LC 787, 1334, 2203, 2977.

7. **Forgetting the loop over all nodes for disconnected components.** One DFS from node 0 answers nothing if
   the graph has several components. The bug hides on the sample tests and dies on the hidden ones. LC 323,
   547, 785, 886, 2493, 2685.

8. **Dijkstra used with a negative edge, or on a "≤ k edges" constraint.** Dijkstra's popped-is-final invariant
   needs non-negative weights **and** a cost that is the only thing being minimised. With a hop budget, a more
   expensive path with fewer stops must survive — that is LC 787, and the fix is Bellman-Ford rounds or state
   `(node, stops)`.

9. **Stale heap entries not skipped.** Lazy Dijkstra pushes duplicates. Without `if (d > dist[u]) continue;`
   you re-expand nodes and the complexity degrades; with a `visited` array instead you can block a legitimate
   better entry in state-space variants. LC 743, 1631, 2290, 3341.

10. **Alien dictionary prefix case.** `["abc","ab"]` is invalid input and no amount of cycle detection catches
    it. After scanning adjacent words for the first mismatch, explicitly check "no mismatch found and the first
    word is longer ⇒ return empty". Also seed every character as a node, including ones with no edges. LC 269.

11. **DSU union by rank when the representative carries meaning.** Union-by-rank picks an arbitrary root. When
    the root must be the smallest letter (LC 1061), the minimum value, or a specific virtual node (the roof in
    LC 803, top/bottom in LC 1970), union deliberately by that key and accept the log factor.

12. **Trying to delete from a DSU.** DSU supports union, never split. Any problem where edges or cells are
    removed over time must be processed in reverse: LC 803 bricks, LC 1970 flooding, LC 924's removal framing.
    If reverse time is impossible, it is a binary-search-plus-BFS problem instead.

13. **Bridges vs articulation points: `>` vs `>=`.** Bridge iff `low[child] > disc[u]`; articulation point iff
    `low[child] >= disc[u]`, plus the root is special (≥ 2 DFS children). Also `low[u] = min(low[u], disc[v])`
    for a back edge — using `low[v]` there is a subtle and very common corruption. LC 1192, 1568.

14. **Undirected edge counted twice.** Per-component edge tallies, "complete component" checks, and degree sums
    all need the halving. `e == v(v−1)/2` becomes `2e == v(v−1)` if you forget. LC 2685, 1319, 997.

15. **Grid recursion depth and coordinate bounds.** A 300×300 grid can recurse 90 000 deep — offer BFS or an
    explicit stack before the interviewer asks. And bounds-check before the array access, not after: `r < 0 ||
    r >= R || c < 0 || c >= C` first, value test second. LC 200, 130, 695, 329.

Two more worth a glance because they are pure arithmetic:

- **`ceil` written as integer division.** `people / seats` must be `(people + seats − 1) / seats` (LC 2477), and
  tree-diameter merging needs `(d + 1) / 2`, not `d / 2` (LC 3203).
- **Missing the mod, or modding only once.** Path counting adds and multiplies — mod after every operation, and
  Python ints never overflow, but still take the mod at each step. LC 1976, 1857, 1931, 1411.
