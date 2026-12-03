# Day 9 (Thu Aug 20) — Trees I: traversal + BST

**Problems:** 102, 98 (**SIM**), 105, 236, 230
**Concepts folder:** `concepts/trees/` — `how-to-solve-any-tree-problem.md`, `04-bst-problems.md`, `07-problem-solving-framework.md`
**Edge audit:** run `03-EDGE-CASE-MASTER.md` on every problem before you call it done.

| LC | Problem | Pattern | Same pattern, small change |
|---|---|---|---|
| 102 | Level Order Traversal | BFS with a frozen level width | 103, 107, 199, 1161, 116, 662 |
| 98 **SIM** | Validate BST | carry a (low, high) bound down | 99, 230, 700, 235 |
| 105 | Build Tree from Preorder + Inorder | inorder index map | 106, 889, 1008, 2196 |
| 236 | Lowest Common Ancestor | report null or a node upward | 235, 2096, 1644 |
| 230 | Kth Smallest in a BST | inorder walk with an early stop | 450, 701, 99 |

**Warm-up (10 min):** re-derive LC 25 (reverse nodes in k-group) from memory. If it does not come out clean, it goes on the AGAIN pile.

**Node type used by every snippet below:**

```java
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode() {}
    TreeNode(int x) { val = x; }
    TreeNode(int x, TreeNode leftChild, TreeNode rightChild) {
        val = x;
        left = leftChild;
        right = rightChild;
    }
}
```

---

## One BFS level template

Six problems today are this skeleton plus one or two changed lines.

```java
Queue<TreeNode> pending = new ArrayDeque<>();
pending.offer(root);

while (!pending.isEmpty()) {
    int nodesInLevel = pending.size();     // frozen BEFORE any child is pushed
    for (int position = 0; position < nodesInLevel; ++position) {
        TreeNode node = pending.poll();
        // consume node here — this line is what decides which problem you solved
        if (node.left  != null) pending.offer(node.left);
        if (node.right != null) pending.offer(node.right);
    }
}
```

`nodesInLevel` is the whole trick. Nodes pushed inside the loop belong to the next level. Freezing the count keeps them out of this one.

---

## Q1. Reading an org chart one management layer at a time · LC 102 — Binary Tree Level Order Traversal

**The problem (as an interviewer would say it)**
You have a company org chart. The CEO sits at the top. Each manager has at most two direct
reports, a left one and a right one. You need to print the chart layer by layer. The CEO's
layer comes first, then all their direct reports, then everyone one step below that. Inside a
layer, print left to right. Return one list per layer.

**Input / Output**
- Input: `root`, the top node of the chart
- Output: a list of lists, one list per layer, each in left-to-right order
- Constraints: 0 <= nodes <= 2000, values -1000..1000

**Example**
```
Input:  root = [3,9,20,null,null,15,7]
Output: [[3],[9,20],[15,7]]
Why:    3 is alone on top, 9 and 20 sit one step down, 15 and 7 two steps down.
```

**How to recognise it (under 2 minutes)**
- "layer", "level", "row", "per depth" -> BFS with a frozen level width.
- "left to right" -> the queue already produces that order.
- One output list per level -> you need the level boundary, so read the queue size first.
- Compare LC 199: same loop, but only the last node of each level is kept.

**The idea in plain words**
Put the root in a queue. Before you drain a level, record how many nodes are in it. Pop
exactly that many nodes and collect their values. Push their children while you go. Those
children belong to the next level.

*Key insight:* the frozen count is the level boundary. Without it, this level's row would
swallow nodes from the next level.

**Approach step by step**
1. Return an empty list when the root is null.
2. Push the root into a queue.
3. While the queue is not empty, set `nodesInLevel` to the queue size.
4. Pop `nodesInLevel` nodes and append each value to the current row.
5. Push every non-null child.
6. Append the finished row to the result.

**Complexity**
- Time: O(n) because each node is enqueued once and dequeued once.
- Space: O(w) because the queue never holds more than one level, where w is the widest level.

**Edge cases to say out loud**
- Null root -> return an empty list, not a list holding one empty row.
- Single node -> one row holding one value.
- Fully skewed tree -> n rows of width 1, and the queue never holds two nodes.
- A null child pushed by mistake -> the frozen count includes a phantom and you dereference null.
- Calling `pending.size()` inside the inner loop -> it changes as you push, so the level leaks.

