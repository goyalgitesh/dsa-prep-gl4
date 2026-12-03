# Trees - Intermediate Problems

## Problem 1: Binary Tree Level Order Traversal (LC 102)
```cpp
vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> result;
    if (!root) return result;
    queue<TreeNode*> q; q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        vector<int> level;
        while (sz--) {
            auto* n = q.front(); q.pop();
            level.push_back(n->val);
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
        result.push_back(level);
    }
    return result;
}
```

## Problem 2: Validate BST (LC 98)
```cpp
bool isValidBST(TreeNode* root, long lo = LONG_MIN, long hi = LONG_MAX) {
    if (!root) return true;
    if (root->val <= lo || root->val >= hi) return false;
    return isValidBST(root->left, lo, root->val) && isValidBST(root->right, root->val, hi);
}
```

## Problem 3: LCA of Binary Tree (LC 236)
```cpp
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    auto* left = lowestCommonAncestor(root->left, p, q);
    auto* right = lowestCommonAncestor(root->right, p, q);
    if (left && right) return root;
    return left ? left : right;
}
```

## Problem 4: Binary Tree Right Side View (LC 199)
```cpp
vector<int> rightSideView(TreeNode* root) {
    vector<int> result;
    if (!root) return result;
    queue<TreeNode*> q; q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        for (int i = 0; i < sz; i++) {
            auto* n = q.front(); q.pop();
            if (i == sz - 1) result.push_back(n->val);
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
    }
    return result;
}
```

## Problem 5: Construct Binary Tree from Preorder and Inorder (LC 105)
```cpp
class Solution {
    unordered_map<int, int> inMap;
    int preIdx = 0;
public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        for (int i = 0; i < inorder.size(); i++) inMap[inorder[i]] = i;
        return build(preorder, 0, inorder.size() - 1);
    }
    TreeNode* build(vector<int>& preorder, int lo, int hi) {
        if (lo > hi) return nullptr;
        int val = preorder[preIdx++];
        TreeNode* node = new TreeNode(val);
        int mid = inMap[val];
        node->left = build(preorder, lo, mid - 1);
        node->right = build(preorder, mid + 1, hi);
        return node;
    }
};
```

## Problem 6: Flatten Binary Tree to Linked List (LC 114)
```cpp
void flatten(TreeNode* root) {
    TreeNode* curr = root;
    while (curr) {
        if (curr->left) {
            TreeNode* rightmost = curr->left;
            while (rightmost->right) rightmost = rightmost->right;
            rightmost->right = curr->right;
            curr->right = curr->left;
            curr->left = nullptr;
        }
        curr = curr->right;
    }
}
```

## Problem 7: Serialize and Deserialize Binary Tree (LC 297)
```cpp
class Codec {
public:
    string serialize(TreeNode* root) {
        if (!root) return "#";
        return to_string(root->val) + "," + serialize(root->left) + "," + serialize(root->right);
    }
    TreeNode* deserialize(string data) {
        istringstream ss(data);
        return build(ss);
    }
    TreeNode* build(istringstream& ss) {
        string token; getline(ss, token, ',');
        if (token == "#") return nullptr;
        TreeNode* node = new TreeNode(stoi(token));
        node->left = build(ss);
        node->right = build(ss);
        return node;
    }
};
```

## Problem 8: Binary Tree Maximum Path Sum (LC 124)
```cpp
class Solution {
    int result = INT_MIN;
public:
    int maxPathSum(TreeNode* root) { dfs(root); return result; }
    int dfs(TreeNode* node) {
        if (!node) return 0;
        int left = max(0, dfs(node->left));
        int right = max(0, dfs(node->right));
        result = max(result, left + right + node->val);
        return max(left, right) + node->val;
    }
};
```

## Problem 9: Count Good Nodes in Binary Tree (LC 1448)
```cpp
int goodNodes(TreeNode* root, int maxSoFar = INT_MIN) {
    if (!root) return 0;
    int count = (root->val >= maxSoFar) ? 1 : 0;
    maxSoFar = max(maxSoFar, root->val);
    return count + goodNodes(root->left, maxSoFar) + goodNodes(root->right, maxSoFar);
}
```

## Problem 10: All Nodes Distance K in Binary Tree (LC 863)
```cpp
class Solution {
public:
    vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
        unordered_map<TreeNode*, TreeNode*> parent;
        buildParent(root, nullptr, parent);
        
        queue<TreeNode*> q; q.push(target);
        unordered_set<TreeNode*> visited; visited.insert(target);
        int dist = 0;
        while (!q.empty()) {
            if (dist == k) { vector<int> res; while (!q.empty()) { res.push_back(q.front()->val); q.pop(); } return res; }
            int sz = q.size();
            while (sz--) {
                auto* n = q.front(); q.pop();
                for (auto* next : {n->left, n->right, parent[n]})
                    if (next && !visited.count(next)) { visited.insert(next); q.push(next); }
            }
            dist++;
        }
        return {};
    }
    void buildParent(TreeNode* n, TreeNode* p, unordered_map<TreeNode*, TreeNode*>& parent) {
        if (!n) return;
        parent[n] = p;
        buildParent(n->left, n, parent);
        buildParent(n->right, n, parent);
    }
};
```
