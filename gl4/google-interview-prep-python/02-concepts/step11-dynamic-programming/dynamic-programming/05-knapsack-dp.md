# Dynamic Programming - Knapsack Patterns

## The Knapsack Family

All knapsack problems share: **items with weight/cost + capacity constraint + optimize value**

---

## Type 1: 0/1 Knapsack (Each item used at most once)

### Template
```python
# dp[j] = max value with capacity j
dp = [0] * (W + 1)
for i in range(n):
    for j in range(W, weight[i] - 1, -1):  # REVERSE order!
        dp[j] = max(dp[j], dp[j - weight[i]] + value[i])
```

**Why reverse?** To prevent using the same item twice. Processing right-to-left ensures dp[j - weight[i]] is from the previous row (without item i).

### Problem: Partition Equal Subset Sum (LC 416)

**State**: dp[j] = can we make sum j using a subset?

```python
class Solution:
    def canPartition(self, nums: list[int]) -> bool:
        total = sum(nums)
        if total % 2 != 0:
            return False
        target = total // 2

        dp = [False] * (target + 1)
        dp[0] = True

        for num in nums:
            for j in range(target, num - 1, -1):
                dp[j] = dp[j] or dp[j - num]
        return dp[target]
```

### Problem: Target Sum (LC 494)

**Transform**: Find subset with sum = (total + target) / 2

```python
class Solution:
    def findTargetSumWays(self, nums: list[int], target: int) -> int:
        total = sum(nums)
        if (total + target) % 2 != 0 or total + target < 0:
            return 0
        s = (total + target) // 2

        dp = [0] * (s + 1)
        dp[0] = 1

        for num in nums:
            for j in range(s, num - 1, -1):
                dp[j] += dp[j - num]
        return dp[s]
```

### Problem: Last Stone Weight II (LC 1049)

**Insight**: Minimize |S1 - S2| where S1 + S2 = total. Equivalent to making subset sum closest to total/2.

```python
class Solution:
    def lastStoneWeightII(self, stones: list[int]) -> int:
        total = sum(stones)
        target = total // 2

        dp = [False] * (target + 1)
        dp[0] = True

        for s in stones:
            for j in range(target, s - 1, -1):
                dp[j] = dp[j] or dp[j - s]

        for j in range(target, -1, -1):
            if dp[j]:
                return total - 2 * j
        return total
```

### Problem: Ones and Zeroes (LC 474) - 2D Knapsack

```python
class Solution:
    def findMaxForm(self, strs: list[str], m: int, n: int) -> int:
        dp = [[0] * (n + 1) for _ in range(m + 1)]

        for s in strs:
            zeros = s.count('0')
            ones = len(s) - zeros

            for i in range(m, zeros - 1, -1):
                for j in range(n, ones - 1, -1):
                    dp[i][j] = max(dp[i][j], dp[i - zeros][j - ones] + 1)
        return dp[m][n]
```

---

## Type 2: Unbounded Knapsack (Each item used unlimited times)

### Template
```python
# dp[j] = max value with capacity j
dp = [0] * (W + 1)
for i in range(n):
    for j in range(weight[i], W + 1):  # FORWARD order!
        dp[j] = max(dp[j], dp[j - weight[i]] + value[i])
```

**Why forward?** dp[j - weight[i]] may already include item i in this iteration — that's fine because we can use it multiple times.

### Problem: Coin Change (LC 322) - Unbounded Knapsack (minimize)

```python
class Solution:
    def coinChange(self, coins: list[int], amount: int) -> int:
        dp = [amount + 1] * (amount + 1)
        dp[0] = 0
        for coin in coins:
            for j in range(coin, amount + 1):
                dp[j] = min(dp[j], dp[j - coin] + 1)
        return -1 if dp[amount] > amount else dp[amount]
```

### Problem: Coin Change II (LC 518) - Count combinations

```python
class Solution:
    def change(self, amount: int, coins: list[int]) -> int:
        dp = [0] * (amount + 1)
        dp[0] = 1
        for coin in coins:          # coins in outer loop = combinations
            for j in range(coin, amount + 1):
                dp[j] += dp[j - coin]
        return dp[amount]
```

### Combinations vs Permutations

