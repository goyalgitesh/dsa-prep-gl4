# Trees - Common Variations & Tricks

## Trick 1: Morris Traversal (O(1) Space Inorder)

```cpp
void morrisInorder(TreeNode* root) {
    TreeNode* curr = root;
    while (curr) {
        if (!curr->left) {
            visit(curr); // process node
            curr = curr->right;
        } else {
            TreeNode* pred = curr->left;
            while (pred->right && pred->right != curr)
                pred = pred->right;
            if (!pred->right) {
                pred->right = curr; // create thread
                curr = curr->left;
            } else {
                pred->right = nullptr; // remove thread
                visit(curr);
                curr = curr->right;
            }
        }
    }
}
```

## Trick 2: Iterative Preorder with Stack

```cpp
vector<int> preorder(TreeNode* root) {
    vector<int> result;
    if (!root) return result;
    stack<TreeNode*> st; st.push(root);
    while (!st.empty()) {
        auto* node = st.top(); st.pop();
        result.push_back(node->val);
        if (node->right) st.push(node->right); // right first (LIFO)
        if (node->left) st.push(node->left);
    }
    return result;
}
```

## Trick 3: Level-Order with Null Markers (for serialization)

```cpp
// Encode tree structure by inserting nulls:
queue<TreeNode*> q; q.push(root);
while (!q.empty()) {
    auto* node = q.front(); q.pop();
    if (node) {
        result.push_back(node->val);
        q.push(node->left);
        q.push(node->right);
    } else {
        result.push_back(NULL_MARKER);
    }
}
```

## Trick 4: Dummy/Sentinel Node

```cpp
// For "flatten to linked list" or building lists from tree:
TreeNode dummy(0);
TreeNode* tail = &dummy;
// ... traverse and append to tail ...
return dummy.next;
```

## Trick 5: Parent Pointer Map

When you need to traverse "upward" in a tree:
```cpp
unordered_map<TreeNode*, TreeNode*> parent;
void buildParent(TreeNode* node, TreeNode* par) {
    if (!node) return;
    parent[node] = par;
    buildParent(node->left, node);
    buildParent(node->right, node);
}
```

## Trick 6: Width Indexing for Level Problems

```cpp
// Assign position indices: root=0, left=2*pos, right=2*pos+1
// Useful for: Maximum Width (LC 662), Vertical Order
// Use unsigned or offset to avoid overflow
queue<pair<TreeNode*, unsigned long>> q;
q.push({root, 0});
```

## Trick 7: Boundary Traversal

```cpp
// Left boundary (top-down, exclude leaf)
// Leaves (left-to-right)  
// Right boundary (bottom-up, exclude leaf)
// Three separate passes cover the boundary
```

## Trick 8: Convert Tree Problem to Graph

For problems needing "distance from any node" or "shortest path between nodes":
```cpp
// Build adjacency list from tree, then BFS
// Used in: All Nodes Distance K, Minimum Time to Collect Apples
```

## Quick Reference: Return Types for Common Problems

| Problem | Return from DFS | Global Variable |
|---------|----------------|-----------------|
| Height/Depth | `int` (height) | - |
| Diameter | `int` (height) | `int maxDiameter` |
| Max Path Sum | `int` (one-sided max) | `int maxSum` |
| BST Validate | `bool` or `{min,max}` | - |
| Include/Exclude | `pair<int,int>` | - |
| Camera Cover | `int` (state enum) | `int cameras` |
| Distribute Coins | `int` (excess flow) | `int moves` |
| Sum of Distances | `void` (use arrays) | `vector<int> result` |
