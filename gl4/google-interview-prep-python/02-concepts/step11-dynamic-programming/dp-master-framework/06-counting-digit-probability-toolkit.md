# Toolkit 06 — Counting DP, Digit DP, Probability DP, Profile DP

> Covers: counting with states (fences, attendance, vowels), fill-in-the-constraints DP,
> matrix exponentiation for huge n, windowed-sum counting, the digit DP master template,
> probability/expected-value DP, and profile (bitmask-per-column) DP.
> The common thread: **count/measure without enumerating**.

Rules of counting DP: work mod 1e9+7 from the very first addition; multiply independent
choices; add disjoint cases; subtract with `(a - b % MOD + MOD) % MOD`.

---

## 1. Counting with a small state per position

```python
from functools import cache

MOD = 10**9 + 7

# LC 276 Paint Fence — state: does the last pair repeat?
# same[i] = colorings where last two posts match; diff[i] = they differ.
def num_ways(n: int, k: int) -> int:
    if n == 1:
        return k
    same, diff = k, k * (k - 1) % MOD              # for the first two posts
    for i in range(3, n + 1):
        nsame = diff                               # repeat ONLY after a differing pair
        ndiff = (same + diff) % MOD * (k - 1) % MOD
        same, diff = nsame, ndiff
    return (same + diff) % MOD
# Same "tiny state machine" counting:
#  552 Attendance II: state (absences 0/1, trailing lates 0/1/2) — 6 states.
#  790 Domino/Tromino: dp[i] = 2*dp[i-1] + dp[i-3] (derive via partial-column states).
#  1641 Sorted Vowel Strings: dp[len][lastVowel] (or C(n+4, 4)).
#  935 Knight Dialer: dp[digit] with fixed move graph.
#  3129 Stable Binary Arrays: dp[zeros][ones][last] with run-limit — prefix-sum speedup.
#  2320 Houses: fib^2 (two independent street sides).
#  1411 Paint N x 3: two pattern classes (aba / abc), 2x2 transition.
#  3201/3202 Valid Subsequence: dp[mod k][last residue] — longest, not count, same state idea.

# CSES Array Description — fill unknown entries, |a[i] - a[i-1]| <= 1.
# dp[i][v] = ways for prefix i ending at value v.
def array_description(n: int, m: int, x: list[int]) -> int:   # x[i] == 0 means unknown
    dp = [[0] * (m + 2) for _ in range(2)]         # rolling rows; values 1..m
    cur = 0
    if x[0] == 0:
        for v in range(1, m + 1):
            dp[cur][v] = 1
    else:
        dp[cur][x[0]] = 1
    for i in range(1, n):
        nxt = cur ^ 1
        dp[nxt] = [0] * (m + 2)
        for v in range(1, m + 1):
            if x[i] != 0 and x[i] != v:
                continue                           # fixed cell must match
            # predecessors v-1, v, v+1 (array is 1..m with sentinel borders = 0)
            dp[nxt][v] = (dp[cur][v - 1] + dp[cur][v] + dp[cur][v + 1]) % MOD
        cur = nxt
    return sum(dp[cur][1:m + 1]) % MOD
```

## 2. Matrix exponentiation — linear recurrence, n up to 1e18

If `state[i] = M * state[i-1]` for a FIXED matrix M, then `state[n] = M^n * state[0]`,
computed in O(s³ log n). Recognize: tiny state count, astronomical n.

```python
# Mat is a list of lists of ints (list[list[int]]); MOD as defined above.
def mul(A: list[list[int]], B: list[list[int]]) -> list[list[int]]:
    n, m, k = len(A), len(B[0]), len(B)
    C = [[0] * m for _ in range(n)]
    for i in range(n):
        for t in range(k):
            if not A[i][t]:
                continue                            # sparse skip
            for j in range(m):
                C[i][j] = (C[i][j] + A[i][t] * B[t][j]) % MOD   # Python ints: no overflow
    return C

def matpow(A: list[list[int]], p: int) -> list[list[int]]:
    n = len(A)
    R = [[1 if i == j else 0 for j in range(n)] for i in range(n)]   # identity
    while p:
        if p & 1:
            R = mul(R, A)
        A = mul(A, A)
        p >>= 1
    return R
# Applications from your list:
#  3335/3337 Char Transformations: 26x26 transition of letter counts, power t.
#  2851 String Transformation: KMP counts + 2x2-ish recurrence on (same/diff) classes.
#  CSES Counting Towers: 2-state column recurrence — loop is fine (n<=1e6), matrix works too.
#  790/552/935: loop is fine for n<=1e5-ish; matrix when n blows past ~1e7.
```

