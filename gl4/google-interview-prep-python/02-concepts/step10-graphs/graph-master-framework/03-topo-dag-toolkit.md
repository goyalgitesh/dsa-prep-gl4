# Toolkit 03 — Topological Sort & DAG Patterns

> Covers: Kahn's BFS topo, DFS 3-color cycle detection, uniqueness of order, layered topo
> (parallel scheduling), DP over a DAG (longest path, counting, aggregated state),
> safe states, building the graph FROM data (alien dictionary), and DAG reachability.

**Trigger phrases:** prerequisites, dependencies, build/course order, "can all be done?",
recipes from supplies, semesters, "eventually safe", compile order, alien alphabet.

---

## 1. Kahn's algorithm (BFS topo) — the default

```python
from collections import deque

# Returns a topological order, or an EMPTY list if the graph has a cycle.
# Core loop: repeatedly remove nodes with indegree 0.
def topoSort(n: int, adj: list[list[int]]) -> list[int]:
    indeg = [0] * n
    for u in range(n):
        for v in adj[u]:
            indeg[v] += 1                         # count incoming edges

    q = deque()
    for u in range(n):
        if indeg[u] == 0: q.append(u)             # sources: nothing blocks them

    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:                     # u "graduates"; unlock v when its
                q.append(v)                       # LAST prerequisite completes

    # THE cycle test: nodes stuck in a cycle never reach indegree 0.
    if len(order) != n: return []                 # cycle detected
    return order
# 207 Course Schedule: return len(order) == n.
# 210 Course Schedule II: return the order itself (or []).
# 2115 Recipes: nodes = recipes+ingredients; supplies are free indegree-0 sources.
# CSES Course Schedule: same, print order.
# EDGE DIRECTION SANITY CHECK: prerequisite pair [a, b] means "b before a"
#   -> edge b -> a. Half of all topo bugs are a flipped edge. Say it out loud.
```

### 1a. Lexicographically smallest order (CSES-style, LC 269 variants)

Swap the `deque` for a `heapq` min-heap (`heappush`/`heappop`). Same code,
O(V log V + E).

### 1b. Is the topological order UNIQUE? (LC 444 Sequence Reconstruction)

```python
from collections import deque

# The order is unique  <=>  the queue NEVER holds 2+ nodes at once.
# (Two simultaneous zero-indegree nodes = a choice = two valid orders.)
def sequenceReconstruction(nums: list[int], seqs: list[list[int]]) -> bool:
    n = len(nums)
    adj = [[] for _ in range(n + 1)]
    indeg = [0] * (n + 1)
    seen = [False] * (n + 1)
    for s in seqs:
        for i in range(len(s)):
            if s[i] < 1 or s[i] > n: return False        # value outside 1..n
            seen[s[i]] = True
            if i:
                adj[s[i-1]].append(s[i]); indeg[s[i]] += 1
    for v in range(1, n + 1):
        if not seen[v]: return False                      # some number never appears

    q = deque(v for v in range(1, n + 1) if indeg[v] == 0)
    idx = 0
    while q:
        if len(q) > 1: return False                # ambiguity => not unique
        u = q.popleft()
        if nums[idx] != u: return False            # must match the claimed order
        idx += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return idx == n                                # consumed everything (no cycle)
```

---

## 2. DFS 3-color — cycle detection + topo by finish times

```python
# Colors: 0 = WHITE (untouched), 1 = GRAY (on the current recursion stack),
#         2 = BLACK (completely finished).
# THE rule: an edge into a GRAY node = cycle. An edge into BLACK is fine (cross edge).
# (Deep graphs: raise sys.setrecursionlimit or convert to an iterative DFS.)
color = []
order_ = []                                        # reversed finish order = topo order
hasCycle = False

def dfs(adj: list[list[int]], u: int) -> None:
    global hasCycle
    color[u] = 1                                   # enter: paint GRAY
    for v in adj[u]:
        if color[v] == 1:
            hasCycle = True; return                # back edge -> cycle
        if color[v] == 0: dfs(adj, v)
        if hasCycle: return                        # propagate early exit
    color[u] = 2                                   # exit: paint BLACK
    order_.append(u)                               # FINISH time; reverse at the end

def topoDFS(n: int, adj: list[list[int]]) -> list[int]:
    global color, order_, hasCycle
    color = [0] * n; order_ = []; hasCycle = False
    for u in range(n):
        if color[u] == 0:
            dfs(adj, u)
            if hasCycle: return []
    order_.reverse()
    return order_
# When to prefer DFS over Kahn's:
#  - you ALSO want cycle members / the cycle path (walk parent[] from the gray hit)
#  - problems phrased per-node like 802 Safe States, 1059 All Paths Lead to Destination
# CSES Round Trip II (find a directed cycle): 3-color + parent[] reconstruction.
```

