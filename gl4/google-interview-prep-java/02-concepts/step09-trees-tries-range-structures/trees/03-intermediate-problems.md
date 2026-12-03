# Trees - Intermediate Problems

## Problem 1: Binary Tree Level Order Traversal (LC 102)
```java
List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> result = new ArrayList<>();
    if (root == null) return result;
    Queue<TreeNode> q = new ArrayDeque<>(); q.offer(root);
    while (!q.isEmpty()) {
        int sz = q.size();
        List<Integer> level = new ArrayList<>();
        while (sz-- > 0) {
            TreeNode n = q.poll();
            level.add(n.val);
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
        result.add(level);
    }
    return result;
}
```

## Problem 2: Validate BST (LC 98)
```java
// Java has no default arguments: call isValidBST(root, Long.MIN_VALUE, Long.MAX_VALUE)
boolean isValidBST(TreeNode root, long lo, long hi) {
    if (root == null) return true;
    if (root.val <= lo || root.val >= hi) return false;
    return isValidBST(root.left, lo, root.val) && isValidBST(root.right, root.val, hi);
}
```

## Problem 3: LCA of Binary Tree (LC 236)
```java
TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    if (root == null || root == p || root == q) return root;
    TreeNode left = lowestCommonAncestor(root.left, p, q);
    TreeNode right = lowestCommonAncestor(root.right, p, q);
    if (left != null && right != null) return root;
    return left != null ? left : right;
}
```

## Problem 4: Binary Tree Right Side View (LC 199)
```java
List<Integer> rightSideView(TreeNode root) {
    List<Integer> result = new ArrayList<>();
    if (root == null) return result;
    Queue<TreeNode> q = new ArrayDeque<>(); q.offer(root);
    while (!q.isEmpty()) {
        int sz = q.size();
        for (int i = 0; i < sz; i++) {
            TreeNode n = q.poll();
            if (i == sz - 1) result.add(n.val);
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
    }
    return result;
}
```

## Problem 5: Construct Binary Tree from Preorder and Inorder (LC 105)
```java
class Solution {
    private Map<Integer, Integer> inMap = new HashMap<>();
    private int preIdx = 0;

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        for (int i = 0; i < inorder.length; i++) inMap.put(inorder[i], i);
        return build(preorder, 0, inorder.length - 1);
    }

    TreeNode build(int[] preorder, int lo, int hi) {
        if (lo > hi) return null;
        int val = preorder[preIdx++];
        TreeNode node = new TreeNode(val);
        int mid = inMap.get(val);
        node.left = build(preorder, lo, mid - 1);
        node.right = build(preorder, mid + 1, hi);
        return node;
    }
}
```

## Problem 6: Flatten Binary Tree to Linked List (LC 114)
```java
void flatten(TreeNode root) {
    TreeNode curr = root;
    while (curr != null) {
        if (curr.left != null) {
            TreeNode rightmost = curr.left;
            while (rightmost.right != null) rightmost = rightmost.right;
            rightmost.right = curr.right;
            curr.right = curr.left;
            curr.left = null;
        }
        curr = curr.right;
    }
}
```

## Problem 7: Serialize and Deserialize Binary Tree (LC 297)
```java
class Codec {
    public String serialize(TreeNode root) {
        if (root == null) return "#";
        return root.val + "," + serialize(root.left) + "," + serialize(root.right);
    }

    public TreeNode deserialize(String data) {
        Queue<String> tokens = new ArrayDeque<>(Arrays.asList(data.split(",")));
        return build(tokens);
    }

    TreeNode build(Queue<String> tokens) {
        String token = tokens.poll();
        if (token.equals("#")) return null;
        TreeNode node = new TreeNode(Integer.parseInt(token));
        node.left = build(tokens);
        node.right = build(tokens);
        return node;
    }
}
```

## Problem 8: Binary Tree Maximum Path Sum (LC 124)
```java
class Solution {
    private int result = Integer.MIN_VALUE;

    public int maxPathSum(TreeNode root) { dfs(root); return result; }

    int dfs(TreeNode node) {
        if (node == null) return 0;
        int left = Math.max(0, dfs(node.left));
        int right = Math.max(0, dfs(node.right));
        result = Math.max(result, left + right + node.val);
        return Math.max(left, right) + node.val;
    }
}
```

## Problem 9: Count Good Nodes in Binary Tree (LC 1448)
```java
// Java has no default arguments: call goodNodes(root, Integer.MIN_VALUE)
int goodNodes(TreeNode root, int maxSoFar) {
    if (root == null) return 0;
    int count = (root.val >= maxSoFar) ? 1 : 0;
    maxSoFar = Math.max(maxSoFar, root.val);
    return count + goodNodes(root.left, maxSoFar) + goodNodes(root.right, maxSoFar);
}
```

## Problem 10: All Nodes Distance K in Binary Tree (LC 863)
```java
class Solution {
    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        Map<TreeNode, TreeNode> parent = new HashMap<>();
        buildParent(root, null, parent);

        Queue<TreeNode> q = new ArrayDeque<>(); q.offer(target);
        Set<TreeNode> visited = new HashSet<>(); visited.add(target);
        int dist = 0;
        while (!q.isEmpty()) {
            if (dist == k) { List<Integer> res = new ArrayList<>(); while (!q.isEmpty()) { res.add(q.poll().val); } return res; }
            int sz = q.size();
            while (sz-- > 0) {
                TreeNode n = q.poll();
                for (TreeNode next : new TreeNode[]{n.left, n.right, parent.get(n)})
                    if (next != null && visited.add(next)) { q.offer(next); }
            }
            dist++;
        }
        return new ArrayList<>();
    }

    void buildParent(TreeNode n, TreeNode p, Map<TreeNode, TreeNode> parent) {
        if (n == null) return;
        parent.put(n, p);
        buildParent(n.left, n, parent);
        buildParent(n.right, n, parent);
    }
}
```
