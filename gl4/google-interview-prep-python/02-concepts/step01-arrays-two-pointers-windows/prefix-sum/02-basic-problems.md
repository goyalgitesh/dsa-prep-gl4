# Prefix Sum - Basic Problems

## Problem 1: Range Sum Query - Immutable (LC 303)

**Problem**: Given array, answer multiple range sum queries.

```python
class NumArray:
    def __init__(self, nums: list[int]):
        self.prefix = [0] * (len(nums) + 1)
        for i in range(len(nums)):
            self.prefix[i + 1] = self.prefix[i] + nums[i]

    def sumRange(self, left: int, right: int) -> int:
        return self.prefix[right + 1] - self.prefix[left]
```

---

## Problem 2: Range Sum Query 2D - Immutable (LC 304)

**Problem**: Given 2D matrix, answer submatrix sum queries.

```python
class NumMatrix:
    def __init__(self, matrix: list[list[int]]):
        m, n = len(matrix), len(matrix[0])
        self.prefix = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                self.prefix[i][j] = (matrix[i - 1][j - 1] + self.prefix[i - 1][j]
                                     + self.prefix[i][j - 1] - self.prefix[i - 1][j - 1])

    def sumRegion(self, r1: int, c1: int, r2: int, c2: int) -> int:
        p = self.prefix
        return p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1]
```

---

## Problem 3: Running Sum of 1d Array (LC 1480)

**Problem**: Return running sum where runningSum[i] = sum(nums[0..i]).

```python
class Solution:
    def runningSum(self, nums: list[int]) -> list[int]:
        for i in range(1, len(nums)):
            nums[i] += nums[i - 1]
        return nums
```

---

## Problem 4: Find Pivot Index (LC 724)

**Problem**: Find index where left sum == right sum.

```python
class Solution:
    def pivotIndex(self, nums: list[int]) -> int:
        total = sum(nums)
        left_sum = 0
        for i in range(len(nums)):
            if left_sum == total - left_sum - nums[i]:
                return i
            left_sum += nums[i]
        return -1
```

---

## Problem 5: Subarray Sum Equals K (LC 560)

**Problem**: Count subarrays with sum exactly k.

**Pattern**: Prefix sum + hashmap

```python
from collections import Counter


class Solution:
    def subarraySum(self, nums: list[int], k: int) -> int:
        count = Counter()   # Counter returns 0 for missing keys without inserting them
        count[0] = 1
        prefix = result = 0
        for num in nums:
            prefix += num
            result += count[prefix - k]
            count[prefix] += 1
        return result
```

---

## Problem 6: Continuous Subarray Sum (LC 523)

**Problem**: Check if there's a subarray of length >= 2 with sum that is a multiple of k.

**Pattern**: Prefix sum mod k + hashmap. If two prefix sums have same remainder, the subarray between them has sum divisible by k.

```python
class Solution:
    def checkSubarraySum(self, nums: list[int], k: int) -> bool:
        seen = {0: -1}
        prefix = 0
        for i in range(len(nums)):
            # Python's % is already non-negative for positive k, so no "+ k) % k" fix-up is needed
            prefix = (prefix + nums[i]) % k
            if prefix in seen:
                if i - seen[prefix] >= 2:
                    return True
            else:
                seen[prefix] = i
        return False
```

---

## Problem 7: Product of Array Except Self (LC 238)

**Problem**: Output array where output[i] = product of all elements except nums[i]. No division.

**Pattern**: Prefix product from left and suffix product from right.

```python
class Solution:
    def productExceptSelf(self, nums: list[int]) -> list[int]:
        n = len(nums)
        result = [1] * n

        left_product = 1
        for i in range(n):
            result[i] = left_product
            left_product *= nums[i]

        right_product = 1
        for i in range(n - 1, -1, -1):
            result[i] *= right_product
            right_product *= nums[i]
        return result
```

---

## Problem 8: Corporate Flight Bookings (LC 1109)

**Problem**: n flights, bookings[i] = [first, last, seats]. Return total seats reserved per flight.

**Pattern**: Difference array

```python
class Solution:
    def corpFlightBookings(self, bookings: list[list[int]], n: int) -> list[int]:
        diff = [0] * (n + 1)
        for b in bookings:
            diff[b[0] - 1] += b[2]
            diff[b[1]] -= b[2]
        result = [0] * n
        result[0] = diff[0]
        for i in range(1, n):
            result[i] = result[i - 1] + diff[i]
        return result
```
