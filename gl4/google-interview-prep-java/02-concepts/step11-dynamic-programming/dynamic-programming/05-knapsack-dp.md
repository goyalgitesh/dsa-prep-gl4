# Dynamic Programming - Knapsack Patterns

## The Knapsack Family

All knapsack problems share: **items with weight/cost + capacity constraint + optimize value**

---

## Type 1: 0/1 Knapsack (Each item used at most once)

### Template
```java
// dp[j] = max value with capacity j
int[] dp = new int[W + 1];
for (int i = 0; i < n; i++) {
    for (int j = W; j >= weight[i]; j--) { // REVERSE order!
        dp[j] = Math.max(dp[j], dp[j - weight[i]] + value[i]);
    }
}
```

**Why reverse?** To prevent using the same item twice. Processing right-to-left ensures dp[j - weight[i]] is from the previous row (without item i).

### Problem: Partition Equal Subset Sum (LC 416)

**State**: dp[j] = can we make sum j using a subset?

```java
class Solution {
    public boolean canPartition(int[] nums) {
        int total = Arrays.stream(nums).sum();
        if (total % 2 != 0) return false;
        int target = total / 2;
        
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;
        
        for (int num : nums) {
            for (int j = target; j >= num; j--) {
                dp[j] = dp[j] || dp[j - num];
            }
        }
        return dp[target];
    }
}
```

### Problem: Target Sum (LC 494)

**Transform**: Find subset with sum = (total + target) / 2

```java
class Solution {
    public int findTargetSumWays(int[] nums, int target) {
        int total = Arrays.stream(nums).sum();
        if ((total + target) % 2 != 0 || total + target < 0) return 0;
        int sum = (total + target) / 2;
        
        int[] dp = new int[sum + 1];
        dp[0] = 1;
        
        for (int num : nums) {
            for (int j = sum; j >= num; j--) {
                dp[j] += dp[j - num];
            }
        }
        return dp[sum];
    }
}
```

### Problem: Last Stone Weight II (LC 1049)

**Insight**: Minimize |S1 - S2| where S1 + S2 = total. Equivalent to making subset sum closest to total/2.

```java
class Solution {
    public int lastStoneWeightII(int[] stones) {
        int total = Arrays.stream(stones).sum();
        int target = total / 2;
        
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;
        
        for (int s : stones) {
            for (int j = target; j >= s; j--) {
                dp[j] = dp[j] || dp[j - s];
            }
        }
        
        for (int j = target; j >= 0; j--) {
            if (dp[j]) return total - 2 * j;
        }
        return total;
    }
}
```

### Problem: Ones and Zeroes (LC 474) - 2D Knapsack

```java
class Solution {
    public int findMaxForm(String[] strs, int m, int n) {
        int[][] dp = new int[m + 1][n + 1];
        
        for (String s : strs) {
            int zeros = 0;
            for (char ch : s.toCharArray()) if (ch == '0') zeros++;
            int ones = s.length() - zeros;
            
            for (int i = m; i >= zeros; i--) {
                for (int j = n; j >= ones; j--) {
                    dp[i][j] = Math.max(dp[i][j], dp[i - zeros][j - ones] + 1);
                }
            }
        }
        return dp[m][n];
    }
}
```

---

## Type 2: Unbounded Knapsack (Each item used unlimited times)

### Template
```java
// dp[j] = max value with capacity j
int[] dp = new int[W + 1];
for (int i = 0; i < n; i++) {
    for (int j = weight[i]; j <= W; j++) { // FORWARD order!
        dp[j] = Math.max(dp[j], dp[j - weight[i]] + value[i]);
    }
}
```

**Why forward?** dp[j - weight[i]] may already include item i in this iteration — that's fine because we can use it multiple times.

### Problem: Coin Change (LC 322) - Unbounded Knapsack (minimize)

```java
class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int coin : coins) {
            for (int j = coin; j <= amount; j++) {
                dp[j] = Math.min(dp[j], dp[j - coin] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}
```

### Problem: Coin Change II (LC 518) - Count combinations

```java
class Solution {
    public int change(int amount, int[] coins) {
        int[] dp = new int[amount + 1];
        dp[0] = 1;
        for (int coin : coins) {          // coins in outer loop = combinations
            for (int j = coin; j <= amount; j++) {
                dp[j] += dp[j - coin];
            }
        }
        return dp[amount];
    }
}
```

### Combinations vs Permutations

```java
// COMBINATIONS (order doesn't matter): coins in outer loop
for (int coin : coins)
    for (int j = coin; j <= amount; j++)
        dp[j] += dp[j - coin];

// PERMUTATIONS (order matters): amount in outer loop
for (int j = 1; j <= amount; j++)
    for (int coin : coins)
        if (j >= coin) dp[j] += dp[j - coin];
```

### Problem: Combination Sum IV (LC 377) - Count permutations

```java
class Solution {
    public int combinationSum4(int[] nums, int target) {
        // Java has no unsigned int: intermediate values may wrap negative, but the
        // two's-complement bits match C++ unsigned, and the final answer fits in int.
        int[] dp = new int[target + 1];
        dp[0] = 1;
        for (int j = 1; j <= target; j++) {
            for (int num : nums) {
                if (j >= num) dp[j] += dp[j - num];
            }
        }
        return dp[target];
    }
}
```

