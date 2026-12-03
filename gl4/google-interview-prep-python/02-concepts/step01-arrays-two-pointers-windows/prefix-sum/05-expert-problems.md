# Prefix Sum - Expert Problems

## Problem 1: Maximum Sum Rectangle (2D Kadane's)

**Problem**: Find submatrix with maximum sum.

**Pattern**: Fix left and right columns, compute row sums using prefix, apply Kadane's on 1D.

```python
def maxSumSubmatrix(matrix: list[list[int]], k: int) -> int:
    m, n = len(matrix), len(matrix[0])
    result = float('-inf')

    for left in range(n):
        rowSum = [0] * m
        for right in range(left, n):
            for i in range(m):
                rowSum[i] += matrix[i][right]

            # Kadane's or, for "no larger than k", use SortedList + prefix
            curr, maxSum = 0, float('-inf')
            for s in rowSum:
                curr = max(s, curr + s)
                maxSum = max(maxSum, curr)
            result = max(result, maxSum)
    return result
```

---

## Problem 2: XOR Queries of a Subarray (LC 1310)

**Problem**: Answer XOR of subarray [l, r] for multiple queries.

```python
class Solution:
    def xorQueries(self, arr: list[int], queries: list[list[int]]) -> list[int]:
        n = len(arr)
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = prefix[i] ^ arr[i]

        result = []
        for q in queries:
            result.append(prefix[q[1] + 1] ^ prefix[q[0]])
        return result
```

---

## Problem 3: Count Triplets That Can Form Two Arrays of Equal XOR (LC 1442)

**Problem**: Find triplets (i,j,k) where XOR(arr[i..j-1]) == XOR(arr[j..k]).

**Pattern**: If XOR(i..k) == 0, then XOR(i..j-1) == XOR(j..k) for ANY j in (i,k].

```python
class Solution:
    def countTriplets(self, arr: list[int]) -> int:
        n, result = len(arr), 0
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = prefix[i] ^ arr[i]

        for i in range(n):
            for k in range(i + 1, n):
                if prefix[i] == prefix[k + 1]:
                    result += k - i  # any j in (i, k] works
        return result
```

---

## Problem 4: 2D Difference Array for Range Updates

**Problem**: Apply multiple rectangular range additions, then query the final grid.

```python
def add2D(diff: list[list[int]], r1: int, c1: int, r2: int, c2: int, val: int) -> None:
    diff[r1][c1] += val
    diff[r1][c2 + 1] -= val
    diff[r2 + 1][c1] -= val
    diff[r2 + 1][c2 + 1] += val


def reconstruct2D(diff: list[list[int]], m: int, n: int) -> list[list[int]]:
    result = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            result[i][j] = diff[i][j]
            if i > 0:
                result[i][j] += result[i - 1][j]
            if j > 0:
                result[i][j] += result[i][j - 1]
            if i > 0 and j > 0:
                result[i][j] -= result[i - 1][j - 1]
    return result
```

---

## Problem 5: Stamping the Grid (LC 2132)

**Problem**: Stamp h×w rectangles on grid cells that are empty. Can stamps overlap. Can you cover all empty cells?

**Pattern**: 2D prefix sum to check if a region is all empty + 2D difference array to mark stamped regions.

```python
class Solution:
    def possibleToStamp(self, grid: list[list[int]], stampHeight: int, stampWidth: int) -> bool:
        m, n = len(grid), len(grid[0])

        # 2D prefix sum of obstacles
        prefix = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(m):
            for j in range(n):
                prefix[i + 1][j + 1] = grid[i][j] + prefix[i][j + 1] + prefix[i + 1][j] - prefix[i][j]

        # 2D difference array for stamps placed
        diff = [[0] * (n + 2) for _ in range(m + 2)]
        for i in range(m - stampHeight + 1):
            for j in range(n - stampWidth + 1):
                r2, c2 = i + stampHeight - 1, j + stampWidth - 1
                s = prefix[r2 + 1][c2 + 1] - prefix[i][c2 + 1] - prefix[r2 + 1][j] + prefix[i][j]
                if s == 0:  # no obstacles → place stamp
                    diff[i][j] += 1
                    diff[i][c2 + 1] -= 1
                    diff[r2 + 1][j] -= 1
                    diff[r2 + 1][c2 + 1] += 1

        # Reconstruct stamp coverage
        for i in range(m):
            for j in range(n):
                if i > 0:
                    diff[i][j] += diff[i - 1][j]
                if j > 0:
                    diff[i][j] += diff[i][j - 1]
                if i > 0 and j > 0:
                    diff[i][j] -= diff[i - 1][j - 1]
                if grid[i][j] == 0 and diff[i][j] == 0:
                    return False
        return True
```

---

## Problem 6: Minimum White Tiles After Covering With Carpets (LC 2209)

**Problem**: Cover white tiles with carpets of length `carpetLen`. Minimize remaining white tiles.

**Pattern**: DP with prefix sums for fast range counting.

```python
class Solution:
    def minimumWhiteTiles(self, floor: str, numCarpets: int, carpetLen: int) -> int:
        n = len(floor)
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = prefix[i] + (floor[i] == '1')

        # dp[i][j] = min white tiles in floor[0..i-1] using j carpets
        dp = [[0] * (numCarpets + 1) for _ in range(n + 1)]
        for i in range(1, n + 1):
            for j in range(numCarpets + 1):
                # Don't use carpet at position i
                dp[i][j] = dp[i - 1][j] + (floor[i - 1] == '1')
                # Use carpet ending at position i
                if j > 0:
                    start = max(0, i - carpetLen)
                    dp[i][j] = min(dp[i][j], dp[start][j - 1])
        return dp[n][numCarpets]
```
