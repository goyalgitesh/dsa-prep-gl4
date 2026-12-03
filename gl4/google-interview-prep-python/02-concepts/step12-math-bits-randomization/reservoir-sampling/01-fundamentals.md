# Reservoir Sampling

> Added for Google prep: powers "random node / random leaf in a growing tree"
> (day15/06) and "random user from a live-stream of comments" (asked onsite).

## When to reach for it
Trigger words: "uniform random element from a stream", "unknown / unbounded
size", "can't store everything", "pick k at random from n where n is huge or
streaming", "random node added over time". If you could store all elements, a
single index pick is enough — reservoir sampling is specifically for when you
cannot, or when elements keep arriving.

## k = 1 (single sample)
Keep one `chosen`. For the i-th element (1-indexed), replace `chosen` with it
with probability 1/i.
```python
import random

chosen = None
count = 0
def offer(x) -> None:
    global chosen, count
    count += 1
    if random.randrange(count) == 0:  # prob 1/count
        chosen = x
```
**Why uniform (induction):** after n elements each has prob 1/n. Element n is
kept with prob 1/n. An earlier element kept its 1/(n-1) and survives step n with
prob (n-1)/n → 1/(n-1) · (n-1)/n = 1/n. ∎

## k > 1
Fill the reservoir with the first k. For the i-th element (i > k), keep it with
probability k/i; if kept, evict a uniformly random reservoir slot.
```python
import random

res = []
count = 0
def offer(x) -> None:
    global count
    count += 1
    if len(res) < k:
        res.append(x)
    else:
        j = random.randrange(count)
        if j < k:
            res[j] = x
```

## The growing-tree variant (day15/06)
- `getRandomNode` uniform over all nodes: if you may store node pointers in a
  flat list, it's just `random.choice(nodes)` — O(1), no reservoir
  needed. Reservoir is the answer when the interviewer forbids storing all
  nodes.
- `getRandomLeafNode`: maintain the *current* leaf set with the swap-with-last +
  index-map trick so a node leaving the leaf set (when it gains a child) is an
  O(1) removal, and the pick stays uniform.

## Pitfalls
- `rand() % count` has modulo bias for huge counts; mention `random.randrange` (unbiased) +
  `uniform_int_distribution` for production.
- Be ready to PROVE uniformity — that's what the interviewer is testing.
- Distinguish "uniform over all so far" vs "uniform over a filtered subset"
  (leaves only) — different maintained sets.
