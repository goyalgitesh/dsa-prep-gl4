# Toolkit 01 — Traversal (BFS / DFS / Grid / Implicit Graphs)

> Covers: plain BFS, grid BFS, multi-source BFS, BFS by layers (simulation), DFS flood fill,
> border-complement trick, implicit-state BFS, bidirectional BFS, 0-1 BFS, and grid DFS with
> memoization. These templates solve ~60% of your list.

**Golden rules for every template here:**
1. Mark visited **when pushing** to the queue, never when popping.
2. For grids: bounds-check BEFORE reading `grid[nr][nc]`.
3. Disconnected inputs: wrap the traversal in a loop over all start nodes.

---

## 1. Canonical BFS (adjacency list) — shortest path in unweighted graph

```python
from collections import deque

# Returns dist[] where dist[v] = fewest edges from `start` to v, or -1 if unreachable.
# Works because BFS explores nodes in non-decreasing distance order:
# every node at distance d is dequeued before any node at distance d+1.
def bfs(n: int, adj: list[list[int]], start: int) -> list[int]:
    dist = [-1] * n                   # -1 doubles as "not visited"
    q = deque()

    dist[start] = 0                   # CRITICAL: mark the start BEFORE the loop
    q.append(start)

    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == -1:         # not seen yet
                dist[v] = dist[u] + 1 # mark AT PUSH TIME — guarantees each node
                q.append(v)           # enters the queue at most once
    return dist
# Solves: 1971 Path Exists, 133 Clone Graph (traversal part), 841 Keys and Rooms,
#         CSES Message Route (store parent[] to reconstruct the path).
```

**Path reconstruction add-on** (CSES Message Route):

```python
# Keep parent[v] = node we came from. After BFS, walk back from target to start.
def reconstruct(target: int, parent: list[int]) -> list[int]:
    path = []
    v = target
    while v != -1:
        path.append(v)
        v = parent[v]
    path.reverse()                    # we built it backwards
    return path                       # parent[start] must be -1
```

---

## 2. Grid BFS — the single most reused template in your list

```python
from collections import deque

# Shortest path from (sr,sc) in a grid where every step costs 1.
# V = m*n cells, E <= 4*m*n edges  =>  O(m*n) time, O(m*n) space.
def gridBFS(grid: list[list[int]], sr: int, sc: int, tr: int, tc: int) -> int:
    m, n = len(grid), len(grid[0])

    # Direction arrays: 4-directional. For 8-directional (LC 1091) add diagonals.
    dr = [-1, 1, 0, 0]
    dc = [0, 0, -1, 1]

    # Edge case FIRST: is the start itself blocked / already the target?
    if grid[sr][sc] == 1: return -1             # blocked start (LC 1091 trap)
    if sr == tr and sc == tc: return 0          # start == target (common miss)

    dist = [[-1] * n for _ in range(m)]
    q = deque()
    dist[sr][sc] = 0
    q.append((sr, sc))

    while q:
        r, c = q.popleft()
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            # ORDER MATTERS: bounds check first, then blocked check, then visited check.
            if nr < 0 or nr >= m or nc < 0 or nc >= n: continue  # off-grid
            if grid[nr][nc] == 1: continue                       # wall/blocked
            if dist[nr][nc] != -1: continue                      # already visited
            dist[nr][nc] = dist[r][c] + 1
            if nr == tr and nc == tc: return dist[nr][nc]        # early exit OK in BFS
            q.append((nr, nc))
    return -1   # target unreachable
# Solves: 1091 Shortest Path in Binary Matrix (8-dir), 1926 Nearest Exit,
#         909 Snakes and Ladders (board -> 1D), CSES Labyrinth (+ parent for path).
```

**Micro-tricks:**
- Encode a cell as one int: `id = r * n + c` (useful for DSU / hash sets).
- Instead of a `dist` matrix you can overwrite the grid itself (saves memory, destroys input).
- Knight moves (1197, 2596): same template, 8 knight offsets instead of 4.

---

## 3. Multi-source BFS — "distance to NEAREST source" in one pass

The idea: put **all sources in the queue at distance 0** before starting. The BFS wave then
expands from all of them simultaneously; the first wave to reach a cell is provably the
nearest source.

