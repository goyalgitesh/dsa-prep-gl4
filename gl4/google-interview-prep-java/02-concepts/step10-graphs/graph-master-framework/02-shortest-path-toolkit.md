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

```java
import java.util.*;

// Single-source shortest paths, edge weights >= 0. O((V+E) log V).
// adj.get(u) holds {v, w} pairs.
static long[] dijkstra(int n, List<List<int[]>> adj, int src) {
    final long INF = Long.MAX_VALUE / 4;      // /4 leaves headroom: INF + weight won't overflow
    long[] dist = new long[n];
    Arrays.fill(dist, INF);
    // (distance, node) — distance FIRST for the heap. MIN-heap by the comparator.
    PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));

    dist[src] = 0;
    pq.offer(new long[]{0, src});

    while (!pq.isEmpty()) {
        long[] top = pq.poll();
        long d = top[0];
        int u = (int) top[1];
        if (d > dist[u]) continue;            // LAZY DELETION: stale entry, skip.
                                              // This line replaces decrease-key. Without it
                                              // you reprocess nodes -> O(E^2) blowups (CSES
                                              // Download-Speed-sized graphs TLE without it).
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (dist[u] + w < dist[v]) {      // relaxation
                dist[v] = dist[u] + w;
                pq.offer(new long[]{dist[v], v});   // push duplicates freely; lazy-delete later
            }
        }
    }
    return dist;
}
// Solves: 743 Network Delay (answer = max over dist[], -1 if any INF),
//         CSES Shortest Routes I. Weights can exceed int range summed -> long everywhere.
```

**Non-negotiable invariants:**
1. Min-heap via a comparator (`(a, b) -> Long.compare(a[0], b[0])`) — the #1 silent bug is forgetting this (and never use `a - b`: it overflows).
2. `if (d > dist[u]) continue;` — the lazy-deletion guard.
3. `long` distances when `n * maxWeight` can pass 2^31 (CSES: 1e5 nodes × 1e9 weights).
4. Dijkstra is FORBIDDEN with negative edges — a popped node's distance must be final.

---

## 2. Dijkstra mutations — same skeleton, different "distance algebra"

The template generalizes: replace (`+`, `min`, `0`, `INF`) with another monoid. Three
mutations cover five problems on your list.

### 2a. Maximize PRODUCT of probabilities (LC 1514)

```java
// dist[] holds the BEST (largest) probability; use a MAX-heap; relax with *.
static double maxProbability(int n, int[][] edges, double[] p, int st, int en) {
    List<List<double[]>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int i = 0; i < edges.length; i++) {
        adj.get(edges[i][0]).add(new double[]{edges[i][1], p[i]});
        adj.get(edges[i][1]).add(new double[]{edges[i][0], p[i]});   // undirected!
    }
    double[] best = new double[n];
    PriorityQueue<double[]> pq = new PriorityQueue<>((a, b) -> Double.compare(b[0], a[0]));   // MAX-heap this time
    best[st] = 1.0;
    pq.offer(new double[]{1.0, st});
    while (!pq.isEmpty()) {
        double[] top = pq.poll();
        double pr = top[0];
        int u = (int) top[1];
        if (pr < best[u]) continue;                         // lazy deletion, flipped
        if (u == en) return pr;                             // early exit valid: max is final
        for (double[] e : adj.get(u)) {
            int v = (int) e[0];
            double w = e[1];
            if (pr * w > best[v]) {
                best[v] = pr * w;
                pq.offer(new double[]{best[v], v});
            }
        }
    }
    return 0.0;
}
```

### 2b. Minimize the MAXIMUM edge on the path — "Dijkstra-max" (LC 1631, 778, 1102 flip)

