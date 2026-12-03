# Submatrix Problems

## Problem 1: Maximal Square (LC 221)

**Problem**: Given a binary matrix, find the largest square containing only 1s and return its area.

**Approach**: DP where dp[i][j] = side length of the largest square whose bottom-right corner is (i,j).

**Key Insight**: dp[i][j] = min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]) + 1. The square is limited by the smallest of its three adjacent sub-problems (top, left, top-left diagonal).

```cpp
class Solution {
public:
    int maximalSquare(vector<vector<char>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        vector<vector<int>> dp(m, vector<int>(n, 0));
        int maxSide = 0;
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (matrix[i][j] == '1') {
                    if (i == 0 || j == 0) {
                        dp[i][j] = 1;
                    } else {
                        dp[i][j] = min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]}) + 1;
                    }
                    maxSide = max(maxSide, dp[i][j]);
                }
            }
        }
        return maxSide * maxSide;
    }
};
```

**Space-optimized** (single row):

```cpp
class Solution {
public:
    int maximalSquare(vector<vector<char>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        vector<int> dp(n, 0);
        int maxSide = 0, prev = 0;
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                int temp = dp[j];
                if (matrix[i][j] == '1') {
                    if (i == 0 || j == 0) {
                        dp[j] = 1;
                    } else {
                        dp[j] = min({dp[j], dp[j-1], prev}) + 1;
                    }
                    maxSide = max(maxSide, dp[j]);
                } else {
                    dp[j] = 0;
                }
                prev = temp;
            }
        }
        return maxSide * maxSide;
    }
};
```

**Complexity**: O(m*n) time, O(n) space optimized.

---

## Problem 2: Largest Submatrix With Rearrangements (LC 1727)

**Problem**: Given a binary matrix, you can rearrange columns in any order. Find the largest submatrix of all 1s.

**Approach**: For each row, compute the "height" (consecutive 1s above including current row) for each column. Sort heights in non-increasing order. The largest rectangle using the largest k heights has area = heights[k-1] * k.

**Key Insight**: Unlike the histogram problem where column order is fixed, here we can rearrange columns. So sort heights per row and greedily compute max area.

```cpp
class Solution {
public:
    int largestSubmatrix(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        
        // Compute heights: consecutive 1s ending at row i for each column
        for (int i = 1; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (matrix[i][j] == 1) {
                    matrix[i][j] += matrix[i-1][j];
                }
            }
        }
        
        int maxArea = 0;
        for (int i = 0; i < m; i++) {
            // Sort heights in this row in descending order
            vector<int> heights = matrix[i];
            sort(heights.rbegin(), heights.rend());
            
            for (int j = 0; j < n; j++) {
                // Width is j+1 (using j+1 tallest columns)
                // Height is heights[j] (minimum among the j+1 tallest)
                maxArea = max(maxArea, heights[j] * (j + 1));
            }
        }
        return maxArea;
    }
};
```

**Complexity**: O(m * n * log n) time, O(n) extra space.

---

## Problem 3: Maximum Side Length of Square with Sum <= Threshold (LC 1292)

**Problem**: Given a matrix and a threshold, find the maximum side length of a square submatrix whose sum is at most threshold.

**Approach**: Build 2D prefix sum. Binary search on the side length, or iterate side lengths and check all positions.

**Key Insight**: Use 2D prefix sum for O(1) submatrix sum queries. The answer is monotonic (if a square of side k works, all smaller squares at that position also work), enabling binary search.

```cpp
class Solution {
public:
    int maxSideLength(vector<vector<int>>& mat, int threshold) {
        int m = mat.size(), n = mat[0].size();
        
        // Build 2D prefix sum (1-indexed)
        vector<vector<int>> pre(m + 1, vector<int>(n + 1, 0));
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                pre[i][j] = mat[i-1][j-1] + pre[i-1][j] + pre[i][j-1] - pre[i-1][j-1];
            }
        }
        
        auto getSum = [&](int r1, int c1, int r2, int c2) -> int {
            // 1-indexed query
            return pre[r2][c2] - pre[r1-1][c2] - pre[r2][c1-1] + pre[r1-1][c1-1];
        };
        
        int maxSide = 0;
        
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                // Try side length maxSide + 1 (greedy: only try to extend)
                int k = maxSide + 1;
                if (i >= k && j >= k) {
                    int sum = getSum(i - k + 1, j - k + 1, i, j);
                    if (sum <= threshold) {
                        maxSide = k;
                    }
                }
            }
        }
        return maxSide;
    }
};
```

**Complexity**: O(m*n) time (each cell checked once due to greedy), O(m*n) space for prefix sum.

---

## Problem 4: Count Square Submatrices with All Ones (LC 1277)

**Problem**: Given a binary matrix, count the total number of square submatrices with all ones.

