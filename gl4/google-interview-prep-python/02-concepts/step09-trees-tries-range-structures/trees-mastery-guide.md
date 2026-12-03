# Trees — Complete Mastery Guide (Python, Google L4)

> Every tree problem is a recursion problem. The entire game is: **(1) pick the right recursion shape, (2) get the base case right, (3) get the combine step right.** This guide gives you all the shapes, all the families, and a decision framework so you never have to guess again.

---

## Table of Contents
1. The Core Mental Model (why recursion works — the induction argument)
2. Node Definitions
3. The 11 Canonical Recursion Templates (every shape you will ever need)
4. Named Pattern Families F1–F13 (with annotated code)
5. Deep Dry-Runs (diameter, path sum III, LCA, rerooting)
6. Broken-Implementation Exercise (validate BST — why "compare to parent" fails)
7. Master Bug Checklist
8. Pre-Coding Interview Ritual
9. Complexity Cheat Sheet
10. Decision Framework — "which template do I reach for?"
11. Tiered Practice Ladder (mapped onto your Google list)
12. Problems in your list that are **not** core tree-recursion (flagged separately)
13. What's next

---

## 1. The Core Mental Model

A tree is a **recursively defined structure**: a node, plus a left subtree (itself a tree), plus a right subtree (itself a tree). That's it. Every algorithm on a tree is really an algorithm on "a node and two smaller trees."

### The induction argument (this IS the correctness proof, every time)

To prove `solve(node)` is correct:

- **Inductive hypothesis:** assume `solve(node.left)` and `solve(node.right)` already return correct answers for their subtrees. You don't need to know *how* — you just trust it, the same way you trust `f(n-1)` in a factorial recursion.
- **Inductive step:** show that `combine(node.val, leftAnswer, rightAnswer)` produces the correct answer for `node`'s subtree, using only those two trusted answers plus `node`'s own value.
- **Base case:** `solve(None)` — define it directly (not recursively) to be whatever value makes `combine()` behave correctly when a child is missing.

Because every recursive call operates on a **strictly smaller** subtree (fewer nodes), and every path of calls eventually hits `None`, induction on subtree size closes the argument for *any* tree shape — balanced, skewed, single-node, whatever. This is why you almost never need to "trace through all cases" to convince yourself an algorithm is right — you only need to check the base case and the one combine step.

**The single most common source of tree bugs is picking the wrong base case for the combine step you wrote.** Every family below, when something breaks, breaks here first.

---

## 2. Node Definitions

```python
# Binary tree
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

# N-ary tree
class Node:
    def __init__(self, val=0, children=None):
        self.val = val
        self.children = children if children is not None else []
```

---

## 3. The 11 Canonical Recursion Templates

Master these eleven shapes. Every tree problem you will ever see is one of these, or two of these stacked together.

### Template 1 — Bottom-Up ("return the answer for this subtree")
The workhorse. Compute children's answers first, combine at the node, return upward.

```python
def solve(node):
    if not node: return BASE_CASE               # identity for an empty subtree
    L = solve(node.left)                         # trust: left subtree is already solved
    R = solve(node.right)                        # trust: right subtree is already solved
    return combine(node.val, L, R)               # do this node's own work
```
Example — max depth:
```python
def maxDepth(root: TreeNode | None) -> int:
    if not root: return 0                # empty tree has depth 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))
```

### Template 2 — Top-Down ("push state down, act on the way")
State flows from root toward leaves; each node reacts to accumulated context.

```python
def solve(node, state):
    if not node: return
    process(node, state)                           # do work using inherited state
    solve(node.left,  updateForLeft(state, node))
    solve(node.right, updateForRight(state, node))
```
Example — validate BST via inherited range:
```python
def isValidBST(root: TreeNode | None) -> bool:
    # Python ints never overflow, so -inf/inf work as sentinels (C++ needed long long + LLONG_MIN/MAX)
    def check(node, lo, hi) -> bool:
        if not node: return True
        if node.val <= lo or node.val >= hi: return False      # violates an ANCESTOR's bound
        return (check(node.left,  lo, node.val)                  # left must stay below node.val
                and check(node.right, node.val, hi))             # right must stay above node.val
    return check(root, float('-inf'), float('inf'))
```

### Template 3 — Hybrid: State Down + Answer Up + Global Side Channel
**The most important interview template.** Used whenever a path can "turn" at some node — the best answer isn't necessarily what flows to the parent.

```python
globalBest = float('-inf')
def solve(node):
    global globalBest
    if not node: return 0                            # contributes nothing upward
    L = max(solve(node.left), 0)                       # only take a branch if it helps
    R = max(solve(node.right), 0)
    globalBest = max(globalBest, node.val + L + R)     # best path THROUGH this node (uses both children)
    return node.val + max(L, R)                        # best offer UPWARD (only one branch — a path can't fork)
```
The key insight to say out loud in an interview: **a path continuing to the parent can only use one child (else it branches), but the best path with this node as its "peak" can use both children at once.** That's the whole trick behind diameter and max path sum.

### Template 4 — Multi-Value / Pair Return
Combine several pieces of subtree info in one pass instead of separate traversals (avoids O(n²)).

```python
from typing import NamedTuple

class Info(NamedTuple):
    balanced: bool
    height: int

def check(node) -> Info:
    if not node: return Info(True, 0)
    L = check(node.left)
    R = check(node.right)
    ok = L.balanced and R.balanced and abs(L.height - R.height) <= 1
    return Info(ok, 1 + max(L.height, R.height))
```
Why it matters: computing height *inside* a separate `isBalanced` check at every node is O(n²) on a skewed tree. Returning both pieces together in one post-order pass is O(n).

### Template 5 — Backtracking Path Template
For enumerating root-to-leaf paths. **The critical rule: undo shared mutable state before returning.**

