# Toolkit 05 — Interval DP & Partition DP

> Covers: interval DP (the "LAST operation" mental move), merge-cost problems,
> Catalan-style construction, game intervals (cross-ref), partition DP
> (segment the array, per-segment cost), and scheduling DP with binary search.

---

## 1. Interval DP — think about the LAST operation

`dp[l][r]` = answer for the subarray/substring l..r. Fill by increasing LENGTH.
The universal unlock: operations destroy context, so pick the **LAST** event in [l..r] —
its surroundings are then FIXED (the untouched walls l−1 and r+1).

```cpp
#include <bits/stdc++.h>
using namespace std;
using ll = long long;

// LC 312 Burst Balloons — THE interval DP.
// dp[l][r] = max coins bursting everything strictly inside (l, r), walls l & r intact.
int maxCoins(vector<int>& nums) {
    int n = nums.size();
    vector<int> a(n + 2, 1);                       // virtual 1-balloons at both ends
    for (int i = 0; i < n; i++) a[i + 1] = nums[i];
    vector<vector<int>> dp(n + 2, vector<int>(n + 2, 0));

    for (int len = 2; len <= n + 1; len++)         // window width (r - l)
        for (int l = 0; l + len <= n + 1; l++) {
            int r = l + len;
            for (int k = l + 1; k < r; k++)        // k = the LAST balloon burst in (l, r)
                dp[l][r] = max(dp[l][r],
                    dp[l][k] + dp[k][r]            // both sides fully done first
                    + a[l] * a[k] * a[r]);         // then k pops between fixed walls
        }
    return dp[0][n + 1];
}
// Why "last" not "first": after the last burst the neighbors are known (a[l], a[r]);
// picking the FIRST burst leaves a merged, unknowable middle. This one inversion
// unlocks: 1039 Triangulation (last triangle using edge l..r),
// 1547 Cut Stick (first cut splits cost = full segment length -> equivalent),
// 546 Remove Boxes (needs extra dim, below), 664 Strange Printer (below).
```

**The family, one tweak each:**

```cpp
// LC 1547 Minimum Cost to Cut a Stick — cuts as interval endpoints.
int minCostCutStick(int n, vector<int>& cuts) {
    cuts.push_back(0); cuts.push_back(n);
    sort(cuts.begin(), cuts.end());
    int m = cuts.size();
    vector<vector<int>> dp(m, vector<int>(m, 0)); // dp over CUT INDICES, not positions
    for (int len = 2; len < m; len++)
        for (int l = 0; l + len < m; l++) {
            int r = l + len;
            dp[l][r] = INT_MAX;
            for (int k = l + 1; k < r; k++)        // first cut inside (l, r)
                dp[l][r] = min(dp[l][r], dp[l][k] + dp[k][r]);
            dp[l][r] += cuts[r] - cuts[l];         // this segment's cutting cost
        }
    return dp[0][m - 1];
}

// LC 1039 Min Score Triangulation: dp[l][r] = min over k in (l,r) of
//   dp[l][k] + dp[k][r] + v[l]*v[k]*v[r]  — the triangle on edge (l, r).
// LC 1130 Min Cost Tree From Leaf Values: dp[l][r] = merge cost with max-leaf products
//   (or O(n) monotonic-stack greedy — know both).
// LC 96 Unique BSTs: Catalan — dp[n] = sum dp[i-1]*dp[n-i] (root splits interval).
// LC 95 / 894 / 241: CONSTRUCT results per interval — memo map from (l, r) to vector
//   of trees/values; combine left x right cross products.
// CSES Rectangle Cutting: dp[w][h] = min cuts; try all horizontal + vertical cut lines
//   (2D interval flavor). Guard: w == h -> 0.
// LC 87 Scramble String: dp[i][j][len] over both strings' starts — split + swapped/not.
// LC 375/464-style guessing games: interval + minimax (see toolkit 07 §2).
```

### 1a. Interval + extra state — LC 546 Remove Boxes, 664 Strange Printer

```cpp
// LC 664 Strange Printer — dp[l][r] = min turns to print s[l..r].
// Insight: if s[l] == s[k], printing s[l]'s run can EXTEND to cover position k for free.
int strangePrinter(string s) {
    int n = s.size();
    if (n == 0) return 0;
    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int l = n - 1; l >= 0; l--) {
        dp[l][l] = 1;
        for (int r = l + 1; r < n; r++) {
            dp[l][r] = dp[l][r - 1] + 1;           // default: print s[r] separately
            for (int k = l; k < r; k++)
                if (s[k] == s[r])                  // merge s[r] into s[k]'s print stroke
                    dp[l][r] = min(dp[l][r],
                                   dp[l][k] + (k + 1 <= r - 1 ? dp[k+1][r-1] : 0));
        }
    }
    return dp[0][n - 1];
}
// LC 546 Remove Boxes: dp[l][r][k] = best for s[l..r] with k EXTRA copies of s[l]
//   attached on the left — the canonical "interval + carried multiplicity" 3D DP.
//   Transition: consume the run now, or defer (find m with s[m]==s[l], remove middle first).
// LC 1531 String Compression II: dp[i][deletions] + run-length grouping cost (1,10,100
//   digit thresholds) — interval thinking on runs, linear state.
```

---

## 2. Merge-cost partition — LC 1000 Merge Stones (k-way)

