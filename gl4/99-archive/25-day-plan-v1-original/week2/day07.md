# Day 7 (Tue Aug 18) — Binary Search on Answer — 5

Concepts: `concepts/binary-search/`
Problems: **875**, **1011 (SIM)**, **410**, **1482**, **1283**

> Today is deliberately monotonous. All five problems are **the same 12 lines of binary search** with a different 5–10 line `feasible(x)`. If you finish the day and can't write the skeleton blind, the day failed regardless of how many you solved.

---

## THE SKELETON (memorize this, then never re-derive it)

Binary search on answer applies when:

1. The answer is an **integer in a known range** `[lo, hi]`, and
2. You can't compute it directly, but you **can cheaply check** "is `x` good enough?" — call it `feasible(x)`, and
3. `feasible` is **monotone**: once true, it stays true (or once false, stays false).

Then the answer is the **boundary** of the `F F F F T T T T` array, and binary search finds a boundary in `O(log(hi-lo))` checks.

### Form A — minimize (find the FIRST feasible x). This is 4 of today's 5.

```cpp
// Invariant: answer lies in [lo, hi]. Loop shrinks it to a single value.
int lo = <smallest conceivable answer>;
int hi = <smallest value you can PROVE is feasible>;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;   // lower mid; never lo+hi (overflow)
    if (feasible(mid)) hi = mid;    // mid works  -> answer <= mid (keep mid!)
    else               lo = mid + 1;// mid fails  -> answer >  mid
}
return lo;                          // lo == hi == first feasible x
```

Three things make this loop bug-proof, and they are the three things people get wrong:

- **`while (lo < hi)`, not `<=`.** You are not searching for a value that may be absent; you are collapsing a range onto its boundary. `<=` forces you to invent a separate `ans` variable and you will misplace it under pressure.
- **`hi = mid`, not `mid - 1`.** `mid` is a *candidate answer*. Discarding it loses the answer.
- **`lo + (hi - lo) / 2`** always rounds *down*, which pairs with `lo = mid + 1`. Every iteration strictly shrinks the range, so it terminates.

### Form B — maximize (find the LAST feasible x). Mirror it.

```cpp
while (lo < hi) {
    int mid = lo + (hi - lo + 1) / 2; // UPPER mid — required, else infinite loop
    if (feasible(mid)) lo = mid;      // mid works -> answer >= mid
    else               hi = mid - 1;
}
return lo;
```

The `+ 1` is not decoration. With `lo=3, hi=4` and lower mid, `mid=3`; if feasible you set `lo=3` and loop forever. **Rule: the side that keeps `mid` decides which way `mid` rounds.** `hi = mid` → round down. `lo = mid` → round up.

### The 3-step ritual for every problem in this family

1. **Name the axis.** What single integer am I searching over? (speed / capacity / divisor / day number / time). Say it out loud — this is the whole recognition step.
2. **Prove monotonicity in one sentence.** See below.
3. **Pick `lo` and `hi` such that `feasible(hi)` is provably true.** See below.

---

## Proving monotonicity of `feasible()` (the one sentence you must say)

The template is always the same: *"a larger `x` gives me strictly more slack in the same greedy simulation, so it can never turn a success into a failure."*

Concretely, for each problem the cost function is **non-increasing** in `x`:

| Problem | Axis `x` | Cost as a function of `x` | Monotone because |
|---|---|---|---|
| 875 | eating speed `k` | `hours(k) = Σ ceil(pᵢ/k)` | each `ceil(pᵢ/k)` is non-increasing in `k` |
| 1011 | day capacity `c` | `days(c)` from greedy packing | larger `c` never forces an earlier cut |
| 410 | part cap `c` | `parts(c)` from greedy packing | identical argument to 1011 |
| 1482 | day number `d` | `bouquets(d)` — **non-decreasing** | the bloomed set only grows with `d` (flowers never un-bloom) |
| 1283 | divisor `d` | `Σ ceil(numsᵢ/d)` | same as 875 |

For 1482 the *quantity* increases rather than the cost decreasing, but the predicate `bouquets(d) >= m` is still `F...F T...T`. **What matters is the predicate is monotone, not which direction the underlying sum moves.**

