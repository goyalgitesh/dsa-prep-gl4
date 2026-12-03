# Trees - Advanced Problems

## Problem 1: Binary Tree Cameras (LC 968)
**Pattern**: Greedy bottom-up. Each node is in one of 3 states: has camera, covered, not covered.
```python
class Solution:
    def __init__(self):
        self.cameras = 0

    def minCameraCover(self, root: Optional[TreeNode]) -> int:
        if self.dfs(root) == 0:
            self.cameras += 1
        return self.cameras

    # 0=not covered, 1=has camera, 2=covered
    def dfs(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 2
        l, r = self.dfs(node.left), self.dfs(node.right)
        if l == 0 or r == 0:
            self.cameras += 1
            return 1
        if l == 1 or r == 1:
            return 2
        return 0
```

## Problem 2: Sum of Distances in Tree (LC 834)
**Pattern**: Rerooting technique. First DFS computes answer for root; second DFS propagates to all nodes.
```python
class Solution:
    def sumOfDistancesInTree(self, n: int, edges: list[list[int]]) -> list[int]:
        # sys.setrecursionlimit(...) may be needed for deep (path-like) trees
        adj = [[] for _ in range(n)]
        for a, b in edges:
            adj[a].append(b)
            adj[b].append(a)
        count = [1] * n
        result = [0] * n

        # First DFS: compute subtree sizes and distance sum for root 0
        def dfs1(u: int, parent: int) -> None:
            for v in adj[u]:
                if v != parent:
                    dfs1(v, u)
                    count[u] += count[v]
                    result[u] += result[v] + count[v]

        # Second DFS: reroot — when moving root from u to v:
        # nodes in v's subtree get 1 closer, nodes outside get 1 farther
        def dfs2(u: int, parent: int) -> None:
            for v in adj[u]:
                if v != parent:
                    result[v] = result[u] - count[v] + (n - count[v])
                    dfs2(v, u)

        dfs1(0, -1)
        dfs2(0, -1)
        return result
```

## Problem 3: Vertical Order Traversal (LC 987)
```python
class Solution:
    def verticalTraversal(self, root: Optional[TreeNode]) -> list[list[int]]:
        # col → row → values (a list sorted later plays the role of the multiset)
        grid = defaultdict(lambda: defaultdict(list))
        q = deque([(root, 0, 0)])
        while q:
            node, row, col = q.popleft()
            grid[col][row].append(node.val)
            if node.left:
                q.append((node.left, row + 1, col - 1))
            if node.right:
                q.append((node.right, row + 1, col + 1))
        result = []
        for col in sorted(grid):
            column = []
            for row in sorted(grid[col]):
                column.extend(sorted(grid[col][row]))
            result.append(column)
        return result
```

## Problem 4: House Robber III (LC 337) — Tree DP
```python
class Solution:
    def rob(self, root: Optional[TreeNode]) -> int:
        with_, without = self.dfs(root)
        return max(with_, without)

    def dfs(self, node: Optional[TreeNode]) -> tuple[int, int]:
        if not node:
            return (0, 0)
        lWith, lWithout = self.dfs(node.left)
        rWith, rWithout = self.dfs(node.right)
        robThis = node.val + lWithout + rWithout
        skipThis = max(lWith, lWithout) + max(rWith, rWithout)
        return (robThis, skipThis)
```

## Problem 5: Distribute Coins in Binary Tree (LC 979)
```python
class Solution:
    def __init__(self):
        self.moves = 0

    def distributeCoins(self, root: Optional[TreeNode]) -> int:
        self.dfs(root)
        return self.moves

    def dfs(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 0
        left, right = self.dfs(node.left), self.dfs(node.right)
        self.moves += abs(left) + abs(right)
        return node.val - 1 + left + right
```

## Problem 6: Maximum Sum BST in Binary Tree (LC 1373)
```python
class Solution:
    def __init__(self):
        self.result = 0

    def maxSumBST(self, root: Optional[TreeNode]) -> int:
        self.dfs(root)
        return self.result

    # returns (isBST, min, max, sum)
    def dfs(self, node: Optional[TreeNode]) -> tuple[bool, float, float, int]:
        if not node:
            return (True, math.inf, -math.inf, 0)
        lBst, lMin, lMax, lSum = self.dfs(node.left)
        rBst, rMin, rMax, rSum = self.dfs(node.right)
        if lBst and rBst and lMax < node.val < rMin:
            total = lSum + rSum + node.val
            self.result = max(self.result, total)
            return (True, min(lMin, node.val), max(rMax, node.val), total)
        return (False, 0, 0, 0)
```
