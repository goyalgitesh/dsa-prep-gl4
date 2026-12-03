# Ordered Set / Balanced BST Over a Stream

> Added for Google prep: powers "find a triplet within distance D in a stream"
> (day15/01), which appeared 3+ times. Also the backbone of many "online /
> after each arrival" questions.

## When to reach for it
Trigger words: "stream of values, query after each arrival", "nearest
neighbour / predecessor / successor", "elements within distance D", "insert and
delete arbitrary values and still ask for min/max/order", "median of a stream"
(two of them). You need sorted order PLUS O(log n) insert AND erase. A plain
sorted array gives sorted order but O(n) insert/erase, so it loses.

## The tools in C++
- `std::set<T>` / `std::multiset<T>`: ordered, O(log n) insert/erase/find.
  - `it = s.lower_bound(x)` → first element ≥ x (the **successor-or-equal**).
  - `if (it != s.begin()) { auto p = prev(it); /* predecessor */ }`
- `std::map<K,V>` when you also need a payload per key.
- For order-statistics (k-th smallest, rank of x) C++ has no built-in; use a
  Fenwick/segment tree over compressed values, or the GCC PBDS
  `tree<..., tree_order_statistics_node_update>` with `find_by_order` /
  `order_of_key`.

## Neighbour query pattern (the day15/01 use)
On inserting `x`, the only triplets that can newly qualify are tight ones using
`x` and its sorted neighbours. Grab up to two neighbours on each side:
```cpp
multiset<double> s;
auto it = s.insert(x);           // returns iterator at x
// collect window: prev(prev(it)), prev(it), it, next(it), next(next(it))
// check every 3 consecutive in that window for the |a-b|,|b-c|,|a-c| <= D test
```
A valid triplet is always three **consecutive** values in sorted order (if any
gap > D the triplet fails), so you never scan the whole set.

## Two-ordered-sets idioms worth knowing
- **Sliding-window median / k-th**: a low-set (max side) + high-set (min side),
  rebalanced on each insert/erase.
- **MK-average / window with trimmed ends**: three multisets (low / mid / high)
  to drop the smallest k and largest k of the last m.

## Pitfalls
- Use `multiset` if duplicates are possible; `set` silently drops them.
- Erase by ITERATOR, not by value, when removing one of several equal keys:
  `s.erase(s.find(v))` removes a single copy; `s.erase(v)` removes ALL copies.
- `prev(s.begin())` and `next(s.end())` are UB — always bounds-check iterators.
- Floating-point keys: be careful with exact equality / tolerance.