## 3. Windowed-sum counting — transitions over a sliding range

`dp[i] = Σ dp[i-window]` → maintain the window sum, O(1) per step.

```python
# LC 2327 Number of People Aware of a Secret.
# share[i] = people who START sharing on day i.
def people_aware_of_secret(n: int, delay: int, forget: int) -> int:
    share = [0] * (n + 1)
    share[1] = 1
    sharing = 0                                      # Σ share[j] for j in sharing window
    for day in range(2, n + 1):
        if day - delay >= 1:
            sharing = (sharing + share[day - delay]) % MOD                   # matured
        if day - forget >= 1:
            sharing = (sharing - share[day - forget] % MOD + MOD) % MOD      # forgot
        share[day] = sharing
    ans = 0                                          # still remembering at day n
    for day in range(max(1, n - forget + 1), n + 1):
        ans = (ans + share[day]) % MOD
    return ans
# LC 837 New 21 Game: probability window — win[x] = (Σ win[x+1..x+W]) / W; slide the sum
#   from x = K-1 downward; below K you draw, at >= K you stop.
# LC 629 K Inverse Pairs: dp[n][k] = Σ dp[n-1][k-j] for j in [0, n-1] — prefix sums per row.
# LC 3250 Monotonic Pairs / 3193 Inversions-with-checkpoints: same prefix-sum-transition trick.
# LC 1420 Build Array with K comparisons: dp[i][j][cost] with "place a new max" split —
#   prefix sums over the max-value dimension.
```

## 4. DIGIT DP — the master template (count numbers ≤ N with a property)

State = (position, tight?, started?, problem-specific). `tight` = still equal to N's
prefix; `started` = have we placed a nonzero digit (distinguishes leading zeros).

```python
# Template instantiated for CSES Counting Numbers: count x in [a, b] where
# no two ADJACENT digits are equal. Answer = f(b) - f(a-1).
# S = digits of N; state = (pos, lastDigit (10 = none), tight, started), memoized with @cache.
def count_up_to(n: int) -> int:                      # numbers in [0, n] with the property
    if n < 0:
        return 0
    S = str(n)

    @cache
    def digit_dfs(pos: int, last: int, tight: bool, started: bool) -> int:
        if pos == len(S):
            return 1                                  # count 0 too via started=0 path
                                                      # (adjust per problem: here 0 is valid)
        res = 0
        hi = int(S[pos]) if tight else 9              # tight caps the digit choice
        for d in range(hi + 1):
            if started and d == last:
                continue                              # the property: no equal adjacent
            nstarted = started or d > 0
            nlast = d if nstarted else 10             # leading zeros don't set `last`
            res += digit_dfs(pos + 1, nlast, tight and d == hi, nstarted)
        return res

    return digit_dfs(0, 10, True, False)
# THE FOUR KNOBS you re-wire per problem:
#  1) extra state: last digit (here) / count of a digit (233) / mask of used digits (1012,
#     357) / mod of value (3448, 2999-suffix) / is-waviness-pattern (3751/3753)
#  2) leading-zero semantics: does "started" matter? (1012 repeated digits: yes!)
#  3) terminal value: 1 vs started vs accumulated count (233 returns the COUNT carried)
#  4) answer form: f(b) - f(a-1) for ranges. ALWAYS.
# LC 600 (no consecutive ones in BINARY): same over bits, state = last bit.
# LC 788 Rotated Digits: state = "contains a 2/5/6/9 yet" with invalid {3,4,7} pruned.
# LC 902-style / 2999 Powerful Integers: fixed suffix + free prefix split.
# LC 2338 Ideal Arrays: not digit DP — divisor-chain counting * stars-and-bars (see map).
# LC 1067/233 count digit occurrences: carry `cnt` of target digit as part of the return.
# LC 3007: binary digit DP + binary search on the answer k.
```

## 5. Probability / expected value DP — roll the distribution forward

