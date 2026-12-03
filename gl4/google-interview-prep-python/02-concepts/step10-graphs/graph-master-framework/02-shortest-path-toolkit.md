# Toolkit 02 — Weighted Shortest Paths

> Covers: Dijkstra (lazy-deletion + all its mutations), Dijkstra with state augmentation,
> Bellman-Ford (K-stops), Floyd-Warshall, bottleneck paths, binary search on answer,
> and counting shortest paths. Pick by the decision tree in `00-mind-framework.md` Q2.

**The one-question router:**

```
weights all 1?            -> BFS (toolkit 01)
weights 0/1 only?         -> 0-1 BFS (toolkit 01 §8)
weights >= 0?             -> Dijkstra                     <- default workhorse
negative edges / <= K hops-> Bellman-Ford
all pairs, n <= ~400      -> Floyd-Warshall
graph is a DAG            -> topo order + DP (toolkit 03) — also does LONGEST path
minimize the MAX edge     -> bottleneck: binary search / Dijkstra-max / MST
```

---

## 1. Dijkstra — the lazy-deletion template (memorize this exact shape)

```python
import heapq

# Single-source shortest paths, edge weights >= 0. O((V+E) log V).
# adj[u] = list of (v, w). Python ints never overflow, so a plain float('inf') is fine as INF
# (C++ needed LLONG_MAX/4 headroom and long long everywhere).
def dijkstra(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[float]:
    INF = float('inf')
    dist = [INF] * n
    pq = []                                   # heapq is a MIN-heap; tuples are (distance, node), distance FIRST

    dist[src] = 0
    heapq.heappush(pq, (0, src))

    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue              # LAZY DELETION: stale entry, skip.
                                              # This line replaces decrease-key. Without it
                                              # you reprocess nodes -> O(E^2) blowups (CSES
                                              # Download-Speed-sized graphs TLE without it).
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:         # relaxation
                dist[v] = dist[u] + w
                heapq.heappush(pq, (dist[v], v))   # push duplicates freely; lazy-delete later
    return dist
# Solves: 743 Network Delay (answer = max over dist[], -1 if any INF),
#         CSES Shortest Routes I. Weights summed can exceed 32-bit range (no issue in Python).
```

**Non-negotiable invariants:**
1. Min-heap: `heapq` is already a min-heap (negate keys for a max-heap) — the #1 silent bug is pushing in the wrong order or forgetting to negate.
2. `if (d > dist[u]) continue;` — the lazy-deletion guard.
3. Python ints never overflow, so no special type is needed; in C++/Java use a 64-bit type when `n * maxWeight` can pass 2^31 (CSES: 1e5 nodes × 1e9 weights).
4. Dijkstra is FORBIDDEN with negative edges — a popped node's distance must be final.

---

## 2. Dijkstra mutations — same skeleton, different "distance algebra"

The template generalizes: replace (`+`, `min`, `0`, `INF`) with another monoid. Three
mutations cover five problems on your list.

### 2a. Maximize PRODUCT of probabilities (LC 1514)

```python
import heapq

# dist[] holds the BEST (largest) probability; use a MAX-heap (negate keys); relax with *.
def maxProbability(n: int, edges: list[list[int]], p: list[float], st: int, en: int) -> float:
    adj = [[] for _ in range(n)]
    for i, (a, b) in enumerate(edges):
        adj[a].append((b, p[i]))
        adj[b].append((a, p[i]))                            # undirected!
    best = [0.0] * n
    pq = [(-1.0, st)]                                       # MAX-heap this time (store -prob)
    best[st] = 1.0
    while pq:
        negpr, u = heapq.heappop(pq)
        pr = -negpr
        if pr < best[u]: continue                           # lazy deletion, flipped
        if u == en: return pr                               # early exit valid: max is final
        for v, w in adj[u]:
            if pr * w > best[v]:
                best[v] = pr * w
                heapq.heappush(pq, (-best[v], v))
    return 0.0
```

### 2b. Minimize the MAXIMUM edge on the path — "Dijkstra-max" (LC 1631, 778, 1102 flip)

