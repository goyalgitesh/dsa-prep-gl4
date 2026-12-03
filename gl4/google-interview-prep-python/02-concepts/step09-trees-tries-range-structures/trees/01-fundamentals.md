# Trees - Fundamentals

## Tree Node Definition

```python
class TreeNode:
    def __init__(self, x: int):
        self.val = x
        self.left = None
        self.right = None
```

## Traversal Templates

### Inorder (Left, Root, Right) — gives sorted order for BST
```python
def inorder(root: Optional[TreeNode], result: list[int]) -> None:
    if not root:
        return
    inorder(root.left, result)
    result.append(root.val)
    inorder(root.right, result)
```

### Preorder (Root, Left, Right) — used for serialization
```python
def preorder(root: Optional[TreeNode], result: list[int]) -> None:
    if not root:
        return
    result.append(root.val)
    preorder(root.left, result)
    preorder(root.right, result)
```

### Postorder (Left, Right, Root) — used for deletion, bottom-up computation
```python
def postorder(root: Optional[TreeNode], result: list[int]) -> None:
    if not root:
        return
    postorder(root.left, result)
    postorder(root.right, result)
    result.append(root.val)
```

### Level-Order (BFS)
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
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        result.append(level)
    return result
```

### Iterative Inorder (using stack)
```python
def inorderIterative(root: Optional[TreeNode]) -> list[int]:
    result = []
    st = []
    curr = root
    while curr or st:
        while curr:
            st.append(curr)
            curr = curr.left
        curr = st.pop()
        result.append(curr.val)
        curr = curr.right
    return result
```

## Two Recursive Patterns

### Top-Down (pass info from parent to children)
```python
def topDown(node: Optional[TreeNode], parentInfo) -> None:
    if not node:
        return
    # use parentInfo to compute something for this node
    topDown(node.left, updatedInfo)
    topDown(node.right, updatedInfo)
```

### Bottom-Up (return info from children to parent)
```python
def bottomUp(node: Optional[TreeNode]):
    if not node:
        return baseCase
    leftResult = bottomUp(node.left)
    rightResult = bottomUp(node.right)
    return combine(leftResult, rightResult, node.val)
```

## BST Properties

- Left subtree: all values < node
- Right subtree: all values > node
- Inorder traversal gives sorted order
- Search/Insert/Delete: O(h) where h = height
- Balanced BST: h = O(log n)

## Time & Space Complexity

| Operation | Time | Space |
|-----------|------|-------|
| Traversal (any) | O(n) | O(h) recursion stack |
| BFS | O(n) | O(w) where w = max width |
| BST search | O(h) | O(h) or O(1) iterative |
| Balanced BST ops | O(log n) | O(log n) |
