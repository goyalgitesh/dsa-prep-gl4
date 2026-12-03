# Trees - Tree DP

## The Pattern

Tree DP computes optimal values by returning information from children to parent. Each node makes a local decision using results from its subtrees.

## Template
```cpp
// Return type captures all states needed
pair<int,int> dfs(TreeNode* node) {
    if (!node) return {base1, base2};
    auto [leftA, leftB] = dfs(node->left);
    auto [rightA, rightB] = dfs(node->right);
    int stateA = compute_A(leftA, leftB, rightA, rightB, node->val);
    int stateB = compute_B(leftA, leftB, rightA, rightB, node->val);
    // optionally update global answer
    return {stateA, stateB};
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
```cpp
class Solution {
    int result = 0;
public:
    int longestZigZag(TreeNode* root) { dfs(root, true, 0); dfs(root, false, 0); return result; }
    void dfs(TreeNode* node, bool goLeft, int len) {
        if (!node) return;
        result = max(result, len);
        if (goLeft) { dfs(node->left, false, len+1); dfs(node->right, true, 1); }
        else { dfs(node->right, true, len+1); dfs(node->left, false, 1); }
    }
};
```

### Tree Diameter (General Tree)
```cpp
int treeDiameter(vector<vector<int>>& adj) {
    int n = adj.size(), result = 0;
    vector<int> depth(n, 0);
    function<void(int, int)> dfs = [&](int u, int parent) {
        int max1 = 0, max2 = 0;
        for (int v : adj[u]) if (v != parent) {
            dfs(v, u);
            int d = depth[v] + 1;
            if (d > max1) { max2 = max1; max1 = d; }
            else if (d > max2) max2 = d;
        }
        depth[u] = max1;
        result = max(result, max1 + max2);
    };
    dfs(0, -1);
    return result;
}
```
