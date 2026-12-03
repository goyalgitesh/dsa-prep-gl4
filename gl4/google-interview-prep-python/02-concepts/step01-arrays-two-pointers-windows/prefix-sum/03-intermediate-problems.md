# Prefix Sum - Intermediate Problems

## Problem 1: Subarray Sums Divisible by K (LC 974)

**Problem**: Count subarrays with sum divisible by k.

**Pattern**: Prefix mod k + count of same remainders. If prefix[j] % k == prefix[i] % k, then sum(i+1..j) is divisible by k.

```python
from collections import Counter


class Solution:
    def subarraysDivByK(self, nums: list[int], k: int) -> int:
        count = Counter()
        count[0] = 1
        prefix = result = 0
        for num in nums:
            prefix = (prefix + num) % k  # Python's % is already non-negative for k > 0
            result += count[prefix]
            count[prefix] += 1
        return result
```

---

## Problem 2: Make Sum Divisible by P (LC 1590)

**Problem**: Remove smallest subarray to make total sum divisible by p.

**Pattern**: Need `prefix[j] - prefix[i] ≡ totalSum % p (mod p)`. Find closest such i to j.

```python
class Solution:
    def minSubarray(self, nums: list[int], p: int) -> int:
        n = len(nums)
        total_mod = 0
        for x in nums:
            total_mod = (total_mod + x) % p
        if total_mod == 0:
            return 0

        last = {0: -1}
        prefix = 0
        result = n
        for i in range(n):
            prefix = (prefix + nums[i]) % p
            target = (prefix - total_mod % p + p) % p
            if target in last:
                result = min(result, i - last[target])
            last[prefix] = i
        return -1 if result == n else result
```

---

## Problem 3: Contiguous Array (LC 525)

**Problem**: Longest subarray with equal number of 0s and 1s.

**Pattern**: Replace 0 with -1, then longest subarray with sum = 0. First occurrence of each prefix sum.

```python
class Solution:
    def findMaxLength(self, nums: list[int]) -> int:
        first = {0: -1}
        prefix = result = 0
        for i in range(len(nums)):
            prefix += 1 if nums[i] == 1 else -1
            if prefix in first:
                result = max(result, i - first[prefix])
            else:
                first[prefix] = i
        return result
```

---

## Problem 4: Longest Well-Performing Interval (LC 1124)

**Problem**: Longest subarray where count of hours > 8 exceeds count of hours <= 8.

**Pattern**: Map to +1/-1, find longest subarray with positive sum. Use prefix sum + hashmap.

```python
class Solution:
    def longestWPI(self, hours: list[int]) -> int:
        first = {}
        prefix = result = 0
        for i in range(len(hours)):
            prefix += 1 if hours[i] > 8 else -1
            if prefix > 0:
                result = i + 1
            else:
                if prefix - 1 in first:
                    result = max(result, i - first[prefix - 1])
                if prefix not in first:
                    first[prefix] = i
        return result
```

---

## Problem 5: Maximum Size Subarray Sum Equals K (LC 325)

**Problem**: Longest subarray with sum exactly k.

**Pattern**: Store first occurrence of each prefix sum.

```python
class Solution:
    def maxSubArrayLen(self, nums: list[int], k: int) -> int:
        first = {0: -1}
        prefix = result = 0
        for i in range(len(nums)):
            prefix += nums[i]
            if prefix - k in first:
                result = max(result, i - first[prefix - k])
            if prefix not in first:
                first[prefix] = i
        return result
```

---

## Problem 6: Count Number of Nice Subarrays (LC 1248)

**Problem**: Count subarrays with exactly k odd numbers.

**Pattern**: Prefix count of odds + hashmap (same as subarray sum = k with binary values).

```python
from collections import Counter


class Solution:
    def numberOfSubarrays(self, nums: list[int], k: int) -> int:
        count = Counter()
        count[0] = 1
        prefix = result = 0
        for num in nums:
            prefix += num % 2
            result += count[prefix - k]
            count[prefix] += 1
        return result
```

---

## Problem 7: Number of Subarrays with Bounded Maximum (LC 795)

**Problem**: Count subarrays where max element is in [left, right].

**Pattern**: atMost(right) - atMost(left - 1), where atMost(x) counts subarrays with all elements <= x.

```python
class Solution:
    def numSubarrayBoundedMax(self, nums: list[int], left: int, right: int) -> int:
        return self.at_most(nums, right) - self.at_most(nums, left - 1)

    def at_most(self, nums: list[int], bound: int) -> int:
        count = curr = 0
        for num in nums:
            curr = curr + 1 if num <= bound else 0
            count += curr
        return count
```

---

## Problem 8: Sum of All Odd Length Subarrays (LC 1588)

**Problem**: Sum of all odd-length subarrays.

**Pattern**: For each element, count how many odd-length subarrays include it.

```python
class Solution:
    def sumOddLengthSubarrays(self, arr: list[int]) -> int:
        n = len(arr)
        result = 0
        for i in range(n):
            left, right = i + 1, n - i  # subarrays including arr[i]
            total = left * right  # total subarrays containing arr[i]
            odd = (total + 1) // 2  # odd-length ones
            result += odd * arr[i]
        return result
```
