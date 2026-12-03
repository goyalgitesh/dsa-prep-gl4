# Day 10 (Fri Aug 21) — Trees II: paths + serialization

Concepts: `concepts/trees/` — esp. `06-tree-dp.md`, `05-advanced-problems.md`, `10-common-variations-and-tricks.md`

| LC | Problem | Pattern | Unlocks |
|---|---|---|---|
| 124 **SIM** | Max Path Sum | return one arm, record both | 543, 687, 1522 |
| 297 | Serialize / Deserialize | preorder + null markers | 428, 449, 331 |
| 437 | Path Sum III | prefix sum on a root→node path | 129, 1448, 988 |
| 863 | Nodes Distance K | parent map → BFS (tree as graph) | 2096, 1110, 742 |
| 987 | Vertical Order Traversal | (col, row, val) sort key | 314, 662 |
| Briefs | 834, 1483, 366, 114, 129 | 15-line read-only notes at the end | — |

**Warm-up (10 min):** re-derive LC 98 (validate BST, `(lo,hi)` bounds) and LC 236 (LCA bubble-up) **from memory**. Both are load-bearing for today: 124 is the same postorder "return a value, record a global" shape as 236, and 437 reuses 2096's backtracking discipline.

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

### 45-min SIM

Full interview protocol: clarify → examples → approach + complexity **before** typing → code → dry run on the example → edge sweep. Talk out loud. Timer on. This is the highest-yield tree problem on the list — the "return one thing, record another" split shows up in a dozen variants.

## LC 124 — Binary Tree Maximum Path Sum

**Recognize (target <2 min):**
A path that may **bend** at its topmost node and does not need to touch the root. That is the signature of the **return-one-arm / record-both-arms** split, the core of tree DP:

- What you **return** to your parent must be a path the parent can *extend* — so it can only go down **one** arm. A path cannot fork upward.
- What you **record** in a global answer is the best path *whose bend is at this node* — that one may use **both** arms.

Say those two sentences out loud before writing anything. Every problem in this family (543 diameter, 687 univalue, 1522 n-ary diameter, 2246) is the same two lines with a different accumulator.

**Plan (say aloud before coding):**
- Postorder `gain(node)` → "best sum of a path that starts at `node` and descends".
- `L = max(0, gain(left))`, `R = max(0, gain(right))`. The **clamp at 0 is the negative-value handling**: a subtree whose best downward path is negative is worth *not taking*, and taking nothing contributes 0.
- Record `best = max(best, node->val + L + R)` — the bend.
- Return `node->val + max(L, R)` — one arm only.
- **Do not clamp `node->val` itself.** Every path has at least one node, so if the whole tree is negative the answer is the single largest (least negative) node — that falls out automatically because `node->val + 0 + 0 = node->val` is always a candidate. Initialize `best = INT_MIN`, never 0.
- Time **O(n)** — one visit per node. Space **O(h)** recursion.

**Edge cases to state:**
- Single node → its own value, even if negative.
- **All values negative** → the max single node. This is the case that catches people who clamp the wrong thing or init `best = 0`.
- Node with one child only → the missing side contributes 0.
- Mix of signs where the best path skips the root entirely (e.g. a great pair deep in the left subtree) → handled because `best` is updated at *every* node, not just the root.
- Overflow: 3·10⁴ nodes × |val| ≤ 1000 → ~3·10⁷, fits in `int`. Say you checked; use `long long` if the constraints were looser.

**C++ reference:**

```cpp
class Solution {
public:
    int maxPathSum(TreeNode* root) {
        best = INT_MIN;          // NOT 0 — an all-negative tree must return its largest node
        gain(root);
        return best;
    }

private:
    int best;

    // Returns: the maximum sum of a path that STARTS at `node` and goes strictly downward
    //          (one arm only), because that is the only thing a parent can extend.
    // Side effect: records into `best` the max path whose BEND is at `node` (both arms allowed).
    int gain(TreeNode* node) {
        if (!node) return 0;                       // an absent subtree contributes nothing

        int L = max(0, gain(node->left));          // clamp: a negative arm is better skipped
        int R = max(0, gain(node->right));

        best = max(best, node->val + L + R);       // RECORD both arms: the bend at `node`

        return node->val + max(L, R);              // RETURN one arm: paths can't fork upward
    }
};
```

