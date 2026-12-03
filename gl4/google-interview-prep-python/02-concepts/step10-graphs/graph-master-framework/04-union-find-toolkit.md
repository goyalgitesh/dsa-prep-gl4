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

```python
class DSU:
    def __init__(self, n: int):
        self.parent = list(range(n))               # everyone starts as their own root
        self.sz = [1] * n
        self.components = n                        # maintained live — free answer for
                                                   # "how many groups" questions

    # PATH COMPRESSION: point every node on the walk directly at the root.
    # Written recursively; depth is tiny after compression kicks in
    # (for adversarial inputs add sys.setrecursionlimit or use an iterative loop).
    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])   # compress while unwinding
        return self.parent[x]

    # UNION BY SIZE: hang the smaller tree under the larger root.
    # Returns False if x,y were ALREADY connected (that signal IS the answer
    # to several problems below).
    def unite(self, x: int, y: int) -> bool:
        rx, ry = self.find(x), self.find(y)
        if rx == ry: return False                  # already same component
        if self.sz[rx] < self.sz[ry]: rx, ry = ry, rx   # rx = bigger root
        self.parent[ry] = rx
        self.sz[rx] += self.sz[ry]
        self.components -= 1
        return True

    def connected(self, x: int, y: int) -> bool: return self.find(x) == self.find(y)
    def size(self, x: int) -> int:               return self.sz[self.find(x)]
# Complexity: O(alpha(n)) amortized per op — effectively constant.
# Path compression alone or union-by-size alone is already near-constant;
# both together is belt-and-suspenders. NEVER write find without compression
# in a loop-heavy problem (952, 1697) — that's the difference between AC and TLE.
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

```python
# Every addLand: new component (+1), then unite with each land neighbor
# (each SUCCESSFUL unite is -1). Running count = answer after each op.
def numIslands2(m: int, n: int, positions: list[list[int]]) -> list[int]:
    dsu = DSU(m * n)
    dsu.components = 0                             # start with ZERO (all water)
    land = [False] * (m * n)
    ans = []
    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]

    for r, c in positions:
        id_ = r * n + c
        if land[id_]:
            ans.append(dsu.components); continue   # duplicate op!
        land[id_] = True
        dsu.components += 1                        # born as its own island
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            if nr < 0 or nr >= m or nc < 0 or nc >= n: continue
            if land[nr * n + nc]:
                dsu.unite(id_, nr * n + nc)        # merge decrements components
        ans.append(dsu.components)
    return ans
```

### 2b. LC 827 Making a Large Island (flip ONE water cell)

Label islands (DSU or flood fill), then for each water cell sum the sizes of **distinct**
neighbor roots + 1:

```python
def largestIsland(grid: list[list[int]]) -> int:
    n = len(grid)
    dsu = DSU(n * n)
    # Pass 1: unite adjacent land.
    for r in range(n):
        for c in range(n):
            if not grid[r][c]: continue
            if r + 1 < n and grid[r+1][c]: dsu.unite(r*n+c, (r+1)*n+c)
            if c + 1 < n and grid[r][c+1]: dsu.unite(r*n+c, r*n+c+1)
    best = 0
    for r in range(n):                             # baseline: maybe NO water exists
        for c in range(n):
            if grid[r][c]: best = max(best, dsu.size(r*n+c))

    # Pass 2: try flipping each water cell.
    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]
    for r in range(n):
        for c in range(n):
            if grid[r][c]: continue
            roots = set()                          # DEDUPE — same island may touch twice!
            for d in range(4):
                nr, nc = r + dr[d], c + dc[d]
                if 0 <= nr < n and 0 <= nc < n and grid[nr][nc]:
                    roots.add(dsu.find(nr * n + nc))
            total = 1                              # the flipped cell itself
            for root in roots: total += dsu.sz[root]
            best = max(best, total)
    return best
