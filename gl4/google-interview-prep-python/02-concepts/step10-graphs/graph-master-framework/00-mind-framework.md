# The Graph Mind Framework — Solve Any Graph/Tree Problem

> **Goal**: Given ANY problem from your list, classify it in under 60 seconds, pick the right
> algorithm, and know the edge cases BEFORE you write a line of code.

---

## Part 1: The 4-Step Mental Algorithm

Run these 4 steps on EVERY problem. Never skip a step.

```
STEP 1: MODEL      — What are the nodes? What are the edges? (30 sec)
STEP 2: CLASSIFY   — What structure is it? (tree / grid / explicit graph / implicit graph)
STEP 3: MATCH      — What is being asked? → map question to algorithm (decision tree below)
STEP 4: GUARD      — Run the edge-case checklist for that algorithm (07-edge-case-bible.md)
```

### STEP 1: MODEL — "The graph is not always given to you"

The single biggest skill: recognizing the HIDDEN graph. Say out loud:

> "The **nodes** are ___ and there is an **edge** between two nodes when ___."

| Problem gives you... | Nodes are... | Edges are... | Example |
|---|---|---|---|
| edges/adjacency list | given | given | Course Schedule (207) |
| a 2D grid | cells (r,c) | 4/8-directional neighbors | Number of Islands (200) |
| a binary tree | TreeNodes | parent↔child | almost half your list |
| words | words | differ by 1 char | Word Ladder (127) |
| lock/puzzle states | configurations | one move apart | Open the Lock (752), Sliding Puzzle (773) |
| equations a/b=2.0 | variables | ratio-weighted edge | Evaluate Division (399) |
| accounts/emails | emails | shared account | Accounts Merge (721) |
| numbers | values | pairs sharing a property (factor, same value) | Largest Component Size (952), Jump Game IV (1345) |
| bus routes | ROUTES (not stops!) | routes sharing a stop | Bus Routes (815) |
| (state + extra info) | (position, mask) or (position, k) | moves | Keys (864), K-stops flights (787), Obstacle elim (1293) |

**Key trick — state augmentation**: When a plain position isn't enough to describe progress
(you carry keys, have eliminations left, visited a set of nodes), the node becomes
`(position, extraState)`. This turns "impossible" problems into plain BFS/Dijkstra.

### STEP 2: CLASSIFY — the 4 structures

```
┌────────────────────────────────────────────────────────────────┐
│ 1. TREE       — n nodes, n-1 edges, connected, no cycle.       │
│                 Rooted (TreeNode*) or unrooted (edge list).    │
│ 2. GRID       — 2D matrix; implicit graph, cells = nodes.      │
│ 3. EXPLICIT   — edges given directly (adj list / edge list).   │
│ 4. IMPLICIT   — states + moves (words, locks, jugs, puzzles).  │
└────────────────────────────────────────────────────────────────┘
```

Why it matters: each structure has its own toolkit file:
- Tree → `05-tree-toolkit.md`
- Grid / implicit → `01-traversal-toolkit.md` (+ `02` if weighted)
- Explicit → depends on the question (Step 3)

### STEP 3: MATCH — The Master Decision Tree

Ask the questions IN THIS ORDER. First match wins.

