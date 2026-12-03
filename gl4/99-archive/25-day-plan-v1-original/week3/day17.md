# Day 17 (Fri Aug 28) — Knapsack Family — 5

Concepts: `concepts/dp-master-framework/03-knapsack-toolkit.md`

| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 322 | Coin Change (min) | unbounded, order-free | 3592 |
| 518 **SIM** | Coin Change II (count) | **coins outer = combinations** | 377 |
| 416 | Partition Equal Subset Sum | 0/1 + bitset trick | 494 (sum transform), 1049 (same problem), 2035-brief |
| 377 | Combination Sum IV | **target outer = permutations** | 2400-style |
| 983 | Min Cost For Tickets | knapsack on the time axis | 2140-link |

---

## ⭐ The loop-order rule — today's centerpiece

Every problem below is `dp[t] = something about hitting exactly total t`. Two independent axes decide the loops, and getting either wrong produces a plausible-looking wrong number rather than a crash. Memorize the 2×2:

| | **inner target ASCENDING** (`t = c … amount`) | **inner target DESCENDING** (`t = amount … c`) |
|---|---|---|
| **items outer** | **unbounded + combinations** — 518, 322 | **0/1 + combinations** — 416, 494, 1049 |
| **target outer** | **permutations (ordered)** — 377 | (0/1 permutations — essentially never asked) |

```cpp
// (A) COMBINATIONS — multisets, {1,2} == {2,1}          LC 518
for (int c : coins)                    // COINS OUTER
    for (int t = c; t <= amount; ++t)
        dp[t] += dp[t - c];

// (B) PERMUTATIONS — ordered sequences, {1,2} != {2,1}  LC 377
for (int t = 1; t <= target; ++t)      // TARGET OUTER
    for (int x : nums)
        if (x <= t) dp[t] += dp[t - x];
```

**Why (A) counts each multiset once:** when the outer loop is on coin `c`, the value `dp[t-c]` you read counts only ways built from coins **already processed** (the prefix of the coin list) plus more copies of `c`. So every multiset is assembled in exactly one canonical order — non-decreasing coin index — and is therefore counted exactly once.

**Why (B) counts each ordering once:** with `t` outer, `dp[t-x]` counts ways over **all** denominations, and you are appending `x` as the **last** element of a sequence. Each distinct ordered sequence has exactly one last element, so each is counted exactly once.

**Ascending vs descending inner loop** is the *reuse* axis, unrelated to the above: ascending means `dp[t-c]` has already been updated in this same item's pass, so `c` can be reused → unbounded. Descending means `dp[t-c]` is still the previous item round's value → each item used at most once → 0/1.

### Worked 2-coin trace — exactly where the two diverge

`coins = {1, 2}`, `amount = 3`. Both start `dp = [1,0,0,0]` (`dp[0] = 1`: one way to make 0 — take nothing).

**(A) coins outer → 518:**

| pass | update | dp[0] | dp[1] | dp[2] | dp[3] |
|---|---|---|---|---|---|
| init | | 1 | 0 | 0 | 0 |
| `c=1` | `t=1,2,3`: `dp[t] += dp[t-1]` | 1 | 1 | 1 | 1 |
| `c=2` | `t=2`: `dp[2] += dp[0]` | 1 | 1 | **2** | 1 |
| `c=2` | `t=3`: `dp[3] += dp[1]` | 1 | 1 | 2 | **2** |

→ `dp[3] = 2` = `{1,1,1}`, `{1,2}`.

**(B) target outer → 377:**

| pass | update | dp[0] | dp[1] | dp[2] | dp[3] |
|---|---|---|---|---|---|
| init | | 1 | 0 | 0 | 0 |
| `t=1` | `+dp[0]` (x=1) | 1 | 1 | 0 | 0 |
| `t=2` | `+dp[1]`(x=1) `+dp[0]`(x=2) | 1 | 1 | **2** | 0 |
| `t=3` | `+dp[2]`(x=1) `+dp[1]`(x=2) | 1 | 1 | 2 | **3** |