### 2a. Safe states (LC 802) — memoized 3-color

```python
# A node is SAFE iff every path from it ends in a terminal (no cycle reachable).
# GRAY hit anywhere downstream => unsafe. Memoize with the colors themselves.
col = []   # 0 white, 1 gray, 2 black-safe, 3 black-unsafe
def safe(g: list[list[int]], u: int) -> bool:
    if col[u] == 1: return False                  # gray: found a cycle
    if col[u] >= 2: return col[u] == 2            # memoized answer
    col[u] = 1
    for v in g[u]:
        if not safe(g, v):
            col[u] = 3; return False
    col[u] = 2
    return True

def eventualSafeNodes(graph: list[list[int]]) -> list[int]:
    global col
    n = len(graph)
    col = [0] * n
    return [u for u in range(n) if safe(graph, u)]
# Alternative: REVERSE the graph, Kahn's from terminals — nodes that get processed are safe.
# Both are O(V+E); the reverse-Kahn version avoids recursion depth issues.
```

---

## 3. Layered topo — "minimum semesters" / parallel scheduling

Process Kahn's **level by level**; each level = one semester/round, because everything in a
level has all prerequisites done.

```python
from collections import deque

# LC 1136 Parallel Courses. Also: 2050 (weighted variant below), 1857 (with DP below).
def minimumSemesters(n: int, relations: list[list[int]]) -> int:
    adj = [[] for _ in range(n + 1)]
    indeg = [0] * (n + 1)
    for a, b in relations:
        adj[a].append(b); indeg[b] += 1

    q = deque(u for u in range(1, n + 1) if indeg[u] == 0)

    semesters = 0; taken = 0
    while q:
        sz = len(q)                               # freeze one semester's courses
        semesters += 1
        for _ in range(sz):
            u = q.popleft()
            taken += 1
            for v in adj[u]:
                indeg[v] -= 1
                if indeg[v] == 0: q.append(v)
    return semesters if taken == n else -1        # -1 if a cycle blocks some course
```

**Weighted version — LC 2050 Parallel Courses III** (course has a duration; unlimited
parallelism): `finish[v] = time[v] + max(finish[u] for u -> v)`, computed in topo order:

```python
from collections import deque

def minimumTime(n: int, relations: list[list[int]], time: list[int]) -> int:
    adj = [[] for _ in range(n + 1)]
    indeg = [0] * (n + 1)
    for a, b in relations:
        adj[a].append(b); indeg[b] += 1
    finish = [0] * (n + 1)
    q = deque()
    for u in range(1, n + 1):
        if indeg[u] == 0:
            q.append(u); finish[u] = time[u - 1]
    ans = 0
    while q:
        u = q.popleft()
        ans = max(ans, finish[u])
        for v in adj[u]:
            # v cannot start before u finishes; keep the WORST prerequisite.
            finish[v] = max(finish[v], finish[u] + time[v - 1])
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return ans
    # (Assumes a DAG per constraints; add the taken==n check if cycles possible.)
```

---

## 4. DP over a DAG — the "process in topo order" superpower

A DAG admits DP because dependencies are acyclic. Longest path (NP-hard in general!) is
LINEAR here.

```python
from collections import deque

# CSES Longest Flight Route: longest path 1 -> n by #edges (or CSES Game Routes: COUNT paths).
# dp[v] = best over incoming edges; process nodes in topo order so dp[u] is final
# before any u -> v edge uses it.
def longestPathDAG(n: int, adj: list[list[int]], src: int) -> tuple[list[float], list[int]]:
    # 1) topo order (Kahn's)
    indeg = [0] * n
    for u in range(n):
        for v in adj[u]: indeg[v] += 1
    q = deque(u for u in range(n) if indeg[u] == 0)
    topo = []
    while q:
        u = q.popleft()
        topo.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)

    # 2) DP sweep. NEG marks "unreachable from src" — crucial, else phantom paths
    #    that never start at src leak into answers.
    NEG = float('-inf')
    dp = [NEG] * n
    par = [-1] * n                                # parent pointers for path reconstruction
    dp[src] = 0
    for u in topo:
        if dp[u] == NEG: continue                 # skip unreachable
        for v in adj[u]:
            if dp[u] + 1 > dp[v]:
                dp[v] = dp[u] + 1; par[v] = u
    return dp, par
# Variants on your list:
#  - COUNT paths (CSES Game Routes): ways[v] += ways[u] (mod 1e9+7).
#  - 1857 Largest Color Value: dp[v][c] = max over u->v of dp[u][c], +1 if color[v]==c.
#    Answer = max dp; cycle (Kahn's incomplete) => -1.
#  - 2050 above is exactly this DP with weights.
#  - 329 Longest Increasing Path: implicit DAG on the grid, memoized DFS (toolkit 01 §9).
#  - 2192 All Ancestors: propagate ancestor SETS in topo order, or BFS from each node
#    (n <= 1000 makes per-node BFS fine and simpler).
```

