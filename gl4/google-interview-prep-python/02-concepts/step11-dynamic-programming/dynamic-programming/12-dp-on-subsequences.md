# Dynamic Programming - Subsequence & Partition DP

## Pattern 1: Subsequence DP

---

## Problem 1: Longest Increasing Subsequence Variants

### Longest Bitonic Subsequence
LIS from left + LDS from right (or LIS from right).

```python
def longestBitonicSubsequence(nums: list[int]) -> int:
    n = len(nums)
    lis = [1] * n
    lds = [1] * n

    for i in range(1, n):
        for j in range(i):
            if nums[j] < nums[i]:
                lis[i] = max(lis[i], lis[j] + 1)

    for i in range(n - 2, -1, -1):
        for j in range(n - 1, i, -1):
            if nums[j] < nums[i]:
                lds[i] = max(lds[i], lds[j] + 1)

    ans = 0
    for i in range(n):
        ans = max(ans, lis[i] + lds[i] - 1)
    return ans
```

### Russian Doll Envelopes (LC 354)
Sort by width asc, then height desc. LIS on heights.

```python
from bisect import bisect_left

class Solution:
    def maxEnvelopes(self, envelopes: list[list[int]]) -> int:
        envelopes.sort(key=lambda e: (e[0], -e[1]))

        tails = []
        for _, h in envelopes:
            idx = bisect_left(tails, h)
            if idx == len(tails):
                tails.append(h)
            else:
                tails[idx] = h
        return len(tails)
```

### Longest String Chain (LC 1048)

```python
class Solution:
    def longestStrChain(self, words: list[str]) -> int:
        words.sort(key=len)

        dp = {}
        ans = 1

        for word in words:
            dp[word] = 1
            for i in range(len(word)):
                pred = word[:i] + word[i + 1:]
                if pred in dp:
                    dp[word] = max(dp[word], dp[pred] + 1)
            ans = max(ans, dp[word])
        return ans
```

---

## Problem 2: Distinct Subsequences II (LC 940)

**Problem**: Count distinct subsequences of string s.

```python
class Solution:
    def distinctSubseqII(self, s: str) -> int:
        MOD = 10**9 + 7
        n = len(s)
        dp = [0] * (n + 1)
        dp[0] = 1  # empty subsequence
        last = [-1] * 26

        for i in range(1, n + 1):
            dp[i] = (2 * dp[i-1]) % MOD
            c = ord(s[i-1]) - ord('a')
            if last[c] != -1:
                dp[i] = (dp[i] - dp[last[c]] + MOD) % MOD
            last[c] = i - 1
        return (dp[n] - 1 + MOD) % MOD  # subtract empty subsequence
```

---

## Pattern 2: Partition DP

State: dp[i] = optimal way to partition array[0..i-1]

---

## Problem 3: Palindrome Partitioning II (LC 132)

Already covered in interval DP. Linear DP approach:

```python
class Solution:
    def minCut(self, s: str) -> int:
        n = len(s)
        dp = [float('inf')] * n

        # Expand palindromes from each center
        def expand(l: int, r: int) -> None:
            while l >= 0 and r < n and s[l] == s[r]:
                dp[r] = 0 if l == 0 else min(dp[r], dp[l-1] + 1)
                l -= 1
                r += 1

        for i in range(n):
            expand(i, i)      # odd length
            expand(i, i + 1)  # even length
        return dp[n-1]
```

---

## Problem 4: Partition Array for Maximum Sum (LC 1043)

**State**: dp[i] = max sum partitioning arr[0..i-1] into subarrays of length <= k

```python
class Solution:
    def maxSumAfterPartitioning(self, arr: list[int], k: int) -> int:
        n = len(arr)
        dp = [0] * (n + 1)

        for i in range(1, n + 1):
            maxVal = 0
            for j in range(1, min(i, k) + 1):
                maxVal = max(maxVal, arr[i - j])
                dp[i] = max(dp[i], dp[i - j] + maxVal * j)
        return dp[n]
```

---

## Problem 5: Split Array Largest Sum (LC 410)

**State**: dp[i][j] = minimize the largest sum when splitting first i elements into j groups
**Better approach**: Binary search on answer.

