# Binary Search on Answer

## The Paradigm

Instead of searching in an array, we search over the **space of possible answers**. The key insight: if we can verify whether an answer `x` is feasible in O(n) or O(n log n), and feasibility is monotonic, we can binary search on `x`.

**Template**:
```python
lo, hi = min_possible_answer, max_possible_answer
while lo < hi:
    mid = lo + (hi - lo) // 2
    if feasible(mid):
        hi = mid   # minimize answer
    else:
        lo = mid + 1
return lo
```

---

## Problem 1: Split Array Largest Sum (LC 410)

**Problem**: Split array into m subarrays to minimize the largest subarray sum.

**Pattern**: Binary search on the answer (the largest sum). Check if we can split into <= m parts each with sum <= mid.

```python
class Solution:
    def splitArray(self, nums: List[int], k: int) -> int:
        lo = max(nums)
        hi = sum(nums)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.canSplit(nums, mid, k):
                hi = mid
            else:
                lo = mid + 1
        return lo

    def canSplit(self, nums: List[int], maxSum: int, k: int) -> bool:
        parts, curSum = 1, 0
        for n in nums:
            if curSum + n > maxSum:
                parts += 1
                curSum = 0
            curSum += n
        return parts <= k
```

**Bounds**: `lo = max(nums)` (each element must fit), `hi = sum(nums)` (one partition).

---

## Problem 2: Minimize Max Distance to Gas Station (LC 774)

**Problem**: Add K gas stations to minimize the maximum gap between adjacent stations.

**Pattern**: Binary search on real-valued answer (the maximum gap).

```python
class Solution:
    def minmaxGasDist(self, stations: List[int], k: int) -> float:
        lo, hi = 0.0, 1e8
        while hi - lo > 1e-6:
            mid = (lo + hi) / 2
            if self.canAchieve(stations, mid, k):
                hi = mid
            else:
                lo = mid
        return lo

    def canAchieve(self, stations: List[int], maxGap: float, k: int) -> bool:
        count = 0
        for i in range(1, len(stations)):
            gap = stations[i] - stations[i - 1]
            count += int(gap / maxGap)  # stations needed in this gap
        return count <= k
```

**Real-number binary search**: Instead of `lo < hi`, use `hi - lo > eps` or fixed iterations (100 iterations gives ~10^-30 precision).

---

## Problem 3: Kth Smallest Number in Multiplication Table (LC 668)

**Problem**: Find the kth smallest number in an m×n multiplication table.

**Pattern**: Binary search on value. Count how many numbers <= mid.

```python
class Solution:
    def findKthNumber(self, m: int, n: int, k: int) -> int:
        lo, hi = 1, m * n
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.countLessEqual(m, n, mid) >= k:
                hi = mid
            else:
                lo = mid + 1
        return lo

    def countLessEqual(self, m: int, n: int, x: int) -> int:
        count = 0
        for i in range(1, m + 1):
            count += min(x // i, n)  # in row i, values are i, 2i, ..., ni
        return count
```

**Key Insight**: In row i, numbers are `i, 2i, 3i, ..., n*i`. Numbers <= x in this row: `min(x/i, n)`.

---

## Problem 4: Nth Magical Number (LC 878)

**Problem**: Find the nth number divisible by a or b.

**Pattern**: Binary search on value. Count numbers divisible by a or b up to mid using inclusion-exclusion.

```python
import math


class Solution:
    def nthMagicalNumber(self, n: int, a: int, b: int) -> int:
        MOD = 10**9 + 7
        lcm = a // math.gcd(a, b) * b  # Python ints don't overflow (C++ needed long)
        lo, hi = 1, min(a, b) * n
        while lo < hi:
            mid = lo + (hi - lo) // 2
            count = mid // a + mid // b - mid // lcm
            if count >= n:
                hi = mid
            else:
                lo = mid + 1
        return lo % MOD
```

**Counting**: Numbers divisible by a or b up to x = `x/a + x/b - x/lcm(a,b)` (inclusion-exclusion).

---

## Problem 5: Preimage Size of Factorial Zeroes Function (LC 793)

**Problem**: How many non-negative integers x have `trailingZeroes(x!) == k`?

**Pattern**: Answer is either 0 or 5. Binary search for leftmost x with `zeros(x) >= k` and `zeros(x) >= k+1`.

```python
class Solution:
    def preimageSizeFZF(self, k: int) -> int:
        return self.rightBound(k + 1) - self.rightBound(k)

    def rightBound(self, k: int) -> int:
        lo, hi = 0, 5 * k + 1
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.trailingZeroes(mid) >= k:
                hi = mid
            else:
                lo = mid + 1
        return lo

    def trailingZeroes(self, n: int) -> int:
        count = 0
        while n > 0:
            n //= 5
            count += n
        return count
```

---

## Problem 6: Find the Smallest Divisor Given a Threshold (LC 1283)

**Problem**: Find smallest divisor such that sum of ceil(nums[i]/divisor) <= threshold.

**Pattern**: Binary search on divisor value. Minimize divisor.

```python
class Solution:
    def smallestDivisor(self, nums: List[int], threshold: int) -> int:
        lo, hi = 1, max(nums)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            total = 0
            for n in nums:
                total += (n + mid - 1) // mid
            if total <= threshold:
                hi = mid
            else:
                lo = mid + 1
        return lo
```

---

## Problem 7: Minimum Time to Complete Trips (LC 2187)

**Problem**: Given bus trip times, find minimum total time for all buses to complete totalTrips.

**Pattern**: Binary search on time. Count total trips at time=mid.

```python
class Solution:
    def minimumTime(self, time: List[int], totalTrips: int) -> int:
        lo, hi = 1, min(time) * totalTrips  # Python ints: no overflow
        while lo < hi:
            mid = lo + (hi - lo) // 2
            trips = 0
            for t in time:
                trips += mid // t
            if trips >= totalTrips:
                hi = mid
            else:
                lo = mid + 1
        return lo
```

---

## Problem 8: Minimize Maximum of Array (LC 2439)

**Problem**: You can decrease nums[i] by 1 and increase nums[i-1] by 1. Minimize the maximum value.

**Pattern**: Binary search on the maximum value. Check if achievable by ensuring prefix sums accommodate the limit.

```python
class Solution:
    def minimizeArrayValue(self, nums: List[int]) -> int:
        lo, hi = 0, max(nums)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.canAchieve(nums, mid):
                hi = mid
            else:
                lo = mid + 1
        return lo

    def canAchieve(self, nums: List[int], maxVal: int) -> bool:
        excess = 0
        for n in nums:
            excess += n - maxVal
            if excess > 0:
                return False  # can't push excess leftward
        return True
```

**Insight**: Elements can only pass excess to the left. If at any prefix the total exceeds `maxVal * length`, it's impossible.