# The dedupe-by-root set is THE trap here: without it an island touching the water
# cell from two sides is counted twice.
```

---

## 3. Offline sorted queries — "path exists with all edges < limit"

**LC 1697 Edge-Limited Paths / 3532 Path Existence / 2503 Grid Queries.** You can't afford
a search per query, but queries don't modify anything → sort BOTH edges and queries
ascending, sweep a pointer, unite as you go.

```python
def distanceLimitedPathsExist(n: int, edgeList: list[list[int]],
                              queries: list[list[int]]) -> list[bool]:
    # Attach original index — answers must come back in input order.
    for i in range(len(queries)): queries[i].append(i)

    edgeList.sort(key=lambda a: a[2])              # by weight ascending
    queries.sort(key=lambda a: a[2])               # by limit ascending

    dsu = DSU(n)
    ans = [False] * len(queries)
    e = 0
    for u, v, limit, idx in queries:
        # Absorb every edge STRICTLY below this query's limit.
        while e < len(edgeList) and edgeList[e][2] < limit:
            dsu.unite(edgeList[e][0], edgeList[e][1])
            e += 1
        ans[idx] = dsu.connected(u, v)             # connectivity NOW = answer
    return ans
# Watch strict vs non-strict: 1697 wants edges < limit; other problems want <=.
# Read the statement, then pick `<` or `<=` in the while condition — nothing else changes.
# 2503 Grid Queries: same sweep, "edges" are cells sorted by value, count component size
#   containing (0,0). 3613 Minimize Max Component Cost: sweep until component constraint met.
```

---

## 4. REVERSE-time DSU — things get REMOVED

DSU can't split components. When the timeline destroys edges, **run time backwards**:
deletion forward = insertion backward.

```python
# LC 1970 Last Day Where You Can Still Cross (cells flood one per day).
# Backward: start fully flooded, re-surface cells from last day to first;
# FIRST moment top row connects to bottom row (backward) = last crossable day (forward).
def latestDayToCross(row: int, col: int, cells: list[list[int]]) -> int:
    # Two virtual nodes: TOP = row*col, BOTTOM = row*col+1.
    TOP = row * col; BOTTOM = TOP + 1
    dsu = DSU(row * col + 2)
    land = [[False] * col for _ in range(row)]
    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]

    for day in range(len(cells) - 1, -1, -1):        # TIME REVERSED
        r, c = cells[day][0] - 1, cells[day][1] - 1  # input is 1-indexed!
        land[r][c] = True
        id_ = r * col + c
        if r == 0:      dsu.unite(id_, TOP)          # touches top border
        if r == row-1:  dsu.unite(id_, BOTTOM)       # touches bottom border
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            if 0 <= nr < row and 0 <= nc < col and land[nr][nc]:
                dsu.unite(id_, nr * col + nc)
        if dsu.connected(TOP, BOTTOM): return day    # day `day` still crossable
    return 0
# VIRTUAL/SENTINEL NODES are the second lesson here: model "the whole top edge" as one
# node. Reused in 1168-style problems, 803 Bricks Falling (virtual roof), percolation.
# (1970 also solves by binary search + BFS — toolkit 02 §5. Know both.)
```

---

## 5. Weighted DSU — LC 399 Evaluate Division

Store, along with the parent pointer, the RATIO node/parent. Path compression multiplies
ratios down the chain.

```python
# w[x] = value(x) / value(parent[x]).  After full compression: value(x)/value(root).
# Query a/b: same root ? w[a]/w[b] : -1.
class WeightedDSU:
    def __init__(self):
        self.parent: dict[str, str] = {}
        self.w: dict[str, float] = {}

    def add(self, x: str) -> None:
        if x not in self.parent:
            self.parent[x] = x; self.w[x] = 1.0

    # find returns root AND fixes w[x] to be x/root via compression.
    def find(self, x: str) -> str:
        if self.parent[x] == x: return x
        root = self.find(self.parent[x])
        self.w[x] *= self.w[self.parent[x]]   # multiply ratios along the (old) chain
        self.parent[x] = root                 # compress
        return root

    # declare x / y = v
    def unite(self, x: str, y: str, v: float) -> None:
        self.add(x); self.add(y)
        rx, ry = self.find(x), self.find(y)
        if rx == ry: return
        # We need: value(x) = v * value(y).
        # w[rx] must satisfy: w[x] * w[rx] (x->ry chain) == v * w[y]
        self.parent[rx] = ry
        self.w[rx] = v * self.w[y] / self.w[x]
        # Derivation: after linking, value(x)/value(ry) = w[x]*w[rx] and it must equal
        # v * (value(y)/value(ry)) = v * w[y].  Solve for w[rx].

    def query(self, x: str, y: str) -> float:
        if x not in self.parent or y not in self.parent: return -1.0
        if self.find(x) != self.find(y): return -1.0
        return self.w[x] / self.w[y]          # both are now ratios to the SAME root
