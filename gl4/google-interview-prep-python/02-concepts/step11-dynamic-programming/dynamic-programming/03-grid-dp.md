# Dynamic Programming - Grid DP

## Pattern: 2D Grid Traversal

State: `dp[i][j]` = answer for reaching cell (i, j)

---

## Problem 1: Unique Paths (LC 62)

**State**: dp[i][j] = number of ways to reach (i, j)
**Transition**: dp[i][j] = dp[i-1][j] + dp[i][j-1]

```python
class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        dp = [1] * n
        for i in range(1, m):
            for j in range(1, n):
                dp[j] += dp[j - 1]
        return dp[n - 1]
```

---

## Problem 2: Unique Paths II (LC 63) - With Obstacles

```python
class Solution:
    def uniquePathsWithObstacles(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        dp = [0] * n  # Python ints don't overflow (C++ used long long)
        dp[0] = 1

        for i in range(m):
            for j in range(n):
                if grid[i][j] == 1:
                    dp[j] = 0
                elif j > 0:
                    dp[j] += dp[j - 1]
        return dp[n - 1]
```

---

## Problem 3: Minimum Path Sum (LC 64)

**State**: dp[i][j] = min cost to reach (i, j)
**Transition**: dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])

```python
class Solution:
    def minPathSum(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        dp = [0] * n
        dp[0] = grid[0][0]
        for j in range(1, n):
            dp[j] = dp[j - 1] + grid[0][j]

        for i in range(1, m):
            dp[0] += grid[i][0]
            for j in range(1, n):
                dp[j] = grid[i][j] + min(dp[j], dp[j - 1])
        return dp[n - 1]
```

---

## Problem 4: Triangle (LC 120)

**State**: dp[j] = min path sum to reach row i, column j
**Direction**: Bottom-up (start from last row)

```python
class Solution:
    def minimumTotal(self, triangle: list[list[int]]) -> int:
        n = len(triangle)
        dp = triangle[n - 1][:]  # start from bottom row (copy)

        for i in range(n - 2, -1, -1):
            for j in range(i + 1):
                dp[j] = triangle[i][j] + min(dp[j], dp[j + 1])
        return dp[0]
```

---

## Problem 5: Dungeon Game (LC 174)

**Key Insight**: Process bottom-right to top-left. dp[i][j] = min HP needed entering (i,j).

```python
class Solution:
    def calculateMinimumHP(self, dungeon: list[list[int]]) -> int:
        m, n = len(dungeon), len(dungeon[0])
        INF = float('inf')
        dp = [INF] * (n + 1)
        dp[n - 1] = 1  # need at least 1 HP at princess cell

        for i in range(m - 1, -1, -1):
            for j in range(n - 1, -1, -1):
                min_next = min(dp[j], dp[j + 1])  # min of down and right
                dp[j] = max(1, min_next - dungeon[i][j])
            dp[n] = INF  # reset sentinel for next row
        return dp[0]
```

---

## Problem 6: Maximal Square (LC 221)

**State**: dp[i][j] = side length of largest square with bottom-right at (i,j)
**Transition**: dp[i][j] = min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]) + 1

```python
class Solution:
    def maximalSquare(self, matrix: list[list[str]]) -> int:
        m, n = len(matrix), len(matrix[0])
        dp = [0] * (n + 1)
        max_side = prev = 0

        for i in range(1, m + 1):
            for j in range(1, n + 1):
                temp = dp[j]
                if matrix[i - 1][j - 1] == '1':
                    dp[j] = min(dp[j], dp[j - 1], prev) + 1
                    max_side = max(max_side, dp[j])
                else:
                    dp[j] = 0
                prev = temp
            prev = 0
        return max_side * max_side
```

---

## Problem 7: Cherry Pickup (LC 741)

**Key Insight**: Two people traverse simultaneously. State: step k, person1 at row r1, person2 at row r2.

