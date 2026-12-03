# 03 - C++17 Library Functions and Complexities

Reference tables for the standard library calls used in `02-concepts/`. `n` = container size,
`k` = number of elements affected/returned, `m` = length of the other argument.
"Amortized" means averaged over a sequence of operations. A single call can be slower.
"Average" for hash containers assumes a decent hash, and the worst case is listed separately.

Headers: `<vector> <deque> <list> <stack> <queue> <map> <set> <unordered_map> <unordered_set>
<string> <string_view> <algorithm> <numeric> <functional> <bitset> <array> <utility> <tuple>
<cmath> <climits> <limits> <random> <sstream> <iterator> <optional>`.

## Contents

1. [vector](#1-vector)
2. [array and C arrays](#2-array-and-c-arrays)
3. [deque](#3-deque)
4. [list (doubly linked)](#4-list)
5. [stack and queue](#5-stack-and-queue)
6. [priority_queue and heap algorithms](#6-priority_queue-and-heap-algorithms)
7. [unordered_map / unordered_set](#7-unordered_map--unordered_set)
8. [map / set / multimap / multiset](#8-map--set--multimap--multiset)
9. [bitset](#9-bitset)
10. [pair / tuple / optional](#10-pair--tuple--optional)
11. [string and string_view](#11-string-and-string_view)
12. [Character functions and conversions](#12-character-functions-and-conversions)
13. [Algorithms: sorting and selection](#13-algorithms-sorting-and-selection)
14. [Algorithms: binary search](#14-algorithms-binary-search)
15. [Algorithms: searching, counting, min/max](#15-algorithms-searching-counting-minmax)
16. [Algorithms: modifying](#16-algorithms-modifying)
17. [Numeric: accumulate, partial_sum, iota, gcd](#17-numeric)
18. [Math and bit builtins](#18-math-and-bit-builtins)
19. [Random](#19-random)
20. [Iterator helpers](#20-iterator-helpers)
21. [I/O](#21-io)
22. [Complexity cheat table: C++ vs Java vs Python](#22-complexity-cheat-table-c-vs-java-vs-python)

---

## 1. vector

| Function | What it does | Time | Notes |
|---|---|---|---|
| `vector<T> v(n, val)` | n copies of val | O(n) | `v(n)` value-initializes (0 for ints) |
| `v[i]` | element access | O(1) | unchecked: out of range is UB |
| `v.at(i)` | checked access | O(1) | throws `out_of_range` |
| `v.front()`, `v.back()` | first / last | O(1) | UB on empty |
| `v.push_back(x)`, `v.emplace_back(args...)` | append | amortized O(1), worst O(n) | reallocation invalidates all iterators/refs |
| `v.pop_back()` | remove last | O(1) | UB on empty, returns void |
| `v.insert(it, x)` | insert before `it` | O(n - pos) | plus a possible reallocation |
| `v.insert(it, first, last)` | insert range | O(k + n - pos) | |
| `v.erase(it)` / `v.erase(f, l)` | remove | O(n - pos) | returns iterator to the next element |
| `v.size()`, `v.empty()` | | O(1) | `size()` is unsigned |
| `v.reserve(n)` | ensure capacity | O(n) if it grows | does not change `size()` |
| `v.resize(n)` / `v.resize(n, val)` | change size | O(abs(diff)) | may reallocate |
| `v.assign(n, val)` | replace contents | O(n) | handy to reset DP rows |
| `v.clear()` | remove all | O(n) | capacity unchanged |
| `v.shrink_to_fit()` | release spare capacity | O(n) | non-binding request |
| `v.swap(w)` / `swap(v, w)` | swap contents | O(1) | pointer swap |
| `v == w`, `v < w` | compare | O(n) | lexicographic, so usable as a `map` key |
| `v.data()` | raw pointer | O(1) | |

`vector<bool>` is bit-packed: elements are proxies, there is no `bool&`, and it is slower per access. Use `vector<char>` for visited arrays if that matters.

## 2. array and C arrays

| Function | What it does | Time | Notes |
|---|---|---|---|
| `array<int, N> a{}` | fixed size, zeroed | O(N) | size is a compile-time constant |
| `a.fill(x)` | set all | O(N) | |
| `a == b`, `a < b` | compare | O(N) | usable as a `map`/`set` key |
| `int c[N] = {}` | C array, zeroed | O(N) | decays to a pointer when passed to a function |
| `memset(c, 0 / -1 / 0x3f, sizeof c)` | byte fill | O(N) | only byte patterns, so `memset(c, 1, ...)` gives 16843009 per int |
| `sizeof c / sizeof c[0]` | element count | O(1) | wrong after decay to a pointer |
| `std::size(c)` | element count (C++17) | O(1) | |

## 3. deque

| Function | What it does | Time | Notes |
|---|---|---|---|
| `push_back`, `push_front`, `emplace_*` | add at an end | O(1) | invalidates all iterators but not references |
| `pop_back`, `pop_front` | remove at an end | O(1) | UB on empty |
| `front()`, `back()`, `dq[i]` | access | O(1) | random access works |
| `insert`, `erase` in the middle | | O(min(pos, n - pos)) | |
| `size`, `empty`, `clear` | | O(1), O(1), O(n) | |

Used for the monotonic queue (sliding window max) and 0-1 BFS.

## 4. list

| Function | What it does | Time | Notes |
|---|---|---|---|
| `push_front/back`, `pop_front/back` | | O(1) | |
| `insert(it, x)`, `erase(it)` | | O(1) | erase invalidates only the erased node |
| `splice(pos, other, it)` | move one node | O(1) | the LRU "move to front". Iterators stay valid |
| `splice(pos, other)` | move all of `other` | O(1) | |
| `size()` | | O(1) | guaranteed since C++11 |
| `l.sort()` | merge sort | O(n log n) | stable. `std::sort` does not work on `list` |
| `l.reverse()`, `l.unique()`, `l.remove(x)`, `l.remove_if(p)` | | O(n) | |
| `l.merge(other)` | merge two sorted lists | O(n + m) | |
| `next(it, k)` / `advance(it, k)` | step | O(k) | no random access |

## 5. stack and queue

| Function | What it does | Time | Notes |
|---|---|---|---|
| `st.push(x)`, `st.emplace(...)` | push | O(1) amortized | default container is `deque` |
| `st.top()` | peek | O(1) | UB on empty |
| `st.pop()` | remove top | O(1) | returns `void` |
| `q.push(x)` / `q.front()` / `q.back()` / `q.pop()` | FIFO | O(1) | `pop` returns `void` |
| `size()`, `empty()` | | O(1) | |
| clearing | `st = {};` or `st = stack<int>();` | O(n) | there is no `clear()` and no iteration |

Use `vector<int>` as a stack when you need to read below the top (monotonic stack with index access).

## 6. priority_queue and heap algorithms

| Function | What it does | Time | Notes |
|---|---|---|---|
| `priority_queue<T>` | max-heap | | `greater<T>` as the 3rd template arg gives a min-heap |
| `priority_queue<T>(first, last)` | build from range | O(n) | heapify |
| `pq.push(x)`, `pq.emplace(...)` | insert | O(log n) | |
| `pq.top()` | max (or min) | O(1) | UB on empty |
| `pq.pop()` | remove top | O(log n) | returns `void` |
| `size()`, `empty()` | | O(1) | |
| decrease-key / erase arbitrary | not supported | | lazy deletion, or `set<pair<>>` with O(log n) erase+insert |
| `make_heap(f, l)` | heapify range | O(n) | |
| `push_heap(f, l)` | sift up last element | O(log n) | call after `v.push_back` |
| `pop_heap(f, l)` | move top to the end | O(log n) | then `v.pop_back()` |
| `sort_heap(f, l)` | heap sort | O(n log n) | |
| `is_heap(f, l)` | check | O(n) | |

Comparator semantics: `cmp(a, b) == true` means "a has lower priority than b". So `a > b` gives a min-heap.

## 7. unordered_map / unordered_set

| Function | What it does | Time (average / worst) | Notes |
|---|---|---|---|
| `m[k]` | access, **inserting** a default if missing | O(1) / O(n) | not usable on `const` maps |
| `m.at(k)` | access | O(1) / O(n) | throws `out_of_range` if missing |
| `m.find(k)` | iterator or `end()` | O(1) / O(n) | |
| `m.count(k)` | 0 or 1 | O(1) / O(n) | C++20 has `contains`. In C++17 use `count` |
| `m.insert({k, v})`, `m.emplace(k, v)` | insert if absent | O(1) / O(n) | returns `pair<iterator, bool>` |
| `m.try_emplace(k, args...)` | insert if absent (C++17) | O(1) / O(n) | doesn't construct the value if the key exists |
| `m.insert_or_assign(k, v)` | upsert (C++17) | O(1) / O(n) | |
| `m.erase(k)` | erase by key | O(1) / O(n) | returns count erased |
| `m.erase(it)` | erase by iterator | O(1) | returns the next iterator |
| `m.size()`, `m.empty()` | | O(1) | |
| `m.clear()` | | O(n) | |
| `m.reserve(n)` | pre-size buckets | O(n) | avoids rehashing |
| `m.max_load_factor(f)` | tune | O(1) (+ rehash) | e.g. 0.25 with `reserve` for speed |
| iteration | | O(n + bucket_count) | unspecified order |
| rehash (automatic on growth) | | O(n) | invalidates iterators but **not** references/pointers |

Worst case: if all keys land in one bucket, each operation is O(n). `std::hash<int>` is the identity function on libstdc++, so adversarial inputs can trigger this. A custom splitmix64 hash avoids it. `std::hash` exists for integers, floats, pointers, `string`, `string_view`, but **not** for `pair`, `tuple`, `vector`, or `array`.

## 8. map / set / multimap / multiset

All are balanced BSTs (red-black trees in practice). Keys stay sorted.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `m[k]` (map only) | access, inserting a default | O(log n) | same insertion trap as `unordered_map` |
| `insert(x)`, `emplace(...)` | insert | O(log n) | set/map ignore duplicates. Multi-versions keep them |
| `insert(hint, x)` | insert near a hint | amortized O(1) if the hint is right | |
| `find(k)` | iterator or `end()` | O(log n) | |
| `count(k)` | number of matches | O(log n + count) | for `multiset` it is linear in the number of matches |
| `erase(k)` | erase **all** with key k | O(log n + count) | multiset trap: removes every copy |
| `erase(it)` | erase one | amortized O(1) | `ms.erase(ms.find(x))` removes a single copy. Check `!= end()` first |
| `lower_bound(k)` | first `>= k` | O(log n) | use the member, not `std::lower_bound` |
| `upper_bound(k)` | first `> k` | O(log n) | |
| `equal_range(k)` | `{lower, upper}` | O(log n) | |
| `begin()`, `rbegin()` | min / max | O(1) | `*s.begin()` and `*s.rbegin()` |
| `prev(it)`, `next(it)` | neighbors | amortized O(1), worst O(log n) | predecessor = `prev(lower_bound(k))` if not `begin()` |
| `s.erase(s.begin())` | pop min | amortized O(1) | |
| `prev(s.end())` / `s.erase(prev(s.end()))` | max / pop max | O(log n) worst | |
| `size()`, `empty()` | | O(1) | |
| `distance(s.begin(), it)` | rank of `it` | **O(n)** | no order statistics in the standard library |
| iteration | in-order | O(n) total | |
| merging two maps by moving nodes | `m1.merge(m2)` (C++17) | O(k log(n + k)) | |

GCC-only order statistics: `__gnu_pbds::tree<..., tree_order_statistics_node_update>` gives `find_by_order(k)` and `order_of_key(x)` in O(log n). It is not available with clang/libc++.

## 9. bitset

| Function | What it does | Time | Notes |
|---|---|---|---|
| `bitset<N> b(x)` / `b("0101")` | construct | O(N/w) | `N` must be a compile-time constant. w = 64 |
| `b[i]`, `b.test(i)` | read bit | O(1) | `test` is bounds-checked |
| `b.set(i)`, `b.reset(i)`, `b.flip(i)` | modify bit | O(1) | no-arg versions affect all bits in O(N/w) |
| `b.count()` | popcount | O(N/w) | |
| `b.any()`, `b.none()`, `b.all()` | | O(N/w) | |
| `b << k`, `b >> k`, `&`, `\|`, `^`, `~` | bulk ops | O(N/w) | subset-sum DP: `dp \|= dp << w` |
| `b.to_string()`, `b.to_ulong()`, `b.to_ullong()` | convert | O(N) / O(1) | `to_ulong` throws if the value doesn't fit |
| `b._Find_first()`, `_Find_next(i)` | GCC extension | O(N/w) | not in libc++ |

## 10. pair / tuple / optional

| Function | What it does | Time | Notes |
|---|---|---|---|
| `make_pair(a, b)`, `{a, b}` | build | O(1) | |
| `p.first`, `p.second` | fields | O(1) | |
| `<`, `==` on pair/tuple | lexicographic compare | O(fields) | that is why `sort` / `priority_queue` / `set` work on them |
| `make_tuple`, `get<i>(t)`, `tie(a, b) = t` | tuple helpers | O(1) | `tie(a.x, b.y) < tie(b.x, a.y)` for multi-key comparators |
| `auto [a, b] = p;` | structured binding (C++17) | O(1) | `auto&` to bind by reference |
| `optional<T> o; o = 5; o.has_value(); *o; o.value_or(d)` | maybe-value (C++17) | O(1) | `nullopt` for empty |

## 11. string and string_view

| Function | What it does | Time | Notes |
|---|---|---|---|
| `s[i]`, `s.at(i)` | char access | O(1) | strings are mutable |
| `s.size()`, `s.length()`, `s.empty()` | | O(1) | |
| `s += t`, `s.append(t)`, `s.push_back(c)` | append | amortized O(len(t)) | `s = s + t` copies all of `s`: O(n + m) |
| `s.pop_back()` | remove last | O(1) | |
| `s.substr(pos, len)` | copy of a substring | O(len) | second argument is a **length**. Throws if `pos > size()` |
| `s.find(t, pos)` | first occurrence | O(n * m) worst | returns `string::npos` if absent. Implementations are naive-ish, not KMP |
| `s.find(c)`, `s.rfind(t)`, `s.find_first_of(chars)` | | O(n) / O(n * m) | |
| `s.compare(pos, len, t)` | compare in place | O(min(len, m)) | no copy |
| `s.insert(pos, t)` | insert | O(n + m) | |
| `s.erase(pos, len)` | erase | O(n) | `s.erase(0, 1)` is O(n) |
| `s.replace(pos, len, t)` | replace | O(n + m) | |
| `==`, `<`, `compare` | lexicographic | O(min(n, m)) | |
| `string(k, c)` | k copies of c | O(k) | |
| `reverse(s.begin(), s.end())` | in place | O(n) | |
| `sort(s.begin(), s.end())` | sort chars | O(n log n) | anagram key |
| `s.c_str()` | C string | O(1) | |
| `s.clear()` | | O(n) | trivially O(1) in practice for chars |
| `string_view sv(s); sv.substr(p, l)` | non-owning view (C++17) | O(1) | the view must not outlive `s`. `remove_prefix(k)` is O(1) |
| `getline(in, s)` / `getline(in, s, ',')` | read line / field | O(len) | |
| `istringstream in(s); in >> w;` | split on whitespace | O(n) total | |
| `ostringstream out; out << x; out.str()` | build formatted | O(output) | |

C++20-only, so **don't use in C++17**: `starts_with`, `ends_with`, `contains`. In C++17 write `s.rfind(p, 0) == 0` for starts-with and `s.size() >= p.size() && s.compare(s.size() - p.size(), p.size(), p) == 0` for ends-with.

## 12. Character functions and conversions

| Function | What it does | Time | Notes |
|---|---|---|---|
| `isdigit, isalpha, isalnum, isspace, islower, isupper` (`<cctype>`) | classify | O(1) | pass `(unsigned char)c`. Return a nonzero `int`, not necessarily 1 |
| `tolower(c)`, `toupper(c)` | convert case | O(1) | return `int`, so cast to `char` before printing or appending |
| `c - 'a'`, `c - '0'`, `'a' + i` | index / digit / back | O(1) | |
| `stoi(s)`, `stol`, `stoll`, `stod` | parse | O(len) | throw `invalid_argument` / `out_of_range`. Leading whitespace and trailing junk are allowed (`stoi("12ab") == 12`) |
| `to_string(x)` | format number | O(digits) | `to_string(1.5)` gives `"1.500000"` |
| `string(1, c)` | char to string | O(1) | |

## 13. Algorithms: sorting and selection

| Function | What it does | Time | Notes |
|---|---|---|---|
| `sort(f, l)` / `sort(f, l, cmp)` | sort | O(n log n) worst (introsort) | **not stable**. `cmp` must be a strict weak ordering (`<`, never `<=`) |
| `stable_sort(f, l, cmp)` | stable sort | O(n log n) with extra memory, O(n log^2 n) without | |
| `partial_sort(f, mid, l)` | smallest `mid - f` sorted at the front | O(n log k) | |
| `nth_element(f, nth, l)` | put the k-th in place, partition around it | O(n) average | worst case O(n log n) in modern libstdc++ (introselect) |
| `is_sorted(f, l)` | check | O(n) | |
| `sort(v.rbegin(), v.rend())` or `greater<>()` | descending | O(n log n) | |

## 14. Algorithms: binary search

All require the range to be sorted (partitioned) with respect to the comparator.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `lower_bound(f, l, x)` | first `>= x` | O(log n) on random-access iterators | on `set`/`map` iterators it does O(log n) comparisons but O(n) steps, so use the member |
| `upper_bound(f, l, x)` | first `> x` | O(log n) | |
| `equal_range(f, l, x)` | both bounds | O(log n) | |
| `binary_search(f, l, x)` | presence | O(log n) | returns `bool` only |
| `lower_bound(f, l, x, cmp)` | custom order | O(log n) | `cmp(element, x)`. For `upper_bound` it is `cmp(x, element)` |
| `partition_point(f, l, pred)` | first element where `pred` is false | O(log n) | the closest thing to a generic "first true" |

## 15. Algorithms: searching, counting, min/max

| Function | What it does | Time | Notes |
|---|---|---|---|
| `find(f, l, x)`, `find_if(f, l, p)` | first match | O(n) | returns `l` if none |
| `count(f, l, x)`, `count_if(f, l, p)` | count | O(n) | |
| `any_of`, `all_of`, `none_of` | predicate tests | O(n) | `all_of` on an empty range is `true` |
| `min(a, b)`, `max(a, b)` | | O(1) | both arguments must have the same type. Return a const reference (dangles if both are temporaries bound to `auto&`) |
| `min({a, b, c})`, `max({...})` | initializer list | O(k) | |
| `min_element`, `max_element` | iterator to the extreme | O(n) | first occurrence. `end()` on empty, so check before dereferencing |
| `minmax_element(f, l)` | both | O(n), about 1.5n comparisons | returns a pair of iterators |
| `clamp(x, lo, hi)` | bound (C++17) | O(1) | |
| `search(f, l, sf, sl)` | find subsequence | O(n * m) | |
| `equal(f1, l1, f2)` | compare ranges | O(n) | palindrome: `equal(s.begin(), s.begin() + n/2, s.rbegin())` |
| `mismatch` | first difference | O(n) | |

## 16. Algorithms: modifying

| Function | What it does | Time | Notes |
|---|---|---|---|
| `reverse(f, l)` | reverse | O(n) | |
| `rotate(f, mid, l)` | left-rotate so `mid` becomes first | O(n) | returns the new position of the old first element |
| `swap(a, b)`, `iter_swap(it1, it2)` | swap | O(1) (O(1) for containers too) | |
| `fill(f, l, x)`, `fill_n(f, k, x)` | assign | O(n) | |
| `copy(f, l, out)`, `copy_n` | copy | O(n) | `back_inserter(v)` to append |
| `transform(f, l, out, op)` | map | O(n) | e.g. lowercase a string in place |
| `unique(f, l)` | collapse **adjacent** duplicates | O(n) | returns the new end, so follow with `erase`. Sort first for full dedupe |
| `remove(f, l, x)`, `remove_if(f, l, p)` | shift kept elements forward | O(n) | doesn't shrink the container. Erase-remove idiom |
| `replace(f, l, a, b)` | replace values | O(n) | |
| `next_permutation(f, l)`, `prev_permutation` | next lexicographic permutation | O(n) worst, amortized O(1) | returns `false` at the last permutation and resets to sorted. Handles duplicates |
| `shuffle(f, l, rng)` | random permutation | O(n) | `random_shuffle` was removed in C++17 |
| `merge(f1, l1, f2, l2, out)` | merge two sorted ranges | O(n + m) | `inplace_merge` for adjacent ranges |
| `partition(f, l, p)`, `stable_partition` | split by predicate | O(n), stable is O(n log n) without memory | |

## 17. Numeric

`<numeric>` unless noted.

| Function | What it does | Time | Notes |
|---|---|---|---|
| `accumulate(f, l, init)` | sum (or fold with an op) | O(n) | the result type is the type of `init`: use `0LL` for 64-bit sums |
| `partial_sum(f, l, out)` | inclusive prefix sums | O(n) | the running sum uses the **input** value type, which can overflow for `int` input |
| `inclusive_scan`, `exclusive_scan` (C++17) | prefix sums | O(n) | `exclusive_scan(f, l, out, 0LL)` sums in `long long` |
| `reduce(f, l, init)` (C++17) | unordered sum | O(n) | |
| `adjacent_difference(f, l, out)` | difference array | O(n) | |
| `iota(f, l, start)` | fill `start, start+1, ...` | O(n) | index arrays, DSU parents |
| `inner_product(f1, l1, f2, init)` | dot product | O(n) | |
| `gcd(a, b)`, `lcm(a, b)` (C++17) | | O(log min(a, b)) | `lcm` can overflow, so compute `a / gcd(a, b) * b` in 64-bit |

## 18. Math and bit builtins

| Function | What it does | Time | Notes |
|---|---|---|---|
| `abs(x)` (`<cstdlib>` for integers, `<cmath>` for floats), `llabs` | absolute value | O(1) | `abs(INT_MIN)` overflows (UB) |
| `sqrt`, `cbrt`, `pow`, `exp`, `log`, `log2`, `log10` | floating math | O(1) | `pow` returns `double`. Never use it for integer powers. Integer square root: adjust `sqrtl(n)` by +-1 |
| `floor`, `ceil`, `round`, `trunc` | rounding | O(1) | integer ceil: `(a + b - 1) / b` for `a >= 0, b > 0` |
| `hypot(x, y)` | `sqrt(x^2 + y^2)` without overflow | O(1) | |
| `fabs(a - b) < 1e-9` | float compare | O(1) | |
| `INT_MAX`, `INT_MIN`, `LLONG_MAX`, `LLONG_MIN` (`<climits>`) | limits | | `numeric_limits<T>::max()`, `::min()`, `::lowest()`, `::infinity()` |
| `__builtin_popcount(x)`, `__builtin_popcountll(x)` | set bits | O(1) | GCC/clang. C++20 `std::popcount` |
| `__builtin_ctz(x)`, `__builtin_ctzll` | trailing zeros | O(1) | **UB for 0** |
| `__builtin_clz(x)`, `__builtin_clzll` | leading zeros | O(1) | **UB for 0**. `31 - __builtin_clz(x)` is floor(log2 x) |
| `__builtin_parity(x)` | popcount mod 2 | O(1) | |
| `__lg(x)` | floor(log2 x) | O(1) | GCC libstdc++ internal, not in libc++ |
| `__int128` | 128-bit integer | O(1) | GCC/clang on 64-bit. No I/O support |
| `x & -x`, `x & (x - 1)`, `(x >> i) & 1`, `x \| (1 << i)` | bit tricks | O(1) | parenthesize: `==` binds tighter than `&` |
| `for (s = m; s; s = (s - 1) & m)` | enumerate submasks | O(2^popcount(m)) | over all masks: O(3^n) total |

## 19. Random

| Function | What it does | Time | Notes |
|---|---|---|---|
| `mt19937 rng(seed)`, `mt19937_64` | Mersenne Twister engine | O(1) per draw | seed with `random_device{}()` or a fixed value for reproducibility |
| `uniform_int_distribution<int>(a, b)(rng)` | integer in **[a, b] inclusive** | O(1) | unbiased |
| `uniform_real_distribution<double>(a, b)(rng)` | real in [a, b) | O(1) | |
| `rand()` | int in [0, RAND_MAX] | O(1) | `RAND_MAX` is at least 32767. `rand() % n` is slightly biased |
| `shuffle(f, l, rng)` | uniform permutation | O(n) | |
| `sample(f, l, out, k, rng)` (C++17) | k random elements | O(n) | |

## 20. Iterator helpers

| Function | What it does | Time | Notes |
|---|---|---|---|
| `next(it, k)`, `prev(it, k)` | step without modifying `it` | O(1) random access, O(k) otherwise | |
| `advance(it, k)` | step in place | same | |
| `distance(a, b)` | count steps | O(1) random access, O(n) otherwise | |
| `begin(c)`, `end(c)`, `rbegin`, `rend` | | O(1) | `it - v.begin()` gives an index for vector/deque/string |
| `back_inserter(v)` | output iterator that appends | O(1) per write | |

## 21. I/O

| Function | What it does | Time | Notes |
|---|---|---|---|
| `ios::sync_with_stdio(false); cin.tie(nullptr);` | fast iostreams | | after this, don't mix with `scanf`/`printf` |
| `cin >> x` | read a whitespace-delimited token | O(len) | returns the stream, so `while (cin >> x)` reads until EOF |
| `getline(cin, s)` | read a line | O(len) | after `cin >> n`, the first `getline` returns the rest of that line |
| `cin.ignore(numeric_limits<streamsize>::max(), '\n')` | skip the rest of a line | | |
| `cout << x << '\n'` | write | | `endl` also flushes, which is slow in loops |
| `cout << fixed << setprecision(6) << d` (`<iomanip>`) | float formatting | | |
| `cerr << ...` | debug output | | unbuffered, not part of the judged output |

---

## 22. Complexity cheat table: C++ vs Java vs Python

Average or amortized unless marked. "worst" is shown where it differs and matters.

### Dynamic array

| Operation | C++ `vector` | Java `ArrayList` | Python `list` |
|---|---|---|---|
| index read/write | O(1) | O(1) `get/set` | O(1) |
| append | amortized O(1) `push_back` | amortized O(1) `add` | amortized O(1) `append` |
| pop last | O(1) `pop_back` | O(1) `remove(size()-1)` | O(1) `pop()` |
| insert/remove at front | O(n) | O(n) `add(0, x)`, `remove(0)` | O(n) `insert(0, x)`, `pop(0)` |
| remove by value | O(n) erase-remove | O(n) `remove(Object)` (careful: `remove(int)` removes by index) | O(n) `remove(x)` |
| contains | O(n) `find` | O(n) `contains` | O(n) `in` |
| slice/copy k elements | O(k) | O(k) `subList` is an O(1) **view**. Copy with `new ArrayList<>(...)` | O(k) `a[i:j]` |
| sort | O(n log n) unstable | O(n log n) stable (TimSort) | O(n log n) stable (TimSort) |
| extend by k | O(k) `insert(end, ...)` | O(k) `addAll` | O(k) `extend` |

### Deque, stack, queue

| Operation | C++ `deque` | Java `ArrayDeque` | Python `collections.deque` |
|---|---|---|---|
| push/pop either end | O(1) | O(1) amortized | O(1) |
| index i | O(1) | not supported | O(n) (O(1) at the ends) |
| peek | O(1) `front/back` | O(1) `peekFirst/peekLast` | O(1) `d[0]`, `d[-1]` |

### Linked list

| Operation | C++ `list` | Java `LinkedList` | Python |
|---|---|---|---|
| insert/erase at a known node | O(1) via iterator | O(1) via `ListIterator` only. `remove(Object)` is O(n) | none (use `OrderedDict` or custom nodes) |
| move node to front | O(1) `splice` | no API | `OrderedDict.move_to_end` O(1) |
| index i | O(i) | O(min(i, n-i)) | |

### Heap

| Operation | C++ `priority_queue` | Java `PriorityQueue` | Python `heapq` |
|---|---|---|---|
| default order | **max** | **min** | **min** |
| push | O(log n) | O(log n) `offer` | O(log n) `heappush` |
| pop top | O(log n) | O(log n) `poll` | O(log n) `heappop` |
| peek | O(1) `top` | O(1) `peek` | O(1) `h[0]` |
| build from n items | O(n) range ctor | O(n) `new PriorityQueue<>(collection)` | O(n) `heapify` |
| remove arbitrary | not supported | O(n) `remove(Object)` | O(n) (remove + `heapify`) |
| contains | not supported | O(n) | O(n) |
| top k of n | O(n log k) with a size-k heap | same | `nlargest/nsmallest(k, it)` O(n log k) |

### Hash map / set

| Operation | C++ `unordered_map` | Java `HashMap` | Python `dict` / `set` |
|---|---|---|---|
| get/put/remove/contains | O(1) avg, **O(n) worst** | O(1) avg, **O(log n) worst** for `Comparable` keys (treeified bins, Java 8+), else O(n) | O(1) avg, **O(n) worst** |
| missing key read | `m[k]` inserts the default | `get` gives `null` | `KeyError` (`get`, `defaultdict`, `Counter` alternatives) |
| iteration order | unspecified | unspecified (`LinkedHashMap`: insertion or access order) | insertion order (3.7+) |
| tuple/pair key | needs a custom hash | `record`/`List`/`long`. `int[]` uses identity | `tuple` |
| iterate all | O(n + buckets) | O(n + capacity) | O(n) |

### Ordered map / set

| Operation | C++ `map`/`set`/`multiset` | Java `TreeMap`/`TreeSet` | Python |
|---|---|---|---|
| insert/erase/find | O(log n) | O(log n) | `SortedList` (3rd-party): O(log n) amortized. Stdlib `bisect.insort`: O(n) |
| floor/ceiling | O(log n) `lower_bound` / `upper_bound` + `prev` | O(log n) `floorKey`/`ceilingKey`/`lowerKey`/`higherKey` | O(log n) `bisect_left/right` on a sorted list |
| min/max | O(1) `begin`/`rbegin` | O(log n) `firstKey`/`lastKey` | O(1) `sl[0]`, `sl[-1]` |
| duplicates | `multiset` | not supported (use a `TreeMap` of counts) | `SortedList` allows them |
| k-th smallest | O(k) (`next`). O(log n) only with GCC `pb_ds` | O(k) via iteration | O(log n) `sl[k]` |
| range view | iterate `[lower_bound(a), lower_bound(b))` | `subMap`/`headMap`/`tailMap` O(log n) views | `sl.irange(a, b)` |

### Strings

| Operation | C++ `std::string` | Java `String` / `StringBuilder` | Python `str` |
|---|---|---|---|
| mutable | yes | `String` no. `StringBuilder` yes | no |
| char access | O(1) `s[i]` | O(1) `charAt` | O(1) `s[i]` |
| append char | amortized O(1) `+=` | `String +=` O(n). `sb.append` amortized O(1) | `+=` O(n) in general. `list.append` + `join` |
| substring length k | O(k) `substr(pos, len)` | O(k) `substring(b, e)` | O(k) `s[b:e]` |
| find substring | O(n*m) worst `find` | O(n*m) worst `indexOf` | `in` / `find`: typically linear. Worst case depends on version (two-way algorithm for long needles in 3.10+) |
| compare | O(min(n, m)) `==` | O(min(n, m)) `equals` (`==` is identity) | O(min(n, m)) `==` |
| reverse | O(n) `reverse` in place | O(n) `new StringBuilder(s).reverse()` | O(n) `s[::-1]` |
| split | O(n) `istringstream` / `getline` | O(n) `split(regex)` (regex cost) | O(n) `split()` |
| hash | O(n) each time | O(n) first time, then cached in the `String` object | O(n) first time, then cached |
| to int | O(len) `stoi` | O(len) `Integer.parseInt` | O(len) `int(s)` (very long strings are quadratic and capped at 4300 digits by default, 3.11+) |

### Algorithms and math

| Operation | C++ | Java | Python |
|---|---|---|---|
| sort | O(n log n) `sort` (unstable), `stable_sort` | O(n log n) `Arrays.sort` (primitives: quicksort. Objects: stable TimSort) | O(n log n) `sorted`/`sort` (stable) |
| binary search | O(log n) `lower_bound`/`upper_bound` | O(log n) `Arrays.binarySearch` (any match, or `-(ins)-1`) | O(log n) `bisect_left`/`bisect_right` |
| k-th element (select) | O(n) avg `nth_element` | none (sort or a heap) | none (`heapq.nsmallest(k, a)[-1]`, O(n log k)) |
| next permutation | O(n) `next_permutation` | hand-written | `itertools.permutations` generator |
| prefix sums | O(n) `partial_sum` | O(n) loop / `Arrays.parallelPrefix` | O(n) `itertools.accumulate` |
| reverse | O(n) `reverse` | O(n) `Collections.reverse` (lists only) | O(n) `reverse()` / `[::-1]` |
| dedupe | O(n log n) `sort` + `unique` + `erase` | O(n) `new HashSet<>(list)` / `stream().distinct()` | O(n) `set(a)`, order-keeping `dict.fromkeys(a)` |
| gcd | O(log) `std::gcd` | hand-written / `BigInteger.gcd` | O(log) `math.gcd` |
| modular power | hand-written O(log e) | `BigInteger.modPow` or hand-written | O(log e) `pow(b, e, m)` |
| popcount | O(1) `__builtin_popcount` | O(1) `Integer.bitCount` | O(1) for machine-size ints `int.bit_count()` (3.10) |
| integer overflow | UB | wraps | none (arbitrary precision. Big-int ops cost O(digits)) |
| recursion limit | ~8 MB stack | ~0.5-1 MB stack | 1000 frames by default |
