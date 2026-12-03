# Graphs - Advanced Algorithms

## Bipartite Check (LC 785)

```python
from collections import deque


class Solution:
    def isBipartite(self, graph: list[list[int]]) -> bool:
        n = len(graph)
        color = [-1] * n
        for i in range(n):
            if color[i] != -1:
                continue
            q = deque([i])
            color[i] = 0
            while q:
                u = q.popleft()
                for v in graph[u]:
                    if color[v] == -1:
                        color[v] = 1 - color[u]
                        q.append(v)
                    elif color[v] == color[u]:
                        return False
        return True
```

---

## Minimum Spanning Tree - Kruskal's

```python
def kruskal(n: int, edges: list[tuple[int, int, int]]) -> int:
    edges.sort()  # sort by weight (edges are (w, u, v) tuples)
    uf = UnionFind(n)
    mst_weight = edge_count = 0
    for w, u, v in edges:
        if uf.unite(u, v):
            mst_weight += w
            edge_count += 1
            if edge_count == n - 1:
                break
    return mst_weight if edge_count == n - 1 else -1
```

## Problem: Min Cost to Connect All Points (LC 1584)

```python
class Solution:
    def minCostConnectPoints(self, points: list[list[int]]) -> int:
        n = len(points)
        edges = []
        for i in range(n):
            for j in range(i + 1, n):
                dist = abs(points[i][0] - points[j][0]) + abs(points[i][1] - points[j][1])
                edges.append((dist, i, j))
        edges.sort()
        uf = UnionFind(n)
        cost = 0
        for w, u, v in edges:
            if uf.unite(u, v):
                cost += w
        return cost
```

---

## Minimum Spanning Tree - Prim's

```python
import heapq


def prims(n: int, adj: list[list[tuple[int, int]]]) -> int:
    in_mst = [False] * n
    pq = [(0, 0)]  # (weight, node)
    mst_weight = edges = 0

    while pq and edges < n:
        w, u = heapq.heappop(pq)
        if in_mst[u]:
            continue
        in_mst[u] = True
        mst_weight += w
        edges += 1
        for v, wt in adj[u]:
            if not in_mst[v]:
                heapq.heappush(pq, (wt, v))
    return mst_weight
```

---

## Cycle Detection

### Undirected Graph (Union-Find)
```python
def has_cycle(n: int, edges: list[list[int]]) -> bool:
    uf = UnionFind(n)
    for a, b in edges:
        if not uf.unite(a, b):
            return True
    return False
```

### Directed Graph (DFS Coloring)
```python
# color: 0=unvisited, 1=in-progress, 2=done
def has_cycle_dfs(adj: list[list[int]], u: int, color: list[int]) -> bool:
    color[u] = 1
    for v in adj[u]:
        if color[v] == 1:
            return True  # back edge = cycle
        if color[v] == 0 and has_cycle_dfs(adj, v, color):
            return True
    color[u] = 2
    return False
```

---

## Strongly Connected Components (Kosaraju's)

```python
def kosaraju(n: int, adj: list[list[int]]) -> None:
    # Step 1: DFS on original graph, record finish order
    visited = [False] * n
    order = []
    for i in range(n):
        if not visited[i]:
            dfs1(adj, i, visited, order)

    # Step 2: Build reverse graph
    radj = [[] for _ in range(n)]
    for u in range(n):
        for v in adj[u]:
            radj[v].append(u)

    # Step 3: DFS on reverse graph in reverse finish order
    visited = [False] * n
    scc_count = 0
    for i in range(n - 1, -1, -1):
        u = order[i]
        if not visited[u]:
            dfs2(radj, u, visited)
            scc_count += 1
```

---

## Articulation Points and Bridges (Tarjan's)

```python
def find_bridges(n: int, adj: list[list[int]]) -> list[tuple[int, int]]:
    # sys.setrecursionlimit(...) may be needed for deep graphs
    disc = [-1] * n
    low = [0] * n
    timer = 0
    bridges = []

    def dfs(u: int, parent: int) -> None:
        nonlocal timer
        disc[u] = low[u] = timer
        timer += 1
        for v in adj[u]:
            if v == parent:
                continue
            if disc[v] == -1:
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > disc[u]:
                    bridges.append((u, v))  # bridge
            else:
                low[u] = min(low[u], disc[v])

    for i in range(n):
        if disc[i] == -1:
            dfs(i, -1)
    return bridges
```