```python
class Solution:
    def cherryPickup(self, grid: list[list[int]]) -> int:
        n = len(grid)
        # dp[r1][r2] = max cherries when both have taken k steps
        # person1 at (r1, k-r1), person2 at (r2, k-r2)
        dp = [[-1] * n for _ in range(n)]
        dp[0][0] = grid[0][0]

        for k in range(1, 2 * (n - 1) + 1):
            ndp = [[-1] * n for _ in range(n)]
            for r1 in range(max(0, k - (n - 1)), min(n - 1, k) + 1):
                for r2 in range(max(0, k - (n - 1)), min(n - 1, k) + 1):
                    c1, c2 = k - r1, k - r2
                    if c1 < 0 or c1 >= n or c2 < 0 or c2 >= n:
                        continue
                    if grid[r1][c1] == -1 or grid[r2][c2] == -1:
                        continue

                    cherries = grid[r1][c1]
                    if r1 != r2:
                        cherries += grid[r2][c2]

                    best = -1
                    # Both came from (down,down), (down,right), (right,down), (right,right)
                    for pr1 in (r1, r1 - 1):
                        for pr2 in (r2, r2 - 1):
                            if pr1 >= 0 and pr2 >= 0 and dp[pr1][pr2] >= 0:
                                best = max(best, dp[pr1][pr2])
                    if best >= 0:
                        ndp[r1][r2] = best + cherries
            dp = ndp
        return max(0, dp[n - 1][n - 1])
```

---

## Problem 8: Cherry Pickup II (LC 1463)

**Two robots** moving down from top-left and top-right corners.

```python
class Solution:
    def cherryPickup(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        # dp[c1][c2] = max cherries with robot1 at col c1, robot2 at col c2
        dp = [[-1] * n for _ in range(n)]
        dp[0][n - 1] = grid[0][0] + grid[0][n - 1]

        for row in range(1, m):
            ndp = [[-1] * n for _ in range(n)]
            for c1 in range(n):
                for c2 in range(n):
                    cherries = grid[row][c1]
                    if c1 != c2:
                        cherries += grid[row][c2]

                    best = -1
                    for pc1 in range(c1 - 1, c1 + 2):
                        for pc2 in range(c2 - 1, c2 + 2):
                            if 0 <= pc1 < n and 0 <= pc2 < n and dp[pc1][pc2] >= 0:
                                best = max(best, dp[pc1][pc2])
                    if best >= 0:
                        ndp[c1][c2] = best + cherries
            dp = ndp

        ans = 0
        for c1 in range(n):
            for c2 in range(n):
                ans = max(ans, dp[c1][c2])
        return ans
```

---

## Problem 9: Longest Increasing Path in Matrix (LC 329)

**Pattern**: DFS + Memoization on grid (DAG - no cycles since strictly increasing)

```python
class Solution:
    dirs = ((0, 1), (0, -1), (1, 0), (-1, 0))

    def longestIncreasingPath(self, matrix: list[list[int]]) -> int:
        m, n = len(matrix), len(matrix[0])
        memo = [[0] * n for _ in range(m)]
        ans = 0
        for i in range(m):
            for j in range(n):
                ans = max(ans, self.dfs(matrix, memo, i, j))
        return ans

    def dfs(self, mat: list[list[int]], memo: list[list[int]], i: int, j: int) -> int:
        # sys.setrecursionlimit(...) may be needed for large matrices
        if memo[i][j]:
            return memo[i][j]
        m, n = len(mat), len(mat[0])
        memo[i][j] = 1
        for di, dj in self.dirs:
            ni, nj = i + di, j + dj
            if 0 <= ni < m and 0 <= nj < n and mat[ni][nj] > mat[i][j]:
                memo[i][j] = max(memo[i][j], 1 + self.dfs(mat, memo, ni, nj))
        return memo[i][j]
```

---

## Problem 10: Out of Boundary Paths (LC 576)

**State**: dp[i][j] = number of paths that can go out of boundary from (i,j) with remaining moves

```python
class Solution:
    def findPaths(self, m: int, n: int, maxMove: int, startRow: int, startColumn: int) -> int:
        MOD = 10**9 + 7
        dp = [[0] * n for _ in range(m)]
        dp[startRow][startColumn] = 1
        result = 0
        dirs = ((0, 1), (0, -1), (1, 0), (-1, 0))

        for _ in range(maxMove):
            ndp = [[0] * n for _ in range(m)]
            for i in range(m):
                for j in range(n):
                    if dp[i][j] == 0:
                        continue
                    for di, dj in dirs:
                        ni, nj = i + di, j + dj
                        if ni < 0 or ni >= m or nj < 0 or nj >= n:
                            result = (result + dp[i][j]) % MOD
                        else:
                            ndp[ni][nj] = (ndp[ni][nj] + dp[i][j]) % MOD
            dp = ndp
        return result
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
