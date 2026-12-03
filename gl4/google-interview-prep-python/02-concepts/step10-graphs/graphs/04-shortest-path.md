# Graphs - Shortest Path Algorithms

## Dijkstra's Algorithm

**Use when**: Weighted graph with non-negative edges. Single-source shortest path.

```python
import heapq


def dijkstra(adj: list[list[tuple[int, int]]], src: int) -> list[float]:
    n = len(adj)
    dist = [float('inf')] * n
    pq = [(0, src)]
    dist[src] = 0

    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue  # stale entry
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                heapq.heappush(pq, (dist[v], v))
    return dist
```
**Time**: O((V+E) log V)

---

## Problem: Network Delay Time (LC 743)

```python
import heapq


class Solution:
    def networkDelayTime(self, times: list[list[int]], n: int, k: int) -> int:
        adj = [[] for _ in range(n + 1)]
        for u, v, w in times:
            adj[u].append((v, w))

        dist = [float('inf')] * (n + 1)
        dist[k] = 0
        pq = [(0, k)]

        while pq:
            d, u = heapq.heappop(pq)
            if d > dist[u]:
                continue
            for v, w in adj[u]:
                if dist[u] + w < dist[v]:
                    dist[v] = dist[u] + w
                    heapq.heappush(pq, (dist[v], v))
        ans = max(dist[1:])
        return -1 if ans == float('inf') else ans
```

---

## Bellman-Ford Algorithm

**Use when**: Graph may have negative edges. Detects negative cycles.

```python
def bellman_ford(n: int, edges: list[tuple[int, int, int]], src: int) -> list[float]:
    dist = [float('inf')] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] != float('inf') and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist
```
**Time**: O(V × E)

---

## Problem: Cheapest Flights Within K Stops (LC 787)

**Pattern**: Modified Bellman-Ford (run exactly k+1 iterations).

```python
class Solution:
    def findCheapestPrice(self, n: int, flights: list[list[int]], src: int, dst: int, k: int) -> int:
        INF = float('inf')
        dist = [INF] * n
        dist[src] = 0
        for _ in range(k + 1):
            temp = dist[:]
            for u, v, w in flights:
                if dist[u] != INF:
                    temp[v] = min(temp[v], dist[u] + w)
            dist = temp
        return -1 if dist[dst] == INF else dist[dst]
```

---

## 0-1 BFS

**Use when**: Edge weights are only 0 or 1. Uses deque instead of priority queue.

```python
from collections import deque


def bfs01(adj: list[list[tuple[int, int]]], src: int) -> list[float]:
    n = len(adj)
    dist = [float('inf')] * n
    dq = deque([src])
    dist[src] = 0

    while dq:
        u = dq.popleft()
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                if w == 0:
                    dq.appendleft(v)
                else:
                    dq.append(v)
    return dist
```
**Time**: O(V + E)

---

## Problem: Path With Minimum Effort (LC 1631)

**Pattern**: Dijkstra where edge weight = absolute height difference, path cost = max edge.

```python
import heapq


class Solution:
    def minimumEffortPath(self, heights: list[list[int]]) -> int:
        m, n = len(heights), len(heights[0])
        effort = [[float('inf')] * n for _ in range(m)]
        effort[0][0] = 0
        pq = [(0, 0, 0)]
        dirs = (0, 1, 0, -1, 0)

        while pq:
            e, r, c = heapq.heappop(pq)
            if r == m - 1 and c == n - 1:
                return e
            if e > effort[r][c]:
                continue
            for d in range(4):
                nr, nc = r + dirs[d], c + dirs[d + 1]
                if nr < 0 or nr >= m or nc < 0 or nc >= n:
                    continue
                new_effort = max(e, abs(heights[nr][nc] - heights[r][c]))
                if new_effort < effort[nr][nc]:
                    effort[nr][nc] = new_effort
                    heapq.heappush(pq, (new_effort, nr, nc))
        return 0
```

---

## Problem: Swim in Rising Water (LC 778)

```python
import heapq


class Solution:
    def swimInWater(self, grid: list[list[int]]) -> int:
        n = len(grid)
        cost = [[float('inf')] * n for _ in range(n)]
        cost[0][0] = grid[0][0]
        pq = [(grid[0][0], 0, 0)]
        dirs = (0, 1, 0, -1, 0)
        while pq:
            t, r, c = heapq.heappop(pq)
            if r == n - 1 and c == n - 1:
                return t
            if t > cost[r][c]:
                continue
            for d in range(4):
                nr, nc = r + dirs[d], c + dirs[d + 1]
                if nr < 0 or nr >= n or nc < 0 or nc >= n:
                    continue
                new_cost = max(t, grid[nr][nc])
                if new_cost < cost[nr][nc]:
                    cost[nr][nc] = new_cost
                    heapq.heappush(pq, (new_cost, nr, nc))
        return -1
```
