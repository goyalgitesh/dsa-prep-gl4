# Binary Search — Complete Mastery (Google L4)

> **The one sentence that unlocks everything:**
> Binary search is not about sorted arrays. It is about **finding the boundary of a monotone predicate.**
> Sorted arrays are just the most common way that monotonicity shows up.

---

# PART 0 — The Mental Model

## 0.1 The real definition

You have:

1. A **search space** — a range of candidates `[lo, hi)`. These can be **indices** (`0..n`) or **values** (`1..10^18`).
2. A **predicate** `P(x) -> bool` that is **monotone**: once it becomes true it stays true.

```
x:     0  1  2  3  4  5  6  7  8
P(x):  F  F  F  F  T  T  T  T  T
                   ^
                   the boundary — this is ALWAYS what you're looking for
```

Every binary search problem in existence is: **"find the first `x` where `P(x)` is true."**

That's it. Exact search, `bisect_left`, Koko eating bananas, median of two sorted arrays, kth smallest in a matrix — all of them are `firstTrue(P)` once you name `P` correctly.

## 0.2 The three-question ritual (say this out loud in the interview)

Before writing a single line:

| # | Question | Example answer (Koko, LC 875) |
|---|---|---|
| 1 | **What is my search space?** | speeds `1 .. max(piles)` |
| 2 | **What is `P(x)`?** | "can finish in ≤ h hours at speed x" |
| 3 | **Why is `P` monotone?** | "a faster speed never takes more hours, so `P(x) ⇒ P(x+1)`" |

If you cannot answer #3, **binary search is invalid** and you must find another approach. Saying #3 out loud is free interview credit — it's exactly the reasoning L4 interviewers listen for.

## 0.3 The deeper truth: the invariant, not monotonicity

Monotonicity is the *usual* reason binary search works, but the **actual** requirement is weaker:

> **You need to be able to discard half the space while preserving the invariant "an answer still lies in `[lo, hi]`".**

This is why binary search works on **peak finding** and **rotated arrays**, where `P` is *not* globally monotone. You can't build an `FFFTTT` table, but each comparison still lets you throw away a half that provably doesn't need to be looked at. Keep this in your pocket — it's the reasoning that rescues you on unusual problems.

---

# PART 1 — The Template Discipline

Most people carry three templates and mix them up under pressure. Here is a discipline that reduces it to **one primary + one escape hatch**, and eliminates the infinite-loop bug class entirely.

## 1.1 THE PRIMARY TEMPLATE — `firstTrue`

Memorize this shape. It is 90% of everything.

```python
# Returns the smallest x in [lo, hi) with P(x) == true.
# Returns hi if no such x exists.
# PRECONDITION: P is monotone F...F T...T over [lo, hi).
def first_true(lo: int, hi: int) -> int:     # half-open: hi is EXCLUSIVE
    while lo < hi:
        mid = lo + (hi - lo) // 2            # floor; (Python ints never overflow, keep the habit)
        if P(mid):
            hi = mid                         # mid MIGHT be the answer -> keep it
        else:
            lo = mid + 1                     # mid is definitely NOT -> discard it
    return lo                                # lo == hi == the boundary
```

**The loop invariant (state this out loud):**

```
everything in [start, lo)  is FALSE   (proven)
everything in [hi, end)    is TRUE    (proven)
the boundary is somewhere in [lo, hi] (unknown)
```

**Why it terminates:** `mid` is always in `[lo, hi-1]`. `hi = mid` strictly decreases `hi` (since `mid < hi`). `lo = mid + 1` strictly increases `lo`. The range shrinks every iteration. No exceptions.

**Why `hi` is exclusive:** so that "no answer exists" is representable as `lo == hi == end`. This is what lets `bisect_left` return `n` for "insert at the end".

## 1.2 THE MIRROR — `lastTrue` (without ever writing `lo = mid`)

For `T...T F...F` predicates ("largest x that works"), do **not** switch to a ceiling-mid template. Instead:

> **`lastTrue(P) = firstTrue(NOT P) - 1`**

```python
# Returns the largest x in [lo, hi) with P(x) == true.
# Returns lo - 1 if none.
def last_true(lo: int, hi: int) -> int:
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if not P(mid):
            hi = mid                         # first FALSE
        else:
            lo = mid + 1
    return lo - 1                            # step back one
```

**This is the single highest-value habit in this document.** The classic maximize template —

```python
mid = lo + (hi - lo + 1) // 2   # ceiling
if feasible(mid):
    lo = mid                     # <-- the danger
else:
    hi = mid - 1
```

— is correct, but if you forget the `+1` you get an infinite loop that only manifests on the 2-element case, which is exactly the case you skip when dry-running under stress. **Never write `lo = mid` in integer binary search.** Then you never need to remember the ceiling.

**The infinite-loop proof (know this cold):**

```
lo = 3, hi = 4.  mid = 3 + (4-3)/2 = 3 + 0 = 3.
if the update is  lo = mid  ->  lo stays 3.  hi stays 4.  FOREVER.
```

Floor-mid leans toward `lo`, so `lo` must be the pointer that *moves past* `mid`. That is the whole rule.

## 1.3 THE ESCAPE HATCH — `while (lo <= hi)` for exact match

Use this **only** when you're hunting for a specific value that may be **absent** and the predicate isn't a clean boundary — most notably **search in a rotated array**.

```python
lo, hi = 0, n - 1                        # closed range: hi is INCLUSIVE
while lo <= hi:
    mid = lo + (hi - lo) // 2
    if a[mid] == target:
        return mid                       # return from inside
    if a[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
return -1                                # empty range = not found
```

Invariant: the target, if present, is in the closed range `[lo, hi]`. Both updates skip `mid`, so an empty range (`lo > hi`) proves absence.

**Rule for picking:**

| Situation | Template | `hi` init | Return |
|---|---|---|---|
| Answer is a **boundary** and always exists | `lo < hi` | `n` or `maxVal+1` | `lo` after the loop |
| Answer is an **exact value that may be absent** | `lo <= hi` | `n - 1` | inside loop, else `-1` |

You can even do exact search with the primary template: `i = firstTrue(a[i] >= target); return (i < n && a[i] == target) ? i : -1;` — one template for life.

## 1.4 Choosing `lo` and `hi` for an answer-space search

This is where people silently lose. Two rules:

- **`lo` = the smallest value that is even meaningful.** Koko: `1`, not `0` (speed 0 divides by zero). Split Array: `max(a)`, not `0` (one element must fit in one part).
- **`hi` = a value you can *prove* works.** Split Array: `sum(a)`. Koko: `max(piles)`. Ship packages: `sum(weights)`.
- **When using `lastTrue`, `hi` must be a provably INFEASIBLE sentinel** (one past the largest possible answer), because you're searching for the first false.

