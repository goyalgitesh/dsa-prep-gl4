# Toolkit 03 — Knapsack & Subset DP

> Covers: 0/1 knapsack and THE backwards rule, unbounded knapsack, the coin loop-order rule
> (combinations vs permutations — the most-confused DP fact), subset-sum reframes,
> dp-on-difference, 2D knapsack, meet-in-the-middle, and bitset acceleration.

**The knapsack signature**: items + a capacity/target, order of items irrelevant,
each item used 0/1 times (or unlimited). Complexity O(n·W) — say "pseudo-polynomial".

---

## 1. 0/1 knapsack — iterate capacity BACKWARDS

```python
# CSES Book Shop: n books (price, pages), budget x, maximize pages. Each book once.
def book_shop(x: int, price: list[int], pages: list[int]) -> int:
    n = len(price)
    dp = [0] * (x + 1)                         # dp[b] = max pages with budget b
    for i in range(n):
        for b in range(x, price[i] - 1, -1):   # BACKWARDS! forwards would let book i
            dp[b] = max(dp[b],                 # be bought twice (dp[b-price] would
                        dp[b - price[i]] + pages[i])  # already include item i)
    return dp[x]
# WHY backwards works: within item i's pass, dp[b - price[i]] must still be the value
# WITHOUT item i. Scanning b downward guarantees smaller indices are untouched.
# This one rule differentiates 0/1 from unbounded — drill it until reflexive.
```

## 2. Unbounded knapsack — iterate capacity FORWARDS

```python
# LC 322 Coin Change (min coins) / CSES Minimizing Coins.
def coin_change(coins: list[int], amount: int) -> int:
    INF = float('inf')                         # no overflow worry in Python (C++ used INT_MAX / 2)
    dp = [INF] * (amount + 1)
    dp[0] = 0                                  # zero coins make zero
    for c in coins:
        for a in range(c, amount + 1):         # FORWARDS: reusing coin c is the POINT
            dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] == INF else dp[amount]
# LC 279 Perfect Squares: coins = {1,4,9,...}. LC 343 Integer Break: product version.
# CSES Removing Digits: dp[n] = 1 + min over digits d of dp[n-d] (greedy also works).
# LC 650 Two Keys: dp[i] = min over factor f of dp[i/f] + f (sum of prime factors).
```

## 3. THE COIN LOOP-ORDER RULE — combinations vs permutations

The most commonly confused DP fact. Same two loops; their NESTING decides what you count.

```python
# COMBINATIONS (order does NOT matter): coins OUTER, amount INNER.
# Each coin type is "decided once", so {1,2} and {2,1} collapse into one way.
# LC 518 Coin Change II / CSES Coin Combinations II.
def count_combinations(coins: list[int], amount: int) -> int:
    dp = [0] * (amount + 1)
    dp[0] = 1
    for c in coins:                            # for each coin type...
        for a in range(c, amount + 1):         # ...fold it into all amounts
            dp[a] += dp[a - c]                 # (add MOD here for CSES)
    return dp[amount]

# PERMUTATIONS (order DOES matter): amount OUTER, coins INNER.
# At every amount you may append ANY coin — sequences are distinguished.
# LC 377 Combination Sum IV / CSES Coin Combinations I / CSES Dice Combinations.
def count_permutations(coins: list[int], amount: int) -> int:
    dp = [0] * (amount + 1)
    dp[0] = 1
    for a in range(1, amount + 1):             # for each amount...
        for c in coins:                        # ...try every last coin
            if c <= a:
                dp[a] += dp[a - c]
    return dp[amount]
# Mnemonic: "COin outer = COmbinations."
# LC 2787 Sum of Powers: 0/1 version of combinations (each power once -> backwards inner).
```

## 4. Subset-sum reframes — half the "tricky" mediums are this

```python
# LC 416 Partition Equal Subset Sum: can a subset hit total/2?
def can_partition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2:
        return False                           # odd total -> impossible, exit early
    target = total // 2
    dp = [False] * (target + 1)                # dp[s] = subset summing to s exists
    dp[0] = True
    for x in nums:
        for s in range(target, x - 1, -1):     # 0/1 -> backwards
            dp[s] = dp[s] or dp[s - x]
    return dp[target]
# REFRAMES that reduce to subset-sum:
# LC 494 Target Sum: +/- signs. P - N = T, P + N = S  =>  P = (S+T)/2.
#   COUNT subsets of sum P. Guards: S+T odd, T > S, T < -S -> 0.
# LC 1049 Last Stone II: smash = partition into two groups, minimize |A - B|
#   = S - 2*maxSubsetSum(<= S/2). CSES Two Sets II: count subsets = n(n+1)/4 (mod, halve
#   at the end by dividing count by 2 — or only place element n in one set).
# LC 2035 (n<=15 per half) & 805 & 1755: values too big / n small -> MEET IN THE MIDDLE (§6).
# LC 1262 Divisible by Three: dp[mod 3] = max sum with that residue; take/skip each num.
# LC 3489: per-query subset-sum over the allowed values. 3685: cap-aware subset sums.
# CSES Money Sums: which sums are formable -> the bool table itself IS the answer (§7 bitset).
```

