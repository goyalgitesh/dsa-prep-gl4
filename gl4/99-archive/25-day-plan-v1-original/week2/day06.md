# Day 6 (Mon Aug 17) — Binary Search on Index — 5 problems

Concepts: `concepts/binary-search/`
SIM: **LC 153** (45 min, full interview protocol)

**Today's thesis:** binary search bugs are never about the *idea*, they are about three mechanical decisions. Fix all three before you write the loop and you will never write an infinite loop or an off-by-one again.

---

## The three decisions (make them out loud, every time)

### 1. Overflow-safe mid — no exceptions

```cpp
int mid = lo + (hi - lo) / 2;      // ✔ safe: (hi - lo) can't overflow when lo <= hi
// int mid = (lo + hi) / 2;        // ✘ overflows once lo + hi > INT_MAX (the famous JDK bug)
```

Even when constraints make `lo + hi` safe, write the safe form — interviewers watch for it, and it costs nothing. Note that `(hi - lo) / 2` rounds **down**, so `mid` is biased toward `lo`. That bias is exactly what makes the `hi = mid` form terminate and the `lo = mid` form loop forever (see decision 3).

### 2. `lo < hi` vs `lo <= hi` — decided by *what you are looking for*

| You are looking for | Loop form | Range meaning | Updates | Return |
|---|---|---|---|---|
| **An exact value** (may not exist) | `while (lo <= hi)` | closed `[lo, hi]`, still-unsearched | `lo = mid + 1` / `hi = mid - 1` | return from *inside* the loop; `-1` after it |
| **A boundary** (the flip point of a monotone predicate) | `while (lo < hi)` | candidate set, `hi` is *possible* | `lo = mid + 1` / `hi = mid` | after the loop `lo == hi` **is** the answer |

Rules of thumb:
- If the answer is *guaranteed to exist* (min of a rotated array, a peak, a partition), use `lo < hi` and never return from inside the loop. There is nothing to report as "not found", and the converging form cannot leave the answer un-checked.
- If the target may be absent, use `lo <= hi` (every index gets tested, exit means the range is empty).
- For `lower_bound`/`upper_bound`, use the **half-open** variant: `hi = n` (not `n-1`) with `while (lo < hi)`, so "past the end" is a representable answer.
- Never mix: `lo <= hi` combined with `hi = mid` never shrinks the range when `lo == hi` → infinite loop.

### 3. Infinite-loop guard — hand-check the two-element case

The only failure mode is *an iteration that doesn't shrink the range*. Test it with `hi = lo + 1` (so `mid == lo`):

| Loop | Update pair | `hi = lo+1`, `mid = lo` | Verdict |
|---|---|---|---|
| `lo < hi` | `hi = mid` / `lo = mid+1` | `hi ← lo` (ends) or `lo ← hi` (ends) | ✔ safe |
| `lo < hi` | `hi = mid-1` / `lo = mid` | `lo ← lo` — **no progress** | ✘ infinite |
| `lo <= hi` | `hi = mid-1` / `lo = mid+1` | range shrinks by ≥1 always | ✔ safe |
| `lo <= hi` | `hi = mid` / `lo = mid+1` | `lo == hi` → `hi ← mid == lo` forever | ✘ infinite |

If you genuinely need `lo = mid` (rare — "largest index satisfying P"), **bias mid upward** so it can never equal `lo`:

```cpp
int mid = lo + (hi - lo + 1) / 2;   // rounds UP; pairs with lo = mid / hi = mid - 1
```

**The 10-second audit before you say "done":** (a) does every branch shrink `[lo,hi]`? (b) run the loop mentally on `n == 1` and on `n == 2`; (c) is the returned index dereferenced only after a bounds check?

---

## LC 33 — Search in Rotated Sorted Array

**Recognize (target <2 min):** sorted + rotated + "O(log n)" + looking for an exact value. The array is two sorted runs; at any `mid`, **at least one side is fully sorted**, and you can test which in O(1). Once you know the sorted side, you know whether the target lives there by a simple range check.

