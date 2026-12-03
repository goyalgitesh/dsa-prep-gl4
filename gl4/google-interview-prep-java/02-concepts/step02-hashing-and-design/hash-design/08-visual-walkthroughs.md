# Visual Walkthroughs

## LRU Cache - Internal State Diagrams

### Data Structure Layout

```
HashMap: key -> pointer to DLL node
DLL:    [MRU] <-> [node] <-> ... <-> [LRU]
         front                         back
```

### Operation Sequence (capacity = 3)

**put(1, "A")**
```
HashMap: {1: node1}
DLL:    [1:A]
         ^front/back
```

**put(2, "B")**
```
HashMap: {1: node1, 2: node2}
DLL:    [2:B] <-> [1:A]
         ^front          ^back
```

**put(3, "C")**
```
HashMap: {1: node1, 2: node2, 3: node3}
DLL:    [3:C] <-> [2:B] <-> [1:A]
         ^front                    ^back
```

**get(1)** - Move node1 to front, return "A"
```
HashMap: {1: node1, 2: node2, 3: node3}
DLL:    [1:A] <-> [3:C] <-> [2:B]
         ^front                    ^back
         (node1 moved to front)
```

**put(4, "D")** - Capacity full, evict LRU (2:B), add new at front
```
HashMap: {1: node1, 3: node3, 4: node4}  (key 2 removed)
DLL:    [4:D] <-> [1:A] <-> [3:C]
         ^front                    ^back
         (2:B evicted from back, 4:D added to front)
```

**put(1, "A2")** - Key exists, update value and move to front
```
HashMap: {1: node1, 3: node3, 4: node4}
DLL:    [1:A2] <-> [4:D] <-> [3:C]
         ^front                     ^back
         (node1 updated and moved to front)
```

**get(3)** - Move node3 to front, return "C"
```
HashMap: {1: node1, 3: node3, 4: node4}
DLL:    [3:C] <-> [1:A2] <-> [4:D]
         ^front                     ^back
```

**put(5, "E")** - Evict LRU (4:D)
```
HashMap: {1: node1, 3: node3, 5: node5}  (key 4 removed)
DLL:    [5:E] <-> [3:C] <-> [1:A2]
         ^front                     ^back
```

### Key Implementation Detail: splice()
```java
// Moving a node to front is O(1) with a hand-rolled doubly linked list (or LinkedHashMap access order)
// Unlink the node from its current position, then relink right after the head sentinel:
node.prev.next = node.next;
node.next.prev = node.prev;
node.next = head.next;
node.prev = head;
head.next.prev = node;
head.next = node;
// No allocation, no copy - just pointer manipulation
```

---

## LFU Cache - Internal State Diagrams

### Data Structure Layout

```
keyValFreq:  key -> {value, frequency}
keyIter:     key -> iterator to position in frequency list
freqList:    frequency -> DLL of keys [MRU ... LRU]
minFreq:     smallest frequency with non-empty list
```

### Operation Sequence (capacity = 3)

**put(1, "A")**
```
keyValFreq: {1: ("A", freq=1)}
freqList:   {1: [1]}       (freq 1 has key 1)
minFreq: 1
```

**put(2, "B")**
```
keyValFreq: {1: ("A", 1), 2: ("B", 1)}
freqList:   {1: [2, 1]}    (freq 1: key 2 is more recent than key 1)
minFreq: 1                        ^MRU    ^LRU
```

**put(3, "C")**
```
keyValFreq: {1: ("A", 1), 2: ("B", 1), 3: ("C", 1)}
freqList:   {1: [3, 2, 1]}
minFreq: 1        ^MRU       ^LRU
```

**get(1)** - Frequency of key 1 becomes 2
```
keyValFreq: {1: ("A", 2), 2: ("B", 1), 3: ("C", 1)}
freqList:   {1: [3, 2],  2: [1]}
minFreq: 1      ^MRU ^LRU    ^only element
```

**get(2)** - Frequency of key 2 becomes 2
```
keyValFreq: {1: ("A", 2), 2: ("B", 2), 3: ("C", 1)}
freqList:   {1: [3],  2: [2, 1]}
minFreq: 1    ^only      ^MRU ^LRU
```

**put(4, "D")** - Capacity full! Evict LFU. minFreq=1, LRU in freq 1 is key 3.
```
keyValFreq: {1: ("A", 2), 2: ("B", 2), 4: ("D", 1)}  (key 3 evicted)
freqList:   {1: [4],  2: [2, 1]}
minFreq: 1    ^new       ^MRU ^LRU
```

