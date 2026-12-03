# Trees - BST Problems

## Problem 1: Convert Sorted Array to BST (LC 108)
```cpp
TreeNode* sortedArrayToBST(vector<int>& nums) { return build(nums, 0, nums.size()-1); }
TreeNode* build(vector<int>& nums, int lo, int hi) {
    if (lo > hi) return nullptr;
    int mid = lo + (hi-lo)/2;
    TreeNode* node = new TreeNode(nums[mid]);
    node->left = build(nums, lo, mid-1);
    node->right = build(nums, mid+1, hi);
    return node;
}
```

## Problem 2: Delete Node in BST (LC 450)
```cpp
TreeNode* deleteNode(TreeNode* root, int key) {
    if (!root) return nullptr;
    if (key < root->val) root->left = deleteNode(root->left, key);
    else if (key > root->val) root->right = deleteNode(root->right, key);
    else {
        if (!root->left) return root->right;
        if (!root->right) return root->left;
        TreeNode* succ = root->right;
        while (succ->left) succ = succ->left;
        root->val = succ->val;
        root->right = deleteNode(root->right, succ->val);
    }
    return root;
}
```

## Problem 3: Trim BST (LC 669)
```cpp
TreeNode* trimBST(TreeNode* root, int low, int high) {
    if (!root) return nullptr;
    if (root->val < low) return trimBST(root->right, low, high);
    if (root->val > high) return trimBST(root->left, low, high);
    root->left = trimBST(root->left, low, high);
    root->right = trimBST(root->right, low, high);
    return root;
}
```

## Problem 4: Recover Binary Search Tree (LC 99)
**Pattern**: Inorder traversal finds two swapped nodes (violations of sorted order).
```cpp
class Solution {
    TreeNode *first = nullptr, *second = nullptr, *prev = nullptr;
public:
    void recoverTree(TreeNode* root) {
        inorder(root);
        swap(first->val, second->val);
    }
    void inorder(TreeNode* node) {
        if (!node) return;
        inorder(node->left);
        if (prev && prev->val > node->val) {
            if (!first) first = prev;
            second = node;
        }
        prev = node;
        inorder(node->right);
    }
};
```

## Problem 5: Range Sum of BST (LC 938)
```cpp
int rangeSumBST(TreeNode* root, int low, int high) {
    if (!root) return 0;
    if (root->val < low) return rangeSumBST(root->right, low, high);
    if (root->val > high) return rangeSumBST(root->left, low, high);
    return root->val + rangeSumBST(root->left, low, high) + rangeSumBST(root->right, low, high);
}
```

## Problem 6: Inorder Successor in BST (LC 285)
```cpp
TreeNode* inorderSuccessor(TreeNode* root, TreeNode* p) {
    TreeNode* successor = nullptr;
    while (root) {
        if (root->val > p->val) { successor = root; root = root->left; }
        else root = root->right;
    }
    return successor;
}
```

## Problem 7: Count of Smaller Numbers After Self (LC 315)
**Pattern**: BST-like structure (BIT or merge sort). Here's augmented BST approach:
```cpp
class Solution {
public:
    vector<int> countSmaller(vector<int>& nums) {
        int n = nums.size();
        vector<int> result(n), sorted_idx(n);
        iota(sorted_idx.begin(), sorted_idx.end(), 0);
        mergeSort(nums, sorted_idx, result, 0, n-1);
        return result;
    }
    void mergeSort(vector<int>& nums, vector<int>& idx, vector<int>& result, int lo, int hi) {
        if (lo >= hi) return;
        int mid = lo + (hi-lo)/2;
        mergeSort(nums, idx, result, lo, mid);
        mergeSort(nums, idx, result, mid+1, hi);
        vector<int> merged;
        int i = lo, j = mid+1;
        while (i <= mid && j <= hi) {
            if (nums[idx[i]] <= nums[idx[j]]) { merged.push_back(idx[j++]); }
            else { result[idx[i]] += hi - j + 1; merged.push_back(idx[i++]); }
        }
        while (i <= mid) merged.push_back(idx[i++]);
        while (j <= hi) merged.push_back(idx[j++]);
        copy(merged.begin(), merged.end(), idx.begin() + lo);
    }
};
```
