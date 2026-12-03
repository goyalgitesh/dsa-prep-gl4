# Toolkit 06 — Advanced Patterns (Hard Tier)

> Covers: bipartite coloring, MST (Kruskal + Prim), Tarjan bridges, SCC + 2-SAT,
> Eulerian paths (Hierholzer), bitmask BFS/DP (visit-all, Hamiltonian), functional graphs,
> bipartite matching, max-flow, and game theory on graphs.
> These close out the Hard problems on your list.

---

## 1. Bipartite check — 2-coloring by BFS

```cpp
#include <bits/stdc++.h>
using namespace std;

// LC 785 Is Graph Bipartite / 886 Possible Bipartition / CSES Building Teams.
// Color each component; an edge joining two SAME-colored nodes kills it.
bool isBipartite(vector<vector<int>>& graph) {
    int n = graph.size();
    vector<int> color(n, -1);                      // -1 = uncolored
    for (int s = 0; s < n; s++) {                  // graph may be DISCONNECTED — loop!
        if (color[s] != -1) continue;
        queue<int> q;
        color[s] = 0;
        q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : graph[u]) {
                if (color[v] == -1) {
                    color[v] = color[u] ^ 1;       // opposite color
                    q.push(v);
                } else if (color[v] == color[u]) {
                    return false;                  // odd cycle => not bipartite
                }
            }
        }
    }
    return true;
}
// Fact worth saying aloud: bipartite <=> no ODD-length cycle.
// DSU alternative (toolkit 04 §6) when edges stream in.
```

---

## 2. MST — Kruskal (default) and Prim (dense/complete graphs)

```cpp
// KRUSKAL: sort edges ascending, greedily keep those that merge components. O(E log E).
struct DSU {                                        // minimal DSU for this file
    vector<int> p, s;
    DSU(int n) : p(n), s(n, 1) { iota(p.begin(), p.end(), 0); }
    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (s[a] < s[b]) swap(a, b);
        p[b] = a; s[a] += s[b];
        return true;
    }
};

long long kruskal(int n, vector<array<int,3>>& edges) {   // edges: {w, u, v}
    sort(edges.begin(), edges.end());               // by weight — array<> compares lexicographically
    DSU dsu(n);
    long long cost = 0;
    int used = 0;
    for (auto& [w, u, v] : edges)
        if (dsu.unite(u, v)) {                      // edge joins two components: KEEP
            cost += w;
            if (++used == n - 1) break;             // spanning tree complete
        }
    return used == n - 1 ? cost : -1;               // -1: graph was disconnected
}
// CSES Road Reparation: direct. 1584 Min Cost Connect Points: build all O(n^2)
// Manhattan edges then Kruskal — or Prim below, which avoids materializing edges.

// PRIM O(n^2) — the right tool when the graph is COMPLETE (1584: n <= 1000 points).
int minCostConnectPoints(vector<vector<int>>& pts) {
    int n = pts.size();
    vector<int> minEdge(n, INT_MAX);                // cheapest edge from tree to node i
    vector<bool> inTree(n, false);
    minEdge[0] = 0;
    int total = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;                                 // pick the closest non-tree node
        for (int v = 0; v < n; v++)
            if (!inTree[v] && (u == -1 || minEdge[v] < minEdge[u])) u = v;
        inTree[u] = true;
        total += minEdge[u];
        for (int v = 0; v < n; v++)                 // relax all crossing edges from u
            if (!inTree[v]) {
                int w = abs(pts[u][0]-pts[v][0]) + abs(pts[u][1]-pts[v][1]);
                minEdge[v] = min(minEdge[v], w);
            }
    }
    return total;
}
// 1489 Critical/Pseudo-critical MST edges: for each edge e —
//   critical:        MST cost WITHOUT e  >  base MST cost (or disconnects)
//   pseudo-critical: MST cost FORCING e ==  base MST cost (and not critical)
//   O(E^2 alpha) brute force over Kruskal runs is accepted.
// 3613 Minimize Max Component Cost: Kruskal-style sweep, stop when <= k components.
```

