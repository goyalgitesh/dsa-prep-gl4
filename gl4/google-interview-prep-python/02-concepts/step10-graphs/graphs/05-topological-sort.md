# Graphs - Topological Sort

## Kahn's Algorithm (BFS)

```python
from collections import deque


def topo_sort(n: int, adj: list[list[int]]) -> list[int]:
    indegree = [0] * n
    for u in range(n):
        for v in adj[u]:
            indegree[v] += 1

    q = deque(i for i in range(n) if indegree[i] == 0)

    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                q.append(v)
    return order if len(order) == n else []  # empty = cycle
```

## DFS-Based Topological Sort

```python
def topo_sort_dfs(n: int, adj: list[list[int]]) -> list[int]:
    # sys.setrecursionlimit(...) may be needed for deep graphs
    color = [0] * n
    order = []
    has_cycle = False

    def dfs(u: int) -> None:
        nonlocal has_cycle
        color[u] = 1
        for v in adj[u]:
            if color[v] == 1:
                has_cycle = True
                return
            if color[v] == 0:
                dfs(v)
        color[u] = 2
        order.append(u)

    for i in range(n):
        if color[i] == 0:
            dfs(i)
    if has_cycle:
        return []
    order.reverse()
    return order
```

---

## Problem 1: Course Schedule II (LC 210)

```python
from collections import deque


class Solution:
    def findOrder(self, numCourses: int, prerequisites: list[list[int]]) -> list[int]:
        adj = [[] for _ in range(numCourses)]
        indegree = [0] * numCourses
        for a, b in prerequisites:
            adj[b].append(a)
            indegree[a] += 1

        q = deque(i for i in range(numCourses) if indegree[i] == 0)

        order = []
        while q:
            u = q.popleft()
            order.append(u)
            for v in adj[u]:
                indegree[v] -= 1
                if indegree[v] == 0:
                    q.append(v)
        return order if len(order) == numCourses else []
```

---

## Problem 2: Alien Dictionary (LC 269)

```python
from collections import deque


class Solution:
    def alienOrder(self, words: list[str]) -> str:
        adj = {}
        indegree = {}
        for w in words:
            for c in w:
                indegree[c] = 0
                adj.setdefault(c, set())

        for i in range(len(words) - 1):
            w1, w2 = words[i], words[i + 1]
            min_len = min(len(w1), len(w2))
            if len(w1) > len(w2) and w1[:min_len] == w2[:min_len]:
                return ""
            for j in range(min_len):
                if w1[j] != w2[j]:
                    if w2[j] not in adj[w1[j]]:
                        adj[w1[j]].add(w2[j])
                        indegree[w2[j]] += 1
                    break

        q = deque(c for c, deg in indegree.items() if deg == 0)
        result = []
        while q:
            c = q.popleft()
            result.append(c)
            for nxt in adj[c]:
                indegree[nxt] -= 1
                if indegree[nxt] == 0:
                    q.append(nxt)
        return "".join(result) if len(result) == len(indegree) else ""
```

---

## Problem 3: Longest Increasing Path in a Matrix (LC 329)

**Pattern**: DFS with memoization (equivalent to topological sort on DAG).

```python
class Solution:
    def longestIncreasingPath(self, matrix: list[list[int]]) -> int:
        m, n = len(matrix), len(matrix[0])
        memo = [[0] * n for _ in range(m)]
        result = 0
        for i in range(m):
            for j in range(n):
                result = max(result, self.dfs(matrix, memo, i, j))
        return result

    def dfs(self, mat: list[list[int]], memo: list[list[int]], r: int, c: int) -> int:
        if memo[r][c]:
            return memo[r][c]
        dirs = (0, 1, 0, -1, 0)
        best = 1
        for d in range(4):
            nr, nc = r + dirs[d], c + dirs[d + 1]
            if 0 <= nr < len(mat) and 0 <= nc < len(mat[0]) and mat[nr][nc] > mat[r][c]:
                best = max(best, 1 + self.dfs(mat, memo, nr, nc))
        memo[r][c] = best
        return best
```

---

## Problem 4: Parallel Courses (LC 1136)

**Pattern**: Topological sort in levels (BFS). Answer = number of levels.

```python
from collections import deque


class Solution:
    def minimumSemesters(self, n: int, relations: list[list[int]]) -> int:
        adj = [[] for _ in range(n + 1)]
        indegree = [0] * (n + 1)
        for a, b in relations:
            adj[a].append(b)
            indegree[b] += 1

        q = deque(i for i in range(1, n + 1) if indegree[i] == 0)

        semesters = taken = 0
        while q:
            semesters += 1
            for _ in range(len(q)):
                u = q.popleft()
                taken += 1
                for v in adj[u]:
                    indegree[v] -= 1
                    if indegree[v] == 0:
                        q.append(v)
        return semesters if taken == n else -1
```
