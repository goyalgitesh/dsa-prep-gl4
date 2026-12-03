# Dynamic Programming - Tree DP

## Pattern: DP on Trees

State: `dp[node]` or `dp[node][state]` = answer for the subtree rooted at node.
**Direction**: Usually bottom-up (leaf → root), computed via post-order DFS.

---

## Template

```cpp
void dfs(int node, int parent, vector<vector<int>>& adj) {
    // Process children first (post-order)
    for (int child : adj[node]) {
        if (child == parent) continue;
        dfs(child, node, adj);
        // Combine child's dp into node's dp
        dp[node] = combine(dp[node], dp[child]);
    }
}
```

---

## Problem 1: House Robber III (LC 337)

**State**: For each node, track (rob it, don't rob it)

```cpp
class Solution {
public:
    int rob(TreeNode* root) {
        auto [robbed, notRobbed] = dfs(root);
        return max(robbed, notRobbed);
    }
    
    pair<int,int> dfs(TreeNode* node) {
        if (!node) return {0, 0};
        
        auto [leftRob, leftSkip] = dfs(node->left);
        auto [rightRob, rightSkip] = dfs(node->right);
        
        int rob = node->val + leftSkip + rightSkip;
        int skip = max(leftRob, leftSkip) + max(rightRob, rightSkip);
        
        return {rob, skip};
    }
};
```

---

## Problem 2: Binary Tree Maximum Path Sum (LC 124)

**State**: For each node, track max path sum going through it vs max single-branch sum.

```cpp
class Solution {
    int maxSum = INT_MIN;
public:
    int maxPathSum(TreeNode* root) {
        dfs(root);
        return maxSum;
    }
    
    int dfs(TreeNode* node) {
        if (!node) return 0;
        
        int left = max(0, dfs(node->left));
        int right = max(0, dfs(node->right));
        
        maxSum = max(maxSum, node->val + left + right); // path through node
        return node->val + max(left, right); // best single branch to offer parent
    }
};
```

---

## Problem 3: Diameter of Binary Tree (LC 543)

```cpp
class Solution {
    int diameter = 0;
public:
    int diameterOfBinaryTree(TreeNode* root) {
        depth(root);
        return diameter;
    }
    
    int depth(TreeNode* node) {
        if (!node) return 0;
        int left = depth(node->left);
        int right = depth(node->right);
        diameter = max(diameter, left + right);
        return 1 + max(left, right);
    }
};
```

---

## Problem 4: Binary Tree Cameras (LC 968)

**State**: Each node is in one of 3 states:
- 0: needs coverage
- 1: has camera
- 2: covered (by child's camera)

```cpp
class Solution {
    int cameras = 0;
public:
    int minCameraCover(TreeNode* root) {
        if (dfs(root) == 0) cameras++;
        return cameras;
    }
    
    int dfs(TreeNode* node) {
        if (!node) return 2; // null nodes are "covered"
        
        int left = dfs(node->left);
        int right = dfs(node->right);
        
        if (left == 0 || right == 0) {
            cameras++;
            return 1; // place camera here
        }
        if (left == 1 || right == 1) {
            return 2; // covered by child's camera
        }
        return 0; // needs coverage from parent
    }
};
```

---

## Problem 5: Longest Path With Different Adjacent Characters (LC 2246)

```cpp
class Solution {
    int ans = 0;
public:
    int longestPath(vector<int>& parent, string s) {
        int n = parent.size();
        vector<vector<int>> children(n);
        for (int i = 1; i < n; i++) children[parent[i]].push_back(i);
        dfs(0, children, s);
        return ans;
    }
    
    int dfs(int node, vector<vector<int>>& children, string& s) {
        int longest = 0, secondLongest = 0;
        
        for (int child : children[node]) {
            int childLen = dfs(child, children, s);
            if (s[child] == s[node]) continue; // can't extend through same char
            
            if (childLen > longest) {
                secondLongest = longest;
                longest = childLen;
            } else if (childLen > secondLongest) {
                secondLongest = childLen;
            }
        }
        
        ans = max(ans, longest + secondLongest + 1);
        return longest + 1;
    }
};
```

---

## Problem 6: Maximum Sum BST in Binary Tree (LC 1373)

```cpp
class Solution {
    int maxSum = 0;
public:
    int maxSumBST(TreeNode* root) {
        dfs(root);
        return maxSum;
    }
    
    // returns {isBST, min_val, max_val, sum}
    tuple<bool, int, int, int> dfs(TreeNode* node) {
        if (!node) return {true, INT_MAX, INT_MIN, 0};
        
        auto [leftBST, leftMin, leftMax, leftSum] = dfs(node->left);
        auto [rightBST, rightMin, rightMax, rightSum] = dfs(node->right);
        
        if (leftBST && rightBST && leftMax < node->val && node->val < rightMin) {
            int sum = leftSum + rightSum + node->val;
            maxSum = max(maxSum, sum);
            return {true, min(leftMin, node->val), max(rightMax, node->val), sum};
        }
        return {false, 0, 0, 0};
    }
};
```

---

## Problem 7: Tree DP on General Trees (Unrooted)

### Maximum Distance Between Nodes (Tree Diameter)

```cpp
int treeDiameter(vector<vector<int>>& adj) {
    int n = adj.size();
    int diameter = 0;
    vector<int> depth(n, 0);
    
    function<void(int, int)> dfs = [&](int node, int parent) {
        int max1 = 0, max2 = 0;
        for (int child : adj[node]) {
            if (child == parent) continue;
            dfs(child, node);
            int d = depth[child] + 1;
            if (d > max1) { max2 = max1; max1 = d; }
            else if (d > max2) max2 = d;
        }
        depth[node] = max1;
        diameter = max(diameter, max1 + max2);
    };
    
    dfs(0, -1);
    return diameter;
}
```

---

## Problem 8: Rerooting Technique (LC 834 - Sum of Distances)

**Problem**: For each node, find sum of distances to all other nodes.
**Pattern**: Two DFS passes — first compute answer for root, then propagate to children.

```cpp
class Solution {
public:
    vector<int> sumOfDistancesInTree(int n, vector<vector<int>>& edges) {
        vector<vector<int>> adj(n);
        for (auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }
        
        vector<int> subtreeSize(n, 1), ans(n, 0);
        
        // DFS 1: compute subtree sizes and answer for root 0
        function<void(int, int)> dfs1 = [&](int node, int parent) {
            for (int child : adj[node]) {
                if (child == parent) continue;
                dfs1(child, node);
                subtreeSize[node] += subtreeSize[child];
                ans[0] += subtreeSize[child]; // each node in subtree contributes 1 to distance
            }
        };
        
        // DFS 2: reroot — when moving from parent to child:
        // nodes in child's subtree get 1 closer, all others get 1 farther
        function<void(int, int)> dfs2 = [&](int node, int parent) {
            for (int child : adj[node]) {
                if (child == parent) continue;
                ans[child] = ans[node] - subtreeSize[child] + (n - subtreeSize[child]);
                dfs2(child, node);
            }
        };
        
        dfs1(0, -1);
        dfs2(0, -1);
        return ans;
    }
};
```

---

## Problem 9: Count Good Nodes / Subtree Queries

### Number of Nodes in Sub-Tree With Same Label (LC 1519)

```cpp
class Solution {
public:
    vector<int> countSubTrees(int n, vector<vector<int>>& edges, string labels) {
        vector<vector<int>> adj(n);
        for (auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }
        
        vector<int> ans(n);
        
        function<vector<int>(int, int)> dfs = [&](int node, int parent) -> vector<int> {
            vector<int> count(26, 0);
            count[labels[node] - 'a'] = 1;
            
            for (int child : adj[node]) {
                if (child == parent) continue;
                auto childCount = dfs(child, node);
                for (int i = 0; i < 26; i++) count[i] += childCount[i];
            }
            
            ans[node] = count[labels[node] - 'a'];
            return count;
        };
        
        dfs(0, -1);
        return ans;
    }
};
```

---

## Problem 10: Tree DP with States

### Paint Houses on Tree (k colors, adjacent nodes different)

```cpp
// dp[node][color] = min cost to paint subtree rooted at node, with node painted color
void dfs(int node, int parent, vector<vector<int>>& adj, vector<vector<int>>& cost) {
    int k = cost[node].size();
    for (int c = 0; c < k; c++) dp[node][c] = cost[node][c];
    
    for (int child : adj[node]) {
        if (child == parent) continue;
        dfs(child, node, adj, cost);
        
        for (int c = 0; c < k; c++) {
            int minChild = INT_MAX;
            for (int cc = 0; cc < k; cc++) {
                if (cc != c) minChild = min(minChild, dp[child][cc]);
            }
            dp[node][c] += minChild;
        }
    }
}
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
