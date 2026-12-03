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

## Java Heap Operations

```java
// Min-heap (default): smallest on top
PriorityQueue<Integer> minHeap = new PriorityQueue<>();

// Max-heap: largest on top
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());

// Custom comparator:
PriorityQueue<Integer> pq = new PriorityQueue<>(comparator);
```

## Template: Median Maintenance

```java
class MedianFinder {
    private final PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());  // max-heap (lower half)
    private final PriorityQueue<Integer> hi = new PriorityQueue<>();                            // min-heap (upper half)
    
    public void addNum(int num) {
        lo.add(num);
        hi.add(lo.poll());
        if (hi.size() > lo.size()) { lo.add(hi.poll()); }
    }
    
    public double findMedian() {
        if (lo.size() > hi.size()) return lo.peek();
        return (lo.peek() + hi.peek()) / 2.0;  // Integer unboxing; int sum could overflow for huge values, use (double) if needed
    }
}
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
```java
class KthLargest {
    private final PriorityQueue<Integer> minHeap = new PriorityQueue<>();
    private final int k;

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int n : nums) add(n);
    }

    public int add(int val) {
        minHeap.add(val);
        if (minHeap.size() > k) minHeap.poll();
        return minHeap.peek();
    }
}
```

### K-Way Merge (Min-Heap)
```java
// Merge k sorted lists: push first element of each list, pop smallest, push next from that list
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
// {value, list_index, element_index}
```