```python
def dfs(node, path: list[int], allPaths: list[list[int]]) -> None:
    if not node: return
    path.append(node.val)                            # choose
    if not node.left and not node.right: allPaths.append(path[:])  # leaf -> record (copy!)
    dfs(node.left,  path, allPaths)
    dfs(node.right, path, allPaths)
    path.pop()                                        # un-choose — miss this and paths corrupt
```
Note: a value-type parameter like an `int target` auto-restores when the call returns (no `pop()` needed). A shared container like `path` or a dict does not — you must undo it by hand.

### Template 6 — BST Directed Search (prune one branch, O(h))
The BST ordering means you never need to explore both children — you *know* which side the answer is on.

```python
def searchBST(node, target):
    if not node or node.val == target: return node
    return searchBST(node.left, target) if target < node.val else searchBST(node.right, target)
```

### Template 7 — Two-Tree Lockstep Recursion
For structural comparisons between two trees (or a mirrored version of one tree).

```python
def sameTree(a, b) -> bool:
    if not a and not b: return True
    if not a or not b: return False
    return a.val == b.val and sameTree(a.left, b.left) and sameTree(a.right, b.right)
```

### Template 8 — Level-Order / BFS
```python
from collections import deque

def levelOrder(root: TreeNode | None) -> list[list[int]]:
    res = []
    if not root: return res
    q = deque([root])
    while q:
        sz = len(q)                           # freeze the level's size FIRST — critical
        level = []
        for _ in range(sz):
            node = q.popleft()
            level.append(node.val)
            if node.left:  q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res
```

### Template 9 — Iterative Traversal via Explicit Stack
Use when recursion depth is a real risk (adversarial skewed input) or the interviewer explicitly wants iterative.

```python
def inorderIterative(root: TreeNode | None) -> list[int]:
    res = []; st = []; cur = root
    while cur or st:
        while cur:                                     # go as far left as possible
            st.append(cur); cur = cur.left
        cur = st.pop()                                 # leftmost unvisited node
        res.append(cur.val)
        cur = cur.right                                # now explore its right subtree
    return res
```

### Template 10 — Morris Traversal (O(1) space, no stack/recursion)
Threads a temporary link from each subtree's rightmost node back to its root, then removes it after use. Good to know exists; usually a "can you do it in O(1) space?" follow-up rather than the primary ask.

```python
def morrisInorder(root: TreeNode | None) -> list[int]:
    res = []; cur = root
    while cur:
        if not cur.left:
            res.append(cur.val); cur = cur.right
        else:
            pred = cur.left
            while pred.right and pred.right is not cur: pred = pred.right
            if not pred.right:
                pred.right = cur; cur = cur.left                  # thread it, go left
            else:
                pred.right = None; res.append(cur.val); cur = cur.right  # unthread, visit
    return res
```

### Template 11 — N-ary Tree Recursion (loop over children)
```python
def maxDepthNary(root: Node | None) -> int:
    if not root: return 0
    best = 0
    for child in root.children:
        best = max(best, maxDepthNary(child))
    return 1 + best
```

---

## 4. Named Pattern Families

Each family names the *shape of the question*, the template it uses, canonical code, and the LC problems from your Google list.

### F1 — Depth / Height / Balance / Diameter
**Template:** 1 (bottom-up), escalating to 3 (hybrid) for diameter/path-sum.

```python
# 110. Balanced Binary Tree — pair-return, O(n) not O(n^2)
def checkBalanced(node) -> tuple[bool, int]:   # (balanced, height)
    if not node: return (True, 0)
    Lb, Lh = checkBalanced(node.left)
    Rb, Rh = checkBalanced(node.right)
    return (Lb and Rb and abs(Lh - Rh) <= 1, 1 + max(Lh, Rh))

# 111. Minimum Depth — the classic trap
def minDepth(root) -> int:
    if not root: return 0
    if not root.left:  return 1 + minDepth(root.right)   # no left child: MUST go right
    if not root.right: return 1 + minDepth(root.left)    # no right child: MUST go left
    return 1 + min(minDepth(root.left), minDepth(root.right))
# BUG if you write `1 + min(minDepth(left), minDepth(right))` directly: a single-child node's
# missing child returns 0, making that node look like it has depth 1 even though it isn't a leaf.

# 543. Diameter of Binary Tree — Template 3, no state carried down, just a global updated in passing
diameter = 0
def heightForDiameter(node) -> int:
    global diameter
    if not node: return 0
    L, R = heightForDiameter(node.left), heightForDiameter(node.right)
    diameter = max(diameter, L + R)           # longest path THROUGH node, in edges
    return 1 + max(L, R)                       # height offered to parent

# 124. Binary Tree Maximum Path Sum — Template 3, full version
bestPathSum = float('-inf')
def maxGain(node) -> int:
    global bestPathSum
    if not node: return 0
    L = max(maxGain(node.left), 0)        # negative contribution -> just don't take it
    R = max(maxGain(node.right), 0)
    bestPathSum = max(bestPathSum, node.val + L + R)
    return node.val + max(L, R)
# BUG: initializing bestPathSum to 0 instead of -inf (INT_MIN in C++) fails on an all-negative tree.
```

### F2 — Structural Comparison
**Template:** 7 (lockstep on two trees), sometimes launched repeatedly (Template 1 outer loop).

```python
# 101. Symmetric Tree — mirror check
def isSymmetric(root) -> bool:
    def mirror(a, b) -> bool:
        if not a and not b: return True
        if not a or not b: return False
        return a.val == b.val and mirror(a.left, b.right) and mirror(a.right, b.left)
    return not root or mirror(root.left, root.right)

# 572. Subtree of Another Tree — sameTree launched from every node
def sameTree(a, b) -> bool:
    if not a and not b: return True
    if not a or not b: return False
    return a.val == b.val and sameTree(a.left, b.left) and sameTree(a.right, b.right)

def isSubtree(root, subRoot) -> bool:
    if not root: return not subRoot
    if sameTree(root, subRoot): return True
    return isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)
```

### F3 — Root-to-Leaf / Backtracking
**Template:** 5.

