# Trees - Advanced Problems

## Problem 1: Binary Tree Cameras (LC 968)
**Pattern**: Greedy bottom-up. Each node is in one of 3 states: has camera, covered, not covered.
```cpp
class Solution {
    int cameras = 0;
public:
    int minCameraCover(TreeNode* root) {
        if (dfs(root) == 0) cameras++;
        return cameras;
    }
    // 0=not covered, 1=has camera, 2=covered
    int dfs(TreeNode* node) {
        if (!node) return 2;
        int l = dfs(node->left), r = dfs(node->right);
        if (l == 0 || r == 0) { cameras++; return 1; }
        if (l == 1 || r == 1) return 2;
        return 0;
    }
};
```

## Problem 2: Sum of Distances in Tree (LC 834)
**Pattern**: Rerooting technique. First DFS computes answer for root; second DFS propagates to all nodes.
```cpp
class Solution {
public:
    vector<int> sumOfDistancesInTree(int n, vector<vector<int>>& edges) {
        vector<vector<int>> adj(n);
        for (auto& e : edges) { adj[e[0]].push_back(e[1]); adj[e[1]].push_back(e[0]); }
        vector<int> count(n, 1), result(n, 0);
        
        // First DFS: compute subtree sizes and distance sum for root 0
        function<void(int, int)> dfs1 = [&](int u, int parent) {
            for (int v : adj[u]) if (v != parent) {
                dfs1(v, u);
                count[u] += count[v];
                result[u] += result[v] + count[v];
            }
        };
        
        // Second DFS: reroot — when moving root from u to v:
        // nodes in v's subtree get 1 closer, nodes outside get 1 farther
        function<void(int, int)> dfs2 = [&](int u, int parent) {
            for (int v : adj[u]) if (v != parent) {
                result[v] = result[u] - count[v] + (n - count[v]);
                dfs2(v, u);
            }
        };
        
        dfs1(0, -1);
        dfs2(0, -1);
        return result;
    }
};
```

## Problem 3: Vertical Order Traversal (LC 987)
```cpp
class Solution {
public:
    vector<vector<int>> verticalTraversal(TreeNode* root) {
        map<int, map<int, multiset<int>>> grid; // col → row → values
        queue<tuple<TreeNode*, int, int>> q;
        q.push({root, 0, 0});
        while (!q.empty()) {
            auto [node, row, col] = q.front(); q.pop();
            grid[col][row].insert(node->val);
            if (node->left) q.push({node->left, row+1, col-1});
            if (node->right) q.push({node->right, row+1, col+1});
        }
        vector<vector<int>> result;
        for (auto& [col, rows] : grid) {
            vector<int> column;
            for (auto& [row, vals] : rows) for (int v : vals) column.push_back(v);
            result.push_back(column);
        }
        return result;
    }
};
```

## Problem 4: House Robber III (LC 337) — Tree DP
```cpp
class Solution {
public:
    int rob(TreeNode* root) { auto [with, without] = dfs(root); return max(with, without); }
    pair<int,int> dfs(TreeNode* node) {
        if (!node) return {0, 0};
        auto [lWith, lWithout] = dfs(node->left);
        auto [rWith, rWithout] = dfs(node->right);
        int robThis = node->val + lWithout + rWithout;
        int skipThis = max(lWith, lWithout) + max(rWith, rWithout);
        return {robThis, skipThis};
    }
};
```

## Problem 5: Distribute Coins in Binary Tree (LC 979)
```cpp
class Solution {
    int moves = 0;
public:
    int distributeCoins(TreeNode* root) { dfs(root); return moves; }
    int dfs(TreeNode* node) {
        if (!node) return 0;
        int left = dfs(node->left), right = dfs(node->right);
        moves += abs(left) + abs(right);
        return node->val - 1 + left + right;
    }
};
```

## Problem 6: Maximum Sum BST in Binary Tree (LC 1373)
```cpp
class Solution {
    int result = 0;
public:
    int maxSumBST(TreeNode* root) { dfs(root); return result; }
    // returns {isBST, min, max, sum}
    tuple<bool, int, int, int> dfs(TreeNode* node) {
        if (!node) return {true, INT_MAX, INT_MIN, 0};
        auto [lBst, lMin, lMax, lSum] = dfs(node->left);
        auto [rBst, rMin, rMax, rSum] = dfs(node->right);
        if (lBst && rBst && lMax < node->val && node->val < rMin) {
            int sum = lSum + rSum + node->val;
            result = max(result, sum);
            return {true, min(lMin, node->val), max(rMax, node->val), sum};
        }
        return {false, 0, 0, 0};
    }
};
```
