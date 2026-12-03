# Dynamic Programming - Grid DP

## Pattern: 2D Grid Traversal

State: `dp[i][j]` = answer for reaching cell (i, j)

---

## Problem 1: Unique Paths (LC 62)

**State**: dp[i][j] = number of ways to reach (i, j)
**Transition**: dp[i][j] = dp[i-1][j] + dp[i][j-1]

```java
class Solution {
    public int uniquePaths(int m, int n) {
        int[] dp = new int[n];
        Arrays.fill(dp, 1);
        for (int i = 1; i < m; i++) {
            for (int j = 1; j < n; j++) {
                dp[j] += dp[j-1];
            }
        }
        return dp[n-1];
    }
}
```

---

## Problem 2: Unique Paths II (LC 63) - With Obstacles

```java
class Solution {
    public int uniquePathsWithObstacles(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        long[] dp = new long[n];
        dp[0] = 1;
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == 1) {
                    dp[j] = 0;
                } else if (j > 0) {
                    dp[j] += dp[j-1];
                }
            }
        }
        return (int) dp[n-1];
    }
}
```

---

## Problem 3: Minimum Path Sum (LC 64)

**State**: dp[i][j] = min cost to reach (i, j)
**Transition**: dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])

```java
class Solution {
    public int minPathSum(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[] dp = new int[n];
        dp[0] = grid[0][0];
        for (int j = 1; j < n; j++) dp[j] = dp[j-1] + grid[0][j];
        
        for (int i = 1; i < m; i++) {
            dp[0] += grid[i][0];
            for (int j = 1; j < n; j++) {
                dp[j] = grid[i][j] + Math.min(dp[j], dp[j-1]);
            }
        }
        return dp[n-1];
    }
}
```

---

## Problem 4: Triangle (LC 120)

**State**: dp[j] = min path sum to reach row i, column j
**Direction**: Bottom-up (start from last row)

```java
class Solution {
    public int minimumTotal(List<List<Integer>> triangle) {
        int n = triangle.size();
        int[] dp = new int[n];
        for (int j = 0; j < n; j++) dp[j] = triangle.get(n-1).get(j); // start from bottom row
        
        for (int i = n - 2; i >= 0; i--) {
            for (int j = 0; j <= i; j++) {
                dp[j] = triangle.get(i).get(j) + Math.min(dp[j], dp[j+1]);
            }
        }
        return dp[0];
    }
}
```

---

## Problem 5: Dungeon Game (LC 174)

**Key Insight**: Process bottom-right to top-left. dp[i][j] = min HP needed entering (i,j).

```java
class Solution {
    public int calculateMinimumHP(int[][] dungeon) {
        int m = dungeon.length, n = dungeon[0].length;
        int[] dp = new int[n + 1];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[n-1] = 1; // need at least 1 HP at princess cell
        
        for (int i = m - 1; i >= 0; i--) {
            for (int j = n - 1; j >= 0; j--) {
                int minNext = Math.min(dp[j], dp[j+1]); // min of down and right
                dp[j] = Math.max(1, minNext - dungeon[i][j]);
            }
            dp[n] = Integer.MAX_VALUE; // reset sentinel for next row
        }
        return dp[0];
    }
}
```

---

## Problem 6: Maximal Square (LC 221)

**State**: dp[i][j] = side length of largest square with bottom-right at (i,j)
**Transition**: dp[i][j] = min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]) + 1

```java
class Solution {
    public int maximalSquare(char[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        int[] dp = new int[n + 1];
        int maxSide = 0, prev = 0;
        
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (matrix[i-1][j-1] == '1') {
                    dp[j] = Math.min(Math.min(dp[j], dp[j-1]), prev) + 1;
                    maxSide = Math.max(maxSide, dp[j]);
                } else {
                    dp[j] = 0;
                }
                prev = temp;
            }
            prev = 0;
        }
        return maxSide * maxSide;
    }
}
```

---

## Problem 7: Cherry Pickup (LC 741)

**Key Insight**: Two people traverse simultaneously. State: step k, person1 at row r1, person2 at row r2.

```java
class Solution {
    public int cherryPickup(int[][] grid) {
        int n = grid.length;
        // dp[r1][r2] = max cherries when both have taken k steps
        // person1 at (r1, k-r1), person2 at (r2, k-r2)
        int[][] dp = new int[n][n];
        for (int[] row : dp) Arrays.fill(row, -1);
        dp[0][0] = grid[0][0];
        
        for (int k = 1; k <= 2*(n-1); k++) {
            int[][] ndp = new int[n][n];
            for (int[] row : ndp) Arrays.fill(row, -1);
            for (int r1 = Math.max(0, k-(n-1)); r1 <= Math.min(n-1, k); r1++) {
                for (int r2 = Math.max(0, k-(n-1)); r2 <= Math.min(n-1, k); r2++) {
                    int c1 = k - r1, c2 = k - r2;
                    if (c1 < 0 || c1 >= n || c2 < 0 || c2 >= n) continue;
                    if (grid[r1][c1] == -1 || grid[r2][c2] == -1) continue;
                    
                    int cherries = grid[r1][c1];
                    if (r1 != r2) cherries += grid[r2][c2];
                    
                    int best = -1;
                    // Both came from (down,down), (down,right), (right,down), (right,right)
                    for (int pr1 : new int[]{r1, r1-1}) {
                        for (int pr2 : new int[]{r2, r2-1}) {
                            if (pr1 >= 0 && pr2 >= 0 && dp[pr1][pr2] >= 0) {
                                best = Math.max(best, dp[pr1][pr2]);
                            }
                        }
                    }
                    if (best >= 0) ndp[r1][r2] = best + cherries;
                }
            }
            dp = ndp;
        }
        return Math.max(0, dp[n-1][n-1]);
    }
}
```

