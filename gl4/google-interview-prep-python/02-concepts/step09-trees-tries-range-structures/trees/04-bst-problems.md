# Trees - BST Problems

## Problem 1: Convert Sorted Array to BST (LC 108)
```python
def sortedArrayToBST(nums: list[int]) -> Optional[TreeNode]:
    return build(nums, 0, len(nums) - 1)

def build(nums: list[int], lo: int, hi: int) -> Optional[TreeNode]:
    if lo > hi:
        return None
    mid = lo + (hi - lo) // 2
    node = TreeNode(nums[mid])
    node.left = build(nums, lo, mid - 1)
    node.right = build(nums, mid + 1, hi)
    return node
```

## Problem 2: Delete Node in BST (LC 450)
```python
def deleteNode(root: Optional[TreeNode], key: int) -> Optional[TreeNode]:
    if not root:
        return None
    if key < root.val:
        root.left = deleteNode(root.left, key)
    elif key > root.val:
        root.right = deleteNode(root.right, key)
    else:
        if not root.left:
            return root.right
        if not root.right:
            return root.left
        succ = root.right
        while succ.left:
            succ = succ.left
        root.val = succ.val
        root.right = deleteNode(root.right, succ.val)
    return root
```

## Problem 3: Trim BST (LC 669)
```python
def trimBST(root: Optional[TreeNode], low: int, high: int) -> Optional[TreeNode]:
    if not root:
        return None
    if root.val < low:
        return trimBST(root.right, low, high)
    if root.val > high:
        return trimBST(root.left, low, high)
    root.left = trimBST(root.left, low, high)
    root.right = trimBST(root.right, low, high)
    return root
```

## Problem 4: Recover Binary Search Tree (LC 99)
**Pattern**: Inorder traversal finds two swapped nodes (violations of sorted order).
```python
class Solution:
    def __init__(self):
        self.first = self.second = self.prev = None

    def recoverTree(self, root: Optional[TreeNode]) -> None:
        self.inorder(root)
        self.first.val, self.second.val = self.second.val, self.first.val

    def inorder(self, node: Optional[TreeNode]) -> None:
        if not node:
            return
        self.inorder(node.left)
        if self.prev and self.prev.val > node.val:
            if not self.first:
                self.first = self.prev
            self.second = node
        self.prev = node
        self.inorder(node.right)
```

## Problem 5: Range Sum of BST (LC 938)
```python
def rangeSumBST(root: Optional[TreeNode], low: int, high: int) -> int:
    if not root:
        return 0
    if root.val < low:
        return rangeSumBST(root.right, low, high)
    if root.val > high:
        return rangeSumBST(root.left, low, high)
    return root.val + rangeSumBST(root.left, low, high) + rangeSumBST(root.right, low, high)
```

## Problem 6: Inorder Successor in BST (LC 285)
```python
def inorderSuccessor(root: Optional[TreeNode], p: TreeNode) -> Optional[TreeNode]:
    successor = None
    while root:
        if root.val > p.val:
            successor = root
            root = root.left
        else:
            root = root.right
    return successor
```

## Problem 7: Count of Smaller Numbers After Self (LC 315)
**Pattern**: BST-like structure (BIT or merge sort). Here's augmented BST approach:
```python
class Solution:
    def countSmaller(self, nums: list[int]) -> list[int]:
        n = len(nums)
        result = [0] * n
        sorted_idx = list(range(n))
        self.mergeSort(nums, sorted_idx, result, 0, n - 1)
        return result

    def mergeSort(self, nums: list[int], idx: list[int], result: list[int],
                  lo: int, hi: int) -> None:
        if lo >= hi:
            return
        mid = lo + (hi - lo) // 2
        self.mergeSort(nums, idx, result, lo, mid)
        self.mergeSort(nums, idx, result, mid + 1, hi)
        merged = []
        i, j = lo, mid + 1
        while i <= mid and j <= hi:
            if nums[idx[i]] <= nums[idx[j]]:
                merged.append(idx[j])
                j += 1
            else:
                result[idx[i]] += hi - j + 1
                merged.append(idx[i])
                i += 1
        while i <= mid:
            merged.append(idx[i])
            i += 1
        while j <= hi:
            merged.append(idx[j])
            j += 1
        idx[lo:lo + len(merged)] = merged
```
