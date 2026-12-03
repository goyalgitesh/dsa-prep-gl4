# Toolkit 03 — Topological Sort & DAG Patterns

> Covers: Kahn's BFS topo, DFS 3-color cycle detection, uniqueness of order, layered topo
> (parallel scheduling), DP over a DAG (longest path, counting, aggregated state),
> safe states, building the graph FROM data (alien dictionary), and DAG reachability.

**Trigger phrases:** prerequisites, dependencies, build/course order, "can all be done?",
recipes from supplies, semesters, "eventually safe", compile order, alien alphabet.

---

## 1. Kahn's algorithm (BFS topo) — the default

```cpp
#include <bits/stdc++.h>
using namespace std;

// Returns a topological order, or an EMPTY vector if the graph has a cycle.
// Core loop: repeatedly remove nodes with indegree 0.
vector<int> topoSort(int n, const vector<vector<int>>& adj) {
    vector<int> indeg(n, 0);
    for (int u = 0; u < n; u++)
        for (int v : adj[u]) indeg[v]++;          // count incoming edges

    queue<int> q;
    for (int u = 0; u < n; u++)
        if (indeg[u] == 0) q.push(u);             // sources: nothing blocks them

    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0)                  // u "graduates"; unlock v when its
                q.push(v);                        // LAST prerequisite completes
    }

    // THE cycle test: nodes stuck in a cycle never reach indegree 0.
    if ((int)order.size() != n) return {};        // cycle detected
    return order;
}
// 207 Course Schedule: return order.size() == n.
// 210 Course Schedule II: return the order itself (or {}).
// 2115 Recipes: nodes = recipes+ingredients; supplies are free indegree-0 sources.
// CSES Course Schedule: same, print order.
// EDGE DIRECTION SANITY CHECK: prerequisite pair [a, b] means "b before a"
//   -> edge b -> a. Half of all topo bugs are a flipped edge. Say it out loud.
```

### 1a. Lexicographically smallest order (CSES-style, LC 269 variants)

Swap the `queue` for a `priority_queue<int, vector<int>, greater<int>>`. Same code,
O(V log V + E).

### 1b. Is the topological order UNIQUE? (LC 444 Sequence Reconstruction)

```cpp
// The order is unique  <=>  the queue NEVER holds 2+ nodes at once.
// (Two simultaneous zero-indegree nodes = a choice = two valid orders.)
bool sequenceReconstruction(vector<int>& nums, vector<vector<int>>& seqs) {
    int n = nums.size();
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    vector<bool> seen(n + 1, false);
    for (auto& s : seqs)
        for (int i = 0; i < (int)s.size(); i++) {
            if (s[i] < 1 || s[i] > n) return false;      // value outside 1..n
            seen[s[i]] = true;
            if (i) { adj[s[i-1]].push_back(s[i]); indeg[s[i]]++; }
        }
    for (int v = 1; v <= n; v++) if (!seen[v]) return false;  // some number never appears

    queue<int> q;
    for (int v = 1; v <= n; v++) if (indeg[v] == 0) q.push(v);
    int idx = 0;
    while (!q.empty()) {
        if (q.size() > 1) return false;            // ambiguity => not unique
        int u = q.front(); q.pop();
        if (nums[idx++] != u) return false;        // must match the claimed order
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return idx == n;                               // consumed everything (no cycle)
}
```

---

## 2. DFS 3-color — cycle detection + topo by finish times

```cpp
// Colors: 0 = WHITE (untouched), 1 = GRAY (on the current recursion stack),
//         2 = BLACK (completely finished).
// THE rule: an edge into a GRAY node = cycle. An edge into BLACK is fine (cross edge).
vector<int> color;
vector<int> order_;                                // reversed finish order = topo order
bool hasCycle = false;

void dfs(const vector<vector<int>>& adj, int u) {
    color[u] = 1;                                  // enter: paint GRAY
    for (int v : adj[u]) {
        if (color[v] == 1) { hasCycle = true; return; }   // back edge -> cycle
        if (color[v] == 0) dfs(adj, v);
        if (hasCycle) return;                      // propagate early exit
    }
    color[u] = 2;                                  // exit: paint BLACK
    order_.push_back(u);                           // FINISH time; reverse at the end
}

vector<int> topoDFS(int n, const vector<vector<int>>& adj) {
    color.assign(n, 0); order_.clear(); hasCycle = false;
    for (int u = 0; u < n; u++)
        if (color[u] == 0) { dfs(adj, u); if (hasCycle) return {}; }
    reverse(order_.begin(), order_.end());
    return order_;
}
// When to prefer DFS over Kahn's:
//  - you ALSO want cycle members / the cycle path (walk parent[] from the gray hit)
//  - problems phrased per-node like 802 Safe States, 1059 All Paths Lead to Destination
// CSES Round Trip II (find a directed cycle): 3-color + parent[] reconstruction.
```

### 2a. Safe states (LC 802) — memoized 3-color