**Java solution**
```java
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> levels = new ArrayList<>();
        if (root == null) return levels;

        Queue<TreeNode> pending = new ArrayDeque<>();
        pending.offer(root);

        while (!pending.isEmpty()) {
            int nodesInLevel = pending.size();   // frozen before any child is pushed
            List<Integer> currentLevel = new ArrayList<>(nodesInLevel);

            for (int position = 0; position < nodesInLevel; ++position) {
                TreeNode node = pending.poll();
                currentLevel.add(node.val);

                if (node.left  != null) pending.offer(node.left);
                if (node.right != null) pending.offer(node.right);
            }
            levels.add(currentLevel);
        }
        return levels;
    }
}
```

**State-wise dry run**
Input: `root = [3,9,20,null,null,15,7]`

```
      3
     / \
    9  20
       / \
     15   7
```

| Step | node popped | depth | nodesInLevel | currentLevel so far | queue after the pop | What happened |
|---|---|---|---|---|---|---|
| 1 | 3 | 0 | 1 | [3] | 9, 20 | Level 0 drained, both children queued |
| 2 | 9 | 1 | 2 | [9] | 20 | 9 has no children |
| 3 | 20 | 1 | 2 | [9,20] | 15, 7 | Level 1 row finished, children queued |
| 4 | 15 | 2 | 2 | [15] | 7 | Leaf |
| 5 | 7 | 2 | 2 | [15,7] | empty | Level 2 row finished, queue drained |

Answer: **[[3],[9,20],[15,7]]**. At step 2 the frozen count 2 kept 15 and 7 out of the
`[9,20]` row.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 103 — Binary Tree Zigzag Level Order Traversal**: build the row normally, then reverse
  it when the depth is odd.
  ```java
  if (depth % 2 == 1) Collections.reverse(currentLevel);
  ```
- **LC 107 — Binary Tree Level Order Traversal II**: build top down, then reverse the result
  once. Do not insert at the front per level, that copies the whole list each time.
- **LC 199 — Binary Tree Right Side View**: keep the value only when
  `position == nodesInLevel - 1`. The left side view is `position == 0`.
- **LC 1161 — Maximum Level Sum**: add values into a `long levelSum` and keep the best.
  Use a strict `>` so the shallowest level wins a tie.
  ```java
  if (levelSum > bestSum) { bestSum = levelSum; bestDepth = depth; }
  ```
- **LC 116 — Populating Next Right Pointers in Each Node**: after popping, the queue front is
  the next node in this same level exactly while `position < nodesInLevel - 1`. LC 116 uses a
  `Node` type that carries a `next` pointer.
  ```java
  if (position < nodesInLevel - 1) node.next = pending.peek();
  ```
  LC 117 generalises it to any shape. The O(1)-space version walks level `depth` using the
  `next` pointers already wired and stitches level `depth + 1` behind a dummy head.
- **LC 662 — Maximum Width of Binary Tree**: give each node a heap index. The root gets 0. A
  node at index `i` has children `2*i` and `2*i+1`. A level's width is
  `lastIndex - firstIndex + 1`, so the null gaps are counted for free.
  Subtract the row's first index from every index on that row. A left-skewed tree of depth 60
  already pushes `2*i` past `Integer.MAX_VALUE`, and depth 3000 overflows 64 bits. Normalising per row
  keeps every index below the level width.
  ```java
  record Entry(TreeNode node, long index) {}   // node with its heap index

  public int widthOfBinaryTree(TreeNode root) {
      if (root == null) return 0;

      long widest = 0;
      Queue<Entry> pending = new ArrayDeque<>();
      pending.offer(new Entry(root, 0));

      while (!pending.isEmpty()) {
          int nodesInLevel = pending.size();
          long rowStart = pending.peek().index();     // this row's first index
          long firstIndex = 0;
          long lastIndex  = 0;

          for (int position = 0; position < nodesInLevel; ++position) {
              Entry entry = pending.poll();
              TreeNode node = entry.node();
              long rawIndex = entry.index();

              // Java has no unsigned long arithmetic types, but two's complement wraparound
              // makes the subtraction below exact for any row whose width fits in 63 bits.
              long index = rawIndex - rowStart;           // re-root this row at 0
              if (position == 0)                firstIndex = index;
              if (position == nodesInLevel - 1) lastIndex  = index;

              if (node.left  != null) pending.offer(new Entry(node.left,  2 * index));
              if (node.right != null) pending.offer(new Entry(node.right, 2 * index + 1));
          }
          widest = Math.max(widest, lastIndex - firstIndex + 1);
      }
      return (int) widest;
  }
  ```

