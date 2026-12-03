# 01 - C++17 Language Guide for Coding Interviews

The C++ you need to write every solution in `02-concepts/`, in the order you need it.
Each section has a short explanation, an idiomatic snippet, the gotchas, and a
**Compared to Java / Python** note.

Conventions: snippets assume the headers they name plus `using namespace std;` (fine in an
interview, never in a header file). On GCC pads `#include <bits/stdc++.h>` pulls in everything;
on macOS clang it does not exist.

## Contents

1. [Basics: types, auto, references, control flow](#1-basics)
2. [Containers: vector, array, deque, stack, queue, list, pair/tuple](#2-containers)
3. [Hash maps and hash sets](#3-hash-maps-and-hash-sets)
4. [Strings and characters](#4-strings-and-characters)
5. [Sorting and comparators](#5-sorting-and-comparators)
6. [Binary search in the STL](#6-binary-search-in-the-stl)
7. [Heaps: priority_queue](#7-heaps-priority_queue)
8. [Ordered maps and sets (map, set, multiset)](#8-ordered-maps-and-sets)
9. [Lambdas, recursion and memoization](#9-lambdas-recursion-and-memoization)
10. [Graph representation](#10-graph-representation)
11. [Bit manipulation](#11-bit-manipulation)
12. [Numeric limits, overflow, division, modulo](#12-numeric-limits-overflow-division-modulo)
13. [Other algorithms: accumulate, iota, unique, permutations, gcd, random](#13-other-algorithms)
14. [Classes for design problems: LRU, iterators, Trie, DSU](#14-classes-for-design-problems)
15. [I/O and testing your code](#15-io-and-testing-your-code)
16. [Interview-day idioms and pitfalls](#16-interview-day-idioms-and-pitfalls)

---

## 1. Basics

### 1.1 Types you actually use

| Type | Size (typical 64-bit) | Range | Use for |
|------|------|------|------|
| `int` | 32 bit | about +-2.1e9 (`INT_MAX` = 2147483647) | indices, counts, values up to 1e9 |
| `long long` | 64 bit | about +-9.2e18 (`LLONG_MAX`) | sums, products, anything that can exceed 2^31 |
| `unsigned` / `uint64_t` | 32 / 64 bit | wraps mod 2^n (defined) | hashing, bit tricks |
| `size_t` | 64 bit unsigned | | what `.size()` returns |
| `double` | 64 bit IEEE | ~15-16 significant digits | geometry, averages |
| `char` | 8 bit, signedness implementation-defined | | characters |
| `bool` | | | flags |

```cpp
#include <vector>
#include <string>
using namespace std;

void basics() {
    int n = 5;
    long long big = 1LL * n * 1'000'000'000;   // digit separators are C++14
    auto x = 3.0;                               // double
    auto& ref = n;                              // reference, alias of n
    const auto& cref = n;                       // read-only alias
    vector<int> v = {3, 1, 2};
    for (int e : v) (void)e;                    // copy of each element
    for (int& e : v) e *= 2;                    // modify in place
    for (const auto& e : v) (void)e;            // no copy, read-only (use for strings/vectors)
    (void)big; (void)x; (void)ref; (void)cref;
}
```

Gotchas:
- `auto` drops references and top-level `const`: `auto a = v[0];` is a copy. Use `auto&` to mutate.
- `v.size()` is unsigned. `v.size() - 1` when `v` is empty is `18446744073709551615`, so
  `for (int i = 0; i < v.size() - 1; i++)` on an empty vector runs "forever". Write
  `i + 1 < (int)v.size()` or cast once: `int n = v.size();`.
- Comparing `int` with `size_t` (`i < v.size()` with negative `i`) converts `i` to unsigned; `-1 < v.size()` is **false**.
- Uninitialized locals (`int x;`) hold garbage. Globals and `static` are zero-initialized.

### 1.2 Pass by value vs reference

C++ copies arguments by default, including whole vectors and strings.

```cpp
#include <vector>
using namespace std;

int sumCopy(vector<int> v) { int s = 0; for (int x : v) s += x; return s; }        // O(n) copy every call
int sumRef(const vector<int>& v) { int s = 0; for (int x : v) s += x; return s; }  // no copy
void fill7(vector<int>& v) { for (int& x : v) x = 7; }                              // caller sees changes
```

In recursion (DFS, backtracking) passing `vector<int> path` by value silently turns an O(n)
algorithm into O(n^2) memory/time. Pass `vector<int>& path` and undo changes (push/pop).

Returning a local `vector` by value is cheap (move or copy elision), so `return result;` is fine.

**Compared to Java / Python:** Java and Python pass *references by value*: the callee can mutate
the caller's list/array but cannot rebind the caller's variable. There is no way to accidentally
deep-copy a list by passing it. Primitives (`int`) in Java and immutable values (`int`, `str`, `tuple`)
in Python behave like C++ pass-by-value. C++ `const T&` is roughly what Java/Python always do,
minus the ability to mutate.

### 1.3 Structured bindings (C++17)

```cpp
#include <map>
#include <string>
#include <tuple>
#include <utility>
using namespace std;

void bindings() {
    map<string, int> freq = {{"a", 1}, {"b", 2}};
    for (auto& [word, cnt] : freq) cnt++;            // cnt is a reference into the map
    pair<int, int> p = {1, 2};
    auto [a, b] = p;                                  // copies
    tuple<int, int, int> t = {1, 2, 3};
    auto [x, y, z] = t;
    int u, w;
    tie(u, w) = p;                                    // pre-C++17 way; assigns existing vars
    (void)a; (void)b; (void)x; (void)y; (void)z; (void)u; (void)w;
}
```

Gotcha: structured bindings cannot be captured by lambdas in C++17 (allowed in C++20). Copy into a
named variable first if you need it in a lambda.

**Compared to Java / Python:** Python has tuple unpacking (`a, b = p`, `for k, v in d.items()`).
Java 17 has no destructuring; use `e.getKey()` / `e.getValue()` or `int[] p = ...; p[0], p[1]`
(records + pattern matching for records arrive in Java 21).

---

## 2. Containers

### 2.1 `vector` - the default container

```cpp
#include <vector>
#include <algorithm>
using namespace std;

void vectors() {
    vector<int> a;                         // empty
    vector<int> b(5);                      // 5 zeros
    vector<int> c(5, -1);                  // 5 copies of -1
    vector<vector<int>> grid(3, vector<int>(4, 0));   // 3x4 zeros
    vector<vector<vector<long long>>> dp3(2, vector<vector<long long>>(3, vector<long long>(4, -1)));
    a.push_back(1); a.emplace_back(2);     // amortized O(1)
    a.pop_back();                          // O(1); UB on empty
    int last = a.back(), first = a.front(); // UB on empty
    a.reserve(100);                        // pre-allocate, avoids reallocations
    a.resize(10);                          // grow (fills 0) or shrink
    a.insert(a.begin(), 9);                // O(n)
    a.erase(a.begin() + 1);                // O(n)
    a.assign(4, 0);                        // reset to 4 zeros
    a.clear();                             // size 0, capacity kept
    bool e = a.empty();
    grid[1][2] = 5;
    (void)last; (void)first; (void)e; (void)b; (void)c; (void)dp3;
}
```

Gotchas:
- `v[i]` is unchecked: out of bounds is undefined behavior, not an exception. `v.at(i)` checks
  and throws `std::out_of_range` (useful while debugging).
- `push_back` may reallocate, invalidating **all** iterators, pointers and references into the
  vector. Never keep `int& r = v[0];` across a `push_back`.
- `vector<bool>` is a bit-packed specialization: `auto& x = vb[i]` does not compile, elements are
  proxies. Use `vector<char>` or `vector<int>` if you need references or speed.
- `vector<int> v(n)` then `push_back` appends after the n zeros. Choose `reserve(n)` + `push_back`
  or `v(n)` + `v[i] =`, not both.

Reset a DP table between test cases: `for (auto& row : dp) fill(row.begin(), row.end(), -1);` or
reassign `dp.assign(n, vector<int>(m, -1));`.

`memset(arr, 0, sizeof arr)` / `memset(arr, -1, sizeof arr)` works on C arrays and only for byte
patterns `0`, `-1` (and `0x3f` giving `0x3f3f3f3f` ~ 1.06e9 as "infinity"). `memset(v, 1, ...)` does **not**
set ints to 1.

**Compared to Java / Python:** Java `int[]` is fixed-size and zero-filled; `ArrayList<Integer>` is the
growable one (boxed, slower, nullable). `new int[3][4]` gives a 3x4 zero grid directly. Python `list` is
the dynamic array; `[[0]*4 for _ in range(3)]` is the grid. Trap: `[[0]*4]*3` makes 3 references to
**the same row**. Python and Java raise on out-of-bounds (`IndexError`, `ArrayIndexOutOfBoundsException`);
Python negative indices wrap (`a[-1]` is last), C++ `a[-1]` is UB.

### 2.2 `array`, C arrays, and fixed-size state

```cpp
#include <array>
#include <map>
using namespace std;

void arrays() {
    int cnt[26] = {};                      // zero-initialized C array
    array<int, 26> freq{};                 // value semantics, comparable, usable as map key
    map<array<int, 26>, int> groups;       // e.g. group anagrams by letter counts
    groups[freq]++;
    cnt[0]++;
}
```

`std::array` supports `==`, `<`, copying and `std::hash`-less use as a `map` key (not as an
`unordered_map` key without a custom hash).

**Compared to Java / Python:** Java `int[]` as a `HashMap` key uses identity hashing (two equal arrays are
different keys); use `Arrays.toString(cnt)` or `List<Integer>` as a key. Python uses `tuple(cnt)`.

### 2.3 `deque`, `stack`, `queue`

```cpp
#include <deque>
#include <stack>
#include <queue>
using namespace std;

void adapters() {
    deque<int> dq;
    dq.push_back(1); dq.push_front(0);     // O(1) both ends
    dq.pop_back(); dq.pop_front();
    dq.push_back(5);
    int f = dq.front(), b = dq.back(), m = dq[0];   // random access O(1)

    stack<int> st;                         // LIFO, default backed by deque
    st.push(1); int t = st.top(); st.pop();         // pop() returns void!

    queue<int> q;                          // FIFO
    q.push(1); int h = q.front(); q.pop();
    (void)f; (void)b; (void)m; (void)t; (void)h;
}
```

Gotchas:
- `pop()` returns `void` on `stack`, `queue`, `priority_queue`. Read `top()`/`front()` first.
- `top()`/`front()`/`pop()` on an empty adapter is UB (no exception). Always check `empty()`.
- `stack` and `queue` have no iteration and no `clear()`; use `st = {};` or a `vector`/`deque` directly.
- For a monotonic stack you often need to look below the top; use `vector<int>` as the stack
  (`back()`, `pop_back()`, index access). For a monotonic queue (sliding window max) use `deque<int>`.

**Compared to Java / Python:** Java: use `ArrayDeque<Integer>` for both stack (`push/pop/peek`, which work on
the **head**) and queue (`offer/poll/peek`); avoid legacy `Stack` (synchronized) and avoid `LinkedList`.
`ArrayDeque` rejects `null`. `poll()`/`peek()` return `null` when empty, `pop()`/`remove()` throw.
Python: list as stack (`append`, `pop()`), `collections.deque` as queue (`append`, `popleft()`);
`list.pop(0)` is O(n). Python and Java pop methods **return** the element.

### 2.4 `list` (doubly linked list)

Used for LRU/LFU caches because `splice` moves a node in O(1) and iterators to other elements stay valid.

```cpp
#include <list>
using namespace std;

void lists() {
    list<int> l = {1, 2, 3};
    auto it = next(l.begin());             // points at 2
    l.splice(l.begin(), l, it);            // move node "2" to front: 2 1 3, it still valid
    l.erase(it);                           // O(1) given iterator
    l.push_front(0); l.pop_back();
}
```

No random access: `l[i]` does not exist, `next(it, k)` is O(k), `std::sort` does not work (use `l.sort()`).

**Compared to Java / Python:** Java `LinkedList` has no public node handles, so removing a known node is O(n);
for LRU use `LinkedHashMap` or a hand-written node class. Python has no linked list in the stdlib;
use `OrderedDict` (`move_to_end`, `popitem(last=False)`) or hand-written nodes.

### 2.5 `pair` and `tuple`

```cpp
#include <utility>
#include <tuple>
#include <vector>
#include <algorithm>
using namespace std;

void pairs() {
    pair<int, int> p = {3, 4};
    auto q = make_pair(1, 2);
    bool less = q < p;                     // lexicographic: first, then second
    vector<pair<int, int>> v = {{2, 1}, {1, 5}, {1, 2}};
    sort(v.begin(), v.end());              // (1,2) (1,5) (2,1)
    tuple<int, int, int> t = {1, 2, 3};
    int mid = get<1>(t);
    (void)less; (void)mid;
}
```

Pairs and tuples compare lexicographically and are usable as `map`/`set` keys and in `priority_queue`.
They are **not** hashable by default (see 3.3).

**Compared to Java / Python:** Python tuples behave the same (compare, hashable). Java has no `Pair` in the
standard library; use `int[]` with an explicit comparator, a `record Pair(int a, int b)` (Java 16+,
auto `equals`/`hashCode` but not `Comparable`), or encode as `long`.

---

## 3. Hash maps and hash sets

### 3.1 `unordered_map` / `unordered_set`

```cpp
#include <unordered_map>
#include <unordered_set>
#include <string>
using namespace std;

void hashing() {
    unordered_map<string, int> cnt;
    cnt["apple"]++;                        // operator[] inserts 0 then increments
    cnt.insert({"pear", 3});               // does nothing if key exists
    cnt.emplace("fig", 1);
    cnt.try_emplace("fig", 99);            // C++17: no-op, key exists
    cnt.insert_or_assign("fig", 2);        // C++17: overwrite
    if (cnt.count("kiwi")) { /* present */ }          // 0 or 1
    auto it = cnt.find("apple");
    if (it != cnt.end()) it->second += 10;
    cnt.erase("pear");                     // by key, returns number erased
    for (auto& [k, v] : cnt) (void)v;      // iteration order is unspecified

    unordered_set<int> seen;
    bool inserted = seen.insert(5).second; // false if already present
    seen.erase(5);
    (void)inserted;
}
```

### 3.2 The `operator[]` trap

`m[k]` **inserts** `k` with a value-initialized value (0, "", empty vector) if missing. Reading
`if (m[k] > 0)` therefore grows the map. Consequences:
- Size changes: a "count distinct" via `m.size()` becomes wrong.
- Iterating the map while doing `m[other]` may rehash and invalidate the iterators.
- Does not compile on a `const unordered_map&` (use `find` or `at`).

Use `m.count(k)` / `m.find(k)` to test, and `m[k]` only when you mean "insert or update". C++20 adds
`m.contains(k)`; in C++17 use `count`.

### 3.3 Pairs, tuples, vectors as keys

`std::hash<pair<int,int>>` does not exist. Options, best first:

```cpp
#include <unordered_map>
#include <unordered_set>
#include <map>
#include <utility>
#include <cstdint>
#include <functional>
using namespace std;

// 1. Encode into one 64-bit integer (grid cells, (node, state) pairs).
long long key(int r, int c) { return (long long)r << 32 | (unsigned)c; }

// 2. Custom hash functor.
struct PairHash {
    size_t operator()(const pair<int, int>& p) const {
        uint64_t h = (uint64_t)(uint32_t)p.first << 32 | (uint32_t)p.second;
        // splitmix64 finalizer: good mixing, resists simple anti-hash tests
        h += 0x9e3779b97f4a7c15ULL;
        h = (h ^ (h >> 30)) * 0xbf58476d1ce4e5b9ULL;
        h = (h ^ (h >> 27)) * 0x94d049bb133111ebULL;
        return h ^ (h >> 31);
    }
};

void keys() {
    unordered_set<long long> visited;
    visited.insert(key(2, 3));
    unordered_map<pair<int, int>, int, PairHash> dist;
    dist[{2, 3}] = 7;
    map<pair<int, int>, int> ordered;      // 3. Just use an ordered map: O(log n), no hash needed
    ordered[{1, 1}] = 1;
}
```

For `vector<int>` or `string` composite keys, joining into a `string` (`to_string(a) + "," + to_string(b)`)
is simple and correct, at O(length) per hash.

### 3.4 Performance and worst case

- Average O(1), **worst case O(n)** per operation when many keys collide. With `std::hash<int>` being
  identity on libstdc++, adversarial inputs (multiples of the bucket count) can make it quadratic.
  The splitmix hash above fixes that.
- `reserve(n)` up front avoids rehashing; rehash invalidates iterators (not references/pointers to elements).
- If you only need keys in a small dense range (`'a'..'z'`, `0..1e5`), a `vector<int>`/`int[26]` is much faster.

**Compared to Java / Python:**
| | C++ | Java | Python |
|---|---|---|---|
| read missing key | `m[k]` inserts default; `find` doesn't | `get` returns `null` (unboxing NPE if assigned to `int`); `getOrDefault(k, 0)` | `d[k]` raises `KeyError`; `d.get(k, 0)`; `defaultdict(int)` inserts like C++ |
| increment | `m[k]++` | `m.merge(k, 1, Integer::sum)` | `d[k] = d.get(k, 0) + 1` or `Counter` |
| tuple key | needs hash functor | `record`, `List.of(a,b)`, or `long` encode; `int[]` uses identity (trap) | `tuple` works directly |
| worst case | O(n) | O(log n) since Java 8 if keys are `Comparable` (treeified buckets) | O(n) |
| order | unspecified | `HashMap` unspecified, `LinkedHashMap` insertion | `dict` keeps insertion order (3.7+) |

---

## 4. Strings and characters

### 4.1 `std::string` is mutable

```cpp
#include <string>
#include <algorithm>
using namespace std;

void strings() {
    string s = "hello";
    s[0] = 'H';                            // mutable, O(1)
    s += " world";                         // amortized O(len appended)
    s.push_back('!'); s.pop_back();
    string sub = s.substr(6, 5);           // (pos, count) -> "world", O(count) copy
    string tail = s.substr(6);             // to end
    size_t pos = s.find("wor");            // string::npos if absent
    if (s.find('z') == string::npos) { /* not found */ }
    s.insert(0, ">> ");                    // O(n)
    s.erase(0, 3);                         // erase(pos, count), O(n)
    reverse(s.begin(), s.end());
    string rep(3, 'a');                    // "aaa"
    bool eq = (sub == "world");            // content comparison
    int cmp = s.compare("abc");            // <0, 0, >0
    (void)tail; (void)pos; (void)rep; (void)eq; (void)cmp;
}
```

Gotchas:
- `substr(pos, len)` takes a **length**, not an end index (Java `substring(begin, end)` and Python `s[b:e]` take an end).
- `substr` copies: O(len) time and memory. Inside a loop over all substrings this is O(n^3). Compare
  in place with indices, or use `string_view` (C++17, non-owning, `substr` is O(1)) as long as the
  underlying string outlives it.
- `s = s + c` builds a new string: O(n) per step, O(n^2) total. `s += c` or `push_back` is amortized O(1).
- `s.find` returns `size_t`; storing it in `int` and comparing to `npos` breaks. Compare with `string::npos` directly.
- `"abc" + "def"` does not compile (two `const char*`); `string("abc") + "def"` does. `"abc" + 1` is pointer arithmetic ("bc").
- `s.size()` is O(1); `strlen` on a C string is O(n).

### 4.2 Characters and conversions

```cpp
#include <string>
#include <cctype>
using namespace std;

void chars() {
    char c = 'e';
    int idx = c - 'a';                     // 4: letter -> 0..25
    char back = 'a' + idx;                 // int -> char (implicit narrowing ok)
    int d = '7' - '0';                     // digit char -> 7
    char dc = '0' + 7;
    bool alpha = isalpha((unsigned char)c), digit = isdigit((unsigned char)'7');
    bool alnum = isalnum((unsigned char)c), space = isspace((unsigned char)' ');
    char up = toupper((unsigned char)c), low = tolower((unsigned char)'Q');
    int num = stoi("-42");                 // throws invalid_argument / out_of_range
    long long big = stoll("123456789012");
    string t = to_string(3.5);             // "3.500000"  (to_string(double) prints 6 decimals)
    string u = to_string(42);
    string one(1, c);                      // char -> string
    (void)back; (void)d; (void)dc; (void)alpha; (void)digit; (void)alnum; (void)space;
    (void)up; (void)low; (void)num; (void)big; (void)t; (void)u; (void)one;
}
```

`isdigit`, `tolower` etc. take an `int` that must be representable as `unsigned char` or EOF; passing a
negative `char` (non-ASCII byte) is UB, hence the casts. `toupper` returns `int`, so
`cout << toupper(c)` prints a number; assign to `char` first.

### 4.3 Splitting and parsing

```cpp
#include <sstream>
#include <string>
#include <vector>
using namespace std;

vector<string> splitWords(const string& s) {          // splits on any whitespace
    istringstream in(s); vector<string> out; string w;
    while (in >> w) out.push_back(w);
    return out;
}
vector<string> splitBy(const string& s, char delim) { // keeps empty fields
    vector<string> out; string cur; istringstream in(s);
    while (getline(in, cur, delim)) out.push_back(cur);
    return out;
}
string joinWith(const vector<string>& parts, const string& sep) {
    string r;
    for (size_t i = 0; i < parts.size(); i++) { if (i) r += sep; r += parts[i]; }
    return r;
}
```

`getline` drops a trailing empty field: splitting `"a,b,"` by `,` gives `["a","b"]`.

**Compared to Java / Python:** Java and Python strings are **immutable**: `s += c` in a loop is O(n^2);
use `StringBuilder` (Java) or `''.join(list)` (Python). Java `s.charAt(i)`, `s.substring(b, e)` (O(e-b) copy
since Java 7u6), `s.equals(t)` (never `==`), `c - 'a'` is `int`, `(char)('a' + 1)` needs a cast.
Python `ord(c) - ord('a')`, `chr(97)`, `s[b:e]` (O(e-b) copy), `s.split()`, `int("42")`, `str(42)`.
C++ is the only one where `s[i] = 'x'` works directly.

---

## 5. Sorting and comparators

### 5.1 `sort`, `stable_sort`, partial sorts

```cpp
#include <algorithm>
#include <vector>
#include <functional>
using namespace std;

void sorting() {
    vector<int> v = {5, 2, 9, 1};
    sort(v.begin(), v.end());                       // ascending, O(n log n), not stable
    sort(v.begin(), v.end(), greater<int>());       // descending
    sort(v.rbegin(), v.rend());                     // also descending
    vector<pair<int, int>> iv = {{1, 3}, {0, 2}};
    sort(iv.begin(), iv.end(), [](const pair<int,int>& a, const pair<int,int>& b) {
        return a.second < b.second;                 // by end time
    });
    stable_sort(iv.begin(), iv.end(), [](auto& a, auto& b) { return a.first < b.first; });
    partial_sort(v.begin(), v.begin() + 2, v.end()); // smallest 2 sorted at front, O(n log k)
    nth_element(v.begin(), v.begin() + 1, v.end()); // v[1] is what it would be if sorted, avg O(n)
}
```

- `std::sort` is introsort: O(n log n) worst case guaranteed (C++11), **not stable**.
- `stable_sort` keeps equal elements in input order; O(n log n) with a buffer, O(n log^2 n) without.
- Sort indices instead of data when you need original positions:
  `vector<int> idx(n); iota(idx.begin(), idx.end(), 0); sort(idx.begin(), idx.end(), [&](int i, int j){ return a[i] < a[j]; });`

### 5.2 Comparators must be a strict weak ordering

The comparator answers "must `a` come strictly before `b`?". Rules: `comp(a, a)` is false; if
`comp(a,b)` then `!comp(b,a)`; transitive; "equivalence" is transitive.

```cpp
#include <algorithm>
#include <vector>
#include <tuple>
using namespace std;

struct Person { int age; int height; };

void comparators() {
    vector<Person> ps = {{30, 170}, {25, 180}, {30, 160}};
    // Multi-key: age ascending, then height descending. tie() builds tuples of references.
    sort(ps.begin(), ps.end(), [](const Person& a, const Person& b) {
        return tie(a.age, b.height) < tie(b.age, a.height);
    });
    // WRONG: `<=` is not strict. With many equal elements std::sort may read past the end (UB/crash).
    // sort(v.begin(), v.end(), [](int a, int b) { return a <= b; });
}
```

The "largest number" trick (LC 179) comparator `a + b > b + a` on strings is a valid strict weak ordering.

Overloading `operator<` on a struct lets `sort`, `set`, `map`, `priority_queue` use it without a lambda:

```cpp
struct Edge {
    int u, v, w;
    bool operator<(const Edge& o) const { return w < o.w; }   // must be const
};
```

**Compared to Java / Python:** Java comparators return negative/zero/positive: `(a, b) -> Integer.compare(a[0], b[0])`
or `Comparator.comparingInt((int[] a) -> a[0]).thenComparingInt(a -> -a[1])`. Never `a - b`: it overflows for
values near +-2^31 (`Integer.MIN_VALUE - 1` wraps positive). `Arrays.sort(int[])` (dual-pivot quicksort) cannot take a
comparator; you need `Integer[]` or `int[][]`. Object sorts (`Arrays.sort(T[])`, `Collections.sort`, `List.sort`) are
TimSort and **stable**. Python `sort`/`sorted` are TimSort, **stable**, and take `key=` (`key=lambda p: (p.age, -p.height)`);
for a real two-argument comparator use `functools.cmp_to_key`. Python `reverse=True` keeps stability.

---

## 6. Binary search in the STL

On a **sorted** random-access range:

| Call | Returns | Meaning |
|------|---------|---------|
| `lower_bound(b, e, x)` | iterator to first element `>= x` | insertion point keeping order, left side |
| `upper_bound(b, e, x)` | iterator to first element `> x` | insertion point, right side |
| `equal_range(b, e, x)` | pair `{lower, upper}` | all copies of `x` |
| `binary_search(b, e, x)` | `bool` | presence only |

```cpp
#include <algorithm>
#include <vector>
#include <cassert>
using namespace std;

int main() {
    vector<int> a = {1, 3, 3, 3, 7};
    int lo = lower_bound(a.begin(), a.end(), 3) - a.begin();   // 1
    int hi = upper_bound(a.begin(), a.end(), 3) - a.begin();   // 4
    assert(lo == 1 && hi == 4 && hi - lo == 3);                // count of 3s
    assert(lower_bound(a.begin(), a.end(), 8) == a.end());     // not found -> end()
    // last element <= x: upper_bound - 1 (check it is not begin first)
    auto it = upper_bound(a.begin(), a.end(), 5);
    assert(it != a.begin() && *prev(it) == 3);
    // descending array: pass greater<>
    vector<int> d = {9, 7, 7, 2};
    assert(lower_bound(d.begin(), d.end(), 7, greater<int>()) - d.begin() == 1);
    // custom key: comparator(element, value)
    vector<pair<int,int>> iv = {{1, 10}, {4, 20}, {9, 30}};
    auto jt = lower_bound(iv.begin(), iv.end(), 4, [](const pair<int,int>& p, int x) { return p.first < x; });
    assert(jt - iv.begin() == 1);
}
```

Gotchas:
- On `set`/`map`/`multiset` call the **member** `s.lower_bound(x)` (O(log n)). `std::lower_bound(s.begin(), s.end(), x)`
  compiles but is O(n) because set iterators are not random access.
- Dereferencing the result without checking `!= end()` is UB.
- When the answer space is not an array (minimum capacity, k-th smallest in a matrix), write the loop by hand.
  The template used across `step05-binary-search/`:

```cpp
// Smallest x in [lo, hi] with ok(x) true, given ok is false...false true...true. Returns hi+1 if none.
template <class F> long long firstTrue(long long lo, long long hi, F ok) {
    long long ans = hi + 1;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;   // no overflow
        if (ok(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
    }
    return ans;
}
```

**Compared to Java / Python:** Python `bisect.bisect_left(a, x)` == `lower_bound` index, `bisect_right` == `upper_bound`
index; Python 3.10 adds `key=`. Java `Arrays.binarySearch(a, x)` / `Collections.binarySearch` return **some** index of
`x` (not necessarily the first when duplicates exist) or `-(insertionPoint) - 1` when absent; there is no
lower_bound in the library, so write the loop. For sorted sets use `TreeSet.ceiling(x)` (>= x), `higher(x)` (> x),
`floor(x)`, `lower(x)`, which return `null` when absent. Full side-by-side in `02-cross-language-comparison.md`.

---

## 7. Heaps: `priority_queue`

### 7.1 Max-heap by default

```cpp
#include <queue>
#include <vector>
#include <functional>
using namespace std;

void heaps() {
    priority_queue<int> maxh;                              // largest on top
    priority_queue<int, vector<int>, greater<int>> minh;   // smallest on top
    maxh.push(3); maxh.push(9); minh.push(3); minh.push(9);
    int big = maxh.top();  maxh.pop();                     // 9; pop returns void
    int small = minh.top(); minh.pop();                    // 3
    // pairs: compared lexicographically -> min-heap of (dist, node) for Dijkstra
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    pq.push({0, 1});
    auto [d, u] = pq.top(); pq.pop();
    // build from a range in O(n)
    vector<int> v = {4, 1, 7};
    priority_queue<int> h(v.begin(), v.end());
    (void)big; (void)small; (void)d; (void)u;
}
```

### 7.2 Custom comparator: it is "less than", so it looks backwards

`priority_queue` puts on top the element that is **largest** according to the comparator. A comparator
returning `a > b` therefore produces a **min**-heap.

```cpp
#include <queue>
#include <vector>
using namespace std;

struct Node { int dist, id; };

void customHeap() {
    auto cmp = [](const Node& a, const Node& b) { return a.dist > b.dist; };   // min by dist
    priority_queue<Node, vector<Node>, decltype(cmp)> pq(cmp);                 // pass cmp (C++17 lambdas aren't default-constructible)
    pq.push({5, 1}); pq.push({2, 2});
    // pq.top().id == 2
}

struct ByDist { bool operator()(const Node& a, const Node& b) const { return a.dist > b.dist; } };
priority_queue<Node, vector<Node>, ByDist> pq2;            // functor form: no constructor argument needed
```

### 7.3 No decrease-key, no erase: lazy deletion

`priority_queue` cannot update or remove an arbitrary element. Two standard workarounds:

```cpp
#include <queue>
#include <vector>
#include <climits>
using namespace std;

// 1. Dijkstra: push duplicates, skip stale entries on pop.
vector<long long> dijkstra(int n, const vector<vector<pair<int,int>>>& g, int src) {
    vector<long long> dist(n, LLONG_MAX);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;                         // stale entry
        for (auto [v, w] : g[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    return dist;
}
```

2. Use a `set<pair<int,int>>` (or `multiset`) as an indexed heap: `erase` the old pair then `insert` the new one,
both O(log n); `*s.begin()` is the min, `*s.rbegin()` the max. This is also how sliding-window median
and "two heaps with deletions" are written in C++.

Algorithms on a raw vector: `make_heap`, `push_heap`, `pop_heap` (moves top to the back; then `pop_back`).

**Compared to Java / Python:** Java `PriorityQueue` is a **min**-heap by default; max-heap with
`new PriorityQueue<>(Comparator.reverseOrder())` or `(a, b) -> Integer.compare(b, a)`. It has `remove(Object)` but
it is O(n). `poll()` returns the element (or `null`). Python `heapq` is a **min**-heap over a plain list
(`heappush`, `heappop`, `heapify` O(n), `heapreplace`, `nlargest`); max-heap by pushing negated keys. Tuples compare
element-wise, so on a tie Python compares the next field; if that is an unorderable object you get `TypeError` - add a
counter `(prio, seq, obj)`.

---

## 8. Ordered maps and sets

`map`, `set`, `multiset`, `multimap` are red-black trees: O(log n) insert/erase/find, iteration in sorted order.

### 8.1 `set` and `map` with neighbor queries

```cpp
#include <set>
#include <map>
#include <iterator>
using namespace std;

void ordered() {
    set<int> s = {10, 20, 30};
    auto it = s.lower_bound(15);           // 20: first >= 15
    auto jt = s.upper_bound(20);           // 30: first > 20
    // floor (largest <= x): upper_bound then step back
    auto f = s.upper_bound(25);
    if (f != s.begin()) { --f; /* *f == 20 */ }
    int mn = *s.begin(), mx = *s.rbegin(); // O(1)-ish (begin is cached; rbegin is O(1))
    s.erase(20);                           // by value

    map<int, int> m;                       // e.g. timeline / calendar: start -> end
    m[5] = 10; m[1] = 3;
    for (auto& [k, v] : m) (void)v;        // ascending keys
    auto last = prev(m.end());             // largest key
    m.erase(m.begin());                    // by iterator
    (void)it; (void)jt; (void)mn; (void)mx; (void)last;
}
```

### 8.2 `multiset`: the erase trap

```cpp
#include <set>
#include <cassert>
using namespace std;

int main() {
    multiset<int> ms = {1, 2, 2, 2, 3};
    ms.erase(ms.find(2));                  // removes ONE copy  -> {1,2,2,3}
    assert(ms.count(2) == 2);              // count is O(log n + count)
    ms.erase(2);                           // removes ALL copies -> {1,3}
    assert(ms.count(2) == 0 && ms.size() == 2);
    // ms.erase(ms.find(42)) with 42 absent is UB (find returns end()). Check first.
}
```

Sliding window median / "keep a sorted window" in C++ is usually a single `multiset` plus an iterator to
the middle, or two multisets (low/high halves) mirroring the two-heaps pattern.

### 8.3 Order statistics (k-th element, rank)

The standard library has no O(log n) "k-th smallest" or "rank of x". `distance(s.begin(), it)` is O(n).
Options:
- GCC only: `__gnu_pbds::tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update>`
  with `find_by_order(k)` and `order_of_key(x)`. **Not available with clang/libc++ (macOS)**; ask before using it in an interview.
- Fenwick tree over compressed values (portable, what the guides in `step09` teach).

**Compared to Java / Python:** Java `TreeMap`/`TreeSet` give `floorKey/ceilingKey/lowerKey/higherKey` (returning
`null` when absent), `firstKey/lastKey`, `pollFirst`, and live views `headMap/tailMap/subMap`. There is **no multiset**:
use `TreeMap<Integer, Integer>` counts (decrement, remove at 0). Python has **no** ordered set in the standard
library: use `bisect` + `insort` on a list (O(n) insert, fine for n <= ~1e5 in practice), `heapq` with lazy deletion,
or `sortedcontainers.SortedList` (third-party, available on LeetCode, O(log n)-ish amortized, has `bisect_left`,
indexing for k-th, `remove`).

---

## 9. Lambdas, recursion and memoization

### 9.1 Lambdas

```cpp
#include <vector>
#include <algorithm>
using namespace std;

void lambdas() {
    int k = 3;
    vector<int> v = {1, 5, 2};
    auto bigger = [k](int x) { return x > k; };       // capture k by value
    int total = 0;
    auto add = [&](int x) { total += x; };             // capture everything by reference
    for (int x : v) add(x);
    int c = count_if(v.begin(), v.end(), bigger);
    (void)c;
}
```

`[&]` is the norm inside a function (captures grid, visited, answers). Never return a `[&]` lambda that outlives the
captured locals.

### 9.2 Recursive lambdas

A lambda cannot refer to itself by name. Two ways:

```cpp
#include <functional>
#include <vector>
using namespace std;

int countReachable(const vector<vector<int>>& g) {
    vector<bool> seen(g.size());
    // (a) std::function: simplest, small call overhead (type-erased, may allocate)
    function<int(int)> dfs = [&](int u) -> int {
        seen[u] = true; int c = 1;
        for (int v : g[u]) if (!seen[v]) c += dfs(v);
        return c;
    };
    // (b) generic lambda taking itself: faster, inlinable (C++14)
    auto dfs2 = [&](auto&& self, int u) -> int {
        seen[u] = true; int c = 1;
        for (int v : g[u]) if (!seen[v]) c += self(self, v);
        return c;
    };
    int a = g.empty() ? 0 : dfs(0);
    fill(seen.begin(), seen.end(), false);
    int b = g.empty() ? 0 : dfs2(dfs2, 0);
    return a == b ? a : -1;                            // both give the same count
}
```

The explicit return type (`-> int`) is required for (b) when the body recurses before any `return`.
A normal member function or free function is also perfectly fine and often clearer.

### 9.3 Memoization

```cpp
#include <vector>
#include <unordered_map>
#include <string>
using namespace std;

class Solution {
    vector<vector<int>> memo;              // -1 = not computed
    string a, b;
    int lcs(int i, int j) {
        if (i == (int)a.size() || j == (int)b.size()) return 0;
        int& res = memo[i][j];             // reference: writing res writes the table
        if (res != -1) return res;
        if (a[i] == b[j]) return res = 1 + lcs(i + 1, j + 1);
        return res = max(lcs(i + 1, j), lcs(i, j + 1));
    }
public:
    int longestCommonSubsequence(string x, string y) {
        a = x; b = y;
        memo.assign(a.size(), vector<int>(b.size(), -1));
        return lcs(0, 0);
    }
};
```

- Use a sentinel that cannot be a real answer (`-1` for counts, `LLONG_MIN` or a separate `vector<char> done`
  when answers can be negative).
- `vector` memo beats `unordered_map` by 5-20x. For sparse states, encode the state into a `long long` key.
- Bitmask DP: `vector<vector<int>> dp(1 << n, vector<int>(n, -1))` - keep `n <= 20` or so for memory.

### 9.4 Recursion depth

The main thread stack is typically 8 MB on Linux/macOS (LeetCode is similar). A simple DFS frame is ~50-100 bytes,
so ~1e5 deep is usually fine and 1e6 may crash with a segfault (no friendly error). For a path graph or a
degenerate tree with 1e5+ nodes, prefer an explicit `stack`/BFS. Large local arrays (`int a[1000000];`) inside a
function also blow the stack; make them global, `static`, or a `vector`.

**Compared to Java / Python:** Java's default thread stack is ~512 KB-1 MB, so ~1e4-1e5 frames before
`StackOverflowError`; workaround `new Thread(null, runnable, "main", 1 << 27).start()`. Memo with `int[][]` filled
via `Arrays.fill(row, -1)`, or `HashMap<Long, Integer>`. Python's default recursion limit is **1000**
(`sys.setrecursionlimit(10**6)` raises it but the C stack can still overflow); memoize with `@functools.cache`
(3.9+) or `@lru_cache(None)` on a nested function, and remember `cache_clear()` between test cases if the cache is global.
Python closures need `nonlocal x` to rebind an outer variable; C++ captures by reference just work.

---

## 10. Graph representation

```cpp
#include <vector>
#include <queue>
#include <array>
using namespace std;

void graphs(int n, const vector<vector<int>>& edges) {
    // Adjacency list (unweighted, undirected)
    vector<vector<int>> adj(n);
    for (auto& e : edges) { adj[e[0]].push_back(e[1]); adj[e[1]].push_back(e[0]); }
    // Weighted: (neighbor, weight)
    vector<vector<pair<int,int>>> wadj(n);
    // Indegree for Kahn's topological sort
    vector<int> indeg(n, 0);
    for (auto& e : edges) indeg[e[1]]++;
    // Edge list for Kruskal / Bellman-Ford
    vector<array<int,3>> el;               // {w, u, v}: sorts by weight first
    (void)wadj; (void)el;
}

// Grid BFS with direction arrays
int shortestPath(const vector<vector<int>>& grid) {
    int R = grid.size(), C = grid[0].size();
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    vector<vector<int>> dist(R, vector<int>(C, -1));
    queue<pair<int,int>> q;
    if (grid[0][0] == 0) { q.push({0, 0}); dist[0][0] = 0; }
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
            if (grid[nr][nc] == 1 || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;  // mark when pushing, not when popping
            q.push({nr, nc});
        }
    }
    return dist[R - 1][C - 1];
}
```

- Flatten a cell: `id = r * C + c`, back with `r = id / C, c = id % C` (useful for DSU on grids).
- Adjacency matrix `vector<vector<int>> m(n, vector<int>(n))` only when n <= ~2000 (Floyd-Warshall n <= ~400).
- Tree nodes (LeetCode style): `struct TreeNode { int val; TreeNode *left, *right; };` - check `nullptr` before
  dereferencing; LeetCode doesn't require you to `delete`.

**Compared to Java / Python:** Java `List<List<Integer>> adj = new ArrayList<>(); for (...) adj.add(new ArrayList<>());`
or the faster `List<Integer>[] adj = new List[n];` (unchecked warning). Python `adj = [[] for _ in range(n)]` or
`defaultdict(list)`. All three: mark visited on enqueue.

---

## 11. Bit manipulation

```cpp
#include <bitset>
#include <cassert>
#include <climits>
using namespace std;

int main() {
    unsigned x = 0b10110;                  // binary literal (C++14) = 22
    assert(__builtin_popcount(x) == 3);    // set bits; ll version: __builtin_popcountll
    assert(__builtin_ctz(x) == 1);         // trailing zeros; UNDEFINED for x == 0
    assert(__builtin_clz(x) == 27);        // leading zeros in 32-bit; UNDEFINED for x == 0
    assert(31 - __builtin_clz(x) == 4);    // floor(log2 x)
    assert((x & -x) == 2u);                // lowest set bit (unsigned negation is well-defined)
    assert((x & (x - 1)) == 20u);          // clear lowest set bit
    int i = 3;
    unsigned y = x | (1u << i);            // set bit i
    y &= ~(1u << i);                       // clear bit i
    y ^= (1u << i);                        // toggle bit i
    bool on = (y >> i) & 1;                // test bit i
    long long big = 1LL << 40;             // NOT 1 << 40 (int shift >= 32 is UB)
    bitset<8> b(x);
    assert(b.count() == 3 && b.to_string() == "00010110");
    assert((5 ^ 3) == 6);                  // parenthesize: == binds tighter than ^, &, |
    (void)on; (void)big;
    // iterate all submasks of mask
    int mask = 0b1011, cnt = 0;
    for (int sub = mask; sub; sub = (sub - 1) & mask) cnt++;
    assert(cnt == 7);                      // 2^3 - 1 non-empty submasks
}
```

Gotchas:
- Operator precedence: `a & b == c` parses as `a & (b == c)`. Always parenthesize bit expressions.
- `1 << 31` on `int` overflows into the sign bit; `1 << 32` and shifting by >= width is UB. Use `1u`, `1LL`, `1ULL`.
- Right-shifting a negative signed value is implementation-defined before C++20 (arithmetic on all mainstream compilers).
  Do bit tricks on `unsigned` types.
- `std::popcount`, `countr_zero`, `bit_width` are C++20 (`<bit>`); in C++17 use the `__builtin_*` (GCC/clang) or
  `bitset<32>(x).count()` (portable).
- `bitset<N>` needs a compile-time `N`; great for subset-sum DP (`dp |= dp << w`), O(N/64) per op.

**Compared to Java / Python:** Java `int` is 32-bit signed with **defined** wraparound; `>>` is arithmetic and `>>>`
is logical (zero fill). Shift counts are masked (`1 << 32 == 1`, not UB). `Integer.bitCount`,
`Integer.numberOfTrailingZeros(0) == 32` (defined), `Integer.highestOneBit`, `Long.bitCount`. Python ints are unbounded:
`x.bit_count()` (3.10), `x.bit_length()`, `x & -x` works, but negative numbers have "infinite" leading 1s, so `~0 == -1`
and `-1 >> 5 == -1`; emulate 32-bit with `x & 0xFFFFFFFF` and convert back with `x - (1 << 32) if x >= 1 << 31 else x`.
`bin(-5)` is `'-0b101'`, not two's complement.

---

## 12. Numeric limits, overflow, division, modulo

### 12.1 Limits and "infinity"

```cpp
#include <climits>
#include <limits>
#include <vector>
using namespace std;

void limits() {
    int a = INT_MAX, b = INT_MIN;                       // <climits>
    long long c = LLONG_MAX, d = LLONG_MIN;
    double inf = numeric_limits<double>::infinity();
    int alsoMax = numeric_limits<int>::max();
    const int INF = 1e9;                                // INF + INF = 2e9 still fits in int (max ~2.147e9)
    const long long LINF = 4e18;                        // or LLONG_MAX / 4 so that LINF + LINF doesn't overflow
    vector<int> dist(10, INF);
    (void)a; (void)b; (void)c; (void)d; (void)inf; (void)alsoMax; (void)LINF;
}
```

Using `INT_MAX` as infinity and then computing `dist[u] + w` overflows (UB, in practice wraps negative and becomes
the "best" distance). Either check `dist[u] != INT_MAX` before adding or use a smaller sentinel like `1e9`
(`0x3f3f3f3f` is the `memset`-friendly version).

### 12.2 Overflow is undefined behavior for signed types

```cpp
#include <cstdint>
using namespace std;

long long product(int a, int b) {
    // long long bad = a * b;              // multiplies in int first: overflows before widening
    return 1LL * a * b;                    // or (long long)a * b
}
int midpoint(int lo, int hi) { return lo + (hi - lo) / 2; }   // (lo + hi) / 2 overflows near INT_MAX
```

- Signed overflow is UB: the compiler may assume it never happens (e.g. delete your `if (x + 1 < x)` check).
  Check before the operation: `if (a > INT_MAX - b) ...`.
- `abs(INT_MIN)` and `-INT_MIN` overflow. Reverse-integer / atoi problems: accumulate in `long long` and compare against
  `INT_MAX`/`INT_MIN` at each step.
- `accumulate(v.begin(), v.end(), 0)` sums in `int` even for `vector<long long>`: the init value sets the type.
  Use `0LL`.
- `__int128` (GCC/clang, 64-bit targets) is available for a*b mod m with 64-bit operands; it has no `cout` support.
- Unsigned arithmetic wraps mod 2^n and is well-defined - fine for hashing.

### 12.3 Integer division and modulo with negatives

C++ (since C++11) truncates toward zero, and `a % b` has the sign of `a`:

```cpp
#include <cassert>

int main() {
    assert(7 / 2 == 3 && -7 / 2 == -3);    // truncation toward zero
    assert(-7 % 3 == -1 && 7 % -3 == 1);   // sign follows the dividend
    int m = 5, a = -12;
    int r = ((a % m) + m) % m;             // always in [0, m): 3
    assert(r == 3);
    // floor division for possibly negative a, positive b:
    int fl = a / m - ((a % m != 0) && ((a < 0) != (m < 0)));
    assert(fl == -3);
    // ceil division for non-negative a, positive b
    int x = 7, y = 2;
    assert((x + y - 1) / y == 4);
}
```

### 12.4 Modular arithmetic

```cpp
const long long MOD = 1'000'000'007;       // 1e9+7 as a long long literal; `1e9 + 7` is a double
long long addm(long long a, long long b) { return (a + b) % MOD; }
long long subm(long long a, long long b) { return ((a - b) % MOD + MOD) % MOD; }
long long mulm(long long a, long long b) { return a % MOD * (b % MOD) % MOD; }   // each < 2^30, product < 2^60
long long powm(long long b, long long e) {
    long long r = 1; b %= MOD;
    while (e > 0) { if (e & 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
    return r;
}
long long invm(long long a) { return powm(a, MOD - 2); }   // Fermat, MOD prime
```

`const int MOD = 1e9 + 7;` works (double converted to int exactly) but is a narrowing conversion that brace-init rejects.

### 12.5 Floating point

Compare with tolerance: `fabs(a - b) < 1e-9`. `sqrt(n)` for perfect-square checks can be off by one for large `n`:
`long long r = sqrtl(n); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++;`. `pow(2, 10)` returns
`double`; never use `pow` for integer powers (rounding: `(int)pow(10, 2)` has returned 99 on some compilers).

**Compared to Java / Python:** Java `int`/`long` are the same widths but overflow is **defined** two's-complement
wraparound (still wrong answers, just not UB); `Math.addExact`/`multiplyExact` throw on overflow;
`Math.abs(Integer.MIN_VALUE) == Integer.MIN_VALUE`. Java division truncates like C++; `Math.floorDiv`/`Math.floorMod`
give floor semantics. Python ints never overflow; `//` **floors** (`-7 // 2 == -4`) and `%` takes the divisor's sign
(`-7 % 3 == 2`), so `(a - b) % MOD` is already non-negative; `int(-7 / 2) == -3` truncates (via float - imprecise for
huge ints). Python has `pow(b, e, mod)` and `pow(a, -1, mod)` (3.8) built in, `math.isqrt` for exact integer square root,
and `float('inf')`/`math.inf`.

---

## 13. Other algorithms

```cpp
#include <numeric>
#include <algorithm>
#include <vector>
#include <cassert>
#include <random>
using namespace std;

int main() {
    vector<int> v(5);
    iota(v.begin(), v.end(), 1);                          // 1 2 3 4 5
    long long sum = accumulate(v.begin(), v.end(), 0LL);  // 15 (0LL: sum in long long)
    vector<long long> pre(v.size() + 1, 0);               // prefix sums with a leading 0
    partial_sum(v.begin(), v.end(), pre.begin() + 1);     // pre = 0 1 3 6 10 15
    assert(sum == 15 && pre[5] - pre[2] == 12);           // sum of v[2..4]

    vector<int> d = {3, 1, 3, 2, 1};
    sort(d.begin(), d.end());
    d.erase(unique(d.begin(), d.end()), d.end());         // dedupe: unique only removes ADJACENT dups
    assert((d == vector<int>{1, 2, 3}));

    auto mx = max_element(d.begin(), d.end());            // iterator; *mx == 3, index mx - d.begin()
    auto [lo, hi] = minmax_element(d.begin(), d.end());
    assert(*mx == 3 && *lo == 1 && *hi == 3);
    assert(max({4, 9, 2}) == 9);                          // initializer-list max
    assert(clamp(15, 0, 10) == 10);                       // C++17
    // max(a, b) requires the same type: max(1, 2LL) does not compile -> max<long long>(1, 2LL)

    reverse(d.begin(), d.end());                          // 3 2 1
    rotate(d.begin(), d.begin() + 1, d.end());            // left-rotate by 1: 2 1 3
    swap(d[0], d[2]);                                     // 3 1 2
    fill(d.begin(), d.end(), 0);
    assert(count(d.begin(), d.end(), 0) == 3);

    vector<int> p = {1, 2, 3}; int perms = 0;
    do { perms++; } while (next_permutation(p.begin(), p.end()));   // start sorted to get all n!
    assert(perms == 6 && (p == vector<int>{1, 2, 3}));    // returns false and resets to sorted at the end

    assert(gcd(12, 18) == 6 && lcm(4, 6) == 12);          // <numeric>, C++17; lcm can overflow: a / gcd(a,b) * b

    mt19937 rng(12345);                                   // seed with random_device{}() for real randomness
    uniform_int_distribution<int> dist(1, 6);             // inclusive [1, 6]
    int roll = dist(rng);
    assert(roll >= 1 && roll <= 6);
    shuffle(p.begin(), p.end(), rng);                     // random_shuffle was removed in C++17
    bool anyOdd = any_of(p.begin(), p.end(), [](int x) { return x % 2; });
    assert(anyOdd);
}
```

Notes:
- `rand()` is fine for quick reservoir sampling, but `RAND_MAX` may be as small as 32767 (it is on MSVC) and
  `rand() % n` is biased; `mt19937` + `uniform_int_distribution` is the clean answer.
- `unique` returns the new logical end; the tail is garbage until you `erase` it.
- `std::reduce`, `inclusive_scan`, `exclusive_scan` (C++17, `<numeric>`) exist too; `partial_sum` is enough.
- Coordinate compression: `sort` + `unique` + `erase`, then `lower_bound(all, x) - all.begin()` for each value.

**Compared to Java / Python:** Python has `itertools.accumulate(a, initial=0)` (3.8), `itertools.permutations`
(generates tuples in lexicographic order of positions, does not dedupe repeated values), `combinations`, `product`,
`math.gcd`, `math.lcm` (3.9), `random.randint(a, b)` (inclusive), `random.randrange(n)`, `random.shuffle`, `sorted(set(a))`
for dedupe. Java has no `next_permutation` (write the 3-step algorithm) and no `gcd` for `int` (write Euclid or use
`BigInteger.gcd`); `Collections.reverse/swap/rotate/shuffle`, `Arrays.fill`, `IntStream.of(a).sum()`, `new Random().nextInt(n)`
(exclusive bound), `ThreadLocalRandom.current().nextInt(a, b)`.

---

## 14. Classes for design problems

LeetCode design problems give you `class Foo { public: Foo(...) {} int op(...) {} };`. Member variables
replace globals; initialize in the constructor or in-class.

### 14.1 LRU cache: `list` + `unordered_map` of iterators

```cpp
#include <list>
#include <unordered_map>
#include <cassert>
using namespace std;

class LRUCache {
    int cap;
    list<pair<int,int>> items;                           // front = most recent: (key, value)
    unordered_map<int, list<pair<int,int>>::iterator> pos;
public:
    explicit LRUCache(int capacity) : cap(capacity) {}
    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        items.splice(items.begin(), items, it->second);  // O(1), iterator stays valid
        return it->second->second;
    }
    void put(int key, int value) {
        auto it = pos.find(key);
        if (it != pos.end()) {
            it->second->second = value;
            items.splice(items.begin(), items, it->second);
            return;
        }
        if ((int)items.size() == cap) {
            pos.erase(items.back().first);
            items.pop_back();
        }
        items.emplace_front(key, value);
        pos[key] = items.begin();
    }
};

int main() {
    LRUCache c(2);
    c.put(1, 1); c.put(2, 2);
    assert(c.get(1) == 1);
    c.put(3, 3);                                          // evicts 2
    assert(c.get(2) == -1 && c.get(3) == 3);
}
```

### 14.2 Iterator-style classes (`next` / `hasNext`)

```cpp
#include <vector>
#include <stack>
#include <cassert>
using namespace std;

class FlattenIterator {                    // flatten vector<vector<int>> lazily, skipping empty rows
    const vector<vector<int>>& v;          // reference member: caller must keep v alive
    size_t r = 0, c = 0;
    void advance() { while (r < v.size() && c == v[r].size()) { r++; c = 0; } }
public:
    explicit FlattenIterator(const vector<vector<int>>& vec) : v(vec) { advance(); }
    bool hasNext() const { return r < v.size(); }
    int next() { int x = v[r][c++]; advance(); return x; }
};

int main() {
    vector<vector<int>> data = {{1, 2}, {}, {3}};
    FlattenIterator it(data);
    int s = 0;
    while (it.hasNext()) s += it.next();
    assert(s == 6);
}
```

Pattern: keep the invariant "the cursor points at the next valid element" by normalizing in the constructor
and after every `next()`. Then `hasNext()` is trivial and `const`. BST iterator: a `stack<TreeNode*>` of the left spine.

### 14.3 Trie and DSU

```cpp
#include <string>
#include <vector>
#include <array>
#include <numeric>
using namespace std;

class Trie {
    struct Node { array<int, 26> next; bool end = false; Node() { next.fill(-1); } };
    vector<Node> nodes{Node()};            // index-based pool: no new/delete, no leaks
public:
    void insert(const string& w) {
        int cur = 0;
        for (char ch : w) {
            int k = ch - 'a';
            if (nodes[cur].next[k] == -1) { nodes[cur].next[k] = nodes.size(); nodes.emplace_back(); }
            cur = nodes[cur].next[k];      // re-index after emplace_back: references into nodes are invalidated
        }
        nodes[cur].end = true;
    }
    bool search(const string& w) const {
        int cur = 0;
        for (char ch : w) { cur = nodes[cur].next[ch - 'a']; if (cur == -1) return false; }
        return nodes[cur].end;
    }
};

class DSU {
    vector<int> parent, sz;
public:
    explicit DSU(int n) : parent(n), sz(n, 1) { iota(parent.begin(), parent.end(), 0); }
    int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }   // path compression
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);     // union by size
        parent[b] = a; sz[a] += sz[b];
        return true;
    }
};
```

Gotchas for classes:
- `Node* children[26];` inside a struct is **uninitialized** unless you write `= {}` or `{nullptr}`; the "Trie returns
  garbage" bug.
- Holding `Node& n = nodes[i];` and then `nodes.emplace_back()` is a dangling reference (vector reallocation).
- Members are initialized in **declaration order**, not initializer-list order (`-Wreorder` warns).
- Mark read-only methods `const`; a `const` object can only call `const` methods.
- With raw `new`, LeetCode ignores leaks; in a real codebase say "I'd use `unique_ptr`".

**Compared to Java / Python:** Java LRU in 3 lines: `class LRU extends LinkedHashMap<Integer,Integer>` with
`super(cap, 0.75f, true)` (access order) and override `removeEldestEntry(e) { return size() > cap; }`. Java iterators
implement `Iterator<T>` (`hasNext`, `next`, optional `remove`). Python: `OrderedDict` with `move_to_end(k)` and
`popitem(last=False)`; iterators via `__iter__`/`__next__` raising `StopIteration`, or just a generator with `yield`.
Java/Python object fields default to `null`/must be set in `__init__`; C++ members of built-in type are garbage
unless initialized.

---

## 15. I/O and testing your code

### 15.1 Fast I/O (when the interview uses stdin)

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);           // decouple from C stdio
    cin.tie(nullptr);                      // don't flush cout before every cin
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    string line;
    getline(cin, line);                    // consumes the rest of the current line (often just "\n")
    getline(cin, line);                    // now reads the next full line
    cout << n << '\n';                     // '\n' instead of endl: endl flushes every time
}
```

The `cin >> n; getline(cin, s);` trap: the first `getline` returns the empty remainder of the line holding `n`.
After `sync_with_stdio(false)` do not mix `printf`/`scanf` with `cin`/`cout`.

### 15.2 Testing quickly

```cpp
#include <cassert>
#include <iostream>
#include <vector>
using namespace std;

int maxSubArray(const vector<int>& a) {     // Kadane
    int best = a[0], cur = 0;
    for (int x : a) { cur = max(x, cur + x); best = max(best, cur); }
    return best;
}

template <class T> void print(const vector<T>& v) {
    cout << '[';
    for (size_t i = 0; i < v.size(); i++) cout << (i ? ", " : "") << v[i];
    cout << "]\n";
}

int main() {
    assert(maxSubArray({-2, 1, -3, 4, -1, 2, 1, -5, 4}) == 6);
    assert(maxSubArray({-3}) == -3);        // edge: all negative, single element
    print(vector<int>{1, 2, 3});
    cerr << "all tests passed\n";           // cerr is unbuffered, not part of judged output
}
```

- Compile locally with sanitizers: `clang++ -std=c++17 -g -fsanitize=address,undefined -Wall -Wextra f.cpp`.
  ASan catches out-of-bounds and use-after-free; UBSan catches signed overflow and bad shifts.
- GCC's `-D_GLIBCXX_DEBUG` turns on bounds-checked `[]` and iterator checks in libstdc++.
- `assert` is compiled out when `NDEBUG` is defined (release builds).
- Interview habit: after writing the code, trace one small example by hand and list edge cases out loud
  (empty, one element, all equal, negatives, max values, duplicates, disconnected graph).

**Compared to Java / Python:** Java `assert` is **disabled by default** - you need `java -ea Main` - so prefer
`if (!cond) throw new AssertionError()`. Fast input in Java: `BufferedReader` + `StringTokenizer` (`Scanner` is slow);
output via `StringBuilder` or `PrintWriter`. Python: `input = sys.stdin.readline` (keeps the trailing `\n`; `.split()` drops it),
`print(*a)` for space-separated output, `assert cond, msg` (disabled with `python -O`).

---

## 16. Interview-day idioms and pitfalls

### 16.1 Idioms to have in your fingers

```cpp
#include <vector>
#include <algorithm>
#include <unordered_map>
#include <string>
using namespace std;

#define ALL(x) (x).begin(), (x).end()      // optional; some interviewers dislike macros, say what it is

void idioms(vector<int>& a, const string& s) {
    int n = a.size();                                      // cast size once
    sort(ALL(a));
    for (int i = 0, j = n - 1; i < j; i++, j--) {}         // two pointers
    unordered_map<int, int> last;                          // value -> last index
    for (int i = 0; i < n; i++) last[a[i]] = i;
    vector<int> cnt(26);
    for (char c : s) cnt[c - 'a']++;                       // assumes lowercase input: say so
    int best = *max_element(ALL(cnt));
    vector<int> pre(n + 1);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];   // sum a[l..r] = pre[r+1] - pre[l]
    (void)best;
}
```

### 16.2 Pitfalls checklist

| # | Pitfall | Fix |
|---|---------|-----|
| 1 | `v.size() - 1` underflow on empty containers; `int` vs `size_t` compare | `int n = v.size();` up front |
| 2 | `m[k]` on a lookup inserts | `count`/`find` |
| 3 | `a * b` in `int` overflows before assigning to `long long` | `1LL * a * b` |
| 4 | `INT_MAX + w` in Dijkstra/DP | `1e9` sentinel or guard |
| 5 | `accumulate(..., 0)` for long long sums | `0LL` |
| 6 | `priority_queue` is a max-heap; comparator meaning is inverted | `greater<>` for min; `a > b` comparator = min-heap |
| 7 | comparator uses `<=` | strict `<` only |
| 8 | `multiset::erase(value)` removes all copies | `erase(find(value))` |
| 9 | `std::lower_bound` on a `set` is O(n) | `s.lower_bound(x)` |
| 10 | `substr(pos, len)` takes length; copies | indices or `string_view` |
| 11 | `s = s + c` in a loop is O(n^2) | `s += c` |
| 12 | modifying a container while iterating it (`erase` in range-for, `push_back` while holding refs) | `it = v.erase(it)`, `it = m.erase(it)`; collect then apply |
| 13 | passing `vector` by value in recursion | `const&` / `&` + backtrack |
| 14 | `-7 % 3 == -1` | `((a % m) + m) % m` |
| 15 | `1 << 40`, `__builtin_ctz(0)` | `1LL << 40`, guard 0 |
| 16 | `a & b == c` precedence | parentheses |
| 17 | uninitialized locals/members (`int best;`, `Node* child[26];`) | always initialize |
| 18 | `pop()` returns void; `top()` on empty is UB | read first, check `empty()` |
| 19 | dangling references after `vector` growth | indices instead of references/pointers |
| 20 | deep recursion on 1e5-1e6 nodes | iterative DFS/BFS |
| 21 | `unordered_map<pair<int,int>,...>` does not compile | encode to `long long` or custom hash |
| 22 | `vector<bool>` reference/proxy surprises | `vector<char>` |
| 23 | `cin >> n` then `getline` | extra `getline` / `cin.ignore()` |
| 24 | reusing global/member state across test cases | reset in the entry function |
| 25 | `abs(INT_MIN)` overflows; `abs(long long)` needs `<cstdlib>` for the right overload | widen to `long long` first, use `std::abs` or `llabs` |

### 16.3 Iterator invalidation summary

| Container | Insert invalidates | Erase invalidates |
|-----------|--------------------|-------------------|
| `vector`, `string` | all iterators/refs if reallocation; else those at/after the point | at/after the erased point |
| `deque` | all iterators (refs stay valid for push at the ends) | all, except erase at the ends invalidates only erased |
| `list` | nothing | only the erased element |
| `map`/`set`/`multiset` | nothing | only the erased element |
| `unordered_*` | all iterators if rehash (references stay valid) | only the erased element |

Safe erase-while-iterating:

```cpp
#include <map>
#include <vector>
#include <algorithm>
using namespace std;

void eraseWhileIterating(map<int, int>& m, vector<int>& v) {
    for (auto it = m.begin(); it != m.end(); ) {
        if (it->second == 0) it = m.erase(it);   // erase returns the next iterator
        else ++it;
    }
    v.erase(remove_if(v.begin(), v.end(), [](int x) { return x < 0; }), v.end());   // erase-remove idiom
}
```

### 16.4 Null handling

C++ references can't be null; pointers can (`nullptr`, never `NULL` or `0` in new code). Check `if (!root) return ...;`
first in every tree/list function. `std::optional<int>` (C++17) expresses "maybe a value" without sentinels:
`optional<int> r; if (r) use(*r);`. `find` returning `end()` / `npos` is the STL's "null".

**Compared to Java / Python:** Java's equivalents of the C++ traps are different: `==` on `Integer` compares
references and is only reliably true for cached values -128..127 (`Integer a = 1000, b = 1000; a == b` is false) - use
`.equals` or unbox; `list.remove(1)` on `List<Integer>` removes **index** 1, `list.remove(Integer.valueOf(1))` removes the
value; modifying a collection in a for-each throws `ConcurrentModificationException` (use `Iterator.remove()` or `removeIf`);
`map.get(k)` returning `null` auto-unboxed into `int` throws `NullPointerException`. Python: mutating a dict/set while
iterating raises `RuntimeError`, mutating a list while iterating silently skips elements; default mutable arguments
(`def f(path=[])`) are shared across calls; `[[0]*m]*n` aliases rows; `is` vs `==` (`is` is identity, only use it for `None`).
