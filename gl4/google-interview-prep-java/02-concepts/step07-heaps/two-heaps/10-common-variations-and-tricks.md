# Two Heaps - Common Variations & Tricks

## Trick 1: Lazy Deletion for Sliding Window

When you can't remove arbitrary elements from a heap efficiently:

```java
Map<Integer, Integer> toRemove = new HashMap<>(); // count of elements to lazily delete

void lazyRemove(int num) {
    toRemove.merge(num, 1, Integer::sum);
}

void prune(PriorityQueue<Integer> heap) {
    while (!heap.isEmpty() && toRemove.getOrDefault(heap.peek(), 0) > 0) {
        toRemove.merge(heap.peek(), -1, Integer::sum);
        heap.poll();
    }
}

// Call prune before accessing .peek()
```

**Key**: Track effective sizes separately since heap.size() includes ghost elements.

## Trick 2: Multiset as Alternative to Two Heaps

`TreeMap<Integer,Integer>` (a multiset) supports O(log n) arbitrary deletion, avoiding lazy deletion complexity:

```java
// Java has no multiset: use TreeMap<value, count>. lo = lower half, hi = upper half
TreeMap<Integer, Integer> lo = new TreeMap<>(), hi = new TreeMap<>();
int loSize = 0, hiSize = 0; // total element counts (TreeMap.size() counts distinct keys)

void add(TreeMap<Integer, Integer> m, int x) { m.merge(x, 1, Integer::sum); }
void remove(TreeMap<Integer, Integer> m, int x) { if (m.merge(x, -1, Integer::sum) == 0) m.remove(x); }

void addNum(int num) {
    add(lo, num); loSize++;
    int top = lo.lastKey();       // like *lo.rbegin()
    remove(lo, top); loSize--;
    add(hi, top); hiSize++;
    if (hiSize > loSize) {
        int low = hi.firstKey();  // like *hi.begin()
        remove(hi, low); hiSize--;
        add(lo, low); loSize++;
    }
}

void removeNum(int num) {
    if (lo.containsKey(num)) { remove(lo, num); loSize--; } // removes a single occurrence
    else { remove(hi, num); hiSize--; }
    // rebalance...
}
```

**Warning**: Use `erase(find(x))` not `erase(x)` — the latter removes ALL occurrences!

## Trick 3: Custom Comparators

```java
// Min-heap of pairs (sort by first, then second):
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) ->
    a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

// Custom: sort by second element
PriorityQueue<int[]> pq2 = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));

// Lambda with capture (lambdas capture effectively-final variables directly):
int[] arr = ...;
PriorityQueue<Integer> pq3 = new PriorityQueue<>((a, b) -> Integer.compare(arr[a], arr[b]));
// or use Comparator.comparingInt(a -> arr[a])
```

## Trick 4: K-Way Merge Pattern

```java
// For k sorted arrays, maintain min-heap of size k:
// {value, array_index, element_index}
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));

// Initialize with first element of each array
for (int i = 0; i < k; i++)
    if (arrays[i].length > 0)
        pq.offer(new int[]{arrays[i][0], i, 0});

// Extract min, push next from same array
while (!pq.isEmpty()) {
    int[] cur = pq.poll();
    int val = cur[0], ai = cur[1], ei = cur[2];
    process(val);
    if (ei + 1 < arrays[ai].length)
        pq.offer(new int[]{arrays[ai][ei + 1], ai, ei + 1});
}
```

## Trick 5: Indexed Priority Queue (for update operations)

When you need to update priorities of existing elements:

```java
// Use a TreeSet<int[]> ordered by {priority, id} for O(log n) update:
TreeSet<int[]> pq = new TreeSet<>((a, b) ->
    a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1])); // {priority, id}

void update(int id, int oldPri, int newPri) {
    pq.remove(new int[]{oldPri, id});
    pq.add(new int[]{newPri, id});
}
```

## Trick 6: Heap for Greedy "Regret" Pattern

```java
// Take greedily, but allow "undo" of worst past decision:
PriorityQueue<Integer> taken = new PriorityQueue<>(Collections.reverseOrder()); // max-heap of costs of taken items
int totalCost = 0;

for (Item item : items) {
    totalCost += item.cost;
    taken.offer(item.cost);

    if (totalCost > budget) {
        totalCost -= taken.poll(); // undo the most expensive decision
    }
}
// taken.size() = maximum items within budget
```

## Trick 7: Two Heaps Rebalance Patterns

```java
// Pattern A: Always push to lo first (ensure lo.peek() <= hi.peek()):
lo.offer(num);
hi.offer(lo.poll());
if (hi.size() > lo.size()) { lo.offer(hi.poll()); }

// Pattern B: Decide which heap based on value:
if (lo.isEmpty() || num <= lo.peek()) lo.offer(num);
else hi.offer(num);
// Then rebalance sizes...
```

Pattern A is simpler and less error-prone.

## Quick Reference: Choosing the Right Heap Structure

| Need | Structure | Reason |
|------|-----------|--------|
| Median | Two heaps (max+min) | O(1) median, O(log n) insert |
| Kth largest | Min-heap size k | Top = kth largest |
| Sliding median | Two TreeMap multisets | O(log n) arbitrary delete |
| K-way merge | Min-heap size k | Extract global min |
| Greedy best choice | Max-heap of candidates | O(log n) extract-max |
| Scheduling (earliest) | Min-heap of end times | O(log n) extract-min |
| Priority with update | TreeSet<int[]> ordered by {priority,id} | O(log n) update |