```
Q1. Is it a TREE problem (TreeNode* or n-1 edges)?
    └─ YES → go to the TREE decision tree (Part 2 below)

Q2. Does it ask for SHORTEST path / MINIMUM steps / NEAREST?
    ├─ all edges weight 1 (or "each move costs 1")…… BFS
    ├─ many sources, "distance to nearest X"………… Multi-source BFS
    ├─ weights are only 0 and 1……………………………… 0-1 BFS (deque)
    ├─ weights ≥ 0, arbitrary……………………………… Dijkstra
    ├─ negative edges OR "at most K edges/stops"…… Bellman-Ford / K-round relax
    ├─ ALL pairs, n ≤ ~400……………………………………… Floyd-Warshall
    ├─ DAG (no cycles)……………………………………………… Topo order + DP (handles longest too!)
    ├─ "minimize the MAXIMUM edge on path"…………… Binary search + BFS/DSU, or Dijkstra-max, or MST path
    └─ "maximize the MINIMUM"……………………………………… same family (bottleneck)

Q3. Does it ask about CONNECTIVITY / COMPONENTS / MERGING?
    ├─ count/label components (static)……………………… DFS/BFS flood fill OR Union-Find
    ├─ edges added over time / queries………………………… Union-Find (incremental)
    ├─ edges REMOVED over time…………………………………… Union-Find in REVERSE time
    ├─ "which edge creates a cycle?"………………………… Union-Find (first u,v already joined)
    ├─ offline queries "path with all edges < limit"… sort queries + edges, Union-Find
    └─ critical edges (removal disconnects)…………… Tarjan bridges

Q4. Is there a DEPENDENCY / ORDERING / PREREQUISITE?
    ├─ "can all be finished?" (cycle in directed?)… Kahn's (count processed) or DFS 3-color
    ├─ "give a valid order"………………………………………… Topological sort
    ├─ "minimum semesters/time with parallelism"…… Topo by levels (BFS layers) or DP over topo
    ├─ "is the order UNIQUE?"…………………………………… Kahn's with queue size == 1 always
    └─ longest chain in DAG……………………………………… DP over topo order

Q5. Is it about CYCLES themselves?
    ├─ undirected: does one exist?………………………… Union-Find or DFS (visited non-parent)
    ├─ directed: does one exist?………………………………… DFS 3-color (gray hit) or Kahn's leftover
    ├─ longest/shortest cycle, each node out-deg ≤ 1… Functional graph: timestamps / Floyd
    └─ nodes NOT in any cycle ("safe states")………… Reverse graph + Kahn's, or 3-color DFS

Q6. Is it about 2-COLORING / TWO GROUPS?
    └─ "split into two groups, enemies apart"……… Bipartite check (BFS/DFS coloring or DSU parity)

Q7. CONNECT ALL nodes with minimum cost?
    └─ MST → Kruskal (edge list + DSU) or Prim (dense: O(n²))

Q8. USE EVERY EDGE exactly once / reconstruct from pieces?
    └─ Eulerian path/circuit → Hierholzer's algorithm

Q9. Visit ALL NODES (n ≤ ~15) / assignment / pairing?
    ├─ shortest walk visiting all nodes………………… BFS over (node, visitedMask)
    ├─ count Hamiltonian paths…………………………………… DP over (mask, last)
    └─ max pairing between two groups…………………… Bipartite matching (Hungarian/Hopcroft-Karp)

Q10. Still stuck? Check the exotic patterns:
    ├─ two players alternate moves……………………………… Game theory on graph (win/lose/draw BFS from terminals)
    ├─ "after which threshold does X happen"………… Binary search on answer + connectivity check
    ├─ implication constraints (x OR y)…………………… 2-SAT (SCC)
    └─ maximize flow / min cut…………………………………… Max-flow (Dinic's)
```

### STEP 4: GUARD — before coding, recite the trap list

For the chosen algorithm, open `07-edge-case-bible.md` and check its section.
The universal five (apply to EVERYTHING):

