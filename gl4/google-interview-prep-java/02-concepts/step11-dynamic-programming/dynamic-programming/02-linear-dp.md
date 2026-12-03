# Dynamic Programming - Linear DP

## Pattern: Single Sequence

State: `dp[i]` = answer considering elements 0..i

---

## Problem 1: Climbing Stairs (LC 70)

**State**: dp[i] = number of ways to reach step i
**Transition**: dp[i] = dp[i-1] + dp[i-2]

```java
class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int prev2 = 1, prev1 = 2;
        for (int i = 3; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}
```

---

## Problem 2: House Robber (LC 198)

**State**: dp[i] = max money robbing from houses 0..i
**Transition**: dp[i] = max(dp[i-1], dp[i-2] + nums[i])
**Decision**: Skip house i, or rob it (can't rob i-1)

```java
class Solution {
    public int rob(int[] nums) {
        int n = nums.length;
        if (n == 1) return nums[0];
        int prev2 = 0, prev1 = nums[0];
        for (int i = 1; i < n; i++) {
            int curr = Math.max(prev1, prev2 + nums[i]);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}
```

---

## Problem 3: House Robber II (LC 213) - Circular

**Key Insight**: Can't rob both first and last. Run House Robber twice: [0..n-2] and [1..n-1].

```java
class Solution {
    public int rob(int[] nums) {
        int n = nums.length;
        if (n == 1) return nums[0];
        return Math.max(robLinear(nums, 0, n - 2), robLinear(nums, 1, n - 1));
    }
    
    int robLinear(int[] nums, int lo, int hi) {
        int prev2 = 0, prev1 = 0;
        for (int i = lo; i <= hi; i++) {
            int curr = Math.max(prev1, prev2 + nums[i]);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}
```

---

## Problem 4: Maximum Subarray (LC 53) - Kadane's Algorithm

**State**: dp[i] = max subarray sum ending at index i
**Transition**: dp[i] = max(nums[i], dp[i-1] + nums[i])

```java
class Solution {
    public int maxSubArray(int[] nums) {
        int maxSum = nums[0], currSum = nums[0];
        for (int i = 1; i < nums.length; i++) {
            currSum = Math.max(nums[i], currSum + nums[i]);
            maxSum = Math.max(maxSum, currSum);
        }
        return maxSum;
    }
}
```

---

## Problem 5: Maximum Product Subarray (LC 152)

**Key Insight**: Track both max and min (negative * negative = positive).

```java
class Solution {
    public int maxProduct(int[] nums) {
        int maxProd = nums[0], minProd = nums[0], result = nums[0];
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] < 0) { int t = maxProd; maxProd = minProd; minProd = t; }
            maxProd = Math.max(nums[i], maxProd * nums[i]);
            minProd = Math.min(nums[i], minProd * nums[i]);
            result = Math.max(result, maxProd);
        }
        return result;
    }
}
```

---

## Problem 6: Longest Increasing Subsequence (LC 300)

### O(n^2) DP
**State**: dp[i] = length of LIS ending at index i
**Transition**: dp[i] = max(dp[j] + 1) for all j < i where nums[j] < nums[i]

```java
class Solution {
    public int lengthOfLIS(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n];
        Arrays.fill(dp, 1);
        int ans = 1;
        for (int i = 1; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
            }
            ans = Math.max(ans, dp[i]);
        }
        return ans;
    }
}
```

### O(n log n) Patience Sorting
```java
class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;
        for (int num : nums) {
            // lowerBound: first index in tails[0..size) with tails[idx] >= num
            // (hand-written; Arrays.binarySearch gives an arbitrary match / negative insertion point)
            int lo = 0, hi = size;
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (tails[mid] < num) lo = mid + 1; else hi = mid;
            }
            tails[lo] = num;
            if (lo == size) size++;
        }
        return size;
    }
}
```

---

## Problem 7: Number of Longest Increasing Subsequence (LC 673)

**State**: dp[i] = {length, count} of LIS ending at i

```java
class Solution {
    public int findNumberOfLIS(int[] nums) {
        int n = nums.length;
        int[] len = new int[n], cnt = new int[n];
        Arrays.fill(len, 1);
        Arrays.fill(cnt, 1);
        int maxLen = 1;
        
        for (int i = 1; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) {
                    if (len[j] + 1 > len[i]) {
                        len[i] = len[j] + 1;
                        cnt[i] = cnt[j];
                    } else if (len[j] + 1 == len[i]) {
                        cnt[i] += cnt[j];
                    }
                }
            }
            maxLen = Math.max(maxLen, len[i]);
        }
        
        int result = 0;
        for (int i = 0; i < n; i++) {
            if (len[i] == maxLen) result += cnt[i];
        }
        return result;
    }
}
```

---

## Problem 8: Decode Ways (LC 91)

**State**: dp[i] = number of ways to decode s[0..i-1]
**Transition**: Single digit valid → dp[i] += dp[i-1]; Two digits valid → dp[i] += dp[i-2]

```java
class Solution {
    public int numDecodings(String s) {
        int n = s.length();
        if (s.charAt(0) == '0') return 0;
        int prev2 = 1, prev1 = 1; // dp[0]=1, dp[1]=1
        
        for (int i = 2; i <= n; i++) {
            int curr = 0;
            int oneDigit = s.charAt(i-1) - '0';
            int twoDigit = (s.charAt(i-2) - '0') * 10 + (s.charAt(i-1) - '0');
            if (oneDigit >= 1) curr += prev1;
            if (twoDigit >= 10 && twoDigit <= 26) curr += prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}
```

---

## Problem 9: Word Break (LC 139)

**State**: dp[i] = can we segment s[0..i-1]?
**Transition**: dp[i] = true if any dp[j] && s[j..i-1] is in dict

```java
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        int n = s.length();
        boolean[] dp = new boolean[n + 1];
        dp[0] = true;
        
        for (int i = 1; i <= n; i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && dict.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[n];
    }
}
```

---

## Problem 10: Jump Game (LC 55)

**Greedy** (better than DP for this):
```java
class Solution {
    public boolean canJump(int[] nums) {
        int maxReach = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > maxReach) return false;
            maxReach = Math.max(maxReach, i + nums[i]);
        }
        return true;
    }
}
```

---

## Problem 11: Jump Game II (LC 45)

**Greedy BFS approach** (O(n)):
```java
class Solution {
    public int jump(int[] nums) {
        int jumps = 0, currEnd = 0, farthest = 0;
        for (int i = 0; i < nums.length - 1; i++) {
            farthest = Math.max(farthest, i + nums[i]);
            if (i == currEnd) {
                jumps++;
                currEnd = farthest;
            }
        }
        return jumps;
    }
}
```

---

## Problem 12: Coin Change (LC 322)

**State**: dp[amount] = min coins to make amount
**Transition**: dp[i] = min(dp[i - coin] + 1) for each coin

```java
class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int i = 1; i <= amount; i++) {
            for (int coin : coins) {
                if (coin <= i) dp[i] = Math.min(dp[i], dp[i - coin] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}
```

---

## Problem 13: Coin Change II (LC 518) - Count Ways

**State**: dp[amount] = number of ways using coins
**Key**: Process coins in outer loop to avoid counting permutations

```java
class Solution {
    public int change(int amount, int[] coins) {
        int[] dp = new int[amount + 1];
        dp[0] = 1;
        for (int coin : coins) { // outer: each coin considered once
            for (int i = coin; i <= amount; i++) {
                dp[i] += dp[i - coin];
            }
        }
        return dp[amount];
    }
}
```

---

## Problem 14: Perfect Squares (LC 279)

```java
class Solution {
    public int numSquares(int n) {
        int[] dp = new int[n + 1];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[0] = 0;
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j * j <= i; j++) {
                dp[i] = Math.min(dp[i], dp[i - j*j] + 1);
            }
        }
        return dp[n];
    }
}
```

---

## Problem 15: Longest Turbulent Subarray (LC 978)

**State**: Track length of alternating sequence ending at i going up vs down.

```java
class Solution {
    public int maxTurbulenceSize(int[] arr) {
        int n = arr.length;
        int up = 1, down = 1, ans = 1;
        for (int i = 1; i < n; i++) {
            if (arr[i] > arr[i-1]) {
                up = down + 1;
                down = 1;
            } else if (arr[i] < arr[i-1]) {
                down = up + 1;
                up = 1;
            } else {
                up = down = 1;
            }
            ans = Math.max(ans, Math.max(up, down));
        }
        return ans;
    }
}
```

---

## Pattern Summary: Linear DP

| Problem Type | State | Transition |
|-------------|-------|------------|
| Take/Skip | dp[i] = best for 0..i | max(dp[i-1], dp[i-2]+val) |
| Ending at i | dp[i] = best ending at i | Extend or restart |
| Partition | dp[i] = best partitioning 0..i | Try all last partition points |
| Counting | dp[i] = ways for value i | Sum valid transitions |
| Subsequence | dp[i] = LIS ending at i | Max over all valid j < i |