If you can't state this sentence, you have not verified the problem is in this family — and if `feasible` is non-monotone, binary search silently returns garbage rather than crashing. That is the most dangerous failure mode in this pattern.

---

## Choosing `lo` and `hi` — why `hi = max element` for 875 but `sum` for 410

This is the single highest-yield distinction of the day, and interviewers probe it.

**`lo` = the smallest value that even makes sense.**
- 875 / 1283: `1` — speed or divisor 0 is undefined.
- 410 / 1011: `max(nums)` — **an element can never be split across parts/days**, so no capacity below the largest single item can ever be feasible. Starting at 1 also works but signals you didn't think about it.
- 1482: `min(bloomDay)` — before the earliest bloom, nothing exists.

**`hi` = the smallest value you can *prove* is feasible.** `hi` must satisfy `feasible(hi) == true`, otherwise the loop returns `hi` and you return a wrong answer instead of `-1`.

- **875 → `hi = max(piles)`.** At `k = max(piles)`, every pile takes `ceil(pᵢ/k) = 1` hour, so `hours = n`. The constraint guarantees `h >= piles.length = n`, so this is **always feasible**. And any `k` beyond `max` gives the identical hour count — raising `hi` further is pure waste. **Ceiling of the cost curve is reached at `max`; the extra range is flat.**
- **1283 → `hi = max(nums)`.** Same argument: `d = max` makes every term 1, sum `= n`, and `threshold >= nums.length` is guaranteed.
- **410 / 1011 → `hi = sum(nums)`.** Here the cost curve does **not** flatten at `max`. With `k = 1` part (or `days = 1`), one part must hold *the entire array*, so the answer genuinely can be `sum`. Setting `hi = max` would make the answer unreachable and the search would return a capacity that fails.

> **The rule:** `hi = max(element)` when the answer's unit is *per-element* (each item is processed independently — one pile per hour, one number per division). `hi = sum` when the answer's unit is *per-group* (a group may contain every element).

- **1482 → `hi = max(bloomDay)`.** The axis is a *day value*, and `feasible` only changes at bloom days, so the answer is always one of the input values. Searching outside `[min, max]` is meaningless. Feasibility at `hi` is **not** guaranteed here — hence the separate `m * k > n → -1` guard, done **before** the search.

---

## The ceil-division idiom: `(a + b - 1) / b`

For positive integers, integer division truncates toward zero, so `a / b` is `floor`. You need `ceil` constantly in this family:

```cpp
long long need = (a + b - 1) / b;   // == ceil(a / b) for a >= 0, b > 0
```

Why it works: adding `b - 1` pushes any non-zero remainder up past the next multiple, while an exact multiple stays put (`a + b - 1 < a + b`).

**Never write `(int)ceil((double)a / b)`.** For `a` near `1e9`, `double` has 53 bits of mantissa and the division result is rounded before `ceil` sees it — `ceil(1e9 / 1e9)` can come back `2`. This is a real, silent, wrong-answer bug at LeetCode's constraint sizes and interviewers who know the pattern watch for it.

**Overflow inside the idiom itself:** `a + b - 1` must not overflow. With `a, b <= 1e9` the max is `~2e9`, which fits in `int` (`2.147e9`) — barely. At `2e9`-scale inputs, promote to `long long`. Default to promoting; it costs nothing.

## Overflow in the feasibility sum

The accumulator is where this pattern actually bites:

- **875:** `n <= 1e4`, `piles[i] <= 1e9`. At `k = 1`, `hours = 1e13`. **`int` overflows on the first mid.** Must be `long long`.
- **1283:** `n <= 5e4`, `nums[i] <= 1e6`. At `d = 1`, sum `= 5e10`. Overflows `int`.
- **1482:** `m, k <= 1e6` → the guard `m * k` is up to `1e12`. Write `(long long)m * k > n`. **Casting one operand is mandatory** — `m * k` computed as `int` overflows *before* the comparison widens it.
- **410:** sum up to `1e3 * 1e6 = 1e9` — fits, but it's one constraint bump from not fitting.

**Two habits that fix all of it:**

