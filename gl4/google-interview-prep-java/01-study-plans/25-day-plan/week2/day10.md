# Day 10 (Fri Aug 21) — Trees II: paths + serialization

**Problems:** 124 (**SIM**), 297, 437, 863, 987
**Briefs (read only):** 834, 1483, 366, 114, 129
**Concepts folder:** `concepts/trees/` — `06-tree-dp.md`, `05-advanced-problems.md`, `10-common-variations-and-tricks.md`
**Edge audit:** run `03-EDGE-CASE-MASTER.md` on every problem before you call it done.

| LC | Problem | Pattern | Same pattern, small change |
|---|---|---|---|
| 124 **SIM** | Maximum Path Sum | return one arm, record both arms | 543, 687, 1522, 2246 |
| 297 | Serialize and Deserialize | preorder plus null markers | 428, 449, 331 |
| 437 | Path Sum III | prefix sums on a root-to-node path | 112, 113, 129, 1448, 988 |
| 863 | All Nodes Distance K | parent map, then BFS | 2096, 1110, 742, 1466 |
| 987 | Vertical Order Traversal | sort key of column, row, value | 314, 662, 102 |

**Warm-up (10 min):** re-derive LC 98 (the `(low, high)` bounds) and LC 236 (the report that
travels up) from memory. Both carry today. LC 124 is the same postorder shape as LC 236, and
LC 437 reuses LC 2096's backtracking.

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

### 45-min SIM — do this one as a full timed interview

Protocol: `01-45MIN-PROTOCOL.md`. Timer on.

## Q1. The best-scoring walk through a trail network · LC 124 — Binary Tree Maximum Path Sum

**The problem (as an interviewer would say it)**
A park lays out its trails as a tree. Each stop has a score. Some scores are negative, because
a stop can charge a toll. A walk goes up one branch and down another, bending at its highest
stop. It never visits a stop twice. A walk must include at least one stop. Find the best total
score of any walk in the park.

**Input / Output**
- Input: `root` of the trail tree
- Output: the largest sum of values along any such walk
- Constraints: 1 <= nodes <= 30000, values -1000..1000

**Example**
```
Input:  root = [-10,9,20,null,null,15,7]
Output: 42
Why:    the walk 15 -> 20 -> 7 sums to 42 and never touches the root.
```

**How to recognise it (under 2 minutes)**
- The path may bend, and need not include the root -> return one arm, record both arms.
- Values can be negative -> a negative arm should be dropped, not added.
- "at least one stop" -> start the best at `Integer.MIN_VALUE`, never at 0.
- Same shape as LC 543, LC 687 and LC 1522.

**The idea in plain words**
Each call reports the best downward walk starting at this node. A parent can only extend one
arm, because a walk cannot fork upward. So the return value uses one arm only. The best walk
that bends at this node uses both arms. That one cannot be extended, so record it in a shared
best instead of returning it.

*Key insight:* return one arm, record both arms. Those are two different values computed at the
same node.

**How negative values are handled**
Clamp each arm at 0 with `max(0, ...)`. An arm whose best downward walk is negative is worth
skipping, and skipping contributes 0. Never clamp the node's own value. Every walk holds at
least one stop, so `node.val + 0 + 0` must stay a candidate. That is what makes an all-negative
tree return its largest single value.

**Approach step by step**
1. Set `best = Integer.MIN_VALUE`.
2. Write `bestDownwardSum(node)` returning 0 for null.
3. Set `leftGain = max(0, bestDownwardSum(node.left))`, and the same for the right.
4. Update `best` with `node.val + leftGain + rightGain`.
5. Return `node.val + max(leftGain, rightGain)`.
6. The answer is `best` after the walk.

**Complexity**
- Time: O(n) because each node is visited once.
- Space: O(h) for the recursion stack.

**Edge cases to say out loud**
- Single node -> its own value, even when negative.
- All values negative -> the largest single value. Starting `best` at 0 fails here.
- One child only -> the missing arm contributes 0.
- The best walk sits deep in one subtree -> handled, because `best` updates at every node.
- Overflow: 30000 nodes times 1000 is about 3 * 10^7, which fits in `int`.

**Java solution**
```java
class Solution {
    private int best;

    public int maxPathSum(TreeNode root) {
        best = Integer.MIN_VALUE;    // not 0: an all-negative tree returns its largest value
        bestDownwardSum(root);
        return best;
    }

    // Returns the best sum of a walk that starts at node and only goes down, one arm.
    // Also records the best walk that bends at node, which uses both arms.
    private int bestDownwardSum(TreeNode node) {
        if (node == null) return 0;                 // an absent subtree contributes nothing

        final int leftGain  = Math.max(0, bestDownwardSum(node.left));   // negative arm is skipped
        final int rightGain = Math.max(0, bestDownwardSum(node.right));

        final int bendingHere = node.val + leftGain + rightGain;         // both arms, recorded
        best = Math.max(best, bendingHere);

        return node.val + Math.max(leftGain, rightGain);                 // one arm, returned
    }
}
```