---

### 45-min SIM — do this one as a full timed interview

Protocol: `01-45MIN-PROTOCOL.md`. Timer on.

## Q2. Auditing a price index after a migration · LC 98 — Validate Binary Search Tree

**The problem (as an interviewer would say it)**
A warehouse stores item prices in a search tree. The rule has two halves. Every price in a
node's left subtree is smaller than that node. Every price in its right subtree is larger. A
migration script rebuilt the tree last night. Check whether the rule still holds at every
node. Return true or false.

**Input / Output**
- Input: `root` of the rebuilt tree
- Output: `true` when the tree obeys the rule everywhere, else `false`
- Constraints: 1 <= nodes <= 10000, values anywhere in the signed 32-bit range

**Example**
```
Input:  root = [5,1,6,null,null,4,7]
Output: false
Why:    4 sits inside 5's right subtree, and 4 is smaller than 5.
```

**How to recognise it (under 2 minutes)**
- "valid BST" -> a bound travels down the tree, it is not a local check.
- The rule names whole subtrees, not children, so ancestors matter.
- Values may be `Integer.MIN_VALUE` or `Integer.MAX_VALUE` -> int sentinels give wrong answers.
- An inorder walk of a valid BST is strictly increasing -> the second solution, and LC 99's skeleton.

**The idea in plain words**
Every node inherits a range from its ancestors. The root may hold any value. Going left
tightens the upper end to the parent's value. Going right tightens the lower end. A node is
legal when its value sits strictly inside its range. Recurse with the tightened range.

*Key insight:* the range is the memory of every ancestor decision. It only ever narrows as
you descend.

**Why comparing a node with only its direct children is wrong**
```
      5
     / \
    1   6
       / \
      4   7
```
Check each parent against its children. 1 < 5, 6 > 5, 4 < 6, 7 > 6. Every local pair passes.
But 4 lies in 5's right subtree, and 4 < 5, so the tree is not a BST. The local check has no
record of the ancestor 5. The `(low, high)` range is that record.

**Approach step by step**
1. Call `withinBounds(root, Long.MIN_VALUE, Long.MAX_VALUE)`.
2. Return true for a null node.
3. Return false when the value is `<= low` or `>= high`.
4. Recurse left with `(low, value)`.
5. Recurse right with `(value, high)`.
6. Return true only when both sides return true.

**Complexity**
- Time: O(n) because each node is checked once.
- Space: O(h) for the recursion stack, which is O(n) on a skewed tree.

**Edge cases to say out loud**
- Null root -> true.
- Single node -> true, including a value of `Integer.MIN_VALUE` or `Integer.MAX_VALUE`.
- Duplicate values anywhere -> false, because both comparisons are strict.
- Ask whether duplicates are allowed. LC 98 says strictly smaller and strictly larger.
- Skewed tree of 10000 nodes -> recursion depth 10000. The iterative inorder version avoids it.
- The `4 under 6` shape above -> use it as your own test case.

**Java solution**
```java
class Solution {
    public boolean isValidBST(TreeNode root) {
        // long bounds, so a node holding Integer.MIN_VALUE or Integer.MAX_VALUE still compares correctly
        return withinBounds(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    // Every value in this subtree must sit strictly between low and high.
    private boolean withinBounds(TreeNode node, long low, long high) {
        if (node == null) return true;

        final long value = node.val;
        if (value <= low || value >= high) return false;   // strict, so duplicates fail

        final boolean leftIsValid  = withinBounds(node.left,  low,   value);
        final boolean rightIsValid = withinBounds(node.right, value, high);
        return leftIsValid && rightIsValid;
    }
}
```

Inorder alternative. It is LC 99's skeleton, so it is worth naming.

