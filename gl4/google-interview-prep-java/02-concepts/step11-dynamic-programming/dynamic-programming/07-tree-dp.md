# Dynamic Programming - Tree DP

## Pattern: DP on Trees

State: `dp[node]` or `dp[node][state]` = answer for the subtree rooted at node.
**Direction**: Usually bottom-up (leaf → root), computed via post-order DFS.

---

## Template

```java
void dfs(int node, int parent, List<List<Integer>> adj) {
    // Process children first (post-order)
    for (int child : adj.get(node)) {
        if (child == parent) continue;
        dfs(child, node, adj);
        // Combine child's dp into node's dp
        dp[node] = combine(dp[node], dp[child]);
    }
}
```

---

## Problem 1: House Robber III (LC 337)

**State**: For each node, track (rob it, don't rob it)

```java
class Solution {
    public int rob(TreeNode root) {
        int[] res = dfs(root); // {robbed, notRobbed}
        return Math.max(res[0], res[1]);
    }

    int[] dfs(TreeNode node) {
        if (node == null) return new int[]{0, 0};

        int[] left = dfs(node.left);
        int[] right = dfs(node.right);
        int leftRob = left[0], leftSkip = left[1];
        int rightRob = right[0], rightSkip = right[1];

        int rob = node.val + leftSkip + rightSkip;
        int skip = Math.max(leftRob, leftSkip) + Math.max(rightRob, rightSkip);

        return new int[]{rob, skip};
    }
}
```

---

## Problem 2: Binary Tree Maximum Path Sum (LC 124)

**State**: For each node, track max path sum going through it vs max single-branch sum.

```java
class Solution {
    int maxSum = Integer.MIN_VALUE;

    public int maxPathSum(TreeNode root) {
        dfs(root);
        return maxSum;
    }

    int dfs(TreeNode node) {
        if (node == null) return 0;

        int left = Math.max(0, dfs(node.left));
        int right = Math.max(0, dfs(node.right));

        maxSum = Math.max(maxSum, node.val + left + right); // path through node
        return node.val + Math.max(left, right); // best single branch to offer parent
    }
}
```

---

## Problem 3: Diameter of Binary Tree (LC 543)

```java
class Solution {
    int diameter = 0;

    public int diameterOfBinaryTree(TreeNode root) {
        depth(root);
        return diameter;
    }

    int depth(TreeNode node) {
        if (node == null) return 0;
        int left = depth(node.left);
        int right = depth(node.right);
        diameter = Math.max(diameter, left + right);
        return 1 + Math.max(left, right);
    }
}
```

---

## Problem 4: Binary Tree Cameras (LC 968)

**State**: Each node is in one of 3 states:
- 0: needs coverage
- 1: has camera
- 2: covered (by child's camera)

```java
class Solution {
    int cameras = 0;

    public int minCameraCover(TreeNode root) {
        if (dfs(root) == 0) cameras++;
        return cameras;
    }

    int dfs(TreeNode node) {
        if (node == null) return 2; // null nodes are "covered"

        int left = dfs(node.left);
        int right = dfs(node.right);

        if (left == 0 || right == 0) {
            cameras++;
            return 1; // place camera here
        }
        if (left == 1 || right == 1) {
            return 2; // covered by child's camera
        }
        return 0; // needs coverage from parent
    }
}
```

---

## Problem 5: Longest Path With Different Adjacent Characters (LC 2246)

```java
class Solution {
    int ans = 0;

    public int longestPath(int[] parent, String s) {
        int n = parent.length;
        List<List<Integer>> children = new ArrayList<>();
        for (int i = 0; i < n; i++) children.add(new ArrayList<>());
        for (int i = 1; i < n; i++) children.get(parent[i]).add(i);
        dfs(0, children, s);
        return ans;
    }

    int dfs(int node, List<List<Integer>> children, String s) {
        int longest = 0, secondLongest = 0;

        for (int child : children.get(node)) {
            int childLen = dfs(child, children, s);
            if (s.charAt(child) == s.charAt(node)) continue; // can't extend through same char

            if (childLen > longest) {
                secondLongest = longest;
                longest = childLen;
            } else if (childLen > secondLongest) {
                secondLongest = childLen;
            }
        }

        ans = Math.max(ans, longest + secondLongest + 1);
        return longest + 1;
    }
}
```

---

## Problem 6: Maximum Sum BST in Binary Tree (LC 1373)

```java
class Solution {
    int maxSum = 0;

    public int maxSumBST(TreeNode root) {
        dfs(root);
        return maxSum;
    }

    // returns {isBST (1/0), min_val, max_val, sum}
    int[] dfs(TreeNode node) {
        if (node == null) return new int[]{1, Integer.MAX_VALUE, Integer.MIN_VALUE, 0};

        int[] l = dfs(node.left);
        int[] r = dfs(node.right);
        boolean leftBST = l[0] == 1, rightBST = r[0] == 1;
        int leftMin = l[1], leftMax = l[2], leftSum = l[3];
        int rightMin = r[1], rightMax = r[2], rightSum = r[3];

        if (leftBST && rightBST && leftMax < node.val && node.val < rightMin) {
            int sum = leftSum + rightSum + node.val;
            maxSum = Math.max(maxSum, sum);
            return new int[]{1, Math.min(leftMin, node.val), Math.max(rightMax, node.val), sum};
        }
        return new int[]{0, 0, 0, 0};
    }
}
```

---

## Problem 7: Tree DP on General Trees (Unrooted)

### Maximum Distance Between Nodes (Tree Diameter)

```java
static int diameter;

static int treeDiameter(List<List<Integer>> adj) {
    int n = adj.size();
    diameter = 0;
    int[] depth = new int[n];

    treeDfs(0, -1, adj, depth);
    return diameter;
}

static void treeDfs(int node, int parent, List<List<Integer>> adj, int[] depth) {
    int max1 = 0, max2 = 0;
    for (int child : adj.get(node)) {
        if (child == parent) continue;
        treeDfs(child, node, adj, depth);
        int d = depth[child] + 1;
        if (d > max1) { max2 = max1; max1 = d; }
        else if (d > max2) max2 = d;
    }
    depth[node] = max1;
    diameter = Math.max(diameter, max1 + max2);
}
```

---

## Problem 8: Rerooting Technique (LC 834 - Sum of Distances)

**Problem**: For each node, find sum of distances to all other nodes.
**Pattern**: Two DFS passes — first compute answer for root, then propagate to children.

```java
class Solution {
    List<List<Integer>> adj;
    int[] subtreeSize, ans;
    int n;

    public int[] sumOfDistancesInTree(int n, int[][] edges) {
        this.n = n;
        adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }

        subtreeSize = new int[n];
        Arrays.fill(subtreeSize, 1);
        ans = new int[n];

        dfs1(0, -1);
        dfs2(0, -1);
        return ans;
    }

    // DFS 1: compute subtree sizes and answer for root 0
    void dfs1(int node, int parent) {
        for (int child : adj.get(node)) {
            if (child == parent) continue;
            dfs1(child, node);
            subtreeSize[node] += subtreeSize[child];
            ans[0] += subtreeSize[child]; // each node in subtree contributes 1 to distance
        }
    }

    // DFS 2: reroot — when moving from parent to child:
    // nodes in child's subtree get 1 closer, all others get 1 farther
    void dfs2(int node, int parent) {
        for (int child : adj.get(node)) {
            if (child == parent) continue;
            ans[child] = ans[node] - subtreeSize[child] + (n - subtreeSize[child]);
            dfs2(child, node);
        }
    }
}
```

---

## Problem 9: Count Good Nodes / Subtree Queries

### Number of Nodes in Sub-Tree With Same Label (LC 1519)

```java
class Solution {
    List<List<Integer>> adj;
    int[] ans;
    String labels;

    public int[] countSubTrees(int n, int[][] edges, String labels) {
        this.labels = labels;
        adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }

        ans = new int[n];
        dfs(0, -1);
        return ans;
    }

    int[] dfs(int node, int parent) {
        int[] count = new int[26];
        count[labels.charAt(node) - 'a'] = 1;

        for (int child : adj.get(node)) {
            if (child == parent) continue;
            int[] childCount = dfs(child, node);
            for (int i = 0; i < 26; i++) count[i] += childCount[i];
        }

        ans[node] = count[labels.charAt(node) - 'a'];
        return count;
    }
}
```

---

## Problem 10: Tree DP with States

### Paint Houses on Tree (k colors, adjacent nodes different)

```java
// dp[node][color] = min cost to paint subtree rooted at node, with node painted color
void dfs(int node, int parent, List<List<Integer>> adj, int[][] cost) {
    int k = cost[node].length;
    for (int c = 0; c < k; c++) dp[node][c] = cost[node][c];

    for (int child : adj.get(node)) {
        if (child == parent) continue;
        dfs(child, node, adj, cost);

        for (int c = 0; c < k; c++) {
            int minChild = Integer.MAX_VALUE;
            for (int cc = 0; cc < k; cc++) {
                if (cc != c) minChild = Math.min(minChild, dp[child][cc]);
            }
            dp[node][c] += minChild;
        }
    }
}
```

---

## Tree DP Patterns Summary

| Pattern | State | Key Insight |
|---------|-------|-------------|
| Take/Skip | dp[node][0/1] | Similar to House Robber on tree |
| Path through node | Return single branch, update global with both | Max path sum pattern |
| Rerooting | Two passes: compute root, then propagate | ans[child] = f(ans[parent]) |
| Subtree aggregation | Return aggregate from subtree | Post-order merging |
| Multi-state | dp[node][state] | Each node has discrete choices |
| Diameter | Track two longest branches | Update global at each node |
