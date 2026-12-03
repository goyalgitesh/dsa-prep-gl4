# Day 19 (Sun Aug 30) — Interval, Game, Stock DP — 9 problems (weekend)

Concepts: `concepts/dp-master-framework/` (`05-interval-toolkit.md`, `06-state-machine-toolkit.md`)
**Warm-up (10 min):** re-derive LC 174's reverse recurrence from memory, and state in one sentence why forward DP fails there. Then re-derive the LC 1143 → 718 delta (carry the max vs reset to 0).

**Today's three ideas:**
1. **Interval DP** — when a choice's *cost depends on its neighbours*, the subproblems only decouple if you pick the **last** thing to happen in the interval, not the first (312, and the same instinct in 1043/131).
2. **State machines** — the entire stock family is **one** machine (`hold` / `sold` / `rest`) with different edges. Learn the machine, not five problems.
3. **Recurrence discovery** — 790 is a drill in *deriving* a recurrence from small cases when no template exists. This is the skill that saves you on a novel problem.

Order: **312 (SIM)** → 1043 → 131 → [stock machine] 122 → 309 → 123 → 877 → 790 → 1463.
**This is also the D19 weekly checkpoint** — after the 9 problems, spend 30 min clearing the AGAIN pile and answer: *can I state the recurrence verbally, in under 3 minutes, for each of linear / knapsack / grid / string / interval / game DP?*

---

## LC 312 — Burst Balloons

### 45-min SIM
Full interview treatment: clarify (are the virtual boundary balloons worth 1? can `nums` be empty?) → walk `[3,1,5,8]` by hand → **state the "last balloon" insight and why the natural framing fails before writing code** → code → dry-run → complexity. This is the hardest recognition on the day; if you can articulate the reframing out loud, the code is 12 lines.

**Recognize (target <2 min):**
Bursting a balloon changes the *neighbours* of everything else — the array **merges**. So the score of a choice depends on state produced by other choices, which is exactly the situation where naive divide-and-conquer breaks. The fix is the interval-DP reframing: fill by **increasing interval width** over an **open interval** `(i, j)` and choose which balloon inside is burst **last**.

**Why "which balloon do I burst FIRST?" fails — say this out loud:**
Suppose you burst `k` first, scoring `a[k-1]·a[k]·a[k+1]`, and claim the problem splits into `[left of k]` and `[right of k]`. It does **not**: once `k` is gone, the two sides become *adjacent to each other*. A later burst in the left part can have its right neighbour come from the right part. The two "subproblems" are coupled, so they are not subproblems at all.
Now flip it: let `k` be the **last** balloon burst inside the open interval `(i, j)`. At the moment `k` pops, every other balloon strictly between `i` and `j` is already gone, so `k`'s neighbours are **exactly `i` and `j`** — known, fixed, independent of the internal order. And everything inside `(i,k)` was burst without ever touching anything in `(k,j)` (the boundary `k` was still standing between them the whole time). **Now** the two sides are genuinely independent:
`dp[i][j] = max over k in (i,j) of dp[i][k] + dp[k][j] + a[i]·a[k]·a[j]`.

**Plan (say aloud before coding):**
- Pad the array with sentinel `1`s at both ends: `a = [1] + nums + [1]`, size `N = n+2`. This removes all the "balloon at the edge" special-casing.
- `dp[i][j]` = max coins obtainable by bursting **all balloons strictly between** `i` and `j` (both endpoints survive). Open interval — say the word "open", it prevents the classic double-counting bug.
- Iterate `len = j - i` from 2 upward (`len = 2` means exactly one balloon inside), then `i`, then `k in (i,j)`. Fill order guarantees `dp[i][k]` and `dp[k][j]` (strictly narrower) are already done.
- Answer `dp[0][N-1]`.
- **Complexity:** `O(n³)` time (`n²` intervals × `n` split points), `O(n²)` space. With `n ≤ 500` that's ~10⁸ trivial ops — fine, and worth saying you checked.