```java
boolean isValidBST(TreeNode root) {
    Deque<TreeNode> unvisitedAncestors = new ArrayDeque<>();
    TreeNode current = root;
    long previousValue = Long.MIN_VALUE;

    while (current != null || !unvisitedAncestors.isEmpty()) {
        while (current != null) {
            unvisitedAncestors.push(current);
            current = current.left;
        }
        current = unvisitedAncestors.pop();

        if (current.val <= previousValue) return false;   // not strictly increasing
        previousValue = current.val;
        current = current.right;
    }
    return true;
}
```

**State-wise dry run**
Input: `root = [5,1,6,null,null,4,7]`

```
      5
     / \
    1   6
       / \
      4   7
```

| Step | node | low | high | check | What happened |
|---|---|---|---|---|---|
| 1 | 5 | -inf | +inf | -inf < 5 < +inf | Root fits, descend right with low = 5 |
| 2 | 6 | 5 | +inf | 5 < 6 < +inf | Fits, descend left with high = 6 |
| 3 | 4 | 5 | 6 | 4 <= 5 fails | Value is under the ancestor bound, return false |

Answer: **false**. Step 3 is the row a child-only check would have passed.

Second run, the sentinel case. Input: `root = [-2147483648]`

| Step | node | low | high | check | What happened |
|---|---|---|---|---|---|
| 1 | -2147483648 | Long.MIN_VALUE | Long.MAX_VALUE | bound is smaller than the value | Fits, no children left |

Answer: **true**. An `Integer.MIN_VALUE` sentinel would have compared equal and returned false.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 99 — Recover Binary Search Tree**: the same inorder walk, but record the inversion
  instead of returning false. Full code sits under Q5.
- **LC 230 — Kth Smallest Element in a BST**: the same inorder walk, stopped at the k-th visit.
- **LC 700 — Search in a BST**: the same "which side does the range put me on" descent, done
  iteratively in four lines.
- **LC 235 — Lowest Common Ancestor of a BST**: range thinking applied to two targets at once.
  Code sits under Q4.

---

## Q3. Rebuilding a folder tree from two backup logs · LC 105 — Construct Binary Tree from Preorder and Inorder Traversal

**The problem (as an interviewer would say it)**
A backup tool walked a folder tree twice and wrote two logs. The first log records a folder
before its contents. The second log records the left contents, then the folder, then the right
contents. Every folder name is unique. Rebuild the original tree from the two logs.

**Input / Output**
- Input: `preorder` and `inorder`, two arrays holding the same values
- Output: the root of the rebuilt tree
- Constraints: 1 <= n <= 3000, values -3000..3000, all values unique

**Example**
```
Input:  preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]
Output: [3,9,20,null,null,15,7]
Why:    3 leads preorder so it is the root, and it splits inorder into [9] and [15,20,7].
```

**How to recognise it (under 2 minutes)**
- Two traversal arrays plus "rebuild the tree" -> root from preorder, split from inorder.
- The first value of any preorder slice is that slice's root.
- Unique values -> a value-to-index map is safe.
- A linear search for the root inside inorder makes it O(n^2), so say "index map" early.

**The idea in plain words**
Preorder hands you the root. Find that root inside inorder. Everything to its left is the left
subtree. Everything to its right is the right subtree. Their sizes tell you where each subtree
starts inside preorder.

*Key insight:* preorder lays out `[root][whole left subtree][whole right subtree]`. So the
right subtree's root sits `1 + leftSize` positions past the current root.

**Approach step by step**
1. Build `indexInInorder[value] = position` in one pass.
2. Write `build(inorderLeft, inorderRight, preorderRoot)`.
3. Return null when `inorderLeft > inorderRight`.
4. Read `rootValue = preorder[preorderRoot]` and `splitIndex = indexInInorder[rootValue]`.
5. Set `leftSize = splitIndex - inorderLeft`.
6. Build the left child from `(inorderLeft, splitIndex - 1, preorderRoot + 1)`.
7. Build the right child from `(splitIndex + 1, inorderRight, preorderRoot + 1 + leftSize)`.

**Complexity**
- Time: O(n) because the map is built once and each node costs one call.
- Space: O(n) for the map plus O(h) for the recursion stack.

**Edge cases to say out loud**
- Empty arrays -> null root.
- Single node -> a root with two null children.
- Left chain, `inorder = [3,2,1]` -> `leftSize` is n-1 at the root.
- Right chain, `inorder = [1,2,3]` -> `leftSize` is 0 everywhere.
- Duplicate values -> the split is ambiguous and the map is invalid. Ask about this.
- Arrays of different lengths -> outside the constraints, but validate in production code.