**State-wise dry run**
Input: `root = [-10,9,20,null,null,15,7]`

```
     -10
     /  \
    9    20
         / \
       15   7
```

One row per visited node, in postorder.

| Step | node | leftGain | rightGain | bend = node + left + right | best | returned = node + max arm | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 9 | 0 | 0 | 9 | 9 | 9 | Leaf, both arms absent |
| 2 | 15 | 0 | 0 | 15 | 15 | 15 | Leaf, 15 beats 9 |
| 3 | 7 | 0 | 0 | 7 | 15 | 7 | Leaf, 7 does not beat 15 |
| 4 | 20 | 15 | 7 | 42 | 42 | 35 | Bend at 20 records 42, returns 20 + 15 |
| 5 | -10 | 9 | 35 | 34 | 42 | 25 | Bend through the root is worse, best stays 42 |

Answer: **42**. Step 4 is the winning row, and the walk 15 -> 20 -> 7 never touches the root.

Second run, the all-negative case. Input: `root = [-2,-1]`

| Step | node | leftGain | rightGain | bend | best | returned | What happened |
|---|---|---|---|---|---|---|---|
| 1 | -1 | 0 | 0 | -1 | -1 | -1 | Leaf, best is -1 |
| 2 | -2 | 0 | 0 | -2 | -1 | -2 | Arm -1 clamped to 0, best stays -1 |

Answer: **-1**. Clamping the arm and not the node is what makes this right.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 543 — Diameter of Binary Tree**: count depth instead of summing values. Return
  `1 + max(leftDepth, rightDepth)` and record `leftDepth + rightDepth`. No clamp is needed,
  because depths are never negative.
- **LC 687 — Longest Univalue Path**: an arm counts only when the child's value equals this
  node's value. Otherwise that arm contributes 0.
- **LC 1522 — Diameter of N-Ary Tree**: keep the top two child depths instead of a left and a
  right.
- **LC 2246 — Longest Path With Different Adjacent Characters**: top two children again, but an
  arm only counts when the labels differ.

---

## Q2. Saving a tree to a file and loading it back · LC 297 — Serialize and Deserialize Binary Tree

**The problem (as an interviewer would say it)**
A cache holds a tree in memory. On restart it must come back with the same values in the same
shape. Write one function that turns the tree into a single string, and one that turns that
string back into the identical tree. You choose the format.

**Input / Output**
- Input: `root` for serialize, a string for deserialize
- Output: a string, then the rebuilt root
- Constraints: 0 <= nodes <= 10000, values -1000..1000

**Example**
```
Input:  root = [1,2,3,null,null,4,5]
Output: "1,2,#,#,3,4,#,#,5,#,#,"  and then the identical tree back
Why:    every missing child is written as #, so the string records the shape too.
```

**How to recognise it (under 2 minutes)**
- "encode and decode, same structure" -> a bare value list is ambiguous, so add null markers.
- Preorder is the right pick, because the first token of a slice is that slice's root.
- Negative and multi-digit values -> you need a real delimiter, not fixed width.
- Reading back needs one shared cursor, because the left subtree eats an unknown token count.

**The idea in plain words**
A list of values alone does not record shape. `[1,2]` could put 2 on either side of 1. Write a
`#` for every null child and the traversal becomes a complete description. Reading back is the
same traversal. Read one token, and if it is `#` the subtree is empty. Otherwise build the node,
then read its left subtree, then its right.

*Key insight:* pass the cursor by reference. The left rebuild may eat a hundred tokens, and the
right rebuild must start where the left one stopped. Pass it by value and both children read the
same token.

**Approach step by step**
1. Serialize in preorder: this node, then left, then right.
2. Write `"#,"` for a null child and `"<value>,"` for a real node.
3. Deserialize with a cursor `int[] position` (a one-element array, or a field) starting at 0, because Java cannot pass an `int` by reference.
4. Read one token and move the cursor past its comma.
5. Return null when the token is `#`.
6. Build the node, then read the left subtree, then the right, in that order.

**Complexity**
- Time: O(n) each way, because each node writes and reads one token.
- Space: O(n) for the string plus O(h) for the recursion stack.

**Edge cases to say out loud**
- Null root -> the string `"#,"`, which must round-trip back to null.
- Single node -> `"1,#,#,"`.
- Negative values -> keep the minus sign and parse the whole token, never digit by digit.
- Marker collision -> `#` never appears inside an integer. Arbitrary strings would need escaping.
- Skewed tree of 10000 nodes -> recursion depth 10000. A level-order writer avoids that.
- Keep the trailing comma, so every token has the same shape and the reader has one rule.

