# Toolkit 05 — Trees (Binary, BST, N-ary, Unrooted)

> The biggest slice of your list (~40%). Ten patterns, each with a canonical template.
> Route into them with the TREE decision tree in `00-mind-framework.md` Part 2.

```python
# Assumed everywhere below:
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

**The two universal tree questions** (ask them on every problem):
1. *Top-down or bottom-up?* Info flows root→leaf (carry a parameter) or leaf→root
   (return a value)?
2. *What EXACTLY does my recursive function return, and for which node is the global
   answer updated?* (Often different! See §5 — the arm pattern.)

---

## 1. The four traversals — recursive + iterative

```python
# PREORDER  root-L-R : copy/serialize a tree, top-down accumulation (94/144/145 family)
# INORDER   L-root-R : BST => visits values in SORTED order (the BST superpower, §6)
# POSTORDER L-R-root : children finish before parent => all bottom-up DP (§5)
# LEVEL     BFS      : anything phrased "per level" (§2)

def inorder(root: TreeNode | None, out: list[int]) -> None:
    if not root: return                      # base case: empty subtree
    inorder(root.left, out)
    out.append(root.val)                     # visit BETWEEN children
    inorder(root.right, out)

# Iterative inorder — the one iterative traversal you MUST know cold.
# Powers: 230 Kth Smallest, 173 BST Iterator, 285 Successor, 2476 Closest Queries.
def inorderIterative(root: TreeNode | None) -> list[int]:
    out = []
    st = []
    cur = root
    while cur or st:
        while cur:                                       # dive left, saving the spine
            st.append(cur); cur = cur.left
        cur = st.pop()
        out.append(cur.val)                              # leftmost unvisited node
        cur = cur.right                                  # then its right subtree
    return out

# Iterative preorder: push RIGHT first so LEFT pops first.
def preorderIterative(root: TreeNode | None) -> list[int]:
    out = []
    if not root: return out
    st = [root]
    while st:
        u = st.pop()
        out.append(u.val)
        if u.right: st.append(u.right)       # right first...
        if u.left:  st.append(u.left)        # ...so left is on top
    return out
# Postorder iterative trick: preorder with children swapped (root-R-L), then reverse.
```

---

## 2. Level-order BFS — the frozen-size loop

One template, a dozen problems. The key line is `sz = len(q)` — it freezes the
current level so new pushes don't bleed into it.

```python
from collections import deque

def levelOrder(root: TreeNode | None) -> list[list[int]]:
    levels = []
    if not root: return levels               # empty tree guard — ALWAYS
    q = deque([root])
    while q:
        sz = len(q)                          # freeze this level's node count
        level = []
        for _ in range(sz):
            u = q.popleft()
            level.append(u.val)
            if u.left:  q.append(u.left)     # children belong to the NEXT level
            if u.right: q.append(u.right)
        levels.append(level)
    return levels
```

**Every variant is a one-line edit of the inner loop:**

| Problem | Edit |
|---|---|
| 107 Bottom-up | `reverse(levels)` at the end |
| 103 Zigzag | if level index odd, `reverse(level)` (don't fight the queue) |
| 199 Right Side View | keep only `i == sz-1` node |
| 513 Bottom Left | take `i == 0` of the LAST level |
| 515 Largest per Row / 1161 Max Level Sum / 637 Averages / 2583 Kth Largest Sum | aggregate `level` instead of storing |
| 429 N-ary Level Order | push all `children` |
| 116/117 Next Pointers | link `q` neighbors within the frozen loop (O(1) space alt: use the next pointers of the level ABOVE as a linked list) |
| 662 Max Width | store `(node, index)`: left=2i, right=2i+1; **normalize index −= level-min every level or unsigned overflow bites** |
| 993 Cousins | check same level AND different parent |
| 2641 Cousins II | per level: total sum; child's new value = total − (its parent's children sum) |
| 958 Completeness | plain BFS pushing nulls too; after the first null, NOTHING non-null may follow |
| 2415 Reverse Odd Levels | collect level, swap values symmetrically (or DFS two-pointer) |
| 2471 Min Ops to Sort Level | per level: min swaps to sort = (size − cycles) via position mapping |
| 623 Add One Row | BFS to depth−1, splice new nodes (watch depth==1 → new root) |
| 3319 Perfect Subtree / 2265 Avg Subtree | these are postorder (§5), not BFS — don't force BFS on subtree aggregates |

---

## 3. Top-down DFS — carry state DOWN, decide at leaves

```python
# LC 112 Path Sum: does a ROOT-TO-LEAF path sum to target?
def hasPathSum(root: TreeNode | None, targetSum: int) -> bool:
    if not root: return False                      # empty tree has NO paths (trap!)
    targetSum -= root.val                          # consume this node
    if not root.left and not root.right:           # LEAF = both children null.
        return targetSum == 0                      # decide ONLY at leaves — a node with
                                                   # one child is NOT a leaf (classic bug)
    return (hasPathSum(root.left, targetSum) or
            hasPathSum(root.right, targetSum))

