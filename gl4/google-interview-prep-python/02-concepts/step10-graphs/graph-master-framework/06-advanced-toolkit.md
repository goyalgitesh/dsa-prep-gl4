# Toolkit 06 — Advanced Patterns (Hard Tier)

> Covers: bipartite coloring, MST (Kruskal + Prim), Tarjan bridges, SCC + 2-SAT,
> Eulerian paths (Hierholzer), bitmask BFS/DP (visit-all, Hamiltonian), functional graphs,
> bipartite matching, max-flow, and game theory on graphs.
> These close out the Hard problems on your list.

---

## 1. Bipartite check — 2-coloring by BFS

```python
from collections import deque

# LC 785 Is Graph Bipartite / 886 Possible Bipartition / CSES Building Teams.
# Color each component; an edge joining two SAME-colored nodes kills it.
def isBipartite(graph: list[list[int]]) -> bool:
    n = len(graph)
    color = [-1] * n                               # -1 = uncolored
    for s in range(n):                             # graph may be DISCONNECTED — loop!
        if color[s] != -1: continue
        q = deque([s])
        color[s] = 0
        while q:
            u = q.popleft()
            for v in graph[u]:
                if color[v] == -1:
                    color[v] = color[u] ^ 1        # opposite color
                    q.append(v)
                elif color[v] == color[u]:
                    return False                   # odd cycle => not bipartite
    return True
# Fact worth saying aloud: bipartite <=> no ODD-length cycle.
# DSU alternative (toolkit 04 §6) when edges stream in.
```

---

## 2. MST — Kruskal (default) and Prim (dense/complete graphs)

```python
# KRUSKAL: sort edges ascending, greedily keep those that merge components. O(E log E).
class DSU:                                          # minimal DSU for this file
    def __init__(self, n: int):
        self.p = list(range(n))
        self.s = [1] * n

    def find(self, x: int) -> int:
        if self.p[x] != x:
            self.p[x] = self.find(self.p[x])
        return self.p[x]

    def unite(self, a: int, b: int) -> bool:
        a = self.find(a); b = self.find(b)
        if a == b: return False
        if self.s[a] < self.s[b]: a, b = b, a
        self.p[b] = a; self.s[a] += self.s[b]
        return True

def kruskal(n: int, edges: list[tuple[int, int, int]]) -> int:   # edges: (w, u, v)
    edges.sort()                                    # by weight — tuples compare lexicographically
    dsu = DSU(n)
    cost = 0
    used = 0
    for w, u, v in edges:
        if dsu.unite(u, v):                         # edge joins two components: KEEP
            cost += w
            used += 1
            if used == n - 1: break                 # spanning tree complete
    return cost if used == n - 1 else -1            # -1: graph was disconnected
# CSES Road Reparation: direct. 1584 Min Cost Connect Points: build all O(n^2)
# Manhattan edges then Kruskal — or Prim below, which avoids materializing edges.

# PRIM O(n^2) — the right tool when the graph is COMPLETE (1584: n <= 1000 points).
def minCostConnectPoints(pts: list[list[int]]) -> int:
    n = len(pts)
    minEdge = [float('inf')] * n                    # cheapest edge from tree to node i
    inTree = [False] * n
    minEdge[0] = 0
    total = 0
    for _ in range(n):
        u = -1                                      # pick the closest non-tree node
        for v in range(n):
            if not inTree[v] and (u == -1 or minEdge[v] < minEdge[u]): u = v
        inTree[u] = True
        total += minEdge[u]
        for v in range(n):                          # relax all crossing edges from u
            if not inTree[v]:
                w = abs(pts[u][0]-pts[v][0]) + abs(pts[u][1]-pts[v][1])
                minEdge[v] = min(minEdge[v], w)
    return total
# 1489 Critical/Pseudo-critical MST edges: for each edge e —
#   critical:        MST cost WITHOUT e  >  base MST cost (or disconnects)
#   pseudo-critical: MST cost FORCING e ==  base MST cost (and not critical)
#   O(E^2 alpha) brute force over Kruskal runs is accepted.
# 3613 Minimize Max Component Cost: Kruskal-style sweep, stop when <= k components.
```

---

## 3. Tarjan bridges — LC 1192 Critical Connections

A bridge is an edge whose removal disconnects the graph. DFS with discovery times:
edge (u,v) is a bridge iff v's subtree has NO back edge above u, i.e. `low[v] > disc[u]`.

