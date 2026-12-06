# Fenwick tree (BIT): point addition and prefix sums

**Study priority:** Follow-up / extension. [P058](#patterns/P058) · [P001](#patterns/P001)

## Recognize

Dynamic prefix or range sums, frequency/rank queries with known compressed keys.

## Invariant and correctness

Internal node i (1-based) stores the sum over i-lowbit(i)+1 through i inclusive. Update visits covering blocks; prefix query strips the lowest set bit to cover disjoint blocks.

## Reusable approach

Expose 0-based indices; internally add one. Prefix(end) sums [0,end). Range(l,r)=prefix(r)-prefix(l). Fenwick is simpler for sums; segment trees cover arbitrary associative aggregates. Rank search requires nonnegative frequencies.

## Worked dry run

A=[2,1,4]. prefix(3)=7. Add -3 at index 2: A=[2,1,1]. range(1,3)=2. Prefix blocks are disjoint; subtracting excludes the first element.

## Complexity

O(log n) addition/query, O(n) space, O(n log n) build via repeated additions (linear construction possible).

## Edge-case checklist

Never update internal index 0; negative deltas are legal for sums; use wide totals; empty range; upper endpoint n.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```python
class BIT:
    def __init__(self, n):
        self.t = [0]*(n+1)
    def add(self, i, x):
        i += 1
        while i < len(self.t):
            self.t[i] += x
            i += i & -i
    def prefix(self, e):
        s = 0
        while e:
            s += self.t[e]
            e -= e & -e
        return s
    def range(self, l, r):
        return self.prefix(r)-self.prefix(l)

import random
g = random.Random(2)
a = [0]*17
b = BIT(17)
for _ in range(3000):
    j, v = g.randrange(17), g.randrange(-50, 51)
    a[j] += v
    b.add(j, v)
    e = g.randrange(18)
    assert b.prefix(e) == sum(a[:e])
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/count-of-smaller-numbers-after-self/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Support range addition and point query with a difference BIT; derive the two-BIT formula for range sums.
- Explain your invariant, complexity and boundary tests aloud before moving on.
