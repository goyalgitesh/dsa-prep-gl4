# Two Heaps - Hybrid Patterns

## Pattern 1: Two Heaps + Sliding Window (Lazy Deletion)

### When to use
When you need the median or kth element in a sliding window.

### Template: Lazy Deletion
```cpp
priority_queue<int> lo;
priority_queue<int, vector<int>, greater<int>> hi;
unordered_map<int, int> toDelete; // lazy deletion tracker
int loSize = 0, hiSize = 0; // effective sizes

void addNum(int num) {
    lo.push(num);
    hi.push(lo.top()); lo.pop();
    loSize++; hiSize++;
    // rebalance as needed
}

void removeNum(int num) {
    toDelete[num]++;
    if (num <= lo.top()) loSize--;
    else hiSize--;
    // prune tops lazily
}

void prune(priority_queue<int>& heap) {
    while (!heap.empty() && toDelete[heap.top()]) {
        toDelete[heap.top()]--;
        heap.pop();
    }
}
```

---

## Pattern 2: Heap + Greedy (Schedule Optimization)

### When to use
When you need to make optimal greedy choices from a changing pool of candidates.

### Template
```cpp
sort(items by availability);
priority_queue<int> available; // best candidates so far

for (each decision point) {
    // release newly available items into heap
    while (next item is now available) {
        available.push(item.value);
    }
    // make greedy choice
    if (!available.empty()) {
        result += available.top(); available.pop();
    }
}
```

### Key problems: IPO (LC 502), Course Schedule III (LC 630), Minimum Refueling Stops (LC 871)

---

## Pattern 3: Heap + Sorting (Rate/Ratio Sweep)

### When to use
When sorting by one property (ratio) and greedily selecting by another (value).

### Template: Minimum Cost Workers
```cpp
sort(workers by wage/quality ratio);
priority_queue<int> qualityHeap; // max-heap to track worst qualities
int qualitySum = 0;

for (each worker in sorted order) {
    double rate = worker.wage / worker.quality; // this sets the price
    qualityHeap.push(worker.quality);
    qualitySum += worker.quality;
    
    if (heap.size() > k) { qualitySum -= qualityHeap.top(); qualityHeap.pop(); }
    if (heap.size() == k) result = min(result, rate * qualitySum);
}
```

---

## Pattern 4: Min-Heap for BFS/Dijkstra Variants

### When to use
When BFS needs to process by priority rather than FIFO order.

### Template
```cpp
priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
pq.push({cost, startRow, startCol});
while (!pq.empty()) {
    auto [cost, r, c] = pq.top(); pq.pop();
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

```cpp
int kthSmallest(vector<vector<int>>& matrix, int k) {
    int n = matrix.size();
    priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
    for (int i = 0; i < n; i++) pq.push({matrix[i][0], i, 0});
    
    int result = 0;
    while (k--) {
        auto [val, r, c] = pq.top(); pq.pop();
        result = val;
        if (c + 1 < n) pq.push({matrix[r][c+1], r, c+1});
    }
    return result;
}
```
