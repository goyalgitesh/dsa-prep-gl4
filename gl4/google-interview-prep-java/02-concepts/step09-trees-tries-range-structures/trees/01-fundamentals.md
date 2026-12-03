# Trees - Fundamentals

## Tree Node Definition

```java
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }   // left and right default to null
}
```

## Traversal Templates

### Inorder (Left, Root, Right) — gives sorted order for BST
```java
void inorder(TreeNode root, List<Integer> result) {
    if (root == null) return;
    inorder(root.left, result);
    result.add(root.val);
    inorder(root.right, result);
}
```

### Preorder (Root, Left, Right) — used for serialization
```java
void preorder(TreeNode root, List<Integer> result) {
    if (root == null) return;
    result.add(root.val);
    preorder(root.left, result);
    preorder(root.right, result);
}
```

### Postorder (Left, Right, Root) — used for deletion, bottom-up computation
```java
void postorder(TreeNode root, List<Integer> result) {
    if (root == null) return;
    postorder(root.left, result);
    postorder(root.right, result);
    result.add(root.val);
}
```

### Level-Order (BFS)
```java
List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> result = new ArrayList<>();
    if (root == null) return result;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int sz = q.size();
        List<Integer> level = new ArrayList<>();
        while (sz-- > 0) {
            TreeNode node = q.poll();
            level.add(node.val);
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        result.add(level);
    }
    return result;
}
```

### Iterative Inorder (using stack)
```java
List<Integer> inorderIterative(TreeNode root) {
    List<Integer> result = new ArrayList<>();
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode curr = root;
    while (curr != null || !st.isEmpty()) {
        while (curr != null) { st.push(curr); curr = curr.left; }
        curr = st.pop();
        result.add(curr.val);
        curr = curr.right;
    }
    return result;
}
```

## Two Recursive Patterns

### Top-Down (pass info from parent to children)
```java
void topDown(TreeNode node, int parentInfo) {
    if (node == null) return;
    // use parentInfo to compute something for this node
    topDown(node.left, updatedInfo);
    topDown(node.right, updatedInfo);
}
```

### Bottom-Up (return info from children to parent)
```java
int bottomUp(TreeNode node) {
    if (node == null) return baseCase;
    int leftResult = bottomUp(node.left);
    int rightResult = bottomUp(node.right);
    return combine(leftResult, rightResult, node.val);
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
