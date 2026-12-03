# Submatrix Problems

## Problem 1: Maximal Square (LC 221)

**Problem**: Given a binary matrix, find the largest square containing only 1s and return its area.

**Approach**: DP where dp[i][j] = side length of the largest square whose bottom-right corner is (i,j).

**Key Insight**: dp[i][j] = min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]) + 1. The square is limited by the smallest of its three adjacent sub-problems (top, left, top-left diagonal).

```python
class Solution:
    def maximalSquare(self, matrix: list[list[str]]) -> int:
        m, n = len(matrix), len(matrix[0])
        dp = [[0] * n for _ in range(m)]
        max_side = 0

        for i in range(m):
            for j in range(n):
                if matrix[i][j] == '1':
                    if i == 0 or j == 0:
                        dp[i][j] = 1
                    else:
                        dp[i][j] = min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]) + 1
                    max_side = max(max_side, dp[i][j])
        return max_side * max_side
```

**Space-optimized** (single row):

```python
class Solution:
    def maximalSquare(self, matrix: list[list[str]]) -> int:
        m, n = len(matrix), len(matrix[0])
        dp = [0] * n
        max_side = prev = 0

        for i in range(m):
            for j in range(n):
                temp = dp[j]
                if matrix[i][j] == '1':
                    if i == 0 or j == 0:
                        dp[j] = 1
                    else:
                        dp[j] = min(dp[j], dp[j - 1], prev) + 1
                    max_side = max(max_side, dp[j])
                else:
                    dp[j] = 0
                prev = temp
        return max_side * max_side
```

**Complexity**: O(m*n) time, O(n) space optimized.

---

## Problem 2: Largest Submatrix With Rearrangements (LC 1727)

**Problem**: Given a binary matrix, you can rearrange columns in any order. Find the largest submatrix of all 1s.

**Approach**: For each row, compute the "height" (consecutive 1s above including current row) for each column. Sort heights in non-increasing order. The largest rectangle using the largest k heights has area = heights[k-1] * k.

**Key Insight**: Unlike the histogram problem where column order is fixed, here we can rearrange columns. So sort heights per row and greedily compute max area.

```python
class Solution:
    def largestSubmatrix(self, matrix: list[list[int]]) -> int:
        m, n = len(matrix), len(matrix[0])

        # Compute heights: consecutive 1s ending at row i for each column
        for i in range(1, m):
            for j in range(n):
                if matrix[i][j] == 1:
                    matrix[i][j] += matrix[i - 1][j]

        max_area = 0
        for i in range(m):
            # Sort heights in this row in descending order
            heights = sorted(matrix[i], reverse=True)

            for j in range(n):
                # Width is j+1 (using j+1 tallest columns)
                # Height is heights[j] (minimum among the j+1 tallest)
                max_area = max(max_area, heights[j] * (j + 1))
        return max_area
```

**Complexity**: O(m * n * log n) time, O(n) extra space.

---

## Problem 3: Maximum Side Length of Square with Sum <= Threshold (LC 1292)

**Problem**: Given a matrix and a threshold, find the maximum side length of a square submatrix whose sum is at most threshold.

**Approach**: Build 2D prefix sum. Binary search on the side length, or iterate side lengths and check all positions.

**Key Insight**: Use 2D prefix sum for O(1) submatrix sum queries. The answer is monotonic (if a square of side k works, all smaller squares at that position also work), enabling binary search.

```python
class Solution:
    def maxSideLength(self, mat: list[list[int]], threshold: int) -> int:
        m, n = len(mat), len(mat[0])

        # Build 2D prefix sum (1-indexed)
        pre = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]

        def get_sum(r1: int, c1: int, r2: int, c2: int) -> int:
            # 1-indexed query
            return pre[r2][c2] - pre[r1 - 1][c2] - pre[r2][c1 - 1] + pre[r1 - 1][c1 - 1]

        max_side = 0

        for i in range(1, m + 1):
            for j in range(1, n + 1):
                # Try side length max_side + 1 (greedy: only try to extend)
                k = max_side + 1
                if i >= k and j >= k:
                    total = get_sum(i - k + 1, j - k + 1, i, j)
                    if total <= threshold:
                        max_side = k
        return max_side
```

**Complexity**: O(m*n) time (each cell checked once due to greedy), O(m*n) space for prefix sum.

---

## Problem 4: Count Square Submatrices with All Ones (LC 1277)

**Problem**: Given a binary matrix, count the total number of square submatrices with all ones.

**Approach**: Same DP as Maximal Square. dp[i][j] = side length of largest all-ones square with bottom-right at (i,j). The answer is the sum of all dp[i][j] values.

**Key Insight**: If dp[i][j] = 3, that means there are squares of size 1x1, 2x2, and 3x3 all with bottom-right at (i,j). So dp[i][j] contributes dp[i][j] squares to the total count.