```cpp
long long acc = 0;                      // 1. accumulator is always long long
for (int x : arr) {
    acc += cost(x);
    if (acc > budget) return false;     // 2. early exit: caps acc AND ~2x faster
}
return true;
```

The early exit bounds `acc` at `budget + max(cost)` — so it doubles as overflow insurance — and it turns the worst case (a wildly infeasible `mid`) into a near-instant reject.

---

## LC 875 — Koko Eating Bananas

**Recognize (target <2 min):** "Minimum integer speed such that total time ≤ H." *Minimum X such that a condition holds* + monotone condition + huge value range (`1..1e9`) and small `n` (`1e4`) = binary search on answer. The `1e9` value range against `1e4` elements is the tell: an `O(n log(maxVal))` solution is intended.

**Plan (say aloud before coding):**
- Axis: eating speed `k`. Search `k ∈ [1, max(piles)]`, Form A (first feasible).
- `feasible(k)`: `Σ ceil(pᵢ/k) <= h`. One pile per hour minimum — Koko never eats from two piles in one hour, so it's a plain sum of ceilings, no packing.
- Monotone: faster speed never increases any `ceil(pᵢ/k)`, so `hours(k)` is non-increasing → predicate is `F...F T...T`.
- `hi = max(piles)` is provably feasible: gives `hours = n <= h` (guaranteed by constraints), and larger `k` changes nothing.
- Complexity: **O(n log(max(piles)))** time, **O(1)** space. `n = 1e4`, `log(1e9) ≈ 30` → ~3e5 ops.

**Edge cases to state:**
- `h == piles.size()` → answer is exactly `max(piles)` (the tightest possible case; verifies your `hi`).
- Single pile → answer `ceil(piles[0]/h)`.
- All piles equal.
- `piles[i] = 1e9` with `h` large → answer 1; `hours` accumulator hits `1e13` → **`long long`**.
- Speed `0` is never a candidate — `lo = 1`, and dividing by `mid` is therefore always safe.

**C++ reference:**

```cpp
class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        int lo = 1;                                          // speed 0 is meaningless
        int hi = *max_element(piles.begin(), piles.end());   // provably feasible: hours == n <= h

        while (lo < hi) {                    // collapse [lo, hi] onto the first feasible speed
            int mid = lo + (hi - lo) / 2;    // lower mid, pairs with lo = mid + 1
            if (feasible(piles, mid, h)) hi = mid;      // mid works -> answer <= mid, KEEP mid
            else                         lo = mid + 1;  // mid too slow -> answer > mid
        }
        return lo;                           // lo == hi == minimum viable speed
    }

private:
    // Hours needed at speed k. One pile per hour block => plain sum of ceilings.
    bool feasible(const vector<int>& piles, int k, int h) {
        long long hours = 0;                 // up to 1e4 * 1e9 = 1e13 -> MUST be 64-bit
        for (int p : piles) {
            hours += (p + k - 1) / k;        // ceil(p / k) without floating point
            if (hours > h) return false;     // early exit: bounds `hours` and prunes fast
        }
        return true;
    }
};
```

**Dry run:** `piles = [3,6,7,11], h = 8`. `lo = 1, hi = 11`.

| lo | hi | mid | hours = Σ ceil(pᵢ/mid) | ≤ 8? | action |
|---|---|---|---|---|---|
| 1 | 11 | 6 | 1+1+2+2 = 6 | yes | `hi = 6` |
| 1 | 6 | 3 | 1+2+3+4 = 10 | no | `lo = 4` |
| 4 | 6 | 5 | 1+2+2+3 = 8 | yes | `hi = 5` |
| 4 | 5 | 4 | 1+2+2+3 = 8 | yes | `hi = 4` |
| 4 | 4 | — | — | — | exit, return **4** |

Note `mid = 4` and `mid = 5` are both feasible and the loop correctly keeps the smaller. That's the `hi = mid` rule earning its keep.