**Dry run:** `[-10, 9, 20, null, null, 15, 7]`.
- `gain(9)`: L=R=0, best = max(-inf, 9) = **9**, returns 9.
- `gain(15)`: best = max(9, 15) = **15**, returns 15.
- `gain(7)`: best stays 15 (7 < 15), returns 7.
- `gain(20)`: L=15, R=7 → best = max(15, 20+15+7=42) = **42**; returns 20 + max(15,7) = 35.
- `gain(-10)`: L=max(0,9)=9, R=max(0,35)=35 → best = max(42, -10+9+35=34) = **42**; returns -10+35=25 (discarded).
- Answer **42** = 15→20→7, which never touches the root. ✔
- All-negative check `[-3]`: `gain(-3)` → best = max(INT_MIN, -3) = **-3**. ✔ And `[-2,-1]`: `gain(-1)`→best=-1; `gain(-2)`: L=max(0,-1)=0 → best = max(-1, -2) = **-1**. ✔ (Clamping the arm, not the node, is what makes this right.)

**Unlocks:**
- **543 Diameter of Binary Tree** — identical skeleton, count **edges/nodes** instead of summing values and drop the clamp (depths are never negative): `int d = 1 + max(L,R)` returned, `best = max(best, L + R)` recorded.
- **687 Longest Univalue Path** — same, but an arm only counts if `child->val == node->val`, else it contributes 0: `L = (node->left && node->left->val == node->val) ? L+1 : 0`.
- **1522 Diameter of N-Ary Tree** — same idea with k arms: keep the **top two** child depths instead of `L` and `R`.
- **2246 Longest Path With Different Adjacent Characters** — n-ary top-two, gated on a label mismatch. Once you see "top two children", the whole family collapses into one template.

---

## LC 297 — Serialize and Deserialize Binary Tree

**Recognize (target <2 min):**
"Encode a tree to a string and back." The trap: a bare preorder (or inorder, or level order) of *values* is **ambiguous** — it does not encode shape. `[1,2]` could be 2-as-left-child or 2-as-right-child. Fix it by emitting **explicit null markers**, which makes the traversal a complete description of the tree. Then deserialization is the same traversal, reading a **stream** with a cursor that every recursive call advances.

**Plan (say aloud before coding):**
- Preorder (`root, left, right`) with `#` for null and `,` as a delimiter. Preorder is the right choice because the **first token of any slice is that subtree's root** — which is exactly what the recursive builder needs. (Level-order with markers works too; postorder needs reversal gymnastics; a bare inorder is ambiguous even *with* markers.)
- Serialize: `if (!node) { out += "#,"; return; }` then value, then recurse left, recurse right. O(n) time, O(n) output.
- Deserialize is where the interesting bit is: keep a **cursor `size_t& i` passed by reference** — this is what makes the string behave like a consumed stream. Each call reads exactly one token and leaves `i` on the next one. Read token → if `#` return null → else make the node, then `left = build(...)` **then** `right = build(...)`. The left recursion consumes an arbitrary number of tokens before the right recursion starts; the shared cursor is what keeps them aligned. If you pass the index by value, the two children read the same token and you build garbage.
- Negative values and multi-digit values are why you need a real delimiter — `stoi` on a token handles `-1000` fine, a fixed-width or delimiter-free scheme would not.
- Time **O(n)** both ways. Space **O(n)** string + **O(h)** stack.

**Edge cases to state:**
- `root == nullptr` → serializes to `"#,"`, and must round-trip back to `nullptr`.
- Single node → `"1,#,#,"`.
- Negative values → keep the `-`; never parse digits character-by-character.
- Values that collide with the marker → `#` can't appear in an integer, so it's safe; if values were arbitrary strings you'd need escaping or a length prefix. Mention it.
- Skewed tree of 10⁴ nodes → recursion depth 10⁴; note the iterative/level-order alternative if they push on stack limits.
- Trailing delimiter: keep it, so every token is `<text>,` and the parser has one uniform rule.

**C++ reference:**