**Java solution**
```java
class Solution {
    private Map<Integer, Integer> indexInInorder = new HashMap<>();   // value -> its position in inorder

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        for (int index = 0; index < inorder.length; ++index)
            indexInInorder.put(inorder[index], index);      // safe because values are unique

        return build(preorder, 0, inorder.length - 1, 0);
    }

    // Builds the subtree whose inorder slice is [inorderLeft, inorderRight].
    // preorder[preorderRoot] is that subtree's root value.
    private TreeNode build(int[] preorder,
                           int inorderLeft, int inorderRight, int preorderRoot) {
        if (inorderLeft > inorderRight) return null;     // empty slice, no node

        final int rootValue  = preorder[preorderRoot];
        final int splitIndex = indexInInorder.get(rootValue);
        final int leftSize   = splitIndex - inorderLeft;

        TreeNode root = new TreeNode(rootValue);
        // preorder here reads: [root][left subtree, leftSize values][right subtree]
        root.left  = build(preorder, inorderLeft,    splitIndex - 1, preorderRoot + 1);
        root.right = build(preorder, splitIndex + 1, inorderRight,   preorderRoot + 1 + leftSize);
        return root;
    }
}
```

**State-wise dry run**
Input: `preorder = [3,9,20,15,7]`, `inorder = [9,3,15,20,7]`,
so `indexInInorder = {9:0, 3:1, 15:2, 20:3, 7:4}`.

Target shape:
```
      3
     / \
    9  20
       / \
     15   7
```

| Step | call (inorderLeft, inorderRight, preorderRoot) | rootValue | splitIndex | leftSize | What happened |
|---|---|---|---|---|---|
| 1 | (0, 4, 0) | 3 | 1 | 1 | Root is 3. Left slice [0,0], right slice [2,4] |
| 2 | (0, 0, 1) | 9 | 0 | 0 | Node 9 built from preorder position 1 |
| 3 | (0, -1, 2) | - | - | - | Empty slice, 9's left child is null |
| 4 | (1, 0, 2) | - | - | - | Empty slice, 9's right child is null |
| 5 | (2, 4, 2) | 20 | 3 | 1 | Right root sits at 0 + 1 + 1 = 2 |
| 6 | (2, 2, 3) | 15 | 2 | 0 | Leaf 15, from 2 + 1 |
| 7 | (1, 1, 4) | - | - | - | Empty slice, 15 has no children |
| 8 | (3, 2, 4) | - | - | - | Empty slice, 15 has no children |
| 9 | (4, 4, 4) | 7 | 4 | 0 | Leaf 7, from 2 + 1 + 1 |

Answer: **[3,9,20,null,null,15,7]**. Step 5 is the offset that matters: skipping the left
subtree in preorder is what `preorderRoot + 1 + leftSize` does.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 106 — Construct Binary Tree from Inorder and Postorder Traversal**: postorder's last
  value is the root. Consume postorder from the back and build the right child first.
- **LC 889 — Construct Binary Tree from Preorder and Postorder Traversal**: no inorder means
  the shape is not unique. Use the left child's value to find the left subtree's end in postorder.
- **LC 1008 — Construct Binary Search Tree from Preorder Traversal**: sorted order is the
  inorder, so no second array is needed. Use Q2's `(low, high)` bounds with a moving cursor.
- **LC 2196 — Create Binary Tree From Descriptions**: map each value to a node and mark every
  child. The root is the value that is never a child.

---

## Q4. Finding the closest shared manager · LC 236 — Lowest Common Ancestor of a Binary Tree

**The problem (as an interviewer would say it)**
An org chart again, but nothing is sorted this time. You get two employees. Find the lowest
manager who has both of them somewhere beneath. A person counts as their own manager, so if
one employee manages the other, the answer is the manager.

**Input / Output**
- Input: `root`, plus node pointers `p` and `q`
- Output: the lowest node that has both `p` and `q` in its subtree
- Constraints: 2 <= nodes <= 100000, values unique, `p != q`, both nodes exist in the tree

**Example**
```
Input:  root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1
Output: 3
Why:    5 and 1 sit on opposite sides of 3, so 3 is the lowest node holding both.
```