---

## Problem 8: Cherry Pickup II (LC 1463)

**Two robots** moving down from top-left and top-right corners.

```java
class Solution {
    public int cherryPickup(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        // dp[c1][c2] = max cherries with robot1 at col c1, robot2 at col c2
        int[][] dp = new int[n][n];
        for (int[] row : dp) Arrays.fill(row, -1);
        dp[0][n-1] = grid[0][0] + grid[0][n-1];
        
        for (int row = 1; row < m; row++) {
            int[][] ndp = new int[n][n];
            for (int[] r : ndp) Arrays.fill(r, -1);
            for (int c1 = 0; c1 < n; c1++) {
                for (int c2 = 0; c2 < n; c2++) {
                    int cherries = grid[row][c1];
                    if (c1 != c2) cherries += grid[row][c2];
                    
                    int best = -1;
                    for (int pc1 = c1-1; pc1 <= c1+1; pc1++) {
                        for (int pc2 = c2-1; pc2 <= c2+1; pc2++) {
                            if (pc1 >= 0 && pc1 < n && pc2 >= 0 && pc2 < n && dp[pc1][pc2] >= 0) {
                                best = Math.max(best, dp[pc1][pc2]);
                            }
                        }
                    }
                    if (best >= 0) ndp[c1][c2] = best + cherries;
                }
            }
            dp = ndp;
        }
        
        int ans = 0;
        for (int c1 = 0; c1 < n; c1++)
            for (int c2 = 0; c2 < n; c2++)
                ans = Math.max(ans, dp[c1][c2]);
        return ans;
    }
}
```

---

## Problem 9: Longest Increasing Path in Matrix (LC 329)

**Pattern**: DFS + Memoization on grid (DAG - no cycles since strictly increasing)

```java
class Solution {
    private final int[][] dirs = {{0,1},{0,-1},{1,0},{-1,0}};

    public int longestIncreasingPath(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        int[][] memo = new int[m][n];
        int ans = 0;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                ans = Math.max(ans, dfs(matrix, memo, i, j));
        return ans;
    }
    
    int dfs(int[][] mat, int[][] memo, int i, int j) {
        if (memo[i][j] != 0) return memo[i][j];
        int m = mat.length, n = mat[0].length;
        memo[i][j] = 1;
        for (int[] d : dirs) {
            int ni = i + d[0], nj = j + d[1];
            if (ni >= 0 && ni < m && nj >= 0 && nj < n && mat[ni][nj] > mat[i][j]) {
                memo[i][j] = Math.max(memo[i][j], 1 + dfs(mat, memo, ni, nj));
            }
        }
        return memo[i][j];
    }
}
```

---

## Problem 10: Out of Boundary Paths (LC 576)

**State**: dp[i][j] = number of paths that can go out of boundary from (i,j) with remaining moves

```java
class Solution {
    public int findPaths(int m, int n, int maxMove, int startRow, int startColumn) {
        final int MOD = 1_000_000_007;
        int[][] dp = new int[m][n];
        dp[startRow][startColumn] = 1;
        int result = 0;
        int[][] dirs = {{0,1},{0,-1},{1,0},{-1,0}};
        
        for (int move = 0; move < maxMove; move++) {
            int[][] ndp = new int[m][n];
            for (int i = 0; i < m; i++) {
                for (int j = 0; j < n; j++) {
                    if (dp[i][j] == 0) continue;
                    for (int[] d : dirs) {
                        int ni = i + d[0], nj = j + d[1];
                        if (ni < 0 || ni >= m || nj < 0 || nj >= n) {
                            result = (result + dp[i][j]) % MOD;
                        } else {
                            ndp[ni][nj] = (ndp[ni][nj] + dp[i][j]) % MOD;
                        }
                    }
                }
            }
            dp = ndp;
        }
        return result;
    }
}
```

---

## Grid DP Patterns Summary

| Variant | Direction | Key Idea |
|---------|-----------|----------|
| Standard path | Top-left → Bottom-right | dp[i][j] from dp[i-1][j], dp[i][j-1] |
| Reverse (Dungeon) | Bottom-right → Top-left | Need future info |
| Two agents | Simultaneous movement | dp[r1][c1][r2][c2] or dp[step][r1][r2] |
| DFS+memo | Any direction | Only works on DAGs (no cycles) |
| Multi-row | Process row by row | Space optimize to O(n) |