```cpp
// A node is SAFE iff every path from it ends in a terminal (no cycle reachable).
// GRAY hit anywhere downstream => unsafe. Memoize with the colors themselves.
vector<int> col;   // 0 white, 1 gray, 2 black-safe, 3 black-unsafe
bool safe(const vector<vector<int>>& g, int u) {
    if (col[u] == 1) return false;                // gray: found a cycle
    if (col[u] >= 2) return col[u] == 2;          // memoized answer
    col[u] = 1;
    for (int v : g[u])
        if (!safe(g, v)) { col[u] = 3; return false; }
    col[u] = 2;
    return true;
}
vector<int> eventualSafeNodes(vector<vector<int>>& graph) {
    int n = graph.size();
    col.assign(n, 0);
    vector<int> ans;
    for (int u = 0; u < n; u++) if (safe(graph, u)) ans.push_back(u);
    return ans;
}
// Alternative: REVERSE the graph, Kahn's from terminals — nodes that get processed are safe.
// Both are O(V+E); the reverse-Kahn version avoids recursion depth issues.
```

---

## 3. Layered topo — "minimum semesters" / parallel scheduling

Process Kahn's **level by level**; each level = one semester/round, because everything in a
level has all prerequisites done.

```cpp
// LC 1136 Parallel Courses. Also: 2050 (weighted variant below), 1857 (with DP below).
int minimumSemesters(int n, vector<vector<int>>& relations) {
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (auto& r : relations) { adj[r[0]].push_back(r[1]); indeg[r[1]]++; }

    queue<int> q;
    for (int u = 1; u <= n; u++) if (indeg[u] == 0) q.push(u);

    int semesters = 0, taken = 0;
    while (!q.empty()) {
        int sz = q.size();                        // freeze one semester's courses
        semesters++;
        while (sz--) {
            int u = q.front(); q.pop();
            taken++;
            for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
        }
    }
    return taken == n ? semesters : -1;           // -1 if a cycle blocks some course
}
```

**Weighted version — LC 2050 Parallel Courses III** (course has a duration; unlimited
parallelism): `finish[v] = time[v] + max(finish[u] for u -> v)`, computed in topo order:

```cpp
int minimumTime(int n, vector<vector<int>>& relations, vector<int>& time) {
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (auto& r : relations) { adj[r[0]].push_back(r[1]); indeg[r[1]]++; }
    vector<int> finish(n + 1, 0);
    queue<int> q;
    for (int u = 1; u <= n; u++)
        if (indeg[u] == 0) { q.push(u); finish[u] = time[u - 1]; }
    int ans = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        ans = max(ans, finish[u]);
        for (int v : adj[u]) {
            // v cannot start before u finishes; keep the WORST prerequisite.
            finish[v] = max(finish[v], finish[u] + time[v - 1]);
            if (--indeg[v] == 0) q.push(v);
        }
    }
    return ans;
    // (Assumes a DAG per constraints; add the taken==n check if cycles possible.)
}
```

---

## 4. DP over a DAG — the "process in topo order" superpower

A DAG admits DP because dependencies are acyclic. Longest path (NP-hard in general!) is
LINEAR here.

```cpp
// CSES Longest Flight Route: longest path 1 -> n by #edges (or CSES Game Routes: COUNT paths).
// dp[v] = best over incoming edges; process nodes in topo order so dp[u] is final
// before any u -> v edge uses it.
pair<vector<ll>, vector<int>> longestPathDAG(int n, const vector<vector<int>>& adj, int src) {
    // 1) topo order (Kahn's)
    vector<int> indeg(n, 0);
    for (int u = 0; u < n; u++) for (int v : adj[u]) indeg[v]++;
    queue<int> q;
    for (int u = 0; u < n; u++) if (indeg[u] == 0) q.push(u);
    vector<int> topo;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        topo.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }

    // 2) DP sweep. NEG_INF marks "unreachable from src" — crucial, else phantom paths
    //    that never start at src leak into answers.
    const ll NEG = LLONG_MIN / 4;
    vector<ll> dp(n, NEG);
    vector<int> par(n, -1);                       // parent pointers for path reconstruction
    dp[src] = 0;
    for (int u : topo) {
        if (dp[u] == NEG) continue;               // skip unreachable
        for (int v : adj[u])
            if (dp[u] + 1 > dp[v]) { dp[v] = dp[u] + 1; par[v] = u; }
    }
    return {dp, par};
}
// Variants on your list:
//  - COUNT paths (CSES Game Routes): ways[v] += ways[u] (mod 1e9+7).
//  - 1857 Largest Color Value: dp[v][c] = max over u->v of dp[u][c], +1 if color[v]==c.
//    Answer = max dp; cycle (Kahn's incomplete) => -1.
//  - 2050 above is exactly this DP with weights.
//  - 329 Longest Increasing Path: implicit DAG on the grid, memoized DFS (toolkit 01 §9).
//  - 2192 All Ancestors: propagate ancestor SETS in topo order, or BFS from each node
//    (n <= 1000 makes per-node BFS fine and simpler).
```

---

## 5. Building the graph FROM data — LC 269 Alien Dictionary (the classic)

The graph isn't given: derive precedence edges from the FIRST differing character of
adjacent words.