Say both bounds out loud with the justification. "`lo = max(a)` because no split can have a max part smaller than the largest single element."

---

# PART 2 — Deriving Everything From `firstTrue`

Once you have `firstTrue`, you never memorize `bisect_left` / `bisect_right` again. You *derive* them.

Given sorted `a[0..n-1]`, search space `[0, n)`:

| You want | Predicate `P(i)` | Expression |
|---|---|---|
| `bisect_left(a, t)` — first index with `a[i] >= t` | `a[i] >= t` | `firstTrue` |
| `bisect_right(a, t)` — first index with `a[i] > t` | `a[i] > t` | `firstTrue` |
| first occurrence of `t` | — | `L = bisect_left(a, t)`; valid iff `L < n and a[L] == t` |
| last occurrence of `t` | — | `bisect_right(a, t) - 1` |
| count of `t` | — | `bisect_right(a, t) - bisect_left(a, t)` |
| insert position (LC 35) | `a[i] >= t` | `bisect_left(a, t)` |
| largest element `< t` | — | `bisect_left(a, t) - 1` |
| largest element `<= t` | — | `bisect_right(a, t) - 1` |
| smallest element `> t` | — | `bisect_right(a, t)` |
| number of elements `< t` | — | `bisect_left(a, t)` |

```python
from bisect import bisect_left

# LC 34 — First and Last Position of Element in Sorted Array
def searchRange(a: list[int], target: int) -> list[int]:
    n = len(a)

    def first_ge(t: int) -> int:                # lower_bound (same as bisect_left(a, t))
        lo, hi = 0, n
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if a[mid] >= t:
                hi = mid                        # candidate, keep
            else:
                lo = mid + 1                    # too small, discard
        return lo

    L = first_ge(target)
    if L == n or a[L] != target:
        return [-1, -1]                         # target absent
    R = first_ge(target + 1) - 1                # upper_bound - 1
    return [L, R]
```

Notice the trick: **`bisect_right(a, t) == bisect_left(a, t + 1)`** for integers. One helper covers both.

## 2.1 DRY RUN — `bisect_left` and `bisect_right`

`a = [1, 2, 2, 2, 3, 5]`, `n = 6`, `target = 2`

**bisect_left:** `P(i) = a[i] >= 2` → `[F, T, T, T, T, T]`

| step | lo | hi | mid | a[mid] | P | action |
|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 2 | T | `hi = 3` |
| 2 | 0 | 3 | 1 | 2 | T | `hi = 1` |
| 3 | 0 | 1 | 0 | 1 | F | `lo = 1` |
| — | 1 | 1 | — | — | — | stop → **return 1** ✓ |

**bisect_right:** `P(i) = a[i] > 2` → `[F, F, F, F, T, T]`

| step | lo | hi | mid | a[mid] | P | action |
|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 2 | F | `lo = 4` |
| 2 | 4 | 6 | 5 | 5 | T | `hi = 5` |
| 3 | 4 | 5 | 4 | 3 | T | `hi = 4` |
| — | 4 | 4 | — | — | — | stop → **return 4** ✓ |

Count of 2s = `4 - 1 = 3` ✓. Last occurrence = `4 - 1 = 3` ✓.

---

# PART 3 — The Eleven Families

The taxonomy. Learn to name the family in the first 60 seconds of reading a problem.

---

## F1 — Exact Match on a Sorted Array

**Trigger:** "sorted array", "find target", may be absent.
**Complexity:** `O(log n)`.

