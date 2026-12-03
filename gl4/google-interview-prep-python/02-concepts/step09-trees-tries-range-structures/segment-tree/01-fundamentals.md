# Segment Tree (Range Query + Point Update)

> Added for Google prep: powers LIS-with-diff-≤-k (day15/02) and count-smaller.
> Google asks this as the *hard follow-up* to a normal LIS/inversion question.

## When to reach for it
Trigger words: "range max/min/sum with updates", "longest subsequence where the
previous value lies in a value-range", "count of elements less than x seen so
far", "k-th order statistic over a changing set". Anytime a DP transition is
`dp[i] = f( best dp over a RANGE of earlier states )` and that range is keyed by
value, a segment tree (or Fenwick/BIT) collapses the inner loop from O(n) to
O(log n).

## Core idea
A binary tree over array indices [0..M-1]. Each node stores an aggregate
(max/min/sum) of its segment. Two operations, both O(log M):
- **point update**: relax position p, then fix ancestors.
- **range query**: combine the O(log M) canonical nodes covering [l, r].

## Iterative range-max template (0-indexed leaves, size n)
```python
NEG_INF = float('-inf')  # Python ints don't overflow; -inf plays the role of LLONG_MIN

class SegMax:
    def __init__(self, n: int):
        self.n = n
        self.t = [NEG_INF] * (2 * n)

    def update(self, p: int, v) -> None:        # t[leaf p] = max(., v)
        p += self.n
        self.t[p] = max(self.t[p], v)
        p >>= 1
        while p >= 1:
            self.t[p] = max(self.t[2 * p], self.t[2 * p + 1])
            p >>= 1

    def query(self, l: int, r: int):            # max over [l, r)
        res = NEG_INF
        l += self.n
        r += self.n
        while l < r:
            if l & 1:
                res = max(res, self.t[l])
                l += 1
            if r & 1:
                r -= 1
                res = max(res, self.t[r])
            l >>= 1
            r >>= 1
        return res
```

## LIS with adjacent diff ≤ k (the day15/02 use)
- Coordinate space = the value axis (1..maxVal). `seg` indexed by value.
- Sweep nums left→right. For value `x = nums[i]`:
  `best = query(max(1, x-k), x) + 1;  ans = max(ans, best);  update(x, best);`
  (query range is [x-k, x-1] inclusive → half-open [x-k, x)).
- Strictly increasing ⇒ exclude x itself. O(n log V).

## Fenwick (BIT) — lighter when you only need prefix aggregates
For "count smaller to the right" / prefix-sum-of-counts, a BIT over
coordinate-compressed values is shorter than a segment tree:
```python
bit = [0] * (V + 1)  # size V+1, 1-indexed

def add(i: int, v: int) -> None:
    while i < len(bit):
        bit[i] += v
        i += i & -i

def sum_(i: int) -> int:  # prefix [1..i]
    s = 0
    while i > 0:
        s += bit[i]
        i -= i & -i
    return s
```
Use BIT for prefix (max/sum); segment tree for arbitrary sub-range max or lazy
range updates.

## Pitfalls
- Coordinate-compress when values reach 1e9 but n is small.
- Off-by-one on strict vs non-strict bounds (x-1 vs x).
- Empty range query must return the identity (`float('-inf')` for max, 0 for sum).