```cpp
// dp[l][r] = min cost to merge stones[l..r] as far as POSSIBLE (into (r-l)%(k-1)+1 piles).
// Feasibility gate first: (n-1) % (k-1) must be 0, else -1.
int mergeStones(vector<int>& stones, int k) {
    int n = stones.size();
    if ((n - 1) % (k - 1) != 0) return -1;         // can never reach exactly 1 pile
    vector<int> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + stones[i];

    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int len = k; len <= n; len++)             // merging starts mattering at length k
        for (int l = 0; l + len - 1 < n; l++) {
            int r = l + len - 1;
            dp[l][r] = INT_MAX;
            // split so LEFT part stays 1 pile eventually: step by k-1
            for (int m = l; m < r; m += k - 1)
                dp[l][r] = min(dp[l][r], dp[l][m] + dp[m + 1][r]);
            if ((len - 1) % (k - 1) == 0)          // this window can fuse into ONE pile
                dp[l][r] += pre[r + 1] - pre[l];   // pay the whole segment's sum
        }
    return dp[0][n - 1];
}
// The `m += k-1` stride and the fuse condition are the two lines everyone forgets.
```

---

## 3. Partition DP — split a sequence into segments

`dp[i] = best over j of dp[j] + cost(j..i)`. The cost function defines the problem.

```cpp
// LC 1043 Partition Array for Maximum Sum — segment length <= k, cost = len * max.
int maxSumAfterPartitioning(vector<int>& arr, int k) {
    int n = arr.size();
    vector<int> dp(n + 1, 0);                      // dp[i] = best for prefix of length i
    for (int i = 1; i <= n; i++) {
        int mx = 0;
        for (int len = 1; len <= min(k, i); len++) {       // last segment length
            mx = max(mx, arr[i - len]);                    // running max of that segment
            dp[i] = max(dp[i], dp[i - len] + mx * len);
        }
    }
    return dp[n];
}

// LC 1335 Min Difficulty of Job Schedule — EXACTLY d segments, cost = segment max.
int minDifficulty(vector<int>& jobs, int d) {
    int n = jobs.size();
    if (n < d) return -1;                          // fewer jobs than days
    const int INF = INT_MAX / 2;
    // dp[day][i] = min difficulty scheduling first i jobs in `day` days.
    vector<vector<int>> dp(d + 1, vector<int>(n + 1, INF));
    dp[0][0] = 0;
    for (int day = 1; day <= d; day++)
        for (int i = day; i <= n; i++) {           // need >= day jobs for day days
            int mx = 0;
            for (int j = i - 1; j >= day - 1; j--) {       // last day = jobs j..i-1
                mx = max(mx, jobs[j]);
                dp[day][i] = min(dp[day][i], dp[day - 1][j] + mx);
            }
        }
    return dp[d][n];
}
// Same "k segments, per-segment cost" backbone:
//   410 Split Array Largest Sum (min-max; binary search + greedy is simpler — know both),
//   1278/132 palindrome cuts (cost via pal table), 1416 Restore Array (segment = number
//   in [1, k], watch leading zeros and long-long parsing), 2369 Valid Partition (segments
//   of size 2-3 with 3 rules), 2707 Extra Characters, 1105 Bookcase Shelves (width-limited
//   shelf, cost = max height), 1478 Mailboxes (cost = median absolute deviation, precompute
//   cost[l][r]), 2463 Robot-Factory (sorted; segment robots to factory intervals),
//   139 Word Break, 3578 (count partitions with window constraint -> sliding window + dp),
//   813-style average partitions, CSES Array Description cousin (see 06 §1).
```

---

## 4. Weighted scheduling — sort + binary search + DP

```cpp
// LC 1235 Maximum Profit in Job Scheduling.
// Sort by END time; dp over jobs: skip it, or take it + best ending before its start.
int jobScheduling(vector<int>& startT, vector<int>& endT, vector<int>& profit) {
    int n = startT.size();
    vector<array<int,3>> jobs(n);                   // {end, start, profit}
    for (int i = 0; i < n; i++) jobs[i] = {endT[i], startT[i], profit[i]};
    sort(jobs.begin(), jobs.end());                 // by end time

    vector<int> ends(n);                            // sorted end times, for binary search
    for (int i = 0; i < n; i++) ends[i] = jobs[i][0];

    vector<int> dp(n + 1, 0);                       // dp[i] = best using first i jobs
    for (int i = 0; i < n; i++) {
        // last job ending <= this job's start:
        int j = upper_bound(ends.begin(), ends.begin() + i, jobs[i][1]) - ends.begin();
        dp[i + 1] = max(dp[i],                      // skip job i
                        dp[j] + jobs[i][2]);        // take it after prefix j
    }
    return dp[n];
    // upper_bound vs lower_bound: end <= nextStart is ALLOWED here (touching ok).
    // If touching is forbidden, switch to lower_bound. Read the statement!
}
// LC 2054 Two Best Events: take ≤ 2 — suffix max of single-event dp + binary search.
// LC 1751 Max Events II: ≤ k events — add dimension dp[i][k] with same binary search.
// LC 1751/1235 family recognizer: "attend/schedule non-overlapping items for max value".
// CSES Projects: identical to 1235 with coordinate values up to 1e9 (ll).
// Contrast 435 Non-overlapping Intervals: UNWEIGHTED -> pure greedy by end time, no DP.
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