```python
# (deep graphs: raise sys.setrecursionlimit or convert to iterative DFS)
class Bridges:
    def criticalConnections(self, n: int, connections: list[list[int]]) -> list[list[int]]:
        self.adj = [[] for _ in range(n)]
        for a, b in connections:
            self.adj[a].append(b)
            self.adj[b].append(a)
        self.disc = [-1] * n                        # discovery time
        self.low = [-1] * n                         # lowest time reachable
        self.bridges = []
        self.timer = 0
        for u in range(n):
            if self.disc[u] == -1: self.dfs(u, -1)
        return self.bridges

    def dfs(self, u: int, parentEdgeFrom: int) -> None:
        self.disc[u] = self.low[u] = self.timer; self.timer += 1
        for v in self.adj[u]:
            if v == parentEdgeFrom: continue        # don't reuse the tree edge to parent
                                                    # (parallel edges? track EDGE ids instead)
            if self.disc[v] == -1:                  # tree edge
                self.dfs(v, u)
                self.low[u] = min(self.low[u], self.low[v])   # child's escape route helps u too
                if self.low[v] > self.disc[u]:      # v's subtree CANNOT climb above u
                    self.bridges.append([u, v])     # => (u,v) is the only way in: bridge
            else:
                self.low[u] = min(self.low[u], self.disc[v])  # back edge: u can escape up to disc[v]
# Articulation points: same disc/low; root is a cut vertex iff it has 2+ tree children;
# non-root u iff some child v has low[v] >= disc[u] (note >=, not >).
```

---

## 4. SCC (Kosaraju) + 2-SAT — CSES Planets & Kingdoms, Giant Pizza

```python
# KOSARAJU: 1) DFS on G, push nodes by FINISH time. 2) DFS on reversed G in reverse
# finish order — each DFS tree is one strongly connected component.
# (deep graphs: raise sys.setrecursionlimit or convert the DFS to iterative)
class SCC:
    def __init__(self, n: int):
        self.n = n
        self.comps = 0
        self.g = [[] for _ in range(n)]             # graph
        self.gr = [[] for _ in range(n)]            # reversed graph
        self.comp = [-1] * n                        # comp[v] = SCC id (in REVERSE topo order
        self.order = []                             #   of the condensation: id 0 is a "sink-most" SCC
        self.vis = [False] * n                      #   ...actually source-most; check with a sample!)

    def addEdge(self, u: int, v: int) -> None:
        self.g[u].append(v); self.gr[v].append(u)

    def dfs1(self, u: int) -> None:
        self.vis[u] = True
        for v in self.g[u]:
            if not self.vis[v]: self.dfs1(v)
        self.order.append(u)                        # postorder: finish time

    def dfs2(self, u: int, c: int) -> None:
        self.comp[u] = c
        for v in self.gr[u]:
            if self.comp[v] == -1: self.dfs2(v, c)

    def run(self) -> None:
        for u in range(self.n):
            if not self.vis[u]: self.dfs1(u)
        for i in range(self.n - 1, -1, -1):         # reverse finish order
            u = self.order[i]
            if self.comp[u] == -1:
                self.dfs2(u, self.comps); self.comps += 1
        # Property you get for free: comps are numbered in TOPOLOGICAL order of the
        # condensation DAG (comp id of u <= comp id of v for any edge u->v).
# CSES Flight Routes Check: strongly connected <=> comps == 1 (or: DFS from node 1 on G
#   and on reversed G both reach everything).
# 2360 Longest Cycle: functional graph — simpler tool below (§7).
# 1857 Largest Color Value: cycle => -1; else DAG DP (toolkit 03 §4). SCC also detects
#   the cycle, but Kahn's leftover check is lighter.

# 2-SAT on top of SCC (CSES Giant Pizza):
# Variable x -> two nodes: 2x ("x true"), 2x+1 ("x false").
# Clause (a OR b) -> implications (!a => b) and (!b => a).
# Satisfiable IFF no variable has comp[2x] == comp[2x+1].
# Assignment: x = (comp[2x] > comp[2x+1])   (later in reverse-topo = choose it).
```

---

## 5. Eulerian path — Hierholzer (LC 332, 2097, 753, CSES Mail Delivery / Teleporters / De Bruijn)

Use EVERY EDGE exactly once. Existence conditions first, then the algorithm.

| Graph | Euler CIRCUIT exists iff | Euler PATH exists iff |
|---|---|---|
| Undirected | all degrees even, one nonzero component | exactly 0 or 2 odd-degree vertices |
| Directed | in==out everywhere, one component | one node out−in=+1 (start), one in−out=+1 (end), rest equal |