---

## 3. Tarjan bridges — LC 1192 Critical Connections

A bridge is an edge whose removal disconnects the graph. DFS with discovery times:
edge (u,v) is a bridge iff v's subtree has NO back edge above u, i.e. `low[v] > disc[u]`.

```cpp
class Bridges {
    vector<vector<int>> adj;
    vector<int> disc, low;                          // discovery time; lowest time reachable
    vector<vector<int>> bridges;
    int timer = 0;

    void dfs(int u, int parentEdgeFrom) {
        disc[u] = low[u] = timer++;
        for (int v : adj[u]) {
            if (v == parentEdgeFrom) continue;      // don't reuse the tree edge to parent
                                                    // (parallel edges? track EDGE ids instead)
            if (disc[v] == -1) {                    // tree edge
                dfs(v, u);
                low[u] = min(low[u], low[v]);       // child's escape route helps u too
                if (low[v] > disc[u])               // v's subtree CANNOT climb above u
                    bridges.push_back({u, v});      // => (u,v) is the only way in: bridge
            } else {
                low[u] = min(low[u], disc[v]);      // back edge: u can escape up to disc[v]
            }
        }
    }
public:
    vector<vector<int>> criticalConnections(int n, vector<vector<int>>& connections) {
        adj.assign(n, {});
        for (auto& c : connections) {
            adj[c[0]].push_back(c[1]);
            adj[c[1]].push_back(c[0]);
        }
        disc.assign(n, -1); low.assign(n, -1);
        for (int u = 0; u < n; u++)
            if (disc[u] == -1) dfs(u, -1);
        return bridges;
    }
};
// Articulation points: same disc/low; root is a cut vertex iff it has 2+ tree children;
// non-root u iff some child v has low[v] >= disc[u] (note >=, not >).
```

---

## 4. SCC (Kosaraju) + 2-SAT — CSES Planets & Kingdoms, Giant Pizza

```cpp
// KOSARAJU: 1) DFS on G, push nodes by FINISH time. 2) DFS on reversed G in reverse
// finish order — each DFS tree is one strongly connected component.
struct SCC {
    int n, comps = 0;
    vector<vector<int>> g, gr;                      // graph and reversed graph
    vector<int> comp, order;                        // comp[v] = SCC id (in REVERSE topo order
    vector<bool> vis;                               //   of the condensation: id 0 is a "sink-most" SCC
                                                    //   ...actually source-most; check with a sample!)
    SCC(int n) : n(n), g(n), gr(n), comp(n, -1), vis(n, false) {}
    void addEdge(int u, int v) { g[u].push_back(v); gr[v].push_back(u); }

    void dfs1(int u) {
        vis[u] = true;
        for (int v : g[u]) if (!vis[v]) dfs1(v);
        order.push_back(u);                         // postorder: finish time
    }
    void dfs2(int u, int c) {
        comp[u] = c;
        for (int v : gr[u]) if (comp[v] == -1) dfs2(v, c);
    }
    void run() {
        for (int u = 0; u < n; u++) if (!vis[u]) dfs1(u);
        for (int i = n - 1; i >= 0; i--) {          // reverse finish order
            int u = order[i];
            if (comp[u] == -1) dfs2(u, comps++);
        }
        // Property you get for free: comps are numbered in TOPOLOGICAL order of the
        // condensation DAG (comp id of u <= comp id of v for any edge u->v).
    }
};
// CSES Flight Routes Check: strongly connected <=> comps == 1 (or: DFS from node 1 on G
//   and on reversed G both reach everything).
// 2360 Longest Cycle: functional graph — simpler tool below (§7).
// 1857 Largest Color Value: cycle => -1; else DAG DP (toolkit 03 §4). SCC also detects
//   the cycle, but Kahn's leftover check is lighter.

// 2-SAT on top of SCC (CSES Giant Pizza):
// Variable x -> two nodes: 2x ("x true"), 2x+1 ("x false").
// Clause (a OR b) -> implications (!a => b) and (!b => a).
// Satisfiable IFF no variable has comp[2x] == comp[2x+1].
// Assignment: x = (comp[2x] > comp[2x+1])   (later in reverse-topo = choose it).
```

