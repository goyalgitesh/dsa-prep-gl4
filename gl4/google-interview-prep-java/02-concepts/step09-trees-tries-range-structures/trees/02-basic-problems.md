# Trees - Basic Problems

## Problem 1: Maximum Depth (LC 104)
```java
int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
```

## Problem 2: Invert Binary Tree (LC 226)
```java
TreeNode invertTree(TreeNode root) {
    if (root == null) return null;
    TreeNode tmp = root.left; root.left = root.right; root.right = tmp;
    invertTree(root.left);
    invertTree(root.right);
    return root;
}
```

## Problem 3: Same Tree (LC 100)
```java
boolean isSameTree(TreeNode p, TreeNode q) {
    if (p == null && q == null) return true;
    if (p == null || q == null) return false;
    return p.val == q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}
```

## Problem 4: Symmetric Tree (LC 101)
```java
boolean isSymmetric(TreeNode root) { return isMirror(root.left, root.right); }
boolean isMirror(TreeNode l, TreeNode r) {
    if (l == null && r == null) return true;
    if (l == null || r == null) return false;
    return l.val == r.val && isMirror(l.left, r.right) && isMirror(l.right, r.left);
}
```

## Problem 5: Diameter of Binary Tree (LC 543)
```java
class Solution {
    private int result = 0;

    public int diameterOfBinaryTree(TreeNode root) { height(root); return result; }

    int height(TreeNode node) {
        if (node == null) return 0;
        int l = height(node.left), r = height(node.right);
        result = Math.max(result, l + r);
        return 1 + Math.max(l, r);
    }
}
```

## Problem 6: Balanced Binary Tree (LC 110)
```java
class Solution {
    public boolean isBalanced(TreeNode root) { return height(root) != -1; }

    int height(TreeNode node) {
        if (node == null) return 0;
        int l = height(node.left); if (l == -1) return -1;
        int r = height(node.right); if (r == -1) return -1;
        if (Math.abs(l - r) > 1) return -1;
        return 1 + Math.max(l, r);
    }
}
```

## Problem 7: Subtree of Another Tree (LC 572)
```java
boolean isSubtree(TreeNode root, TreeNode subRoot) {
    if (root == null) return false;
    if (isSameTree(root, subRoot)) return true;
    return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
}
```

## Problem 8: Path Sum (LC 112)
```java
boolean hasPathSum(TreeNode root, int targetSum) {
    if (root == null) return false;
    if (root.left == null && root.right == null) return targetSum == root.val;
    return hasPathSum(root.left, targetSum - root.val) || hasPathSum(root.right, targetSum - root.val);
}
```

## Problem 9: Lowest Common Ancestor of BST (LC 235)
```java
TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    if (root.val > p.val && root.val > q.val) return lowestCommonAncestor(root.left, p, q);
    if (root.val < p.val && root.val < q.val) return lowestCommonAncestor(root.right, p, q);
    return root; // split point
}
```

## Problem 10: Kth Smallest Element in BST (LC 230)
```java
class Solution {
    int ans = -1;
    int k;  // Java has no int& parameters: keep the countdown in a field

    void inorder(TreeNode root) {
        if (root == null) {
            return;
        }

        // Visit left subtree
        inorder(root.left);

        // Process current node
        k--;

        if (k == 0) {
            ans = root.val;
            return;
        }

        // Visit right subtree
        inorder(root.right);
    }

    public int kthSmallest(TreeNode root, int k) {
        this.k = k;
        inorder(root);
        return ans;
    }
}
```
