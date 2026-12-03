# Dynamic Programming - Linear DP

## Pattern: Single Sequence

State: `dp[i]` = answer considering elements 0..i

---

## Problem 1: Climbing Stairs (LC 70)

**State**: dp[i] = number of ways to reach step i
**Transition**: dp[i] = dp[i-1] + dp[i-2]

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        if n <= 2:
            return n
        prev2, prev1 = 1, 2
        for i in range(3, n + 1):
            curr = prev1 + prev2
            prev2 = prev1
            prev1 = curr
        return prev1
```

---

## Problem 2: House Robber (LC 198)

**State**: dp[i] = max money robbing from houses 0..i
**Transition**: dp[i] = max(dp[i-1], dp[i-2] + nums[i])
**Decision**: Skip house i, or rob it (can't rob i-1)

```python
class Solution:
    def rob(self, nums: list[int]) -> int:
        n = len(nums)
        if n == 1:
            return nums[0]
        prev2, prev1 = 0, nums[0]
        for i in range(1, n):
            curr = max(prev1, prev2 + nums[i])
            prev2 = prev1
            prev1 = curr
        return prev1
```

---

## Problem 3: House Robber II (LC 213) - Circular

**Key Insight**: Can't rob both first and last. Run House Robber twice: [0..n-2] and [1..n-1].

```python
class Solution:
    def rob(self, nums: list[int]) -> int:
        n = len(nums)
        if n == 1:
            return nums[0]
        return max(self.rob_linear(nums, 0, n - 2), self.rob_linear(nums, 1, n - 1))

    def rob_linear(self, nums: list[int], lo: int, hi: int) -> int:
        prev2 = prev1 = 0
        for i in range(lo, hi + 1):
            curr = max(prev1, prev2 + nums[i])
            prev2 = prev1
            prev1 = curr
        return prev1
```

---

## Problem 4: Maximum Subarray (LC 53) - Kadane's Algorithm

**State**: dp[i] = max subarray sum ending at index i
**Transition**: dp[i] = max(nums[i], dp[i-1] + nums[i])

```python
class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        max_sum = curr_sum = nums[0]
        for i in range(1, len(nums)):
            curr_sum = max(nums[i], curr_sum + nums[i])
            max_sum = max(max_sum, curr_sum)
        return max_sum
```

---

## Problem 5: Maximum Product Subarray (LC 152)

**Key Insight**: Track both max and min (negative * negative = positive).

```python
class Solution:
    def maxProduct(self, nums: list[int]) -> int:
        max_prod = min_prod = result = nums[0]
        for i in range(1, len(nums)):
            if nums[i] < 0:
                max_prod, min_prod = min_prod, max_prod
            max_prod = max(nums[i], max_prod * nums[i])
            min_prod = min(nums[i], min_prod * nums[i])
            result = max(result, max_prod)
        return result
```

---

## Problem 6: Longest Increasing Subsequence (LC 300)

### O(n^2) DP
**State**: dp[i] = length of LIS ending at index i
**Transition**: dp[i] = max(dp[j] + 1) for all j < i where nums[j] < nums[i]

```python
class Solution:
    def lengthOfLIS(self, nums: list[int]) -> int:
        n = len(nums)
        dp = [1] * n
        ans = 1
        for i in range(1, n):
            for j in range(i):
                if nums[j] < nums[i]:
                    dp[i] = max(dp[i], dp[j] + 1)
            ans = max(ans, dp[i])
        return ans
```

### O(n log n) Patience Sorting
```python
from bisect import bisect_left


class Solution:
    def lengthOfLIS(self, nums: list[int]) -> int:
        tails = []
        for num in nums:
            i = bisect_left(tails, num)
            if i == len(tails):
                tails.append(num)
            else:
                tails[i] = num
        return len(tails)
```

---

## Problem 7: Number of Longest Increasing Subsequence (LC 673)

**State**: dp[i] = {length, count} of LIS ending at i

```python
class Solution:
    def findNumberOfLIS(self, nums: list[int]) -> int:
        n = len(nums)
        length = [1] * n
        cnt = [1] * n
        max_len = 1

        for i in range(1, n):
            for j in range(i):
                if nums[j] < nums[i]:
                    if length[j] + 1 > length[i]:
                        length[i] = length[j] + 1
                        cnt[i] = cnt[j]
                    elif length[j] + 1 == length[i]:
                        cnt[i] += cnt[j]
            max_len = max(max_len, length[i])

        result = 0
        for i in range(n):
            if length[i] == max_len:
                result += cnt[i]
        return result