**Java solution**
```java
class Codec {
    // Preorder with explicit null markers, for example "1,2,#,#,3,4,#,#,5,#,#,"
    public String serialize(TreeNode root) {
        StringBuilder encoded = new StringBuilder(64);
        writeNode(root, encoded);
        return encoded.toString();
    }

    public TreeNode deserialize(String data) {
        int[] position = {0};                   // the cursor is the stream position (boxed in an array to share it)
        return readSubtree(data, position);
    }

    private void writeNode(TreeNode node, StringBuilder encoded) {
        if (node == null) {
            encoded.append("#,");               // the marker records a missing child
            return;
        }
        encoded.append(node.val);
        encoded.append(',');
        writeNode(node.left,  encoded);         // preorder: node, then left, then right
        writeNode(node.right, encoded);
    }

    // Reads exactly one token and moves the cursor past its comma.
    private String readToken(String encoded, int[] position) {
        final int comma = encoded.indexOf(',', position[0]);
        String token = encoded.substring(position[0], comma);
        position[0] = comma + 1;                // the caller never rewinds
        return token;
    }

    // Reads as many tokens as this subtree needs. position is shared by reference,
    // so the right child starts exactly where the left child stopped.
    private TreeNode readSubtree(String encoded, int[] position) {
        final String token = readToken(encoded, position);
        if (token.equals("#")) return null;     // one token eaten, empty subtree

        TreeNode node = new TreeNode(Integer.parseInt(token));   // handles negatives and many digits
        node.left  = readSubtree(encoded, position);             // same order as writeNode
        node.right = readSubtree(encoded, position);
        return node;
    }
}
```

**State-wise dry run**
Input: `root = [1,2,3,null,null,4,5]`

```
     1
    / \
   2   3
      / \
     4   5
```

Serialize walks 1, 2, null, null, 3, 4, null, null, 5, null, null and produces
`"1,2,#,#,3,4,#,#,5,#,#,"`. That string is 22 characters long.

Deserialize, one row per `readSubtree` call.

| Step | called for | position before | token | position after | node built | What happened |
|---|---|---|---|---|---|---|
| 1 | root | 0 | 1 | 2 | 1 | Root built, now read its left subtree |
| 2 | 1's left | 2 | 2 | 4 | 2 | Node 2 built |
| 3 | 2's left | 4 | # | 6 | null | Empty subtree, one token eaten |
| 4 | 2's right | 6 | # | 8 | null | Node 2 is complete, return to node 1 |
| 5 | 1's right | 8 | 3 | 10 | 3 | Right child of the root |
| 6 | 3's left | 10 | 4 | 12 | 4 | Node 4 built |
| 7 | 4's left | 12 | # | 14 | null | Empty |
| 8 | 4's right | 14 | # | 16 | null | Node 4 is a leaf |
| 9 | 3's right | 16 | 5 | 18 | 5 | Node 5 built |
| 10 | 5's left | 18 | # | 20 | null | Empty |
| 11 | 5's right | 20 | # | 22 | null | Node 5 is a leaf, string exhausted |

Answer: **the identical tree**, with the cursor stopping at 22, the end of the string. Steps 2
through 4 consumed three tokens before step 5 ran. A cursor passed by value would have restarted
step 5 at position 2 and rebuilt node 2 as the right child.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 449 — Serialize and Deserialize BST**: the ordering removes the need for markers. Write
  plain preorder and rebuild with Day 9's `(low, high)` bounds, using the same cursor. The output
  is strictly shorter.
- **LC 428 — Serialize and Deserialize N-Ary Tree**: replace null markers with a child count per
  node, written as `value,childCount,` followed by that many subtrees. A closing bracket token
  works too.
- **LC 331 — Verify Preorder Serialization of a Binary Tree**: do not build anything. Start with
  one free slot. Every token uses one slot, and every non-null token adds two. The count must
  never hit zero early and must end at exactly zero.
- **LC 105 — Construct Binary Tree from Preorder and Inorder (Day 9)**: the same "first token of
  a preorder slice is the root" idea, with an inorder array standing in for the markers.

---

## Q3. Counting downward routes that hit a target total · LC 437 — Path Sum III

**The problem (as an interviewer would say it)**
A delivery network is laid out as a tree. Each stop adds or subtracts minutes, so values can be
negative. A route must move downward only, from a stop to one of its children. A route may start
at any stop and end at any stop below it. Count the routes whose minutes total exactly the
target.

**Input / Output**
- Input: `root`, and `targetSum`
- Output: the number of downward routes summing to `targetSum`
- Constraints: 0 <= nodes <= 1000, values -10^9..10^9, targetSum -1000..1000

**Example**
```
Input:  root = [10,5,-3,3,2,null,11,3,-2,null,1], targetSum = 8
Output: 3
Why:    the routes are 5 -> 3, then 5 -> 2 -> 1, then -3 -> 11.
```