---

## 5. Eulerian path — Hierholzer (LC 332, 2097, 753, CSES Mail Delivery / Teleporters / De Bruijn)

Use EVERY EDGE exactly once. Existence conditions first, then the algorithm.

| Graph | Euler CIRCUIT exists iff | Euler PATH exists iff |
|---|---|---|
| Undirected | all degrees even, one nonzero component | exactly 0 or 2 odd-degree vertices |
| Directed | in==out everywhere, one component | one node out−in=+1 (start), one in−out=+1 (end), rest equal |

```cpp
// LC 332 Reconstruct Itinerary — lexicographically smallest Euler path from "JFK".
vector<string> findItinerary(vector<vector<string>>& tickets) {
    // multiset per node = lexicographic order + duplicate tickets handled.
    unordered_map<string, multiset<string>> adj;
    for (auto& t : tickets) adj[t[0]].insert(t[1]);

    vector<string> route;
    // Hierholzer, iterative (recursion overflows on 300+ ticket chains):
    stack<string> st;
    st.push("JFK");
    while (!st.empty()) {
        string u = st.top();
        auto& dests = adj[u];
        if (dests.empty()) {
            route.push_back(u);                    // dead end: RETREAT — emit u
            st.pop();                              // (post-order emission!)
        } else {
            string v = *dests.begin();             // smallest unused ticket
            dests.erase(dests.begin());            // consume the EDGE (not the node)
            st.push(v);
        }
    }
    reverse(route.begin(), route.end());           // emitted in reverse
    return route;
}
// WHY post-order works: a vertex is emitted only when all its edges are exhausted,
// so cul-de-sac loops get spliced in automatically — that IS Hierholzer's insight.
//
// 2097 Valid Arrangement of Pairs: directed Euler path; start node = out-in==+1
//   (fallback: any node with an out-edge, when a circuit exists). Nodes are arbitrary
//   ints -> hash maps. Use vector+index instead of multiset (no lexicographic need).
// 753 Cracking the Safe: De Bruijn sequence = Euler CIRCUIT on graph where nodes are
//   (n-1)-length strings and edges are n-length strings. Same for CSES De Bruijn.
// CSES Mail Delivery: undirected circuit — check all degrees even FIRST, and after the
//   walk check you actually used ALL m edges (disconnected edge components = "IMPOSSIBLE").
// CSES Teleporters Path: directed path 1->n — verify the degree conditions exactly.
```

---

## 6. Bitmask BFS / DP — "visit all nodes", n ≤ 15

### 6a. Shortest walk visiting all nodes — LC 847

```cpp
// State = (current node, set of visited nodes). Start BFS from ALL nodes at once
// (you may start anywhere). Revisits allowed — that's why it's BFS on states, not DP.
int shortestPathLength(vector<vector<int>>& graph) {
    int n = graph.size();
    if (n == 1) return 0;                          // trivial
    int FULL = (1 << n) - 1;
    queue<tuple<int,int,int>> q;                   // (node, mask, dist)
    vector<vector<bool>> vis(n, vector<bool>(1 << n, false));
    for (int u = 0; u < n; u++) {                  // multi-start seeding
        q.push({u, 1 << u, 0});
        vis[u][1 << u] = true;
    }
    while (!q.empty()) {
        auto [u, mask, d] = q.front(); q.pop();
        for (int v : graph[u]) {
            int nm = mask | (1 << v);
            if (nm == FULL) return d + 1;          // all visited the moment we step
            if (!vis[v][nm]) {
                vis[v][nm] = true;
                q.push({v, nm, d + 1});
            }
        }
    }
    return 0;                                      // unreachable for connected input
}
// 864 Get All Keys: identical, mask = keys collected, grid moves (state (r,c,keyMask)).
// 3283 Kill Pawns: precompute knight-BFS distances, then minimax DP over (pawnMask, pos, turn).
```

