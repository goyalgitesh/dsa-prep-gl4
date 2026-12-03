# GRAPHS — Master Decision Map (Google L4 Final Revision)

Purpose: given ANY graph problem statement, route to the right family in under 60 seconds,
know the complexity, the tradeoff against the neighbors, and the follow-up the interviewer
will pivot to. Deep dives live in files 01–11. Problem index in 12.

---

## 1. The 60-second routing tree

Read the question. Find the FIRST matching branch.

```
What is the question really asking?
│
├─ "connected?" / "how many groups / islands / provinces?"  ....... REACHABILITY & GROUPING
│   ├─ static graph or grid, answer once ............... DFS / BFS flood fill        O(V+E)
│   ├─ edges arrive one by one (union events) .......... DSU                          O(E α)
│   ├─ queries "connected with edges ≤ limit?" ......... sort queries + edges, DSU offline
│   ├─ cells/edges get DELETED over time ............... reverse time, add-back + DSU
│   └─ merging by shared property (email, factor, row) . DSU on the property          → file 06
│
├─ "shortest / cheapest / fastest / minimum cost path" ............ SHORTEST PATH PICKER (§3)
│
├─ "order tasks with prerequisites" / "build order" / "can finish?"  TOPOLOGICAL SORT
│   ├─ any valid order ................................. Kahn (BFS, indegree)         O(V+E)
│   ├─ lexicographically smallest order ................ Kahn with min-heap           O(V+E log V)
│   ├─ order by levels / semesters ..................... Kahn layer by layer
│   ├─ longest chain / earliest completion time ........ DP relaxed in topo order
│   ├─ is the order UNIQUE? ............................ queue size ≤ 1 at every step (LC 444)
│   └─ cycle exists? ................................... processed count < V          → file 03
│
├─ anything about CYCLES ................................. CYCLE MATRIX (§4) → file 02
│
├─ "use every EDGE exactly once" / reconstruct from pieces  Euler path (Hierholzer)   → file 09
├─ "visit every NODE", n ≤ ~15 .......................... BFS/DP over (node, bitmask) → file 10
├─ "removing which edge/node disconnects?" .............. bridges / articulation (Tarjan) → file 09
├─ "split into two groups, enemies apart" / odd cycles ... bipartite 2-coloring       → file 08
├─ two players / turn-based / optimal play on graph ...... game BFS from terminal states → file 10
│
└─ it is a TREE (connected, V-1 edges)
    ├─ "answer for EVERY node as root" ................. rerooting DP                → file 11
    ├─ farthest pair / diameter ........................ 2 × BFS
    ├─ trim leaves toward the center ................... leaf peeling (LC 310)
    └─ n-1 edges but maybe invalid ..................... valid tree = connected AND acyclic (LC 261)
```

Grid problems are graph problems: cell = node, 4 neighbors = edges. The grid never changes
the algorithm choice, only the adjacency code.

---

## 2. Condition → Algorithm (one line each)

| You see in the statement | Reach for | Why |
|---|---|---|
| unweighted, "minimum steps" | BFS | first visit = shortest, invariant of the queue |
| weights are exactly 0 and 1 | 0-1 BFS (deque) | free edges go front — keeps deque sorted like Dijkstra |
| weights ≥ 0 | Dijkstra | popped node is final — needs non-negativity |
| any negative edge | Bellman-Ford | Dijkstra's "popped = final" invariant breaks |
| "at most K stops/edges" | Bellman-Ford, K+1 rounds on a COPY | round i = shortest using ≤ i edges |
| all-pairs, V ≤ ~400 | Floyd-Warshall | O(V³) but 5 lines, handles negatives |
| DAG + shortest/longest path | topo order + relax | longest path is only tractable on DAGs |
| maximize the bottleneck (min edge on path) | max-heap Dijkstra OR binary search + BFS OR DSU on sorted edges | three interchangeable tools, see §3 |
| minimize the bottleneck (max edge on path) | same three, flipped | |
| "probability", "product of weights" | Dijkstra maximizing product | log turns product into sum; works because factors ≤ 1 |
| dependencies + counting/DP | topo + DP | LC 1857, 2050, 2192 |
| merge accounts / groups by shared key | DSU | connectivity without paths |
| queries sorted by threshold | offline: sort both, sweep with DSU | LC 1697, 2503, 2421 |
| destruction over time | reverse time, DSU add-back | deletion is impossible in DSU; addition is easy |
| out-degree of every node ≤ 1 | functional graph tricks | cycles found by timestamps, not general DFS |
| "seen this state before?" on a sequence | Floyd tortoise-hare | O(1) space cycle detection |
| n ≤ 15–20 anywhere | bitmask over subsets | states = n·2^n, still fast |

