# Toolkit 05 — Trees (Binary, BST, N-ary, Unrooted)

> The biggest slice of your list (~40%). Ten patterns, each with a canonical template.
> Route into them with the TREE decision tree in `00-mind-framework.md` Part 2.

```cpp
// Assumed everywhere below:
struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}
};
```

**The two universal tree questions** (ask them on every problem):
1. *Top-down or bottom-up?* Info flows root→leaf (carry a parameter) or leaf→root
   (return a value)?
2. *What EXACTLY does my recursive function return, and for which node is the global
   answer updated?* (Often different! See §5 — the arm pattern.)

---

## 1. The four traversals — recursive + iterative

```cpp
// PREORDER  root-L-R : copy/serialize a tree, top-down accumulation (94/144/145 family)
// INORDER   L-root-R : BST => visits values in SORTED order (the BST superpower, §6)
// POSTORDER L-R-root : children finish before parent => all bottom-up DP (§5)
// LEVEL     BFS      : anything phrased "per level" (§2)

void inorder(TreeNode* root, vector<int>& out) {
    if (!root) return;                       // base case: empty subtree
    inorder(root->left, out);
    out.push_back(root->val);                // visit BETWEEN children
    inorder(root->right, out);
}

// Iterative inorder — the one iterative traversal you MUST know cold.
// Powers: 230 Kth Smallest, 173 BST Iterator, 285 Successor, 2476 Closest Queries.
vector<int> inorderIterative(TreeNode* root) {
    vector<int> out;
    stack<TreeNode*> st;
    TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }   // dive left, saving the spine
        cur = st.top(); st.pop();
        out.push_back(cur->val);                         // leftmost unvisited node
        cur = cur->right;                                // then its right subtree
    }
    return out;
}

// Iterative preorder: push RIGHT first so LEFT pops first.
vector<int> preorderIterative(TreeNode* root) {
    vector<int> out;
    if (!root) return out;
    stack<TreeNode*> st;
    st.push(root);
    while (!st.empty()) {
        TreeNode* u = st.top(); st.pop();
        out.push_back(u->val);
        if (u->right) st.push(u->right);     // right first...
        if (u->left)  st.push(u->left);      // ...so left is on top
    }
    return out;
}
// Postorder iterative trick: preorder with children swapped (root-R-L), then reverse.
```

---

## 2. Level-order BFS — the frozen-size loop

One template, a dozen problems. The key line is `int sz = q.size()` — it freezes the
current level so new pushes don't bleed into it.

```cpp
vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> levels;
    if (!root) return levels;                // empty tree guard — ALWAYS
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = q.size();                   // freeze this level's node count
        vector<int> level;
        for (int i = 0; i < sz; i++) {
            TreeNode* u = q.front(); q.pop();
            level.push_back(u->val);
            if (u->left)  q.push(u->left);   // children belong to the NEXT level
            if (u->right) q.push(u->right);
        }
        levels.push_back(std::move(level));
    }
    return levels;
}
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

```cpp
// LC 112 Path Sum: does a ROOT-TO-LEAF path sum to target?
bool hasPathSum(TreeNode* root, int targetSum) {
    if (!root) return false;                       // empty tree has NO paths (trap!)
    targetSum -= root->val;                        // consume this node
    if (!root->left && !root->right)               // LEAF = both children null.
        return targetSum == 0;                     // decide ONLY at leaves — a node with
                                                   // one child is NOT a leaf (classic bug)
    return hasPathSum(root->left, targetSum) ||
           hasPathSum(root->right, targetSum);
}

// LC 113 Path Sum II — collect the paths: shared vector + push/pop backtracking.
void collect(TreeNode* u, int rem, vector<int>& path, vector<vector<int>>& out) {
    if (!u) return;
    path.push_back(u->val);                        // choose
    rem -= u->val;
    if (!u->left && !u->right && rem == 0)
        out.push_back(path);                       // copy the current root-to-leaf path
    collect(u->left, rem, path, out);
    collect(u->right, rem, path, out);
    path.pop_back();                               // un-choose — REQUIRED symmetry
}

