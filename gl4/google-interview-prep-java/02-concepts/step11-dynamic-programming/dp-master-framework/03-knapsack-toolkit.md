# Toolkit 03 — Knapsack & Subset DP

> Covers: 0/1 knapsack and THE backwards rule, unbounded knapsack, the coin loop-order rule
> (combinations vs permutations — the most-confused DP fact), subset-sum reframes,
> dp-on-difference, 2D knapsack, meet-in-the-middle, and bitset acceleration.

**The knapsack signature**: items + a capacity/target, order of items irrelevant,
each item used 0/1 times (or unlimited). Complexity O(n·W) — say "pseudo-polynomial".

---

## 1. 0/1 knapsack — iterate capacity BACKWARDS

```java
import java.util.*;

// CSES Book Shop: n books (price, pages), budget x, maximize pages. Each book once.
static int bookShop(int x, int[] price, int[] pages) {
    int n = price.length;
    int[] dp = new int[x + 1];                 // dp[b] = max pages with budget b
    for (int i = 0; i < n; i++)
        for (int b = x; b >= price[i]; b--)    // BACKWARDS! forwards would let book i
            dp[b] = Math.max(dp[b],            // be bought twice (dp[b-price] would
                        dp[b - price[i]] + pages[i]);  // already include item i)
    return dp[x];
}
// WHY backwards works: within item i's pass, dp[b - price[i]] must still be the value
// WITHOUT item i. Scanning b downward guarantees smaller indices are untouched.
// This one rule differentiates 0/1 from unbounded — drill it until reflexive.
```

## 2. Unbounded knapsack — iterate capacity FORWARDS

```java
// LC 322 Coin Change (min coins) / CSES Minimizing Coins.
static int coinChange(int[] coins, int amount) {
    final int INF = Integer.MAX_VALUE / 2;     // /2: INF + 1 must not overflow
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, INF);
    dp[0] = 0;                                 // zero coins make zero
    for (int c : coins)
        for (int a = c; a <= amount; a++)      // FORWARDS: reusing coin c is the POINT
            dp[a] = Math.min(dp[a], dp[a - c] + 1);
    return dp[amount] >= INF ? -1 : dp[amount];
}
// LC 279 Perfect Squares: coins = {1,4,9,...}. LC 343 Integer Break: product version.
// CSES Removing Digits: dp[n] = 1 + min over digits d of dp[n-d] (greedy also works).
// LC 650 Two Keys: dp[i] = min over factor f of dp[i/f] + f (sum of prime factors).
```

## 3. THE COIN LOOP-ORDER RULE — combinations vs permutations

The most commonly confused DP fact. Same two loops; their NESTING decides what you count.

```java
// COMBINATIONS (order does NOT matter): coins OUTER, amount INNER.
// Each coin type is "decided once", so {1,2} and {2,1} collapse into one way.
// LC 518 Coin Change II / CSES Coin Combinations II.
static long countCombinations(int[] coins, int amount) {
    long[] dp = new long[amount + 1];
    dp[0] = 1;
    for (int c : coins)                        // for each coin type...
        for (int a = c; a <= amount; a++)      // ...fold it into all amounts
            dp[a] += dp[a - c];                // (add MOD here for CSES)
    return dp[amount];
}

// PERMUTATIONS (order DOES matter): amount OUTER, coins INNER.
// At every amount you may append ANY coin — sequences are distinguished.
// LC 377 Combination Sum IV / CSES Coin Combinations I / CSES Dice Combinations.
static long countPermutations(int[] coins, int amount) {
    long[] dp = new long[amount + 1];
    dp[0] = 1;
    for (int a = 1; a <= amount; a++)          // for each amount...
        for (int c : coins)                    // ...try every last coin
            if (c <= a) dp[a] += dp[a - c];
    return dp[amount];
}
// Mnemonic: "COin outer = COmbinations."
// LC 2787 Sum of Powers: 0/1 version of combinations (each power once -> backwards inner).
```

## 4. Subset-sum reframes — half the "tricky" mediums are this