**get(1)** - Frequency of key 1 becomes 3
```
keyValFreq: {1: ("A", 3), 2: ("B", 2), 4: ("D", 1)}
freqList:   {1: [4],  2: [2],  3: [1]}
minFreq: 1                        ^new
```

**put(5, "E")** - Evict LFU. minFreq=1, evict key 4.
```
keyValFreq: {1: ("A", 3), 2: ("B", 2), 5: ("E", 1)}  (key 4 evicted)
freqList:   {1: [5],  2: [2],  3: [1]}
minFreq: 1    ^new
```

### Key Insight: Why minFreq Works

- When we insert a new key, minFreq = 1 (new key has frequency 1)
- When we access a key at minFreq and its frequency list becomes empty, minFreq++
- We never need to scan all frequencies to find the minimum
- This gives us O(1) eviction

### Eviction Decision Tree
```
Need to evict?
  |
  v
Look at freqList[minFreq]
  |
  v
Take the BACK element (LRU among least frequent)
  |
  v
Remove from freqList, keyValFreq, keyIter
  |
  v
If freqList[minFreq] is now empty, no need to update minFreq
(because we're about to insert a new key which sets minFreq = 1)
```

---

## Insert Delete GetRandom O(1) - Internal State Diagrams

### Data Structure Layout

```
nums:      [val1, val2, val3, ...]   (dense array, no gaps)
valToIdx:  {val -> index in nums}
```

### Operation Sequence

**insert(10)**
```
nums:     [10]
valToIdx: {10: 0}
```

**insert(20)**
```
nums:     [10, 20]
valToIdx: {10: 0, 20: 1}
```

**insert(30)**
```
nums:     [10, 20, 30]
valToIdx: {10: 0, 20: 1, 30: 2}
```

**insert(40)**
```
nums:     [10, 20, 30, 40]
valToIdx: {10: 0, 20: 1, 30: 2, 40: 3}
```

**remove(20)** - Swap with last (40), then pop
```
Step 1: Find index of 20 -> idx = 1
Step 2: Last element is 40 (at index 3)
Step 3: nums[1] = 40, valToIdx[40] = 1
Step 4: nums.removeLast(), valToIdx.erase(20)

nums:     [10, 40, 30]
valToIdx: {10: 0, 40: 1, 30: 2}
```

**remove(10)** - Swap with last (30), then pop
```
Step 1: Find index of 10 -> idx = 0
Step 2: Last element is 30 (at index 2)
Step 3: nums[0] = 30, valToIdx[30] = 0
Step 4: nums.removeLast(), valToIdx.erase(10)

nums:     [30, 40]
valToIdx: {30: 0, 40: 1}
```

**getRandom()** - Return nums[rand() % 2] -> either 30 or 40 with equal probability

**insert(50)**
```
nums:     [30, 40, 50]
valToIdx: {30: 0, 40: 1, 50: 2}
```

**remove(40)** - Swap with last (50), then pop
```
nums:     [30, 50]
valToIdx: {30: 0, 50: 1}
```

### Why Swap-with-Last Works

```
Problem: Array deletion at arbitrary index is O(n) due to shifting.
Insight: If order doesn't matter, we can swap the target with the last element.

Before remove(X):  [..., X, ..., last]
                         ^idx          ^size-1

After swap:        [..., last, ..., X]
                         ^idx          ^size-1

After removeLast:    [..., last, ...]
                         ^idx

Cost: O(1) - just one swap, one pop, two hash map updates.
```

### Edge Case: Removing the Last Element

```
nums:     [10, 20, 30]
remove(30):  30 is already the last element!

Step 1: idx = 2, last = 30 (same element)
Step 2: nums[2] = 30 (no-op swap with self)
Step 3: valToIdx[30] = 2 (no-op)
Step 4: nums.removeLast(), valToIdx.erase(30)

Result:
nums:     [10, 20]
valToIdx: {10: 0, 20: 1}
```

This works correctly without special-casing because swapping an element with itself is harmless.

---

## Summary: Invariants to Maintain

### LRU Cache
- **Invariant:** DLL is ordered by recency (front = most recent, back = least recent)
- **On access:** Move to front
- **On eviction:** Remove from back

### LFU Cache
- **Invariant 1:** Each key is in exactly one frequency bucket
- **Invariant 2:** minFreq always points to the smallest non-empty frequency
- **On access:** Move key from freq bucket to freq+1 bucket; update minFreq if needed
- **On eviction:** Remove LRU from minFreq bucket

### RandomizedSet
- **Invariant 1:** nums array is dense (no gaps)
- **Invariant 2:** valToIdx[nums[i]] == i for all valid i
- **On insert:** Append to end
- **On remove:** Swap with last, pop last
- **On getRandom:** Uniform random index into dense array