```cpp
string alienOrder(vector<string>& words) {
    // indeg tracked only for letters that actually appear.
    unordered_map<char, unordered_set<char>> adj;   // set avoids duplicate edges
    unordered_map<char, int> indeg;
    for (const string& w : words)
        for (char c : w) indeg.emplace(c, 0);       // register every letter

    for (int i = 0; i + 1 < (int)words.size(); i++) {
        const string &a = words[i], &b = words[i+1];
        // TRAP: ["abc", "ab"] — longer word first with matching prefix = INVALID input.
        if (a.size() > b.size() && a.compare(0, b.size(), b) == 0) return "";
        for (int j = 0; j < (int)min(a.size(), b.size()); j++)
            if (a[j] != b[j]) {                     // first difference decides ONE edge
                if (!adj[a[j]].count(b[j])) {
                    adj[a[j]].insert(b[j]);
                    indeg[b[j]]++;
                }
                break;                              // ONLY the first diff carries info
            }
    }

    // Standard Kahn's over the letters.
    queue<char> q;
    for (auto& [c, d] : indeg) if (d == 0) q.push(c);
    string order;
    while (!q.empty()) {
        char c = q.front(); q.pop();
        order += c;
        for (char nxt : adj[c])
            if (--indeg[nxt] == 0) q.push(nxt);
    }
    return order.size() == indeg.size() ? order : "";   // cycle => impossible
}
// Same build-the-graph skill: 1203 Sort Items by Groups (TWO topo sorts: groups + items),
// 2392 Build Matrix With Conditions (two independent topo sorts, rows and cols),
// 3481 Apply Substitutions (dependency expansion, DFS with memo).
```

---

## 6. DAG reachability — small n, many queries (LC 1462 Course Schedule IV)

```cpp
// n <= 100: bitset closure via Floyd-Warshall-style OR, O(n^3 / 64).
vector<bool> checkIfPrerequisite(int n, vector<vector<int>>& pre, vector<vector<int>>& queries) {
    vector<bitset<100>> reach(n);
    for (auto& p : pre) reach[p[0]][p[1]] = 1;
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            if (reach[i][k]) reach[i] |= reach[k];   // i reaches k => i reaches all k reaches
    vector<bool> ans;
    for (auto& q : queries) ans.push_back(reach[q[0]][q[1]]);
    return ans;
}
// Larger n but sparse: BFS/DFS from each query source, or propagate ancestor lists in
// topo order (LC 2192).
```

---

## 7. Special topo tricks from your list

**LC 310 Minimum Height Trees — leaf peeling (topo on an UNDIRECTED tree).**
Repeatedly strip all current leaves (degree 1). The last 1 or 2 survivors are the centers.

```cpp
vector<int> findMinHeightTrees(int n, vector<vector<int>>& edges) {
    if (n == 1) return {0};                        // single node: no edges, itself the root
    vector<vector<int>> adj(n);
    vector<int> deg(n, 0);
    for (auto& e : edges) {
        adj[e[0]].push_back(e[1]); adj[e[1]].push_back(e[0]);
        deg[e[0]]++; deg[e[1]]++;
    }
    queue<int> q;
    for (int u = 0; u < n; u++) if (deg[u] == 1) q.push(u);
    int remaining = n;
    while (remaining > 2) {                        // a tree has at most 2 centers
        int sz = q.size();
        remaining -= sz;
        while (sz--) {
            int u = q.front(); q.pop();
            for (int v : adj[u])
                if (--deg[v] == 1) q.push(v);      // v became a leaf after peeling u
        }
    }
    vector<int> ans;
    while (!q.empty()) { ans.push_back(q.front()); q.pop(); }
    return ans;
}
// Same peeling idea: 2603 Collect Coins (peel coinless leaves, then peel 2 more layers),
// 2127 (peel non-cycle nodes to find cycles + tails in a functional graph).
```

**LC 1557 Minimum Vertices to Reach All Nodes:** answer = all nodes with indegree 0.
(A node with an incoming edge is reachable from elsewhere; indegree-0 nodes are not.)

**LC 1136 / 207 / 210 / 2115 / CSES Course Schedule:** direct §1/§3 templates.

**LC 1591-style multi-layer ordering — 2360 Longest Cycle:** NOT topo — functional graph
(see toolkit 06 §7); but SHORTEST/LONGEST cycle problems often decompose as
"peel the tails (topo), analyze what remains (pure cycles)".

---

## Edge-case quick list for this toolkit

- **Edge direction**: prerequisite [a,b] — decide and SAY which way the edge points.
- Cycle check = `order.size() != n` (Kahn) or gray-hit (DFS). Never skip it.
- Nodes 1-indexed in CSES / some LC — size arrays n+1.
- Isolated nodes (no edges) are still valid topo members — they enter the queue at start.
- Duplicate edges inflate indegree unless deduped — dedupe ONLY when the problem may
  repeat pairs (alien dictionary uses a set for exactly this reason).
- After topo DP, unreachable nodes hold the sentinel — filter before answering.
- Uniqueness question = "queue size ever > 1?".