```java
// LC 416 Partition Equal Subset Sum: can a subset hit total/2?
static boolean canPartition(int[] nums) {
    int total = Arrays.stream(nums).sum();
    if (total % 2 != 0) return false;          // odd total -> impossible, exit early
    int target = total / 2;
    boolean[] dp = new boolean[target + 1];    // dp[s] = subset summing to s exists
    dp[0] = true;
    for (int x : nums)
        for (int s = target; s >= x; s--)      // 0/1 -> backwards
            dp[s] |= dp[s - x];
    return dp[target];
}
// REFRAMES that reduce to subset-sum:
// LC 494 Target Sum: +/- signs. P - N = T, P + N = S  =>  P = (S+T)/2.
//   COUNT subsets of sum P. Guards: S+T odd, T > S, T < -S -> 0.
// LC 1049 Last Stone II: smash = partition into two groups, minimize |A - B|
//   = S - 2*maxSubsetSum(<= S/2). CSES Two Sets II: count subsets = n(n+1)/4 (mod, halve
//   at the end by dividing count by 2 — or only place element n in one set).
// LC 2035 (n<=15 per half) & 805 & 1755: values too big / n small -> MEET IN THE MIDDLE (§6).
// LC 1262 Divisible by Three: dp[mod 3] = max sum with that residue; take/skip each num.
// LC 3489: per-query subset-sum over the allowed values. 3685: cap-aware subset sums.
// CSES Money Sums: which sums are formable -> the bool table itself IS the answer (§7 bitset).
```

## 5. Extra dimensions & exotic capacities

```java
// LC 474 Ones and Zeroes — TWO capacities (zeros, ones). Same 0/1, two backward loops.
static int findMaxForm(String[] strs, int m, int n) {
    int[][] dp = new int[m + 1][n + 1];        // dp[z][o] = max strings
    for (String s : strs) {
        int z = 0;
        for (char ch : s.toCharArray()) if (ch == '0') z++;
        int o = s.length() - z;
        for (int i = m; i >= z; i--)           // both capacity loops run BACKWARDS
            for (int j = n; j >= o; j--)
                dp[i][j] = Math.max(dp[i][j], dp[i - z][j - o] + 1);
    }
    return dp[m][n];
}

// LC 2742 Painting the Walls — capacity = "walls covered", CLAMPED at n.
// Hiring paid painter i (cost[i], busy time[i]) covers 1 + time[i] walls total:
// the wall itself, plus time[i] walls the free painter finishes meanwhile.
static int paintWalls(int[] cost, int[] time) {
    int n = cost.length;
    final int INF = Integer.MAX_VALUE / 2;
    // dp[w] = min cost to cover w walls. Iterate w DOWNWARD (0/1: each painter once).
    int[] dp = new int[n + 1];
    Arrays.fill(dp, INF);
    dp[0] = 0;
    for (int i = 0; i < n; i++)
        for (int w = n; w >= 0; w--) {
            if (dp[w] == INF) continue;                 // unreachable base state
            int nw = Math.min(n, w + 1 + time[i]);      // clamp: covering > n is just n
            dp[nw] = Math.min(dp[nw], dp[w] + cost[i]);
        }
    return dp[n];
}
// NOTE the direction subtlety: we iterate w downward, but the UPDATE writes to nw > w.
// That is still safe for 0/1 semantics because writes go upward past the read index —
// painter i can never feed its own update chain within one pass.

// LC 956 Tallest Billboard — DP ON THE DIFFERENCE of the two rod sets:
//   dp[diff] = max height of the TALLER side given the sides differ by diff.
static int tallestBillboard(int[] rods) {
    Map<Integer, Integer> dp = new HashMap<>();   // diff -> best taller-side height
    dp.put(0, 0);
    for (int r : rods) {
        Map<Integer, Integer> ndp = new HashMap<>(dp);   // "skip rod" carries everything over
        for (Map.Entry<Integer, Integer> e : dp.entrySet()) {
            int d = e.getKey(), h = e.getValue();
            // add rod to the TALLER side: diff grows
            ndp.merge(d + r, h + r, Math::max);
            // add rod to the SHORTER side: diff shrinks (maybe flips)
            int nd = Math.abs(d - r);
            ndp.merge(nd, Math.max(h, h - d + r), Math::max);   // new taller side height
        }
        dp = ndp;
    }
    return dp.get(0);                          // equal sides
}
// Same "difference as state": 2035 alternative, 1049 intuition, CSES Elevator-style pairing.
// LC 2188 Race: precompute best[x] = min time for x consecutive laps on ONE tire
//   (each lap cost multiplies), then unbounded-knapsack over laps with +changeTime.
// LC 871 Refueling: dp[i] = FARTHEST distance reachable with i stops (value/count swap!)
//   — when capacity dimension is huge but answer dimension small, index by the ANSWER.
// LC 3599/410-style: "minimize the max segment" — partition DP or binary search (05 §3).
```