**Plan (say aloud before coding):**
- `while (lo <= hi)` (target may be absent), return `mid` on a hit.
- **Which-half-is-sorted test:** `if (a[lo] <= a[mid])` → `[lo..mid]` is sorted; else `[mid..hi]` is sorted.
- The `<=` is load-bearing: when `lo == mid` (a one- or two-element range) the left half is trivially sorted and `<` would misclassify it into the else-branch.
- If the left half is sorted: go left iff `a[lo] <= target && target < a[mid]`, else go right.
- If the right half is sorted: go right iff `a[mid] < target && target <= a[hi]`, else go left.
- Both range tests use the **sorted side's two endpoints** — never compare against the unsorted side.
- Time O(log n), space O(1). No duplicates per the constraints (that is what makes it truly O(log n)).

**Edge cases to state:**
- `n == 1` (hit and miss), `n == 2` in both rotations.
- Rotation by 0 (array fully sorted) — the left-sorted branch handles it.
- Target is the first or last element; target smaller than all / larger than all → `-1`.
- Target sits exactly at the pivot (the minimum).
- Duplicates would break the O(1) side test → that is LC 81, see the notes below.

**C++ reference:**
```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = (int)nums.size() - 1;   // closed range: target may be absent
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;

            if (nums[lo] <= nums[mid]) {         // LEFT half [lo..mid] is sorted ('<=' covers lo == mid)
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;   // target inside sorted left
                else                                          lo = mid + 1;   // must be in the rotated right
            } else {                             // RIGHT half [mid..hi] is sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;   // target inside sorted right
                else                                          hi = mid - 1;   // must be in the rotated left
            }
        }
        return -1;
    }
};
```

**Dry run:** `nums = [4,5,6,7,0,1,2], target = 0` → expect 4
- `lo=0, hi=6, mid=3` (7). `a[0]=4 <= 7` → left sorted. Is `4 <= 0 < 7`? no → `lo = 4`
- `lo=4, hi=6, mid=5` (1). `a[4]=0 <= 1` → left sorted. Is `0 <= 0 < 1`? yes → `hi = 4`
- `lo=hi=4, mid=4`, `a[4] == 0` → **return 4** ✔

Miss case: `target = 3` → after the same first step, `lo=4,hi=6,mid=5`: `0<=3<1`? no → `lo=6`; `mid=6` (2), `a[6]=2<=2` left sorted, `2<=3<2`? no → `lo=7` → loop exits → `-1` ✔

**Unlocks:** 81 Search in Rotated Array II (duplicates → shrink `hi` when the side test is ambiguous) and 153/154 (same rotation geometry, looking for the pivot instead of a value).

---

## LC 34 — Find First and Last Position of Element in Sorted Array

**Recognize (target <2 min):** "first and last occurrence" = two boundary searches, not one value search. Write `lower_bound` and `upper_bound` **by hand** — that is the actual thing being tested, and every later problem (658, 1287, insert-position variants) reuses them.

**Plan (say aloud before coding):**
- `lowerBound(a, t)` = first index with `a[i] >= t` (i.e. first index **not** less than `t`), `n` if none.
- `upperBound(a, t)` = first index with `a[i] > t`, `n` if none.
- Both use the half-open form: `lo = 0, hi = n`, `while (lo < hi)`, `hi = mid` / `lo = mid + 1`. The **only** difference is `<` vs `<=` in the predicate.
- Answer: `l = lowerBound(t)`; if `l == n || a[l] != t` → `{-1,-1}`; else `{l, upperBound(t) - 1}`.
- `upperBound(t) - 1` is safe *only because* we already proved the target exists — say that, don't just rely on it.
- Count of occurrences (the usual follow-up) = `upperBound - lowerBound`, which is `0` when absent, so it never needs the existence check.
- Time O(log n) (two searches), space O(1).

**Edge cases to state:**
- Empty array → `{-1,-1}` (the half-open form handles it with no special case: `lo == hi == 0`).
- Target absent but in range (`[1,3,5], t=4`), smaller than all, larger than all.
- All elements equal to the target → `{0, n-1}`.
- Single occurrence → `l == r`.
- Never dereference `a[l]` before checking `l != n`.