→ `dp[3] = 3` = `{1,1,1}`, `{1,2}`, `{2,1}`.

**The divergence point is one single read: `dp[3] += dp[1]` with `x = 2`.**
- In (A) that read happens *inside the `c=2` pass*, so `dp[1] = 1` means "ways to make 1 **using only coin 1**". Appending a 2 yields the one multiset `{1,2}`. The sequence `2` then `1` is unreachable — coin 1's pass is already over.
- In (B) the same read has `dp[1] = 1` meaning "ways to make 1 **using any coin**", and you are appending 2 as the last step, producing the ordered `1→2`; the ordered `2→1` was already counted when `x = 1` read `dp[2]`. Hence 3, not 2.

**Say this out loud in the interview:** *"Do you want combinations or permutations?"* — then name the loop order you are about to write. `dp[2]` already differs (2 vs 2 — same here), so always sanity-check at `amount = 3`, not `amount = 2`.

---

## LC 322 — Coin Change

**Recognize (target <2 min):**
Unlimited copies of each denomination + **minimize the count** hitting an exact total → unbounded knapsack, `min` objective. Greedy largest-coin-first is **wrong** — have the counterexample ready: `coins = [1,3,4], amount = 6` → greedy `4+1+1 = 3`, optimum `3+3 = 2`. Because the objective is `min`, **loop order does not matter here** (min is order-agnostic); only the counting variants care.

**Plan (say aloud before coding):**
- `dp[t] = fewest coins summing to exactly t`, `dp[0] = 0`, everything else "unreachable".
- Transition: `dp[t] = 1 + min over c ≤ t of dp[t-c]`.
- **The sentinel trap:** do **not** initialize with `INT_MAX`, because `dp[t-c] + 1` then overflows signed `int` → UB, and the overflowed negative wins the `min` and you return garbage. Use `INF = amount + 1` (no real answer can exceed `amount` coins, since the smallest coin is ≥ 1), or keep `INT_MAX` and guard with `if (dp[t-c] != INT_MAX)`. The `amount+1` sentinel is cleaner: it makes the arithmetic unconditionally safe.
- Complexity: time `O(amount · #coins)`, space `O(amount)`.

**Edge cases to state:**
- `amount == 0` → `0` (not `-1`) — `dp[0] = 0` handles it, and `dp[0] = 0 < INF` so the final check passes.
- Unreachable total → `-1`: `coins = [2], amount = 3`.
- A coin larger than `amount` → skipped by `c <= t`.
- Duplicate coins in the input → harmless, just redundant work.
- `amount ≤ 1e4`, `coins[i] ≤ 2³¹−1` → `c <= t` must be compared without adding; never compute `t - c` before the guard.
- Single coin `[1]` → answer `amount`; that is the case that proves `amount+1` is a valid sentinel (never achievable).

**C++ reference:**
```cpp
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // Sentinel = amount + 1: the smallest coin is >= 1, so no real answer can
        // need more than `amount` coins. This keeps dp[t-c] + 1 overflow-free,
        // unlike INT_MAX which would wrap to negative and win the min().
        const int INF = amount + 1;

        vector<int> dp(amount + 1, INF);   // dp[t] = fewest coins summing to exactly t
        dp[0] = 0;

        // Objective is min(), which is order-independent -> either loop nesting works.
        for (int t = 1; t <= amount; ++t)
            for (int c : coins)
                if (c <= t && dp[t - c] + 1 < dp[t])   // guard BEFORE computing t - c
                    dp[t] = dp[t - c] + 1;

        return dp[amount] >= INF ? -1 : dp[amount];
    }
};
```

**Dry run:** `coins = [1,2,5]`, `amount = 11`

| t | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| dp | 1 | 1 | 2 | 2 | 1 | 2 | 2 | 3 | 3 | 2 | **3** |

