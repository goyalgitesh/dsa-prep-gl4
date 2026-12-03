# Two Heaps - Common Variations & Tricks

## Trick 1: Lazy Deletion for Sliding Window

When you can't remove arbitrary elements from a heap efficiently:

```cpp
unordered_map<int, int> toRemove; // count of elements to lazily delete

void lazyRemove(int num) {
    toRemove[num]++;
}

void prune(priority_queue<int>& heap) {
    while (!heap.empty() && toRemove[heap.top()] > 0) {
        toRemove[heap.top()]--;
        heap.pop();
    }
}

// Call prune before accessing .top()
```

**Key**: Track effective sizes separately since heap.size() includes ghost elements.

## Trick 2: Multiset as Alternative to Two Heaps

`multiset` supports O(log n) arbitrary deletion, avoiding lazy deletion complexity:

```cpp
multiset<int> lo, hi; // lo = lower half, hi = upper half

void addNum(int num) {
    lo.insert(num);
    hi.insert(*lo.rbegin());
    lo.erase(prev(lo.end()));
    if (hi.size() > lo.size()) {
        lo.insert(*hi.begin());
        hi.erase(hi.begin());
    }
}

void removeNum(int num) {
    if (lo.count(num)) lo.erase(lo.find(num)); // find() returns single iterator
    else hi.erase(hi.find(num));
    // rebalance...
}
```

**Warning**: Use `erase(find(x))` not `erase(x)` — the latter removes ALL occurrences!

## Trick 3: Custom Comparators

```cpp
// Min-heap of pairs (sort by first, then second):
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;

// Custom: sort by second element
auto cmp = [](pair<int,int>& a, pair<int,int>& b) { return a.second > b.second; };
priority_queue<pair<int,int>, vector<pair<int,int>>, decltype(cmp)> pq(cmp);

// Lambda with capture (C++20 or use struct):
struct Compare {
    vector<int>& arr;
    bool operator()(int a, int b) { return arr[a] > arr[b]; }
};
```

## Trick 4: K-Way Merge Pattern

```cpp
// For k sorted arrays, maintain min-heap of size k:
// {value, array_index, element_index}
priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;

// Initialize with first element of each array
for (int i = 0; i < k; i++)
    if (!arrays[i].empty())
        pq.push({arrays[i][0], i, 0});

// Extract min, push next from same array
while (!pq.empty()) {
    auto [val, ai, ei] = pq.top(); pq.pop();
    process(val);
    if (ei + 1 < arrays[ai].size())
        pq.push({arrays[ai][ei+1], ai, ei+1});
}
```

## Trick 5: Indexed Priority Queue (for update operations)

When you need to update priorities of existing elements:

```cpp
// Use a set<pair<priority, id>> for O(log n) update:
set<pair<int,int>> pq; // {priority, id}

void update(int id, int oldPri, int newPri) {
    pq.erase({oldPri, id});
    pq.insert({newPri, id});
}
```

## Trick 6: Heap for Greedy "Regret" Pattern

```cpp
// Take greedily, but allow "undo" of worst past decision:
priority_queue<int> taken; // max-heap of costs of taken items
int totalCost = 0;

for (auto& item : items) {
    totalCost += item.cost;
    taken.push(item.cost);
    
    if (totalCost > budget) {
        totalCost -= taken.top(); // undo the most expensive decision
        taken.pop();
    }
}
// taken.size() = maximum items within budget
```

## Trick 7: Two Heaps Rebalance Patterns

```cpp
// Pattern A: Always push to lo first (ensure lo.top() <= hi.top()):
lo.push(num);
hi.push(lo.top()); lo.pop();
if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }

// Pattern B: Decide which heap based on value:
if (lo.empty() || num <= lo.top()) lo.push(num);
else hi.push(num);
// Then rebalance sizes...
```

Pattern A is simpler and less error-prone.

## Quick Reference: Choosing the Right Heap Structure

| Need | Structure | Reason |
|------|-----------|--------|
| Median | Two heaps (max+min) | O(1) median, O(log n) insert |
| Kth largest | Min-heap size k | Top = kth largest |
| Sliding median | Two multisets | O(log n) arbitrary delete |
| K-way merge | Min-heap size k | Extract global min |
| Greedy best choice | Max-heap of candidates | O(log n) extract-max |
| Scheduling (earliest) | Min-heap of end times | O(log n) extract-min |
| Priority with update | set<pair<priority,id>> | O(log n) update |
