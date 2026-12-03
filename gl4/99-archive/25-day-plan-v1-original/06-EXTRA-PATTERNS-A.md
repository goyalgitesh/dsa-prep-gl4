# Extra Patterns A — six techniques the 25-day core doesn't teach

These are **not new days.** Each one is a 20–30 minute evening add-on bolted onto the day
whose pattern family it extends, so the recognition sits next to its neighbours instead of
floating free. Six problems, six genuinely distinct techniques — none of them is a delta on
something already in the plan, which is exactly why they get the full treatment.

| LC | Technique | Slots into | Why there |
|---|---|---|---|
| 239 | Monotonic **deque** (sliding window max) | **evening of Day 5** | Day 5 is the monotonic *stack*; this is the same dominance idea with a second exit door. |
| 329 | DFS + memo on an **implicit DAG** | **evening of Day 11** | Day 11 is grid DFS/BFS; this is the grid where you memoize instead of marking visited. |
| 1192 | **Tarjan bridges** (`disc[]`/`low[]`) | **evening of Day 12** | Day 12 already does topo + UF + Dijkstra; bridges are the missing DFS-tree tool. |
| 307 | **Fenwick / BIT** point-update range-sum | **evening of Day 23** | Day 23 is design; this is the design problem where the data structure *is* the answer. |
| 149 | **Slope hashing** via reduced fraction | **Day 22** (add to the in-place/matrix set) | Day 22 is the "arithmetic discipline" day — this is a gcd/overflow problem wearing a geometry costume. |
| 332 | **Hierholzer** Eulerian path | **Day 13** (add to BFS-on-state-spaces) | Day 13 is state-space search; this is the one where backtracking *loses* to a linear walk. |

Same protocol as every other file: recognition drill first, complexity out of your mouth
**before** you type, then the edge sweep from `03-EDGE-CASE-MASTER.md`.

---

## LC 239 — Sliding Window Maximum

**Recognize (target <2 min):**
- Window of **fixed size k** + you need an **aggregate that has no inverse** (max/min).
  Sum would be a running accumulator; max cannot be "un-added", so you need a structure.
- The tell for *deque* rather than *stack*: the window has a **left edge that also moves**.
  A monotonic stack (Day 5: 739, 84, 907) only ever removes elements because a newer
  element **dominates** them — one exit door, the top. Here elements die for a second,
  unrelated reason: **they get old and fall out of the window**, and the oldest element is
  at the *bottom* of the stack. A stack physically cannot pop from the bottom. That is the
  entire reason this pattern is a deque.
- Two exit doors ⇒ two rules, and you must be able to name which end each serves:
  **front = expiry (age)**, **back = dominance (value)**.
- If you see "max of every window", "min of every window", "max over the last k", or a DP
  whose transition is `max(dp[i-k..i-1])`, you are here.

**Plan (say aloud before coding):**
- Store **indices**, never values — expiry is an index comparison (`front <= i - k`), and
  you cannot recover an index from a value once duplicates exist.
- Invariant: the deque holds only indices inside the current window, and their values are
  **strictly decreasing front → back**. Therefore `nums[dq.front()]` is the window argmax,
  read in O(1).
- Per step, in this order: (1) expire the front if it aged out, (2) pop the back while
  `nums[back] <= nums[i]` (an earlier element that is not larger can never win again while
  `i` is alive), (3) push `i`, (4) once `i >= k-1`, emit the front.
- Step (1) is an `if`, not a `while`: exactly one index can age out per step. Say that —
  it shows you know why the whole thing is amortized O(1).
