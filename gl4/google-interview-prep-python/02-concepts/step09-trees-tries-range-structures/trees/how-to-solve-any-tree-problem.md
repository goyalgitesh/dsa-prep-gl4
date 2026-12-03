# How to Solve Any Tree Problem (And Never Get Recursion Wrong)

## The 4-Step Framework

### Step 1: Decide the Direction (30 seconds)

Ask yourself: **"Does the answer at a node depend on its children or its parent?"**

```
Children → Bottom-up (postorder): return info UP
Parent   → Top-down (preorder): pass info DOWN
Both     → Two-pass (or use global variable)
```

| Signal in problem | Direction |
|---|---|
| "height", "depth", "diameter" | Bottom-up |
| "sum of subtree", "count nodes" | Bottom-up |
| "is valid BST" (needs bounds) | Top-down |
| "path from root", "good nodes" (needs max so far) | Top-down |
| "max path sum", "cameras" | Bottom-up + global update |
| "sum of distances in tree" | Two-pass (rerooting) |

---

### Step 2: Define the Contract (THE most important step)

Before writing ANY code, answer in one sentence:

> **"My function takes ___ and returns ___ for each node."**

Write it as a comment. If you can't state it clearly, you will get bugs.

```python
# CONTRACT: returns the height of the subtree rooted at `node`
# (height = number of edges on longest path to a leaf)
def height(node: Optional[TreeNode]) -> int: ...

# CONTRACT: returns the max sum of a SINGLE-ARM path starting at `node` going down
# (single-arm = parent can extend it upward)
def dfs(node: Optional[TreeNode]) -> int: ...

# CONTRACT: returns (max_sum_if_we_rob_this_node, max_sum_if_we_skip_this_node)
def dfs(node: Optional[TreeNode]) -> tuple[int, int]: ...
```

**The bug test**: Can your parent USE what you return? If not, wrong contract.

---

### Step 3: Write the Template (mechanical)

Every tree recursion follows this skeleton:

```python
def dfs(node, parent_info):  # returns RETURN_TYPE
    # 1. BASE CASE — what to return for null/leaf
    if not node:
        return BASE_VALUE

    # 2. RECURSE — get info from children
    leftResult = dfs(node.left, ...)
    rightResult = dfs(node.right, ...)

    # 3. COMBINE — compute answer AT this node
    #    This is where bugs happen. Ask:
    #    "What does THIS node contribute?"
    myAnswer = combine(leftResult, rightResult, node.val)

    # 4. (Optional) UPDATE GLOBAL — if answer uses BOTH children
    #    but you can only return ONE arm to parent
    global globalAns
    globalAns = max(globalAns, someExpressionUsingBoth)

    # 5. RETURN — what does my parent need from me?
    return myAnswer
```

---

### Step 4: The Mental Trace (catches bugs in 30 seconds)

Use this tiny tree:

```
    1
   / \
  2   3
```

Trace your function on each node and verify:
- `dfs(2)` returns what? Does it match your contract?
- `dfs(3)` returns what? Same check.
- `dfs(1)` uses those values — does it combine them correctly?
- Does the final answer make sense?

If any value violates your contract, you found the bug.

---

## The 5 Common Bugs (and how to prevent them)

### Bug 1: Returning the global answer instead of what parent needs

```python
# WRONG — returns global, parent can't use it
def dfs(node):
    ...
    ans = max(ans, left + right + node.val)
    return ans  # ← BUG: parent adds to this, gets nonsense

# RIGHT — return only what parent can extend
def dfs(node):
    ...
    ans = max(ans, left + right + node.val)  # update global
    return max(left, right) + node.val        # return one arm
```

**Rule**: If your function updates a global AND returns, they are NEVER the same value.

---

### Bug 2: Forgetting to handle negative contributions

```python
# WRONG — includes negative paths that make things worse
left = dfs(node.left)
right = dfs(node.right)
ans = max(ans, left + right + node.val)

# RIGHT — clamp at 0 (don't include negative arms)
left = max(0, dfs(node.left))
right = max(0, dfs(node.right))
```

