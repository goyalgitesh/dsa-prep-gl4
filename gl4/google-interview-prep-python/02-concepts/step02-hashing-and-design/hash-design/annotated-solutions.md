# Hash Design Problems — Annotated Solutions

Heavily commented code with inline visualizations showing internal data structure state at each step.

---

## 1. LRU Cache (LC 146)

### Visual Example

```
Capacity = 2

put(1, 1):
  HashMap: {1 → node_A}
  DLL: [HEAD] ↔ [1:1] ↔ [TAIL]
                 (MRU)

put(2, 2):
  HashMap: {1 → node_A, 2 → node_B}
  DLL: [HEAD] ↔ [2:2] ↔ [1:1] ↔ [TAIL]
       (most recent)    (least recent)

get(1) → returns 1 (move node_A to front):
  HashMap: {1 → node_A, 2 → node_B}
  DLL: [HEAD] ↔ [1:1] ↔ [2:2] ↔ [TAIL]
       (most recent)    (least recent)

put(3, 3) → capacity full! evict LRU (node at TAIL side = key 2):
  Remove key 2 from HashMap, remove node_B from DLL
  Insert key 3 at front
  HashMap: {1 → node_A, 3 → node_C}
  DLL: [HEAD] ↔ [3:3] ↔ [1:1] ↔ [TAIL]

get(2) → returns -1 (not found, was evicted)

put(4, 4) → capacity full! evict LRU (key 1):
  HashMap: {3 → node_C, 4 → node_D}
  DLL: [HEAD] ↔ [4:4] ↔ [3:3] ↔ [TAIL]

get(1) → returns -1 (evicted)
get(3) → returns 3 (move to front)
  DLL: [HEAD] ↔ [3:3] ↔ [4:4] ↔ [TAIL]

get(4) → returns 4 (move to front)
  DLL: [HEAD] ↔ [4:4] ↔ [3:3] ↔ [TAIL]
```

### Why Doubly-Linked-List + HashMap?

```
Requirements:
  - get(key): O(1) → need HashMap
  - put(key, val): O(1) → need HashMap
  - Evict LRU: O(1) → need to find & remove the TAIL node in O(1)
  - Move to front on access: O(1) → need to remove from middle in O(1)

HashMap alone: cannot track order → no idea what's LRU
Queue alone: cannot remove from middle in O(1) when a key is accessed
Array: removal from middle is O(n)

DLL + HashMap:
  - HashMap: key → pointer to DLL node (O(1) lookup)
  - DLL: maintains access order (front = MRU, back = LRU)
  - Remove from middle: O(1) with direct pointer (no traversal!)
  - Move to front: remove + insert at head = O(1) + O(1)
  - Evict LRU: remove from tail = O(1)
```

### Heavily Commented Python

```python
class LRUCache:
    # --- Doubly-linked list node ---
    class Node:
        def __init__(self, key: int, val: int):
            self.key = key
            self.val = val
            self.prev = None
            self.next = None

    def __init__(self, capacity: int):
        self.capacity = capacity
        self.map = {}  # key → DLL node

        # Sentinel nodes: avoid None checks for head/tail edge cases
        # Real nodes live BETWEEN head and tail
        # Initialize dummy head and tail, connected to each other
        self.head = LRUCache.Node(0, 0)  # Dummy head (MRU side)
        self.tail = LRUCache.Node(0, 0)  # Dummy tail (LRU side)
        self.head.next = self.tail
        self.tail.prev = self.head
        # Initial state: HEAD ↔ TAIL (empty cache)

    # --- Helper: Insert node right after HEAD (mark as most recently used) ---
    def _addToFront(self, node: "LRUCache.Node") -> None:
        # Insert between head and head.next
        node.prev = self.head
        node.next = self.head.next
        self.head.next.prev = node
        self.head.next = node
        # Result: HEAD ↔ node ↔ (old first node) ↔ ... ↔ TAIL

    # --- Helper: Remove a node from its current position in the DLL ---
    def _removeNode(self, node: "LRUCache.Node") -> None:
        # Bypass this node: connect its prev and next directly
        node.prev.next = node.next
        node.next.prev = node.prev
        # Node is now "floating" — not connected to list
        # (caller decides whether to reinsert it or let it be garbage collected)

    # --- Helper: Move an existing node to the front (mark as MRU) ---
    def _moveToFront(self, node: "LRUCache.Node") -> None:
        self._removeNode(node)   # Detach from current position
        self._addToFront(node)   # Reattach at front

    # --- Helper: Evict the least recently used node (one before TAIL) ---
    def _evictLRU(self) -> "LRUCache.Node":
        lru = self.tail.prev  # The real node closest to tail = LRU
        self._removeNode(lru)  # Detach from DLL
        return lru             # Return so caller can clean up map

    def get(self, key: int) -> int:
        # O(1): Look up in dict
        if key not in self.map:
            return -1  # Key not in cache

        node = self.map[key]
        # CRITICAL: Accessing a key makes it "most recently used"
        # Move it to front of DLL to reflect this
        self._moveToFront(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            # Key already exists → update value and move to front
            node = self.map[key]
            node.val = value
            self._moveToFront(node)
        else:
            # New key → might need to evict if at capacity
            if len(self.map) == self.capacity:
                # EVICT the LRU entry (node closest to tail)
                lru = self._evictLRU()
                del self.map[lru.key]  # Remove from dict (memory is freed by the garbage collector)

            # Insert new node at front (most recently used)
            newNode = LRUCache.Node(key, value)
            self._addToFront(newNode)
            self.map[key] = newNode  # Store reference in dict
```

