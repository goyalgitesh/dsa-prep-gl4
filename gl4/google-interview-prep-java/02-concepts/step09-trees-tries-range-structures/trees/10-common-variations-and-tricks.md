# Trees - Common Variations & Tricks

## Trick 1: Morris Traversal (O(1) Space Inorder)

```java
void morrisInorder(TreeNode root) {
    TreeNode curr = root;
    while (curr != null) {
        if (curr.left == null) {
            visit(curr); // process node
            curr = curr.right;
        } else {
            TreeNode pred = curr.left;
            while (pred.right != null && pred.right != curr)
                pred = pred.right;
            if (pred.right == null) {
                pred.right = curr; // create thread
                curr = curr.left;
            } else {
                pred.right = null; // remove thread
                visit(curr);
                curr = curr.right;
            }
        }
    }
}
```

## Trick 2: Iterative Preorder with Stack

```java
List<Integer> preorder(TreeNode root) {
    List<Integer> result = new ArrayList<>();
    if (root == null) return result;
    Deque<TreeNode> st = new ArrayDeque<>(); st.push(root);
    while (!st.isEmpty()) {
        TreeNode node = st.pop();
        result.add(node.val);
        if (node.right != null) st.push(node.right); // right first (LIFO)
        if (node.left != null) st.push(node.left);
    }
    return result;
}
```

## Trick 3: Level-Order with Null Markers (for serialization)

```java
// Encode tree structure by inserting nulls:
// (ArrayDeque rejects null elements: use LinkedList here, or a sentinel node)
Queue<TreeNode> q = new LinkedList<>(); q.offer(root);
while (!q.isEmpty()) {
    TreeNode node = q.poll();
    if (node != null) {
        result.add(node.val);
        q.offer(node.left);
        q.offer(node.right);
    } else {
        result.add(NULL_MARKER);
    }
}
```

## Trick 4: Dummy/Sentinel Node

```java
// For "flatten to linked list" or building lists from tree:
TreeNode dummy = new TreeNode(0);
TreeNode tail = dummy;
// ... traverse and append to tail ...
return dummy.right; // (the C++ version used a `next` field; here the chain is linked via right)
```

## Trick 5: Parent Pointer Map

When you need to traverse "upward" in a tree:
```java
Map<TreeNode, TreeNode> parent = new HashMap<>();
void buildParent(TreeNode node, TreeNode par) {
    if (node == null) return;
    parent.put(node, par);
    buildParent(node.left, node);
    buildParent(node.right, node);
}
```

## Trick 6: Width Indexing for Level Problems

```java
// Assign position indices: root=0, left=2*pos, right=2*pos+1
// Useful for: Maximum Width (LC 662), Vertical Order
// Use long (or offset by the level's first index) to avoid overflow
Queue<Object[]> q = new ArrayDeque<>(); // {node, position as Long}
q.offer(new Object[]{root, 0L});
```

## Trick 7: Boundary Traversal

```java
// Left boundary (top-down, exclude leaf)
// Leaves (left-to-right)  
// Right boundary (bottom-up, exclude leaf)
// Three separate passes cover the boundary
```

## Trick 8: Convert Tree Problem to Graph

For problems needing "distance from any node" or "shortest path between nodes":
```java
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
| Include/Exclude | `int[]` pair | - |
| Camera Cover | `int` (state enum) | `int cameras` |
| Distribute Coins | `int` (excess flow) | `int moves` |
| Sum of Distances | `void` (use arrays) | `int[] result` |