**Unlocks:**
- **1283 Smallest Divisor** — literally this code with `h` renamed `threshold`; solved in full below.
- **2187 Minimum Time to Complete Trips** — axis flips to *time*, predicate flips to "≥": `feasible(t) = Σ (t / time[i]) >= totalTrips` (floor, not ceil — a bus completes only whole trips). `hi = (long long)min(time) * totalTrips`; up to `1e7 * 1e7 = 1e14`, so `lo/hi/mid` are all `long long`.

---

### 45-min SIM

> Run LC 1011 as a full interview: clarify → examples → state approach + complexity **before** typing → code → dry run on the given example → edge sweep against `03-EDGE-CASE-MASTER.md`. Talk continuously. Strict timer.
> **The interview is not the binary search.** It is (a) justifying `lo = max`, `hi = sum` out loud, and (b) proving the greedy packing inside `feasible` is optimal. Budget 8 of your 45 minutes to those two sentences before you touch the keyboard.

## LC 1011 — Capacity To Ship Packages Within D Days

**Recognize (target <2 min):** "Minimum capacity such that the work fits in `days`." Same shape as 875, but the items must be taken **in order and contiguously** — so `feasible` is a greedy *packing* pass, not a sum of independent ceilings. Any problem phrased "split an array into ≤ K contiguous groups, minimize the largest group sum" is this problem.

**Plan (say aloud before coding):**
- Axis: daily capacity `c`. Form A (first feasible).
- `lo = max(weights)`: a package is atomic, so any smaller capacity can never ship it. `hi = sum(weights)`: with `days = 1` everything ships in one day, so `sum` is provably feasible — and can be the true answer.
- `feasible(c)`: sweep left to right, greedily add to today's load; when it would exceed `c`, start a new day. Count days; feasible iff `days_used <= days`.
- **Why greedy is optimal:** loading as much as possible today never hurts. Deferring a package can only make some later day heavier or add a day — an exchange argument. Say this sentence; it's the part interviewers actually grade.
- Complexity: **O(n log(sum))** time, **O(1)** space.

**Edge cases to state:**
- `days == 1` → answer `sum`. `days >= n` → answer `max`. These two pin both bounds; state them as your bound proof.
- Single package.
- All weights equal.
- Greedy off-by-one: the comparison is `cur + w > c` (start a new day), **not** `>=`. `>=` wrongly rejects a day that fills to exactly `c`.
- After incrementing the day count, the new day must start with `cur = w`, **not** `cur = 0` — the package still has to go somewhere. This is the #1 bug in this family.
- `sum` up to `5e4 * 500 = 2.5e7` fits `int`, but use `long long` so the same code survives 410-scale inputs.

**C++ reference:**

```cpp
class Solution {
public:
    int shipWithinDays(vector<int>& weights, int days) {
        long long lo = *max_element(weights.begin(), weights.end());  // a package is atomic
        long long hi = accumulate(weights.begin(), weights.end(), 0LL); // days == 1 -> feasible

        while (lo < hi) {
            long long mid = lo + (hi - lo) / 2;
            if (feasible(weights, mid, days)) hi = mid;      // capacity mid suffices
            else                              lo = mid + 1;  // too small
        }
        return static_cast<int>(lo);
    }

private:
    // Greedy: fill today as much as possible, then roll to the next day.
    bool feasible(const vector<int>& w, long long cap, int days) {
        int used = 1;            // day 1 is open before we place anything
        long long cur = 0;       // weight loaded onto the current day
        for (int x : w) {
            if (cur + x > cap) { // strict >: filling exactly to cap is legal
                ++used;
                cur = x;         // the package moves to the NEW day, not nowhere
                if (used > days) return false;   // early exit
            } else {
                cur += x;
            }
        }
        return true;
    }
};
```

`cap >= max(weights)` is guaranteed by `lo`, so a single package always fits on a fresh day and `used` can never run away — no infinite-partition case to handle.

**Dry run:** `weights = [1,2,3,4,5,6,7,8,9,10], days = 5`. `lo = 10, hi = 55`.

