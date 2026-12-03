# Graphs - BFS Problems

## Problem 1: Number of Islands (LC 200)

**Problem**: Count connected components of '1's in a grid.

```python
from collections import deque


class Solution:
    def numIslands(self, grid: list[list[str]]) -> int:
        m, n, count = len(grid), len(grid[0]), 0
        for i in range(m):
            for j in range(n):
                if grid[i][j] == '1':
                    self.bfs(grid, i, j)
                    count += 1
        return count

    def bfs(self, grid: list[list[str]], r: int, c: int) -> None:
        m, n = len(grid), len(grid[0])
        q = deque([(r, c)])
        grid[r][c] = '0'
        dirs = (0, 1, 0, -1, 0)
        while q:
            x, y = q.popleft()
            for d in range(4):
                nx, ny = x + dirs[d], y + dirs[d + 1]
                if 0 <= nx < m and 0 <= ny < n and grid[nx][ny] == '1':
                    grid[nx][ny] = '0'
                    q.append((nx, ny))
```

---

## Problem 2: Rotting Oranges (LC 994)

**Problem**: Fresh oranges rot from adjacent rotten ones each minute. Return time until all rotten or -1.

**Pattern**: Multi-source BFS (start from all rotten oranges simultaneously).

```python
from collections import deque


class Solution:
    def orangesRotting(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        q = deque()
        fresh = 0
        for i in range(m):
            for j in range(n):
                if grid[i][j] == 2:
                    q.append((i, j))
                elif grid[i][j] == 1:
                    fresh += 1

        time = 0
        dirs = (0, 1, 0, -1, 0)
        while q and fresh > 0:
            time += 1
            for _ in range(len(q)):
                r, c = q.popleft()
                for d in range(4):
                    nr, nc = r + dirs[d], c + dirs[d + 1]
                    if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == 1:
                        grid[nr][nc] = 2
                        fresh -= 1
                        q.append((nr, nc))
        return time if fresh == 0 else -1
```

---

## Problem 3: Word Ladder (LC 127)

**Problem**: Transform beginWord to endWord, changing one letter at a time, each word must be in wordList.

**Pattern**: BFS where each word is a node, edges connect words differing by one letter.

```python
from collections import deque


class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: list[str]) -> int:
        words = set(wordList)
        if endWord not in words:
            return 0

        q = deque([beginWord])
        steps = 1

        while q:
            for _ in range(len(q)):
                word = q.popleft()
                if word == endWord:
                    return steps
                for i in range(len(word)):
                    for c in 'abcdefghijklmnopqrstuvwxyz':
                        nxt = word[:i] + c + word[i + 1:]
                        if nxt in words:
                            q.append(nxt)
                            words.remove(nxt)
            steps += 1
        return 0
```

---

## Problem 4: Shortest Path in Binary Matrix (LC 1091)

**Problem**: Shortest 8-directional path from top-left to bottom-right in binary grid.

```python
from collections import deque


class Solution:
    def shortestPathBinaryMatrix(self, grid: list[list[int]]) -> int:
        n = len(grid)
        if grid[0][0] or grid[n - 1][n - 1]:
            return -1

        q = deque([(0, 0)])
        grid[0][0] = 1
        dist = 1

        while q:
            for _ in range(len(q)):
                r, c = q.popleft()
                if r == n - 1 and c == n - 1:
                    return dist
                for dr in range(-1, 2):
                    for dc in range(-1, 2):
                        nr, nc = r + dr, c + dc
                        if 0 <= nr < n and 0 <= nc < n and grid[nr][nc] == 0:
                            grid[nr][nc] = 1
                            q.append((nr, nc))
            dist += 1
        return -1
```

---

## Problem 5: Open the Lock (LC 752)

**Problem**: Find minimum turns to reach target from "0000", avoiding deadends.