---

## Type 3: Bounded Knapsack (Each item used k times)

### Approach: Binary decomposition — split item with count k into items of size 1, 2, 4, ..., 2^t, remainder. Then run 0/1 knapsack.

```java
static void boundedKnapsack(int[] weights, int[] values, 
                            int[] counts, int W) {
    int[] dp = new int[W + 1];
    
    for (int i = 0; i < weights.length; i++) {
        int cnt = counts[i];
        int k = 1;
        while (cnt > 0) {
            int take = Math.min(k, cnt);
            int w = weights[i] * take;
            int v = values[i] * take;
            for (int j = W; j >= w; j--) {
                dp[j] = Math.max(dp[j], dp[j - w] + v);
            }
            cnt -= take;
            k *= 2;
        }
    }
}
```

---

## Type 4: Multi-dimensional Knapsack

### Problem: Profitable Schemes (LC 879)

**State**: dp[j][k] = number of schemes with at most j members and at least k profit

```java
class Solution {
    public int profitableSchemes(int n, int minProfit, int[] group, int[] profit) {
        final int MOD = 1_000_000_007;
        int[][] dp = new int[n + 1][minProfit + 1];
        dp[0][0] = 1;
        
        for (int i = 0; i < group.length; i++) {
            int g = group[i], p = profit[i];
            for (int j = n; j >= g; j--) {
                for (int k = minProfit; k >= 0; k--) {
                    int newProfit = Math.min(minProfit, k + p);
                    dp[j][newProfit] = (dp[j][newProfit] + dp[j - g][k]) % MOD;
                }
            }
        }
        
        int result = 0;
        for (int j = 0; j <= n; j++) {
            result = (result + dp[j][minProfit]) % MOD;
        }
        return result;
    }
}
```

---

## Problem: Knapsack Reconstruction (Print the items selected)

```java
static void printItems(int[] weights, int[] values, int W) {
    int n = weights.length;
    int[][] dp = new int[n + 1][W + 1];
    
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j <= W; j++) {
            dp[i][j] = dp[i-1][j];
            if (j >= weights[i-1]) {
                dp[i][j] = Math.max(dp[i][j], dp[i-1][j - weights[i-1]] + values[i-1]);
            }
        }
    }
    
    // Backtrack
    List<Integer> selected = new ArrayList<>();
    int j = W;
    for (int i = n; i >= 1; i--) {
        if (dp[i][j] != dp[i-1][j]) {
            selected.add(i - 1);
            j -= weights[i-1];
        }
    }
}
```

---

## Knapsack Decision Guide

| Scenario | Loop Order | Items Loop |
|----------|-----------|------------|
| 0/1: each item once | Capacity **reverse** | Outer |
| Unbounded: item unlimited | Capacity **forward** | Outer |
| Count combinations | Capacity forward | Items **outer** |
| Count permutations | Capacity forward | Capacity **outer** |
| Bounded: item k times | Binary split → 0/1 | Outer |

---

## Problem: Minimum Cost to Fill Bag / Partition Problems

### Partition into K Equal Sum Subsets (LC 698)

**Approach**: Bitmask DP or backtracking with pruning.

```java
class Solution {
    public boolean canPartitionKSubsets(int[] nums, int k) {
        int total = Arrays.stream(nums).sum();
        if (total % k != 0) return false;
        int target = total / k;
        int n = nums.length;
        
        Arrays.sort(nums);                       // ascending, then reverse for descending order
        for (int a = 0, b = n - 1; a < b; a++, b--) { int t = nums[a]; nums[a] = nums[b]; nums[b] = t; }
        if (nums[0] > target) return false;
        
        int[] buckets = new int[k];
        return backtrack(nums, buckets, 0, target);
    }
    
    boolean backtrack(int[] nums, int[] buckets, int idx, int target) {
        if (idx == nums.length) return true;
        
        Set<Integer> tried = new HashSet<>();
        for (int i = 0; i < buckets.length; i++) {
            if (tried.contains(buckets[i])) continue;
            if (buckets[i] + nums[idx] > target) continue;
            
            tried.add(buckets[i]);
            buckets[i] += nums[idx];
            if (backtrack(nums, buckets, idx + 1, target)) return true;
            buckets[i] -= nums[idx];
        }
        return false;
    }
}
```

---

## Problem: Minimum Number of Refueling Stops (LC 871)

**State**: dp[i] = farthest distance with i refueling stops

```java
class Solution {
    public int minRefuelStops(int target, int startFuel, int[][] stations) {
        int n = stations.length;
        long[] dp = new long[n + 1];
        Arrays.fill(dp, startFuel);
        
        for (int i = 0; i < n; i++) {
            for (int j = i; j >= 0; j--) { // reverse: 0/1 knapsack
                if (dp[j] >= stations[i][0]) { // can reach station i
                    dp[j + 1] = Math.max(dp[j + 1], dp[j] + stations[i][1]);
                }
            }
        }
        
        for (int i = 0; i <= n; i++) {
            if (dp[i] >= target) return i;
        }
        return -1;
    }
}
```