**C++ reference:**
```cpp
class Solution {
    // First index i with a[i] >= target; returns a.size() if none exists.
    int lowerBound(const vector<int>& a, int target) {
        int lo = 0, hi = (int)a.size();          // HALF-OPEN [lo, hi): hi == n is a valid answer
        while (lo < hi) {                        // converging form: no return inside
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < target) lo = mid + 1;   // mid is too small → discard it
            else                 hi = mid;       // mid is a candidate → keep it
        }
        return lo;                               // lo == hi == the boundary
    }

    // First index i with a[i] > target; returns a.size() if none exists.
    int upperBound(const vector<int>& a, int target) {
        int lo = 0, hi = (int)a.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] <= target) lo = mid + 1;  // ONLY difference from lowerBound: '<=' not '<'
            else                  hi = mid;
        }
        return lo;
    }

public:
    vector<int> searchRange(vector<int>& nums, int target) {
        int l = lowerBound(nums, target);
        if (l == (int)nums.size() || nums[l] != target) return {-1, -1};  // bounds check BEFORE deref
        int r = upperBound(nums, target) - 1;                            // safe: target exists
        return {l, r};
    }
};
```

**Dry run:** `nums = [5,7,7,8,8,10], target = 8` → expect `[3,4]`
- `lowerBound`: `lo=0,hi=6,mid=3` (8), `8<8` false → `hi=3`; `mid=1` (7), `7<8` → `lo=2`; `mid=2` (7) → `lo=3`; `lo==hi=3` → **3**
- `upperBound`: `lo=0,hi=6,mid=3` (8), `8<=8` → `lo=4`; `mid=5` (10), `10<=8` false → `hi=5`; `mid=4` (8), `8<=8` → `lo=5`; `lo==hi=5` → **5** → `r = 4`
- `nums[3] == 8` ✔ → `[3,4]`; occurrence count `5 - 3 = 2` ✔

Absent case `target = 6`: `lowerBound → 1`, `nums[1] = 7 != 6` → `[-1,-1]` ✔

**Unlocks:** 658 Find K Closest Elements (binary search the *window start* over `[0, n-k]`, comparing `x - a[mid]` vs `a[mid+k] - x` — a boundary search built directly on this discipline).

---

### 45-min SIM

> **Run this one as a real interview.** Clarify (rotated how many times? duplicates allowed? is the array guaranteed non-empty? must it be O(log n)?) → examples including the non-rotated case → state the invariant *and* complexity before coding → code → dry run → edge sweep (`n=1`, `n=2`, rotation 0). Budget: 5 clarify / 5 approach / 15 code / 15 dry run + edges + follow-up (154) / 5 buffer.

## LC 153 — Find Minimum in Rotated Sorted Array

**Recognize (target <2 min):** the answer *always exists*, so this is a **boundary search** (`lo < hi`, no return inside the loop), not a value search. The pivot is the unique index where the array "drops". The clean test is **`mid` vs `hi`**.