```python
# COMBINATIONS (order doesn't matter): coins in outer loop
for coin in coins:
    for j in range(coin, amount + 1):
        dp[j] += dp[j - coin]

# PERMUTATIONS (order matters): amount in outer loop
for j in range(1, amount + 1):
    for coin in coins:
        if j >= coin:
            dp[j] += dp[j - coin]
```

### Problem: Combination Sum IV (LC 377) - Count permutations

```python
class Solution:
    def combinationSum4(self, nums: list[int], target: int) -> int:
        # C++ used unsigned int (intermediate sums may wrap); Python ints never overflow
        dp = [0] * (target + 1)
        dp[0] = 1
        for j in range(1, target + 1):
            for num in nums:
                if j >= num:
                    dp[j] += dp[j - num]
        return dp[target]
```

---

## Type 3: Bounded Knapsack (Each item used k times)

### Approach: Binary decomposition — split item with count k into items of size 1, 2, 4, ..., 2^t, remainder. Then run 0/1 knapsack.

```python
def bounded_knapsack(weights: list[int], values: list[int],
                     counts: list[int], W: int) -> None:
    dp = [0] * (W + 1)

    for i in range(len(weights)):
        cnt = counts[i]
        k = 1
        while cnt > 0:
            take = min(k, cnt)
            w = weights[i] * take
            v = values[i] * take
            for j in range(W, w - 1, -1):
                dp[j] = max(dp[j], dp[j - w] + v)
            cnt -= take
            k *= 2
```

---

## Type 4: Multi-dimensional Knapsack

### Problem: Profitable Schemes (LC 879)

**State**: dp[j][k] = number of schemes with at most j members and at least k profit

```python
class Solution:
    def profitableSchemes(self, n: int, minProfit: int, group: list[int], profit: list[int]) -> int:
        MOD = 10**9 + 7
        dp = [[0] * (minProfit + 1) for _ in range(n + 1)]
        dp[0][0] = 1

        for i in range(len(group)):
            g, p = group[i], profit[i]
            for j in range(n, g - 1, -1):
                for k in range(minProfit, -1, -1):
                    new_profit = min(minProfit, k + p)
                    dp[j][new_profit] = (dp[j][new_profit] + dp[j - g][k]) % MOD

        result = 0
        for j in range(n + 1):
            result = (result + dp[j][minProfit]) % MOD
        return result
```

---

## Problem: Knapsack Reconstruction (Print the items selected)

```python
def print_items(weights: list[int], values: list[int], W: int) -> None:
    n = len(weights)
    dp = [[0] * (W + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        for j in range(W + 1):
            dp[i][j] = dp[i - 1][j]
            if j >= weights[i - 1]:
                dp[i][j] = max(dp[i][j], dp[i - 1][j - weights[i - 1]] + values[i - 1])

    # Backtrack
    selected = []
    j = W
    for i in range(n, 0, -1):
        if dp[i][j] != dp[i - 1][j]:
            selected.append(i - 1)
            j -= weights[i - 1]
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

```python
class Solution:
    def canPartitionKSubsets(self, nums: list[int], k: int) -> bool:
        total = sum(nums)
        if total % k != 0:
            return False
        target = total // k

        nums.sort(reverse=True)
        if nums[0] > target:
            return False

        buckets = [0] * k
        return self.backtrack(nums, buckets, 0, target)

    def backtrack(self, nums: list[int], buckets: list[int], idx: int, target: int) -> bool:
        if idx == len(nums):
            return True

        tried = set()
        for i in range(len(buckets)):
            if buckets[i] in tried:
                continue
            if buckets[i] + nums[idx] > target:
                continue

            tried.add(buckets[i])
            buckets[i] += nums[idx]
            if self.backtrack(nums, buckets, idx + 1, target):
                return True
            buckets[i] -= nums[idx]
        return False
```

---

## Problem: Minimum Number of Refueling Stops (LC 871)

**State**: dp[i] = farthest distance with i refueling stops

```python
class Solution:
    def minRefuelStops(self, target: int, startFuel: int, stations: list[list[int]]) -> int:
        n = len(stations)
        dp = [startFuel] * (n + 1)

        for i in range(n):
            for j in range(i, -1, -1):  # reverse: 0/1 knapsack
                if dp[j] >= stations[i][0]:  # can reach station i
                    dp[j + 1] = max(dp[j + 1], dp[j] + stations[i][1])

        for i in range(n + 1):
            if dp[i] >= target:
                return i
        return -1
```