```python
from collections import deque


class Solution:
    def openLock(self, deadends: list[str], target: str) -> int:
        dead = set(deadends)
        if "0000" in dead:
            return -1

        q = deque(["0000"])
        visited = {"0000"}
        steps = 0

        while q:
            for _ in range(len(q)):
                curr = q.popleft()
                if curr == target:
                    return steps
                for i in range(4):
                    for d in (-1, 1):
                        digit = (int(curr[i]) + d + 10) % 10
                        nxt = curr[:i] + str(digit) + curr[i + 1:]
                        if nxt not in visited and nxt not in dead:
                            visited.add(nxt)
                            q.append(nxt)
            steps += 1
        return -1
```

---

## Problem 6: 01 Matrix (LC 542)

**Problem**: For each cell, find distance to nearest 0.

**Pattern**: Multi-source BFS from all 0-cells.

```python
from collections import deque


class Solution:
    def updateMatrix(self, mat: list[list[int]]) -> list[list[int]]:
        m, n = len(mat), len(mat[0])
        dist = [[float('inf')] * n for _ in range(m)]
        q = deque()

        for i in range(m):
            for j in range(n):
                if mat[i][j] == 0:
                    dist[i][j] = 0
                    q.append((i, j))

        dirs = (0, 1, 0, -1, 0)
        while q:
            r, c = q.popleft()
            for d in range(4):
                nr, nc = r + dirs[d], c + dirs[d + 1]
                if 0 <= nr < m and 0 <= nc < n and dist[nr][nc] > dist[r][c] + 1:
                    dist[nr][nc] = dist[r][c] + 1
                    q.append((nr, nc))
        return dist
```

---

## Problem 7: Shortest Bridge (LC 934)

**Problem**: Find shortest distance between two islands (flip minimum 0s to 1s).

**Pattern**: DFS to find one island, then BFS to expand until reaching the other.

```python
from collections import deque


class Solution:
    def shortestBridge(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        q = deque()
        found = False

        # DFS to mark first island and collect its border
        for i in range(m):
            if found:
                break
            for j in range(n):
                if grid[i][j] == 1:
                    self.dfs(grid, i, j, q)
                    found = True
                    break

        # BFS to expand until reaching second island
        dirs = (0, 1, 0, -1, 0)
        steps = 0
        while q:
            for _ in range(len(q)):
                r, c = q.popleft()
                for d in range(4):
                    nr, nc = r + dirs[d], c + dirs[d + 1]
                    if nr < 0 or nr >= m or nc < 0 or nc >= n or grid[nr][nc] == 2:
                        continue
                    if grid[nr][nc] == 1:
                        return steps
                    grid[nr][nc] = 2
                    q.append((nr, nc))
            steps += 1
        return -1

    def dfs(self, grid: list[list[int]], r: int, c: int, q: deque) -> None:
        # sys.setrecursionlimit(...) may be needed for large grids
        if r < 0 or r >= len(grid) or c < 0 or c >= len(grid[0]) or grid[r][c] != 1:
            return
        grid[r][c] = 2
        q.append((r, c))
        dirs = (0, 1, 0, -1, 0)
        for d in range(4):
            self.dfs(grid, r + dirs[d], c + dirs[d + 1], q)
```

---

## Problem 8: Bus Routes (LC 815)

**Problem**: Minimum buses to get from source to target stop.

**Pattern**: BFS on bus routes (not stops) — each bus is a node.

```python
from collections import defaultdict, deque


class Solution:
    def numBusesToDestination(self, routes: list[list[int]], source: int, target: int) -> int:
        if source == target:
            return 0
        stop_to_bus = defaultdict(list)
        for i, route in enumerate(routes):
            for stop in route:
                stop_to_bus[stop].append(i)

        q = deque()
        visited_bus = [False] * len(routes)
        visited_stop = set()

        for bus in stop_to_bus[source]:
            q.append(bus)
            visited_bus[bus] = True

        steps = 1
        while q:
            for _ in range(len(q)):
                bus = q.popleft()
                for stop in routes[bus]:
                    if stop == target:
                        return steps
                    if stop in visited_stop:
                        continue
                    visited_stop.add(stop)
                    for next_bus in stop_to_bus[stop]:
                        if not visited_bus[next_bus]:
                            visited_bus[next_bus] = True
                            q.append(next_bus)
            steps += 1
        return -1
```
