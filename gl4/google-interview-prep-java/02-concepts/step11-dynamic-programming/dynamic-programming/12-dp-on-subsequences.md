# Dynamic Programming - Subsequence & Partition DP

## Pattern 1: Subsequence DP

---

## Problem 1: Longest Increasing Subsequence Variants

### Longest Bitonic Subsequence
LIS from left + LDS from right (or LIS from right).

```java
static int longestBitonicSubsequence(int[] nums) {
    int n = nums.length;
    int[] lis = new int[n], lds = new int[n];
    Arrays.fill(lis, 1);
    Arrays.fill(lds, 1);

    for (int i = 1; i < n; i++)
        for (int j = 0; j < i; j++)
            if (nums[j] < nums[i]) lis[i] = Math.max(lis[i], lis[j] + 1);

    for (int i = n - 2; i >= 0; i--)
        for (int j = n - 1; j > i; j--)
            if (nums[j] < nums[i]) lds[i] = Math.max(lds[i], lds[j] + 1);

    int ans = 0;
    for (int i = 0; i < n; i++)
        ans = Math.max(ans, lis[i] + lds[i] - 1);
    return ans;
}
```

### Russian Doll Envelopes (LC 354)
Sort by width asc, then height desc. LIS on heights.

```java
class Solution {
    public int maxEnvelopes(int[][] envelopes) {
        Arrays.sort(envelopes, (a, b) ->
            a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(b[1], a[1]));

        int[] tails = new int[envelopes.length];
        int size = 0;
        for (int[] e : envelopes) {
            int idx = lowerBound(tails, size, e[1]);
            tails[idx] = e[1];
            if (idx == size) size++;
        }
        return size;
    }

    // first index in [0, size) with tails[idx] >= target (like C++ lower_bound)
    private int lowerBound(int[] tails, int size, int target) {
        int lo = 0, hi = size;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (tails[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}
```

### Longest String Chain (LC 1048)

```java
class Solution {
    public int longestStrChain(String[] words) {
        Arrays.sort(words, (a, b) -> Integer.compare(a.length(), b.length()));

        Map<String, Integer> dp = new HashMap<>();
        int ans = 1;

        for (String word : words) {
            dp.put(word, 1);
            for (int i = 0; i < word.length(); i++) {
                String pred = word.substring(0, i) + word.substring(i + 1);
                if (dp.containsKey(pred)) {
                    dp.put(word, Math.max(dp.get(word), dp.get(pred) + 1));
                }
            }
            ans = Math.max(ans, dp.get(word));
        }
        return ans;
    }
}
```

---

## Problem 2: Distinct Subsequences II (LC 940)

**Problem**: Count distinct subsequences of string s.

```java
class Solution {
    public int distinctSubseqII(String s) {
        final int MOD = 1_000_000_007;
        int n = s.length();
        long[] dp = new long[n + 1];
        dp[0] = 1; // empty subsequence
        int[] last = new int[26];
        Arrays.fill(last, -1);

        for (int i = 1; i <= n; i++) {
            dp[i] = (2 * dp[i - 1]) % MOD;
            int c = s.charAt(i - 1) - 'a';
            if (last[c] != -1) {
                dp[i] = (dp[i] - dp[last[c]] + MOD) % MOD;
            }
            last[c] = i - 1;
        }
        return (int) ((dp[n] - 1 + MOD) % MOD); // subtract empty subsequence
    }
}
```

---

## Pattern 2: Partition DP

State: dp[i] = optimal way to partition array[0..i-1]

---

## Problem 3: Palindrome Partitioning II (LC 132)

Already covered in interval DP. Linear DP approach:

```java
class Solution {
    int[] dp;
    String s;
    int n;

    public int minCut(String s) {
        this.s = s;
        n = s.length();
        dp = new int[n];
        Arrays.fill(dp, Integer.MAX_VALUE);

        for (int i = 0; i < n; i++) {
            expand(i, i);     // odd length
            expand(i, i + 1); // even length
        }
        return dp[n - 1];
    }

    // Expand palindromes from each center
    private void expand(int l, int r) {
        while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) {
            dp[r] = (l == 0) ? 0 : Math.min(dp[r], dp[l - 1] + 1);
            l--; r++;
        }
    }
}
```

---

## Problem 4: Partition Array for Maximum Sum (LC 1043)

**State**: dp[i] = max sum partitioning arr[0..i-1] into subarrays of length <= k

```java
class Solution {
    public int maxSumAfterPartitioning(int[] arr, int k) {
        int n = arr.length;
        int[] dp = new int[n + 1];

        for (int i = 1; i <= n; i++) {
            int maxVal = 0;
            for (int j = 1; j <= Math.min(i, k); j++) {
                maxVal = Math.max(maxVal, arr[i - j]);
                dp[i] = Math.max(dp[i], dp[i - j] + maxVal * j);
            }
        }
        return dp[n];
    }
}
```

---

## Problem 5: Split Array Largest Sum (LC 410)

**State**: dp[i][j] = minimize the largest sum when splitting first i elements into j groups
**Better approach**: Binary search on answer.

```java
class Solution {
    public int splitArray(int[] nums, int k) {
        int lo = Arrays.stream(nums).max().getAsInt();
        int hi = Arrays.stream(nums).sum();

        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canSplit(nums, k, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    boolean canSplit(int[] nums, int k, int maxSum) {
        int groups = 1, currSum = 0;
        for (int num : nums) {
            if (currSum + num > maxSum) {
                groups++;
                currSum = num;
            } else {
                currSum += num;
            }
        }
        return groups <= k;
    }
}
```

