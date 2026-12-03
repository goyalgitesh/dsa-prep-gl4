# Two Heaps - Basic Problems

## Problem 1: Find Median from Data Stream (LC 295)

**Problem**: Design a data structure that supports addNum and findMedian.

```python
import heapq

class MedianFinder:
    def __init__(self):
        self.lo: list[int] = []   # max-heap (negated values)
        self.hi: list[int] = []   # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def findMedian(self) -> float:
        return float(-self.lo[0]) if len(self.lo) > len(self.hi) else (-self.lo[0] + self.hi[0]) / 2.0
```

---

## Problem 2: Sliding Window Median (LC 480)

**Problem**: Return median of each window of size k.

**Pattern**: Two heaps + lazy deletion (use balance counter instead of actual removal).

```python
# pip install sortedcontainers; or use bisect.insort on a list
from sortedcontainers import SortedList

class Solution:
    def medianSlidingWindow(self, nums: list[int], k: int) -> list[float]:
        lo, hi = SortedList(), SortedList()   # multisets
        result: list[float] = []

        for i in range(len(nums)):
            # Add element
            lo.add(nums[i])
            hi.add(lo[-1])
            lo.pop()                          # erase the largest of lo
            if len(hi) > len(lo):
                lo.add(hi[0])
                hi.pop(0)                     # erase the smallest of hi

            if i >= k - 1:
                if k % 2:
                    result.append(float(lo[-1]))
                else:
                    result.append((lo[-1] + hi[0]) / 2)

                # Remove outgoing element
                out = nums[i - k + 1]
                if out in lo:
                    lo.remove(out)            # removes a single copy
                else:
                    hi.remove(out)

                # Rebalance
                while len(lo) > len(hi) + 1:
                    hi.add(lo[-1])
                    lo.pop()
                while len(hi) > len(lo):
                    lo.add(hi[0])
                    hi.pop(0)
        return result
```

---

## Problem 3: IPO (LC 502)

**Problem**: Maximize capital after k projects. Each project has profit and minimum capital requirement.

**Pattern**: Sort by capital, use min-heap to release available projects, max-heap to pick most profitable.

```python
import heapq

class Solution:
    def findMaximizedCapital(self, k: int, w: int, profits: list[int], capital: list[int]) -> int:
        n = len(profits)
        projects = sorted(zip(capital, profits))

        available: list[int] = []  # max-heap of profits (negated)
        i = 0
        for _ in range(k):
            while i < n and projects[i][0] <= w:
                heapq.heappush(available, -projects[i][1])
                i += 1
            if not available:
                break
            w += -heapq.heappop(available)
        return w
```

---

## Problem 4: Kth Largest Element in a Stream (LC 703)

**Problem**: Design class that finds kth largest after each add.

**Pattern**: Min-heap of size k. Top is always kth largest.

```python
import heapq

class KthLargest:
    def __init__(self, k: int, nums: list[int]):
        self.pq: list[int] = []
        self.k = k
        for n in nums:
            self.add(n)

    def add(self, val: int) -> int:
        heapq.heappush(self.pq, val)
        if len(self.pq) > self.k:
            heapq.heappop(self.pq)
        return self.pq[0]
```

---

## Problem 5: Last Stone Weight (LC 1046)

**Problem**: Smash two heaviest stones. If equal, both destroyed. Otherwise, difference remains. Return last stone.

**Pattern**: Max-heap, repeatedly extract two largest.

```python
import heapq

class Solution:
    def lastStoneWeight(self, stones: list[int]) -> int:
        pq = [-s for s in stones]   # max-heap via negation
        heapq.heapify(pq)
        while len(pq) > 1:
            a = -heapq.heappop(pq)
            b = -heapq.heappop(pq)
            if a != b:
                heapq.heappush(pq, -(a - b))
        return 0 if not pq else -pq[0]
```

---

## Problem 6: Find Right Interval (LC 436)

**Problem**: For each interval, find the closest interval whose start >= this interval's end.

**Pattern**: Sort by start, use binary search (or heap) for efficient lookup.

```python
from bisect import bisect_left

class Solution:
    def findRightInterval(self, intervals: list[list[int]]) -> list[int]:
        n = len(intervals)
        starts = sorted((intervals[i][0], i) for i in range(n))

        result = [-1] * n
        for i in range(n):
            target = intervals[i][1]
            it = bisect_left(starts, (target, -1))   # first start >= target (indices are >= 0)
            if it != len(starts):
                result[i] = starts[it][1]
        return result
```
