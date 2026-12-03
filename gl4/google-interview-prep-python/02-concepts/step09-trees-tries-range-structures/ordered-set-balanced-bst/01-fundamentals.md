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

## The tools in Python
- `sortedcontainers.SortedList` / `SortedSet`: ordered, O(log n) add/remove/bisect (`pip install sortedcontainers`; or use `bisect.insort` on a plain list).
  - `i = s.bisect_left(x)` → index of the first element ≥ x (the **successor-or-equal**).
  - `if i > 0: p = s[i - 1]  # predecessor`
- `SortedDict` (sortedcontainers) when you also need a payload per key.
- For order-statistics (k-th smallest, rank of x) Python has no built-in tree; `SortedList` gives `s[k]` and `bisect_left` in O(log n), otherwise use a
  Fenwick/segment tree over compressed values, or the GCC PBDS
  `tree<..., tree_order_statistics_node_update>` with `find_by_order` /
  `order_of_key`.

## Neighbour query pattern (the day15/01 use)
On inserting `x`, the only triplets that can newly qualify are tight ones using
`x` and its sorted neighbours. Grab up to two neighbours on each side:
```python
# pip install sortedcontainers; or use bisect.insort on a list
from sortedcontainers import SortedList

s = SortedList()                 # multiset of floats
s.add(x)
i = s.bisect_left(x)             # index of x
# collect window: s[i-2], s[i-1], s[i], s[i+1], s[i+2] (bounds-check the indices)
# check every 3 consecutive in that window for the |a-b|,|b-c|,|a-c| <= D test
```
A valid triplet is always three **consecutive** values in sorted order (if any
gap > D the triplet fails), so you never scan the whole set.

## Two-ordered-sets idioms worth knowing
- **Sliding-window median / k-th**: a low-set (max side) + high-set (min side),
  rebalanced on each insert/erase.
- **MK-average / window with trimmed ends**: three `SortedList`s (low / mid / high)
  to drop the smallest k and largest k of the last m.

## Pitfalls
- Use `SortedList` (a multiset) if duplicates are possible; `SortedSet` silently drops them.
- Erase by ITERATOR, not by value, when removing one of several equal keys:
  `s.erase(s.find(v))` removes a single copy; `s.erase(v)` removes ALL copies.
- `s[-1]` on an empty list and indices `i-1` / `i+1` out of range raise `IndexError` (negative indices silently wrap!) — always bounds-check indices.
- Floating-point keys: be careful with exact equality / tolerance.