- **Time O(n)** — each index is pushed once and popped once. **Space O(k)** for the deque
  (+ O(n−k+1) output, which doesn't count).
- Alternatives worth one sentence each: `multiset` / max-heap with lazy deletion is
  O(n log k) and easier to get right under panic; the block-decomposition
  (prefix-max/suffix-max per block of k) trick is O(n) with no deque at all. Code the deque.

**Edge cases to state:**
- `k = 1` → output is `nums` verbatim; the deque never holds more than one index.
- `k = n` → one output value, the global max; nothing ever expires.
- Strictly **decreasing** input → the deque grows to exactly `k` and you expire one per
  step; this is the case that proves your front-expiry rule fires at all.
- Strictly **increasing** input → the back-pop clears the deque every step, size stays 1;
  this is the case that proves your back rule is a `while`, not an `if`.
- **Duplicates** (`[2,2,2,2]`): with `<=` on the back-pop you keep only the newest of an
  equal run — safe, because a later equal element lives strictly longer. With `<` you keep
  both; also correct, just a fatter deque. Pick one and know why.
- **All negatives** → never seed a running answer with `0`; the deque form is immune, a
  "track a max variable" form is not.
- `nums.size()` compared against `k` — cast to `int` or the `i - k` arithmetic goes unsigned
  and wraps.

**C++ reference:**

```cpp
class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        const int n = (int)nums.size();
        deque<int> dq;                       // INDICES; nums[dq] strictly decreasing
        vector<int> ans;
        ans.reserve(n - k + 1);

        for (int i = 0; i < n; ++i) {
            // (1) FRONT = expiry. At most one index can age out per step, hence `if`.
            if (!dq.empty() && dq.front() <= i - k) dq.pop_front();

            // (2) BACK = dominance. An earlier element that is not larger than nums[i]
            //     can never be the maximum again: nums[i] outlives it and beats it.
            while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();

            dq.push_back(i);

            // (3) INVARIANT HOLDS HERE: dq ⊆ window, values decreasing => front is argmax.
            if (i >= k - 1) ans.push_back(nums[dq.front()]);
        }
        return ans;
    }
};
```

**Dry run:** `nums = [1,3,-1,-3,5,3,6,7], k = 3`
- `i=0,1`: `3` evicts `1` → dq=[1]. `i=2`: dq=[1,2] → emit `nums[1]=3`.
- `i=3`: dq=[1,2,3] → emit **3**. `i=4` (`5`): back-pops 3, 2, then 1 → dq=[4] → emit **5**.
- `i=5` (`3`): dq=[4,5] → emit **5**. `i=6` (`6`) clears both → emit **6**. `i=7` (`7`) → **7**.
  Output `[3,3,5,5,6,7]`.

**Unlocks:**
- **LC 1438 (Longest Subarray with Abs Diff ≤ Limit):** *two* deques (one decreasing for the
  max, one increasing for the min) inside a **shrinkable** window — so the expiry rule changes
  from "aged out of a fixed k" to "index `< left`", and you shrink while
  `maxDq.front() - minDq.front() > limit`, popping whichever front equals the evicted index.
- **LC 862 (Shortest Subarray with Sum ≥ K)** — the Day 1 unlock, now with its structure named:
  the deque is monotone **increasing over prefix sums**, back-pop when `P[back] >= P[i]`
  (a larger earlier prefix is a strictly worse start), front-pop-and-record while
  `P[i] - P[front] >= K`. Same two doors, different keys.
- **LC 1696 (Jump Game VI):** `dp[i] = nums[i] + max(dp[i-k..i-1])` — literally 239 applied to
  the DP array as you fill it. The tell for "deque-optimize this DP" is a windowed `max` in
  the transition.

---

## LC 329 — Longest Increasing Path in a Matrix

**Recognize (target <2 min):**
- Grid + "longest path" — and **longest path is NP-hard on a general graph**. So the moment
  you're asked for it and the problem is expected to be solvable, the graph must be a **DAG**.
  Find the reason it's acyclic; that reason is the whole insight.
- Here the reason is **strict increase**: an edge only exists from a cell to a *strictly
  greater* neighbour, so any walk has strictly increasing values, so it can never return to a
  cell it has left. The implicit graph is a DAG with V = m·n and E ≤ 4mn.
- Therefore **no `visited[]` set** — and that's not an optimization, it's a correctness
  statement you should say out loud. On a DAG, "longest path starting at u" is a well-defined
  function of `u` alone, which is precisely what makes memoization legal. In LC 200-style
  flood fill you mark visited because the graph *is* cyclic and you only care about reachability;
  here you memoize because you care about a *value* per node.
- Generic tell: "moves must strictly increase / strictly decrease / cost must go up" over a
  grid or a set of items ⇒ implicit DAG ⇒ DFS + memo, or topological DP.

**Plan (say aloud before coding):**
- `dfs(r,c)` = length of the longest strictly increasing path **starting** at `(r,c)`,
  counting `(r,c)` itself, so the base is 1.
- `dfs(r,c) = 1 + max(dfs(nbr))` over the four neighbours with `matrix[nbr] > matrix[r][c]`;
  `max` over an empty set is 0, giving 1 for a local maximum.
- Memo table of `int`, initialized to **0 as the "not computed" sentinel** — valid precisely
  because every real answer is ≥ 1. No separate `computed[]` needed.
- Answer = `max` over all start cells. Every cell is a legal start, so you must loop them all;
  memoization is what keeps that from being O((mn)²).
- **Time O(mn)** — each cell's value is computed once and each of its ≤4 edges is examined
  once. **Space O(mn)** for the memo, plus O(mn) worst-case recursion depth.
- **Alternative — topological peeling** (same idea as the LC 310 note on Day 12): compute each
  cell's out-degree in the DAG, seed a queue with the out-degree-0 cells (local maxima), and
  peel layer by layer; the number of layers **is** the answer. Equivalent complexity, no
  recursion — which is the reason to reach for it: it removes the stack-depth risk. Sorting all
  cells by value descending and doing a flat DP is a third, equally valid form.

**Edge cases to state:**
- Empty matrix / empty first row → 0. Check both; `matrix[0]` on an empty matrix is UB.
- `1×1` → 1.
- **All equal values** → 1. There are no edges at all, so every memo entry is 1 — this is the
  case that exercises the *strict* comparison. Using `>=` here would build a cyclic graph and
  your DFS would recurse forever.
- Strictly increasing snake filling the grid → answer `m*n`, i.e. recursion depth `m*n`.
  At the LC limit (200×200 = 40 000 frames) this passes, but **state the risk** and name the
  peeling variant as the fix.
- Negative values and duplicates scattered in the middle — no special handling; equal
  neighbours are simply non-edges.
- Reading the memo *before* the bounds check, or writing it on a partially-computed value —
  compute fully, then `return memo[r][c] = best;` once.

**C++ reference:**

```cpp
class Solution {
public:
    int longestIncreasingPath(vector<vector<int>>& matrix) {
        if (matrix.empty() || matrix[0].empty()) return 0;
        const int m = (int)matrix.size(), n = (int)matrix[0].size();
        const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};

        // memo[r][c] = longest strictly increasing path STARTING at (r,c), 0 = uncomputed.
        // 0 is a safe sentinel because every real answer is >= 1 (the cell itself).
        vector<vector<int>> memo(m, vector<int>(n, 0));

        // No visited[] on purpose: every edge goes strictly low -> high, so the implicit
        // graph is a DAG and a walk can never revisit a cell. That makes dfs(r,c) a pure
        // function of (r,c), which is exactly what licenses the memo.
        function<int(int, int)> dfs = [&](int r, int c) -> int {
            if (memo[r][c]) return memo[r][c];

            int best = 1;                                   // path of just this cell
            for (int d = 0; d < 4; ++d) {
                const int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
                if (matrix[nr][nc] <= matrix[r][c]) continue;   // STRICT: '<=' skips ties
                best = max(best, 1 + dfs(nr, nc));
            }
            return memo[r][c] = best;                       // write once, fully computed
        };

        int ans = 0;
        for (int r = 0; r < m; ++r)
            for (int c = 0; c < n; ++c)
                ans = max(ans, dfs(r, c));                  // every cell is a legal start
        return ans;
    }
};
```

**Dry run:** `matrix = [[9,9,4],[6,6,8],[2,1,1]]`
- `dfs(0,0)` on the `9`: both neighbours (`9` right, `6` down) fail the strict test → **1**.
  `dfs(1,0)` on the `6`: only `9` above is greater → `1 + 1 = 2`. `dfs(2,0)` on the `2` → `3`.
- `dfs(2,1)` on the `1`: legal moves are up to `6` (`dfs = 2`) and left to `2` (`dfs = 3`);
  the right neighbour is an equal `1`, a **non-edge** → `1 + 3 = 4`, the path `1 → 2 → 6 → 9`.
- Global max is **4**; every remaining start cell hits a filled memo entry in O(1), which is
  what keeps the all-starts loop linear.

**Unlocks:**
- **LC 2328 (Number of Increasing Paths in a Grid):** same DAG, but the memo stores a **count**
  (`ways[u] = 1 + Σ ways[v]`) instead of a max, summed mod 1e9+7. Recognize by "number of
  paths" vs "longest path" — identical recursion, different fold.
- **LC 1102 (Path With Maximum Minimum Value)** — the *contrast* case: no monotone constraint,
  so the graph is cyclic and DFS+memo is illegal; that one is binary-search-on-answer or a
  max-heap Dijkstra (Day 11's 1631 family). The discriminator is always "does the constraint
  make cycles impossible?"

---

## LC 1192 — Critical Connections in a Network

**Recognize (target <2 min):**
- "Edge whose removal disconnects the graph" = **bridge**. Words that mean bridge: *critical
  connection*, *single point of failure*, *edge not on any cycle*.
- The equivalence to state: **an edge is a bridge ⟺ it lies on no cycle**. So the algorithm's
  only job is "for each tree edge, can its subtree reach back above it?" That is `low[]`.
- Constraints kill the naive approach: `n ≤ 1e5`, `m ≤ 1e5`, so "remove each edge, re-run a
  connectivity check" is O(m·(n+m)) ≈ 1e10 — say the number, then say Tarjan, O(n+m), one DFS.
- Related-but-different: **articulation points** (LC 1568 uses them), 2-edge-connected
  components, and Union-Find. Note explicitly that **UF cannot find bridges** — it tells you
  what is connected, not what is critical — so this is one of the few graph problems on the
  list where the Day 12 UF toolkit does not apply.

**Plan (say aloud before coding):**
- One DFS builds a rooted DFS tree. In an **undirected** graph every non-tree edge is a
  **back edge** to an ancestor — there are no cross edges. That fact is what makes `low[]`
  meaningful, and it's worth one sentence.
- `disc[u]` = discovery time. `low[u]` = the minimum `disc` reachable from `u`'s subtree using
  tree edges plus **at most one back edge**, and never the edge you arrived on.
- Update rules: after `dfs(v)` on a tree edge, `low[u] = min(low[u], low[v])`. On a back edge
  to an already-discovered `v`, `low[u] = min(low[u], disc[v])` — **`disc`, not `low`**. Keep
  the invariant literal; don't improvise here under time pressure.
- **Bridge condition: `low[v] > disc[u]`** for tree edge `u → v`. Read it as: nothing in `v`'s
  subtree can reach `u` *or anything above `u`* by any other route, so `(u,v)` is the sole
  link. Strict `>` because `low[v] == disc[u]` means a back edge lands exactly on `u`, i.e.
  there is a cycle through the edge.
- **Contrast — articulation points:** non-root `u` is an AP iff some child has
  `low[v] >= disc[u]` (**`>=`**, not `>`), and the root is an AP iff it has ≥2 DFS children.
  Different object, different comparator. Neither implies the other: a bridge's leaf endpoint
  of degree 1 is not an AP, and two triangles sharing one vertex have an AP but **no** bridges.
- **The parent-edge caveat:** skip the edge you came in on, and skip it **by edge id, not by
  neighbour id**. If two parallel edges join `u` and `v`, neither is a bridge — but a
  `if (v == parent) continue;` check silently discards *both* copies and reports a bridge that
  isn't there. Store `(neighbour, edgeId)` in the adjacency list and skip `id == inEdge`.
  LC 1192's constraints say no repeated connections, so both versions pass — say the caveat
  anyway, it's the single most common Tarjan bug and interviewers probe it.
- **Time O(n + m)**, **space O(n + m)**. Recursion depth up to `n`; on a 1e5-node path graph
  that is a real stack-overflow risk — mention an explicit stack or `dfs` on a thread with a
  bigger stack as the production answer.
- Also loop starts over **all** nodes: nothing guarantees the graph is connected.

**Edge cases to state:**
- `n = 1`, no connections → empty answer. `n = 2`, one edge → that edge is a bridge.
- A **tree** (`m = n-1`) → every edge is a bridge, `n-1` of them. Best sanity input.
- A single **cycle** → no bridges at all. Second-best sanity input; it's the one that catches
  a wrong `>=` in the bridge condition (which would report every edge).
- **Disconnected** graph → the outer `for (u) if (disc[u] == -1)` loop is mandatory.
- Parallel edges / self loops → not in these constraints, but a self loop is never a bridge and
  a duplicated edge makes both copies non-bridges; the edge-id skip handles both for free.
- Output order and endpoint order are unconstrained by the judge — don't waste time sorting.
- Deep recursion at `n = 1e5` (see above).

**C++ reference:**

```cpp
class Solution {
public:
    vector<vector<int>> criticalConnections(int n, vector<vector<int>>& connections) {
        // (neighbour, edgeId) so we can skip the PARENT EDGE by id, not by node --
        // node-based skipping is wrong the moment parallel edges exist.
        vector<vector<pair<int, int>>> adj(n);
        for (int id = 0; id < (int)connections.size(); ++id) {
            const int u = connections[id][0], v = connections[id][1];
            adj[u].push_back({v, id});
            adj[v].push_back({u, id});
        }

        vector<int> disc(n, -1), low(n, 0);      // disc == -1 <=> undiscovered
        vector<vector<int>> bridges;
        int timer = 0;

        // disc[u] = discovery time of u.
        // low[u]  = min disc reachable from u's subtree via tree edges + <= 1 back edge,
        //           excluding the edge we entered u on.
        function<void(int, int)> dfs = [&](int u, int inEdge) {
            disc[u] = low[u] = timer++;

            for (const auto& [v, id] : adj[u]) {
                if (id == inEdge) continue;                  // the parent edge, by id

                if (disc[v] == -1) {                         // tree edge u -> v
                    dfs(v, id);
                    low[u] = min(low[u], low[v]);

                    // No route out of v's subtree reaches u or above => (u,v) is the
                    // only link => bridge. Strict '>': equality means a back edge lands
                    // on u itself, i.e. the edge sits on a cycle.
                    if (low[v] > disc[u]) bridges.push_back({u, v});
                } else {                                     // back edge to an ancestor
                    low[u] = min(low[u], disc[v]);           // disc[v], NOT low[v]
                }
            }
        };

        // The graph is not guaranteed connected -- start a DFS from every component.
        for (int u = 0; u < n; ++u)
            if (disc[u] == -1) dfs(u, -1);

        return bridges;
    }
};
```

**Dry run:** `n = 4, connections = [[0,1],[1,2],[2,0],[1,3]]`
- DFS `0(disc0) → 1(disc1) → 2(disc2)`; from `2` the back edge to `0` sets `low[2] = 0`.
  Returning, `low[1] = min(1, 0) = 0`, and `low[2]=0 > disc[1]=1` is **false** → not a bridge.
- From `1`, tree edge to `3(disc3)`: `3` has no other incident edge, `low[3] = 3`.
  `low[3]=3 > disc[1]=1` → **bridge `[1,3]`**.
- Back at `0`: `low[1]=0 > disc[0]=0` is false → `[0,1]` is on the triangle, not a bridge.
  Answer `[[1,3]]`.

**Unlocks:**
- **LC 1568 (Minimum Number of Days to Disconnect Island):** answer is always 0, 1 or 2 — and
  the "1" case is exactly "the island has an **articulation point**", the `>=` variant of this
  DFS run over grid cells instead of an edge list. Same `disc`/`low`, different comparator and
  different graph encoding.
- **LC 1489 (Critical and Pseudo-Critical MST Edges)** — the *contrast*: "critical" there means
  critical to the **MST weight**, found by re-running Kruskal with an edge forced in/out (Day
  12's UF toolkit), not by `low[]`. Don't let the shared word pull you to Tarjan.

---

## LC 307 — Range Sum Query, Mutable

**Recognize (target <2 min):**
- **Point update + range query, both online.** That combination is the entire signature. A
  prefix-sum array is O(1) query but O(n) update; a raw array is O(1) update but O(n) query;
  interleaved `3e4` of each means you need both in log time.
- Pick **Fenwick (BIT)** when the aggregate is an **invertible group operation** — sum, xor,
  count — because then `range(l, r) = prefix(r) - prefix(l-1)`. That subtraction *is* the
  Fenwick trick. Half the code you'd write for a segment tree, and roughly 2× faster in
  practice for the same asymptotics.
- Say the discriminator out loud: **"is the operation invertible?"** If yes → BIT. If no → the
  prefix-difference identity doesn't exist, so you need a tree that can *combine* O(log n)
  disjoint node ranges instead.

**When you must reach for a segment tree instead** (know this list cold — it's the follow-up):
- **Range min / max / gcd.** Not invertible: you cannot subtract a prefix-min. Fenwick can do a
  *prefix*-max only when updates never decrease a value; the general case needs a segment tree.
- **Range assign / range add** (`assign v to [l,r]`, `add v to [l,r]` with range queries) →
  **lazy propagation**. Fenwick has exactly one classic extension here — two BITs give
  range-add + range-sum — and nothing beyond it.
- **Descend into the structure**: "find the smallest index with prefix ≥ x", k-th order
  statistic, first element ≥ x in a range. A segment tree walks down in O(log n); a BIT can do
  the prefix-search case via binary lifting over the tree shape, but nothing richer.
- **Merge-sort tree / non-commutative merges** (matrix products, "max subarray sum in a range"
  where each node stores a 4-tuple) — the node payload isn't a number, so Fenwick's flat array
  can't hold it.
- Cross-reference: `concepts/segment-tree/01-fundamentals.md` has your iterative range-max
  template, the LIS-with-bounded-diff application, and its own Fenwick section — reconcile the
  two so you have **one** BIT you can type from memory, not two half-remembered ones.

**Plan (say aloud before coding):**
- 1-indexed internal array `bit[1..n]`; `bit[i]` covers the **half-open** range
  `(i − lowbit(i), i]`, where `lowbit(i) = i & -i` isolates the lowest set bit.
- `prefix(i)` = sum of `a[0..i-1]`: walk **down**, `i -= i & -i`, accumulating — each step
  strips one set bit, so ≤ log n steps, one per bit of `i`.
- `update(i, delta)`: walk **up**, `i += i & -i`, adding `delta` — each step jumps to the next
  node whose range covers `i`.
- `sumRange(l, r) = prefix(r+1) - prefix(l)` with the half-open convention. Write it that way
  once and the off-by-ones disappear.
- The API gives **set**, the BIT wants **add** — so keep the live values in `a[]` and update
  with `delta = val - a[index]`, then write `a[index] = val`. Forgetting the `a[]` mirror (or
  forgetting to refresh it) is *the* bug in this problem: the first update looks right and
  every subsequent update to the same index double-counts.
- Build in **O(n)** by adding each value into its own node then pushing that node's total into
  its parent, instead of `n` separate O(log n) updates. Cheap, and it's a visible signal.
- **Time**: build O(n), `update` O(log n), `sumRange` O(log n). **Space O(n)**.

**Edge cases to state:**
- The whole 0-indexed API ↔ 1-indexed BIT boundary. State the convention *before* coding:
  external index `i` lives at BIT position `i+1`.
- `l == r` (single element) and `l = 0, r = n-1` (whole array) — the two ends of the
  half-open subtraction.
- `update(i, sameValue)` → `delta == 0`, a harmless no-op; don't special-case it, but the loop
  must still terminate (it does).
- **Repeated updates to the same index** — the case that catches a missing `a[]` refresh.
- Negative values in `nums` and negative deltas — nothing special, but say it, since a
  "Fenwick of counts" mental model assumes non-negative.
- `n = 1`: `bit` has size 2, `prefix(1)` is one step. Verify the parent-push in the build
  doesn't write out of bounds (`if (parent <= n)`).
- Overflow: here `n ≤ 3e4` and `|nums[i]| ≤ 100`, so the total fits an `int` — use
  `long long` in the tree anyway and say the cost is zero, exactly as on Day 1's 209.

**C++ reference:**

```cpp
class NumArray {
public:
    NumArray(vector<int>& nums)
        : n((int)nums.size()), a(nums), bit(nums.size() + 1, 0) {
        // O(n) build: put each value in its own node, then push that node's running
        // total up to its parent. Beats n separate O(log n) point updates.
        for (int i = 0; i < n; ++i) {
            const int node = i + 1;                       // external i -> BIT position i+1
            bit[node] += a[i];
            const int parent = node + (node & -node);     // next node covering this index
            if (parent <= n) bit[parent] += bit[node];
        }
    }

    void update(int index, int val) {
        // The API is SET, the BIT is ADD -- so mirror the live values in a[] and push
        // only the difference. Forgetting to refresh a[] double-counts every later update.
        const long long delta = (long long)val - a[index];
        a[index] = val;
        for (int i = index + 1; i <= n; i += i & -i) bit[i] += delta;
    }

    int sumRange(int left, int right) {
        // Half-open difference: prefix(k) is the sum of a[0..k-1].
        return (int)(prefix(right + 1) - prefix(left));
    }

private:
    int n;
    vector<int> a;              // live values; needed to turn set -> add
    vector<long long> bit;      // bit[i] aggregates the half-open range (i - lowbit(i), i]

    long long prefix(int i) const {          // sum of a[0..i-1]
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];   // strip one set bit per step => O(log n)
        return s;
    }
};
```

**Dry run:** `nums = [1,3,5]`
- Build: `bit[1]=1`; `bit[2] += bit[1]` then `+= 3` → covers `(0,2]` = 4; `bit[3]=5`.
- `sumRange(0,2)` = `prefix(3) - prefix(0)` = `(bit[3] + bit[2]) - 0` = `5 + 4` = **9**.
- `update(1,2)`: `delta = 2 - 3 = -1`, applied at `bit[2]` then `bit[4]`(out of range, stop).
  `sumRange(0,2)` = `5 + 3` = **8**.

**Unlocks:**
- **LC 315 (Count of Smaller Numbers After Self)** — a Day 25 mock problem: sweep right→left,
  `update(rank(nums[i]), +1)` and read `prefix(rank(nums[i]))`. Two deltas vs 307: you must
  **coordinate-compress** the values into ranks first, and the BIT stores **counts**, not
  values. Same twenty lines.
- **LC 493 / 327 (Reverse Pairs, Count of Range Sum):** identical BIT-over-ranks sweep with a
  different comparison predicate; 327 runs it over **prefix sums** rather than the values.
- **LC 2179, 1409, 1649:** the "count of elements less than x seen so far" family — all the same
  BIT-of-counts, differing only in what you sweep and what you rank.

---

## LC 149 — Max Points on a Line

**Recognize (target <2 min):**
- "Most points on the same straight line" with `n ≤ 300` → the intended solution is
  **O(n²) pair-based**, not clever geometry. A line is determined by two points, so fixing one
  anchor `i` and grouping the other `n-1` points by **direction from `i`** finds every line
  through `i`. Loop the anchor and you've covered every line with ≥2 points.
- Key reframing: you never build a line object and never compare lines globally. You count
  **directions relative to an anchor**, then add 1 for the anchor itself.
- The whole difficulty is the hash key. This is an **exact-arithmetic** problem, and its family
  is Day 22 / Day 24 (`gcd`, overflow guards, canonical forms) far more than it is geometry.

**Why `long double` slopes are a trap** (be ready to say all four):
1. `dy/dx` is inexact. Distinct mathematical slopes can round to the same `double`, and
   `unordered_map<double,int>` hashes **bits**, so two ways of computing the *same* slope can
   land in different buckets. You get both false merges and false splits with the same key type.
2. Vertical lines make `dx == 0` → `inf` (or a division-by-zero you have to special-case).
3. `0.0` and `-0.0` compare equal but hash differently in some implementations; horizontal
   lines going left vs right can split.
4. An epsilon comparison can't be a hash key at all — it isn't transitive, so it can't induce
   buckets. The moment you say "epsilon" you've committed to O(n³).
   The fix is a **reduced integer fraction**: divide `(dy,dx)` by `gcd(|dy|,|dx|)` and fix the
   sign, giving one canonical key per direction. Exact, hashable, no special case for vertical.

**Plan (say aloud before coding):**
- For each anchor `i`, map `canonical direction → count of points j > i sharing it`; answer
  candidate is `count + 1`.
- Only scan `j > i`: any line with ≥2 points is discovered at its **earliest** point, so the
  triangular loop loses nothing and halves the work.
- Canonicalize in two steps: (a) `g = gcd(|dx|,|dy|)`, divide both — collapses `(2,4)`,
  `(1,2)`, `(50,100)`; (b) **sign normalization** — force `dx > 0`, and when `dx == 0` force
  `dy > 0` — collapses `(1,2)` with `(-1,-2)`, which is the same line traversed backwards.
  Skipping (b) is the bug that reports 2 instead of 3 on collinear points straddling the anchor.
- Pack the pair into one `long long` key: `dx * 100003 + dy` is injective here because after
  reduction `|dy| ≤ 2e4`, so any two distinct pairs differ by less than the multiplier. State
  the bound rather than picking a magic number and hoping.
- **Duplicate points:** current LC 149 constraints say all points are distinct, but the classic
  version doesn't. Duplicates have **no direction** (`dx == dy == 0`) and lie on *every* line
  through the anchor, so count them separately and add to each candidate. Handling it costs
  three lines and immunizes you against the interviewer dropping the uniqueness clause.
- **Time O(n²)** (9e4 pairs at `n = 300` — trivial), **space O(n)** for the per-anchor map,
  cleared each outer iteration.

**Edge cases to state:**
- `n ≤ 2` → return `n`. Any two points are collinear, and there is no pair to hash.
- All points identical (only reachable if uniqueness is dropped) → `n`, via the duplicate count.
- **Vertical line** → canonical `(0,1)`; the whole reason to avoid slopes. **Horizontal** →
  `(1,0)`. Both must be single stable keys.
- Collinear points on **both sides** of the anchor — the sign-normalization case. Test
  `[[0,0],[1,1],[-1,-1]]` → 3.
- Negative coordinates; coordinate range `[-1e4, 1e4]` means `dx, dy ∈ [-2e4, 2e4]` — fits
  `int` easily, but compute in `long long` so the key packing can't overflow.
- `gcd(0, k) == k`, so `g` is 0 **only** when both deltas are 0 — guard the division with
  `if (g)` and route that case to the duplicate counter.
- `std::gcd` (`<numeric>`) is defined on the absolute values but wants types where `|x|` is
  representable — pass `llabs(...)` explicitly and the question doesn't arise.

**C++ reference:**

```cpp
class Solution {
public:
    int maxPoints(vector<vector<int>>& points) {
        const int n = (int)points.size();
        if (n <= 2) return n;                    // any two points are collinear

        int best = 1;
        for (int i = 0; i < n; ++i) {
            // Lines are counted RELATIVE TO the anchor i: a line through i is identified
            // by its direction, so we never need a global "line" object. Scanning only
            // j > i is lossless -- every line is found at its earliest point.
            unordered_map<long long, int> dirCount;
            int duplicates = 0;                  // points equal to i: on EVERY line through i
            int bestThroughI = 0;

            for (int j = i + 1; j < n; ++j) {
                long long dx = points[j][0] - points[i][0];
                long long dy = points[j][1] - points[i][1];

                if (dx == 0 && dy == 0) { ++duplicates; continue; }   // no direction

                // (a) reduce to lowest terms so (1,2), (2,4), (-3,-6) share a key
                const long long g = gcd(llabs(dx), llabs(dy));       // g > 0 here
                dx /= g;
                dy /= g;

                // (b) sign canonicalization: one representative per DIRECTION, so a point
                // on the far side of the anchor hashes to the same line.
                if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }

                // Injective packing: after reduction |dy| <= 2e4, and any two distinct
                // pairs differ by less than the multiplier, so no collisions are possible.
                const long long key = dx * 100003LL + dy;
                bestThroughI = max(bestThroughI, ++dirCount[key]);
            }

            // +1 for the anchor itself; duplicates of the anchor join every line.
            best = max(best, bestThroughI + duplicates + 1);
        }
        return best;
    }
};
```

**Dry run:** `points = [[1,1],[3,2],[5,3],[4,1],[2,3],[1,4]]`
- Anchor `(1,1)`: `(3,2)` and `(5,3)` both reduce to `(2,1)` → count 2 → candidate 3.
- Anchor `(3,2)`: `(4,1)` gives `(1,-1)`; `(2,3)` gives `(-1,1)` which **sign-flips to `(1,-1)`**
  — the same line; `(1,4)` gives `(-2,2) → (-1,1) → (1,-1)` too. Count 3 → candidate **4**.
- That line is `(1,4),(2,3),(3,2),(4,1)`. Without step (b), `(2,3)` and `(1,4)` would land in a
  separate bucket and the answer would come out 2 for this anchor. Answer **4**.

**Unlocks:**
- **LC 1502 (Can Make Arithmetic Progression)** and **LC 1232 (Check If It Is a Straight Line)**:
  the same collinearity test with the division removed entirely — cross-multiply
  (`dy1 * dx2 == dy2 * dx1`) instead of reducing. Use that form whenever you only need a
  yes/no on one line; keep the gcd form when you need to **group**.
- **LC 447 (Number of Boomerangs):** identical anchor-and-hash shape with **squared distance**
  as the key instead of direction, and `Σ c*(c-1)` as the fold. Recognize the family by
  "for each point, bucket the other points by some exact relation to it".
- **LC 2481 / 3max-collinear-style variants:** any "most X on a common line/circle/direction"
  is this triangular loop with a different canonical key. The transferable skill is
  *canonicalization*, not geometry.

---

## LC 332 — Reconstruct Itinerary

**Recognize (target <2 min):**
- "Use **all** the tickets, exactly once each" → you must traverse **every edge exactly once**
  → **Eulerian path**, not a Hamiltonian/visit-every-node problem. The word "all tickets"
  is the entire recognition trigger; "all airports" would be a different (NP-hard) problem.
- Tickets are directed and can repeat → directed **multigraph**. `multiset` (or a sorted vector
  + index cursor), never `set`.
- "Smallest lexical order" + a fixed start `"JFK"` → greedily take the smallest available
  destination at each step, on top of Hierholzer.

**Why plain backtracking TLEs** (and why the fix isn't a micro-optimization):
- Backtracking treats this as a search: try a destination, recurse, and if you fail to consume
  all tickets, **undo and try the next**. The undo is the problem — with a hub that has `k`
  parallel or near-parallel outgoing tickets you can explore Θ(k!) orderings, and the failing
  branches are indistinguishable from the succeeding one until the very end.
- Hierholzer **never backtracks**, because of a structural guarantee: in a graph that *has* an
  Eulerian path from `JFK`, a greedy walk that consumes edges can only get stuck at the
  path's terminal vertex. Every other vertex you enter still has an unused outgoing edge
  (in-degree/out-degree bookkeeping guarantees it). So a stuck walk is never a mistake to
  undo — it is a **completed suffix**.
- That is the licence for the mechanic below, and it takes the complexity from factorial to
  **O(E log E)** (the log from `multiset` operations).

**Plan (say aloud before coding):**
- Adjacency: `unordered_map<string, multiset<string>>`, sorted so `*begin()` is the smallest
  unused destination, and multi- so duplicate tickets survive.
- `visit(u)`: while `u` has an unused outgoing edge, **erase it first**, then recurse into it.
  Erasing before recursing is what prevents an infinite loop on a cycle.
- When `u` runs dry, `route.push_back(u)` — **post-order**. Then `reverse` at the end.
- Why post-order-then-reverse works: the first vertex to run dry is the **end** of the
  itinerary, so appending on the way out builds the route backwards. When a greedy detour
  dead-ends early, its vertices are appended *before* the vertices still holding unused edges,
  so after the reverse that detour is spliced into exactly the right position — the correction
  a backtracking solution would have paid a factorial to discover.
- **C++ hazard worth naming:** do **not** hold `auto& dests = adj[u];` across the recursion.
  `operator[]` inserts a default-constructed entry for an unseen airport, which can **rehash**
  the `unordered_map` and invalidate references held by ancestor frames. Use `find`, or
  pre-create every node, or re-look-up each iteration.
- **Time O(E log E)**, **space O(E)** plus O(E) recursion depth.
- **Existence conditions** (LC 332 guarantees a valid itinerary, so don't code a check — but
  state them): a directed Eulerian **path** exists iff, ignoring isolated vertices, the graph
  is connected in the underlying undirected sense **and** either every vertex has
  `in == out` (a circuit — start anywhere), or exactly one vertex has `out - in == 1` (the
  start) and exactly one has `in - out == 1` (the end), with all others balanced.

**Edge cases to state:**
- **Duplicate tickets** (`[["JFK","ATL"],["JFK","ATL"]]`) → `multiset`, not `set`. A `set` here
  silently drops tickets and the output is short.
- Terminal airport with **no outgoing tickets** → `adj.find(v)` returns `end()`; don't
  dereference it, and don't use `adj[v]` (which would insert and possibly rehash).
- **Self-loop** ticket (`["JFK","JFK"]`) → handled with no special case; erase-then-recurse.
- Output length must be exactly `tickets.size() + 1` — the cheapest self-check you have; run it
  mentally on the dry run.
- Greedy alone is not enough: `[["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]` → taking `KUL`
  first strands you, and the answer is `JFK NRT JFK KUL`. The post-order splice fixes this
  **without** backtracking — that input is the one to run if you doubt the mechanic.
- Single ticket → two airports out.
- Don't validate the degree conditions at runtime; the problem guarantees them. Say them, don't
  code them.

**C++ reference:**

```cpp
class Solution {
public:
    vector<string> findItinerary(vector<vector<string>>& tickets) {
        // multiset: sorted (so *begin() is the smallest unused destination) AND
        // duplicate-tolerant (two identical tickets are two distinct edges).
        unordered_map<string, multiset<string>> adj;
        for (const auto& t : tickets) adj[t[0]].insert(t[1]);

        vector<string> route;
        route.reserve(tickets.size() + 1);

        // Hierholzer. Walk greedily, CONSUMING each edge as it is used. In a graph that
        // has an Eulerian path from JFK, a stuck walk can only be stuck at the itinerary's
        // final airport -- so a dead end is a finished suffix, never a mistake to undo.
        // Note: adj.find (not adj[...]) -- operator[] would insert an empty multiset for
        // an unseen airport, possibly rehashing the map and invalidating iterators that
        // ancestor recursion frames are still holding.
        function<void(const string&)> visit = [&](const string& u) {
            auto it = adj.find(u);
            while (it != adj.end() && !it->second.empty()) {
                const string v = *it->second.begin();       // smallest unused destination
                it->second.erase(it->second.begin());       // consume BEFORE recursing
                visit(v);
            }
            route.push_back(u);            // POST-ORDER: dead ends are appended first
        };

        visit("JFK");
        reverse(route.begin(), route.end());   // post-order append built the route backwards
        return route;                          // size == tickets.size() + 1
    }
};
```

**Dry run:** `tickets = [["JFK","SFO"],["JFK","ATL"],["SFO","ATL"],["ATL","JFK"],["ATL","SFO"]]`
- Greedy walk: `JFK → ATL → JFK → SFO → ATL → SFO`, and `SFO` is dry → push `SFO`, then unwind
  pushing `ATL, SFO, JFK, ATL, JFK`.
- `route = [SFO, ATL, SFO, JFK, ATL, JFK]`; reversed → `[JFK, ATL, JFK, SFO, ATL, SFO]`, length
  6 = 5 tickets + 1. ✓
- Splice check on `[["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]`: greedy takes `KUL`, which is
  dry → push `KUL` immediately; back at `JFK` take `NRT → JFK`, dry → push `JFK`, `NRT`, `JFK`.
  Reversed: `[JFK, NRT, JFK, KUL]` — the stranded greedy choice ends up last, for free.

**Unlocks:**
- **LC 753 (Cracking the Safe):** de Bruijn sequence = Eulerian **circuit** on a graph whose
  nodes are `(n-1)`-length prefixes and whose edges are digits. Same Hierholzer, same
  post-order-then-reverse; the only work is realizing what the nodes are.
- **LC 2097 (Valid Arrangement of Pairs):** the same Eulerian path but you must **find the start
  yourself** — compute `out - in` per node, start at the unique `+1` node, else anywhere in the
  circuit. That is precisely the degree condition above, promoted from a spoken remark to code.
- **LC 2601-style / 1743 (Restore the Array From Adjacent Pairs)** — the *contrast*: a path
  reconstruction where each node has degree ≤ 2, so it's a plain walk from an endpoint, no
  Euler machinery. Don't over-tool it.

---

## 60-second recap

| # | Problem | One-line takeaway |
|---|---|---|
| 239 | Sliding Window Maximum | **Deque, not stack**, because elements die two ways: dominance at the **back**, expiry at the **front** — and a stack has no bottom exit. Store indices; expiry is an `if`, dominance a `while`. |
| 329 | Longest Increasing Path in a Matrix | Longest path is only tractable on a **DAG**; *strict* increase is what forbids cycles, which is why **no `visited[]`** and why memo is legal. Peeling/topo is the recursion-free twin. |
| 1192 | Critical Connections | Bridge ⟺ on no cycle ⟺ **`low[child] > disc[node]`** (strict). Back edges use `disc[v]`, not `low[v]`; skip the parent edge **by edge id**. Articulation points are the `>=` variant — neither implies the other. |
| 307 | Range Sum Query Mutable | BIT works because sum is **invertible**: `range = prefix(r+1) − prefix(l)`. `i & -i` walks up on update, down on query. API is *set*, BIT is *add* → mirror the values and push `delta`. Non-invertible or lazy ⇒ segment tree. |
| 149 | Max Points on a Line | Count **directions from an anchor**, never lines. Canonical key = reduce by `gcd` **then normalize the sign**; `long double` slopes are a trap (precision, vertical `inf`, `±0.0`, epsilon isn't hashable). |
| 332 | Reconstruct Itinerary | Use **every edge once** ⇒ Eulerian path ⇒ **Hierholzer**, `O(E log E)`. Backtracking is factorial because it undoes; Hierholzer never has to, since a stuck walk is a finished suffix. **Post-order append, then reverse.** |

**Drill order if you're short on time:** 239 and 332 are the two that get *asked*; 1192 and 307
are the two whose templates you must be able to type from memory; 329 and 149 are the two whose
*insight sentence* ("strict increase ⇒ DAG ⇒ no visited", "reduce the fraction, normalize the
sign") is worth more than the code. Log each in `PROGRESS.md` under the day it attaches to, not
as its own row.
