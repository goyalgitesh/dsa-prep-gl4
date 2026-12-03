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

## C++ Heap Operations

```cpp
// Max-heap (default): largest on top
priority_queue<int> maxHeap;

// Min-heap: smallest on top
priority_queue<int, vector<int>, greater<int>> minHeap;

// Custom comparator:
priority_queue<int, vector<int>, function<bool(int,int)>> pq(comparator);
```

## Template: Median Maintenance

```cpp
class MedianFinder {
    priority_queue<int> lo;                             // max-heap (lower half)
    priority_queue<int, vector<int>, greater<int>> hi;  // min-heap (upper half)
    
public:
    void addNum(int num) {
        lo.push(num);
        hi.push(lo.top()); lo.pop();
        if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
    }
    
    double findMedian() {
        if (lo.size() > hi.size()) return lo.top();
        return (lo.top() + hi.top()) / 2.0;
    }
};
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
```cpp
class KthLargest {
    priority_queue<int, vector<int>, greater<int>> minHeap;
    int k;
public:
    KthLargest(int k, vector<int>& nums) : k(k) {
        for (int n : nums) add(n);
    }
    int add(int val) {
        minHeap.push(val);
        if (minHeap.size() > k) minHeap.pop();
        return minHeap.top();
    }
};
```

### K-Way Merge (Min-Heap)
```cpp
// Merge k sorted lists: push first element of each list, pop smallest, push next from that list
priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
// {value, list_index, element_index}
```
