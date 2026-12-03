# Dynamic Programming - Tree DP

## Pattern: DP on Trees

State: `dp[node]` or `dp[node][state]` = answer for the subtree rooted at node.
**Direction**: Usually bottom-up (leaf → root), computed via post-order DFS.

---

## Template

```python
def dfs(node: int, parent: int, adj: list[list[int]]) -> None:
    # Process children first (post-order)
    for child in adj[node]:
        if child == parent:
            continue
        dfs(child, node, adj)
        # Combine child's dp into node's dp
        dp[node] = combine(dp[node], dp[child])
```

---

## Problem 1: House Robber III (LC 337)

**State**: For each node, track (rob it, don't rob it)

```python
class Solution:
    def rob(self, root: Optional[TreeNode]) -> int:
        robbed, notRobbed = self.dfs(root)
        return max(robbed, notRobbed)

    def dfs(self, node: Optional[TreeNode]) -> tuple[int, int]:
        if not node:
            return (0, 0)

        leftRob, leftSkip = self.dfs(node.left)
        rightRob, rightSkip = self.dfs(node.right)

        rob = node.val + leftSkip + rightSkip
        skip = max(leftRob, leftSkip) + max(rightRob, rightSkip)

        return (rob, skip)
```

---

## Problem 2: Binary Tree Maximum Path Sum (LC 124)

**State**: For each node, track max path sum going through it vs max single-branch sum.

```python
class Solution:
    def __init__(self):
        self.maxSum = float('-inf')

    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        self.maxSum = float('-inf')
        self.dfs(root)
        return self.maxSum

    def dfs(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 0

        left = max(0, self.dfs(node.left))
        right = max(0, self.dfs(node.right))

        self.maxSum = max(self.maxSum, node.val + left + right)  # path through node
        return node.val + max(left, right)  # best single branch to offer parent
```

---

## Problem 3: Diameter of Binary Tree (LC 543)

```python
class Solution:
    def __init__(self):
        self.diameter = 0

    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        self.depth(root)
        return self.diameter

    def depth(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 0
        left = self.depth(node.left)
        right = self.depth(node.right)
        self.diameter = max(self.diameter, left + right)
        return 1 + max(left, right)
```

---

## Problem 4: Binary Tree Cameras (LC 968)

**State**: Each node is in one of 3 states:
- 0: needs coverage
- 1: has camera
- 2: covered (by child's camera)

```python
class Solution:
    def __init__(self):
        self.cameras = 0

    def minCameraCover(self, root: Optional[TreeNode]) -> int:
        self.cameras = 0
        if self.dfs(root) == 0:
            self.cameras += 1
        return self.cameras

    def dfs(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 2  # null nodes are "covered"

        left = self.dfs(node.left)
        right = self.dfs(node.right)

        if left == 0 or right == 0:
            self.cameras += 1
            return 1  # place camera here
        if left == 1 or right == 1:
            return 2  # covered by child's camera
        return 0  # needs coverage from parent
```

---

## Problem 5: Longest Path With Different Adjacent Characters (LC 2246)

```python
class Solution:
    def __init__(self):
        self.ans = 0

    def longestPath(self, parent: list[int], s: str) -> int:
        n = len(parent)
        children = [[] for _ in range(n)]
        for i in range(1, n):
            children[parent[i]].append(i)
        self.ans = 0
        # For deep trees: sys.setrecursionlimit(...) or convert to iterative
        self.dfs(0, children, s)
        return self.ans

    def dfs(self, node: int, children: list[list[int]], s: str) -> int:
        longest = secondLongest = 0

        for child in children[node]:
            childLen = self.dfs(child, children, s)
            if s[child] == s[node]:
                continue  # can't extend through same char

            if childLen > longest:
                secondLongest = longest
                longest = childLen
            elif childLen > secondLongest:
                secondLongest = childLen

        self.ans = max(self.ans, longest + secondLongest + 1)
        return longest + 1
```

---

## Problem 6: Maximum Sum BST in Binary Tree (LC 1373)

```python
class Solution:
    def __init__(self):
        self.maxSum = 0

    def maxSumBST(self, root: Optional[TreeNode]) -> int:
        self.maxSum = 0
        self.dfs(root)
        return self.maxSum

    # returns (isBST, min_val, max_val, sum)
    def dfs(self, node: Optional[TreeNode]) -> tuple[bool, int, int, int]:
        if not node:
            return (True, float('inf'), float('-inf'), 0)

        leftBST, leftMin, leftMax, leftSum = self.dfs(node.left)
        rightBST, rightMin, rightMax, rightSum = self.dfs(node.right)

        if leftBST and rightBST and leftMax < node.val < rightMin:
            total = leftSum + rightSum + node.val
            self.maxSum = max(self.maxSum, total)
            return (True, min(leftMin, node.val), max(rightMax, node.val), total)
        return (False, 0, 0, 0)
```

---

## Problem 7: Tree DP on General Trees (Unrooted)

### Maximum Distance Between Nodes (Tree Diameter)

```python
def treeDiameter(adj: list[list[int]]) -> int:
    n = len(adj)
    diameter = 0
    depth = [0] * n

    def dfs(node: int, parent: int) -> None:
        nonlocal diameter
        max1 = max2 = 0
        for child in adj[node]:
            if child == parent:
                continue
            dfs(child, node)
            d = depth[child] + 1
            if d > max1:
                max2 = max1
                max1 = d
            elif d > max2:
                max2 = d
        depth[node] = max1
        diameter = max(diameter, max1 + max2)

    dfs(0, -1)
    return diameter
```

---

## Problem 8: Rerooting Technique (LC 834 - Sum of Distances)

**Problem**: For each node, find sum of distances to all other nodes.
**Pattern**: Two DFS passes — first compute answer for root, then propagate to children.

```python
class Solution:
    def sumOfDistancesInTree(self, n: int, edges: list[list[int]]) -> list[int]:
        adj = [[] for _ in range(n)]
        for a, b in edges:
            adj[a].append(b)
            adj[b].append(a)

        subtreeSize = [1] * n
        ans = [0] * n

        # DFS 1: compute subtree sizes and answer for root 0
        def dfs1(node: int, parent: int) -> None:
            for child in adj[node]:
                if child == parent:
                    continue
                dfs1(child, node)
                subtreeSize[node] += subtreeSize[child]
                ans[0] += subtreeSize[child]  # each node in subtree contributes 1 to distance

        # DFS 2: reroot — when moving from parent to child:
        # nodes in child's subtree get 1 closer, all others get 1 farther
        def dfs2(node: int, parent: int) -> None:
            for child in adj[node]:
                if child == parent:
                    continue
                ans[child] = ans[node] - subtreeSize[child] + (n - subtreeSize[child])
                dfs2(child, node)

        # Deep trees: sys.setrecursionlimit(...) may be needed
        dfs1(0, -1)
        dfs2(0, -1)
        return ans
```

---

## Problem 9: Count Good Nodes / Subtree Queries

### Number of Nodes in Sub-Tree With Same Label (LC 1519)

```python
class Solution:
    def countSubTrees(self, n: int, edges: list[list[int]], labels: str) -> list[int]:
        adj = [[] for _ in range(n)]
        for a, b in edges:
            adj[a].append(b)
            adj[b].append(a)

        ans = [0] * n

        def dfs(node: int, parent: int) -> list[int]:
            count = [0] * 26
            count[ord(labels[node]) - ord('a')] = 1

            for child in adj[node]:
                if child == parent:
                    continue
                childCount = dfs(child, node)
                for i in range(26):
                    count[i] += childCount[i]

            ans[node] = count[ord(labels[node]) - ord('a')]
            return count

        dfs(0, -1)
        return ans
```

---

## Problem 10: Tree DP with States

### Paint Houses on Tree (k colors, adjacent nodes different)

```python
# dp[node][color] = min cost to paint subtree rooted at node, with node painted color
def dfs(node: int, parent: int, adj: list[list[int]], cost: list[list[int]]) -> None:
    k = len(cost[node])
    for c in range(k):
        dp[node][c] = cost[node][c]

    for child in adj[node]:
        if child == parent:
            continue
        dfs(child, node, adj, cost)

        for c in range(k):
            minChild = float('inf')
            for cc in range(k):
                if cc != c:
                    minChild = min(minChild, dp[child][cc])
            dp[node][c] += minChild
```

---

## Tree DP Patterns Summary

| Pattern | State | Key Insight |
|---------|-------|-------------|
| Take/Skip | dp[node][0/1] | Similar to House Robber on tree |
| Path through node | Return single branch, update global with both | Max path sum pattern |
| Rerooting | Two passes: compute root, then propagate | ans[child] = f(ans[parent]) |
| Subtree aggregation | Return aggregate from subtree | Post-order merging |
| Multi-state | dp[node][state] | Each node has discrete choices |
| Diameter | Track two longest branches | Update global at each node |
