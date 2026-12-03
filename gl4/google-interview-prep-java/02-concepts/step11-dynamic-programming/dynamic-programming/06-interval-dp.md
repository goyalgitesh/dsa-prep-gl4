# Dynamic Programming - Interval DP

## Pattern: Range/Interval

State: `dp[i][j]` = answer for the subarray/substring from index i to j.
**Key**: Build solutions for larger intervals from smaller ones.

---

## Template

```java
// Fill by increasing length
for (int len = 2; len <= n; len++) {
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        dp[i][j] = worstValue;
        for (int k = i; k < j; k++) { // try all split points
            dp[i][j] = optimize(dp[i][j], dp[i][k] + dp[k + 1][j] + cost(i, j, k));
        }
    }
}
```

**Computation order**: Length 1 → 2 → 3 → ... → n (ensures subproblems ready)

---

## Problem 1: Burst Balloons (LC 312)

**State**: dp[i][j] = max coins from bursting all balloons between i and j (exclusive boundaries)
**Transition**: Last balloon to burst in range is k → dp[i][j] = max(dp[i][k] + dp[k][j] + nums[i]*nums[k]*nums[j])

```java
class Solution {
    public int maxCoins(int[] nums) {
        int n = nums.length;
        int[] balloons = new int[n + 2];
        Arrays.fill(balloons, 1);
        for (int i = 0; i < n; i++) balloons[i + 1] = nums[i];
        n += 2;

        int[][] dp = new int[n][n];

        for (int len = 2; len < n; len++) {
            for (int i = 0; i + len < n; i++) {
                int j = i + len;
                for (int k = i + 1; k < j; k++) {
                    dp[i][j] = Math.max(dp[i][j],
                        dp[i][k] + dp[k][j] + balloons[i] * balloons[k] * balloons[j]);
                }
            }
        }
        return dp[0][n - 1];
    }
}
```

**Key Insight**: Think about which balloon is burst LAST in the range. The last burst sees only the boundaries.

---

## Problem 2: Matrix Chain Multiplication

**State**: dp[i][j] = min multiplications to compute product of matrices i..j
**Transition**: dp[i][j] = min(dp[i][k] + dp[k+1][j] + dim[i]*dim[k+1]*dim[j+1])

```java
static int matrixChainOrder(int[] dims) {
    int n = dims.length - 1; // n matrices
    int[][] dp = new int[n][n];

    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            dp[i][j] = Integer.MAX_VALUE;
            for (int k = i; k < j; k++) {
                dp[i][j] = Math.min(dp[i][j],
                    dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1]);
            }
        }
    }
    return dp[0][n - 1];
}
```

---

## Problem 3: Minimum Cost to Merge Stones (LC 1000)

**State**: dp[i][j] = min cost to merge piles i..j as far as possible
**Constraint**: Must merge exactly k consecutive piles at a time

```java
class Solution {
    public int mergeStones(int[] stones, int k) {
        int n = stones.length;
        if ((n - 1) % (k - 1) != 0) return -1;

        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + stones[i];

        int[][] dp = new int[n][n];

        for (int len = k; len <= n; len++) {
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                dp[i][j] = Integer.MAX_VALUE;
                for (int m = i; m < j; m += k - 1) {
                    dp[i][j] = Math.min(dp[i][j], dp[i][m] + dp[m + 1][j]);
                }
                if ((j - i) % (k - 1) == 0) {
                    dp[i][j] += prefix[j + 1] - prefix[i];
                }
            }
        }
        return dp[0][n - 1];
    }
}
```

---

## Problem 4: Palindrome Partitioning II (LC 132)

**State**: dp[i] = min cuts to partition s[0..i] into palindromes
**Optimization**: Precompute palindrome checks

```java
class Solution {
    public int minCut(String s) {
        int n = s.length();
        boolean[][] isPalin = new boolean[n][n];

        // Precompute palindromes
        for (int len = 1; len <= n; len++) {
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                isPalin[i][j] = (s.charAt(i) == s.charAt(j)) && (len <= 2 || isPalin[i + 1][j - 1]);
            }
        }

        int[] dp = new int[n];
        Arrays.fill(dp, Integer.MAX_VALUE);
        for (int i = 0; i < n; i++) {
            if (isPalin[0][i]) {
                dp[i] = 0;
            } else {
                for (int j = 1; j <= i; j++) {
                    if (isPalin[j][i]) {
                        dp[i] = Math.min(dp[i], dp[j - 1] + 1);
                    }
                }
            }
        }
        return dp[n - 1];
    }
}
```

---

## Problem 5: Longest Palindromic Subsequence (LC 516)

