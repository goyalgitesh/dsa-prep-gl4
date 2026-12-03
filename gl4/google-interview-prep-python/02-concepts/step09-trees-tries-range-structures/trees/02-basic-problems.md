# Trees - Basic Problems

## Problem 1: Maximum Depth (LC 104)
```python
def maxDepth(root: Optional[TreeNode]) -> int:
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))
```

## Problem 2: Invert Binary Tree (LC 226)
```python
def invertTree(root: Optional[TreeNode]) -> Optional[TreeNode]:
    if not root:
        return None
    root.left, root.right = root.right, root.left
    invertTree(root.left)
    invertTree(root.right)
    return root
```

## Problem 3: Same Tree (LC 100)
```python
def isSameTree(p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
    if not p and not q:
        return True
    if not p or not q:
        return False
    return p.val == q.val and isSameTree(p.left, q.left) and isSameTree(p.right, q.right)
```

## Problem 4: Symmetric Tree (LC 101)
```python
def isSymmetric(root: Optional[TreeNode]) -> bool:
    return isMirror(root.left, root.right)

def isMirror(l: Optional[TreeNode], r: Optional[TreeNode]) -> bool:
    if not l and not r:
        return True
    if not l or not r:
        return False
    return l.val == r.val and isMirror(l.left, r.right) and isMirror(l.right, r.left)
```

## Problem 5: Diameter of Binary Tree (LC 543)
```python
class Solution:
    def __init__(self):
        self.result = 0

    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        self.height(root)
        return self.result

    def height(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 0
        l, r = self.height(node.left), self.height(node.right)
        self.result = max(self.result, l + r)
        return 1 + max(l, r)
```

## Problem 6: Balanced Binary Tree (LC 110)
```python
class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        return self.height(root) != -1

    def height(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 0
        l = self.height(node.left)
        if l == -1:
            return -1
        r = self.height(node.right)
        if r == -1:
            return -1
        if abs(l - r) > 1:
            return -1
        return 1 + max(l, r)
```

## Problem 7: Subtree of Another Tree (LC 572)
```python
def isSubtree(root: Optional[TreeNode], subRoot: Optional[TreeNode]) -> bool:
    if not root:
        return False
    if isSameTree(root, subRoot):
        return True
    return isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)
```

## Problem 8: Path Sum (LC 112)
```python
def hasPathSum(root: Optional[TreeNode], targetSum: int) -> bool:
    if not root:
        return False
    if not root.left and not root.right:
        return targetSum == root.val
    return hasPathSum(root.left, targetSum - root.val) or hasPathSum(root.right, targetSum - root.val)
```

## Problem 9: Lowest Common Ancestor of BST (LC 235)
```python
def lowestCommonAncestor(root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
    if root.val > p.val and root.val > q.val:
        return lowestCommonAncestor(root.left, p, q)
    if root.val < p.val and root.val < q.val:
        return lowestCommonAncestor(root.right, p, q)
    return root  # split point
```

## Problem 10: Kth Smallest Element in BST (LC 230)
```python
class Solution:
    def __init__(self):
        self.ans = -1
        self.k = 0  # counter lives on the instance (C++ passed int& k)

    def inorder(self, root: Optional[TreeNode]) -> None:
        if not root:
            return

        # Visit left subtree
        self.inorder(root.left)

        # Process current node
        self.k -= 1

        if self.k == 0:
            self.ans = root.val
            return

        # Visit right subtree
        self.inorder(root.right)

    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        self.k = k
        self.inorder(root)
        return self.ans
```