| lo | hi | mid | greedy split | days used | ≤ 5? | action |
|---|---|---|---|---|---|---|
| 10 | 55 | 32 | `[1..7]=28 \| [8,9,10]=27` | 2 | yes | `hi = 32` |
| 10 | 32 | 21 | `[1..6]=21 \| [7,8]=15 \| [9,10]=19` | 3 | yes | `hi = 21` |
| 10 | 21 | 15 | `[1..5] \| [6,7] \| [8] \| [9] \| [10]` | 5 | yes | `hi = 15` |
| 10 | 15 | 12 | `[1,2,3,4] \| [5,6] \| [7] \| [8] \| [9] \| [10]` | 6 | no | `lo = 13` |
| 13 | 15 | 14 | `[1,2,3,4] \| [5,6] \| [7] \| [8] \| [9] \| [10]` | 6 | no | `lo = 15` |
| 15 | 15 | — | — | — | — | return **15** |

**Unlocks:**
- **2226 Maximum Candies Allocated to k Children** — **Form B (maximize)**: `feasible(c) = Σ (candies[i] / c) >= k`, find the *largest* feasible `c`. Use the upper mid `lo + (hi-lo+1)/2` with `lo = mid`, and handle the "not even 1 candy each" case by returning `0` (the answer axis starts at 1, so `0` is outside the search).
- **1760 Minimum Limit of Balls in a Bag** — the cost is *operations*, not groups: splitting a bag of `b` balls down to max size `m` costs `ceil(b/m) - 1 == (b-1)/m` ops. `feasible(m) = Σ (nums[i]-1)/m <= maxOperations`; `lo = 1`, `hi = max(nums)`. The `(b-1)/m` rewrite of `ceil(b/m)-1` is the whole trick.

---

## LC 410 — Split Array Largest Sum

**Recognize (target <2 min):** *Identical* to 1011 with the nouns swapped: `days → k` subarrays, `capacity → largest subarray sum`. If you recognize this as "1011 again" in under 30 seconds you have the pattern. The DP solution (`O(n²k)`) exists and is what the problem *looks* like it wants — say out loud that you're choosing binary search on answer for `O(n log sum)` instead.

**Plan (say aloud before coding):**
- Axis: the cap on any part's sum. Minimize it. Form A.
- `lo = max(nums)` (a single element is one part's whole content and can't be split), `hi = sum(nums)` (`k = 1`).
- `feasible(cap)`: greedy pack into contiguous parts; feasible iff `parts_needed <= k`.
- **The subtlety vs 1011:** the greedy gives the *minimum* number of parts for that cap, and `k` is an **upper** bound (`at most k` parts). Using fewer parts than `k` is fine — you can always split a part further without raising the max. So `parts <= k`, never `parts == k`. Getting this to `==` is the classic wrong answer.
- Complexity: **O(n log sum)** time, **O(1)** space. Contrast: DP is `O(n²k)` — `1e3² × 50 = 5e7`, also passes, but 10× the code and 10× the bug surface.

**Edge cases to state:**
- `k == 1` → `sum`. `k == n` → `max`. Bound proof, again.
- `k > n` is disallowed by constraints (`k <= min(50, n)`); say you checked.
- Zeros in `nums` — a part may legitimately be empty-valued; greedy still works.
- `nums[i] = 0` for all → answer 0, and `lo = hi = 0` means the loop body never runs. Verify the skeleton returns `0` cleanly (it does — `while (lo < hi)` is false immediately). **This is why `while (lo < hi)` beats `<=`: the degenerate range needs no special case.**
- `sum` up to `1e9` — `long long` accumulator.

**C++ reference:**

```cpp
class Solution {
public:
    int splitArray(vector<int>& nums, int k) {
        long long lo = *max_element(nums.begin(), nums.end());   // no element can be split
        long long hi = accumulate(nums.begin(), nums.end(), 0LL); // k == 1 -> one part = sum

        while (lo < hi) {
            long long mid = lo + (hi - lo) / 2;
            if (feasible(nums, mid, k)) hi = mid;
            else                        lo = mid + 1;
        }
        return static_cast<int>(lo);
    }

private:
    // Minimum number of contiguous parts whose sums all stay <= cap.
    // Greedy is optimal: extending the current part never forces a worse future.
    bool feasible(const vector<int>& nums, long long cap, int k) {
        int parts = 1;
        long long cur = 0;
        for (int x : nums) {
            if (cur + x > cap) {
                ++parts;
                cur = x;                        // element starts the new part
                if (parts > k) return false;    // note: "> k", NOT "!= k"
            } else {
                cur += x;
            }
        }
        return true;    // fewer than k parts is fine — split any part further for free
    }
};
```