**How to recognise it (under 2 minutes)**
- "lowest common ancestor" with no ordering -> search both sides and let a report travel up.
- "a node can be its own ancestor" -> stop as soon as you land on a target.
- Reports arriving from both sides -> this node is the split point, so it is the answer.
- A sorted version exists, LC 235, where you can walk instead of search.

**The idea in plain words**
Each call answers one question. Did you see a target below you? Return null for no. Return the
target itself when you land on it. When both children return something, the two targets are on
opposite sides, so this node is the answer. Otherwise pass up whichever single report exists.

*Key insight:* one return value carries three meanings. Null means nothing found. A target
means one was found. The answer, once found, is passed up unchanged.

**Approach step by step**
1. Return `node` when it is null, `p`, or `q`.
2. Recurse left and store `leftReport`.
3. Recurse right and store `rightReport`.
4. Return `node` when both reports are non-null.
5. Otherwise return whichever report is non-null, or null.

**Complexity**
- Time: O(n) because each node is visited at most once.
- Space: O(h) for the recursion stack.

**Edge cases to say out loud**
- `p` equals `q` -> that node.
- One target is the ancestor of the other -> the ancestor, handled by the early return.
- A target is the root -> the root.
- A target is missing -> this code returns the other target, which is wrong for LC 1644.
- Compare pointers, not values. The general variant allows repeated values.
- Skewed tree -> recursion depth n.

**Java solution**
```java
class Solution {
    // Returns p or q when found, the answer when both were found below, else null.
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;

        TreeNode leftReport  = lowestCommonAncestor(root.left,  p, q);
        TreeNode rightReport = lowestCommonAncestor(root.right, p, q);

        final boolean targetsSplitHere = (leftReport != null && rightReport != null);
        if (targetsSplitHere) return root;                        // I am the answer

        return leftReport != null ? leftReport : rightReport;      // pass the one report up
    }
}
```

**State-wise dry run**
Input: `root = [3,5,1,6,2,0,8,null,null,7,4]`, `p = 5`, `q = 1`

```
          3
        /   \
       5     1
      / \   / \
     6   2 0   8
        / \
       7   4
```

| Step | node visited | leftReport | rightReport | returned | What happened |
|---|---|---|---|---|---|
| 1 | 5 | - | - | 5 | Landed on p, returned at once, subtree never entered |
| 2 | 1 | - | - | 1 | Landed on q, returned at once, subtree never entered |
| 3 | 3 | 5 | 1 | 3 | Reports came from both sides, so 3 is the answer |

Answer: **3**.

Second run, the ancestor case. Input: same tree, `p = 5`, `q = 4`

| Step | node visited | leftReport | rightReport | returned | What happened |
|---|---|---|---|---|---|
| 1 | 5 | - | - | 5 | Landed on p, so 4 below it is never reached |
| 2 | 1 | null | null | null | Neither target under 1, after visiting 0 and 8 |
| 3 | 3 | 5 | null | 5 | One report only, pass it up. 5 is 4's ancestor |

Answer: **5**.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 235 — Lowest Common Ancestor of a Binary Search Tree**: the ordering lets you walk
  instead of search. The split point is the answer. O(h) time, O(1) space.
  ```java
  public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
      while (root != null) {
          final boolean bothSmaller = (p.val < root.val && q.val < root.val);
          final boolean bothLarger  = (p.val > root.val && q.val > root.val);

          if (bothSmaller)     root = root.left;
          else if (bothLarger) root = root.right;
          else                 return root;      // they split here, or root is one of them
      }
      return null;
  }
  ```
- **LC 2096 — Step-By-Step Directions From a Binary Tree Node to Another**: build the
  root-to-node direction string for both targets. Drop the shared prefix, which is the walk
  down to the ancestor. The answer is one `'U'` per remaining step of the start path, then the
  rest of the destination path.
  ```java
  boolean findPath(TreeNode node, int target, StringBuilder path) {
      if (node == null) return false;
      if (node.val == target) return true;

      path.append('L');
      if (findPath(node.left, target, path)) return true;
      path.setCharAt(path.length() - 1, 'R');   // reuse the slot for the other branch
      if (findPath(node.right, target, path)) return true;
      path.deleteCharAt(path.length() - 1);     // backtrack, no target down here
      return false;
  }
  // answer = "U".repeat(startPath.length() - shared) + destinationPath.substring(shared);
  ```
  The `append` and `deleteCharAt(length - 1)` pair is the same enter and leave discipline as LC 437 tomorrow.
