# Graphs - Union-Find (Disjoint Set Union)

## Template: Union-Find with Path Compression + Union by Rank

```python
class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n
        self.components = n

    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # path compression
        return self.parent[x]

    def unite(self, x: int, y: int) -> bool:
        px, py = self.find(x), self.find(y)
        if px == py:
            return False
        if self.rank[px] < self.rank[py]:
            px, py = py, px
        self.parent[py] = px
        if self.rank[px] == self.rank[py]:
            self.rank[px] += 1
        self.components -= 1
        return True

    def connected(self, x: int, y: int) -> bool:
        return self.find(x) == self.find(y)
```

**Time**: O(α(n)) per operation ≈ O(1) amortized.

---

## Problem 1: Redundant Connection (LC 684)

**Problem**: Find the edge that creates a cycle in an undirected graph.

```python
class Solution:
    def findRedundantConnection(self, edges: list[list[int]]) -> list[int]:
        n = len(edges)
        uf = UnionFind(n + 1)
        for e in edges:
            if not uf.unite(e[0], e[1]):
                return e
        return []
```

---

## Problem 2: Number of Connected Components (LC 323)

```python
class Solution:
    def countComponents(self, n: int, edges: list[list[int]]) -> int:
        uf = UnionFind(n)
        for a, b in edges:
            uf.unite(a, b)
        return uf.components
```

---

## Problem 3: Accounts Merge (LC 721) - Union-Find Approach

```python
from collections import defaultdict


class Solution:
    def accountsMerge(self, accounts: list[list[str]]) -> list[list[str]]:
        email_to_id = {}
        email_to_name = {}

        for acc in accounts:
            for i in range(1, len(acc)):
                if acc[i] not in email_to_id:
                    email_to_id[acc[i]] = len(email_to_id)
                email_to_name[acc[i]] = acc[0]

        uf = UnionFind(len(email_to_id))
        for acc in accounts:
            for i in range(2, len(acc)):
                uf.unite(email_to_id[acc[1]], email_to_id[acc[i]])

        groups = defaultdict(list)
        for email, eid in email_to_id.items():
            groups[uf.find(eid)].append(email)

        result = []
        for emails in groups.values():
            emails.sort()
            emails.insert(0, email_to_name[emails[0]])
            result.append(emails)
        return result
```

---

## Problem 4: Smallest String With Swaps (LC 1202)

**Pattern**: Characters in same connected component can be freely rearranged.

```python
from collections import defaultdict


class Solution:
    def smallestStringWithSwaps(self, s: str, pairs: list[list[int]]) -> str:
        n = len(s)
        uf = UnionFind(n)
        for a, b in pairs:
            uf.unite(a, b)

        groups = defaultdict(list)
        for i in range(n):
            groups[uf.find(i)].append(i)

        result = list(s)  # Python strings are immutable
        for indices in groups.values():
            chars = sorted(s[i] for i in indices)
            indices.sort()
            for i in range(len(indices)):
                result[indices[i]] = chars[i]
        return "".join(result)
```

---

## Problem 5: Making A Large Island (LC 827)

**Pattern**: Union-Find to precompute island sizes, then try flipping each 0.

```python
from collections import defaultdict


class Solution:
    def largestIsland(self, grid: list[list[int]]) -> int:
        n = len(grid)
        uf = UnionFind(n * n)
        dirs = (0, 1, 0, -1, 0)

        for i in range(n):
            for j in range(n):
                if grid[i][j] == 1:
                    for d in range(4):
                        ni, nj = i + dirs[d], j + dirs[d + 1]
                        if 0 <= ni < n and 0 <= nj < n and grid[ni][nj] == 1:
                            uf.unite(i * n + j, ni * n + nj)

        # Compute sizes
        size = defaultdict(int)
        for i in range(n * n):
            if grid[i // n][i % n] == 1:
                size[uf.find(i)] += 1

        result = max(size.values(), default=0)

        for i in range(n):
            for j in range(n):
                if grid[i][j] == 0:
                    neighbors = set()
                    for d in range(4):
                        ni, nj = i + dirs[d], j + dirs[d + 1]
                        if 0 <= ni < n and 0 <= nj < n and grid[ni][nj] == 1:
                            neighbors.add(uf.find(ni * n + nj))
                    total = 1
                    for root in neighbors:
                        total += size[root]
                    result = max(result, total)
        return 1 if result == 0 else result
```
