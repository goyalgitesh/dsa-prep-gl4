# Prefix Sum - Expert Problems

## Problem 1: Maximum Sum Rectangle (2D Kadane's)

**Problem**: Find submatrix with maximum sum.

**Pattern**: Fix left and right columns, compute row sums using prefix, apply Kadane's on 1D.

```cpp
int maxSumSubmatrix(vector<vector<int>>& matrix, int k) {
    int m = matrix.size(), n = matrix[0].size();
    int result = INT_MIN;
    
    for (int left = 0; left < n; left++) {
        vector<int> rowSum(m, 0);
        for (int right = left; right < n; right++) {
            for (int i = 0; i < m; i++)
                rowSum[i] += matrix[i][right];
            
            // Kadane's or, for "no larger than k", use set + prefix
            int curr = 0, maxSum = INT_MIN;
            for (int s : rowSum) {
                curr = max(s, curr + s);
                maxSum = max(maxSum, curr);
            }
            result = max(result, maxSum);
        }
    }
    return result;
}
```

---

## Problem 2: XOR Queries of a Subarray (LC 1310)

**Problem**: Answer XOR of subarray [l, r] for multiple queries.

```cpp
class Solution {
public:
    vector<int> xorQueries(vector<int>& arr, vector<vector<int>>& queries) {
        int n = arr.size();
        vector<int> prefix(n + 1, 0);
        for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] ^ arr[i];
        
        vector<int> result;
        for (auto& q : queries)
            result.push_back(prefix[q[1]+1] ^ prefix[q[0]]);
        return result;
    }
};
```

---

## Problem 3: Count Triplets That Can Form Two Arrays of Equal XOR (LC 1442)

**Problem**: Find triplets (i,j,k) where XOR(arr[i..j-1]) == XOR(arr[j..k]).

**Pattern**: If XOR(i..k) == 0, then XOR(i..j-1) == XOR(j..k) for ANY j in (i,k].

```cpp
class Solution {
public:
    int countTriplets(vector<int>& arr) {
        int n = arr.size(), result = 0;
        vector<int> prefix(n + 1, 0);
        for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] ^ arr[i];
        
        for (int i = 0; i < n; i++)
            for (int k = i + 1; k < n; k++)
                if (prefix[i] == prefix[k+1])
                    result += k - i; // any j in (i, k] works
        return result;
    }
};
```

---

## Problem 4: 2D Difference Array for Range Updates

**Problem**: Apply multiple rectangular range additions, then query the final grid.

```cpp
void add2D(vector<vector<int>>& diff, int r1, int c1, int r2, int c2, int val) {
    diff[r1][c1] += val;
    diff[r1][c2+1] -= val;
    diff[r2+1][c1] -= val;
    diff[r2+1][c2+1] += val;
}

vector<vector<int>> reconstruct2D(vector<vector<int>>& diff, int m, int n) {
    vector<vector<int>> result(m, vector<int>(n));
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) {
            result[i][j] = diff[i][j];
            if (i > 0) result[i][j] += result[i-1][j];
            if (j > 0) result[i][j] += result[i][j-1];
            if (i > 0 && j > 0) result[i][j] -= result[i-1][j-1];
        }
    return result;
}
```

---

## Problem 5: Stamping the Grid (LC 2132)

**Problem**: Stamp h×w rectangles on grid cells that are empty. Can stamps overlap. Can you cover all empty cells?

**Pattern**: 2D prefix sum to check if a region is all empty + 2D difference array to mark stamped regions.

```cpp
class Solution {
public:
    bool possibleToStamp(vector<vector<int>>& grid, int stampHeight, int stampWidth) {
        int m = grid.size(), n = grid[0].size();
        
        // 2D prefix sum of obstacles
        vector<vector<int>> prefix(m+1, vector<int>(n+1, 0));
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                prefix[i+1][j+1] = grid[i][j] + prefix[i][j+1] + prefix[i+1][j] - prefix[i][j];
        
        // 2D difference array for stamps placed
        vector<vector<int>> diff(m+2, vector<int>(n+2, 0));
        for (int i = 0; i + stampHeight <= m; i++)
            for (int j = 0; j + stampWidth <= n; j++) {
                int r2 = i + stampHeight - 1, c2 = j + stampWidth - 1;
                int sum = prefix[r2+1][c2+1] - prefix[i][c2+1] - prefix[r2+1][j] + prefix[i][j];
                if (sum == 0) { // no obstacles → place stamp
                    diff[i][j]++; diff[i][c2+1]--;
                    diff[r2+1][j]--; diff[r2+1][c2+1]++;
                }
            }
        
        // Reconstruct stamp coverage
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                if (i > 0) diff[i][j] += diff[i-1][j];
                if (j > 0) diff[i][j] += diff[i][j-1];
                if (i > 0 && j > 0) diff[i][j] -= diff[i-1][j-1];
                if (grid[i][j] == 0 && diff[i][j] == 0) return false;
            }
        return true;
    }
};
```

---

## Problem 6: Minimum White Tiles After Covering With Carpets (LC 2209)

**Problem**: Cover white tiles with carpets of length `carpetLen`. Minimize remaining white tiles.

**Pattern**: DP with prefix sums for fast range counting.

```cpp
class Solution {
public:
    int minimumWhiteTiles(string floor, int numCarpets, int carpetLen) {
        int n = floor.size();
        vector<int> prefix(n + 1, 0);
        for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + (floor[i] == '1');
        
        // dp[i][j] = min white tiles in floor[0..i-1] using j carpets
        vector<vector<int>> dp(n + 1, vector<int>(numCarpets + 1, 0));
        for (int i = 1; i <= n; i++) {
            for (int j = 0; j <= numCarpets; j++) {
                // Don't use carpet at position i
                dp[i][j] = dp[i-1][j] + (floor[i-1] == '1');
                // Use carpet ending at position i
                if (j > 0) {
                    int start = max(0, i - carpetLen);
                    dp[i][j] = min(dp[i][j], dp[start][j-1]);
                }
            }
        }
        return dp[n][numCarpets];
    }
};
```