```python
# 113. Path Sum II
def dfs(node, target: int, path: list[int], res: list[list[int]]) -> None:
    if not node: return
    target -= node.val
    path.append(node.val)
    if not node.left and not node.right and target == 0: res.append(path[:])
    dfs(node.left, target, path, res)
    dfs(node.right, target, path, res)
    path.pop()

# 129. Sum Root to Leaf Numbers — no list needed, running number instead
def sumNumbersDfs(node, cur: int) -> int:
    if not node: return 0
    cur = cur * 10 + node.val
    if not node.left and not node.right: return cur      # leaf: this branch's contribution
    return sumNumbersDfs(node.left, cur) + sumNumbersDfs(node.right, cur)

# 404. Sum of Left Leaves — top-down flag "am I a left child"
def sumOfLeftLeaves(node, isLeft: bool = False) -> int:
    if not node: return 0
    if not node.left and not node.right: return node.val if isLeft else 0
    return sumOfLeftLeaves(node.left, True) + sumOfLeftLeaves(node.right, False)
```

### F4 — Path-Sum-Anywhere (Prefix Sum on a Tree)
**Template:** 1 + hashmap. If you've drilled prefix-sum-plus-hashmap on arrays, this is the exact same idea — the "array" is just the root-to-current-node path, and the hashmap tracks how many ancestors had a given prefix sum.

```python
# 437. Path Sum III — paths can start/end ANYWHERE, not just root/leaf
from collections import defaultdict

def dfs(node, target: int, prefix: int, count: dict) -> int:
    if not node: return 0
    prefix += node.val
    paths = count[prefix - target]       # # ancestors whose path-to-here sums to target
    count[prefix] += 1
    paths += dfs(node.left,  target, prefix, count)
    paths += dfs(node.right, target, prefix, count)
    count[prefix] -= 1                    # UNDO before returning — siblings must not see this
    return paths

def pathSum(root, targetSum: int) -> int:
    count = defaultdict(int)              # Python ints don't overflow, so no long long needed
    count[0] = 1                          # empty prefix (lets a path starting at root count)
    return dfs(root, targetSum, 0, count)
```
This is the highest-value "hybrid" pattern in the whole tree topic if you already know subarray-sum-equals-k — the *only* new idea is that the hashmap must be **rolled back on backtrack**, because unlike an array (one linear path), a tree has branches that must not contaminate each other's counts.

### F5 — BST Validate / Property (Inorder Monotonicity)
**Template:** 2 (range-bound) or 1 (inorder-monotonic — an inorder walk of a BST is a sorted sequence, full stop).

```python
# 530. Minimum Absolute Difference in BST — sorted order means only consecutive gaps matter
prevNode = None
best = float('inf')
def inorderMinDiff(node) -> None:
    global prevNode, best
    if not node: return
    inorderMinDiff(node.left)
    if prevNode: best = min(best, node.val - prevNode.val)
    prevNode = node
    inorderMinDiff(node.right)

# 501. Find Mode in BST — streak counting over the sorted inorder sequence
modes = []; prev501 = None; curCount = 0; maxCount = 0
def inorderModes(node) -> None:
    global modes, prev501, curCount, maxCount
    if not node: return
    inorderModes(node.left)
    curCount = curCount + 1 if (prev501 and prev501.val == node.val) else 1
    if curCount > maxCount:
        maxCount = curCount; modes = [node.val]
    elif curCount == maxCount:
        modes.append(node.val)
    prev501 = node
    inorderModes(node.right)

# 99. Recover BST — exactly two nodes got swapped; find them via inorder violations
first = None; second = None; prev99 = None
def inorderRecover(node) -> None:
    global first, second, prev99
    if not node: return
    inorderRecover(node.left)
    if prev99 and prev99.val > node.val:
        if not first: first = prev99     # first violation: remember the earlier node
        second = node                     # keep updating to the latest violation
    prev99 = node
    inorderRecover(node.right)

def recoverTree(root) -> None:
    inorderRecover(root)
    first.val, second.val = second.val, first.val
```

### F6 — BST Directed Operations (search / insert / delete / LCA)
**Template:** 6.

```python
# 701. Insert into a BST
def insertIntoBST(node, val: int):
    if not node: return TreeNode(val)
    if val < node.val: node.left  = insertIntoBST(node.left, val)
    else:              node.right = insertIntoBST(node.right, val)
    return node

# 450. Delete Node in a BST — the classic 3-case problem
def deleteNode(root, key: int):
    if not root: return None
    if key < root.val:
        root.left = deleteNode(root.left, key); return root
    if key > root.val:
        root.right = deleteNode(root.right, key); return root
    # found it:
    if not root.left:  return root.right   # 0 or 1 child (right)
    if not root.right: return root.left    # 1 child (left)
    # 2 children: swap in the inorder SUCCESSOR (min of right subtree), then delete that successor
    succ = root.right
    while succ.left: succ = succ.left
    root.val = succ.val
    root.right = deleteNode(root.right, succ.val)
    return root

# 235. LCA of a BST — directed, O(h)
def lowestCommonAncestorBST(root, p, q):
    if p.val < root.val and q.val < root.val: return lowestCommonAncestorBST(root.left, p, q)
    if p.val > root.val and q.val > root.val: return lowestCommonAncestorBST(root.right, p, q)
    return root    # split point: this is the LCA
```

### F7 — Order Statistics
**Template:** 1 (early-terminating inorder).

```python
# 230. Kth Smallest Element in a BST
count7 = 0; result7 = -1
def inorderKth(node, k: int) -> None:
    global count7, result7
    if not node or result7 != -1: return
    inorderKth(node.left, k)
    if result7 != -1: return
    count7 += 1
    if count7 == k:
        result7 = node.val; return
    inorderKth(node.right, k)
```
This is O(h + k). If the tree gets many kth-queries or insertions/deletions, the follow-up answer is: **augment each node with the size of its left subtree** (an "order statistic tree"), turning each query into O(log n) — good to name even if you don't build it live.

### F8 — LCA on a General Binary Tree
**Template:** 3-flavored — the return value itself carries "did I find a target here?"

