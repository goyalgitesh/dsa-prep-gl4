# Segment tree: point update and range maximum

**Study priority:** Follow-up / extension. [P057](#patterns/P057) · [P106](#patterns/P106)

## Recognize

Many interleaved updates and range aggregate queries; max/min/sum with an associative merge.

## Invariant and correctness

Every tree node stores the merge of its represented range. The iterative query on [l,r) consumes disjoint nodes that partition the interval. Use the identity (negative infinity for maximum), never zero if values may be negative.

## Reusable approach

Pad leaves to a power of two, build parents bottom-up. Update one leaf, then ancestors. Query by moving both endpoints upward; include an odd left endpoint and decrement/include an odd right endpoint. Range updates require compatible lazy tags, not repeated point updates.

## Worked dry run

A=[-5,-2,-9,4]. max[0,3)=-2. Set A[1]=-10. max[0,3)=-5; max[2,4)=4. Each point update changes only the ancestors of its leaf.

## Complexity

O(n) build, O(log n) point update/query, O(n) space. Empty query returns identity; public callers validate 0 <= l <= r <= n.

## Edge-case checklist

All negative values; n=1; empty range; non-power-of-two size; repeated updates; range end exclusive.

## Runnable implementation and checks

The standalone example below includes assertions. It is independently runnable in the selected language. The deployment tests compile or run it; passing tests are not a proof for all inputs.

<!-- CURATED_STANDALONE_EXAMPLE -->
```python
class Seg:
    def __init__(self, a):
        self.n = 1
        while self.n < len(a):
            self.n *= 2
        self.t = [float("-inf")] * (2*self.n)
        self.t[self.n:self.n+len(a)] = a
        for i in range(self.n-1, 0, -1):
            self.t[i] = max(self.t[2*i], self.t[2*i+1])
    def set(self, i, x):
        i += self.n
        self.t[i] = x
        while i > 1:
            i //= 2
            self.t[i] = max(self.t[2*i], self.t[2*i+1])
    def query(self, l, r):
        l, r = l+self.n, r+self.n
        ans = float("-inf")
        while l < r:
            if l % 2:
                ans = max(ans, self.t[l])
                l += 1
            if r % 2:
                r -= 1
                ans = max(ans, self.t[r])
            l, r = l//2, r//2
        return ans

import random
g = random.Random(13)
for n in range(1, 34):
    a = [-7]*n
    t = Seg(a)
    for _ in range(200):
        i = g.randrange(n)
        a[i] = g.randrange(-50, 51)
        t.set(i, a[i])
        l = g.randrange(n)
        r = g.randrange(l+1, n+1)
        assert t.query(l, r) == max(a[l:r])
```

## Practice and follow-up

- [Anchor exercise](https://leetcode.com/problems/range-sum-query-mutable/) — solve before opening hints; adapt the template to the actual contract.
- **Part 2:** Support range addition plus maximum queries with lazy propagation; define tag composition and when to push before descending.
- Explain your invariant, complexity and boundary tests aloud before moving on.