```java
// dist[v] = smallest possible "worst step" over all paths to v.
// Relaxation: candidate = max(dist[u], w)  — the path's bottleneck so far.
// Works because max(),min() form a valid path algebra (monotone, like +/min).
static int minimumEffortPath(int[][] h) {
    int m = h.length, n = h[0].length;
    int[][] eff = new int[m][n];
    for (int[] row : eff) Arrays.fill(row, Integer.MAX_VALUE);
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
    eff[0][0] = 0;
    pq.offer(new int[]{0, 0, 0});              // (effort, r, c)
    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int e = top[0], r = top[1], c = top[2];
        if (e > eff[r][c]) continue;
        if (r == m - 1 && c == n - 1) return e;    // 1x1 grid: returns 0 immediately. Correct.
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            int ne = Math.max(e, Math.abs(h[nr][nc] - h[r][c]));   // bottleneck relaxation
            if (ne < eff[nr][nc]) { eff[nr][nc] = ne; pq.offer(new int[]{ne, nr, nc}); }
        }
    }
    return 0;
}
// 778 Swim in Rising Water: ne = max(e, grid[nr][nc]); seed with grid[0][0].
// 1102 Path With Maximum Minimum: FLIP everything (max-heap, ne = min(e, val)).
// 2812 Safest Path: multi-source BFS from thieves first -> safety[r][c], then maximize
//                   the minimum safety (same flip).
```

### 2c. Dijkstra with STATE AUGMENTATION — node = (position, resource)

When a resource changes what's reachable, put it IN the state. Distances live in a 2D array.

```java
// LC 1293 Shortest Path with Obstacle Elimination: state = (r, c, k eliminations left).
// BFS works here because steps cost 1; shown as BFS but the state idea is the point.
static int shortestPath(int[][] grid, int k) {
    int m = grid.length, n = grid[0].length;
    if (k >= m + n - 2) return m + n - 2;            // enough k to walk straight (prune!)
    // best[r][c] = MOST eliminations remaining when we stood here before.
    // If we return with <= that many, this visit is dominated -> skip.
    int[][] best = new int[m][n];
    for (int[] row : best) Arrays.fill(row, -1);
    Deque<int[]> q = new ArrayDeque<>();             // (r, c, k left)
    q.offer(new int[]{0, 0, k});
    best[0][0] = k;
    int steps = 0;
    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    while (!q.isEmpty()) {
        int sz = q.size();
        while (sz-- > 0) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1], kk = cur[2];
            if (r == m - 1 && c == n - 1) return steps;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                int nk = kk - grid[nr][nc];          // pay 1 elimination on obstacle
                if (nk <= best[nr][nc]) continue;    // dominated state
                best[nr][nc] = nk;
                q.offer(new int[]{nr, nc, nk});
            }
        }
        steps++;
    }
    return -1;
}
// Same augmentation idea with a real Dijkstra:
//   864 Keys: state (r, c, keyMask), BFS since unit steps.
//   1928 Min Cost within Time: dist[node][time] with Dijkstra on cost.
//   2045 Second Minimum Time: track TWO best arrival times per node (d1[v] < d2[v]);
//        traffic-light wait computed from current time before crossing.
//   2577 / 3341 / 3342 grid-with-minimum-entry-times: relax with
//        depart = max(dist[u], minTime[v adjustments]) then +1 (or parity fix-ups).
```

### 2d. Waiting/constraint relaxations (LC 2577 Minimum Time to Visit a Cell)

```java
// You may not ENTER cell v before grid[v]. If you arrive early you bounce back and
// forth (each bounce = 2 time units), so the parity of the wait matters.
static int minimumTime(int[][] grid) {
    if (grid[0][1] > 1 && grid[1][0] > 1) return -1;   // stuck at start forever
    int m = grid.length, n = grid[0].length;
    int[][] dist = new int[m][n];
    for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
    dist[0][0] = 0;
    pq.offer(new int[]{0, 0, 0});
    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int t = top[0], r = top[1], c = top[2];
        if (t > dist[r][c]) continue;
        if (r == m - 1 && c == n - 1) return t;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            int nt = t + 1;                                     // ideal arrival
            if (nt < grid[nr][nc]) {                            // must wait
                int wait = grid[nr][nc] - nt;                   // bounce in place
                nt = grid[nr][nc] + (wait % 2);                 // fix parity (+1 if odd)
            }
            if (nt < dist[nr][nc]) { dist[nr][nc] = nt; pq.offer(new int[]{nt, nr, nc}); }
        }
    }
    return -1;
}
```