```python
# 236. Lowest Common Ancestor of a Binary Tree
def lowestCommonAncestor(root, p, q):
    if not root or root is p or root is q: return root
    L = lowestCommonAncestor(root.left, p, q)
    R = lowestCommonAncestor(root.right, p, q)
    if L and R: return root         # p and q found in DIFFERENT subtrees -> this node is the split point
    return L if L else R             # otherwise pass along whichever side found something
```

```python
# 2096. Step-By-Step Directions From a Binary Tree Node to Another
# idea: root-to-node path (Template 5, early-exit version) for both start and dest,
# strip the common prefix (= path to their LCA), 'U' for each remaining step up, then the path down.
def findPath(node, target: int, path: list[str]) -> bool:   # path is a list of chars (strings are immutable)
    if not node: return False
    if node.val == target: return True
    path.append('L')
    if findPath(node.left, target, path): return True
    path[-1] = 'R'
    if findPath(node.right, target, path): return True
    path.pop()
    return False

def getDirections(root, startValue: int, destValue: int) -> str:
    a, b = [], []
    findPath(root, startValue, a)
    findPath(root, destValue, b)
    i = 0
    while i < len(a) and i < len(b) and a[i] == b[i]: i += 1   # skip shared prefix (path to LCA)
    return 'U' * (len(a) - i) + ''.join(b[i:])
```

```python
# 1483. Kth Ancestor of a Tree Node — binary lifting (advanced technique, worth naming)
class TreeAncestor:
    def __init__(self, n: int, parent: list[int]):
        self.LOG = 1
        while (1 << self.LOG) < n: self.LOG += 1
        # up[k][v] = the 2^k-th ancestor of node v
        self.up = [[-1] * n for _ in range(self.LOG + 1)]
        self.up[0] = parent[:]
        for k in range(1, self.LOG + 1):
            for v in range(n):
                self.up[k][v] = -1 if self.up[k-1][v] == -1 else self.up[k-1][self.up[k-1][v]]

    def getKthAncestor(self, node: int, k: int) -> int:
        for i in range(self.LOG + 1):
            if node == -1: break
            if k & (1 << i): node = self.up[i][node]    # walk up using k's binary digits
        return node
```

### F9 — Construction From Traversals / Sorted Data
**Template:** 1, as a divide-and-conquer over index ranges instead of an actual tree.

```python
# 105. Construct Binary Tree from Preorder and Inorder Traversal
def buildPreIn(pre, ps, pe, inorder, is_, ie, idx):
    if ps > pe: return None
    rootVal = pre[ps]                            # preorder's FIRST element is always the root
    root = TreeNode(rootVal)
    mid = idx[rootVal]                             # root's position in inorder splits left/right
    leftSize = mid - is_
    root.left  = buildPreIn(pre, ps+1, ps+leftSize, inorder, is_, mid-1, idx)
    root.right = buildPreIn(pre, ps+leftSize+1, pe, inorder, mid+1, ie, idx)
    return root
# call with idx built once: idx = {val: i for i, val in enumerate(inorder)}   -> keeps whole build O(n)

# 106. Construct Binary Tree from Inorder and Postorder Traversal — mirror image
def buildInPost(inorder, is_, ie, post, ps, pe, idx):
    if is_ > ie: return None
    rootVal = post[pe]                            # postorder's LAST element is always the root
    root = TreeNode(rootVal)
    mid = idx[rootVal]
    leftSize = mid - is_
    root.left  = buildInPost(inorder, is_, mid-1, post, ps, ps+leftSize-1, idx)
    root.right = buildInPost(inorder, mid+1, ie, post, ps+leftSize, pe-1, idx)
    return root

# 108. Sorted Array to Balanced BST — pick middle as root
def sortedArrayToBST(nums, lo, hi):
    if lo > hi: return None
    mid = lo + (hi - lo) // 2
    root = TreeNode(nums[mid])
    root.left  = sortedArrayToBST(nums, lo, mid - 1)
    root.right = sortedArrayToBST(nums, mid + 1, hi)
    return root

# 1008. Construct BST from Preorder — O(n), using an inherited upper bound instead of index math
class BSTFromPreorder:
    def __init__(self):
        self.pIdx = 0
    def bstFromPreorder(self, preorder: list[int], bound: float = float('inf')):
        if self.pIdx == len(preorder) or preorder[self.pIdx] > bound: return None
        root = TreeNode(preorder[self.pIdx]); self.pIdx += 1
        root.left  = self.bstFromPreorder(preorder, root.val)   # left subtree bounded above by root.val
        root.right = self.bstFromPreorder(preorder, bound)        # right subtree keeps the same upper bound
        return root

# 297. Serialize and Deserialize Binary Tree — preorder with explicit null markers
def serialize(node, out: list[str]) -> None:     # out collects tokens; ",".join at the end
    if not node:
        out.append("#"); return
    out.append(str(node.val))
    serialize(node.left, out)
    serialize(node.right, out)

def deserialize(tokens):                            # tokens: collections.deque of strings
    t = tokens.popleft()
    if t == "#": return None
    node = TreeNode(int(t))
    node.left  = deserialize(tokens)
    node.right = deserialize(tokens)
    return node

# 96. Unique Binary Search Trees — Catalan-number DP (count only, no trees built)
def numTrees(n: int) -> int:
    dp = [0] * (n + 1)
    dp[0] = 1
    if n >= 1: dp[1] = 1
    for nodes in range(2, n + 1):
        for root in range(1, nodes + 1):
            dp[nodes] += dp[root - 1] * dp[nodes - root]
    return dp[n]
# 95 (Unique BST II) is the same idea but actually builds trees: for each chosen root value,
# recursively generate ALL left-subtree shapes and ALL right-subtree shapes, then take the
# cartesian product (every left paired with every right) as candidate roots for this range.

# 2196. Create Binary Tree From Descriptions — build from an edge list, root = value never a child
def createBinaryTree(descriptions: list[list[int]]):
    nodes = {}
    children = set()
    def getNode(v):
        if v not in nodes: nodes[v] = TreeNode(v)
        return nodes[v]
    for p, c, isLeft in descriptions:
        parent = getNode(p)
        child = getNode(c)
        if isLeft: parent.left = child
        else:      parent.right = child
        children.add(c)
    for val, node in nodes.items():
        if val not in children: return node
    return None
```

