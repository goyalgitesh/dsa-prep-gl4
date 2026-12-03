# Toolkit 04 — Union-Find (DSU) & All Its Disguises

> Covers: the canonical DSU class, component counting, first-cycle-edge, offline sorted
> queries, reverse-time deletion, grid DSU (islands II, large island), weighted DSU
> (evaluate division), parity DSU (bipartite via DSU), multi-DSU (edge types), and
> union-by-key (accounts, factors, swaps).

**Trigger phrases:** merge, groups, friends circles, connected over time, redundant edge,
"queries with a limit", "last day", accounts, similar strings, common factor, swaps allowed.

**DSU vs DFS/BFS for components:** static graph, one pass → either works. Edges arriving
over time / interleaved with queries → DSU wins (DFS would recompute from scratch).

---

## 1. The canonical DSU — memorize verbatim

```cpp
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    int components;                                // maintained live — free answer for
                                                   // "how many groups" questions
    DSU(int n) : parent(n), sz(n, 1), components(n) {
        iota(parent.begin(), parent.end(), 0);     // everyone starts as their own root
    }

    // PATH COMPRESSION: point every node on the walk directly at the root.
    // Written iteratively-recursive; depth is tiny after compression kicks in.
    int find(int x) {
        if (parent[x] != x)
            parent[x] = find(parent[x]);           // compress while unwinding
        return parent[x];
    }

    // UNION BY SIZE: hang the smaller tree under the larger root.
    // Returns false if x,y were ALREADY connected (that signal IS the answer
    // to several problems below).
    bool unite(int x, int y) {
        int rx = find(x), ry = find(y);
        if (rx == ry) return false;                // already same component
        if (sz[rx] < sz[ry]) swap(rx, ry);         // rx = bigger root
        parent[ry] = rx;
        sz[rx] += sz[ry];
        components--;
        return true;
    }

    bool connected(int x, int y) { return find(x) == find(y); }
    int  size(int x)             { return sz[find(x)]; }
};
// Complexity: O(alpha(n)) amortized per op — effectively constant.
// Path compression alone or union-by-size alone is already near-constant;
// both together is belt-and-suspenders. NEVER write find without compression
// in a loop-heavy problem (952, 1697) — that's the difference between AC and TLE.
```

**Direct applications (plug straight in):**

| Problem | One-liner |
|---|---|
| 547 Provinces / 323 Components / CSES Building Roads | unite all edges → `components` (roads needed = components − 1; the roads themselves: connect any node of each root) |
| 684 Redundant Connection | first edge where `unite` returns false |
| 261 Graph Valid Tree | exactly n−1 edges AND no unite failure (or components==1) |
| 1319 Network Connected | need `components-1` cables; have `extra = edges - used`; if extra < needed → −1 |
| 990 Equality Equations | unite all `==` first, THEN check every `!=` (two passes — order matters!) |
| 721 Accounts Merge | union emails via first-email anchor; collect by root, sort |
| 839 Similar String Groups | O(n²) pair check (anagrams: similar ⇔ ≤2 mismatches), unite |
| 947 Stones Removed | key trick: unite row `r` with column `c + 10001` — answer = stones − components(that have stones) |
| 952 Common Factor | unite each number with its prime factors (factorize by smallest-prime sieve) |
| 2316 / 2492 / 2685 | component sizes / min edge in component / completeness check per component |
| 1101 Earliest Friends | sort logs by time, unite, return time when components hits 1 |
| 2948 / 1202 Swaps | unite swappable indices; within each component, sort values and reassign greedily |
| 1061 Smallest Equivalent String | DSU over 26 letters; make the SMALLEST letter the root (custom unite) |

---

## 2. Grid DSU — dynamic islands and island surgery

### 2a. LC 305 Number of Islands II (cells turn to land one by one)

