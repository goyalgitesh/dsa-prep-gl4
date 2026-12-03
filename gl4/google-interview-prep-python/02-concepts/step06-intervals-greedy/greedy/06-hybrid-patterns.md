# Hybrid Patterns: Greedy Combined with Other Techniques

## Overview

Pure greedy is rare at the L4 level. Most problems combine greedy with heaps, sorting strategies, DP boundaries, or sweep line techniques. This section covers these hybrid patterns.

---

## Pattern 1: Greedy + Heap

### When to Use
When you need to repeatedly select the "best" option from a changing set of candidates.

### Template

```python
# Generic pattern: process items in some order, use heap to select best available
def greedyWithHeap(items, constraint) -> int:
    items.sort(key=byProcessingOrder)

    available = []  # heapq min-heap (negate values for a max-heap)
    result = 0
    ptr = 0

    for step in process:
        # Add newly available items
        while ptr < len(items) and items[ptr].meetsCondition(step):
            heapq.heappush(available, items[ptr].value)
            ptr += 1

        # Remove expired items
        while available and available[0].isExpired(step):
            heapq.heappop(available)

        # Greedy selection
        if available:
            result += available[0]
            heapq.heappop(available)
    return result
```

### Example: Minimum Cost to Hire K Workers (LC 857)

**Problem:** Each worker has quality[i] and wage[i] (minimum wage). Hire exactly k workers. Every worker in the group must be paid in proportion to their quality. Minimize total cost.

**Insight:** If we pay based on worker X's wage/quality ratio, all workers with lower ratio are satisfied. Sort by ratio, maintain top-k qualities with a max-heap (to remove most expensive).

```python
import heapq

class Solution:
    def mincostToHireWorkers(self, quality: list[int], wage: list[int], k: int) -> float:
        n = len(quality)
        workers = [(wage[i] / quality[i], quality[i]) for i in range(n)]

        workers.sort()  # sort by ratio

        pq: list[int] = []  # max-heap of qualities (negated for heapq)
        qualitySum = 0
        minCost = float('inf')

        for ratio, q in workers:
            heapq.heappush(pq, -q)
            qualitySum += q

            if len(pq) > k:
                qualitySum -= -heapq.heappop(pq)

            if len(pq) == k:
                minCost = min(minCost, ratio * qualitySum)

        return minCost
```

**Why hybrid:** Sorting by ratio is greedy (determines the "controlling" worker). The heap optimizes which k workers to include (minimum total quality at each ratio).

### Example: Reduce Array Size to The Half (LC 1338)

```python
import heapq
from collections import Counter

class Solution:
    def minSetSize(self, arr: list[int]) -> int:
        freq = Counter(arr)

        pq = [-f for f in freq.values()]  # max-heap via negation
        heapq.heapify(pq)

        removed = count = 0
        half = len(arr) // 2

        while removed < half:
            removed += -heapq.heappop(pq)
            count += 1
        return count
```

---

## Pattern 2: Greedy + Sorting (Custom Comparators)

### When to Use
When the greedy choice depends on a non-trivial ordering of items.

### Key Insight: Adjacent Swap Argument

To determine optimal sort order for items A and B, compare placing A before B vs B before A. If A-before-B is always at least as good, sort A first.

### Example: Largest Number (LC 179)

```python
from functools import cmp_to_key

class Solution:
    def largestNumber(self, nums: list[int]) -> str:
        strs = [str(n) for n in nums]

        # Custom comparator: which concatenation is larger?
        strs.sort(key=cmp_to_key(lambda a, b: -1 if a + b > b + a else (1 if a + b < b + a else 0)))

        if strs[0] == "0":
            return "0"

        return "".join(strs)
```

**Proof:** The comparator defines a total order. If a+b > b+a and b+c > c+b, then a+c > c+a (transitivity holds for this comparison).

### Example: Minimum Number of Swaps to Make String Balanced (LC 1963)

```python
class Solution:
    def minSwaps(self, s: str) -> int:
        unmatched = 0  # count of unmatched '['

        for c in s:
            if c == '[':
                unmatched += 1
            else:
                if unmatched > 0:
                    unmatched -= 1

        # Each swap fixes 2 unmatched brackets
        return (unmatched + 1) // 2
```