// LC 129 Sum Root-to-Leaf Numbers: accumulator builds a number going down.
int sumNumbers(TreeNode* u, int cur = 0) {
    if (!u) return 0;
    cur = cur * 10 + u->val;                       // append digit
    if (!u->left && !u->right) return cur;         // leaf: contribute the built number
    return sumNumbers(u->left, cur) + sumNumbers(u->right, cur);
}
// Same shape: 257 Paths (build string), 988 Smallest String (compare at leaves),
// 1448 Good Nodes (carry maxSoFar down), 1022 Binary Numbers (cur*2 + val),
// 298 Longest Consecutive (carry run length), 3593 Equalize Leaf Paths (down-depth +
// bottom-up fix count — hybrid).
```

**LC 437 Path Sum III — paths start ANYWHERE going down → prefix-sum on the recursion path:**

```cpp
// Same trick as "subarray sum equals K", but the 'array' is the current root path.
// count[s] = how many prefixes on the CURRENT path have sum s.
unordered_map<long long,int> cnt;
int dfs(TreeNode* u, long long cur, int target) {
    if (!u) return 0;
    cur += u->val;
    int res = cnt.count(cur - target) ? cnt[cur - target] : 0;  // paths ending HERE
    cnt[cur]++;                                    // add this prefix for descendants
    res += dfs(u->left, cur, target) + dfs(u->right, cur, target);
    cnt[cur]--;                                    // BACKTRACK the map on the way up —
    return res;                                    // sibling subtrees must not see it
}
int pathSum(TreeNode* root, int targetSum) {
    cnt.clear();
    cnt[0] = 1;                                    // empty prefix: path starting at root
    return dfs(root, 0, targetSum);
}
```

---

## 4. Bottom-up postorder — return info, combine at parent

```cpp
// LC 104 Max Depth — the "hello world" of bottom-up.
int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}

// LC 111 MIN Depth — the famous asymmetry trap:
int minDepth(TreeNode* root) {
    if (!root) return 0;
    int L = minDepth(root->left), R = minDepth(root->right);
    // A node with ONE child is not on a path to its null side — a null child gives 0
    // but there is no leaf there. min(0, R) would cheat. Hence:
    if (!root->left)  return 1 + R;
    if (!root->right) return 1 + L;
    return 1 + min(L, R);
}

// LC 110 Balanced — return height, smuggle failure as -1 (avoids O(n^2) recompute).
int heightOrFail(TreeNode* u) {
    if (!u) return 0;
    int L = heightOrFail(u->left);
    if (L == -1) return -1;                        // propagate failure immediately
    int R = heightOrFail(u->right);
    if (R == -1) return -1;
    if (abs(L - R) > 1) return -1;                 // THIS subtree is unbalanced
    return 1 + max(L, R);
}
bool isBalanced(TreeNode* root) { return heightOrFail(root) != -1; }

// LC 100 Same Tree — structural recursion on TWO trees at once.
bool isSameTree(TreeNode* p, TreeNode* q) {
    if (!p && !q) return true;                     // both empty
    if (!p || !q) return false;                    // one empty
    return p->val == q->val &&
           isSameTree(p->left, q->left) &&
           isSameTree(p->right, q->right);
}
// 101 Symmetric = same idea mirrored: cmp(a->left, b->right) && cmp(a->right, b->left).
// 951 Flip Equivalent: match (L,L)+(R,R) OR (L,R)+(R,L).
// 572 Subtree: at every node of s, try isSameTree(node, t)  (or serialize, §9).
// 617 Merge Two Trees: recurse pairwise, sum where both exist.
// 965 Univalued / 872 Leaf-Similar / 2331 Boolean Eval: trivial postorder folds.
```

---

## 5. THE ARM PATTERN — best path that may BEND (the most-tested tree idea)

The recursion returns the best **downward arm** (one straight path from the node into ONE
subtree). The candidate answer at each node **joins two arms**, but you may only RETURN one
— a parent can't use a bent path.

```cpp
// LC 543 Diameter of Binary Tree.
int best = 0;                                      // global answer (edges)
int arm(TreeNode* u) {                             // returns arm length in EDGES
    if (!u) return -1;                             // so a leaf's arm = 1 + (-1) = 0 edges
    int L = arm(u->left), R = arm(u->right);
    best = max(best, L + R + 2);                   // path THROUGH u joins both arms
    return 1 + max(L, R);                          // but only ONE arm continues upward
}