```python
# LC 332 Reconstruct Itinerary — lexicographically smallest Euler path from "JFK".
def findItinerary(tickets: list[list[str]]) -> list[str]:
    # per-node list kept sorted DESCENDING so pop() yields the smallest destination
    # (lexicographic order + duplicate tickets handled; C++ used a multiset,
    #  a heapq min-heap per node works equally well).
    adj = {}
    for src, dst in tickets:
        adj.setdefault(src, []).append(dst)
    for k in adj: adj[k].sort(reverse=True)

    route = []
    # Hierholzer, iterative (recursion overflows on 300+ ticket chains):
    st = ["JFK"]
    while st:
        u = st[-1]
        dests = adj.get(u)
        if not dests:
            route.append(u)                        # dead end: RETREAT — emit u
            st.pop()                               # (post-order emission!)
        else:
            v = dests.pop()                        # smallest unused ticket; consume the EDGE (not the node)
            st.append(v)
    route.reverse()                                # emitted in reverse
    return route
# WHY post-order works: a vertex is emitted only when all its edges are exhausted,
# so cul-de-sac loops get spliced in automatically — that IS Hierholzer's insight.
#
# 2097 Valid Arrangement of Pairs: directed Euler path; start node = out-in==+1
#   (fallback: any node with an out-edge, when a circuit exists). Nodes are arbitrary
#   ints -> hash maps. Use list+pop() instead of a sorted structure (no lexicographic need).
# 753 Cracking the Safe: De Bruijn sequence = Euler CIRCUIT on graph where nodes are
#   (n-1)-length strings and edges are n-length strings. Same for CSES De Bruijn.
# CSES Mail Delivery: undirected circuit — check all degrees even FIRST, and after the
#   walk check you actually used ALL m edges (disconnected edge components = "IMPOSSIBLE").
# CSES Teleporters Path: directed path 1->n — verify the degree conditions exactly.
```

---

## 6. Bitmask BFS / DP — "visit all nodes", n ≤ 15

### 6a. Shortest walk visiting all nodes — LC 847

```python
from collections import deque

# State = (current node, set of visited nodes). Start BFS from ALL nodes at once
# (you may start anywhere). Revisits allowed — that's why it's BFS on states, not DP.
def shortestPathLength(graph: list[list[int]]) -> int:
    n = len(graph)
    if n == 1: return 0                            # trivial
    FULL = (1 << n) - 1
    q = deque()                                    # (node, mask, dist)
    vis = [[False] * (1 << n) for _ in range(n)]
    for u in range(n):                             # multi-start seeding
        q.append((u, 1 << u, 0))
        vis[u][1 << u] = True
    while q:
        u, mask, d = q.popleft()
        for v in graph[u]:
            nm = mask | (1 << v)
            if nm == FULL: return d + 1            # all visited the moment we step
            if not vis[v][nm]:
                vis[v][nm] = True
                q.append((v, nm, d + 1))
    return 0                                       # unreachable for connected input
# 864 Get All Keys: identical, mask = keys collected, grid moves (state (r,c,keyMask)).
# 3283 Kill Pawns: precompute knight-BFS distances, then minimax DP over (pawnMask, pos, turn).
```

### 6b. Hamiltonian path COUNT — CSES Hamiltonian Flights

```python
# dp[mask][v] = #paths that start at node 0, visit EXACTLY the set `mask`, and end at v.
# Transition is a PULL: to end at v, we were at some predecessor u (edge u->v) with
# v not yet visited:  dp[mask][v] += dp[mask ^ (1<<v)][u].
# O(2^n * n^2) or O(2^n * E) — n <= 20 (CSES Hamiltonian Flights).
MOD = 10**9 + 7
def hamiltonianCount(n: int, adjInto: list[list[int]]) -> int:
    # adjInto[v] = list of u such that edge u -> v exists (PREDECESSORS of v).
    # (Python ints don't overflow, but we still reduce mod 1e9+7 as the problem requires.)
    dp = [[0] * n for _ in range(1 << n)]
    dp[1][0] = 1                                    # start at node 0; only node 0 visited
    for mask in range(1, 1 << n):
        if not (mask & 1): continue                 # every valid path contains the start
        for v in range(n):
            if not (mask & (1 << v)): continue      # v must be in the visited set
            if v == 0 and mask != 1: continue       # node 0 only as the very first node
            # CSES-specific prune: destination n-1 may only appear when mask is FULL
            if v == n - 1 and mask != (1 << n) - 1: continue
            cur = dp[mask][v]
            for u in adjInto[v]:
                if mask & (1 << u):                 # u was visited before v
                    cur = (cur + dp[mask ^ (1 << v)][u]) % MOD
            dp[mask][v] = cur
    return dp[(1 << n) - 1][n - 1]
# 1494 Parallel Courses II reuses the mask idea differently: dp[mask] = min semesters to
# finish `mask`; each semester pick a SUBSET (size <= k) of currently-eligible courses:
#     s = avail
#     while s:                                      # enumerate submasks of avail
#         ...
#         s = (s - 1) & avail
# 2850-style and 943 path DPs are the same dp[mask][last] skeleton with other objectives.
```