```python
# LC 704
def search(a: list[int], target: int) -> int:
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

**Sub-case — 2D flattening (LC 74):** an `m × n` matrix where each row is sorted and `row[i].back() < row[i+1].front()` is just a sorted array of length `m*n`. Map `mid` → `(mid / n, mid % n)`.

```python
def searchMatrix(mat: list[list[int]], target: int) -> bool:
    m, n = len(mat), len(mat[0])
    lo, hi = 0, m * n - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        v = mat[mid // n][mid % n]                  # the flatten trick
        if v == target:
            return True
        if v < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False
```

**Anti-pattern warning — LC 240 is NOT binary search.** When rows *and* columns are sorted but rows don't chain, the matrix isn't a sorted sequence. Use the **staircase walk** from the top-right: `O(m + n)`. Recognizing this distinction is a common L4 discriminator.

```python
def searchMatrix240(mat: list[list[int]], target: int) -> bool:
    r, c = 0, len(mat[0]) - 1                       # start top-right
    while r < len(mat) and c >= 0:
        if mat[r][c] == target:
            return True
        if mat[r][c] > target:
            c -= 1                                  # whole column below is bigger
        else:
            r += 1                                  # whole row left is smaller
    return False
```

---

## F2 — Boundary Search on Index (the `bisect_left` family)

**Trigger:** "first/last occurrence", "count of", "insert position", "k closest".
Covered in Part 2. Two more worth knowing:

### LC 658 — Find K Closest Elements (binary search on the *window start*)

The answer is a contiguous window of length `k`. Search over window start `i ∈ [0, n-k]`.
`P(i) = "window starting at i+1 is not better than window at i"` — i.e. `x - a[i] <= a[i+k] - x`.

```python
def findClosestElements(a: list[int], k: int, x: int) -> list[int]:
    lo, hi = 0, len(a) - k                          # window start range, inclusive hi
    while lo < hi:
        mid = lo + (hi - lo) // 2
        # compare dropping a[mid] vs dropping a[mid+k]
        if x - a[mid] > a[mid + k] - x:
            lo = mid + 1                            # left elem is farther -> shift right
        else:
            hi = mid
    return a[lo:lo + k]
```

> **Generalizable idea:** when the answer is a *window*, binary search the window's **start index**, not the elements. This shows up constantly.

### LC 540 — Single Element in a Sorted Array (predicate on *parity*, not value)

Before the singleton, pairs start at even indices: `a[even] == a[even+1]`. After it, they start at odd. So `P(even i) = "a[i] != a[i+1]"` is monotone `F...F T...T`.

```python
def singleNonDuplicate(a: list[int]) -> int:
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if mid % 2 == 1:
            mid -= 1                                # snap to even index
        if a[mid] == a[mid + 1]:
            lo = mid + 2                            # pair intact -> singleton is right
        else:
            hi = mid                                # pair broken -> singleton at mid or left
    return a[lo]
```

> **Generalizable idea:** the predicate doesn't have to be about *values*. Parity, index-vs-value offsets (LC 41-style "first missing"), and counts are all fair game.

---

## F3 — Binary Search on Answer: **Minimize the Maximum**

**Trigger phrases:** "minimum capacity/speed/size/time such that…", "minimize the largest…", "smallest k so that…"

**The shape:**

```python
lo, hi = smallestMeaningful, provablyWorks
while lo < hi:
    mid = lo + (hi - lo) // 2
    if feasible(mid):
        hi = mid                        # works -> maybe smaller works too
    else:
        lo = mid + 1                    # fails -> must go bigger
return lo
```

**The monotonicity argument (always the same shape):** *more resource never hurts*. If capacity `x` works, capacity `x+1` works — anything you packed under `x` you can still pack under `x+1`. Say this.

### LC 875 — Koko Eating Bananas

```python
def minEatingSpeed(piles: list[int], h: int) -> int:
    lo = 1                                               # speed 0 is meaningless
    hi = max(piles)                                      # eats any pile in 1 hour
    while lo < hi:
        mid = lo + (hi - lo) // 2
        # Python ints don't overflow (C++ needed long long: 1e4 piles * 1e9)
        hours = sum((p + mid - 1) // mid for p in piles)  # ceil(p / mid)
        if hours <= h:
            hi = mid                                     # feasible
        else:
            lo = mid + 1
    return lo
```

**DRY RUN** — `piles = [3, 6, 7, 11]`, `h = 8`. Range `[1, 11]`.

| step | lo | hi | mid | hours = Σ⌈p/mid⌉ | ≤ 8? | action |
|---|---|---|---|---|---|---|
| 1 | 1 | 11 | 6 | 1+1+2+2 = 6 | yes | `hi = 6` |
| 2 | 1 | 6 | 3 | 1+2+3+4 = 10 | no | `lo = 4` |
| 3 | 4 | 6 | 5 | 1+2+2+3 = 8 | yes | `hi = 5` |
| 4 | 4 | 5 | 4 | 1+2+2+3 = 8 | yes | `hi = 4` |
| — | 4 | 4 | — | — | — | **return 4** ✓ |

Note step 4: `hi = mid` kept the answer. Had you written `hi = mid - 1` you'd return 3, which fails.

### LC 410 — Split Array Largest Sum

The subtle part is the greedy feasibility check: greedily filling each part to the brim is optimal, because any split with more parts than the greedy one can be merged toward greedy without increasing the max.

```python
def splitArray(a: list[int], k: int) -> int:
    lo, hi = 0, 0
    for x in a:
        lo = max(lo, x)
        hi += x
    # lo = max element: no part can be smaller than the biggest single element
    # hi = total sum:   one part holding everything trivially works
    while lo < hi:
        mid = lo + (hi - lo) // 2
        parts, cur = 1, 0
        for x in a:
            if cur + x > mid:
                parts += 1                             # start a new part
                cur = x
            else:
                cur += x
        if parts <= k:
            hi = mid                                   # fits in k parts -> feasible
        else:
            lo = mid + 1
    return lo
```

**Family members (same skeleton, only `feasible` changes):**

| LC | Problem | `feasible(x)` |
|---|---|---|
| 1011 | Ship Packages in D Days | greedy day count ≤ D; `lo = max(w)`, `hi = sum(w)` |
| 1283 | Smallest Divisor | `Σ ceil(a[i]/x) <= threshold` |
| 1482 | Min Days for m Bouquets | scan consecutive bloomed runs; `Σ ⌊run/k⌋ >= m` |
| 2187 | Min Time to Complete Trips | `Σ ⌊t/time[i]⌋ >= totalTrips`; `hi = min(time) * trips` (Python ints don't overflow; C++ needed `long long`) |
| 2064 | Min Products in a Store | `Σ ceil(q[i]/x) <= n` |
| 1898 | Max Removable Characters | after removing first `x` marks, is `p` still a subsequence of `s`? |
| 3356 | Zero Array Transformation II | `feasible(k)` is itself a **difference-array sweep** — BS whose predicate is another pattern |

---

## F4 — Binary Search on Answer: **Maximize the Minimum**

**Trigger phrases:** "maximum minimum distance", "largest sweetness", "place k items as far apart as possible".

Here `feasible` is `T...T F...F` (small targets are easy, big ones impossible). **Do not reach for the ceiling template.** Flip it:

> **answer = `firstTrue(NOT feasible) - 1`**, with `hi` set to a **provably infeasible sentinel**.

### LC 1552 — Magnetic Force Between Two Balls

```python
def maxDistance(pos: list[int], m: int) -> int:
    pos.sort()

    def canPlace(d: int) -> bool:                 # place m balls with min gap >= d?
        cnt, last = 1, pos[0]                     # greedy: always take the earliest legal slot
        for x in pos:
            if x - last >= d:
                cnt += 1
                last = x
        return cnt >= m

    lo = 1                                        # gap 1 always works (m <= n guaranteed)
    hi = pos[-1] - pos[0] + 1                     # SENTINEL: strictly bigger than any real gap
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if not canPlace(mid):
            hi = mid                              # searching for the FIRST impossible gap
        else:
            lo = mid + 1
    return lo - 1                                 # step back to the LAST possible gap
```

**Why the greedy check is correct:** placing the first ball at `pos[0]` is never worse (moving it right only tightens later choices), and thereafter taking the first position ≥ `d` away leaves the most room. Exchange argument — say it out loud.

### LC 1231 — Divide Chocolate

```python
def maximizeSweetness(sw: list[int], k: int) -> int:
    def canCut(minSweet: int) -> bool:
        pieces, cur = 0, 0
        for x in sw:
            cur += x
            if cur >= minSweet:
                pieces += 1
                cur = 0
        return pieces >= k + 1                    # k cuts -> k+1 pieces

    lo = min(sw)                                  # every single chunk clears this
    hi = sum(sw) + 1                              # infeasible sentinel
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if not canCut(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo - 1
```

**Family members:** LC 1102 (Path With Maximum Minimum Value), LC 2226 (Maximum Candies Allocated to K Children), LC 774 (Minimize Max Distance to Gas Station — real-valued), LC 1760 (Minimum Limit of Balls in a Bag — this one is *minimize the max*, note the flip).

---

## F5 — Count-Based Search over an Implicit Sorted Space (the "kth" family)

**Trigger:** "kth smallest / largest" over a structure too big to materialize.

**The insight:** you cannot sort `10^10` elements, but you can define

```
count(x) = number of elements <= x
```

`count` is **non-decreasing in `x`** — that's your monotone predicate. Then:

```
answer = firstTrue(x => count(x) >= k)
```

**The proof everyone forgets (interviewers love this):** *why is the returned `x` guaranteed to be an actual element of the set?* Because `x` is the **smallest** value with `count(x) >= k`. If `x` weren't in the set, then `count(x) == count(x-1)`, so `x-1` would also satisfy the predicate — contradicting minimality. Therefore `x` is in the set.

### LC 378 — Kth Smallest Element in a Sorted Matrix

```python
def kthSmallest(mat: list[list[int]], k: int) -> int:
    n = len(mat)
    lo, hi = mat[0][0], mat[n - 1][n - 1]         # search the VALUE space
    while lo < hi:
        mid = lo + (hi - lo) // 2

        # count elements <= mid in O(n) using a staircase:
        # per-row counts are non-increasing as we go down, so j only moves left
        cnt, j = 0, n - 1
        for i in range(n):
            while j >= 0 and mat[i][j] > mid:
                j -= 1
            cnt += j + 1

        if cnt >= k:
            hi = mid                              # enough small elements -> answer <= mid
        else:
            lo = mid + 1
    return lo                                     # guaranteed to be a real matrix element
```

Complexity: `O(n · log(maxVal - minVal))`. Beats the `O(k log n)` heap when `k` is large.

### LC 719 — Find K-th Smallest Pair Distance (BS + sliding window — a top-tier hybrid)

```python
def smallestDistancePair(a: list[int], k: int) -> int:
    a.sort()
    n = len(a)
    lo, hi = 0, a[-1] - a[0]
    while lo < hi:
        mid = lo + (hi - lo) // 2

        # count pairs with distance <= mid, in O(n) with two pointers
        cnt, l = 0, 0
        for r in range(n):
            while a[r] - a[l] > mid:              # shrink until window is legal
                l += 1
            cnt += r - l                          # all pairs (l..r-1, r) are valid

        if cnt >= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
```

`O(n log n + n log(maxDist))`. **This is the archetype hybrid: binary search on the answer, sliding window as the counter.**

### LC 668 — Kth Smallest in Multiplication Table

```python
def findKthNumber(m: int, n: int, k: int) -> int:
    lo, hi = 1, m * n
    while lo < hi:
        mid = lo + (hi - lo) // 2
        cnt = 0
        for i in range(1, m + 1):
            cnt += min(n, mid // i)               # row i has ⌊mid/i⌋ entries ≤ mid
        if cnt >= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
```

### LC 878 — Nth Magical Number (counting via inclusion–exclusion)

```python
from math import gcd

def nthMagicalNumber(n: int, a: int, b: int) -> int:
    L = a // gcd(a, b) * b                        # lcm (Python ints can't overflow; kept for parity with C++)
    lo, hi = 1, min(a, b) * n                     # provably enough
    while lo < hi:
        mid = lo + (hi - lo) // 2
        cnt = mid // a + mid // b - mid // L      # inclusion-exclusion
        if cnt >= n:
            hi = mid
        else:
            lo = mid + 1
    return lo % 1000000007                        # mod AFTER the search, never inside
```

**Family members:** LC 1201 (Ugly Number III), LC 287 (Find the Duplicate — `count(<= x) > x`), LC 1439 (Kth Smallest Sum in M Sorted Rows), LC 2040 (Kth Smallest Product of Two Sorted Arrays — watch the negatives).

---

## F6 — Broken Monotonicity: Rotated Sorted Arrays

**Trigger:** "sorted array that has been rotated".

### The unified approach — find the pivot first

`P(i) = "a[i] <= a[n-1]"` is monotone `F...F T...T` on a rotated array of distinct values. The first true is the index of the minimum (the pivot).

```python
# LC 153 — Find Minimum in Rotated Sorted Array
def findMin(a: list[int]) -> int:
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a[mid] > a[hi]:
            lo = mid + 1    # mid is in the LEFT (high) block -> min is right
        else:
            hi = mid        # mid is in the RIGHT (low) block -> min at/left of mid
    return a[lo]
```

> **Compare against `a[hi]`, never `a[lo]`.** Comparing with `a[lo]` breaks on a non-rotated array like `[1,2,3,4,5]`.

**DRY RUN** — `a = [4,5,6,7,0,1,2]`, `a[hi] = a[6] = 2`

| step | lo | hi | mid | a[mid] | `a[mid] > a[hi]`? | action |
|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 7 | 7 > 2 → yes | `lo = 4` |
| 2 | 4 | 6 | 5 | 1 | 1 > 2 → no | `hi = 5` |
| 3 | 4 | 5 | 4 | 0 | 0 > 2 → no | `hi = 4` |
| — | 4 | 4 | — | — | — | pivot = 4, min = 0 ✓ |

Then LC 33 becomes trivial via **index rotation**:

```python
# LC 33 — Search in Rotated Sorted Array, via pivot + virtual un-rotation
def search(a: list[int], target: int) -> int:
    n = len(a)
    lo, hi = 0, n - 1
    while lo < hi:                                      # find pivot
        mid = lo + (hi - lo) // 2
        if a[mid] > a[hi]:
            lo = mid + 1
        else:
            hi = mid
    p = lo                                              # index of minimum
    lo, hi = 0, n - 1
    while lo <= hi:                                     # ordinary search on the VIRTUAL array
        mid = lo + (hi - lo) // 2
        real = (mid + p) % n                            # virtual index -> real index
        if a[real] == target:
            return real
        if a[real] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

**The one-pass "which half is sorted" version** (know both; interviewers often expect this one):

```python
def search(a: list[int], target: int) -> int:
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if a[mid] == target:
            return mid
        if a[lo] <= a[mid]:                             # LEFT half [lo..mid] is sorted
            if a[lo] <= target < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                                           # RIGHT half [mid..hi] is sorted
            if a[mid] < target <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
```

**Key insight to verbalize:** at least one half of `[lo..mid..hi]` is always fully sorted. Test which one, then check whether the target falls inside that sorted half's range. If yes go there, else go to the other half.

### Duplicates break it — LC 81 / LC 154

When `a[lo] == a[mid] == a[hi]` (e.g. `[1,1,1,0,1,1]`), you cannot tell which side is sorted. There is **no** `O(log n)` fix; the worst case is genuinely `O(n)`.

```python
# LC 154 — Find Minimum in Rotated Sorted Array II
def findMin(a: list[int]) -> int:
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a[mid] > a[hi]:
            lo = mid + 1
        elif a[mid] < a[hi]:
            hi = mid
        else:
            hi -= 1         # tie: a[hi] is duplicated at mid, safe to drop
    return a[lo]
```

**Why `--hi` is safe:** `a[mid] == a[hi]` means `a[hi]` is not a *unique* minimum candidate — `a[mid]` is just as good — so discarding index `hi` cannot lose the answer. Stating this converts a "hack" into a proof.

---

## F7 — Local Structure: Peaks, Mountains, Unimodal

**Trigger:** "find a peak", "mountain array", "any local maximum".

This is the family where **global monotonicity does not exist**, and the invariant argument is the entire justification.

```python
# LC 162 — Find Peak Element (a[-1] = a[n] = -inf, so a peak always exists)
def findPeakElement(a: list[int]) -> int:
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = lo + (hi - lo) // 2           # floor -> mid < hi, so mid+1 is always in range
        if a[mid] < a[mid + 1]:
            lo = mid + 1                    # ascending slope -> a peak exists to the right
        else:
            hi = mid                        # descending/flat -> a peak exists at mid or left
    return lo
```

**The invariant argument (memorize this, it generalizes):**
> Invariant: *a peak exists within `[lo, hi]`.*
> If `a[mid] < a[mid+1]`, then starting at `mid+1` and walking right, either you keep ascending until the right sentinel (`-inf`) forces a peak, or you hit a descent — either way a peak exists in `[mid+1, hi]`. Symmetric for the other branch. The invariant is preserved, so when `lo == hi` that single index *is* a peak.

Note: `mid + 1` is safe precisely because floor-mid guarantees `mid < hi` whenever `lo < hi`.

**Family members:**
- **LC 852 — Peak Index in a Mountain Array:** identical code.
- **LC 1095 — Find in Mountain Array:** find the peak, then run an ascending binary search on `[0, peak]` and a descending one on `[peak, n-1]`. Total `3 log n` — mention the API call budget.
- **LC 1901 — Find a Peak Element II (2D):** binary search the **columns**; for the middle column take its global max row, then compare left/right neighbors.

```python
# LC 1901 — O(m log n)
def findPeakGrid(mat: list[list[int]]) -> list[int]:
    m = len(mat)
    lo, hi = 0, len(mat[0]) - 1

    def argmaxInCol(c: int) -> int:
        best = 0
        for i in range(m):
            if mat[i][c] > mat[best][c]:
                best = i
        return best

    while lo < hi:
        mid = lo + (hi - lo) // 2
        r = argmaxInCol(mid)
        if mat[r][mid] < mat[r][mid + 1]:
            lo = mid + 1                    # peak lies right of column mid
        else:
            hi = mid
    return [argmaxInCol(lo), lo]
```

**Adjacent tool — ternary search.** For a *strictly* unimodal **continuous** function where you want the optimum value (not an index), ternary search on reals works: repeatedly compare `f(m1)` and `f(m2)` at the two third-points, discard one third. Mention it if a problem asks to minimize a convex cost function over a real parameter. On integers, prefer binary search on the *difference* `f(x+1) - f(x)`, which is monotone for convex `f`.

---

## F8 — Partition Search on Two Sequences

**Trigger:** median or kth element of two sorted arrays, "merge them conceptually".

### LC 4 — Median of Two Sorted Arrays

**The idea:** don't search for the value; search for **where to cut**. Cut `A` after `i` elements and `B` after `j = half - i` elements. The cut is correct when every element on the left is ≤ every element on the right — which reduces to two cross-checks.

```python
def findMedianSortedArrays(A: list[int], B: list[int]) -> float:
    if len(A) > len(B):
        A, B = B, A                              # always binary search the SHORTER array
    m, n = len(A), len(B)
    half = (m + n + 1) // 2                      # size of the combined left part (+1 handles odd)

    lo, hi = 0, m                                # i = how many elements taken from A
    while lo <= hi:
        i = lo + (hi - lo) // 2
        j = half - i                             # guaranteed 0 <= j <= n because m <= n

        # sentinels make the edge cases (empty side) disappear
        # (float('-inf')/float('inf') work here; Python ints can't overflow)
        Aleft  = float('-inf') if i == 0 else A[i - 1]
        Aright = float('inf')  if i == m else A[i]
        Bleft  = float('-inf') if j == 0 else B[j - 1]
        Bright = float('inf')  if j == n else B[j]

        if Aleft <= Bright and Bleft <= Aright:           # valid partition
            if (m + n) % 2:
                return float(max(Aleft, Bleft))
            return (max(Aleft, Bleft) + min(Aright, Bright)) / 2.0
        elif Aleft > Bright:
            hi = i - 1                          # took too many from A
        else:
            lo = i + 1                          # took too few from A
    return 0.0
```

**DRY RUN** — `A = [1,3]`, `B = [2]`. After swap: `A = [2]` (m=1), `B = [1,3]` (n=2). `half = (1+2+1)/2 = 2`.

| step | lo | hi | i | j | Aleft | Aright | Bleft | Bright | verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | 2 | −∞ | 2 | 3 | +∞ | `Bleft(3) > Aright(2)` → too few from A → `lo = 1` |
| 2 | 1 | 1 | 1 | 1 | 2 | +∞ | 1 | 3 | `2 ≤ 3` ✓ and `1 ≤ +∞` ✓ → **valid** |

Total = 3 (odd) → return `max(2, 1) = 2` ✓

**Three things that make or break this problem:**
1. **Swap so `m ≤ n`** — otherwise `j` can go negative and you get an out-of-bounds read. Also makes it `O(log(min(m,n)))`.
2. **`half = (m+n+1)/2`** — the `+1` puts the extra element on the left for odd totals, so the odd case is just `max(Aleft, Bleft)`.
3. **Sentinels** — `±∞` for empty sides removes four `if` statements. Use `float('-inf')` / `float('inf')` (or `±2e9`) rather than a real array value such as `-2**31`, since that could be a real array value.

**It's a `firstTrue` in disguise:** `P(i) = (Bleft <= Aright)`. As `i` grows, `Aright` grows and `Bright`/`Bleft` shrink, so `P` is `F...F T...T`, and the answer is the first true. Worth mentioning if the interviewer asks why binary search applies.

---

## F9 — Hybrid: Binary Search + Graph / DP / Greedy Feasibility

**Trigger:** "minimum effort path", "smallest threshold so a path exists", "at time t can we…"

The pattern: **binary search the answer; the feasibility check is an entire other algorithm.** This is the highest-value family for L4 — it tests whether you can compose patterns.

### LC 1631 — Path With Minimum Effort (BS + BFS)

```python
from collections import deque

def minimumEffortPath(h: list[list[int]]) -> int:
    R, C = len(h), len(h[0])
    dirs = [(0, 1), (0, -1), (1, 0), (-1, 0)]

    def reachable(limit: int) -> bool:                   # BFS using only edges <= limit
        seen = [[False] * C for _ in range(R)]
        q = deque([(0, 0)])
        seen[0][0] = True
        while q:
            r, c = q.popleft()
            if r == R - 1 and c == C - 1:
                return True
            for dr, dc in dirs:
                nr, nc = r + dr, c + dc
                if nr < 0 or nc < 0 or nr >= R or nc >= C or seen[nr][nc]:
                    continue
                if abs(h[nr][nc] - h[r][c]) > limit:     # edge too expensive
                    continue
                seen[nr][nc] = True
                q.append((nr, nc))
        return False

    lo, hi = 0, 1000000                                  # effort range from constraints
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if reachable(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
```

Monotonicity: a larger limit only *adds* usable edges, so reachability can never flip from true to false. `O(RC · log(maxH))`.

**Family members:**

| LC | Problem | Feasibility check |
|---|---|---|
| 778 | Swim in Rising Water | DFS/BFS on cells with height ≤ t |
| 1102 | Path With Maximum Minimum Value | BFS on cells ≥ t (maximize-the-min → use the flip) |
| 1102/1631 alt | — | Union-Find adding edges in sorted order (often beats BS) |
| 1044 | Longest Duplicate Substring | BS the **length** + rolling hash set; always verify a hash hit with a real compare |
| 1300 | Sum of Mutated Array Closest to Target | BS the value, then compare `\|f(v)-t\|` vs `\|f(v-1)-t\|` for the tie-break |
| 3356 | Zero Array Transformation II | BS the query prefix length; check is a difference-array sweep |
| 1898 | Max Removable Characters | BS `k`; check is a subsequence two-pointer |

> **Interview note:** when the feasibility check is a shortest-path, always mention the **Dijkstra / Union-Find alternative** and compare complexities. `O(RC log(RC))` vs `O(RC log(maxH))` — which wins depends on the value range. Naming both is what separates L4 from L3.

---

## F10 — Real-Valued (Floating Point) Binary Search

**Trigger:** the answer is a real number — average, ratio, distance.

**Two rules:**
1. **Never use `while (lo < hi)` on doubles** — floating point may never converge. Use a **fixed iteration count** (100 iterations halves the range by `2^100`, far beyond double precision) or `while (hi - lo > eps)`.
2. `lo = mid` / `hi = mid` are **fine here** — the "never `lo = mid`" rule is an *integer* rule about floor division.

```python
# LC 644 — Maximum Average Subarray II (length >= k)
def findMaxAverage(a: list[int], k: int) -> float:
    n = len(a)
    lo = float(min(a))
    hi = float(max(a))

    # exists a subarray of length >= k whose average >= x ?
    # trick: subtract x from every element; then we need a subarray SUM >= 0
    def ok(x: float) -> bool:
        pre = [0.0] * (n + 1)
        for i in range(n):
            pre[i + 1] = pre[i] + a[i] - x
        minPrefix = 0.0
        for r in range(k, n + 1):
            minPrefix = min(minPrefix, pre[r - k])    # best left cut, keeping length >= k
            if pre[r] - minPrefix >= 0:
                return True
        return False

    for _ in range(100):                              # fixed count, no epsilon guessing
        mid = lo + (hi - lo) / 2
        if ok(mid):
            lo = mid
        else:
            hi = mid
    return lo
```

**Why this is a beautiful problem:** it fuses **binary search on the answer**, the **`a[i] - x` transform** (which converts "average ≥ x" into "sum ≥ 0"), and **prefix sum + running minimum**. Exactly the composition Google likes.

**Family members:** LC 774 (Minimize Max Distance to Gas Station), LC 1metric ratio problems, "maximum density subgraph" style questions.

---

## F11 — Binary Search as a Subroutine (it isn't the pattern, it's the tool)

Sometimes binary search isn't the headline — it's the `log n` inside another algorithm.

### LC 300 — Longest Increasing Subsequence (patience sorting)

```python
from bisect import bisect_left

def lengthOfLIS(a: list[int]) -> int:
    tails: list[int] = []                   # tails[i] = smallest tail of an increasing subseq of length i+1
    for x in a:
        i = bisect_left(tails, x)           # first tail >= x
        if i == len(tails):
            tails.append(x)                 # extends the longest subsequence
        else:
            tails[i] = x                    # improves an existing length
    return len(tails)
```

`tails` is always sorted — that's the invariant that makes binary search legal. Use `bisect_right` instead for **non-decreasing** subsequences. (LC 354 Russian Doll Envelopes = sort by width asc, height **desc** on ties, then LIS on heights. The desc tie-break is the whole trick.)

### LC 981 — Time Based Key-Value Store

```python
from collections import defaultdict
from bisect import bisect_right

class TimeMap:
    def __init__(self):
        # timestamps appended in increasing order
        self.m: dict[str, list[tuple[int, str]]] = defaultdict(list)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.m[key].append((timestamp, value))

    def get(self, key: str, timestamp: int) -> str:
        if key not in self.m:
            return ""
        v = self.m[key]
        # first entry strictly greater than timestamp, then step back one
        lo, hi = 0, len(v)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if v[mid][0] > timestamp:
                hi = mid
            else:
                lo = mid + 1
        return "" if lo == 0 else v[lo - 1][1]
        # (equivalently: bisect_right(v, (timestamp, chr(0x10FFFF))) on the tuple list)
```

### LC 528 — Random Pick with Weight

```python
import random
from itertools import accumulate
from bisect import bisect_left

class Solution:
    def __init__(self, w: list[int]):
        self.pre = list(accumulate(w))                    # pre[i] = w[0]+...+w[i]

    def pickIndex(self) -> int:
        x = random.randint(1, self.pre[-1])               # uniform in [1, total]
        return bisect_left(self.pre, x)                   # first pre >= x
```

### LC 2300 — Successful Pairs of Spells and Potions

Sort `potions`, then for each spell find `bisect_left(potions, ceil(success / spell))`. Watch the ceiling: `(success + spell - 1) // spell` (Python ints don't overflow).

**Others:** LC 315 (Count Smaller After Self — BIT or merge-sort, but a sorted-insert variant uses BS), LC 3488 (bucket indices per value, then `bisect_left` inside the bucket).

---

# PART 4 — Proving Monotonicity (three standard arguments)

When the interviewer asks "why does binary search work here?", one of these three is always the answer.

| Argument | Form | Example |
|---|---|---|
| **Resource monotonicity** | "More budget never hurts: any solution under `x` is still a solution under `x+1`." | Koko speed, ship capacity, days, effort limit |
| **Counting monotonicity** | "`count(≤ x)` is non-decreasing in `x` by definition." | kth smallest in matrix, magical numbers, pair distances |
| **Structural (sortedness)** | "The array is sorted, so `a[i] >= t` flips once." | `bisect_left`, LC 34, LIS tails |

**The 30-second sanity test:** write out `P` for a tiny example, `x = 1..6`. If you get `F F T T T T` or `T T T F F F`, you're safe. If you get `F T F T`, binary search is **invalid** — stop and rethink.

**Where binary search is invalid (be able to name these):**
- LC 240 (sorted rows *and* columns but no global order) → staircase walk.
- Any "find max subarray sum" style problem — no monotone parameter.
- "Exactly k" counting where the count isn't monotone in the parameter.
- Rotated arrays with heavy duplicates → degrades to `O(n)`.

---

# PART 5 — The Two-Minute Triage

```
Read the problem. Ask in order:

1. Is the input SORTED (or rotated-sorted, or a BST)?
   └─ YES → F1/F2/F6. Ask: exact value, or a boundary?

2. Does the question say "minimum X such that…" / "maximum X such that…"
   / "minimize the maximum" / "maximize the minimum"?
   └─ YES → F3/F4. Write feasible(x). Prove monotone. Pick lo/hi.
       - minimize → firstTrue(feasible)
       - maximize → firstTrue(!feasible) - 1

3. Is it "kth smallest/largest" over something too big to build?
   └─ YES → F5. Define count(<= x). BS the VALUE space.

4. Is it "find any local optimum / peak"?
   └─ YES → F7. Slope-following, invariant argument.

5. Two sorted arrays, need median / kth?
   └─ YES → F8. Partition search on the shorter one.

6. Is the answer a real number (average, ratio, distance)?
   └─ YES → F10. Fixed 100 iterations.

7. Does the constraint look like n <= 1e5 with values up to 1e9,
   and the target complexity smells like O(n log n) or O(n log(maxV))?
   └─ The log is probably a binary search. Find the parameter.

8. Do I need a fast "where does x go in this sorted thing" inside a bigger algorithm?
   └─ F11. It's a subroutine, not the pattern.
```

**Complexity signatures to recognize:**

| Signature | Meaning |
|---|---|
| `O(log n)` | pure index search |
| `O(n log n)` | sort + BS, or n searches |
| `O(n log(maxValue))` | **binary search on the answer** — the tell-tale |
| `O(n log n · log(maxValue))` | BS on answer with an `n log n` check |
| `O(log(m) )` with two arrays | partition search |

---

# PART 6 — The Bug Checklist (run this every single time)

| # | Bug | Symptom | Guard |
|---|---|---|---|
| 1 | `(lo + hi) / 2` overflow | negative `mid`, crash / wrong answer | **always** `lo + (hi - lo) / 2` |
| 2 | `lo = mid` with floor mid | infinite loop, only on the 2-element case | never write `lo = mid`; use the `firstTrue(!P) - 1` flip |
| 3 | `hi = mid - 1` in a boundary search | off-by-one, drops the answer | in `lo < hi` form it's `hi = mid` |
| 4 | `hi = mid` in the `lo <= hi` form | infinite loop | in the closed form it's `hi = mid - 1` |
| 5 | `hi = n - 1` when the answer can be "past the end" | missed insert-at-end | insertion/boundary searches use `hi = n` |
| 6 | `lo = 0` when 0 is meaningless | division by zero (Koko, LC 1283) | `lo = 1`, or `lo = max(a)` for capacity problems |
| 7 | `hi` not provably feasible | answer sits outside `[lo, hi]` | justify `hi` out loud: `sum(a)`, `max(a)`, `min(t)*trips` |
| 8 | `hi` not provably **infeasible** in a maximize-flip | `lo - 1` is wrong | sentinel = `maxPossible + 1` |
| 9 | Integer overflow inside `feasible` (C++/Java) | wrong branch taken, silent | not an issue in Python (arbitrary-precision ints); in C++ use `long long` for sums, since `1e5 × 1e9` overflows `int` instantly |
| 10 | `mid * mid` in the predicate | overflow in C++/Java (LC 69 sqrt); harmless in Python | compare via division, or use `math.isqrt` |
| 11 | Wrong ceiling division | off-by-one hours/parts | `(p + x - 1) / x`, and only for **positive** values |
| 12 | Predicate not actually monotone | plainly wrong answers | run the `F F T T` sanity table before coding |
| 13 | Forgot to verify the exact match | returns a valid-looking index for an absent target | after `bisect_left`: `if i == n or a[i] != t: return -1` |
| 14 | Rotated array with duplicates | ambiguous half test | `--hi` on the three-way tie; state `O(n)` worst case |
| 15 | `mid + 1` out of bounds in peak search | crash on the last index | floor-mid guarantees `mid < hi` when `lo < hi` — say why it's safe |
| 16 | `while (lo < hi)` on doubles | infinite loop | 100 fixed iterations |
| 17 | Empty input | crash on `a[0]` / `a.back()` | `if (a.empty()) return ...` first |
| 18 | Sorting mutates input when order matters | wrong answer, hard to spot | copy, or index-sort |
| 19 | Linear scan on a `SortedList`-less set/dict | silently `O(n)` | keep a sorted list + `bisect`, or `sortedcontainers.SortedList` (`pip install sortedcontainers`) |
| 20 | Taking `% MOD` inside the search | breaks monotonicity completely | mod **after** the loop only |

**The 3-case smoke test — run every solution against these before saying "done":**
1. `n = 1`
2. `n = 2` (this is where infinite loops surface)
3. All-false (answer at the far right) and all-true (answer at the far left)

---

# PART 7 — Python `bisect` Cheat Sheet

```python
from bisect import bisect_left, bisect_right
import bisect

# On a SORTED list:
bisect_left(v, x)    # first index with element >= x    (== len(v) if none)  [lower_bound]
bisect_right(v, x)   # first index with element >  x                         [upper_bound]
# equal range in one go: (bisect_left(v, x), bisect_right(v, x))
# membership only (no position): i = bisect_left(v, x); i < len(v) and v[i] == x

# With a key (Python 3.10+): bisect_left(v, x, key=lambda y: ...)  -- key applies to list elements only
# bisect.insort(v, x)  # insert keeping the list sorted (O(n) shift)

# On a PARTITIONED range (F F F T T T) — the firstTrue pattern via the key trick:
# bisect_left(range(lo, hi), True, key=P)   # first index where P is True

idx = bisect_left(v, x)                              # already an index, no iterator arithmetic
cnt = bisect_right(v, x) - bisect_left(v, x)         # count of x
```

**Gotchas:**

- **Key / comparator differs.** `bisect_left`/`bisect_right` take no comparator; since Python 3.10 they accept `key=` (applied to list elements, not to `x`). For descending arrays negate the values or search on a reversed/negated key; make sure the list is sorted the way the search expects.
- **`bisect` needs a random-access list.** It is `O(log n)` on a `list` (but `list.insert` is `O(n)`); sets/dicts have no order, so use `sortedcontainers.SortedList` (`pip install sortedcontainers`) for an ordered set.
- The firstTrue pattern is also available as `bisect_left(range(lo, hi), True, key=P)`. Nice to name in an interview, but **write the loop by hand** — interviewers want to see the mechanics.
- For descending sorted data, the cleanest fix is to search the negated values or write the predicate explicitly rather than fight comparators.

---

# PART 8 — Practice Ladder

Work top to bottom. **Do not move to the next tier until you can write the previous tier's template from memory in under 3 minutes with a correct dry run.**

### Tier 1 — Template mechanics (get these bulletproof)
| LC | Problem | Family |
|---|---|---|
| 704 | Binary Search | F1 |
| 35 | Search Insert Position | F2 |
| 34 | First and Last Position | F2 |
| 69 | Sqrt(x) | F3 (watch overflow) |
| 74 | Search a 2D Matrix | F1 (flatten) |
| 240 | Search a 2D Matrix II | **not BS** — staircase |

### Tier 2 — Broken monotonicity
| LC | Problem | Family |
|---|---|---|
| 153 | Min in Rotated Sorted Array | F6 |
| 33 | Search in Rotated Sorted Array | F6 |
| 81 | Search in Rotated II | F6 (dups → O(n)) |
| 154 | Min in Rotated II | F6 |
| 162 | Find Peak Element | F7 |
| 852 | Peak Index in a Mountain Array | F7 |
| 540 | Single Element in a Sorted Array | F2 (parity predicate) |
| 658 | Find K Closest Elements | F2 (window start) |

### Tier 3 — Binary search on the answer (**the highest-yield tier**)
| LC | Problem | Family |
|---|---|---|
| 875 | Koko Eating Bananas | F3 |
| 1011 | Ship Packages in D Days | F3 |
| 1283 | Smallest Divisor | F3 |
| 410 | Split Array Largest Sum | F3 |
| 1482 | Min Days for m Bouquets | F3 |
| 2187 | Min Time to Complete Trips | F3 |
| 1552 | Magnetic Force Between Two Balls | F4 |
| 1231 | Divide Chocolate | F4 |
| 2226 | Maximum Candies Allocated | F4 |
| 1760 | Minimum Limit of Balls in a Bag | F3 (looks like F4 — check!) |

### Tier 4 — Counting / implicit spaces
| LC | Problem | Family |
|---|---|---|
| 378 | Kth Smallest in a Sorted Matrix | F5 |
| 668 | Kth Smallest in Multiplication Table | F5 |
| 719 | Kth Smallest Pair Distance | F5 + sliding window |
| 878 | Nth Magical Number | F5 |
| 1201 | Ugly Number III | F5 |
| 287 | Find the Duplicate Number | F5 (also Floyd's) |
| 2040 | Kth Smallest Product of Two Arrays | F5 (negatives!) |

### Tier 5 — Hybrids and hard composition
| LC | Problem | Composition |
|---|---|---|
| 4 | Median of Two Sorted Arrays | F8 |
| 1095 | Find in Mountain Array | F7 + F1 |
| 1901 | Find a Peak Element II | F7 in 2D |
| 1631 | Path With Minimum Effort | F3 + BFS |
| 778 | Swim in Rising Water | F3 + DFS |
| 1102 | Path With Maximum Minimum Value | F4 + BFS |
| 644 | Maximum Average Subarray II | F10 + prefix sum |
| 774 | Minimize Max Distance to Gas Station | F10 |
| 1044 | Longest Duplicate Substring | F3 + rolling hash |
| 3356 | Zero Array Transformation II | F3 + difference array |
| 1898 | Maximum Removable Characters | F3 + subsequence check |
| 302 | Smallest Rectangle Enclosing Black Pixels | F2 in 4 directions |

### Tier 6 — Binary search as a tool
LC 300 (LIS), LC 354 (Russian Doll), LC 981 (TimeMap), LC 528 (Random Pick with Weight), LC 2300 (Successful Pairs), LC 3488 (Closest Equal Element Queries).

---

# PART 9 — The Interview Delivery Script

Say these six things, in this order. It takes 90 seconds and it is what an L4 signal looks like.

1. **"The search space is `[lo, hi]` because…"** — state both bounds *with justification*. This is where most candidates hand-wave.
2. **"The predicate is `P(x) = …`"** — name it precisely.
3. **"`P` is monotone because…"** — resource / counting / structural argument. **Never skip this.**
4. **"So I want the first `x` where `P` is true, which is this template."** — then write it.
5. **"The invariant is: everything left of `lo` is false, everything at or right of `hi` is true."** — mention that the range strictly shrinks so it terminates.
6. **"Let me check `n = 1`, `n = 2`, and the all-false case."** — dry-run out loud.

**Then complexity:** "`O(n log(maxValue))` — `log(maxValue)` iterations, each check is `O(n)`."

**If you get stuck mid-problem:** fall back to "can I write a brute force that tries every candidate answer, and is that brute force monotone?" If yes, you have a binary search. That reframe rescues a surprising number of problems.

---

# PART 10 — One-Page Recall Card

```python
# ============ THE ONLY TEMPLATE YOU NEED ============
# first x in [lo, hi) with P(x) true;  returns hi if none
while lo < hi:
    mid = lo + (hi - lo) // 2
    if P(mid):
        hi = mid          # keep mid
    else:
        lo = mid + 1      # discard mid
return lo

# MINIMIZE:  P = feasible          -> return lo
# MAXIMIZE:  P = not feasible,     -> return lo - 1     (hi = infeasible sentinel)
# EXACT:     P = a[i] >= t,        -> check a[lo] == t
# KTH:       P = count(<= x) >= k  -> return lo         (BS the VALUE space)
# PEAK:      P = a[mid] >= a[mid+1]-> return lo
# ROTATED MIN: P = a[mid] <= a[hi] -> return lo
```

**Four rules that prevent every mechanical bug:**
1. `mid = lo + (hi - lo) / 2` — always.
2. Never write `lo = mid` in an integer search.
3. `hi` is exclusive in the boundary template; `hi = n`, not `n - 1`.
4. Prove monotonicity out loud before writing the loop.