---

## 5. Building the graph FROM data — LC 269 Alien Dictionary (the classic)

The graph isn't given: derive precedence edges from the FIRST differing character of
adjacent words.

```python
from collections import deque

def alienOrder(words: list[str]) -> str:
    # indeg tracked only for letters that actually appear.
    adj = {}                                        # char -> set of chars (set avoids duplicate edges)
    indeg = {}
    for w in words:
        for c in w:
            indeg.setdefault(c, 0)                  # register every letter
            adj.setdefault(c, set())

    for i in range(len(words) - 1):
        a, b = words[i], words[i+1]
        # TRAP: ["abc", "ab"] — longer word first with matching prefix = INVALID input.
        if len(a) > len(b) and a.startswith(b): return ""
        for j in range(min(len(a), len(b))):
            if a[j] != b[j]:                        # first difference decides ONE edge
                if b[j] not in adj[a[j]]:
                    adj[a[j]].add(b[j])
                    indeg[b[j]] += 1
                break                               # ONLY the first diff carries info

    # Standard Kahn's over the letters.
    q = deque(c for c, d in indeg.items() if d == 0)
    order = []
    while q:
        c = q.popleft()
        order.append(c)
        for nxt in adj[c]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0: q.append(nxt)
    return "".join(order) if len(order) == len(indeg) else ""   # cycle => impossible
# Same build-the-graph skill: 1203 Sort Items by Groups (TWO topo sorts: groups + items),
# 2392 Build Matrix With Conditions (two independent topo sorts, rows and cols),
# 3481 Apply Substitutions (dependency expansion, DFS with memo).
```

---

## 6. DAG reachability — small n, many queries (LC 1462 Course Schedule IV)

```python
# n <= 100: bitmask closure via Floyd-Warshall-style OR, O(n^3 / 64).
# (Python ints are arbitrary-width bitsets; reach[i] is an int whose bit j means "i reaches j".)
def checkIfPrerequisite(n: int, pre: list[list[int]], queries: list[list[int]]) -> list[bool]:
    reach = [0] * n
    for a, b in pre: reach[a] |= 1 << b
    for k in range(n):
        for i in range(n):
            if (reach[i] >> k) & 1: reach[i] |= reach[k]   # i reaches k => i reaches all k reaches
    return [bool((reach[a] >> b) & 1) for a, b in queries]
# Larger n but sparse: BFS/DFS from each query source, or propagate ancestor lists in
# topo order (LC 2192).
```

---

## 7. Special topo tricks from your list

**LC 310 Minimum Height Trees — leaf peeling (topo on an UNDIRECTED tree).**
Repeatedly strip all current leaves (degree 1). The last 1 or 2 survivors are the centers.

```python
from collections import deque

def findMinHeightTrees(n: int, edges: list[list[int]]) -> list[int]:
    if n == 1: return [0]                          # single node: no edges, itself the root
    adj = [[] for _ in range(n)]
    deg = [0] * n
    for a, b in edges:
        adj[a].append(b); adj[b].append(a)
        deg[a] += 1; deg[b] += 1
    q = deque(u for u in range(n) if deg[u] == 1)
    remaining = n
    while remaining > 2:                           # a tree has at most 2 centers
        sz = len(q)
        remaining -= sz
        for _ in range(sz):
            u = q.popleft()
            for v in adj[u]:
                deg[v] -= 1
                if deg[v] == 1: q.append(v)        # v became a leaf after peeling u
    return list(q)
# Same peeling idea: 2603 Collect Coins (peel coinless leaves, then peel 2 more layers),
# 2127 (peel non-cycle nodes to find cycles + tails in a functional graph).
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
- Cycle check = `len(order) != n` (Kahn) or gray-hit (DFS). Never skip it.
- Nodes 1-indexed in CSES / some LC — size arrays n+1.
- Isolated nodes (no edges) are still valid topo members — they enter the queue at start.
- Duplicate edges inflate indegree unless deduped — dedupe ONLY when the problem may
  repeat pairs (alien dictionary uses a set for exactly this reason).
- After topo DP, unreachable nodes hold the sentinel — filter before answering.
- Uniqueness question = "queue size ever > 1?".