// LC 124 Binary Tree Maximum Path Sum — same skeleton, values can be NEGATIVE.
int bestSum = INT_MIN;                             // must handle all-negative trees
int armSum(TreeNode* u) {
    if (!u) return 0;
    int L = max(0, armSum(u->left));               // clamp: a negative arm is better DROPPED
    int R = max(0, armSum(u->right));
    bestSum = max(bestSum, u->val + L + R);        // bend at u
    return u->val + max(L, R);                     // extend one side only
}
// 687 Longest Univalue Path: arms reset to 0 when child value differs.
// 1339 Max Product of Split: postorder subtree sums, maximize sum*(total-sum) in ll.
// 2872 K-Divisible Components: postorder sum; if subtree sum % k == 0, CUT (count++).
// 1373 Max Sum BST: postorder returns (isBST, min, max, sum) — same "combine children,
//      maybe update global, return upward info" shape.
```

**General tree DP with states — LC 337 House Robber III & 968 Cameras:**

```cpp
// Robber: each node returns TWO numbers — best if robbed, best if skipped.
pair<int,int> robDfs(TreeNode* u) {                // {robbed, notRobbed}
    if (!u) return {0, 0};
    auto [lr, ln] = robDfs(u->left);
    auto [rr, rn] = robDfs(u->right);
    int robbed = u->val + ln + rn;                 // rob u => children must be skipped
    int notRobbed = max(lr, ln) + max(rr, rn);     // skip u => children free to choose
    return {robbed, notRobbed};
}
int rob(TreeNode* root) { auto [a, b] = robDfs(root); return max(a, b); }

// Cameras: 3 states — 0 = uncovered, 1 = has camera, 2 = covered (no camera).
// Greedy-from-leaves: place a camera only when a child is UNCOVERED.
int cams = 0;
int camDfs(TreeNode* u) {
    if (!u) return 2;                              // null counts as covered
    int L = camDfs(u->left), R = camDfs(u->right);
    if (L == 0 || R == 0) { cams++; return 1; }    // must place camera at u
    if (L == 1 || R == 1) return 2;                // a child's camera covers u
    return 0;                                      // covered children, u exposed
}
int minCameraCover(TreeNode* root) {
    return (camDfs(root) == 0 ? cams + 1 : cams);  // root may end uncovered!
}
// 2265 Avg-of-subtree / 250 Univalue subtrees / 366 Find Leaves (return height,
// bucket by it) / 1110 Delete & Return Forest (postorder; return nullptr for deleted;
// add ORPHANED CHILDREN — and the root if it survives) — all the same returned-tuple idea.
```

---

## 6. BST patterns — "inorder = sorted" and pruning by range

```cpp
// PATTERN A: inorder with a `prev` pointer — validate / min-gap / mode / two-swapped.
TreeNode* prevNode = nullptr;
bool validate(TreeNode* u) {                       // LC 98 Validate BST
    if (!u) return true;
    if (!validate(u->left)) return false;
    if (prevNode && prevNode->val >= u->val)       // MUST be strictly increasing;
        return false;                              // equal values = invalid BST here
    prevNode = u;
    return true;
}
// Why prev-pointer over (min,max) ranges: no INT_MIN/INT_MAX boundary headaches
// (nodes can BE INT_MIN/INT_MAX; use long long if you go the range route).
// 530/783 Min Abs Diff: track min(cur - prev) in inorder.
// 501 Mode: count runs of equal values in inorder (works without extra hash map).
// 99 Recover BST: inorder; find first pair prev>cur (mark first=prev,second=cur),
//    and keep updating second on the SECOND violation; swap the two values at the end
//    (adjacent swap creates only ONE violation — that's why second updates twice).
// 230 Kth Smallest: iterative inorder, stop at kth pop.
// 897 Increasing Order Tree: inorder, rebuild right-spine.
// 538/1038 Greater Sum Tree: REVERSE inorder (R-root-L), running suffix sum.
// 653 Two Sum in BST: inorder -> sorted array -> two pointers.
// 2476 Closest Queries: inorder -> sorted array -> lower_bound per query
//      (the tree may be a chain — you cannot rely on O(h) descent!).