```cpp
class Codec {
public:
    // ---- serialize: preorder with explicit null markers -------------------------
    string serialize(TreeNode* root) {
        string out;
        out.reserve(64);
        write(root, out);
        return out;                              // e.g. "1,2,#,#,3,4,#,#,5,#,#,"
    }

    // ---- deserialize: same preorder, reading the string as a stream -------------
    TreeNode* deserialize(string data) {
        size_t i = 0;                            // the cursor IS the stream position
        return build(data, i);
    }

private:
    void write(TreeNode* node, string& out) {
        if (!node) { out += "#,"; return; }       // marker makes the shape unambiguous
        out += to_string(node->val);
        out += ',';
        write(node->left,  out);                  // preorder: root, then left, then right
        write(node->right, out);
    }

    // Consumes exactly ONE token and advances the cursor past its delimiter.
    string nextToken(const string& s, size_t& i) {
        size_t j = s.find(',', i);
        string tok = s.substr(i, j - i);
        i = j + 1;                                // advance — the caller never rewinds
        return tok;
    }

    // Builds one subtree, consuming as many tokens as that subtree needs.
    // `i` is by REFERENCE: the left recursion may eat 100 tokens, and the right
    // recursion must then start where left stopped. Pass by value and it breaks.
    TreeNode* build(const string& s, size_t& i) {
        string tok = nextToken(s, i);
        if (tok == "#") return nullptr;           // null marker -> empty subtree, 1 token eaten

        TreeNode* node = new TreeNode(stoi(tok)); // handles negatives, multi-digit
        node->left  = build(s, i);                // order must mirror serialize()
        node->right = build(s, i);
        return node;
    }
};
```

**Dry run:** tree `[1,2,3,null,null,4,5]`.
- serialize → `1,` → left `2,` → `#,` `#,` → right `3,` → `4,` `#,` `#,` → `5,` `#,` `#,`
  = `"1,2,#,#,3,4,#,#,5,#,#,"`.
- deserialize, `i=0`: tok `1` (i→2) → node 1.
  - left: tok `2` (i→4) → node 2. its left: `#` (i→6) → null. its right: `#` (i→8) → null. return 2.
  - right: tok `3` (i→10) → node 3. left: tok `4` → node 4, then `#`,`#` → leaf. right: tok `5` → node 5, then `#`,`#` → leaf. return 3.
- Cursor lands exactly at the end of the string. Round-trip identical. ✔
- Null tree: `"#,"` → `build` reads `#` → `nullptr`. ✔

**Unlocks:**
- **449 Serialize/Deserialize BST** — the ordering makes markers unnecessary: emit plain preorder and rebuild with LC 98's `(lo, hi)` bounds, consuming the stream with the same cursor idiom. Strictly shorter output; a good thing to volunteer.
- **428 Serialize N-Ary Tree** — replace the null markers with a **child count** per node (`val,k,` then k subtrees), or use an explicit close-bracket token.
- **331 Verify Preorder Serialization** — don't build the tree, just count slots: start with 1 free slot, each token consumes 1, each non-null token adds 2. Never dip to 0 early; must end at exactly 0.
- **105 (yesterday)** — same "the first element of a preorder slice is the root" insight, with an inorder array standing in for the null markers.

---

## LC 437 — Path Sum III

**Recognize (target <2 min):**
"Count downward paths summing to `target`, starting anywhere." Strip the tree away and look at one root→node chain: it is an **array**, and you are counting subarrays with sum `k`. That is **LC 560**, verbatim — prefix sum in a hash map, `count += cnt[run - target]`. The only tree-specific addition is that the "array" changes as you walk, so the map must contain **exactly the prefixes on the current path** and nothing else. That is the whole problem: `560` + **remove on backtrack**.

**Plan (say aloud before coding):**
- `cnt[prefixSum] = how many nodes on the current root→node path have that running sum`.
- **Seed `cnt[0] = 1`** before you start. This is the empty prefix, and it is what lets a path *starting at the root* be counted: if `run == target`, then `run - target == 0` and the seed supplies the +1. Drop it and you silently undercount every root-anchored path.
- At each node: `run += val`, then `found = cnt[run - target]` (every earlier prefix `p` with `run - p == target` marks a path ending here).
- `++cnt[run]` → descend into both children → **`--cnt[run]`**. The decrement is **CRITICAL**: without it, a prefix from the left subtree stays visible while you walk the right subtree, and you count paths that bend — which aren't paths at all here. This is the same enter/exit bookkeeping as LC 2096's `push_back`/`pop_back`.
- Order matters: read `cnt[run - target]` **before** `++cnt[run]`, otherwise a `target == 0` case counts the node against itself.
- Time **O(n)** — one visit per node, O(1) map work. Space **O(h)** for the map (only the current path lives in it) plus O(h) stack. The brute-force "start a DFS from every node" is O(n²) / O(n·h); name it, then beat it.
- Use `long long` for the running sum: `targetSum` and values reach ±10⁹ / ±1000 with depth 1000.