---

## 3. Shortest-path picker (the family with the most Google problems)

```
weights?
├─ all equal (or "number of moves") ......... BFS                    O(V+E)
│    └─ many sources at once? .............. multi-source BFS (push all sources at t=0)
├─ only {0,1} ............................... 0-1 BFS with deque     O(V+E)
├─ ≥ 0 ...................................... Dijkstra               O(E log V)
│    ├─ need path itself? ................... parent[] array, rebuild backwards
│    ├─ count number of shortest paths? ..... ways[] updated on == and <   (LC 1976)
│    ├─ second-best distance? ............... keep dist1[], dist2[] per node (LC 2045)
│    └─ state on top of node (keys, parity, fuel)  → Dijkstra/BFS on (node, state)
├─ negatives, single source ................. Bellman-Ford           O(V·E)
│    └─ negative CYCLE detection ............ V-th round still relaxes ⇒ cycle
└─ all pairs ................................ Floyd-Warshall         O(V³)
     └─ V too big? .......................... Dijkstra from every node O(V·E log V)

special objectives (NOT sum of weights):
├─ minimize MAX edge/cell on path  ─┐   1) binary search answer + BFS feasibility  O((V+E) log W)
├─ maximize MIN edge/cell on path  ─┼─► 2) modified Dijkstra (relax with max/min)  O(E log V)
│                                   └   3) sort edges + DSU until s,t connected    O(E log E)
│      pick: DSU if single query & offline OK; Dijkstra if all-dist needed; binary search if easiest to reason
├─ maximize PRODUCT (probabilities) ....... Dijkstra with max-heap on product      (LC 1514)
└─ arrival-time constraints (open hours) .. Dijkstra where relax = max(arrival, open_time) + cost (LC 3341/3342, 2050)
```

Why plain Dijkstra FAILS on LC 787 (K stops): a costlier-but-fewer-stops path can be the
only one that survives the stop budget, but Dijkstra discards it once a cheaper cost is
recorded. Fix: state = (node, stops used), or Bellman-Ford limited to K+1 rounds.

---

## 4. Cycle matrix — every "in and out" an interviewer can ask

| Question | Graph type | Tool | Complexity | LC |
|---|---|---|---|---|
| does ANY cycle exist? | undirected | DFS carrying parent (revisit ≠ parent ⇒ cycle) | O(V+E) | 261 |
| does ANY cycle exist? (edges given as list) | undirected | DSU: edge inside same set ⇒ cycle | O(E α) | 684 |
| does ANY cycle exist? | directed | DFS with pathVis (back-edge on current path) | O(V+E) | 207 |
| does ANY cycle exist? (no recursion wanted) | directed | Kahn: processed < V ⇒ cycle | O(V+E) | 207 |
| WHICH edge closed the cycle? | undirected | DSU, first failing union | O(E α) | 684 |
| WHICH edge (with directions, 2 cases) | directed tree+1 edge | two-parent vs cycle case split | O(V) | 685 |
| which NODES eventually reach a cycle? | directed | safe states = topo-peel the REVERSED graph | O(V+E) | 802 |
| which nodes ARE ON cycles? | functional (out-deg ≤ 1) | Kahn peel; survivors are exactly cycle nodes | O(V+E) | 2127 |
| LONGEST cycle | functional | timestamped walk: time[node] − time[meet point] | O(V) | 2360 |
| LONGEST cycle | general directed | NP-hard — say it, then ask if graph is special | — | — |
| SHORTEST cycle (girth) | undirected unweighted | BFS from each node; cross edge at depth d ⇒ cycle 2d+1 or 2d | O(V·(V+E)) | 1st f/u |
| SHORTEST cycle through a given edge (u,v) | any | remove edge, shortest path v→u, +1 | O(E log V) | f/u |
| COUNT cycles | undirected | E − V + components (independent cycles) | O(V+E) | f/u |
| cycle in an implicit sequence | function iteration | Floyd tortoise-hare, O(1) space | O(n) | 141/142/202/287 |
| ENTRY POINT of the cycle | linked list / array | Floyd phase 2: reset one pointer to head | O(n) | 142, 287 |
| cycle of SAME VALUE in grid | grid | DFS with parent cell, path length ≥ 4 | O(mn) | 1559 |
| negative-weight cycle | weighted directed | Bellman-Ford V-th relaxation | O(VE) | f/u |
| cycle through node k reachable? | directed | SCC: k's component size > 1 | O(V+E) | f/u |