// PATTERN B: prune by BST property — search / LCA / trim / closest.
TreeNode* lcaBST(TreeNode* root, TreeNode* p, TreeNode* q) {   // LC 235
    // The LCA is the first node where p and q SPLIT (or equals one of them).
    while (root) {
        if (p->val < root->val && q->val < root->val) root = root->left;
        else if (p->val > root->val && q->val > root->val) root = root->right;
        else return root;                          // split point (or equal) = LCA
    }
    return nullptr;
}
// 669 Trim BST: if val < lo -> answer lives ENTIRELY in right subtree; recurse.
// 285 Successor: walk down keeping the last node where you went LEFT.
// 938 Range Sum: recurse left only if val > lo, right only if val < hi.
// 1382 Balance BST: inorder -> sorted array -> build from middle recursively.
// 1932 Merge BSTs: leaves-first stitching + final full validation (hard but same tools).
```

---

## 7. TREE → GRAPH conversion — distances between ARBITRARY nodes

TreeNode pointers only go DOWN. When a problem needs movement UP (distance K, infection,
directions between nodes), build a parent map or full adjacency list, then run plain BFS.

```cpp
// LC 863 All Nodes Distance K.
vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
    // Step 1: parent pointers via any traversal.
    unordered_map<TreeNode*, TreeNode*> par;
    function<void(TreeNode*)> build = [&](TreeNode* u) {
        if (!u) return;
        if (u->left)  { par[u->left] = u;  build(u->left); }
        if (u->right) { par[u->right] = u; build(u->right); }
    };
    build(root);

    // Step 2: BFS from target moving left / right / UP.
    queue<TreeNode*> q;
    unordered_set<TreeNode*> vis;
    q.push(target); vis.insert(target);
    int d = 0;
    while (!q.empty() && d < k) {
        int sz = q.size();
        while (sz--) {
            TreeNode* u = q.front(); q.pop();
            for (TreeNode* v : {u->left, u->right, par.count(u) ? par[u] : nullptr})
                if (v && !vis.count(v)) { vis.insert(v); q.push(v); }
        }
        d++;
    }
    vector<int> ans;
    while (!q.empty()) { ans.push_back(q.front()->val); q.pop(); }
    return ans;
}
// 2385 Time to Infect: same conversion, answer = BFS depth till queue empties.
// 1367 Linked List in Binary Tree: DFS every start node + straight match (or KMP).
// 2096 Directions: find LCA, path p->LCA is all 'U', then LCA->q is L/R string.
// 2458 Height After Removal: precompute depth+height, per level keep top-2 heights —
//      answer for removing v uses the OTHER best at v's depth (no BFS per query!).
```

**Unrooted tree given as edge list** (n up to 2e5): build `vector<vector<int>> adj`, DFS
with `(u, parent)` — no visited array needed, just skip the parent:

```cpp
void dfsTree(int u, int p, const vector<vector<int>>& adj) {
    for (int v : adj[u]) {
        if (v == p) continue;                      // the ONLY back-way in a tree
        dfsTree(v, u, adj);
    }
}
// Powers: 2467 Most Profitable Path (Bob's timed path + Alice DFS), 1376 Inform
// Employees (DFS down, cost = informTime along path, take max), 2477 Fuel Cost
// (postorder subtree sizes: cars needed = ceil(size/seats) per edge),
// 3203 Merged Tree Diameter (diameter via two-pass BFS or arm-DFS per tree, then
// combine: max(d1, d2, ceil(d1/2)+ceil(d2/2)+1)), 2246 Longest Path with different
// chars (arm pattern on general tree).
```

---

## 8. LCA — three levels of weaponry

```cpp
// LEVEL 1: plain recursive LCA (LC 236) — one pass, O(n).
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;   // found one (or empty)
    TreeNode* L = lowestCommonAncestor(root->left, p, q);
    TreeNode* R = lowestCommonAncestor(root->right, p, q);
    if (L && R) return root;                       // p and q split here => root is LCA
    return L ? L : R;                              // both on one side (or none)
}
// Correct because inputs guarantee p,q EXIST. If existence isn't guaranteed,
// verify by searching for the other node under the returned LCA.