```python
# LC 688 Knight Probability — dp[step][cell] = probability of BEING there, still on board.
def knight_probability(n: int, k: int, row: int, col: int) -> float:
    dr = (-2, -2, -1, -1, 1, 1, 2, 2)
    dc = (-1, 1, -2, 2, -2, 2, -1, 1)
    dp = [[0.0] * n for _ in range(n)]
    dp[row][col] = 1.0                               # start: probability 1 at the start
    for _ in range(k):
        ndp = [[0.0] * n for _ in range(n)]
        for r in range(n):
            for c in range(n):
                if dp[r][c] == 0.0:
                    continue
                p = dp[r][c] / 8.0                   # each move equally likely
                for d in range(8):
                    nr, nc = r + dr[d], c + dc[d]
                    if 0 <= nr < n and 0 <= nc < n:
                        ndp[nr][nc] += p             # off-board mass just EVAPORATES
        dp = ndp
    return sum(sum(rowv) for rowv in dp)             # total surviving probability
# LC 808 Soup Servings: memo on (a, b) in units of 25ml; BIG-N SHORTCUT: for n beyond
#   ~5000 the answer is within 1e-6 of 1 — return 1 early (probability converges).
# LC 837: windowed probability (see §3).
# LC 1230-style coin toss / expected dice: same rollforward, values instead of masses.
# LC 1900 Earliest/Latest Rounds: not probability — memoized enumeration over (l, r, n)
#   bracket positions; the "distribution" is the set of reachable states.
```

## 6. PROFILE DP — bitmask per column/row (tilings, seatings, sturdy walls)

State = the "profile" (bitmask) describing the boundary between decided and undecided
cells. Transition = compatible next profiles.

```python
# CSES Counting Tilings — tile n x m with dominoes (n <= 10, m <= 1000).
# Process column by column. mask bit r = "cell (r) of the NEXT column already filled
# by a horizontal domino sticking out of the current column".
# Generate next-column masks recursively (fill current column top to bottom).
def count_tilings(n: int, m: int) -> int:
    dp = [0] * (1 << n)
    ndp = [0] * (1 << n)
    dp[0] = 1                                        # nothing sticking into column 0

    # place(row, in_mask, out_mask): decide the current column row by row.
    def place(r: int, in_mask: int, out: int, ways: int) -> None:
        if r == n:
            ndp[out] = (ndp[out] + ways) % MOD
            return
        if in_mask & (1 << r):                       # already filled by protrusion
            place(r + 1, in_mask, out, ways)
        else:
            # vertical domino: needs row r+1 free too
            if r + 1 < n and not (in_mask & (1 << (r + 1))):
                place(r + 2, in_mask, out, ways)
            # horizontal domino: sticks into the next column at row r
            place(r + 1, in_mask, out | (1 << r), ways)

    for col in range(m):
        for i in range(len(ndp)):
            ndp[i] = 0                               # reset next column's table
        for mask in range(1 << n):
            if dp[mask]:
                place(0, mask, 0, dp[mask])
        dp, ndp = ndp, dp                            # swap (place() sees the rebound ndp: closures capture variables, not values)
    return dp[0]                                     # nothing sticking out at the end
# LC 1349 Max Students Taking Exam: dp[row][mask] = max students; mask = seated pattern;
#   validity: fits broken seats, no two adjacent bits, no diagonal conflict with prev mask.
#   Iterate submasks: for (s = valid; ; s = (s-1) & valid) — O(3^cols) total.
# LC 1931 Painting Grid 3 Colors: patterns = 3^rows valid colorings (precompute),
#   transition = row-compatible pairs; n up to 1000 -> repeated transition (or matrix power).
# LC 2184 Sturdy Brick Wall: profile = positions of joints in a row; adjacent rows must
#   share NO joint. Generate row patterns by DFS over brick sizes.
# CSES Counting Towers: the 2-state degenerate profile (column of width 2:
#   dp[h][united?]) — recurrences dp[h][1] = 2*dp[h-1][1] + dp[h-1][0],
#   dp[h][0] = dp[h-1][1] + 4*dp[h-1][0]... derive, don't memorize blindly.
# LC 3193 / 943: bitmask DPs of a different flavor -> toolkit 07.
```

---

## Recall table

| Signal | Template |
|---|---|
| count sequences with local rule | §1 tiny state machine |
| fill-in unknowns with adjacency constraint | §1 Array Description |
| linear recurrence, n ≥ 1e9 | §2 matrix power |
| transition sums a sliding range | §3 window sum / prefix sums |
| count numbers ≤ N by digits | §4 digit DP (tight/started/state) |
| probability after k steps | §5 rollforward (mass evaporates off-board) |
| tile/seat a narrow board | §6 profile DP |