## 6. Meet-in-the-middle — n ≤ 40, huge values

```java
// LC 1755 Closest Subsequence Sum (n <= 40, |v| <= 1e7 — no dp table fits).
// Split in halves, enumerate 2^20 sums each, sort one side, binary search the other.
static List<Long> enumerate(int[] v, int from, int to) {
    List<Long> sums = new ArrayList<>();
    sums.add(0L);
    for (int idx = from; idx < to; idx++) {    // double the set with x added
        int x = v[idx];
        int sz = sums.size();
        for (int i = 0; i < sz; i++) sums.add(sums.get(i) + x);
    }
    return sums;
}

static int minAbsDifference(int[] nums, int goal) {
    int n = nums.length, h = n / 2;
    List<Long> ls = enumerate(nums, 0, h), rsList = enumerate(nums, h, n);
    long[] rs = rsList.stream().mapToLong(Long::longValue).toArray();
    Arrays.sort(rs);
    long best = Long.MAX_VALUE;
    for (long a : ls) {                        // for each left sum, find right sum
        long need = goal - a;                  // closest to `need`
        // lowerBound: first index with rs[idx] >= need (hand-written; Arrays.binarySearch
        // returns an arbitrary match / negative insertion point instead)
        int lo = 0, hi = rs.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (rs[mid] < need) lo = mid + 1; else hi = mid;
        }
        if (lo != rs.length) best = Math.min(best, Math.abs(a + rs[lo] - goal));
        if (lo != 0)         best = Math.min(best, Math.abs(a + rs[lo - 1] - goal));
    }
    return (int) best;
}
// 805 Split Same Average: MITM over (sum, count) pairs, or dp by count.
// 2035 Minimize Sum Difference: MITM + per-count sorted lists.
// Recognition: n <= 40-ish AND target/values too big for O(n*W).
```

## 7. Bitset acceleration — subset-sum 64x faster

```java
// CSES Money Sums: all distinct achievable sums. dp bitset: bit s = "sum s formable".
// Java has no fixed-size shiftable bitset (java.util.BitSet has no <<), so BigInteger plays the role.
static List<Integer> moneySums(int[] coins) {
    final int MAXS = 100 * 1000 + 1;           // n<=100 coins, value<=1000
    java.math.BigInteger dp = java.math.BigInteger.ONE;   // bit 0 set
    for (int c : coins) dp = dp.or(dp.shiftLeft(c));      // one shift-OR = whole 0/1 pass, O(S/64)
    List<Integer> sums = new ArrayList<>();
    for (int s = 1; s < MAXS; s++)
        if (dp.testBit(s)) sums.add(s);
    return sums;
}
// Use whenever the dp is BOOLEAN subset-sum and W is big: 416, 1049 (scan best bit <= S/2),
// 2035 half-sums, CSES Two Sets II feasibility. It's the difference between TLE and 50ms.
```

---

## Recognition drill

| Statement smell | Move |
|---|---|
| "each item at most once" + capacity | §1 backwards |
| "unlimited supply" | §2 forwards |
| "how many WAYS (unordered)" | §3 coins outer |
| "how many SEQUENCES (ordered)" | §3 amount outer |
| "two piles / ± signs / smash stones" | §4 reframe to subset-sum |
| two resource limits | §5 two backward loops |
| "difference between sides" | §5 dp-on-difference |
| n ≤ 40, values huge | §6 meet-in-the-middle |
| boolean subset-sum, big W | §7 bitset |