```cpp
// Every addLand: new component (+1), then unite with each land neighbor
// (each SUCCESSFUL unite is -1). Running count = answer after each op.
vector<int> numIslands2(int m, int n, vector<vector<int>>& positions) {
    DSU dsu(m * n);
    dsu.components = 0;                            // start with ZERO (all water)
    vector<bool> land(m * n, false);
    vector<int> ans;
    const int dr[] = {-1,1,0,0}, dc[] = {0,0,-1,1};

    for (auto& p : positions) {
        int r = p[0], c = p[1], id = r * n + c;
        if (land[id]) { ans.push_back(dsu.components); continue; }  // duplicate op!
        land[id] = true;
        dsu.components++;                          // born as its own island
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            if (land[nr * n + nc])
                dsu.unite(id, nr * n + nc);        // merge decrements components
        }
        ans.push_back(dsu.components);
    }
    return ans;
}
```

### 2b. LC 827 Making a Large Island (flip ONE water cell)

Label islands (DSU or flood fill), then for each water cell sum the sizes of **distinct**
neighbor roots + 1:

```cpp
int largestIsland(vector<vector<int>>& grid) {
    int n = grid.size();
    DSU dsu(n * n);
    // Pass 1: unite adjacent land.
    for (int r = 0; r < n; r++)
        for (int c = 0; c < n; c++) {
            if (!grid[r][c]) continue;
            if (r + 1 < n && grid[r+1][c]) dsu.unite(r*n+c, (r+1)*n+c);
            if (c + 1 < n && grid[r][c+1]) dsu.unite(r*n+c, r*n+c+1);
        }
    int best = 0;
    for (int r = 0; r < n; r++)                    // baseline: maybe NO water exists
        for (int c = 0; c < n; c++)
            if (grid[r][c]) best = max(best, dsu.size(r*n+c));

    // Pass 2: try flipping each water cell.
    const int dr[] = {-1,1,0,0}, dc[] = {0,0,-1,1};
    for (int r = 0; r < n; r++)
        for (int c = 0; c < n; c++) {
            if (grid[r][c]) continue;
            set<int> roots;                        // DEDUPE — same island may touch twice!
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc])
                    roots.insert(dsu.find(nr * n + nc));
            }
            int total = 1;                         // the flipped cell itself
            for (int root : roots) total += dsu.sz[root];
            best = max(best, total);
        }
    return best;
}
// The dedupe-by-root set is THE trap here: without it an island touching the water
// cell from two sides is counted twice.
```

---

## 3. Offline sorted queries — "path exists with all edges < limit"

**LC 1697 Edge-Limited Paths / 3532 Path Existence / 2503 Grid Queries.** You can't afford
a search per query, but queries don't modify anything → sort BOTH edges and queries
ascending, sweep a pointer, unite as you go.

```cpp
vector<bool> distanceLimitedPathsExist(int n, vector<vector<int>>& edgeList,
                                       vector<vector<int>>& queries) {
    // Attach original index — answers must come back in input order.
    for (int i = 0; i < (int)queries.size(); i++) queries[i].push_back(i);

    sort(edgeList.begin(), edgeList.end(),         // by weight ascending
         [](auto& a, auto& b) { return a[2] < b[2]; });
    sort(queries.begin(), queries.end(),           // by limit ascending
         [](auto& a, auto& b) { return a[2] < b[2]; });

    DSU dsu(n);
    vector<bool> ans(queries.size());
    int e = 0;
    for (auto& q : queries) {
        int u = q[0], v = q[1], limit = q[2], idx = q[3];
        // Absorb every edge STRICTLY below this query's limit.
        while (e < (int)edgeList.size() && edgeList[e][2] < limit) {
            dsu.unite(edgeList[e][0], edgeList[e][1]);
            e++;
        }
        ans[idx] = dsu.connected(u, v);            // connectivity NOW = answer
    }
    return ans;
}
// Watch strict vs non-strict: 1697 wants edges < limit; other problems want <=.
// Read the statement, then pick `<` or `<=` in the while condition — nothing else changes.
// 2503 Grid Queries: same sweep, "edges" are cells sorted by value, count component size
//   containing (0,0). 3613 Minimize Max Component Cost: sweep until component constraint met.
```

---

## 4. REVERSE-time DSU — things get REMOVED

DSU can't split components. When the timeline destroys edges, **run time backwards**:
deletion forward = insertion backward.