```

---

## Problem 8: Decode Ways (LC 91)

**State**: dp[i] = number of ways to decode s[0..i-1]
**Transition**: Single digit valid → dp[i] += dp[i-1]; Two digits valid → dp[i] += dp[i-2]

```python
class Solution:
    def numDecodings(self, s: str) -> int:
        n = len(s)
        if s[0] == '0':
            return 0
        prev2, prev1 = 1, 1  # dp[0]=1, dp[1]=1

        for i in range(2, n + 1):
            curr = 0
            one_digit = int(s[i - 1])
            two_digit = int(s[i - 2]) * 10 + int(s[i - 1])
            if one_digit >= 1:
                curr += prev1
            if 10 <= two_digit <= 26:
                curr += prev2
            prev2 = prev1
            prev1 = curr
        return prev1
```

---

## Problem 9: Word Break (LC 139)

**State**: dp[i] = can we segment s[0..i-1]?
**Transition**: dp[i] = true if any dp[j] && s[j..i-1] is in dict

```python
class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> bool:
        words = set(wordDict)
        n = len(s)
        dp = [False] * (n + 1)
        dp[0] = True

        for i in range(1, n + 1):
            for j in range(i):
                if dp[j] and s[j:i] in words:
                    dp[i] = True
                    break
        return dp[n]
```

---

## Problem 10: Jump Game (LC 55)

**Greedy** (better than DP for this):
```python
class Solution:
    def canJump(self, nums: list[int]) -> bool:
        max_reach = 0
        for i in range(len(nums)):
            if i > max_reach:
                return False
            max_reach = max(max_reach, i + nums[i])
        return True
```

---

## Problem 11: Jump Game II (LC 45)

**Greedy BFS approach** (O(n)):
```python
class Solution:
    def jump(self, nums: list[int]) -> int:
        jumps = curr_end = farthest = 0
        for i in range(len(nums) - 1):
            farthest = max(farthest, i + nums[i])
            if i == curr_end:
                jumps += 1
                curr_end = farthest
        return jumps
```

---

## Problem 12: Coin Change (LC 322)

**State**: dp[amount] = min coins to make amount
**Transition**: dp[i] = min(dp[i - coin] + 1) for each coin

```python
class Solution:
    def coinChange(self, coins: list[int], amount: int) -> int:
        dp = [amount + 1] * (amount + 1)
        dp[0] = 0
        for i in range(1, amount + 1):
            for coin in coins:
                if coin <= i:
                    dp[i] = min(dp[i], dp[i - coin] + 1)
        return -1 if dp[amount] > amount else dp[amount]
```

---

## Problem 13: Coin Change II (LC 518) - Count Ways

**State**: dp[amount] = number of ways using coins
**Key**: Process coins in outer loop to avoid counting permutations

```python
class Solution:
    def change(self, amount: int, coins: list[int]) -> int:
        dp = [0] * (amount + 1)
        dp[0] = 1
        for coin in coins:  # outer: each coin considered once
            for i in range(coin, amount + 1):
                dp[i] += dp[i - coin]
        return dp[amount]
```

---

## Problem 14: Perfect Squares (LC 279)

```python
class Solution:
    def numSquares(self, n: int) -> int:
        dp = [float('inf')] * (n + 1)
        dp[0] = 0
        for i in range(1, n + 1):
            j = 1
            while j * j <= i:
                dp[i] = min(dp[i], dp[i - j * j] + 1)
                j += 1
        return dp[n]
```

---

## Problem 15: Longest Turbulent Subarray (LC 978)

**State**: Track length of alternating sequence ending at i going up vs down.

```python
class Solution:
    def maxTurbulenceSize(self, arr: list[int]) -> int:
        n = len(arr)
        up = down = ans = 1
        for i in range(1, n):
            if arr[i] > arr[i - 1]:
                up = down + 1
                down = 1
            elif arr[i] < arr[i - 1]:
                down = up + 1
                up = 1
            else:
                up = down = 1
            ans = max(ans, up, down)
        return ans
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
