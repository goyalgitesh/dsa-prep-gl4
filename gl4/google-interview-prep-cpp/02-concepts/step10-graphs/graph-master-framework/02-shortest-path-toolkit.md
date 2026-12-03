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

```cpp
#include <bits/stdc++.h>
using namespace std;
using ll = long long;
using pli = pair<ll,int>;                     // (distance, node) — distance FIRST for the heap

// Single-source shortest paths, edge weights >= 0. O((V+E) log V).
vector<ll> dijkstra(int n, const vector<vector<pair<int,int>>>& adj, int src) {
    const ll INF = LLONG_MAX / 4;             // /4 leaves headroom: INF + weight won't overflow
    vector<ll> dist(n, INF);
    priority_queue<pli, vector<pli>, greater<pli>> pq;   // MIN-heap (default is max!)

    dist[src] = 0;
    pq.push({0, src});

    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;            // LAZY DELETION: stale entry, skip.
                                              // This line replaces decrease-key. Without it
                                              // you reprocess nodes -> O(E^2) blowups (CSES
                                              // Download-Speed-sized graphs TLE without it).
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {      // relaxation
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});        // push duplicates freely; lazy-delete later
            }
        }
    }
    return dist;
}
// Solves: 743 Network Delay (answer = max over dist[], -1 if any INF),
//         CSES Shortest Routes I. Weights can exceed int range summed -> ll everywhere.
```

**Non-negotiable invariants:**
1. Min-heap via `greater<>` — the #1 silent bug is forgetting this.
2. `if (d > dist[u]) continue;` — the lazy-deletion guard.
3. `long long` distances when `n * maxWeight` can pass 2^31 (CSES: 1e5 nodes × 1e9 weights).
4. Dijkstra is FORBIDDEN with negative edges — a popped node's distance must be final.

---

## 2. Dijkstra mutations — same skeleton, different "distance algebra"

The template generalizes: replace (`+`, `min`, `0`, `INF`) with another monoid. Three
mutations cover five problems on your list.

### 2a. Maximize PRODUCT of probabilities (LC 1514)

```cpp
// dist[] holds the BEST (largest) probability; use a MAX-heap; relax with *.
double maxProbability(int n, vector<vector<int>>& edges, vector<double>& p, int st, int en) {
    vector<vector<pair<int,double>>> adj(n);
    for (int i = 0; i < (int)edges.size(); i++) {
        adj[edges[i][0]].push_back({edges[i][1], p[i]});
        adj[edges[i][1]].push_back({edges[i][0], p[i]});   // undirected!
    }
    vector<double> best(n, 0.0);
    priority_queue<pair<double,int>> pq;                    // MAX-heap this time
    best[st] = 1.0;
    pq.push({1.0, st});
    while (!pq.empty()) {
        auto [pr, u] = pq.top(); pq.pop();
        if (pr < best[u]) continue;                         // lazy deletion, flipped
        if (u == en) return pr;                             // early exit valid: max is final
        for (auto [v, w] : adj[u])
            if (pr * w > best[v]) {
                best[v] = pr * w;
                pq.push({best[v], v});
            }
    }
    return 0.0;
}
```

### 2b. Minimize the MAXIMUM edge on the path — "Dijkstra-max" (LC 1631, 778, 1102 flip)

