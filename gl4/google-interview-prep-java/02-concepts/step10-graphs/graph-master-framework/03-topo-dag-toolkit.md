# Toolkit 03 — Topological Sort & DAG Patterns

> Covers: Kahn's BFS topo, DFS 3-color cycle detection, uniqueness of order, layered topo
> (parallel scheduling), DP over a DAG (longest path, counting, aggregated state),
> safe states, building the graph FROM data (alien dictionary), and DAG reachability.

**Trigger phrases:** prerequisites, dependencies, build/course order, "can all be done?",
recipes from supplies, semesters, "eventually safe", compile order, alien alphabet.

---

## 1. Kahn's algorithm (BFS topo) — the default

```java
import java.util.*;

// Returns a topological order, or an EMPTY list if the graph has a cycle.
// Core loop: repeatedly remove nodes with indegree 0.
static List<Integer> topoSort(int n, List<List<Integer>> adj) {
    int[] indeg = new int[n];
    for (int u = 0; u < n; u++)
        for (int v : adj.get(u)) indeg[v]++;      // count incoming edges

    Deque<Integer> q = new ArrayDeque<>();
    for (int u = 0; u < n; u++)
        if (indeg[u] == 0) q.offer(u);            // sources: nothing blocks them

    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : adj.get(u))
            if (--indeg[v] == 0)                  // u "graduates"; unlock v when its
                q.offer(v);                       // LAST prerequisite completes
    }

    // THE cycle test: nodes stuck in a cycle never reach indegree 0.
    if (order.size() != n) return new ArrayList<>();   // cycle detected
    return order;
}
// 207 Course Schedule: return order.size() == n.
// 210 Course Schedule II: return the order itself (or empty).
// 2115 Recipes: nodes = recipes+ingredients; supplies are free indegree-0 sources.
// CSES Course Schedule: same, print order.
// EDGE DIRECTION SANITY CHECK: prerequisite pair [a, b] means "b before a"
//   -> edge b -> a. Half of all topo bugs are a flipped edge. Say it out loud.
```

### 1a. Lexicographically smallest order (CSES-style, LC 269 variants)

Swap the `ArrayDeque` queue for a `PriorityQueue<Integer>` (natural order = min-heap). Same code,
O(V log V + E).

### 1b. Is the topological order UNIQUE? (LC 444 Sequence Reconstruction)

```java
// The order is unique  <=>  the queue NEVER holds 2+ nodes at once.
// (Two simultaneous zero-indegree nodes = a choice = two valid orders.)
static boolean sequenceReconstruction(int[] nums, List<List<Integer>> seqs) {
    int n = nums.length;
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
    int[] indeg = new int[n + 1];
    boolean[] seen = new boolean[n + 1];
    for (List<Integer> s : seqs)
        for (int i = 0; i < s.size(); i++) {
            if (s.get(i) < 1 || s.get(i) > n) return false;      // value outside 1..n
            seen[s.get(i)] = true;
            if (i > 0) { adj.get(s.get(i - 1)).add(s.get(i)); indeg[s.get(i)]++; }
        }
    for (int v = 1; v <= n; v++) if (!seen[v]) return false;  // some number never appears

    Deque<Integer> q = new ArrayDeque<>();
    for (int v = 1; v <= n; v++) if (indeg[v] == 0) q.offer(v);
    int idx = 0;
    while (!q.isEmpty()) {
        if (q.size() > 1) return false;            // ambiguity => not unique
        int u = q.poll();
        if (nums[idx++] != u) return false;        // must match the claimed order
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return idx == n;                               // consumed everything (no cycle)
}
```

---

## 2. DFS 3-color — cycle detection + topo by finish times

```java
// Colors: 0 = WHITE (untouched), 1 = GRAY (on the current recursion stack),
//         2 = BLACK (completely finished).
// THE rule: an edge into a GRAY node = cycle. An edge into BLACK is fine (cross edge).
static int[] color;
static List<Integer> order_ = new ArrayList<>();   // reversed finish order = topo order
static boolean hasCycle = false;

static void dfs(List<List<Integer>> adj, int u) {
    color[u] = 1;                                  // enter: paint GRAY
    for (int v : adj.get(u)) {
        if (color[v] == 1) { hasCycle = true; return; }   // back edge -> cycle
        if (color[v] == 0) dfs(adj, v);
        if (hasCycle) return;                      // propagate early exit
    }
    color[u] = 2;                                  // exit: paint BLACK
    order_.add(u);                                 // FINISH time; reverse at the end
}

static List<Integer> topoDFS(int n, List<List<Integer>> adj) {
    color = new int[n]; order_.clear(); hasCycle = false;
    for (int u = 0; u < n; u++)
        if (color[u] == 0) { dfs(adj, u); if (hasCycle) return new ArrayList<>(); }
    Collections.reverse(order_);
    return order_;
}
// When to prefer DFS over Kahn's:
//  - you ALSO want cycle members / the cycle path (walk parent[] from the gray hit)
//  - problems phrased per-node like 802 Safe States, 1059 All Paths Lead to Destination
// CSES Round Trip II (find a directed cycle): 3-color + parent[] reconstruction.
```