**How to recognise it (under 2 minutes)**
- "count routes summing to a target" plus "start anywhere" -> prefix sums in a hash map.
- One root-to-node chain is just an array, so this is LC 560 on that array.
- Negative values -> prefix sums are not monotonic, so no sliding window exists.
- "downward only" -> the map must hold the current path and nothing else.

**The idea in plain words**
Take any single root-to-node chain and ignore the rest of the tree. It is an array, and you are
counting subarrays that sum to the target. That is LC 560. Keep a map from running sum to how
many nodes on the current path have that sum. At a node, the number of routes ending here is the
stored count of `runningSum - target`.

*Key insight:* seed `prefixCounts[0] = 1` before you start. That entry is the empty prefix. It is
what lets a route starting at the root be counted, because then `runningSum - target` is 0. Drop
the seed and every root-anchored route is silently missed.

**The remove-on-backtrack step**
After visiting both children, decrement `prefixCounts[runningSum]`. Without that step a prefix
created in the left subtree stays visible while you walk the right subtree. You would then count
routes that bend through a parent, and those are not downward routes. The increment before the
children and the decrement after them are one pair, like `add` and `removeLast`.

**Approach step by step**
1. Start the map with `prefixCounts[0] = 1`.
2. At a node, add its value into `runningSum`.
3. Read `prefixCounts[runningSum - target]` and add it to the answer.
4. Read before you insert, or a target of 0 counts the node against itself.
5. Increment `prefixCounts[runningSum]`, then recurse into both children.
6. Decrement `prefixCounts[runningSum]` before returning.

**Complexity**
- Time: O(n) because each node does one visit and constant map work.
- Space: O(h) for the map, which only holds the current path, plus O(h) for the stack.

**Edge cases to say out loud**
- Null root -> 0.
- `targetSum == 0` -> zero-sum routes exist, so the read-before-insert order matters.
- Negative values -> the hash map is required, not optional.
- A node holding 0 -> duplicate prefix sums, and the map counts multiplicities correctly.
- A route bending through a parent is not valid -> the decrement is what enforces that.
- Sums reach 10^12 with depth 1000, so use `long`.

**Java solution**
```java
class Solution {
    public int pathSum(TreeNode root, int targetSum) {
        Map<Long, Integer> prefixCounts = new HashMap<>();
        prefixCounts.put(0L, 1);      // the empty prefix, so root-anchored routes are counted
        return countPaths(root, 0L, (long) targetSum, prefixCounts);
    }

    // runningSum is the sum from the root down to node, inclusive.
    // prefixCounts holds the prefix sums of the nodes on the current path only.
    private int countPaths(TreeNode node, long runningSum, long target,
                           Map<Long, Integer> prefixCounts) {
        if (node == null) return 0;

        runningSum += node.val;                // extend the path by one stop

        // Routes ending here are earlier prefixes p with runningSum - p == target.
        // Read before inserting, or a target of 0 counts this node against itself.
        final long wanted = runningSum - target;
        int found = prefixCounts.getOrDefault(wanted, 0);

        prefixCounts.merge(runningSum, 1, Integer::sum);     // enter: visible to my descendants
        found += countPaths(node.left,  runningSum, target, prefixCounts);
        found += countPaths(node.right, runningSum, target, prefixCounts);
        prefixCounts.merge(runningSum, -1, Integer::sum);    // leave: remove, or it leaks into a sibling

        return found;
    }
}
```

**State-wise dry run**
Input: `root = [10,5,-3,3,2,null,11,3,-2,null,1]`, `targetSum = 8`

```
          10
         /   \
        5     -3
       / \      \
      3   2      11
     / \    \
    3  -2    1
```

One row per visited node, in preorder. `wanted` is `runningSum - 8`.

| Step | node | runningSum | wanted | found here | map after entering | What happened |
|---|---|---|---|---|---|---|
| 1 | 10 | 10 | 2 | 0 | {0:1, 10:1} | No prefix equals 2 |
| 2 | 5 | 15 | 7 | 0 | {0:1, 10:1, 15:1} | No prefix equals 7 |
| 3 | 3 | 18 | 10 | 1 | + {18:1} | Prefix 10 exists, so route 5 -> 3 counts |
| 4 | 3 | 21 | 13 | 0 | + {21:1} | Leaf, 21 removed on the way out |
| 5 | -2 | 16 | 8 | 0 | + {16:1} | Leaf, 16 removed on the way out |
| 6 | 2 | 17 | 9 | 0 | + {17:1} | 18 was already removed with node 3 |
| 7 | 1 | 18 | 10 | 1 | + {18:1} | Prefix 10 exists, so route 5 -> 2 -> 1 counts |
| 8 | -3 | 7 | -1 | 0 | {0:1, 10:1, 7:1} | 15 is gone, because node 5 finished |
| 9 | 11 | 18 | 10 | 1 | + {18:1} | Prefix 10 exists, so route -3 -> 11 counts |

