# Cross-Language Comparison: C++17 vs Java 17 vs Python 3.10+

Each entry shows the same operation in all three languages, followed by a **Traps** line describing
where the semantics differ. Python is the primary language of this folder. The C++ and Java columns
are there so you can read the solutions in the sibling folders and avoid carrying over habits that
cause bugs.

Assumed imports:
C++: `<vector> <algorithm> <numeric> <queue> <set> <map> <unordered_map> <string> <climits> <functional> <random>`.
Java: `java.util.*`.
Python: `bisect, heapq, collections, itertools, math, functools`.

Contents:
1. [lower_bound / upper_bound / floor / ceiling](#1-lower_bound--upper_bound--floor--ceiling)
2. [Hand-written binary search templates](#2-hand-written-binary-search-templates)
3. [Sorting and stability](#3-sorting-and-stability)
4. [Custom comparators](#4-custom-comparators)
5. [Min/max heaps, decrease-key, lazy deletion](#5-minmax-heaps)
6. [Ordered set and multiset](#6-ordered-set-and-multiset)
7. [Hash map default values](#7-hash-map-default-values)
8. [Pairs/tuples as hash keys](#8-pairstuples-as-hash-keys)
9. [Deque / stack / queue](#9-deque--stack--queue)
10. [String immutability and building](#10-string-immutability-and-building)
11. [Substring complexity](#11-substring-complexity)
12. [char ↔ int](#12-char--int)
13. [Integer division and modulo with negatives](#13-integer-division-and-modulo-with-negatives)
14. [Overflow](#14-overflow)
15. [Bit operations](#15-bit-operations)
16. [Infinity values](#16-infinity-values)
17. [2D array initialization](#17-2d-array-initialization)
18. [Swap / reverse / rotate](#18-swap--reverse--rotate)
19. [Prefix sums / accumulate](#19-prefix-sums--accumulate)
20. [Permutations and combinations](#20-permutations-and-combinations)
21. [gcd / lcm / pow-mod](#21-gcd--lcm--pow-mod)
22. [Random numbers](#22-random-numbers)
23. [Recursion depth limits](#23-recursion-depth-limits)
24. [Pass-by-value / reference semantics](#24-pass-by-value--reference-semantics)
25. [Equality: `==` vs `.equals` vs `is`](#25-equality)
26. [Iterator invalidation / concurrent modification](#26-iterator-invalidation--concurrent-modification)
27. [null / nullptr / None handling](#27-null--nullptr--none-handling)
28. [Min / max / sum of a collection](#28-min--max--sum-of-a-collection)
29. [Unique / dedupe](#29-unique--dedupe)
30. [Fill / iota / range](#30-fill--iota--range)
31. [Splitting and parsing strings](#31-splitting-and-parsing-strings)
32. [Memoization](#32-memoization)

---

## 1. lower_bound / upper_bound / floor / ceiling

Task: in sorted `a = [1, 2, 4, 4, 4, 7]`, find the first index with `a[i] >= 4` (answer 2) and the
first index with `a[i] > 4` (answer 5).

```cpp
// C++
vector<int> a{1, 2, 4, 4, 4, 7};
int lo = lower_bound(a.begin(), a.end(), 4) - a.begin();   // 2  (first >= 4)
int hi = upper_bound(a.begin(), a.end(), 4) - a.begin();   // 5  (first > 4)
int cnt = hi - lo;                                          // 3
// on a std::set, use the MEMBER function (O(log n)); std::lower_bound on set iterators is O(n)
set<int> s{1, 2, 4, 7};
auto it = s.lower_bound(3);              // ceiling: *it == 4, check it != s.end()
auto fl = s.upper_bound(3);              // floor = prev(fl) if fl != s.begin()
```

```java
// Java
int[] a = {1, 2, 4, 4, 4, 7};
int r = Arrays.binarySearch(a, 4);       // SOME index of 4 (2, 3 or 4; not guaranteed to be the first!)
int m = Arrays.binarySearch(a, 3);       // absent: returns -(insertionPoint) - 1 = -(2) - 1 = -3
int ins = m < 0 ? -m - 1 : m;            // insertion point = 2
TreeSet<Integer> ts = new TreeSet<>(List.of(1, 2, 4, 7));
Integer c = ts.ceiling(3);               // 4    (smallest >= 3), null if none
Integer f = ts.floor(3);                 // 2    (largest <= 3)
Integer h = ts.higher(4);                // 7    (smallest > 4)
Integer l = ts.lower(4);                 // 2    (largest < 4)
// For a real lower_bound on an array with duplicates, write the binary search yourself (§2).
```

```python
# Python
from bisect import bisect_left, bisect_right
a = [1, 2, 4, 4, 4, 7]
lo = bisect_left(a, 4)       # 2
hi = bisect_right(a, 4)      # 5
# floor/ceiling values (SortedList offers the same bisect methods):
i = bisect_left(a, 3);  ceiling = a[i] if i < len(a) else None      # 4
j = bisect_right(a, 3); floor = a[j - 1] if j > 0 else None         # 2
```

**Traps:**
- C++ returns an iterator. Dereferencing `end()` is UB, and so is `prev(begin())`.
- Java `binarySearch` returns **any** matching index when there are duplicates, so it is not a
  lower_bound. Its negative return value encodes the insertion point as `-(ip) - 1`. That encoding
  exists so that ip = 0 is distinguishable from a hit at index 0.
- Java TreeSet methods return a boxed `Integer`, or **null**. Writing `int c = ts.ceiling(x)` when
  the result is null throws a NullPointerException.
- Python `bisect_*` never fails: it returns an index in [0, n], and you must check bounds before
  indexing. With `key=` (3.10+), the search value must be a key, not an element.

---

## 2. Hand-written binary search templates

Use the same "first true" template in all three languages. The predicate is monotone: False…False True…True.

```cpp
// C++: smallest x in [lo, hi] with ok(x), or hi + 1 if none
long long firstTrue(long long lo, long long hi, function<bool(long long)> ok) {
    long long l = lo, r = hi + 1;            // half-open [l, r)
    while (l < r) {
        long long mid = l + (r - l) / 2;     // avoids overflow; (l+r)/2 can overflow int
        if (ok(mid)) r = mid; else l = mid + 1;
    }
    return l;
}
```

```java
// Java
static long firstTrue(long lo, long hi, java.util.function.LongPredicate ok) {
    long l = lo, r = hi + 1;
    while (l < r) {
        long mid = l + (r - l) / 2;          // or (l + r) >>> 1 for non-negative ints
        if (ok.test(mid)) r = mid; else l = mid + 1;
    }
    return l;
}
```

```python
# Python
def first_true(lo, hi, ok):
    l, r = lo, hi + 1
    while l < r:
        mid = (l + r) // 2                   # Python ints don't overflow; // floors, so negatives are fine
        if ok(mid): r = mid
        else: l = mid + 1
    return l
```

**Traps:**
- C++/Java `(l + r) / 2` overflows when `l + r > 2^31 - 1`. Use `l + (r - l) / 2`.
- C++/Java `/` truncates toward zero, so with **negative** bounds `(l + r) / 2` rounds up for
  negative sums, which can cause an infinite loop in "last true" templates. Python's `//` always
  floors.
- In a "last true" template (`l = mid` branch), use the upper mid `mid = l + (r - l + 1) / 2`, or
  the loop never terminates. The `while lo <= hi` / `hi = mid - 1` form in file 01 §5 avoids this.
- For searches over real numbers, run a fixed number of iterations (100) in all three languages.

---

## 3. Sorting and stability

```cpp
// C++
vector<int> v{3, 1, 2};
sort(v.begin(), v.end());                       // introsort, UNSTABLE, O(n log n) worst case
sort(v.begin(), v.end(), greater<int>());       // descending
stable_sort(recs.begin(), recs.end(), cmp);     // stable (merge sort), O(n log n), O(n) extra memory
nth_element(v.begin(), v.begin() + k, v.end()); // k-th element, average O(n)
partial_sort(v.begin(), v.begin() + k, v.end());// k smallest in sorted order, O(n log k)
```

```java
// Java
int[] a = {3, 1, 2};
Arrays.sort(a);                    // primitives: dual-pivot quicksort, O(n log n) average, O(n^2) worst case
                                   // (stability doesn't matter for primitives: equal ints are indistinguishable)
Integer[] b = {3, 1, 2};
Arrays.sort(b, Collections.reverseOrder()); // objects: TimSort, STABLE, O(n log n)
List<int[]> list = new ArrayList<>();
list.sort((x, y) -> Integer.compare(x[0], y[0]));  // TimSort, stable
Collections.sort(names);                    // TimSort, stable
```

```python
# Python
v = [3, 1, 2]
v.sort()                           # TimSort, STABLE, O(n log n) worst case, O(n) on sorted input
v.sort(reverse=True)               # still stable among equal keys
w = sorted(v, key=lambda x: (x % 2, x))   # returns a new list
import heapq
k_small = heapq.nsmallest(2, v)    # O(n log k)
```

**Traps:**
- C++ `std::sort` is **not stable**. When a problem says "keep the original order on ties", use
  `stable_sort` or add the index as a tie-breaker.
- Java `Arrays.sort(int[])` **cannot take a comparator**. To sort descending, box to `Integer[]`
  (slower), or sort ascending and reverse. The quicksort on primitives has an O(n²) worst case that
  anti-quicksort inputs can trigger. Online judges sometimes include such tests, and shuffling first
  or using `Integer[]` defends against them.
- Python `sort()` returns `None`. `sorted()` returns a list even when given a string or set.
- C++ `sort` on `vector<pair<..>>` and Python sorting tuples are both lexicographic. Java has no
  pair type; use `int[]` with a comparator, or a `record` that implements `Comparable`.

---

## 4. Custom comparators

Task: sort intervals by start ascending, then by end descending.

```cpp
// C++: the comparator must be a STRICT weak ordering (behave like <, never <=)
sort(iv.begin(), iv.end(), [](const vector<int>& x, const vector<int>& y) {
    if (x[0] != y[0]) return x[0] < y[0];
    return x[1] > y[1];
});
```

```java
// Java
iv.sort((x, y) -> x[0] != y[0] ? Integer.compare(x[0], y[0]) : Integer.compare(y[1], x[1]));
// or: Comparator.<int[]>comparingInt(x -> x[0]).thenComparing(x -> -x[1])  (the negation is fine here,
// but -x overflows for Integer.MIN_VALUE)
```

```python
# Python: key (preferred) or cmp_to_key
iv.sort(key=lambda x: (x[0], -x[1]))
from functools import cmp_to_key
def cmp(x, y):                      # negative: x first; positive: y first; 0: equal
    return (x[0] - y[0]) or (y[1] - x[1])
iv.sort(key=cmp_to_key(cmp))
```

**Traps:**
- C++: a comparator using `<=` (or one that is otherwise inconsistent) is **undefined behavior** in
  `std::sort` and can read out of bounds and crash.
- Java: `(a, b) -> a - b` **overflows** when `a` and `b` are far apart (for example
  `Integer.MIN_VALUE` and 1), which yields a wrong order or "Comparison method violates its general
  contract!". Always use `Integer.compare` / `Long.compare`.
- Python: `a - b` is safe because ints are unbounded. A comparator must return an int, not a bool.
  With `cmp_to_key`, returning `x < y` (a bool) gives wrong results. Negating the key only works for
  numbers. For strings in descending order, use two stable sorts or `cmp_to_key`.

---

## 5. Min/max heaps

```cpp
// C++
priority_queue<int> maxh;                                  // MAX-heap by default
priority_queue<int, vector<int>, greater<int>> minh;       // min-heap
using P = pair<long long, int>;
priority_queue<P, vector<P>, greater<P>> pq;               // Dijkstra: smallest distance on top
pq.push({0, src}); auto [d, u] = pq.top(); pq.pop();
// Custom comparator: returns true if a has LOWER priority than b (the opposite of what you'd expect!)
auto cmp = [](const P& a, const P& b) { return a.first > b.first; };   // gives a MIN-heap on first
priority_queue<P, vector<P>, decltype(cmp)> pq2(cmp);
```

```java
// Java
PriorityQueue<Integer> minh = new PriorityQueue<>();                     // MIN-heap by default
PriorityQueue<Integer> maxh = new PriorityQueue<>(Collections.reverseOrder());
PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
pq.offer(new long[]{0, src}); long[] top = pq.poll();   // poll() returns null when empty
pq.remove(obj);   // O(n) arbitrary removal (linear scan)
// Iterating a PriorityQueue does NOT visit elements in sorted order.
```

```python
# Python
import heapq
minh = []; heapq.heappush(minh, 3); smallest = heapq.heappop(minh)    # MIN-heap only
maxh = []; heapq.heappush(maxh, -3); largest = -heapq.heappop(maxh)   # negate for a max-heap
pq = [(0, src)]                                                       # tuples compare lexicographically
heapq.heapify(arr)                                                    # O(n)
```

**Decrease-key / delete:** none of the three supports decrease-key. The standard technique in all
three is **lazy deletion**: push a new `(newPriority, item)` entry, and when popping, skip entries
that are stale (`if d > dist[u]: continue`). For "remove an arbitrary element", keep a
`toDelete` counter keyed by value and discard matching entries when they reach the top (file 01 §6).
Alternatives: C++ `set<pair<..>>` as an updatable heap (erase + insert, O(log n)); Java `TreeSet`
with a unique tie-breaker; Python `SortedList`.

**Traps:**
- The defaults are **opposite**: C++ gives a max-heap, while Java and Python give min-heaps.
- A C++ custom comparator works inverted relative to `sort` (`greater` gives a min-heap).
- Python compares the next tuple field on ties, so add a counter if the payload isn't comparable.
  Java needs a comparator for non-`Comparable` types, or it throws `ClassCastException` on the
  first insert.
- `top()` / `pop()` on an empty C++ priority_queue is UB. Java `peek/poll` return null and
  `element/remove` throw. Python raises `IndexError`.

---

## 6. Ordered set and multiset

Task: maintain a multiset, insert 5, 1, 5, remove one 5, query the min, max, and the ceiling of 2.

```cpp
// C++
multiset<int> ms{5, 1, 5};
ms.erase(ms.find(5));          // removes ONE copy  (ms.erase(5) would remove ALL copies!)
int mn = *ms.begin(), mx = *ms.rbegin();
auto it = ms.lower_bound(2);   // ceiling -> 5; member function, O(log n)
// map<int,int> for counts; set<int> for distinct values
// k-th element: no std support (GCC __gnu_pbds::tree with find_by_order is non-standard)
```

```java
// Java: no built-in multiset, so use TreeMap<value, count>
TreeMap<Integer, Integer> tm = new TreeMap<>();
for (int x : new int[]{5, 1, 5}) tm.merge(x, 1, Integer::sum);
if (tm.merge(5, -1, Integer::sum) == 0) tm.remove(5);   // remove one copy
int mn = tm.firstKey(), mx = tm.lastKey();             // throws NoSuchElementException if empty
Integer ceil = tm.ceilingKey(2);                       // 5, or null
// TreeSet<Integer> for distinct values; to allow duplicates in a TreeSet, store (value, uniqueId)
// pairs, e.g. as a long or with a comparator that tie-breaks on the id.
```

```python
# Python
from sortedcontainers import SortedList
ms = SortedList([5, 1, 5])
ms.remove(5)                    # removes ONE copy
mn, mx = ms[0], ms[-1]
i = ms.bisect_left(2); ceil = ms[i] if i < len(ms) else None   # 5
kth = ms[1]                     # k-th smallest: O(log n), unavailable in C++ std and Java
# Without sortedcontainers: bisect.insort on a list (O(n) insert), heap + lazy deletion, or a Fenwick tree
```

**Traps:**
- C++ `multiset::erase(value)` erases **all** copies. Use `erase(find(v))`, and check
  `find(v) != end()` first.
- C++ `std::lower_bound(s.begin(), s.end(), x)` on a set is **O(n)** because set iterators are not
  random-access. Use `s.lower_bound(x)`.
- Java `TreeSet` silently drops duplicates. `first()` and `last()` throw on an empty set, while
  `pollFirst()` returns null.
- Python: there is no stdlib balanced BST. `SortedList` is third-party, so ask whether you may use
  it. `SortedDict` lookup is O(1) because it is backed by a hash, while insert is O(log n).

---

## 7. Hash map default values

Task: count occurrences, and read a missing key.

```cpp
// C++
unordered_map<string, int> cnt;
cnt[w]++;                      // operator[] INSERTS a value-initialized default (0) if missing
if (cnt.count(k)) { ... }      // check without inserting (contains() is C++20, not C++17)
auto it = cnt.find(k); if (it != cnt.end()) use(it->second);
```

```java
// Java
Map<String, Integer> cnt = new HashMap<>();
cnt.merge(w, 1, Integer::sum);                       // increment
cnt.put(w, cnt.getOrDefault(w, 0) + 1);              // also fine
cnt.computeIfAbsent(k, z -> new ArrayList<>()).add(v);  // multimap idiom (for a Map<K, List<V>>)
Integer v = cnt.get(k);         // null if missing; "int v = cnt.get(k)" throws a NullPointerException
```

```python
# Python
from collections import defaultdict, Counter
cnt = {}
cnt[w] = cnt.get(w, 0) + 1     # get never inserts
cnt.setdefault(k, []).append(v)
dd = defaultdict(int); dd[w] += 1      # reading dd[k] INSERTS k -> 0
c = Counter(words); c["missing"]       # returns 0 and does NOT insert
d = {}; d["missing"]                   # raises KeyError
```

**Traps:**
- C++ `m[k]` in a condition (`if (m[k] > 0)`) inserts `k`. That changes `size()` and invalidates
  iteration-based logic. It can also insert while you iterate, which is UB for `unordered_map`
  iterators if a rehash happens.
- Java auto-unboxing of a `null` from `get` throws a NullPointerException. `merge` with a function
  that returns `null` **removes** the entry.
- Python `defaultdict` reads insert (just like C++ `[]`). `Counter` reads don't insert. A plain
  dict raises KeyError.

---

## 8. Pairs/tuples as hash keys

```cpp
// C++: std::map<pair<int,int>,int> works; unordered_map needs a hash
struct PairHash { size_t operator()(const pair<int,int>& p) const {
    return hash<long long>()(((long long)p.first << 32) ^ (unsigned)p.second); } };
unordered_map<pair<int,int>, int, PairHash> m;
// or encode as a long long: key = (long long)r * COLS + c
```

```java
// Java
Map<Long, Integer> m = new HashMap<>();
long key = ((long) r << 32) | (c & 0xffffffffL);   // the mask keeps a negative c from smearing sign bits
record P(int r, int c) {}                           // Java 16+: equals/hashCode auto-generated
Map<P, Integer> m2 = new HashMap<>(); m2.put(new P(1, 2), 5);
Map<List<Integer>, Integer> m3 = new HashMap<>();   // List.of(r, c) works too (slower)
// int[] as a key does NOT work: arrays use identity equals/hashCode
```

```python
# Python
m = {}
m[(r, c)] = 5          # tuples are hashable when all their elements are
m[tuple(lst)] = 1      # lists aren't hashable; convert them
m[frozenset(s)] = 1
```

**Traps:**
- Java `int[]` / `char[]` keys silently use identity, so lookups always miss. Use
  `Arrays.toString`, `String.valueOf(charArr)`, `List`, or a `record`.
- C++ has no `std::hash<pair>`, so the code fails to compile. A careless XOR hash (`a ^ b`) causes
  many collisions on symmetric keys.
- Python tuples that contain lists aren't hashable (`TypeError`).

---

## 9. Deque / stack / queue

```cpp
// C++
stack<int> st; st.push(1); st.top(); st.pop();            // pop() returns void
queue<int> q;  q.push(1);  q.front(); q.pop();
deque<int> dq; dq.push_front(0); dq.push_back(1); dq.pop_front(); dq.back(); dq[1];  // O(1) random access
```

```java
// Java: ArrayDeque for all three (no nulls allowed)
Deque<Integer> st = new ArrayDeque<>(); st.push(1); st.peek(); st.pop();       // stack: head end
Deque<Integer> q  = new ArrayDeque<>(); q.offer(1); q.peek(); q.poll();        // queue: tail in, head out
Deque<Integer> dq = new ArrayDeque<>(); dq.offerFirst(0); dq.offerLast(1); dq.pollFirst(); dq.peekLast();
// Avoid java.util.Stack (synchronized, extends Vector) and LinkedList (slow, node allocations)
```

```python
# Python
st = []; st.append(1); st[-1]; st.pop()                   # list as a stack
from collections import deque
q = deque(); q.append(1); q[0]; q.popleft()
dq = deque(); dq.appendleft(0); dq.append(1); dq.popleft(); dq[-1]   # dq[i] is O(n) in the middle
```

**Traps:**
- C++ `pop()` returns `void`, so read `top()`/`front()` first. Popping an empty container is UB.
- Java `Deque.push` adds at the **head**, so iterating a stack-deque runs from top to bottom.
  `pop()`/`remove()` throw on empty, while `poll()`/`peek()` return null. `ArrayDeque` throws a
  NullPointerException on `add(null)`.
- Python `list.pop(0)` is O(n), so use deque. `deque` indexing in the middle is O(n), unlike C++
  `deque`, which has O(1) random access.

---

## 10. String immutability and building

```cpp
// C++: strings are mutable
string s; for (char c : chars) s += c;    // amortized O(1) per append
s.push_back('x'); s.pop_back(); s[0] = 'A';
string t = s + "x";                        // creates a new string, O(n)
// s = s + c in a loop is O(n^2); s += c is not
```

```java
// Java: String is immutable
StringBuilder sb = new StringBuilder();
for (char c : chars) sb.append(c);         // amortized O(1)
sb.setCharAt(0, 'A'); sb.reverse(); sb.deleteCharAt(sb.length() - 1);
String res = sb.toString();
// String s += c in a loop is O(n^2)
char[] arr = s.toCharArray(); arr[0] = 'A'; String back = new String(arr);
```

```python
# Python: str is immutable
parts = []
for c in chars: parts.append(c)
res = "".join(parts)                       # O(total length)
arr = list(s); arr[0] = "A"; back = "".join(arr)
# s += c in a loop is O(n^2) in the worst case (CPython sometimes optimizes it in place; don't rely on that)
```

**Traps:** Java `String ==` compares references (§25). Python `s[0] = 'A'` raises TypeError. In C++,
`s + 'a' + 'b'` is fine, but `"x" + 'a'` performs pointer arithmetic on a `const char*`, not string
concatenation.

---

## 11. Substring complexity

| | Call | Arguments | Cost |
|---|---|---|---|
| C++ | `s.substr(pos, len)` | start and **length** | O(len) copy; `string_view` (C++17) gives an O(1) view |
| Java | `s.substring(begin, end)` | start and **end (exclusive)** | O(end−begin) copy (since Java 7u6) |
| Python | `s[begin:end]` | start and end (exclusive) | O(end−begin) copy; `memoryview` works only on bytes |

```cpp
string s = "abcdef"; s.substr(2, 3);   // "cde"
```
```java
"abcdef".substring(2, 5);             // "cde"
```
```python
"abcdef"[2:5]                         # "cde"
```

**Traps:** writing C++ `substr(i, j)` as if `j` were an end index is a classic bug. Comparing
substrings inside a loop (`s.substr(i, k) == t`) costs O(k) per iteration, so a loop over all i
is O(nk). Use rolling hashes or KMP when that's too slow. In C++, `substr(pos)` with `pos > size()`
throws `out_of_range`. Java `substring` with bad indices throws. Python slices clamp silently.

---

## 12. char ↔ int

```cpp
// C++
char c = 'd'; int i = c - 'a';            // 3
char back = 'a' + i;                       // int -> char via implicit narrowing
int digit = '7' - '0';                     // 7
string s = to_string(42); int n = stoi("42"); long long L = stoll("9000000000");
bool lower = islower(c), dig = isdigit(c); char up = toupper(c);
```

```java
// Java
char c = 'd'; int i = c - 'a';            // 3: char arithmetic produces an int
char back = (char) ('a' + i);              // cast required
int digit = '7' - '0';  // or Character.getNumericValue('7')
String s = String.valueOf(42); int n = Integer.parseInt("42"); long L = Long.parseLong("9000000000");
Character.isLowerCase(c); Character.isDigit(c); Character.isLetterOrDigit(c); Character.toUpperCase(c);
```

```python
# Python
c = "d"; i = ord(c) - ord("a")             # 3
back = chr(ord("a") + i)
digit = int("7")                           # or ord("7") - ord("0")
s = str(42); n = int("42")
c.islower(); c.isdigit(); c.isalnum(); c.upper()
```

**Traps:** in Java, `"" + c1 + c2` concatenates strings, but `c1 + c2` adds the char codes as ints.
`sb.append(c - 'a')` appends a number, not a char. C++ `char` may be signed, so a non-ASCII byte
used as an index gives a negative index. Python has no char type: `"a" + 1` raises TypeError.

---

## 13. Integer division and modulo with negatives

| Expression | C++ | Java | Python |
|---|---|---|---|
| `7 / 2` | 3 | 3 | `7 / 2 == 3.5`, `7 // 2 == 3` |
| `-7 / 2` | **-3** (truncates) | **-3** | `-7 // 2 == **-4**` (floors) |
| `-7 % 3` | **-1** | **-1** | **2** |
| `7 % -3` | 1 | 1 | -2 |
| Floor mod | `((a % m) + m) % m` | `Math.floorMod(a, m)` | `a % m` |
| Floor div | write it yourself | `Math.floorDiv(a, b)` | `a // b` |
| Truncating div | `a / b` | `a / b` | `int(a / b)` (float, so wrong above 2⁵³), or `abs(a)//abs(b)` with a sign fix |

```cpp
int mod(int a, int m) { return ((a % m) + m) % m; }     // C++: non-negative modulo
```
```java
int r = Math.floorMod(-7, 3);   // 2
```
```python
r = -7 % 3                      # 2
```

**Traps:** hashing with negative numbers, circular-array indexing (`(i - 1) % n`), and "evaluate
Reverse Polish Notation" (which requires truncation toward zero, so in Python use
`int(a / b)` or the sign-fix version) are where this matters. `INT_MIN / -1` overflows: it is UB in
C++, and in Java it returns `INT_MIN`.

---

## 14. Overflow

```cpp
// C++
int a = 1e9, b = 1e9;
long long bad = a * b;                 // OVERFLOW (UB): the multiplication happens in int before widening
long long good = 1LL * a * b;          // correct
long long s = accumulate(v.begin(), v.end(), 0LL);   // the init type decides the accumulator type!
```

```java
// Java
int a = 1_000_000_000, b = 1_000_000_000;
long bad = a * b;                      // wraps silently: -1486618624
long good = (long) a * b;              // correct
int safe = Math.addExact(a, b);        // throws ArithmeticException on overflow
long total = Arrays.stream(arr).asLongStream().sum();   // IntStream.sum() returns an int, which can overflow
```

```python
# Python
a = b = 10**9
good = a * b                           # 10**18, exact; ints are unbounded
# Still take "% MOD" when the problem asks for it; a huge bigint makes every operation slow.
```

**Traps:** C++ signed overflow is **undefined behavior**. The compiler may assume it never happens
and optimize away your overflow checks. Java wraps silently. `abs(INT_MIN)` overflows in both C++
and Java (Java's `Math.abs(Integer.MIN_VALUE)` is negative). In Python, overflow only shows up
when you emulate fixed width (`& 0xFFFFFFFF`) or convert to a float (`float(10**400)` raises
OverflowError).

---

## 15. Bit operations

```cpp
// C++17 (GCC/Clang builtins; std::popcount and <bit> are C++20)
int pc = __builtin_popcount(x);        // __builtin_popcountll for 64-bit
int tz = __builtin_ctz(x);             // UB when x == 0
int lz = __builtin_clz(x);             // UB when x == 0
unsigned u = (unsigned)x >> 3;         // logical shift via cast
long long big = 1LL << 40;             // 1 << 40 is UB on a 32-bit int
bitset<64> bs(x); bs.count(); bs[3];
```

```java
// Java
int pc = Integer.bitCount(x);          // Long.bitCount for 64-bit
int tz = Integer.numberOfTrailingZeros(x);   // 32 if x == 0
int lz = Integer.numberOfLeadingZeros(x);
int logical = x >>> 3;                 // unsigned (zero-fill) shift
int arith = x >> 3;                    // sign-extending shift
long big = 1L << 40;                   // 1 << 40 == 256: the shift count is taken mod 32!
```

```python
# Python
pc = x.bit_count()                     # 3.10+; earlier: bin(x).count("1")
tz = (x & -x).bit_length() - 1         # x > 0
bl = x.bit_length()
logical = (x & 0xFFFFFFFF) >> 3        # emulate a 32-bit logical shift
big = 1 << 40                          # arbitrary precision
neg32 = x - (1 << 32) if x >= 1 << 31 else x   # reinterpret as signed 32-bit
```

**Traps:**
- Python negative numbers have infinite sign bits: `-1 & 0xFF == 255`, and `bin(-5) == '-0b101'`.
  Loops like `while x: x >>= 1` never terminate for negative x, because `-1 >> 1 == -1`. Mask first.
- Java `>>` on a negative int sign-extends. For unsigned semantics, use `>>>`.
- C++/Java precedence: `x & 1 == 0` parses as `x & (1 == 0)`. Python parses it as `(x & 1) == 0`.
  Always parenthesize.

---

## 16. Infinity values

| | C++ | Java | Python |
|---|---|---|---|
| int max | `INT_MAX` (`<climits>`), `numeric_limits<int>::max()` | `Integer.MAX_VALUE` | unbounded; `float('inf')` or `math.inf` |
| 64-bit max | `LLONG_MAX` | `Long.MAX_VALUE` | `sys.maxsize` (2⁶³−1) is the container size limit, not an int limit |
| Safe INF to add to | `1e9` or `0x3f3f3f3f` (so `INF + INF` still fits), `LLONG_MAX / 4` | `Integer.MAX_VALUE / 2`, `(long) 1e18` | `math.inf` (a float), or `10**18` to keep the type int |
| Float infinity | `numeric_limits<double>::infinity()` | `Double.POSITIVE_INFINITY` | `float('inf')` |

**Traps:** `INT_MAX + 1` is UB in C++ and wraps to `MIN_VALUE` in Java, which breaks
`dist[u] + w < dist[v]` relaxations. Python `inf` is a float, so `inf + 1 == inf`, `int(inf)` raises
OverflowError, and `inf - inf` is `nan`. C++ `memset` sets **bytes**, not ints, so only byte
patterns are useful: `0` gives 0, `-1` gives -1, and `0x3f` gives `0x3f3f3f3f`. `memset(dp, 1, ...)`
does not set each int to 1 (it sets each to `0x01010101`).

---

## 17. 2D array initialization

```cpp
// C++
vector<vector<int>> g(n, vector<int>(m, 0));           // n x m zeros
vector<vector<long long>> dp(n + 1, vector<long long>(m + 1, LLONG_MAX));
int arr[100][100] = {};                                // zero-initialized when written with = {}
```

```java
// Java
int[][] g = new int[n][m];                     // zero-filled
long[][] dp = new long[n + 1][m + 1];
for (long[] row : dp) Arrays.fill(row, Long.MAX_VALUE);   // Arrays.fill is 1D only
List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
```

```python
# Python
g = [[0] * m for _ in range(n)]
dp = [[float("inf")] * (m + 1) for _ in range(n + 1)]
adj = [[] for _ in range(n)]
# WRONG: [[0] * m] * n  (shares one row);  [[]] * n  (shares one list)
```

**Traps:** Python's `* n` on a list of lists creates aliases. Java's `Arrays.fill(dp, ...)` on a
2D array fails to compile with a primitive value (the element type is `long[]`). If you fill it with
a single row object, every row is the same array. C++ local arrays without an initializer contain
garbage.

---

## 18. Swap / reverse / rotate

```cpp
// C++
swap(a[i], a[j]);
reverse(a.begin(), a.end());
reverse(a.begin() + l, a.begin() + r + 1);      // subrange [l, r]
rotate(a.begin(), a.begin() + k, a.end());       // LEFT rotate: a[k] becomes the first element
```

```java
// Java
int t = a[i]; a[i] = a[j]; a[j] = t;              // int[]: no library swap
Collections.swap(list, i, j);
Collections.reverse(list);                        // no Arrays.reverse for int[]: two-pointer loop
Collections.rotate(list, k);                      // RIGHT rotate by k (negative k = left)
```

```python
# Python
a[i], a[j] = a[j], a[i]
a.reverse(); b = a[::-1]
a[l:r + 1] = a[l:r + 1][::-1]
a = a[k:] + a[:k]                                 # left rotate (O(n), new list)
from collections import deque
d = deque(a); d.rotate(k)                         # RIGHT rotate by k (negative k = left)
```

**Traps:** the directions differ. C++ `std::rotate` takes the new-first iterator and rotates **left**.
Java `Collections.rotate` and Python `deque.rotate` rotate **right** by a positive distance. The
in-place O(1)-space rotation interviewers ask for is the three-reversal trick: reverse all, reverse
the first k, reverse the rest (for a right rotation, with `k %= n`).

---

## 19. Prefix sums / accumulate

```cpp
// C++
vector<long long> p(n + 1, 0);
partial_sum(a.begin(), a.end(), p.begin() + 1);   // p[i+1] = a[0] + ... + a[i]; computed in a's element type
// safer: for (int i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
long long total = accumulate(a.begin(), a.end(), 0LL);
```

```java
// Java
long[] p = new long[n + 1];
for (int i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
Arrays.parallelPrefix(arr, Integer::sum);           // in place, same length, int overflow risk
long total = Arrays.stream(a).asLongStream().sum();
```

```python
# Python
from itertools import accumulate
p = list(accumulate(a, initial=0))   # length n+1, p[0] = 0 (initial= since 3.8)
total = sum(a)
run_max = list(accumulate(a, max))
```

**Traps:** C++ `accumulate(v.begin(), v.end(), 0)` with an `int` initial value accumulates in
`int` even when `v` holds `long long`, and it overflows. Use `0LL`. `partial_sum` uses the input's
element type for its running sum. Python's `accumulate` without `initial` has length n, which is an
off-by-one trap.

---

## 20. Permutations and combinations

```cpp
// C++
sort(v.begin(), v.end());                      // MUST start sorted to visit all permutations
do { use(v); } while (next_permutation(v.begin(), v.end()));   // skips duplicate permutations
```

```java
// Java: no library function; write next-permutation or backtracking (file 01 §14.1 / §8.3)
```

```python
# Python
from itertools import permutations, combinations, product, combinations_with_replacement
for p in permutations([1, 2, 3]): ...          # tuples, in lexicographic order IF the input is sorted
for c in combinations(range(5), 2): ...        # 10 pairs
for bits in product([0, 1], repeat=3): ...     # 8 vectors
len(set(permutations([1, 1, 2])))              # 3: permutations() repeats duplicates (positions differ)
```

**Traps:** C++ `next_permutation` returns false after the last permutation **and** leaves the
range sorted ascending. It handles duplicates (no repeated permutations). Python `permutations`
treats elements by **position**, so `[1, 1, 2]` yields 6 tuples, 3 of them duplicates. Counting
with `math.comb` / `math.perm` is fine, but generating n! items for n > 10 is too slow in any
language.

---

## 21. gcd / lcm / pow-mod

```cpp
// C++17 (<numeric>)
long long g = std::gcd(12LL, 18LL), l = std::lcm(4LL, 6LL);
long long power(long long b, long long e, long long m) {
    long long r = 1; b %= m;
    while (e) { if (e & 1) r = r * b % m; b = b * b % m; e >>= 1; }
    return r;
}
```

```java
// Java: no Math.gcd
static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
long lcm = a / gcd(a, b) * b;                     // divide first to avoid overflow
java.math.BigInteger.valueOf(2).modPow(java.math.BigInteger.valueOf(10), java.math.BigInteger.valueOf(1_000_000_007L));
```

```python
# Python
import math
math.gcd(12, 18); math.lcm(4, 6)                  # lcm and multi-arg gcd: 3.9+
pow(2, 10, 10**9 + 7)                             # built-in fast pow-mod
pow(3, -1, 10**9 + 7)                             # modular inverse (3.8+)
```

**Traps:** C++ `std::gcd` with mixed argument types (`int` and `long long`) works, but the result
type follows the common type. `a * b / gcd` overflows; compute `a / gcd * b`. Python's `math.gcd`
always returns a non-negative value, even for negative inputs.

---

## 22. Random numbers

```cpp
// C++
mt19937 rng(random_device{}());                    // or a fixed seed for reproducibility
uniform_int_distribution<int> dist(1, 6);          // INCLUSIVE [1, 6]
int roll = dist(rng);
shuffle(v.begin(), v.end(), rng);                  // random_shuffle was removed in C++17
// rand() % n is biased and low quality; avoid it
```

```java
// Java
Random r = new Random(42);
int x = r.nextInt(6);                              // [0, 6)  exclusive upper bound
int y = ThreadLocalRandom.current().nextInt(1, 7); // [1, 7)
Collections.shuffle(list, r);
```

```python
# Python
import random
random.seed(42)
random.randint(1, 6)       # INCLUSIVE [1, 6]
random.randrange(6)        # [0, 6)
random.random()            # [0.0, 1.0)
random.shuffle(lst); random.choice(lst); random.sample(population, k)
```

**Traps:** inclusive vs exclusive bounds differ: C++ `uniform_int_distribution` and Python `randint`
are inclusive, while Java `nextInt` and Python `randrange` are exclusive. "Insert Delete GetRandom
O(1)" in all three: an array plus a value→index map, and on delete, swap with the last element and
pop.

---

## 23. Recursion depth limits

| | Default | Fix |
|---|---|---|
| C++ | OS thread stack (Linux main thread usually 8 MB; on macOS the main thread is 8 MB and secondary threads 512 KB). Roughly 10⁵–10⁶ small frames | iterative rewrite; `ulimit -s` locally |
| Java | thread stack ~512 KB–1 MB (`-Xss`). StackOverflowError around 10⁴–10⁵ frames | `new Thread(null, task, "main", 1 << 27).start()`; iterative rewrite |
| Python | `sys.getrecursionlimit() == 1000` | `sys.setrecursionlimit(10**6)` plus `threading.stack_size(1 << 27)`, or an iterative rewrite |

**Traps:** a DFS on a linked-list-shaped tree (n = 10⁵) or flood fill on a 1000×1000 grid exceeds
the default limit in all three languages. In Python, raising the limit without a bigger thread stack
can **segfault** instead of raising RecursionError. Iterative DFS with an explicit stack is
the portable answer.

---

## 24. Pass-by-value / reference semantics

```cpp
// C++
void f(vector<int> v);          // COPIES the whole vector: O(n) per call, and changes don't propagate
void g(vector<int>& v);         // reference: changes propagate
void h(const vector<int>& v);   // read-only reference, no copy
auto row = grid[0];             // copy; auto& row = grid[0] is a reference
for (auto x : vv) ...           // copies each element; use const auto& for large elements
```

```java
// Java: everything is pass-by-value, and object variables hold references
void f(int[] a) { a[0] = 1; }       // the caller sees this change
void g(int[] a) { a = new int[5]; } // the caller does NOT see this rebinding
void h(Integer x) { x++; }          // boxed values are immutable, so no effect on the caller
```

```python
# Python: "call by sharing" (pass the object reference by value)
def f(a): a[0] = 1        # the caller sees it
def g(a): a = [0] * 5     # local rebind, the caller does not see it
def h(x): x += 1          # ints are immutable, no effect
```

**Traps:** forgetting `&` in a recursive C++ helper (`void dfs(vector<vector<int>> grid, ...)`)
copies the grid on every call and turns O(nm) into O((nm)²). In Python and Java, appending `path`
itself to the results stores a reference that later mutations change. Copy it
(`new ArrayList<>(path)` / `path[:]`).

---

## 25. Equality

```cpp
// C++
string a = "hi", b = "hi"; a == b;        // true: compares contents
vector<int> x{1}, y{1}; x == y;           // true: element-wise
const char* p = "hi"; p == q;             // compares POINTERS
```

```java
// Java
Integer a = 127, b = 127; a == b;         // true: cached in -128..127
Integer c = 128, d = 128; c == d;         // FALSE: different objects
c.equals(d);                              // true
map.get(k1) == map.get(k2);               // the Integer-cache bug in disguise; use .equals or intValue()
String s = new String("hi"); s == "hi";   // false; s.equals("hi") is true
Arrays.equals(arr1, arr2);                // arr1.equals(arr2) is identity
```

```python
# Python
a == b       # value equality, deep for lists/dicts/tuples
a is b       # identity: use only with None, True/False, sentinels
x = 1000; y = 1000; x is y    # implementation-dependent! (small ints -5..256 are cached)
[1, 2] == [1, 2]              # True
```

**Traps:** Java's Integer cache is the most famous interview bug: comparing two `Map<.., Integer>`
values with `==` passes small tests and fails on large ones. Python's `is` has the same
small-int caching illusion. The fix is the same: compare values (`.equals`, `==`).

---

## 26. Iterator invalidation / concurrent modification

```cpp
// C++
for (auto it = m.begin(); it != m.end(); ) {
    if (bad(it->first)) it = m.erase(it);   // erase returns the next iterator (map/set/unordered_map/vector)
    else ++it;
}
// vector::push_back can reallocate, which invalidates ALL iterators, pointers and references into the vector
v.erase(remove_if(v.begin(), v.end(), pred), v.end());   // erase-remove idiom
```

```java
// Java
for (Integer k : map.keySet()) map.remove(k);   // ConcurrentModificationException
map.keySet().removeIf(k -> bad(k));              // OK
Iterator<Integer> it = list.iterator();
while (it.hasNext()) if (bad(it.next())) it.remove();   // OK
```

```python
# Python
for k in d: del d[k]                      # RuntimeError: dictionary changed size during iteration
for k in list(d):                         # iterate over a snapshot
    if bad(k): del d[k]
lst = [x for x in lst if not bad(x)]      # rebuild; lst.remove inside a for loop SKIPS elements
```

**Traps:** C++ fails silently (UB) where Java throws and Python raises (for dict/set) or silently
skips elements (for a list). In C++, holding `auto& ref = v[0]` and then calling `push_back` leaves
a dangling reference.

---

## 27. null / nullptr / None handling

```cpp
// C++
TreeNode* node = nullptr;
if (!node) return 0;
// map.find returns end(), not null; optional<T> (C++17) for "maybe" values
```

```java
// Java
if (node == null) return 0;
Integer v = map.get(k); if (v == null) ...;     // or getOrDefault
Objects.equals(a, b);                           // null-safe equals
```

```python
# Python
if node is None: return 0        # prefer 'is None' over 'not node' when 0/""/[] are valid values
v = d.get(k)                     # None if missing
best = None
best = x if best is None or x < best else best
```

**Traps:** Python `if not node.val:` is also true when the value is 0. Comparing with None in a sort
raises `TypeError: '<' not supported between 'NoneType' and 'int'`. Java containers (`ArrayDeque`,
`TreeMap` keys) reject null. C++ dereferencing nullptr is UB (usually a segfault).

---

## 28. Min / max / sum of a collection

```cpp
int mx = *max_element(v.begin(), v.end());              // UB on an empty range
auto [mn_it, mx_it] = minmax_element(v.begin(), v.end());
int m3 = max({a, b, c});                                 // initializer list
long long s = accumulate(v.begin(), v.end(), 0LL);
```
```java
int mx = Arrays.stream(a).max().getAsInt();             // NoSuchElementException if empty
int m3 = Math.max(a, Math.max(b, c));
int maxInList = Collections.max(list);
```
```python
mx = max(v); mx = max(v, default=0); m3 = max(a, b, c)
best = max(items, key=lambda t: t[1])
s = sum(v)
```

**Traps:** C++ `max(a, b)` requires both arguments to have the same type (`max(1, 2LL)` doesn't
compile). Python `max([])` raises ValueError unless you pass `default=`.

---

## 29. Unique / dedupe

```cpp
sort(v.begin(), v.end());
v.erase(unique(v.begin(), v.end()), v.end());           // unique only removes ADJACENT duplicates
```
```java
int[] u = Arrays.stream(a).distinct().sorted().toArray();
List<Integer> dedup = new ArrayList<>(new LinkedHashSet<>(list));   // keeps first-seen order
```
```python
u = sorted(set(v))
keep_order = list(dict.fromkeys(v))
```

**Traps:** C++ `unique` without sorting first leaves non-adjacent duplicates. It also doesn't shrink
the container: you must `erase` the tail it returns.

---

## 30. Fill / iota / range

```cpp
vector<int> p(n); iota(p.begin(), p.end(), 0);   // 0..n-1 (DSU parents)
fill(v.begin(), v.end(), -1);
memset(dp, -1, sizeof dp);                         // byte-wise: only 0 and -1 behave as you expect for ints
```
```java
int[] p = new int[n]; for (int i = 0; i < n; i++) p[i] = i;   // or IntStream.range(0, n).toArray()
Arrays.fill(dp, -1);
```
```python
p = list(range(n))
dp = [-1] * n
```

---

## 31. Splitting and parsing strings

```cpp
stringstream ss("a b  c"); string w; vector<string> out;
while (ss >> w) out.push_back(w);                  // splits on whitespace
// split on ',': while (getline(ss2, w, ',')) ...
```
```java
String[] parts = "a b  c".trim().split("\\s+");    // a regex; "a,b,,".split(",") DROPS trailing empty strings
String[] keep = "a,b,,".split(",", -1);             // a limit of -1 keeps the trailing empties
```
```python
"a b  c".split()           # ['a', 'b', 'c']
"a,b,,".split(",")         # ['a', 'b', '', '']  keeps the empties
```

**Traps:** Java's `split` takes a **regex**, so `split(".")` returns an empty array. Use
`split("\\.")`. Java drops trailing empty strings by default. Python's `split()` with no argument
and `split(" ")` behave differently on repeated spaces.

---

## 32. Memoization

```cpp
vector<vector<long long>> memo(n, vector<long long>(m, -1));
function<long long(int,int)> go = [&](int i, int j) -> long long {
    if (i == n - 1 || j == m - 1) return 1;
    long long& r = memo[i][j];
    if (r != -1) return r;
    return r = go(i + 1, j) + go(i, j + 1);
};
```
```java
long[][] memo = new long[n][m];
for (long[] row : memo) Arrays.fill(row, -1);
long go(int i, int j) { if (i == n - 1 || j == m - 1) return 1;
    if (memo[i][j] != -1) return memo[i][j];
    return memo[i][j] = go(i + 1, j) + go(i, j + 1); }
```
```python
from functools import cache
@cache
def go(i, j):
    if i == n - 1 or j == m - 1: return 1
    return go(i + 1, j) + go(i, j + 1)
```

**Traps:** `-1` as the "not computed" sentinel fails when -1 is a valid answer (use a separate
`visited` array, or `LLONG_MIN`). `std::function` adds call overhead; a lambda that takes itself as
an `auto&` parameter is faster. Python's `@cache` keys are the arguments, so they must be hashable,
and a cache at module level persists between test cases (call `go.cache_clear()`).
