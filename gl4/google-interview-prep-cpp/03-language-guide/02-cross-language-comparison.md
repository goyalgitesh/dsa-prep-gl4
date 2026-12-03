# 02 - Cross-Language Comparison: C++17 vs Java 17 vs Python 3.10+

Operation by operation. Each entry shows the same thing in all three languages, followed by a
**Traps** line describing where the semantics differ. C++ is the primary language; the Java and
Python snippets are there so you can switch languages or answer "how would you do this in X?".

Snippets are fragments: C++ assumes the usual headers and `using namespace std;`, Java assumes
`import java.util.*;` inside a method, Python assumes the named imports.

## Contents

1. [lower_bound / upper_bound](#1-lower_bound--upper_bound)
2. [Hand-written binary search templates](#2-hand-written-binary-search-templates)
3. [Sorting and stability](#3-sorting-and-stability)
4. [Custom comparators](#4-custom-comparators)
5. [Min / max heaps, decrease-key, lazy deletion](#5-min--max-heaps)
6. [Ordered set and multiset](#6-ordered-set-and-multiset)
7. [Hash map default values](#7-hash-map-default-values)
8. [Pairs / tuples as hash keys](#8-pairs--tuples-as-hash-keys)
9. [Deque, stack, queue](#9-deque-stack-queue)
10. [String immutability and building](#10-string-immutability-and-building)
11. [Substring complexity](#11-substring-complexity)
12. [char and int](#12-char-and-int)
13. [Integer division and modulo with negatives](#13-integer-division-and-modulo-with-negatives)
14. [Overflow](#14-overflow)
15. [Bit operations](#15-bit-operations)
16. [Infinity values](#16-infinity-values)
17. [2D array initialization](#17-2d-array-initialization)
18. [swap / reverse / rotate](#18-swap--reverse--rotate)
19. [Prefix sums](#19-prefix-sums)
20. [Permutations and combinations](#20-permutations-and-combinations)
21. [gcd / lcm](#21-gcd--lcm)
22. [Random](#22-random)
23. [Recursion depth limits](#23-recursion-depth-limits)
24. [Pass-by-value / reference semantics](#24-pass-by-value--reference-semantics)
25. [Equality](#25-equality)
26. [Iterator invalidation / concurrent modification](#26-iterator-invalidation--concurrent-modification)
27. [null / None / nullptr](#27-null--none--nullptr)
28. [Min/max, abs, sum, counting](#28-minmax-abs-sum-counting)
29. [Quick summary table](#29-quick-summary-table)

---

## 1. lower_bound / upper_bound

Goal: on sorted `a = [1, 3, 3, 3, 7]`, find the first index with `a[i] >= 3` (1) and the first with `a[i] > 3` (4).

```cpp
vector<int> a = {1, 3, 3, 3, 7};
int lo = lower_bound(a.begin(), a.end(), 3) - a.begin();   // 1
int hi = upper_bound(a.begin(), a.end(), 3) - a.begin();   // 4
int absent = lower_bound(a.begin(), a.end(), 5) - a.begin(); // 4 (insertion point)
set<int> s = {1, 3, 7};
auto it = s.lower_bound(4);             // -> 7; s.end() if none
```

```java
int[] a = {1, 3, 3, 3, 7};
int r = Arrays.binarySearch(a, 3);      // SOME index holding 3 (1, 2 or 3 - unspecified which)
int m = Arrays.binarySearch(a, 5);      // -(4) - 1 = -5   -> insertion point = -m - 1 = 4
TreeSet<Integer> s = new TreeSet<>(List.of(1, 3, 7));
Integer c = s.ceiling(4);               // 7   (>= x), null if none
Integer h = s.higher(3);                // 7   (>  x)
Integer f = s.floor(4);                 // 3   (<= x)
Integer l = s.lower(3);                 // 1   (<  x)
// true lower_bound on an array: write it (section 2)
```

```python
from bisect import bisect_left, bisect_right, insort
a = [1, 3, 3, 3, 7]
lo = bisect_left(a, 3)                  # 1
hi = bisect_right(a, 3)                 # 4
pairs = [(1, 'a'), (4, 'b'), (9, 'c')]
i = bisect_left(pairs, 4, key=lambda p: p[0])   # 1  (key= is Python 3.10+)
insort(a, 5)                            # keeps a sorted, O(n)
```

**Traps:** C++ returns an iterator (subtract `begin()` for an index; check `!= end()` before dereferencing).
Java `Arrays.binarySearch` returns an arbitrary match among duplicates and encodes "absent" as `-(insertionPoint) - 1`
(always negative, so `-1` means "insert at 0", not "not found at -1"); the array must be sorted or the result is
undefined. Java `TreeSet` methods return boxed `Integer` / `null` - assigning `null` to `int` throws NPE. Python
`bisect` returns indices directly; `key=` exists only from 3.10 and is applied to the list elements, not to `x`.
On C++ `set`, use the member `s.lower_bound`; `std::lower_bound` on set iterators is O(n).

---

## 2. Hand-written binary search templates

Same template in all three: smallest `x` in `[lo, hi]` with `ok(x)` true (monotone false...true), or `hi + 1`.

```cpp
long long firstTrue(long long lo, long long hi, const function<bool(long long)>& ok) {
    long long ans = hi + 1;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
    }
    return ans;
}
// lower_bound on an array: firstTrue(0, n - 1, [&](long long i) { return a[i] >= x; })
```

```java
static long firstTrue(long lo, long hi, java.util.function.LongPredicate ok) {
    long ans = hi + 1;
    while (lo <= hi) {
        long mid = lo + (hi - lo) / 2;          // or (lo + hi) >>> 1 for non-negative ints
        if (ok.test(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
    }
    return ans;
}
```

```python
def first_true(lo, hi, ok):
    ans = hi + 1
    while lo <= hi:
        mid = (lo + hi) // 2                    # no overflow in Python
        if ok(mid):
            ans, hi = mid, mid - 1
        else:
            lo = mid + 1
    return ans
```

Half-open variant (`lo` always false side, `hi` always true side) used in `step05`: `while (hi - lo > 1)`.

**Traps:** `(lo + hi) / 2` overflows in C++ (UB) and Java (wraps negative) when both are near 2^31; Python is safe.
With negative ranges, C++/Java `/ 2` truncates toward zero while Python `// 2` floors - for `lo + (hi - lo) / 2` this is
harmless because `hi - lo >= 0`. On doubles, iterate a fixed number of times (e.g. 100) instead of `lo <= hi`.

---

## 3. Sorting and stability

```cpp
vector<int> v = {3, 1, 2};
sort(v.begin(), v.end());                       // introsort, O(n log n) worst, NOT stable
stable_sort(v.begin(), v.end());                // merge sort, stable
sort(v.begin(), v.end(), greater<int>());       // descending
```

```java
int[] a = {3, 1, 2};
Arrays.sort(a);                                 // primitives: dual-pivot quicksort (stability is meaningless for primitives)
Integer[] b = {3, 1, 2};
Arrays.sort(b, Collections.reverseOrder());     // objects: TimSort, stable
List<Integer> list = new ArrayList<>(List.of(3, 1, 2));
Collections.sort(list);                         // TimSort, stable; same as list.sort(null)
```

```python
v = [3, 1, 2]
v.sort()                                        # in place, TimSort, stable, returns None
w = sorted(v, reverse=True)                     # new list; reverse=True is still stable
```

**Traps:** Only C++ `std::sort` is unstable - if ties must keep input order (e.g. "sort by frequency, ties by first
appearance"), use `stable_sort` or add the index as a tie-breaker. Java can't sort `int[]` descending or with a
comparator directly (box to `Integer[]`, or sort ascending and reverse). Java primitive quicksort is O(n^2) worst
case in theory but hard to trigger; object TimSort is O(n log n). Python `v = v.sort()` sets `v` to `None`.

---

## 4. Custom comparators

Sort intervals by start ascending, then end descending.

```cpp
vector<array<int,2>> iv = {{1, 4}, {1, 6}, {0, 2}};
sort(iv.begin(), iv.end(), [](const array<int,2>& a, const array<int,2>& b) {
    if (a[0] != b[0]) return a[0] < b[0];
    return a[1] > b[1];
});
// comparator must be a strict weak ordering: never <=
```

```java
int[][] iv = {{1, 4}, {1, 6}, {0, 2}};
Arrays.sort(iv, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(b[1], a[1]));
// or
Arrays.sort(iv, Comparator.<int[]>comparingInt(x -> x[0]).thenComparing((x, y) -> Integer.compare(y[1], x[1])));
// WRONG for large values: (a, b) -> a[0] - b[0]    (overflows when the difference exceeds 2^31-1)
```

```python
from functools import cmp_to_key
iv = [[1, 4], [1, 6], [0, 2]]
iv.sort(key=lambda x: (x[0], -x[1]))            # preferred
def cmp(a, b):                                  # when no key works, e.g. "largest number" concatenation
    return -1 if a + b > b + a else (1 if a + b < b + a else 0)
nums = sorted(["3", "30", "34"], key=cmp_to_key(cmp))   # ['34', '3', '30']
```

**Traps:** C++ comparators return `bool` ("a before b"); Java and Python `cmp` return negative/zero/positive.
A C++ comparator that is not a strict weak ordering (`<=`, or inconsistent) is UB and can crash `std::sort`;
Java may throw `IllegalArgumentException: Comparison method violates its general contract!`; Python just
gives a wrong order. Java `a - b` overflow: `Integer.MIN_VALUE - 1` is positive. Python `key` negation trick only
works for numbers; for strings descending use `cmp_to_key` or two stable sorts (secondary key first).

---

## 5. Min / max heaps

```cpp
priority_queue<int> maxh;                                   // MAX-heap by default
priority_queue<int, vector<int>, greater<int>> minh;        // min-heap
maxh.push(5); int top = maxh.top(); maxh.pop();             // pop() returns void
auto cmp = [](const pair<int,int>& a, const pair<int,int>& b) { return a.second > b.second; };
priority_queue<pair<int,int>, vector<pair<int,int>>, decltype(cmp)> pq(cmp);   // min by .second
```

```java
PriorityQueue<Integer> minh = new PriorityQueue<>();                         // MIN-heap by default
PriorityQueue<Integer> maxh = new PriorityQueue<>(Collections.reverseOrder());
minh.offer(5); int top = minh.peek(); int x = minh.poll();                   // poll returns it (null if empty)
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));
```

```python
import heapq
h = []                                           # MIN-heap over a plain list
heapq.heappush(h, 5); top = h[0]; x = heapq.heappop(h)
heapq.heappush(h, -5)                            # max-heap: push negatives, negate on pop
arr = [4, 1, 7]; heapq.heapify(arr)              # O(n)
heapq.heappush(h, (2, 0, "task"))                # (priority, tiebreak counter, payload)
```

Decrease-key / delete: none of the three has an O(log n) decrease-key in the standard library. Use **lazy deletion**:

```cpp
// push the new (better) entry; on pop, skip entries that are stale
auto [d, u] = pq.top(); pq.pop();
if (d > dist[u]) continue;
```

```java
int[] cur = pq.poll();
if (cur[0] > dist[cur[1]]) continue;            // stale
// pq.remove(obj) exists but is O(n)
```

```python
d, u = heapq.heappop(pq)
if d > dist[u]:
    continue
```

For deletions of arbitrary elements (sliding window median), keep a "to delete" counter map and pop while the top is
marked, or use an ordered multiset (C++ `multiset`, Java `TreeMap` counts, Python `SortedList`).

**Traps:** Defaults are opposite: C++ is max-first, Java and Python are min-first. The C++ comparator reads
backwards (`a > b` gives a min-heap) while Java's comparator reads forwards (`compare(a, b)` ascending gives a min-heap).
Python heaps compare whole tuples; equal priorities fall through to the next field and raise `TypeError` for
non-comparable payloads (add a counter). Java `PriorityQueue` iteration order is **not** sorted. `top()` on an empty
C++ heap is UB; Java `peek()` returns `null`; Python `h[0]` raises `IndexError`.

---

## 6. Ordered set and multiset

```cpp
multiset<int> ms = {5, 1, 5};
ms.insert(3);
ms.erase(ms.find(5));                   // remove ONE 5   (ms.erase(5) removes ALL)
int mn = *ms.begin(), mx = *ms.rbegin();
auto it = ms.lower_bound(4);            // first >= 4
map<int, int> cnt; cnt[5]++;            // or counts in a map
```

```java
TreeMap<Integer, Integer> ms = new TreeMap<>();        // no multiset: value -> count
ms.merge(5, 1, Integer::sum); ms.merge(1, 1, Integer::sum); ms.merge(5, 1, Integer::sum);
if (ms.merge(5, -1, Integer::sum) == 0) ms.remove(5);  // remove one copy
int mn = ms.firstKey(), mx = ms.lastKey();             // NoSuchElementException if empty
Integer ge = ms.ceilingKey(4);                         // null if none
TreeSet<Integer> set = new TreeSet<>();                // ignores duplicates
```

```python
from sortedcontainers import SortedList   # third-party; available on LeetCode, not in the stdlib
sl = SortedList([5, 1, 5])
sl.add(3)
sl.remove(5)                              # removes ONE 5 (ValueError if absent); discard() doesn't raise
mn, mx = sl[0], sl[-1]
i = sl.bisect_left(4); kth = sl[1]        # O(log n) k-th element
# stdlib-only fallback: sorted list + bisect.insort (O(n) insert) or heap + lazy deletion
```

**Traps:** Only C++ has a real multiset in the standard library, and `erase(value)` removing all copies is the classic
bug. Java `TreeSet` silently drops duplicates - wrap values as `(value, uniqueId)` pairs or use counts. C++ has no
O(log n) k-th element (`next(begin, k)` is O(k)); `SortedList` does have one; GCC's `pb_ds` tree has
`find_by_order`/`order_of_key` but not on clang/libc++. Java `TreeMap.firstKey()` on an empty map throws, while
`firstEntry()` returns `null`.

---

## 7. Hash map default values

Count frequencies, then read a key that may be missing.

```cpp
unordered_map<string, int> cnt;
for (auto& w : words) cnt[w]++;          // operator[] value-initializes to 0
int a = cnt.count("x") ? cnt["x"] : 0;   // read without inserting... (count then [] is 2 lookups)
auto it = cnt.find("x");
int b = it == cnt.end() ? 0 : it->second;   // single lookup, no insertion
// cnt["x"] alone inserts "x" -> 0 and changes cnt.size()
```

```java
Map<String, Integer> cnt = new HashMap<>();
for (String w : words) cnt.merge(w, 1, Integer::sum);       // or cnt.put(w, cnt.getOrDefault(w, 0) + 1)
int a = cnt.getOrDefault("x", 0);                           // never inserts
Map<Integer, List<Integer>> g = new HashMap<>();
g.computeIfAbsent(1, k -> new ArrayList<>()).add(2);        // multimap idiom
// int bad = cnt.get("x");  -> NullPointerException when missing (auto-unboxing null)
```

```python
from collections import defaultdict, Counter
cnt = Counter(words)                     # cnt["x"] returns 0 for missing and does NOT insert
d = defaultdict(int)
d["x"]                                   # INSERTS "x": 0 (like C++ operator[])
plain = {}
a = plain.get("x", 0)                    # never inserts; plain["x"] raises KeyError
plain.setdefault(1, []).append(2)        # multimap idiom
```

**Traps:** "Reading" inserts in C++ `operator[]` and Python `defaultdict`, but **not** in Python `Counter`
(missing key returns 0 without inserting) or Java `getOrDefault`. Inserting changes `size()`/`len()` and can
invalidate iterators (C++) or raise "dictionary changed size during iteration" (Python). Java `get` returns `null`, not 0.

---

## 8. Pairs / tuples as hash keys

```cpp
// unordered_set<pair<int,int>> does NOT compile: no std::hash<pair>
unordered_set<long long> seen;
seen.insert((long long)r << 32 | (unsigned)c);          // encode; or r * COLS + c
struct PH { size_t operator()(const pair<int,int>& p) const {
    return hash<long long>()(((long long)p.first << 32) ^ (unsigned)p.second); } };
unordered_set<pair<int,int>, PH> seen2;
set<pair<int,int>> seen3;                               // ordered: works out of the box, O(log n)
```

```java
Set<Long> seen = new HashSet<>();
seen.add((long) r << 32 | (c & 0xffffffffL));
record P(int r, int c) {}                               // Java 16+: equals/hashCode generated
Set<P> seen2 = new HashSet<>(); seen2.add(new P(1, 2));
Set<List<Integer>> seen3 = new HashSet<>(); seen3.add(List.of(1, 2));
// Set<int[]> uses IDENTITY hashCode/equals: new int[]{1,2} is never "contained" again. Trap.
```

```python
seen = set()
seen.add((r, c))                        # tuples are hashable
# seen.add([r, c])  -> TypeError: unhashable type: 'list'
key = tuple(sorted(word))               # canonical key for anagrams
```

**Traps:** C++ needs either encoding, a custom hash, or an ordered container. Java arrays as keys silently use
identity - always wrong for value lookups (use `Arrays.toString`, `List`, `record`, or a `long`). Python lists and dicts
are unhashable; tuples, frozensets and strings are hashable. Encoding `r * C + c` requires `c < C` and non-negative values.

---

## 9. Deque, stack, queue

```cpp
stack<int> st; st.push(1); int t = st.top(); st.pop();
queue<int> q;  q.push(1);  int f = q.front(); q.pop();
deque<int> dq; dq.push_front(1); dq.push_back(2); dq.pop_front(); dq.pop_back();
vector<int> mono; mono.push_back(3); mono.back(); mono.pop_back();   // monotonic stack
```

```java
Deque<Integer> st = new ArrayDeque<>(); st.push(1); int t = st.peek(); st.pop();   // head = top
Queue<Integer> q = new ArrayDeque<>();  q.offer(1); int f = q.peek(); q.poll();
Deque<Integer> dq = new ArrayDeque<>(); dq.offerFirst(1); dq.offerLast(2); dq.pollFirst(); dq.pollLast();
```

```python
from collections import deque
st = [];  st.append(1); t = st[-1]; st.pop()
q = deque(); q.append(1); f = q[0]; q.popleft()
dq = deque(); dq.appendleft(1); dq.append(2); dq.popleft(); dq.pop()
```

**Traps:** C++ `pop()` returns `void` and is UB when empty; Java `pop()`/`remove()` throw
`NoSuchElementException` while `poll()`/`peek()` return `null`; Python `pop()`/`popleft()` raise `IndexError`.
Java `ArrayDeque` used as a stack iterates from the top (head) down; `Stack<E>` (legacy) iterates bottom-up.
`ArrayDeque` forbids `null` elements. Python `list.pop(0)` / `insert(0, x)` are O(n) - use `deque`. Python `deque`
indexing in the middle is O(n). C++ `deque` supports O(1) random access.

---

## 10. String immutability and building

```cpp
string s;
for (int i = 0; i < n; i++) s += char('a' + i % 26);   // amortized O(1) each: O(n) total
s[0] = 'Z';                                            // strings are mutable
// s = s + 'x';  -> copies the whole string: O(n) each, O(n^2) total
```

```java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < n; i++) sb.append((char) ('a' + i % 26));
sb.setCharAt(0, 'Z');
String s = sb.toString();
// String t = ""; for (...) t += c;  -> O(n^2): each += creates a new String
```

```python
parts = []
for i in range(n):
    parts.append(chr(ord('a') + i % 26))
s = "".join(parts)                     # O(total length)
chars = list(s); chars[0] = 'Z'; s = "".join(chars)   # "mutate" via a list
# s += c in a loop: O(n^2) in general (CPython sometimes optimizes in place; don't rely on it)
```

**Traps:** Only C++ strings are mutable. Java `s.charAt(i) = 'x'` doesn't exist; Python `s[0] = 'x'` raises
`TypeError`. Java `+` on `char`s does integer addition: `'a' + 'b'` is `195`, `"" + 'a' + 'b'` is `"ab"`.
C++ `"a" + 'b'` is pointer arithmetic, not concatenation.

---

## 11. Substring complexity

```cpp
string t = s.substr(i, len);           // (start, LENGTH): O(len) copy
string_view sv(s); auto w = sv.substr(i, len);   // O(1) view (C++17), must not outlive s
bool eq = s.compare(i, len, other) == 0;         // compare in place, no copy
```

```java
String t = s.substring(i, j);          // (start, END exclusive): O(j - i) copy (since Java 7u6)
boolean eq = s.regionMatches(i, other, 0, len);  // compare in place
```

```python
t = s[i:j]                             # (start, END exclusive): O(j - i) copy
eq = s.startswith(other, i)            # compare in place
```

**Traps:** C++'s second argument is a length; Java and Python use an exclusive end index. All three copy, so generating
all O(n^2) substrings costs O(n^3) time. Out of range: C++ `substr(pos)` throws `out_of_range` if `pos > size()` but
clamps `len`; Java throws `StringIndexOutOfBoundsException`; Python slicing clamps silently (`"abc"[5:10] == ""`).
Use rolling hash / indices for substring-heavy algorithms.

---

## 12. char and int

```cpp
char c = 'd';
int i = c - 'a';                        // 3
char back = 'a' + 3;                    // 'd'
int digit = '7' - '0';                  // 7
cout << (char)toupper(c);               // toupper returns int: cast for printing
```

```java
char c = 'd';
int i = c - 'a';                        // 3 (char arithmetic promotes to int)
char back = (char) ('a' + 3);           // cast required
int digit = Character.getNumericValue('7');   // or '7' - '0'
char u = Character.toUpperCase(c); boolean isD = Character.isDigit(c);
```

```python
c = 'd'
i = ord(c) - ord('a')                   # 3
back = chr(ord('a') + 3)                # 'd'
digit = int('7')                        # or ord('7') - ord('0')
u = c.upper(); is_d = c.isdigit()
```

**Traps:** Python has no `char` type - a character is a length-1 `str`, and `'a' + 1` is a `TypeError`.
Java needs an explicit `(char)` cast to go back from `int`. C++ `char` may be signed; non-ASCII bytes are negative, so
`cnt[c]` with a 256-array needs `(unsigned char)c`. Python `str.isdigit()` accepts Unicode digits like `'²'`; use
`'0' <= c <= '9'` when it matters.

---

## 13. Integer division and modulo with negatives

| Expression | C++ | Java | Python |
|-----------|-----|------|--------|
| `7 / 2` | 3 | 3 | `7 // 2` = 3 (`7 / 2` = 3.5) |
| `-7 / 2` | -3 (truncates) | -3 (truncates) | `-7 // 2` = **-4** (floors) |
| `-7 % 3` | **-1** (sign of dividend) | **-1** | **2** (sign of divisor) |
| `7 % -3` | 1 | 1 | -2 |
| always non-negative mod | `((a % m) + m) % m` | `Math.floorMod(a, m)` | `a % m` (for `m > 0`) |
| floor division | manual | `Math.floorDiv(a, b)` | `a // b` |

```cpp
int r = ((a % m) + m) % m;
```

```java
int r = Math.floorMod(a, m);
```

```python
r = a % m
q = int(a / b)            # truncation like C++ (float division: imprecise beyond 2**53)
import math; q2 = math.trunc(a / b)   # same caveat; exact: -(-a // b) for ceil, or handle signs manually
```

**Traps:** Porting a C++ solution to Python that relies on truncation (e.g. evaluating RPN `-7 / 2 = -3`, LC 150)
breaks with `//`; use `int(a / b)`. Porting Python to C++/Java, `(a - b) % MOD` can be negative - add `MOD`.
Cyclic indexing `(i - 1) % n` gives `-1` for `i = 0` in C++/Java.

---

## 14. Overflow

```cpp
int a = 100000, b = 100000;
long long p = 1LL * a * b;              // 1e10 OK; `long long p = a * b;` overflows in int (UB)
long long big = LLONG_MAX;              // ~9.22e18
__int128 wide = (__int128)big * 2;      // GCC/clang extension, for 64x64 multiplies
```

```java
int a = 100000, b = 100000;
long p = (long) a * b;                  // `long p = a * b;` wraps silently (defined behavior, wrong answer)
int exact = Math.multiplyExact(a, 2);   // throws ArithmeticException on overflow
java.math.BigInteger bi = java.math.BigInteger.valueOf(a).multiply(java.math.BigInteger.valueOf(b));
```

```python
a = b = 100000
p = a * b                               # ints are arbitrary precision: never overflow
p32 = (p + 2**31) % 2**32 - 2**31       # emulate 32-bit wraparound if a problem demands it
```

**Traps:** C++ signed overflow is UB (compiler may optimize assuming it doesn't happen); Java wraps deterministically;
Python never overflows but big ints get slow (and `float` loses precision above 2^53). `abs(INT_MIN)` / `Math.abs(Integer.MIN_VALUE)`
stay negative. Typical sizes: `int` up to ~2.1e9, `long long`/`long` up to ~9.2e18; sums of 1e5 values of 1e9 need 64 bits.

---

## 15. Bit operations

```cpp
unsigned x = 22;
int pc = __builtin_popcount(x);         // 3; __builtin_popcountll for 64-bit; C++20: std::popcount
int tz = __builtin_ctz(x);              // 1; UB for x == 0
int lowbit = x & -x;                    // 2
unsigned logical = x >> 1;              // for unsigned, >> is logical
int neg = -8 >> 1;                      // -4 in practice (impl-defined before C++20)
long long m = 1LL << 40;                // 1 << 40 is UB
```

```java
int x = 22;
int pc = Integer.bitCount(x);           // 3; Long.bitCount for long
int tz = Integer.numberOfTrailingZeros(x);   // 1; returns 32 for 0 (defined)
int lowbit = x & -x;                    // 2
int logical = -8 >>> 1;                 // 2147483644: zero-fill
int arith = -8 >> 1;                    // -4
long m = 1L << 40;                      // 1 << 40 == 256: shift count is taken mod 32!
```

```python
x = 22
pc = x.bit_count()                      # 3 (3.10+); older: bin(x).count("1")
tz = (x & -x).bit_length() - 1          # 1
n_bits = x.bit_length()                 # 5
neg = -8 >> 1                           # -4 (arithmetic, infinite sign bits)
u32 = -8 & 0xFFFFFFFF                   # 4294967288: view as unsigned 32-bit
s32 = u32 - (1 << 32) if u32 >= 1 << 31 else u32   # back to signed
```

**Traps:** Java has `>>>`; C++ gets logical shift by using unsigned types; Python has neither (mask with `& 0xFFFFFFFF`).
Java masks shift counts (`1 << 32 == 1`, `1 << 40 == 256`) instead of UB. Python's `~x == -x - 1` and negative numbers
have infinitely many leading 1s, so loops like `while x: x >>= 1` never end for negative `x`. In all three, `==` binds
tighter than `&`/`|`/`^`: write `(x & 1) == 0`.

---

## 16. Infinity values

```cpp
const int INF = 1e9;                     // INF + INF fits in int
const long long LINF = 1e18;             // LINF + LINF < 9.2e18: fits
int imax = INT_MAX;                      // dangerous: imax + 1 overflows
double dinf = numeric_limits<double>::infinity();
memset(dp, 0x3f, sizeof dp);             // each int = 0x3f3f3f3f ~ 1.06e9 (C arrays only)
```

```java
final int INF = (int) 1e9;
int imax = Integer.MAX_VALUE;            // imax + 1 == Integer.MIN_VALUE (wraps)
long linf = Long.MAX_VALUE / 4;
double dinf = Double.POSITIVE_INFINITY;
Arrays.fill(dist, INF);
```

```python
INF = float('inf')                       # or math.inf; INF + 1 == INF, comparisons with ints work
dist = [INF] * n
# mixing float('inf') into int DP makes results floats: return int(ans) or use a big int sentinel like 10**18
```

**Traps:** In C++/Java, `MAX + w` silently goes negative and wins every `min`. Python's float infinity is safe to add but
turns int results into floats (`min(3, inf)` is `3`, but `inf - inf` is `nan`). Pick the sentinel so that the largest
arithmetic you do on it (usually `INF + maxWeight` or `INF + INF`) still fits.

---

## 17. 2D array initialization

```cpp
vector<vector<int>> g(R, vector<int>(C, 0));
vector<vector<long long>> dp(n + 1, vector<long long>(m + 1, -1));
int grid[105][105] = {};                  // fixed-size; fine as a global
```

```java
int[][] g = new int[R][C];                // zero-filled
long[][] dp = new long[n + 1][m + 1];
for (long[] row : dp) Arrays.fill(row, -1);   // Arrays.fill(dp, -1) does not compile (dp is long[][])
List<List<Integer>> jag = new ArrayList<>();
```

```python
g = [[0] * C for _ in range(R)]           # correct: R independent rows
bad = [[0] * C] * R                       # WRONG: R references to ONE row; bad[0][0] = 1 changes every row
dp = [[-1] * (m + 1) for _ in range(n + 1)]
```

**Traps:** The Python aliasing bug is the most common; `[0] * C` is fine because ints are immutable. Java 2D arrays are
arrays of arrays (rows can be `null` or of different lengths with `new int[R][]`). C++ `vector<vector<>>` reallocates
per row - for hot DP loops a flat `vector<int>(R * C)` indexed `r * C + c` is faster.

---

## 18. swap / reverse / rotate

```cpp
swap(a[i], a[j]);
reverse(a.begin(), a.end());               reverse(s.begin(), s.end());
reverse(a.begin() + l, a.begin() + r + 1); // reverse a[l..r]
rotate(a.begin(), a.begin() + k, a.end()); // LEFT rotate by k
rotate(a.rbegin(), a.rbegin() + k, a.rend()); // RIGHT rotate by k
```

```java
int t = a[i]; a[i] = a[j]; a[j] = t;       // no swap for arrays; Collections.swap(list, i, j)
Collections.reverse(list);                 // no Arrays.reverse for int[]: two-pointer loop
String r = new StringBuilder(s).reverse().toString();
Collections.rotate(list, k);               // RIGHT rotate by k (negative k = left)
```

```python
a[i], a[j] = a[j], a[i]
a.reverse(); r = s[::-1]
a[l:r + 1] = a[l:r + 1][::-1]
k %= len(a); a[:] = a[k:] + a[:k]          # left rotate by k (O(n) extra)
from collections import deque; d = deque(a); d.rotate(k)   # RIGHT rotate by k
```

**Traps:** `std::rotate` rotates left ("make `middle` the new first"); `Collections.rotate` and `deque.rotate` rotate
right for positive `k`. Python `a = a[k:] + a[:k]` rebinds the name (caller's list unchanged); `a[:] = ...` mutates in place.
Java has no built-in swap/reverse for primitive arrays.

---

## 19. Prefix sums

```cpp
vector<long long> pre(n + 1, 0);
partial_sum(a.begin(), a.end(), pre.begin() + 1);     // pre[i] = a[0] + ... + a[i-1]
// careful: partial_sum keeps its running sum in the INPUT value type (int here), so it can overflow
// even though pre is long long. Write the loop when sums can exceed 2^31:
for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
long long total = accumulate(a.begin(), a.end(), 0LL);
```

```java
long[] pre = new long[n + 1];
for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
long total = Arrays.stream(a).asLongStream().sum();   // IntStream.sum() returns int (can overflow)
int[] run = a.clone(); Arrays.parallelPrefix(run, Integer::sum);   // in-place inclusive scan
```

```python
from itertools import accumulate
pre = list(accumulate(a, initial=0))      # [0, a0, a0+a1, ...] (initial= is 3.8+)
total = sum(a)
```

**Traps:** C++ `partial_sum` keeps its running total in the **input** element type (`int` for `vector<int>`), so it can
overflow even when writing into `vector<long long>`; `accumulate` uses the init value's type (`0` vs `0LL`). Java
`IntStream.sum()` returns `int`. Python never overflows. Off-by-one: sum of `a[l..r]` is `pre[r+1] - pre[l]` in all three.

---

## 20. Permutations and combinations

```cpp
vector<int> p = {1, 2, 3};               // must start sorted to enumerate all
do { /* use p */ } while (next_permutation(p.begin(), p.end()));
// handles duplicates: {1,1,2} yields 3 distinct permutations
// combinations: backtracking, or iterate masks 0..(1<<n)-1 with popcount == k
```

```java
// No library permutation generator. Implement next permutation:
static boolean nextPerm(int[] a) {
    int i = a.length - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i < 0) return false;
    int j = a.length - 1;
    while (a[j] <= a[i]) j--;
    int t = a[i]; a[i] = a[j]; a[j] = t;
    for (int l = i + 1, r = a.length - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
    return true;
}
```

```python
from itertools import permutations, combinations, product
list(permutations([1, 2, 3]))            # 6 tuples
list(permutations([1, 1, 2]))            # 6 tuples, duplicates NOT removed -> set(...) to dedupe
list(combinations(range(4), 2))          # 6 pairs, i < j
list(product([0, 1], repeat=3))          # 8 bit-tuples
import math; math.comb(5, 2), math.perm(5, 2)   # 10, 20 (3.8+)
```

**Traps:** `next_permutation` returns `false` after the last permutation and leaves the range sorted ascending; starting
from an unsorted range skips earlier permutations. It produces distinct permutations for duplicate values;
`itertools.permutations` treats positions as distinct. All are O(n * n!) to enumerate - only for n <= ~10.

---

## 21. gcd / lcm

```cpp
#include <numeric>
long long g = gcd(12LL, 18LL);           // 6, C++17; result non-negative
long long l = lcm(4LL, 6LL);             // 12, C++17; overflow possible: prefer a / gcd(a, b) * b
```

```java
static long gcd(long a, long b) { return b == 0 ? Math.abs(a) : gcd(b, a % b); }   // none for int/long in java.lang
long l = a / gcd(a, b) * b;
java.math.BigInteger.valueOf(12).gcd(java.math.BigInteger.valueOf(18));            // 6
```

```python
import math
math.gcd(12, 18)                         # 6; math.gcd(*nums) accepts many args (3.9+)
math.lcm(4, 6)                           # 12 (3.9+)
```

**Traps:** C++ `gcd` requires both arguments of integer type (mixing `int` and `long long` is fine, returns common type);
`__gcd` is a GCC-only extension. Java has no `Math.gcd`. `gcd(0, 0) == 0` in all three.

---

## 22. Random

```cpp
#include <random>
mt19937 rng(random_device{}());          // 64-bit: mt19937_64
int x = uniform_int_distribution<int>(0, n - 1)(rng);   // INCLUSIVE [0, n-1]
double u = uniform_real_distribution<double>(0.0, 1.0)(rng);
shuffle(v.begin(), v.end(), rng);
int quick = rand() % n;                  // ok for interviews; slightly biased; RAND_MAX may be 32767
```

```java
Random rnd = new Random();
int x = rnd.nextInt(n);                  // EXCLUSIVE [0, n)
double u = rnd.nextDouble();
Collections.shuffle(list, rnd);
int y = java.util.concurrent.ThreadLocalRandom.current().nextInt(lo, hi);   // [lo, hi)
```

```python
import random
x = random.randint(0, n - 1)             # INCLUSIVE both ends
y = random.randrange(n)                  # [0, n)
u = random.random()                      # [0.0, 1.0)
random.shuffle(v); pick = random.choice(v)
```

**Traps:** Bound conventions differ: C++ `uniform_int_distribution(a, b)` and Python `randint(a, b)` include `b`;
Java `nextInt(n)` and Python `randrange(n)` exclude it. `random_shuffle` was removed in C++17. Reservoir sampling
(`rand() % count == 0` with prob 1/count) is the same in all three.

---

## 23. Recursion depth limits

| | Default | Fails as | Raise it |
|---|---|---|---|
| C++ | thread stack ~8 MB (Linux/macOS main thread), ~1e5-1e6 frames | segfault, no message | `ulimit -s`, iterative rewrite |
| Java | ~512 KB-1 MB thread stack, ~1e4-1e5 frames | `StackOverflowError` | `new Thread(null, task, "x", 1L << 27)`, `-Xss` |
| Python | `sys.getrecursionlimit() == 1000` | `RecursionError` | `sys.setrecursionlimit(10**6)` (+ `threading.stack_size`), iterative rewrite |

```cpp
// iterative DFS replacing recursion
vector<int> st = {src}; vector<char> seen(n); seen[src] = 1;
while (!st.empty()) { int u = st.back(); st.pop_back(); for (int v : adj[u]) if (!seen[v]) { seen[v] = 1; st.push_back(v); } }
```

```java
Deque<Integer> st = new ArrayDeque<>(List.of(src)); boolean[] seen = new boolean[n]; seen[src] = true;
while (!st.isEmpty()) { int u = st.pop(); for (int v : adj.get(u)) if (!seen[v]) { seen[v] = true; st.push(v); } }
```

```python
st, seen = [src], {src}
while st:
    u = st.pop()
    for v in adj[u]:
        if v not in seen:
            seen.add(v); st.append(v)
```

**Traps:** Python's 1000 limit bites on a linked list or skewed tree of a few thousand nodes - it is the most common Python
interview crash. Iterative DFS visits in a different order than recursive DFS (matters for post-order, topological sort -
use an explicit (node, iterator-index) state).

---

## 24. Pass-by-value / reference semantics

```cpp
void f(vector<int> v);          // COPY of the whole vector (O(n))
void g(vector<int>& v);         // alias: caller sees modifications
void h(const vector<int>& v);   // alias, read-only: the default for inputs
vector<int> a = b;              // deep copy
auto& r = a;                    // alias
```

```java
void f(int[] v)       { v[0] = 9; }          // caller sees it (reference copied)
void g(int[] v)       { v = new int[3]; }    // caller does NOT see the rebinding
int[] a = b;                                 // alias, NOT a copy; copy with b.clone() / Arrays.copyOf
List<Integer> c = new ArrayList<>(list);     // shallow copy
```

```python
def f(v): v[0] = 9                 # caller sees it
def g(v): v = [0, 0, 0]            # caller does NOT see the rebinding
a = b                              # alias; copy with b[:] / list(b) / b.copy()
import copy; deep = copy.deepcopy(grid)   # nested lists need deepcopy (or [row[:] for row in grid])
res.append(path[:])                # backtracking: append a COPY of the path
```

**Traps:** C++ assignment and by-value parameters deep-copy (`res.push_back(path)` copies - correct for backtracking);
in Java/Python they alias, so `res.add(path)` / `res.append(path)` stores the same list you keep mutating and every
result ends up empty. Remember `new ArrayList<>(path)` / `path[:]`.

---

## 25. Equality

```cpp
string a = "hi", b = "hi";
a == b;                          // true: content
vector<int>{1, 2} == vector<int>{1, 2};   // true: element-wise
const char* p = "hi"; p == b;    // compares content (string overload); but two const char* compare addresses
```

```java
String a = "hi", b = new String("hi");
a == b;                          // false: reference comparison
a.equals(b);                     // true
Integer x = 127, y = 127; x == y;    // true  (Integer cache -128..127)
Integer u = 128, w = 128; u == w;    // FALSE (different objects)
u.equals(w); u.intValue() == w;      // true, true (mixing Integer with int unboxes)
Arrays.equals(arr1, arr2);           // content; arr1 == arr2 and arr1.equals(arr2) are identity
map.get(k1) == map.get(k2);          // Integer vs Integer: identity -> bug for counts > 127
```

```python
a, b = "hi", "".join(["h", "i"])
a == b                           # True: value
a is b                           # may be False: identity - only use `is` with None
[1, 2] == [1, 2]                 # True
0.1 + 0.2 == 0.3                 # False in all three languages (floating point)
```

**Traps:** The Java `Integer` cache bug is classic: comparing two counts from `Map<Character, Integer>` with `==` passes
small tests and fails when counts exceed 127 (e.g. LC 567 / 438 window comparisons). Use `.equals` or `.intValue()`.
C++ `==` on two `char*` compares addresses. Python `is` on small ints happens to work (-5..256 cached) - don't rely on it.

---

## 26. Iterator invalidation / concurrent modification

```cpp
for (auto it = m.begin(); it != m.end(); )           // map/set/unordered_map
    if (bad(*it)) it = m.erase(it); else ++it;
v.erase(remove_if(v.begin(), v.end(), bad), v.end()); // vector: erase-remove
// for (int x : v) v.push_back(x);   -> UB: reallocation invalidates the loop's iterators
```

```java
Iterator<Integer> it = list.iterator();
while (it.hasNext()) if (bad(it.next())) it.remove();
list.removeIf(x -> bad(x));
map.entrySet().removeIf(e -> e.getValue() == 0);
// for (int x : list) list.remove(...)  -> ConcurrentModificationException
```

```python
lst = [x for x in lst if not bad(x)]          # rebuild
for k in list(d.keys()):                      # iterate a snapshot
    if bad(k): del d[k]
# for k in d: del d[k]   -> RuntimeError: dictionary changed size during iteration
# for x in lst: lst.remove(x)  -> silently skips elements
```

**Traps:** C++ gives UB (maybe a crash, maybe silent corruption); Java fails fast with an exception (usually);
Python raises for dict/set but silently misbehaves for lists. In C++, holding `int& r = v[i]` or a pointer across
`push_back`, or an `unordered_map` iterator across an insert that rehashes, is the same bug.

---

## 27. null / None / nullptr

```cpp
TreeNode* node = nullptr;
if (!node) return 0;                     // check before ->
optional<int> best;                      // C++17 "maybe": best.has_value(), *best, best.value_or(-1)
auto it = m.find(k); if (it == m.end()) { /* absent */ }   // containers use end(), strings npos
```

```java
TreeNode node = null;
if (node == null) return 0;
Integer v = map.get(k);                  // null when absent
// int bad = map.get(k);                 // NPE on absent key (auto-unboxing)
// HashMap allows one null key; TreeMap, ArrayDeque, PriorityQueue, List.of reject null (NPE)
```

```python
node = None
if node is None: return 0
v = d.get(k)                             # None when absent
# `if not v:` is also true for 0, "", [] - use `is None` when 0 is a valid value
```

**Traps:** In C++ dereferencing `nullptr` or `end()` is UB, not an exception. In Java, boxed values from collections are
the main NPE source. In Python, `if not x` conflates `None` with `0`/empty. Optional-chaining doesn't exist in any of
the three - check explicitly.

---

## 28. Min/max, abs, sum, counting

```cpp
int m = min(a, b); long long mm = max<long long>(x, 1);   // same types required (or explicit template arg)
int m3 = min({a, b, c});
int mx = *max_element(v.begin(), v.end());   // UB on empty v
long long s = accumulate(v.begin(), v.end(), 0LL);
int c = count(v.begin(), v.end(), 7);
int ab = abs(-5);  long long abl = llabs(-5LL);
```

```java
int m = Math.min(a, b); int m3 = Math.min(a, Math.min(b, c));
int mx = Arrays.stream(v).max().getAsInt();   // or a loop (streams are slower)
int mxList = Collections.max(list);           // NoSuchElementException on empty
long s = 0; for (int x : v) s += x;
int ab = Math.abs(-5);
```

```python
m = min(a, b); m3 = min(a, b, c)
mx = max(v)                    # ValueError on empty; max(v, default=0)
s = sum(v)
c = v.count(7)
ab = abs(-5)
best = max(words, key=len)     # key= for argmax
```

**Traps:** C++ `min(1, 2LL)` fails to compile (deduction conflict) - use `min<long long>` or make both the same type.
`max_element` on an empty range returns `end()`. Python `max([])` raises unless `default=` is given.

---

## 29. Quick summary table

| Topic | C++17 | Java 17 | Python 3.10+ |
|------|------|------|------|
| heap default | max | min | min |
| `sort` stable? | no (`stable_sort` yes) | primitives n/a; objects yes | yes |
| comparator returns | `bool` (a before b) | `int` sign | `key=` value (or `cmp_to_key`) |
| missing-key read | `m[k]` inserts 0 | `get` -> `null` | `KeyError` (`defaultdict` inserts) |
| multiset | `multiset` | `TreeMap` counts | `SortedList` (3rd-party) |
| lower_bound | `lower_bound` iterator | write it / `TreeSet.ceiling` | `bisect_left` index |
| string mutable | yes | no (`StringBuilder`) | no (`list` + `join`) |
| substring args | `(pos, len)` | `(begin, end)` | `[begin:end]` |
| `-7 / 2`, `-7 % 3` | -3, -1 | -3, -1 | `//`: -4, `%`: 2 |
| int overflow | UB | wraps | never |
| logical right shift | unsigned `>>` | `>>>` | `& mask` then `>>` |
| recursion limit | ~8 MB stack | ~1 MB stack | 1000 frames |
| equality of objects | `==` value | `.equals` (`==` is identity) | `==` value (`is` identity) |
| modify while iterating | UB | `ConcurrentModificationException` | `RuntimeError` (dict/set) / silent (list) |
| pair as hash key | custom hash | `record` / `List` / `long` | `tuple` |