`dp[11] = min(dp[10], dp[9], dp[6]) + 1 = min(2,3,2)+1 = 3` = `5+5+1`. ✔
Second run `coins = [2], amount = 3`: `INF = 4`; `dp[2] = 1`; `dp[3]` → `c=2`, `dp[1] = 4 = INF`, `4+1 = 5 < 4`? no → `dp[3]` stays `4 ≥ INF` → `-1`. ✔ (With an `INT_MAX` sentinel, `INT_MAX + 1` wraps to `INT_MIN`, `dp[3]` becomes `INT_MIN`, and you return a negative number that is not `-1`.)

**Unlocks:**
- **3592 Inverse Coin Change** — sweep `t = 1..n` running the 518 counting DP with the denominations discovered so far. If your computed count equals the given `numWays[t]`, move on; if it is exactly one short, then `t` itself must be a denomination — add it, run its single coins-outer relaxation pass over `t..n`, and continue; any other mismatch (computed above the target, or short by ≥ 2) means the input is inconsistent → return `{}`.

---

## LC 518 — Coin Change II

### 45-min SIM
Full interview run. The clarifying question that earns the round: *"Is `{1,2}` the same answer as `{2,1}`?"* State the loop-order consequence before you write a line. Time-box: 5 min clarify + examples, 5 min approach & complexity, 12 min code, 8 min dry run (use `amount = 3`, `coins = {1,2}` — the smallest input where combinations ≠ permutations), rest for the edge sweep and the 377 contrast.

**Recognize (target <2 min):**
Unlimited copies + **count the distinct combinations** hitting an exact total → unbounded counting knapsack, **coins outer**. This is the canonical "loop order is the answer" problem.

**Plan (say aloud before coding):**
- `dp[t] = number of coin multisets summing to exactly t`, `dp[0] = 1` (the empty multiset — this is the base case that makes the whole thing work, not a hack).
- Coins outer, target ascending: `for c : coins → for t = c..amount → dp[t] += dp[t-c]`.
- Ascending inner = coin `c` reusable (unbounded). Coins outer = each multiset counted once (see the trace above).
- Volunteer the contrast unprompted: swapping the loops gives 377's ordered count.
- Complexity: time `O(amount · #coins)`, space `O(amount)`.

**Edge cases to state:**
- `amount == 0` → `1` (take nothing). Interviewers probe this — `dp[0] = 1` is deliberate.
- Empty `coins` with `amount > 0` → `0`.
- Coin > amount → inner loop never runs.
- Unreachable amount (`coins = [2], amount = 3`) → `0`, and this variant returns `0` rather than `-1` — different contract from 322.
- Overflow: LC guarantees the answer fits in a signed 32-bit int, but the safe habit is `unsigned long long` (or `long long`) accumulators and a cast at the end; in the sibling problem 377 the *intermediates* genuinely can exceed `INT_MAX`.
- Duplicate denominations in the input would double-count — dedupe if the problem does not promise distinctness (518 does).

**C++ reference:**
```cpp
class Solution {
public:
    int change(int amount, vector<int>& coins) {
        // dp[t] = number of distinct MULTISETS of coins summing to exactly t
        vector<unsigned long long> dp(amount + 1, 0);
        dp[0] = 1;                       // exactly one way to make 0: the empty multiset

        for (int c : coins)              // COINS OUTER  -> combinations, {1,2} == {2,1}
            for (int t = c; t <= amount; ++t)
                dp[t] += dp[t - c];      // ASCENDING inner -> coin c is reusable (unbounded)

        return (int)dp[amount];          // LC guarantees the answer fits in int32
    }
};
```

**Dry run:** `coins = [1,2,5]`, `amount = 5`

| after pass | dp[0] | dp[1] | dp[2] | dp[3] | dp[4] | dp[5] |
|---|---|---|---|---|---|---|
| init | 1 | 0 | 0 | 0 | 0 | 0 |
| `c = 1` | 1 | 1 | 1 | 1 | 1 | 1 |
| `c = 2` | 1 | 1 | 2 | 2 | 3 | 3 |
| `c = 5` | 1 | 1 | 2 | 2 | 3 | **4** |