# LC 113 Path Sum II — collect the paths: shared list + append/pop backtracking.
def collect(u, rem: int, path: list[int], out: list[list[int]]) -> None:
    if not u: return
    path.append(u.val)                             # choose
    rem -= u.val
    if not u.left and not u.right and rem == 0:
        out.append(path[:])                        # copy the current root-to-leaf path
    collect(u.left, rem, path, out)
    collect(u.right, rem, path, out)
    path.pop()                                     # un-choose — REQUIRED symmetry

# LC 129 Sum Root-to-Leaf Numbers: accumulator builds a number going down.
def sumNumbers(u, cur: int = 0) -> int:
    if not u: return 0
    cur = cur * 10 + u.val                         # append digit
    if not u.left and not u.right: return cur      # leaf: contribute the built number
    return sumNumbers(u.left, cur) + sumNumbers(u.right, cur)
# Same shape: 257 Paths (build string), 988 Smallest String (compare at leaves),
# 1448 Good Nodes (carry maxSoFar down), 1022 Binary Numbers (cur*2 + val),
# 298 Longest Consecutive (carry run length), 3593 Equalize Leaf Paths (down-depth +
# bottom-up fix count — hybrid).
```

**LC 437 Path Sum III — paths start ANYWHERE going down → prefix-sum on the recursion path:**

```python
from collections import defaultdict

# Same trick as "subarray sum equals K", but the 'array' is the current root path.
# cnt[s] = how many prefixes on the CURRENT path have sum s.
cnt = defaultdict(int)
def dfs(u, cur: int, target: int) -> int:
    if not u: return 0
    cur += u.val
    res = cnt[cur - target]                        # paths ending HERE
    cnt[cur] += 1                                  # add this prefix for descendants
    res += dfs(u.left, cur, target) + dfs(u.right, cur, target)
    cnt[cur] -= 1                                  # BACKTRACK the map on the way up —
    return res                                     # sibling subtrees must not see it

def pathSum(root, targetSum: int) -> int:
    cnt.clear()
    cnt[0] = 1                                     # empty prefix: path starting at root
    return dfs(root, 0, targetSum)
```

---

## 4. Bottom-up postorder — return info, combine at parent

```python
# LC 104 Max Depth — the "hello world" of bottom-up.
def maxDepth(root) -> int:
    if not root: return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))

# LC 111 MIN Depth — the famous asymmetry trap:
def minDepth(root) -> int:
    if not root: return 0
    L, R = minDepth(root.left), minDepth(root.right)
    # A node with ONE child is not on a path to its null side — a null child gives 0
    # but there is no leaf there. min(0, R) would cheat. Hence:
    if not root.left:  return 1 + R
    if not root.right: return 1 + L
    return 1 + min(L, R)

