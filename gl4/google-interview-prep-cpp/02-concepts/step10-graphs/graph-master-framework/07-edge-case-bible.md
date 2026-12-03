# The Edge-Case Bible — Never Miss a Case Again

> Read the UNIVERSAL TEN before every session. Then, before submitting any solution,
> run the checklist for the specific algorithm you used. Each item exists because it
> is a real, common way to fail a problem on your list.

---

## The Universal Ten (apply to EVERY problem)

| # | Check | Classic failure |
|---|---|---|
| 1 | n = 0, n = 1, `root == nullptr`, empty edges | crash or wrong constant |
| 2 | start == target → answer usually 0, immediately | infinite work or off-by-one |
| 3 | Disconnected graph → loop traversal over ALL nodes | silently ignoring islands |
| 4 | Directed vs undirected → did you add BOTH directions (or deliberately not)? | "unreachable" bugs |
| 5 | 0-indexed vs 1-indexed nodes (CSES = 1-indexed!) | out-of-bounds / wrong node |
| 6 | Self-loops and parallel edges tolerated? | double-counted degrees |
| 7 | Overflow: distances, sums, products → `long long` | WA on big tests only |
| 8 | Answer sentinel: unreachable = −1 / INF — convert before returning | printing 4611686018427387903 |
| 9 | Recursion depth: n ≥ 1e5 and possibly a chain → iterative or trust the judge | stack overflow (runtime error) |
| 10 | Reading the output format: path vs length, count vs list, "IMPOSSIBLE" strings (CSES) | correct algorithm, wrong printout |

---

## BFS checklist

- [ ] Visited marked **at push**, not at pop.

```cpp
// WRONG — nodes enter the queue many times; O(V^2) or worse, and dist wrong for weighted-ish uses
while (!q.empty()) {
    int u = q.front(); q.pop();
    if (visited[u]) continue;     // too late: q already holds duplicates
    visited[u] = true;
    ...
}
// RIGHT
if (!visited[v]) { visited[v] = true; q.push(v); }
```

- [ ] Start node marked before the loop (`dist[start] = 0` FIRST).
- [ ] Layer questions: freeze `int sz = q.size()` — never loop `while (q.size())` per level.
- [ ] Early exit allowed only in unweighted BFS (first reach = optimal). NOT in Dijkstra-at-push.
- [ ] Multi-source: ALL sources pushed before the loop, all at distance 0.
- [ ] "Minutes/rounds" answers: count layers, and re-check leftovers (994: fresh orange left → −1).
- [ ] Implicit graphs: state fully captures progress? (If two "identical" states can differ
      in reachable future, your state is too small — augment it.)

## Grid checklist

- [ ] Bounds check BEFORE array access — `nr>=0 && nr<m && nc>=0 && nc<n` first in the `&&` chain.
- [ ] 4 vs 8 directions — re-read the statement (1091 is 8-directional!).
- [ ] Start or end cell blocked → early return (1091: `grid[0][0]==1` → −1).
- [ ] 1×1 grid → usually 0 or grid value itself.
- [ ] Single row / single column (no "inside" cells).
- [ ] Mutating the grid as visited? Confirm you're ALLOWED to destroy input; else copy.
- [ ] Row/col swapped: `grid[r][c]` where r < m (rows) and c < n (cols) — pick names and stick.
- [ ] Diagonal-touch semantics: islands connect orthogonally only (unless stated).
- [ ] Cell values used as weights: entering vs leaving cost — decide once, apply consistently.

## DFS checklist

- [ ] Mark visited BEFORE recursing on neighbors (flood fill: sink first, then recurse).
- [ ] Undirected DFS: pass parent; "visited neighbor that isn't parent" = cycle.
- [ ] Directed cycle: 3 colors. Gray hit = cycle. Black hit = fine. Mixing these up
      produces false cycles on cross edges.
