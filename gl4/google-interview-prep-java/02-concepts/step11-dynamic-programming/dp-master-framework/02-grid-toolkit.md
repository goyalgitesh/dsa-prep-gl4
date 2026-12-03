# Toolkit 02 — Grid DP (fixed-direction movement)

> Covers: path counting, min/max path sums, the reverse-DP trick (dungeon), extra-dimension
> states (mod k), two-walker profiles (cherry pickup), maximal square, and top-2 tricks.
>
> **Grid DP vs graph BFS**: if you can only move in FIXED directions (right/down, or downhill),
> the grid is a DAG → DP. If you can move all 4 ways, it's a graph → BFS/Dijkstra
> (see graph framework). LC 542 / 1162 / 329 in your list are the GRAPH kind.

---

## 1. Path counting — LC 62 / 63 / CSES Grid Paths I

```java
import java.util.*;

// dp[c] rolling 1-row version: dp[c] = ways to reach current cell.
// dp_new[c] = dp_up[c] + dp_left[c-1] -> in-place: dp[c] += dp[c-1].
static int uniquePathsWithObstacles(int[][] grid) {
    int m = grid.length, n = grid[0].length;
    long[] dp = new long[n];
    dp[0] = (grid[0][0] == 0) ? 1 : 0;         // start blocked -> 0 everywhere
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == 1) { dp[c] = 0; continue; }  // obstacle kills the cell
            if (c > 0) dp[c] += dp[c - 1];     // dp[c] already holds "from above"
        }
    return (int) dp[n - 1];
    // CSES version: add MOD. LC 62 (no obstacles): closed form C(m+n-2, m-1) also works.
}
```

## 2. Min/max path sum — LC 64 / 120 / 931 / 1289 / 2684 / 3418

```java
// LC 64 Minimum Path Sum — the canonical shape. dp in place over the grid.
static int minPathSum(int[][] g) {
    int m = g.length, n = g[0].length;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            if (r == 0 && c == 0) continue;
            int best = Integer.MAX_VALUE;
            if (r > 0) best = Math.min(best, g[r-1][c]);   // from above
            if (c > 0) best = Math.min(best, g[r][c-1]);   // from left
            g[r][c] += best;                                // fold into the grid
        }
    return g[m-1][n-1];
}
// 120 Triangle: same, bottom-up over rows of growing width (O(n) space from last row).
// 931 Falling Path: three parents (c-1, c, c+1) from row above.
// 1289 Falling Path II: parent = min of PREVIOUS ROW EXCEPT same column
//   -> keep (best, secondBest, bestCol) of previous row: O(n^2) total. TOP-2 TRICK.
// 1937 Points With Cost: transition |c - c'| penalty -> two sweeps per row
//   (left-to-right carrying best-so-far-minus-distance, then right-to-left). NO O(n^2)!
// 2684 Max Moves: dp by columns left.right, cell reachable if any of 3 left-parents
//   reachable AND strictly smaller value.
// 3418 Robot Earnings: dp right/down with coins, robbers subtract — plain min/max grid.
// 3651 Teleportations: layered dp (k+1 copies) or Dijkstra — grid + budget dimension.
```

## 3. REVERSE grid DP — when the future constrains the past (LC 174 Dungeon)