### 2a. Safe states (LC 802) — memoized 3-color

```java
// A node is SAFE iff every path from it ends in a terminal (no cycle reachable).
// GRAY hit anywhere downstream => unsafe. Memoize with the colors themselves.
static int[] col;   // 0 white, 1 gray, 2 black-safe, 3 black-unsafe
static boolean safe(int[][] g, int u) {
    if (col[u] == 1) return false;                // gray: found a cycle
    if (col[u] >= 2) return col[u] == 2;          // memoized answer
    col[u] = 1;
    for (int v : g[u])
        if (!safe(g, v)) { col[u] = 3; return false; }
    col[u] = 2;
    return true;
}
static List<Integer> eventualSafeNodes(int[][] graph) {
    int n = graph.length;
    col = new int[n];
    List<Integer> ans = new ArrayList<>();
    for (int u = 0; u < n; u++) if (safe(graph, u)) ans.add(u);
    return ans;
}
// Alternative: REVERSE the graph, Kahn's from terminals — nodes that get processed are safe.
// Both are O(V+E); the reverse-Kahn version avoids recursion depth issues.
```

---

## 3. Layered topo — "minimum semesters" / parallel scheduling

Process Kahn's **level by level**; each level = one semester/round, because everything in a
level has all prerequisites done.

```java
// LC 1136 Parallel Courses. Also: 2050 (weighted variant below), 1857 (with DP below).
static int minimumSemesters(int n, int[][] relations) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
    int[] indeg = new int[n + 1];
    for (int[] r : relations) { adj.get(r[0]).add(r[1]); indeg[r[1]]++; }

    Deque<Integer> q = new ArrayDeque<>();
    for (int u = 1; u <= n; u++) if (indeg[u] == 0) q.offer(u);

    int semesters = 0, taken = 0;
    while (!q.isEmpty()) {
        int sz = q.size();                        // freeze one semester's courses
        semesters++;
        while (sz-- > 0) {
            int u = q.poll();
            taken++;
            for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
        }
    }
    return taken == n ? semesters : -1;           // -1 if a cycle blocks some course
}
```

**Weighted version — LC 2050 Parallel Courses III** (course has a duration; unlimited
parallelism): `finish[v] = time[v] + max(finish[u] for u -> v)`, computed in topo order:

```java
static int minimumTime(int n, int[][] relations, int[] time) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
    int[] indeg = new int[n + 1];
    for (int[] r : relations) { adj.get(r[0]).add(r[1]); indeg[r[1]]++; }
    int[] finish = new int[n + 1];
    Deque<Integer> q = new ArrayDeque<>();
    for (int u = 1; u <= n; u++)
        if (indeg[u] == 0) { q.offer(u); finish[u] = time[u - 1]; }
    int ans = 0;
    while (!q.isEmpty()) {
        int u = q.poll();
        ans = Math.max(ans, finish[u]);
        for (int v : adj.get(u)) {
            // v cannot start before u finishes; keep the WORST prerequisite.
            finish[v] = Math.max(finish[v], finish[u] + time[v - 1]);
            if (--indeg[v] == 0) q.offer(v);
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

```java
// CSES Longest Flight Route: longest path 1 -> n by #edges (or CSES Game Routes: COUNT paths).
// dp[v] = best over incoming edges; process nodes in topo order so dp[u] is final
// before any u -> v edge uses it.
// Returns {dp, par} as two arrays: long[] dp and int[] par.
static Object[] longestPathDAG(int n, List<List<Integer>> adj, int src) {
    // 1) topo order (Kahn's)
    int[] indeg = new int[n];
    for (int u = 0; u < n; u++) for (int v : adj.get(u)) indeg[v]++;
    Deque<Integer> q = new ArrayDeque<>();
    for (int u = 0; u < n; u++) if (indeg[u] == 0) q.offer(u);
    List<Integer> topo = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        topo.add(u);
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }

    // 2) DP sweep. NEG_INF marks "unreachable from src" — crucial, else phantom paths
    //    that never start at src leak into answers.
    final long NEG = Long.MIN_VALUE / 4;
    long[] dp = new long[n];
    Arrays.fill(dp, NEG);
    int[] par = new int[n];                       // parent pointers for path reconstruction
    Arrays.fill(par, -1);
    dp[src] = 0;
    for (int u : topo) {
        if (dp[u] == NEG) continue;               // skip unreachable
        for (int v : adj.get(u))
            if (dp[u] + 1 > dp[v]) { dp[v] = dp[u] + 1; par[v] = u; }
    }
    return new Object[]{dp, par};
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