1. **Empty / single node** input (n=0, n=1, root==None, start==target)
2. **Disconnected** graph (loop over all nodes; don't assume one component)
3. **Mark visited at PUSH time** in BFS (not at pop) — else queue blows up
4. **Directed vs undirected** — did you add both `u→v` and `v→u`?
5. **Overflow** — sums of distances/values: not an issue in Python (arbitrary-precision ints); in C++/Java use a 64-bit type

---

## Part 2: The TREE Decision Tree

Trees are ~40% of your list. They get their own tree (pun intended).

```
Q1. Level-by-level? ("level order", "zigzag", "right side view", "largest per row",
                     "width", "cousins", "average of levels", "connect next pointers")
    └─ BFS with `sz = len(q)` per-level loop.              → 05-tree-toolkit §2

Q2. Is it a BST? ("kth smallest", "validate", "mode", "min abs diff", "two swapped
                   nodes", "greater sum tree", "successor", "closest")
    └─ INORDER = sorted array. Use inorder + prev pointer.
       Reverse inorder = descending.                        → 05-tree-toolkit §6
       For search/insert/trim: use BST property to prune to one side.

Q3. Root-to-leaf PATHS? ("path sum", "sum root-to-leaf numbers", "smallest string
                          from leaf", "binary tree paths", "good nodes")
    └─ Top-down DFS: carry accumulator down, check at LEAF (node with no children).
       Backtrack if using a shared path list.               → 05-tree-toolkit §4

Q4. Best path ANYWHERE (may bend at a node)? ("diameter", "max path sum",
                          "longest univalue path", "longest consecutive II")
    └─ THE ARM PATTERN: postorder returns best downward "arm";
       answer candidate = left arm + right arm + node.      → 05-tree-toolkit §5

Q5. Does the answer for a node depend on ANSWERS OF CHILDREN?
    ("house robber III", "cameras", "balanced", "count univalue subtrees",
     "max BST subtree", "leaves at distance", "delete and return forest")
    └─ TREE DP: postorder DFS returning a tuple/NamedTuple of child info. → 05-tree-toolkit §5

Q6. Distance/paths BETWEEN arbitrary nodes, or spreading FROM a node?
    ("all nodes distance K", "time to infect", "step-by-step directions")
    └─ CONVERT TREE → GRAPH (parent map or adj list), then BFS.  → 05-tree-toolkit §7

Q7. LCA-flavored? ("lowest common ancestor", "kth ancestor", "distance between nodes")
    └─ Plain LCA recursion; BST version walks from root;
       kth ancestor / many queries → binary lifting.         → 05-tree-toolkit §8

Q8. Serialize / reconstruct / compare structures?
    ("serialize", "recover from preorder", "duplicate subtrees", "same tree",
     "subtree of another tree", "flip equivalent")
    └─ Preorder with null markers; canonical string/id per subtree. → 05-tree-toolkit §9

Q9. Answer asked FOR EVERY NODE as root? ("sum of distances in tree")
    └─ REROOTING: 2 DFS passes (down-sum, then re-root formula). → 05-tree-toolkit §10

Q10. Unrooted tree, n up to 1e5, given as edge list?
    └─ It's a GRAPH that happens to be a tree: adj list + DFS/BFS with parent arg,
       no visited[] needed (skip parent). Leaf-peeling for centers (310).
```

---

## Part 3: Keyword → Pattern Instant Lookup

Train yourself: read the problem statement, and these words should trigger the pattern
reflexively.

| Keyword / phrase in problem | Pattern | Toolkit |
|---|---|---|
| "shortest", "minimum moves", "fewest steps", unweighted | BFS | 01 |
| "nearest X for every cell", multiple starting points | Multi-source BFS | 01 |
| "rotting", "spreading", "infection", "fire spreads" | Multi-source BFS (simulation by layers) | 01 |
| "islands", "regions", "connected areas", "provinces" | Flood fill (DFS/BFS) or DSU | 01 / 04 |
| "surrounded", "enclosed", "closed", "can't escape boundary" | Flood fill from BORDER (complement trick) | 01 |
| "minimum cost path", weights ≥ 0 | Dijkstra | 02 |
| "grid where entering cell costs grid[r][c]" | Dijkstra on grid | 02 |
| "at most k stops/edges" | Bellman-Ford, k rounds | 02 |
| "minimize the maximum along path", "effort", "threshold" | Binary search + connectivity / Dijkstra-max / MST | 02 |
| "path with maximum probability / minimum value maximized" | Modified Dijkstra (max-heap) | 02 |
| "prerequisites", "build order", "compile", "recipes" | Topological sort | 03 |
| "alien dictionary", "order of letters" | Build graph from adjacent pairs + topo | 03 |
| "eventually safe", "leads to destination" | Reverse-topo / 3-color DFS | 03 |
| "merge accounts", "similar groups", "connected over time" | Union-Find | 04 |
| "redundant edge", "extra connection creates cycle" | Union-Find first-cycle edge | 04 |
| "queries with limit/threshold (offline)" | Sort + Union-Find | 04 |
| "last day you can cross" (things turn OFF) | Reverse time + Union-Find, or binary search + BFS | 04 |
| "two groups", "bipartition", "enemies/dislike" | Bipartite coloring | 06 |
| "connect all points/cities minimum cost" | MST | 06 |
| "itinerary using all tickets", "valid arrangement of pairs" | Eulerian path (Hierholzer) | 06 |
| "critical connections" | Tarjan bridges | 06 |
| "visit all nodes, n ≤ 12–15" | BFS/DP over bitmask | 06 |
| "keys and locks in grid" | BFS with (r, c, keyMask) | 01/06 |
| "cat and mouse", "two players optimal" | Game on graph (retrograde BFS) | 06 |
| "every node has exactly one outgoing edge" | Functional graph (cycles + tails) | 06 |
| "word → word by one change" | Implicit graph BFS | 01 |
| "level order", "zigzag", "side view", "per row" | Tree BFS by levels | 05 |
| "kth smallest in BST", "sorted order" | Inorder traversal | 05 |
| "diameter", "max path sum", "path may not pass root" | Arm pattern (postorder) | 05 |
| "rob houses on tree", "cameras" | Tree DP with states | 05 |
| "distance K in tree", "burn/infect tree" | Tree → graph + BFS | 05 |
| "sum of distances to all nodes, for every node" | Rerooting | 05 |

---

## Part 4: Complexity Cheat Card (say these in interviews)

| Algorithm | Time | Space | Notes |
|---|---|---|---|
| BFS / DFS | O(V + E) | O(V) | grid: V = m·n, E ≤ 4·m·n |
| Multi-source BFS | O(V + E) | O(V) | same as BFS, seeded with all sources |
| 0-1 BFS | O(V + E) | O(V) | deque; push_front for 0-edges |
| Dijkstra (binary heap) | O((V+E) log V) | O(V) | lazy deletion version |
| Bellman-Ford | O(V · E) | O(V) | k-stop variant: O(k · E) |
| Floyd-Warshall | O(V³) | O(V²) | fine for V ≤ ~400 |
| Topological sort | O(V + E) | O(V) | Kahn's or DFS |
| Union-Find | O(α(n)) per op | O(n) | effectively constant |
| Kruskal MST | O(E log E) | O(V) | sort dominates |
| Prim MST (dense) | O(V²) | O(V) | best for complete graphs (1584) |
| Tarjan bridges/SCC | O(V + E) | O(V) | one DFS pass |
| Hierholzer Euler path | O(E) | O(E) | iterative preferred |
| Bitmask BFS (visit-all) | O(2ⁿ · n²) | O(2ⁿ · n) | n ≤ 15 |
| Hungarian matching | O(V · E) | O(V) | invitations (1820) |
| Tree DFS/BFS | O(n) | O(h) / O(w) | h = height (recursion), w = width (queue) |
| Binary lifting build/query | O(n log n) / O(log n) | O(n log n) | kth ancestor, LCA |
| Rerooting | O(n) | O(n) | two passes |

---

## Part 5: The 60-Second Worked Classification (examples from YOUR list)

**LC 815 Bus Routes** — Step 1: nodes = ROUTES (stops explode). Edge = two routes share a stop.
Step 2: implicit graph. Step 3: minimum buses = shortest path → BFS. Guard: start == target → 0.

**LC 1631 Path With Minimum Effort** — "minimize the maximum step difference" → bottleneck →
binary search on answer + BFS reachability (or Dijkstra with max-cost relax). Guard: 1×1 grid → 0.

**LC 2092 Find All People With Secret** — meetings at times → process meetings grouped by time,
Union-Find within a time group, ROLLBACK people who didn't connect to source (re-isolate).
Guard: person 0 and firstPerson know at time 0.

**LC 847 Shortest Path Visiting All Nodes** — "visit all", n ≤ 12 → BFS over (node, mask),
start from ALL nodes simultaneously. Guard: n == 1 → 0.

**LC 2467 Most Profitable Path in a Tree** — tree + two movers → compute Bob's fixed path to 0
(arrival times), then DFS Alice comparing timestamps. Guard: simultaneous arrival → half price.

**LC 1948 Delete Duplicate Folders** — folder tree → serialize each subtree canonically
(sorted children), count signatures, mark duplicates, rebuild. This is "duplicate subtrees"
(LC 652) scaled up. Guard: two leaves with same name at different paths are NOT duplicates
unless whole subtree matches.

---

## How to use this framework (study protocol)

1. **Before solving any problem**: run Steps 1–4 out loud. Write the classification as a comment
   at the top of your solution: `// nodes=?, edges=?, ask=shortest → BFS`.
2. **Copy the template** from the matching toolkit file and adapt — never re-derive from scratch.
3. **After solving**: check `08-problem-pattern-map.md` — did your classification match?
   If not, study WHY; that gap is your weakness.
4. **Before the interview**: re-read `07-edge-case-bible.md` — it's the highest-density
   mistake-prevention file.
