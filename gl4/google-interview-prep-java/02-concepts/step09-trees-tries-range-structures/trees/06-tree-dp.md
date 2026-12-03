# Trees - Tree DP

## The Pattern

Tree DP computes optimal values by returning information from children to parent. Each node makes a local decision using results from its subtrees.

## Template
```java
// Return type captures all states needed
int[] dfs(TreeNode node) {
    if (node == null) return new int[]{base1, base2};
    int[] left = dfs(node.left);
    int[] right = dfs(node.right);
    int leftA = left[0], leftB = left[1], rightA = right[0], rightB = right[1];
    int stateA = compute_A(leftA, leftB, rightA, rightB, node.val);
    int stateB = compute_B(leftA, leftB, rightA, rightB, node.val);
    // optionally update global answer
    return new int[]{stateA, stateB};
}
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
```java
class Solution {
    private int result = 0;

    public int longestZigZag(TreeNode root) { dfs(root, true, 0); dfs(root, false, 0); return result; }

    void dfs(TreeNode node, boolean goLeft, int len) {
        if (node == null) return;
        result = Math.max(result, len);
        if (goLeft) { dfs(node.left, false, len + 1); dfs(node.right, true, 1); }
        else { dfs(node.right, true, len + 1); dfs(node.left, false, 1); }
    }
}
```

### Tree Diameter (General Tree)
```java
class TreeDiameter {
    private List<List<Integer>> adj;
    private int[] depth;
    private int result = 0;

    int treeDiameter(List<List<Integer>> adj) {
        this.adj = adj;
        int n = adj.size();
        depth = new int[n];
        result = 0;
        dfs(0, -1);
        return result;
    }

    private void dfs(int u, int parent) {
        int max1 = 0, max2 = 0;
        for (int v : adj.get(u)) if (v != parent) {
            dfs(v, u);
            int d = depth[v] + 1;
            if (d > max1) { max2 = max1; max1 = d; }
            else if (d > max2) max2 = d;
        }
        depth[u] = max1;
        result = Math.max(result, max1 + max2);
    }
}
```
