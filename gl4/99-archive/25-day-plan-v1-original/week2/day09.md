# Day 9 (Thu Aug 20) — Trees I: traversal + BST

Concepts: `concepts/trees/` — esp. `how-to-solve-any-tree-problem.md`, `04-bst-problems.md`, `07-problem-solving-framework.md`

| LC | Problem | Pattern | Unlocks |
|---|---|---|---|
| 102 | Level Order | BFS level template | 103, 107, 199, 1161, 116, 662 |
| 98 **SIM** | Validate BST | (lo,hi) bounds recursion | 99, 230, 700 |
| 105 | Build from Pre+In | inorder index map | 106, 1008, 889, 2196 |
| 236 | LCA Binary Tree | bubble-up null/node | 235, 2096, 1644 |
| 230 | Kth Smallest in BST | inorder early-stop | 450, 701, 99 |

**Warm-up (10 min):** re-derive LC 25 (reverse k-group) from memory. If it doesn't come out clean, it goes on the AGAIN pile.

**Assumed node type for every snippet below:**

```cpp
struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode* l, TreeNode* r) : val(x), left(l), right(r) {}
};
```

---

## LC 102 — Binary Tree Level Order Traversal

**Recognize (target <2 min):**
The question says "level", "row", "depth", "per row", "from the left/right", or asks for anything that is a *function of one horizontal slice* of the tree. That is BFS with a **frozen level width** — you snapshot `q.size()` before draining the level, so the nodes you push during the loop belong to the *next* level and don't leak into this one. This one template plus a 2–3 line delta solves six problems today; learn the template, not the six.

**Plan (say aloud before coding):**
- Queue seeded with `root`; bail immediately on `root == nullptr` (return empty, not `{{}}`).
- Outer loop while queue non-empty = "one iteration per level".
- `int sz = q.size();` **before** the inner loop — this is the whole trick.
- Inner loop `sz` times: pop, consume, push non-null children.
- Where you consume decides which problem you just solved: whole vector → 102, last element → 199, running sum → 1161, reversed on odd depth → 103.
- Time **O(n)** — every node enqueued and dequeued once. Space **O(w)** where `w` is the max level width, which is O(n) for a perfect tree's bottom row.

**Edge cases to state:**
- `root == nullptr` → return `{}`.
- Single node → `{{val}}`.
- Completely skewed tree (a linked list) → n levels of width 1; queue never exceeds 1.
- Never push null children — otherwise `sz` counts phantoms and you deref a null.
- Don't call `q.size()` inside the loop condition; it mutates as you push.

**C++ reference:**

```cpp
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> res;
        if (!root) return res;                  // empty tree -> no levels at all

        queue<TreeNode*> q;
        q.push(root);

        while (!q.empty()) {
            int sz = q.size();                  // THE trick: freeze this level's width
                                                // before we start pushing the next level
            vector<int> level;
            level.reserve(sz);

            for (int i = 0; i < sz; ++i) {
                TreeNode* cur = q.front();
                q.pop();
                level.push_back(cur->val);      // <-- swap this line to get 199/1161/103

                if (cur->left)  q.push(cur->left);   // never enqueue nullptr
                if (cur->right) q.push(cur->right);
            }
            res.push_back(std::move(level));
        }
        return res;
    }
};
```

**Dry run:** `[3,9,20,null,null,15,7]`.
- q=[3]. sz=1 → level=[3], push 9,20. res=[[3]].
- q=[9,20]. sz=2 → pop 9 (no kids), pop 20 (push 15,7). level=[9,20]. res=[[3],[9,20]].
- q=[15,7]. sz=2 → level=[15,7], no pushes. res=[[3],[9,20],[15,7]].
- q empty → done. Note how sz=2 kept 15 and 7 out of the `[9,20]` row.

**Unlocks:**