```cpp
// LC 1970 Last Day Where You Can Still Cross (cells flood one per day).
// Backward: start fully flooded, re-surface cells from last day to first;
// FIRST moment top row connects to bottom row (backward) = last crossable day (forward).
int latestDayToCross(int row, int col, vector<vector<int>>& cells) {
    // Two virtual nodes: TOP = row*col, BOTTOM = row*col+1.
    int TOP = row * col, BOTTOM = TOP + 1;
    DSU dsu(row * col + 2);
    vector<vector<bool>> land(row, vector<bool>(col, false));
    const int dr[] = {-1,1,0,0}, dc[] = {0,0,-1,1};

    for (int day = (int)cells.size() - 1; day >= 0; day--) {   // TIME REVERSED
        int r = cells[day][0] - 1, c = cells[day][1] - 1;      // input is 1-indexed!
        land[r][c] = true;
        int id = r * col + c;
        if (r == 0)      dsu.unite(id, TOP);        // touches top border
        if (r == row-1)  dsu.unite(id, BOTTOM);     // touches bottom border
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < row && nc >= 0 && nc < col && land[nr][nc])
                dsu.unite(id, nr * col + nc);
        }
        if (dsu.connected(TOP, BOTTOM)) return day; // day `day` still crossable
    }
    return 0;
}
// VIRTUAL/SENTINEL NODES are the second lesson here: model "the whole top edge" as one
// node. Reused in 1168-style problems, 803 Bricks Falling (virtual roof), percolation.
// (1970 also solves by binary search + BFS — toolkit 02 §5. Know both.)
```

---

## 5. Weighted DSU — LC 399 Evaluate Division

Store, along with the parent pointer, the RATIO node/parent. Path compression multiplies
ratios down the chain.

```cpp
// w[x] = value(x) / value(parent[x]).  After full compression: value(x)/value(root).
// Query a/b: same root ? w[a]/w[b] : -1.
struct WeightedDSU {
    unordered_map<string,string> parent;
    unordered_map<string,double> w;

    void add(const string& x) {
        if (!parent.count(x)) { parent[x] = x; w[x] = 1.0; }
    }
    // find returns root AND fixes w[x] to be x/root via compression.
    string find(const string& x) {
        if (parent[x] == x) return x;
        string root = find(parent[x]);
        w[x] *= w[parent[x]];              // multiply ratios along the (old) chain
        parent[x] = root;                  // compress
        return root;
    }
    // declare x / y = v
    void unite(const string& x, const string& y, double v) {
        add(x); add(y);
        string rx = find(x), ry = find(y);
        if (rx == ry) return;
        // We need: value(x) = v * value(y).
        // w[rx] must satisfy: w[x] * w[rx] (x->ry chain) == v * w[y]
        parent[rx] = ry;
        w[rx] = v * w[y] / w[x];
        // Derivation: after linking, value(x)/value(ry) = w[x]*w[rx] and it must equal
        // v * (value(y)/value(ry)) = v * w[y].  Solve for w[rx].
    }
    double query(const string& x, const string& y) {
        if (!parent.count(x) || !parent.count(y)) return -1.0;
        if (find(x) != find(y)) return -1.0;
        return w[x] / w[y];                // both are now ratios to the SAME root
    }
};
// (399 also solves as DFS on a ratio-weighted graph — fine for tiny input; the DSU
// version generalizes to online streams of equations.)
```

---

## 6. Parity DSU — bipartite / "enemies" via union-find

Trick: for each node `x`, create a shadow `x + n` ("x's opposite team"). "x and y are
enemies" → `unite(x, y+n)` and `unite(y, x+n)`. Conflict if `x` ever unites with `x+n`.

```cpp
// LC 886 Possible Bipartition (also solvable by BFS 2-coloring, toolkit 06 §1).
bool possibleBipartition(int n, vector<vector<int>>& dislikes) {
    DSU dsu(2 * n + 1);                    // 1-indexed people; shadows at +n
    for (auto& d : dislikes) {
        int a = d[0], b = d[1];
        if (dsu.connected(a, b)) return false;   // enemies forced onto same team
        dsu.unite(a, b + n);               // a teams with b's opposite
        dsu.unite(b, a + n);               // b teams with a's opposite
    }
    return true;
}
// Same shadow-node encoding: 1579 uses plain DSU x2; 2492/990 plain; the shadow trick
// specifically handles XOR-style ("different group") constraints.
```