```python
class Solution:
    def splitArray(self, nums: list[int], k: int) -> int:
        lo = max(nums)
        hi = sum(nums)

        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.canSplit(nums, k, mid):
                hi = mid
            else:
                lo = mid + 1
        return lo

    def canSplit(self, nums: list[int], k: int, maxSum: int) -> bool:
        groups, currSum = 1, 0
        for num in nums:
            if currSum + num > maxSum:
                groups += 1
                currSum = num
            else:
                currSum += num
        return groups <= k
```

**DP approach** (for interview discussion):
```python
def splitArray(nums: list[int], k: int) -> int:
    n = len(nums)
    prefix = [0] * (n + 1)
    for i in range(n):
        prefix[i+1] = prefix[i] + nums[i]

    dp = [[float('inf')] * (k + 1) for _ in range(n + 1)]
    dp[0][0] = 0

    for i in range(1, n + 1):
        for j in range(1, min(i, k) + 1):
            for m in range(j - 1, i):
                dp[i][j] = min(dp[i][j], max(dp[m][j-1], prefix[i] - prefix[m]))
    return dp[n][k]
```

---

## Problem 6: Minimum Difficulty of Job Schedule (LC 1335)

**State**: dp[i][d] = min difficulty scheduling first i jobs in d days

```python
class Solution:
    def minDifficulty(self, jobDifficulty: list[int], d: int) -> int:
        n = len(jobDifficulty)
        if n < d:
            return -1

        INF = float('inf')
        dp = [[INF] * (n + 1) for _ in range(d + 1)]
        dp[0][0] = 0

        for day in range(1, d + 1):
            for i in range(day, n + 1):
                maxDiff = 0
                for j in range(i, day - 1, -1):
                    maxDiff = max(maxDiff, jobDifficulty[j - 1])
                    if dp[day-1][j-1] != INF:
                        dp[day][i] = min(dp[day][i], dp[day-1][j-1] + maxDiff)
        return dp[d][n]
```

---

## Problem 7: Largest Sum of Averages (LC 813)

**State**: dp[i][k] = max sum of averages partitioning first i elements into k groups

```python
class Solution:
    def largestSumOfAverages(self, nums: list[int], k: int) -> float:
        n = len(nums)
        prefix = [0.0] * (n + 1)
        for i in range(n):
            prefix[i+1] = prefix[i] + nums[i]

        dp = [0.0] * (n + 1)
        for i in range(1, n + 1):
            dp[i] = prefix[i] / i

        for groups in range(2, k + 1):
            ndp = [0.0] * (n + 1)
            for i in range(groups, n + 1):
                for j in range(groups - 1, i):
                    avg = (prefix[i] - prefix[j]) / (i - j)
                    ndp[i] = max(ndp[i], dp[j] + avg)
            dp = ndp
        return dp[n]
```

---

## Problem 8: Minimum Cost to Cut a Stick (LC 1547)

**State**: dp[i][j] = min cost to make all cuts between cut[i] and cut[j]

```python
class Solution:
    def minCost(self, n: int, cuts: list[int]) -> int:
        cuts.append(0)
        cuts.append(n)
        cuts.sort()

        m = len(cuts)
        dp = [[0] * m for _ in range(m)]

        for length in range(2, m):
            for i in range(0, m - length):
                j = i + length
                dp[i][j] = float('inf')
                for k in range(i + 1, j):
                    dp[i][j] = min(dp[i][j], dp[i][k] + dp[k][j] + cuts[j] - cuts[i])
        return dp[0][m - 1]
```

---

## Problem 9: Maximum Number of Events That Can Be Attended II (LC 1751)

**State**: dp[i][j] = max value attending j events from events[i..n-1]
**Optimization**: Binary search for next non-overlapping event.

```python
from bisect import bisect_right

class Solution:
    def maxValue(self, events: list[list[int]], k: int) -> int:
        events.sort()
        n = len(events)
        starts = [e[0] for e in events]
        dp = [[0] * (k + 1) for _ in range(n + 1)]

        for i in range(n - 1, -1, -1):
            # Binary search for next event starting after events[i] ends
            nxt = bisect_right(starts, events[i][1], i)

            for j in range(1, k + 1):
                dp[i][j] = max(dp[i+1][j],  # skip this event
                               dp[nxt][j-1] + events[i][2])  # attend this event
        return dp[0][k]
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