→ `4`: `{5}`, `{2,2,1}`, `{2,1,1,1}`, `{1,1,1,1,1}`. ✔ (And the `{1,2}`/`amount=3` trace at the top of this file is the one to recite for the loop-order argument.)

**Unlocks:**
- **377 Combination Sum IV** — literally the same body with the loops swapped; see below.

---

## LC 416 — Partition Equal Subset Sum

**Recognize (target <2 min):**
Split into two groups of equal sum → does a subset hit `total/2`? That is **subset-sum**, i.e. 0/1 knapsack with a boolean objective. Any problem asking to *balance* two piles is this in disguise (1049), and any problem assigning `+`/`−` signs is this after one algebraic step (494).

**Plan (say aloud before coding):**
- `total = sum(nums)`. **Odd total → return false immediately** — parity early exit, one line, and it also protects the later `total/2`.
- `target = total/2`. `dp[t] = true` iff some subset sums to exactly `t`; `dp[0] = true`.
- Recurrence (0/1): `dp[t] = dp[t] || dp[t - x]` for each item `x` — "either I already hit `t` without `x`, or I hit `t-x` without `x` and add `x`".
- **Inner loop must run DOWNWARD** (`t = target … x`). Ascending would let `dp[t-x]` already include `x` from this same pass, turning it into unbounded knapsack (item reused) — the single most common bug in this problem.
- Complexity: time `O(n · target)` = 200 × 10000 = 2e6, space `O(target)` bits/bytes. The `bitset` version is the same asymptotics divided by 64 in practice.
- Offer the bitset speedup after the clean version: `dp |= dp << x` performs all shifts from the pre-update snapshot in one expression, which *is* the 0/1 semantics — no loop direction to get wrong.

**Edge cases to state:**
- Odd total → `false` (`[1,2,3,5]`, total 11).
- `n == 1` → `false`: a single value `≥ 1` has odd-or-unreachable half, so the early exit or `dp[target]` catches it.
- All same value, even count (`[2,2,2,2]`) → `true`; odd count (`[2,2,2]`) → total 6, target 3, unreachable → `false`.
- **The reuse detector — run this one mentally every time:** `[1,3]`. Total 4, target 2. Correct answer `false` (subset sums are only 1, 3, 4). A buggy *ascending* inner loop reuses the `1` (`1+1 = 2`) and returns `true`. If your code says `true` on `[1,3]`, your loop direction is wrong.
- Constraints give `nums[i] ≥ 1`, so all-zero input cannot occur; if zeros were allowed, `target = 0` would return `true` via `dp[0]` — clarify whether an empty half counts as a valid partition.
- Bounds: `n ≤ 200`, `nums[i] ≤ 100` → `total ≤ 20000`, so `bitset<20001>` is exactly sized. No overflow anywhere.

**C++ reference:**
```cpp
class Solution {
public:
    // ---------- Clean version: O(n * target) 0/1 subset-sum ----------
    bool canPartition(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (total % 2 != 0) return false;          // odd total -> early exit
        int target = total / 2;

        vector<char> dp(target + 1, false);        // dp[t] = some subset sums to exactly t
        dp[0] = true;

        for (int x : nums)
            for (int t = target; t >= x; --t)      // DOWNWARD: each item used at most once
                dp[t] = dp[t] || dp[t - x];        // (ascending here = unbounded knapsack bug)

        return dp[target];
    }

    // ---------- Bitset version: same DP, 64 sums per machine word ----------
    bool canPartitionFast(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (total % 2 != 0) return false;

        // n <= 200, nums[i] <= 100  =>  total <= 20000  =>  indices 0..20000
        bitset<20001> dp;
        dp[0] = 1;
        for (int x : nums)
            dp |= dp << x;    // all shifts read the PRE-update snapshot -> exact 0/1 semantics,
                              // so there is no loop direction to get wrong here
        return dp[total / 2];
    }
};
```

