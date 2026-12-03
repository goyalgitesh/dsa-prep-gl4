# Fundamentals

## Hash Map / Hash Set Operations in Python

### dict and set

```python
# dict and set are built in

# Basic operations - all amortized O(1)
mp = {}                     # dict[str, int]
mp["key"] = 10              # insert/update
"key" in mp                 # check existence (True/False)
mp.pop("key", None)         # delete (or: del mp["key"], raises KeyError if missing)
mp.get("key") is not None   # check existence via get

# Iteration - O(n)
for key, val in mp.items():
    ...

# set
st = set()
st.add(5)
5 in st        # True
st.discard(5)  # remove (st.remove(5) raises KeyError if missing)
```

### map and set (ordered, tree-based)

```python
# Python has no built-in tree-based map/set.
# Use sortedcontainers (pip install sortedcontainers), or bisect on a sorted list.
from bisect import bisect_left, bisect_right
from sortedcontainers import SortedDict, SortedList

# All operations O(log n)
mp = SortedDict()
mp[5] = 10
keys = mp.keys()              # SortedKeysView, supports indexing
i = mp.bisect_left(3)         # index of first key >= 3 (use mp.keys()[i])
j = mp.bisect_right(3)        # index of first key > 3

# Or with a plain sorted list:
arr = [1, 5, 9]
bisect_left(arr, 3)   # index of first element >= 3
bisect_right(arr, 3)  # index of first element > 3

# Useful for: intervals, range queries, ordered iteration
```

### When to Use Hash vs. Sorted Structures

| Criteria | dict/set | SortedDict/SortedList |
|----------|-------------------|---------|
| Single lookup/insert/delete | O(1) amortized | O(log n) |
| Range queries | Not supported | O(log n + k) |
| Ordered iteration | Not supported | O(n) in order |
| Worst case single op | O(n) hash collision | O(log n) guaranteed |
| Memory | More (hash table overhead) | Less (tree nodes) |
| Use when | Need speed, no ordering | Need ordering or ranges |

**Rule of thumb:** Default to `dict` unless you need ordered keys, `bisect_left`/`bisect_right`, or guaranteed worst-case complexity.

## Collision Handling Concepts

### Chaining (used by Java's HashMap; CPython's dict uses open addressing)
- Each bucket contains a linked list of elements
- Load factor = n/bucket_count; rehash when load factor > max_load_factor (default 1.0)
- Worst case: all elements in one bucket -> O(n)

### Open Addressing (used by some custom implementations)
- Linear probing, quadratic probing, double hashing
- Better cache performance but more complex deletion

### Rehashing
```python
# Python's dict manages its own resizing; there is no reserve()/bucket API.
mp = {}
# (no reserve) - dict grows automatically, amortized O(1) insert
# (no max_load_factor) - fixed internally by CPython
len(mp)  # number of entries (bucket details are not exposed)
```

## Custom Hash Functions in Python

### When You Need Them
- Using `tuple`, `list` (as a tuple), or custom classes as keys
- When default hash causes too many collisions

### Implementation Patterns

```python
# Method 1: tuples are hashable out of the box
seen = set()
seen.add((1, 2))  # pair of ints as key - no custom hash needed

# Method 2: custom class with __hash__ and __eq__ (or a frozen dataclass)
from dataclasses import dataclass

@dataclass(frozen=True)  # generates __hash__ and __eq__ from the fields
class Point:
    x: int
    y: int

class PairKey:
    def __init__(self, a: int, b: int):
        self.a, self.b = a, b

    def __eq__(self, other):
        return self.a == other.a and self.b == other.b

    def __hash__(self):
        return hash((self.a, self.b))  # tuple hash combines fields well (no XOR symmetry issues)

# Method 3: For list as key (e.g., state in BFS) - convert to tuple
state = [1, 2, 3]
visited = set()
visited.add(tuple(state))  # lists are unhashable; tuples are

# Method 4: String-based key for complex groupings
# Often simpler to serialize the key as a string
# e.g., for Group Anagrams: sort the string or use char frequency as key
```

### Custom Equality

```python
# Python compares keys with __eq__; tuples already compare element-wise,
# so custom equality is usually not needed.
class PairEqual:
    def __eq__(self, other):
        return self.first == other.first and self.second == other.second
# if you define __eq__ you must also define __hash__ to keep the object hashable
```

## Design Problem Approach (5-Step Framework)

### Step 1: Clarify Requirements
- What operations does the interface need?
- What are the time complexity requirements for each operation?
- What are the constraints (data size, value ranges)?
- Edge cases: empty state, overflow, concurrent access?

### Step 2: Identify Core Data Structures
- What lookups do we need? (hash map for O(1))
- Do we need ordering? (linked list, tree)
- Do we need random access? (list)
- Often the answer is a combination (hash map + doubly linked list)

### Step 3: Define the API
- Write the class interface with method signatures
- Specify return types and parameters
- Document expected complexity for each method

### Step 4: Implement
- Start with the data members
- Implement operations one by one
- Handle edge cases inline

### Step 5: Optimize and Discuss
- Can we reduce space?
- Can we improve any operation's time complexity?
- What happens at scale? Thread safety? Persistence?

## Complexity Analysis Checklist

For every design problem, be ready to state:
- Time complexity of each operation
- Space complexity overall
- Amortized vs. worst-case distinction
- What drives the space usage (usually the data stored, not auxiliary structures)

## Python Standard Library Patterns for Design Problems

```python
from collections import OrderedDict, defaultdict, deque
import heapq

# Doubly linked list + hash map: OrderedDict (a hash map over a linked list)
dll = OrderedDict()                # stores key -> value, order = recency
dll[k] = v                         # O(1) insert (at the end)
dll.move_to_end(k, last=False)     # O(1) move node to front
del dll[k]                         # O(1) erase by key
# or collections.deque for a plain queue / double-ended list

# Combining with hash map: OrderedDict already is both; otherwise use a dict of node objects
cache = {}  # key -> node

# Priority queue for frequency/time ordering (heapq is a min-heap; negate for max-heap)
pq = []
heapq.heappush(pq, (-freq, -time, key))  # {freq, time, key}

# Ordered map for intervals
from sortedcontainers import SortedDict  # pip install sortedcontainers; or use bisect.insort on a list
intervals = SortedDict()  # start -> end
```