### 6b. Hamiltonian path COUNT — CSES Hamiltonian Flights

```cpp
// dp[mask][v] = #paths that start at node 0, visit EXACTLY the set `mask`, and end at v.
// Transition is a PULL: to end at v, we were at some predecessor u (edge u->v) with
// v not yet visited:  dp[mask][v] += dp[mask ^ (1<<v)][u].
// O(2^n * n^2) or O(2^n * E) — n <= 20 (CSES Hamiltonian Flights).
const long long MOD = 1e9 + 7;
long long hamiltonianCount(int n, const vector<vector<int>>& adjInto) {
    // adjInto[v] = list of u such that edge u -> v exists (PREDECESSORS of v).
    vector<vector<long long>> dp(1 << n, vector<long long>(n, 0));
    dp[1][0] = 1;                                   // start at node 0; only node 0 visited
    for (int mask = 1; mask < (1 << n); mask++) {
        if (!(mask & 1)) continue;                  // every valid path contains the start
        for (int v = 0; v < n; v++) {
            if (!(mask & (1 << v))) continue;       // v must be in the visited set
            if (v == 0 && mask != 1) continue;      // node 0 only as the very first node
            // CSES-specific prune: destination n-1 may only appear when mask is FULL
            if (v == n - 1 && mask != (1 << n) - 1) continue;
            long long& cur = dp[mask][v];
            for (int u : adjInto[v])
                if (mask & (1 << u))                // u was visited before v
                    cur = (cur + dp[mask ^ (1 << v)][u]) % MOD;
        }
    }
    return dp[(1 << n) - 1][n - 1];
}
// 1494 Parallel Courses II reuses the mask idea differently: dp[mask] = min semesters to
// finish `mask`; each semester pick a SUBSET (size <= k) of currently-eligible courses:
//     for (int s = avail; s; s = (s - 1) & avail)   // enumerate submasks of avail
// 2850-style and 943 path DPs are the same dp[mask][last] skeleton with other objectives.
```

---

## 7. Functional graphs — every node has EXACTLY ONE outgoing edge

Shape: several "rho" structures (tail chains flowing into cycles). Special tools beat
generic SCC here.

```cpp
// LC 2360 Longest Cycle — timestamp walking, O(n).
int longestCycle(vector<int>& edges) {
    int n = edges.size(), ans = -1;
    vector<int> visitTime(n, -1);                  // global step when first seen
    int clock_ = 0;
    for (int s = 0; s < n; s++) {
        if (visitTime[s] != -1) continue;
        int start = clock_, u = s;
        // walk until we fall off (-1) or hit ANY visited node
        while (u != -1 && visitTime[u] == -1) {
            visitTime[u] = clock_++;
            u = edges[u];
        }
        // If we hit a node visited during THIS walk, the loop part is a cycle.
        if (u != -1 && visitTime[u] >= start)
            ans = max(ans, clock_ - visitTime[u]);
    }
    return ans;
}
// CSES Planets Cycles: same walk gives tail length + cycle length per node.
// CSES Planets Queries I: binary lifting on the successor function (up[j][v], toolkit 05 §8).
// 2127 Meeting Invitations: two answer shapes — (a) the LONGEST cycle, or (b) SUM over all
//   2-cycles of (2 + longest inbound tail on each side). Take max(a, b). Tails via
//   topo-peel (Kahn on the functional graph), cycles by walking what remains.
// 997 Town Judge / 277 Celebrity: not functional graphs but degree-counting cousins —
//   judge: indeg n-1 & outdeg 0; celebrity: two-pointer elimination + verify.
```

---

## 8. Bipartite matching — LC 1820 Max Accepted Invitations, CSES School Dance

