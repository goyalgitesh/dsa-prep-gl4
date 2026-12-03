# Two Heaps - Common Variations & Tricks

## Trick 1: Lazy Deletion for Sliding Window

When you can't remove arbitrary elements from a heap efficiently:

```python
to_remove = defaultdict(int)  # count of elements to lazily delete

def lazy_remove(num):
    to_remove[num] += 1

def prune(heap):
    # heap is a max-heap storing negated values
    while heap and to_remove[-heap[0]] > 0:
        to_remove[-heap[0]] -= 1
        heapq.heappop(heap)

# Call prune before accessing heap[0]
```

**Key**: Track effective sizes separately since len(heap) includes ghost elements.

## Trick 2: Multiset as Alternative to Two Heaps

`SortedList` supports O(log n) arbitrary deletion, avoiding lazy deletion complexity:

```python
# pip install sortedcontainers; or use bisect.insort on a list
from sortedcontainers import SortedList

lo, hi = SortedList(), SortedList()  # lo = lower half, hi = upper half

def add_num(num):
    lo.add(num)
    hi.add(lo.pop())  # move max of lo to hi
    if len(hi) > len(lo):
        lo.add(hi.pop(0))  # move min of hi to lo

def remove_num(num):
    if num in lo:
        lo.remove(num)  # removes a single occurrence
    else:
        hi.remove(num)
    # rebalance...
```

**Warning**: Use `erase(find(x))` not `erase(x)` — the latter removes ALL occurrences!

## Trick 3: Custom Comparators

```python
# Min-heap of tuples (sorts by first, then second) -- the default in heapq:
pq = []

# Custom: sort by second element -> push (second, first) or (second, first, payload)
heapq.heappush(pq, (b, a))

# Custom comparator on indices (key lookup through a captured list):
heapq.heappush(pq, (arr[i], i))   # order by arr[i], carry the index

# For objects, define __lt__ (or use functools.total_ordering / a wrapper class):
class Item:
    def __init__(self, arr, i):
        self.arr, self.i = arr, i
    def __lt__(self, other):
        return self.arr[self.i] < other.arr[other.i]
```

## Trick 4: K-Way Merge Pattern

```python
# For k sorted arrays, maintain min-heap of size k:
# (value, array_index, element_index)
pq = []

# Initialize with first element of each array
for i in range(k):
    if arrays[i]:
        heapq.heappush(pq, (arrays[i][0], i, 0))

# Extract min, push next from same array
while pq:
    val, ai, ei = heapq.heappop(pq)
    process(val)
    if ei + 1 < len(arrays[ai]):
        heapq.heappush(pq, (arrays[ai][ei + 1], ai, ei + 1))
```

## Trick 5: Indexed Priority Queue (for update operations)

When you need to update priorities of existing elements:

```python
# Use a SortedList of (priority, id) for O(log n) update:
# pip install sortedcontainers; or use bisect.insort on a list
from sortedcontainers import SortedList
pq = SortedList()  # (priority, id)

def update(id, old_pri, new_pri):
    pq.remove((old_pri, id))
    pq.add((new_pri, id))
```

## Trick 6: Heap for Greedy "Regret" Pattern

```python
# Take greedily, but allow "undo" of worst past decision:
taken = []  # max-heap (negated) of costs of taken items
total_cost = 0

for item in items:
    total_cost += item.cost
    heapq.heappush(taken, -item.cost)

    if total_cost > budget:
        total_cost += heapq.heappop(taken)  # undo the most expensive decision (value is negated)
# len(taken) = maximum items within budget
```

## Trick 7: Two Heaps Rebalance Patterns

```python
# Pattern A: Always push to lo first (ensure -lo[0] <= hi[0]):
heapq.heappush(lo, -num)
heapq.heappush(hi, -heapq.heappop(lo))
if len(hi) > len(lo):
    heapq.heappush(lo, -heapq.heappop(hi))

# Pattern B: Decide which heap based on value:
if not lo or num <= -lo[0]:
    heapq.heappush(lo, -num)
else:
    heapq.heappush(hi, num)
# Then rebalance sizes...
```

Pattern A is simpler and less error-prone.

## Quick Reference: Choosing the Right Heap Structure

| Need | Structure | Reason |
|------|-----------|--------|
| Median | Two heaps (max+min) | O(1) median, O(log n) insert |
| Kth largest | Min-heap size k | Top = kth largest |
| Sliding median | Two SortedLists | O(log n) arbitrary delete |
| K-way merge | Min-heap size k | Extract global min |
| Greedy best choice | Max-heap of candidates | O(log n) extract-max |
| Scheduling (earliest) | Min-heap of end times | O(log n) extract-min |
| Priority with update | SortedList of (priority, id) | O(log n) update |
