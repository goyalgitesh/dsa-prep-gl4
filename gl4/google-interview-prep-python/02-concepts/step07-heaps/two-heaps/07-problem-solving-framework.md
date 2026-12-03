# Two Heaps - Problem Solving Framework

## Decision Process

### When to Use One Heap vs Two Heaps vs Other

```
Need median dynamically → Two heaps
Need kth largest/smallest → Single heap of size k
Need to merge k sorted lists → K-way min-heap
Need greedy "best available" → Max-heap or min-heap
Need sliding window median → Two heaps + lazy deletion (or two multisets)
```

### Step 1: Identify the Pattern

1. Does the problem need **median** or **middle partition**? → Two heaps
2. Does the problem need the **top k** or **bottom k** elements? → Single heap
3. Is there a **greedy choice** from a pool? → Heap for efficient selection
4. Are there **k sorted sequences** to merge? → K-way heap
5. Is there **priority-based scheduling**? → Heap(s) for active/waiting

### Step 2: Choose Heap Type

```
Need largest on top (pick best) → Max-heap: heapq with negated values (push -x, pop -heappop)
Need smallest on top (pick cheapest/earliest) → Min-heap: heapq (default)
Need both → Two heaps (or SortedList for full access)
```

---

## Common Mistakes and Fixes

### Mistake 1: Forgetting to rebalance
```
WRONG: Push to one heap without checking balance
RIGHT: After every add/remove, ensure |lo.size() - hi.size()| <= 1
```

### Mistake 2: Lazy deletion without tracking effective size
```
WRONG: Using heap.size() (includes ghost elements)
RIGHT: Track effective size separately: loSize, hiSize
```

### Mistake 3: Wrong heap for the pattern
```
"Kth largest" → need MIN-heap of size k (not max-heap!)
  Min-heap top = kth largest (smallest of the k largest)
"Kth smallest" → need MAX-heap of size k
  Max-heap top = kth smallest (largest of the k smallest)
```

### Mistake 4: Not handling duplicates
```
With multiset: use erase(find(x)) not erase(x) — the latter removes ALL occurrences!
```

---

## Interview Tips

### 1. Explain the invariant
"My max-heap contains the smaller half, my min-heap contains the larger half. The invariant is that max_heap.top() <= min_heap.top() and sizes differ by at most 1."

### 2. Know the SortedList alternative
For interviews, mention: "I could also use two `SortedList`s which support O(log n) arbitrary deletion, avoiding the lazy deletion complexity."

### 3. State complexity clearly
"Insert: O(log n). Find median: O(1). Delete with lazy deletion: O(log n) amortized."

### 4. For greedy + heap problems
"I sort by [criterion] to process in order, and maintain a heap of [what] to make greedy selections. The heap gives me the best choice in O(log n)."

---

## Template Quick Reference

```python
# TWO HEAPS (median)
lo = []  # max-heap (negated values)
hi = []  # min-heap

def add(num):
    heapq.heappush(lo, -num)
    heapq.heappush(hi, -heapq.heappop(lo))
    if len(hi) > len(lo):
        heapq.heappush(lo, -heapq.heappop(hi))

# KTH LARGEST (min-heap of size k)
pq = []
heapq.heappush(pq, val)
if len(pq) > k:
    heapq.heappop(pq)
# pq[0] = kth largest

# K-WAY MERGE
pq = []
# push (value, list_idx, elem_idx) for first element of each list
# pop smallest, push next from same list

# GREEDY SCHEDULE
tasks.sort(key=deadline)
taken = []  # max-heap (negated) of costs
for task in tasks:
    take(task)
    if over_budget:
        drop(-heapq.heappop(taken))
```
