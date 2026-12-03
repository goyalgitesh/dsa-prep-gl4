# Common Tricks & Reusable Techniques

## Trick 1: Doubly Linked List + Hash Map for O(1) Everything

### The Pattern
When you need O(1) lookup AND O(1) positional operations (move to front, remove from middle, insert at position), combine a hash map with a doubly linked list.

```
Hash Map: key -> iterator/pointer to DLL node
DLL:      maintains ordering (recency, priority, etc.)
```

### Why It Works
- Hash map: O(1) to find the node given a key
- DLL: O(1) to unlink/relink a node when you have its reference
- Together: O(1) to find AND reposition any element

### Python Implementation with OrderedDict

```python
from collections import OrderedDict

# Using OrderedDict (hash map + doubly linked list); first = front
dll = OrderedDict()  # key -> value

# Insert at front: O(1)
dll[key] = val
dll.move_to_end(key, last=False)

# Move to front: O(1)
dll.move_to_end(key, last=False)

# Remove by key: O(1)
del dll[key]

# Access LRU (back): O(1)
lruKey, lruVal = next(reversed(dll.items()))
```

### Applications
- LRU Cache (recency ordering)
- LFU Cache (frequency buckets, each is a DLL)
- All O'one Data Structure (LC 432)
- Browser history with back/forward
- Undo/redo stacks with random access

### Template

```python
from collections import OrderedDict
from typing import Generic, TypeVar

K = TypeVar("K")
V = TypeVar("V")

class OrderedHashMap(Generic[K, V]):
    def __init__(self):
        self.dll = OrderedDict()  # first = front, last = back; also serves as the index

    def pushFront(self, k: K, v: V) -> None:
        if k in self.dll:
            self.erase(k)
        self.dll[k] = v
        self.dll.move_to_end(k, last=False)

    def moveToFront(self, k: K) -> None:
        self.dll.move_to_end(k, last=False)

    def erase(self, k: K) -> None:
        del self.dll[k]

    def popBack(self) -> tuple[K, V]:
        return self.dll.popitem(last=True)

    def contains(self, k: K) -> bool:
        return k in self.dll

    def get(self, k: K) -> V:
        return self.dll[k]

    def size(self) -> int:
        return len(self.dll)
```

---

## Trick 2: Ordered Map for Intervals

### The Pattern
Use a `SortedDict` (start -> end) to maintain a set of non-overlapping intervals with efficient neighbor queries.

### Core Operations

```python
from sortedcontainers import SortedDict  # pip install sortedcontainers; or use bisect.insort on a list

intervals = SortedDict()  # start -> end, representing [start, end)

# 1. Find interval containing point x
def findContaining(x: int) -> tuple[int, int]:
    idx = intervals.bisect_right(x)  # first with start > x
    if idx == 0:
        return (-1, -1)  # no interval contains x
    s, e = intervals.peekitem(idx - 1)  # now s <= x
    if e > x:
        return (s, e)
    return (-1, -1)

# 2. Add interval [left, right), merging overlaps
def addInterval(left: int, right: int) -> None:
    idx = intervals.bisect_right(left)
    if idx > 0:
        idx -= 1
        if intervals.peekitem(idx)[1] < left:
            idx += 1
    while idx < len(intervals) and intervals.peekitem(idx)[0] <= right:
        s, e = intervals.popitem(idx)  # remove; the next item slides into idx
        left = min(left, s)
        right = max(right, e)
    intervals[left] = right

# 3. Remove interval [left, right)
def removeInterval(left: int, right: int) -> None:
    idx = intervals.bisect_right(left)
    if idx > 0:
        idx -= 1
        if intervals.peekitem(idx)[1] <= left:
            idx += 1
    toAdd = []
    while idx < len(intervals) and intervals.peekitem(idx)[0] < right:
        s, e = intervals.popitem(idx)
        if s < left:
            toAdd.append((s, left))
        if e > right:
            toAdd.append((right, e))
    for s, e in toAdd:
        intervals[s] = e

# 4. Check if [left, right) is fully covered
def queryRange(left: int, right: int) -> bool:
    idx = intervals.bisect_right(left)
    if idx == 0:
        return False
    s, e = intervals.peekitem(idx - 1)
    return s <= left and e >= right
```