**Approach**: Same DP as Maximal Square. dp[i][j] = side length of largest all-ones square with bottom-right at (i,j). The answer is the sum of all dp[i][j] values.

**Key Insight**: If dp[i][j] = 3, that means there are squares of size 1x1, 2x2, and 3x3 all with bottom-right at (i,j). So dp[i][j] contributes dp[i][j] squares to the total count.

```cpp
class Solution {
public:
    int countSquares(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        vector<vector<int>> dp(m, vector<int>(n, 0));
        int total = 0;
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (matrix[i][j] == 1) {
                    if (i == 0 || j == 0) {
                        dp[i][j] = 1;
                    } else {
                        dp[i][j] = min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]}) + 1;
                    }
                    total += dp[i][j];
                }
            }
        }
        return total;
    }
};
```

**Complexity**: O(m*n) time, O(m*n) space (or O(n) with rolling array).

---

## Problem 5: Maximal Rectangle (LC 85) - Histogram Applied to 2D

**Problem**: Given a binary matrix, find the largest rectangle containing only 1s.

**Approach**: Reduce to "Largest Rectangle in Histogram" (LC 84) for each row. Build heights array where heights[j] = number of consecutive 1s above (including current row) at column j. Apply the histogram algorithm to each row.

**Key Insight**: Row by row, treat the matrix as a histogram. Use a monotonic stack to find the largest rectangle in each histogram in O(n) time.

```cpp
class Solution {
public:
    int maximalRectangle(vector<vector<char>>& matrix) {
        if (matrix.empty()) return 0;
        int m = matrix.size(), n = matrix[0].size();
        vector<int> heights(n, 0);
        int maxArea = 0;
        
        for (int i = 0; i < m; i++) {
            // Update heights
            for (int j = 0; j < n; j++) {
                heights[j] = (matrix[i][j] == '1') ? heights[j] + 1 : 0;
            }
            // Find largest rectangle in histogram
            maxArea = max(maxArea, largestRectangleInHistogram(heights));
        }
        return maxArea;
    }
    
private:
    int largestRectangleInHistogram(vector<int>& heights) {
        int n = heights.size();
        stack<int> stk;
        int maxArea = 0;
        
        for (int i = 0; i <= n; i++) {
            int h = (i == n) ? 0 : heights[i];
            while (!stk.empty() && heights[stk.top()] > h) {
                int height = heights[stk.top()];
                stk.pop();
                int width = stk.empty() ? i : (i - stk.top() - 1);
                maxArea = max(maxArea, height * width);
            }
            stk.push(i);
        }
        return maxArea;
    }
};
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

```cpp
class Solution {
public:
    int largest1BorderedSquare(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        
        // left[i][j] = consecutive 1s to the left (including grid[i][j])
        // top[i][j] = consecutive 1s above (including grid[i][j])
        vector<vector<int>> left(m, vector<int>(n, 0));
        vector<vector<int>> top(m, vector<int>(n, 0));
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == 1) {
                    left[i][j] = (j > 0) ? left[i][j-1] + 1 : 1;
                    top[i][j] = (i > 0) ? top[i-1][j] + 1 : 1;
                }
            }
        }
        
        int maxSide = 0;
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                // Maximum possible side with (i,j) as bottom-right
                int maxK = min(left[i][j], top[i][j]);
                
                for (int k = maxK; k > maxSide; k--) {
                    // Check top-right corner: left[i-k+1][j] >= k (top row)
                    // Check bottom-left corner: top[i][j-k+1] >= k (left col)
                    if (left[i - k + 1][j] >= k && top[i][j - k + 1] >= k) {
                        maxSide = k;
                        break; // Found largest for this cell
                    }
                }
            }
        }
        
        return maxSide * maxSide;
    }
};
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

```cpp
// Build prefix sum
vector<vector<int>> pre(m + 1, vector<int>(n + 1, 0));
for (int i = 1; i <= m; i++)
    for (int j = 1; j <= n; j++)
        pre[i][j] = mat[i-1][j-1] + pre[i-1][j] + pre[i][j-1] - pre[i-1][j-1];

// Query sum of submatrix (r1,c1) to (r2,c2) [0-indexed in original]
auto query = [&](int r1, int c1, int r2, int c2) {
    return pre[r2+1][c2+1] - pre[r1][c2+1] - pre[r2+1][c1] + pre[r1][c1];
};
```

## Template: Histogram Approach for Row-Based Problems

```cpp
vector<int> heights(n, 0);
int answer = 0;
for (int i = 0; i < m; i++) {
    for (int j = 0; j < n; j++)
        heights[j] = (matrix[i][j] == '1') ? heights[j] + 1 : 0;
    answer = max(answer, processHistogram(heights));
}
```
