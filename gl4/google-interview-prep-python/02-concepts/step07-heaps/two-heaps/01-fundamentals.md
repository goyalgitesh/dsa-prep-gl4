# Two Heaps - Fundamentals

## What are Two Heaps?

The two-heap pattern uses a max-heap (for the lower half) and a min-heap (for the upper half) to efficiently maintain the median of a stream of numbers, or more generally, to partition elements into two halves with quick access to the boundary.

## Core Insight

> **A max-heap tracks the largest of the small elements. A min-heap tracks the smallest of the large elements. Together, the boundary between them is the median.**

## The Balancing Invariant

```
max_heap (lower half) | min_heap (upper half)
[small elements]       [large elements]
    top = median        top = median+1 (or co-median)

Invariant: 
  |max_heap.size() - min_heap.size()| <= 1
  max_heap.top() <= min_heap.top()
```

## When to Use - Identification Checklist

1. **"Find median of a stream"** → Classic two-heap
2. **"Sliding window median"** → Two heaps + lazy deletion
3. **"Maximize/minimize scheduling efficiency"** → Heap for greedy selection
4. **"kth largest/smallest dynamically"** → Single heap of size k
5. **"Merge k sorted sequences"** → Min-heap of k elements
6. **"Task scheduling with cooldown"** → Max-heap for priorities

## Python Heap Operations

```python
import heapq

# Min-heap (heapq default): smallest on top -> heap[0]
min_heap: list[int] = []
heapq.heappush(min_heap, 3)

# Max-heap: heapq has no max-heap, so store negated values (largest on top = -max_heap[0])
max_heap: list[int] = []
heapq.heappush(max_heap, -3)

# Custom comparator: wrap items in a class with __lt__ (or push key-tuples)
class Item:
    def __init__(self, val: int):
        self.val = val
    def __lt__(self, other: "Item") -> bool:
        return comparator(self.val, other.val)   # True when self should come out first
pq: list[Item] = []
heapq.heappush(pq, Item(3))
```

## Template: Median Maintenance

```python
import heapq

class MedianFinder:
    def __init__(self):
        self.lo: list[int] = []   # max-heap (lower half), stored negated
        self.hi: list[int] = []   # min-heap (upper half)

    def addNum(self, num: int) -> None:
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def findMedian(self) -> float:
        if len(self.lo) > len(self.hi):
            return float(-self.lo[0])
        return (-self.lo[0] + self.hi[0]) / 2.0
```

**Why this works**:
1. Always push to lo first, then move lo's max to hi → ensures lo.top() <= hi.top()
2. If hi grows larger, move hi's min back to lo → maintains size balance
3. lo always has same or one more element than hi → median is lo.top() or average

## Time & Space Complexity

| Operation | Time |
|-----------|------|
| Insert | O(log n) |
| Find median | O(1) |
| Remove (with lazy deletion) | O(log n) amortized |
| Space | O(n) |

## Single Heap Patterns

### Kth Largest (Min-Heap of size K)
```python
import heapq

class KthLargest:
    def __init__(self, k: int, nums: list[int]):
        self.minHeap: list[int] = []
        self.k = k
        for n in nums:
            self.add(n)

    def add(self, val: int) -> int:
        heapq.heappush(self.minHeap, val)
        if len(self.minHeap) > self.k:
            heapq.heappop(self.minHeap)
        return self.minHeap[0]
```

### K-Way Merge (Min-Heap)
```python
# Merge k sorted lists: push first element of each list, pop smallest, push next from that list
pq: list[tuple[int, int, int]] = []   # heapq min-heap of tuples
# (value, list_index, element_index)
```