**Rule**: Whenever including a subtree is OPTIONAL, wrap with `max(0, ...)`.

---

### Bug 3: Wrong base case

```python
# WRONG for height — leaf should be 0 edges, not 1
if not node:
    return 0  # This makes leaves return 1 in the recursion

# DEPENDS ON CONTRACT:
# If height = edges: null→0, leaf contributes 0, parent adds 1
# If height = nodes: null→0, leaf contributes 1
```

**Rule**: Trace your base case on a single-node tree. Does it give the right answer?

---

### Bug 4: Doing work at null instead of leaf

```python
# Sometimes you need to handle leaf explicitly
if not node.left and not node.right:
    pass  # leaf-specific logic (e.g., path sum must END at leaf)

# vs. just checking null
if not node:
    return 0  # This processes every null, which may be wrong
```

**Rule**: "Path ends at leaf" ≠ "path ends at null". Read the problem carefully.

---

### Bug 5: Top-down passing wrong info

```python
# WRONG — validate BST with wrong bounds
def dfs(node, lo: int, hi: int) -> bool:  # ← in C++/Java an int bound overflows for INT_MIN/INT_MAX;
    ...                                    #   Python ints don't overflow, but a bound equal to a node value still fails

# RIGHT — use -inf/inf (or None) as the initial bounds
def dfs(node, lo: float, hi: float) -> bool:
    if not node:
        return True
    if node.val <= lo or node.val >= hi:
        return False
    # WHY: left child must be < node.val, so node.val becomes new upper bound
    # WHY: right child must be > node.val, so node.val becomes new lower bound
    return dfs(node.left, lo, node.val) and dfs(node.right, node.val, hi)
```

**Rule**: Bounds narrow as you go down. Left inherits parent's lo, gains parent's val as hi. Right inherits parent's hi, gains parent's val as lo.

---

## Quick Pattern Lookup

| Problem | Return type | Return what | Update global with |
|---------|------------|-------------|-------------------|
| Max depth | `int` | `1 + max(L, R)` | — |
| Diameter | `int` (height) | `1 + max(L, R)` | `L + R` |
| Max path sum | `int` (one arm) | `max(L,R) + val` | `L + R + val` |
| Balanced check | `int` (-1 if bad) | height or -1 | — |
| LCA | `TreeNode*` | found node or null | — |
| House robber III | `tuple[int, int]` | `(rob, skip)` | — |
| Cameras | `int` (state 0/1/2) | state | count++ |
| Validate BST | `bool` | valid or not | — |
| Good nodes | `int` (count) | count in subtree | — |
| Serialize | `string` | encoded subtree | — |

---

## Full Example: Max Path Sum (Shows Every Principle)

### Wrong Version (common bugs)

```python
class Solution:
    def __init__(self):
        self.ans = -math.inf

    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0
        if not root.left and not root.right:
            return root.val

        left = root.val + self.maxPathSum(root.left)    # BUG: adds val to global answer
        right = root.val + self.maxPathSum(root.right)  # BUG: same

        self.ans = max(self.ans, root.val)
        self.ans = max(self.ans, right + left - root.val)

        return self.ans  # BUG: returning global, not one arm
```

**What's wrong**:
1. `maxPathSum` returns `ans` (global max), not "best arm from this node" — parent can't use it
2. No `max(0, child)` — negative paths should be ignored
3. Mixing public API with recursive helper

### Correct Version

```python
class Solution:
    def __init__(self):
        self.ans = -math.inf

    # CONTRACT: returns max sum of a single-arm path starting at `node` going DOWN
    def _dfs(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 0

        # WHY max(0,...): if child's best path is negative, don't include it
        left = max(0, self._dfs(node.left))
        right = max(0, self._dfs(node.right))

        # THIS uses both arms — only for global answer, NOT returned
        self.ans = max(self.ans, left + right + node.val)

        # RETURN only one arm (parent will pick left OR right, not both)
        return max(left, right) + node.val

    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        self._dfs(root)
        return self.ans
```

### Mental Trace