**Dry run:** `nums = [1,5,11,5]`, total `22` (even), target `11`

| item | reachable sums after (`dp` true at) |
|---|---|
| init | `{0}` |
| `1` | `{0,1}` |
| `5` | `{0,1,5,6}` |
| `11` | `{0,1,5,6,11,12,16,17}` → `dp[11]` already true |
| `5` | `{0,1,5,6,10,11,…}` |

→ `true` (`{11}` vs `{1,5,5}`). ✔
Second run `[1,2,3,5]`: total `11`, odd → `false` before any DP work. ✔

**Unlocks — the two reductions you must be able to derive on the spot:**

- **494 Target Sum → subset-sum with target `(total + S) / 2`.** Let `P` = the set given `+` signs and `N` the set given `−`. Then `sum(P) + sum(N) = total` and `sum(P) − sum(N) = S`. Add them: `2·sum(P) = total + S`, so **`sum(P) = (total + S) / 2`**. Two feasibility checks fall straight out of that: `(total + S)` must be **even** (parity), and `|S| ≤ total` (otherwise `sum(P)` is negative or exceeds `total`). Then *count* subsets hitting `P` — same 0/1 loop, `+=` instead of `||`:
  ```cpp
  int findTargetSumWays(vector<int>& nums, int target) {
      int total = accumulate(nums.begin(), nums.end(), 0);
      if (abs(target) > total) return 0;            // unreachable even with all '+' or all '-'
      if ((total + target) % 2 != 0) return 0;      // parity: sum(P) must be an integer
      int P = (total + target) / 2;                 // >= 0 given |target| <= total

      vector<int> dp(P + 1, 0);
      dp[0] = 1;                                    // one way to make 0: pick nothing
      for (int x : nums)
          for (int t = P; t >= x; --t)              // 0/1 -> DOWNWARD
              dp[t] += dp[t - x];
      return dp[P];
  }
  ```
  Zeros in `nums` need no special handling — each `0` doubles every count automatically (`dp[t] += dp[t-0]`)… careful: with `x = 0` the downward loop does `dp[t] += dp[t]`, which is exactly the intended doubling (a `0` can take either sign). State that; it is the follow-up question.
- **1049 Last Stone Weight II — the same problem in disguise.** Smashing stones is just assigning `+`/`−` signs, so the residue is `|sum(P) − sum(N)| = total − 2·sum(P)`. Minimize it by **maximizing** `sum(P)` subject to `sum(P) ≤ total/2` → reachability DP up to `total/2`, then walk down from `half` and return `total - 2*t` at the first reachable `t`. Identical loop, different read-out.
- **2035 Partition Array Into Two Arrays to Minimize Sum Difference (meet-in-the-middle, brief)** — here you must take **exactly `n` of `2n`** elements (`n ≤ 15`), so plain subset-sum is not enough:
  ```cpp
  // minimize |sumPicked - (total - sumPicked)| = |2*sumPicked - total|
  // split into halves L, R of size n
  // for each half: enumerate all 2^n subsets, bucket by popcount
  //     Lb[k] = subset sums using exactly k of L      (sorted)
  //     Rb[k] = subset sums using exactly k of R      (sorted)
  // for k = 0..n:                                    // k from L, n-k from R
  //     for each s in Lb[k]:
  //         want = total/2 - s                       // aim sumPicked at total/2
  //         it = lower_bound(Rb[n-k], want)
  //         check it and prev(it)                    // nearest below and above
  //         ans = min(ans, |2*(s + r) - total|)
  // Time O(2^n * n * log 2^n) ~ 15 * 32768 * 15, trivially fast.
  ```

---

## LC 377 — Combination Sum IV