```python
import heapq

# dist[v] = smallest possible "worst step" over all paths to v.
# Relaxation: candidate = max(dist[u], w)  — the path's bottleneck so far.
# Works because max(),min() form a valid path algebra (monotone, like +/min).
def minimumEffortPath(h: list[list[int]]) -> int:
    m, n = len(h), len(h[0])
    eff = [[float('inf')] * n for _ in range(m)]
    eff[0][0] = 0
    pq = [(0, 0, 0)]                           # (effort, r, c)
    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]
    while pq:
        e, r, c = heapq.heappop(pq)
        if e > eff[r][c]: continue
        if r == m-1 and c == n-1: return e     # 1x1 grid: returns 0 immediately. Correct.
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            if nr < 0 or nr >= m or nc < 0 or nc >= n: continue
            ne = max(e, abs(h[nr][nc] - h[r][c]))    # bottleneck relaxation
            if ne < eff[nr][nc]:
                eff[nr][nc] = ne; heapq.heappush(pq, (ne, nr, nc))
    return 0
# 778 Swim in Rising Water: ne = max(e, grid[nr][nc]); seed with grid[0][0].
# 1102 Path With Maximum Minimum: FLIP everything (max-heap via negation, ne = min(e, val)).
# 2812 Safest Path: multi-source BFS from thieves first -> safety[r][c], then maximize
#                   the minimum safety (same flip).
```

### 2c. Dijkstra with STATE AUGMENTATION — node = (position, resource)

When a resource changes what's reachable, put it IN the state. Distances live in a 2D array.

```python
from collections import deque

# LC 1293 Shortest Path with Obstacle Elimination: state = (r, c, k eliminations left).
# BFS works here because steps cost 1; shown as BFS but the state idea is the point.
def shortestPath(grid: list[list[int]], k: int) -> int:
    m, n = len(grid), len(grid[0])
    if k >= m + n - 2: return m + n - 2              # enough k to walk straight (prune!)
    # best[r][c] = MOST eliminations remaining when we stood here before.
    # If we return with <= that many, this visit is dominated -> skip.
    best = [[-1] * n for _ in range(m)]
    q = deque([(0, 0, k)])                           # (r, c, k left)
    best[0][0] = k
    steps = 0
    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]
    while q:
        for _ in range(len(q)):
            r, c, kk = q.popleft()
            if r == m-1 and c == n-1: return steps
            for d in range(4):
                nr, nc = r + dr[d], c + dc[d]
                if nr < 0 or nr >= m or nc < 0 or nc >= n: continue
                nk = kk - grid[nr][nc]               # pay 1 elimination on obstacle
                if nk <= best[nr][nc]: continue      # dominated state
                best[nr][nc] = nk
                q.append((nr, nc, nk))
        steps += 1
    return -1
# Same augmentation idea with a real Dijkstra:
#   864 Keys: state (r, c, keyMask), BFS since unit steps.
#   1928 Min Cost within Time: dist[node][time] with Dijkstra on cost.
#   2045 Second Minimum Time: track TWO best arrival times per node (d1[v] < d2[v]);
#        traffic-light wait computed from current time before crossing.
#   2577 / 3341 / 3342 grid-with-minimum-entry-times: relax with
#        depart = max(dist[u], minTime[v adjustments]) then +1 (or parity fix-ups).
```

### 2d. Waiting/constraint relaxations (LC 2577 Minimum Time to Visit a Cell)

