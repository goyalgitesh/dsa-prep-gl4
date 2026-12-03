# Trees - Advanced Problems

## Problem 1: Binary Tree Cameras (LC 968)
**Pattern**: Greedy bottom-up. Each node is in one of 3 states: has camera, covered, not covered.
```java
class Solution {
    private int cameras = 0;

    public int minCameraCover(TreeNode root) {
        if (dfs(root) == 0) cameras++;
        return cameras;
    }

    // 0=not covered, 1=has camera, 2=covered
    int dfs(TreeNode node) {
        if (node == null) return 2;
        int l = dfs(node.left), r = dfs(node.right);
        if (l == 0 || r == 0) { cameras++; return 1; }
        if (l == 1 || r == 1) return 2;
        return 0;
    }
}
```

## Problem 2: Sum of Distances in Tree (LC 834)
**Pattern**: Rerooting technique. First DFS computes answer for root; second DFS propagates to all nodes.
```java
class Solution {
    private List<List<Integer>> adj;
    private int[] count, result;
    private int n;

    public int[] sumOfDistancesInTree(int n, int[][] edges) {
        this.n = n;
        adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        count = new int[n];
        Arrays.fill(count, 1);
        result = new int[n];

        dfs1(0, -1);
        dfs2(0, -1);
        return result;
    }

    // First DFS: compute subtree sizes and distance sum for root 0
    private void dfs1(int u, int parent) {
        for (int v : adj.get(u)) if (v != parent) {
            dfs1(v, u);
            count[u] += count[v];
            result[u] += result[v] + count[v];
        }
    }

    // Second DFS: reroot — when moving root from u to v:
    // nodes in v's subtree get 1 closer, nodes outside get 1 farther
    private void dfs2(int u, int parent) {
        for (int v : adj.get(u)) if (v != parent) {
            result[v] = result[u] - count[v] + (n - count[v]);
            dfs2(v, u);
        }
    }
}
```

## Problem 3: Vertical Order Traversal (LC 987)
```java
class Solution {
    public List<List<Integer>> verticalTraversal(TreeNode root) {
        // col → row → values (TreeMaps keep col and row sorted; the value list is sorted below, like a multiset)
        TreeMap<Integer, TreeMap<Integer, List<Integer>>> grid = new TreeMap<>();
        Queue<Object[]> q = new ArrayDeque<>(); // {node, row, col}
        q.offer(new Object[]{root, 0, 0});
        while (!q.isEmpty()) {
            Object[] cur = q.poll();
            TreeNode node = (TreeNode) cur[0];
            int row = (int) cur[1], col = (int) cur[2];
            grid.computeIfAbsent(col, k -> new TreeMap<>())
                .computeIfAbsent(row, k -> new ArrayList<>()).add(node.val);
            if (node.left != null) q.offer(new Object[]{node.left, row + 1, col - 1});
            if (node.right != null) q.offer(new Object[]{node.right, row + 1, col + 1});
        }
        List<List<Integer>> result = new ArrayList<>();
        for (TreeMap<Integer, List<Integer>> rows : grid.values()) {
            List<Integer> column = new ArrayList<>();
            for (List<Integer> vals : rows.values()) {
                Collections.sort(vals);
                column.addAll(vals);
            }
            result.add(column);
        }
        return result;
    }
}
```

## Problem 4: House Robber III (LC 337) — Tree DP
```java
class Solution {
    public int rob(TreeNode root) { int[] r = dfs(root); return Math.max(r[0], r[1]); }

    // returns {with, without}
    int[] dfs(TreeNode node) {
        if (node == null) return new int[]{0, 0};
        int[] l = dfs(node.left);
        int[] r = dfs(node.right);
        int robThis = node.val + l[1] + r[1];
        int skipThis = Math.max(l[0], l[1]) + Math.max(r[0], r[1]);
        return new int[]{robThis, skipThis};
    }
}
```

## Problem 5: Distribute Coins in Binary Tree (LC 979)
```java
class Solution {
    private int moves = 0;

    public int distributeCoins(TreeNode root) { dfs(root); return moves; }

    int dfs(TreeNode node) {
        if (node == null) return 0;
        int left = dfs(node.left), right = dfs(node.right);
        moves += Math.abs(left) + Math.abs(right);
        return node.val - 1 + left + right;
    }
}
```

## Problem 6: Maximum Sum BST in Binary Tree (LC 1373)
```java
class Solution {
    private int result = 0;

    public int maxSumBST(TreeNode root) { dfs(root); return result; }

    // returns {isBST (1/0), min, max, sum}
    int[] dfs(TreeNode node) {
        if (node == null) return new int[]{1, Integer.MAX_VALUE, Integer.MIN_VALUE, 0};
        int[] l = dfs(node.left);
        int[] r = dfs(node.right);
        if (l[0] == 1 && r[0] == 1 && l[2] < node.val && node.val < r[1]) {
            int sum = l[3] + r[3] + node.val;
            result = Math.max(result, sum);
            return new int[]{1, Math.min(l[1], node.val), Math.max(r[2], node.val), sum};
        }
        return new int[]{0, 0, 0, 0};
    }
}
```