---

## 7. Functional graphs — every node has EXACTLY ONE outgoing edge

Shape: several "rho" structures (tail chains flowing into cycles). Special tools beat
generic SCC here.

```python
# LC 2360 Longest Cycle — timestamp walking, O(n).
def longestCycle(edges: list[int]) -> int:
    n = len(edges); ans = -1
    visitTime = [-1] * n                           # global step when first seen
    clock_ = 0
    for s in range(n):
        if visitTime[s] != -1: continue
        start = clock_; u = s
        # walk until we fall off (-1) or hit ANY visited node
        while u != -1 and visitTime[u] == -1:
            visitTime[u] = clock_; clock_ += 1
            u = edges[u]
        # If we hit a node visited during THIS walk, the loop part is a cycle.
        if u != -1 and visitTime[u] >= start:
            ans = max(ans, clock_ - visitTime[u])
    return ans
# CSES Planets Cycles: same walk gives tail length + cycle length per node.
# CSES Planets Queries I: binary lifting on the successor function (up[j][v], toolkit 05 §8).
# 2127 Meeting Invitations: two answer shapes — (a) the LONGEST cycle, or (b) SUM over all
#   2-cycles of (2 + longest inbound tail on each side). Take max(a, b). Tails via
#   topo-peel (Kahn on the functional graph), cycles by walking what remains.
# 997 Town Judge / 277 Celebrity: not functional graphs but degree-counting cousins —
#   judge: indeg n-1 & outdeg 0; celebrity: two-pointer elimination + verify.
```

---

## 8. Bipartite matching — LC 1820 Max Accepted Invitations, CSES School Dance

```python
# Kuhn's algorithm (augmenting paths). O(V * E) — fine for 200x200 grids.
# match[j] = which left-node currently holds right-node j (-1 = free).
class Matching:
    def maximumInvitations(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        self.adj = [[j for j in range(n) if grid[i][j]] for i in range(m)]   # adj[left] = list of right nodes
        self.match = [-1] * n
        matched = 0
        for i in range(m):                          # one augmenting phase per left node
            self.tried = [False] * n                # reset per phase — NOT global!
            if self.augment(i): matched += 1
        return matched

    def augment(self, u: int) -> bool:              # can left-u get a partner?
        for v in self.adj[u]:
            if self.tried[v]: continue
            self.tried[v] = True                    # each right node tried once per phase
            # v is free, OR v's current partner can be re-homed elsewhere:
            if self.match[v] == -1 or self.augment(self.match[v]):
                self.match[v] = u                   # (re)assign v to u
                return True
        return False
# 765 Couples Holding Hands: NOT matching — cycle counting: swaps = n_pairs - cycles
#   (or greedy swap partner into place; both O(n)).
# Hungarian for weighted assignment is out of interview scope; say "min-cost matching".
```

---

## 9. Max-flow (Dinic's) — CSES Download Speed / Police Chase / School Dance / Distinct Routes