- **LC 1644 — Lowest Common Ancestor of a Binary Tree II**: a target may be absent, so count
  what you saw and answer only when both were seen.
  ```java
  class Solution {
      private TreeNode answer = null;

      public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
          search(root, p, q);
          return answer;                       // stays null when a target is missing
      }

      // Returns true when p or q appears in this subtree.
      private boolean search(TreeNode node, TreeNode p, TreeNode q) {
          if (node == null) return false;

          final boolean inLeft  = search(node.left,  p, q);
          final boolean inRight = search(node.right, p, q);
          final boolean isTarget = (node == p || node == q);

          final int targetsHere = (inLeft ? 1 : 0) + (inRight ? 1 : 0) + (isTarget ? 1 : 0);
          if (targetsHere >= 2 && answer == null) answer = node;

          return targetsHere >= 1;
      }
  }
  ```

---

## Q5. The k-th cheapest price in a sorted index · LC 230 — Kth Smallest Element in a BST

**The problem (as an interviewer would say it)**
A store keeps its prices in a binary search tree. Smaller prices go left, larger prices go
right. A dashboard asks for the k-th cheapest price. The tree is large and the dashboard calls
often, so do not build the whole sorted list.

**Input / Output**
- Input: `root` of a BST, and `k`
- Output: the k-th smallest value in the tree
- Constraints: 1 <= k <= n <= 10000, values 0..10000, no duplicates

**Example**
```
Input:  root = [5,3,6,2,4,null,null,1], k = 3
Output: 3
Why:    the sorted order is 1,2,3,4,5,6 and the third value is 3.
```

**How to recognise it (under 2 minutes)**
- "k-th smallest" plus "BST" -> an inorder walk already visits values in ascending order.
- "k-th", not "all" -> stop at the k-th visit instead of finishing the walk.
- Writing it iteratively makes the early stop one line.
- The same walk validates a BST in Q2 and repairs one in LC 99.

**The idea in plain words**
Inorder means left subtree, then the node, then the right subtree. On a BST that produces
ascending values. Dive left and push every node onto a stack. Popping a node is visiting it.
Count the pops and return on the k-th.

*Key insight:* the cost is O(h + k), not O(n). You touch the left spine plus k nodes and
nothing else.

**Approach step by step**
1. Keep a stack and a `current` pointer starting at the root.
2. While `current` is not null, push it and move to its left child.
3. Pop a node. That pop is the next value in ascending order.
4. Increase `visited` and return the value when `visited == k`.
5. Set `current` to the popped node's right child.
6. Repeat while the stack or `current` still holds work.

**Complexity**
- Time: O(h + k) because only the left spine and the first k nodes are touched.
- Space: O(h) for the stack.

**Edge cases to say out loud**
- `k == 1` -> the leftmost node. `k == n` -> the rightmost node.
- Single node with `k == 1` -> that node.
- `k` out of range -> guaranteed valid here, so assert or return a sentinel.
- Left-skewed tree -> the stack holds all n nodes. Right-skewed -> it never holds two.
- Frequent inserts and deletes -> store a subtree size per node, then descend comparing `k`
  against the left size. O(h) per query.
- Duplicates -> LC 230 has none, and "k-th smallest" would need a rank rule.

**Java solution**
```java
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> unvisitedAncestors = new ArrayDeque<>();   // the left spine we still owe a visit
        TreeNode current = root;
        int visited = 0;

        while (current != null || !unvisitedAncestors.isEmpty()) {
            while (current != null) {          // dive as far left as possible
                unvisitedAncestors.push(current);
                current = current.left;
            }

            TreeNode node = unvisitedAncestors.pop();   // a pop is a visit, in ascending order
            ++visited;
            if (visited == k) return node.val;          // early stop, later nodes untouched

            current = node.right;
        }
        return -1;                             // unreachable while 1 <= k <= n
    }
}
```

**State-wise dry run**
Input: `root = [5,3,6,2,4,null,null,1]`, `k = 3`

```
        5
       / \
      3   6
     / \
    2   4
   /
  1
```

