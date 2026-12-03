# Annotated Tree Solutions -- Heavily Commented with Inline Visualization

This file contains 6 key tree problems with extensive comments and ASCII-art
visualizations at each logical step. The goal: understand the algorithm purely
from code + comments, without needing an external explanation.

---

## 1. Binary Tree Maximum Path Sum (LC 124)

**Key Insight:** A "path" connects any two nodes via their ancestors. The max
path through a node = node.val + best-left-chain + best-right-chain. But when
we RETURN to the parent, we can only offer ONE side (we can't fork).

### Visual Example

```
Tree:       -10
           /    \
          9      20
                /  \
               15    7
```

Answer: 15 + 20 + 7 = 42. The path goes 15 -> 20 -> 7 (doesn't include root).

### Complete Java Solution

```java
class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int val) { this.val = val; }
}

class Solution {
    public int maxPathSum(TreeNode root) {
        // Java has no int& parameters: a one-element array acts as the shared reference
        int[] globalMax = {Integer.MIN_VALUE};  // Track the best COMPLETE path found anywhere
        dfs(root, globalMax);
        return globalMax[0];
    }

    // Returns: the max "single-arm" gain starting from `node` going downward.
    // This is what the PARENT can use (parent can only extend one direction).
    //
    // Side effect: updates globalMax with the best FULL path through `node`
    // (left-arm + node + right-arm). This full path can't be extended further
    // up because it already forks at `node`.
    private int dfs(TreeNode node, int[] globalMax) {
        // BASE CASE: null contributes nothing
        if (node == null) return 0;

        // --- RECURSIVE CALLS ---
        // Get the best single-arm gain from left subtree.
        // If negative, we clamp to 0 (better to not take that path at all).
        int leftGain = Math.max(0, dfs(node.left, globalMax));

        // Same for right subtree.
        int rightGain = Math.max(0, dfs(node.right, globalMax));

        // --- UPDATE GLOBAL ---
        // The best COMPLETE path passing through THIS node uses BOTH arms.
        // This is a "full path" -- it can't be extended to the parent because
        // it already branches left AND right.
        //
        //       leftGain
        //           \
        //          [node]       <-- full path = leftGain + node.val + rightGain
        //           /
        //       rightGain
        //
        int fullPathThroughNode = node.val + leftGain + rightGain;
        globalMax[0] = Math.max(globalMax[0], fullPathThroughNode);

        // --- RETURN TO PARENT ---
        // We can only offer ONE arm to the parent (can't fork).
        // Pick the better arm and add current node's value.
        //
        //     parent
        //       |
        //     [node]           <-- return: node.val + max(leftGain, rightGain)
        //      / \
        //   left  right        (parent only gets to use one of these)
        //
        return node.val + Math.max(leftGain, rightGain);
    }
}
```

### DRY RUN

```
Tree:      1
          / \
         2   3
        /
       4

Step-by-step (post-order traversal):

1) dfs(4):
   - left = 0 (null), right = 0 (null)
   - fullPath = 4 + 0 + 0 = 4  --> globalMax = 4
   - RETURNS 4 + max(0,0) = 4  (to parent node 2)

2) dfs(2):
   - leftGain = dfs(4) = 4
   - rightGain = 0 (null)
   - fullPath = 2 + 4 + 0 = 6  --> globalMax = 6
   - RETURNS 2 + max(4,0) = 6  (to parent node 1)

   Recursion state at node 2:
       [1]
       / \
    ->[2]  3       leftGain=4, rightGain=0
      /            fullPath=6, returns 6
    [4]

3) dfs(3):
   - left = 0 (null), right = 0 (null)
   - fullPath = 3 + 0 + 0 = 3  --> globalMax stays 6
   - RETURNS 3 + max(0,0) = 3  (to parent node 1)

4) dfs(1):
   - leftGain = 6 (from node 2's chain: 2->4)
   - rightGain = 3 (from node 3)
   - fullPath = 1 + 6 + 3 = 10 --> globalMax = 10  <-- ANSWER
   - RETURNS 1 + max(6,3) = 7  (not used, this is root)

   Final state at root:
       [1]         fullPath = 6 + 1 + 3 = 10
       / \
     [2] [3]       The max path is 4->2->1->3
     /
   [4]

ANSWER: 10 (path: 4 -> 2 -> 1 -> 3)
```

---

## 2. Lowest Common Ancestor (LC 236)

**Key Insight:** Post-order traversal. If a node finds `p` in its left subtree
and `q` in its right subtree (or vice versa), that node IS the LCA. If it only
finds one target, it "bubbles up" that target. The LCA is where both sides
report non-null for the first time.

### Visual Example

```
Tree:       3
           / \
          5   1
         / \ / \
        6  2 0  8
          / \
         7   4

Find LCA(5, 4): Answer is 5 (since 4 is inside 5's subtree)
Find LCA(5, 1): Answer is 3 (one in left subtree, one in right)
```

### Complete Java Solution

```java
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        // BASE CASE 1: We've gone past a leaf -- nothing found here.
        if (root == null) return null;

        // BASE CASE 2: We found one of our targets!
        // Return it immediately -- no need to search deeper.
        // WHY: If the other target is below this node, then this node
        // IS the LCA. If it's elsewhere, our parent will combine results.
        if (root == p || root == q) return root;

        // RECURSE: Ask left and right subtrees if they contain p or q.
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);

        // DECISION LOGIC:
        //
        // Case A: Both sides returned non-null.
        //   --> p is in one subtree, q is in the other.
        //   --> Current node is the LCA (the "meeting point").
        if (left != null && right != null) return root;

        // Case B: Only left returned non-null.
        //   --> Both p and q are in the left subtree (or only one was found
        //       and the other is above us -- but that can't happen since
        //       the problem guarantees both exist in the tree).
        //   --> Bubble up whatever left found.
        //
        // Case C: Only right returned non-null. Same logic, bubble right.
        //
        // Case D: Both null. Neither p nor q is in this subtree. Return null.
        //
        //    [root]
        //    /    \
        //  left   right
        //
        //  If left != null && right == null --> return left (bubble up)
        //  If left == null && right != null --> return right (bubble up)
        //  If both null --> return null (nothing here)
        //  If both non-null --> return root (this IS the LCA)
        //
        return left != null ? left : right;
    }
}
```

### DRY RUN

```
Tree:     1
         / \
        2   3
       /
      4

Find LCA(4, 3):

1) Call LCA(1, p=4, q=3):
   - root=1, not null, not p, not q
   - Go left...

2)   Call LCA(2, p=4, q=3):
     - root=2, not null, not p, not q
     - Go left...

3)     Call LCA(4, p=4, q=3):
       - root=4, root == p!
       - RETURN node 4 immediately (don't recurse deeper)
       
       State:  [1]
              / \
           [2]  [3]
           /
        ->[4]  <-- found p! return 4

4)     Back in LCA(2): left = node4
       - Go right: LCA(null) --> returns null
       - right = null
       - left != null, right == null --> RETURN left (node 4)
       - "Bubble up": node 2 says "I found node 4 below me"

       State:  [1]
              / \
           [2]  [3]       left=4, right=null
           /              return 4 (bubble up)
         [4]

5) Back in LCA(1): left = node4
   - Go right...

6)   Call LCA(3, p=4, q=3):
     - root=3, root == q!
     - RETURN node 3 immediately

7) Back in LCA(1): left = node4, right = node3
   - BOTH non-null! --> This node (1) is the LCA!
   - RETURN node 1

   Final state:
       [1]  <-- LCA! (left found 4, right found 3)
       / \
     [2] [3]
     /
   [4]

ANSWER: Node 1 is the LCA of nodes 4 and 3.
```

---

## 3. Serialize and Deserialize Binary Tree (LC 297)

**Key Insight:** Use preorder traversal. Mark nulls explicitly (e.g., "#").
During deserialization, read tokens in the same preorder sequence. Each "#"
tells us "this child doesn't exist, move on."

### Visual Example

```
Tree:       1
           / \
          2   3
             / \
            4   5

Serialized: "1,2,#,#,3,4,#,#,5,#,#"

Breakdown:
  1        --> visit root
  2        --> visit left child of 1
  #        --> left child of 2 is null
  #        --> right child of 2 is null
  3        --> right child of 1
  4        --> left child of 3
  #,#      --> children of 4 are null
  5        --> right child of 3
  #,#      --> children of 5 are null
```

### Complete Java Solution

```java
import java.util.*;

class Codec {
    // --- SERIALIZE ---
    // Strategy: Preorder traversal, comma-separated, "#" for null.
    public String serialize(TreeNode root) {
        StringBuilder result = new StringBuilder();
        serializeHelper(root, result);
        return result.toString();
    }

    private void serializeHelper(TreeNode node, StringBuilder result) {
        // If null, append the sentinel marker.
        // This is CRITICAL -- without null markers, we can't reconstruct
        // the tree structure unambiguously.
        if (node == null) {
            result.append("#,");
            return;
        }

        // PREORDER: Process current node FIRST (before children).
        // This means during deserialization, the first token we read
        // is always the root of the current subtree.
        result.append(node.val).append(",");

        // Then serialize left subtree, then right subtree.
        // The null markers will tell us exactly where each subtree ends.
        serializeHelper(node.left, result);
        serializeHelper(node.right, result);
    }

    // --- DESERIALIZE ---
    // Strategy: Read tokens in the same preorder sequence.
    // Use a queue (or index) to track our position in the token stream.
    public TreeNode deserialize(String data) {
        Queue<String> tokens = new ArrayDeque<>();

        // Split by comma into tokens.
        for (String token : data.split(",")) {
            if (!token.isEmpty()) {
                tokens.offer(token);
            }
        }

        return deserializeHelper(tokens);
    }

    private TreeNode deserializeHelper(Queue<String> tokens) {
        // Safety check (shouldn't happen with valid input).
        if (tokens.isEmpty()) return null;

        // Grab the next token. In preorder, this is the ROOT of the
        // current subtree.
        String val = tokens.poll();

        // If it's the null marker, this subtree is empty.
        if (val.equals("#")) return null;

        // Create the node for this value.
        TreeNode node = new TreeNode(Integer.parseInt(val));

        // CRITICAL ORDER: Deserialize left FIRST, then right.
        // This must match the order we used during serialization.
        // The recursive call will consume exactly the right number of
        // tokens (thanks to null markers telling us where subtrees end).
        node.left = deserializeHelper(tokens);   // consumes all left subtree tokens
        node.right = deserializeHelper(tokens);  // consumes all right subtree tokens

        return node;
    }
}
```

### DRY RUN

```
Tree:     1
         / \
        2   3
       /
      4

--- SERIALIZATION (preorder traversal) ---

Call serialize(1):
  Output: "1,"
  Call serialize(2):
    Output: "1,2,"
    Call serialize(4):
      Output: "1,2,4,"
      Call serialize(null):  --> "1,2,4,#,"     (left of 4)
      Call serialize(null):  --> "1,2,4,#,#,"   (right of 4)
    Call serialize(null):    --> "1,2,4,#,#,#," (right of 2)
  Call serialize(3):
    Output: "1,2,4,#,#,#,3,"
    Call serialize(null):    --> "1,2,4,#,#,#,3,#,"   (left of 3)
    Call serialize(null):    --> "1,2,4,#,#,#,3,#,#," (right of 3)

Final string: "1,2,4,#,#,#,3,#,#"

--- DESERIALIZATION ---

Tokens queue: [1, 2, 4, #, #, #, 3, #, #]

1) Pop "1" --> create node(1)
   - Recurse left:
   
2)   Pop "2" --> create node(2)
     - Recurse left:
     
3)     Pop "4" --> create node(4)
       - Recurse left:
4)       Pop "#" --> return null   (node 4's left = null)
       - Recurse right:
5)       Pop "#" --> return null   (node 4's right = null)
       - Return node(4)
       
     node(2).left = node(4)
     - Recurse right:
6)     Pop "#" --> return null     (node 2's right = null)
     - Return node(2)

   node(1).left = node(2)
   - Recurse right:
   
7)   Pop "3" --> create node(3)
     - Recurse left:
8)     Pop "#" --> return null     (node 3's left = null)
     - Recurse right:
9)     Pop "#" --> return null     (node 3's right = null)
     - Return node(3)

   node(1).right = node(3)
   Return node(1)

Reconstructed tree:
       1
      / \
     2   3
    /
   4
```

---

## 4. Validate BST (LC 98)

**Key Insight:** At each node, maintain a valid range (low, high). The root has
range (-inf, +inf). When we go left, the upper bound tightens to the current
node's value. When we go right, the lower bound tightens to the current node's
value.

### Visual Example

```
       5            Valid BST?
      / \
     1   6          Node 5: range (-inf, +inf) --> 5 in range? YES
        / \         Node 1: range (-inf, 5)    --> 1 in range? YES
       4   7        Node 6: range (5, +inf)    --> 6 in range? YES
                    Node 4: range (5, 6)       --> 4 in range? NO! (4 < 5)
                    
This is NOT a valid BST because 4 is in right subtree of 5 but 4 < 5.
```

### Complete Java Solution

```java
class Solution {
    public boolean isValidBST(TreeNode root) {
        // Start with the widest possible range.
        // Using long to handle edge case where node value == Integer.MIN_VALUE or Integer.MAX_VALUE.
        return validate(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean validate(TreeNode node, long low, long high) {
        // BASE CASE: An empty tree is a valid BST.
        if (node == null) return true;

        // CHECK CURRENT NODE:
        // The node's value must be STRICTLY within (low, high).
        // Why strict? Because BST doesn't allow duplicates in most definitions,
        // and a left child must be LESS than parent, right must be GREATER.
        //
        //      Allowed range for this node: (low .... high)
        //      node.val must satisfy: low < node.val < high
        //
        if (node.val <= low || node.val >= high) {
            return false;  // Violation! This node breaks BST property.
        }

        // RECURSE LEFT:
        // All nodes in left subtree must be less than current node.
        // So the upper bound tightens: new range is (low, node.val).
        //
        //         [node]  range: (low, high)
        //         /
        //      [left]     range: (low, node.val)  <-- high shrinks!
        //
        boolean leftValid = validate(node.left, low, node.val);

        // RECURSE RIGHT:
        // All nodes in right subtree must be greater than current node.
        // So the lower bound tightens: new range is (node.val, high).
        //
        //         [node]  range: (low, high)
        //             \
        //           [right]   range: (node.val, high)  <-- low grows!
        //
        boolean rightValid = validate(node.right, node.val, high);

        // Both subtrees must be valid for the whole tree to be valid.
        return leftValid && rightValid;
    }
}
```

### DRY RUN

```
Tree:     1
         / \
        2   3
       /
      4

Check if this is a valid BST:

1) validate(1, -INF, +INF):
   - Is -INF < 1 < +INF? YES
   - Go left with range (-INF, 1):

2)   validate(2, -INF, 1):
     - Is -INF < 2 < 1?  NO! 2 >= 1, VIOLATION!
     - RETURN false

     State:
         [1]    range: (-INF, +INF)
         /
      ->[2]    range: (-INF, 1)  --> 2 NOT in range! FAIL
        /
      [4]

3) Back in validate(1): leftValid = false
   - Short-circuit: RETURN false (no need to check right)

ANSWER: false (NOT a valid BST)

---

Now let's try a VALID BST:

Tree:     2
         / \
        1   3

1) validate(2, -INF, +INF):
   - Is -INF < 2 < +INF? YES
   - Go left:

2)   validate(1, -INF, 2):
     - Is -INF < 1 < 2? YES
     - Go left: validate(null) --> true
     - Go right: validate(null) --> true
     - RETURN true

3)   validate(3, 2, +INF):
     - Is 2 < 3 < +INF? YES
     - Go left: validate(null) --> true
     - Go right: validate(null) --> true
     - RETURN true

4) Back in validate(2): leftValid=true, rightValid=true
   - RETURN true

   Bounds visualization:
        [2]         range: (-INF, +INF)
        / \
      [1] [3]       ranges: (-INF, 2) and (2, +INF)
      
   Each node's value fits within its allowed range.

ANSWER: true (valid BST)
```

---

## 5. All Nodes Distance K (LC 863)

**Key Insight:** Trees don't have parent pointers, so we first build a parent
map (child -> parent). Then BFS from the target node, expanding in ALL three
directions (left child, right child, parent) level by level.

### Visual Example

```
Tree:       3
           / \
          5   1
         / \ / \
        6  2 0  8
          / \
         7   4

Target = 5, K = 2
Answer: [7, 4, 1]  (all nodes at distance 2 from node 5)

BFS from 5:
  Distance 0: {5}
  Distance 1: {6, 2, 3}       (children of 5 + parent of 5)
  Distance 2: {7, 4, 1}       (expand from distance-1 nodes)
```

### Complete Java Solution

```java
import java.util.*;

class Solution {
    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        // STEP 1: Build parent map.
        // WHY: A tree node only has pointers to children, not parent.
        //      To BFS in ALL directions (up + down), we need parent info.
        Map<TreeNode, TreeNode> parentMap = new HashMap<>();
        buildParentMap(root, null, parentMap);

        // STEP 2: BFS from target node.
        // Treat the tree as an undirected graph with 3 edges per node:
        //   left child, right child, parent.
        Queue<TreeNode> bfsQueue = new ArrayDeque<>();
        Set<TreeNode> visited = new HashSet<>();  // Don't revisit nodes

        bfsQueue.offer(target);
        visited.add(target);

        int currentDistance = 0;

        while (!bfsQueue.isEmpty()) {
            // If we've reached distance K, all nodes currently in queue
            // are our answer.
            if (currentDistance == k) {
                List<Integer> result = new ArrayList<>();
                while (!bfsQueue.isEmpty()) {
                    result.add(bfsQueue.poll().val);
                }
                return result;
            }

            // Process all nodes at current distance (level-order BFS).
            int levelSize = bfsQueue.size();
            for (int i = 0; i < levelSize; i++) {
                TreeNode curr = bfsQueue.poll();

                // Expand to left child (if exists and not visited).
                if (curr.left != null && !visited.contains(curr.left)) {
                    visited.add(curr.left);
                    bfsQueue.offer(curr.left);
                }

                // Expand to right child (if exists and not visited).
                if (curr.right != null && !visited.contains(curr.right)) {
                    visited.add(curr.right);
                    bfsQueue.offer(curr.right);
                }

                // Expand to parent (if exists and not visited).
                // THIS is why we needed the parent map!
                TreeNode par = parentMap.get(curr);
                if (par != null && !visited.contains(par)) {
                    visited.add(par);
                    bfsQueue.offer(par);
                }
            }

            currentDistance++;  // Move to next BFS level
        }

        return new ArrayList<>();  // K was larger than tree diameter
    }

    // DFS to record each node's parent.
    // We traverse the entire tree once, O(n).
    private void buildParentMap(TreeNode node, TreeNode parent,
                                Map<TreeNode, TreeNode> parentMap) {
        if (node == null) return;

        // Record: "node's parent is `parent`"
        parentMap.put(node, parent);

        // Recurse into children, passing current node as their parent.
        buildParentMap(node.left, node, parentMap);
        buildParentMap(node.right, node, parentMap);
    }
}
```

### DRY RUN

```
Tree:     1
         / \
        2   3
       /
      4

Target = 2, K = 2

--- STEP 1: Build parent map ---

DFS traversal:
  buildParentMap(1, null):  parentMap[1] = null
  buildParentMap(2, 1):     parentMap[2] = 1
  buildParentMap(4, 2):     parentMap[4] = 2
  buildParentMap(3, 1):     parentMap[3] = 1

Parent map:
  4 --> 2
  2 --> 1
  3 --> 1
  1 --> null

--- STEP 2: BFS from target (node 2) ---

Initial: queue = [2], visited = {2}, distance = 0

  Distance 0: queue = [2]
    Not at K=2 yet, expand node 2:
      - left child: 4 (not visited) --> add to queue, visited = {2, 4}
      - right child: null (skip)
      - parent: 1 (not visited) --> add to queue, visited = {2, 4, 1}
    
    BFS state after level 0:
         [1]  <-- added (parent of 2)
         / \
      ->[2]  [3]     target, already visited
       /
     [4]  <-- added (child of 2)

  Distance 1: queue = [4, 1]
    Not at K=2 yet, expand:
    
    Expand node 4:
      - left: null, right: null
      - parent: 2 (already visited, skip)
      
    Expand node 1:
      - left: 2 (already visited, skip)
      - right: 3 (not visited) --> add to queue, visited = {2, 4, 1, 3}
      - parent: null (skip)

    BFS state after level 1:
         [1]
         / \
       [2] [3]  <-- added (right child of 1)
       /
     [4]

  Distance 2: queue = [3]
    currentDistance == K! Return all nodes in queue.
    Result = [3]

ANSWER: [3]

Verification: Distance from node 2 to node 3:
  2 -> 1 -> 3 (two edges) -- correct!
```

---

## 6. House Robber III (LC 337)

**Key Insight:** At each node, we have two choices: ROB it or SKIP it.
- If we ROB this node, we CANNOT rob its children (must skip them).
- If we SKIP this node, we can take the BEST option at each child (rob or skip).

Return a pair {rob, skip} from each subtree. This avoids recomputation.

### Visual Example

```
Tree:       3
           / \
          2   3
           \   \
            3   1

If we rob root (3): can't rob children, so skip both.
  skip(2) + skip(3) = 0 + 0 = 0, plus root = 3. Total = 3.
If we skip root: take best of each child.
  max(rob(2), skip(2)) + max(rob(3), skip(3))
  = max(3, 0) + max(1, 0) = 3 + 1 = 4.
  
Best at root = max(3, 4) = 4. But wait, let's check the full tree...
Actually: Rob 2's right child (3) + rob 3's right child (1) + rob root (3) 
Nope, can't rob root AND grandchildren in same formula -- need full recursion.
Answer: 7 (rob root=3, rob 2's child=3, rob 3's child=1)
```

### Complete Java Solution

```java
class Solution {
    public int rob(TreeNode root) {
        // Get the {rob, skip} pair for the root.
        int[] res = dfs(root);
        int robRoot = res[0], skipRoot = res[1];
        // Answer is the better of robbing or skipping the root.
        return Math.max(robRoot, skipRoot);
    }

    // Returns: {robThisNode, skipThisNode}
    //
    //   robThisNode  = node.val + skip_left + skip_right
    //                  (if we rob this node, MUST skip both children)
    //
    //   skipThisNode = max(rob_left, skip_left) + max(rob_right, skip_right)
    //                  (if we skip this node, each child is independent --
    //                   pick whatever is better for each child)
    //
    private int[] dfs(TreeNode node) {
        // BASE CASE: null node contributes {0, 0}.
        // Can't rob nothing, can't gain from skipping nothing.
        if (node == null) return new int[]{0, 0};

        // Recurse into children first (post-order).
        // Get each child's {rob, skip} pair.
        int[] left = dfs(node.left);
        int[] right = dfs(node.right);
        int robLeft = left[0], skipLeft = left[1];
        int robRight = right[0], skipRight = right[1];

        // OPTION 1: ROB this node.
        // We take node.val, but we MUST skip both children.
        // WHY skip children? Because the problem says adjacent nodes
        // (parent-child) can't both be robbed.
        //
        //       [ROB node]
        //        /      \
        //   [SKIP left] [SKIP right]    <-- forced to skip
        //
        int robThis = node.val + skipLeft + skipRight;

        // OPTION 2: SKIP this node.
        // We don't take node.val. Each child is free to be robbed or skipped
        // independently -- we pick whatever maximizes each subtree.
        //
        //       [SKIP node]
        //        /        \
        //   [BEST left]  [BEST right]   <-- each picks max(rob, skip)
        //
        int skipThis = Math.max(robLeft, skipLeft) + Math.max(robRight, skipRight);

        // Return both options. Our PARENT will decide which to use
        // based on whether the parent itself is robbed or skipped.
        return new int[]{robThis, skipThis};
    }
}
```

### DRY RUN

```
Tree:     1
         / \
        2   3
       /
      4

Post-order traversal (leaves first):

1) dfs(4):
   - left = dfs(null) = {0, 0}
   - right = dfs(null) = {0, 0}
   - robThis = 4 + 0 + 0 = 4   (rob node 4, skip its null children)
   - skipThis = max(0,0) + max(0,0) = 0  (skip node 4, get nothing)
   - RETURN {rob=4, skip=0}
   
   At node 4:
     [4]  -->  {rob=4, skip=0}
     Interpretation: best to rob this leaf (get 4) rather than skip (get 0).

2) dfs(2):
   - left = dfs(4) = {rob=4, skip=0}
   - right = dfs(null) = {0, 0}
   - robThis = 2 + skip_left(0) + skip_right(0) = 2
     ^^ If we rob node 2, we must SKIP node 4, getting 0 from left.
   - skipThis = max(rob_left=4, skip_left=0) + max(0, 0) = 4 + 0 = 4
     ^^ If we skip node 2, we can rob node 4 (getting 4).
   - RETURN {rob=2, skip=4}

   At node 2:
     [2]  -->  {rob=2, skip=4}
      /
    [4]
    Interpretation: better to SKIP node 2 and rob node 4 (get 4)
                    than to rob node 2 (get only 2, forced to skip 4).

3) dfs(3):
   - left = dfs(null) = {0, 0}
   - right = dfs(null) = {0, 0}
   - robThis = 3 + 0 + 0 = 3
   - skipThis = max(0,0) + max(0,0) = 0
   - RETURN {rob=3, skip=0}

   At node 3:
     [3]  -->  {rob=3, skip=0}
     Interpretation: best to rob this leaf.

4) dfs(1):
   - left = dfs(2) = {rob=2, skip=4}
   - right = dfs(3) = {rob=3, skip=0}
   - robThis = 1 + skip_left(4) + skip_right(0) = 1 + 4 + 0 = 5
     ^^ Rob node 1 (get 1), must skip node 2 (but skipping 2 gives 4
        because we can still rob 4!), must skip node 3 (get 0).
   - skipThis = max(2, 4) + max(3, 0) = 4 + 3 = 7
     ^^ Skip node 1, take best of each child:
        left: skip node 2 is better (4 > 2), which means rob node 4.
        right: rob node 3 is better (3 > 0).
   - RETURN {rob=5, skip=7}

   Final state:
       [1]  -->  {rob=5, skip=7}
       / \
     [2] [3]
     /
   [4]

   Answer = max(rob=5, skip=7) = 7

   Optimal strategy: SKIP 1, SKIP 2, ROB 4, ROB 3
   Total = 4 + 3 = 7

   Visual of robbed nodes (marked with *):
       [1]       skip (not robbed)
       / \
     [2] [3]*    skip 2, rob 3 (+3)
     /
   [4]*          rob 4 (+4)
   
   Total: 4 + 3 = 7

ANSWER: 7
```

---

## Summary Table

| Problem | Pattern | What Returns Up | What Updates Globally |
|---------|---------|-----------------|----------------------|
| Max Path Sum | Post-order | Best single arm | Full path (both arms) |
| LCA | Post-order | Found node or null | N/A (result bubbles) |
| Serialize | Preorder | N/A (builds string) | N/A |
| Validate BST | Preorder | bool (valid?) | N/A (short-circuits) |
| Distance K | BFS + parent map | N/A (BFS level) | N/A |
| House Robber III | Post-order | {rob, skip} pair | N/A (result at root) |

---

## Quick Pattern Recognition Guide

**When to use post-order (bottom-up):**
- You need info from children before making a decision at the current node.
- Examples: Max Path Sum, LCA, House Robber III.

**When to use preorder (top-down):**
- You're passing constraints/state DOWN to children.
- Examples: Validate BST (passing bounds), Serialize (encoding visit order).

**When to convert tree to graph:**
- You need to traverse "upward" (toward parent).
- Example: Distance K (BFS needs to go up via parent map).