# LC 110 Balanced — return height, smuggle failure as -1 (avoids O(n^2) recompute).
def heightOrFail(u) -> int:
    if not u: return 0
    L = heightOrFail(u.left)
    if L == -1: return -1                          # propagate failure immediately
    R = heightOrFail(u.right)
    if R == -1: return -1
    if abs(L - R) > 1: return -1                   # THIS subtree is unbalanced
    return 1 + max(L, R)

def isBalanced(root) -> bool: return heightOrFail(root) != -1

# LC 100 Same Tree — structural recursion on TWO trees at once.
def isSameTree(p, q) -> bool:
    if not p and not q: return True                # both empty
    if not p or not q: return False                # one empty
    return (p.val == q.val and
            isSameTree(p.left, q.left) and
            isSameTree(p.right, q.right))
# 101 Symmetric = same idea mirrored: cmp(a.left, b.right) and cmp(a.right, b.left).
# 951 Flip Equivalent: match (L,L)+(R,R) OR (L,R)+(R,L).
# 572 Subtree: at every node of s, try isSameTree(node, t)  (or serialize, §9).
# 617 Merge Two Trees: recurse pairwise, sum where both exist.
# 965 Univalued / 872 Leaf-Similar / 2331 Boolean Eval: trivial postorder folds.
```

---

## 5. THE ARM PATTERN — best path that may BEND (the most-tested tree idea)

The recursion returns the best **downward arm** (one straight path from the node into ONE
subtree). The candidate answer at each node **joins two arms**, but you may only RETURN one
— a parent can't use a bent path.

```python
# LC 543 Diameter of Binary Tree.
best = 0                                           # global answer (edges)
def arm(u) -> int:                                 # returns arm length in EDGES
    global best
    if not u: return -1                            # so a leaf's arm = 1 + (-1) = 0 edges
    L, R = arm(u.left), arm(u.right)
    best = max(best, L + R + 2)                    # path THROUGH u joins both arms
    return 1 + max(L, R)                           # but only ONE arm continues upward

# LC 124 Binary Tree Maximum Path Sum — same skeleton, values can be NEGATIVE.
bestSum = float('-inf')                            # must handle all-negative trees
def armSum(u) -> int:
    global bestSum
    if not u: return 0
    L = max(0, armSum(u.left))                     # clamp: a negative arm is better DROPPED
    R = max(0, armSum(u.right))
    bestSum = max(bestSum, u.val + L + R)          # bend at u
    return u.val + max(L, R)                       # extend one side only
# 687 Longest Univalue Path: arms reset to 0 when child value differs.
# 1339 Max Product of Split: postorder subtree sums, maximize sum*(total-sum) (no overflow in Python).
# 2872 K-Divisible Components: postorder sum; if subtree sum % k == 0, CUT (count++).
# 1373 Max Sum BST: postorder returns (isBST, min, max, sum) — same "combine children,
#      maybe update global, return upward info" shape.
```

**General tree DP with states — LC 337 House Robber III & 968 Cameras:**

```python
# Robber: each node returns TWO numbers — best if robbed, best if skipped.
def robDfs(u) -> tuple[int, int]:                  # (robbed, notRobbed)
    if not u: return (0, 0)
    lr, ln = robDfs(u.left)
    rr, rn = robDfs(u.right)
    robbed = u.val + ln + rn                       # rob u => children must be skipped
    notRobbed = max(lr, ln) + max(rr, rn)          # skip u => children free to choose
    return (robbed, notRobbed)

def rob(root) -> int:
    a, b = robDfs(root)
    return max(a, b)

# Cameras: 3 states — 0 = uncovered, 1 = has camera, 2 = covered (no camera).
# Greedy-from-leaves: place a camera only when a child is UNCOVERED.
cams = 0
def camDfs(u) -> int:
    global cams
    if not u: return 2                             # null counts as covered
    L, R = camDfs(u.left), camDfs(u.right)
    if L == 0 or R == 0:
        cams += 1; return 1                        # must place camera at u
    if L == 1 or R == 1: return 2                  # a child's camera covers u
    return 0                                       # covered children, u exposed

def minCameraCover(root) -> int:
    return cams + 1 if camDfs(root) == 0 else cams  # root may end uncovered!
