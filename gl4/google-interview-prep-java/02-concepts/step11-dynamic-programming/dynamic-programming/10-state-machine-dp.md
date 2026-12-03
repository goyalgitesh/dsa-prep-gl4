# Dynamic Programming - State Machine DP

## Pattern: Finite State Transitions

Model the problem as a finite automaton where:
- States represent "modes" or "phases" of the process
- Transitions happen based on input/choices
- dp[i][state] = optimal value at position i in given state

---

## Classic Example: Stock Trading Problems

### Problem 1: Best Time to Buy and Sell Stock (LC 121) - One Transaction

```java
class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE, maxProfit = 0;
        for (int p : prices) {
            minPrice = Math.min(minPrice, p);
            maxProfit = Math.max(maxProfit, p - minPrice);
        }
        return maxProfit;
    }
}
```

### Problem 2: Best Time Buy/Sell II (LC 122) - Unlimited Transactions

```java
class Solution {
    public int maxProfit(int[] prices) {
        int profit = 0;
        for (int i = 1; i < prices.length; i++) {
            profit += Math.max(0, prices[i] - prices[i - 1]);
        }
        return profit;
    }
}
```

### Problem 3: Best Time Buy/Sell III (LC 123) - At Most 2 Transactions

**State machine**: hold1, sold1, hold2, sold2

```java
class Solution {
    public int maxProfit(int[] prices) {
        int buy1 = Integer.MIN_VALUE, sell1 = 0;
        int buy2 = Integer.MIN_VALUE, sell2 = 0;

        for (int p : prices) {
            buy1 = Math.max(buy1, -p);          // buy first stock
            sell1 = Math.max(sell1, buy1 + p);   // sell first stock
            buy2 = Math.max(buy2, sell1 - p);    // buy second stock
            sell2 = Math.max(sell2, buy2 + p);   // sell second stock
        }
        return sell2;
    }
}
```

### Problem 4: Best Time Buy/Sell IV (LC 188) - At Most k Transactions

**State**: dp[j][0] = max profit with j transactions completed, not holding
         dp[j][1] = max profit with j transactions completed, holding

```java
class Solution {
    public int maxProfit(int k, int[] prices) {
        if (k >= prices.length / 2) {
            int profit = 0;
            for (int i = 1; i < prices.length; i++)
                profit += Math.max(0, prices[i] - prices[i - 1]);
            return profit;
        }

        int[] buy = new int[k + 1], sell = new int[k + 1];
        Arrays.fill(buy, Integer.MIN_VALUE);

        for (int p : prices) {
            for (int j = 1; j <= k; j++) {
                buy[j] = Math.max(buy[j], sell[j - 1] - p);
                sell[j] = Math.max(sell[j], buy[j] + p);
            }
        }
        return sell[k];
    }
}
```

### Problem 5: Best Time Buy/Sell with Cooldown (LC 309)

**States**: hold, sold (just sold, must cooldown next), rest (can buy)

```java
class Solution {
    public int maxProfit(int[] prices) {
        // Integer.MIN_VALUE + p is safe here (p >= 0), but avoid subtracting from it
        int hold = Integer.MIN_VALUE, sold = 0, rest = 0;

        for (int p : prices) {
            int prevSold = sold;
            sold = hold + p;         // sell: was holding, now sold
            hold = Math.max(hold, rest - p); // buy: was resting, now holding
            rest = Math.max(rest, prevSold);  // rest: was sold (cooldown) or resting
        }
        return Math.max(sold, rest);
    }
}
```

### Problem 6: Best Time Buy/Sell with Transaction Fee (LC 714)

**States**: hold, cash

```java
class Solution {
    public int maxProfit(int[] prices, int fee) {
        int hold = -prices[0], cash = 0;

        for (int i = 1; i < prices.length; i++) {
            hold = Math.max(hold, cash - prices[i]);
            cash = Math.max(cash, hold + prices[i] - fee);
        }
        return cash;
    }
}
```

---

## State Machine Diagram for Stock Problems

```
                buy(-price)
    [REST] ─────────────────► [HOLD]
      ▲                          │
      │                          │ sell(+price)
      │ cooldown                 │
      │                          ▼
    [COOLDOWN] ◄─────────────── [SOLD]
```

---

## Problem 7: Paint House (LC 256)

**States**: 3 colors (Red, Blue, Green)
**Transition**: Each house must be different color from previous

```java
class Solution {
    public int minCost(int[][] costs) {
        int r = 0, g = 0, b = 0;
        for (int[] c : costs) {
            int nr = c[0] + Math.min(g, b);
            int ng = c[1] + Math.min(r, b);
            int nb = c[2] + Math.min(r, g);
            r = nr; g = ng; b = nb;
        }
        return Math.min(r, Math.min(g, b));
    }
}
```

### Paint House II (LC 265) - k colors, O(nk) solution