**103 Zigzag** — same loop, reverse every odd-indexed level. Two ways; say both, code one.
```cpp
// Option A (simplest to defend): build normally, reverse odd levels.
if (depth % 2 == 1) reverse(level.begin(), level.end());   // depth counter incremented per level

// Option B (no reverse call): pre-size the row and fill from the correct end.
vector<int> level(sz);
int idx = (depth % 2 == 0) ? i : sz - 1 - i;               // inside the inner loop
level[idx] = cur->val;
```
A deque of nodes with alternating push_front/push_back also works but is the easiest version to get wrong under pressure — mention it, don't code it.

**107 Level Order Bottom-Up** — build top-down, then one `reverse(res.begin(), res.end())`. Do **not** `res.insert(res.begin(), level)` per level: that is O(h·n) memmove for zero benefit.

**199 Right Side View** — `if (i == sz - 1) res.push_back(cur->val);`. That's the entire diff. (Left side view = `i == 0`.)

**1161 Max Level Sum** — accumulate `long long sum` over the level, track `best` and its 1-indexed level; keep the **first** level that attains the max, so compare with strict `>`.
```cpp
if (sum > best) { best = sum; bestLevel = depth; }   // strict > keeps the shallowest tie
```

**116 Populating Next Right Pointers** — inside the inner loop, `if (i < sz - 1) cur->next = q.front();` (after the pop, `q.front()` is the next node *in this same level* exactly when `i < sz-1`); leave the last node's `next` as null. The O(1)-space follow-up (117 generalizes it): walk level `d` using the `next` pointers you already wired, stitching level `d+1` with a dummy head — no queue at all.

**662 Maximum Width of Binary Tree** — the index trick. Give each node a heap-style position: root gets `0`, and a node at `i` has children `2*i` and `2*i+1`. Width of a level = `lastIdx - firstIdx + 1`, which counts the null gaps for free.
```cpp
int widthOfBinaryTree(TreeNode* root) {
    if (!root) return 0;
    long long best = 0;
    queue<pair<TreeNode*, unsigned long long>> q;
    q.push({root, 0});

    while (!q.empty()) {
        int sz = q.size();
        unsigned long long base = q.front().second;   // OFFSET NORMALIZATION:
        unsigned long long first = 0, last = 0;       // re-root each level's indices at 0 so the
                                                      // numbers never blow past 2^63 on a skewed
                                                      // tree of depth 3000
        for (int i = 0; i < sz; ++i) {
            auto [node, raw] = q.front(); q.pop();
            unsigned long long idx = raw - base;      // subtract the level's leftmost index
            if (i == 0)      first = idx;
            if (i == sz - 1) last  = idx;
            if (node->left)  q.push({node->left,  2 * idx});
            if (node->right) q.push({node->right, 2 * idx + 1});
        }
        best = max(best, (long long)(last - first + 1));
    }
    return (int)best;
}
```
Why normalization matters: a left-skewed tree of depth 60 already pushes `2*i` past `INT_MAX`; depth 3000 overflows even `unsigned long long`. Subtracting `base` per level keeps every index bounded by the level width. State this out loud — it's the only interesting thing in the problem.

---

### 45-min SIM

Run this one as a full interview: clarify → examples → approach + complexity **before** typing → code → dry run → edge sweep. Talk out loud the whole time. Timer on.

## LC 98 — Validate Binary Search Tree

**Recognize (target <2 min):**
"Is this a valid BST" is the canonical **bounds-propagation** problem. The BST invariant is *not* local — it is not "left child < parent < right child". It is "every node in the left subtree < parent" and "every node in the right subtree > parent". So the recursion must carry an **open interval** `(lo, hi)` downward, not just look at its two children. Equivalent framing: an inorder walk of a valid BST is strictly increasing — that's the second solution, and it's the one that generalizes to LC 99.

**Plan (say aloud before coding):**
- Clarify first: are duplicates allowed? LeetCode 98 says **strictly** less / greater, so duplicates are invalid. This is a real question to ask — some variants allow them on one side.
- `valid(node, lo, hi)`: null is vacuously true; else require `lo < node->val < hi`, then recurse left with `(lo, node->val)` and right with `(node->val, hi)`.
- The bound only ever *tightens* as you descend — each node's interval is the intersection of every ancestor decision.
- Overflow: nodes can be `INT_MIN`/`INT_MAX`, so sentinel bounds of `INT_MIN/INT_MAX` produce false negatives on a single-node tree `[INT_MIN]`. Fix with **`long long` bounds** (`LLONG_MIN/LLONG_MAX`) or with **nullable pointers** (`TreeNode* lo, *hi` meaning "no bound").
- Time **O(n)**, one visit per node. Space **O(h)** recursion stack — O(n) worst case on a skewed tree, O(log n) balanced.

