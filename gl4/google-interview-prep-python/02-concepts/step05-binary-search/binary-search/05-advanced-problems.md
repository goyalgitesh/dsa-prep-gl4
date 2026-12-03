# Binary Search - Advanced Problems

## Problem 1: Median of Two Sorted Arrays (LC 4)

**Problem**: Find the median of two sorted arrays in O(log(min(m,n))).

**Pattern**: Binary search on partition point in the smaller array.

```python
import math


class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        if len(nums1) > len(nums2):
            nums1, nums2 = nums2, nums1
        m, n = len(nums1), len(nums2)
        lo, hi = 0, m

        while lo <= hi:
            i = lo + (hi - lo) // 2  # partition in nums1
            j = (m + n + 1) // 2 - i  # partition in nums2

            left1 = -math.inf if i == 0 else nums1[i - 1]
            right1 = math.inf if i == m else nums1[i]
            left2 = -math.inf if j == 0 else nums2[j - 1]
            right2 = math.inf if j == n else nums2[j]

            if left1 <= right2 and left2 <= right1:
                if (m + n) % 2 == 0:
                    return (max(left1, left2) + min(right1, right2)) / 2.0
                else:
                    return max(left1, left2)
            elif left1 > right2:
                hi = i - 1
            else:
                lo = i + 1
        return 0
```

**Key Insight**: We binary search on how many elements to take from `nums1` for the left half. If we take `i` from nums1, we need `(m+n+1)/2 - i` from nums2. Valid partition: `left1 <= right2` and `left2 <= right1`.

---

## Problem 2: Find K-th Smallest Pair Distance (LC 719)

**Problem**: Given array, find the kth smallest among all `|nums[i] - nums[j]|` pairs.

**Pattern**: Binary search on distance value + two-pointer counting.

```python
class Solution:
    def smallestDistancePair(self, nums: List[int], k: int) -> int:
        nums.sort()
        lo, hi = 0, nums[-1] - nums[0]
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.countPairs(nums, mid) >= k:
                hi = mid
            else:
                lo = mid + 1
        return lo

    def countPairs(self, nums: List[int], maxDist: int) -> int:
        count, left = 0, 0
        for right in range(len(nums)):
            while nums[right] - nums[left] > maxDist:
                left += 1
            count += right - left
        return count
```

**Time**: O(n log n + n log W) where W = max - min. Counting pairs with distance <= mid using sliding window is O(n).

---

## Problem 3: Russian Doll Envelopes (LC 354)

**Problem**: Find longest chain of envelopes that fit inside each other.

**Pattern**: Sort + LIS with binary search (patience sorting).

```python
import bisect


class Solution:
    def maxEnvelopes(self, envelopes: List[List[int]]) -> int:
        envelopes.sort(key=lambda e: (e[0], -e[1]))

        dp = []  # tails array for LIS
        for e in envelopes:
            h = e[1]
            i = bisect.bisect_left(dp, h)  # lower_bound
            if i == len(dp):
                dp.append(h)
            else:
                dp[i] = h
        return len(dp)
```

**Key Insight**: Sort by width ascending, then by height descending (for same width). This reduces to LIS on heights. LIS via patience sorting uses binary search for O(n log n).

---

## Problem 4: Count of Range Sum (LC 327)

**Problem**: Count subarrays with sum in [lower, upper].

**Pattern**: Prefix sums + merge sort (or BIT/binary search).

```python
class Solution:
    def countRangeSum(self, nums: List[int], lower: int, upper: int) -> int:
        n = len(nums)
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = prefix[i] + nums[i]
        return self.mergeCount(prefix, 0, n + 1, lower, upper)

    def mergeCount(self, prefix: List[int], lo: int, hi: int, lower: int, upper: int) -> int:
        if hi - lo <= 1:
            return 0
        mid = lo + (hi - lo) // 2
        count = (self.mergeCount(prefix, lo, mid, lower, upper)
                 + self.mergeCount(prefix, mid, hi, lower, upper))

        j = k = mid
        for i in range(lo, mid):
            while j < hi and prefix[j] - prefix[i] < lower:
                j += 1
            while k < hi and prefix[k] - prefix[i] <= upper:
                k += 1
            count += k - j

        # Python has no inplace_merge; sorting the slice (Timsort merges two runs in O(n)) does the same job
        prefix[lo:hi] = sorted(prefix[lo:hi])
        return count
```

---

## Problem 5: Aggressive Cows (Classic)

**Problem**: Place C cows in N stalls to maximize minimum distance between any two cows.

**Pattern**: Binary search on answer — maximize minimum distance (same as LC 1552).

```python
def aggressiveCows(stalls: List[int], c: int) -> int:
    stalls.sort()
    lo, hi = 1, stalls[-1] - stalls[0]
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        if canPlace(stalls, mid, c):
            lo = mid
        else:
            hi = mid - 1
    return lo


def canPlace(stalls: List[int], minDist: int, c: int) -> bool:
    count, last = 1, stalls[0]
    for i in range(1, len(stalls)):
        if stalls[i] - last >= minDist:
            count += 1
            last = stalls[i]
    return count >= c
```

---

## Problem 6: Painter's Partition / Allocate Books (Classic)

**Problem**: Allocate books to students such that maximum pages assigned to a student is minimized.

**Pattern**: Identical to Split Array Largest Sum (LC 410).

```python
def allocateBooks(pages: List[int], students: int) -> int:
    if students > len(pages):
        return -1
    lo = max(pages)
    hi = sum(pages)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if canAllocate(pages, mid, students):
            hi = mid
        else:
            lo = mid + 1
    return lo


def canAllocate(pages: List[int], maxPages: int, students: int) -> bool:
    count, curr = 1, 0
    for p in pages:
        if curr + p > maxPages:
            count += 1
            curr = 0
        curr += p
    return count <= students
```

---

## Problem 7: Maximum Running Time of N Computers (LC 2141)

**Problem**: Run n computers simultaneously using batteries. Find max minutes all n can run.

**Pattern**: Binary search on time. Check if total energy is enough.

```python
class Solution:
    def maxRunTime(self, n: int, batteries: List[int]) -> int:
        lo, hi = 1, sum(batteries) // n  # Python ints: no long long needed
        while lo < hi:
            mid = lo + (hi - lo + 1) // 2
            if self.canRun(batteries, n, mid):
                lo = mid
            else:
                hi = mid - 1
        return lo

    def canRun(self, batteries: List[int], n: int, minutes: int) -> bool:
        total = 0
        for b in batteries:
            total += min(b, minutes)
        return total >= n * minutes
```

**Key Insight**: Each battery contributes `min(b, minutes)` to the pool (can't use more than `minutes` from any one battery). Need total >= n * minutes.

---

## Problem 8: Koko Eating Bananas II / Minimized Maximum of Products (LC 2064)

**Problem**: Distribute n products among m stores. Minimize the maximum products any store gets.

**Pattern**: Binary search on maximum. Check if distribution is feasible.

```python
class Solution:
    def minimizedMaximum(self, n: int, quantities: List[int]) -> int:
        lo, hi = 1, max(quantities)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            stores = 0
            for q in quantities:
                stores += (q + mid - 1) // mid
            if stores <= n:
                hi = mid
            else:
                lo = mid + 1
        return lo
```