Forward DP fails when the objective depends on the running minimum (you'd need 2D state).
Flip it: compute "minimum health needed ENTERING this cell" from the END backwards.

```java
static int calculateMinimumHP(int[][] d) {
    int m = d.length, n = d[0].length;
    // need[r][c] = min HP required when ENTERING (r,c) to survive to the end.
    int[][] need = new int[m + 1][n + 1];
    for (int[] row : need) Arrays.fill(row, Integer.MAX_VALUE);
    need[m][n-1] = need[m-1][n] = 1;           // exiting the princess cell needs 1 HP
    for (int r = m - 1; r >= 0; r--)
        for (int c = n - 1; c >= 0; c--) {
            int after = Math.min(need[r+1][c], need[r][c+1]);   // best of the two futures
            need[r][c] = Math.max(1, after - d[r][c]);          // CLAMP at 1: health can't
        }                                                        // bank below "alive"
    return need[0][0];
}
// The clamp `Math.max(1, ...)` IS the insight — surplus health doesn't reduce the requirement.
// Same reverse+clamp thinking: 2556-style feasibility backward passes, minimum initial
// value problems, and 3147 dungeon energy (suffix version).
```

## 4. Extra-dimension grid DP — LC 2435 (sum % k), 2510 (equal 0/1), 3459

When a path property matters, add it as a dimension: `dp[r][c][property]`.

```java
// LC 2435 Paths Whose Sum Is Divisible by K: dp[r][c][mod] = #paths with that prefix mod.
static int numberOfPaths(int[][] grid, int k) {
    final long MOD = 1_000_000_007L;
    int m = grid.length, n = grid[0].length;
    // 3D table; rolling by row keeps it O(n*k) memory if needed.
    long[][][] dp = new long[m][n][k];
    dp[0][0][grid[0][0] % k] = 1;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            if (r == 0 && c == 0) continue;
            for (int mod = 0; mod < k; mod++) {
                // We ARRIVE with residue `mod`; predecessor had (mod - grid[r][c]) % k.
                int pre = ((mod - grid[r][c]) % k + k) % k;   // careful negative mod!
                long ways = 0;
                if (r > 0) ways += dp[r-1][c][pre];
                if (c > 0) ways += dp[r][c-1][pre];
                dp[r][c][mod] = ways % MOD;
            }
        }
    return (int) dp[m-1][n-1][0];
}
// 2510 Equal 0s and 1s: property = count of ones (or the difference); feasibility bool.
// 3459 V-shaped diagonal: state = (cell, direction, turned?, expected-next-value) —
//   diagonal moves; memoized DFS is cleaner than tables here.
// 688 Knight Probability: dp[step][r][c] = probability — see toolkit 06 §5.
```

## 5. Two-walker profile — LC 741 Cherry Pickup, 1463 Cherry II, 3363

Two agents move SIMULTANEOUSLY. Key compression: after t steps both lie on the same
anti-diagonal, so one coordinate is derivable → 3 dims, not 4.

```java
// LC 1463 Cherry Pickup II — two robots, both move down one row per step.
// State: (row, c1, c2). Transition: 3 x 3 column moves. O(rows * cols^2 * 9).
static int cherryPickup(int[][] grid) {
    int m = grid.length, n = grid[0].length;
    final int NEG = Integer.MIN_VALUE / 2;
    // dp[c1][c2] = best cherries with robots at (row, c1) and (row, c2).
    int[][] dp = new int[n][n];
    for (int[] row : dp) Arrays.fill(row, NEG);
    dp[0][n-1] = grid[0][0] + grid[0][n-1];        // fixed starts: corners of row 0
    for (int r = 1; r < m; r++) {
        int[][] ndp = new int[n][n];
        for (int[] row : ndp) Arrays.fill(row, NEG);
        for (int c1 = 0; c1 < n; c1++)
            for (int c2 = 0; c2 < n; c2++) {
                if (dp[c1][c2] == NEG) continue;    // unreachable state — skip!
                for (int d1 = -1; d1 <= 1; d1++)
                    for (int d2 = -1; d2 <= 1; d2++) {
                        int nc1 = c1 + d1, nc2 = c2 + d2;
                        if (nc1 < 0 || nc1 >= n || nc2 < 0 || nc2 >= n) continue;
                        int gain = grid[r][nc1];
                        if (nc1 != nc2) gain += grid[r][nc2];   // same cell counted ONCE
                        ndp[nc1][nc2] = Math.max(ndp[nc1][nc2], dp[c1][c2] + gain);
                    }
            }
        dp = ndp;
    }
    int ans = 0;
    for (int[] row : dp) for (int v : row) ans = Math.max(ans, v);
    return ans;
}
// LC 741 Cherry Pickup (one walker there and back = TWO walkers forward):
//   state (r1, c1, r2) with c2 = r1 + c1 - r2 (same step count). Same-cell pick-once rule.
//   Result < 0 -> return 0 (path may not exist).
// LC 3363 Max Fruits: 3 travelers; the diagonal one is fixed/free — the other two mirror;
//   solve one corner-traveler with "must stay on its side" bounds, exploit symmetry.
```

## 6. Maximal square & submatrix counting — LC 221 / 1277 / (85, 1504 → histogram)

```java
// dp[r][c] = side of the LARGEST all-1 square whose BOTTOM-RIGHT corner is (r,c).
// The min of three neighbors is the classic "bottleneck of three constraints".
static int maximalSquare(char[][] mat) {
    int m = mat.length, n = mat[0].length, best = 0;
    int[][] dp = new int[m + 1][n + 1];   // 1-padded: no bounds checks
    for (int r = 1; r <= m; r++)
        for (int c = 1; c <= n; c++)
            if (mat[r-1][c-1] == '1') {
                dp[r][c] = 1 + Math.min(dp[r-1][c],                 // square above
                               Math.min(dp[r][c-1],                 // square left
                                        dp[r-1][c-1]));             // square diagonal
                best = Math.max(best, dp[r][c]);
            }
    return best * best;
}
// LC 1277 Count Square Submatrices: SAME dp — each dp[r][c] counts dp[r][c] squares
//   ending there; answer = SUM of the whole table. Two problems, one recurrence.
// LC 85 Maximal RECTANGLE and 1504 Count Submatrices With All Ones: squares don't
//   generalize — use per-row HISTOGRAM heights + monotonic stack (largest rectangle /
//   count-per-column-span). See monotonic-stack guide; heights[r][c] IS a mini-DP:
//   heights = (mat==1 ? heights_above + 1 : 0).
```

## 7. When the grid problem is NOT this toolkit

| Looks like grid DP but… | Actually | Where |
|---|---|---|
| moves in all 4 directions | BFS / Dijkstra / 0-1 BFS | graph framework 01–02 |
| "nearest 0 for every cell" (542) | multi-source BFS | graph framework 01 §3 |
| monotone moves (only into larger values, 329) | DAG DFS + memo | graph framework 01 §9 |
| min cost with weights ≥ 0 (2577, 3341) | Dijkstra | graph framework 02 |
| islands/regions | flood fill | graph framework 01 §4 |
| "disconnect the path" (2556) | two-DP-pass / min-cut idea | graph framework map |

---

## Recall table

| Signal | Template |
|---|---|
| count paths right/down | §1 |
| min/max path sum | §2 (top-2 trick for "except same column") |
| survival threshold / running minimum matters | §3 reverse + clamp |
| path property (mod, count) | §4 extra dimension |
| two collectors simultaneously | §5 two-walker (same-cell once, skip unreachable) |
| largest/count all-1 squares | §6 min-of-three |