**Recognize (target <2 min):**
The title lies: it counts **ordered sequences**, not combinations (`[1,2]` and `[2,1]` are two answers). Unlimited reuse + order matters → **target outer**. This is 518 with the loops swapped, and saying that sentence *is* the recognition.

**Plan (say aloud before coding):**
- `dp[t] = number of ordered sequences summing to exactly t`, `dp[0] = 1`.
- `for t = 1..target → for x : nums → if (x ≤ t) dp[t] += dp[t-x]` — you are choosing the **last** element `x`, so each ordering is generated exactly once.
- **Overflow trap:** the final answer is guaranteed to fit in a signed 32-bit int, but the *intermediate* `dp` values can blow far past `INT_MAX`. The concrete LeetCode case is `nums = [3,33,333,3333], target = 10000` → answer `0`, while intermediate counts peak astronomically around `t ≈ 4600`. With `int` that is signed overflow (undefined behaviour, and in practice a wrong or negative answer); with `unsigned int` the wraparound is **defined** and the wrapped intermediates cancel back to the correct final value. Use `unsigned int` (or `unsigned long long`), never plain `int`.
- Complexity: time `O(target · n)`, space `O(target)`.
- Follow-up they will ask: *"what if negatives were allowed?"* → infinitely many sequences (any `+x, −x` pair can be inserted forever); you would need a cap on sequence length, turning it into a 2-D DP over `(target, length)`.

**Edge cases to state:**
- `target == 0` → `1` (empty sequence). Consistent with 518's `dp[0]`.
- `nums` all greater than `target` → `0`.
- `nums = [1]` → `1` for any target (one sequence).
- `nums = [1,2], target = 3` → `3` (the divergence case from the trace: 518 says 2).
- `nums = [3,33,333,3333], target = 10000` → `0`, and it is the case that punishes a signed accumulator.
- Elements are distinct and positive per constraints; duplicates would double-count.
- `target ≤ 1000`, `nums[i] ≤ 1000` — small, so no memoized-recursion depth worries either way.

**C++ reference:**
```cpp
class Solution {
public:
    int combinationSum4(vector<int>& nums, int target) {
        // dp[t] = number of ORDERED sequences of nums summing to exactly t.
        // unsigned: LC guarantees the FINAL answer fits int32, but intermediates
        // can exceed INT_MAX -- signed overflow there is UB, unsigned wrap is not.
        vector<unsigned int> dp(target + 1, 0);
        dp[0] = 1;                          // the empty sequence

        for (int t = 1; t <= target; ++t)   // TARGET OUTER -> permutations (order matters)
            for (int x : nums)              // choose the LAST element of the sequence
                if (x <= t) dp[t] += dp[t - x];

        return (int)dp[target];
    }
};
```

**Dry run:** `nums = [1,2,3]`, `target = 4`

| t | contributions | dp[t] |
|---|---|---|
| 0 | base | 1 |
| 1 | `dp[0]` | 1 |
| 2 | `dp[1] + dp[0]` | 2 |
| 3 | `dp[2] + dp[1] + dp[0]` = 2+1+1 | 4 |
| 4 | `dp[3] + dp[2] + dp[1]` = 4+2+1 | **7** |

→ `7`: `(1,1,1,1) (1,1,2) (1,2,1) (2,1,1) (2,2) (1,3) (3,1)`. ✔ Note 518 on the same input would report `4` — recite which loop nesting produced which.

**Unlocks:**
- **2400 Number of Ways to Reach a Position After Exactly k Steps (and its family)** — ordered ±1 steps with a fixed budget is the target-outer shape with a second dimension (`dp[step][pos]`); the closed form is `C(k, (k+d)/2)` where `d = |endPos - startPos|`, with the same two guards you used for 494: **parity** (`(k - d)` must be even) and **range** (`d > k` → `0`). Whenever a counting problem fixes the number of picks, expect a binomial or an extra DP dimension.

---

## LC 983 — Minimum Cost For Tickets