### Applications
- My Calendar I, II, III
- Range Module
- Meeting rooms problems
- Data stream intervals (LC 352)
- Merge intervals dynamically

---

## Trick 3: Array + Hash Map for O(1) Randomization

### The Pattern
When you need O(1) insert, delete, AND uniform random selection:
- **Array** stores elements contiguously (enables uniform random via index)
- **Hash map** stores value -> index (enables O(1) lookup for deletion)
- **Swap-with-last** enables O(1) deletion from array

### Template

```python
import random

class RandomizedCollection:
    def __init__(self):
        self.nums = []
        self.valToIndices = {}  # val -> set of indices in nums

    def insert(self, val: int) -> bool:
        self.valToIndices.setdefault(val, set()).add(len(self.nums))
        self.nums.append(val)
        return len(self.valToIndices[val]) == 1

    def remove(self, val: int) -> bool:
        if val not in self.valToIndices or not self.valToIndices[val]:
            return False

        removeIdx = next(iter(self.valToIndices[val]))
        lastVal = self.nums[-1]
        lastIdx = len(self.nums) - 1

        # Move last element to removed position
        self.nums[removeIdx] = lastVal
        self.valToIndices[lastVal].add(removeIdx)
        self.valToIndices[lastVal].discard(lastIdx)

        # Remove the target
        self.valToIndices[val].discard(removeIdx)
        if not self.valToIndices[val]:
            del self.valToIndices[val]

        self.nums.pop()
        return True

    def getRandom(self) -> int:
        return random.choice(self.nums)
```

### Variants
- **Without duplicates (LC 380):** Use `dict[int, int]` instead of set of indices
- **With duplicates (LC 381):** Use `dict[int, set[int]]`
- **Weighted random:** Store weights, use prefix sum + binary search

---

## Trick 4: Frequency Bucket Technique

### The Pattern
When tracking elements by frequency and need O(1) access to min/max frequency:
- Maintain `freq -> set/list of elements at that frequency`
- Track minFreq or maxFreq as a simple integer
- Update rules ensure the tracked frequency stays correct

### Implementation

```python
from collections import defaultdict, OrderedDict

# Track minFreq (for LFU eviction)
minFreq = 0
keyToFreq = {}
freqToKeys = defaultdict(OrderedDict)  # freq -> ordered keys (first = LRU order); O(1) remove by key

def incrementFreq(key: int) -> None:
    global minFreq
    freq = keyToFreq[key]
    keyToFreq[key] += 1

    # Remove from old bucket
    del freqToKeys[freq][key]  # O(1) with OrderedDict
    if not freqToKeys[freq]:
        del freqToKeys[freq]
        if minFreq == freq:
            minFreq += 1

    # Add to new bucket (end = most recent)
    freqToKeys[freq + 1][key] = None

def addNewKey(key: int) -> None:
    global minFreq
    keyToFreq[key] = 1
    freqToKeys[1][key] = None
    minFreq = 1  # new key always has frequency 1
```

### Why minFreq Maintenance is O(1)

Two cases when minFreq changes:
1. **A key at minFreq is accessed:** If that was the last key at minFreq, then minFreq++. (No other key can have lower frequency since they would have been evicted.)
2. **A new key is inserted:** minFreq = 1. (New keys always start at frequency 1.)

We never need to search for the new minimum.

### Applications
- LFU Cache
- All O'one Data Structure (inc/dec with O(1) getMaxKey/getMinKey)
- Top K frequent elements (bucket sort approach)

---

## Trick 5: Sentinel Nodes for Cleaner DLL Code

### The Problem
Without sentinels, DLL operations need null checks:
```python
# Without sentinels - many edge cases
def remove(node):
    global head, tail
    if node.prev:
        node.prev.next = node.next
    else:
        head = node.next  # removing head
    if node.next:
        node.next.prev = node.prev
    else:
        tail = node.prev  # removing tail
```