# (399 also solves as DFS on a ratio-weighted graph — fine for tiny input; the DSU
# version generalizes to online streams of equations.)
```

---

## 6. Parity DSU — bipartite / "enemies" via union-find

Trick: for each node `x`, create a shadow `x + n` ("x's opposite team"). "x and y are
enemies" → `unite(x, y+n)` and `unite(y, x+n)`. Conflict if `x` ever unites with `x+n`.

```python
# LC 886 Possible Bipartition (also solvable by BFS 2-coloring, toolkit 06 §1).
def possibleBipartition(n: int, dislikes: list[list[int]]) -> bool:
    dsu = DSU(2 * n + 1)                   # 1-indexed people; shadows at +n
    for a, b in dislikes:
        if dsu.connected(a, b): return False   # enemies forced onto same team
        dsu.unite(a, b + n)                # a teams with b's opposite
        dsu.unite(b, a + n)                # b teams with a's opposite
    return True
# Same shadow-node encoding: 1579 uses plain DSU x2; 2492/990 plain; the shadow trick
# specifically handles XOR-style ("different group") constraints.
```

---

## 7. Multi-DSU — LC 1579 Remove Max Edges (Alice & Bob)

Two DSU instances, one per traveler. Greedy: **type-3 (shared) edges first** — they help
both; then type-1/type-2. Count used edges; answer = total − used.

```python
def maxNumEdgesToRemove(n: int, edges: list[list[int]]) -> int:
    alice, bob = DSU(n + 1), DSU(n + 1)
    used = 0

    # Pass 1: type 3 first. An edge is USEFUL if it merges in EITHER dsu.
    for t, u, v in edges:
        if t == 3:
            a = alice.unite(u, v)
            b = bob.unite(u, v)
            if a or b: used += 1           # note: unite BOTH even if one was redundant
    # Pass 2: personal edges.
    for t, u, v in edges:
        if t == 1 and alice.unite(u, v): used += 1
        if t == 2 and bob.unite(u, v): used += 1
    # Both must end fully connected (components counts include unused node 0 -> expect 2).
    if alice.components != 2 or bob.components != 2: return -1
    return len(edges) - used
# Greedy justification: a type-3 edge dominates a type-1 + type-2 pair on the same
# endpoints — taking shared edges first is never worse (matroid union argument).
```

---

## 8. DSU with rollback-by-reset — LC 2092 Find All People With Secret

Meetings grouped by time; within one timestamp, unite participants; afterwards, anyone in
that batch NOT connected to person 0 must be **re-isolated** (secrets don't persist through
people who never learned them).

```python
def findAllPeople(n: int, meetings: list[list[int]], firstPerson: int) -> list[int]:
    meetings.sort(key=lambda a: a[2])                        # by time
    dsu = DSU(n)
    dsu.unite(0, firstPerson)                                # time 0 seed

    i = 0
    while i < len(meetings):
        j = i; t = meetings[i][2]
        batch = []                                           # people in this time slice
        while j < len(meetings) and meetings[j][2] == t:
            dsu.unite(meetings[j][0], meetings[j][1])
            batch.append(meetings[j][0])
            batch.append(meetings[j][1])
            j += 1
        # ROLLBACK: whoever didn't reach person 0's component forgets the merge.
        for p in batch:
            if not dsu.connected(p, 0):
                dsu.parent[p] = p                            # re-isolate (size stays stale
                                                             # — harmless: we only need
                                                             # connectivity to 0)
        i = j
    return [p for p in range(n) if dsu.connected(p, 0)]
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