```java
static String alienOrder(String[] words) {
    // indeg tracked only for letters that actually appear.
    Map<Character, Set<Character>> adj = new HashMap<>();   // set avoids duplicate edges
    Map<Character, Integer> indeg = new HashMap<>();
    for (String w : words)
        for (char c : w.toCharArray()) indeg.putIfAbsent(c, 0);   // register every letter

    for (int i = 0; i + 1 < words.length; i++) {
        String a = words[i], b = words[i + 1];
        // TRAP: ["abc", "ab"] — longer word first with matching prefix = INVALID input.
        if (a.length() > b.length() && a.startsWith(b)) return "";
        for (int j = 0; j < Math.min(a.length(), b.length()); j++)
            if (a.charAt(j) != b.charAt(j)) {       // first difference decides ONE edge
                Set<Character> out = adj.computeIfAbsent(a.charAt(j), k -> new HashSet<>());
                if (out.add(b.charAt(j))) {
                    indeg.merge(b.charAt(j), 1, Integer::sum);
                }
                break;                              // ONLY the first diff carries info
            }
    }

    // Standard Kahn's over the letters.
    Deque<Character> q = new ArrayDeque<>();
    for (Map.Entry<Character, Integer> e : indeg.entrySet()) if (e.getValue() == 0) q.offer(e.getKey());
    StringBuilder order = new StringBuilder();
    while (!q.isEmpty()) {
        char c = q.poll();
        order.append(c);
        for (char nxt : adj.getOrDefault(c, Collections.emptySet()))
            if (indeg.merge(nxt, -1, Integer::sum) == 0) q.offer(nxt);
    }
    return order.length() == indeg.size() ? order.toString() : "";   // cycle => impossible
}
// Same build-the-graph skill: 1203 Sort Items by Groups (TWO topo sorts: groups + items),
// 2392 Build Matrix With Conditions (two independent topo sorts, rows and cols),
// 3481 Apply Substitutions (dependency expansion, DFS with memo).
```

---

## 6. DAG reachability — small n, many queries (LC 1462 Course Schedule IV)

```java
// n <= 100: BitSet closure via Floyd-Warshall-style OR, O(n^3 / 64).
static List<Boolean> checkIfPrerequisite(int n, int[][] pre, int[][] queries) {
    BitSet[] reach = new BitSet[n];
    for (int i = 0; i < n; i++) reach[i] = new BitSet(n);
    for (int[] p : pre) reach[p[0]].set(p[1]);
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            if (reach[i].get(k)) reach[i].or(reach[k]);   // i reaches k => i reaches all k reaches
    List<Boolean> ans = new ArrayList<>();
    for (int[] q : queries) ans.add(reach[q[0]].get(q[1]));
    return ans;
}
// Larger n but sparse: BFS/DFS from each query source, or propagate ancestor lists in
// topo order (LC 2192).
```

---

## 7. Special topo tricks from your list

**LC 310 Minimum Height Trees — leaf peeling (topo on an UNDIRECTED tree).**
Repeatedly strip all current leaves (degree 1). The last 1 or 2 survivors are the centers.

```java
static List<Integer> findMinHeightTrees(int n, int[][] edges) {
    if (n == 1) return List.of(0);                 // single node: no edges, itself the root
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    int[] deg = new int[n];
    for (int[] e : edges) {
        adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]);
        deg[e[0]]++; deg[e[1]]++;
    }
    Deque<Integer> q = new ArrayDeque<>();
    for (int u = 0; u < n; u++) if (deg[u] == 1) q.offer(u);
    int remaining = n;
    while (remaining > 2) {                        // a tree has at most 2 centers
        int sz = q.size();
        remaining -= sz;
        while (sz-- > 0) {
            int u = q.poll();
            for (int v : adj.get(u))
                if (--deg[v] == 1) q.offer(v);     // v became a leaf after peeling u
        }
    }
    return new ArrayList<>(q);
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