### Dry Run

```
LRUCache cache(2);  // capacity=2
DLL: [HEAD] ↔ [TAIL]
Map: {}

--- put(1, 1) ---
Key 1 not in map → new node
Capacity not reached (size=0 < 2)
addToFront(node_A)
DLL: [HEAD] ↔ [1:1] ↔ [TAIL]
Map: {1 → node_A}

--- put(2, 2) ---
Key 2 not in map → new node
Capacity not reached (size=1 < 2)
addToFront(node_B)
DLL: [HEAD] ↔ [2:2] ↔ [1:1] ↔ [TAIL]
Map: {1 → node_A, 2 → node_B}

--- get(1) ---
Key 1 found → node_A (val=1)
moveToFront(node_A): remove from middle, insert after HEAD
DLL: [HEAD] ↔ [1:1] ↔ [2:2] ↔ [TAIL]
Returns: 1

--- put(3, 3) ---
Key 3 not in map → new node
Capacity reached! (size=2 == 2) → evict LRU
LRU = tail.prev = node_B (key=2)
removeNode(node_B), map.erase(2), delete node_B
DLL: [HEAD] ↔ [1:1] ↔ [TAIL]
Map: {1 → node_A}
Now addToFront(node_C)
DLL: [HEAD] ↔ [3:3] ↔ [1:1] ↔ [TAIL]
Map: {1 → node_A, 3 → node_C}

--- get(2) ---
Key 2 not in map → Returns: -1

--- put(4, 4) ---
Key 4 not in map → new node
Capacity reached! → evict LRU
LRU = tail.prev = node_A (key=1)
removeNode(node_A), map.erase(1), delete node_A
DLL: [HEAD] ↔ [3:3] ↔ [TAIL]
Map: {3 → node_C}
addToFront(node_D)
DLL: [HEAD] ↔ [4:4] ↔ [3:3] ↔ [TAIL]
Map: {3 → node_C, 4 → node_D}

--- get(1) → -1 (evicted) ---
--- get(3) → 3, move to front ---
DLL: [HEAD] ↔ [3:3] ↔ [4:4] ↔ [TAIL]
--- get(4) → 4, move to front ---
DLL: [HEAD] ↔ [4:4] ↔ [3:3] ↔ [TAIL]
```

---

## 2. Insert Delete GetRandom O(1) (LC 380)

### Visual Example

```
THE SWAP-TO-END TRICK:

Problem: Arrays give O(1) random access, but O(n) delete from middle.
Solution: SWAP the element to delete with the LAST element, then pop_back()!

State after operations:

insert(10): vec=[10], map={10→0}
insert(20): vec=[10,20], map={10→0, 20→1}
insert(30): vec=[10,20,30], map={10→0, 20→1, 30→2}

remove(20):
  Step 1: Find 20's index → idx=1
  Step 2: Swap vec[1] with vec[last] (vec[2])
          vec = [10, 30, 20]  (30 moved to index 1, 20 moved to end)
  Step 3: Update map: map[30] = 1 (30's new position)
  Step 4: pop_back() → vec = [10, 30]
  Step 5: Erase from map: map.erase(20)
  Final: vec=[10,30], map={10→0, 30→1}

  Visual of the swap:
  Before: [10, 20, 30]    map: {10→0, 20→1, 30→2}
                ↑    ↑
              target last
  
  After swap: [10, 30, 20]  map: {10→0, 30→1, 20→2}
                        ↑
                      pop this!
  
  After pop: [10, 30]     map: {10→0, 30→1}

getRandom(): return vec[rand() % vec.size()]
  → equally likely to pick any element since array has no gaps!
```

### Heavily Commented Python

