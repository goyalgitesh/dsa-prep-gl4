# Two Heaps - Hybrid Patterns

## Pattern 1: Two Heaps + Sliding Window (Lazy Deletion)

### When to use
When you need the median or kth element in a sliding window.

### Template: Lazy Deletion
```python
lo = []  # max-heap (store negated values)
hi = []  # min-heap
to_delete = defaultdict(int)  # lazy deletion tracker
lo_size = hi_size = 0  # effective sizes

def add_num(num):
    global lo_size, hi_size
    heapq.heappush(lo, -num)
    heapq.heappush(hi, -heapq.heappop(lo))
    lo_size += 1; hi_size += 1
    # rebalance as needed

def remove_num(num):
    global lo_size, hi_size
    to_delete[num] += 1
    if num <= -lo[0]:
        lo_size -= 1
    else:
        hi_size -= 1
    # prune tops lazily

def prune(heap, sign):
    # sign = -1 for the max-heap (negated values), +1 for the min-heap
    while heap and to_delete[sign * heap[0]]:
        to_delete[sign * heap[0]] -= 1
        heapq.heappop(heap)
```

---

## Pattern 2: Heap + Greedy (Schedule Optimization)

### When to use
When you need to make optimal greedy choices from a changing pool of candidates.

### Template
```python
# sketch (pseudo-code in Python syntax)
items.sort(key=availability)
available = []  # max-heap (negated) of best candidates so far

for decision_point in decision_points:
    # release newly available items into heap
    while next_item_is_now_available():
        heapq.heappush(available, -item.value)
    # make greedy choice
    if available:
        result += -heapq.heappop(available)
```

### Key problems: IPO (LC 502), Course Schedule III (LC 630), Minimum Refueling Stops (LC 871)

---

## Pattern 3: Heap + Sorting (Rate/Ratio Sweep)

### When to use
When sorting by one property (ratio) and greedily selecting by another (value).

### Template: Minimum Cost Workers
```python
# sketch (pseudo-code in Python syntax)
workers.sort(key=lambda w: w.wage / w.quality)
quality_heap = []  # max-heap (negated) to track worst qualities
quality_sum = 0

for worker in workers:  # in sorted order
    rate = worker.wage / worker.quality  # this sets the price
    heapq.heappush(quality_heap, -worker.quality)
    quality_sum += worker.quality

    if len(quality_heap) > k:
        quality_sum += heapq.heappop(quality_heap)  # popped value is negated
    if len(quality_heap) == k:
        result = min(result, rate * quality_sum)
```

---

## Pattern 4: Min-Heap for BFS/Dijkstra Variants

### When to use
When BFS needs to process by priority rather than FIFO order.

### Template
```python
pq = [(cost, start_row, start_col)]
while pq:
    cost, r, c = heapq.heappop(pq)
    if visited[r][c]:
        continue
    visited[r][c] = True
    # process and push neighbors with updated cost
```

### Key problems: Swim in Rising Water (LC 778), Path With Minimum Effort (LC 1631), Trapping Rain Water II (LC 407)

---

## Pattern 5: Heap + Binary Search

### When to use
When k-way merge produces elements in order, and you need the kth overall.

### Example: Kth Smallest in Sorted Matrix
Instead of binary search on value (the better approach), you can use a min-heap to extract elements one by one up to k times.

```python
def kthSmallest(matrix: list[list[int]], k: int) -> int:
    n = len(matrix)
    pq = [(matrix[i][0], i, 0) for i in range(n)]
    heapq.heapify(pq)

    result = 0
    while k > 0:
        k -= 1
        val, r, c = heapq.heappop(pq)
        result = val
        if c + 1 < n:
            heapq.heappush(pq, (matrix[r][c + 1], r, c + 1))
    return result
```