// LEVEL 2: parent pointers + depth equalization (when nodes carry parent, or after §7).

// LEVEL 3: BINARY LIFTING (LC 1483 Kth Ancestor; also LCA with many queries).
struct BinaryLifting {
    int LOG;
    vector<vector<int>> up;                        // up[j][v] = 2^j-th ancestor (-1 if none)
    BinaryLifting(int n, const vector<int>& parent) {
        LOG = 1;
        while ((1 << LOG) < n) LOG++;
        up.assign(LOG + 1, vector<int>(n, -1));
        up[0] = parent;                            // 2^0 = direct parent
        for (int j = 1; j <= LOG; j++)             // 2^j = two hops of 2^(j-1)
            for (int v = 0; v < n; v++)
                if (up[j-1][v] != -1)
                    up[j][v] = up[j-1][ up[j-1][v] ];
    }
    int kthAncestor(int v, int k) {
        for (int j = 0; j <= LOG && v != -1; j++)
            if (k & (1 << j))                      // decompose k into powers of two
                v = up[j][v];
        return v;
    }
};
// Build O(n log n), query O(log k). For LCA: lift the deeper node to equal depth,
// then lift both together from the highest power down while ancestors differ.
```

---

## 9. Serialization & subtree identity

```cpp
// LC 297 Serialize/Deserialize — preorder with null markers ('#'), comma-separated.
// Null markers make the preorder UNIQUELY decodable (no inorder needed).
string serialize(TreeNode* root) {
    if (!root) return "#";
    return to_string(root->val) + "," + serialize(root->left) + "," + serialize(root->right);
}
TreeNode* deserializeHelper(istringstream& in) {
    string tok;
    getline(in, tok, ',');
    if (tok == "#") return nullptr;
    TreeNode* u = new TreeNode(stoi(tok));         // consume tokens in PREORDER —
    u->left = deserializeHelper(in);               // recursion rebuilds the exact shape
    u->right = deserializeHelper(in);
    return u;
}
TreeNode* deserialize(string data) { istringstream in(data); return deserializeHelper(in); }