```python
class Solution:
    def countSquares(self, matrix: list[list[int]]) -> int:
        m, n = len(matrix), len(matrix[0])
        dp = [[0] * n for _ in range(m)]
        total = 0

        for i in range(m):
            for j in range(n):
                if matrix[i][j] == 1:
                    if i == 0 or j == 0:
                        dp[i][j] = 1
                    else:
                        dp[i][j] = min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]) + 1
                    total += dp[i][j]
        return total
```

**Complexity**: O(m*n) time, O(m*n) space (or O(n) with rolling array).

---

## Problem 5: Maximal Rectangle (LC 85) - Histogram Applied to 2D

**Problem**: Given a binary matrix, find the largest rectangle containing only 1s.

**Approach**: Reduce to "Largest Rectangle in Histogram" (LC 84) for each row. Build heights array where heights[j] = number of consecutive 1s above (including current row) at column j. Apply the histogram algorithm to each row.

**Key Insight**: Row by row, treat the matrix as a histogram. Use a monotonic stack to find the largest rectangle in each histogram in O(n) time.

```python
class Solution:
    def maximalRectangle(self, matrix: list[list[str]]) -> int:
        if not matrix:
            return 0
        m, n = len(matrix), len(matrix[0])
        heights = [0] * n
        max_area = 0

        for i in range(m):
            # Update heights
            for j in range(n):
                heights[j] = heights[j] + 1 if matrix[i][j] == '1' else 0
            # Find largest rectangle in histogram
            max_area = max(max_area, self._largest_rectangle_in_histogram(heights))
        return max_area

    def _largest_rectangle_in_histogram(self, heights: list[int]) -> int:
        n = len(heights)
        stk = []   # a plain list used as a stack
        max_area = 0

        for i in range(n + 1):
            h = 0 if i == n else heights[i]
            while stk and heights[stk[-1]] > h:
                height = heights[stk.pop()]
                width = i if not stk else (i - stk[-1] - 1)
                max_area = max(max_area, height * width)
            stk.append(i)
        return max_area
```

**Complexity**: O(m*n) time, O(n) space.

---

## Problem 6: Largest 1-Bordered Square (LC 1139)

**Problem**: Find the largest square submatrix whose border is all 1s (interior can be anything).

**Approach**: Precompute for each cell (i,j): consecutive 1s to the left (including itself) and consecutive 1s above (including itself). Then for each cell as the bottom-right corner, check if a square of side k is valid.

**Key Insight**: For a square with bottom-right at (i,j) and side k:
- Bottom row: left[i][j] >= k
- Right column: top[i][j] >= k  
- Top row: left[i-k+1][j] >= k
- Left column: top[i][j-k+1] >= k

```python
class Solution:
    def largest1BorderedSquare(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])

        # left[i][j] = consecutive 1s to the left (including grid[i][j])
        # top[i][j] = consecutive 1s above (including grid[i][j])
        left = [[0] * n for _ in range(m)]
        top = [[0] * n for _ in range(m)]

        for i in range(m):
            for j in range(n):
                if grid[i][j] == 1:
                    left[i][j] = left[i][j - 1] + 1 if j > 0 else 1
                    top[i][j] = top[i - 1][j] + 1 if i > 0 else 1

        max_side = 0

        for i in range(m):
            for j in range(n):
                # Maximum possible side with (i,j) as bottom-right
                max_k = min(left[i][j], top[i][j])

                for k in range(max_k, max_side, -1):
                    # Check top-right corner: left[i-k+1][j] >= k (top row)
                    # Check bottom-left corner: top[i][j-k+1] >= k (left col)
                    if left[i - k + 1][j] >= k and top[i][j - k + 1] >= k:
                        max_side = k
                        break  # Found largest for this cell

        return max_side * max_side
```

**Complexity**: O(m * n * min(m, n)) time worst case, O(m*n) space.

---

## Comparison of Submatrix Techniques

| Problem Type | Technique | Key Formula |
|-------------|-----------|-------------|
| Largest all-1s square | DP: min(top, left, diag) + 1 | dp[i][j] = min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]) + 1 |
| Count all-1s squares | Same DP, sum all dp values | answer = sum of dp[i][j] |
| Largest all-1s rectangle | Histogram + monotonic stack | Per-row histogram, stack for area |
| Largest 1-bordered square | Consecutive 1s left/top arrays | Check 4 borders using precomputed arrays |
| Submatrix with sum constraint | 2D prefix sum | Binary search or greedy on side length |
| Rearrangeable columns | Sort heights per row | Greedy: area = heights[j] * (j+1) |

---

## Template: 2D Prefix Sum for Submatrix Problems

```python
# Build prefix sum
pre = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(1, m + 1):
    for j in range(1, n + 1):
        pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]


# Query sum of submatrix (r1,c1) to (r2,c2) [0-indexed in original]
def query(r1: int, c1: int, r2: int, c2: int) -> int:
    return pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]
```

## Template: Histogram Approach for Row-Based Problems

```python
heights = [0] * n
answer = 0
for i in range(m):
    for j in range(n):
        heights[j] = heights[j] + 1 if matrix[i][j] == '1' else 0
    answer = max(answer, process_histogram(heights))
```