**Plan (say aloud before coding):**
- Invariant: the minimum is always inside `[lo, hi]`.
- `if (a[mid] > a[hi])` → `a[mid]` is in the *left* (higher) run, and so is everything up to `mid` → the min is strictly right → `lo = mid + 1`.
- `else` (`a[mid] < a[hi]`; they can't be equal without duplicates) → `a[mid]` is in the same run as `a[hi]`, so the min is at `mid` or to its left → `hi = mid` (keep `mid`, it may *be* the answer).
- Loop ends with `lo == hi` → return `a[lo]`.
- **Why `mid` vs `hi` and not `mid` vs `lo`:** comparing with `a[lo]` cannot distinguish "not rotated" from "rotated past mid" without an extra `a[lo] <= a[hi]` early-exit check. `a[mid] > a[hi]` is a complete, two-way test on its own: it is true **iff** the pivot lies in `(mid, hi]`.
- Termination check: `hi = lo + 1` → `mid = lo` → either `lo ← lo+1 = hi` or `hi ← lo`. Both end. ✔
- Time O(log n), space O(1).

**Edge cases to state:**
- Not rotated at all (`[1,2,3,4,5]`) → every step takes the `else` branch → returns `a[0]`. This is the case a `mid`-vs-`lo` formulation gets wrong.
- `n == 1` → the loop body never runs → `a[0]`.
- `n == 2`, both rotations.
- Rotated by `n-1` (`[2,3,4,5,1]`) — the minimum is the last element.
- No overflow, no dereference past `hi` (we only ever read `a[mid]` and `a[hi]`, and `mid <= hi` always).
- **Follow-up to volunteer:** with duplicates (LC 154) `a[mid] == a[hi]` becomes possible and carries no information → `--hi`, which degrades to O(n) worst case on `[1,1,1,1]`. Mention that the O(log n) guarantee is provably impossible with duplicates.

**C++ reference:**
```cpp
class Solution {
public:
    int findMin(vector<int>& nums) {
        int lo = 0, hi = (int)nums.size() - 1;
        // Boundary search: the answer always exists, so never return from inside the loop.
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) {
                lo = mid + 1;      // mid is in the HIGH run → pivot is strictly to the right
            } else {
                hi = mid;          // mid is in the LOW run → pivot is at mid or to its left (keep mid)
            }
        }
        return nums[lo];           // lo == hi
    }
};
```

**Dry run:** `nums = [4,5,6,7,0,1,2]` → expect 0
- `lo=0, hi=6, mid=3` (7). `7 > a[6]=2` → `lo = 4`
- `lo=4, hi=6, mid=5` (1). `1 > 2`? no → `hi = 5`
- `lo=4, hi=5, mid=4` (0). `0 > a[5]=1`? no → `hi = 4`
- `lo == hi == 4` → **`nums[4] = 0`** ✔

Non-rotated check: `[1,2,3]` → `mid=1` (2), `2 > 3`? no → `hi=1`; `mid=0` (1), `1 > 2`? no → `hi=0` → `nums[0]=1` ✔

**Unlocks:** 154 Min in Rotated Array II — identical loop plus the `nums[mid] == nums[hi] → --hi` third branch.

---

## LC 162 — Find Peak Element

**Recognize (target <2 min):** "O(log n)" on an *unsorted* array is the giveaway. You are not searching for a value, you are **following the slope uphill**. Compare `a[mid]` with `a[mid+1]` and always move toward the higher neighbour.

**Why a peak always exists (say this before coding — it is the correctness argument):** treat `a[-1] = a[n] = -∞` (the problem's stated convention). If you are on an *uphill* step at `mid` (`a[mid] < a[mid+1]`), then the ascending run starting at `mid+1` must end before or at `n-1`, because `a[n]` is `-∞` — so a peak exists in `[mid+1, hi]`. Symmetrically, a *downhill* step means a peak exists in `[lo, mid]`. The invariant "the range `[lo, hi]` contains a peak" therefore holds at every step, and when the range collapses to one element that element *is* the peak.

**Plan (say aloud before coding):**
- Boundary form `while (lo < hi)`; the answer always exists so no return inside.
- `if (a[mid] < a[mid+1]) lo = mid + 1;` (uphill → go right) `else hi = mid;` (downhill → mid is a candidate).
- `mid + 1` is always in bounds: `lo < hi` ⇒ `mid < hi` ⇒ `mid + 1 <= hi`. State this explicitly; it is the one indexing worry.
- Adjacent elements are guaranteed unequal (`a[i] != a[i+1]`), so there is no flat-plateau case to worry about — mention that a plateau would break the O(log n) claim.
- Any peak is acceptable, which is why local decisions are safe.
- Time O(log n), space O(1).

**Edge cases to state:**
- `n == 1` → return 0 (loop never runs).
- `n == 2` → returns the larger index correctly in both orders.
- Strictly increasing → answer `n-1`; strictly decreasing → answer `0`. Both are boundary peaks via the `±∞` convention.
- Multiple peaks → returning any one is fine; do not waste time trying to find "the" peak.
- Never read `a[mid-1]` — the one-sided test is sufficient and avoids a second bounds worry.

**C++ reference:**
```cpp
class Solution {
public:
    int findPeakElement(vector<int>& nums) {
        int lo = 0, hi = (int)nums.size() - 1;
        // Invariant: [lo, hi] always contains a peak (using the a[-1] = a[n] = -inf convention).
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;   // lo < hi ⇒ mid < hi ⇒ mid + 1 is in bounds
            if (nums[mid] < nums[mid + 1]) {
                lo = mid + 1;   // uphill: a peak must exist strictly to the right
            } else {
                hi = mid;       // downhill: mid itself may be the peak, so keep it
            }
        }
        return lo;              // lo == hi
    }
};
```

**Dry run:** `nums = [1,2,1,3,5,6,4]` → expect 5 (or 1; both are peaks)
- `lo=0, hi=6, mid=3` (3). `a[3]=3 < a[4]=5` → uphill → `lo = 4`
- `lo=4, hi=6, mid=5` (6). `a[5]=6 < a[6]=4`? no → downhill → `hi = 5`
- `lo=4, hi=5, mid=4` (5). `a[4]=5 < a[5]=6` → uphill → `lo = 5`
- `lo == hi == 5` → **5** (`nums[5] = 6`, greater than both neighbours) ✔

Monotone check: `[1,2,3]` → `mid=1`, `2<3` → `lo=2`; `lo==hi=2` → **2** ✔

**Unlocks:** 852 Peak Index in a Mountain Array (guaranteed single peak — the exact same loop) and 1095 Find in Mountain Array (852 to locate the peak, then two ordinary binary searches on the ascending and descending halves, respecting the API call budget).

---

## LC 4 — Median of Two Sorted Arrays

**Recognize (target <2 min):** "median of two sorted arrays in O(log(m+n))" → you are not searching for a value, you are **searching for a partition**. Cut both arrays so that (a) the left parts together hold exactly half the elements, and (b) every element on the left is ≤ every element on the right. Binary search over the cut position in the **shorter** array; the other cut is then forced by arithmetic.

**Plan (say aloud before coding):**
- Ensure `A` is the shorter array (recurse with the arguments swapped) — this bounds the search space by `min(m,n)` and, critically, guarantees the derived index `j` stays in range.
- Let `half = (m + n + 1) / 2` = how many elements go to the combined left side. The `+1` makes the *odd* case put the median on the left, so one branch handles both parities.
- Search `i ∈ [0, m]` = how many elements of `A` go left; then `j = half - i`. With `m <= n` you can prove `j ∈ [0, n]`: `j <= half <= n` (since `m <= n`) and `j >= half - m >= 0` (since `half >= m`).
- **Boundary sentinels** — this is where every implementation breaks. An empty side has no element, so define:
  `aL = (i == 0) ? -INF : A[i-1]`, `aR = (i == m) ? +INF : A[i]`, and the same for `B`. Sentinels make the two comparison tests total, with no special-casing for empty arrays or extreme cuts.
- Feasibility test on the cut: if `aL > bR` the cut took too much from `A` → `hi = i - 1`; if `bL > aR` it took too little → `lo = i + 1`; otherwise the cut is valid.
- At a valid cut: `maxLeft = max(aL, bL)`; if `(m+n)` is odd return `maxLeft`, else return `(maxLeft + min(aR, bR)) / 2.0`.
- `while (lo <= hi)` with `hi = i - 1` / `lo = i + 1` (a value-style search over cut positions), and a valid cut is always reachable so the post-loop return is unreachable for valid input.
- Time O(log min(m,n)), space O(1).

**Edge cases to state:**
- One array empty (`m == 0`) → `i == 0` always, sentinels carry the whole answer.
- Completely disjoint ranges (`A=[1,2], B=[3,4]`) → the cut lands at `i == m` or `i == 0`.
- Odd vs even total length — the `(m+n+1)/2` trick plus the parity branch.
- `m == n`, and single-element arrays.
- Sentinels: use `long long` bounds like `±2e9` (values fit in `int` but the ± bounds must sit strictly outside), **not** `LLONG_MIN/LLONG_MAX` — those would overflow in `maxLeft + minRight` if a sentinel ever reached the even branch.
- Return type is `double`: divide by `2.0`, never by `2`.
- Say out loud that the merge-until-half solution is O(m+n) and therefore does not meet the stated bound.

**C++ reference:**
```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& A, vector<int>& B) {
        if (A.size() > B.size()) return findMedianSortedArrays(B, A);  // binary search the SHORTER array

        const long long NEG = -2'000'000'000LL, POS = 2'000'000'000LL; // outside the value range,
                                                                       // small enough not to overflow
        int m = A.size(), n = B.size();
        int half = (m + n + 1) / 2;      // size of the combined LEFT side ('+1' puts an odd median left)

        int lo = 0, hi = m;              // i = how many elements of A go to the left side
        while (lo <= hi) {
            int i = lo + (hi - lo) / 2;
            int j = half - i;            // forced; provably in [0, n] because m <= n

            long long aL = (i == 0) ? NEG : A[i - 1];   // sentinels make both tests total
            long long aR = (i == m) ? POS : A[i];
            long long bL = (j == 0) ? NEG : B[j - 1];
            long long bR = (j == n) ? POS : B[j];

            if (aL > bR)      hi = i - 1;   // took too many from A
            else if (bL > aR) lo = i + 1;   // took too few from A
            else {                          // valid cut: every left element <= every right element
                long long maxLeft = max(aL, bL);
                if ((m + n) % 2 == 1) return (double)maxLeft;          // odd → median is on the left
                long long minRight = min(aR, bR);
                return (maxLeft + minRight) / 2.0;                     // even → average the straddle
            }
        }
        return 0.0;   // unreachable for valid input (both arrays sorted, m + n >= 1)
    }
};
```

**Dry run 1 (odd total):** `A = [1,3], B = [2]` → expect 2.0
- `A.size() > B.size()` → swap: `A = [2]`, `B = [1,3]`, `m=1, n=2`, `half = (3+1)/2 = 2`
- `lo=0, hi=1`, `i=0` → `j=2`. `aL=NEG, aR=A[0]=2, bL=B[1]=3, bR=POS`. `aL>bR`? no. `bL(3) > aR(2)`? yes → `lo = 1`
- `i=1` → `j=1`. `aL=A[0]=2, aR=POS (i==m), bL=B[0]=1, bR=B[1]=3`. `2>3`? no. `1>POS`? no → **valid**
- `maxLeft = max(2,1) = 2`; total 3 is odd → **2.0** ✔

**Dry run 2 (even total, disjoint ranges):** `A = [1,2], B = [3,4]` → expect 2.5
- `m=n=2`, `half = 2`. `lo=0, hi=2`, `i=1` → `j=1`. `aL=1, aR=2, bL=3, bR=4`. `1>4`? no. `3>2`? yes → `lo = 2`
- `i=2` → `j=0`. `aL=A[1]=2, aR=POS (i==m), bL=NEG (j==0), bR=B[0]=3`. `2>3`? no. `NEG>POS`? no → **valid**
- `maxLeft = max(2, NEG) = 2`, even → `minRight = min(POS, 3) = 3` → `(2+3)/2.0 =` **2.5** ✔

Empty-array check: `A=[], B=[1]` → `m=0, n=1, half=1`; `lo=hi=0, i=0, j=1`; `aL=NEG, aR=POS, bL=B[0]=1, bR=POS` → valid; `maxLeft = 1`, odd → **1.0** ✔

**Unlocks:** — (self-contained, but the "binary search one degree of freedom, derive the rest" idea is exactly what D7's binary-search-on-answer day generalises).

---

## Read-only template notes (do not code today)

**LC 74 / 240 — Search a 2D Matrix I & II.** Two different structures, two different algorithms — recognising *which* is the whole exercise:
- **74** — each row sorted **and** `row[i].back() < row[i+1].front()`: the matrix is one sorted array in disguise. **Flatten the index**: `lo = 0, hi = m*n - 1`, and read `mat[mid / n][mid % n]`. O(log(mn)). Use `n` (the column count) as the divisor — swapping `m` and `n` here is the classic bug.
- **240** — rows sorted *and* columns sorted, but rows may overlap: flattening is invalid. **Staircase from a corner** — start top-right (`r = 0, c = n-1`): if `mat[r][c] == target` done; if `mat[r][c] > target` then the whole column is too big → `--c`; else the whole row is too small → `++r`. O(m + n), and each step provably eliminates a full row or column. (Bottom-left works symmetrically; top-left and bottom-right do **not** — from those corners neither move is forced.)

**LC 81 / 154 — rotated arrays with duplicates.** Duplicates destroy the O(1) "which half is sorted" / "which run is mid in" test, because `a[lo] == a[mid] == a[hi]` carries no information. The fix in both problems is the same shape: **detect the ambiguous case and shrink the boundary by one.**
- **81** (search for a value): before the usual branches, add `if (a[lo] == a[mid] && a[mid] == a[hi]) { ++lo; --hi; continue; }`.
- **154** (find the minimum): keep the D6 `mid`-vs-`hi` loop and add the third branch `else if (a[mid] == a[hi]) --hi;` — safe because if `a[mid] == a[hi]` then `hi` is never the *unique* answer that `mid` could not also provide.
- Both are **O(n) worst case** (`[1,1,1,...,1]`) and it is provable that no comparison-based algorithm does better. Say that out loud rather than claiming O(log n).

---

## 60-second recap

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ DAY 6 — BINARY SEARCH ON INDEX                                               │
│                                                                              │
│ ALWAYS:  int mid = lo + (hi - lo) / 2;      (never (lo+hi)/2)                 │
│ mid rounds DOWN ⇒ hi = mid terminates, lo = mid does NOT.                     │
│   need lo = mid?  →  mid = lo + (hi - lo + 1) / 2  (round up)                 │
│                                                                              │
│ EXACT VALUE, may be absent → while (lo <= hi), hi = mid-1 / lo = mid+1,       │
│                              return inside, -1 after.                        │
│ BOUNDARY, answer exists    → while (lo <  hi), hi = mid   / lo = mid+1,       │
│                              lo == hi IS the answer, never return inside.     │
│ NEVER: (lo <= hi) with hi = mid  →  infinite when lo == hi.                   │
│ GUARD: hand-run hi = lo+1 (mid == lo) — does every branch shrink the range?   │
│                                                                              │
│ 33  a[lo] <= a[mid] ⇒ left sorted ('<=' for lo==mid!); range-test against     │
│     the SORTED side's endpoints only                                         │
│ 34  hand-written lower/upper bound, HALF-OPEN hi = n, only diff is < vs <=;   │
│     check l != n && a[l] == t before deref; count = upper - lower             │
│ 153 a[mid] > a[hi] ⇒ lo = mid+1 else hi = mid; mid-vs-HI (mid-vs-lo needs an  │
│     extra not-rotated check); 154 adds a[mid]==a[hi] ⇒ --hi ⇒ O(n)            │
│ 162 a[mid] < a[mid+1] ⇒ lo = mid+1 else hi = mid; mid+1 in bounds since       │
│     lo<hi; peak exists by the a[-1]=a[n]=-inf argument                        │
│ 4   search the SHORTER array; half = (m+n+1)/2, j = half - i;                 │
│     sentinels ±2e9 (NOT LLONG) for i==0/i==m/j==0/j==n;                       │
│     aL > bR ⇒ hi = i-1, bL > aR ⇒ lo = i+1; odd ⇒ maxLeft,                    │
│     even ⇒ (maxLeft + minRight)/2.0                                          │
│                                                                              │
│ Read-only: 74 flatten mid/n, mid%n · 240 staircase from top-right (O(m+n))    │
│            81/154 duplicates ⇒ shrink hi (or ++lo/--hi) ⇒ O(n) worst case     │
└──────────────────────────────────────────────────────────────────────────────┘
```