```
Tree:   -10
        /  \
       9    20
           /  \
          15   7

dfs(9):  left=0, right=0. ans=max(-inf, 0+0+9)=9. return max(0,0)+9=9
dfs(15): left=0, right=0. ans=max(9, 0+0+15)=15.    return 15
dfs(7):  left=0, right=0. ans=max(15, 0+0+7)=15.    return 7
dfs(20): left=15, right=7. ans=max(15, 15+7+20)=42. return max(15,7)+20=35
dfs(-10): left=max(0,9)=9, right=max(0,35)=35.
          ans=max(42, 9+35+(-10))=max(42,34)=42.    return max(9,35)+(-10)=25

Final: ans=42 ✓ (path: 15→20→7)
```

---

## The "Am I Done?" 10-Second Check

Before saying "I'm done" in an interview:

1. **Contract check**: "My dfs returns ___ " — say it out loud
2. **Null check**: What happens on empty tree? Single node?
3. **Negative check**: If values can be negative, did I handle `max(0, child)`?
4. **Both-vs-one check**: If I use both children in the answer, am I only returning one to parent?
5. **Tiny trace**: Run on `[1, 2, 3]` tree mentally — does the answer match?

If all 5 pass, submit with confidence.

---

## More Examples Applying the Framework

### Diameter of Binary Tree

```python
class Solution:
    def __init__(self):
        self.diameter = 0

    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        self.height(root)
        return self.diameter

    # CONTRACT: returns height (number of edges) of subtree rooted at node
    def height(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 0
        left = self.height(node.left)
        right = self.height(node.right)

        # GLOBAL UPDATE: diameter through this node = left height + right height
        self.diameter = max(self.diameter, left + right)

        # RETURN to parent: height = 1 + taller child
        return 1 + max(left, right)
```

### Lowest Common Ancestor

```python
# CONTRACT: returns the LCA if both p,q found in subtree,
#           or p/q if only one found, or None if neither found
def lowestCommonAncestor(root: Optional[TreeNode], p: TreeNode, q: TreeNode) -> Optional[TreeNode]:
    # BASE: null or found one of the targets
    if not root or root is p or root is q:
        return root

    left = lowestCommonAncestor(root.left, p, q)
    right = lowestCommonAncestor(root.right, p, q)

    # COMBINE: if both sides found something, this node is the LCA
    if left and right:
        return root
    # Otherwise bubble up whichever side found something
    return left if left else right
```

### Binary Tree Cameras (Greedy Bottom-up)

```python
class Solution:
    def __init__(self):
        self.cameras = 0

    def minCameraCover(self, root: Optional[TreeNode]) -> int:
        # If root is uncovered after DFS, it needs a camera
        if self.dfs(root) == 0:
            self.cameras += 1
        return self.cameras

    # CONTRACT: returns state of this node
    #   0 = NOT COVERED (needs parent to place camera)
    #   1 = HAS CAMERA (covers self, parent, and children)
    #   2 = COVERED (by a child's camera, doesn't need anything)
    def dfs(self, node: Optional[TreeNode]) -> int:
        if not node:
            return 2  # WHY: null is "covered" (doesn't need anything)

        left = self.dfs(node.left)
        right = self.dfs(node.right)

        # WHY: if ANY child is uncovered, I MUST place camera here
        if left == 0 or right == 0:
            self.cameras += 1
            return 1

        # WHY: if ANY child has camera, I'm covered (no action needed)
        if left == 1 or right == 1:
            return 2

        # WHY: both children are covered but no camera adjacent to me
        # I'm NOT covered — tell parent to handle it
        return 0
```

### Validate BST (Top-down bounds)

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        return self.dfs(root, -math.inf, math.inf)

    # CONTRACT: returns True if subtree at `node` is valid BST
    #           with all values strictly in range (lo, hi)
    def dfs(self, node: Optional[TreeNode], lo: float, hi: float) -> bool:
        if not node:
            return True

        # WHY: current node must be strictly within bounds
        if node.val <= lo or node.val >= hi:
            return False

        # WHY: left subtree must have values in (lo, node.val)
        #      right subtree must have values in (node.val, hi)
        return (self.dfs(node.left, lo, node.val)
                and self.dfs(node.right, node.val, hi))
```