**Dry run:** `nums = [7,2,5,10,8], k = 2`. `lo = 10, hi = 32`.

| lo | hi | mid | greedy split | parts | ≤ 2? | action |
|---|---|---|---|---|---|---|
| 10 | 32 | 21 | `[7,2,5]=14 \| [10,8]=18` | 2 | yes | `hi = 21` |
| 10 | 21 | 15 | `[7,2,5]=14 \| [10] \| [8]` | 3 | no | `lo = 16` |
| 16 | 21 | 18 | `[7,2,5]=14 \| [10,8]=18` | 2 | yes | `hi = 18` |
| 16 | 18 | 17 | `[7,2,5] \| [10] \| [8]` | 3 | no | `lo = 18` |
| 18 | 18 | — | — | — | — | return **18** |

At `mid = 18`: `cur + x = 10 + 8 = 18` is **not** `> 18`, so it stays in the same part. If you'd written `>=`, you'd get 3 parts and return 21. That single character is the whole dry run's purpose.

**Unlocks:**
- **1482 Min Days for m Bouquets** — same skeleton, but the axis is a *value from the input* rather than a sum; solved in full below.
- **3296 Minimum Number of Seconds to Make Mountain Height Zero** — `feasible(t) = Σᵢ maxReduction(i, t) >= mountainHeight`, where worker `i` reducing `x` units costs `workerTimes[i] * x(x+1)/2`, so `maxReduction(i,t)` is the largest `x` with `wt·x(x+1)/2 <= t` — closed-form quadratic root (then adjust ±1) or a tiny inner binary search. `hi = max(workerTimes) * H(H+1)/2` reaches `~5e15` → **`long long` throughout, and check the `x(x+1)/2` product itself for overflow.** Nested binary search on answer is the one genuinely new idea here.

---

## LC 1482 — Minimum Number of Days to Make m Bouquets

**Recognize (target <2 min):** "Minimum day `d` such that ..." — the axis is **time**, and the array holds the times themselves. The tell that separates it from 875/410: the resource isn't split or packed, it's **unlocked** — as `d` grows, flowers switch on and never off. That monotone-set-growth phrasing is the family signature (it also covers "minimum time until X available" problems generally).

**Plan (say aloud before coding):**
- **Guard first:** you need `m * k` distinct flowers. If `(long long)m * k > n`, return `-1` **before** searching. `hi` is not provably feasible here, so this guard is not optional — without it the search returns a day that doesn't work.
- Axis: day `d ∈ [min(bloomDay), max(bloomDay)]`. Feasibility only changes at bloom days, so the answer is always an input value.
- `feasible(d)`: one linear scan. Track `run` = current streak of flowers with `bloomDay[i] <= d`. Every time `run` hits `k`, bank a bouquet and **reset `run` to 0** (adjacent flowers are consumed, not reusable). Feasible iff `bouquets >= m`.
- Monotone: the bloomed set is a superset as `d` grows, so every previously-formed bouquet still forms → `bouquets(d)` is non-decreasing.
- Complexity: **O(n log(max(bloomDay)))** time, **O(1)** space.

**Edge cases to state:**
- `m * k > n` → `-1`. Compute with a `long long` cast: `m, k <= 1e6` → product `1e12` overflows `int`.
- `k == 1` → any `m` bloomed flowers suffice, no adjacency constraint.
- `k == n, m == 1` → answer is `max(bloomDay)`.
- **Reset `run = 0` after banking a bouquet, not `run = k - 1`** — flowers can't be shared between bouquets. Off-by-one here silently over-counts.
- A non-bloomed flower resets `run` to 0 (breaks the streak).
- Duplicate bloom days are fine.

**C++ reference:**

