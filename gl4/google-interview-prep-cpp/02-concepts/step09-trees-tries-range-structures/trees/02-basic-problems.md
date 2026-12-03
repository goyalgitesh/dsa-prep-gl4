# Trees - Basic Problems

## Problem 1: Maximum Depth (LC 104)
```cpp
int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}
```

## Problem 2: Invert Binary Tree (LC 226)
```cpp
TreeNode* invertTree(TreeNode* root) {
    if (!root) return nullptr;
    swap(root->left, root->right);
    invertTree(root->left);
    invertTree(root->right);
    return root;
}
```

## Problem 3: Same Tree (LC 100)
```cpp
bool isSameTree(TreeNode* p, TreeNode* q) {
    if (!p && !q) return true;
    if (!p || !q) return false;
    return p->val == q->val && isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
}
```

## Problem 4: Symmetric Tree (LC 101)
```cpp
bool isSymmetric(TreeNode* root) { return isMirror(root->left, root->right); }
bool isMirror(TreeNode* l, TreeNode* r) {
    if (!l && !r) return true;
    if (!l || !r) return false;
    return l->val == r->val && isMirror(l->left, r->right) && isMirror(l->right, r->left);
}
```

## Problem 5: Diameter of Binary Tree (LC 543)
```cpp
class Solution {
    int result = 0;
public:
    int diameterOfBinaryTree(TreeNode* root) { height(root); return result; }
    int height(TreeNode* node) {
        if (!node) return 0;
        int l = height(node->left), r = height(node->right);
        result = max(result, l + r);
        return 1 + max(l, r);
    }
};
```

## Problem 6: Balanced Binary Tree (LC 110)
```cpp
class Solution {
public:
    bool isBalanced(TreeNode* root) { return height(root) != -1; }
    int height(TreeNode* node) {
        if (!node) return 0;
        int l = height(node->left); if (l == -1) return -1;
        int r = height(node->right); if (r == -1) return -1;
        if (abs(l - r) > 1) return -1;
        return 1 + max(l, r);
    }
};
```

## Problem 7: Subtree of Another Tree (LC 572)
```cpp
bool isSubtree(TreeNode* root, TreeNode* subRoot) {
    if (!root) return false;
    if (isSameTree(root, subRoot)) return true;
    return isSubtree(root->left, subRoot) || isSubtree(root->right, subRoot);
}
```

## Problem 8: Path Sum (LC 112)
```cpp
bool hasPathSum(TreeNode* root, int targetSum) {
    if (!root) return false;
    if (!root->left && !root->right) return targetSum == root->val;
    return hasPathSum(root->left, targetSum - root->val) || hasPathSum(root->right, targetSum - root->val);
}
```

## Problem 9: Lowest Common Ancestor of BST (LC 235)
```cpp
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (root->val > p->val && root->val > q->val) return lowestCommonAncestor(root->left, p, q);
    if (root->val < p->val && root->val < q->val) return lowestCommonAncestor(root->right, p, q);
    return root; // split point
}
```

## Problem 10: Kth Smallest Element in BST (LC 230)
```cpp
class Solution {
public:
    int ans = -1;

    void inorder(TreeNode* root, int& k) {
        if (!root) {
            return;
        }

        // Visit left subtree
        inorder(root->left, k);

        // Process current node
        k--;

        if (k == 0) {
            ans = root->val;
            return;
        }

        // Visit right subtree
        inorder(root->right, k);
    }

    int kthSmallest(TreeNode* root, int k) {
        inorder(root, k);
        return ans;
    }
};
```