# 2265 Avg-of-subtree / 250 Univalue subtrees / 366 Find Leaves (return height,
# bucket by it) / 1110 Delete & Return Forest (postorder; return None for deleted;
# add ORPHANED CHILDREN — and the root if it survives) — all the same returned-tuple idea.
```

---

## 6. BST patterns — "inorder = sorted" and pruning by range

```python
# PATTERN A: inorder with a `prev` pointer — validate / min-gap / mode / two-swapped.
prevNode = None
def validate(u) -> bool:                           # LC 98 Validate BST
    global prevNode
    if not u: return True
    if not validate(u.left): return False
    if prevNode and prevNode.val >= u.val:         # MUST be strictly increasing;
        return False                               # equal values = invalid BST here
    prevNode = u
    return validate(u.right)                       # (continue into the right subtree)
# Why prev-pointer over (min,max) ranges: no INT_MIN/INT_MAX boundary headaches
# (nodes can BE INT_MIN/INT_MAX; in Python use float('-inf')/float('inf') if you go the range route).
# 530/783 Min Abs Diff: track min(cur - prev) in inorder.
# 501 Mode: count runs of equal values in inorder (works without extra hash map).
# 99 Recover BST: inorder; find first pair prev>cur (mark first=prev,second=cur),
#    and keep updating second on the SECOND violation; swap the two values at the end
#    (adjacent swap creates only ONE violation — that's why second updates twice).
# 230 Kth Smallest: iterative inorder, stop at kth pop.
# 897 Increasing Order Tree: inorder, rebuild right-spine.
# 538/1038 Greater Sum Tree: REVERSE inorder (R-root-L), running suffix sum.
# 653 Two Sum in BST: inorder -> sorted array -> two pointers.
# 2476 Closest Queries: inorder -> sorted array -> bisect_left per query
#      (the tree may be a chain — you cannot rely on O(h) descent!).

# PATTERN B: prune by BST property — search / LCA / trim / closest.
def lcaBST(root, p, q):                            # LC 235
    # The LCA is the first node where p and q SPLIT (or equals one of them).
    while root:
        if p.val < root.val and q.val < root.val: root = root.left
        elif p.val > root.val and q.val > root.val: root = root.right
        else: return root                          # split point (or equal) = LCA
    return None
# 669 Trim BST: if val < lo -> answer lives ENTIRELY in right subtree; recurse.
# 285 Successor: walk down keeping the last node where you went LEFT.
# 938 Range Sum: recurse left only if val > lo, right only if val < hi.
# 1382 Balance BST: inorder -> sorted array -> build from middle recursively.
# 1932 Merge BSTs: leaves-first stitching + final full validation (hard but same tools).
```

---

## 7. TREE → GRAPH conversion — distances between ARBITRARY nodes

TreeNode pointers only go DOWN. When a problem needs movement UP (distance K, infection,
directions between nodes), build a parent map or full adjacency list, then run plain BFS.

```python
from collections import deque

# LC 863 All Nodes Distance K.
def distanceK(root, target, k: int) -> list[int]:
    # Step 1: parent pointers via any traversal.
    par = {}
    def build(u) -> None:
        if not u: return
        if u.left:  par[u.left] = u;  build(u.left)
        if u.right: par[u.right] = u; build(u.right)
    build(root)

    # Step 2: BFS from target moving left / right / UP.
    q = deque([target])
    vis = {target}
    d = 0
    while q and d < k:
        for _ in range(len(q)):
            u = q.popleft()
            for v in (u.left, u.right, par.get(u)):
                if v and v not in vis:
                    vis.add(v); q.append(v)
        d += 1
    return [u.val for u in q]