**Edge cases to state:**
- `nums` empty → 0 (the padded array degenerates; the loops don't execute).
- Single balloon → `1·nums[0]·1 = nums[0]`.
- Zeros in `nums` — legal, they contribute 0 but still *occupy a position* and act as multiplicative boundaries; do **not** filter them out without proving it (bursting a 0 is free, so filtering is actually safe here, but only because a 0 as a neighbour contributes 0 either way — an interviewer may ask, so know it rather than guess).
- `nums[i] ≤ 100`, `n ≤ 500` → max score fits comfortably in `int`, but `a[i]*a[k]*a[j] ≤ 10⁶` times up to 500 terms is ~5·10⁸ — near the `int` edge. Use `int` per LeetCode's guarantee but mention you'd reach for `long long` if the bounds moved.

**C++ reference:**
```cpp
class Solution {
public:
    int maxCoins(vector<int>& nums) {
        int n = nums.size();
        // Pad with virtual 1-balloons so edges need no special cases.
        vector<int> a(n + 2, 1);
        for (int i = 0; i < n; ++i) a[i + 1] = nums[i];
        int N = n + 2;

        // dp[i][j] = best coins from bursting everything STRICTLY between i and j.
        vector<vector<int>> dp(N, vector<int>(N, 0));

        for (int len = 2; len < N; ++len) {          // len = j - i, widening gap
            for (int i = 0; i + len < N; ++i) {
                int j = i + len;
                for (int k = i + 1; k < j; ++k) {
                    // k is the LAST balloon burst inside (i, j):
                    // at that moment its neighbours are exactly i and j.
                    int cand = dp[i][k] + dp[k][j] + a[i] * a[k] * a[j];
                    dp[i][j] = max(dp[i][j], cand);
                }
            }
        }
        return dp[0][N - 1];
    }
};
```

**Dry run:** `nums = [3,1,5,8]` → `a = [1,3,1,5,8,1]`, `N = 6`.
`len=2` (one balloon inside): `dp[0][2]=1·3·1=3`, `dp[1][3]=3·1·5=15`, `dp[2][4]=1·5·8=40`, `dp[3][5]=5·8·1=40`.
`len=3`: `dp[1][4] = max(k=2: 0+40+3·1·8=64, k=3: 15+0+3·5·8=135) = 135`. `dp[0][3] = 30`, `dp[2][5] = 48`.
`len=4`: `dp[0][4] = max(k=1: 0+135+1·3·8=159, k=2: 3+40+8=51, k=3: 30+0+40=70) = 159`. `dp[1][5] = 159`.
`len=5`: `dp[0][5] = max(k=1: 0+159+1·3·1=162, k=2: 3+48+1=52, k=3: 30+40+5=75, k=4: 159+0+1·8·1=**167**) = 167`. ✔
Read the winner: `k=4` means balloon `8` is burst **last** (with neighbours 1 and 1) — matching the optimal order 1, 5, 3, 8.

**Unlocks:**
- **546 Remove Boxes** — interval DP with an extra dimension (how many same-coloured boxes are glued to the right end): `dp[i][j][k]`. Same "what happens last" instinct, harder state.
- **1240 Tiling a Rectangle** — interval/backtracking hybrid; note that it needs search, not clean interval DP.
- **1039 Minimum Score Triangulation of Polygon** — the *cleanest* member of this family: `dp[i][j] = min over k of dp[i][k] + dp[k][j] + a[i]·a[k]·a[j]`. Literally 312 with `min` and no padding. If 312 felt hard, write 1039 immediately after to lock the skeleton.
- **375 Guess Number Higher or Lower II**, **1000 Merge Stones** — same fill-by-width loop shape.

---

## LC 1043 — Partition Array for Maximum Sum

**Recognize (target <2 min):**
"Split the array into contiguous subarrays of length **at most k**; each element becomes its block's max; maximize the total." Contiguous partition + a bounded block length = **1-D DP over the last block**. The universal partition question is: *where does the final block start?* Try all `k` possibilities.

**Plan (say aloud before coding):**
- `dp[i]` = best total for the first `i` elements. `dp[0] = 0`.
- For each `i`, let the last block be `arr[i-len .. i-1]` for `len = 1..min(k, i)`:
  `dp[i] = max(dp[i-len] + max(block) · len)`.
- **Compute the block max incrementally** as `len` grows — `mx = max(mx, arr[i-len])` — so the inner loop stays `O(k)`, not `O(k²)`. Say this; the naive re-scan is the only thing separating a clean solve from a sloppy one.
- **Complexity:** `O(nk)` time, `O(n)` space.

**Edge cases to state:**
- `k >= n` → one block covering everything → `max(arr) · n`. The loop's `len <= i` clamp handles it.
- `n == 1` → `arr[0]`.
- All equal values → `sum(arr)` regardless of partition (a good sanity check that the recurrence isn't double-counting).
- Values are positive here, so `dp` is monotone; if negatives were allowed, "at most k" would matter much more — mention it.

**C++ reference:**
```cpp
class Solution {
public:
    int maxSumAfterPartitioning(vector<int>& arr, int k) {
        int n = arr.size();
        vector<int> dp(n + 1, 0);          // dp[i] = best sum for the first i elements
        for (int i = 1; i <= n; ++i) {
            int mx = 0;                    // running max of the candidate last block
            for (int len = 1; len <= k && len <= i; ++len) {
                mx = max(mx, arr[i - len]);            // extend the block leftwards
                dp[i] = max(dp[i], dp[i - len] + mx * len);
            }
        }
        return dp[n];
    }
};
```

**Dry run:** `arr = [1,15,7,9,2,5,10]`, `k = 3`.
`dp[1]=1`; `dp[2]=max(1+15, 0+15·2)=30`; `dp[3]=max(30+7, 1+15·2, 0+15·3)=45`; `dp[4]=max(45+9, 30+9·2, 1+15·3)=54`; `dp[5]=max(54+2, 45+9·2=63, 30+9·3=57)=63`; `dp[6]=max(63+5, 54+5·2, 45+9·3=72)=72`; `dp[7]=max(72+10=82, 63+10·2=83, 54+10·3=**84**)=84`. ✔
Optimal partition: `[15,15,15]` + `[9,9]` + `[10,10,10]` = 45+18+... — read it off the winning `len` at each step.

**Unlocks:**
- **813 Largest Sum of Averages** — same partition-over-last-block DP with an extra "exactly k blocks" dimension: `dp[i][j]`.
- **1335 Minimum Difficulty of a Job Schedule** — partition into exactly `d` days, minimize the sum of per-day maxima. Same skeleton, `min` instead of `max`, plus a feasibility guard (`n >= d`).
- **139 Word Break / 132 Min Cut** — the same "where does the last piece start?" loop with a different validity test on the piece. Once you see 1043, all partition problems are one template.

---

## LC 131 — Palindrome Partitioning

**Recognize (target <2 min):**
"Return **all** partitions where every piece is a palindrome." *All* solutions (not a count, not a min) ⇒ **backtracking**, not DP, for the enumeration. DP's role is a **precomputed palindrome table** so the validity test inside the recursion is `O(1)` instead of `O(n)`. Recognizing that split — DP for the predicate, backtracking for the enumeration — is the point of this problem.

**Plan (say aloud before coding):**
- **Step 1 — palindrome table (DP).** `pal[i][j] = (s[i] == s[j]) && (j - i < 2 || pal[i+1][j-1])`. Fill `i` **descending** so `pal[i+1][·]` is already known. The `j - i < 2` clause covers both length-1 and length-2 bases in one condition.
- **Step 2 — backtrack.** `dfs(start)`: if `start == n`, record the current path. Otherwise for each `end` from `start` to `n-1`, if `pal[start][end]`, push `s.substr(start, end-start+1)`, recurse from `end+1`, pop.
- **Complexity:** `O(n²)` for the table; enumeration is `O(n · 2ⁿ)` worst case (`"aaaa..."` has `2^(n-1)` partitions), which is optimal because the *output* is that large. Say this — it justifies the exponential.

**Edge cases to state:**
- Single character → `[["a"]]`.
- All identical (`"aaa"`) → every partition is valid: 4 results for n=3. This is the worst case and the best test.
- No multi-char palindrome (`"abc"`) → exactly one result, all singletons.
- Copy-vs-reference: `res.push_back(cur)` **copies** the path — required, since `cur` is mutated on the way out.
- Always `pop_back()` after the recursive call, on every path.

**C++ reference:**
```cpp
class Solution {
public:
    vector<vector<string>> partition(string s) {
        int n = s.size();
        // ---- Step 1: O(n^2) palindrome table so the DFS test is O(1) ----
        vector<vector<bool>> pal(n, vector<bool>(n, false));
        for (int i = n - 1; i >= 0; --i)                 // descending: pal[i+1][*] ready
            for (int j = i; j < n; ++j)
                pal[i][j] = (s[i] == s[j]) && (j - i < 2 || pal[i + 1][j - 1]);

        // ---- Step 2: backtrack over cut points ----
        vector<vector<string>> res;
        vector<string> cur;
        function<void(int)> dfs = [&](int start) {
            if (start == n) { res.push_back(cur); return; }   // copy the finished path
            for (int end = start; end < n; ++end) {
                if (!pal[start][end]) continue;               // prune: not a palindrome
                cur.push_back(s.substr(start, end - start + 1));
                dfs(end + 1);
                cur.pop_back();                               // undo
            }
        };
        dfs(0);
        return res;
    }
};
```

**Dry run:** `s = "aab"`. Table: `pal[0][0]=pal[1][1]=pal[2][2]=T`, `pal[0][1]=T` (`"aa"`), `pal[1][2]=F`, `pal[0][2]=F`.
`dfs(0)`: `end=0` → `"a"` → `dfs(1)`: `end=1` → `"a"` → `dfs(2)`: `end=2` → `"b"` → `dfs(3)` records `["a","a","b"]`. Back up; `end=2` from `dfs(1)` fails (`pal[1][2]=F`). Back to `dfs(0)`: `end=1` → `"aa"` → `dfs(2)` → `"b"` → records `["aa","b"]`. `end=2` fails. → **`[["a","a","b"],["aa","b"]]`** ✔

**Delta — LC 132 Minimum Cuts (pure DP, no backtracking):**
Same `pal` table, then a 1-D partition DP identical in shape to 1043 ("where does the last piece start?"):
```cpp
int minCut(string s) {
    int n = s.size();
    vector<vector<bool>> pal(n, vector<bool>(n, false));
    for (int i = n - 1; i >= 0; --i)
        for (int j = i; j < n; ++j)
            pal[i][j] = (s[i] == s[j]) && (j - i < 2 || pal[i + 1][j - 1]);

    // dp[i] = min number of PIECES for the first i chars; answer = pieces - 1 cuts.
    vector<int> dp(n + 1, INT_MAX);
    dp[0] = 0;
    for (int i = 1; i <= n; ++i)
        for (int j = 0; j < i; ++j)              // last piece = s[j .. i-1]
            if (pal[j][i - 1] && dp[j] != INT_MAX)
                dp[i] = min(dp[i], dp[j] + 1);
    return dp[n] - 1;                            // cuts = pieces - 1
}
```
The tell that separates them: **"all partitions" → backtrack; "minimum/count of partitions" → DP.** Same precomputed predicate either way.

**Unlocks:**
- **1278 Palindrome Partitioning III / 1745 Palindromic Substrings Partition** — precompute a *cost* table (chars to change) instead of a boolean, then the same partition DP.
- **139/140 Word Break I & II** — the identical pair: I is DP (`can it be cut?`), II is backtracking with the DP table as a feasibility pruner. Recognize 131/132 and 140/139 as the same two-problem shape.

---

## The stock family — ONE state machine

Do **not** memorize five stock problems. Memorize one machine and its edges.

**States** (value = best profit achievable while *in* that state at the end of day `i`):
- **`hold`** — you currently own a share.
- **`sold`** — you sold **today** (only matters when a cooldown exists).
- **`rest`** — you own nothing and are free to buy.

**Edges:**
```
        buy (-price)
  rest ─────────────► hold ──────────► sold ──────► rest
   ▲   ◄─────────────  │  sell(+price)         (cooldown expires)
   └── stay ───────────┘  stay
```

**Transitions, written once:**
```
hold' = max(hold, buyFrom - price)        // keep holding, or buy today
sold' = hold + price                      // sell today (only reachable from hold)
rest' = max(rest, sold)                   // stay free, or the cooldown lapses
```
`buyFrom` is the *only* thing that changes between problems, plus what you subtract on the sell edge:

| Problem | Constraint | Instantiation |
|---|---|---|
| **122** | unlimited transactions | 2 states. `hold = max(hold, free − p); free = max(free, hold + p)`. Updating `hold` **first**, then reading it in the same iteration, is what permits same-day re-buy — i.e. unlimited transactions. |
| **714** | unlimited + fee per transaction | 122 with `free = max(free, hold + p − fee)`. Charge the fee once, on sell. |
| **309** | 1-day cooldown after selling | the full 3-state machine — `hold` may only be entered from **`rest`**, never from `sold`. |
| **123** | at most **2** transactions | unroll the machine twice: `buy1, sell1, buy2, sell2`, where `buy2` is funded by `sell1`. |
| **188** | at most **k** transactions | the same unrolled `t = 1..k` as arrays: `buy[t] = max(buy[t], sell[t-1] − p)`, `sell[t] = max(sell[t], buy[t] + p)`. **This is the generalization: 122 is `k = ∞`, 123 is `k = 2`.** When `k >= n/2` there is no effective limit, so short-circuit to 122 — that's what keeps 188 from TLE-ing on `k = 10⁹`. |

**Universal init:** every `hold`/`buy` starts at `INT_MIN/2` (unreachable, but safe to add a price to — never plain `INT_MIN`); every `sell`/`free`/`rest` starts at `0`.
**Universal complexity:** `O(n)` time (`O(nk)` for 188), `O(1)` space (`O(k)` for 188).

---

## LC 122 — Best Time to Buy and Sell Stock II

**Recognize (target <2 min):**
Unlimited transactions, one share at a time. Two readings, both correct — say both:
1. **Greedy:** total profit = sum of every positive daily rise. Any profitable multi-day hold decomposes into consecutive rises, so capturing each rise individually is at least as good.
2. **State machine:** `k = ∞` instantiation of the machine above.
Lead with the greedy (it's `O(n)`, two lines), then offer the state machine as the version that *generalizes* to 714/309/123/188. That framing is what earns the follow-ups.

**Plan (say aloud before coding):**
- Greedy: `for i in 1..n-1: profit += max(0, p[i] − p[i-1])`.
- State machine: `hold = max(hold, free − p)`, then `free = max(free, hold + p)`.
- Prove the greedy in one line: `p[j] − p[i] = Σ (p[t] − p[t-1])` over `t in (i, j]`, and dropping the negative terms only helps.
- **Complexity:** `O(n)` time, `O(1)` space, both versions.

**Edge cases to state:**
- `n <= 1` → 0.
- Monotonically decreasing prices → 0 (never buy).
- Monotonically increasing → `p[n-1] − p[0]` (the greedy sums to exactly this).
- All equal → 0.
- Ordering hazard in the state-machine version: `hold` must be updated **before** `free` reads it, or you silently forbid same-day rebuy.

**C++ reference:**
```cpp
class Solution {
public:
    // Greedy: sum every positive daily rise.
    int maxProfit(vector<int>& prices) {
        int profit = 0;
        for (size_t i = 1; i < prices.size(); ++i)
            profit += max(0, prices[i] - prices[i - 1]);
        return profit;
    }

    // Same answer via the state machine — this is the version that generalizes.
    int maxProfitStateMachine(vector<int>& prices) {
        int hold = INT_MIN / 2;   // owning a share (INT_MIN/2 is safe to add to)
        int free_ = 0;            // owning nothing
        for (int p : prices) {
            hold  = max(hold,  free_ - p);   // buy today, or keep holding
            free_ = max(free_, hold  + p);   // sell today (reads the fresh hold)
        }
        return free_;
    }
};
```

**Dry run:** `[7,1,5,3,6,4]` → greedy: rises are `(1→5)=4` and `(3→6)=3` → **7**.
State machine: `p=7`: hold=−7, free=0. `p=1`: hold=−1, free=0. `p=5`: hold=−1, free=4. `p=3`: hold=max(−1, 4−3)=1, free=4. `p=6`: hold=1, free=7. `p=4`: hold=3, free=7 → **7**. ✔

**Unlocks:**
- **714 With Transaction Fee** — one token changes: `free = max(free, hold + p − fee)`. The greedy no longer works cleanly (you must decide whether a small rise pays the fee), which is exactly why the machine earns its keep.
- **121 (single transaction)** — the `k = 1` instantiation: track the running min price. Worth writing next to 122 to feel the `k` axis.

---

## LC 309 — Best Time to Buy and Sell With Cooldown

**Recognize (target <2 min):**
Unlimited transactions **plus a 1-day cooldown after selling**. The cooldown is precisely why two states aren't enough: "own nothing" splits into *"sold today, can't buy"* and *"free to buy"*. Whenever a constraint says "after doing X you must wait", add a state — don't add an index.

**Plan (say aloud before coding):**
- Three states: `hold`, `sold` (sold today), `rest` (free).
- `hold' = max(hold, rest − p)` — buy only from **`rest`**, never from `sold`. **This single edge is the cooldown.**
- `sold' = hold + p` — selling is only reachable from holding.
- `rest' = max(rest, sold)` — yesterday's `sold` matures into today's `rest`.
- Compute all three into temporaries and assign together, or you'll read a half-updated state.
- Answer `max(sold, rest)` — never end holding a share.
- **Complexity:** `O(n)` time, `O(1)` space.

**Edge cases to state:**
- `n <= 1` → 0.
- `[1,2]` → 1 (cooldown never bites).
- Decreasing prices → 0.
- Init `hold = INT_MIN/2` so `sold = hold + p` on day 1 is a large negative rather than an overflow — and so it can never win the final `max`.
- Simultaneous update: using `hold` after overwriting it would let you sell and rebuy the same day, breaking the cooldown.

**C++ reference:**
```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int hold = INT_MIN / 2;   // owning a share
        int sold = 0;             // sold TODAY -> cannot buy tomorrow
        int rest = 0;             // owning nothing and free to buy
        for (int p : prices) {
            int nHold = max(hold, rest - p);   // buy only out of `rest`  <-- cooldown
            int nSold = hold + p;              // sell what we were holding
            int nRest = max(rest, sold);       // stay free, or cooldown expires
            hold = nHold; sold = nSold; rest = nRest;   // assign together
        }
        return max(sold, rest);   // never finish holding
    }
};
```

**Dry run:** `[1,2,3,0,2]` → expected 3.
`p=1`: hold=−1, sold≈−∞, rest=0.
`p=2`: hold=−1, sold=1, rest=0.
`p=3`: hold=−1, sold=2, rest=1.
`p=0`: hold=max(−1, 1−0)=1, sold=−1, rest=max(1,2)=2.
`p=2`: hold=max(1, 2−2)=1, sold=1+2=**3**, rest=2 → `max(3,2) = 3`. ✔
Trace the winner: buy@1, sell@2 (profit 1), cooldown@3, buy@0, sell@2 (profit 2) = 3 — note it did *not* sell at 3, because that would have blocked the buy at 0.

**Unlocks:**
- **3573 / general "cooldown-k" variants** — a `k`-day cooldown becomes `k` chained rest states, or `rest' = max(rest, sold[i−k])` with a small queue. The lesson generalizes: **constraint → extra state, not extra loop.**
- **714** — contrast: a fee changes an *edge weight*; a cooldown changes the *graph*.

---

## LC 123 — Best Time to Buy and Sell Stock III

**Recognize (target <2 min):**
"At most **two** transactions." A hard cap on transaction count is the `k`-axis of the same machine. With `k = 2` you can unroll it into four scalars and skip the array entirely — and the unrolled form makes the *funding chain* obvious: `buy2` is financed by `sell1`.

**Plan (say aloud before coding):**
- Four states, in this exact order inside the loop: `buy1 → sell1 → buy2 → sell2`.
- `buy1 = max(buy1, −p)`; `sell1 = max(sell1, buy1 + p)`; `buy2 = max(buy2, sell1 − p)`; `sell2 = max(sell2, buy2 + p)`.
- **Why the order is safe (and why cascading in one pass is correct):** reading the freshly-updated `buy1` inside `sell1` means "buy and sell on the same day", which yields 0 profit — never harmful, so it can't create an invalid better answer. Cascading in one pass is what lets the whole thing be `O(1)` space.
- "At most" is free: each `max(state, …)` keeps the option of not transacting, so fewer than 2 transactions is always reachable.
- Answer `sell2` (which dominates `sell1`, since `sell2 >= sell1` is always achievable by a zero-profit second trade).
- **Complexity:** `O(n)` time, `O(1)` space.

**Edge cases to state:**
- `n <= 1` → 0.
- Decreasing prices → 0 (all `sell` states stay at their 0 init).
- Only one profitable trade available (`[1,2,3,4,5]`) → 4, via `sell2` matching `sell1`.
- Two disjoint rises (`[1,5,1,5]`) → 8; this is the test that proves the second transaction is wired up.
- Init all `buy` to `INT_MIN/2`, all `sell` to 0.

**C++ reference:**
```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        // The k=2 unrolling of the stock state machine.
        int buy1 = INT_MIN / 2, sell1 = 0;    // after 1st buy / 1st sell
        int buy2 = INT_MIN / 2, sell2 = 0;    // after 2nd buy / 2nd sell
        for (int p : prices) {
            buy1  = max(buy1,  -p);           // 1st buy, funded from nothing
            sell1 = max(sell1, buy1 + p);     // 1st sell
            buy2  = max(buy2,  sell1 - p);    // 2nd buy, FUNDED BY sell1
            sell2 = max(sell2, buy2 + p);     // 2nd sell
        }
        return sell2;                          // "at most" => sell2 >= sell1
    }
};
```

**Dry run:** `[3,3,5,0,0,3,1,4]` → expected 6.
`p=3`: buy1=−3, sell1=0, buy2=−3, sell2=0.
`p=5`: buy1=−3, sell1=2, buy2=−3, sell2=2.
`p=0`: buy1=0, sell1=2, buy2=max(−3, 2−0)=2, sell2=2.
`p=3`: buy1=0, sell1=3, buy2=2, sell2=max(2, 2+3)=5.
`p=1`: buy1=0, sell1=3, buy2=2, sell2=5.
`p=4`: buy1=0, sell1=4, buy2=max(2, 4−4)=2, sell2=max(5, 2+4)=**6**. ✔
(Trades: buy@3 sell@5 = 2, buy@0 sell@4 = 4 → 6.)

**Unlocks — LC 188, the general `k`:**
```cpp
int maxProfit(int k, vector<int>& prices) {
    int n = prices.size();
    if (n < 2 || k == 0) return 0;
    // k >= n/2 means the cap can never bind -> collapse to LC 122's greedy.
    if (k >= n / 2) {
        int profit = 0;
        for (int i = 1; i < n; ++i) profit += max(0, prices[i] - prices[i - 1]);
        return profit;
    }
    vector<int> buy(k + 1, INT_MIN / 2), sell(k + 1, 0);
    for (int p : prices)
        for (int t = 1; t <= k; ++t) {
            buy[t]  = max(buy[t],  sell[t - 1] - p);   // t-th buy funded by (t-1)-th sell
            sell[t] = max(sell[t], buy[t] + p);
        }
    return sell[k];
}
```
Read the `k` axis end to end: **121 = k:1, 123 = k:2, 188 = k:k, 122 = k:∞, 714 = k:∞ + fee, 309 = k:∞ + cooldown.** One machine, six problems. The `k >= n/2` short-circuit is mandatory — `k` can be `10⁹`.

---

## LC 877 — Stone Game

**Recognize (target <2 min):**
Two players, alternating, both optimal, take from either end → **game DP on intervals**, with the state being the **score difference** from the perspective of the player about to move. Collapsing two players' scores into one signed number is the trick — otherwise you'd need a whose-turn dimension.
Then notice the constraints: `piles.length` is **even** and `sum(piles)` is **odd**. That's a parity gift — see below.

**Plan (say aloud before coding):**
- **General DP (write this, it's the transferable answer):** `dp[i][j]` = best achievable *(my score − opponent's score)* on `piles[i..j]` with me to move.
  `dp[i][j] = max(piles[i] − dp[i+1][j], piles[j] − dp[i][j-1])`.
  The **minus** is the whole insight: after I take a pile, the opponent faces the same problem, and their optimal difference is *against* me, so I subtract it. No separate min-layer needed — that's the minimax fold.
- Base `dp[i][i] = piles[i]`. Answer: `dp[0][n-1] > 0`.
- Fill by increasing length; the 1-D rolling compression works because `dp[i][j]` needs only length-(L−1) entries at `i` and `i+1`, and iterating `i` upward reads `dp[i+1]` before overwriting it.
- **Parity shortcut (state it, then explain, then still write the DP):** with an even number of piles, Alice can decide *up front* to take **every even-indexed pile** or **every odd-indexed pile** — whichever group has the larger sum. Whichever she commits to, each of Bob's forced moves re-exposes the parity she wants. The total is odd, so the two groups cannot tie ⇒ Alice's chosen group is strictly larger ⇒ `return true`. The one-liner is correct but says nothing about your DP ability: **lead with the DP, present `return true` as the constraint-specific optimization.**
- **Complexity:** DP `O(n²)` time, `O(n)` space; shortcut `O(1)`.

**Edge cases to state:**
- `n == 2` → Alice takes the larger; always wins.
- All piles equal — impossible here (even count × equal values ⇒ even sum, contradicting the odd-sum guarantee). Noticing that is a good sign you actually read the constraints.
- The `> 0` vs `>= 0` boundary: with an odd total a tie is impossible, so it doesn't matter here — but it *does* in 486, where the first player wins on `>= 0`.
- The generic version (**486**) drops the even/odd guarantees, so the shortcut dies and only the DP survives.

**C++ reference:**
```cpp
class Solution {
public:
    // General minimax interval DP: dp[i][j] = best (me - opponent) on piles[i..j].
    bool stoneGame(vector<int>& piles) {
        int n = piles.size();
        vector<int> dp(piles);                    // length-1 intervals: dp[i][i] = piles[i]
        for (int len = 2; len <= n; ++len)
            for (int i = 0; i + len - 1 < n; ++i) {
                int j = i + len - 1;
                // Take the left end, or the right end; subtract the opponent's best.
                // dp[i+1] and dp[i] still hold length-(len-1) values here.
                dp[i] = max(piles[i] - dp[i + 1], piles[j] - dp[i]);
            }
        return dp[0] > 0;
    }

    // Constraint-specific shortcut for THIS problem only (even count, odd sum):
    // Alice pre-commits to all even- or all odd-indexed piles; the odd total
    // makes a tie impossible, so one of those groups strictly wins.
    bool stoneGameParity(vector<int>&) { return true; }
};
```

**Dry run:** `piles = [5,3,4,5]`.
`len=1`: `dp = [5,3,4,5]`.
`len=2`: `dp[0]=max(5−3, 3−5)=2`; `dp[1]=max(3−4, 4−3)=1`; `dp[2]=max(4−5, 5−4)=1`.
`len=3`: `dp[0]=max(5−dp[1]=5−1=4, 4−dp[0]=4−2=2)=4`; `dp[1]=max(3−dp[2]=2, 5−dp[1]=4)=4`.
`len=4`: `dp[0]=max(piles[0]−dp[1]=5−4=1, piles[3]−dp[0]=5−4=1)=1 > 0` → **true**. ✔
Parity check: even-indexed sum `5+4=9`, odd-indexed `3+5=8` → Alice takes the evens, 9 > 8. Same verdict.

**Unlocks:**
- **486 Predict the Winner** — *identical* DP, no parity guarantees, first player wins on `dp[0][n-1] >= 0`. Do this one right after; it's the honest version of 877.
- **1140 Stone Game II** — take `1..2M` piles from the front; state becomes `(index, M)` and you maximize *your* share of the suffix. Different state, same "subtract the opponent" fold.
- **1406 Stone Game III** — take 1–3 from the front; 1-D `dp[i] = max over t of (sum(i..i+t) − dp[i+t+1])`. The cleanest illustration of the difference-DP idea.
- **1510 Stone Game IV** — win/lose booleans instead of scores: `dp[n] = OR over square k of !dp[n−k]`. The tell for a boolean game DP: "the player who cannot move loses."
- **2029 / general** — any "both play optimally" prompt: define the state as *the difference from the mover's perspective* and the minimax collapses into a single `max` with a subtraction.

---

## LC 790 — Domino and Tromino Tiling

**Recognize (target <2 min):**
A 2×n board, two piece shapes, count tilings mod 1e9+7. There is no template to pattern-match — this is a **recurrence-discovery** problem. That's the drill: when you don't recognize it, **enumerate small cases by hand, look up the sequence in your head, then justify the recurrence**. Practise the *process* here so it's available on a novel question.

**Plan — the discovery procedure (do it in this order, out loud):**
1. **Enumerate by hand.** `f(1) = 1` (one vertical domino). `f(2) = 2` (two verticals, or two horizontals). `f(3) = 5` (draw them: 1 all-domino arrangement + 4 tromino-pair arrangements — trominoes must come in pairs to fill a 2×3 rectangle... enumerate carefully, don't hand-wave). `f(4) = 11`.
2. **Guess and test.** Sequence `1, 2, 5, 11, 24, 53`. Test the obvious candidates: `f(n) = f(n-1) + f(n-2)`? → `5+2 = 7 ≠ 11`. ✗ Try `2f(n-1) + f(n-3)`: `2·5 + 1 = 11` ✔; `2·11 + 2 = 24` ✔; `2·24 + 5 = 53` ✔. **`f(n) = 2·f(n-1) + f(n-3)`.**
3. **Justify it** (never ship an unjustified guess): split by what the last piece(s) do.
   - Add a **vertical domino** to `f(n-1)`.
   - Add **two horizontal dominoes** to `f(n-2)`.
   - A **tromino** always leaves a jagged edge that must be completed by another tromino, and that pair spans some `k ≥ 3` columns, contributing `2·f(n-k)` (two orientations) for each `k` from 3 up.
     So `f(n) = f(n-1) + f(n-2) + 2·Σ_{k=3..n} f(n-k)`. Write the same identity for `f(n-1)`, subtract, and the tail telescopes into `f(n) = 2f(n-1) + f(n-3)`.
4. **Complexity:** `O(n)` time, `O(1)` space with three rolling scalars (or `O(log n)` via matrix power if `n` were huge — mention, don't write).

**Alternative derivation to mention (the "state" route, if you don't spot the closed recurrence):** track two states per column boundary — `full[i]` = both cells of column `i` filled flush, `part[i]` = one cell juts out. Then `full[i] = full[i-1] + full[i-2] + 2·part[i-1]` and `part[i] = part[i-1] + full[i-2]`. It gives the same numbers and is the more *mechanical* path — say that you'd take this route under time pressure because it needs no algebraic guess.

**Edge cases to state:**
- `n = 1` → 1, `n = 2` → 2, `n = 3` → 5. The recurrence needs three seeds, so hard-code up to `f(3)` and guard `n < 4`.
- **Mod discipline:** `n ≤ 1000`, and the count explodes exponentially — take `% 1'000'000'007` on **every** step and use `long long` for the arithmetic before the mod.
- Never negative here (pure addition), so no `((x % M) + M) % M` dance needed — say why you're skipping it.

**C++ reference:**
```cpp
class Solution {
public:
    int numTilings(int n) {
        const long long MOD = 1'000'000'007;
        // Three hand-enumerated seeds; the recurrence needs f(n-1) and f(n-3).
        if (n == 1) return 1;
        if (n == 2) return 2;
        if (n == 3) return 5;
        long long a = 1, b = 1, c = 2, d = 5;   // f(0), f(1), f(2), f(3)
        for (int i = 4; i <= n; ++i) {
            long long e = (2 * d + b) % MOD;    // f(i) = 2*f(i-1) + f(i-3)
            a = b; b = c; c = d; d = e;         // slide the window
        }
        return static_cast<int>(d);
    }
};
```

**Dry run:** `n = 5`. Seeds `f(0..3) = 1,1,2,5`.
`i=4`: `2·5 + f(1)=1` → `11`. `i=5`: `2·11 + f(2)=2` → **24**. ✔ (Matches the hand-enumerated `1, 2, 5, 11, 24`.)
Sanity: `f(4) = 11` is worth actually drawing once — it's the case that kills the Fibonacci guess and proves the tromino-pair term is real.

**Unlocks:**
- The **discovery procedure itself**: hand-enumerate 4–5 small cases → guess a linear recurrence → *justify by cases on the last piece* → seed and roll. This is your fallback for any unfamiliar counting problem, including the 3699/3700-type novelties.
- **Tiling/state-compression cousins** (2×n and 3×n boards, broken-profile DP): the `full`/`part` formulation above is the entry point to bitmask-per-column DP.

---

## LC 1463 — Cherry Pickup II

**Recognize (target <2 min):**
**Two** robots descending the same grid simultaneously. The instinct "run robot 1 optimally, then robot 2 on the leftovers" is **wrong** — the two paths interact (shared cells count once), so a greedy first pass can strand the second robot. The fix: **move both robots one row at a time in lockstep**, making the row index a shared clock. Both robots are always on the same row ⇒ state is `(row, col1, col2)`, not `(r1, c1, r2, c2)`.

**Plan (say aloud before coding):**
- `dp[r][c1][c2]` = max cherries collected once robot 1 is at `(r, c1)` and robot 2 at `(r, c2)`, having both walked from row 0.
- **9 transitions:** each robot independently moves to `col−1`, `col`, `col+1` → `3 × 3 = 9` successor pairs. Enumerate with two nested `d1, d2 ∈ {−1,0,1}` loops and a bounds check.
- **Shared-cell rule:** gain is `grid[r][c1] + grid[r][c2]`, **but only `grid[r][c1]` when `c1 == c2`** — a cell is picked once. Forgetting this is the single most common bug.
- Base: `dp[0][0][cols−1] = grid[0][0] + grid[0][cols−1]` (robots start at the two top corners; `cols ≥ 2` by constraints, so they never coincide at the start).
- Answer: `max` over all `(c1, c2)` on the last row — the robots may finish anywhere.
- Roll two `cols × cols` layers instead of a full 3-D table. Mark unreachable states with a sentinel and `continue` — pushing forward from reachable states only is cleaner than pulling from predecessors.
- **Complexity:** `O(rows · cols² · 9)` time, `O(cols²)` space. With `rows ≤ 70`, `cols ≤ 70` that's ~4·10⁵ — trivially fine.

**Edge cases to state:**
- `cols == 2` → robots start adjacent and must interleave; the bounds checks carry it.
- Robots on the same column → count that cell **once**.
- Robots may **cross** each other — nothing forbids `c1 > c2`, so do **not** add a `c1 < c2` constraint (a symmetry-pruning `c1 <= c2` is valid since the pair is unordered, but only if you're careful; the unconstrained version is safer under time pressure and still fast).
- All zeros → 0.
- `rows == 1` → just the base row.

**C++ reference:**
```cpp
class Solution {
public:
    int cherryPickup(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        const int NEG = -1;                       // unreachable marker
        // dp[c1][c2] = best cherries with the robots at (row, c1) and (row, c2).
        vector<vector<int>> dp(n, vector<int>(n, NEG)), nxt;
        dp[0][n - 1] = grid[0][0] + grid[0][n - 1];   // n >= 2, so no overlap

        for (int r = 1; r < m; ++r) {
            nxt.assign(n, vector<int>(n, NEG));
            for (int c1 = 0; c1 < n; ++c1)
                for (int c2 = 0; c2 < n; ++c2) {
                    if (dp[c1][c2] == NEG) continue;      // state not reachable
                    // 9 transitions: each robot goes down-left / down / down-right.
                    for (int d1 = -1; d1 <= 1; ++d1)
                        for (int d2 = -1; d2 <= 1; ++d2) {
                            int n1 = c1 + d1, n2 = c2 + d2;
                            if (n1 < 0 || n1 >= n || n2 < 0 || n2 >= n) continue;
                            // Same cell => count it ONCE.
                            int gain = grid[r][n1] + (n1 == n2 ? 0 : grid[r][n2]);
                            nxt[n1][n2] = max(nxt[n1][n2], dp[c1][c2] + gain);
                        }
                }
            dp = nxt;
        }

        int best = 0;                             // robots may end in any columns
        for (int c1 = 0; c1 < n; ++c1)
            for (int c2 = 0; c2 < n; ++c2)
                best = max(best, dp[c1][c2]);
        return best;
    }
};
```

**Dry run:** `grid = [[3,1,1],[2,5,1],[1,5,5],[2,1,1]]` → expected 24.
Row 0: `dp[0][2] = 3 + 1 = 4`.
Row 1: from `(0,2)` the 4 legal successors give `(0,1) = 4 + 2 + 5 = 11`, `(1,2) = 4 + 5 + 1 = 10`, `(1,1) = 4 + 5 = 9` (same cell — counted once), `(0,2) = 4 + 2 + 1 = 7`.
Row 2: best states become `(1,2) = 11 + 5 + 5 = 21` and `(2,1) = 20`.
Row 3: from `(1,2) = 21`, moving to `(0,1)` gains `2 + 1 = 3` → **24**. ✔
Paths: robot 1 `3→2→5→2`, robot 2 `1→1→5→1` = 12 + 12 = 24.

**Unlocks:**
- **741 Cherry Pickup** — the *same* trick on **one** grid: a round trip down-and-back is equivalent to **two simultaneous one-way top-left→bottom-right passes**. State by shared step count `k = r1 + c1 = r2 + c2`, so `dp[k][r1][r2]` (columns are implied by `k`), 4 transitions, thorns (`−1`) make a state unreachable, and shared cells count once. If both robots can't reach the end, the answer is 0 — check reachability, don't return a negative.
- The general lesson: **two agents moving in lockstep → make the shared clock an index and drop the redundant coordinate.** Same reduction as LC 97's "third index is `i+j`".

---

## 60-second recap

> **Interval DP — pick what happens LAST.**
> `312`: `dp[i][j] = max_k dp[i][k] + dp[k][j] + a[i]·a[k]·a[j]` over the **open** interval, filled by increasing width. "First" fails because bursting merges the array and couples the halves; "last" fixes `k`'s neighbours to exactly `i` and `j`. `1039` is the same skeleton with `min`.
>
> **Partition DP — where does the LAST piece start?**
> `1043`: `dp[i] = max_{len≤k} dp[i−len] + runningMax·len` (extend the max incrementally).
> `131`: precompute `pal[i][j]`, then **backtrack** ("all partitions"); `132` swaps the backtrack for `dp[i] = min dp[j] + 1` ("minimum"). All-solutions → backtrack; count/min → DP.
>
> **Stock family — ONE machine, not five problems.**
> `hold' = max(hold, buyFrom − p)`; `sold' = hold + p`; `rest' = max(rest, sold)`. Init holds at `INT_MIN/2`, sells at 0.
> `121` k:1 · `123` k:2 (`buy1→sell1→buy2→sell2`, `buy2` funded by `sell1`) · `188` k:k (`buy[t]` funded by `sell[t−1]`, **short-circuit when `k ≥ n/2`**) · `122` k:∞ · `714` +fee on the sell edge · `309` +cooldown ⇒ buy only from `rest`. **A constraint adds a state, not a loop.**
>
> **Game DP — score DIFFERENCE from the mover's view.**
> `dp[i][j] = max(a[i] − dp[i+1][j], a[j] − dp[i][j−1])`. The minus **is** the minimax. `877` also has a parity one-liner (even count + odd sum ⇒ first player pre-commits to all-even or all-odd indices ⇒ `true`) — lead with the DP, offer the shortcut second. `486` is the honest version; `1140/1406/1510` vary the move set.
>
> **Recurrence discovery (790):** hand-enumerate `1, 2, 5, 11, 24` → guess → **justify by cases on the last piece** → `f(n) = 2f(n−1) + f(n−3)`, mod every step. Fallback: the `full`/`part` two-state formulation.
>
> **Two agents in lockstep (1463):** shared row index ⇒ state `(r, c1, c2)`, 9 transitions, **count a shared cell once**, answer = max over the last row. `741` = same trick on one grid with `k = r + c` as the clock.
>
> **D19 weekly checkpoint — do this before bed:** clear the AGAIN pile (30 min), and for each of linear / knapsack / grid / string / interval / game DP, state the recurrence out loud in under 3 minutes. Any family you can't → it goes on the pile for D20's warm-up.
