# Binary Search - Basic Problems

## Problem 1: Binary Search (LC 704)

**Problem**: Given a sorted array and target, return the index of target or -1.

**Pattern**: Exact match → Template 1

```python
class Solution:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            if nums[mid] == target:
                return mid
            elif nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1
```

---

## Problem 2: Search Insert Position (LC 35)

**Problem**: Find the index where target would be inserted in a sorted array.

**Pattern**: Lower bound → Template 2

```python
class Solution:
    def searchInsert(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid
        return lo
```

**Key Insight**: This is exactly `bisect_left` (C++ `lower_bound`) — find first position where `nums[i] >= target`.

---

## Problem 3: First Bad Version (LC 278)

**Problem**: Versions 1..n, find the first bad version. `isBadVersion(v)` is the API.

**Pattern**: Find leftmost TRUE in a predicate → Template 2

```python
class Solution:
    def firstBadVersion(self, n: int) -> int:
        lo, hi = 1, n
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if isBadVersion(mid):
                hi = mid
            else:
                lo = mid + 1
        return lo
```

**Why it works**: `isBadVersion` is monotonic: FFFF...TTTT. We find the first T.

---

## Problem 4: Find First and Last Position of Element in Sorted Array (LC 34)

**Problem**: Find starting and ending position of target in sorted array.

**Pattern**: Lower bound + Upper bound (Templates 2 + 3)

```python
class Solution:
    def searchRange(self, nums: List[int], target: int) -> List[int]:
        left = self.lowerBound(nums, target)
        if left == len(nums) or nums[left] != target:
            return [-1, -1]
        right = self.upperBound(nums, target) - 1
        return [left, right]

    def lowerBound(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid
        return lo

    def upperBound(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if nums[mid] <= target:
                lo = mid + 1
            else:
                hi = mid
        return lo
```

---

## Problem 5: Search a 2D Matrix (LC 74)

**Problem**: Search in a row-sorted, column-sorted matrix where first element of each row > last element of previous row.

**Pattern**: Treat as 1D sorted array → Template 1

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        m, n = len(matrix), len(matrix[0])
        lo, hi = 0, m * n - 1
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            val = matrix[mid // n][mid % n]
            if val == target:
                return True
            elif val < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return False
```

**Key Insight**: Map 1D index to 2D: `row = mid / cols`, `col = mid % cols`.

---

## Problem 6: Sqrt(x) (LC 69)

**Problem**: Compute floor(sqrt(x)) without using sqrt function.

**Pattern**: Find rightmost `mid` where `mid * mid <= x` → Modified Template 3

```python
class Solution:
    def mySqrt(self, x: int) -> int:
        if x == 0:
            return 0
        lo, hi = 1, x
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            if mid <= x // mid:  # C++ needs this to avoid overflow; Python ints can't overflow (mid*mid <= x also works)
                lo = mid + 1
            else:
                hi = mid - 1
        return hi  # hi is the last valid value
```

**Overflow trick**: Instead of `mid * mid <= x`, use `mid <= x / mid` to avoid overflow.

---

## Problem 7: Guess Number Higher or Lower (LC 374)

**Problem**: Guess the number from 1 to n. API `guess(num)` returns -1 (too high), 1 (too low), 0 (correct).

**Pattern**: Exact match → Template 1

```python
class Solution:
    def guessNumber(self, n: int) -> int:
        lo, hi = 1, n
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            g = guess(mid)
            if g == 0:
                return mid
            elif g == 1:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1
```

---

## Problem 8: Valid Perfect Square (LC 367)

**Problem**: Determine if num is a perfect square without using sqrt.

**Pattern**: Find exact match where `mid * mid == num`

```python
class Solution:
    def isPerfectSquare(self, num: int) -> bool:
        lo, hi = 1, num
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            sq = mid * mid  # no overflow in Python
            if sq == num:
                return True
            elif sq < num:
                lo = mid + 1
            else:
                hi = mid - 1
        return False
```
