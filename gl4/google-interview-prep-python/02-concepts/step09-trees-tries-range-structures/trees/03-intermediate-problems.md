# Trees - Intermediate Problems

## Problem 1: Binary Tree Level Order Traversal (LC 102)
```python
def levelOrder(root: Optional[TreeNode]) -> list[list[int]]:
    result = []
    if not root:
        return result
    q = deque([root])
    while q:
        sz = len(q)
        level = []
        for _ in range(sz):
            n = q.popleft()
            level.append(n.val)
            if n.left:
                q.append(n.left)
            if n.right:
                q.append(n.right)
        result.append(level)
    return result
```

## Problem 2: Validate BST (LC 98)
```python
def isValidBST(root: Optional[TreeNode], lo=-math.inf, hi=math.inf) -> bool:
    # -inf/inf bounds: no overflow concerns with Python numbers
    if not root:
        return True
    if root.val <= lo or root.val >= hi:
        return False
    return isValidBST(root.left, lo, root.val) and isValidBST(root.right, root.val, hi)
```

## Problem 3: LCA of Binary Tree (LC 236)
```python
def lowestCommonAncestor(root: Optional[TreeNode], p: TreeNode, q: TreeNode) -> Optional[TreeNode]:
    if not root or root is p or root is q:
        return root
    left = lowestCommonAncestor(root.left, p, q)
    right = lowestCommonAncestor(root.right, p, q)
    if left and right:
        return root
    return left if left else right
```

## Problem 4: Binary Tree Right Side View (LC 199)
```python
def rightSideView(root: Optional[TreeNode]) -> list[int]:
    result = []
    if not root:
        return result
    q = deque([root])
    while q:
        sz = len(q)
        for i in range(sz):
            n = q.popleft()
            if i == sz - 1:
                result.append(n.val)
            if n.left:
                q.append(n.left)
            if n.right:
                q.append(n.right)
    return result
```

## Problem 5: Construct Binary Tree from Preorder and Inorder (LC 105)
```python
class Solution:
    def __init__(self):
        self.inMap = {}
        self.preIdx = 0

    def buildTree(self, preorder: list[int], inorder: list[int]) -> Optional[TreeNode]:
        for i in range(len(inorder)):
            self.inMap[inorder[i]] = i
        return self.build(preorder, 0, len(inorder) - 1)

    def build(self, preorder: list[int], lo: int, hi: int) -> Optional[TreeNode]:
        if lo > hi:
            return None
        val = preorder[self.preIdx]
        self.preIdx += 1
        node = TreeNode(val)
        mid = self.inMap[val]
        node.left = self.build(preorder, lo, mid - 1)
        node.right = self.build(preorder, mid + 1, hi)
        return node
```

## Problem 6: Flatten Binary Tree to Linked List (LC 114)
```python
def flatten(root: Optional[TreeNode]) -> None:
    curr = root
    while curr:
        if curr.left:
            rightmost = curr.left
            while rightmost.right:
                rightmost = rightmost.right
            rightmost.right = curr.right
            curr.right = curr.left
            curr.left = None
        curr = curr.right
```

## Problem 7: Serialize and Deserialize Binary Tree (LC 297)
```python
class Codec:
    def serialize(self, root: Optional[TreeNode]) -> str:
        if not root:
            return "#"
        return str(root.val) + "," + self.serialize(root.left) + "," + self.serialize(root.right)

    def deserialize(self, data: str) -> Optional[TreeNode]:
        tokens = iter(data.split(","))
        return self.build(tokens)

    def build(self, tokens) -> Optional[TreeNode]:
        token = next(tokens)
        if token == "#":
            return None
        node = TreeNode(int(token))
        node.left = self.build(tokens)
        node.right = self.build(tokens)
        return node
```

## Problem 8: Binary Tree Maximum Path Sum (LC 124)
```python
class Solution:
    def __init__(self):
        self.result = -math.inf

    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        self.dfs(root)
        return self.result

    def dfs(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 0
        left = max(0, self.dfs(node.left))
        right = max(0, self.dfs(node.right))
        self.result = max(self.result, left + right + node.val)
        return max(left, right) + node.val
```

## Problem 9: Count Good Nodes in Binary Tree (LC 1448)
```python
def goodNodes(root: Optional[TreeNode], maxSoFar: float = -math.inf) -> int:
    if not root:
        return 0
    count = 1 if root.val >= maxSoFar else 0
    maxSoFar = max(maxSoFar, root.val)
    return count + goodNodes(root.left, maxSoFar) + goodNodes(root.right, maxSoFar)
```

## Problem 10: All Nodes Distance K in Binary Tree (LC 863)
```python
class Solution:
    def distanceK(self, root: TreeNode, target: TreeNode, k: int) -> list[int]:
        parent = {}
        self.buildParent(root, None, parent)

        q = deque([target])
        visited = {target}
        dist = 0
        while q:
            if dist == k:
                return [n.val for n in q]
            for _ in range(len(q)):
                n = q.popleft()
                for nxt in (n.left, n.right, parent[n]):
                    if nxt and nxt not in visited:
                        visited.add(nxt)
                        q.append(nxt)
            dist += 1
        return []

    def buildParent(self, n: Optional[TreeNode], p: Optional[TreeNode],
                    parent: dict) -> None:
        if not n:
            return
        parent[n] = p
        self.buildParent(n.left, n, parent)
        self.buildParent(n.right, n, parent)
```