**DP approach** (for interview discussion):
```java
static int splitArray(int[] nums, int k) {
    int n = nums.length;
    int[] prefix = new int[n + 1];
    for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];

    int[][] dp = new int[n + 1][k + 1];
    for (int[] row : dp) Arrays.fill(row, Integer.MAX_VALUE);
    dp[0][0] = 0;

    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= Math.min(i, k); j++) {
            for (int m = j - 1; m < i; m++) {
                dp[i][j] = Math.min(dp[i][j], Math.max(dp[m][j - 1], prefix[i] - prefix[m]));
            }
        }
    }
    return dp[n][k];
}
```

---

## Problem 6: Minimum Difficulty of Job Schedule (LC 1335)

**State**: dp[i][d] = min difficulty scheduling first i jobs in d days

```java
class Solution {
    public int minDifficulty(int[] jobDifficulty, int d) {
        int n = jobDifficulty.length;
        if (n < d) return -1;

        int[][] dp = new int[d + 1][n + 1];
        for (int[] row : dp) Arrays.fill(row, Integer.MAX_VALUE);
        dp[0][0] = 0;

        for (int day = 1; day <= d; day++) {
            for (int i = day; i <= n; i++) {
                int maxDiff = 0;
                for (int j = i; j >= day; j--) {
                    maxDiff = Math.max(maxDiff, jobDifficulty[j - 1]);
                    if (dp[day - 1][j - 1] != Integer.MAX_VALUE) {
                        dp[day][i] = Math.min(dp[day][i], dp[day - 1][j - 1] + maxDiff);
                    }
                }
            }
        }
        return dp[d][n];
    }
}
```

---

## Problem 7: Largest Sum of Averages (LC 813)

**State**: dp[i][k] = max sum of averages partitioning first i elements into k groups

```java
class Solution {
    public double largestSumOfAverages(int[] nums, int k) {
        int n = nums.length;
        double[] prefix = new double[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];

        double[] dp = new double[n + 1];
        for (int i = 1; i <= n; i++) dp[i] = prefix[i] / i;

        for (int groups = 2; groups <= k; groups++) {
            double[] ndp = new double[n + 1];
            for (int i = groups; i <= n; i++) {
                for (int j = groups - 1; j < i; j++) {
                    double avg = (prefix[i] - prefix[j]) / (i - j);
                    ndp[i] = Math.max(ndp[i], dp[j] + avg);
                }
            }
            dp = ndp;
        }
        return dp[n];
    }
}
```

---

## Problem 8: Minimum Cost to Cut a Stick (LC 1547)

**State**: dp[i][j] = min cost to make all cuts between cut[i] and cut[j]

```java
class Solution {
    public int minCost(int n, int[] cutsIn) {
        // copy with sentinels 0 and n (avoids mutating the input / fixed-size array)
        int[] cuts = new int[cutsIn.length + 2];
        System.arraycopy(cutsIn, 0, cuts, 0, cutsIn.length);
        cuts[cutsIn.length] = 0;
        cuts[cutsIn.length + 1] = n;
        Arrays.sort(cuts);

        int m = cuts.length;
        int[][] dp = new int[m][m];

        for (int len = 2; len < m; len++) {
            for (int i = 0; i + len < m; i++) {
                int j = i + len;
                dp[i][j] = Integer.MAX_VALUE;
                for (int k = i + 1; k < j; k++) {
                    dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k][j] + cuts[j] - cuts[i]);
                }
            }
        }
        return dp[0][m - 1];
    }
}
```

---

## Problem 9: Maximum Number of Events That Can Be Attended II (LC 1751)

**State**: dp[i][j] = max value attending j events from events[i..n-1]
**Optimization**: Binary search for next non-overlapping event.

```java
class Solution {
    public int maxValue(int[][] events, int k) {
        Arrays.sort(events, (a, b) -> Integer.compare(a[0], b[0]));
        int n = events.length;
        int[][] dp = new int[n + 1][k + 1];

        for (int i = n - 1; i >= 0; i--) {
            // Binary search for next event starting after events[i] ends
            int next = upperBound(events, i, events[i][1]);

            for (int j = 1; j <= k; j++) {
                dp[i][j] = Math.max(dp[i + 1][j], // skip this event
                              dp[next][j - 1] + events[i][2]); // attend this event
            }
        }
        return dp[0][k];
    }

    // first index in [from, n) with events[idx][0] > endDay (like C++ upper_bound)
    private int upperBound(int[][] events, int from, int endDay) {
        int lo = from, hi = events.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (events[mid][0] <= endDay) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}
```

---

## Problem 10: Number of Ways to Divide Array into Increasing Subsequences

### Minimum Operations to Make Array Non-Decreasing (Partitioning variant)

---

## Partition DP Summary

| Problem Type | State | Transition |
|-------------|-------|------------|
| Min cuts/cost | dp[i] | Try all last partition endpoints |
| k partitions | dp[i][k] | Try all split points for last group |
| Partition + constraint | dp[i] | Only valid partition points |
| Interval partition | dp[i][j] | Try all cut points in range |

### Key Optimization Techniques for Partition DP:
1. **Binary search on answer** (Split Array Largest Sum)
2. **Monotonic queue** when partition cost has sliding window structure
3. **Knuth's optimization** when optimal split is monotone
4. **Convex Hull Trick** when cost decomposes into products
