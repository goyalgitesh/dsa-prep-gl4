# Toolkit 05 — Interval DP & Partition DP

> Covers: interval DP (the "LAST operation" mental move), merge-cost problems,
> Catalan-style construction, game intervals (cross-ref), partition DP
> (segment the array, per-segment cost), and scheduling DP with binary search.

---

## 1. Interval DP — think about the LAST operation

`dp[l][r]` = answer for the subarray/substring l..r. Fill by increasing LENGTH.
The universal unlock: operations destroy context, so pick the **LAST** event in [l..r] —
its surroundings are then FIXED (the untouched walls l−1 and r+1).

```python
# LC 312 Burst Balloons — THE interval DP.
# dp[l][r] = max coins bursting everything strictly inside (l, r), walls l & r intact.
def max_coins(nums: list[int]) -> int:
    n = len(nums)
    a = [1] + nums + [1]                           # virtual 1-balloons at both ends
    dp = [[0] * (n + 2) for _ in range(n + 2)]

    for length in range(2, n + 2):                 # window width (r - l)
        for l in range(0, n + 2 - length):
            r = l + length
            for k in range(l + 1, r):              # k = the LAST balloon burst in (l, r)
                dp[l][r] = max(dp[l][r],
                               dp[l][k] + dp[k][r]         # both sides fully done first
                               + a[l] * a[k] * a[r])       # then k pops between fixed walls
    return dp[0][n + 1]
# Why "last" not "first": after the last burst the neighbors are known (a[l], a[r]);
# picking the FIRST burst leaves a merged, unknowable middle. This one inversion
# unlocks: 1039 Triangulation (last triangle using edge l..r),
# 1547 Cut Stick (first cut splits cost = full segment length -> equivalent),
# 546 Remove Boxes (needs extra dim, below), 664 Strange Printer (below).
```

**The family, one tweak each:**

```python
# LC 1547 Minimum Cost to Cut a Stick — cuts as interval endpoints.
def min_cost_cut_stick(n: int, cuts: list[int]) -> int:
    cuts = sorted(cuts + [0, n])
    m = len(cuts)
    dp = [[0] * m for _ in range(m)]               # dp over CUT INDICES, not positions
    for length in range(2, m):
        for l in range(0, m - length):
            r = l + length
            dp[l][r] = float('inf')
            for k in range(l + 1, r):              # first cut inside (l, r)
                dp[l][r] = min(dp[l][r], dp[l][k] + dp[k][r])
            dp[l][r] += cuts[r] - cuts[l]          # this segment's cutting cost
    return dp[0][m - 1]

# LC 1039 Min Score Triangulation: dp[l][r] = min over k in (l,r) of
#   dp[l][k] + dp[k][r] + v[l]*v[k]*v[r]  — the triangle on edge (l, r).
# LC 1130 Min Cost Tree From Leaf Values: dp[l][r] = merge cost with max-leaf products
#   (or O(n) monotonic-stack greedy — know both).
# LC 96 Unique BSTs: Catalan — dp[n] = sum dp[i-1]*dp[n-i] (root splits interval).
# LC 95 / 894 / 241: CONSTRUCT results per interval — memo map from (l, r) to list
#   of trees/values; combine left x right cross products.
# CSES Rectangle Cutting: dp[w][h] = min cuts; try all horizontal + vertical cut lines
#   (2D interval flavor). Guard: w == h -> 0.
# LC 87 Scramble String: dp[i][j][len] over both strings' starts — split + swapped/not.
# LC 375/464-style guessing games: interval + minimax (see toolkit 07 §2).
```

### 1a. Interval + extra state — LC 546 Remove Boxes, 664 Strange Printer

```python
# LC 664 Strange Printer — dp[l][r] = min turns to print s[l..r].
# Insight: if s[l] == s[k], printing s[l]'s run can EXTEND to cover position k for free.
def strange_printer(s: str) -> int:
    n = len(s)
    if n == 0:
        return 0
    dp = [[0] * n for _ in range(n)]
    for l in range(n - 1, -1, -1):
        dp[l][l] = 1
        for r in range(l + 1, n):
            dp[l][r] = dp[l][r - 1] + 1            # default: print s[r] separately
            for k in range(l, r):
                if s[k] == s[r]:                   # merge s[r] into s[k]'s print stroke
                    dp[l][r] = min(dp[l][r],
                                   dp[l][k] + (dp[k + 1][r - 1] if k + 1 <= r - 1 else 0))
    return dp[0][n - 1]
# LC 546 Remove Boxes: dp[l][r][k] = best for s[l..r] with k EXTRA copies of s[l]
#   attached on the left — the canonical "interval + carried multiplicity" 3D DP.
#   Transition: consume the run now, or defer (find m with s[m]==s[l], remove middle first).
# LC 1531 String Compression II: dp[i][deletions] + run-length grouping cost (1,10,100
#   digit thresholds) — interval thinking on runs, linear state.
```

---

## 2. Merge-cost partition — LC 1000 Merge Stones (k-way)