| Step | current at the start | stack, bottom to top | node popped | visited | What happened |
|---|---|---|---|---|---|
| 1 | 5 | 5, 3, 2, 1 | - | 0 | Dived left, pushed the whole left spine |
| 2 | null | 5, 3, 2 | 1 | 1 | Visited 1, the smallest value, right child null |
| 3 | null | 5, 3 | 2 | 2 | Visited 2, right child null |
| 4 | null | 5 | 3 | 3 | `visited == k`, return 3 |

Answer: **3**. Node 5 is still on the stack, and 4 and 6 were never visited. That is the
O(h + k) claim made concrete.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 450 — Delete Node in a BST**: search like a BST, then handle three cases. With two
  children, copy the inorder successor's value up and delete the successor.
  ```java
  public TreeNode deleteNode(TreeNode root, int key) {
      if (root == null) return null;                        // key absent, nothing to do

      if (key < root.val)      root.left  = deleteNode(root.left,  key);
      else if (key > root.val) root.right = deleteNode(root.right, key);
      else {
          if (root.left  == null) return root.right;        // 0 or 1 child, splice it up
          if (root.right == null) return root.left;

          TreeNode successor = root.right;                  // leftmost of the right subtree
          while (successor.left != null) successor = successor.left;

          root.val   = successor.val;                       // copy the successor value up
          root.right = deleteNode(root.right, successor.val);
      }
      return root;                                          // caller reassigns its child reference
  }
  ```
- **LC 701 — Insert into a Binary Search Tree**: the same idiom, four lines, no rebalancing.
  ```java
  public TreeNode insertIntoBST(TreeNode root, int value) {
      if (root == null) return new TreeNode(value);          // fell off the tree, insert here
      if (value < root.val) root.left  = insertIntoBST(root.left,  value);
      else                  root.right = insertIntoBST(root.right, value);
      return root;
  }
  ```
- **LC 99 — Recover Binary Search Tree**: exactly two values were swapped. The inorder walk
  then shows one inversion for an adjacent swap and two for a distant swap. Keep the larger
  side of the first inversion and the smaller side of the last.
  ```java
  private TreeNode firstWrong  = null;
  private TreeNode secondWrong = null;
  private TreeNode previous    = null;

  public void recoverTree(TreeNode root) {
      firstWrong = secondWrong = previous = null;
      walkInorder(root);
      if (firstWrong != null && secondWrong != null) {
          int tmp = firstWrong.val;
          firstWrong.val = secondWrong.val;
          secondWrong.val = tmp;
      }
  }

  private void walkInorder(TreeNode node) {
      if (node == null) return;
      walkInorder(node.left);

      final boolean isInversion = (previous != null && previous.val > node.val);
      if (isInversion) {
          if (firstWrong == null) firstWrong = previous;   // first inversion, larger side
          secondWrong = node;                              // last inversion, smaller side
      }
      previous = node;

      walkInorder(node.right);
  }
  ```
  `secondWrong` is assigned on every inversion. That makes the adjacent-swap case fall out of
  the same two lines.

---

## 60-second recap — Day 9

| LC | The one thing to remember |
|---|---|
| 102 | Freeze `nodesInLevel = pending.size()` before draining a level. |
| 103 / 107 / 199 / 1161 / 116 | Same loop. Reverse odd rows, reverse the result, keep the last node, sum the row, wire `next`. |
| 662 | Heap indices `2*i` and `2*i+1`, and subtract the row's first index or you overflow. |
| 98 | Carry `(low, high)` down with `long` bounds. A child-only check misses `4` under `6` inside `5`'s right subtree. |
| 105 | `preorder[preorderRoot]` is the root, the map splits inorder, `leftSize = splitIndex - inorderLeft`. |
| 236 | Null means nothing found, a node means a target, both sides non-null means I am the answer. |
| 235 | A BST lets you walk to the split point in O(1) space. |
| 230 | Iterative inorder, return on the k-th pop. O(h + k), not O(n). |
| 450 / 701 / 99 | Return the new subtree root and let the caller reassign. LC 99 tracks inorder inversions. |

**Audit before you call it done:** null root, single node, `Integer.MIN_VALUE` and `Integer.MAX_VALUE` values,
fully skewed recursion depth, duplicate values, never push a null child.

Log all five in `PROGRESS.md`: recognition time, bugs the dry run caught, verdict. Tomorrow's
warm-up re-derives today's hardest from memory.
