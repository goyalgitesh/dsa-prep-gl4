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

## The tools in Java
- `TreeSet<T>` / `TreeMap<T,Integer>` (counts as a multiset): ordered, O(log n) add/remove/lookup.
  - `s.ceiling(x)` (or `ceilingKey`) → first element ≥ x (the **successor-or-equal**).
  - `Integer p = s.lower(x); /* predecessor, null if none */`
- `TreeMap<K,V>` when you also need a payload per key.
- For order-statistics (k-th smallest, rank of x) Java has no built-in; use a
  Fenwick/segment tree over compressed values, or the GCC PBDS
  `tree<..., tree_order_statistics_node_update>` with `find_by_order` /
  `order_of_key`.

## Neighbour query pattern (the day15/01 use)
On inserting `x`, the only triplets that can newly qualify are tight ones using
`x` and its sorted neighbours. Grab up to two neighbours on each side:
```java
TreeMap<Double, Integer> s = new TreeMap<>();  // multiset: value -> count
s.merge(x, 1, Integer::sum);          // insert x
// collect window around x with s.lowerKey(..) / s.higherKey(..) (twice each, null-check every step):
// lowerKey(lowerKey(x)), lowerKey(x), x, higherKey(x), higherKey(higherKey(x))
// check every 3 consecutive in that window for the |a-b|,|b-c|,|a-c| <= D test
```
A valid triplet is always three **consecutive** values in sorted order (if any
gap > D the triplet fails), so you never scan the whole set.

## Two-ordered-sets idioms worth knowing
- **Sliding-window median / k-th**: a low-set (max side) + high-set (min side),
  rebalanced on each insert/erase.
- **MK-average / window with trimmed ends**: three `TreeMap` multisets (low / mid / high)
  to drop the smallest k and largest k of the last m.

## Pitfalls
- Use a `TreeMap<Integer,Integer>` of counts if duplicates are possible; `TreeSet` silently drops them.
- Erase by ITERATOR, not by value, when removing one of several equal keys:
  `s.erase(s.find(v))` removes a single copy; `s.erase(v)` removes ALL copies.
- `lower`/`higher`/`first`/`last` return `null` or throw `NoSuchElementException` at the ends — always bounds-check (null-check) neighbours.
- Floating-point keys: be careful with exact equality / tolerance.
