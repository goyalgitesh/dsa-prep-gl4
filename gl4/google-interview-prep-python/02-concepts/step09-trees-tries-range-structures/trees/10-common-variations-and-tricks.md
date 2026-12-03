# Trees - Common Variations & Tricks

## Trick 1: Morris Traversal (O(1) Space Inorder)

```python
def morrisInorder(root: Optional[TreeNode]) -> None:
    curr = root
    while curr:
        if not curr.left:
            visit(curr)  # process node
            curr = curr.right
        else:
            pred = curr.left
            while pred.right and pred.right is not curr:
                pred = pred.right
            if not pred.right:
                pred.right = curr  # create thread
                curr = curr.left
            else:
                pred.right = None  # remove thread
                visit(curr)
                curr = curr.right
```

## Trick 2: Iterative Preorder with Stack

```python
def preorder(root: Optional[TreeNode]) -> list[int]:
    result = []
    if not root:
        return result
    st = [root]
    while st:
        node = st.pop()
        result.append(node.val)
        if node.right:
            st.append(node.right)  # right first (LIFO)
        if node.left:
            st.append(node.left)
    return result
```

## Trick 3: Level-Order with Null Markers (for serialization)

```python
# Encode tree structure by inserting nulls:
q = deque([root])
while q:
    node = q.popleft()
    if node:
        result.append(node.val)
        q.append(node.left)
        q.append(node.right)
    else:
        result.append(NULL_MARKER)
```

## Trick 4: Dummy/Sentinel Node

```python
# For "flatten to linked list" or building lists from tree:
dummy = TreeNode(0)
tail = dummy
# ... traverse and append to tail ...
return dummy.next  # (inside a function)
```

## Trick 5: Parent Pointer Map

When you need to traverse "upward" in a tree:
```python
parent = {}  # node -> parent node (nodes hash by identity by default)

def buildParent(node: Optional[TreeNode], par: Optional[TreeNode]) -> None:
    if not node:
        return
    parent[node] = par
    buildParent(node.left, node)
    buildParent(node.right, node)
```

## Trick 6: Width Indexing for Level Problems

```python
# Assign position indices: root=0, left=2*pos, right=2*pos+1
# Useful for: Maximum Width (LC 662), Vertical Order
# Python ints are arbitrary precision, so no overflow (C++ needs unsigned/offset)
q = deque([(root, 0)])
```

## Trick 7: Boundary Traversal

```python
# Left boundary (top-down, exclude leaf)
# Leaves (left-to-right)
# Right boundary (bottom-up, exclude leaf)
# Three separate passes cover the boundary
```

## Trick 8: Convert Tree Problem to Graph

For problems needing "distance from any node" or "shortest path between nodes":
```python
# Build adjacency list from tree, then BFS
# Used in: All Nodes Distance K, Minimum Time to Collect Apples
```

## Quick Reference: Return Types for Common Problems

| Problem | Return from DFS | Global Variable |
|---------|----------------|-----------------|
| Height/Depth | `int` (height) | - |
| Diameter | `int` (height) | `int maxDiameter` |
| Max Path Sum | `int` (one-sided max) | `int maxSum` |
| BST Validate | `bool` or `{min,max}` | - |
| Include/Exclude | `tuple[int, int]` | - |
| Camera Cover | `int` (state enum) | `int cameras` |
| Distribute Coins | `int` (excess flow) | `int moves` |
| Sum of Distances | `None` (use lists) | `list[int] result` |