### Example: Optimal Partition of String (LC 2405)

```python
class Solution:
    def partitionString(self, s: str) -> int:
        partitions = 1
        seen = 0  # bitmask of characters in current partition

        for c in s:
            bit = 1 << (ord(c) - ord('a'))
            if seen & bit:
                partitions += 1
                seen = 0
            seen |= bit
        return partitions
```

---

## Pattern 3: Greedy + DP Boundary

### When to Use
When part of the problem is greedy but you need DP for some subproblem, OR when you need to recognize the boundary between "greedy works here" vs "need DP here."

### Key Distinction

| Scenario | Use Greedy | Use DP |
|----------|-----------|--------|
| Choices don't interact | Yes | Overkill |
| Optimal substructure + greedy choice | Yes | Possible but slower |
| Overlapping subproblems, no greedy choice | No | Yes |
| Need all solutions / count | No | Yes |

### Example: Best Time to Buy and Sell Stock II (LC 122) - Greedy

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        profit = 0
        for i in range(1, len(prices)):
            if prices[i] > prices[i - 1]:
                profit += prices[i] - prices[i - 1]  # greedy: take every profit
        return profit
```

### Example: Best Time to Buy and Sell Stock with Cooldown (LC 309) - Must use DP

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        n = len(prices)
        if n < 2:
            return 0

        # States: hold, sold (cooldown next), rest
        hold, sold, rest = -prices[0], 0, 0

        for i in range(1, n):
            prevHold, prevSold, prevRest = hold, sold, rest
            hold = max(prevHold, prevRest - prices[i])
            sold = prevHold + prices[i]
            rest = max(prevRest, prevSold)

        return max(sold, rest)
```

**Why greedy fails with cooldown:** The greedy "take every positive difference" doesn't account for the constraint that selling triggers a cooldown. A profitable trade today might prevent a more profitable trade tomorrow.

### Example: Jump Game (Greedy) vs Jump Game III (BFS/DFS)

Jump Game (LC 55) is greedy because movement is always forward and we just need reachability. Jump Game III (LC 1306) requires BFS/DFS because movement can go both directions.

---

## Pattern 4: Sweep Line Technique

### When to Use
- Events happen at specific points (start/end of intervals)
- Need to track "active" count or state at each point
- Computing maximum overlap, minimum resources, etc.

### Template

```python
# Generic sweep line
def sweepLine(events) -> int:
    timeline = []  # (time, type)

    for e in events:
        timeline.append((e.start, +1))  # or +value
        timeline.append((e.end, -1))    # or -value

    timeline.sort()
    # Tie-breaking matters! End before start? Start before end? Depends on problem.

    current = result = 0
    for time, delta in timeline:
        current += delta
        result = max(result, current)  # or other aggregation
    return result
```

### Example: My Calendar II (LC 731) - Double booking check

```python
from collections import defaultdict

class MyCalendarTwo:
    def __init__(self):
        self.timeline: dict[int, int] = defaultdict(int)

    def book(self, start: int, end: int) -> bool:
        self.timeline[start] += 1
        self.timeline[end] -= 1

        active = 0
        for time in sorted(self.timeline):  # ordered iteration (std::map is sorted; dict is not)
            active += self.timeline[time]
            if active >= 3:
                # Triple booking: undo
                self.timeline[start] -= 1
                self.timeline[end] += 1
                return False
        return True
```

### Example: The Skyline Problem (LC 218)

```python
# pip install sortedcontainers; or use a heap with lazy deletion
from sortedcontainers import SortedList

class Solution:
    def getSkyline(self, buildings: list[list[int]]) -> list[list[int]]:
        events = []
        for b in buildings:
            events.append((b[0], -b[2]))  # start: negative height
            events.append((b[1], b[2]))   # end: positive height

        events.sort()

        heights = SortedList([0])  # active heights (multiset)
        result: list[list[int]] = []
        prevMax = 0

        for x, h in events:
            if h < 0:
                heights.add(-h)  # building starts
            else:
                heights.remove(h)  # building ends (removes one occurrence)

            currMax = heights[-1]
            if currMax != prevMax:
                result.append([x, currMax])
                prevMax = currMax

        return result
```