## 5. Extra dimensions & exotic capacities

```python
# LC 474 Ones and Zeroes — TWO capacities (zeros, ones). Same 0/1, two backward loops.
def find_max_form(strs: list[str], m: int, n: int) -> int:
    dp = [[0] * (n + 1) for _ in range(m + 1)]   # dp[z][o] = max strings
    for s in strs:
        z = s.count('0')
        o = len(s) - z
        for i in range(m, z - 1, -1):          # both capacity loops run BACKWARDS
            for j in range(n, o - 1, -1):
                dp[i][j] = max(dp[i][j], dp[i - z][j - o] + 1)
    return dp[m][n]

# LC 2742 Painting the Walls — capacity = "walls covered", CLAMPED at n.
# Hiring paid painter i (cost[i], busy time[i]) covers 1 + time[i] walls total:
# the wall itself, plus time[i] walls the free painter finishes meanwhile.
def paint_walls(cost: list[int], time: list[int]) -> int:
    n = len(cost)
    INF = float('inf')
    # dp[w] = min cost to cover w walls. Iterate w DOWNWARD (0/1: each painter once).
    dp = [INF] * (n + 1)
    dp[0] = 0
    for i in range(n):
        for w in range(n, -1, -1):
            if dp[w] == INF:
                continue                               # unreachable base state
            nw = min(n, w + 1 + time[i])               # clamp: covering > n is just n
            dp[nw] = min(dp[nw], dp[w] + cost[i])
    return dp[n]
# NOTE the direction subtlety: we iterate w downward, but the UPDATE writes to nw > w.
# That is still safe for 0/1 semantics because writes go upward past the read index —
# painter i can never feed its own update chain within one pass.

# LC 956 Tallest Billboard — DP ON THE DIFFERENCE of the two rod sets:
#   dp[diff] = max height of the TALLER side given the sides differ by diff.
def tallest_billboard(rods: list[int]) -> int:
    dp = {0: 0}                                # diff -> best taller-side height
    for r in rods:
        ndp = dict(dp)                         # "skip rod" carries everything over
        for d, h in dp.items():
            # add rod to the TALLER side: diff grows
            ndp[d + r] = max(ndp.get(d + r, 0), h + r)
            # add rod to the SHORTER side: diff shrinks (maybe flips)
            nd = abs(d - r)
            ndp[nd] = max(ndp.get(nd, 0), max(h, h - d + r))   # new taller side height
        dp = ndp
    return dp[0]                               # equal sides
# Same "difference as state": 2035 alternative, 1049 intuition, CSES Elevator-style pairing.
# LC 2188 Race: precompute best[x] = min time for x consecutive laps on ONE tire
#   (each lap cost multiplies), then unbounded-knapsack over laps with +changeTime.
# LC 871 Refueling: dp[i] = FARTHEST distance reachable with i stops (value/count swap!)
#   — when capacity dimension is huge but answer dimension small, index by the ANSWER.
# LC 3599/410-style: "minimize the max segment" — partition DP or binary search (05 §3).
```

## 6. Meet-in-the-middle — n ≤ 40, huge values

```python
from bisect import bisect_left

# LC 1755 Closest Subsequence Sum (n <= 40, |v| <= 1e7 — no dp table fits).
# Split in halves, enumerate 2^20 sums each, sort one side, binary search the other.
def min_abs_difference(nums: list[int], goal: int) -> int:
    n = len(nums)
    h = n // 2

    def enumerate_sums(v: list[int]) -> list[int]:
        sums = [0]
        for x in v:                            # double the set with x added
            sums += [s + x for s in sums]
        return sums

    L, R = nums[:h], nums[h:]
    ls, rs = enumerate_sums(L), enumerate_sums(R)
    rs.sort()
    best = float('inf')
    for a in ls:                               # for each left sum, find right sum
        need = goal - a                        # closest to `need`
        i = bisect_left(rs, need)              # lower_bound
        if i < len(rs):
            best = min(best, abs(a + rs[i] - goal))
        if i > 0:
            best = min(best, abs(a + rs[i - 1] - goal))
    return best
# 805 Split Same Average: MITM over (sum, count) pairs, or dp by count.
# 2035 Minimize Sum Difference: MITM + per-count sorted lists.
# Recognition: n <= 40-ish AND target/values too big for O(n*W).
```

## 7. Bitset acceleration — subset-sum 64x faster

```python
# CSES Money Sums: all distinct achievable sums. dp bitset: bit s = "sum s formable".
# Python ints are arbitrary-precision, so an int works as a bitset.
def money_sums(coins: list[int]) -> list[int]:
    MAXS = 100 * 1000 + 1                      # n<=100 coins, value<=1000
    dp = 1                                     # bit 0 set: sum 0 formable
    for c in coins:
        dp |= (dp << c)                        # one shift-OR = whole 0/1 pass, O(S/64)
    return [s for s in range(1, MAXS) if (dp >> s) & 1]
# Use whenever the dp is BOOLEAN subset-sum and W is big: 416, 1049 (scan best bit <= S/2),
# 2035 half-sums, CSES Two Sets II feasibility. It's the difference between TLE and 50ms.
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