**Edge cases to state:**
- `root == nullptr` → 0.
- **`targetSum == 0`** → paths of sum zero exist and must be counted; check your read-before-increment ordering against it.
- **Negative values** → prefix sums are non-monotonic, so no sliding window / two-pointer shortcut exists. Say this explicitly: it's the reason the hash map is required rather than optional.
- A node with value 0 → creates duplicate prefix sums; the map counts multiplicities, which is exactly right (hence `int` counts, not a set).
- Paths must go **downward only** (parent→child); a path bending through a parent is not valid here. The `--cnt[run]` is what enforces it.
- Overflow on the running sum → `long long`.

**C++ reference:**

```cpp
class Solution {
public:
    int pathSum(TreeNode* root, int targetSum) {
        unordered_map<long long, int> cnt;
        cnt[0] = 1;              // SEED: the empty prefix. Without it, every path that
                                 // starts at the root goes uncounted.
        return dfs(root, 0LL, (long long)targetSum, cnt);
    }

private:
    // `run` = sum of values on the path root -> node (inclusive).
    // `cnt` = multiset of prefix sums for the nodes currently on that path ONLY.
    int dfs(TreeNode* node, long long run, long long target,
            unordered_map<long long,int>& cnt) {
        if (!node) return 0;

        run += node->val;                       // extend the "array" by one element

        // Count paths ENDING at this node: any earlier prefix p with run - p == target.
        // Read BEFORE inserting `run`, or target == 0 would count this node twice.
        int found = 0;
        auto it = cnt.find(run - target);
        if (it != cnt.end()) found = it->second;

        ++cnt[run];                             // ENTER: my prefix is visible to my descendants
        found += dfs(node->left,  run, target, cnt);
        found += dfs(node->right, run, target, cnt);
        --cnt[run];                             // CRITICAL — EXIT: remove on backtrack, or a
                                                // left-subtree prefix leaks into the right
                                                // subtree and we count non-paths.
        return found;
    }
};
```

**Dry run:** `[10,5,-3,3,2,null,11]`, `targetSum = 8`. Expected 3.
- 10: run=10, look for 2 → absent. cnt{0:1, 10:1}.
  - 5: run=15, look for 7 → absent. cnt{0:1,10:1,15:1}.
    - 3: run=18, look for 10 → **found 1** (prefix at node 10 → path 5→3). cnt adds 18.
      - children null → 0. Backtrack: erase 18.
    - 2: run=17, look for 9 → absent. (Its child 1 in the full LeetCode tree gives run=18, look for 10 → found 1 → path 5→2→1.)
      - Backtrack: erase 17.
    - Backtrack at 5: **erase 15**. ← if we skipped this, the -3 branch would see prefix 15 and invent a path through 5, which isn't downward.
  - -3: run=7, look for -1 → absent. cnt{0:1,10:1,7:1}.
    - 11: run=18, look for 10 → **found 1** (path -3→11). Backtrack.
- Total 3. ✔ Also note the root-anchored path 10→5→-3+... : had `cnt[0]=1` been missing, any `run == 8` node would have reported 0.

**Unlocks:**
- **112 / 113 Path Sum I & II** — root-to-**leaf** only, so no map: carry a remaining budget and a `path` vector with `push_back`/`pop_back` — the same backtracking pair, simpler payload.
- **129 Sum Root to Leaf Numbers** — carry `cur = cur*10 + val` down, add at the leaves. See the brief below.
- **1448 Count Good Nodes in Binary Tree** — carry a running **max** instead of a running **sum**; nothing else changes.
- **988 Smallest String Starting From Leaf** — carry a string down, compare at the leaves (prepend, or build reversed).
- **560 Subarray Sum Equals K (Day 3)** — go re-read it today. Recognizing that 437 *is* 560 on a path is worth more than either problem alone.

---

## LC 863 — All Nodes Distance K in Binary Tree

**Recognize (target <2 min):**
"Distance K in **any** direction" — up counts as much as down. A tree node knows its children but not its parent, so it is a **directed** graph and BFS can't move upward. The fix is a two-phase pattern you should name immediately: **(1) build a `child → parent` map to add the missing third edge, (2) plain undirected BFS from the target with a visited set.** Once the parent map exists, forget it's a tree — it's an undirected graph with degree ≤ 3, and every graph tool applies.