Answer: **3**, from steps 3, 7 and 9. Step 8 is the row that proves the decrement works. Without
`--prefixCounts[15]`, node 11 would also see prefix 15 and count a bent route through node 5.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 560 — Subarray Sum Equals K (Day 3)**: the array version of this exact map. Re-read it
  today, because recognising that LC 437 is LC 560 on a path is worth more than either alone.
- **LC 112 / LC 113 — Path Sum I and II**: root to leaf only, so no map. Carry a remaining budget
  and a path list with `add` and `removeLast`, the same enter and leave pair.
- **LC 129 — Sum Root to Leaf Numbers**: carry `number = number * 10 + value` down and add at the
  leaves. Brief at the end of this file.
- **LC 1448 — Count Good Nodes in Binary Tree**: carry a running maximum instead of a running
  sum. Nothing else changes.
- **LC 988 — Smallest String Starting From Leaf**: carry a string down and compare at the leaves.

---

## Q4. Who is exactly k hops away · LC 863 — All Nodes Distance K in Binary Tree

**The problem (as an interviewer would say it)**
A family tree stores each person with up to two children. You are given one person and a number
k. List everyone who is exactly k relationship hops from that person. One hop goes to a child or
to a parent, so hops can travel upward. The order of the output does not matter.

**Input / Output**
- Input: `root`, a node pointer `target`, and `k`
- Output: the values of every node exactly k hops from `target`, in any order
- Constraints: 1 <= nodes <= 500, values 0..500 and unique, 0 <= k <= 1000

**Example**
```
Input:  root = [3,5,1,6,2,0,8,null,null,7,4], target = 5, k = 2
Output: [7,4,1]
Why:    7 and 4 are two hops down, and 1 is one hop up then one hop down.
```

**How to recognise it (under 2 minutes)**
- "distance in any direction" -> upward hops are needed, so treat the tree as a graph.
- A node knows its children but not its parent -> build a child-to-parent map first.
- After that it is plain undirected BFS with a visited set.
- "exactly k" -> the whole frontier at level k is the answer.

**The idea in plain words**
A tree only stores downward edges. Record each node's parent once and the missing upward edge
exists. Now every node has at most three neighbours: left child, right child and parent. Run BFS
from the target, level by level. When the level counter reaches k, every node still in the queue
is exactly k hops away.

*Key insight:* the visited set is mandatory. Without it BFS steps up to the parent and straight
back down into the child it came from, forever.

**Approach step by step**
1. Run one DFS recording `parentOf[node]`, with the root mapped to null.
2. Push the target into a queue and mark it visited.
3. For each `distance` from 0 upward, return every queued value when `distance == k`.
4. Otherwise freeze the level size and drain that many nodes.
5. For each of left child, right child and parent, push it when it exists and is unvisited.
6. Return an empty list when the queue drains.

**Complexity**
- Time: O(n) because each node is touched once per phase.
- Space: O(n) for the parent map, the visited set and the queue.

**Edge cases to say out loud**
- `k == 0` -> just the target's own value.
- The target is the root -> its parent entry is null, so pre-fill every node in the map.
- `k` beyond the tree's reach -> an empty list, not an error.
- Single node -> the root when k is 0, otherwise empty.
- Output order is unspecified, so do not sort.
- A general binary tree may repeat values, so key the maps by pointer.

**Java solution**
```java
class Solution {
    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        Map<TreeNode, TreeNode> parentOf = new HashMap<>();
        recordParents(root, null, parentOf);          // adds the missing upward edge

        List<Integer> result = new ArrayList<>();
        Set<TreeNode> visited = new HashSet<>();      // required, or BFS bounces up and down
        visited.add(target);
        Queue<TreeNode> frontier = new ArrayDeque<>();
        frontier.offer(target);

        for (int distance = 0; !frontier.isEmpty(); ++distance) {
            if (distance == k) {                      // this whole frontier is k hops away
                while (!frontier.isEmpty()) {
                    result.add(frontier.poll().val);
                }
                return result;
            }

            int nodesInLevel = frontier.size();       // frozen, same trick as LC 102
            for (int position = 0; position < nodesInLevel; ++position) {
                TreeNode node = frontier.poll();

                TreeNode[] neighbours = {node.left, node.right, parentOf.get(node)};
                for (TreeNode next : neighbours) {
                    if (next != null && !visited.contains(next)) {
                        visited.add(next);
                        frontier.offer(next);
                    }
                }
            }
        }
        return result;                                // k is beyond the tree's reach
    }

    private void recordParents(TreeNode node, TreeNode parent,
                               Map<TreeNode, TreeNode> parentOf) {
        if (node == null) return;
        parentOf.put(node, parent);                   // every node gets an entry, root gets null
        recordParents(node.left,  node, parentOf);
        recordParents(node.right, node, parentOf);
    }
}
```