---

## 3. Bellman-Ford — negative edges, and the "at most K edges" superpower

```java
// Classic: O(V*E). Detects negative cycles (CSES Cycle Finding, High Score).
// dist after V-1 rounds is final UNLESS a negative cycle is reachable.
// edges[i] = {u, v, w}; Java has no out-parameter, so negCycle[0] is set instead.
static long[] bellmanFord(int n, int[][] edges, int src, boolean[] negCycle) {
    final long INF = Long.MAX_VALUE / 4;
    long[] dist = new long[n];
    Arrays.fill(dist, INF);
    dist[src] = 0;
    for (int round = 0; round < n - 1; round++) {
        boolean changed = false;
        for (int[] e : edges) {
            int u = e[0], v = e[1], w = e[2];
            if (dist[u] < INF && dist[u] + w < dist[v]) {   // dist[u] < INF guard is REQUIRED
                dist[v] = dist[u] + w;                       // (else INF + w "relaxes" garbage)
                changed = true;
            }
        }
        if (!changed) break;                                 // early stop optimization
    }
    negCycle[0] = false;                                     // one more round: any change =>
    for (int[] e : edges) {                                  // negative cycle reachable
        int u = e[0], v = e[1], w = e[2];
        if (dist[u] < INF && dist[u] + w < dist[v]) negCycle[0] = true;
    }
    return dist;
}
```

**K-stops variant — LC 787 Cheapest Flights Within K Stops.** Run exactly `K+1` rounds
(K stops = K+1 edges) and relax from a **frozen snapshot** so one round can't chain
multiple edges:

```java
static int findCheapestPrice(int n, int[][] flights, int src, int dst, int K) {
    final int INF = Integer.MAX_VALUE / 2;
    int[] dist = new int[n];
    Arrays.fill(dist, INF);
    dist[src] = 0;
    for (int round = 0; round <= K; round++) {        // K stops => K+1 edges allowed
        int[] snap = dist.clone();                    // relax AGAINST last round's values;
        for (int[] f : flights) {                     // without the snapshot, a path could
            int u = f[0], v = f[1], w = f[2];         // use 2+ new edges in one round and
            if (snap[u] + w < dist[v])                // violate the <= K+1 edge limit.
                dist[v] = snap[u] + w;
        }
    }
    return dist[dst] >= INF ? -1 : dist[dst];
}
// Why NOT Dijkstra here: a more expensive-but-shorter (fewer hops) path may be the only
// one that fits the K budget, and vanilla Dijkstra discards it. (Dijkstra over states
// (node, hopsUsed) also works — that's the §2c augmentation.)
```

---

## 4. Floyd-Warshall — all pairs, tiny V, and "closure" problems

```java
// O(V^3), V <= ~400. Also computes REACHABILITY closure (use boolean + OR-AND).
static void floydWarshall(long[][] d) {              // d[i][j] pre-filled: 0 on diag,
    int n = d.length;                                 // weight if edge, INF else
    final long INF = Long.MAX_VALUE / 4;
    for (int k = 0; k < n; k++)                       // k = intermediate node — OUTERMOST!
        for (int i = 0; i < n; i++) {
            if (d[i][k] == INF) continue;             // skip: no path through k anyway
            for (int j = 0; j < n; j++)
                d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        }
}
// Loop-order mnemonic: "K must come first" — d[i][k]/d[k][j] must already allow
// intermediates {0..k-1}; putting k innermost silently computes garbage.
//
// Solves: 1334 City with Smallest Number of Reachable Neighbors (threshold count),
//         CSES Shortest Routes II, 2976 String Conversion I (26x26 char graph!),
//         1462 Course Schedule IV (boolean closure: reach[i][j] |= reach[i][k] && reach[k][j]),
//         2192 All Ancestors in DAG (or BFS from each node).
```