# 2385 Time to Infect: same conversion, answer = BFS depth till queue empties.
# 1367 Linked List in Binary Tree: DFS every start node + straight match (or KMP).
# 2096 Directions: find LCA, path p->LCA is all 'U', then LCA->q is L/R string.
# 2458 Height After Removal: precompute depth+height, per level keep top-2 heights —
#      answer for removing v uses the OTHER best at v's depth (no BFS per query!).
```

**Unrooted tree given as edge list** (n up to 2e5): build `adj = [[] for _ in range(n)]`, DFS
with `(u, parent)` — no visited array needed, just skip the parent:

```python
def dfsTree(u: int, p: int, adj: list[list[int]]) -> None:
    for v in adj[u]:
        if v == p: continue                        # the ONLY back-way in a tree
        dfsTree(v, u, adj)
# Powers: 2467 Most Profitable Path (Bob's timed path + Alice DFS), 1376 Inform
# Employees (DFS down, cost = informTime along path, take max), 2477 Fuel Cost
# (postorder subtree sizes: cars needed = ceil(size/seats) per edge),
# 3203 Merged Tree Diameter (diameter via two-pass BFS or arm-DFS per tree, then
# combine: max(d1, d2, ceil(d1/2)+ceil(d2/2)+1)), 2246 Longest Path with different
# chars (arm pattern on general tree).
```

---

## 8. LCA — three levels of weaponry

```python
# LEVEL 1: plain recursive LCA (LC 236) — one pass, O(n).
def lowestCommonAncestor(root, p, q):
    if not root or root is p or root is q: return root   # found one (or empty)
    L = lowestCommonAncestor(root.left, p, q)
    R = lowestCommonAncestor(root.right, p, q)
    if L and R: return root                        # p and q split here => root is LCA
    return L if L else R                           # both on one side (or none)
# Correct because inputs guarantee p,q EXIST. If existence isn't guaranteed,
# verify by searching for the other node under the returned LCA.

# LEVEL 2: parent pointers + depth equalization (when nodes carry parent, or after §7).

# LEVEL 3: BINARY LIFTING (LC 1483 Kth Ancestor; also LCA with many queries).
class BinaryLifting:
    def __init__(self, n: int, parent: list[int]):
        self.LOG = 1
        while (1 << self.LOG) < n: self.LOG += 1
        # up[j][v] = 2^j-th ancestor (-1 if none)
        self.up = [[-1] * n for _ in range(self.LOG + 1)]
        self.up[0] = parent[:]                     # 2^0 = direct parent
        for j in range(1, self.LOG + 1):           # 2^j = two hops of 2^(j-1)
            for v in range(n):
                if self.up[j-1][v] != -1:
                    self.up[j][v] = self.up[j-1][self.up[j-1][v]]

    def kthAncestor(self, v: int, k: int) -> int:
        for j in range(self.LOG + 1):
            if v == -1: break
            if k & (1 << j):                       # decompose k into powers of two
                v = self.up[j][v]
        return v
# Build O(n log n), query O(log k). For LCA: lift the deeper node to equal depth,
# then lift both together from the highest power down while ancestors differ.
```

---

## 9. Serialization & subtree identity

```python
# LC 297 Serialize/Deserialize — preorder with null markers ('#'), comma-separated.
# Null markers make the preorder UNIQUELY decodable (no inorder needed).
def serialize(root) -> str:
    if not root: return "#"
    return str(root.val) + "," + serialize(root.left) + "," + serialize(root.right)

def deserializeHelper(tokens):                     # tokens: an iterator over data.split(',')
    tok = next(tokens)
    if tok == "#": return None
    u = TreeNode(int(tok))                         # consume tokens in PREORDER —
    u.left = deserializeHelper(tokens)             # recursion rebuilds the exact shape
    u.right = deserializeHelper(tokens)
    return u

def deserialize(data: str):
    return deserializeHelper(iter(data.split(',')))