- [ ] Backtracking problems (79 Word Search): visited is UNDONE after the call —
      but pure traversal never un-marks. Know which one you're writing.
- [ ] Recursion depth ~ longest path. Grid 1000×1000 snake = 1e6 deep → iterative stack.
- [ ] Lambda recursion: `function<void(int)> dfs = [&](int u) {...}` — capture by reference,
      declare type explicitly (auto lambdas can't self-call pre-C++23).

## Dijkstra checklist

- [ ] `priority_queue<T, vector<T>, greater<T>>` — MIN-heap. Default is a MAX-heap.
- [ ] Pair ordering: distance FIRST in the pair/tuple, node second.
- [ ] Lazy deletion line present: `if (d > dist[u]) continue;`
- [ ] No negative edges (else Bellman-Ford).
- [ ] `long long` dist; INF = `LLONG_MAX/4` so `INF + w` can't wrap.
- [ ] Early exit only when POPPING target.
- [ ] Modified relaxations (max-edge, product, waiting): the "distance" must still be
      monotone non-worsening along a path, or Dijkstra's proof breaks.

## Bellman-Ford / K-stops checklist

- [ ] `dist[u] < INF` guard before relaxing (INF + w is garbage that "improves" things).
- [ ] K stops = K+1 rounds, each relaxing from a SNAPSHOT of last round.
- [ ] Negative cycle check = one extra round; "reachable negative cycle" ≠ "any negative cycle".
- [ ] CSES High Score: maximize with negative-cycle-on-path detection → mark cycle-tainted
      nodes and check if they can reach the target (DFS from cycle nodes).

## Topological sort checklist

- [ ] Edge direction stated out loud: "[a, b] means b before a, so edge b→a".
- [ ] Cycle check: `order.size() != n` → return impossible.
- [ ] Arrays sized n+1 for 1-indexed input.
- [ ] Isolated nodes belong in the order too.
- [ ] Uniqueness question = "was queue size ever > 1".
- [ ] Duplicate edges: dedupe if you count indegree per edge (alien dictionary).

## Union-Find checklist

- [ ] Path compression in `find` — non-negotiable.
- [ ] Compare ROOTS (`find(x) == find(y)`), never raw ids.
- [ ] `sz[]` valid only at roots: `sz[find(x)]`.
- [ ] `components` initialized to the number of nodes actually in play.
- [ ] Two-pass constraint problems: all equalities/unions FIRST, then all checks (990).
- [ ] Deduplicate neighbor roots with a set before summing sizes (827).
- [ ] Strings/coordinates → map to integer ids first.

## Tree checklist

- [ ] `if (!root)` first line, every entry point.
- [ ] Leaf = `!left && !right`. One-child node is NOT a leaf (111, 112).
- [ ] Arm pattern: global answer updates with BOTH arms; return value carries ONE arm.
- [ ] Negative values: init best to `INT_MIN`, clamp arms `max(0, arm)` (124).
- [ ] BST validity: strict inequality; duplicates invalid (98). Use prev-pointer or ll bounds
      (nodes can hold INT_MIN / INT_MAX themselves).
- [ ] Values may repeat in a general tree — identify nodes by pointer, not value.
- [ ] Level width (662): index nodes 2i/2i+1 with `unsigned long long` AND normalize
      per level (subtract leftmost index) or it overflows by depth ~60.
- [ ] Deleting nodes (1110): orphaned CHILDREN of a deleted node may become roots — and the
      original root joins the forest only if it survives.
- [ ] Serialization: null markers or child counts — preorder alone (no markers) is ambiguous.

## Implicit-graph checklist

- [ ] State includes EVERYTHING that affects the future (keys held, k left, direction…).
- [ ] Visited set on the FULL state, sized accordingly (n · 2^keys, m·n·(k+1)…).
- [ ] Start state might already be terminal (lock start == target; word == endWord).
- [ ] Start state might be forbidden (start ∈ deadends → −1 immediately).
- [ ] Value/route buckets cleared after first expansion (1345, 815) — else O(n²).
- [ ] String states: prefer encoding to int when alphabet is small (locks: 0–9999).

## Euler path checklist

- [ ] EXISTENCE FIRST: degree conditions (see toolkit 06 §5 table), then connectivity of
      edge-bearing nodes.
- [ ] After building the walk: length must be exactly E+1 nodes — else edges were unreachable
      ("IMPOSSIBLE" on CSES Mail Delivery even when degrees pass!).
- [ ] Consume EDGES not nodes; nodes repeat freely.
- [ ] Iterative Hierholzer for big inputs; emission is post-order, so REVERSE at the end.
- [ ] Directed path: start = the unique node with out−in = 1 (or any active node if a circuit).

## Binary-search-on-answer checklist

- [ ] Feasibility is MONOTONE — prove one sentence: "if limit works, limit+1 works".
- [ ] `lo` = smallest possible answer (often 0), `hi` = largest (max value, not n!).
- [ ] `while (lo < hi) { mid = lo + (hi-lo)/2; feasible ? hi = mid : lo = mid+1; }` —
      this exact shape terminates; mixing patterns creates infinite loops.
- [ ] The check function is a FRESH traversal — clear visited each call.

## Matching / flow checklist

- [ ] `tried[]` reset per augmenting phase (per left node), not once globally.
- [ ] Flow capacities `long long` when summed capacity can exceed int.
- [ ] Reverse edges added with capacity 0 and correct `rev` indices.
- [ ] Min cut edges recovered from the FINAL residual graph (reachable → unreachable).

---

## The Silent C++ Bug List (language-level, graph-flavored)

```cpp
// 1. priority_queue default is MAX-heap.
priority_queue<pair<int,int>> pq;                        // MAX — wrong for Dijkstra
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq2; // MIN

// 2. Structured bindings copy from the queue — pop AFTER reading, and never keep
//    references into a container you then push to (reallocation invalidates them!).
auto [d, u] = pq.top(); pq.pop();                        // fine: copies

// 3. Vector-of-vector adjacency: reserve nothing, but NEVER do adj[u] inside a loop
//    that also push_backs into adj — iterator invalidation:
for (int v : adj[u]) adj[v].push_back(u);                // UB if v aliases u's vector growth
// (Build the graph fully BEFORE traversing.)

// 4. `int mid = (lo + hi) / 2;` overflows when lo+hi > INT_MAX. Use lo + (hi-lo)/2.

// 5. Memoization sentinel clash: memo[x] = 0 meaning "not computed" breaks when 0 is a
//    legal answer. Use -1, or a separate seen[] array.

// 6. unordered_map operator[] INSERTS. Checking `if (m[key])` mutates the map — inside a
//    loop over the same map that's UB. Use m.count(key) / m.find(key).

// 7. Global/static state across LeetCode calls: clear every global in the entry function
//    (the judge reuses the process).

// 8. `q.size() - 1` when size() is 0: size_t underflow => huge number. Cast or compare first.

// 9. Erasing from a multiset by VALUE erases ALL copies. Erase by iterator:
ms.erase(ms.find(x));                                    // one copy only (332 itinerary!)

// 10. char arithmetic: 'a' + 25 fits, but building ids like r*n+c needs n (cols), not m.
```

---

## The 90-Second Pre-Submit Ritual

1. Re-read the FIRST paragraph of the problem — are you answering the right question
   (count vs list vs min vs exists)?
2. Trace the smallest legal input mentally (n=1 / empty / single edge).
3. Trace one disconnected or degenerate input (two components / chain / star).
4. Grep your code for: `q.size()` inside loop header, `priority_queue<` without greater,
   missing `long long`, missing lazy-deletion line, `[a,b]` edge direction.
5. Confirm every early `return` returns the right TYPE of sentinel (−1 vs 0 vs "").