```cpp
// Kuhn's algorithm (augmenting paths). O(V * E) — fine for 200x200 grids.
// match[j] = which left-node currently holds right-node j (-1 = free).
class Matching {
    vector<vector<int>> adj;                        // adj[left] = list of right nodes
    vector<int> match;
    vector<bool> tried;

    bool augment(int u) {                           // can left-u get a partner?
        for (int v : adj[u]) {
            if (tried[v]) continue;
            tried[v] = true;                        // each right node tried once per phase
            // v is free, OR v's current partner can be re-homed elsewhere:
            if (match[v] == -1 || augment(match[v])) {
                match[v] = u;                       // (re)assign v to u
                return true;
            }
        }
        return false;
    }
public:
    int maximumInvitations(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        adj.assign(m, {});
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (grid[i][j]) adj[i].push_back(j);
        match.assign(n, -1);
        int matched = 0;
        for (int i = 0; i < m; i++) {               // one augmenting phase per left node
            tried.assign(n, false);                 // reset per phase — NOT global!
            if (augment(i)) matched++;
        }
        return matched;
    }
};
// 765 Couples Holding Hands: NOT matching — cycle counting: swaps = n_pairs - cycles
//   (or greedy swap partner into place; both O(n)).
// Hungarian for weighted assignment is out of interview scope; say "min-cost matching".
```

---

## 9. Max-flow (Dinic's) — CSES Download Speed / Police Chase / School Dance / Distinct Routes