```python
import heapq

# You may not ENTER cell v before grid[v]. If you arrive early you bounce back and
# forth (each bounce = 2 time units), so the parity of the wait matters.
def minimumTime(grid: list[list[int]]) -> int:
    if grid[0][1] > 1 and grid[1][0] > 1: return -1    # stuck at start forever
    m, n = len(grid), len(grid[0])
    dist = [[float('inf')] * n for _ in range(m)]
    dist[0][0] = 0
    pq = [(0, 0, 0)]
    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]
    while pq:
        t, r, c = heapq.heappop(pq)
        if t > dist[r][c]: continue
        if r == m-1 and c == n-1: return t
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            if nr < 0 or nr >= m or nc < 0 or nc >= n: continue
            nt = t + 1                                      # ideal arrival
            if nt < grid[nr][nc]:                           # must wait
                wait = grid[nr][nc] - nt                    # bounce in place
                nt = grid[nr][nc] + (wait % 2)              # fix parity (+1 if odd)
            if nt < dist[nr][nc]:
                dist[nr][nc] = nt; heapq.heappush(pq, (nt, nr, nc))
    return -1
```

---

## 3. Bellman-Ford — negative edges, and the "at most K edges" superpower

```python
# Classic: O(V*E). Detects negative cycles (CSES Cycle Finding, High Score).
# dist after V-1 rounds is final UNLESS a negative cycle is reachable.
# Returns (dist, negCycle) instead of using an out-parameter.
def bellmanFord(n: int, edges: list[tuple[int, int, int]], src: int) -> tuple[list[float], bool]:
    INF = float('inf')
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] < INF and dist[u] + w < dist[v]:     # dist[u] < INF guard is REQUIRED
                dist[v] = dist[u] + w                        # (with float inf it is harmless, but
                changed = True                               #  keep it for int-sentinel ports)
        if not changed: break                                # early stop optimization
    negCycle = False                                         # one more round: any change =>
    for u, v, w in edges:                                    # negative cycle reachable
        if dist[u] < INF and dist[u] + w < dist[v]: negCycle = True
    return dist, negCycle
```

**K-stops variant — LC 787 Cheapest Flights Within K Stops.** Run exactly `K+1` rounds
(K stops = K+1 edges) and relax from a **frozen snapshot** so one round can't chain
multiple edges:

```python
def findCheapestPrice(n: int, flights: list[list[int]], src: int, dst: int, K: int) -> int:
    INF = float('inf')
    dist = [INF] * n
    dist[src] = 0
    for _ in range(K + 1):                            # K stops => K+1 edges allowed
        snap = dist[:]                                # relax AGAINST last round's values;
        for u, v, w in flights:                       # without the snapshot, a path could
            if snap[u] + w < dist[v]:                 # use 2+ new edges in one round and
                dist[v] = snap[u] + w                 # violate the <= K+1 edge limit.
    return -1 if dist[dst] == INF else dist[dst]
# Why NOT Dijkstra here: a more expensive-but-shorter (fewer hops) path may be the only
# one that fits the K budget, and vanilla Dijkstra discards it. (Dijkstra over states
# (node, hopsUsed) also works — that's the §2c augmentation.)
```

---

## 4. Floyd-Warshall — all pairs, tiny V, and "closure" problems

```python
# O(V^3), V <= ~400. Also computes REACHABILITY closure (use bool + or/and).
def floydWarshall(d: list[list[float]]) -> None:     # d[i][j] pre-filled: 0 on diag,
    n = len(d)                                        # weight if edge, inf else
    INF = float('inf')
    for k in range(n):                                # k = intermediate node — OUTERMOST!
        for i in range(n):
            if d[i][k] == INF: continue               # skip: no path through k anyway
            for j in range(n):
                d[i][j] = min(d[i][j], d[i][k] + d[k][j])
# Loop-order mnemonic: "K must come first" — d[i][k]/d[k][j] must already allow
# intermediates {0..k-1}; putting k innermost silently computes garbage.
#
# Solves: 1334 City with Smallest Number of Reachable Neighbors (threshold count),
#         CSES Shortest Routes II, 2976 String Conversion I (26x26 char graph!),
#         1462 Course Schedule IV (boolean closure: reach[i][j] |= reach[i][k] and reach[k][j]),
#         2192 All Ancestors in DAG (or BFS from each node).
```

---

## 5. Binary search on the answer + cheap connectivity check

When the question is "what is the smallest/largest THRESHOLD such that (some yes/no
connectivity property) holds" — the property is **monotone** in the threshold, so binary
search it, and each check is a plain BFS/DFS/DSU.

