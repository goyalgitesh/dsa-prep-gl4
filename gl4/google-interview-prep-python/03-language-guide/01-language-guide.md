# Python Language Guide for Coding Interviews (Python 3.10+)

This guide covers, in order, every Python feature that the `02-concepts/` solutions rely on. Each
section has a short explanation, an idiomatic snippet, the gotchas, and a **Compared to C++ / Java**
note. All Python snippets here were run with Python 3 (the `sortedcontainers` ones with v2.4).

Contents:
1. [Basics: variables, control flow, functions, comprehensions](#1-basics)
2. [Containers: list, tuple, dict, set, deque](#2-containers)
3. [Strings](#3-strings)
4. [Sorting and comparators](#4-sorting-and-comparators)
5. [Binary search with `bisect`](#5-binary-search-with-bisect)
6. [Heaps with `heapq`](#6-heaps-with-heapq)
7. [Ordered maps/sets: `sortedcontainers` and the stdlib fallbacks](#7-ordered-mapssets)
8. [Recursion, closures and memoization](#8-recursion-closures-and-memoization)
9. [Graph representation and traversal idioms](#9-graph-representation-and-traversal)
10. [Bit manipulation](#10-bit-manipulation)
11. [Numbers: integer division, modulo, overflow, infinity, floats](#11-numbers)
12. [Classes for design problems (LRU, iterators, dataclasses)](#12-classes-for-design-problems)
13. [I/O and testing your code](#13-io-and-testing-your-code)
14. [Interview-day idioms and pitfalls](#14-interview-day-idioms-and-pitfalls)

---

## 1. Basics

### 1.1 Variables, names and references

A Python variable is a name bound to an object. Assignment never copies: `b = a` makes `b` point at
the same list as `a`. Ints, floats, strings, tuples and frozensets are immutable, so sharing them is
safe. Lists, dicts and sets are mutable, so any change made through one name is visible through
every other name for the same object.

```python
a = [1, 2, 3]
b = a            # same object
b.append(4)
assert a == [1, 2, 3, 4]

c = a[:]         # shallow copy (also list(a), a.copy())
c.append(5)
assert a == [1, 2, 3, 4]

import copy
grid = [[1, 2], [3, 4]]
shallow = [row[:] for row in grid]   # copy each row: the usual way to copy a 2D grid
deep = copy.deepcopy(grid)           # works for any nesting depth, but slower
shallow[0][0] = 99
assert grid[0][0] == 1

x, y = 1, 2
x, y = y, x      # swap without a temporary variable
assert (x, y) == (2, 1)
```

Functions receive references to their arguments (this is called "call by sharing"). If a function
mutates a list argument, the caller sees the change. If it rebinds the parameter (`lst = []`), the
caller's list is unaffected.

```python
def mutate(lst):
    lst.append(1)      # caller sees it
def rebind(lst):
    lst = [42]         # local only

v = []
mutate(v); rebind(v)
assert v == [1]
```

**Compared to C++ / Java**

| | C++ | Java | Python |
|---|---|---|---|
| Passing a container | `f(vector<int> v)` **copies** it (O(n)); write `const vector<int>&` or `vector<int>&` | The reference is passed by value; the callee can mutate the object | The reference is shared; the callee can mutate the object |
| Copy a container | `auto b = a;` copies deeply (value semantics) | `new ArrayList<>(a)` (shallow) | `a[:]`, `list(a)`, `copy.deepcopy` |
| Swap | `std::swap(x, y)` | temp variable | `x, y = y, x` |

### 1.2 Control flow

```python
nums = [3, 1, 4, 1, 5]

for i, v in enumerate(nums):           # index + value
    pass
for a, b in zip(nums, nums[1:]):       # adjacent pairs (or itertools.pairwise, 3.10+)
    pass
for i in range(len(nums) - 1, -1, -1): # reverse indices
    pass
for v in reversed(nums):
    pass

# for ... else: the else block runs only if the loop did NOT break
for v in nums:
    if v > 10:
        break
else:
    found = False

# while with a walrus assignment (3.8+)
stack = [1, 2, 3]
while stack and (top := stack[-1]) > 1:
    stack.pop()
assert stack == [1]

# conditional expression
sign = 1 if nums[0] >= 0 else -1

# chained comparisons
i, n = 2, 5
assert 0 <= i < n

# match statement (3.10+); occasionally handy for parsing commands
def run(cmd):
    match cmd.split():
        case ["push", x]:
            return int(x)
        case ["pop"]:
            return -1
        case _:
            return None
assert run("push 7") == 7 and run("pop") == -1
```

Gotcha: `range(n)` is lazy and costs O(1) memory. `range(a, b)` excludes `b`, and
`range(a, b, -1)` counts down and stops before reaching `b`.

### 1.3 Functions, default arguments, `*args`, lambdas

```python
def f(a, b=0, *args, key=None, **kwargs):
    return a + b + sum(args)
assert f(1, 2, 3, 4) == 10

sq = lambda x: x * x
assert sq(5) == 25

# The mutable default argument trap: the default object is created ONCE, at definition time
def bad(x, acc=[]):
    acc.append(x)
    return acc
bad(1)
assert bad(2) == [1, 2]          # surprising!

def good(x, acc=None):
    if acc is None:
        acc = []
    acc.append(x)
    return acc
good(1)
assert good(2) == [2]
```

### 1.4 Comprehensions and generators

```python
squares = [x * x for x in range(5)]
evens = [x for x in range(10) if x % 2 == 0]
pairs = [(i, j) for i in range(3) for j in range(i)]     # nested: outer loop comes first
index_of = {v: i for i, v in enumerate("abc")}
uniq = {x % 3 for x in range(10)}
total = sum(x * x for x in range(5))                     # generator: no intermediate list
flat = [x for row in [[1, 2], [3]] for x in row]
assert flat == [1, 2, 3] and total == 30 and pairs == [(1, 0), (2, 0), (2, 1)]

# any/all short-circuit when given a generator
assert any(x > 3 for x in squares)
assert all(x >= 0 for x in squares)
```

**Compared to C++ / Java:** C++ uses explicit loops or `std::transform`/`std::copy_if`. Java uses
streams (`IntStream.range(0, 5).map(x -> x*x).toArray()`). Streams add overhead and get verbose, so
in Java interviews a plain loop is usually clearer.

---

## 2. Containers

### 2.1 `list`: dynamic array (C++ `vector`, Java `ArrayList`)

```python
a = [5, 3, 8]
a.append(1)          # amortized O(1)
a.pop()              # O(1) from the end
a.insert(0, 9)       # O(n): shifts every element
a.pop(0)             # O(n): never use a list as a FIFO queue
assert a[-1] == 8    # negative index counts from the end
a.extend([7, 7])     # O(k)
assert a.index(8) == 2   # O(n); raises ValueError if absent
assert a.count(7) == 2
a.remove(7)          # removes the first 7, O(n)
assert 3 in a        # O(n) linear scan
b = a[1:3]           # slice copies: O(k)
assert a[::-1] == list(reversed(a))

# 2D grid: build each row separately
n, m = 3, 4
grid = [[0] * m for _ in range(n)]
bad = [[0] * m] * n          # n references to ONE row
bad[0][0] = 1
assert bad[1][0] == 1        # every row changed
grid[0][0] = 1
assert grid[1][0] == 0

# directions for grid BFS/DFS
DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))
```

Gotchas:
- `[0] * m` is fine for immutable elements. `[[]] * n` and `[[0]*m] * n` share one inner object.
- `a[i]` with `i >= len(a)` raises IndexError. A **negative** index does not raise; it silently wraps
  around. `a[i-1]` with `i == 0` returns the last element, which is a common silent bug in DP and
  two-pointer code.
- Slices clamp instead of raising: `a[2:100]` is fine.
- `a.sort()` returns `None`. Do not write `a = a.sort()`.

### 2.2 `tuple`: immutable and hashable

Tuples are the standard composite key for dicts and sets (for example `(r, c)` or `(node, mask)`),
and they compare lexicographically, which makes them natural heap entries.

```python
seen = set()
seen.add((2, 3))
assert (2, 3) in seen
assert (1, 5) < (2, 0) < (2, 1)      # lexicographic
r, c = (2, 3)                        # unpacking
first, *rest = [1, 2, 3]
assert rest == [2, 3]
```

A list can't be a key (`TypeError: unhashable type: 'list'`). Convert it with `tuple(lst)`.
For a set used as a key, use `frozenset(s)`.

### 2.3 `dict`: hash map (C++ `unordered_map`, Java `HashMap`)

Lookup, insert and delete are O(1) on average and O(n) in the worst case (when many keys collide).
Since Python 3.7, dicts iterate in **insertion order**. They are not sorted.

```python
d = {}
d["a"] = 1
assert d.get("zz") is None and d.get("zz", 0) == 0   # get never inserts
assert "zz" not in d
d.setdefault("lst", []).append(5)                    # insert-if-missing, then return the value
d["a"] = d.get("a", 0) + 1                           # counting without defaultdict
for k, v in d.items():
    pass
del d["a"]                     # KeyError if missing
d.pop("missing", None)         # safe delete
assert list(d) == ["lst"]

# You can't add or remove keys while iterating; iterate over a snapshot instead
d2 = {1: 'x', 2: 'y', 3: 'z'}
for k in list(d2):
    if k % 2:
        del d2[k]
assert d2 == {2: 'y'}
```

`d[k]` on a missing key raises **KeyError**. It does not insert a default as C++ `m[k]` does.

### 2.4 `collections.defaultdict` and `Counter`

```python
from collections import defaultdict, Counter

adj = defaultdict(list)
adj[1].append(2)               # missing key -> list() created and inserted
groups = defaultdict(int)
_ = groups["x"]                # READING also inserts a default!
assert "x" in groups           # the trap: checking via [] creates keys

cnt = Counter("abracadabra")
assert cnt["a"] == 5
assert cnt["zzz"] == 0 and "zzz" not in cnt     # Counter.__getitem__ does NOT insert
assert cnt.most_common(2) == [("a", 5), ("b", 2)]  # ties keep first-seen order
cnt["a"] -= 5
assert "a" in cnt              # still present with count 0
cnt += Counter()               # unary trick: drops zero/negative counts
assert "a" not in cnt
assert Counter("ab") == Counter("ba")          # anagram check
c1, c2 = Counter(a=3, b=1), Counter(a=1, b=2)
assert c1 - c2 == Counter(a=2)                 # subtraction keeps only positive counts
assert (c1 & c2) == Counter(a=1, b=1)          # min of each count
assert (c1 | c2) == Counter(a=3, b=2)          # max of each count
```

In Python 3.10+, `Counter == Counter` treats a missing key and a count of 0 as equal. In older
versions, a stored 0 made the comparison fail. To be safe in sliding-window code, delete a key once
its count reaches 0 (`if cnt[k] == 0: del cnt[k]`), which also keeps `len(cnt)` equal to the number
of distinct keys.

### 2.5 `set` / `frozenset`

```python
s = {3, 1, 2}
s.add(4); s.discard(10)        # discard does nothing if the element is absent; remove() raises KeyError
assert 3 in s                   # O(1) average
a, b = {1, 2, 3}, {2, 3, 4}
assert a & b == {2, 3} and a | b == {1, 2, 3, 4} and a - b == {1} and a ^ b == {1, 4}
assert {1, 2} <= a              # subset
empty = set()                   # NOT {} (that is an empty dict)
key = frozenset({1, 2})         # hashable, so it can go inside sets/dicts
```

Sets are **unordered**. Never index into one, and never rely on its iteration order, even if it
looks sorted for small ints. Use `sorted(s)` when you need order.

### 2.6 `collections.deque`: queue, stack, and sliding-window deque

```python
from collections import deque

q = deque([1, 2])
q.append(3); q.appendleft(0)      # O(1) at both ends
assert q.popleft() == 0 and q.pop() == 3
assert q[0] == 1 and q[-1] == 2   # O(1) at the ends; indexing the middle is O(n)
q.rotate(1)                       # rotate RIGHT by 1: [2, 1]
assert list(q) == [2, 1]
last3 = deque(maxlen=3)           # bounded: appending beyond the limit drops from the other end
for x in range(5):
    last3.append(x)
assert list(last3) == [2, 3, 4]

# Stack: a plain list is the idiom
st = []
st.append(1); st.append(2)
assert st[-1] == 2 and st.pop() == 2
```

Monotonic deque (sliding-window maximum). Store **indices**, not values, so you can tell when the
front has left the window:

```python
from collections import deque
def max_sliding_window(nums, k):
    dq, out = deque(), []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
assert max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7]
```

`queue.Queue` is a thread-safe queue with locking, and it is slow. Use `deque` in algorithm code.

### 2.7 Linked lists

Python has no built-in linked list that you would use in interviews. LeetCode-style problems
define a node class. The dummy-head idiom is the same in every language:

```python
class ListNode:
    __slots__ = ("val", "next")
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def build(vals):
    dummy = tail = ListNode()
    for v in vals:
        tail.next = ListNode(v); tail = tail.next
    return dummy.next

def to_list(h):
    out = []
    while h:
        out.append(h.val); h = h.next
    return out

def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next   # RHS evaluated first, then assigned left to right
    return prev

assert to_list(reverse(build([1, 2, 3]))) == [3, 2, 1]
```

Gotcha with tuple assignment: the right-hand side is evaluated in full first, then the targets are
assigned **left to right**. `head.next, prev, head = prev, head, head.next` works. Reordering the
targets to `head, head.next, prev = ...` breaks it, because `head` is rebound before `head.next`
is assigned. If in doubt, use explicit temporaries.

**Compared to C++ / Java (containers)**

| Need | C++17 | Java 17 | Python |
|---|---|---|---|
| Dynamic array | `vector<int>` | `ArrayList<Integer>` / `int[]` | `list` |
| Stack | `stack<int>` / `vector` | `ArrayDeque<Integer>` (`push/pop/peek`); avoid `Stack` | `list` (`append/pop/[-1]`) |
| Queue | `queue<int>` | `ArrayDeque` (`offer/poll/peek`) | `deque` (`append/popleft`) |
| Deque | `deque<int>` | `ArrayDeque` (no nulls allowed) | `deque` |
| Hash map | `unordered_map` (`m[k]` inserts) | `HashMap` (`get` returns null) | `dict` (`d[k]` raises), `defaultdict`, `Counter` |
| Linked list | `list<int>` (O(1) splice) | `LinkedList` | none; write a node class |
| Tuple key | `map<pair<int,int>,..>` works; `unordered_map` needs a custom hash | record or `List.of(a,b)`, or encode as a `long` | `tuple` directly |

---

## 3. Strings

Strings are immutable sequences of Unicode code points. Indexing returns a length-1 string (Python
has no separate `char` type). Slicing copies: `s[i:j]` is O(j−i).

```python
s = "Hello, World"
assert s[0] == "H" and s[-1] == "d" and s[7:] == "World"
assert s.lower() == "hello, world" and s.upper().isupper()
assert s.find("o") == 4 and s.find("zz") == -1      # find -> -1; index() raises ValueError
assert s.count("o") == 2
assert s.startswith("Hell") and s.endswith("ld")
assert "  x y ".strip() == "x y"
assert "a,b,,c".split(",") == ["a", "b", "", "c"]
assert "  a   b ".split() == ["a", "b"]             # no argument: splits on runs of whitespace, drops empties
assert "-".join(["a", "b", "c"]) == "a-b-c"         # join requires str elements: map(str, nums)
assert s.replace("l", "L", 1) == "HeLlo, World"
assert "abc"[::-1] == "cba"
assert "a1".isalnum() and "12".isdigit() and "ab".isalpha() and " ".isspace()
assert "ab" * 3 == "ababab"
assert "abc" < "abd" < "b"                           # lexicographic by code point
assert "Z" < "a"                                     # uppercase sorts before lowercase

# char <-> int
assert ord("a") == 97 and chr(97) == "a"
idx = ord("c") - ord("a")            # 2: index into a 26-slot array
assert chr(ord("a") + 25) == "z"
assert int("042") == 42 and int("-7") == -7 and str(42) == "42"
assert int("ff", 16) == 255 and int("101", 2) == 5
assert bin(5) == "0b101" and format(5, "b") == "101" and format(5, "08b") == "00000101"

import string
assert string.ascii_lowercase[:3] == "abc" and string.digits == "0123456789"
```

### Building strings efficiently

```python
parts = []
for i in range(5):
    parts.append(str(i))
res = "".join(parts)                # O(total length)
assert res == "01234"

chars = list("hello")               # work on a list of chars, then join
chars[0] = "j"
assert "".join(chars) == "jello"
```

`s += t` creates a new string each time, so a loop of n appends costs O(n²) in the worst case.
CPython sometimes optimizes this in place when no other reference to `s` exists, but that is an
implementation detail. Don't rely on it. Use a list and `join`.

### Frequency arrays and canonical keys

```python
from collections import defaultdict
def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        key = [0] * 26
        for ch in w:
            key[ord(ch) - 97] += 1
        groups[tuple(key)].append(w)     # tuple, since a list isn't hashable
    return list(groups.values())
assert sorted(map(sorted, group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))) == \
       [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]
```

Gotcha: `str.find` / `in` are fast in practice (CPython 3.10+ uses the Two-Way algorithm for longer
needles), but if the interviewer asks you to implement pattern matching, write KMP or Z yourself
(see `02-concepts/step03-strings/string-matching`).

**Compared to C++ / Java**

| | C++ | Java | Python |
|---|---|---|---|
| Mutability | `std::string` mutable; `s += c` amortized O(1) | `String` immutable; use `StringBuilder` | immutable; list + `"".join` |
| Substring | `s.substr(pos, len)`: O(len) copy (2nd arg is a **length**) | `s.substring(b, e)`: O(e−b) copy (2nd arg is an **end index**) | `s[b:e]`: O(e−b) copy |
| Char type | `char` (integer type) | `char` (16-bit unsigned) | none: a length-1 `str` |
| char→int | `c - 'a'` | `c - 'a'` (int) | `ord(c) - ord('a')` |
| int→char | `char('a' + i)` | `(char)('a' + i)` | `chr(ord('a') + i)` |
| Equality | `==` compares contents | `.equals()` (`==` compares references!) | `==` compares contents |
| Not found | `string::npos` | `-1` | `find` → `-1`, `index` → `ValueError` |

---

## 4. Sorting and comparators

Both `list.sort()` (in place) and `sorted(iterable)` (returns a new list) use **TimSort**: stable,
O(n log n) worst case, O(n) on already-sorted or reverse-sorted runs.

```python
people = [("bob", 25), ("alice", 30), ("carol", 25)]

people.sort(key=lambda p: p[1])                  # by age; stable keeps bob before carol
assert people == [("bob", 25), ("carol", 25), ("alice", 30)]

by_age_desc_then_name = sorted(people, key=lambda p: (-p[1], p[0]))
assert by_age_desc_then_name[0] == ("alice", 30)

words = ["bb", "a", "ccc"]
assert sorted(words, key=len, reverse=True) == ["ccc", "bb", "a"]   # reverse=True is still stable

from operator import itemgetter
intervals = [[1, 3], [0, 2]]
intervals.sort(key=itemgetter(0))
assert intervals == [[0, 2], [1, 3]]

# Multi-key sort with mixed directions where negation isn't possible (e.g. strings):
# sort by the secondary key first, then by the primary key (stability preserves the earlier order).
recs = [("b", 1), ("a", 1), ("c", 2)]
recs.sort(key=lambda r: r[0], reverse=True)   # secondary: name desc
recs.sort(key=lambda r: r[1])                 # primary: num asc
assert recs == [("b", 1), ("a", 1), ("c", 2)]
```

### Comparator functions: `functools.cmp_to_key`

Use a comparator when the order can't be expressed as a key, for example "largest number"
(compare `a+b` with `b+a`).

```python
from functools import cmp_to_key
def largest_number(nums):
    strs = list(map(str, nums))
    def cmp(a, b):              # negative -> a first, positive -> b first, 0 -> equal
        if a + b > b + a: return -1
        if a + b < b + a: return 1
        return 0
    strs.sort(key=cmp_to_key(cmp))
    res = "".join(strs)
    return "0" if res[0] == "0" else res
assert largest_number([3, 30, 34, 5, 9]) == "9534330"
assert largest_number([0, 0]) == "0"
```

Gotchas:
- The comparator must define a consistent total order. Python won't crash on an inconsistent one,
  but the result is unspecified. C++ `std::sort` with an inconsistent comparator (for example `<=`) is
  **undefined behavior** and can crash. Java may throw `IllegalArgumentException: Comparison method
  violates its general contract`.
- Python's `cmp` returns any int. Subtraction (`a - b`) is safe in Python because ints can't overflow.
  In Java, `a - b` can overflow, so use `Integer.compare(a, b)`.
- Sorting a list of lists or tuples without a key compares lexicographically. Mixing `None` with ints
  raises `TypeError`.

**Compared to C++ / Java**

| | C++ | Java | Python |
|---|---|---|---|
| Default sort | `std::sort`: introsort, **unstable** | `Arrays.sort(int[])`: dual-pivot quicksort (stability is meaningless for primitives); `Arrays.sort(T[])`, `List.sort`: TimSort, **stable** | TimSort, **stable** |
| Stable sort | `std::stable_sort` | objects are already stable | always |
| Custom order | comparator `bool cmp(a,b)` = "a goes before b", a strict weak ordering (`<`, never `<=`) | `Comparator<T>` returning an int; `Comparator.comparingInt(...).thenComparing(...)` | `key=` (preferred) or `cmp_to_key` |
| Descending | `sort(v.rbegin(), v.rend())` or `greater<>()` | `Collections.reverseOrder()`; `int[]` can't take a comparator, so box it to `Integer[]` | `reverse=True` or a negated key |

---

## 5. Binary search with `bisect`

`bisect_left(a, x)` returns the first index `i` with `a[i] >= x` (C++ `lower_bound`).
`bisect_right(a, x)` returns the first index with `a[i] > x` (C++ `upper_bound`). Both return a
value in `[0, len(a)]` and take O(log n). The list must already be sorted (by `key` if you pass one).

```python
from bisect import bisect_left, bisect_right, insort

a = [1, 2, 4, 4, 4, 7]
assert bisect_left(a, 4) == 2 and bisect_right(a, 4) == 5
assert bisect_right(a, 4) - bisect_left(a, 4) == 3      # count of 4s
assert bisect_left(a, 100) == len(a)                    # "not found" = len(a)

def contains(a, x):
    i = bisect_left(a, x)
    return i < len(a) and a[i] == x

def floor_idx(a, x):        # largest i with a[i] <= x, or -1
    return bisect_right(a, x) - 1
def ceil_idx(a, x):         # smallest i with a[i] >= x, or len(a)
    return bisect_left(a, x)
assert floor_idx(a, 3) == 1 and ceil_idx(a, 3) == 2 and floor_idx(a, 0) == -1

# bisect with lo/hi bounds
assert bisect_left(a, 4, 3) == 3

# key= (3.10+): search a list of records sorted by a field
events = [(1, "a"), (5, "b"), (9, "c")]
assert bisect_left(events, 5, key=lambda e: e[0]) == 1

insort(a, 3)                # O(n): O(log n) search plus O(n) shift (a fast memmove)
assert a == [1, 2, 3, 4, 4, 4, 7]
```

Gotcha: with `key=`, the `x` you pass is compared with `key(element)`, so pass the **key value**
(5), not a whole record. `insort(a, rec, key=...)` takes the whole record.

### Hand-written templates (binary search on the answer)

```python
def first_true(lo, hi, pred):
    """Smallest x in [lo, hi] with pred(x) True, assuming pred is False...False True...True.
    Returns hi + 1 if pred is never true."""
    hi += 1                         # search the half-open range [lo, hi)
    while lo < hi:
        mid = (lo + hi) // 2        # no overflow in Python; C++/Java use lo + (hi - lo) / 2
        if pred(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo

def last_true(lo, hi, pred):
    """Largest x in [lo, hi] with pred(x) True, assuming pred is True...True False...False.
    Returns lo - 1 if pred is never true."""
    while lo <= hi:
        mid = (lo + hi) // 2
        if pred(mid):
            lo = mid + 1
        else:
            hi = mid - 1
    return hi

# Koko eating bananas: minimum speed k such that hours(k) <= h
import math
piles, h = [3, 6, 7, 11], 8
assert first_true(1, max(piles), lambda k: sum(math.ceil(p / k) for p in piles) <= h) == 4
assert last_true(0, 100, lambda x: x * x <= 50) == 7     # integer sqrt
```

Python ints never overflow, so `(lo + hi) // 2` is always safe. Because `//` floors, it also works
for negative ranges. (In C++/Java, `(lo + hi) / 2` truncates toward zero, so `lo + (hi - lo) / 2`
is the safe form.)

For binary search on real numbers, run a fixed number of iterations (`for _ in range(100):`)
instead of comparing with an epsilon.

**Compared to C++ / Java:** C++ `lower_bound`/`upper_bound` return iterators (`- v.begin()` gives an
index). Java `Arrays.binarySearch` / `Collections.binarySearch` return the index of **some** match
(not necessarily the first when there are duplicates), or `-(insertionPoint) - 1` when the key is
absent. Java's `TreeSet.ceiling/floor/higher/lower` return a value or `null`. See file 02 §1.

---

## 6. Heaps with `heapq`

`heapq` provides functions that operate on a plain list arranged as a binary **min**-heap:
`heap[0]` is the smallest element.

```python
import heapq

h = []
for x in [5, 1, 8, 3]:
    heapq.heappush(h, x)           # O(log n)
assert h[0] == 1                    # peek O(1)
assert heapq.heappop(h) == 1        # O(log n)

arr = [9, 4, 7, 1]
heapq.heapify(arr)                  # O(n), in place
assert arr[0] == 1

# Max-heap: push negatives
mx = []
for x in [5, 1, 8]:
    heapq.heappush(mx, -x)
assert -mx[0] == 8

# Tuples order by their first element, then break ties on the next
tasks = []
heapq.heappush(tasks, (2, "write"))
heapq.heappush(tasks, (1, "read"))
assert heapq.heappop(tasks) == (1, "read")

# heappushpop: push then pop (faster than doing them separately); heapreplace: pop then push
assert heapq.heappushpop([3, 5], 1) == 1

# Top-k largest in O(n log k): keep a min-heap of size k
def top_k(nums, k):
    h = []
    for x in nums:
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)
    return sorted(h, reverse=True)
assert top_k([3, 2, 1, 5, 6, 4], 2) == [6, 5]
assert heapq.nlargest(2, [3, 2, 1, 5, 6, 4]) == [6, 5]
assert heapq.nsmallest(2, [(3, 'a'), (1, 'b'), (2, 'c')]) == [(1, 'b'), (2, 'c')]

# k-way merge of sorted lists
assert list(heapq.merge([1, 4], [2, 3], [0])) == [0, 1, 2, 3, 4]
```

Gotchas:
- **Tie-breaking on incomparable payloads.** If two entries have equal priority, Python compares the
  next tuple element. `(1, ListNode)` raises `TypeError` because nodes aren't comparable. Insert a
  unique counter: `(priority, counter, node)`.
- Python 3.14 added public max-heap functions (`heapq.heappush_max`, `heappop_max`, `heapify_max`).
  They don't exist in 3.10–3.13, so stick with negation in interviews.
- Negation works for numbers only. For strings in a max-heap, wrap them in a class with a reversed
  `__lt__`.
- `heapq` has **no decrease-key and no delete**. Use **lazy deletion**: push the updated entry, and
  when you pop a stale entry, skip it.

```python
import heapq, itertools

class Node:  # not comparable
    def __init__(self, v): self.v = v

h, counter = [], itertools.count()
for v in [3, 3, 1]:
    heapq.heappush(h, (v, next(counter), Node(v)))   # the counter breaks ties
assert heapq.heappop(h)[2].v == 1

# Max-heap of strings via a wrapper
class Rev:
    __slots__ = ("s",)
    def __init__(self, s): self.s = s
    def __lt__(self, other): return self.s > other.s
hs = [Rev("apple"), Rev("pear"), Rev("fig")]
heapq.heapify(hs)
assert hs[0].s == "pear"

# Lazy deletion: a heap supporting remove(x)
from collections import Counter
class LazyHeap:
    def __init__(self):
        self.h, self.dead, self.size = [], Counter(), 0
    def push(self, x):
        heapq.heappush(self.h, x); self.size += 1
    def remove(self, x):               # caller guarantees x is present
        self.dead[x] += 1; self.size -= 1
    def _clean(self):
        while self.h and self.dead[self.h[0]]:
            self.dead[self.h[0]] -= 1
            heapq.heappop(self.h)
    def top(self):
        self._clean(); return self.h[0]
    def pop(self):
        self._clean(); self.size -= 1; return heapq.heappop(self.h)

lh = LazyHeap()
for x in [5, 2, 8, 2]:
    lh.push(x)
lh.remove(2)
assert lh.pop() == 2 and lh.top() == 5 and lh.size == 2
```

### Two heaps: running median

```python
import heapq
class MedianFinder:
    def __init__(self):
        self.lo, self.hi = [], []      # lo: max-heap (negated), hi: min-heap
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))   # move lo's max to hi
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        if len(self.lo) > len(self.hi):
            return float(-self.lo[0])
        return (-self.lo[0] + self.hi[0]) / 2

mf = MedianFinder()
for x in [5, 15, 1, 3]:
    mf.add(x)
assert mf.median() == 4.0
```

**Compared to C++ / Java**

| | C++ | Java | Python |
|---|---|---|---|
| Default | `priority_queue<int>` = **max**-heap | `PriorityQueue<Integer>` = **min**-heap | `heapq` = **min**-heap |
| Opposite | `priority_queue<int, vector<int>, greater<int>>` | `new PriorityQueue<>(Collections.reverseOrder())` | negate the values |
| Custom | comparator type; note that `cmp(a,b)==true` means a has **lower** priority (inverted!) | `(a, b) -> Integer.compare(a[0], b[0])` | tuples / `__lt__` |
| Build from n items | `priority_queue pq(v.begin(), v.end())`: O(n) | `new PriorityQueue<>(collection)`: O(n) | `heapify`: O(n) |
| Remove arbitrary | no | `pq.remove(obj)`: O(n) | no (lazy deletion) |
| Decrease-key | no (lazy) | no (remove+add O(n), or lazy) | no (lazy) |

---

## 7. Ordered maps/sets

The standard library has **no balanced BST**. There is nothing like C++ `std::set/map/multiset` or
Java `TreeSet/TreeMap`. Your options:

1. **`sortedcontainers`** (third-party, pure Python, on LeetCode): `SortedList`, `SortedDict`,
   `SortedSet`. This is the closest equivalent and the option to use if it's allowed.
2. **Stdlib fallbacks:** `bisect` + `insort` on a plain list (O(n) insert, which is fast in
   practice); heap + lazy deletion (when you only need min or max); a Fenwick or segment tree over
   compressed coordinates (for rank and k-th queries); dict + heap.

### 7.1 `SortedList`: an ordered multiset with indexing

Internally it is a list of sorted sublists (load factor about 1000), so operations cost roughly
O(log n) with small constants. Unlike C++ `multiset` or Java `TreeSet`, it also supports
**positional indexing** (`sl[k]` gives the k-th smallest) and **rank queries** (`bisect_left`).

```python
from sortedcontainers import SortedList

sl = SortedList([5, 1, 3])
sl.add(3)                          # O(log n); duplicates allowed (multiset)
assert list(sl) == [1, 3, 3, 5]
assert sl[0] == 1 and sl[-1] == 5  # min / max: O(log n) (sl[0] and sl[-1] are fast in practice)
assert sl[2] == 3                  # k-th smallest (0-indexed)
assert sl.bisect_left(3) == 1      # rank: number of elements < 3
assert sl.bisect_right(3) == 3     # number of elements <= 3
assert sl.count(3) == 2
sl.remove(3)                       # removes ONE copy; raises ValueError if absent
sl.discard(42)                     # no error if absent
assert list(sl) == [1, 3, 5]
assert sl.pop() == 5 and sl.pop(0) == 1        # pop by index, default is the last
assert 3 in sl
assert sl.index(3) == 0            # ValueError if absent

# floor / ceiling / predecessor / successor (no direct methods: combine bisect + index)
s = SortedList([10, 20, 30])
def ceiling(s, x):    # smallest >= x
    i = s.bisect_left(x);  return s[i] if i < len(s) else None
def floor(s, x):      # largest <= x
    i = s.bisect_right(x); return s[i - 1] if i else None
def higher(s, x):     # smallest > x
    i = s.bisect_right(x); return s[i] if i < len(s) else None
def lower(s, x):      # largest < x
    i = s.bisect_left(x);  return s[i - 1] if i else None
assert ceiling(s, 15) == 20 and floor(s, 15) == 10 and higher(s, 20) == 30 and lower(s, 20) == 10
assert ceiling(s, 31) is None and floor(s, 5) is None

# range iteration
assert list(s.irange(15, 30)) == [20, 30]                      # inclusive by default
assert list(s.irange(10, 30, inclusive=(False, False))) == [20]
assert list(s.islice(0, 2)) == [10, 20]

# key= : the sort order is defined by key(value); use SortedKeyList for clarity
desc = SortedList([1, 5, 3], key=lambda x: -x)
assert list(desc) == [5, 3, 1]
```

Gotchas:
- **Don't mutate an element while it's inside**, and never assign `sl[i] = v`. SortedList has no
  setitem (it raises NotImplementedError), and `append`/`insert` are disabled. To change a value,
  `remove` the old one and `add` the new one.
- `remove(x)` removes a single copy, unlike C++ `multiset::erase(x)`, which removes **all** copies.
- With `key=`, `bisect_left(value)` takes a *value*. Use `bisect_key_left(k)` to search by key.
- Elements must be mutually comparable (no mixing None and int).

**Sliding-window median with SortedList** (the C++ two-multiset problem in a few lines):

```python
from sortedcontainers import SortedList
def median_sliding_window(nums, k):
    win, out = SortedList(), []
    for i, x in enumerate(nums):
        win.add(x)
        if i >= k:
            win.remove(nums[i - k])
        if i >= k - 1:
            out.append((win[(k - 1) // 2] + win[k // 2]) / 2)
    return out
assert median_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3) == [1, -1, -1, 3, 5, 6]
```

**Count of smaller numbers after self** (a rank query):

```python
from sortedcontainers import SortedList
def count_smaller(nums):
    sl, res = SortedList(), []
    for x in reversed(nums):
        res.append(sl.bisect_left(x))
        sl.add(x)
    return res[::-1]
assert count_smaller([5, 2, 6, 1]) == [2, 1, 1, 0]
```

### 7.2 `SortedDict`: an ordered map (TreeMap)

A `dict` plus a SortedList of its keys. `d[k]` lookup is **O(1)** (it's a hash lookup), while
insert and delete are O(log n).

```python
from sortedcontainers import SortedDict

sd = SortedDict()
sd[5] = "e"; sd[1] = "a"; sd[3] = "c"
assert list(sd.keys()) == [1, 3, 5]
assert sd.peekitem(0) == (1, "a")       # first entry (min key), O(log n)
assert sd.peekitem(-1) == (5, "e")      # last entry (max key)
assert sd.popitem(0) == (1, "a")        # pollFirstEntry; popitem() with no argument pops the LAST
i = sd.bisect_left(4)                   # index of the ceiling key
assert sd.keys()[i] == 5                # keys() supports indexing: O(log n)
assert sd.peekitem(sd.bisect_right(4) - 1) == (3, "c")   # floorEntry(4)
assert list(sd.irange(2, 5)) == [3, 5]                    # keys in [2, 5]
del sd[3]
assert 3 not in sd and sd.get(3) is None

# Interval map / "my calendar": does [s, e) overlap any existing booking?
def book(cal, s, e):
    i = cal.bisect_right(s)                      # first booking starting after s
    if i < len(cal) and cal.keys()[i] < e:       # next booking starts before e
        return False
    if i > 0 and cal.peekitem(i - 1)[1] > s:     # previous booking ends after s
        return False
    cal[s] = e
    return True
cal = SortedDict()
assert book(cal, 10, 20) and not book(cal, 15, 25) and book(cal, 20, 30)
```

Use `SortedDict` with counts as a multiset when you also want a payload, or when you want
TreeMap-style "count per key" code. The same pattern works in Java with `TreeMap<Integer,Integer>`.

### 7.3 `SortedSet`

A `set` plus a `SortedList`: `in` is O(1), `add`/`discard` O(log n), with indexing and `bisect` like
SortedList. Duplicates are ignored, like C++ `std::set` and Java `TreeSet`.

```python
from sortedcontainers import SortedSet
ss = SortedSet([3, 1, 3, 2])
assert list(ss) == [1, 2, 3] and ss[0] == 1 and 2 in ss
ss.discard(2)
assert ss.bisect_left(3) == 1
```

### 7.4 Stdlib fallbacks (when `sortedcontainers` isn't allowed)

| Need | Fallback | Cost | Note |
|---|---|---|---|
| Sorted multiset, n ≤ ~10⁵ | plain list + `bisect.insort` / `bisect_left` + `del a[i]` | insert/delete O(n) (memmove, very fast), search O(log n) | Usually passes online judges; say so to the interviewer |
| Only min (or max) with arbitrary deletes | heap + lazy deletion (§6) | O(log n) amortized | Sliding-window max/min, "task scheduler" |
| Min and max with deletes | two lazy heaps, or a monotonic deque for windows | O(log n) | |
| Rank / k-th smallest over known values | coordinate compression + Fenwick tree | O(log n) | Below |
| Predecessor/successor over bounded ints | segment tree, or a Fenwick tree with descent | O(log n) | |
| Ordered map with range queries | sorted key list + dict | O(n) insert | |

```python
import bisect

# 1) Sorted list as a multiset
a = []
for x in [5, 1, 3, 3]:
    bisect.insort(a, x)
i = bisect.bisect_left(a, 3)
if i < len(a) and a[i] == 3:
    del a[i]                       # removes one copy, O(n)
assert a == [1, 3, 5]

# 2) Fenwick tree (BIT) over compressed coordinates: order statistics in O(log n)
class Fenwick:
    def __init__(self, n):
        self.n, self.t = n, [0] * (n + 1)
    def add(self, i, delta):       # i is 1-indexed
        while i <= self.n:
            self.t[i] += delta
            i += i & -i
    def prefix(self, i):           # sum of positions 1..i
        s = 0
        while i > 0:
            s += self.t[i]
            i -= i & -i
        return s
    def kth(self, k):              # smallest i with prefix(i) >= k (k is 1-indexed)
        pos, step = 0, 1 << self.n.bit_length()
        while step:
            if pos + step <= self.n and self.t[pos + step] < k:
                pos += step
                k -= self.t[pos]
            step >>= 1
        return pos + 1

vals = [50, 10, 30, 10]
coords = sorted(set(vals))                    # compress the values
rank = {v: i + 1 for i, v in enumerate(coords)}
bit = Fenwick(len(coords))
for v in vals:
    bit.add(rank[v], 1)
assert coords[bit.kth(1) - 1] == 10 and coords[bit.kth(3) - 1] == 30
assert bit.prefix(rank[30] - 1) == 2          # count of values < 30
bit.add(rank[10], -1)                         # delete one 10
assert coords[bit.kth(2) - 1] == 30
```

**Compared to C++ / Java**

| | C++ | Java | Python |
|---|---|---|---|
| Ordered set | `set<T>` | `TreeSet<T>` | `SortedSet` / `SortedList` |
| Multiset | `multiset<T>` (`erase(v)` removes ALL copies; `erase(find(v))` removes one) | `TreeMap<T,Integer>` counts (no built-in multiset) | `SortedList` (`remove(v)` removes one) |
| Ordered map | `map<K,V>` | `TreeMap<K,V>` | `SortedDict` |
| Ceiling | `*s.lower_bound(x)` (check `!= end()`) | `ceiling(x)` (null if none) | `bisect_left` + index |
| Floor | `prev(s.upper_bound(x))` (check `!= begin()`) | `floor(x)` | `bisect_right - 1` |
| k-th / rank | not available (needs PBDS `tree`, GCC-only) | not available | `sl[k]`, `sl.bisect_left(x)`: O(log n) |
| Min / max | `*s.begin()`, `*s.rbegin()` | `first()`, `last()` | `sl[0]`, `sl[-1]` |
| Pop min | `s.erase(s.begin())` | `pollFirst()` | `sl.pop(0)` |
| Lookup in map | O(log n) | O(log n) | O(1) (`SortedDict` is backed by a dict) |

---

## 8. Recursion, closures and memoization

### 8.1 Recursion limit

CPython's default recursion limit is **1000** frames. A DFS on a 10⁵-node path graph or a deep
linked list will raise `RecursionError`.

```python
import sys
sys.setrecursionlimit(10**6)     # raises the Python limit; the C stack can still overflow (segfault)
```

For very deep recursion, run it in a thread with a larger stack, or convert it to an iterative
loop with an explicit stack (the safest option in interviews):

```python
import sys, threading

def deep(n):
    return 0 if n == 0 else 1 + deep(n - 1)

def main():
    assert deep(50_000) == 50_000

sys.setrecursionlimit(1 << 20)
threading.stack_size(1 << 27)    # 128 MB for threads created after this call
t = threading.Thread(target=main)
t.start(); t.join()
```

### 8.2 Closures and `nonlocal`

Nested functions can read outer variables. To **rebind** one (for example `count += 1`), you need
`nonlocal`. Mutating a container (`res.append`) doesn't need it.

```python
def count_paths(n):
    count = 0
    res = []
    def dfs(i):
        nonlocal count            # without this: UnboundLocalError
        if i == n:
            count += 1
            res.append(i)         # mutation: no nonlocal needed
            return
        dfs(i + 1); dfs(i + 2) if i + 2 <= n else None
    dfs(0)
    return count
assert count_paths(4) == 5
```

### 8.3 Backtracking template

```python
def subsets(nums):
    res, path = [], []
    def bt(start):
        res.append(path[:])            # COPY the path; appending `path` itself stores a reference that keeps changing
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue               # skip duplicates (input must be sorted)
            path.append(nums[i])
            bt(i + 1)
            path.pop()                 # undo
    nums.sort()
    bt(0)
    return res
assert subsets([1, 2, 2]) == [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]

def permutations(nums):
    res, used, path = [], [False] * len(nums), []
    def bt():
        if len(path) == len(nums):
            res.append(path[:]); return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True; path.append(x)
                bt()
                path.pop(); used[i] = False
    bt()
    return res
assert len(permutations([1, 2, 3])) == 6
```

### 8.4 Memoization: `functools.cache` / `lru_cache`

```python
from functools import cache, lru_cache

@cache                               # 3.9+; same as lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
assert fib(90) == 2880067194370816120

def unique_paths(m, n):
    @lru_cache(maxsize=None)
    def go(r, c):                    # arguments must be HASHABLE (ints, strs, tuples)
        if r == m - 1 or c == n - 1:
            return 1
        return go(r + 1, c) + go(r, c + 1)
    res = go(0, 0)
    go.cache_clear()                 # free memory / reset between test cases
    return res
assert unique_paths(3, 7) == 28
```

Gotchas:
- Lists and dicts as arguments raise `TypeError: unhashable`. Pass a tuple, or memoize on indices
  only.
- If the decorated function is defined at module level and reads outer data that differs between
  test cases, results leak from one test to the next. Define it inside the solving function (as
  above), or call `cache_clear()`.
- Memoized recursion is still limited by recursion depth. For large n, write it bottom-up.
- A memoized function adds per-call overhead (hashing the arguments). For tight time limits, a
  bottom-up table is 2–5x faster.

### 8.5 Bottom-up DP idioms

```python
# 1D knapsack (0/1): iterate capacity in reverse
def can_partition(nums):
    total = sum(nums)
    if total % 2: return False
    target = total // 2
    dp = [False] * (target + 1); dp[0] = True
    for x in nums:
        for c in range(target, x - 1, -1):
            dp[c] = dp[c] or dp[c - x]
    return dp[target]
assert can_partition([1, 5, 11, 5])

# 0/1 knapsack as a bitset: Python ints are arbitrary-precision bitsets
def can_partition_bits(nums):
    total = sum(nums)
    if total % 2: return False
    bits = 1
    for x in nums:
        bits |= bits << x
    return (bits >> (total // 2)) & 1 == 1
assert can_partition_bits([1, 5, 11, 5]) and not can_partition_bits([1, 2, 5])

# 2D table (LCS)
def lcs(a, b):
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            dp[i][j] = dp[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])
    return dp[n][m]
assert lcs("abcde", "ace") == 3

# Bitmask DP: iterate over subsets of a mask
mask, subs = 0b1011, []
sub = mask
while sub:
    subs.append(sub)
    sub = (sub - 1) & mask
assert sorted(subs) == [0b0001, 0b0010, 0b0011, 0b1000, 0b1001, 0b1010, 0b1011]
```

**Compared to C++ / Java**

| | C++ | Java | Python |
|---|---|---|---|
| Recursion depth | stack size (often 8 MB, about 10⁵–10⁶ frames) | default thread stack is small (~512 KB–1 MB, about 10⁴ frames); use `new Thread(null, r, "", 1<<26)` | 1000 by default; `setrecursionlimit` + threading, or go iterative |
| Recursive lambda | `function<int(int)> f = [&](int x){...}` or a generic lambda taking `self` | must be a method or a field (lambdas can't refer to themselves) | nested `def` + `nonlocal` |
| Memoization | `vector` / `unordered_map` table | array / `HashMap` | `@cache` |
| Closure capture | by reference `[&]` or by value `[=]` | effectively-final locals only | by reference; `nonlocal` to rebind |

---

## 9. Graph representation and traversal

```python
from collections import defaultdict, deque
import heapq

edges = [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 1)]
n = 4

adj = [[] for _ in range(n)]            # list of lists when nodes are 0..n-1 (fastest)
for u, v, w in edges:
    adj[u].append((v, w))
    adj[v].append((u, w))               # undirected

g = defaultdict(list)                   # when nodes are arbitrary labels (strings, etc.)
g["a"].append("b")

# BFS: shortest path in an unweighted graph
def bfs(adj, src):
    dist = [-1] * len(adj)
    dist[src] = 0
    q = deque([src])
    while q:
        u = q.popleft()
        for v, _ in adj[u]:
            if dist[v] == -1:           # mark when ENQUEUING, not when dequeuing
                dist[v] = dist[u] + 1
                q.append(v)
    return dist
assert bfs(adj, 0) == [0, 1, 1, 2]

# Iterative DFS (no recursion limit)
def dfs_order(adj, src):
    seen, order, stack = {src}, [], [src]
    while stack:
        u = stack.pop()
        order.append(u)
        for v, _ in reversed(adj[u]):
            if v not in seen:
                seen.add(v); stack.append(v)
    return order
assert set(dfs_order(adj, 0)) == {0, 1, 2, 3}

# Dijkstra with lazy deletion
def dijkstra(adj, src):
    INF = float("inf")
    dist = [INF] * len(adj)
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue                    # stale entry
        for v, w in adj[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist
assert dijkstra(adj, 0) == [0, 3, 1, 4]

# 0-1 BFS with a deque
def zero_one_bfs(adj01, src):
    dist = [float("inf")] * len(adj01); dist[src] = 0
    dq = deque([src])
    while dq:
        u = dq.popleft()
        for v, w in adj01[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                (dq.appendleft if w == 0 else dq.append)(v)
    return dist
assert zero_one_bfs([[(1, 1), (2, 0)], [], [(1, 0)]], 0) == [0, 0, 0]

# Topological sort (Kahn's algorithm); returns [] if there is a cycle
def topo(n, pairs):
    g = [[] for _ in range(n)]; indeg = [0] * n
    for a, b in pairs:                  # a must come before b
        g[a].append(b); indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft(); order.append(u)
        for v in g[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []
assert topo(3, [(0, 1), (1, 2)]) == [0, 1, 2] and topo(2, [(0, 1), (1, 0)]) == []

# Union-Find with path compression (halving) and union by size
class DSU:
    def __init__(self, n):
        self.p, self.sz = list(range(n)), [1] * n
    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]
            x = self.p[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b: return False
        if self.sz[a] < self.sz[b]: a, b = b, a
        self.p[b] = a; self.sz[a] += self.sz[b]
        return True
d = DSU(4)
assert d.union(0, 1) and d.union(2, 3) and not d.union(1, 0)
assert d.find(0) == d.find(1) != d.find(2)

# Grid traversal
grid = ["110", "010", "001"]
R, C = len(grid), len(grid[0])
def islands():
    seen = [[False] * C for _ in range(R)]
    cnt = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1" and not seen[r][c]:
                cnt += 1
                seen[r][c] = True
                q = deque([(r, c)])
                while q:
                    x, y = q.popleft()
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < R and 0 <= ny < C and grid[nx][ny] == "1" and not seen[nx][ny]:
                            seen[nx][ny] = True
                            q.append((nx, ny))
    return cnt
assert islands() == 2
```

The stdlib also has `graphlib.TopologicalSorter` (3.9+), but interviewers expect Kahn's or a DFS,
so write it yourself.

Performance tips: index adjacency lists by integer instead of using dict keys; use `seen` lists
rather than sets when nodes are 0..n−1; for an n×m grid, encode `(r, c)` as `r*m + c` when tuple
creation is a bottleneck.

**Compared to C++ / Java:** C++ uses `vector<vector<pair<int,int>>> adj(n)`, plus
`priority_queue<pair<long long,int>, vector<...>, greater<>>` for Dijkstra. Java uses
`List<List<int[]>> adj` (initialize every inner list in a loop) and
`PriorityQueue<long[]>((a, b) -> Long.compare(a[0], b[0]))`. Python needs no type declarations, but
it's roughly 10–50x slower, so avoid unnecessary objects inside the hot loop.

---

## 10. Bit manipulation

Python ints are arbitrary-precision and behave like **infinitely sign-extended two's complement**.
`&`, `|`, `^`, `~`, `<<`, `>>` all work, and `>>` is arithmetic (it floors). There is no fixed
width and no unsigned type.

```python
x = 0b10110
assert x & 1 == 0                        # parity
assert x >> 1 == 0b1011 and x << 2 == 0b1011000
assert (x >> 2) & 1 == 1                 # test bit 2
assert x | (1 << 0) == 0b10111           # set bit 0
assert x & ~(1 << 1) == 0b10100          # clear bit 1
assert x ^ (1 << 4) == 0b00110           # toggle bit 4
assert x & -x == 0b10                    # lowest set bit
assert x & (x - 1) == 0b10100            # clear the lowest set bit
assert x.bit_count() == 3                # popcount (3.10+); older: bin(x).count("1")
assert x.bit_length() == 5               # floor(log2 x) + 1 for x > 0; 0 for x == 0
assert (x & -x).bit_length() - 1 == 1    # count trailing zeros (x > 0)
n = 16
assert n > 0 and n & (n - 1) == 0        # power of two
assert ~5 == -6                          # ~x == -x - 1 (not a 32-bit flip)
assert -1 >> 10 == -1                    # arithmetic shift
assert (-8).bit_count() == 1             # counts bits of |x|

# Emulating 32-bit unsigned/signed (e.g. "reverse bits", "sum of two integers without +")
MASK = 0xFFFFFFFF
def to_signed32(u):
    u &= MASK
    return u if u < 1 << 31 else u - (1 << 32)
assert to_signed32(-1 & MASK) == -1
assert (-1 & MASK) == 4294967295         # unsigned view
assert to_signed32(1 << 31) == -2147483648

def add_no_plus(a, b):                   # the classic: must mask, or it loops forever on negatives
    while b & MASK:
        a, b = (a ^ b) & MASK, ((a & b) << 1) & MASK
    return to_signed32(a)
assert add_no_plus(-3, 5) == 2 and add_no_plus(-2, -3) == -5

def reverse_bits(n):
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res
assert reverse_bits(0b1011) == 0b11010000000000000000000000000000

# XOR tricks
from functools import reduce
from operator import xor
assert reduce(xor, [4, 1, 2, 1, 2]) == 4   # single number

# A Python int as a bitset (visited set in bitmask DP)
full = (1 << 4) - 1
assert bin(full) == "0b1111"
```

Gotchas:
- `bin(-5) == '-0b101'`, which is sign-magnitude, **not** two's complement. Mask first:
  `bin(-5 & 0xFF) == '0b11111011'`.
- `~x` on a "flag" value gives a negative number. To flip within k bits, use `x ^ ((1 << k) - 1)`.
- Operator precedence: `&`, `^`, `|` bind **tighter** than comparisons in Python (`x & 1 == 0` is
  `(x & 1) == 0`, so it works). In C++ and Java, `==` binds tighter than `&`, so `x & 1 == 0` means
  `x & (1 == 0)` and is a bug. Parenthesize everywhere for portability.
- Shifts bind looser than `+`: `1 << n - 1` is `1 << (n - 1)`.

**Compared to C++ / Java**

| | C++17 | Java 17 | Python |
|---|---|---|---|
| Popcount | `__builtin_popcount(x)` / `__builtin_popcountll` (GCC/Clang; `std::popcount` is C++20) | `Integer.bitCount(x)` / `Long.bitCount` | `x.bit_count()` |
| Trailing zeros | `__builtin_ctz(x)` (UB for 0) | `Integer.numberOfTrailingZeros(x)` (32 for 0) | `(x & -x).bit_length() - 1` |
| Leading zeros | `__builtin_clz(x)` (UB for 0) | `Integer.numberOfLeadingZeros(x)` | `32 - x.bit_length()` for a 32-bit view |
| Logical right shift | cast to `unsigned` first | `>>>` | mask first: `(x & MASK) >> k` |
| `1 << 40` | UB for `int`; write `1LL << 40` | int shift wraps mod 32 (`1 << 40 == 256`!); write `1L << 40` | just works |
| Bitset | `bitset<N>` (fixed N), `.count()`, `<<`, `|` | `BitSet` (`cardinality`, `nextSetBit`) | arbitrary-size `int` |

---

## 11. Numbers

### 11.1 Integer division and modulo (floors toward negative infinity)

```python
assert 7 // 2 == 3 and -7 // 2 == -4          # floor
assert 7 % 3 == 1 and -7 % 3 == 2 and 7 % -3 == -2   # result has the sign of the divisor
assert (-7) % 3 == 2                          # so "(x % m + m) % m" isn't needed in Python
assert divmod(-7, 2) == (-4, 1)

# Truncating division (C/Java semantics) when a problem demands it (e.g. "evaluate RPN")
def trunc_div(a, b):
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b >= 0) else -q
assert trunc_div(-7, 2) == -3 and trunc_div(7, -2) == -3 and trunc_div(6, 3) == 2
assert int(-7 / 2) == -3          # works for small numbers, but goes through a float: wrong above 2**53

import math
assert math.fmod(-7, 3) == -1.0   # C-style remainder (returns a float)

# Ceiling division for positive or negative ints
def ceil_div(a, b): return -(-a // b)
assert ceil_div(7, 2) == 4 and ceil_div(-7, 2) == -3 and ceil_div(6, 3) == 2

assert 7 / 2 == 3.5               # "/" ALWAYS returns a float, even for 6 / 3 == 2.0
```

### 11.2 Overflow: not an issue, but keep the mod

Python ints never overflow. Problems that say "return the answer modulo 10⁹+7" still require it,
both for correctness and because bigint arithmetic on huge numbers is slow.

```python
MOD = 10**9 + 7
assert pow(2, 10, MOD) == 1024                # fast modular exponentiation
inv3 = pow(3, -1, MOD)                        # modular inverse (3.8+; MOD must be coprime with 3)
assert 3 * inv3 % MOD == 1
assert pow(3, MOD - 2, MOD) == inv3           # Fermat
assert 2**100 == 1267650600228229401496703205376

import math
assert math.comb(5, 2) == 10 and math.perm(5, 2) == 20 and math.factorial(5) == 120
assert math.gcd(12, 18) == 6 and math.gcd(12, 18, 8) == 2 and math.lcm(4, 6) == 12   # multi-arg gcd/lcm: 3.9+
assert math.isqrt(10**18 + 5) == 10**9         # exact integer square root
assert math.prod([2, 3, 4]) == 24
```

Precompute factorials for nCr mod p:

```python
MOD = 10**9 + 7
N = 10**5
fact = [1] * (N + 1)
for i in range(1, N + 1):
    fact[i] = fact[i - 1] * i % MOD
inv_fact = [1] * (N + 1)
inv_fact[N] = pow(fact[N], MOD - 2, MOD)
for i in range(N, 0, -1):
    inv_fact[i - 1] = inv_fact[i] * i % MOD
def nCr(n, r):
    return 0 if r < 0 or r > n else fact[n] * inv_fact[r] % MOD * inv_fact[n - r] % MOD
assert nCr(5, 2) == 10 and nCr(10**5, 1) == 10**5
```

### 11.3 Infinity and sentinels

```python
import math
INF = float("inf")                  # same as math.inf
assert INF > 10**100 and -INF < -10**100
assert min(5, INF) == 5
assert isinstance(min(INF, 3), int)          # min returns the actual object, so type is preserved
assert isinstance(3 + 0.0, float)
# Mixing inf into int arithmetic turns results into floats: INF + 1 == INF, and int(INF) raises OverflowError.
# For DP over ints, a large int sentinel avoids float contamination:
BIG = 10**18
assert BIG + BIG > BIG               # no overflow, unlike C++ LLONG_MAX + 1

import sys
assert sys.maxsize == 2**63 - 1      # max container size on 64-bit, NOT a max int (ints are unbounded)
```

### 11.4 Floats

```python
import math
assert 0.1 + 0.2 != 0.3
assert math.isclose(0.1 + 0.2, 0.3)
assert round(2.5) == 2 and round(3.5) == 4     # banker's rounding (round half to even)!
assert math.floor(-2.5) == -3 and math.ceil(-2.5) == -2 and int(-2.5) == -2   # int truncates
assert math.log2(8) == 3.0
# Exact rational slopes: use gcd-normalized tuples (or fractions.Fraction) instead of float division
from fractions import Fraction
assert Fraction(1, 3) + Fraction(1, 6) == Fraction(1, 2)
def slope_key(dx, dy):
    g = math.gcd(dx, dy)
    dx, dy = dx // g, dy // g
    if dx < 0 or (dx == 0 and dy < 0):
        dx, dy = -dx, -dy
    return (dx, dy)
assert slope_key(2, 4) == slope_key(-1, -2) == (1, 2)
```

**Compared to C++ / Java**

| | C++ | Java | Python |
|---|---|---|---|
| `-7 / 2` | `-3` (truncate) | `-3` (truncate) | `-7 // 2 == -4` (floor); `-7 / 2 == -3.5` |
| `-7 % 3` | `-1` | `-1` (`Math.floorMod(-7,3) == 2`) | `2` |
| Overflow | signed overflow is **UB**; `int` is 32-bit; use `long long` | wraps silently; `Math.addExact` throws on overflow | never overflows |
| Max int | `INT_MAX`, `LLONG_MAX`, `numeric_limits<T>::max()` | `Integer.MAX_VALUE`, `Long.MAX_VALUE` | no max; `float('inf')` or `10**18` |
| Safe "infinity" | `1e9` / `0x3f3f3f3f` (so `INF + INF` still fits in an int), `LLONG_MAX/4` | `Integer.MAX_VALUE / 2` | `math.inf` |
| Power mod | write fast exponentiation by hand | `BigInteger.modPow` or by hand | `pow(a, b, m)` |
| gcd / lcm | `std::gcd`, `std::lcm` (`<numeric>`, C++17) | none in `Math`; write it, or `BigInteger.gcd` | `math.gcd`, `math.lcm` |
| Rounding | `round` rounds half away from zero | `Math.round` rounds half up (`floor(x + 0.5)`) | `round` rounds half to even |

---

## 12. Classes for design problems

### 12.1 Class basics, `__slots__`, dunder methods

```python
class Point:
    __slots__ = ("x", "y")           # less memory and faster attribute access; no dynamic attributes
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __eq__(self, o):
        return isinstance(o, Point) and (self.x, self.y) == (o.x, o.y)
    def __hash__(self):              # defining __eq__ removes the default __hash__, so define both
        return hash((self.x, self.y))
    def __lt__(self, o):             # enough for sort/heapq/min
        return (self.x, self.y) < (o.x, o.y)
    def __repr__(self):
        return f"Point({self.x}, {self.y})"

assert Point(1, 2) == Point(1, 2) and len({Point(1, 2), Point(1, 2)}) == 1
assert sorted([Point(2, 0), Point(1, 5)])[0] == Point(1, 5)

from dataclasses import dataclass, field
@dataclass(frozen=True, order=True)  # generates __init__, __eq__, __hash__ (frozen) and ordering
class Event:
    time: int
    kind: str = field(compare=False, default="")
assert Event(1, "b") < Event(2, "a") and Event(1, "x") == Event(1, "y")
```

### 12.2 LRU cache: `OrderedDict` and the hand-written version

```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.cap, self.d = capacity, OrderedDict()
    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)          # O(1): mark as most recently used
        return self.d[key]
    def put(self, key, value):
        if key in self.d:
            self.d.move_to_end(key)
        self.d[key] = value
        if len(self.d) > self.cap:
            self.d.popitem(last=False)   # O(1): evict the least recently used (front)

c = LRUCache(2)
c.put(1, 1); c.put(2, 2)
assert c.get(1) == 1
c.put(3, 3)                              # evicts key 2
assert c.get(2) == -1 and c.get(3) == 3
```

Interviewers often ask for the doubly-linked-list version, which shows the underlying mechanism:

```python
class _Node:
    __slots__ = ("k", "v", "prev", "next")
    def __init__(self, k=0, v=0):
        self.k, self.v, self.prev, self.next = k, v, None, None

class LRU:
    def __init__(self, cap):
        self.cap, self.map = cap, {}
        self.head, self.tail = _Node(), _Node()      # sentinels
        self.head.next, self.tail.prev = self.tail, self.head
    def _remove(self, n):
        n.prev.next, n.next.prev = n.next, n.prev
    def _add_front(self, n):
        n.prev, n.next = self.head, self.head.next
        self.head.next.prev = n
        self.head.next = n
    def get(self, k):
        if k not in self.map: return -1
        n = self.map[k]; self._remove(n); self._add_front(n)
        return n.v
    def put(self, k, v):
        if k in self.map:
            self._remove(self.map[k])
        n = self.map[k] = _Node(k, v)
        self._add_front(n)
        if len(self.map) > self.cap:
            lru = self.tail.prev
            self._remove(lru); del self.map[lru.k]

l = LRU(2); l.put(1, 1); l.put(2, 2); l.get(1); l.put(3, 3)
assert l.get(2) == -1 and l.get(1) == 1
```

### 12.3 Iterators and generators (peeking iterator, flatten nested list, BST iterator)

```python
class PeekingIterator:
    _END = object()                         # unique sentinel (None might be a valid value)
    def __init__(self, it):
        self.it = iter(it)
        self.nxt = next(self.it, self._END)
    def peek(self):
        return self.nxt
    def __next__(self):
        if self.nxt is self._END:
            raise StopIteration
        v, self.nxt = self.nxt, next(self.it, self._END)
        return v
    def __iter__(self):
        return self
    def has_next(self):
        return self.nxt is not self._END

p = PeekingIterator([1, 2])
assert p.peek() == 1 and next(p) == 1 and p.has_next() and list(p) == [2] and not p.has_next()

def flatten(nested):                        # generator with recursion
    for x in nested:
        if isinstance(x, list):
            yield from flatten(x)
        else:
            yield x
assert list(flatten([1, [2, [3, 4]], 5])) == [1, 2, 3, 4, 5]

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

class BSTIterator:                          # inorder, O(h) memory, amortized O(1) per next
    def __init__(self, root):
        self.st = []
        self._push_left(root)
    def _push_left(self, n):
        while n:
            self.st.append(n); n = n.left
    def next(self):
        n = self.st.pop()
        self._push_left(n.right)
        return n.val
    def hasNext(self):
        return bool(self.st)

it = BSTIterator(TreeNode(2, TreeNode(1), TreeNode(3)))
assert [it.next() for _ in range(3)] == [1, 2, 3] and not it.hasNext()
```

### 12.4 Trie and segment tree classes

```python
class Trie:
    __slots__ = ("root",)
    def __init__(self):
        self.root = {}
    def insert(self, w):
        node = self.root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = True                    # end marker (choose a key that can't be a char in the input)
    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node: return None
            node = node[ch]
        return node
    def search(self, w):
        n = self._walk(w); return n is not None and "$" in n
    def starts_with(self, p):
        return self._walk(p) is not None

t = Trie(); t.insert("apple")
assert t.search("apple") and not t.search("app") and t.starts_with("app")

class SegTree:                              # iterative: point update, range-sum query on [l, r)
    def __init__(self, a):
        self.n = len(a); self.t = [0] * (2 * self.n)
        self.t[self.n:] = a
        for i in range(self.n - 1, 0, -1):
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
    def update(self, i, v):
        i += self.n; self.t[i] = v
        while i > 1:
            i //= 2; self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
    def query(self, l, r):
        res, l, r = 0, l + self.n, r + self.n
        while l < r:
            if l & 1: res += self.t[l]; l += 1
            if r & 1: r -= 1; res += self.t[r]
            l //= 2; r //= 2
        return res

st = SegTree([1, 3, 5]); st.update(1, 2)
assert st.query(0, 3) == 8 and st.query(1, 2) == 2
```

**Compared to C++ / Java**

| | C++ | Java | Python |
|---|---|---|---|
| LRU building block | `list<pair<K,V>>` + `unordered_map<K, list<...>::iterator>` (`splice` is O(1)) | `LinkedHashMap(cap, 0.75f, true)` + override `removeEldestEntry` | `OrderedDict` (`move_to_end`, `popitem(last=False)`) |
| Custom hash/equality | specialize `std::hash` or pass a hasher functor | override `equals` **and** `hashCode` | `__eq__` **and** `__hash__` (or a frozen dataclass) |
| Ordering | `operator<` | `implements Comparable<T>` | `__lt__` / `@dataclass(order=True)` |
| Iterator | `begin()/end()` iterator class | `implements Iterator<T>` (`hasNext/next`) | `__iter__/__next__` or a generator (`yield`) |
| Visibility | `private:` | `private` | convention: a `_name` prefix |

---

## 13. I/O and testing your code

Google interviews usually ask for a function, not stdin/stdout handling. For practice files or
online-assessment style problems:

```python
import sys

def solve(data):
    it = iter(data.split())
    n = int(next(it))
    nums = [int(next(it)) for _ in range(n)]
    return sum(nums)

def main():
    data = sys.stdin.read()             # read everything at once: fastest
    if data.strip():
        print(solve(data))
    # line by line: input = sys.stdin.readline  (keeps the trailing "\n"; call .strip())
    # output: collect the lines and call sys.stdout.write("\n".join(out)) once

assert solve("3\n1 2 3\n") == 6
if __name__ == "__main__":
    main()
```

Testing patterns that are quick to type during an interview:

```python
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []

tests = [
    (([2, 7, 11, 15], 9), [0, 1]),
    (([3, 3], 6), [0, 1]),
    (([1], 2), []),                     # edge case: no answer
]
for args, want in tests:
    got = two_sum(*args)
    assert got == want, f"{args}: got {got}, want {want}"

# Randomized check against a brute force
import random
def brute(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return True
    return False
random.seed(0)
for _ in range(200):
    nums = [random.randint(-5, 5) for _ in range(random.randint(0, 6))]
    t = random.randint(-10, 10)
    assert (two_sum(nums, t) != []) == brute(nums, t)
print("all tests passed")
```

Debug printing: `print(f"{i=} {dp=}")` (3.8+) prints `i=3 dp=[...]`. For timing, use
`time.perf_counter()`.

**Compared to C++ / Java:** C++ uses `ios::sync_with_stdio(false); cin.tie(nullptr);` with `cin`,
and `cout`. Write `'\n'`, not `endl`, because `endl` flushes every time. Java uses `BufferedReader` +
`StringTokenizer` and `PrintWriter`/`StringBuilder`. `Scanner` is slow for large input. Java
`assert` statements are **disabled** unless you run with `java -ea`.

---

## 14. Interview-day idioms and pitfalls

### 14.1 Idioms to have ready

```python
from itertools import accumulate, pairwise, permutations, combinations, product, groupby, chain
from collections import Counter

nums = [3, 1, 4, 1, 5]

prefix = list(accumulate(nums, initial=0))       # prefix[i] = sum(nums[:i])
assert prefix == [0, 3, 4, 8, 9, 14]
assert prefix[4] - prefix[1] == sum(nums[1:4])   # range sum over [1, 4)
assert list(accumulate(nums, max)) == [3, 3, 4, 4, 5]   # running max

# Subarray sum equals k (prefix sums + hashmap)
def subarray_sum(nums, k):
    seen, s, cnt = Counter({0: 1}), 0, 0
    for x in nums:
        s += x
        cnt += seen[s - k]
        seen[s] += 1
    return cnt
assert subarray_sum([1, 1, 1], 2) == 2

assert list(pairwise([1, 2, 3])) == [(1, 2), (2, 3)]              # 3.10+
assert len(list(permutations([1, 2, 3]))) == 6                    # yields tuples
assert list(combinations("abc", 2)) == [("a", "b"), ("a", "c"), ("b", "c")]
assert len(list(product(range(2), repeat=3))) == 8                # all bit vectors of length 3
assert [(k, len(list(g))) for k, g in groupby("aaabcc")] == [("a", 3), ("b", 1), ("c", 2)]   # run-length
assert list(chain([1], [2, 3])) == [1, 2, 3]

assert max(nums) == 5 and min(nums, key=lambda x: -x) == 5
assert max([], default=0) == 0                   # max([]) raises ValueError without default
best_i = max(range(len(nums)), key=nums.__getitem__)   # argmax (first one on ties)
assert best_i == 4
assert sorted(range(len(nums)), key=lambda i: nums[i]) == [1, 3, 0, 2, 4]   # argsort

matrix = [[1, 2, 3], [4, 5, 6]]
assert [list(r) for r in zip(*matrix)] == [[1, 4], [2, 5], [3, 6]]        # transpose
assert [list(r) for r in zip(*matrix[::-1])] == [[4, 1], [5, 2], [6, 3]]  # rotate 90° clockwise

a = [1, 2, 3, 4, 5]
k = 2
assert a[k:] + a[:k] == [3, 4, 5, 1, 2]           # rotate left by k
assert a[-k:] + a[:-k] == [4, 5, 1, 2, 3]         # rotate right by k (requires 0 < k)
a[1:4] = a[1:4][::-1]                              # reverse a subarray in place
assert a == [1, 4, 3, 2, 5]

assert list(dict.fromkeys([3, 1, 3, 2, 1])) == [3, 1, 2]   # dedupe, keeping first-seen order

# Random
import random
random.seed(42)
assert 1 <= random.randint(1, 6) <= 6            # INCLUSIVE on both ends
assert 0 <= random.randrange(10) < 10            # exclusive upper bound
x = random.random()                              # [0.0, 1.0)
random.shuffle(a)                                # in place, Fisher–Yates
pick = random.choice(a)
sample = random.sample(range(100), 3)            # 3 distinct elements

# Reservoir sampling: pick one element uniformly from a stream of unknown length
def reservoir(stream):
    chosen = None
    for i, x in enumerate(stream, 1):
        if random.randrange(i) == 0:             # keep x with probability 1/i
            chosen = x
    return chosen
assert reservoir([7]) == 7

# Next permutation (in place, like C++ std::next_permutation); returns False at the last one
def next_permutation(a):
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:
        i -= 1
    if i < 0:
        a.reverse(); return False
    j = len(a) - 1
    while a[j] <= a[i]:
        j -= 1
    a[i], a[j] = a[j], a[i]
    a[i + 1:] = reversed(a[i + 1:])
    return True
p = [1, 2, 3]; assert next_permutation(p) and p == [1, 3, 2]
p = [3, 2, 1]; assert not next_permutation(p) and p == [1, 2, 3]
```

### 14.2 Pitfalls checklist

| Pitfall | Bad | Good |
|---|---|---|
| Shared rows | `[[0]*m]*n` | `[[0]*m for _ in range(n)]` |
| Storing a backtracking path | `res.append(path)` | `res.append(path[:])` |
| Queue | `list.pop(0)` (O(n)) | `deque.popleft()` |
| String building | `s += c` in a loop | `parts.append(c)` + `"".join(parts)` |
| Max-heap | `heapq` holding raw values | push `-x` |
| Heap entries with ties | `(dist, node_obj)` | `(dist, counter, node_obj)` |
| defaultdict reads | `if d[k]:` (inserts k) | `if k in d:` / `d.get(k)` |
| Negative index | `a[i-1]` when `i == 0` (wraps silently) | check bounds explicitly |
| Truthiness | `if not x:` when x may be 0 | `if x is None:` |
| Identity vs equality | `a is b` for ints/strs (works for small values only) | `==` |
| Mutable default | `def f(acc=[])` | `def f(acc=None)` |
| Modifying while iterating | `for k in d: del d[k]` → RuntimeError; `for x in lst: lst.remove(x)` skips elements | iterate over `list(d)`, or build a new list |
| Division | `/` for an int result | `//` (and remember it floors) |
| Rounding | `round(2.5) == 3`? (it's 2) | `math.floor(x + 0.5)` for half-up on positive x |
| Recursion depth | recursive DFS on 10⁵ nodes | `sys.setrecursionlimit` + an iterative fallback |
| `sort()` result | `a = a.sort()` → `None` | `a.sort()` or `a = sorted(a)` |
| Unhashable key | `seen.add([r, c])` | `seen.add((r, c))` |
| Generator reuse | iterating a `map`/`zip`/generator twice (the second pass is empty) | `list(...)` once |
| Shadowing builtins | `list = [...]`, `sum = 0`, `max = ...`, `id`, `input` | use different names |
| `in` on a list in a loop | O(n) each time → O(n²) | convert to a set first |
| `sorted(dict)` | returns sorted **keys** | `sorted(d.items())` for pairs |
| Integer identity | `x is 1000` | `x == 1000` |

### 14.3 Performance rules of thumb (CPython)

- Budget about 10⁷ simple operations per second. An O(n log n) solution with n = 10⁵ is fine,
  O(n²) with n = 10⁴ is borderline, and O(n²) with n = 10⁵ is too slow.
- Built-ins (`sum`, `sorted`, `min`, `max`, `str.join`, `Counter`, slicing, `in` on a set) run in C
  and are 10–100x faster than an equivalent Python loop.
- Local variable access is faster than global access. Wrapping your solution in a function speeds
  it up.
- Avoid creating tuples or objects in the innermost loop of a hot DP. Flatten 2D tables to 1D lists
  when it matters.
- Interviewers judge Big-O, not constant factors. Mention the constant factors only if asked.

**Compared to C++ / Java (equality and null):** In Java, `Integer a = 128, b = 128; a == b` is
**false**, because only -128..127 are cached and `==` compares references. Always use `.equals()`
or unbox the values. Unboxing a missing `map.get(k)` into an `int` throws a NullPointerException.
In Python, `==` is value equality and `is` is identity. Python also caches small ints (-5..256),
which hides `is` bugs, so `is` is only correct for `None`, `True`/`False`, and sentinels. C++ `==` on
`std::string` and `std::vector` compares contents, but on `char*` it compares pointers.