# 449 BST version: nulls unnecessary — preorder + value ranges rebuild it:
#    build(lo, hi): consume next value only if lo < v < hi.
# 428 N-ary: emit CHILD COUNT after each value (replaces null markers).
# 1028 Recover from Preorder with dashes: parse (depth, val) tokens; keep a stack of
#    the current path; pop to depth, attach left-first.
# 652 Find Duplicate Subtrees — canonical id per subtree, O(n):
ids = {}                                           # canonical string -> small int id
seen = {}                                          # id -> count
dups = []
def assignId(u) -> int:
    if not u: return 0                             # id 0 = null
    # Children ids FIRST (postorder) — string stays O(1) per node, not O(n).
    key = f"{u.val},{assignId(u.left)},{assignId(u.right)}"
    if key not in ids: ids[key] = len(ids) + 1
    id_ = ids[key]
    seen[id_] = seen.get(id_, 0) + 1
    if seen[id_] == 2: dups.append(u)              # report each duplicate ONCE
    return id_
# 572 Subtree of Another Tree: serialize both with delimiters ("^val,") and substring-
#    search — or just the O(n*m) double recursion from §4.
# 1948 Delete Duplicate Folders: same id trick on an n-ary path-trie; children must be
#    SORTED by name before hashing; mark & rebuild skipping dup ids (empty folders
#    are NOT duplicates of each other unless subtrees match — id 0 special case).
# 3327 DFS palindromes: postorder strings + hashing (or Manacher on the euler string).
```

---

## 10. REROOTING — "answer for EVERY node as root" (LC 834)

Two passes. Pass 1 (postorder): subtree sizes and downward answer for the root. Pass 2
(preorder): shift the root across each edge with an O(1) formula.

```python
# LC 834 Sum of Distances in Tree.
class SumOfDistances:
    def sumOfDistancesInTree(self, N: int, edges: list[list[int]]) -> list[int]:
        self.n = N
        self.adj = [[] for _ in range(N)]
        self.cnt = [1] * N                         # cnt[u] = size of u's subtree (pass 1 rooting)
        self.ans = [0] * N
        for a, b in edges:
            self.adj[a].append(b)
            self.adj[b].append(a)
        self.dfs1(0, -1)
        self.dfs2(0, -1)
        return self.ans

    def dfs1(self, u: int, p: int) -> None:        # compute cnt[] and ans[root]
        for v in self.adj[u]:
            if v != p:
                self.dfs1(v, u)
                self.cnt[u] += self.cnt[v]
                self.ans[u] += self.ans[v] + self.cnt[v]   # every node in v's subtree is 1 farther

    def dfs2(self, u: int, p: int) -> None:        # reroot: parent's answer -> child's
        for v in self.adj[u]:
            if v != p:
                # Moving root u -> v:  the cnt[v] nodes get CLOSER by 1,
                #                      the other n - cnt[v] nodes get FARTHER by 1.
                self.ans[v] = self.ans[u] - self.cnt[v] + (self.n - self.cnt[v])
                self.dfs2(v, u)
# The rerooting recipe generalizes: define what changes when the root slides across
# one edge, express it O(1) from the parent's answer. Used by: 3373 Target Nodes II
# (parity classes), 2581-style counting, 310 alternates (leaf peeling is simpler there).
# Recursion depth: chains of 1e5 nodes WILL exceed Python's default recursion limit (1000) —
# call sys.setrecursionlimit(...) (and possibly run in a big-stack thread) or convert to iterative.
```

---

## Edge-case quick list for this toolkit

- `root is None` FIRST LINE of every public function.
- Leaf = `!left && !right`. One-child nodes are NOT leaves (111, 112 traps).
- Values can be negative: max-path init to `float('-inf')`, clamp arms with `max(0, arm)`.
- Node values can be `-2**31` or `2**31 - 1`: BST validation via prev-pointer or `float('-inf')`/`float('inf')` bounds.
- Sums can be huge in C++/Java (root-to-leaf numbers, subtree sums, distance sums need 64-bit); Python ints never overflow.
- Skewed tree = recursion depth n: fine to mention; switch to iterative if n ≥ ~1e5.
- Duplicate VALUES exist: never identify nodes by value (use pointers) unless the problem
  guarantees uniqueness.
- 662 width: per-level index normalization against overflow.
- BST "sorted array" tricks still O(n) — don't claim O(k)/O(h) unless you early-exit.