---

## 7. Multi-DSU — LC 1579 Remove Max Edges (Alice & Bob)

Two DSU instances, one per traveler. Greedy: **type-3 (shared) edges first** — they help
both; then type-1/type-2. Count used edges; answer = total − used.

```cpp
int maxNumEdgesToRemove(int n, vector<vector<int>>& edges) {
    DSU alice(n + 1), bob(n + 1);
    int used = 0;

    // Pass 1: type 3 first. An edge is USEFUL if it merges in EITHER dsu.
    for (auto& e : edges)
        if (e[0] == 3) {
            bool a = alice.unite(e[1], e[2]);
            bool b = bob.unite(e[1], e[2]);
            if (a || b) used++;            // note: unite BOTH even if one was redundant
        }
    // Pass 2: personal edges.
    for (auto& e : edges) {
        if (e[0] == 1 && alice.unite(e[1], e[2])) used++;
        if (e[0] == 2 && bob.unite(e[1], e[2])) used++;
    }
    // Both must end fully connected (components counts include unused node 0 -> expect 2).
    if (alice.components != 2 || bob.components != 2) return -1;
    return (int)edges.size() - used;
}
// Greedy justification: a type-3 edge dominates a type-1 + type-2 pair on the same
// endpoints — taking shared edges first is never worse (matroid union argument).
```

---

## 8. DSU with rollback-by-reset — LC 2092 Find All People With Secret

Meetings grouped by time; within one timestamp, unite participants; afterwards, anyone in
that batch NOT connected to person 0 must be **re-isolated** (secrets don't persist through
people who never learned them).

```cpp
vector<int> findAllPeople(int n, vector<vector<int>>& meetings, int firstPerson) {
    sort(meetings.begin(), meetings.end(),
         [](auto& a, auto& b) { return a[2] < b[2]; });      // by time
    DSU dsu(n);
    dsu.unite(0, firstPerson);                               // time 0 seed

    for (int i = 0; i < (int)meetings.size(); ) {
        int j = i, t = meetings[i][2];
        vector<int> batch;                                   // people in this time slice
        while (j < (int)meetings.size() && meetings[j][2] == t) {
            dsu.unite(meetings[j][0], meetings[j][1]);
            batch.push_back(meetings[j][0]);
            batch.push_back(meetings[j][1]);
            j++;
        }
        // ROLLBACK: whoever didn't reach person 0's component forgets the merge.
        for (int p : batch)
            if (!dsu.connected(p, 0))
                dsu.parent[p] = p;                           // re-isolate (size stays stale
                                                             // — harmless: we only need
                                                             // connectivity to 0)
        i = j;
    }
    vector<int> ans;
    for (int p = 0; p < n; p++)
        if (dsu.connected(p, 0)) ans.push_back(p);
    return ans;
}
```

---

## 9. When NOT to use DSU

- Need the actual PATH (DSU only answers "connected?") → BFS/DFS.
- Directed reachability (DSU is symmetric) → DFS/topo/SCC.
- Edge deletions ONLINE interleaved with queries (can't reverse time) → that needs
  link-cut/offline segment-tree-on-time — out of interview scope; look for the offline
  reformulation instead.
- Component structure needed level-by-level in a grid where flood fill is one pass anyway —
  DFS is simpler; DSU adds constant-factor noise.

---

## Edge-case quick list for this toolkit

- Nodes may be 1-indexed (CSES, LC people/cities): size the DSU n+1 and ignore index 0,
  and remember `components` then over-counts by exactly 1.
- Duplicate operations (305: same cell added twice) — guard before incrementing counts.
- Dedupe neighbor ROOTS with a set when summing sizes (827).
- Strings/emails as nodes → map to ids first (or hash-map DSU as in §5).
- After heavy uniting, `sz[]` is only correct AT ROOTS — always `sz[find(x)]`.
- `components` counting: initialize to the number of REAL nodes you use.
- Two-pass constraint problems (990): all equalities first, then all inequalities.