```python
from collections import deque

# LC 1631 solved the second way: can we cross using only steps with diff <= limit?
def canCross(h: list[list[int]], limit: int) -> bool:
    m, n = len(h), len(h[0])
    vis = [[False] * n for _ in range(m)]
    q = deque([(0, 0)]); vis[0][0] = True
    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]
    while q:
        r, c = q.popleft()
        if r == m-1 and c == n-1: return True
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            if nr < 0 or nr >= m or nc < 0 or nc >= n or vis[nr][nc]: continue
            if abs(h[nr][nc] - h[r][c]) > limit: continue   # edge filtered by threshold
            vis[nr][nc] = True
            q.append((nr, nc))
    return False

def minimumEffortPath(h: list[list[int]]) -> int:
    lo, hi = 0, 10**6                        # answer space, NOT node space
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if canCross(h, mid): hi = mid        # feasible -> try smaller
        else: lo = mid + 1                   # infeasible -> need bigger
    return lo
# Same recipe: 778 Swim (threshold = water level t), 1970 Last Day to Cross
# (binary search the day; check top->bottom land connectivity), 2503 Grid Queries
# (sort queries instead — offline), 1102 (maximize the min: flip feasibility),
# 3613 Minimize Max Component Cost (threshold = max edge kept).
# COMPLEXITY: O((V+E) * log(range)) — often simpler to write than Dijkstra-max
# and equally accepted.
```

---

## 6. Counting shortest paths (LC 1976 Number of Ways to Arrive)

Carry a second array `ways[]` beside `dist[]`. On a strictly better relax: overwrite.
On an EQUAL relax: accumulate.

```python
import heapq

def countPaths(n: int, roads: list[list[int]]) -> int:
    INF = float('inf'); MOD = 10**9 + 7
    adj = [[] for _ in range(n)]
    for a, b, t in roads:
        adj[a].append((b, t))
        adj[b].append((a, t))
    dist = [INF] * n; ways = [0] * n
    dist[0] = 0; ways[0] = 1
    pq = [(0, 0)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue
        for v, w in adj[u]:
            if d + w < dist[v]:               # strictly better: path count RESETS
                dist[v] = d + w
                ways[v] = ways[u]
                heapq.heappush(pq, (dist[v], v))
            elif d + w == dist[v]:            # tie: path count ACCUMULATES
                ways[v] = (ways[v] + ways[u]) % MOD
    return ways[n-1]
# Cousin: 1786 Restricted Paths — Dijkstra from node n first, then count paths where
# dist strictly decreases (DAG induced by dist ordering -> DFS + memo).
# CSES Investigation: same trick also tracks minEdges/maxEdges per node.
```

---

## 7. Choosing between the three bottleneck solutions

"Minimize the maximum edge weight on a path" has THREE valid solutions. Know all, pick by
constraints:

| Method | Complexity | When to prefer |
|---|---|---|
| Dijkstra-max (§2b) | O(E log V) | one query, weighted grid/graph |
| Binary search + BFS (§5) | O(E log(range)) | simplest to write correctly |
| Kruskal/DSU: add edges ascending until s,t connect | O(E log E) | MANY queries (sort once — LC 1697), or "last day"/offline problems |

The third one is in `04-union-find-toolkit.md §5` (offline edge-limited queries).

---

## Edge-case quick list for this toolkit

- `src == dst` → answer 0 BEFORE running anything.
- Unreachable → return -1 / INF sentinel; never print INF itself.
- Distances are plain Python ints (no overflow); in C++/Java use 64-bit for accumulated distances (CSES always; LC sometimes).
- Undirected input: push BOTH directions when building adj.
- Parallel edges / self-loops: all templates here tolerate them — do NOT dedupe manually.
- Negative edges: Dijkstra is out; Bellman-Ford in. Negative CYCLE: only Bellman-Ford detects.
- K-stops: snapshot array in Bellman-Ford, or state-augmented Dijkstra.
- Early exit from Dijkstra only when POPPING the target (its distance is then final) —
  never when pushing.