```python
from collections import deque

# LC 542 (01 Matrix), 286 (Walls and Gates), 994 (Rotting Oranges),
# 1162 (As Far From Land As Possible), 317 (Shortest Distance from Buildings).
def multiSourceBFS(grid: list[list[int]]) -> list[list[int]]:
    m, n = len(grid), len(grid[0])
    dist = [[-1] * n for _ in range(m)]
    q = deque()

    # Seed: EVERY source starts at distance 0.
    for r in range(m):
        for c in range(n):
            if grid[r][c] == 0:          # "0" = source here; adapt per problem
                dist[r][c] = 0
                q.append((r, c))

    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]
    while q:
        r, c = q.popleft()
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            if nr < 0 or nr >= m or nc < 0 or nc >= n or dist[nr][nc] != -1: continue
            dist[nr][nc] = dist[r][c] + 1
            q.append((nr, nc))
    return dist
```

**Layer-counting variant** (when the answer is "how many MINUTES/rounds", LC 994, 2385):

```python
# Process the queue LEVEL BY LEVEL; each level = one unit of time.
minutes = 0
while q:
    sz = len(q)                        # freeze current layer size
    spread = False
    for _ in range(sz):                # consume exactly one layer
        r, c = q.popleft()
        # ... push fresh neighbors, set spread = True when something new infected
    if spread: minutes += 1            # count a minute only if something happened
# LC 994 trap: after BFS, scan for any still-fresh orange -> return -1.
```

**Race variant** (LC 2258 Escape the Spreading Fire, 1970): first BFS the hazard
(fire/water) to get `hazardTime[r][c]`, then BFS/binary-search the person, only stepping on
cells where `personTime < hazardTime` (mind the strict vs non-strict comparison at the
destination — LC 2258 allows arriving at the same time ONLY at the safehouse).

---

## 4. DFS flood fill — components, areas, labeling

```python
# Count islands / measure area. Recursion is fine up to ~1e4-1e5 cells;
# for bigger grids or skewed shapes use the iterative stack version below.
# (Python's default recursion limit is 1000: call sys.setrecursionlimit(...) or go iterative.)
def numIslands(grid: list[list[int]]) -> int:
    m, n = len(grid), len(grid[0])

    def dfsArea(r: int, c: int) -> int:
        # Combined guard: out of bounds OR water OR already visited (we sink visited land).
        if r < 0 or r >= m or c < 0 or c >= n or grid[r][c] != 1: return 0
        grid[r][c] = 0   # MARK BEFORE RECURSING — sinking the cell prevents infinite loops
        return (1 + dfsArea(r+1, c) + dfsArea(r-1, c)
                  + dfsArea(r, c+1) + dfsArea(r, c-1))

    count = 0
    for r in range(m):
        for c in range(n):
            if grid[r][c] == 1:        # every unvisited land cell starts a NEW island
                count += 1
                dfsArea(r, c)
    return count
# Solves: 200 Islands, 695 Max Area, 1254 Closed Islands, 1020 Enclaves,
#         463 Perimeter, 733 Flood Fill, 419 Battleships, 1905 Count Sub Islands,
#         2658 Max Fish, 3619 Islands Divisible by K, CSES Counting Rooms.
```

**Iterative version (stack) — immune to stack overflow:**

```python
def areaIterative(grid: list[list[int]], sr: int, sc: int) -> int:
    m, n, area = len(grid), len(grid[0]), 0
    st = []
    grid[sr][sc] = 0                   # mark at PUSH, same rule as BFS
    st.append((sr, sc))
    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]
    while st:
        r, c = st.pop()
        area += 1
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == 1:
                grid[nr][nc] = 0       # mark here, not after popping
                st.append((nr, nc))
    return area
```

**Island shape canonicalization** (LC 694 Distinct Islands): record the DFS *move string*
(`"D...U"` with a backtrack marker) or cell offsets relative to the island's first cell;
identical strings = identical shapes. For LC 711 (rotations/reflections) generate all 8
transforms of the offset set, normalize each (sort + subtract min), keep the lexicographically
smallest as the canonical form.

---

## 5. The BORDER-COMPLEMENT trick (surrounded / enclosed / escape)

When asked "which cells CANNOT reach the border" — don't check each cell. Instead flood fill
**from the border inward** and take the complement.

```python
# LC 130 Surrounded Regions: capture all 'O' NOT connected to a border 'O'.
def solve(board: list[list[str]]) -> None:
    m, n = len(board), len(board[0])

    # 1) DFS from every border 'O', re-mark survivors as 'S' (safe).
    def dfs(r: int, c: int) -> None:
        if r < 0 or r >= m or c < 0 or c >= n or board[r][c] != 'O': return
        board[r][c] = 'S'
        dfs(r+1, c); dfs(r-1, c); dfs(r, c+1); dfs(r, c-1)
    for r in range(m):
        dfs(r, 0); dfs(r, n-1)
    for c in range(n):
        dfs(0, c); dfs(m-1, c)

    # 2) Everything still 'O' is captured; 'S' reverts to 'O'.
    for row in board:
        for j, ch in enumerate(row):
            row[j] = 'O' if ch == 'S' else ('X' if ch == 'O' else ch)
# Same idea: 1254 Closed Islands (drown border-touching land first, then count),
#            1020 Enclaves (flood from border, count leftovers),
#            417 Pacific Atlantic (flood from EACH ocean, intersect the two reach-sets).
```