### F10 — Level-Order / BFS Family
**Template:** 8, with small variations at the accumulation step.

```python
# 199. Binary Tree Right Side View — DFS version: visit right before left, take first arrival per depth
def rightSideDfs(node, depth: int, res: list[int]) -> None:
    if not node: return
    if depth == len(res): res.append(node.val)   # first node seen at this depth
    rightSideDfs(node.right, depth + 1, res)       # right FIRST
    rightSideDfs(node.left,  depth + 1, res)

# 662. Maximum Width of Binary Tree — BFS with position indices, re-based each level to avoid overflow
# (Python ints are arbitrary precision so overflow can't happen, but re-basing keeps numbers small)
from collections import deque
def widthOfBinaryTree(root) -> int:
    if not root: return 0
    q = deque([(root, 0)])
    best = 0
    while q:
        sz = len(q)
        firstIdx = q[0][1]; lastIdx = firstIdx
        for _ in range(sz):
            node, idx = q.popleft()
            idx -= firstIdx                        # re-base so this level always starts at 0
            lastIdx = idx
            if node.left:  q.append((node.left,  2*idx))
            if node.right: q.append((node.right, 2*idx + 1))
        best = max(best, lastIdx + 1)
    return best

# 116. Populating Next Right Pointers (perfect binary tree) — O(1) extra space using the level above
def connect(root):
    leftmost = root
    while leftmost and leftmost.left:
        head = leftmost
        while head:
            head.left.next = head.right
            if head.next: head.right.next = head.next.left
            head = head.next
        leftmost = leftmost.left
    return root

# 1376. Time Needed to Inform All Employees — n-ary tree, answer = max ROOT-TO-LEAF SUM (not depth)
def dfsInform(emp: int, children: list[list[int]], informTime: list[int]) -> int:
    if not children[emp]: return 0
    best = 0
    for c in children[emp]:
        best = max(best, dfsInform(c, children, informTime))
    return informTime[emp] + best
```

### F11 — Tree Mutation / Reshape
**Template:** 1 or 2, depending on whether the rewiring happens before or after recursing.

```python
# 226. Invert Binary Tree
def invertTree(root):
    if not root: return None
    root.left, root.right = root.right, root.left
    invertTree(root.left)
    invertTree(root.right)
    return root

# 114. Flatten Binary Tree to Linked List — postorder: flatten children first, then splice
def flatten(root) -> None:
    if not root: return
    flatten(root.left)
    flatten(root.right)
    savedRight = root.right
    root.right = root.left
    root.left = None
    cur = root
    while cur.right: cur = cur.right      # walk to the new tail
    cur.right = savedRight                  # reattach the original right subtree there

# 1110. Delete Nodes And Return Forest — postorder, pass "isRoot" down
def dfsForest(node, isRoot: bool, toDelete: set[int], forest: list) -> None:
    if not node: return
    deleted = node.val in toDelete
    if isRoot and not deleted: forest.append(node)
    dfsForest(node.left,  deleted, toDelete, forest)   # if THIS node is deleted, its children become roots
    dfsForest(node.right, deleted, toDelete, forest)
    if deleted: node.left = node.right = None            # detach so the (deleted) parent link is severed

# 366. Find Leaves of Binary Tree — height buckets peel the tree layer by layer
leafBuckets = []
def heightBucket(node) -> int:
    if not node: return -1
    h = 1 + max(heightBucket(node.left), heightBucket(node.right))
    if len(leafBuckets) == h: leafBuckets.append([])
    leafBuckets[h].append(node.val)
    return h
```

### F12 — Tree DP (include/exclude choices, subtree aggregation)
**Template:** 4, extended to a decision at each node.

```python
# 337. House Robber III — classic (rob, skip) pair
def robDfs(node) -> tuple[int, int]:
    if not node: return (0, 0)
    Lrob, Lskip = robDfs(node.left)
    Rrob, Rskip = robDfs(node.right)
    rob  = node.val + Lskip + Rskip                 # rob here -> children can't be robbed
    skip = max(Lrob, Lskip) + max(Rrob, Rskip)        # skip here -> children free to choose
    return (rob, skip)

def rob(root) -> int:
    r, s = robDfs(root)
    return max(r, s)

# 979. Distribute Coins in Binary Tree — "excess" flows through edges
moves = 0
def distributeDfs(node) -> int:
    global moves
    if not node: return 0
    L, R = distributeDfs(node.left), distributeDfs(node.right)
    moves += abs(L) + abs(R)              # coins must cross each edge |excess| times, in either direction
    return node.val + L + R - 1            # this subtree's surplus (negative = deficit)

# 222. Count Complete Tree Nodes — exploit completeness for O(log^2 n)
def leftHeight(node) -> int:
    h = 0
    while node: h += 1; node = node.left
    return h

def rightHeight(node) -> int:
    h = 0
    while node: h += 1; node = node.right
    return h

def countNodes(root) -> int:
    if not root: return 0
    lh, rh = leftHeight(root), rightHeight(root)
    if lh == rh: return (1 << lh) - 1      # perfect subtree -> closed-form count, no recursion needed
    return 1 + countNodes(root.left) + countNodes(root.right)
```

### F13 — Advanced Hybrids (whole-tree relationships, coordinate DFS, divide & conquer)
These step outside "pure recursion on the tree shape" into graph techniques layered on top of a tree.