```python
import random

class RandomizedSet:
    def __init__(self):
        self.vec = []  # Stores elements contiguously (no gaps)
        self.map = {}  # val → index in vec

    # WHY two data structures?
    # - vec: O(1) getRandom (just pick random index in contiguous array)
    # - map: O(1) insert/delete (know WHERE each element is in the array)
    #
    # The TRICK: To delete from middle of array in O(1), we SWAP the target
    # with the last element, then pop(). This avoids shifting elements.

    def insert(self, val: int) -> bool:
        # If value already exists, return False (set semantics)
        if val in self.map:
            return False

        # Add to END of list (O(1) amortized)
        self.vec.append(val)
        # Record its index in the map
        self.map[val] = len(self.vec) - 1
        return True

    def remove(self, val: int) -> bool:
        # If value doesn't exist, return False
        if val not in self.map:
            return False

        # THE SWAP-TO-END TRICK:
        idx = self.map[val]              # Step 1: Find target's index
        lastVal = self.vec[-1]           # Step 2: Get the last element

        # Step 3: Overwrite target position with last element
        self.vec[idx] = lastVal
        self.map[lastVal] = idx          # Step 4: Update last element's index in map

        # Step 5: Remove the (now duplicated) last element
        self.vec.pop()                   # O(1) removal from end
        del self.map[val]                # O(1) removal from map

        # NOTE: If val == lastVal (removing the last element), the above still
        # works correctly: we overwrite idx with itself, update map[val]=idx,
        # then pop and delete. The pop removes it, and del cleans the map.
        return True

    def getRandom(self) -> int:
        # O(1): Pick random index in contiguous array
        # Every element is equally likely because array has no gaps
        randomIndex = random.randrange(len(self.vec))
        return self.vec[randomIndex]
```

### Dry Run

```
rs = RandomizedSet()
vec = [], map = {}

--- insert(1) ---
1 not in map → append(1), map[1]=0
vec = [1], map = {1→0}
Returns: True

--- insert(2) ---
2 not in map → append(2), map[2]=1
vec = [1, 2], map = {1→0, 2→1}
Returns: True

--- insert(3) ---
3 not in map → append(3), map[3]=2
vec = [1, 2, 3], map = {1→0, 2→1, 3→2}
Returns: True

--- remove(2) ---
2 in map at idx=1
lastVal = vec[-1] = 3
Swap: vec[1] = 3, map[3] = 1
Pop: vec = [1, 3]
Delete: del map[2]
vec = [1, 3], map = {1→0, 3→1}
Returns: True

--- insert(2) ---
2 not in map → append(2), map[2]=2
vec = [1, 3, 2], map = {1→0, 3→1, 2→2}
Returns: True

--- getRandom() ---
len(vec) = 3, pick random index in [0,1,2]
Returns: one of {1, 3, 2} with equal probability (1/3 each)

--- remove(1) ---
1 in map at idx=0
lastVal = vec[-1] = 2
Swap: vec[0] = 2, map[2] = 0
Pop: vec = [2, 3]
Delete: del map[1]
vec = [2, 3], map = {2→0, 3→1}
Returns: True

--- Edge case: remove(5) ---
5 not in map → Returns: False
```

---

## 3. Time Based Key-Value Store (LC 981)

### Visual Example

```
DESIGN INSIGHT: For each key, timestamps are always INCREASING (guaranteed
by the problem). So for each key, we store a sorted list of (timestamp, value)
pairs. To find the value at a given timestamp, we binary search.

Operations:

set("foo", "bar", 1):
  store["foo"] = [(1, "bar")]

set("foo", "bar2", 4):
  store["foo"] = [(1, "bar"), (4, "bar2")]

get("foo", 1):
  Binary search in [(1,"bar"), (4,"bar2")] for largest timestamp <= 1
  Found: timestamp 1 → return "bar"

get("foo", 3):
  Binary search for largest timestamp <= 3
  Candidates: timestamp 1 (yes, 1<=3), timestamp 4 (no, 4>3)
  → return "bar" (value at timestamp 1)

  Visual of binary search:
  timestamps: [1, 4]
  target: 3
  
  lo=0, hi=1, mid=0: ts[0]=1 <= 3 → result=0, lo=1
  lo=1, hi=1, mid=1: ts[1]=4 <= 3? NO → hi=0
  lo=1 > hi=0 → stop. result=0 → return "bar"

get("foo", 5):
  Binary search for largest timestamp <= 5
  timestamp 1 (yes), timestamp 4 (yes, 4<=5) → take latest: 4
  → return "bar2"

get("foo", 0):
  Binary search for largest timestamp <= 0
  timestamp 1 > 0 → no valid entry
  → return "" (empty string)
```

### Heavily Commented Python

