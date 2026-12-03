# Prefix Sum - Expert Problems

## Problem 1: Maximum Sum Rectangle (2D Kadane's)

**Problem**: Find submatrix with maximum sum.

**Pattern**: Fix left and right columns, compute row sums using prefix, apply Kadane's on 1D.

```java
int maxSumSubmatrix(int[][] matrix, int k) {
    int m = matrix.length, n = matrix[0].length;
    int result = Integer.MIN_VALUE;
    
    for (int left = 0; left < n; left++) {
        int[] rowSum = new int[m];
        for (int right = left; right < n; right++) {
            for (int i = 0; i < m; i++)
                rowSum[i] += matrix[i][right];
            
            // Kadane's or, for "no larger than k", use TreeSet + prefix
            int curr = 0, maxSum = Integer.MIN_VALUE;
            for (int s : rowSum) {
                curr = Math.max(s, curr + s);
                maxSum = Math.max(maxSum, curr);
            }
            result = Math.max(result, maxSum);
        }
    }
    return result;
}
```

---

## Problem 2: XOR Queries of a Subarray (LC 1310)

**Problem**: Answer XOR of subarray [l, r] for multiple queries.

```java
class Solution {
    public int[] xorQueries(int[] arr, int[][] queries) {
        int n = arr.length;
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] ^ arr[i];
        
        int[] result = new int[queries.length];
        for (int i = 0; i < queries.length; i++)
            result[i] = prefix[queries[i][1] + 1] ^ prefix[queries[i][0]];
        return result;
    }
}
```

---

## Problem 3: Count Triplets That Can Form Two Arrays of Equal XOR (LC 1442)

**Problem**: Find triplets (i,j,k) where XOR(arr[i..j-1]) == XOR(arr[j..k]).

**Pattern**: If XOR(i..k) == 0, then XOR(i..j-1) == XOR(j..k) for ANY j in (i,k].

```java
class Solution {
    public int countTriplets(int[] arr) {
        int n = arr.length, result = 0;
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] ^ arr[i];
        
        for (int i = 0; i < n; i++)
            for (int k = i + 1; k < n; k++)
                if (prefix[i] == prefix[k + 1])
                    result += k - i; // any j in (i, k] works
        return result;
    }
}
```

---

## Problem 4: 2D Difference Array for Range Updates

**Problem**: Apply multiple rectangular range additions, then query the final grid.

```java
void add2D(int[][] diff, int r1, int c1, int r2, int c2, int val) {
    diff[r1][c1] += val;
    diff[r1][c2 + 1] -= val;
    diff[r2 + 1][c1] -= val;
    diff[r2 + 1][c2 + 1] += val;
}

int[][] reconstruct2D(int[][] diff, int m, int n) {
    int[][] result = new int[m][n];
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) {
            result[i][j] = diff[i][j];
            if (i > 0) result[i][j] += result[i - 1][j];
            if (j > 0) result[i][j] += result[i][j - 1];
            if (i > 0 && j > 0) result[i][j] -= result[i - 1][j - 1];
        }
    return result;
}
```

---

## Problem 5: Stamping the Grid (LC 2132)

**Problem**: Stamp h×w rectangles on grid cells that are empty. Can stamps overlap. Can you cover all empty cells?

**Pattern**: 2D prefix sum to check if a region is all empty + 2D difference array to mark stamped regions.

```java
class Solution {
    public boolean possibleToStamp(int[][] grid, int stampHeight, int stampWidth) {
        int m = grid.length, n = grid[0].length;
        
        // 2D prefix sum of obstacles
        int[][] prefix = new int[m + 1][n + 1];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                prefix[i + 1][j + 1] = grid[i][j] + prefix[i][j + 1] + prefix[i + 1][j] - prefix[i][j];
        
        // 2D difference array for stamps placed
        int[][] diff = new int[m + 2][n + 2];
        for (int i = 0; i + stampHeight <= m; i++)
            for (int j = 0; j + stampWidth <= n; j++) {
                int r2 = i + stampHeight - 1, c2 = j + stampWidth - 1;
                int sum = prefix[r2 + 1][c2 + 1] - prefix[i][c2 + 1] - prefix[r2 + 1][j] + prefix[i][j];
                if (sum == 0) { // no obstacles → place stamp
                    diff[i][j]++; diff[i][c2 + 1]--;
                    diff[r2 + 1][j]--; diff[r2 + 1][c2 + 1]++;
                }
            }
        
        // Reconstruct stamp coverage
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                if (i > 0) diff[i][j] += diff[i - 1][j];
                if (j > 0) diff[i][j] += diff[i][j - 1];
                if (i > 0 && j > 0) diff[i][j] -= diff[i - 1][j - 1];
                if (grid[i][j] == 0 && diff[i][j] == 0) return false;
            }
        return true;
    }
}
```

---

## Problem 6: Minimum White Tiles After Covering With Carpets (LC 2209)

**Problem**: Cover white tiles with carpets of length `carpetLen`. Minimize remaining white tiles.

**Pattern**: DP with prefix sums for fast range counting.

```java
class Solution {
    public int minimumWhiteTiles(String floor, int numCarpets, int carpetLen) {
        int n = floor.length();
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + (floor.charAt(i) == '1' ? 1 : 0);
        
        // dp[i][j] = min white tiles in floor[0..i-1] using j carpets
        int[][] dp = new int[n + 1][numCarpets + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 0; j <= numCarpets; j++) {
                // Don't use carpet at position i
                dp[i][j] = dp[i - 1][j] + (floor.charAt(i - 1) == '1' ? 1 : 0);
                // Use carpet ending at position i
                if (j > 0) {
                    int start = Math.max(0, i - carpetLen);
                    dp[i][j] = Math.min(dp[i][j], dp[start][j - 1]);
                }
            }
        }
        return dp[n][numCarpets];
    }
}
```