**Why the naive "compare to children" fails** — state this before coding, it's the whole point of the problem:
```
      5
     / \
    1   6
       / \
      4   7        <- 4 < 6 and 6 < 7, so every parent/child pair looks fine locally,
                      but 4 sits in 5's RIGHT subtree and 4 < 5. Not a BST.
```
A local check has no memory of the ancestor `5`. The `(lo, hi)` interval *is* that memory. If you can only remember one counterexample for the whole plan, remember this one.

**Edge cases to state:**
- `root == nullptr` → true.
- Single node → true, **including** `val == INT_MIN` or `INT_MAX` (this is exactly what kills the `int`-sentinel version).
- Duplicate values anywhere → false (strict inequality on both sides).
- Deep skewed tree → recursion depth O(n); mention the iterative-inorder alternative if the interviewer raises stack depth.
- The "4 under 6" shape above — offer it as your own test case; interviewers notice.

**C++ reference:**

```cpp
class Solution {
public:
    bool isValidBST(TreeNode* root) {
        // long long bounds so that a node holding INT_MIN / INT_MAX is still comparable
        return valid(root, LLONG_MIN, LLONG_MAX);
    }

private:
    // Contract: every value in this subtree must lie strictly inside the OPEN interval (lo, hi).
    bool valid(TreeNode* node, long long lo, long long hi) {
        if (!node) return true;                          // empty subtree is trivially a BST

        if (node->val <= lo || node->val >= hi)          // strict on both sides => duplicates fail
            return false;

        return valid(node->left,  lo, node->val)         // left subtree: hi tightens to me
            && valid(node->right, node->val, hi);        // right subtree: lo tightens to me
    }
};
```

Nullable-pointer variant, when you'd rather not reason about integer widths at all:

```cpp
// lo / hi are ancestor NODES, or nullptr meaning "no constraint on that side".
bool valid(TreeNode* node, TreeNode* lo, TreeNode* hi) {
    if (!node) return true;
    if (lo && node->val <= lo->val) return false;
    if (hi && node->val >= hi->val) return false;
    return valid(node->left, lo, node) && valid(node->right, node, hi);
}
```

Inorder variant — worth naming because it *is* LC 99's skeleton:

```cpp
// Valid BST  <=>  inorder sequence is strictly increasing.
bool isValidBST(TreeNode* root) {
    stack<TreeNode*> st;
    TreeNode* cur = root;
    long long prev = LLONG_MIN;             // value of the previously visited node
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        if (cur->val <= prev) return false; // non-increasing step -> not a BST
        prev = cur->val;
        cur = cur->right;
    }
    return true;
}
```

**Dry run:** the counterexample `[5,1,6,null,null,4,7]`.
- `valid(5, -inf, +inf)` → 5 in range. Recurse right with `(5, +inf)`.
- `valid(6, 5, +inf)` → 6 in range. Recurse left with `(5, 6)`.
- `valid(4, 5, 6)` → `4 <= 5` → **false**. Bubbles up as false.
And on `[INT_MIN]`: `valid(INT_MIN, LLONG_MIN, LLONG_MAX)` → `INT_MIN > LLONG_MIN` → true. The `int`-sentinel version would have returned false here.

**Unlocks:**
- **99 Recover BST** — same inorder-prev scan, but instead of returning false on an inversion you *record* it (full code under LC 230 below).
- **230 Kth Smallest** — same inorder walk, stop at the k-th pop.
- **700 Search in a BST / 701 Insert** — the same "which side does the interval put me on" descent, iterative.
- **235 LCA in a BST** — bounds thinking applied to two targets at once (see LC 236).

---

## LC 105 — Construct Binary Tree from Preorder and Inorder Traversal