---

## 5. Binary search on the answer + cheap connectivity check

When the question is "what is the smallest/largest THRESHOLD such that (some yes/no
connectivity property) holds" — the property is **monotone** in the threshold, so binary
search it, and each check is a plain BFS/DFS/DSU.

```java
// LC 1631 solved the second way: can we cross using only steps with diff <= limit?
static boolean canCross(int[][] h, int limit) {
    int m = h.length, n = h[0].length;
    boolean[][] vis = new boolean[m][n];
    Deque<int[]> q = new ArrayDeque<>();
    q.offer(new int[]{0, 0}); vis[0][0] = true;
    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        int r = cur[0], c = cur[1];
        if (r == m - 1 && c == n - 1) return true;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n || vis[nr][nc]) continue;
            if (Math.abs(h[nr][nc] - h[r][c]) > limit) continue;   // edge filtered by threshold
            vis[nr][nc] = true;
            q.offer(new int[]{nr, nc});
        }
    }
    return false;
}

static int minimumEffortPathBinary(int[][] h) {
    int lo = 0, hi = 1_000_000;              // answer space, NOT node space
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canCross(h, mid)) hi = mid;      // feasible -> try smaller
        else lo = mid + 1;                   // infeasible -> need bigger
    }
    return lo;
}
// Same recipe: 778 Swim (threshold = water level t), 1970 Last Day to Cross
// (binary search the day; check top->bottom land connectivity), 2503 Grid Queries
// (sort queries instead — offline), 1102 (maximize the min: flip feasibility),
// 3613 Minimize Max Component Cost (threshold = max edge kept).
// COMPLEXITY: O((V+E) * log(range)) — often simpler to write than Dijkstra-max
// and equally accepted.
```

---

## 6. Counting shortest paths (LC 1976 Number of Ways to Arrive)

Carry a second array `ways[]` beside `dist[]`. On a strictly better relax: overwrite.
On an EQUAL relax: accumulate.

```java
static int countPaths(int n, int[][] roads) {
    final long INF = Long.MAX_VALUE / 4, MOD = 1_000_000_007L;
    List<List<int[]>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] r : roads) {
        adj.get(r[0]).add(new int[]{r[1], r[2]});
        adj.get(r[1]).add(new int[]{r[0], r[2]});
    }
    long[] dist = new long[n], ways = new long[n];
    Arrays.fill(dist, INF);
    PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
    dist[0] = 0; ways[0] = 1;
    pq.offer(new long[]{0, 0});
    while (!pq.isEmpty()) {
        long[] top = pq.poll();
        long d = top[0];
        int u = (int) top[1];
        if (d > dist[u]) continue;
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (d + w < dist[v]) {            // strictly better: path count RESETS
                dist[v] = d + w;
                ways[v] = ways[u];
                pq.offer(new long[]{dist[v], v});
            } else if (d + w == dist[v]) {    // tie: path count ACCUMULATES
                ways[v] = (ways[v] + ways[u]) % MOD;
            }
        }
    }
    return (int) ways[n - 1];
}
// Cousin: 1786 Restricted Paths — Dijkstra from node n first, then count paths where
// dist strictly decreases (DAG induced by dist ordering -> DFS + memo).
// CSES Investigation: same trick also tracks minEdges/maxEdges per node.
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
- `long` for accumulated distances (CSES always; LC sometimes).
- Undirected input: push BOTH directions when building adj.
- Parallel edges / self-loops: all templates here tolerate them — do NOT dedupe manually.
- Negative edges: Dijkstra is out; Bellman-Ford in. Negative CYCLE: only Bellman-Ford detects.
- K-stops: snapshot array in Bellman-Ford, or state-augmented Dijkstra.
- Early exit from Dijkstra only when POPPING the target (its distance is then final) —
  never when pushing.
