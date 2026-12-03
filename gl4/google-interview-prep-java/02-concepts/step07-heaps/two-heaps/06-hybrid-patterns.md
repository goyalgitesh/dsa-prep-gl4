# Two Heaps - Hybrid Patterns

## Pattern 1: Two Heaps + Sliding Window (Lazy Deletion)

### When to use
When you need the median or kth element in a sliding window.

### Template: Lazy Deletion
```java
PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());
PriorityQueue<Integer> hi = new PriorityQueue<>();
Map<Integer, Integer> toDelete = new HashMap<>(); // lazy deletion tracker
int loSize = 0, hiSize = 0; // effective sizes

void addNum(int num) {
    lo.offer(num);
    hi.offer(lo.poll());
    loSize++; hiSize++;
    // rebalance as needed
}

void removeNum(int num) {
    toDelete.merge(num, 1, Integer::sum);
    if (num <= lo.peek()) loSize--;
    else hiSize--;
    // prune tops lazily
}

void prune(PriorityQueue<Integer> heap) {
    while (!heap.isEmpty() && toDelete.getOrDefault(heap.peek(), 0) > 0) {
        toDelete.merge(heap.peek(), -1, Integer::sum);
        heap.poll();
    }
}
```

---

## Pattern 2: Heap + Greedy (Schedule Optimization)

### When to use
When you need to make optimal greedy choices from a changing pool of candidates.

### Template
```java
sort(items by availability);
PriorityQueue<Integer> available = new PriorityQueue<>(Collections.reverseOrder()); // best candidates so far

for (each decision point) {
    // release newly available items into heap
    while (next item is now available) {
        available.offer(item.value);
    }
    // make greedy choice
    if (!available.isEmpty()) {
        result += available.poll();
    }
}
```

### Key problems: IPO (LC 502), Course Schedule III (LC 630), Minimum Refueling Stops (LC 871)

---

## Pattern 3: Heap + Sorting (Rate/Ratio Sweep)

### When to use
When sorting by one property (ratio) and greedily selecting by another (value).

### Template: Minimum Cost Workers
```java
sort(workers by wage/quality ratio);
PriorityQueue<Integer> qualityHeap = new PriorityQueue<>(Collections.reverseOrder()); // max-heap to track worst qualities
int qualitySum = 0;

for (each worker in sorted order) {
    double rate = (double) worker.wage / worker.quality; // this sets the price
    qualityHeap.offer(worker.quality);
    qualitySum += worker.quality;

    if (qualityHeap.size() > k) { qualitySum -= qualityHeap.poll(); }
    if (qualityHeap.size() == k) result = Math.min(result, rate * qualitySum);
}
```

---

## Pattern 4: Min-Heap for BFS/Dijkstra Variants

### When to use
When BFS needs to process by priority rather than FIFO order.

### Template
```java
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0])); // {cost, row, col}
pq.offer(new int[]{cost, startRow, startCol});
while (!pq.isEmpty()) {
    int[] cur = pq.poll();
    int cost = cur[0], r = cur[1], c = cur[2];
    if (visited[r][c]) continue;
    visited[r][c] = true;
    // process and push neighbors with updated cost
}
```

### Key problems: Swim in Rising Water (LC 778), Path With Minimum Effort (LC 1631), Trapping Rain Water II (LC 407)

---

## Pattern 5: Heap + Binary Search

### When to use
When k-way merge produces elements in order, and you need the kth overall.

### Example: Kth Smallest in Sorted Matrix
Instead of binary search on value (the better approach), you can use a min-heap to extract elements one by one up to k times.

```java
int kthSmallest(int[][] matrix, int k) {
    int n = matrix.length;
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0])); // {val, row, col}
    for (int i = 0; i < n; i++) pq.offer(new int[]{matrix[i][0], i, 0});

    int result = 0;
    while (k-- > 0) {
        int[] cur = pq.poll();
        int val = cur[0], r = cur[1], c = cur[2];
        result = val;
        if (c + 1 < n) pq.offer(new int[]{matrix[r][c + 1], r, c + 1});
    }
    return result;
}
```
