# Toolkit 01 — Linear DP (one sequence, left to right)

> Covers: recurrence basics, robber family, Kadane family, jump family, run-state DPs,
> suffix decision DPs, stock state machines, and the deque optimization.
> The single most reused mental move: **"dp[i] = best answer for prefix ending (or starting) at i."**

Two flavors — always know which one you're writing:
- **dp[i] = answer for prefix i** (answer at dp[n])
- **dp[i] = best ending AT i** (answer = max over all i) ← Kadane, LIS, runs

---

## 1. Recurrence basics — climb stairs and friends

```java
import java.util.*;

// LC 70 Climbing Stairs / 509 Fib / 1137 Tribonacci / 746 Min Cost / 2466 Good Strings.
// dp[i] = ways to reach step i = dp[i-1] + dp[i-2]. O(1) space: keep two variables.
static int climbStairs(int n) {
    int prev2 = 1, prev1 = 1;              // dp[0] = dp[1] = 1
    for (int i = 2; i <= n; i++) {
        int cur = prev1 + prev2;           // the recurrence
        prev2 = prev1;                     // slide the window
        prev1 = cur;
    }
    return prev1;
}

// LC 746 Min Cost Climbing: dp[i] = cost[i] + min(dp[i-1], dp[i-2]); answer min(dp[n-1], dp[n-2]).
// LC 91 Decode Ways: dp[i] = (s[i-1] valid alone ? dp[i-1] : 0)
//                          + (s[i-2..i-1] in 10..26 ? dp[i-2] : 0)   — '0' handling is the trap.
// LC 2466: steps of size `zero` and `one`, count lengths in [low, high]: same recurrence,
//          accumulate dp[i] for i in range. Mod arithmetic.
```

---

## 2. Robber family — adjacent exclusion

```java
// LC 198 House Robber: dp[i] = max(dp[i-1] /*skip*/, dp[i-2] + a[i] /*take*/).
static int rob(int[] nums) {
    int skip = 0, take = 0;                 // best up to prev if we (skipped / took) it
    for (int x : nums) {
        int newTake = skip + x;             // can take x only if prev was skipped
        skip = Math.max(skip, take);        // skipping x: best of either prev state
        take = newTake;
    }
    return Math.max(skip, take);
}

// LC 213 Robber II (CIRCULAR): house 0 and house n-1 are adjacent.
// Trick: answer = max( rob(houses[0..n-2]), rob(houses[1..n-1]) ) — exclude one end each run.
// Guard: n == 1 → nums[0].

// LC 740 Delete and Earn / 3186 Spell Casting: taking value v deletes v-1 and v+1
//   → group points by value, then it's ROBBER over the sorted distinct values:
//   adjacent means "differ by exactly 1" (3186: by 1 or 2 → look back until gap > 2).
static int deleteAndEarn(int[] nums) {
    TreeMap<Integer, Long> pts = new TreeMap<>();   // value -> total points (sorted!)
    for (int x : nums) pts.merge(x, (long) x, Long::sum);
    long skip = 0, take = 0; int prevVal = Integer.MIN_VALUE;
    for (Map.Entry<Integer, Long> e : pts.entrySet()) {
        int v = e.getKey(); long p = e.getValue();
        if (prevVal == v - 1) {             // adjacent value: real robber constraint
            long newTake = skip + p;
            skip = Math.max(skip, take);
            take = newTake;
        } else {                            // gap: both prev states usable freely
            long best = Math.max(skip, take);
            skip = best;
            take = best + p;
        }
        prevVal = v;
    }
    return (int) Math.max(skip, take);
}
// 2597 Beautiful Subsets: group values by residue mod k; each chain (arith. step k) is a
//   robber-COUNT (ways), multiply chains, subtract 1 for empty set.
// 2320 Place Houses: ways on one street = fib-style; answer = ways^2 (two independent sides).
// 3562-style budget variants: robber + extra dimension.
```

---

## 3. Kadane family — best contiguous subarray