```cpp
class Solution {
public:
    int minDays(vector<int>& bloomDay, int m, int k) {
        // Not enough flowers will ever exist -> impossible. MUST precede the search,
        // because hi = max(bloomDay) is NOT provably feasible in this problem.
        if (static_cast<long long>(m) * k > static_cast<long long>(bloomDay.size()))
            return -1;

        int lo = *min_element(bloomDay.begin(), bloomDay.end()); // nothing blooms earlier
        int hi = *max_element(bloomDay.begin(), bloomDay.end()); // everything has bloomed

        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (feasible(bloomDay, mid, m, k)) hi = mid;
            else                               lo = mid + 1;
        }
        return lo;   // guaranteed feasible thanks to the guard above
    }

private:
    // Can we cut m bouquets of k ADJACENT bloomed flowers by day `day`?
    bool feasible(const vector<int>& bloom, int day, int m, int k) {
        int bouquets = 0, run = 0;               // run = current adjacent bloomed streak
        for (int b : bloom) {
            if (b <= day) {
                if (++run == k) {
                    ++bouquets;
                    run = 0;                     // flowers are consumed, not reusable
                    if (bouquets >= m) return true;   // early exit
                }
            } else {
                run = 0;                         // un-bloomed flower breaks the streak
            }
        }
        return false;
    }
};
```

**Dry run:** `bloomDay = [1,10,3,10,2], m = 3, k = 1`. Guard: `3 * 1 = 3 <= 5` ok. `lo = 1, hi = 10`.

| lo | hi | mid | bloomed mask | bouquets | ≥ 3? | action |
|---|---|---|---|---|---|---|
| 1 | 10 | 5 | `✓ ✗ ✓ ✗ ✓` | 3 | yes | `hi = 5` |
| 1 | 5 | 3 | `✓ ✗ ✓ ✗ ✓` | 3 | yes | `hi = 3` |
| 1 | 3 | 2 | `✓ ✗ ✗ ✗ ✓` | 2 | no | `lo = 3` |
| 3 | 3 | — | — | — | — | return **3** |

**Unlocks:**
- **1095 Find in Mountain Array** — the deliberate odd-one-out of this family: the predicate is a **derived slope test** (`get(mid) < get(mid+1)` → peak is right), not a simulated feasibility check. Find the peak with 162's slope binary search, then run two ordered searches (ascending on `[0,peak]`, descending on `[peak,n-1]`). ~`3·log n` calls fits the 100-call budget; cache `get()` results in a map to stay inside it. **The delta to internalize: binary search needs a monotone predicate, and that predicate does not have to be a feasibility simulation.**

---

## LC 1283 — Find the Smallest Divisor Given a Threshold

**Recognize (target <2 min):** This is 875 with `piles → nums`, `speed → divisor`, `h → threshold`. Recognize it in **under 20 seconds** — that's the point of putting it on the same day as 875 rather than three weeks later. If it took longer, 875 didn't stick.

**Plan (say aloud before coding):**
- Axis: divisor `d ∈ [1, max(nums)]`. Minimize. Form A.
- `feasible(d)`: `Σ ceil(numsᵢ/d) <= threshold`.
- `hi = max(nums)` provably feasible: every term becomes 1, sum `= n`, and `threshold >= nums.length` is guaranteed.
- Monotone: each `ceil(numsᵢ/d)` is non-increasing in `d`.
- Complexity: **O(n log(max(nums)))** time, **O(1)** space.

**Edge cases to state:**
- `threshold == n` → answer is `max(nums)`.
- `d = 0` never enters the range (`lo = 1`) — division is always safe.
- Single element → `ceil(nums[0]/threshold)`.
- **Overflow:** `n <= 5e4`, `nums[i] <= 1e6`; at `d = 1` the sum is `5e10` → `long long` plus early exit.
- `ceil` via `(x + d - 1) / d`, never `ceil()` on doubles.

**C++ reference:**

```cpp
class Solution {
public:
    int smallestDivisor(vector<int>& nums, int threshold) {
        int lo = 1;                                        // divisor 0 is undefined
        int hi = *max_element(nums.begin(), nums.end());   // every term -> 1, sum == n <= threshold

        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (feasible(nums, mid, threshold)) hi = mid;
            else                                lo = mid + 1;
        }
        return lo;
    }

private:
    bool feasible(const vector<int>& nums, int d, int threshold) {
        long long sum = 0;                    // 5e4 * 1e6 = 5e10 at d == 1 -> 64-bit
        for (int x : nums) {
            sum += (x + d - 1) / d;           // ceil(x / d)
            if (sum > threshold) return false;
        }
        return true;
    }
};
```