**State**: dp[i][j] = length of longest palindromic subsequence in s[i..j]

```java
class Solution {
    public int longestPalindromeSubseq(String s) {
        int n = s.length();
        int[] dp = new int[n];
        Arrays.fill(dp, 1);

        for (int i = n - 2; i >= 0; i--) {
            int prev = 0;
            for (int j = i + 1; j < n; j++) {
                int temp = dp[j];
                if (s.charAt(i) == s.charAt(j)) {
                    dp[j] = prev + 2;
                } else {
                    dp[j] = Math.max(dp[j], dp[j - 1]);
                }
                prev = temp;
            }
        }
        return dp[n - 1];
    }
}
```

---

## Problem 6: Strange Printer (LC 664)

**State**: dp[i][j] = min turns to print s[i..j]
**Transition**: If s[i] == s[k], we can "extend" the print of s[i] to cover position k for free.

```java
class Solution {
    public int strangePrinter(String s) {
        int n = s.length();
        int[][] dp = new int[n][n];

        for (int i = n - 1; i >= 0; i--) {
            dp[i][i] = 1;
            for (int j = i + 1; j < n; j++) {
                dp[i][j] = dp[i + 1][j] + 1; // print s[i] alone
                for (int k = i + 1; k <= j; k++) {
                    if (s.charAt(k) == s.charAt(i)) {
                        dp[i][j] = Math.min(dp[i][j], dp[i + 1][k] + (k + 1 <= j ? dp[k + 1][j] : 0));
                    }
                }
            }
        }
        return dp[0][n - 1];
    }
}
```

---

## Problem 7: Minimum Score Triangulation (LC 1039)

**State**: dp[i][j] = min score to triangulate polygon vertices i..j
**Transition**: Pick vertex k between i and j to form triangle (i, k, j)

```java
class Solution {
    public int minScoreTriangulation(int[] values) {
        int n = values.length;
        int[][] dp = new int[n][n];

        for (int len = 3; len <= n; len++) {
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                dp[i][j] = Integer.MAX_VALUE;
                for (int k = i + 1; k < j; k++) {
                    dp[i][j] = Math.min(dp[i][j],
                        dp[i][k] + dp[k][j] + values[i] * values[k] * values[j]);
                }
            }
        }
        return dp[0][n - 1];
    }
}
```

---

## Problem 8: Predict the Winner (LC 486) / Stone Game

**State**: dp[i][j] = max score difference (current player - opponent) for stones i..j

```java
class Solution {
    public boolean predictTheWinner(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n];
        for (int i = 0; i < n; i++) dp[i] = nums[i];

        for (int len = 2; len <= n; len++) {
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                dp[i] = Math.max(nums[i] - dp[i + 1], nums[j] - dp[i]);
                // Note: dp[i+1] = dp[i+1][j], dp[i] = dp[i][j-1] from prev iteration
            }
        }
        return dp[0] >= 0;
    }
}
```

---

## Problem 9: Minimum Insertion to Make Palindrome (LC 1312)

**Insight**: Answer = n - LPS(s) (where LPS = Longest Palindromic Subsequence)

```java
class Solution {
    public int minInsertions(String s) {
        int n = s.length();
        int[] dp = new int[n];
        Arrays.fill(dp, 1);

        for (int i = n - 2; i >= 0; i--) {
            int prev = 0;
            for (int j = i + 1; j < n; j++) {
                int temp = dp[j];
                if (s.charAt(i) == s.charAt(j)) dp[j] = prev + 2;
                else dp[j] = Math.max(dp[j], dp[j - 1]);
                prev = temp;
            }
        }
        return n - dp[n - 1];
    }
}
```

---

## Problem 10: Optimal BST / Encoding

### Minimum Cost to Build BST

**State**: dp[i][j] = min search cost for keys i..j
**Transition**: Try each key k as root: dp[i][j] = min(dp[i][k-1] + dp[k+1][j] + sum(freq[i..j]))

---

## Interval DP Identification

- "Merge/split operations on contiguous elements"
- "Game theory with choices from ends"
- "Palindrome-related on substrings"
- "Parenthesization / ordering of operations"
- "Polygon triangulation"
- "Optimal partition of a sequence"

## Interval DP Summary

| Problem Type | Split Logic | Complexity |
|-------------|-------------|------------|
| Matrix Chain | Split between i and j | O(n^3) |
| Burst Balloons | Last element in range | O(n^3) |
| Merge Stones | Split at k-1 intervals | O(n^3) |
| Palindrome | Match ends or split | O(n^2) |
| Game Theory | Take from left or right | O(n^2) |
| Triangulation | Pick middle vertex | O(n^3) |