Key transfer facts you must be able to SAY:
- Topo sort IS a cycle detector for directed graphs (count < V).
- DSU IS a cycle detector for undirected edge streams (union fails).
- Undirected DFS cycle check must ignore the parent; directed must NOT (needs pathVis instead).
  Mixing these two up is the classic silly mistake.
- Array of n+1 values in [1,n] = functional graph ⇒ duplicate number = cycle entry (LC 287).

---

## 5. Complexity cheat sheet

| Algorithm | Time | Space | Handles negatives | Notes |
|---|---|---|---|---|
| BFS / DFS | O(V+E) | O(V) | n/a | DFS recursion depth can overflow at ~1e5 — go iterative |
| 0-1 BFS | O(V+E) | O(V) | no | deque, push_front for 0-edges |
| Dijkstra (binary heap) | O(E log V) | O(V) | NO | lazy deletion: skip popped stale entries |
| Bellman-Ford | O(V·E) | O(V) | yes + detects neg cycle | early exit when a round changes nothing |
| Floyd-Warshall | O(V³) | O(V²) | yes (no neg cycle) | k OUTERMOST — the classic bug |
| Topo (Kahn/DFS) | O(V+E) | O(V) | n/a | DAG only |
| DSU (rank/size + path compression) | O(α) per op | O(V) | n/a | union only, no split |
| Prim (heap) | O(E log V) | O(V+E) | weights any | dense graphs: O(V²) array version |
| Kruskal | O(E log E) | O(V) | weights any | = sort + DSU |
| Tarjan bridges / SCC | O(V+E) | O(V) | n/a | disc[] / low[] timestamps |
| Hierholzer (Euler) | O(V+E) | O(E) | n/a | check degree conditions FIRST |
| Bitmask BFS/DP | O(2^n · n²) typical | O(2^n · n) | — | n ≤ ~20 |
| Hungarian-style bipartite matching (DFS) | O(V·E) | O(V) | — | enough for LC 1820 |

---

## 6. Tradeoffs, limitations, and how to overcome them

| Tool | Limitation | Overcome by |
|---|---|---|
| BFS | equal weights only | {0,1} → 0-1 BFS; small ints {0..C} → Dial's buckets; general → Dijkstra |
| 0-1 BFS | weights beyond {0,1} | Dijkstra (same code shape, heap instead of deque) |
| Dijkstra | negative edges break "popped = final" | Bellman-Ford; all-pairs w/ negatives → Johnson (reweight, then V× Dijkstra) |
| Dijkstra | budget/constraint states get discarded | expand state space: (node, stops) / (node, keys-mask) |
| Bellman-Ford | O(VE) is slow | early-exit; only use when negatives or K-rounds genuinely needed |
| Floyd-Warshall | V ≳ 500 too slow | V× Dijkstra on sparse graphs |
| Topo sort | cyclic input | condense SCCs (Tarjan/Kosaraju) → DAG of components, topo that |
| DSU | cannot DELETE an edge | process deletions in REVERSE as insertions (LC 803, 1970) |
| DSU | answers "connected?", never "how far?" | if distance needed, it's BFS/Dijkstra, not DSU |
| DSU with values | plain DSU loses relations | weighted DSU: store ratio/offset to parent (LC 399 alt) |
| DFS recursion | stack overflow on 1e5-deep path | explicit stack, or BFS formulation |
| Bitmask | n > ~22 | look for structure you missed (tree? DAG? bipartite?) |
| Euler path | wrong start vertex kills it | count odd-degree (undirected) / out−in imbalance (directed) FIRST |
| 2×BFS diameter | weighted or directed trees | rerooting DP instead |

