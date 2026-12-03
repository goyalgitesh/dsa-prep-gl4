# Binary Search - Intermediate Problems

## Problem 1: Search in Rotated Sorted Array (LC 33)

**Problem**: Search target in a rotated sorted array (no duplicates).

**Pattern**: Modified binary search — one half is always sorted.

```python
class Solution:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            if nums[mid] == target:
                return mid

            if nums[lo] <= nums[mid]:  # left half sorted
                if nums[lo] <= target < nums[mid]:
                    hi = mid - 1
                else:
                    lo = mid + 1
            else:  # right half sorted
                if nums[mid] < target <= nums[hi]:
                    lo = mid + 1
                else:
                    hi = mid - 1
        return -1
```

**Key Insight**: At least one half is always sorted. Check if target falls in the sorted half; if yes, search there; otherwise search the other half.

---

## Problem 2: Find Minimum in Rotated Sorted Array (LC 153)

**Problem**: Find the minimum element in a rotated sorted array.

**Pattern**: Find the rotation point — leftmost element that is <= last element.

```python
class Solution:
    def findMin(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if nums[mid] > nums[hi]:
                lo = mid + 1  # min is in right half
            else:
                hi = mid  # mid could be the min
        return nums[lo]
```

**Why compare with `nums[hi]`?** Comparing with `nums[lo]` fails for non-rotated arrays. Comparing with `nums[hi]` works universally.

---

## Problem 3: Find Peak Element (LC 162)

**Problem**: Find any peak (element greater than its neighbors). `nums[-1] = nums[n] = -∞`.

**Pattern**: The predicate is "the slope direction" — always move toward the uphill side.

```python
class Solution:
    def findPeakElement(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if nums[mid] < nums[mid + 1]:
                lo = mid + 1  # peak is to the right
            else:
                hi = mid  # mid could be the peak
        return lo
```

**Why it works**: If `nums[mid] < nums[mid+1]`, there must be a peak to the right (since `nums[n] = -∞` forces a descent eventually). Same logic applies leftward.

---

## Problem 4: Search a 2D Matrix II (LC 240)

**Problem**: Search in a matrix where rows and columns are sorted independently.

**Pattern**: Start from top-right corner, eliminate row or column each step.

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        m, n = len(matrix), len(matrix[0])
        r, c = 0, n - 1
        while r < m and c >= 0:
            if matrix[r][c] == target:
                return True
            elif matrix[r][c] > target:
                c -= 1
            else:
                r += 1
        return False
```

**Time**: O(m + n). Note: this is technically a two-pointer/staircase approach, not pure binary search, but achieves optimal time.

---

## Problem 5: Koko Eating Bananas (LC 875)

**Problem**: Koko eats bananas at speed k. She has h hours to eat all piles. Find minimum k.

**Pattern**: Binary search on answer — minimize k such that `canFinish(k, h)` is true.

```python
class Solution:
    def minEatingSpeed(self, piles: List[int], h: int) -> int:
        lo, hi = 1, max(piles)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.canFinish(piles, mid, h):
                hi = mid
            else:
                lo = mid + 1
        return lo

    def canFinish(self, piles: List[int], k: int, h: int) -> bool:
        hours = 0
        for p in piles:
            hours += (p + k - 1) // k  # ceil division
        return hours <= h
```

**Key Insight**: The predicate `canFinish(k)` is monotonic — once k is large enough, all larger k also work. We want the leftmost TRUE.

---

## Problem 6: Capacity to Ship Packages Within D Days (LC 1011)

**Problem**: Find minimum ship capacity to ship all packages in D days (must keep order).

**Pattern**: Binary search on answer — minimize capacity.

```python
class Solution:
    def shipWithinDays(self, weights: List[int], days: int) -> int:
        lo = max(weights)
        hi = sum(weights)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.canShip(weights, mid, days):
                hi = mid
            else:
                lo = mid + 1
        return lo

    def canShip(self, weights: List[int], cap: int, days: int) -> bool:
        d, load = 1, 0
        for w in weights:
            if load + w > cap:
                d += 1
                load = 0
            load += w
        return d <= days
```

**Bounds**: `lo = max(weights)` (must fit largest package), `hi = sum(weights)` (ship everything in one day).

---

## Problem 7: Minimum Number of Days to Make m Bouquets (LC 1482)

**Problem**: Wait for flowers to bloom. Need m bouquets of k adjacent flowers. Find minimum days.

**Pattern**: Binary search on answer (days) — minimize days such that we can form m bouquets.

```python
class Solution:
    def minDays(self, bloomDay: List[int], m: int, k: int) -> int:
        need = m * k  # Python ints don't overflow
        if need > len(bloomDay):
            return -1

        lo = min(bloomDay)
        hi = max(bloomDay)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if self.canMake(bloomDay, mid, m, k):
                hi = mid
            else:
                lo = mid + 1
        return lo

    def canMake(self, bloomDay: List[int], day: int, m: int, k: int) -> bool:
        bouquets = consecutive = 0
        for b in bloomDay:
            if b <= day:
                consecutive += 1
                if consecutive == k:
                    bouquets += 1
                    consecutive = 0
            else:
                consecutive = 0
        return bouquets >= m
```

---

## Problem 8: Magnetic Force Between Two Balls (LC 1552)

**Problem**: Place m balls in positions (sorted). Maximize the minimum distance between any two balls.

**Pattern**: Binary search on answer — maximize minimum distance.

```python
class Solution:
    def maxDistance(self, position: List[int], m: int) -> int:
        position.sort()
        lo, hi = 1, position[-1] - position[0]
        while lo < hi:
            mid = lo + (hi - lo + 1) // 2  # round up to avoid infinite loop
            if self.canPlace(position, mid, m):
                lo = mid  # try larger distance
            else:
                hi = mid - 1
        return lo

    def canPlace(self, pos: List[int], minDist: int, m: int) -> bool:
        count, last = 1, pos[0]
        for i in range(1, len(pos)):
            if pos[i] - last >= minDist:
                count += 1
                last = pos[i]
                if count >= m:
                    return True
        return False
```

**Why round up?** When `lo = mid`, we need `mid = lo + (hi - lo + 1) / 2` to avoid infinite loop when `hi - lo == 1`.
