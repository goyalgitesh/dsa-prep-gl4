# Dynamic Programming - State Machine DP

## Pattern: Finite State Transitions

Model the problem as a finite automaton where:
- States represent "modes" or "phases" of the process
- Transitions happen based on input/choices
- dp[i][state] = optimal value at position i in given state

---

## Classic Example: Stock Trading Problems

### Problem 1: Best Time to Buy and Sell Stock (LC 121) - One Transaction

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        minPrice, maxProfit = float('inf'), 0
        for p in prices:
            minPrice = min(minPrice, p)
            maxProfit = max(maxProfit, p - minPrice)
        return maxProfit
```

### Problem 2: Best Time Buy/Sell II (LC 122) - Unlimited Transactions

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        profit = 0
        for i in range(1, len(prices)):
            profit += max(0, prices[i] - prices[i-1])
        return profit
```

### Problem 3: Best Time Buy/Sell III (LC 123) - At Most 2 Transactions

**State machine**: hold1, sold1, hold2, sold2

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        buy1, sell1 = float('-inf'), 0
        buy2, sell2 = float('-inf'), 0

        for p in prices:
            buy1 = max(buy1, -p)          # buy first stock
            sell1 = max(sell1, buy1 + p)   # sell first stock
            buy2 = max(buy2, sell1 - p)    # buy second stock
            sell2 = max(sell2, buy2 + p)   # sell second stock
        return sell2
```

### Problem 4: Best Time Buy/Sell IV (LC 188) - At Most k Transactions

**State**: dp[j][0] = max profit with j transactions completed, not holding
         dp[j][1] = max profit with j transactions completed, holding

```python
class Solution:
    def maxProfit(self, k: int, prices: list[int]) -> int:
        if k >= len(prices) // 2:
            profit = 0
            for i in range(1, len(prices)):
                profit += max(0, prices[i] - prices[i-1])
            return profit

        buy = [float('-inf')] * (k + 1)
        sell = [0] * (k + 1)

        for p in prices:
            for j in range(1, k + 1):
                buy[j] = max(buy[j], sell[j-1] - p)
                sell[j] = max(sell[j], buy[j] + p)
        return sell[k]
```

### Problem 5: Best Time Buy/Sell with Cooldown (LC 309)

**States**: hold, sold (just sold, must cooldown next), rest (can buy)

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        hold, sold, rest = float('-inf'), 0, 0

        for p in prices:
            prevSold = sold
            sold = hold + p               # sell: was holding, now sold
            hold = max(hold, rest - p)    # buy: was resting, now holding
            rest = max(rest, prevSold)    # rest: was sold (cooldown) or resting
        return max(sold, rest)
```

### Problem 6: Best Time Buy/Sell with Transaction Fee (LC 714)

**States**: hold, cash

```python
class Solution:
    def maxProfit(self, prices: list[int], fee: int) -> int:
        hold, cash = -prices[0], 0

        for i in range(1, len(prices)):
            hold = max(hold, cash - prices[i])
            cash = max(cash, hold + prices[i] - fee)
        return cash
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

```python
class Solution:
    def minCost(self, costs: list[list[int]]) -> int:
        r = g = b = 0
        for c in costs:
            nr = c[0] + min(g, b)
            ng = c[1] + min(r, b)
            nb = c[2] + min(r, g)
            r, g, b = nr, ng, nb
        return min(r, g, b)
```

### Paint House II (LC 265) - k colors, O(nk) solution

```python
class Solution:
    def minCostII(self, costs: list[list[int]]) -> int:
        n, k = len(costs), len(costs[0])
        min1, min2, minIdx = 0, 0, -1

        for cost in costs:
            newMin1, newMin2, newMinIdx = float('inf'), float('inf'), -1
            for j in range(k):
                val = cost[j] + (min2 if j == minIdx else min1)
                if val < newMin1:
                    newMin2 = newMin1
                    newMin1 = val
                    newMinIdx = j
                elif val < newMin2:
                    newMin2 = val
            min1, min2, minIdx = newMin1, newMin2, newMinIdx
        return min1
```

---

## Problem 8: Flip String to Monotone Increasing (LC 926)

**States**: "in zeros" (haven't seen a 1 yet) vs "in ones" (committed to ones)

```python
class Solution:
    def minFlipsMonoIncr(self, s: str) -> int:
        flipToZero = 0  # cost to make everything so far all 0s
        flipToOne = 0   # cost to make everything so far end with 1s

        for c in s:
            if c == '0':
                # flipToZero stays same (already 0)
                flipToOne = min(flipToZero, flipToOne) + 1  # flip this 0 to 1
            else:
                flipToOne = min(flipToZero, flipToOne)  # already 1, no flip
                flipToZero += 1  # flip this 1 to 0
        return min(flipToZero, flipToOne)
```

---

## Problem 9: Student Attendance Record II (LC 552)

**States**: (absences so far: 0 or 1) × (consecutive lates: 0, 1, or 2)
Total 6 states.

```python
class Solution:
    def checkRecord(self, n: int) -> int:
        MOD = 10**9 + 7  # Python ints don't overflow; MOD keeps numbers small
        # dp[a][l] = count with 'a' absences and 'l' consecutive lates ending here
        # a in {0, 1}, l in {0, 1, 2}
        dp = [[1, 0, 0], [0, 0, 0]]  # base: empty string

        for i in range(n):
            ndp = [[0] * 3 for _ in range(2)]
            for a in range(2):
                for l in range(3):
                    if dp[a][l] == 0:
                        continue
                    # Add 'P' (present): resets consecutive lates
                    ndp[a][0] = (ndp[a][0] + dp[a][l]) % MOD
                    # Add 'A' (absent): resets consecutive lates, increments absences
                    if a == 0:
                        ndp[1][0] = (ndp[1][0] + dp[a][l]) % MOD
                    # Add 'L' (late): increments consecutive lates
                    if l < 2:
                        ndp[a][l+1] = (ndp[a][l+1] + dp[a][l]) % MOD
            dp = ndp

        ans = 0
        for a in range(2):
            for l in range(3):
                ans = (ans + dp[a][l]) % MOD
        return ans
```

---

## Problem 10: Maximum Length of Repeated Subarray (LC 718)

Not exactly state machine, but uses rolling state concept:

```python
class Solution:
    def findLength(self, nums1: list[int], nums2: list[int]) -> int:
        m, n = len(nums1), len(nums2)
        dp = [0] * (n + 1)
        ans = 0

        for i in range(1, m + 1):
            for j in range(n, 0, -1):
                dp[j] = dp[j-1] + 1 if nums1[i-1] == nums2[j-1] else 0
                ans = max(ans, dp[j])
        return ans
```

---

## Problem 11: Delete and Earn (LC 740)

**Transform**: Group by value, becomes House Robber on sorted unique values.

```python
class Solution:
    def deleteAndEarn(self, nums: list[int]) -> int:
        maxVal = max(nums)
        earn = [0] * (maxVal + 1)
        for num in nums:
            earn[num] += num

        # House Robber on earn array
        prev2 = prev1 = 0
        for i in range(1, maxVal + 1):
            curr = max(prev1, prev2 + earn[i])
            prev2 = prev1
            prev1 = curr
        return prev1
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