```java
// LC 53 Maximum Subarray. cur = best sum of a subarray ENDING at i.
// The single decision: extend the previous run, or start fresh at a[i].
static int maxSubArray(int[] nums) {
    int best = nums[0], cur = nums[0];      // init with FIRST ELEMENT, not 0 —
    for (int i = 1; i < nums.length; i++) {   // handles all-negative arrays
        cur = Math.max(nums[i], cur + nums[i]);  // start fresh vs extend
        best = Math.max(best, cur);         // answer can end anywhere
    }
    return best;
}

// LC 152 Max PRODUCT Subarray: negatives flip sign → track BOTH max and min ending here.
static int maxProduct(int[] nums) {
    long best = nums[0], hi = nums[0], lo = nums[0];
    for (int i = 1; i < nums.length; i++) {
        long x = nums[i];
        if (x < 0) { long t = hi; hi = lo; lo = t; }   // multiplying by negative swaps roles
        hi = Math.max(x, hi * x);           // extend or restart, tracked at both extremes
        lo = Math.min(x, lo * x);
        best = Math.max(best, hi);
    }
    return (int) best;
}

// LC 918 Circular Kadane: answer = max(normal kadane, total - MIN subarray)
//   TRAP: if ALL numbers are negative, total - min = 0 (empty wrap) — return plain kadane.
// LC 1749 Max Absolute Sum: max(maxKadane, -minKadane) — or prefix max-min spread.
// LC 1186 One Deletion: two-state kadane — dp0 = best ending here no deletion,
//   dp1 = best ending here with one deletion: dp1 = max(dp0prev /*delete a[i]*/, dp1prev + a[i]).
// LC 3410: same skeleton, "delete all occurrences of one value x" — kadane treating x as
//   removable (advanced: segment tree per candidate; the 2-state idea still frames it).
// LC 978 Turbulent: two states (last step was up / down), extend or restart.
// LC 1191 K-Concatenation: kadane(one copy), prefix+suffix best, add (k-2)*total if total>0. Mod!
// LC 1911 Alternating Subsequence Sum: two states (next pick adds / subtracts) — subsequence
//   version of the same alternation idea.
// LC 3434 Max Frequency After Op: for each value v, kadane over (+1 if a[i]==v, -1 if a[i]==k)
//   → best gain; answer = count(k) + best. Contribution reframing!
// LC 2708-style / 1road: same 2-state trick everywhere.
```

---

## 4. Jump family — reach the end

```java
// LC 55 Jump Game — GREEDY beats DP: track the farthest reachable index.
static boolean canJump(int[] nums) {
    int reach = 0;
    for (int i = 0; i < nums.length; i++) {
        if (i > reach) return false;        // gap: i itself unreachable
        reach = Math.max(reach, i + nums[i]);
    }
    return true;
}

// LC 45 Jump Game II — layered greedy (implicit BFS): O(n).
static int jump(int[] nums) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i + 1 < nums.length; i++) {
        farthest = Math.max(farthest, i + nums[i]);
        if (i == curEnd) {                  // consumed the current BFS layer
            jumps++;
            curEnd = farthest;              // next layer boundary
        }
    }
    return jumps;
}
// WHY greedy is safe here but DP elsewhere: jumps are interchangeable — reaching farther
// never hurts. When VALUES differ per landing cell (score), greedy dies → DP + deque (§8).

// LC 1871 Jump Game VII: reachability with window [i-maxJ, i-minJ] → prefix count of
//   reachable in window (O(n)).
// LC 1340 Jump Game V: dp with monotonic order (process indices by height) — jump only to
//   strictly lower → DAG, memoized DFS like Longest Increasing Path.
// LC 403 Frog Jump: state (stone, lastJump) → hash set / dp[i] = set of jump sizes.
// LC 975 Odd-Even Jump: from the END; sorted-map (TreeMap) next-greater/next-smaller + two dp arrays
//   (canReachOnOdd[i], canReachOnEven[i]).
```

---

## 5. Run-state DPs — small mode switch per element

The state is (position, tiny mode). Modes: "streak so far", "used my one deletion",
"currently ascending", phase of a pattern.

```java
// LC 926 Flip String Monotone Increasing — dp over "what prefix looks like":
// keepZeros = cost if everything so far is 0s; oneBlock = cost if we've switched to 1s.
static int minFlipsMonoIncr(String s) {
    int flipsToAllZeroSoFar = 0;            // flips making prefix all 0s... we track inverse:
    int ones = 0, ans = 0;                  // classic form: ones seen; ans = min flips
    for (char c : s.toCharArray()) {
        if (c == '1') ones++;               // keeping it as the 1-block: free
        else ans = Math.min(ans + 1,        // flip this 0 → 1 (stay in 1-block)
                            ones);          // or flip ALL previous 1s → 0
    }
    return ans;
}
// Identical skeleton: 1653 Min Deletions to Balance ("delete instead of flip").

// LC 3640 Trionic Array II — phases: up1 → down → up2. dp[phase] = best sum ending here
// in that phase; transitions allowed only forward through phases with strict compare.
// LC 2100 Good Days to Rob Bank: nonIncreasingRun[i] and nonDecreasingRun[i] prefix arrays,
//   day i good iff both runs ≥ time.
// LC 2110 Smooth Descent: run length r ending at i (a[i-1]-a[i]==1) → add r (counts all
//   periods ending here). Same "runs contribute length" idea: 413 Arithmetic Slices,
//   1027-adjacent variants, 3251-style monotonic pair counting.
// LC 845 Longest Mountain: up[i], down[i] runs; peak combines. 1671 Min Removals for
//   Mountain: LIS ending + LDS starting per index (see 04 §1).
// LC 2771 Non-decreasing From Two Arrays: dp1/dp2 = longest ending at i using a1[i]/a2[i];
//   4 comparisons. 3738: run DP with "one replacement" state — same 2-state trick as 1186.
```

---

## 6. Suffix decision DP — "take it and jump, or skip"