```python
# dp[l][r] = min cost to merge stones[l..r] as far as POSSIBLE (into (r-l)%(k-1)+1 piles).
# Feasibility gate first: (n-1) % (k-1) must be 0, else -1.
def merge_stones(stones: list[int], k: int) -> int:
    n = len(stones)
    if (n - 1) % (k - 1) != 0:
        return -1                                  # can never reach exactly 1 pile
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + stones[i]

    dp = [[0] * n for _ in range(n)]
    for length in range(k, n + 1):                 # merging starts mattering at length k
        for l in range(0, n - length + 1):
            r = l + length - 1
            dp[l][r] = float('inf')
            # split so LEFT part stays 1 pile eventually: step by k-1
            for m in range(l, r, k - 1):
                dp[l][r] = min(dp[l][r], dp[l][m] + dp[m + 1][r])
            if (length - 1) % (k - 1) == 0:        # this window can fuse into ONE pile
                dp[l][r] += pre[r + 1] - pre[l]    # pay the whole segment's sum
    return dp[0][n - 1]
# The `m += k-1` stride and the fuse condition are the two lines everyone forgets.
```

---

## 3. Partition DP — split a sequence into segments

`dp[i] = best over j of dp[j] + cost(j..i)`. The cost function defines the problem.

```python
# LC 1043 Partition Array for Maximum Sum — segment length <= k, cost = len * max.
def max_sum_after_partitioning(arr: list[int], k: int) -> int:
    n = len(arr)
    dp = [0] * (n + 1)                             # dp[i] = best for prefix of length i
    for i in range(1, n + 1):
        mx = 0
        for length in range(1, min(k, i) + 1):             # last segment length
            mx = max(mx, arr[i - length])                  # running max of that segment
            dp[i] = max(dp[i], dp[i - length] + mx * length)
    return dp[n]

# LC 1335 Min Difficulty of Job Schedule — EXACTLY d segments, cost = segment max.
def min_difficulty(jobs: list[int], d: int) -> int:
    n = len(jobs)
    if n < d:
        return -1                                  # fewer jobs than days
    INF = float('inf')
    # dp[day][i] = min difficulty scheduling first i jobs in `day` days.
    dp = [[INF] * (n + 1) for _ in range(d + 1)]
    dp[0][0] = 0
    for day in range(1, d + 1):
        for i in range(day, n + 1):                # need >= day jobs for day days
            mx = 0
            for j in range(i - 1, day - 2, -1):            # last day = jobs j..i-1
                mx = max(mx, jobs[j])
                dp[day][i] = min(dp[day][i], dp[day - 1][j] + mx)
    return dp[d][n]
# Same "k segments, per-segment cost" backbone:
#   410 Split Array Largest Sum (min-max; binary search + greedy is simpler — know both),
#   1278/132 palindrome cuts (cost via pal table), 1416 Restore Array (segment = number
#   in [1, k], watch leading zeros; Python ints need no overflow care when parsing), 2369 Valid Partition (segments
#   of size 2-3 with 3 rules), 2707 Extra Characters, 1105 Bookcase Shelves (width-limited
#   shelf, cost = max height), 1478 Mailboxes (cost = median absolute deviation, precompute
#   cost[l][r]), 2463 Robot-Factory (sorted; segment robots to factory intervals),
#   139 Word Break, 3578 (count partitions with window constraint -> sliding window + dp),
#   813-style average partitions, CSES Array Description cousin (see 06 §1).
```

---

## 4. Weighted scheduling — sort + binary search + DP

```python
from bisect import bisect_right

# LC 1235 Maximum Profit in Job Scheduling.
# Sort by END time; dp over jobs: skip it, or take it + best ending before its start.
def job_scheduling(start_t: list[int], end_t: list[int], profit: list[int]) -> int:
    n = len(start_t)
    jobs = sorted(zip(end_t, start_t, profit))      # (end, start, profit), by end time

    ends = [job[0] for job in jobs]                 # sorted end times, for binary search

    dp = [0] * (n + 1)                              # dp[i] = best using first i jobs
    for i in range(n):
        # last job ending <= this job's start:
        j = bisect_right(ends, jobs[i][1], 0, i)    # upper_bound on ends[0:i]
        dp[i + 1] = max(dp[i],                      # skip job i
                        dp[j] + jobs[i][2])         # take it after prefix j
    return dp[n]
    # bisect_right (upper_bound) vs bisect_left (lower_bound): end <= nextStart is ALLOWED here (touching ok).
    # If touching is forbidden, switch to bisect_left. Read the statement!
# LC 2054 Two Best Events: take ≤ 2 — suffix max of single-event dp + binary search.
# LC 1751 Max Events II: ≤ k events — add dimension dp[i][k] with same binary search.
# LC 1751/1235 family recognizer: "attend/schedule non-overlapping items for max value".
# CSES Projects: identical to 1235 with coordinate values up to 1e9 (Python int, no overflow).
# Contrast 435 Non-overlapping Intervals: UNWEIGHTED -> pure greedy by end time, no DP.
```

---

## 5. Interval-DP-shaped games (pointer to toolkit 07 §2)

877 Stone Game, 486 Predict Winner, 1690 Stone Game VII, 1406 III (suffix piles),
1140 II (state includes M), 1563 V, CSES Removal Game — all are `dp[l][r]` (or dp[i])
with the **difference trick**: dp = best (my score − opponent's score). Templates in 07.

---

## Recall table

| Signal | Template |
|---|---|
| burst/merge/remove with neighbor-dependent gain | §1 last-operation interval |
| printer/boxes with color runs | §1a interval + extra dim |
| k-way merge with sum cost | §2 stride k−1 |
| split into segments, per-segment cost | §3 partition |
| exactly d segments | §3 with day dimension |
| non-overlapping weighted jobs | §4 sort + binary search |
| two players on an interval | §5 → toolkit 07 §2 |