```java
class Solution {
    public int minCostII(int[][] costs) {
        int n = costs.length, k = costs[0].length;
        int min1 = 0, min2 = 0, minIdx = -1;

        for (int[] cost : costs) {
            int newMin1 = Integer.MAX_VALUE, newMin2 = Integer.MAX_VALUE, newMinIdx = -1;
            for (int j = 0; j < k; j++) {
                int val = cost[j] + (j == minIdx ? min2 : min1);
                if (val < newMin1) {
                    newMin2 = newMin1;
                    newMin1 = val;
                    newMinIdx = j;
                } else if (val < newMin2) {
                    newMin2 = val;
                }
            }
            min1 = newMin1; min2 = newMin2; minIdx = newMinIdx;
        }
        return min1;
    }
}
```

---

## Problem 8: Flip String to Monotone Increasing (LC 926)

**States**: "in zeros" (haven't seen a 1 yet) vs "in ones" (committed to ones)

```java
class Solution {
    public int minFlipsMonoIncr(String s) {
        int flipToZero = 0; // cost to make everything so far all 0s
        int flipToOne = 0;  // cost to make everything so far end with 1s

        for (char c : s.toCharArray()) {
            if (c == '0') {
                // flipToZero stays same (already 0)
                flipToOne = Math.min(flipToZero, flipToOne) + 1; // flip this 0 to 1
            } else {
                flipToOne = Math.min(flipToZero, flipToOne); // already 1, no flip
                flipToZero++; // flip this 1 to 0
            }
        }
        return Math.min(flipToZero, flipToOne);
    }
}
```

---

## Problem 9: Student Attendance Record II (LC 552)

**States**: (absences so far: 0 or 1) × (consecutive lates: 0, 1, or 2)
Total 6 states.

```java
class Solution {
    public int checkRecord(int n) {
        final int MOD = 1_000_000_007;
        // dp[a][l] = count with 'a' absences and 'l' consecutive lates ending here
        // a in {0, 1}, l in {0, 1, 2}
        long[][] dp = {{1, 0, 0}, {0, 0, 0}}; // base: empty string

        for (int i = 0; i < n; i++) {
            long[][] ndp = new long[2][3];
            for (int a = 0; a < 2; a++) {
                for (int l = 0; l < 3; l++) {
                    if (dp[a][l] == 0) continue;
                    // Add 'P' (present): resets consecutive lates
                    ndp[a][0] = (ndp[a][0] + dp[a][l]) % MOD;
                    // Add 'A' (absent): resets consecutive lates, increments absences
                    if (a == 0) ndp[1][0] = (ndp[1][0] + dp[a][l]) % MOD;
                    // Add 'L' (late): increments consecutive lates
                    if (l < 2) ndp[a][l + 1] = (ndp[a][l + 1] + dp[a][l]) % MOD;
                }
            }
            dp = ndp;
        }

        long ans = 0;
        for (int a = 0; a < 2; a++)
            for (int l = 0; l < 3; l++)
                ans = (ans + dp[a][l]) % MOD;
        return (int) ans;
    }
}
```

---

## Problem 10: Maximum Length of Repeated Subarray (LC 718)

Not exactly state machine, but uses rolling state concept:

```java
class Solution {
    public int findLength(int[] nums1, int[] nums2) {
        int m = nums1.length, n = nums2.length;
        int[] dp = new int[n + 1];
        int ans = 0;

        for (int i = 1; i <= m; i++) {
            for (int j = n; j >= 1; j--) {
                dp[j] = (nums1[i - 1] == nums2[j - 1]) ? dp[j - 1] + 1 : 0;
                ans = Math.max(ans, dp[j]);
            }
        }
        return ans;
    }
}
```

---

## Problem 11: Delete and Earn (LC 740)

**Transform**: Group by value, becomes House Robber on sorted unique values.

```java
class Solution {
    public int deleteAndEarn(int[] nums) {
        int maxVal = Arrays.stream(nums).max().getAsInt();
        int[] earn = new int[maxVal + 1];
        for (int num : nums) earn[num] += num;

        // House Robber on earn array
        int prev2 = 0, prev1 = 0;
        for (int i = 1; i <= maxVal; i++) {
            int curr = Math.max(prev1, prev2 + earn[i]);
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}
```

---

## State Machine DP Summary

| Problem Type | States | Transitions |
|-------------|--------|-------------|
| Stock (cooldown) | hold/sold/rest | buy/sell/wait |
| Stock (k transactions) | k × {hold/cash} | buy uses transaction |
| Paint House | k colors | Different from prev |
| Attendance | (absences, consecutive_lates) | P/A/L |
| Monotone string | in_zeros/in_ones | Flip or keep |

### Key Insight:
Draw the state machine diagram first. Identify:
1. What are the possible states?
2. What causes transitions?
3. What's the cost/reward of each transition?

Then: `dp[i][state] = best(dp[i-1][prev_states] + transition_cost)`