**State-wise dry run**
Input: `root = [3,5,1,6,2,0,8,null,null,7,4]`, `target = 5`, `k = 2`

```
          3
        /   \
       5     1
      / \   / \
     6   2 0   8
        / \
       7   4
```

Parent map after phase one: 5 -> 3, 1 -> 3, 6 -> 5, 2 -> 5, 0 -> 1, 8 -> 1, 7 -> 2, 4 -> 2,
3 -> null.

| Step | distance | node popped | neighbours pushed | frontier after this pop | What happened |
|---|---|---|---|---|---|
| 1 | 0 | - | - | 5 | Start at the target, and 0 is not k |
| 2 | 0 | 5 | 6, 2, 3 | 6, 2, 3 | Both children and the parent are new |
| 3 | 1 | 6 | none | 2, 3 | Leaf, and its parent 5 is visited |
| 4 | 1 | 2 | 7, 4 | 3, 7, 4 | Children added, parent 5 already visited |
| 5 | 1 | 3 | 1 | 7, 4, 1 | Child 5 visited, and the root has no parent |
| 6 | 2 | - | - | 7, 4, 1 | `distance == k`, return the frontier |

Answer: **[7,4,1]**. Step 5 is the upward hop from 5 to 3 and then down into 1. A downward-only
search never reaches 1.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2096 — Step-By-Step Directions From a Binary Tree Node to Another (Day 9)**: the same need
  to move upward, solved with the lowest common ancestor and path strings. The parent map is
  generic, and the path string is cheaper when you need directions rather than distance.
- **LC 1110 — Delete Nodes And Return Forest**: parent awareness written as "return the new
  subtree root and let the caller unlink", the LC 450 idiom.
- **LC 742 — Closest Leaf in a Binary Tree**: the same parent map, then BFS stopping at the first
  leaf it reaches.
- **LC 1466 — Reorder Routes to Make All Paths Lead to the City Zero**: the general lesson. When
  a rooted structure needs upward movement, add the reverse edges first.

---

## Q5. Printing a tree in vertical columns · LC 987 — Vertical Order Traversal of a Binary Tree

**The problem (as an interviewer would say it)**
You are printing a family tree onto a grid. The root sits at row 0, column 0. A left child is one
row down and one column left. A right child is one row down and one column right. Print one list
per column, from the leftmost column to the rightmost. Inside a column go top to bottom. When two
people land in the same cell, print the smaller value first.

**Input / Output**
- Input: `root`
- Output: one list per column, ordered left to right
- Constraints: 1 <= nodes <= 1000, values 0..1000

**Example**
```
Input:  root = [1,2,3,4,5,6,7]
Output: [[4],[2],[1,5,6],[3],[7]]
Why:    5 and 6 share row 2 and column 0, so the smaller value 5 prints first.
```

**How to recognise it (under 2 minutes)**
- "vertical" or "column" -> give each node a `(row, column)` coordinate.
- "top to bottom, left to right" -> the sort key is column first, then row.
- Two nodes in one cell -> LC 987 breaks the tie by value.
- LC 314 looks identical but breaks the tie by traversal order instead.

**The idea in plain words**
Walk the tree once and record a `(column, row, value)` triple per node. Sort the triples. Then cut
a new output list whenever the column changes. The whole problem is the ordering rule, not the
traversal.

*Key insight:* the field order in the triple is the specification. Column groups the output. Row
orders nodes inside a column. Value breaks a same-cell tie, and that last field is exactly where
LC 987 differs from LC 314.

**Approach step by step**
1. DFS from the root with row 0 and column 0.
2. Store `{column, row, value}` for each node.
3. Recurse left with `row + 1` and `column - 1`.
4. Recurse right with `row + 1` and `column + 1`.
5. Sort the triples. Java has no built-in `int[]` ordering, so write a comparator that compares field by field.
6. Walk the sorted list and start a new output list whenever the column changes.

**Complexity**
- Time: O(n log n) because the sort dominates the single traversal.
- Space: O(n) for the triples.

**Edge cases to say out loud**
- Null root -> an empty list.
- Columns go negative -> sorting handles that, while an array indexed from 0 does not.
- Two nodes in one cell -> order by value. `[1,2,3,4,5,6,7]` puts 5 and 6 both at row 2, column 0.
- Skewed tree -> columns spread across plus or minus the height.
- Single node -> one column holding one value.
- Sorting by row first -> the columns interleave and the grouping breaks silently.