---

## 6. Implicit-graph BFS — states you generate on the fly

The node is a *state* (string, tuple, bitmask); neighbors are generated by applying moves.
Use a `set` of hashable states (tuples/strings) or a `dict` as the visited set.

```python
from collections import deque

# LC 127 Word Ladder: nodes = words, edge = differ by one letter.
# Neighbor generation: try all 26 letters at each position => O(L*26) per word,
# total O(N * L^2 * 26) with string hashing. Far better than comparing all pairs.
def ladderLength(beginWord: str, endWord: str, wordList: list[str]) -> int:
    dictionary = set(wordList)
    if endWord not in dictionary: return 0       # target must be in dictionary

    q = deque([beginWord])
    dictionary.discard(beginWord)                # removing from dict == marking visited
    steps = 1                                    # ladder length counts WORDS, not edges

    while q:
        sz = len(q)
        for _ in range(sz):                      # layer processing
            w = q.popleft()
            if w == endWord: return steps
            for pos in range(len(w)):
                orig = w[pos]
                for ch in 'abcdefghijklmnopqrstuvwxyz':
                    if ch == orig: continue
                    nw = w[:pos] + ch + w[pos+1:]    # strings are immutable: build a new one
                    if nw in dictionary:
                        dictionary.remove(nw)        # mark visited AT PUSH
                        q.append(nw)
        steps += 1
    return 0
# Same skeleton: 752 Open the Lock (8 neighbors: each wheel +-1, watch deadends;
#                start might BE a deadend), 433 Genetic Mutation, 773 Sliding Puzzle
#                (board serialized as string), 365 Water Jug (states (a,b), 6 moves),
#                854 K-Similar (only fix the FIRST mismatched position -> prune),
#                1345 Jump Game IV (value-teleport edges: CLEAR the value bucket
#                after first use or it's O(n^2)).
```

**The bucket-clearing trick (LC 1345, 815, 2059):** when many nodes share "teleport" edges
through a common key (same value / same bus route), store `key -> list of nodes`. After
expanding a key once, **clear the list**. Every node is still visited once, and you avoid
re-scanning the same bucket from every member.

---

## 7. Bidirectional BFS — when both endpoints are known

Search from both ends; expand the SMALLER frontier each round. Meeting in the middle cuts
`b^d` to `2 * b^(d/2)` — often a 100x speedup on word-ladder-like problems.

```python
# Drop-in replacement for two-endpoint shortest path (LC 127, 433, 752).
def bidirBFS(src: str, dst: str, dictionary: set[str]) -> int:
    if dst not in dictionary: return 0
    qs, qt, visited = {src}, {dst}, {src, dst}
    steps = 1

    while qs and qt:
        if len(qs) > len(qt): qs, qt = qt, qs      # ALWAYS expand the smaller side
        nxt = set()
        for w in qs:
            for pos in range(len(w)):
                for ch in 'abcdefghijklmnopqrstuvwxyz':
                    nw = w[:pos] + ch + w[pos+1:]
                    if nw in qt: return steps + 1    # frontiers touched!
                    if nw in dictionary and nw not in visited:
                        visited.add(nw)
                        nxt.add(nw)
        qs = nxt
        steps += 1
    return 0
```

---

## 8. 0-1 BFS — edge weights are only 0 or 1

A deque replaces the priority queue: relax a 0-edge → `push_front` (same layer);
relax a 1-edge → `append` (next layer). O(V+E), no log factor.

```python
from collections import deque

# LC 1368 Min Cost to Make Valid Path (follow arrow = 0, change arrow = 1)
# LC 2290 Minimum Obstacle Removal (empty = 0, obstacle = 1)
# LC 3286 Safe Walk (health variant), CSES-style 0/1 grids.
def zeroOneBFS(grid: list[list[int]]) -> int:   # grid[r][c] = 1 means obstacle costs 1
    m, n = len(grid), len(grid[0])
    dist = [[float('inf')] * n for _ in range(m)]
    dq = deque()

    dist[0][0] = 0                     # note: if grid[0][0] itself costs, add it here
    dq.appendleft((0, 0))

    dr, dc = [-1, 1, 0, 0], [0, 0, -1, 1]
    while dq:
        r, c = dq.popleft()
        for d in range(4):
            nr, nc = r + dr[d], c + dc[d]
            if nr < 0 or nr >= m or nc < 0 or nc >= n: continue
            w = grid[nr][nc]           # cost of ENTERING the neighbor (0 or 1)
            if dist[r][c] + w < dist[nr][nc]:   # standard relaxation
                dist[nr][nc] = dist[r][c] + w
                if w == 0: dq.appendleft((nr, nc))  # free move: stays in current wave
                else:      dq.append((nr, nc))      # costly move: next wave
    return dist[m-1][n-1]
# WHY IT WORKS: the deque always holds distances from at most two consecutive values,
# in sorted order — exactly the invariant Dijkstra's heap maintains, for free.
```