### The Solution
```python
# With sentinels - no edge cases
class Node:
    def __init__(self, key: int, val: int):
        self.key, self.val = key, val
        self.prev = None
        self.next = None

head = None  # sentinel, never removed
tail = None  # sentinel, never removed

def init() -> None:
    global head, tail
    head = Node(0, 0)
    tail = Node(0, 0)
    head.next = tail
    tail.prev = head

def addAfterHead(node: Node) -> None:
    node.next = head.next
    node.prev = head
    head.next.prev = node
    head.next = node

def removeNode(node: Node) -> None:
    node.prev.next = node.next
    node.next.prev = node.prev

def moveToFront(node: Node) -> None:
    removeNode(node)
    addAfterHead(node)
```

### When to Use
- Any time you implement a DLL from scratch (not using OrderedDict)
- Makes code cleaner and less error-prone
- Slight overhead of 2 dummy nodes (negligible)

---

## Trick 6: String Encoding as Hash Key

### The Pattern
When grouping items by complex criteria, encode the grouping property as a string key.

```python
# Group Anagrams: frequency signature as key
def getKey(s: str) -> str:
    freq = [0] * 26
    for c in s:
        freq[ord(c) - ord('a')] += 1
    key = ""
    for i in range(26):
        key += str(freq[i]) + "#"
    return key

# Grid state as key (for BFS on grid configurations)
def gridToString(grid: list[list[int]]) -> str:
    key = ""
    for row in grid:
        for x in row:
            key += str(x) + ","
    return key  # or simply tuple(map(tuple, grid)) as a hashable key

# Point set as key
def pointsKey(points: list[tuple[int, int]]) -> str:
    points.sort()
    key = ""
    for x, y in points:
        key += str(x) + "," + str(y) + ";"
    return key
```

### Trade-off
- Pro: Simple, works with any data, no custom hash function needed
- Con: String construction and hashing is slower than numeric hashing
- Use when: Problem size is moderate (< 10^5), or when custom hash is complex

---

## Trick 7: Two Hash Maps for Bidirectional Mapping

### The Pattern
When you need to look up in both directions (key->value AND value->key):

```python
forward = {}   # A -> B
backward = {}  # B -> A

def add(a: int, b: int) -> None:
    forward[a] = b
    backward[b] = a

def removeByA(a: int) -> None:
    b = forward.pop(a)
    del backward[b]
```

### Applications
- Isomorphic strings (character mapping both ways)
- Word pattern matching
- Design phone directory
- Bijection verification

---

## Trick 8: Lazy Propagation / Lazy Deletion

### The Pattern
Instead of immediately processing deletions or updates throughout a complex structure, mark items and handle them when encountered.

```python
import heapq

# Example: Priority queue with lazy deletion
class LazyPQ:
    def __init__(self):
        self.pq = []  # (-priority, id): heapq is a min-heap, negate for max-heap
        self.deleted = set()

    def push(self, id: int, priority: int) -> None:
        heapq.heappush(self.pq, (-priority, id))

    def remove(self, id: int) -> None:
        self.deleted.add(id)  # lazy: don't actually remove from PQ

    def top(self) -> int:
        while self.pq and self.pq[0][1] in self.deleted:
            self.deleted.discard(self.pq[0][1])
            heapq.heappop(self.pq)  # skip deleted items
        return -1 if not self.pq else self.pq[0][1]
```

### Applications
- Dijkstra with decrease-key (just push again, ignore stale entries)
- Design Leaderboard with score updates
- Hit counter (ignore expired entries on read)

---

## Quick Reference Card

| Need | Trick | Complexity |
|------|-------|-----------|
| O(1) lookup + O(1) order change | HashMap + DLL | O(1) all ops |
| O(1) insert + delete + random | Array + HashMap + swap-with-last | O(1) all ops |
| Intervals with merge/split | Ordered map (start->end) | O(log n) query, O(k) modify |
| O(1) min/max frequency access | Frequency buckets + minFreq tracker | O(1) all ops |
| Clean DLL without null checks | Sentinel head/tail nodes | Same complexity, less bugs |
| Complex grouping key | String encoding | O(key_len) per operation |
| Bidirectional lookup | Two hash maps (forward + backward) | O(1) both directions |
| Deferred cleanup | Lazy deletion with validity check | Amortized O(1) |
