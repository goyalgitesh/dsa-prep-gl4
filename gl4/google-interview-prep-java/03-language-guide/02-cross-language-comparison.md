# Cross-Language Comparison: C++17 vs Java 17 vs Python 3.10+

Each section shows the same operation in all three languages, followed by a
**Traps** line on where the semantics differ. Use this file when you read a solution written in
another language, or when you switch languages.

C++ snippets assume the usual headers and `using namespace std;` (on macOS, `<bits/stdc++.h>` is not
available, so include `<vector>`, `<algorithm>` and so on explicitly). Java snippets assume
`import java.util.*;`. All snippets were compiled and run.

## Contents
1. [lower_bound / upper_bound](#1-lower_bound--upper_bound)
2. [Hand-written binary search templates](#2-hand-written-binary-search-templates)
3. [Sorting and stability](#3-sorting-and-stability)
4. [Custom comparators](#4-custom-comparators)
5. [Min / max heaps, decrease-key, lazy deletion](#5-min--max-heaps-decrease-key-lazy-deletion)
6. [Ordered set and multiset](#6-ordered-set-and-multiset)
7. [Hash map default values](#7-hash-map-default-values)
8. [Hashing pairs / tuples as keys](#8-hashing-pairs--tuples-as-keys)
9. [Deque, stack, queue](#9-deque-stack-queue)
10. [String immutability and building](#10-string-immutability-and-building)
11. [Substring complexity](#11-substring-complexity)
12. [char and int conversion](#12-char-and-int-conversion)
13. [Integer division and modulo with negatives](#13-integer-division-and-modulo-with-negatives)
14. [Overflow](#14-overflow)
15. [Bit operations](#15-bit-operations)
16. [Infinity values](#16-infinity-values)
17. [2D array initialization](#17-2d-array-initialization)
18. [Swap, reverse, rotate](#18-swap-reverse-rotate)
19. [Prefix sums, accumulate, sum](#19-prefix-sums-accumulate-sum)
20. [Permutations](#20-permutations)
21. [gcd / lcm](#21-gcd--lcm)
22. [Random](#22-random)
23. [Recursion depth limits](#23-recursion-depth-limits)
24. [Pass-by-value / reference semantics](#24-pass-by-value--reference-semantics)
25. [Equality and identity](#25-equality-and-identity)
26. [Iterator invalidation / concurrent modification](#26-iterator-invalidation--concurrent-modification)
27. [null / None / empty handling](#27-null--none--empty-handling)
28. [Min / max / count / sum of a collection](#28-min--max--count--sum-of-a-collection)
29. [Split, join, parse](#29-split-join-parse)
30. [Summary table of the most common traps](#30-summary-table-of-the-most-common-traps)

---

## 1. lower_bound / upper_bound

`lower_bound(x)` is the first position with value `>= x`. `upper_bound(x)` is the first position with
value `> x`. Both return `n` if there is no such position.

```cpp
vector<int> a = {1, 3, 3, 5, 8};
int lb = lower_bound(a.begin(), a.end(), 3) - a.begin();   // 1
int ub = upper_bound(a.begin(), a.end(), 3) - a.begin();   // 3
int cnt = ub - lb;                                          // 2 copies of 3
bool found = binary_search(a.begin(), a.end(), 4);          // false
set<int> s(a.begin(), a.end());
auto it = s.lower_bound(4);                                 // member function: O(log n)
cout << lb << " " << ub << " " << cnt << " " << found << " " << *it << "\n";   // 1 3 2 0 5
```

```java
int[] a = {1, 3, 3, 5, 8};
System.out.println(Arrays.binarySearch(a, 4));    // -> -4   not found: -(insertionPoint) - 1, insertion point 3
int idx = Arrays.binarySearch(a, 3);              // 1 or 2: ANY matching index, not necessarily the first
int ins = Arrays.binarySearch(a, 4);
int insertionPoint = ins >= 0 ? ins : -ins - 1;   // 3
TreeSet<Integer> ts = new TreeSet<>(List.of(1, 3, 5, 8));
System.out.println(ts.ceiling(4) + " " + ts.higher(5) + " " + ts.floor(4) + " " + ts.lower(3));  // -> 5 8 3 1
// Exact lower_bound / upper_bound on an array: write it yourself (section 2)
System.out.println((idx == 1 || idx == 2) + " " + insertionPoint);   // -> true 3
```

```python
from bisect import bisect_left, bisect_right, insort
a = [1, 3, 3, 5, 8]
lb, ub = bisect_left(a, 3), bisect_right(a, 3)   # 1 3
found = lb < len(a) and a[lb] == 4                # membership test pattern
pairs = [(1, 'a'), (4, 'b'), (9, 'c')]
k = bisect_left(pairs, 4, key=lambda p: p[0])     # key= needs Python 3.10+  -> 1
insort(a, 4)                                      # O(n) insert keeping order
print(lb, ub, ub - lb, found, k, a)               # 1 3 2 False 1 [1, 3, 3, 4, 5, 8]
```

**Traps:** C++ returns an iterator, so subtract `begin()` to get an index, and check for `end()` before dereferencing.
On `set`/`map`, call the member `s.lower_bound(x)`: the free `std::lower_bound` on set iterators is O(n).
Java's `Arrays.binarySearch` / `Collections.binarySearch` return **any** matching index (not the first)
or `-(insertion point) - 1`, so they are not `lower_bound`. Java's `TreeSet` gives **values** (`ceiling` = lower_bound,
`higher` = upper_bound, `floor` = prev(upper_bound), `lower` = prev(lower_bound)) and `null` when none exists,
not indices. Python's `bisect` works on any sorted list. `key=` needs 3.10+, and `insort` is O(n).

---

## 2. Hand-written binary search templates

The same two templates in every language. Pick one and use it every time.

```cpp
// first index in [0, n) with a[i] >= x (lower_bound); returns n if none
int lowerBound(const vector<int>& a, int x) {
    int lo = 0, hi = a.size();                 // half-open [lo, hi)
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
}
// binary search on the answer: smallest v in [lo, hi] with ok(v) true (ok is monotone false..true)
long long firstTrue(long long lo, long long hi, function<bool(long long)> ok) {
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}
int main() {
    vector<int> a = {1, 3, 3, 5};
    cout << lowerBound(a, 3) << " " << lowerBound(a, 9) << " "
         << firstTrue(0, 100, [](long long v) { return v * v >= 50; }) << "\n";   // 1 4 8
}
```

```java
public class BS {
    static int lowerBound(int[] a, int x) {        // first i with a[i] >= x
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
    static int upperBound(int[] a, int x) {        // first i with a[i] > x
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] <= x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
    static long firstTrue(long lo, long hi, java.util.function.LongPredicate ok) {
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (ok.test(mid)) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
    public static void main(String[] args) {
        int[] a = {1, 3, 3, 5};
        System.out.println(lowerBound(a, 3) + " " + upperBound(a, 3) + " " + lowerBound(a, 9) + " "
                + firstTrue(0, 100, v -> v * v >= 50));   // -> 1 3 4 8
    }
}
```

```python
def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2          # no overflow in Python
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo

print(lower_bound([1, 3, 3, 5], 3), lower_bound([1, 3, 3, 5], 9), first_true(0, 100, lambda v: v * v >= 50))  # 1 4 8
```

**Traps:** `(lo + hi) / 2` overflows in C++ and Java when the indices or answer range get close to 2^31. Use
`lo + (hi - lo) / 2` (or `>>> 1` in Java for non-negative values). Python has no overflow. With negative ranges,
`/ 2` truncates toward zero in C++ and Java but `// 2` floors in Python. With `lo = mid` style templates, use
`mid = lo + (hi - lo + 1) / 2` or the loop never ends. Binary search on the answer over `long` ranges needs
`long` for `mid * mid` in C++ and Java.

---

## 3. Sorting and stability

```cpp
vector<pair<int,char>> v = {{2,'a'}, {1,'b'}, {2,'c'}, {1,'d'}};
stable_sort(v.begin(), v.end(), [](auto& x, auto& y) { return x.first < y.first; });  // keeps b before d, a before c
for (auto& [k, c] : v) cout << k << c << " ";             // 1b 1d 2a 2c
vector<int> w = {3, 1, 2};
sort(w.begin(), w.end());                                  // introsort: O(n log n) worst, NOT stable
sort(w.begin(), w.end(), greater<int>());                  // descending: 3 2 1
cout << w[0] << "\n";
```

```java
int[] prim = {3, 1, 2};
Arrays.sort(prim);                         // dual-pivot quicksort; unstable but irrelevant for primitives
String[] v = {"2a", "1b", "2c", "1d"};
Arrays.sort(v, Comparator.comparingInt(s -> s.charAt(0)));   // objects: TimSort, STABLE
System.out.println(Arrays.toString(v));    // -> [1b, 1d, 2a, 2c]
List<Integer> list = new ArrayList<>(List.of(3, 1, 2));
list.sort(Collections.reverseOrder());     // -> [3, 2, 1]
System.out.println(Arrays.toString(prim) + " " + list);
```

```python
v = [(2, 'a'), (1, 'b'), (2, 'c'), (1, 'd')]
v.sort(key=lambda p: p[0])                 # TimSort: stable
print(v)                                   # [(1, 'b'), (1, 'd'), (2, 'a'), (2, 'c')]
w = sorted([3, 1, 2], reverse=True)        # new list; reverse=True is still stable
print(w)                                   # [3, 2, 1]
```

**Traps:** `std::sort` is **not stable**. Use `stable_sort` when equal elements must keep their order
(for example multi-pass sorts). Java's `Arrays.sort(int[])` is dual-pivot quicksort (O(n log n) worst case since
JDK 14 thanks to a heapsort fallback), but its instability can't be observed. `Arrays.sort(Object[])`,
`Collections.sort` and `List.sort` are TimSort and **stable**. Python's `sort`/`sorted` are TimSort and stable,
even with `reverse=True`. Java can't sort an `int[]` with a comparator or in descending order without
boxing to `Integer[]`. Sorting a `vector<string>` or `String[]` costs O(n log n * L) because of the comparisons.

---

## 4. Custom comparators

Example: sort intervals by start ascending, then by end descending.

```cpp
vector<vector<int>> iv = {{1, 3}, {1, 5}, {0, 2}};
sort(iv.begin(), iv.end(), [](const vector<int>& a, const vector<int>& b) {
    if (a[0] != b[0]) return a[0] < b[0];
    return a[1] > b[1];              // strict: never use <= or >=
});
cout << iv[0][0] << iv[0][1] << " " << iv[1][0] << iv[1][1] << "\n";   // 02 15
```

```java
int[][] iv = {{1, 3}, {1, 5}, {0, 2}};
Arrays.sort(iv, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(b[1], a[1]));
System.out.println(Arrays.deepToString(iv));      // -> [[0, 2], [1, 5], [1, 3]]
Arrays.sort(iv, Comparator.<int[]>comparingInt(a -> a[0]).thenComparing(a -> a[1], Comparator.reverseOrder()));
System.out.println(Arrays.deepToString(iv));      // -> [[0, 2], [1, 5], [1, 3]]
int big = Integer.MAX_VALUE, neg = -5;
System.out.println((big - neg) + " vs " + Integer.compare(big, neg));   // -> -2147483644 vs 1   (a - b overflowed!)
```

```python
from functools import cmp_to_key
iv = [[1, 3], [1, 5], [0, 2]]
iv.sort(key=lambda a: (a[0], -a[1]))               # tuple keys: the easiest way
print(iv)                                          # [[0, 2], [1, 5], [1, 3]]
nums = [3, 30, 34, 5, 9]                           # "largest number": needs a pairwise comparison
nums_s = sorted(map(str, nums), key=cmp_to_key(lambda x, y: -1 if x + y > y + x else (1 if x + y < y + x else 0)))
print(''.join(nums_s))                             # 9534330
```

**Traps:** A C++ comparator must be a **strict weak ordering**. Returning `true` for equal elements (`<=`) is
undefined behavior, and `std::sort` can read out of bounds and crash. A Java comparator returns an int sign. `a - b`
overflows, so use `Integer.compare` / `Long.compare`. An inconsistent comparator can make TimSort throw
"Comparison method violates its general contract". In Java, `.reversed()` after a lambda `comparing(...)` often
needs an explicit parameter type. Python 3 has no `cmp=` argument: use `key=` (negate numeric fields for descending
order) or `functools.cmp_to_key`. You can't negate strings in a key tuple. Use two stable sorts or `cmp_to_key` instead.

---

## 5. Min / max heaps, decrease-key, lazy deletion

```cpp
priority_queue<int> maxh;                                  // MAX-heap by default
priority_queue<int, vector<int>, greater<int>> minh;       // min-heap
for (int x : {5, 1, 8}) { maxh.push(x); minh.push(x); }
cout << maxh.top() << " " << minh.top() << "\n";            // 8 1
// custom: comparator returns true if a should come out AFTER b (inverted!)
auto cmp = [](const pair<int,int>& a, const pair<int,int>& b) { return a.first > b.first; };  // min by first
priority_queue<pair<int,int>, vector<pair<int,int>>, decltype(cmp)> pq(cmp);
pq.push({3, 30}); pq.push({1, 10});
cout << pq.top().second << "\n";                            // 10
pq.pop();                                                   // pop() returns void
```

```java
PriorityQueue<Integer> minh = new PriorityQueue<>();                          // MIN-heap by default
PriorityQueue<Integer> maxh = new PriorityQueue<>(Collections.reverseOrder()); // max-heap
for (int x : new int[]{5, 1, 8}) { maxh.offer(x); minh.offer(x); }
System.out.println(maxh.peek() + " " + minh.peek());     // -> 8 1
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
pq.offer(new int[]{3, 30}); pq.offer(new int[]{1, 10});
System.out.println(pq.poll()[1]);                         // -> 10   poll returns the element
```

```python
import heapq
h = []
for x in [5, 1, 8]:
    heapq.heappush(h, x)                  # MIN-heap
mx = [-x for x in [5, 1, 8]]
heapq.heapify(mx)                         # max-heap by negation, O(n)
print(h[0], -mx[0])                       # 1 8
pq = []
heapq.heappush(pq, (3, 0, 'thirty'))      # (priority, tiebreak counter, payload)
heapq.heappush(pq, (1, 1, 'ten'))
print(heapq.heappop(pq)[2])               # ten
print(heapq.nsmallest(2, [5, 1, 8, 3]))   # [1, 3]
```

Decrease-key in all three: **push a new entry and skip stale entries on pop**:

```python
import heapq
dist = {0: 0, 1: 10}
pq = [(10, 1), (0, 0)]
heapq.heapify(pq)
dist[1] = 4; heapq.heappush(pq, (4, 1))   # "decrease" node 1 from 10 to 4
order = []
while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        continue                          # stale (10, 1) is skipped
    order.append((u, d))
print(order)                              # [(0, 0), (1, 4)]
```

**Traps:** The defaults are opposite: C++ is a **max**-heap, Java and Python are **min**-heaps. The C++ comparator
is "less priority", so `greater<>` gives a min-heap. None of the three supports decrease-key. Java's
`PriorityQueue.remove(obj)` exists but is O(n). Python `heapq` tuples compare element by element, so
equal priorities fall through to comparing the payloads. Add a counter, or you get `TypeError` on dicts and
custom objects. In C++, `top()` and `pop()` on an empty heap are UB. Java's `peek()`/`poll()` return `null`.
Python raises `IndexError`. Iterating over the heap's storage gives heap order, not sorted order, in all three.

---

## 6. Ordered set and multiset

```cpp
multiset<int> ms = {5, 1, 5, 3};
ms.erase(ms.find(5));                    // remove ONE 5; ms.erase(5) removes ALL 5s
cout << *ms.begin() << " " << *ms.rbegin() << " " << ms.count(5) << "\n";   // 1 5 1
set<int> s = {10, 20, 30};
auto it = s.upper_bound(20);             // first > 20
cout << (it != s.end() ? *it : -1) << " " << *prev(s.lower_bound(20)) << "\n";  // 30 10
map<int,int> cnt;                        // sorted map
cnt[3]++; cnt[1]++;
cout << cnt.begin()->first << "\n";      // 1
```

```java
TreeMap<Integer, Integer> ms = new TreeMap<>();            // multiset = value -> count
for (int x : new int[]{5, 1, 5, 3}) ms.merge(x, 1, Integer::sum);
ms.merge(5, -1, (a, b) -> a + b == 0 ? null : a + b);      // remove one 5 (entry deleted at 0)
System.out.println(ms.firstKey() + " " + ms.lastKey() + " " + ms.get(5));   // -> 1 5 1
TreeSet<Integer> s = new TreeSet<>(List.of(10, 20, 30));
Integer hi = s.higher(20);                                 // null if none
System.out.println((hi != null ? hi : -1) + " " + s.lower(20));   // -> 30 10
```

```python
from bisect import bisect_left, bisect_right, insort
# Standard library: keep a sorted list (insert/delete O(n), fine for n up to ~1e5 in practice)
ms = sorted([5, 1, 5, 3])
ms.pop(bisect_left(ms, 5))               # remove one 5
print(ms[0], ms[-1], bisect_right(ms, 5) - bisect_left(ms, 5))   # 1 5 1
s = [10, 20, 30]
i = bisect_right(s, 20)
print(s[i] if i < len(s) else -1, s[bisect_left(s, 20) - 1])     # 30 10
# Third-party (LeetCode has it): from sortedcontainers import SortedList
#   sl = SortedList([5, 1, 5, 3]); sl.remove(5); sl.add(4); sl.bisect_left(4); sl[0]  -> O(log n)
```

**Traps:** C++ `multiset::erase(value)` removes **every** copy. Use `erase(find(v))`, and check `find != end()` first.
`prev(begin())` is UB. Java has no multiset, so use `TreeMap<value, count>`. `TreeSet` drops elements that compare
equal. `first()` throws on empty, while `ceiling/floor/higher/lower` return `null`. Python has no balanced BST in the
standard library. `bisect` plus a list gives O(log n) search but O(n) insert and delete. `SortedList` is not standard,
so say so in an interview. None of the three standard libraries gives O(log n) rank / k-th element. Use a Fenwick tree
(GCC's `__gnu_pbds` tree works but is non-standard).

---

## 7. Hash map default values

```cpp
unordered_map<string,int> m;
cout << m["x"] << " " << m.size() << "\n";   // 0 1   operator[] INSERTED "x" -> 0
m["y"]++;                                     // counting idiom
cout << m.count("z") << " " << m.size() << "\n";   // 0 2   count/find do not insert
auto it = m.find("y");
if (it != m.end()) cout << it->second << "\n";      // 1
```

```java
Map<String, Integer> m = new HashMap<>();
System.out.println(m.get("x") + " " + m.size());          // -> null 0   (no insertion)
System.out.println(m.getOrDefault("x", 0));               // -> 0
m.merge("y", 1, Integer::sum);                             // counting idiom
m.put("z", m.getOrDefault("z", 0) + 1);                    // equivalent long form
m.computeIfAbsent("list", k -> 0);
System.out.println(m.containsKey("y") + " " + m.size());   // -> true 3
```

```python
from collections import defaultdict, Counter
m = {}
print(m.get('x', 0), len(m))              # 0 0   (no insertion)
try:
    m['x']
except KeyError:
    print('KeyError')                     # plain dict indexing raises
d = defaultdict(int)
_ = d['x']                                # INSERTS 'x' -> 0, like C++ operator[]
d['y'] += 1
print(len(d), Counter('abca').most_common(1))   # 2 [('a', 2)]
```

**Traps:** In C++, `m[k]` on a missing key **inserts** a value-initialized entry. Reading `m[k]` inside an
`if` grows the map and can invalidate iterators during a rehash. Use `count`/`find` to test. `contains` is C++20.
Java's `get` returns `null`, and unboxing it to `int` throws an NPE. Python's `dict[k]` raises `KeyError`. `defaultdict`
inserts on **read** too, so a `len(d)` check can be wrong after lookups. Use `k in d` or `d.get(k)` to test.

---

## 8. Hashing pairs / tuples as keys

```cpp
struct PairHash {
    size_t operator()(const pair<int,int>& p) const {
        return hash<long long>()(((long long)p.first << 32) ^ (unsigned)p.second);
    }
};
int main() {
map<pair<int,int>, int> ordered;                      // works: pair has operator<
ordered[{1, 2}] = 5;
unordered_map<pair<int,int>, int, PairHash> hashed;   // unordered_map<pair> needs a custom hash
hashed[{1, 2}] = 7;
unordered_map<long long, int> packed;                 // or pack into one 64-bit key
packed[((long long)1 << 32) | 2] = 9;
cout << ordered[{1,2}] << hashed[{1,2}] << packed[((long long)1 << 32) | 2] << "\n";   // 579
}
```

```java
record P(int a, int b) {}                                   // generated equals/hashCode
Map<P, Integer> byRecord = new HashMap<>();
byRecord.put(new P(1, 2), 5);
Map<List<Integer>, Integer> byList = new HashMap<>();
byList.put(List.of(1, 2), 7);
Map<Long, Integer> packed = new HashMap<>();
packed.put(((long) 1 << 32) | 2, 9);
Map<String, Integer> byString = new HashMap<>();
byString.put(1 + "," + 2, 3);                              // works but slow and allocation-heavy
System.out.println(byRecord.get(new P(1, 2)) + " " + byList.get(List.of(1, 2)) + " "
        + packed.get(((long) 1 << 32) | 2) + " " + byString.get("1,2"));   // -> 5 7 9 3
```

```python
m = {(1, 2): 5}                          # tuples are hashable
print(m[(1, 2)], (1, 2) in m)            # 5 True
key = tuple(sorted([3, 1, 2]))           # canonical key for a group
fs = frozenset({1, 2})                   # hashable set
seen = {key, fs}
try:
    {[1, 2]: 0}
except TypeError as e:
    print('TypeError:', e)               # unhashable type: 'list'
```

**Traps:** C++ has no `std::hash<pair>`, so `unordered_map<pair<int,int>, ...>` fails to compile without a custom hash.
A weak custom hash (like `a ^ b`) causes heavy collisions. Java arrays (`int[]`) hash by **identity**, so use a
record, `List<Integer>`, or a packed `long`. Packing negative ints needs `b & 0xffffffffL`, otherwise sign extension
corrupts the high bits. Python lists, sets and dicts are unhashable. Convert them with `tuple(...)` / `frozenset(...)`.

---

## 9. Deque, stack, queue

```cpp
stack<int> st; st.push(1); st.push(2);
int top = st.top(); st.pop();                 // pop() returns void
queue<int> q; q.push(1); q.push(2);
int front = q.front(); q.pop();
deque<int> dq = {1, 2, 3};
dq.push_front(0); dq.pop_back();              // 0 1 2
cout << top << front << dq.front() << dq.back() << dq[1] << "\n";   // 21021  (deque has O(1) indexing)
```

```java
Deque<Integer> st = new ArrayDeque<>();
st.push(1); st.push(2);
int top = st.pop();                           // returns the element
Queue<Integer> q = new ArrayDeque<>();
q.offer(1); q.offer(2);
int front = q.poll();
Deque<Integer> dq = new ArrayDeque<>(List.of(1, 2, 3));
dq.offerFirst(0); dq.pollLast();              // 0 1 2
System.out.println("" + top + front + dq.peekFirst() + dq.peekLast());   // -> 2102   (no index access)
```

```python
from collections import deque
st = [1, 2]
top = st.pop()                                # list as stack
q = deque([1, 2])
front = q.popleft()                           # O(1); list.pop(0) is O(n)
dq = deque([1, 2, 3])
dq.appendleft(0); dq.pop()                    # 0 1 2
print(top, front, dq[0], dq[-1], dq[1])       # 2 1 0 2 1  (deque indexing is O(n) toward the middle)
```

**Traps:** In C++, `pop()` returns `void`, so read `top()`/`front()` first. Calling them on an empty container is UB.
In Java, use `ArrayDeque`, not `Stack` or `LinkedList`. It rejects `null`, has no index access, and `push`/`pop`/`peek`
work on the **front**. In Python, a `list` is a fine stack but a bad queue (`pop(0)` is O(n)). Indexing a `deque`
is O(1) at the ends but O(n) in the middle. `deque(maxlen=k)` silently drops elements from the other end.

---

## 10. String immutability and building

```cpp
string s;
for (int i = 0; i < 5; i++) s += char('a' + i);   // amortized O(1): std::string is mutable
s[0] = 'A';                                         // in-place edit
string t = s; t[1] = 'B';                           // t is a COPY; s unchanged
reverse(s.begin(), s.end());
cout << s << " " << t << "\n";                      // edcbA ABcde
```

```java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) sb.append((char) ('a' + i));   // amortized O(1)
sb.setCharAt(0, 'A');
String s = sb.toString();                                   // O(n) snapshot
String slow = "";
for (int i = 0; i < 5; i++) slow += i;                      // O(n) per += : O(n^2) total
System.out.println(s + " " + sb.reverse() + " " + slow);    // -> Abcde edcbA 01234
```

```python
parts = []
for i in range(5):
    parts.append(chr(ord('a') + i))
s = ''.join(parts)                        # O(total length)
chars = list(s); chars[0] = 'A'           # mutate via a list
s2 = ''.join(chars)
print(s, s2, s2[::-1])                    # abcde Abcde edcbA
```

**Traps:** C++ `std::string` is mutable, and `s += c` is amortized O(1), but `s = s + c` copies (O(n)). Java `String`
is immutable, and `+=` in a loop is O(n^2). Use `StringBuilder`, and call `toString()` once at the end. Python `str`
is immutable. CPython sometimes optimizes `s += c`, but that isn't guaranteed. Use a list and `''.join`. Python
`s[i] = 'x'` raises `TypeError`.

---

## 11. Substring complexity

```cpp
string s = "interview";
string sub = s.substr(2, 4);               // (pos, LENGTH) -> "terv", O(k) copy
string_view sv(s);                         // C++17: O(1) non-owning view
string_view part = sv.substr(2, 4);        // O(1), no copy
cout << sub << " " << part << " " << s.substr(5) << "\n";   // terv terv view
```

```java
String s = "interview";
String sub = s.substring(2, 6);            // (begin, END exclusive) -> "terv", O(k) copy since Java 7u6
boolean same = s.regionMatches(2, "terv", 0, 4);   // compare without creating a substring
System.out.println(sub + " " + same + " " + s.substring(5));   // -> terv true view
```

```python
s = "interview"
sub = s[2:6]                               # [start, end) -> 'terv', O(k) copy
mv = memoryview(b"interview")[2:6]         # O(1) view, bytes only
print(sub, s[5:], s[-4:], bytes(mv))       # terv view view b'terv'
```

**Traps:** C++ `substr(pos, len)` takes a **length**, while Java's `substring(begin, end)` and Python's `s[a:b]` take an
**end index**. C++ throws `out_of_range` if `pos > size()`. Java throws if `end > length()`. Python slices clamp
silently. All three copy in O(k), so comparing many substrings in a loop is O(n * k). Pass indices around, or use
hashing or `string_view`. In C++, `s.find(t)` and Java's `s.indexOf(t)` / Python's `t in s` are not guaranteed linear. Use KMP or Z
when the worst case matters.

---

## 12. char and int conversion

```cpp
char c = 'c';
int idx = c - 'a';                         // 2
char nxt = 'a' + 3;                        // 'd' (implicit int -> char)
int d = '7' - '0';                         // 7
string num = to_string(42);
int back = stoi("-42");
cout << idx << nxt << d << num << back << (int)'A' << "\n";   // 2d742-4265
```

```java
char c = 'c';
int idx = c - 'a';                         // 2
char nxt = (char) ('a' + 3);               // 'd' : the cast is REQUIRED
int d = '7' - '0';                         // 7
String num = String.valueOf(42);           // or Integer.toString(42), "" + 42
int back = Integer.parseInt("-42");
System.out.println("" + idx + nxt + d + num + back + (int) 'A');   // -> 2d742-4265
```

```python
c = 'c'
idx = ord(c) - ord('a')                    # 2
nxt = chr(ord('a') + 3)                    # 'd'
d = int('7')                               # 7
num, back = str(42), int('-42')
print(idx, nxt, d, num, back, ord('A'))    # 2 d 7 42 -42 65
```

**Traps:** Python has no char type: a char is a length-1 `str`, so you need `ord`/`chr`. Java's `char + int` is an `int`. Printing
`'a' + 1` gives `98`, and assigning it back to `char` needs a cast. C++ `char` may be signed, so bytes >= 128 become
negative indices: cast to `unsigned char` before you use one as an array index. Java's `char` is an unsigned 16-bit value.

---

## 13. Integer division and modulo with negatives

```cpp
cout << -7 / 2 << " " << -7 % 2 << " " << 7 % -2 << "\n";   // -3 -1 1   (truncate toward zero)
int m = 5, a = -12;
int pos = ((a % m) + m) % m;                                  // 3  (non-negative mod)
cout << pos << "\n";
```

```java
System.out.println(-7 / 2 + " " + -7 % 2 + " " + 7 % -2);     // -> -3 -1 1   (truncate toward zero)
System.out.println(Math.floorDiv(-7, 2) + " " + Math.floorMod(-12, 5));   // -> -4 3
```

```python
print(-7 // 2, -7 % 2, 7 % -2)            # -4 1 -1   (floor; % takes the sign of the divisor)
print(divmod(-12, 5), (-12) % 5)          # (-3, 3) 3
import math
print(int(-7 / 2), math.trunc(-7 / 2))    # -3 -3   truncation via float: OK only for |values| < 2**53
print(-(-7 // 2), -(7 // -2))             # 4 4     both are ceil(7 / 2)
```

**Traps:** C++ and Java truncate toward zero, so `%` can be negative. Python floors, so `%` takes the sign of the divisor.
Circular-array indices and prefix-sum mod counts (subarray sums divisible by k) need a non-negative remainder
in C++ and Java: use `((a % m) + m) % m` or `Math.floorMod`. In Python, `int(a / b)` goes through a float and loses
precision above 2^53. For truncating division, use `math.trunc` only on small values, or `a // b` with a sign fix.
Ceiling of non-negative values: `(a + b - 1) / b` in C++/Java, `-(-a // b)` in Python.

---

## 14. Overflow

```cpp
int a = 100000, b = 100000;
long long wrong = a * b;                 // int * int overflows FIRST (UB), then widens
long long right = (long long)a * b;      // 10000000000
vector<int> v = {INT_MAX, 1};
long long s = accumulate(v.begin(), v.end(), 0LL);   // 0LL: long long accumulator (0 would overflow)
cout << right << " " << s << " " << LLONG_MAX << "\n";   // 10000000000 2147483648 9223372036854775807
```

```java
int a = 100_000, b = 100_000;
long wrong = a * b;                      // 1410065408: wrapped (defined behavior), then widened
long right = (long) a * b;               // 10000000000
long s = Arrays.stream(new int[]{Integer.MAX_VALUE, 1}).asLongStream().sum();
System.out.println(wrong + " " + right + " " + s + " " + (Integer.MAX_VALUE + 1));
// -> 1410065408 10000000000 2147483648 -2147483648
System.out.println(Math.multiplyExact(3L, 4L));   // -> 12 ; throws ArithmeticException on overflow
```

```python
a = b = 100_000
print(a * b, 2 ** 100)                   # 10000000000 1267650600228229401496703205376 (arbitrary precision)
x = (2 ** 31 - 1) + 1
wrapped = (x + 2 ** 31) % 2 ** 32 - 2 ** 31   # simulate 32-bit wraparound when a problem requires it
print(wrapped)                           # -2147483648
```

**Traps:** In C++, signed overflow is **undefined behavior**: the compiler can assume it never happens. Unsigned arithmetic wraps.
`accumulate(v.begin(), v.end(), 0)` accumulates in `int` because the type comes from the `0`. Use `0LL`. In Java, overflow
wraps silently. `IntStream.sum()` returns `int`. `Math.addExact`/`multiplyExact`/`toIntExact` throw on overflow.
In Python, ints never overflow (big ints get slower), but problems that ask for "32-bit signed results"
(reverse integer, atoi) need explicit range checks. In both C++ and Java, the result type is set by the operands, not
by the variable you assign to.

---

## 15. Bit operations

```cpp
unsigned x = 22;                                    // 10110
cout << __builtin_popcount(x) << " " << __builtin_ctz(x) << " " << 31 - __builtin_clz(x) << "\n";  // 3 1 4
long long big = 1LL << 40;                          // 1 << 40 would be UB (int shift >= width)
cout << __builtin_popcountll(big) << " " << (-8 >> 1) << " " << ((unsigned)-8 >> 1) << "\n";   // 1 -4 2147483644
bitset<8> bs(22);
cout << bs << " " << bs.count() << " " << (x & -x) << "\n";   // 00010110 3 2
```

```java
int x = 22;
System.out.println(Integer.bitCount(x) + " " + Integer.numberOfTrailingZeros(x) + " "
        + (31 - Integer.numberOfLeadingZeros(x)));                         // -> 3 1 4
long big = 1L << 40;
System.out.println(Long.bitCount(big) + " " + (-8 >> 1) + " " + (-8 >>> 1) + " " + (1 << 32));  // -> 1 -4 2147483644 1
System.out.println(Integer.toBinaryString(x) + " " + (x & -x) + " " + Integer.toBinaryString(-8 >>> 28));  // -> 10110 2 1111
```

```python
x = 22
print(x.bit_count(), (x & -x).bit_length() - 1, x.bit_length() - 1)   # 3 1 4   (bit_count: 3.10+)
print(bin(x), bin(x).count('1'), -8 >> 1, (-8 & 0xFFFFFFFF) >> 1)      # 0b10110 3 -4 2147483644
print(~5, bin(-5 & 0xFF), 1 << 100 > 0)                                # -6 0b11111011 True
```

**Traps:** C++ `__builtin_ctz(0)` and `__builtin_clz(0)` are **undefined**. Java's `numberOfTrailingZeros(0)` is 32. In C++, shifting
by >= the bit width is UB. In Java the shift count is masked (`1 << 32 == 1`). In Python, shifts are unbounded.
Java's `>>>` is the logical shift. C++ gets one by shifting an `unsigned`. Python has no logical shift, so mask first
(`x & 0xFFFFFFFF`). Python negative numbers act like infinitely many leading 1s: `bin(-5)` is `'-0b101'`, not two's
complement. In every language, `&`, `|` and `^` bind **looser than** `==`, so write `(x & 1) == 0`.

---

## 16. Infinity values

```cpp
const int INF = 1e9;                         // safe: INF + INF fits in int (2e9 < 2^31 - 1)
const long long LINF = 1e18;                 // or LLONG_MAX / 4
int imax = INT_MAX;                          // numeric_limits<int>::max()
double dinf = numeric_limits<double>::infinity();
cout << INF + INF << " " << (imax + 0LL + 1) << " " << (dinf > 1e308) << "\n";   // 2000000000 2147483648 1
```

```java
final int INF = 1_000_000_000;               // or Integer.MAX_VALUE / 2
final long LINF = Long.MAX_VALUE / 4;
int imax = Integer.MAX_VALUE;
double dinf = Double.POSITIVE_INFINITY;
System.out.println((INF + INF) + " " + (imax + 1) + " " + (dinf > 1e308));   // -> 2000000000 -2147483648 true
```

```python
import math
INF = float('inf')                           # or math.inf
print(INF > 10 ** 100, INF + 1 == INF, min(3, INF))   # True True 3
BIG = 10 ** 18                               # int sentinel if you want to stay with ints
print(type(INF), math.isinf(INF), BIG)
```

**Traps:** Using `INT_MAX` / `Integer.MAX_VALUE` as "unreachable" and then adding an edge weight overflows to a large negative
number, so relaxation picks it as the best path. Use `1e9` / `MAX / 2`, or skip relaxation when `dist == INF`. Python's
`float('inf')` mixes with ints, but the result becomes a float: `INF // 2` is `inf`, and `int(INF)` raises. `1e9` in C++/Java
is a `double` literal, so `int INF = 1e9;` works in C++ (implicit conversion) but **not** in Java. Write `1_000_000_000` there.

---

## 17. 2D array initialization

```cpp
int n = 2, m = 3;
vector<vector<int>> g(n, vector<int>(m, 0));        // each row is its own copy
vector<vector<long long>> dp(n + 1, vector<long long>(m + 1, -1));
g[0][0] = 5;
int raw[2][3] = {};                                  // fixed-size, zeroed
cout << g[1][0] << " " << dp[2][3] << " " << raw[1][2] << "\n";   // 0 -1 0
```

```java
int n = 2, m = 3;
int[][] g = new int[n][m];                           // zero-filled, independent rows
long[][] dp = new long[n + 1][m + 1];
for (long[] row : dp) Arrays.fill(row, -1);          // Arrays.fill on a 2D array does NOT work row-wise
g[0][0] = 5;
System.out.println(g[1][0] + " " + dp[2][3]);        // -> 0 -1
```

```python
n, m = 2, 3
g = [[0] * m for _ in range(n)]                      # independent rows
bad = [[0] * m] * n                                  # n references to the SAME row
bad[0][0] = 5
g[0][0] = 5
print(g, bad)                                        # [[5, 0, 0], [0, 0, 0]] [[5, 0, 0], [5, 0, 0]]
```

**Traps:** Python's `[[0] * m] * n` aliases every row to one list. This is the classic DP bug. Java's
`Arrays.fill(grid, new int[m])` aliases the same way, and `Arrays.fill(grid, 0)` on an `int[][]` doesn't compile.
C++ `vector(n, vector<int>(m))` copies the row value, so it's safe. Large fixed-size C++ arrays inside functions live
on the stack and can overflow it. Make them global or use a `vector`.

---

## 18. Swap, reverse, rotate

```cpp
vector<int> a = {1, 2, 3, 4, 5};
swap(a[0], a[4]);                            // 5 2 3 4 1
reverse(a.begin(), a.end());                 // 1 4 3 2 5
rotate(a.begin(), a.begin() + 2, a.end());   // LEFT-rotate by 2: 3 2 5 1 4
for (int x : a) cout << x << " ";
cout << "\n";
```

```java
int[] a = {1, 2, 3, 4, 5};
int t = a[0]; a[0] = a[4]; a[4] = t;                 // arrays: manual swap
for (int i = 0, j = a.length - 1; i < j; i++, j--) { t = a[i]; a[i] = a[j]; a[j] = t; }   // manual reverse
List<Integer> list = new ArrayList<>(List.of(1, 2, 3, 4, 5));
Collections.swap(list, 0, 4);
Collections.reverse(list);
Collections.rotate(list, -2);                         // NEGATIVE distance = left-rotate by 2
System.out.println(Arrays.toString(a) + " " + list); // -> [1, 4, 3, 2, 5] [3, 2, 5, 1, 4]
```

```python
a = [1, 2, 3, 4, 5]
a[0], a[4] = a[4], a[0]
a.reverse()                                  # in place; a[::-1] makes a copy
k = 2
a = a[k:] + a[:k]                            # left-rotate by k (copy)
from collections import deque
d = deque([1, 2, 3]); d.rotate(1)            # positive = RIGHT rotate -> deque([3, 1, 2])
print(a, d)                                  # [3, 2, 5, 1, 4] deque([3, 1, 2])
```

**Traps:** C++ `std::rotate(first, middle, last)` moves `middle` to the front, which is a **left** rotation. Java's
`Collections.rotate(list, d)` and Python's `deque.rotate(d)` rotate **right** for positive `d`. Java has no
`Arrays.reverse` or `swap` for primitive arrays. In-place rotation of an array in an interview: reverse all, then reverse
both parts (three reversals).

---

## 19. Prefix sums, accumulate, sum

```cpp
vector<int> a = {3, 1, 4, 1, 5};
vector<long long> pre(a.size() + 1, 0);
for (size_t i = 0; i < a.size(); i++) pre[i + 1] = pre[i] + a[i];   // pre[i] = sum of a[0..i)
vector<int> inc(a.size());
partial_sum(a.begin(), a.end(), inc.begin());                         // inclusive: 3 4 8 9 14
long long total = accumulate(a.begin(), a.end(), 0LL);
cout << pre[5] - pre[1] << " " << inc[2] << " " << total << "\n";     // 11 8 14
```

```java
int[] a = {3, 1, 4, 1, 5};
long[] pre = new long[a.length + 1];
for (int i = 0; i < a.length; i++) pre[i + 1] = pre[i] + a[i];
int[] inc = a.clone();
Arrays.parallelPrefix(inc, Integer::sum);                             // in-place inclusive scan: 3 4 8 9 14
long total = Arrays.stream(a).asLongStream().sum();
System.out.println((pre[5] - pre[1]) + " " + inc[2] + " " + total);  // -> 11 8 14
```

```python
from itertools import accumulate
a = [3, 1, 4, 1, 5]
pre = list(accumulate(a, initial=0))      # [0, 3, 4, 8, 9, 14]  (initial= since 3.8)
inc = list(accumulate(a))                 # [3, 4, 8, 9, 14]
print(pre[5] - pre[1], inc[2], sum(a))    # 11 8 14
```

**Traps:** Pick one convention (`pre[i]` = sum of the first i elements, length n+1) and use it everywhere. The sum of `a[l..r]` is then
`pre[r+1] - pre[l]`. In C++, `accumulate`'s result type comes from the initial value (`0` vs `0LL`), and `partial_sum`
writes in the element type. In Java, `IntStream.sum()` is `int`. Use `long[]` prefix arrays when n * max can pass 2^31.
In Python, `accumulate` returns an iterator, so wrap it in `list` to index it.

---

## 20. Permutations

```cpp
vector<int> p = {1, 2, 3};
sort(p.begin(), p.end());                      // start from the smallest to enumerate all
int count = 0;
do { count++; } while (next_permutation(p.begin(), p.end()));   // lexicographic; handles duplicates
vector<int> q = {1, 1, 2};
int dup = 0;
do { dup++; } while (next_permutation(q.begin(), q.end()));
cout << count << " " << dup << "\n";           // 6 3
```

```java
public class Perm {
    static boolean nextPermutation(int[] a) {         // same contract as std::next_permutation
        int i = a.length - 2;
        while (i >= 0 && a[i] >= a[i + 1]) i--;
        if (i < 0) { reverse(a, 0); return false; }
        int j = a.length - 1;
        while (a[j] <= a[i]) j--;
        int t = a[i]; a[i] = a[j]; a[j] = t;
        reverse(a, i + 1);
        return true;
    }
    static void reverse(int[] a, int from) {
        for (int i = from, j = a.length - 1; i < j; i++, j--) { int t = a[i]; a[i] = a[j]; a[j] = t; }
    }
    public static void main(String[] args) {
        int[] p = {1, 2, 3}; int count = 0;
        do { count++; } while (nextPermutation(p));
        int[] q = {1, 1, 2}; int dup = 0;
        do { dup++; } while (nextPermutation(q));
        System.out.println(count + " " + dup);       // -> 6 3
    }
}
```

```python
from itertools import permutations, combinations, product
print(len(list(permutations([1, 2, 3]))))        # 6
print(len(list(permutations([1, 1, 2]))))        # 6  (by POSITION: duplicates repeated)
print(len(set(permutations([1, 1, 2]))))         # 3
print(list(combinations([1, 2, 3], 2)), len(list(product('ab', repeat=2))))   # [(1, 2), (1, 3), (2, 3)] 4
```

**Traps:** C++ `next_permutation` returns `false` after the last permutation and leaves the range sorted ascending. If you don't
sort first, you only see the permutations after the starting one. It skips duplicate permutations. Python's
`itertools.permutations` works by position, so duplicate values produce repeated tuples. Java has no built-in, so write
`nextPermutation` or backtrack with a `used[]` array. In interviews, you're often expected to write next-permutation yourself anyway.

---

## 21. gcd / lcm

```cpp
// <numeric>, C++17
cout << gcd(12, 18) << " " << lcm(4, 6) << " " << gcd(0, 5) << " " << gcd(-12, 18) << "\n";   // 6 12 5 6
```

```java
public class G {
    static long gcd(long a, long b) { while (b != 0) { long t = a % b; a = b; b = t; } return Math.abs(a); }
    static long lcm(long a, long b) { return a / gcd(a, b) * b; }
    public static void main(String[] args) {
        System.out.println(gcd(12, 18) + " " + lcm(4, 6) + " " + gcd(0, 5) + " " + gcd(-12, 18)
                + " " + java.math.BigInteger.valueOf(12).gcd(java.math.BigInteger.valueOf(18)));   // -> 6 12 5 6 6
    }
}
```

```python
import math
print(math.gcd(12, 18), math.lcm(4, 6), math.gcd(0, 5), math.gcd(-12, 18), math.gcd(4, 6, 8))  # 6 12 5 6 2
```

**Traps:** Java has no `Math.gcd`, so write it (or use `BigInteger.gcd`, which is slow). C++ `std::gcd`/`lcm` are C++17 in `<numeric>`, and older
code uses the GCC builtin `__gcd`. Python's `math.lcm` and multi-argument `gcd` need 3.9+. Compute lcm as `a / gcd * b` so the
intermediate value stays small. Even so, the lcm of many numbers can overflow in C++ and Java.

---

## 22. Random

```cpp
mt19937 rng(42);                                          // seeded Mersenne Twister
uniform_int_distribution<int> dist(1, 6);                 // INCLUSIVE [1, 6]
int roll = dist(rng);
vector<int> v = {1, 2, 3, 4};
shuffle(v.begin(), v.end(), rng);
cout << (roll >= 1 && roll <= 6) << " " << v.size() << "\n";   // 1 4   (avoid rand() % n: biased, low quality)
```

```java
Random rnd = new Random(42);
int a = rnd.nextInt(6);                       // [0, 6)   EXCLUSIVE upper bound
int b = rnd.nextInt(1, 7);                    // [1, 7)   Java 17+ (RandomGenerator)
double d = rnd.nextDouble();                  // [0.0, 1.0)
List<Integer> v = new ArrayList<>(List.of(1, 2, 3, 4));
Collections.shuffle(v, rnd);
int c = java.util.concurrent.ThreadLocalRandom.current().nextInt(1, 7);
System.out.println((a < 6) + " " + (b >= 1 && b <= 6) + " " + (d < 1) + " " + v.size() + " " + (c >= 1));
// -> true true true 4 true
```

```python
import random
random.seed(42)
a = random.randint(1, 6)                      # INCLUSIVE [1, 6]
b = random.randrange(0, 6)                    # [0, 6) exclusive
v = [1, 2, 3, 4]
random.shuffle(v)
print(1 <= a <= 6, 0 <= b < 6, random.choice(v) in v, len(random.sample(v, 2)))  # True True True 2
```

**Traps:** The bounds differ: C++ `uniform_int_distribution(a, b)` and Python's `randint(a, b)` are **inclusive**. Java's `nextInt(n)`,
`nextInt(a, b)` and Python's `randrange` exclude the upper bound. Reservoir sampling ("replace with probability k/i") needs an index in `[0, i)`
(or `[1, i]`), so off-by-one errors here change the probabilities. Java's `Math.random()` gives a `double`, and `(int)(Math.random() * n)` works but
can't be seeded.

---

## 23. Recursion depth limits

```cpp
int depth(int n) { return n == 0 ? 0 : 1 + depth(n - 1); }
int main() { cout << depth(100000) << "\n"; }   // 100000: OK with the 8 MB default main-thread stack
```

```java
public class Deep {
    static int depth(int n) { return n == 0 ? 0 : 1 + depth(n - 1); }
    public static void main(String[] args) throws InterruptedException {
        System.out.println(depth(5_000));                          // fine on the default stack
        int[] out = new int[1];
        Thread t = new Thread(null, () -> out[0] = depth(1_000_000), "big", 1L << 28);   // 256 MB stack
        t.start(); t.join();
        System.out.println(out[0]);                                // -> 1000000
    }
}
```

```python
import sys
sys.setrecursionlimit(10 ** 6)          # default is 1000
def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)
print(depth(50_000))                    # 50000; much deeper can still crash the C stack (segfault)
```

**Traps:** The default limits are very different. C++ gets about 8 MB of stack (Linux/macOS main thread), so roughly 10^5-10^6 frames.
Java's default thread stack is about 512 KB-1 MB (roughly 10^4 frames), and it throws `StackOverflowError`. Python
stops at **1000** frames by default (`RecursionError`). DFS on a 10^5-node path graph or a degenerate tree is the usual failure.
Have an iterative version ready (an explicit stack, or iterative `find` in union-find).

---

## 24. Pass-by-value / reference semantics

```cpp
void byValue(vector<int> v) { v[0] = 99; }          // copies the whole vector: O(n)!
void byRef(vector<int>& v) { v[0] = 99; }           // modifies the caller's vector
void byConstRef(const vector<int>& v) { }           // no copy, read-only
int main() {
    vector<int> a = {1, 2};
    byValue(a); cout << a[0] << " ";                // 1
    byRef(a);   cout << a[0] << "\n";               // 99
}
```

```java
public class Pass {
    static void mutate(int[] arr) { arr[0] = 99; }          // the reference is copied; the object is shared
    static void rebind(int[] arr) { arr = new int[]{7}; }   // rebinding the local has no effect outside
    static void inc(int x) { x++; }                         // primitives are copied
    public static void main(String[] args) {
        int[] a = {1, 2};
        mutate(a); rebind(a);
        int x = 5; inc(x);
        System.out.println(a[0] + " " + x);                 // -> 99 5
    }
}
```

```python
def mutate(lst): lst[0] = 99            # shared object
def rebind(lst): lst = [7]              # local name only
def bad_default(x, acc=[]):             # default evaluated ONCE: shared across calls
    acc.append(x); return acc
a = [1, 2]; mutate(a); rebind(a)
print(a[0], bad_default(1), bad_default(2))   # 99 [1, 2] [1, 2]
```

**Traps:** C++ copies **by default**. Passing a `vector` or `string` without `&` in recursion is a hidden O(n) per call (TLE or MLE), so use
`const T&`. Java and Python always pass references to objects by value: mutation is visible to the caller, rebinding isn't. Java
primitives and Python ints/strs/tuples are effectively copied because they're immutable. Python's mutable default arguments persist across calls.
In backtracking, all three need an explicit copy when you save a path (`res.push_back(path)` copies in C++,
`new ArrayList<>(path)` in Java, `path[:]` in Python).

---

## 25. Equality and identity

```cpp
string s1 = "abc", s2 = string("ab") + "c";
const char* p1 = "abc"; char buf[] = "abc";
cout << (s1 == s2) << " " << (p1 == buf) << " " << (strcmp(p1, buf) == 0) << "\n";   // 1 0 1
vector<int> v1 = {1, 2}, v2 = {1, 2};
cout << (v1 == v2) << "\n";                                 // 1: containers compare by value
```

```java
Integer a = 127, b = 127, c = 128, d = 128;
System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));   // -> true false true   (cache is -128..127)
String s1 = "abc", s2 = new String("abc");
System.out.println((s1 == s2) + " " + s1.equals(s2));                // -> false true
int[] x = {1, 2}, y = {1, 2};
System.out.println(x.equals(y) + " " + Arrays.equals(x, y) + " " + List.of(1, 2).equals(Arrays.asList(1, 2)));  // -> false true true
Map<Integer, Integer> m = new HashMap<>(Map.of(1, 1000, 2, 1000));
System.out.println((m.get(1) == m.get(2)) + " " + m.get(1).equals(m.get(2)) + " " + (m.get(1).intValue() == m.get(2)));  // -> false true true
```

```python
a, b = 256, 256
c = int('1' * 30); d = int('1' * 30)     # two separately created big ints
print(a is b, c is d, c == d)            # True False True  (small ints -5..256 are cached; never use `is` for values)
print([1, 2] == [1, 2], [1, 2] is [1, 2], None is None)   # True False True
print(0.1 + 0.2 == 0.3, abs(0.1 + 0.2 - 0.3) < 1e-9)      # False True
```

**Traps:** In Java, `==` on boxed `Integer`/`Long` compares **references**. It happens to work for -128..127 (the cache), then breaks at 128.
That usually surfaces as `map.get(a) == map.get(b)` or `stack.peek() == queue.peek()`. In Java, `==` on `String` and arrays is identity too.
In C++, `==` on `std::string`/`vector` compares values, but on `char*` it compares pointers. In Python, `==` is value equality and
`is` is identity. Use `is` only with `None`. Floating-point `==` is fragile in every language, so compare with an epsilon.

---

## 26. Iterator invalidation / concurrent modification

```cpp
vector<int> v = {1, 2, 3, 4, 5, 6};
for (auto it = v.begin(); it != v.end(); ) {
    if (*it % 2 == 0) it = v.erase(it);      // erase returns the next valid iterator
    else ++it;
}
v.erase(remove_if(v.begin(), v.end(), [](int x) { return x == 3; }), v.end());   // erase-remove idiom, O(n)
unordered_map<int,int> m = {{1, 1}, {2, 2}, {3, 3}};
for (auto it = m.begin(); it != m.end(); ) it = (it->first == 2) ? m.erase(it) : next(it);
cout << v.size() << " " << m.size() << "\n";  // 2 2
```

```java
List<Integer> v = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
try {
    for (int x : v) if (x % 2 == 0) v.remove(Integer.valueOf(x));   // structural change inside for-each
} catch (ConcurrentModificationException e) { System.out.println("CME"); }
v = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
v.removeIf(x -> x % 2 == 0);                                  // safe
Iterator<Integer> it = v.iterator();
while (it.hasNext()) if (it.next() == 3) it.remove();         // safe
Map<Integer, Integer> m = new HashMap<>(Map.of(1, 1, 2, 2, 3, 3));
m.entrySet().removeIf(e -> e.getKey() == 2);
for (Map.Entry<Integer, Integer> e : m.entrySet()) e.setValue(e.getValue() * 10);   // value updates are fine
System.out.println(v + " " + m);                              // -> CME  then  [1, 5] {1=10, 3=30}
```

```python
v = [1, 2, 3, 4, 5, 6]
for x in v:
    if x % 2 == 0:
        v.remove(x)                          # no error, but it SKIPS elements: wrong in general
v = [x for x in [1, 2, 3, 4, 5, 6] if x % 2 and x != 3]   # build a new list instead
d = {1: 1, 2: 2, 3: 3}
try:
    for k in d:
        if k == 2: del d[k]
except RuntimeError as e:
    print('RuntimeError:', e)                # dictionary changed size during iteration
for k in list(d):                            # iterate over a snapshot of the keys
    if k == 2: del d[k]
print(v, d)                                  # [1, 5] {1: 1, 3: 3}
```

**Traps:** In C++, `vector::push_back` can reallocate and invalidate **all** iterators, pointers and references (including `&v[0]` you
saved earlier). `erase` invalidates from the erased point on. In `unordered_map`, `erase` invalidates only the erased iterator, but
an insert that triggers a rehash invalidates all iterators. `map`/`set` iterators stay valid except the erased one. In Java, a structural change
during for-each throws `ConcurrentModificationException`, even in single-threaded code. In Python, removing from a list while iterating
silently skips elements, and changing a dict's size during iteration raises `RuntimeError`.

---

## 27. null / None / empty handling

```cpp
vector<int> v;
if (!v.empty()) cout << v.back();            // back()/front() on empty: UB, no exception
int* p = nullptr;
optional<int> best;                          // C++17 "maybe a value"
if (!best) best = 5;
map<int,int> m;
auto it = m.find(3);
cout << (p == nullptr) << " " << *best << " " << (it == m.end()) << "\n";   // 1 5 1
```

```java
Map<String, Integer> m = new HashMap<>();
Integer maybe = m.get("x");                       // null
// int bad = m.get("x");                          // NullPointerException at unboxing
int safe = m.getOrDefault("x", 0);
TreeSet<Integer> ts = new TreeSet<>(List.of(1, 5));
Integer c = ts.ceiling(9);                        // null: no element >= 9
String s = null;
System.out.println(maybe + " " + safe + " " + (c == null) + " " + Objects.equals(s, null) + " " + "x".equals(s));
// -> null 0 true true false   ("x".equals(s) is null-safe; s.equals("x") would throw)
Optional<Integer> mx = List.of(3, 7).stream().max(Integer::compare);
System.out.println(mx.orElse(-1));                // -> 7
```

```python
d = {}
maybe = d.get('x')                       # None
print(maybe is None, d.get('x', 0))      # True 0
v = []
print(v[-1] if v else 'empty', max(v, default=-1), min([], default=None))   # empty -1 None
```

**Traps:** C++ has no null for values. Empty-container access (`front`, `back`, `top`, `*begin()`) is UB, so check `empty()`. Java
`null` shows up from `Map.get`, `TreeSet.ceiling/floor/higher/lower`, `Deque.peek/poll`, `PriorityQueue.peek/poll`, and
`TreeMap.firstEntry`. Unboxing any of them into a primitive throws an NPE. `ArrayDeque` and `TreeMap` keys reject `null`
entirely. Python: `max([])` raises `ValueError` unless you pass `default=`. `None` compared with `<` raises `TypeError`, and `if x:`
treats `0` and `""` as false. Use `if x is not None:` when 0 is a valid value.

---

## 28. Min / max / count / sum of a collection

```cpp
vector<int> v = {4, 2, 9, 2};
int mx = *max_element(v.begin(), v.end());
int idx = min_element(v.begin(), v.end()) - v.begin();      // first min index
int c = count(v.begin(), v.end(), 2);
long long s = accumulate(v.begin(), v.end(), 0LL);
auto [lo, hi] = minmax_element(v.begin(), v.end());
cout << mx << idx << c << s << *lo << *hi << " " << max({1, 5, 3}) << "\n";   // 9121729 5
```

```java
int[] v = {4, 2, 9, 2};
int mx = Arrays.stream(v).max().getAsInt();
long c = Arrays.stream(v).filter(x -> x == 2).count();
long s = Arrays.stream(v).asLongStream().sum();
List<Integer> list = List.of(4, 2, 9, 2);
int mn = Collections.min(list);
int freq = Collections.frequency(list, 2);
System.out.println("" + mx + c + s + mn + freq + " " + Math.max(1, Math.max(5, 3)));   // -> 921722 5
```

```python
v = [4, 2, 9, 2]
print(max(v), v.index(min(v)), v.count(2), sum(v), max(1, 5, 3))   # 9 1 2 17 5
print(max(['bb', 'a', 'ccc'], key=len))                          # ccc
```

**Traps:** In C++, `*max_element` on an empty range dereferences `end()` (UB). In Java, streams return `OptionalInt`, and `getAsInt()`
throws on empty. `Math.max` takes exactly two arguments, and streams are slower than a plain loop (fine in interviews, but note it). In Python, `max`/`min`
on empty raise `ValueError` without `default=`. `list.index` is O(n) and raises if the value is missing.

---

## 29. Split, join, parse

```cpp
string line = "a,b,,c";
vector<string> parts; string tok;
stringstream ss(line);
while (getline(ss, tok, ',')) parts.push_back(tok);          // [a, b, "", c]
stringstream ws("  10 20  30 ");
int x, sum = 0; while (ws >> x) sum += x;                    // whitespace-separated ints
string joined;
for (size_t i = 0; i < parts.size(); i++) joined += (i ? "|" : "") + parts[i];
cout << parts.size() << " " << sum << " " << joined << "\n";   // 4 60 a|b||c
```

```java
String line = "a,b,,c";
String[] parts = line.split(",");                                  // regex; trailing empties dropped
int sum = 0;
for (String t : "  10 20  30 ".trim().split("\\s+")) sum += Integer.parseInt(t);
String joined = String.join("|", parts);
System.out.println(parts.length + " " + sum + " " + joined);      // -> 4 60 a|b||c
```

```python
line = "a,b,,c"
parts = line.split(',')                 # literal separator, keeps empties: ['a', 'b', '', 'c']
total = sum(map(int, "  10 20  30 ".split()))   # split() with no argument: any whitespace, no empties
print(len(parts), total, '|'.join(parts))       # 4 60 a|b||c
```

**Traps:** Java's `split` takes a **regex** (escape `.` and `|`) and drops trailing empty strings unless you pass `limit = -1`. A leading separator
still produces a leading `""`. Python's `split(',')` is literal and keeps all empties, while `split()` with no argument collapses whitespace.
C++ has no `split`. Use `getline` with a delimiter, or `>>` for whitespace. `getline` doesn't yield a trailing empty token after a final comma.

---

## 30. Summary table of the most common traps

| Topic | C++ | Java | Python |
|---|---|---|---|
| default heap | max | min | min |
| `-7 / 2`, `-7 % 2` | -3, -1 | -3, -1 | -4, 1 |
| overflow | UB (signed) | wraps | none |
| missing map key read | inserts default | `null` | `KeyError` (`defaultdict` inserts) |
| default sort stability | `sort` unstable | objects stable, primitives n/a | stable |
| substring args | `(pos, len)` | `(begin, end)` | `[begin:end]` |
| string mutation | mutable | immutable (`StringBuilder`) | immutable (`list` + `join`) |
| lower_bound | `lower_bound` iterator | write it / `TreeSet.ceiling` value / `binarySearch` `-(ins)-1` | `bisect_left` index |
| multiset delete one | `erase(find(x))` | `TreeMap` count-- | `SortedList.remove` / list `pop(bisect_left)` |
| pair key in hash map | custom hash needed | record / `List` / packed long | tuple |
| equality | value for containers | `.equals` (`==` is identity, `Integer` cache to 127) | `==` value, `is` identity |
| recursion depth | ~10^5+ | ~10^4 | 1000 by default |
| logical right shift | `unsigned >>` | `>>>` | mask then `>>` |
| popcount | `__builtin_popcount` | `Integer.bitCount` | `int.bit_count()` |
| gcd | `std::gcd` | write it | `math.gcd` |
| random int inclusive | `uniform_int_distribution(a,b)` | `nextInt(a, b + 1)` | `randint(a, b)` |
| rotate positive k | `std::rotate` is left | `Collections.rotate` is right | `deque.rotate` is right |
| modify while iterating | iterator invalidation (UB) | `ConcurrentModificationException` | skips / `RuntimeError` |