---

## 9. Grid DFS + memoization — "longest path" in a DAG-shaped grid

When moves are strictly monotonic (e.g., only into larger values), the grid is a DAG →
no visited[] needed, memoize instead.

```python
from functools import cache

# LC 329 Longest Increasing Path in a Matrix — O(m*n), each cell computed once.
def longestIncreasingPath(g: list[list[int]]) -> int:
    m, n = len(g), len(g[0])

    @cache   # memo[(r, c)] = longest increasing path STARTING at (r,c)
    def dfs(r: int, c: int) -> int:
        best = 1                                  # path of just this cell
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            # Strict increase guarantees acyclicity -> memoization is safe.
            if 0 <= nr < m and 0 <= nc < n and g[nr][nc] > g[r][c]:
                best = max(best, 1 + dfs(nr, nc))
        return best

    return max(dfs(r, c) for r in range(m) for c in range(n))
# If moves are NOT monotonic, you cannot memoize like this (cycles!) — that's when
# you need BFS/Dijkstra or DFS with a visited set per path (exponential; only for tiny n,
# e.g. LC 2065 Maximum Path Quality: n<=1000 but time budget bounds the DFS depth).
```

---

## 10. Cycle detection in a GRID (LC 1559)

Undirected-graph rule adapted to grids: during DFS, meeting a **visited cell that is not the
cell you just came from** = cycle.

```python
def containsCycle(grid: list[list[str]]) -> bool:
    m, n = len(grid), len(grid[0])
    vis = [[False] * n for _ in range(m)]
    # (pr, pc) = the parent cell we arrived from; forbid stepping straight back.
    def dfs(r: int, c: int, pr: int, pc: int, ch: str) -> bool:
        vis[r][c] = True
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if nr < 0 or nr >= m or nc < 0 or nc >= n: continue
            if grid[nr][nc] != ch: continue            # must stay on same letter
            if nr == pr and nc == pc: continue         # don't go straight back
            if vis[nr][nc]: return True                # revisit != parent => cycle
            if dfs(nr, nc, r, c, ch): return True
        return False
    for r in range(m):
        for c in range(n):
            if not vis[r][c] and dfs(r, c, -1, -1, grid[r][c]): return True
    return False
```

---

## 11. DFS backtracking on a grid — Word Search family

Traversal ≠ backtracking: Word Search needs a **per-path** visited that you UNDO, because a
cell may appear in a different path.

```python
# LC 79 Word Search. O(m*n * 3^L): 3 branches after the first step (can't go back).
def exist(board: list[list[str]], word: str) -> bool:
    m, n = len(board), len(board[0])
    def dfs(r: int, c: int, i: int) -> bool:
        if i == len(word): return True                      # matched everything
        if r < 0 or r >= m or c < 0 or c >= n: return False
        if board[r][c] != word[i]: return False             # includes '#' visited

        keep = board[r][c]
        board[r][c] = '#'                     # mark: in the CURRENT path
        found = (dfs(r+1, c, i+1) or dfs(r-1, c, i+1) or
                 dfs(r, c+1, i+1) or dfs(r, c-1, i+1))
        board[r][c] = keep                    # UNDO — the essence of backtracking
        return found
    for r in range(m):
        for c in range(n):
            if dfs(r, c, 0): return True
    return False
```

---

## When each template applies — quick recall

| Signal | Template |
|---|---|
| shortest steps, one source | §1 / §2 plain BFS |
| nearest-of-many, spreading process | §3 multi-source BFS |
| answer in "rounds"/"minutes" | §3 layer-counting |
| count/measure regions | §4 flood fill |
| "cannot reach border" | §5 border complement |
| nodes are words/configs/tuples | §6 implicit BFS |
| both start and end known, big branching | §7 bidirectional |
| costs only 0 or 1 | §8 0-1 BFS |
| longest path but moves monotonic | §9 DFS + memo |
| cycle in grid | §10 |
| find a specific PATH with reuse forbidden per-path | §11 backtracking |
