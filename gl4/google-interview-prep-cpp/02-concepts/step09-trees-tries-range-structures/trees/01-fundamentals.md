# Trees - Fundamentals

## Tree Node Definition

```cpp
struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
```

## Traversal Templates

### Inorder (Left, Root, Right) — gives sorted order for BST
```cpp
void inorder(TreeNode* root, vector<int>& result) {
    if (!root) return;
    inorder(root->left, result);
    result.push_back(root->val);
    inorder(root->right, result);
}
```

### Preorder (Root, Left, Right) — used for serialization
```cpp
void preorder(TreeNode* root, vector<int>& result) {
    if (!root) return;
    result.push_back(root->val);
    preorder(root->left, result);
    preorder(root->right, result);
}
```

### Postorder (Left, Right, Root) — used for deletion, bottom-up computation
```cpp
void postorder(TreeNode* root, vector<int>& result) {
    if (!root) return;
    postorder(root->left, result);
    postorder(root->right, result);
    result.push_back(root->val);
}
```

### Level-Order (BFS)
```cpp
vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> result;
    if (!root) return result;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        vector<int> level;
        while (sz--) {
            TreeNode* node = q.front(); q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        result.push_back(level);
    }
    return result;
}
```

### Iterative Inorder (using stack)
```cpp
vector<int> inorderIterative(TreeNode* root) {
    vector<int> result;
    stack<TreeNode*> st;
    TreeNode* curr = root;
    while (curr || !st.empty()) {
        while (curr) { st.push(curr); curr = curr->left; }
        curr = st.top(); st.pop();
        result.push_back(curr->val);
        curr = curr->right;
    }
    return result;
}
```

## Two Recursive Patterns

### Top-Down (pass info from parent to children)
```cpp
void topDown(TreeNode* node, int parentInfo) {
    if (!node) return;
    // use parentInfo to compute something for this node
    topDown(node->left, updatedInfo);
    topDown(node->right, updatedInfo);
}
```

### Bottom-Up (return info from children to parent)
```cpp
int bottomUp(TreeNode* node) {
    if (!node) return baseCase;
    int leftResult = bottomUp(node->left);
    int rightResult = bottomUp(node->right);
    return combine(leftResult, rightResult, node->val);
}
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