Recognize: "maximum simultaneous throughput", "minimum edges to cut", "edge-disjoint paths".
Max-flow == min-cut (that's the Police Chase answer).

```cpp
// Dinic's: BFS builds level graph, DFS sends blocking flow. Fast in practice.
struct Dinic {
    struct Edge { int to; long long cap; int rev; };   // rev = index of reverse edge
    vector<vector<Edge>> g;
    vector<int> level, it;
    Dinic(int n) : g(n), level(n), it(n) {}

    void addEdge(int u, int v, long long cap) {
        g[u].push_back({v, cap, (int)g[v].size()});
        g[v].push_back({u, 0,   (int)g[u].size() - 1});  // residual reverse edge, cap 0
    }
    bool bfs(int s, int t) {                        // layer the residual graph
        fill(level.begin(), level.end(), -1);
        queue<int> q; level[s] = 0; q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (auto& e : g[u])
                if (e.cap > 0 && level[e.to] == -1) {
                    level[e.to] = level[u] + 1;
                    q.push(e.to);
                }
        }
        return level[t] != -1;                      // t reachable => more flow possible
    }
    long long dfs(int u, int t, long long f) {      // push up to f along level-increasing edges
        if (u == t) return f;
        for (int& i = it[u]; i < (int)g[u].size(); i++) {   // it[] = dead-edge memo
            Edge& e = g[u][i];
            if (e.cap > 0 && level[e.to] == level[u] + 1) {
                long long d = dfs(e.to, t, min(f, e.cap));
                if (d > 0) {
                    e.cap -= d;
                    g[e.to][e.rev].cap += d;        // give back along reverse edge
                    return d;
                }
            }
        }
        return 0;
    }
    long long maxflow(int s, int t) {
        long long flow = 0, f;
        while (bfs(s, t)) {
            fill(it.begin(), it.end(), 0);
            while ((f = dfs(s, t, LLONG_MAX)) > 0) flow += f;
        }
        return flow;
    }
};
// CSES Download Speed: plain maxflow (long long — capacities up to 1e9 sum!).
// CSES Police Chase: min cut = maxflow with unit capacities; cut edges = edges from
//   BFS-reachable side to unreachable side in the final residual graph.
// CSES Distinct Routes: edge-disjoint paths = maxflow with all caps 1; decompose paths
//   by walking used edges. School Dance: bipartite matching AS flow (source->boys,
//   girls->sink, caps 1).
```

---

## 10. Game theory on graphs — LC 913 Cat & Mouse (retrograde analysis)

Minimax on cyclic graphs can't use plain DFS (infinite loops). Work BACKWARD from decided
terminal states; a state is decided when (a) any move wins for the mover, or (b) ALL moves
lose for the mover.

```cpp
// State: (mouse position, cat position, whose turn). Results: 0 draw, 1 mouse, 2 cat.
// Terminals: mouse at 0 => MOUSE WINS. mouse == cat => CAT WINS.
// Retrograde BFS: seed all terminals, propagate:
//   - if a predecessor's MOVER can move into a state won by the mover -> predecessor won
//   - else decrement predecessor's remaining-moves counter; when it hits 0, all moves
//     lose for the mover -> predecessor lost
// Undecided after propagation = DRAW (cycle of mutual stalling).
//
// Skeleton (the bookkeeping IS the algorithm):
int catMouseGame(vector<vector<int>>& graph) {
    int n = graph.size();
    // result[m][c][t], degree[m][c][t]; t: 0 = mouse to move, 1 = cat to move.
    vector result(n, vector(n, array<int,2>{0, 0}));
    vector degree(n, vector(n, array<int,2>{0, 0}));
    queue<tuple<int,int,int>> q;                    // decided states

    for (int m = 0; m < n; m++)
        for (int c = 0; c < n; c++) {
            degree[m][c][0] = graph[m].size();
            degree[m][c][1] = 0;                    // cat cannot enter hole 0:
            for (int x : graph[c]) if (x != 0) degree[m][c][1]++;
        }
    for (int c = 1; c < n; c++)                     // seed terminals
        for (int t = 0; t < 2; t++) {
            result[0][c][t] = 1; q.push({0, c, t});         // mouse reached hole
            result[c][c][t] = 2; q.push({c, c, t});         // caught
        }

    while (!q.empty()) {
        auto [m, c, t] = q.front(); q.pop();
        int r = result[m][c][t];
        // enumerate PREDECESSOR states (previous mover moved INTO (m,c,t)):
        int pt = 1 - t;
        vector<tuple<int,int,int>> preds;
        if (pt == 0) { for (int pm : graph[m]) preds.push_back({pm, c, 0}); }
        else         { for (int pc : graph[c]) if (pc != 0) preds.push_back({m, pc, 1}); }
        for (auto [pm, pc, ptt] : preds) {
            if (result[pm][pc][ptt] != 0) continue;         // already decided
            bool moverWins = (ptt == 0 && r == 1) || (ptt == 1 && r == 2);
            if (moverWins) {
                result[pm][pc][ptt] = r;                    // mover takes the winning move
                q.push({pm, pc, ptt});
            } else if (--degree[pm][pc][ptt] == 0) {
                result[pm][pc][ptt] = r;                    // every move loses for mover
                q.push({pm, pc, ptt});
            }
        }
    }
    return result[1][2][0];                         // mouse at 1, cat at 2, mouse moves
}
// 1728 Cat & Mouse II: same retrograde idea + move budget in the state (or bounded-turn DP).
// CSES-style "first player wins?" on a DAG: simpler — plain DFS memo (win if ANY move
// leads to a losing state for the opponent); retrograde only needed when cycles allow draws.
```

---

## Recognition cheats for this file

| Signal | Section |
|---|---|
| "two groups", odd cycles | §1 bipartite |
| "connect everything cheaply" | §2 MST |
| "critical connection", "single point of failure" | §3 bridges |
| "mutually reachable", implications, pizza toppings | §4 SCC / 2-SAT |
| "use every ticket/edge once", "arrange pairs end-to-start", "shortest string containing all codes" | §5 Euler |
| "visit every node", n ≤ 15–20 | §6 bitmask |
| "each node points to exactly one other" | §7 functional |
| "pair up left with right", invitations | §8 matching |
| "max throughput / min cut / disjoint routes" | §9 flow |
| "two players move alternately on a graph, draw possible" | §10 retrograde |