// 449 BST version: nulls unnecessary — preorder + value ranges rebuild it:
//    build(lo, hi): consume next value only if lo < v < hi.
// 428 N-ary: emit CHILD COUNT after each value (replaces null markers).
// 1028 Recover from Preorder with dashes: parse (depth, val) tokens; keep a stack of
//    the current path; pop to depth, attach left-first.
// 652 Find Duplicate Subtrees — canonical id per subtree, O(n):
unordered_map<string,int> ids;                     // canonical string -> small int id
unordered_map<int,int> seen;                       // id -> count
vector<TreeNode*> dups;
int assignId(TreeNode* u) {
    if (!u) return 0;                              // id 0 = null
    // Children ids FIRST (postorder) — string stays O(1) per node, not O(n).
    string key = to_string(u->val) + "," + to_string(assignId(u->left))
                                   + "," + to_string(assignId(u->right));
    if (!ids.count(key)) ids[key] = ids.size() + 1;
    int id = ids[key];
    if (++seen[id] == 2) dups.push_back(u);        // report each duplicate ONCE
    return id;
}
// 572 Subtree of Another Tree: serialize both with delimiters ("^val,") and substring-
//    search — or just the O(n*m) double recursion from §4.
// 1948 Delete Duplicate Folders: same id trick on an n-ary path-trie; children must be
//    SORTED by name before hashing; mark & rebuild skipping dup ids (empty folders
//    are NOT duplicates of each other unless subtrees match — id 0 special case).
// 3327 DFS palindromes: postorder strings + hashing (or Manacher on the euler string).
```

---

## 10. REROOTING — "answer for EVERY node as root" (LC 834)

Two passes. Pass 1 (postorder): subtree sizes and downward answer for the root. Pass 2
(preorder): shift the root across each edge with an O(1) formula.

```cpp
// LC 834 Sum of Distances in Tree.
class SumOfDistances {
    vector<vector<int>> adj;
    vector<int> cnt;                               // cnt[u] = size of u's subtree (pass 1 rooting)
    vector<long long> ans;
    int n;

    void dfs1(int u, int p) {                      // compute cnt[] and ans[root]
        for (int v : adj[u]) if (v != p) {
            dfs1(v, u);
            cnt[u] += cnt[v];
            ans[u] += ans[v] + cnt[v];             // every node in v's subtree is 1 farther
        }
    }
    void dfs2(int u, int p) {                      // reroot: parent's answer -> child's
        for (int v : adj[u]) if (v != p) {
            // Moving root u -> v:  the cnt[v] nodes get CLOSER by 1,
            //                      the other n - cnt[v] nodes get FARTHER by 1.
            ans[v] = ans[u] - cnt[v] + (n - cnt[v]);
            dfs2(v, u);
        }
    }
public:
    vector<int> sumOfDistancesInTree(int N, vector<vector<int>>& edges) {
        n = N;
        adj.assign(n, {}); cnt.assign(n, 1); ans.assign(n, 0);
        for (auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }
        dfs1(0, -1);
        dfs2(0, -1);
        return vector<int>(ans.begin(), ans.end());
    }
};
// The rerooting recipe generalizes: define what changes when the root slides across
// one edge, express it O(1) from the parent's answer. Used by: 3373 Target Nodes II
// (parity classes), 2581-style counting, 310 alternates (leaf peeling is simpler there).
// Recursion depth: chains of 1e5 nodes WILL overflow the default stack on some judges —
// convert to iterative or enlarge the stack if constraints are big.
```

---

## Edge-case quick list for this toolkit

- `root == nullptr` FIRST LINE of every public function.
- Leaf = `!left && !right`. One-child nodes are NOT leaves (111, 112 traps).
- Values can be negative: max-path init to `INT_MIN`, clamp arms with `max(0, arm)`.
- Node values can be INT_MIN/INT_MAX: BST validation via prev-pointer or `long long` bounds.
- Sums overflow: root-to-leaf numbers, subtree sums, distance sums → `long long`.
- Skewed tree = recursion depth n: fine to mention; switch to iterative if n ≥ ~1e5.
- Duplicate VALUES exist: never identify nodes by value (use pointers) unless the problem
  guarantees uniqueness.
- 662 width: per-level index normalization against overflow.
- BST "sorted array" tricks still O(n) — don't claim O(k)/O(h) unless you early-exit.
