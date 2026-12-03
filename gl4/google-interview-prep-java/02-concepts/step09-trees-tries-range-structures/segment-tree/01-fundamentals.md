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
```java
class SegMax {
    int n; long[] t;
    SegMax(int n) {
        this.n = n;
        t = new long[2 * n];
        Arrays.fill(t, Long.MIN_VALUE);
    }
    void update(int p, long v) {        // t[leaf p] = max(., v)
        p += n; t[p] = Math.max(t[p], v);
        for (p >>= 1; p >= 1; p >>= 1) t[p] = Math.max(t[2 * p], t[2 * p + 1]);
    }
    long query(int l, int r) {          // max over [l, r)
        long res = Long.MIN_VALUE;
        for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
            if ((l & 1) == 1) res = Math.max(res, t[l++]);
            if ((r & 1) == 1) res = Math.max(res, t[--r]);
        }
        return res;
    }
}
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
```java
int[] bit; // size V+1, 1-indexed
void add(int i, int v) { for (; i < bit.length; i += i & -i) bit[i] += v; }
int sum(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; } // prefix [1..i]
```
Use BIT for prefix (max/sum); segment tree for arbitrary sub-range max or lazy
range updates.

## Pitfalls
- Coordinate-compress when values reach 1e9 but n is small.
- Off-by-one on strict vs non-strict bounds (x-1 vs x).
- Empty range query must return the identity (Long.MIN_VALUE for max, 0 for sum).
