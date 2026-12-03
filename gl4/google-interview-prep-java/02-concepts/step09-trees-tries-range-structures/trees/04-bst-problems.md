# Trees - BST Problems

## Problem 1: Convert Sorted Array to BST (LC 108)
```java
TreeNode sortedArrayToBST(int[] nums) { return build(nums, 0, nums.length - 1); }
TreeNode build(int[] nums, int lo, int hi) {
    if (lo > hi) return null;
    int mid = lo + (hi - lo) / 2;
    TreeNode node = new TreeNode(nums[mid]);
    node.left = build(nums, lo, mid - 1);
    node.right = build(nums, mid + 1, hi);
    return node;
}
```

## Problem 2: Delete Node in BST (LC 450)
```java
TreeNode deleteNode(TreeNode root, int key) {
    if (root == null) return null;
    if (key < root.val) root.left = deleteNode(root.left, key);
    else if (key > root.val) root.right = deleteNode(root.right, key);
    else {
        if (root.left == null) return root.right;
        if (root.right == null) return root.left;
        TreeNode succ = root.right;
        while (succ.left != null) succ = succ.left;
        root.val = succ.val;
        root.right = deleteNode(root.right, succ.val);
    }
    return root;
}
```

## Problem 3: Trim BST (LC 669)
```java
TreeNode trimBST(TreeNode root, int low, int high) {
    if (root == null) return null;
    if (root.val < low) return trimBST(root.right, low, high);
    if (root.val > high) return trimBST(root.left, low, high);
    root.left = trimBST(root.left, low, high);
    root.right = trimBST(root.right, low, high);
    return root;
}
```

## Problem 4: Recover Binary Search Tree (LC 99)
**Pattern**: Inorder traversal finds two swapped nodes (violations of sorted order).
```java
class Solution {
    private TreeNode first = null, second = null, prev = null;

    public void recoverTree(TreeNode root) {
        inorder(root);
        int tmp = first.val; first.val = second.val; second.val = tmp;
    }

    void inorder(TreeNode node) {
        if (node == null) return;
        inorder(node.left);
        if (prev != null && prev.val > node.val) {
            if (first == null) first = prev;
            second = node;
        }
        prev = node;
        inorder(node.right);
    }
}
```

## Problem 5: Range Sum of BST (LC 938)
```java
int rangeSumBST(TreeNode root, int low, int high) {
    if (root == null) return 0;
    if (root.val < low) return rangeSumBST(root.right, low, high);
    if (root.val > high) return rangeSumBST(root.left, low, high);
    return root.val + rangeSumBST(root.left, low, high) + rangeSumBST(root.right, low, high);
}
```

## Problem 6: Inorder Successor in BST (LC 285)
```java
TreeNode inorderSuccessor(TreeNode root, TreeNode p) {
    TreeNode successor = null;
    while (root != null) {
        if (root.val > p.val) { successor = root; root = root.left; }
        else root = root.right;
    }
    return successor;
}
```

## Problem 7: Count of Smaller Numbers After Self (LC 315)
**Pattern**: BST-like structure (BIT or merge sort). Here's augmented BST approach:
```java
class Solution {
    public int[] countSmaller(int[] nums) {
        int n = nums.length;
        int[] result = new int[n], sortedIdx = new int[n];
        for (int i = 0; i < n; i++) sortedIdx[i] = i;
        mergeSort(nums, sortedIdx, result, 0, n - 1);
        return result;
    }

    void mergeSort(int[] nums, int[] idx, int[] result, int lo, int hi) {
        if (lo >= hi) return;
        int mid = lo + (hi - lo) / 2;
        mergeSort(nums, idx, result, lo, mid);
        mergeSort(nums, idx, result, mid + 1, hi);
        int[] merged = new int[hi - lo + 1];
        int m = 0;
        int i = lo, j = mid + 1;
        while (i <= mid && j <= hi) {
            if (nums[idx[i]] <= nums[idx[j]]) { merged[m++] = idx[j++]; }
            else { result[idx[i]] += hi - j + 1; merged[m++] = idx[i++]; }
        }
        while (i <= mid) merged[m++] = idx[i++];
        while (j <= hi) merged[m++] = idx[j++];
        System.arraycopy(merged, 0, idx, lo, merged.length);
    }
}
```