**Java solution**
```java
class Solution {
    public List<List<Integer>> verticalTraversal(TreeNode root) {
        // Field order is the specification: column groups, row orders, value breaks a tie.
        List<int[]> entries = new ArrayList<>();         // {column, row, value}
        collect(root, /*row=*/0, /*column=*/0, entries);

        // int[] has no built-in lexicographic compare, so compare field by field.
        entries.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0])
                            : a[1] != b[1] ? Integer.compare(a[1], b[1])
                            : Integer.compare(a[2], b[2]));

        List<List<Integer>> columns = new ArrayList<>();
        int index = 0;
        while (index < entries.size()) {
            final int currentColumn = entries.get(index)[0];
            List<Integer> column = new ArrayList<>();
            while (index < entries.size() && entries.get(index)[0] == currentColumn) {
                column.add(entries.get(index)[2]);       // field 2 is the value
                ++index;
            }
            columns.add(column);
        }
        return columns;
    }

    private void collect(TreeNode node, int row, int column, List<int[]> entries) {
        if (node == null) return;
        entries.add(new int[]{column, row, node.val});
        collect(node.left,  row + 1, column - 1, entries);   // one row down, one column left
        collect(node.right, row + 1, column + 1, entries);   // one row down, one column right
    }
}
```

**State-wise dry run**
Input: `root = [1,2,3,4,5,6,7]`

```
        1
      /   \
     2     3
    / \   / \
   4   5 6   7
```

One row per visited node, in preorder.

| Step | node | row | column | triple stored | What happened |
|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | (0, 0, 1) | The root anchors the grid |
| 2 | 2 | 1 | -1 | (-1, 1, 2) | One row down, one column left |
| 3 | 4 | 2 | -2 | (-2, 2, 4) | Leftmost column so far |
| 4 | 5 | 2 | 0 | (0, 2, 5) | Back in column 0, two rows below the root |
| 5 | 3 | 1 | 1 | (1, 1, 3) | One column right of the root |
| 6 | 6 | 2 | 0 | (0, 2, 6) | Same cell as node 5, so the value decides |
| 7 | 7 | 2 | 2 | (2, 2, 7) | Rightmost column |

Sorted triples: `(-2,2,4)`, `(-1,1,2)`, `(0,0,1)`, `(0,2,5)`, `(0,2,6)`, `(1,1,3)`, `(2,2,7)`.

Answer: **[[4],[2],[1,5,6],[3],[7]]**. Step 6 is the tie. 5 prints before 6 because their values
were compared, not their visit order.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 314 — Binary Tree Vertical Order Traversal**: the tie-break is traversal order. Use BFS
  with `(node, column)` pairs and append into a `TreeMap<Integer, List<Integer>>`. No value comparison.
- **LC 662 — Maximum Width of Binary Tree (Day 9)**: the sibling coordinate trick, with heap
  indices `2*i` and `2*i+1` instead of column plus or minus one. Use it when gaps must be
  counted rather than grouped.
- **LC 102 / LC 103 / LC 199 — level traversals**: the same coordinate idea with only the row
  mattering.

---

## Read-only briefs — read these, do not solve them

Low frequency, high leverage. You are buying recognition. If one appears, name the technique
inside the first two minutes and derive the rest live.

### LC 834 — Sum of Distances in Tree · rerooting, two passes

For every node, report the sum of distances to all other nodes. That is n answers, so running
BFS from each node is O(n^2) and too slow.
- Pass 1 is postorder. Compute `subtreeSize[node]`, and accumulate the root's answer with
  `answer[node] += answer[child] + subtreeSize[child]`.
- Pass 2 is preorder. Move the root from a node to its child. The `subtreeSize[child]` nodes
  inside that child's subtree each get one closer. The other `n - subtreeSize[child]` get one
  farther.
- `answer[child] = answer[node] - subtreeSize[child] + (n - subtreeSize[child])`. That one line
  is the whole problem, and the total is O(n).
- Recognise it from "for every node, compute something over the whole tree".
- Same family: LC 310, LC 1443, LC 2477, LC 2581. Undirected input means an adjacency list, so
  pass the parent down to avoid walking back.

### LC 1483 — Kth Ancestor of a Tree Node · binary lifting

Answer "the k-th ancestor of this node" many times. Walking up one step at a time is O(k) per
query, too slow for 50000 queries.
- Precompute `ancestor[level][node]`, the `2^level`-th ancestor. Start with
  `ancestor[0][node] = parent[node]`.
- The doubling rule is `ancestor[level][node] = ancestor[level-1][ ancestor[level-1][node] ]`.
- Build cost is O(n log n) in time and memory, with 17 levels for n up to 100000. Each query
  decomposes k in binary and jumps once per set bit, so O(log k).
- Use -1 for "walked off the root" and check it after every hop.
- Recognise it from repeated ancestor or k-th parent queries on a static tree. The same table
  answers lowest common ancestor in O(log n). Lift the deeper node to equal depth, then descend
  the highest level where the two ancestors still differ.