Recognize: "maximum simultaneous throughput", "minimum edges to cut", "edge-disjoint paths".
Max-flow == min-cut (that's the Police Chase answer).

```python
from collections import deque

# Dinic's: BFS builds level graph, DFS sends blocking flow. Fast in practice.
# (deep graphs: raise sys.setrecursionlimit; Python ints are unbounded so no long long needed)
class Dinic:
    class Edge:
        def __init__(self, to: int, cap: int, rev: int):
            self.to = to; self.cap = cap; self.rev = rev   # rev = index of reverse edge

    def __init__(self, n: int):
        self.g = [[] for _ in range(n)]
        self.level = [0] * n
        self.it = [0] * n

    def addEdge(self, u: int, v: int, cap: int) -> None:
        self.g[u].append(Dinic.Edge(v, cap, len(self.g[v])))
        self.g[v].append(Dinic.Edge(u, 0, len(self.g[u]) - 1))   # residual reverse edge, cap 0

    def bfs(self, s: int, t: int) -> bool:          # layer the residual graph
        self.level = [-1] * len(self.g)
        q = deque([s]); self.level[s] = 0
        while q:
            u = q.popleft()
            for e in self.g[u]:
                if e.cap > 0 and self.level[e.to] == -1:
                    self.level[e.to] = self.level[u] + 1
                    q.append(e.to)
        return self.level[t] != -1                  # t reachable => more flow possible

    def dfs(self, u: int, t: int, f: float) -> int: # push up to f along level-increasing edges
        if u == t: return f
        while self.it[u] < len(self.g[u]):          # it[] = dead-edge memo
            e = self.g[u][self.it[u]]
            if e.cap > 0 and self.level[e.to] == self.level[u] + 1:
                d = self.dfs(e.to, t, min(f, e.cap))
                if d > 0:
                    e.cap -= d
                    self.g[e.to][e.rev].cap += d    # give back along reverse edge
                    return d
            self.it[u] += 1
        return 0

    def maxflow(self, s: int, t: int) -> int:
        flow = 0
        while self.bfs(s, t):
            self.it = [0] * len(self.g)
            f = self.dfs(s, t, float('inf'))
            while f > 0:
                flow += f
                f = self.dfs(s, t, float('inf'))
        return flow
# CSES Download Speed: plain maxflow (capacities up to 1e9 sum — fine in Python; use 64-bit in C++/Java!).
# CSES Police Chase: min cut = maxflow with unit capacities; cut edges = edges from
#   BFS-reachable side to unreachable side in the final residual graph.
# CSES Distinct Routes: edge-disjoint paths = maxflow with all caps 1; decompose paths
#   by walking used edges. School Dance: bipartite matching AS flow (source->boys,
#   girls->sink, caps 1).
```

---

## 10. Game theory on graphs — LC 913 Cat & Mouse (retrograde analysis)

Minimax on cyclic graphs can't use plain DFS (infinite loops). Work BACKWARD from decided
terminal states; a state is decided when (a) any move wins for the mover, or (b) ALL moves
lose for the mover.

```python
from collections import deque

# State: (mouse position, cat position, whose turn). Results: 0 draw, 1 mouse, 2 cat.
# Terminals: mouse at 0 => MOUSE WINS. mouse == cat => CAT WINS.
# Retrograde BFS: seed all terminals, propagate:
#   - if a predecessor's MOVER can move into a state won by the mover -> predecessor won
#   - else decrement predecessor's remaining-moves counter; when it hits 0, all moves
#     lose for the mover -> predecessor lost
# Undecided after propagation = DRAW (cycle of mutual stalling).
#
# Skeleton (the bookkeeping IS the algorithm):
def catMouseGame(graph: list[list[int]]) -> int:
    n = len(graph)
    # result[m][c][t], degree[m][c][t]; t: 0 = mouse to move, 1 = cat to move.
    result = [[[0, 0] for _ in range(n)] for _ in range(n)]
    degree = [[[0, 0] for _ in range(n)] for _ in range(n)]
    q = deque()                                     # decided states

    for m in range(n):
        for c in range(n):
            degree[m][c][0] = len(graph[m])
            degree[m][c][1] = 0                     # cat cannot enter hole 0:
            for x in graph[c]:
                if x != 0: degree[m][c][1] += 1
    for c in range(1, n):                           # seed terminals
        for t in range(2):
            result[0][c][t] = 1; q.append((0, c, t))         # mouse reached hole
            result[c][c][t] = 2; q.append((c, c, t))         # caught

    while q:
        m, c, t = q.popleft()
        r = result[m][c][t]
        # enumerate PREDECESSOR states (previous mover moved INTO (m,c,t)):
        pt = 1 - t
        preds = []
        if pt == 0:
            for pm in graph[m]: preds.append((pm, c, 0))
        else:
            for pc in graph[c]:
                if pc != 0: preds.append((m, pc, 1))
        for pm, pc, ptt in preds:
            if result[pm][pc][ptt] != 0: continue           # already decided
            moverWins = (ptt == 0 and r == 1) or (ptt == 1 and r == 2)
            if moverWins:
                result[pm][pc][ptt] = r                     # mover takes the winning move
                q.append((pm, pc, ptt))
            else:
                degree[pm][pc][ptt] -= 1
                if degree[pm][pc][ptt] == 0:
                    result[pm][pc][ptt] = r                 # every move loses for mover
                    q.append((pm, pc, ptt))
    return result[1][2][0]                          # mouse at 1, cat at 2, mouse moves
# 1728 Cat & Mouse II: same retrograde idea + move budget in the state (or bounded-turn DP).
# CSES-style "first player wins?" on a DAG: simpler — plain DFS memo (win if ANY move
# leads to a losing state for the opponent); retrograde only needed when cycles allow draws.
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