**Dry run:** `nums = [1,2,5,9], threshold = 6`. `lo = 1, hi = 9`.

| lo | hi | mid | Σ ceil(numsᵢ/mid) | ≤ 6? | action |
|---|---|---|---|---|---|
| 1 | 9 | 5 | 1+1+1+2 = 5 | yes | `hi = 5` |
| 1 | 5 | 3 | 1+1+2+3 = 7 | no | `lo = 4` |
| 4 | 5 | 4 | 1+1+2+3 = 7 | no | `lo = 5` |
| 5 | 5 | — | — | — | return **5** |

**Unlocks:**
- **2187 Minimum Time to Complete Trips** — same ceil-vs-floor family, predicate inverted to "≥ target" and the axis is time; `hi = (long long)min(time) * totalTrips` reaches `1e14`, so the *search variables themselves* must be `long long`, not just the accumulator. **That's the delta: overflow moves from the accumulator into `lo/hi/mid`.**

---

## 60-second recap

> ```
> ┌────────────────────────────────────────────────────────────────────────┐
> │ BINARY SEARCH ON ANSWER — 60-SECOND RECAP                              │
> ├────────────────────────────────────────────────────────────────────────┤
> │ TRIGGER   "minimize/maximize X such that <condition>", huge value       │
> │           range vs small n, and checking one X is easy.                 │
> │                                                                        │
> │ RITUAL    1. Name the axis (speed/capacity/divisor/day/time).           │
> │           2. Prove monotone in ONE sentence: bigger x = more slack.     │
> │           3. Pick lo, and an hi you can PROVE is feasible.              │
> │                                                                        │
> │ SKELETON  while (lo < hi) {                                            │
> │             mid = lo + (hi - lo) / 2;      // lower mid                 │
> │             if (feasible(mid)) hi = mid;   // KEEP mid                  │
> │             else              lo = mid+1;                              │
> │           } return lo;                     // first feasible            │
> │           MAXIMIZE: upper mid (hi-lo+1)/2, lo = mid, hi = mid-1.       │
> │           Rule: the side that keeps mid decides how mid rounds.         │
> │                                                                        │
> │ BOUNDS    hi = max(elem)  when the unit is PER-ELEMENT   (875, 1283)    │
> │           hi = sum(elem)  when the unit is PER-GROUP     (410, 1011)    │
> │           lo = max(elem)  when an element cannot be split (410, 1011)   │
> │           axis is a value from the array?  lo/hi = min/max  (1482)      │
> │           hi not provably feasible? guard for -1 BEFORE searching (1482)│
> │                                                                        │
> │ IDIOMS    ceil(a/b) == (a + b - 1) / b     — never ceil() on doubles    │
> │           ceil(b/m) - 1 == (b - 1) / m     — 1760's op count           │
> │           long long accumulator + early exit `if (acc > budget) return  │
> │           false;`  — prunes AND caps overflow in one line               │
> │           cast before multiplying: (long long)m * k                     │
> │                                                                        │
> │ TOP BUGS  hi = mid - 1 (loses the answer) · >= instead of > in packing  │
> │           cur = 0 instead of cur = x after opening a new group          │
> │           parts == k instead of parts <= k (410)                        │
> │           int accumulator (875 overflows at 1e13 on the FIRST mid)      │
> │           non-monotone feasible() -> silent garbage, never a crash      │
> │                                                                        │
> │ 5 IN A ROW 875 Σceil<=h · 1011 greedy pack<=days · 410 same as 1011     │
> │           1482 adjacency streak>=m · 1283 == 875 renamed                │
> └────────────────────────────────────────────────────────────────────────┘
> ```

**Warm-up for tomorrow:** re-derive 410's `feasible` from memory, including the exchange argument for greedy optimality and both bound proofs. If you can't in 10 minutes, 410 goes on the AGAIN pile.