```java
// LC 2140 Solving Questions With Brainpower.
// dp[i] = max points from questions i..n-1.
// Decision at i: solve it (earn, skip `brainpower` questions) or pass.
static long mostPoints(int[][] q) {
    int n = q.length;
    long[] dp = new long[n + 1];                   // dp[n] = 0 (no questions left)
    for (int i = n - 1; i >= 0; i--) {             // RIGHT to LEFT — dp[i] needs later values
        int jump = Math.min(n, i + q[i][1] + 1);   // clamp the landing index!
        dp[i] = Math.max(dp[i + 1],                // skip question i
                         (long) q[i][0] + dp[jump]); // solve: points + resume after cooldown
    }
    return dp[0];
}
// Same shape: 983 Min Cost Tickets (buy 1/7/30-day pass, jump past coverage),
//   1235 Job Scheduling (next non-overlapping via binary search — toolkit 05 §4),
//   2054 / 1751 (same + k events), 3147 dungeon energy (suffix sums step k),
//   2327 Secret (dp over days with delay/forget window sums — see toolkit 06 §3).
```

---

## 7. Stock state machines — the definitive table

Model every stock problem as states {holding, not holding (+ extras)} with transitions.
All six problems are ONE template with different knobs.

```java
// LC 121 (1 transaction): track min price so far; best = max(best, p - minP). O(1).
// LC 122 (unlimited): sum of all positive deltas (greedy) — or the 2-state DP below.
// LC 714 (fee): 2 states.
static int maxProfitFee(int[] prices, int fee) {
    // hold  = best profit while HOLDING a share
    // free  = best profit while NOT holding
    int hold = -prices[0], free = 0;
    for (int i = 1; i < prices.length; i++) {
        int newHold = Math.max(hold, free - prices[i]);       // keep holding / buy today
        int newFree = Math.max(free, hold + prices[i] - fee); // keep free / sell today (pay fee)
        hold = newHold; free = newFree;
    }
    return free;                              // must end without stock
}

// LC 309 (cooldown): 3 states — hold, justSold (cooling), free.
//   hold = max(hold, free - p);  justSold = hold + p;  free = max(free, justSoldPrev).
//   Use PREVIOUS iteration's values (order/temp variables matter!).

// LC 123 (≤2) / 188 (≤k transactions): add a transaction-count dimension.
static int maxProfitK(int k, int[] prices) {
    int n = prices.length;
    if (n == 0) return 0;
    if (k >= n / 2) {                         // unlimited effectively — sum positive deltas
        int p = 0;
        for (int i = 1; i < n; i++) p += Math.max(0, prices[i] - prices[i-1]);
        return p;
    }
    // buy[j] = best while holding, j transactions STARTED; sell[j] = best after j sold.
    int[] buy = new int[k + 1], sell = new int[k + 1];
    Arrays.fill(buy, Integer.MIN_VALUE / 2);
    for (int p : prices)
        for (int j = 1; j <= k; j++) {
            buy[j]  = Math.max(buy[j],  sell[j-1] - p);   // start j-th transaction
            sell[j] = Math.max(sell[j], buy[j] + p);      // close it today
        }
    return sell[k];
}
// LC 3573 Stock V: three states {flat, long, short}, ≤ k transactions:
//   same dimensioning; short sells first then buys back — symmetric transition. long needed.
```

---

## 8. The deque optimization — window-max transition in O(1)

When `dp[i] = a[i] + max(dp[i-k..i-1])`, the inner max over a sliding window is a
monotonic-deque query. O(n·k) → O(n).

```java
// LC 1696 Jump Game VI (also 1425 with the "may restart" twist).
static int maxResult(int[] nums, int k) {
    int n = nums.length;
    long[] dp = new long[n];
    ArrayDeque<Integer> dq = new ArrayDeque<>();   // indices; dp values DECREASING front→back
    dp[0] = nums[0];
    dq.addLast(0);
    for (int i = 1; i < n; i++) {
        while (!dq.isEmpty() && dq.peekFirst() < i - k) dq.pollFirst();   // expire old indices
        dp[i] = dp[dq.peekFirst()] + nums[i];     // best reachable predecessor
        while (!dq.isEmpty() && dp[dq.peekLast()] <= dp[i]) dq.pollLast();// keep deque decreasing
        dq.addLast(i);
    }
    return (int) dp[n - 1];
}
// LC 1425 Constrained Subsequence Sum: dp[i] = nums[i] + max(0, windowMax) —
//   the max(0, ·) lets a new subsequence start; answer = max over all dp[i].
// General rule: ANY dp with "best of last k" transition takes this. (More optimizations
//   catalogued in toolkit 07 §5.)
```

---

## Recall table

| Signal | Template |
|---|---|
| ways/min-cost to reach step n | §1 recurrence |
| no two adjacent | §2 robber (circular → two runs; values → group first) |
| best contiguous subarray | §3 Kadane (product → track min too) |
| can/min jumps to end | §4 greedy layers |
| runs/streaks with a mode | §5 two-state run |
| take-and-jump-forward | §6 suffix decision |
| buy/sell stock anything | §7 state machine |
| transition = max over last k | §8 deque |