---

## 7. Hybrid patterns (Google loves these)

1. **Binary search on answer + BFS/DFS feasibility** — "minimize the maximum X":
   answer is monotone ⇒ binary search t, check reachability using only cells/edges ≤ t.
   (778, 1631, 1970, 2812, 3286)
2. **Sort + offline DSU sweep** — queries with thresholds: sort queries AND edges,
   advance a pointer, union, answer. (1697, 2503, 2421, 1632, 3532/3534)
3. **Reverse time** — deletions become insertions: process backwards with DSU. (803, 305, 1970)
4. **Topo + DP** — longest path, counting, aggregated values over a DAG. (1857, 2050, 2192, 2115, 1136)
5. **Dijkstra with a different monoid** — product (1514), max-of-min (1102), min-of-max (778),
   waiting rules (2577, 3341). The relaxation changes; the invariant (popped = final) must be re-argued.
6. **BFS over (node, state)** — keys (1298 alt 864), visited-set bitmask (847), remaining budget.
7. **DFS + memo on an implicit DAG** — grid LIS: strictly increasing moves can't cycle ⇒ it IS a DAG. (329)
8. **Grid cell subdivision + DSU** — split each cell into 4 triangles to model slashes. (959)
9. **Leaf peeling** — repeatedly strip degree-1 nodes: tree centers (310), tree pruning (2603).
10. **Degree arithmetic instead of traversal** — judge/celebrity/star center: in/out degree counting. (997, 277, 1791)
11. **Euler path on a de Bruijn graph** — password containing all codes. (753, 1461 connection)
12. **SCC condensation → DAG** — any directed problem that "would work if only there were no cycles".

---

## 8. Where everything lives

| File | Family | Anchor problems |
|---|---|---|
| 01-traversal-components.md | BFS/DFS, flood fill, multi-source, islands | 200, 133, 695, 827, 1254 |
| 02-cycles.md | every cycle variant, Floyd, functional graphs | 684, 685, 802, 2360, 287, 2127 |
| 03-toposort.md | Kahn, DFS topo, topo+DP, uniqueness, lexicographic | 207, 210, 269, 444, 2050, 2115 |
| 04-bfs-shortest-paths.md | unit BFS, 0-1 BFS, multi-source, minimax/maximin trio | 1368, 2290, 778, 1631, 1102, 2812 |
| 05-dijkstra-bellman-floyd.md | weighted shortest paths + all variants | 743, 787, 1514, 1976, 1334, 2045 |
| 06-dsu.md | DSU + offline queries + reverse time + grouping | 721, 947, 990, 1697, 803, 2421 |
| 07-mst.md | Prim, Kruskal, critical/pseudo-critical edges | 1584, 1489, 3600, 3613 |
| 08-bipartite-matching.md | 2-coloring, odd cycles, simple matching | 785, 886, 1820, 2493 |
| 09-euler-bridges-scc.md | Hierholzer, Tarjan bridges, SCC | 332, 753, 2097, 1192 |
| 10-state-space-search.md | bitmask BFS/DP, games, pruned DFS | 847, 913, 1728, 2065, 1349 |
| 11-trees-rerooting.md | rerooting DP, diameter, leaf peeling on trees | 834, 2477, 3203, 310, 2603 |
| 12-problem-index.md | ALL listed problems → family, cue, trap, follow-up | everything |