```python
# 863. All Nodes Distance K in Binary Tree — add parent pointers, then BFS in 3 directions
from collections import deque

def buildParents(node, parent, pmap: dict) -> None:
    if not node: return
    if parent: pmap[node] = parent
    buildParents(node.left, node, pmap)
    buildParents(node.right, node, pmap)

def distanceK(root, target, k: int) -> list[int]:
    pmap = {}
    buildParents(root, None, pmap)
    q = deque([target]); seen = {target}
    d = 0
    while q:
        sz = len(q)
        if d == k: return [n.val for n in q]
        for _ in range(sz):
            node = q.popleft()
            for nei in (node.left, node.right, pmap.get(node)):
                if nei and nei not in seen:
                    seen.add(nei); q.append(nei)
        d += 1
    return []
```

```python
# 834. Sum of Distances in Tree — rerooting DP: one pass down, one pass "moving the root"
# (assumes globals n, graph, subSize, ans are set up before calling)
n = 0; graph = []; subSize = []; ans = []
def dfs1(node: int, parent: int) -> int:                  # pass 1: sizes + distance-sum FOR THE ROOT ONLY
    subSize[node] = 1; distSum = 0
    for child in graph[node]:
        if child != parent:
            childDist = dfs1(child, node)
            distSum += childDist + subSize[child]        # every node in child's subtree is 1 farther via `node`
            subSize[node] += subSize[child]
    return distSum

def dfs2(node: int, parent: int) -> None:                 # pass 2: reroot in O(1) per edge
    for child in graph[node]:
        if child != parent:
            # moving the root across the edge (node -> child): subSize[child] nodes get 1 CLOSER,
            # the remaining (n - subSize[child]) nodes get 1 FARTHER
            ans[child] = ans[node] - subSize[child] + (n - subSize[child])
            dfs2(child, node)
```

```python
# 987. Vertical Order Traversal — DFS assigns (row, col) coordinates, then group + sort
from collections import defaultdict

def verticalTraversal(root) -> list[list[int]]:
    cols = defaultdict(list)                       # col -> (row, val); sort by col at the end
    def dfs(node, row: int, col: int) -> None:
        if not node: return
        cols[col].append((row, node.val))
        dfs(node.left,  row + 1, col - 1)
        dfs(node.right, row + 1, col + 1)
    dfs(root, 0, 0)
    res = []
    for col in sorted(cols):
        items = sorted(cols[col])                    # ties: lower row first, then lower value
        res.append([v for _, v in items])
    return res
```

```python
# 427. Construct Quad Tree — same divide-and-conquer as Template 1, just 4-way instead of 2-way
# (Node(val, isLeaf) is the quad-tree node with topLeft/topRight/bottomLeft/bottomRight fields)
def construct(grid: list[list[int]], r: int, c: int, size: int):
    allSame = True
    for i in range(r, r + size):
        if not allSame: break
        for j in range(c, c + size):
            if grid[i][j] != grid[r][c]:
                allSame = False; break
    if allSame: return Node(grid[r][c] == 1, True)
    half = size // 2
    n = Node(True, False)
    n.topLeft     = construct(grid, r, c, half)
    n.topRight    = construct(grid, r, c + half, half)
    n.bottomLeft  = construct(grid, r + half, c, half)
    n.bottomRight = construct(grid, r + half, c + half, half)
    return n
```

**A nice cross-topic callback:** 653 (Two Sum IV — Input is a BST) is a BST problem that resolves into your **two-pointers** pattern, not a new tree pattern at all — inorder-traverse to get the sorted values, then run a converging two-pointer over that array:
```python
def findTarget(root, k: int) -> bool:
    vals = []
    def inorder(n) -> None:
        if not n: return
        inorder(n.left); vals.append(n.val); inorder(n.right)
    inorder(root)
    lo, hi = 0, len(vals) - 1
    while lo < hi:
        s = vals[lo] + vals[hi]
        if s == k: return True
        if s < k: lo += 1
        else: hi -= 1
    return False
```

---

## 5. Deep Dry-Runs

### Dry-run A — Diameter (F1 / Template 3)
```
        1
       / \
      2   3
     / \
    4   5
```
| call | L | R | diameter update | returns |
|---|---|---|---|---|
| height(4) | 0 | 0 | max(0, 0)=0 | 1 |
| height(5) | 0 | 0 | max(0, 0)=0 | 1 |
| height(2) | 1 | 1 | max(0, 1+1)=2 | 2 |
| height(3) | 0 | 0 | max(2, 0)=2 | 1 |
| height(1) | 2 | 1 | max(2, 2+1)=**3** | 3 |

Final diameter = **3** (edges), matching path 4→2→1→3 or 5→2→1→3. ✓

### Dry-run B — Path Sum III (F4, prefix-sum-on-tree)
```
    1
   / \
  2   3
```
target = 3. `count` starts as `{0:1}`.

| step | prefix | count[prefix-target] added | paths so far | count map after |
|---|---|---|---|---|
| enter node 1 | 1 | count[1-3]=count[-2]=0 | 0 | {0:1, 1:1} |
| enter node 2 | 3 | count[3-3]=count[0]=1 → **path [1,2]** | 1 | {0:1,1:1,3:1} |
| leave node 2 | — | — | — | {0:1,1:1} (3 removed) |
| enter node 3 | 4 | count[4-3]=count[1]=1 → **path [3] alone** | 1 | {0:1,1:1,4:1} |
| leave node 3 | — | — | — | {0:1,1:1} |
| leave node 1 | — | — | **total = 2** | {0:1} |

Two valid paths found: `[1,2]` (sum 3) and `[3]` alone (sum 3). ✓ Matches expectation.

### Dry-run C — LCA on a general binary tree (F8)
```
      3
     / \
    5   1
   / \
  6   2
```
Find `LCA(6, 2)`:
- `lca(3,6,2)`: not null/match → recurse both sides
  - `lca(5,6,2)`: not null/match → recurse both sides
    - `lca(6,6,2)`: `root==p` → returns `6`
    - `lca(2,6,2)`: `root==q` → returns `2`
    - both non-null → **returns `5`** (split point)
  - `lca(1,6,2)`: neither target below it → returns `None`
  - L=`5`, R=`None` → not both non-null → **returns `5`**

Final answer: **5**. Correct — 5 is the parent of both 6 and 2. ✓