- Alternative for ancestors only: an Euler tour plus a sparse table. Related: LC 1650, LC 1697,
  LC 2846.

### LC 366 — Find Leaves of Binary Tree · leaf peeling, height buckets

Strip all leaves repeatedly and output each stripped layer. Simulating the stripping is O(n * h).
- Reframe: a node's output layer is exactly its height. A leaf has height 0, a leaf's parent has
  height 1, and so on.
- So one postorder pass computing `height = 1 + max(leftHeight, rightHeight)` and pushing the
  value into `buckets[height]` solves it in O(n), with no deletion at all.
- A node's height always exceeds both children's heights, which is precisely the peeling order.
- Recognise it from "remove all leaves repeatedly", "layers" or "peel". The same reframe gives
  LC 310, where peeling until two nodes remain finds the tree's centres.
- Related: LC 1376, LC 2385. When repeated removal appears, ask which per-node quantity equals
  the removal round. It is usually height, depth or degree.

### LC 114 — Flatten Binary Tree to Linked List · right-spine threading

Turn the tree into a right-leaning list in preorder, in place.
- Easy version: collect preorder into a list, then relink. O(n) time and O(n) space.
- The O(1)-space version threads the right spine, iteratively:
  ```java
  while (current != null) {
      if (current.left != null) {
          TreeNode predecessor = current.left;
          while (predecessor.right != null) predecessor = predecessor.right;

          predecessor.right = current.right;   // it precedes current.right in preorder
          current.right     = current.left;    // hoist the left subtree onto the right
          current.left      = null;
      }
      current = current.right;
  }
  ```
- Why it is correct: in preorder, the last node of the left subtree is immediately followed by the
  original right subtree. Each edge is walked a constant number of times, so O(n).
- Recognise it from "in place", "O(1) extra space" or "right child only". The same threading powers
  Morris traversal, which is LC 99's O(1)-space follow-up, and LC 430.

### LC 129 — Sum Root to Leaf Numbers · accumulate down, harvest at leaves

Each root-to-leaf path spells a number. Sum them all.
- Pass the partial value down as a parameter and add to the total only at a leaf.
  ```java
  int sumFrom(TreeNode node, int number) {
      if (node == null) return 0;
      number = number * 10 + node.val;

      final boolean isLeaf = (node.left == null && node.right == null);
      if (isLeaf) return number;                                  // harvest here

      return sumFrom(node.left, number) + sumFrom(node.right, number);
  }
  ```
- The leaf test is the bug magnet. Checking only `node == null` double-counts a node that has
  one child, because both null children would harvest the same number.
- O(n) time and O(h) space. Digits are 0..9 and depth is at most 10, so the total fits in `int`.
- Recognise it from "root to leaf" plus an accumulator: a sum, a number, a string or a running
  maximum. Same shape: LC 112, LC 113, LC 1022, LC 1448, LC 988, LC 2265.
- Contrast with LC 437, where a route may start anywhere. That one needs the prefix-sum map.

---

## 60-second recap — Day 10

| LC | The one thing to remember |
|---|---|
| 124 | Return one arm as `node + max(left, right)`. Record both arms as `node + left + right`. |
| 124 | Clamp the arms at 0, never the node. Start `best` at `Integer.MIN_VALUE`, never 0. |
| 297 | Preorder plus `#` markers, because bare values do not record shape. |
| 297 | Deserialize with a cursor passed by reference, or the two children read the same token. |
| 437 | This is LC 560 on a root-to-node path. Seed `prefixCounts[0] = 1`. |
| 437 | Read `prefixCounts[runningSum - target]` before the increment, and decrement on the way out. |
| 863 | Distance in any direction means the tree is a graph. Parent map, then BFS with a visited set. |
| 863 | The frontier at level k is the answer. |
| 987 | Coordinates: left is `(row+1, column-1)`, right is `(row+1, column+1)`. |
| 987 | Sort key is column, then row, then value. The value field is what separates 987 from 314. |

**Briefs to name on sight:** 834 rerooting, `answer[child] = answer[node] - size + (n - size)` ·
1483 binary lifting, `ancestor[level][node] = ancestor[level-1][ancestor[level-1][node]]` ·
366 leaf peeling, layer equals height · 114 right-spine threading in O(1) space ·
129 accumulate down and harvest at the two-condition leaf test.

**Audit before you call it done:** null root, single node, all values negative for LC 124,
`targetSum == 0` for LC 437, `k == 0` and k beyond the tree for LC 863, same-cell ties for
LC 987, the null tree round trip for LC 297, and recursion depth on a skewed tree.

Log all five in `PROGRESS.md`: recognition time, bugs the dry run caught, verdict. Day 9 and
Day 10 carry the graph work in Day 11 and Day 12, and LC 863's parent map is the bridge.