```cpp
// dist[v] = smallest possible "worst step" over all paths to v.
// Relaxation: candidate = max(dist[u], w)  — the path's bottleneck so far.
// Works because max(),min() form a valid path algebra (monotone, like +/min).
int minimumEffortPath(vector<vector<int>>& h) {
    int m = h.size(), n = h[0].size();
    vector<vector<int>> eff(m, vector<int>(n, INT_MAX));
    priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
    eff[0][0] = 0;
    pq.push({0, 0, 0});                        // (effort, r, c)
    const int dr[] = {-1,1,0,0}, dc[] = {0,0,-1,1};
    while (!pq.empty()) {
        auto [e, r, c] = pq.top(); pq.pop();
        if (e > eff[r][c]) continue;
        if (r == m-1 && c == n-1) return e;    // 1x1 grid: returns 0 immediately. Correct.
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            int ne = max(e, abs(h[nr][nc] - h[r][c]));   // bottleneck relaxation
            if (ne < eff[nr][nc]) { eff[nr][nc] = ne; pq.push({ne, nr, nc}); }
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

```cpp
// LC 1293 Shortest Path with Obstacle Elimination: state = (r, c, k eliminations left).
// BFS works here because steps cost 1; shown as BFS but the state idea is the point.
int shortestPath(vector<vector<int>>& grid, int k) {
    int m = grid.size(), n = grid[0].size();
    if (k >= m + n - 2) return m + n - 2;            // enough k to walk straight (prune!)
    // best[r][c] = MOST eliminations remaining when we stood here before.
    // If we return with <= that many, this visit is dominated -> skip.
    vector<vector<int>> best(m, vector<int>(n, -1));
    queue<tuple<int,int,int>> q;                     // (r, c, k left)
    q.push({0, 0, k});
    best[0][0] = k;
    int steps = 0;
    const int dr[] = {-1,1,0,0}, dc[] = {0,0,-1,1};
    while (!q.empty()) {
        int sz = q.size();
        while (sz--) {
            auto [r, c, kk] = q.front(); q.pop();
            if (r == m-1 && c == n-1) return steps;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                int nk = kk - grid[nr][nc];          // pay 1 elimination on obstacle
                if (nk <= best[nr][nc]) continue;    // dominated state
                best[nr][nc] = nk;
                q.push({nr, nc, nk});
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

```cpp
// You may not ENTER cell v before grid[v]. If you arrive early you bounce back and
// forth (each bounce = 2 time units), so the parity of the wait matters.
int minimumTime(vector<vector<int>>& grid) {
    if (grid[0][1] > 1 && grid[1][0] > 1) return -1;   // stuck at start forever
    int m = grid.size(), n = grid[0].size();
    vector<vector<int>> dist(m, vector<int>(n, INT_MAX));
    priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
    dist[0][0] = 0;
    pq.push({0, 0, 0});
    const int dr[] = {-1,1,0,0}, dc[] = {0,0,-1,1};
    while (!pq.empty()) {
        auto [t, r, c] = pq.top(); pq.pop();
        if (t > dist[r][c]) continue;
        if (r == m-1 && c == n-1) return t;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            int nt = t + 1;                                     // ideal arrival
            if (nt < grid[nr][nc]) {                            // must wait
                int wait = grid[nr][nc] - nt;                   // bounce in place
                nt = grid[nr][nc] + (wait % 2);                 // fix parity (+1 if odd)
            }
            if (nt < dist[nr][nc]) { dist[nr][nc] = nt; pq.push({nt, nr, nc}); }
        }
    }
    return -1;
}
```

---

## 3. Bellman-Ford — negative edges, and the "at most K edges" superpower

```cpp
// Classic: O(V*E). Detects negative cycles (CSES Cycle Finding, High Score).
// dist after V-1 rounds is final UNLESS a negative cycle is reachable.
vector<ll> bellmanFord(int n, vector<array<int,3>>& edges, int src, bool& negCycle) {
    const ll INF = LLONG_MAX / 4;
    vector<ll> dist(n, INF);
    dist[src] = 0;
    for (int round = 0; round < n - 1; round++) {
        bool changed = false;
        for (auto& [u, v, w] : edges)
            if (dist[u] < INF && dist[u] + w < dist[v]) {   // dist[u] < INF guard is REQUIRED
                dist[v] = dist[u] + w;                       // (else INF + w "relaxes" garbage)
                changed = true;
            }
        if (!changed) break;                                 // early stop optimization
    }
    negCycle = false;                                        // one more round: any change =>
    for (auto& [u, v, w] : edges)                            // negative cycle reachable
        if (dist[u] < INF && dist[u] + w < dist[v]) negCycle = true;
    return dist;
}
```

**K-stops variant — LC 787 Cheapest Flights Within K Stops.** Run exactly `K+1` rounds
(K stops = K+1 edges) and relax from a **frozen snapshot** so one round can't chain
multiple edges:

```cpp
int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int K) {
    const int INF = INT_MAX / 2;
    vector<int> dist(n, INF);
    dist[src] = 0;
    for (int round = 0; round <= K; round++) {        // K stops => K+1 edges allowed
        vector<int> snap = dist;                      // relax AGAINST last round's values;
        for (auto& f : flights) {                     // without the snapshot, a path could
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

```cpp
// O(V^3), V <= ~400. Also computes REACHABILITY closure (use bool + OR-AND).
void floydWarshall(vector<vector<ll>>& d) {          // d[i][j] pre-filled: 0 on diag,
    int n = d.size();                                 // weight if edge, INF else
    for (int k = 0; k < n; k++)                       // k = intermediate node — OUTERMOST!
        for (int i = 0; i < n; i++) {
            if (d[i][k] == LLONG_MAX/4) continue;     // skip: no path through k anyway
            for (int j = 0; j < n; j++)
                d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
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

```cpp
// LC 1631 solved the second way: can we cross using only steps with diff <= limit?
bool canCross(vector<vector<int>>& h, int limit) {
    int m = h.size(), n = h[0].size();
    vector<vector<bool>> vis(m, vector<bool>(n, false));
    queue<pair<int,int>> q;
    q.push({0,0}); vis[0][0] = true;
    const int dr[] = {-1,1,0,0}, dc[] = {0,0,-1,1};
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        if (r == m-1 && c == n-1) return true;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n || vis[nr][nc]) continue;
            if (abs(h[nr][nc] - h[r][c]) > limit) continue;   // edge filtered by threshold
            vis[nr][nc] = true;
            q.push({nr, nc});
        }
    }
    return false;
}

int minimumEffortPath(vector<vector<int>>& h) {
    int lo = 0, hi = 1e6;                    // answer space, NOT node space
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

```cpp
int countPaths(int n, vector<vector<int>>& roads) {
    const ll INF = LLONG_MAX / 4, MOD = 1e9 + 7;
    vector<vector<pair<int,int>>> adj(n);
    for (auto& r : roads) {
        adj[r[0]].push_back({r[1], r[2]});
        adj[r[1]].push_back({r[0], r[2]});
    }
    vector<ll> dist(n, INF), ways(n, 0);
    priority_queue<pli, vector<pli>, greater<pli>> pq;
    dist[0] = 0; ways[0] = 1;
    pq.push({0, 0});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) {            // strictly better: path count RESETS
                dist[v] = d + w;
                ways[v] = ways[u];
                pq.push({dist[v], v});
            } else if (d + w == dist[v]) {    // tie: path count ACCUMULATES
                ways[v] = (ways[v] + ways[u]) % MOD;
            }
        }
    }
    return (int)ways[n-1];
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
- `long long` for accumulated distances (CSES always; LC sometimes).
- Undirected input: push BOTH directions when building adj.
- Parallel edges / self-loops: all templates here tolerate them — do NOT dedupe manually.
- Negative edges: Dijkstra is out; Bellman-Ford in. Negative CYCLE: only Bellman-Ford detects.
- K-stops: snapshot array in Bellman-Ford, or state-augmented Dijkstra.
- Early exit from Dijkstra only when POPPING the target (its distance is then final) —
  never when pushing.
