# Graphs - DFS Problems

## Problem 1: Clone Graph (LC 133)

```python
class Solution:
    def __init__(self):
        self.cloned = {}   # original Node -> copy

    def cloneGraph(self, node: 'Node') -> 'Node':
        if not node:
            return None
        if node in self.cloned:
            return self.cloned[node]
        copy = Node(node.val)
        self.cloned[node] = copy
        for neighbor in node.neighbors:
            copy.neighbors.append(self.cloneGraph(neighbor))
        return copy
```

---

## Problem 2: Course Schedule (LC 207)

**Pattern**: Cycle detection in directed graph using DFS coloring (white/gray/black).

```python
class Solution:
    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:
        adj = [[] for _ in range(numCourses)]
        for a, b in prerequisites:
            adj[b].append(a)

        color = [0] * numCourses  # 0=white, 1=gray, 2=black
        for i in range(numCourses):
            if color[i] == 0 and self.hasCycle(adj, i, color):
                return False
        return True

    def hasCycle(self, adj: list[list[int]], u: int, color: list[int]) -> bool:
        color[u] = 1
        for v in adj[u]:
            if color[v] == 1:
                return True
            if color[v] == 0 and self.hasCycle(adj, v, color):
                return True
        color[u] = 2
        return False
```

---

## Problem 3: Pacific Atlantic Water Flow (LC 417)

**Pattern**: DFS from ocean borders inward (reverse flow direction).

```python
class Solution:
    def pacificAtlantic(self, heights: list[list[int]]) -> list[list[int]]:
        m, n = len(heights), len(heights[0])
        pacific = [[False] * n for _ in range(m)]
        atlantic = [[False] * n for _ in range(m)]

        for i in range(m):
            self.dfs(heights, pacific, i, 0)
            self.dfs(heights, atlantic, i, n - 1)
        for j in range(n):
            self.dfs(heights, pacific, 0, j)
            self.dfs(heights, atlantic, m - 1, j)

        result = []
        for i in range(m):
            for j in range(n):
                if pacific[i][j] and atlantic[i][j]:
                    result.append([i, j])
        return result

    def dfs(self, h: list[list[int]], visited: list[list[bool]], r: int, c: int) -> None:
        visited[r][c] = True
        dirs = (0, 1, 0, -1, 0)
        for d in range(4):
            nr, nc = r + dirs[d], c + dirs[d + 1]
            if (0 <= nr < len(h) and 0 <= nc < len(h[0])
                    and not visited[nr][nc] and h[nr][nc] >= h[r][c]):
                self.dfs(h, visited, nr, nc)
```

---

## Problem 4: Surrounded Regions (LC 130)

**Pattern**: DFS from border 'O's to mark safe cells, then flip remaining.

```python
class Solution:
    def solve(self, board: list[list[str]]) -> None:
        m, n = len(board), len(board[0])
        for i in range(m):
            self.mark(board, i, 0)
            self.mark(board, i, n - 1)
        for j in range(n):
            self.mark(board, 0, j)
            self.mark(board, m - 1, j)
        for i in range(m):
            for j in range(n):
                if board[i][j] == 'O':
                    board[i][j] = 'X'
                if board[i][j] == 'S':
                    board[i][j] = 'O'

    def mark(self, b: list[list[str]], r: int, c: int) -> None:
        if r < 0 or r >= len(b) or c < 0 or c >= len(b[0]) or b[r][c] != 'O':
            return
        b[r][c] = 'S'
        dirs = (0, 1, 0, -1, 0)
        for d in range(4):
            self.mark(b, r + dirs[d], c + dirs[d + 1])
```

---

## Problem 5: Number of Provinces (LC 547)

**Pattern**: Count connected components using DFS on adjacency matrix.

```python
class Solution:
    def findCircleNum(self, isConnected: list[list[int]]) -> int:
        n, count = len(isConnected), 0
        visited = [False] * n
        for i in range(n):
            if not visited[i]:
                self.dfs(isConnected, visited, i)
                count += 1
        return count

    def dfs(self, adj: list[list[int]], visited: list[bool], u: int) -> None:
        visited[u] = True
        for v in range(len(adj)):
            if adj[u][v] and not visited[v]:
                self.dfs(adj, visited, v)
```

---

## Problem 6: Accounts Merge (LC 721)

**Pattern**: Build graph where emails in same account are connected. DFS/BFS to find components.

```python
from collections import defaultdict


class Solution:
    def accountsMerge(self, accounts: list[list[str]]) -> list[list[str]]:
        graph = defaultdict(list)
        email_to_name = {}

        for acc in accounts:
            for i in range(1, len(acc)):
                graph[acc[1]].append(acc[i])
                graph[acc[i]].append(acc[1])
                email_to_name[acc[i]] = acc[0]

        visited = set()
        result = []
        for email in email_to_name:
            if email in visited:
                continue
            component = []
            st = [email]
            while st:
                e = st.pop()
                if e in visited:
                    continue
                visited.add(e)
                component.append(e)
                for neighbor in graph[e]:
                    if neighbor not in visited:
                        st.append(neighbor)
            component.sort()
            component.insert(0, email_to_name[email])
            result.append(component)
        return result
```

---

## Problem 7: Critical Connections in a Network (LC 1192) - Tarjan's Algorithm

**Pattern**: Find bridges using DFS discovery time and low values.

```python
class Solution:
    def criticalConnections(self, n: int, connections: list[list[int]]) -> list[list[int]]:
        # sys.setrecursionlimit(...) may be needed for deep graphs
        self.timer = 0
        self.result = []
        adj = [[] for _ in range(n)]
        for a, b in connections:
            adj[a].append(b)
            adj[b].append(a)

        disc = [-1] * n
        low = [0] * n
        self.dfs(adj, 0, -1, disc, low)
        return self.result

    def dfs(self, adj, u: int, parent: int, disc: list[int], low: list[int]) -> None:
        disc[u] = low[u] = self.timer
        self.timer += 1
        for v in adj[u]:
            if v == parent:
                continue
            if disc[v] == -1:
                self.dfs(adj, v, u, disc, low)
                low[u] = min(low[u], low[v])
                if low[v] > disc[u]:
                    self.result.append([u, v])
            else:
                low[u] = min(low[u], disc[v])
```

---

## Problem 8: Reconstruct Itinerary (LC 332)

**Pattern**: Euler path using Hierholzer's algorithm (DFS with edge removal).

```python
from collections import defaultdict
import heapq


class Solution:
    def findItinerary(self, tickets: list[list[str]]) -> list[str]:
        # min-heap per airport gives lexical order (stands in for C++ multiset)
        graph = defaultdict(list)
        for src, dst in tickets:
            heapq.heappush(graph[src], dst)

        result = []
        self.dfs(graph, "JFK", result)
        result.reverse()
        return result

    def dfs(self, graph, u: str, result: list[str]) -> None:
        while graph[u]:
            nxt = heapq.heappop(graph[u])
            self.dfs(graph, nxt, result)
        result.append(u)
```