**Plan (say aloud before coding):**
- Phase 1: one DFS recording `parent[node]`, with `parent[root] = nullptr`.
- Phase 2: level BFS from `target`, neighbours = `{left, right, parent}`, filtered for null and for `visited`.
- The **visited set is mandatory** — without it BFS walks up to the parent and straight back down into the child it came from, looping forever. In a tree this replaces the "don't revisit" argument you get for free in a top-down DFS.
- Stop when the level counter hits `k`; the entire remaining frontier is the answer (BFS gives uniform distance per level for free).
- `k == 0` → just the target. `k` deeper than the tree → empty result, not an error.
- Time **O(n)** (each node visited once in each phase). Space **O(n)** for the map + visited + queue.
- Alternative worth naming but not coding: a single DFS that returns the target's depth and, on the way back up, searches the *sibling* subtree at the complementary distance. O(n), no map, but far easier to get wrong in 20 minutes.

**Edge cases to state:**
- `k == 0` → `[target->val]`.
- `target == root` → the parent edge is null; the map must contain `root → nullptr` so the lookup doesn't UB.
- `k` larger than the tree's height + depth → `{}`.
- Single-node tree → `{root->val}` if `k==0`, else `{}`.
- Order of the output is unspecified — say you noticed, so you don't waste time sorting.
- Values may repeat in a general binary tree → key the maps by **pointer**, never by value.

**C++ reference:**

```cpp
class Solution {
public:
    vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
        // ---- Phase 1: tree -> undirected graph, by recording the missing parent edge ----
        unordered_map<TreeNode*, TreeNode*> parent;
        buildParents(root, nullptr, parent);        // every node gets an entry (root -> nullptr)

        // ---- Phase 2: ordinary undirected BFS from the target ----
        vector<int> res;
        unordered_set<TreeNode*> seen{target};      // MANDATORY: stops up-then-back-down loops
        queue<TreeNode*> q;
        q.push(target);

        for (int dist = 0; !q.empty(); ++dist) {
            if (dist == k) {                        // the whole frontier is exactly k away
                while (!q.empty()) { res.push_back(q.front()->val); q.pop(); }
                return res;
            }
            int sz = q.size();                      // freeze the level (same trick as LC 102)
            for (int i = 0; i < sz; ++i) {
                TreeNode* cur = q.front(); q.pop();
                for (TreeNode* nxt : {cur->left, cur->right, parent[cur]}) {  // 3 neighbours
                    if (nxt && !seen.count(nxt)) {
                        seen.insert(nxt);
                        q.push(nxt);
                    }
                }
            }
        }
        return res;                                 // k exceeds the tree's reach -> empty
    }

private:
    void buildParents(TreeNode* node, TreeNode* par,
                      unordered_map<TreeNode*, TreeNode*>& parent) {
        if (!node) return;
        parent[node] = par;                         // pre-populating every node means the
        buildParents(node->left,  node, parent);    // parent[cur] lookup below never inserts
        buildParents(node->right, node, parent);    // a surprise entry
    }
};
```

**Dry run:** `[3,5,1,6,2,0,8,null,null,7,4]`, `target = 5`, `k = 2`.
- parent: 5→3, 1→3, 6→5, 2→5, 0→1, 8→1, 7→2, 4→2, 3→null.
- dist 0: frontier {5}. Not k. Neighbours of 5: 6, 2, 3 → all unseen, enqueued.
- dist 1: frontier {6,2,3}. Not k. From 6: nothing new (parent 5 seen). From 2: 7, 4. From 3: 1 (5 already seen).
- dist 2: frontier {7,4,1} == k → return `[7,4,1]`. ✔
- With `k=0` → returns `[5]` at the very first check. With `k=10` → queue drains, returns `{}`. ✔