**Complexity:** O(n log n) time, O(n) space  
**Why sweep line:** We only care about height changes at building edges. Between edges, the skyline is constant.

### Example: Rectangle Area II (LC 850) - Sweep Line + Segment Tree

This is the most advanced sweep line variant. Use coordinate compression + sweep line for area union.

```python
from bisect import bisect_left

class Solution:
    def rectangleArea(self, rectangles: list[list[int]]) -> int:
        MOD = 10**9 + 7

        # Collect all y-coordinates for compression
        ys = []
        events = []  # (x, y1, y2, type(+1/-1))

        for r in rectangles:
            ys.append(r[1])
            ys.append(r[3])
            events.append((r[0], r[1], r[3], 1))   # left edge
            events.append((r[2], r[1], r[3], -1))  # right edge

        ys = sorted(set(ys))
        events.sort()

        n = len(ys)
        count = [0] * n  # how many rectangles cover each y-segment

        area = 0
        prevX = events[0][0]

        for x, y1, y2, type_ in events:
            # Add area between prevX and x
            coveredY = 0
            for i in range(n - 1):
                if count[i] > 0:
                    coveredY += ys[i + 1] - ys[i]
            area = (area + coveredY * (x - prevX)) % MOD
            prevX = x

            # Update counts
            i1 = bisect_left(ys, y1)
            i2 = bisect_left(ys, y2)
            for i in range(i1, i2):
                count[i] += type_

        return area
```

---

## Pattern 5: Greedy + Binary Search

### When to Use
When the greedy answer has a monotonic property and you need to find the optimal threshold.

### Example: Koko Eating Bananas (LC 875)

```python
class Solution:
    def minEatingSpeed(self, piles: list[int], h: int) -> int:
        lo, hi = 1, max(piles)

        while lo < hi:
            mid = lo + (hi - lo) // 2
            hours = 0
            for p in piles:
                hours += (p + mid - 1) // mid  # ceil division
            if hours <= h:
                hi = mid  # can eat slower
            else:
                lo = mid + 1  # need to eat faster
        return lo
```

### Example: Split Array Largest Sum (LC 410)

```python
class Solution:
    def splitArray(self, nums: list[int], k: int) -> int:
        lo = max(nums)
        hi = sum(nums)

        while lo < hi:
            mid = lo + (hi - lo) // 2
            # Greedy check: can we split into <= k subarrays each with sum <= mid?
            subarrays, currentSum = 1, 0
            for num in nums:
                if currentSum + num > mid:
                    subarrays += 1
                    currentSum = num
                else:
                    currentSum += num
            if subarrays <= k:
                hi = mid
            else:
                lo = mid + 1
        return lo
```

**Why hybrid:** Binary search determines "what if the answer is X?" and greedy verifies feasibility in O(n).

---

## Decision Matrix: Which Hybrid Pattern?

| Clue in Problem | Pattern |
|----------------|---------|
| "Select best available repeatedly" | Greedy + Heap |
| "Optimal ordering of items" | Greedy + Custom Sort |
| "Can you achieve X?" with monotonic answer | Greedy + Binary Search |
| "Maximum overlap / minimum resources" | Sweep Line |
| "Constraint removes future options" | Might need DP (not pure greedy) |
| "Both forward and backward constraints" | Two-pass Greedy |
| "Process in order, track best so far" | Greedy + Monotonic Stack/Queue |

---

## Interview Tips for Hybrid Problems

1. **Start by identifying the greedy component.** What's the locally optimal choice?
2. **Identify what makes pure greedy insufficient.** Do you need to track multiple candidates? Binary search a threshold? Handle events?
3. **Choose the auxiliary data structure:**
   - Need repeated max/min? -> Heap
   - Need "current max among active"? -> Multiset or Sweep Line
   - Need feasibility check with monotonic property? -> Binary Search
4. **Verify with exchange argument.** Even in hybrid problems, the greedy component should be provably correct.
