# Trees - Tree DP

## The Pattern

Tree DP computes optimal values by returning information from children to parent. Each node makes a local decision using results from its subtrees.

## Template
```python
# Return type captures all states needed
def dfs(node: Optional[TreeNode]) -> tuple[int, int]:
    if not node:
        return (base1, base2)
    leftA, leftB = dfs(node.left)
    rightA, rightB = dfs(node.right)
    stateA = compute_A(leftA, leftB, rightA, rightB, node.val)
    stateB = compute_B(leftA, leftB, rightA, rightB, node.val)
    # optionally update global answer
    return (stateA, stateB)
```

## Common Tree DP Patterns

### Pattern 1: Include/Exclude Current Node
- House Robber III: `{rob_this, skip_this}`
- Maximum Independent Set

### Pattern 2: Path Through Node
- Diameter: `return height; update answer with left + right`
- Maximum Path Sum: same structure

### Pattern 3: Subtree Property
- Maximum BST Sum: return `{isBST, min, max, sum}`
- Validate BST: return validity bounds

### Pattern 4: Rerooting
First pass: compute answer for root. Second pass: for each child, derive its answer from parent's answer.

## Key Problems

### Longest ZigZag Path (LC 1372)
```python
class Solution:
    def __init__(self):
        self.result = 0

    def longestZigZag(self, root: Optional[TreeNode]) -> int:
        self.dfs(root, True, 0)
        self.dfs(root, False, 0)
        return self.result

    def dfs(self, node: Optional[TreeNode], goLeft: bool, length: int) -> None:
        if not node:
            return
        self.result = max(self.result, length)
        if goLeft:
            self.dfs(node.left, False, length + 1)
            self.dfs(node.right, True, 1)
        else:
            self.dfs(node.right, True, length + 1)
            self.dfs(node.left, False, 1)
```

### Tree Diameter (General Tree)
```python
def treeDiameter(adj: list[list[int]]) -> int:
    n = len(adj)
    result = 0
    depth = [0] * n

    def dfs(u: int, parent: int) -> None:
        nonlocal result
        max1 = max2 = 0
        for v in adj[u]:
            if v != parent:
                dfs(v, u)
                d = depth[v] + 1
                if d > max1:
                    max2 = max1
                    max1 = d
                elif d > max2:
                    max2 = d
        depth[u] = max1
        result = max(result, max1 + max2)

    dfs(0, -1)
    return result
```