**Unlocks:**
- **2096 Step-By-Step Directions** — the same "I need to move upward" need, solved with LCA + path strings instead of a parent map (code in yesterday's file). Compare the two: the parent map is generic, the path-string trick is cheaper when you need *directions* rather than *distance*.
- **1110 Delete Nodes And Return Forest** — parent awareness expressed as "return the new subtree root and let the caller unlink", the LC 450 idiom.
- **742 Closest Leaf in a Binary Tree** — identical parent map, then BFS stopping at the first leaf.
- **1466 Reorder Routes** — the general lesson: when a rooted structure needs upward movement, add the reverse edges first and stop pretending it's a tree.

---

## LC 987 — Vertical Order Traversal of a Binary Tree

**Recognize (target <2 min):**
"Vertical", "column", "top to bottom, left to right" → assign each node a **coordinate** `(row, col)` with `root = (0,0)`, `left = (row+1, col-1)`, `right = (row+1, col+1)`, then it's purely a **sorting-discipline** problem. The whole difficulty is the tie-break rule, and LC 987 differs from its lookalike LC 314 in exactly one place: when two nodes share `(row, col)`, LC 987 orders them by **value**, not by traversal order. Read the spec twice, state the key as a triple, and the code writes itself.

**Plan (say aloud before coding):**
- Collect `(col, row, val)` triples in that exact order — the sort key must be **column first** (groups the output), then **row** (top to bottom within a column), then **val** (the LC 987 tie-break).
- One DFS to collect, one `sort`, then a linear group-by on `col`.
- Using `std::array<int,3>` (or `tuple<int,int,int>`) gives you lexicographic `operator<` for free — no custom comparator to get backwards under pressure.
- Alternative: `map<int, map<int, multiset<int>>>` (col → row → values). Self-sorting, no explicit sort, but three levels of iteration and slower constants. Name it as the "if you prefer no comparator at all" option.
- Time **O(n log n)** dominated by the sort. Space **O(n)**.
- If the tie-break were traversal order instead of value (LC 314-style), you'd use **BFS** and skip the row/val components entirely — because BFS already emits nodes in top-to-bottom, left-to-right order and a stable grouping preserves it. Say which spec you're solving.

**Edge cases to state:**
- `root == nullptr` → `{}`.
- Negative columns → the group-by must handle `col` starting below zero; sorting handles it, an array indexed from 0 would not (offset by `minCol` if you go that route).
- **Two nodes at the same (row, col)** → sort by value. Construct your own example: `[1,2,3,4,5,6,7]` puts 5 and 6 both at `(2, 0)` → output column 0 must be `1, 5, 6` in that order. This is *the* test case for the problem.
- Deep skewed tree → columns range over ±h.
- Single node → `{{val}}`.
- Don't sort by `row` first — you'd interleave columns and the group-by breaks silently.

**C++ reference:**

```cpp
class Solution {
public:
    vector<vector<int>> verticalTraversal(TreeNode* root) {
        // (col, row, val) — the ORDER of these three fields IS the tie-break spec:
        //   col first  -> defines the output columns, left to right
        //   row second -> within a column, top to bottom
        //   val third  -> LC 987 tie-break for nodes sharing (row, col)  [LC 314 differs here]
        vector<array<int,3>> nodes;
        dfs(root, /*row=*/0, /*col=*/0, nodes);

        sort(nodes.begin(), nodes.end());      // std::array gives lexicographic compare for free

        vector<vector<int>> res;
        for (size_t i = 0; i < nodes.size(); ) {
            int col = nodes[i][0];
            vector<int> column;
            while (i < nodes.size() && nodes[i][0] == col)   // group-by on the leading key
                column.push_back(nodes[i++][2]);
            res.push_back(std::move(column));
        }
        return res;
    }

private:
    void dfs(TreeNode* node, int row, int col, vector<array<int,3>>& out) {
        if (!node) return;
        out.push_back({col, row, node->val});
        dfs(node->left,  row + 1, col - 1, out);   // left  = one row down, one column left
        dfs(node->right, row + 1, col + 1, out);   // right = one row down, one column right
    }
};
```

**Dry run:** `[1,2,3,4,5,6,7]` — the tie-break case.
- Coordinates: 1(0,0) · 2(1,-1) · 3(1,1) · 4(2,-2) · 5(2,0) · 6(2,0) · 7(2,2).
- Triples `(col,row,val)`: `(0,0,1) (-1,1,2) (1,1,3) (-2,2,4) (0,2,5) (0,2,6) (2,2,7)`.
- Sorted: `(-2,2,4) (-1,1,2) (0,0,1) (0,2,5) (0,2,6) (1,1,3) (2,2,7)`.
- Grouped by col: `[[4],[2],[1,5,6],[3],[7]]`. ✔ Note 5 before 6 came from the **value** comparison — same col, same row. A BFS-order solution happens to agree here, which is exactly why this problem is easy to "pass by luck" and then fail on a tree where the same-cell nodes arrive in descending value.

**Unlocks:**
- **314 Binary Tree Vertical Order Traversal** — same coordinates, but the tie-break is *traversal* order: BFS with `(node, col)` and append into `map<int, vector<int>>`. No sort, O(n log n) only from the map — or O(n) with an offset array once you know `minCol`.
- **662 Maximum Width (Day 9)** — the sibling coordinate trick, using heap indices `2i / 2i+1` instead of `col ± 1`; compare when you need *gaps counted* versus *columns grouped*.
- **102 / 199 / 103** — all "coordinate + grouping" in disguise; once you think in `(row, col)` the whole traversal family is one idea.
- **General lesson:** whenever the output order is the hard part, write the sort key as an explicit tuple before writing any code. It converts a spec-reading problem into a mechanical one.

---

## Read-only briefs (15 lines each — read, don't solve)

Low frequency, high leverage. Read these once today, out loud. You are buying *recognition*, not implementation: if one of these appears, you want to name the technique in the first two minutes and derive the rest live.

### LC 834 — Sum of Distances in Tree (**rerooting / tree DP with two passes**)

For every node, sum of distances to all others — n queries, so O(n²) BFS is out. The technique is **rerooting**: compute the answer for the root, then transform a parent's answer into each child's in O(1) as you walk down.
- Pass 1 (postorder, bottom-up): `sz[u]` = subtree size, `ans[root] = Σ depth(v)` accumulated as `ans[u] += ans[c] + sz[c]`.
- Pass 2 (preorder, top-down): moving the root from `u` to child `c`, the `sz[c]` nodes inside `c`'s subtree each get **1 closer**, and the other `n - sz[c]` get **1 farther**:
  `ans[c] = ans[u] - sz[c] + (n - sz[c])`.
- That single line is the whole problem. Total **O(n)**.
- Recognize it from: "for every node, compute X over the whole tree". Two passes, an O(1) parent→child transfer.
- Same family: 310 (min height trees, or peel leaves), 2581, 1443, 2477. Undirected input → build an adjacency list and pass the parent to avoid walking back.

### LC 1483 — Kth Ancestor of a Tree Node (**binary lifting**)

Answer "the k-th ancestor of `node`" many times. Naive walk is O(k) per query, too slow for 5·10⁴ queries on a 5·10⁴-node tree.
- **Binary lifting**: precompute `up[j][v]` = the `2^j`-th ancestor of `v`, with `up[0][v] = parent[v]` and the doubling recurrence `up[j][v] = up[j-1][ up[j-1][v] ]`.
- Build: O(n log n) time and memory (`LOG = 17` for n ≤ 10⁵). Query: decompose `k` in binary and take one jump per set bit → **O(log k)**.
- `-1` sentinel for "walked off the root"; check it after every hop or the next index is garbage.
- Recognize it from: repeated ancestor / k-th parent / LCA queries on a **static** tree. Same table answers **LCA in O(log n)**: lift the deeper node to equal depth, then descend the highest `j` where `up[j][a] != up[j][b]`.
- Alternative for LCA-only: Euler tour + sparse-table RMQ. Related: 2846, 1697, 1650. Say "binary lifting" and the interviewer knows you've seen it.

### LC 366 — Find Leaves of Binary Tree (**leaf peeling / height-indexed buckets**)

Repeatedly strip all leaves and output each stripped layer. The naive read is "simulate the peeling", O(n·h).
- Key reframe: **a node's output layer is exactly its height** (leaf = 0, parent of a leaf = 1, …). So one postorder pass computing `h(u) = 1 + max(h(left), h(right))` and pushing `u->val` into `buckets[h(u)]` solves it in **O(n)** — no actual deletion.
- Because `h(u) > h(child)`, a node always lands in a strictly later bucket than both children, which is precisely the peeling order.
- Recognize it from: "remove all leaves repeatedly", "layers", "peel". The same reframe gives **310 Minimum Height Trees** (peel leaves until ≤2 nodes remain = the tree's centroids) and topological peeling by in-degree in graphs (Kahn's, Day 12).
- Sibling framing: 2385 (fire spread), 1376. Whenever "repeated removal" appears, ask what per-node quantity *equals* the removal round — usually height, depth, or degree.

### LC 114 — Flatten Binary Tree to Linked List (**in-place right-spine rewiring**)

Turn the tree into a right-skewed list in preorder, in place.
- Easy version: preorder into a vector, relink. O(n) time and space.
- The version they want, **O(1) space** — a Morris-style right-threading, iterative and short:
  ```cpp
  while (cur) {
      if (cur->left) {
          TreeNode* pred = cur->left;
          while (pred->right) pred = pred->right;   // rightmost node of the left subtree
          pred->right = cur->right;                 // it precedes cur->right in preorder
          cur->right  = cur->left;                  // hoist the left subtree onto the right
          cur->left   = nullptr;
      }
      cur = cur->right;
  }
  ```
- Why it's correct: in preorder, the last node of the left subtree is immediately followed by the original right subtree. Each edge is walked O(1) amortized times → **O(n)**.
- Recognize it from: "in place", "O(1) extra space", "right child only". Same threading idea powers **Morris traversal** (relevant to LC 99's O(1) follow-up) and 430 (flatten a multilevel doubly linked list).

### LC 129 — Sum Root to Leaf Numbers (**carry an accumulator down, harvest at leaves**)

Each root→leaf path spells a number; sum them.
- Pattern: pass the partial value **down** as a parameter — `cur = cur * 10 + node->val` — and add to the total only at a **leaf** (`!left && !right`). No return-value plumbing, no global path vector needed.
  ```cpp
  int dfs(TreeNode* n, int cur) {
      if (!n) return 0;
      cur = cur * 10 + n->val;
      if (!n->left && !n->right) return cur;              // leaf: harvest
      return dfs(n->left, cur) + dfs(n->right, cur);      // internal: combine children
  }
  ```
- **The leaf test is the bug magnet**: `if (!n) return 0` alone would double-count a single-child node's path. State the two-condition leaf check out loud.
- O(n) time, O(h) space. Digits ≤ 9 and depth ≤ 10 here → fits `int`; check that claim if the constraints change.
- Recognize it from: "root to leaf" + an accumulator (sum, number, string, running max). Same shape: 112/113 (budget), 1448 (running max), 988 (string), 1022 (binary), 2265. Contrast with 437, where the path may *start* anywhere — that one needs the prefix-sum map instead.

---

```
╔══════════════════════════════════════════════════════════════════════════════╗
║  60-SECOND RECAP — Day 10                                                    ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  124  RETURN one arm (val + max(L,R)) so the parent can extend it;            ║
║       RECORD both arms (val + L + R) — the bend lives at this node.           ║
║       Clamp the ARMS at 0, never the node. best = INT_MIN, never 0.           ║
║  297  Preorder + explicit "#" null markers (bare values don't encode shape).  ║
║       Deserialize with a cursor `size_t& i` BY REFERENCE — that's what makes  ║
║       the string a consumed stream and keeps left/right aligned.              ║
║  437  This is LC 560 on a root→node path. cnt[0] = 1 seed (root-anchored      ║
║       paths), read cnt[run-target] BEFORE ++cnt[run], and --cnt[run] ON       ║
║       BACKTRACK or left-subtree prefixes leak into the right subtree.         ║
║       Negative values => no sliding window, the map is mandatory.             ║
║  863  Distance in ANY direction => tree is a graph. Build child→parent map,   ║
║       then undirected BFS with a visited set (or you bounce up-down forever). ║
║       Frontier at level k IS the answer.                                      ║
║  987  Coordinates (row,col): left = (r+1,c-1), right = (r+1,c+1). Sort key is ║
║       (col, row, val) in THAT order — the val tie-break is what separates 987  ║
║       from 314 (which is BFS/traversal order).                                ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  Briefs to be able to NAME on sight: 834 rerooting (ans[c] = ans[u] - sz[c]   ║
║  + (n - sz[c])) · 1483 binary lifting (up[j][v] = up[j-1][up[j-1][v]]) ·      ║
║  366 leaf peeling (layer == height) · 114 right-spine threading, O(1) space · ║
║  129 accumulate down, harvest at the two-condition leaf test.                 ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  Audit before "done": null root · single node · ALL-NEGATIVE (124) ·          ║
║  targetSum == 0 (437) · k == 0 / k > height (863) · same-(row,col) ties (987) ║
║  · round-trip the null tree (297) · skewed depth ⇒ recursion limits.          ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

Log all five in `PROGRESS.md` (recognition time, bugs caught in dry run, verdict). Trees I + II together carry Day 11–12's graph work: 863's parent-map trick is the bridge — tomorrow every problem is already a graph.