### Dry-run D — Rerooting formula (F13, conceptual)
If `ans[root]=10`, `n=6`, and moving the root across an edge into a child whose subtree has `subSize[child]=2`:
```
ans[child] = ans[root] - subSize[child] + (n - subSize[child])
           = 10        - 2             + (6 - 2)
           = 10 - 2 + 4 = 12
```
Interpretation: the 2 nodes in `child`'s subtree each got 1 unit closer (−2 total), the other 4 nodes each got 1 unit farther (+4 total). One O(1) formula per edge instead of recomputing sums from scratch — that's the whole trick.

---

## 6. Broken-Implementation Exercise: Validate BST

Here's a tempting but **wrong** implementation — it only compares a node to its *immediate* children, not to the full chain of ancestor bounds:

```python
# BUGGY — only checks the immediate parent/child relationship
def isValidBST_BUGGY(node) -> bool:
    if not node: return True
    if node.left  and node.left.val  >= node.val: return False
    if node.right and node.right.val <= node.val: return False
    return isValidBST_BUGGY(node.left) and isValidBST_BUGGY(node.right)
```

Counterexample:
```
      5
     / \
    3   8
       / \
      4   9
```
Inorder here is `3, 5, 4, 8, 9` — not sorted (5 then 4), so this is **not** a valid BST. Node 4 must be greater than 5 (it's in 5's right subtree) but it's only ever compared to its direct parent 8.

Dry run of the buggy version:
```
isValidBST_BUGGY(5): left(3)<5 ✓, right(8)>5 ✓ → recurse
  isValidBST_BUGGY(3): leaf → true
  isValidBST_BUGGY(8): left(4)<8 ✓, right(9)>8 ✓ → recurse
    isValidBST_BUGGY(4): leaf → true
    isValidBST_BUGGY(9): leaf → true
  → true
→ BUGGY RETURNS TRUE (WRONG)
```

The fix — Template 2, carry the **full inherited range**, not just the parent's value:
```python
def isValidBST(node, lo=float('-inf'), hi=float('inf')) -> bool:
    if not node: return True
    if node.val <= lo or node.val >= hi: return False
    return isValidBST(node.left, lo, node.val) and isValidBST(node.right, node.val, hi)
```
Dry run of the fix on the same tree:
```
isValidBST(5, -inf, +inf): 5 in range ✓
  isValidBST(3, -inf, 5): 3 in range ✓, leaf → true
  isValidBST(8, 5, +inf): 8 in range ✓
    isValidBST(4, 5, 8): 4 <= lo(5) → FALSE ← caught it
→ CORRECTLY RETURNS FALSE
```
**Lesson:** BST validity is a property of the whole ancestor chain, not adjacent pairs. Any time a subtree's constraint depends on something more than one level up, you need Template 2 (inherited state), not a single-level check.

---

## 7. Master Bug Checklist

1. **Wrong base case for the combine step.** Ask explicitly: "what value makes `combine()` correct when a subtree is empty?" (0 for sums/counts, `True` for balanced/valid checks, `-inf` for max-with-negatives, `0` for depth.)
2. **Height vs. depth, edges vs. nodes** — diameter is usually asked in *edges*; height/depth is usually in *nodes*. Confirm the definition before coding.
3. **`minDepth` treating a single-child node as a leaf** — a node with one missing child is *not* a leaf; you must force the recursion down the existing child.
4. **Forgetting `path.pop()` / rollback** on shared mutable state (a `path` list, a prefix-sum dict) when backtracking out of a subtree.
5. **BST validation using only the immediate parent** instead of the full ancestor range (Section 6).
6. **Not snapshotting `len(q)` before the BFS level loop** — pushing children into the same queue you're iterating corrupts level boundaries.
7. **Integer overflow** on path sums or large values — not an issue in Python (arbitrary-precision ints), but in Java/C++ use a 64-bit type for any accumulating sum.
8. **Recursion depth on adversarial skewed trees** (e.g., 10⁵ nodes in a line) — know when to reach for an iterative/explicit-stack version (Template 9) instead of blowing the call stack.
9. **Reusing global/static accumulators** (`best`, `count` map, `moves`) across multiple calls without resetting them.
10. **Mixing return-value semantics in LCA-style problems** — decide up front whether the function returns *the answer node*, *a boolean "found here"*, or *a count*, and keep it consistent through every recursive call.
11. **O(n²) construction from traversals** — always build a `dict` of value → index for the inorder array once, up front, rather than linear-scanning for the root's index inside the recursion.

---

## 8. Pre-Coding Interview Ritual

Say these out loud before writing code — it signals rigor and it genuinely prevents half the bugs above.