**Recognize (target <2 min):**
Passes of length 1 / 7 / 30 covering a sparse set of travel days → knapsack **on the time axis**: the "weight" of an item is *how many days it covers*, and the DP index is the calendar day, not an item index. Greedy ("buy the pass with the best cost-per-covered-day") is wrong — mention it and move on.

**Plan (say aloud before coding):**
- `dp[d] = min cost to cover every travel day ≤ d`, for `d = 0 … days.back()`. `dp[0] = 0`.
- **Skip pruning:** if `d` is not a travel day, `dp[d] = dp[d-1]` — you never buy a pass on a non-travel day, because delaying a purchase is never worse. This is the line that makes the whole DP work and it is one `continue`.
- If `d` is a travel day, you must be covered by a pass that *started* at `d-0`, `d-6`, or `d-29` at the latest, so: `dp[d] = min(dp[d-1] + costs[0], dp[d-7] + costs[1], dp[d-30] + costs[2])` — with the index clamped by `max(0, d - k)` since a pass may start before day 1.
- Bound the loop at `days.back()`, **not** at 365 — you never need to cover days after the last travel day.
- Complexity: time `O(lastDay)`, space `O(lastDay)`. The index-space variant below is `O(n log n)` in the number of travel days, independent of the calendar horizon — that is the answer to *"what if travel days spanned 10 years?"*.

**Edge cases to state:**
- Single travel day → `min(costs[0], costs[1], costs[2])`; a 30-day pass can be the cheapest, so never assume `costs` is sorted ascending (it is *not* guaranteed monotone — a cheap 7-day pass can beat a 1-day pass).
- `d - 7` or `d - 30` going negative → clamp with `max(0, …)`; forgetting this is an out-of-bounds read, not a wrong answer.
- Travel days are strictly increasing and within `[1,365]` per constraints — no dedupe needed, and `days[0] ≥ 1` so `dp[d-1]` is always valid for `d ≥ 1`.
- Large gaps between travel days (e.g. `[1, 365]`) → the free-skip branch carries the value across; two 1-day passes win.
- A 30-day pass covering *all* travel days → the DP finds it via the clamped `dp[0] + costs[2]`.
- Costs are positive, so no negative-cost cycles to worry about.

**C++ reference:**
```cpp
class Solution {
public:
    int mincostTickets(vector<int>& days, vector<int>& costs) {
        int last = days.back();                  // never plan past the final travel day

        vector<char> travel(last + 1, false);
        for (int d : days) travel[d] = true;

        vector<int> dp(last + 1, 0);             // dp[d] = min cost covering all travel days <= d
        for (int d = 1; d <= last; ++d) {
            if (!travel[d]) {                    // SKIP PRUNING: no travel today ->
                dp[d] = dp[d - 1];               // buying is never better than waiting
                continue;
            }
            // A pass covering day d must have started at d, d-6, or d-29 at the latest.
            dp[d] = min({ dp[d - 1]            + costs[0],     // 1-day
                          dp[max(0, d - 7)]    + costs[1],     // 7-day
                          dp[max(0, d - 30)]   + costs[2] });  // 30-day
        }
        return dp[last];
    }

    // ---------- Variant: index space, O(n log n), ignores the calendar horizon ----------
    int mincostTicketsIndexed(vector<int>& days, vector<int>& costs) {
        int n = days.size();
        const int span[3] = {1, 7, 30};
        vector<int> dp(n + 1, INT_MAX);
        dp[0] = 0;                               // dp[i] = min cost covering the first i travel days

        for (int i = 0; i < n; ++i) {
            if (dp[i] == INT_MAX) continue;      // never add to the sentinel
            for (int k = 0; k < 3; ++k) {
                // a pass bought on days[i] covers [days[i], days[i] + span[k] - 1];
                // jump STRAIGHT to the first travel day it does not cover
                int j = lower_bound(days.begin(), days.end(), days[i] + span[k]) - days.begin();
                dp[j] = min(dp[j], dp[i] + costs[k]);   // j > i always, so dp[i] is final
            }
        }
        return dp[n];
    }
};
```