```python
class TimeMap:
    def __init__(self):
        # For each key, store a list of (timestamp, value) pairs
        # Since set() is always called with strictly increasing timestamps,
        # the list is AUTOMATICALLY sorted by timestamp — no explicit sorting needed!
        self.store = {}  # str -> list[tuple[int, str]]

    def set(self, key: str, value: str, timestamp: int) -> None:
        # Simply append — timestamps are guaranteed to be strictly increasing
        # so the list remains sorted without any extra work
        self.store.setdefault(key, []).append((timestamp, value))
        # O(1) amortized

    def get(self, key: str, timestamp: int) -> str:
        # If key doesn't exist at all, return empty string
        if key not in self.store:
            return ""

        entries = self.store[key]

        # BINARY SEARCH: Find the largest timestamp_prev <= timestamp
        # This is equivalent to finding the "rightmost" entry where
        # entry.timestamp <= target timestamp.
        #
        # We could use bisect_right to find first entry with timestamp > target,
        # then go back one step.

        # Manual binary search (clearer for interview):
        lo, hi = 0, len(entries) - 1
        resultIdx = -1  # Index of best valid entry found so far

        while lo <= hi:
            mid = lo + (hi - lo) // 2

            if entries[mid][0] <= timestamp:
                # This entry's timestamp is valid (not from the future)
                # Record it as a candidate and search RIGHT for a later one
                resultIdx = mid
                lo = mid + 1
            else:
                # This entry's timestamp is too new — search LEFT
                hi = mid - 1

        # If no valid entry found (all timestamps > target), return ""
        if resultIdx == -1:
            return ""

        return entries[resultIdx][1]
        # O(log n) per get, where n = number of set() calls for this key


# Alternative using bisect.bisect_right:
from bisect import bisect_right

class TimeMapBisect:
    def __init__(self):
        self.store = {}

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.store.setdefault(key, []).append((timestamp, value))

    def get(self, key: str, timestamp: int) -> str:
        if key not in self.store:
            return ""

        entries = self.store[key]

        # bisect_right finds first element with timestamp STRICTLY GREATER than target
        # We want the element JUST BEFORE that (largest timestamp <= target)
        # key= (Python 3.10+) compares only the timestamp, so no sentinel string is needed
        it = bisect_right(entries, timestamp, key=lambda e: e[0])

        # If bisect_right returns 0, ALL entries have timestamp > target
        if it == 0:
            return ""

        # Go back one step: this is the largest entry with timestamp <= target
        it -= 1
        return entries[it][1]
```

### Dry Run

```
tm = TimeMap()
store = {}

--- set("love", "high", 10) ---
store["love"] = [(10, "high")]

--- set("love", "low", 20) ---
store["love"] = [(10, "high"), (20, "low")]

--- get("love", 5) ---
entries = [(10,"high"), (20,"low")]
Binary search for largest timestamp <= 5:
  lo=0, hi=1
  mid=0: entries[0][0]=10 <= 5? NO → hi=-1
  Loop ends. resultIdx=-1 → return ""

--- get("love", 10) ---
entries = [(10,"high"), (20,"low")]
Binary search for largest timestamp <= 10:
  lo=0, hi=1
  mid=0: entries[0][0]=10 <= 10? YES → resultIdx=0, lo=1
  mid=1: entries[1][0]=20 <= 10? NO → hi=0
  Loop ends. resultIdx=0 → return "high"

--- get("love", 15) ---
entries = [(10,"high"), (20,"low")]
Binary search for largest timestamp <= 15:
  lo=0, hi=1
  mid=0: entries[0][0]=10 <= 15? YES → resultIdx=0, lo=1
  mid=1: entries[1][0]=20 <= 15? NO → hi=0
  Loop ends. resultIdx=0 → return "high"
  (The most recent value SET at or before time 15 was "high" at time 10)

--- get("love", 20) ---
entries = [(10,"high"), (20,"low")]
Binary search for largest timestamp <= 20:
  lo=0, hi=1
  mid=0: entries[0][0]=10 <= 20? YES → resultIdx=0, lo=1
  mid=1: entries[1][0]=20 <= 20? YES → resultIdx=1, lo=2
  Loop ends. resultIdx=1 → return "low"

--- get("love", 25) ---
Binary search for largest timestamp <= 25:
  lo=0, hi=1
  mid=0: 10 <= 25? YES → resultIdx=0, lo=1
  mid=1: 20 <= 25? YES → resultIdx=1, lo=2
  Loop ends. resultIdx=1 → return "low"
  (Value doesn't change until explicitly set again)
```

### Complexity Analysis

```
set(): O(1) amortized (just vector push_back + hashmap insert)
get(): O(log N) where N = number of timestamps for that key (binary search)
Space: O(total number of set() calls) — we store every (timestamp, value) pair

Why not a TreeMap per key?
  - TreeMap (std::map) gives O(log N) for both set and get
  - Our approach: O(1) set, O(log N) get — strictly better for set!
  - The trick: timestamps are already given in increasing order, so we
    get a sorted structure "for free" without needing a balanced BST.
```