**Recognize (target <2 min):**
Two traversal arrays, "construct the tree". Preorder hands you the **root** (its first element of any slice); inorder hands you the **split** (everything left of the root's position is the left subtree, everything right is the right subtree). The naive version does a linear `find` for the root inside inorder → O(n²). Build a `value → inorder index` hash map once and it's O(n). Say "index map" within the first minute or you're going to spend the interview on `find`.

**Plan (say aloud before coding):**
- Precompute `pos[value] = index in inorder`. This requires **unique values** — ask, and note LC 105 guarantees it.
- Recurse on `(inL, inR, preRoot)`: the inorder slice `[inL, inR]` is the subtree, and `pre[preRoot]` is its root.
- `mid = pos[pre[preRoot]]`, `leftSize = mid - inL`.
- Left child: inorder slice `[inL, mid-1]`, preorder root `preRoot + 1` (preorder visits the whole left subtree immediately after the root).
- Right child: inorder slice `[mid+1, inR]`, preorder root `preRoot + 1 + leftSize` (skip the entire left subtree in preorder).
- Base case `inL > inR` → nullptr.
- Time **O(n)** (map build + one node per call). Space **O(n)** for the map plus **O(h)** stack.
- Getting the two child preorder-root offsets right is the *only* hard part. Derive `leftSize` out loud from the inorder split before writing them.

**Edge cases to state:**
- Empty inputs → nullptr.
- Single node → root with two null children.
- Fully skewed input (`pre=[1,2,3]`, `in=[3,2,1]` → left chain; `in=[1,2,3]` → right chain) — check that `leftSize` is 0 or `n-1` respectively.
- Duplicate values would make the split ambiguous → the map is invalid; call this out.
- Mismatched lengths / values that don't form a valid pair → out of contract here, but say you'd validate in production code.

**C++ reference:**

```cpp
class Solution {
public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        pos.reserve(inorder.size() * 2);
        for (int i = 0; i < (int)inorder.size(); ++i)
            pos[inorder[i]] = i;                       // needs UNIQUE values (guaranteed here)

        return build(preorder, 0, (int)inorder.size() - 1, 0);
    }

private:
    unordered_map<int,int> pos;                        // value -> its index in inorder

    // Build the subtree whose INORDER slice is [inL, inR].
    // pre[preRoot] is that subtree's root value.
    TreeNode* build(const vector<int>& pre, int inL, int inR, int preRoot) {
        if (inL > inR) return nullptr;                  // empty slice -> no node

        int rootVal = pre[preRoot];
        TreeNode* root = new TreeNode(rootVal);

        int mid      = pos[rootVal];                    // where the root splits inorder
        int leftSize = mid - inL;                       // how many nodes are in the left subtree

        // preorder layout of this subtree:  [root][ ...left (leftSize) ... ][ ...right... ]
        root->left  = build(pre, inL,     mid - 1, preRoot + 1);
        root->right = build(pre, mid + 1, inR,     preRoot + 1 + leftSize);

        return root;
    }
};
```

**Dry run:** `pre=[3,9,20,15,7]`, `in=[9,3,15,20,7]`. `pos = {9:0, 3:1, 15:2, 20:3, 7:4}`.
- `build(inL=0, inR=4, preRoot=0)`: root=3, mid=1, leftSize=1.
  - left = `build(0, 0, 1)`: root=9, mid=0, leftSize=0 → left=`build(0,-1,·)`=null, right=`build(1,0,·)`=null. Leaf 9. ✔
  - right = `build(2, 4, 0+1+1=2)`: `pre[2]=20`, mid=3, leftSize=`3-2=1`.
    - left = `build(2, 2, 3)`: `pre[3]=15` → leaf 15. ✔
    - right = `build(4, 4, 3+1=4)`: `pre[4]=7` → leaf 7. ✔
- Result `[3,9,20,null,null,15,7]`. ✔

**Unlocks:**
- **106 Build from Inorder + Postorder** — postorder's *last* element is the root; consume postorder from the back and build **right before left**.
- **889 Build from Preorder + Postorder** — no inorder means the shape isn't unique; use the left child's value to find the left subtree's extent in postorder.
- **1008 BST from Preorder** — no inorder needed at all: the sorted order *is* the inorder, so use the LC 98 `(lo, hi)` bounds and consume preorder with a moving cursor. O(n), one pass.
- **2196 Create Binary Tree From Descriptions** — same "build from a description" muscle: hash `value → node`, mark children, root is the node that is never a child.

---

## LC 236 — Lowest Common Ancestor of a Binary Tree

**Recognize (target <2 min):**
No BST ordering to exploit, so you cannot navigate — you must **search both sides and let the answer bubble up**. The postorder shape is: ask left, ask right, then decide at the current node. Each call answers one question: "did you see either target in your subtree, and if so what's the highest relevant node?" Return `nullptr` for "saw nothing". The node where the two reports arrive from *different* sides is the LCA. Note a node is allowed to be its own ancestor — that's why hitting `p` or `q` returns immediately.

**Plan (say aloud before coding):**
- Clarify: are `p` and `q` guaranteed present in the tree? LC 236 says yes. If not, you must additionally *count* found targets and only answer when both were seen — say this, it's the standard follow-up.
- Base: `!root || root == p || root == q` → return `root`. (Compare by pointer; values could repeat in a general binary tree.)
- `L = recurse(left)`, `R = recurse(right)`.
- `L && R` → the targets are split across this node → **`root` is the LCA**.
- Otherwise return whichever of `L`/`R` is non-null — "I found something below me, here it is".
- Time **O(n)** — worst case every node visited once. Space **O(h)** stack.
- Subtle bit to say out loud: when `p` is an ancestor of `q`, the recursion short-circuits at `p` and never looks below it. That's still correct, because `p` is the answer.

**Edge cases to state:**
- `p == q` → answer is that node.
- One target is the ancestor of the other → answer is the ancestor (the early return handles it).
- `p` or `q` is the root → root.
- Target missing (out of contract here) → this code returns the other target, which is *wrong* for the "may be absent" variant; fix with explicit found-flags.
- Skewed tree → O(n) depth.

**C++ reference:**

```cpp
class Solution {
public:
    // Returns: p or q if found in this subtree, the LCA if both were found here,
    //          nullptr if neither is present.  (Pointer comparison, not value.)
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if (!root || root == p || root == q)
            return root;                       // ran off the tree, or found a target

        TreeNode* L = lowestCommonAncestor(root->left,  p, q);
        TreeNode* R = lowestCommonAncestor(root->right, p, q);

        if (L && R) return root;               // targets sit on opposite sides -> I am the LCA
        return L ? L : R;                      // bubble up the single non-null report
    }
};
```

Variant for "targets may be absent" — same recursion, plus proof that you saw both:

```cpp
class Solution {
    TreeNode* ans = nullptr;
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        dfs(root, p, q);
        return ans;                            // stays nullptr if either target is missing
    }
private:
    // returns true iff p or q occurs in this subtree
    bool dfs(TreeNode* node, TreeNode* p, TreeNode* q) {
        if (!node) return false;
        bool L    = dfs(node->left,  p, q);
        bool R    = dfs(node->right, p, q);
        bool self = (node == p || node == q);
        if (L + R + self >= 2 && !ans) ans = node;   // first node covering both targets
        return L || R || self;
    }
};
```

**Dry run:** tree `[3,5,1,6,2,0,8,null,null,7,4]`, `p=5`, `q=4`.
- `lca(3)` → left `lca(5)` hits `root == p` → returns 5 immediately (never descends to 4). Right `lca(1)`: `lca(0)`=null, `lca(8)`=null → returns null.
- At 3: `L=5`, `R=null` → return 5. Answer **5**, correct because 5 is an ancestor of 4.
Now `p=5, q=1`: `lca(5)`→5, `lca(1)`→1, both non-null at 3 → return **3**. ✔

**Unlocks:**

**235 LCA in a BST** — the ordering lets you *walk* instead of search. O(h) time, **O(1) space**, no recursion:
```cpp
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    while (root) {
        if (p->val < root->val && q->val < root->val)      root = root->left;   // both smaller
        else if (p->val > root->val && q->val > root->val) root = root->right;  // both larger
        else return root;   // they split here (or root IS one of them) -> LCA
    }
    return nullptr;
}
```
The split point is the LCA — that is the entire proof. Recognize a BST in the prompt and you should never write the 236 recursion for it.

**2096 Step-By-Step Directions From a Binary Tree Node to Another** — LCA plus path *strings*. Build the root→node direction string for both targets ("L"/"R" per step), strip the **common prefix** (which is exactly the walk down to the LCA), then the answer is `'U' × remaining(start)` followed by `remaining(dest)` verbatim:
```cpp
bool findPath(TreeNode* node, int target, string& path) {
    if (!node) return false;
    if (node->val == target) return true;
    path.push_back('L');
    if (findPath(node->left, target, path)) return true;
    path.back() = 'R';                            // reuse the slot for the other branch
    if (findPath(node->right, target, path)) return true;
    path.pop_back();                              // backtrack: this subtree has no target
    return false;
}
// then: drop the shared prefix of pathStart / pathDest;
// answer = string(pathStart.size() - shared, 'U') + pathDest.substr(shared);
```
Note the `push_back` / `pop_back` backtracking — the same discipline as LC 437 tomorrow.

**1644 LCA III (targets may not exist)** — the found-flags variant above, verbatim.

---

## LC 230 — Kth Smallest Element in a BST

**Recognize (target <2 min):**
"k-th smallest in a BST" → **inorder traversal is sorted**, so the answer is the k-th node an inorder walk pops. The only interesting decisions are (a) stop as soon as you have it rather than materializing the whole sequence, and (b) whether to write it iteratively. Write the iterative version: it makes the early stop trivial and it's the same skeleton as the LC 98 inorder check and LC 99.

**Plan (say aloud before coding):**
- Iterative inorder with an explicit stack: dive left pushing everything, pop = visit, then move to `right`.
- Count pops; when the counter hits `k`, **return immediately** — don't finish the traversal.
- Time **O(h + k)** — you only touch the left spine plus k nodes, not all n. Say this; the recursive "collect everything then index" version is O(n) and looks worse.
- Space **O(h)** for the stack.
- Follow-up they will ask: *"the BST is modified often and you need k-th smallest frequently"* → augment each node with its subtree size, then descend comparing `k` against `size(left)`; O(h) per query, O(h) to maintain per insert/delete. Have the sentence ready.

**Edge cases to state:**
- `k == 1` → leftmost node. `k == n` → rightmost.
- Single node with `k == 1` → that node.
- `k` out of range (0 or > n) — guaranteed valid by the constraints; say you'd assert or return a sentinel.
- Left-skewed tree → stack holds all n nodes; right-skewed → stack never exceeds 1.
- Duplicates: LC 230 has none. If they existed, "k-th smallest" needs a rank definition — ask.

**C++ reference:**

```cpp
class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {
        stack<TreeNode*> st;                 // holds the unvisited left spine
        TreeNode* cur = root;
        int seen = 0;

        while (cur || !st.empty()) {
            while (cur) {                    // dive as far left as possible
                st.push(cur);
                cur = cur->left;
            }
            cur = st.top(); st.pop();        // pop == visit, in ascending order

            if (++seen == k) return cur->val;   // EARLY STOP: never touch the remaining nodes

            cur = cur->right;                // now handle my right subtree
        }
        return -1;                           // unreachable for 1 <= k <= n
    }
};
```

**Dry run:** BST `[5,3,6,2,4,null,null,1]`, `k = 3`. Inorder is `1,2,3,4,5,6`.
- Dive from 5: push 5,3,2,1. Pop 1 → seen=1. `cur = 1->right = null`.
- Pop 2 → seen=2. `cur = null`.
- Pop 3 → seen=3 == k → **return 3**. The stack still holds 5, and 4/6 were never visited. That's the O(h+k) claim made concrete.

**Unlocks:**

**450 Delete Node in a BST** — the one BST op with real case analysis. Search like a BST, then three cases at the target; the two-child case swaps in the **inorder successor** (leftmost of the right subtree) and recursively deletes it from there.
```cpp
TreeNode* deleteNode(TreeNode* root, int key) {
    if (!root) return nullptr;                        // key absent: no-op

    if (key < root->val)      root->left  = deleteNode(root->left,  key);
    else if (key > root->val) root->right = deleteNode(root->right, key);
    else {
        // found it — three cases
        if (!root->left)  return root->right;         // 0 or 1 child: splice the child up
        if (!root->right) return root->left;

        TreeNode* succ = root->right;                 // 2 children: inorder successor
        while (succ->left) succ = succ->left;         // = leftmost node of the right subtree
        root->val   = succ->val;                      // copy the value up ...
        root->right = deleteNode(root->right, succ->val);  // ... then delete the duplicate
    }
    return root;                                      // every caller must reassign the child ptr
}
```
The "return the (possibly new) subtree root, caller reassigns" idiom is what makes this short. The predecessor (rightmost of left) works identically.

**701 Insert into a BST** — same idiom, five lines, no rebalancing required:
```cpp
TreeNode* insertIntoBST(TreeNode* root, int val) {
    if (!root) return new TreeNode(val);              // fell off the tree -> that's the spot
    if (val < root->val) root->left  = insertIntoBST(root->left,  val);
    else                 root->right = insertIntoBST(root->right, val);
    return root;
}
```

**99 Recover Binary Search Tree** — inorder + a `prev` pointer. Exactly two nodes were swapped, so the inorder sequence has **one or two** adjacent inversions: adjacent swap → one inversion; distant swap → two. Take the *larger* side of the first inversion and the *smaller* side of the last.
```cpp
void recoverTree(TreeNode* root) {
    TreeNode *first = nullptr, *second = nullptr, *prev = nullptr;

    function<void(TreeNode*)> dfs = [&](TreeNode* node) {
        if (!node) return;
        dfs(node->left);
        if (prev && prev->val > node->val) {          // an inversion in the inorder sequence
            if (!first) first = prev;                 // FIRST inversion -> keep the larger (prev)
            second = node;                            // LAST  inversion -> keep the smaller (cur)
        }
        prev = node;
        dfs(node->right);
    };

    dfs(root);
    if (first && second) swap(first->val, second->val);   // O(1) extra space with Morris traversal
}
```
Say why `second` is assigned on *every* inversion rather than only the second one: it makes the adjacent-swap case (one inversion, `first=prev`, `second=cur`) fall out of the same two lines.

---

```
╔══════════════════════════════════════════════════════════════════════════════╗
║  60-SECOND RECAP — Day 9                                                     ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  102  BFS: freeze `int sz = q.size()` before draining the level. Where you    ║
║       consume decides the problem: whole row=102, i==sz-1=199, sum=1161,      ║
║       reverse odd=103, q.front() when i<sz-1=116.                            ║
║  662  Heap indices 2i / 2i+1; SUBTRACT the level's base index each level or   ║
║       you overflow on a skewed tree.                                         ║
║   98  Carry an OPEN interval (lo,hi) down; long long bounds or nullable       ║
║       ancestor pointers. "Compare to children" fails: 5 / (1, 6/(4,7)) — 4    ║
║       is legal locally but < 5 in 5's RIGHT subtree.                          ║
║  105  pre[preRoot] = root, pos[] splits inorder, leftSize = mid - inL.        ║
║       left preRoot = preRoot+1; right preRoot = preRoot+1+leftSize.           ║
║  236  Bubble up: null = saw nothing, node = saw a target, both sides non-null ║
║       = I'm the LCA. BST (235) => walk to the split point, O(1) space.        ║
║  230  Iterative inorder, return on the k-th pop. O(h + k), not O(n).          ║
║       Same skeleton: 98-inorder, 99 (prev-pointer inversions).                ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  Audit before "done": null root · single node · INT_MIN/INT_MAX values ·      ║
║  fully skewed (recursion depth) · duplicates · never enqueue nullptr.         ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

Log all five in `PROGRESS.md` (recognition time, bugs caught in dry run, verdict). Tomorrow's warm-up re-derives today's hardest from memory.