**Dry run:** `days = [1,4,6,7,8,20]`, `costs = [2,7,15]`

| d | travel? | computation | dp[d] |
|---|---|---|---|
| 1 | ✔ | min(0+2, 0+7, 0+15) | 2 |
| 2–3 | ✘ | carry | 2 |
| 4 | ✔ | min(dp[3]+2 = 4, dp[0]+7 = 7, 15) | 4 |
| 5 | ✘ | carry | 4 |
| 6 | ✔ | min(dp[5]+2 = 6, dp[0]+7 = 7, 15) | 6 |
| 7 | ✔ | min(dp[6]+2 = 8, **dp[0]+7 = 7**, 15) | 7 |
| 8 | ✔ | min(dp[7]+2 = 9, dp[1]+7 = 9, 15) | 9 |
| 9–19 | ✘ | carry | 9 |
| 20 | ✔ | min(dp[19]+2 = **11**, dp[13]+7 = 16, dp[0]+15 = 15) | **11** |

→ `11`. The purchase plan behind it: 1-day pass on day 1 (`$2`) + 7-day pass covering days 2–8, which sweeps up travel days 4, 6, 7, 8 (`$7`) + 1-day pass on day 20 (`$2`). In the table that is `dp[1] = 2`, then `dp[8] = dp[1] + costs[1] = 9`, carried across the empty days 9–19, then `dp[20] = dp[19] + costs[0] = 11`. ✔ Day 7's row is the one to notice — the 7-day pass (`dp[0] + 7 = 7`) beats stacking 1-day passes (`dp[6] + 2 = 8`) there, and that saving propagates forward through the free-skip days.

**Unlocks:**
- **2140-link** — same "pay now, then jump forward past what you consumed" shape; 983 jumps by a pass length, 2140 by `brainpower`. Both are knapsack where the item's weight is a *forward skip distance*, and both are cleanest written as "from state `i`, choose an item, land on state `j > i`".

---

## 60-second recap

```text
+--------------------------------------------------------------------------+
| KNAPSACK FAMILY — Day 17                                                 |
|                                                                          |
| LOOP ORDER (the whole day):                                              |
|   coins OUTER  + t ascending   -> unbounded, COMBINATIONS   518          |
|   coins OUTER  + t DESCENDING  -> 0/1,       COMBINATIONS   416 494 1049 |
|   target OUTER + inner coins   -> PERMUTATIONS (ordered)    377          |
|   min-objective (322) is order-free; only COUNTING cares                 |
|   proof point: coins{1,2} amount 3 -> 518 = 2, 377 = 3; the split is     |
|   the single read dp[3] += dp[1] with x = 2                              |
|                                                                          |
| 322  dp[t] = 1 + min dp[t-c]; sentinel = amount+1, NOT INT_MAX (+1 UB)   |
|      amount 0 -> 0, unreachable -> -1                                    |
| 518  dp[0] = 1; for c: for t=c..A: dp[t] += dp[t-c]                      |
| 416  odd total -> false FIRST; dp[t] |= dp[t-x] with t DESCENDING;       |
|      bitset<20001> dp; dp |= dp << x;   (n<=200, v<=100 -> total<=20000) |
|      494: sum(P) = (total + S)/2, need (total+S) even AND |S| <= total   |
|      1049: minimize total - 2*bestReachable(<= total/2)  (same DP)       |
| 377  dp[t] += dp[t-x] with t OUTER; use unsigned (intermediates > INT_MAX)|
| 983  dp[d] over CALENDAR days; non-travel day -> dp[d] = dp[d-1] (skip); |
|      else min over dp[max(0,d-{1,7,30})] + costs[]; loop to days.back()  |
|                                                                          |
| ASK FIRST: "is {1,2} the same as {2,1}?" Then name your loop order.      |
+--------------------------------------------------------------------------+
```
