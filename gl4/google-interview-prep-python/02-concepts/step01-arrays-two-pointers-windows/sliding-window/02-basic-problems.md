# Sliding Window - Basic Problems

## Problem 1: Maximum Average Subarray I (LC 643)

**Problem**: Find contiguous subarray of length k with maximum average.

**Pattern**: Fixed-size window

```python
class Solution:
    def findMaxAverage(self, nums: list[int], k: int) -> float:
        windowSum = float(sum(nums[:k]))
        maxSum = windowSum

        for i in range(k, len(nums)):
            windowSum += nums[i] - nums[i - k]
            maxSum = max(maxSum, windowSum)
        return maxSum / k
```

---

## Problem 2: Minimum Size Subarray Sum (LC 209)

**Problem**: Find shortest subarray with sum >= target (all positive numbers).

**Pattern**: Variable window — find shortest valid

```python
class Solution:
    def minSubArrayLen(self, target: int, nums: list[int]) -> int:
        left, total, result = 0, 0, float('inf')
        for right in range(len(nums)):
            total += nums[right]
            while total >= target:
                result = min(result, right - left + 1)
                total -= nums[left]
                left += 1
        return 0 if result == float('inf') else result
```

---

## Problem 3: Longest Substring Without Repeating Characters (LC 3)

**Problem**: Find length of longest substring without repeating characters.

**Pattern**: Variable window — find longest valid (no duplicates)

```python
class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        freq = [0] * 128
        left, result = 0, 0
        for right in range(len(s)):
            freq[ord(s[right])] += 1
            while freq[ord(s[right])] > 1:
                freq[ord(s[left])] -= 1
                left += 1
            result = max(result, right - left + 1)
        return result
```

**Alternative** (jump left directly):
```python
def lengthOfLongestSubstring(s: str) -> int:
    lastSeen = [-1] * 128
    left, result = 0, 0
    for right in range(len(s)):
        c = ord(s[right])
        if lastSeen[c] >= left:
            left = lastSeen[c] + 1
        lastSeen[c] = right
        result = max(result, right - left + 1)
    return result
```

---

## Problem 4: Max Consecutive Ones III (LC 1004)

**Problem**: Longest subarray of 1s after flipping at most k zeros.

**Pattern**: Variable window — longest with at most k zeros

```python
class Solution:
    def longestOnes(self, nums: list[int], k: int) -> int:
        left, zeros, result = 0, 0, 0
        for right in range(len(nums)):
            if nums[right] == 0:
                zeros += 1
            while zeros > k:
                if nums[left] == 0:
                    zeros -= 1
                left += 1
            result = max(result, right - left + 1)
        return result
```

---

## Problem 5: Permutation in String (LC 567)

**Problem**: Check if s2 contains a permutation of s1.

**Pattern**: Fixed-size window (size = s1.length) with frequency matching

```python
class Solution:
    def checkInclusion(self, s1: str, s2: str) -> bool:
        if len(s1) > len(s2):
            return False
        freq = [0] * 26
        for c in s1:
            freq[ord(c) - ord('a')] += 1

        matched, k = 0, len(s1)
        for i in range(len(s2)):
            # add right character
            freq[ord(s2[i]) - ord('a')] -= 1
            if freq[ord(s2[i]) - ord('a')] >= 0:
                matched += 1

            # remove left character when window exceeds size k
            if i >= k:
                freq[ord(s2[i - k]) - ord('a')] += 1
                if freq[ord(s2[i - k]) - ord('a')] > 0:
                    matched -= 1

            if matched == k:
                return True
        return False
```

**Key Insight**: Maintain a frequency deficit. When `matched == k`, all characters are accounted for.

---

## Problem 6: Fruit Into Baskets (LC 904)

**Problem**: Longest subarray with at most 2 distinct values.

**Pattern**: Variable window — longest with at most K distinct (K=2)

```python
from collections import defaultdict

class Solution:
    def totalFruit(self, fruits: list[int]) -> int:
        freq = defaultdict(int)
        left, result = 0, 0
        for right in range(len(fruits)):
            freq[fruits[right]] += 1
            while len(freq) > 2:
                freq[fruits[left]] -= 1
                if freq[fruits[left]] == 0:
                    del freq[fruits[left]]
                left += 1
            result = max(result, right - left + 1)
        return result
```

---

## Problem 7: Subarray Product Less Than K (LC 713)

**Problem**: Count subarrays where product of all elements < k.

**Pattern**: Variable window — count valid subarrays (each expansion adds `right - left + 1` new subarrays)

```python
class Solution:
    def numSubarrayProductLessThanK(self, nums: list[int], k: int) -> int:
        if k <= 1:
            return 0
        left, count = 0, 0
        product = 1  # Python ints never overflow
        for right in range(len(nums)):
            product *= nums[right]
            while product >= k:
                product //= nums[left]
                left += 1
            count += right - left + 1  # new subarrays ending at right
        return count
```

**Why `right - left + 1`?** When window [left, right] is valid, the new valid subarrays are those ending at `right`: [left..right], [left+1..right], ..., [right..right].

---

## Problem 8: Grumpy Bookstore Owner (LC 1052)

**Problem**: Owner is grumpy on some minutes. Can use technique for k consecutive minutes to suppress grumpiness. Maximize satisfied customers.

**Pattern**: Fixed window to find maximum "extra" gain from the technique

```python
class Solution:
    def maxSatisfied(self, customers: list[int], grumpy: list[int], minutes: int) -> int:
        baseSatisfied = 0
        for i in range(len(customers)):
            if not grumpy[i]:
                baseSatisfied += customers[i]

        # Find window of size `minutes` that captures maximum grumpy customers
        extra, maxExtra = 0, 0
        for i in range(len(customers)):
            if grumpy[i]:
                extra += customers[i]
            if i >= minutes and grumpy[i - minutes]:
                extra -= customers[i - minutes]
            maxExtra = max(maxExtra, extra)
        return baseSatisfied + maxExtra
```