- "Is this a general binary tree or a BST? That changes whether I get to prune one branch (O(h)) or must visit every node (O(n))."
- "Are node values guaranteed unique? Can I compare by value, or do I need to compare by pointer identity?"
- "What should happen on an empty tree, or a single node?" — confirm edge cases before coding.
- "I'll define what this function returns for `None` first — that's my base case."
- "Then I'll write the combine step assuming both children's recursive calls already gave me correct answers for their subtrees — that's the inductive step."
- "Is O(h) recursion-stack space acceptable, or do you want strictly O(1) extra space?" (only bring up Morris traversal if pushed — it's rarely the primary ask.)
- "Does the interviewer want the actual node returned, or a value/count/boolean?"

---

## 9. Complexity Cheat Sheet

| Operation | Time | Extra Space |
|---|---|---|
| Any full traversal (pre/in/post/level) | O(n) | O(h) recursion stack, or O(w) for BFS (w = max width) |
| BST search/insert/delete (directed) | O(h) — O(log n) balanced, O(n) skewed | O(h) |
| Construction from traversals (with hashmap) | O(n) | O(n) |
| Morris traversal | O(n) | **O(1)** |
| Path Sum III (prefix-sum hybrid) | O(n) | O(n) hashmap + O(h) stack |
| Binary lifting kth ancestor (build / query) | O(n log n) / O(log n) | O(n log n) |
| Rerooting (sum of distances) | O(n) total (2 passes) | O(n) |
| Count Complete Tree Nodes (exploit shape) | O(log² n) | O(log n) |

---

## 10. Decision Framework — "Which template do I reach for?"

- Need info about **just this node's own subtree** (size, sum, height)? → **Template 1** (bottom-up return)
- Need to check/act using context accumulated **from the root down** (depth-so-far, an allowed value range, a running product)? → **Template 2** (top-down state)
- Need the best value along a path that can **turn at some node** (diameter, max path sum, longest univalue path)? → **Template 3** (hybrid: state down + global + single-branch-up)
- Need **multiple pieces of subtree info combined at once** (balanced+height, size+sum) to avoid O(n²)? → **Template 4** (pair/tuple return)
- Need **every root-to-leaf path enumerated**? → **Template 5** (backtracking with rollback)
- Path can **start/end anywhere** in the tree (not just root or leaf) with a target sum? → **F4** — Template 1 + rollback-hashmap (your prefix-sum pattern, transplanted)
- Is it specifically a **BST**, and the query is about ordering/search/insert/delete? → **Template 6** (directed O(h))
- **Comparing two trees** (or a tree to its mirror) for structural equality? → **Template 7** (lockstep)
- Need info **level by level** (zigzag, right-view, level sums, connecting siblings)? → **Template 8** (BFS)
- **Building** the tree from an array/other traversal? → Template 1 as divide-and-conquer over index ranges (**F9**)
- Need **distances/relationships between arbitrary node pairs** across the whole tree (not just ancestor↔descendant)? → escalate: parent-pointer + BFS (863-style), rerooting DP (834-style), or binary lifting (1483-style) — **F13**

---

## 11. Tiered Practice Ladder (mapped onto your Google list)

**Tier 1 — Foundations (should be automatic, <10 min each)**
104 Max Depth · 111 Min Depth · 100 Same Tree · 101 Symmetric Tree · 226 Invert Binary Tree · 94/144 Preorder/Inorder Traversal · 102 Level Order · 700 Search in a BST · 701 Insert into a BST · 938 Range Sum of BST · 404 Sum of Left Leaves

**Tier 2 — Core L4 bar (15–25 min each)**
110 Balanced Binary Tree · 543 Diameter of Binary Tree · 98 Validate BST · 230 Kth Smallest in BST · 236 LCA (Binary Tree) · 235 LCA (BST) · 103 Zigzag Level Order · 107 Level Order II · 199 Right Side View · 105/106 Construct from Traversals · 108/109 Sorted Array/List → BST · 257 Binary Tree Paths · 113 Path Sum II · 129 Sum Root to Leaf Numbers · 450 Delete Node in a BST · 572 Subtree of Another Tree · 662 Max Width · 116 Populate Next Right Pointers · 297 Serialize/Deserialize · 114 Flatten to Linked List · 337 House Robber III · 1448 Count Good Nodes · 530 Min Absolute Diff in BST · 501 Find Mode in BST · 653 Two Sum IV (Input is BST) · 99 Recover BST · 1161 Max Level Sum · 1376 Time Needed to Inform Employees · 222 Count Complete Tree Nodes · 965 Univalued Binary Tree

**Tier 3 — Hard / L4-stretch**
124 Binary Tree Maximum Path Sum · 437 Path Sum III · 979 Distribute Coins in Binary Tree · 863 All Nodes Distance K · 834 Sum of Distances in Tree · 987 Vertical Order Traversal · 427 Construct Quad Tree · 1483 Kth Ancestor of a Tree Node · 2096 Step-By-Step Directions · 95/96 Unique Binary Search Trees I/II · 3203 Min Diameter After Merging Two Trees · 366 Find Leaves of Binary Tree · 1110 Delete Nodes And Return Forest · 2196 Create Binary Tree From Descriptions · 3559 Number of Ways to Assign Edge Weights II (LCA + parity + combinatorics — tackle after F8) · 2421 Number of Good Paths (Union-Find layered on a tree — different core skill, tackle after Union-Find is solid)

---

## 12. In your list but NOT core tree-recursion problems

A "Google" tag pulls in problems that use a tree *node* but the actual technique is Fenwick tree / segment tree / array-DP, not the recursion templates above. Don't force these into the tree mental model — they deserve their own dedicated session:

- **493 Reverse Pairs**, **327 Count of Range Sum**, **315 Count of Smaller Numbers After Self** — merge-sort-with-counting or Fenwick tree (BIT) over compressed values
- **307 Range Sum Query - Mutable** — Fenwick tree or segment tree over an array
- **715 Range Module**, **3161 Block Placement Queries**, **3501 Maximize Active Section with Trade II** — interval/segment tree structures
- **2407 Longest Increasing Subsequence II**, **2213 Longest Substring of One Repeating Character** — segment tree + DP
- **3479 Fruits Into Baskets III** — Fenwick tree / ordered-set over positions
- **406 Queue Reconstruction by Height** — greedy + sorted insertion (no tree recursion at all)
- **703 Kth Largest Element in a Stream** — heap (your heaps session already covers this)
- **673 Number of Longest Increasing Subsequence**, **3691/3962/2913/3737** — array DP / heap / combinatorics problems that happen to be Google-tagged, unrelated to tree recursion

Say the word if you want a dedicated **Fenwick Tree / Segment Tree mastery guide** next — same format (templates, families, dry-runs, bug checklist) — that would cleanly absorb this whole leftover list.

---

## 13. What's next

Natural follow-ups from here, in roughly the order I'd recommend:
- A focused **debugging session**: I hand you 3–4 broken tree implementations (one per major template) and you diagnose them cold, the same way we did with `isValidBST_BUGGY` above.
- **Union-Find on trees** (needed for 2421 Number of Good Paths and similar) as its own short add-on to F13.
- The **Fenwick/Segment Tree guide** flagged in Section 12, to properly close out the rest of your Google list.

Just tell me which one and we'll go deep on it the same way.
