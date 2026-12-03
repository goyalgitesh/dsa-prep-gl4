# Day 7 (Tue Aug 18) — Binary Search on the Answer — 5

Concepts: `concepts/binary-search/`
Problems: **875**, **1011 (SIM)**, **410**, **1482**, **1283**

All five problems today share one skeleton. Only the small `feasible(x)` helper changes.

---

## The one skeleton for the whole day

Use this pattern when three things are true.

1. The answer is a whole number inside a known range.
2. You cannot compute the answer directly.
3. You can cheaply test one candidate: "does `x` work?"

That test is a helper called `feasible(x)`. Suppose it flips from false to true once and stays true.
Then the answers line up as `F F F F T T T T`. The answer is the first `T`. Binary search finds that
boundary in about `log(range)` tests.

So every problem today is three decisions:

1. **Pick `low`** — the smallest value that even makes sense.
2. **Pick `high`** — the smallest value you can prove works.
3. **Write `feasible(x)`** — a short loop that returns true or false.

### Form A — smallest value that works

Four of today's five problems use this form.

```cpp
int low  = smallestValueThatMakesSense;
int high = smallestValueYouCanProveWorks;

while (low < high) {
    int mid = low + (high - low) / 2;   // rounds down
    if (feasible(mid)) {
        high = mid;                     // mid works, so keep mid as a candidate
    } else {
        low = mid + 1;                  // mid fails, so the answer is above mid
    }
}
return low;                             // low == high == first value that works
```

Three details keep this loop correct.

- **`while (low < high)`, not `<=`.** You are shrinking a range onto one value, not hunting for a
  value that might be missing. No extra `answer` variable is needed.
- **`high = mid`, not `mid - 1`.** `mid` is itself a candidate answer. Dropping it loses the answer.
- **`low + (high - low) / 2`** rounds down and never overflows. Rounding down pairs with
  `low = mid + 1`, so the range always shrinks and the loop always ends.

### Form B — largest value that works

```cpp
while (low < high) {
    int mid = low + (high - low + 1) / 2;   // rounds UP
    if (feasible(mid)) {
        low = mid;                          // mid works, so keep it
    } else {
        high = mid - 1;
    }
}
return low;
```

The `+ 1` is required. With `low = 3` and `high = 4`, rounding down gives `mid = 3`. Setting
`low = 3` again would loop forever.

Rule to remember: **the side that keeps `mid` decides how `mid` rounds.** `high = mid` rounds down.
`low = mid` rounds up.

---

## Why `feasible()` must be monotonic

Binary search needs the answers to be sorted as `F...F T...T`. One sentence covers every problem
today: a bigger `x` gives the same loop more slack, so it can never turn a success into a failure.

| Problem | What `x` means | What the loop computes | Why it is monotonic |
|---|---|---|---|
| LC 875 | eating speed | total hours needed | a faster speed never needs more hours for any pile |
| LC 1011 | truck capacity | days needed | a bigger truck never forces an earlier cut |
| LC 410 | cap on a part's sum | parts needed | same argument as LC 1011 |
| LC 1482 | day number | bouquets available | flowers bloom and never un-bloom, so the count only grows |
| LC 1283 | divisor | sum of quotients | a bigger divisor never raises any quotient |

For LC 1482 the count goes **up** as `x` grows, while the other four have a cost that goes **down**.
Either is fine. What matters is that the true-or-false answer flips only once.

A non-monotonic `feasible()` does not crash. It returns a wrong answer quietly. That is why you
check monotonicity before you write any code.

---

## Choosing `low` and `high`

**`low` is the smallest value that makes sense.**

- LC 875 and LC 1283: `1`. A speed or divisor of zero is undefined.
- LC 1011 and LC 410: the largest element. One item can never be split across two groups.
- LC 1482: the smallest bloom day. Nothing exists before it.

**`high` must be a value you can prove works.** Otherwise the loop returns `high` and you hand back
a value that fails.

**Why `high` is the max element for LC 875.** At `speed = max(piles)`, every pile takes exactly one
hour. Total hours equal the number of piles. The constraints promise `h >= piles.length`, so this
speed always works. Any faster speed gives the same one hour per pile. The cost curve is flat above
the max, so searching higher is wasted.

**Why `high` is the total sum for LC 410.** Here the cost curve does not flatten at the max element.
With one part allowed, that single part must hold the whole array. So the true answer can be the
full sum. Setting `high = max(nums)` would put the answer outside the search range.

The rule in one line:

- `high = max element` when each item is handled on its own — one pile per hour, one number per
  division. This covers LC 875 and LC 1283.
- `high = total sum` when a group can hold every item. This covers LC 410 and LC 1011.
- `low` and `high` are the min and max of the array when the answer is a value from the array. This
  covers LC 1482.

LC 1482 is the exception where `high` is **not** provably feasible. That is why it needs a separate
impossible-case guard before the search starts.

---

## The ceiling-division idiom `(a + b - 1) / b`

Integer division rounds down. You need rounding up constantly today.

```cpp
long long ceilDivide(long long total, long long perUnit) {
    return (total + perUnit - 1) / perUnit;     // same as rounding total / perUnit up
}
```

Why it works: adding `perUnit - 1` pushes any leftover remainder past the next multiple. An exact
multiple stays where it is, because `total + perUnit - 1` is still below `total + perUnit`.

Never write `ceil((double)a / b)`. A `double` holds 53 bits, so a value near `1e9` can round before
`ceil` sees it. That produces a silent wrong answer at real constraint sizes.

## Where overflow bites

The running total is the risk, not the search.

- LC 875: 10^4 piles of up to 10^9 each. At speed 1 the total is 10^13, which overflows `int`.
- LC 1283: 5 * 10^4 values of up to 10^6. At divisor 1 the total is 5 * 10^10.
- LC 1482: the guard multiplies two values up to 10^6, giving 10^12. Cast one side first.
- LC 410: the sum reaches 10^9, which fits `int` but sits one constraint bump from trouble.

Two habits remove all of it.

```cpp
long long runningTotal = 0;                      // 1. always 64-bit
for (int value : values) {
    runningTotal += costOf(value);
    if (runningTotal > budget) return false;      // 2. exit early
}
return true;
```

The early exit also caps `runningTotal`, so it doubles as overflow insurance.

---

## Q1. Slowest machine speed that clears the backlog in time · LC 875 — Koko Eating Bananas

**The problem (as an interviewer would say it)**
A warehouse has several bins of parcels waiting to be scanned. One scanner works through bins one
at a time. In each hour it scans up to `speed` parcels from one bin. It then stops for that hour,
even if the bin empties early. The shift is a fixed number of hours long. Find the slowest speed
that still clears every bin inside the shift.

**Input / Output**
- Input: `piles` (array of positive ints), `hoursAvailable` (int)
- Output: the smallest speed that finishes all piles within `hoursAvailable`
- Constraints: 1 <= n <= 10000, pile size up to 10^9, `hoursAvailable` >= n

**Example**
```
Input:  piles = [3,6,7,11], hoursAvailable = 8
Output: 4
Why:    at speed 4 the piles take 1 + 2 + 2 + 3 = 8 hours, and speed 3 needs 10.
```

**How to recognise it (under 2 minutes)**
- "slowest speed such that the work fits" -> smallest `x` where a condition holds.
- Value range is 10^9 but `n` is only 10^4 -> the intended cost is `n log(range)`.
- Checking one speed is a single loop -> that loop is `feasible(x)`.
- The scanner never touches two bins in one hour -> each bin is independent.

**The idea in plain words**
Guessing the answer directly is hard. Checking a guess is easy. At speed `k`, a pile of size `p`
takes `p / k` hours rounded up. Add those up and compare with the shift length. A faster speed never
raises any pile's hour count. So the check flips from false to true exactly once. Binary search on
the speed finds that flip point.

*Key insight:* each pile is handled alone, so the total is a plain sum of rounded-up divisions. There
is no packing decision to make.

**Approach step by step**
1. Set `low = 1`, because speed zero is meaningless.
2. Set `high = max(piles)`, which always works and cannot be improved on.
3. Take `mid` as the lower middle of the range.
4. Run `canFinishInTime(piles, mid, hoursAvailable)`.
5. If it works, set `high = mid`. Otherwise set `low = mid + 1`.
6. Return `low` when the range collapses.

**Complexity**
- Time: O(n log(max pile)) because each check is one pass and there are about 30 checks.
- Space: O(1) because only counters are kept.

**Edge cases to say out loud**
- `hoursAvailable` equals the pile count -> the answer is exactly `max(piles)`.
- One pile only -> the answer is that pile divided by the hours, rounded up.
- All piles equal -> the answer is one pile divided by the hours per pile, rounded up.
- Pile of 10^9 with many hours -> the answer is 1, and the hour total reaches 10^13.
- The hour total needs `long long`, since `int` overflows on the very first check.
- Speed 0 never enters the range, so division is always safe.

**C++ solution**
```cpp
class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int hoursAvailable) {
        int low  = 1;                                          // speed 0 is meaningless
        int high = *max_element(piles.begin(), piles.end());   // always works: one hour per pile

        while (low < high) {
            int mid = low + (high - low) / 2;
            if (canFinishInTime(piles, mid, hoursAvailable)) {
                high = mid;                                    // mid works, keep it
            } else {
                low = mid + 1;                                 // mid is too slow
            }
        }
        return low;
    }

private:
    long long ceilDivide(long long total, long long perUnit) {
        return (total + perUnit - 1) / perUnit;
    }

    // The feasible() helper: hours needed at this speed, compared with the shift.
    bool canFinishInTime(const vector<int>& piles, int speed, int hoursAvailable) {
        long long hoursNeeded = 0;                    // reaches 1e13, so 64-bit
        for (int pileSize : piles) {
            hoursNeeded += ceilDivide(pileSize, speed);
            if (hoursNeeded > hoursAvailable) return false;    // early exit
        }
        return true;
    }
};
```

**State-wise dry run**
Input: `piles = [3,6,7,11]`, `hoursAvailable = 8`. Start range `[1, 11]`.

| low | high | mid | hours needed | feasible? | new range | What happened |
|---|---|---|---|---|---|---|
| 1 | 11 | 6 | 1+1+2+2 = 6 | yes | [1, 6] | 6 hours fits in 8, so speed 6 works |
| 1 | 6 | 3 | 1+2+3+4 = 10 | no | [4, 6] | 10 hours is over budget, so go faster |
| 4 | 6 | 5 | 1+2+2+3 = 8 | yes | [4, 5] | exactly 8 hours still counts as working |
| 4 | 5 | 4 | 1+2+2+3 = 8 | yes | [4, 4] | speed 4 also fits, so keep the smaller one |
| 4 | 4 | — | — | — | — | range is one value, loop ends |

Answer: **4**. Speeds 4 and 5 both work, and `high = mid` is what preserves the smaller one.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1283 — Find the Smallest Divisor Given a Threshold**: this code with the nouns renamed. It
  is solved in full as Q5 below.
- **LC 2187 — Minimum Time to Complete Trips**: the axis becomes time and the test flips to "at
  least". Use `totalTrips <= sum of (time / busTime)` with plain rounding down. Set
  `high = (long long)min(busTime) * totalTrips`, which reaches 10^14, so `low`, `high` and `mid`
  must all be `long long`.

---

### 45-min SIM — do this one as a full timed interview

Run LC 1011 under a strict 45-minute timer, speaking the whole time.

1. Clarify the question, then restate it.
2. Write your own small example and its answer.
3. State the approach and both complexities before typing.
4. Code it.
5. Dry run on the given example.
6. Sweep edge cases against `03-EDGE-CASE-MASTER.md`.

Two things carry the most weight here: justifying `low = max` and `high = sum`, and explaining why
the greedy packing inside `feasible` is optimal.

## Q2. Smallest truck that ships every order on schedule · LC 1011 — Capacity To Ship Packages Within D Days

**The problem (as an interviewer would say it)**
A depot has packages on a belt in a fixed order. One truck leaves once per day. Each morning it
loads packages from the front of the belt until the next one would exceed its weight limit. Orders
cannot be reordered or split. Given a deadline in days, find the smallest weight limit that ships
every package in time.

**Input / Output**
- Input: `weights` (array of positive ints, in belt order), `daysAvailable` (int)
- Output: the smallest truck capacity that ships everything within `daysAvailable`
- Constraints: 1 <= n <= 50000, each weight up to 500, 1 <= `daysAvailable` <= n

**Example**
```
Input:  weights = [1,2,3,4,5,6,7,8,9,10], daysAvailable = 5
Output: 15
Why:    capacity 15 splits into 5 loads, and capacity 14 needs 6 loads.
```

**How to recognise it (under 2 minutes)**
- "smallest capacity such that the work fits" -> smallest `x` where a condition holds.
- Packages stay in order and cannot be split -> the check is a greedy left-to-right pass.
- "split an array into at most K contiguous groups, minimise the largest group sum" -> same problem.
- One package can never be split -> `low` is the largest single weight.

**The idea in plain words**
Guess a capacity. Walk the belt and keep loading today's truck while the next package still fits.
When it does not fit, start a new day and put that package on the new truck. Count the days used.
A bigger capacity never forces an earlier cut, so the day count never rises when capacity rises.
That makes the check monotonic, so binary search applies.

*Key insight:* loading as much as possible today is optimal. Holding a package back can only make a
later day heavier or add a day. It never helps.

**Approach step by step**
1. Set `low = max(weights)`, since one package must fit on one truck.
2. Set `high = sum(weights)`, which is the one-day case and always works.
3. Take `mid` as the lower middle of the range.
4. Count the days a truck of capacity `mid` needs.
5. If that count is at most `daysAvailable`, set `high = mid`. Otherwise set `low = mid + 1`.
6. Return `low`.

**Complexity**
- Time: O(n log(sum)) because each check is one pass over the belt.
- Space: O(1) because only counters are kept.

**Edge cases to say out loud**
- `daysAvailable == 1` -> the answer is the total sum.
- `daysAvailable >= n` -> the answer is the largest single weight.
- One package only -> the answer is that weight.
- All weights equal -> the answer is a whole number of packages per day.
- A load that fills to exactly the capacity is legal, so the test is "fits if total <= capacity".
- After opening a new day, that day starts with the current package, never with zero.

**C++ solution**
```cpp
class Solution {
public:
    int shipWithinDays(vector<int>& weights, int daysAvailable) {
        long long low  = *max_element(weights.begin(), weights.end());    // a package is atomic
        long long high = accumulate(weights.begin(), weights.end(), 0LL); // one day always works

        while (low < high) {
            long long mid = low + (high - low) / 2;
            if (daysNeeded(weights, mid) <= daysAvailable) {
                high = mid;                                  // capacity mid is enough
            } else {
                low = mid + 1;                               // capacity mid is too small
            }
        }
        return static_cast<int>(low);
    }

private:
    // The feasible() helper: fill today as far as possible, then roll to the next day.
    int daysNeeded(const vector<int>& weights, long long capacity) {
        int daysUsed = 1;              // day one is open before anything is loaded
        long long loadToday = 0;

        for (int weight : weights) {
            bool fitsToday = loadToday + weight <= capacity;   // filling exactly is legal
            if (fitsToday) {
                loadToday += weight;
            } else {
                ++daysUsed;
                loadToday = weight;    // the package moves to the new day, not nowhere
            }
        }
        return daysUsed;
    }
};
```

Because `low` is the largest weight, every candidate capacity holds at least one package. So a fresh
day always makes progress and the day count can never run away.

**State-wise dry run**
Input: `weights = [1,2,3,4,5,6,7,8,9,10]`, `daysAvailable = 5`. Start range `[10, 55]`.

| low | high | mid | greedy loads | days needed | feasible? | new range | What happened |
|---|---|---|---|---|---|---|---|
| 10 | 55 | 32 | 1..7 then 8,9,10 | 2 | yes | [10, 32] | far under the deadline, shrink capacity |
| 10 | 32 | 21 | 1..6 then 7,8 then 9,10 | 3 | yes | [10, 21] | still under, shrink again |
| 10 | 21 | 15 | 1..5 then 6,7 then 8 then 9 then 10 | 5 | yes | [10, 15] | exactly on the deadline, still works |
| 10 | 15 | 12 | 1..4 then 5,6 then 7 then 8 then 9 then 10 | 6 | no | [13, 15] | one day too many, go bigger |
| 13 | 15 | 14 | 1..4 then 5,6 then 7 then 8 then 9 then 10 | 6 | no | [15, 15] | still 6 days, go bigger |
| 15 | 15 | — | — | — | — | — | range is one value, loop ends |

Answer: **15**. Row three is the true answer, and the last two rows prove nothing smaller works.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2226 — Maximum Candies Allocated to k Children**: this is Form B, the largest value that
  works. The test is `k <= sum of (pileSize / candiesEach)`. Use the upper middle with `low = mid`,
  and return 0 when even one candy each is impossible.
- **LC 1760 — Minimum Limit of Balls in a Bag**: the cost is operations, not groups. Splitting a bag
  of `b` balls down to size `m` costs `(b - 1) / m` operations. The test is
  `sum of (nums[i] - 1) / m <= maxOperations`, with `low = 1` and `high = max(nums)`.

---

## Q3. Fairest way to split a queue among cashiers · LC 410 — Split Array Largest Sum

**The problem (as an interviewer would say it)**
Customers stand in a queue, each with a known service time. You open a fixed number of cashiers.
Each cashier takes one unbroken block of the queue, in order, and blocks cannot overlap. The wait
for everyone is set by the busiest cashier. Split the queue so the busiest cashier's total is as
small as possible, and return that total.

**Input / Output**
- Input: `nums` (array of non-negative ints), `maxParts` (int, the number of cashiers)
- Output: the smallest possible value of the largest block sum
- Constraints: 1 <= n <= 1000, values up to 10^6, 1 <= `maxParts` <= min(50, n)

**Example**
```
Input:  nums = [7,2,5,10,8], maxParts = 2
Output: 18
Why:    [7,2,5] and [10,8] give sums 14 and 18, and no split does better than 18.
```

**How to recognise it (under 2 minutes)**
- "minimise the largest group sum" -> binary search on that largest sum.
- Blocks are contiguous and in order -> the check is the same greedy pass as LC 1011.
- The nouns changed but nothing else did: days became cashiers, capacity became block sum.
- A DP solution exists at O(n^2 * k) -> name it, then choose the faster search.

**The idea in plain words**
Guess a cap on any block's sum. Walk the queue and keep extending the current block while it stays
under the cap. Start a new block when it would go over. That greedy pass uses the fewest blocks
possible for that cap. If it needs no more blocks than you have cashiers, the cap works. A larger
cap never needs more blocks, so the check is monotonic.

*Key insight:* `maxParts` is an upper limit, not a target. Using fewer blocks is fine, because you
can always split a block further without raising the maximum. So the test is `parts <= maxParts`,
never `parts == maxParts`.

**Approach step by step**
1. Set `low = max(nums)`, since one element cannot be split.
2. Set `high = sum(nums)`, which is the one-block case.
3. Take `mid` as the lower middle of the range.
4. Count the blocks a cap of `mid` needs.
5. If that count is at most `maxParts`, set `high = mid`. Otherwise set `low = mid + 1`.
6. Return `low`.

**Complexity**
- Time: O(n log(sum)) because each check is one pass over the queue.
- Space: O(1) because only counters are kept.

**Edge cases to say out loud**
- `maxParts == 1` -> the answer is the total sum.
- `maxParts == n` -> the answer is the largest element.
- `maxParts > n` is ruled out by the constraints, so no guard is needed.
- Zeros in the array -> a block may add nothing, and the greedy pass still works.
- All values zero -> `low` and `high` are both 0, the loop never runs, and 0 is returned.
- The sum reaches 10^9, so use a 64-bit accumulator.

**C++ solution**
```cpp
class Solution {
public:
    int splitArray(vector<int>& nums, int maxParts) {
        long long low  = *max_element(nums.begin(), nums.end());    // an element cannot be split
        long long high = accumulate(nums.begin(), nums.end(), 0LL); // one part holds everything

        while (low < high) {
            long long mid = low + (high - low) / 2;
            if (partsNeeded(nums, mid) <= maxParts) {      // "<=", never "=="
                high = mid;
            } else {
                low = mid + 1;
            }
        }
        return static_cast<int>(low);
    }

private:
    // The feasible() helper: fewest contiguous parts whose sums all stay within the cap.
    int partsNeeded(const vector<int>& nums, long long cap) {
        int parts = 1;
        long long currentSum = 0;

        for (int value : nums) {
            bool fitsInCurrentPart = currentSum + value <= cap;
            if (fitsInCurrentPart) {
                currentSum += value;
            } else {
                ++parts;
                currentSum = value;      // the element opens the new part
            }
        }
        return parts;
    }
};
```

**State-wise dry run**
Input: `nums = [7,2,5,10,8]`, `maxParts = 2`. Start range `[10, 32]`.

| low | high | mid | greedy split | parts needed | feasible? | new range | What happened |
|---|---|---|---|---|---|---|---|
| 10 | 32 | 21 | 7,2,5 then 10,8 | 2 | yes | [10, 21] | two parts is within budget, shrink the cap |
| 10 | 21 | 15 | 7,2,5 then 10 then 8 | 3 | no | [16, 21] | cap too tight, three parts needed |
| 16 | 21 | 18 | 7,2,5 then 10,8 | 2 | yes | [16, 18] | 10+8 is exactly 18, which fits |
| 16 | 18 | 17 | 7,2,5 then 10 then 8 | 3 | no | [18, 18] | 10+8 = 18 exceeds 17, so a third part opens |
| 18 | 18 | — | — | — | — | — | range is one value, loop ends |

Answer: **18**. Rows three and four turn on one comparison: 18 fits a cap of 18 but not a cap of 17.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1482 — Minimum Number of Days to Make m Bouquets**: same skeleton, but the axis is a value
  taken from the input rather than a sum. It is solved in full as Q4 below.
- **LC 3296 — Minimum Number of Seconds to Make Mountain Height Zero**: the test becomes
  `mountainHeight <= sum of maxReduction(worker, seconds)`. A worker removing `x` units costs
  `workerTime * x * (x + 1) / 2`. So `maxReduction` needs a small inner search or a quadratic root.
  `high` reaches about 5 * 10^15, so use `long long` everywhere and check the product itself.

---

## Q4. Earliest day the florist can fill the order · LC 1482 — Minimum Number of Days to Make m Bouquets

**The problem (as an interviewer would say it)**
Flowers sit in one long row in a field. Each flower opens on its own known day and then stays open.
A bouquet needs a run of `k` flowers that are open and side by side in the row. Flowers used in one
bouquet cannot be reused. Find the earliest day you can cut `m` bouquets, or report that it is
impossible.

**Input / Output**
- Input: `bloomDay` (array of positive ints), `bouquetsWanted` (int), `flowersPerBouquet` (int)
- Output: the earliest day with enough bouquets, or -1 if it never happens
- Constraints: 1 <= n <= 100000, bloom days up to 10^9, `bouquetsWanted` and `flowersPerBouquet` up to 10^6

**Example**
```
Input:  bloomDay = [1,10,3,10,2], bouquetsWanted = 3, flowersPerBouquet = 1
Output: 3
Why:    by day 3 the flowers at days 1, 3 and 2 are open, which is three bouquets of one.
```

**How to recognise it (under 2 minutes)**
- "earliest day such that enough exists" -> smallest `x` where a condition holds.
- The array holds day values, so the answer is one of those values.
- Nothing is split or packed here, things are unlocked -> open flowers only ever increase.
- "flowers side by side" -> the check counts runs, not totals.

**The idea in plain words**
Guess a day. Scan the row once and track the current run of open flowers. Every time the run
reaches `k`, bank a bouquet and reset the run to zero, because those flowers are now used. A closed
flower also resets the run. A later day opens more flowers and never closes any, so every bouquet
that formed earlier still forms. The count only grows, so the check is monotonic.

*Key insight:* `high` is not provably feasible here. If `m * k` exceeds the number of flowers, no
day ever works. Check that first and return -1, or the search will hand back a day that fails.

**Approach step by step**
1. Return -1 if `bouquetsWanted * flowersPerBouquet` exceeds the flower count.
2. Set `low = min(bloomDay)` and `high = max(bloomDay)`.
3. Take `mid` as the lower middle of the range.
4. Count bouquets available by day `mid` with one scan.
5. If that count reaches `bouquetsWanted`, set `high = mid`. Otherwise set `low = mid + 1`.
6. Return `low`.

**Complexity**
- Time: O(n log(max bloom day)) because each check is one scan.
- Space: O(1) because only counters are kept.

**Edge cases to say out loud**
- `m * k` larger than the flower count -> return -1, computed with a 64-bit cast.
- `k == 1` -> adjacency stops mattering, any open flowers count.
- `k == n` and `m == 1` -> the answer is the largest bloom day.
- After banking a bouquet the run resets to 0, not to `k - 1`, since flowers are used up.
- A closed flower breaks the run and resets it to 0.
- Repeated bloom days are fine and need no special handling.

**C++ solution**
```cpp
class Solution {
public:
    int minDays(vector<int>& bloomDay, int bouquetsWanted, int flowersPerBouquet) {
        // Must come before the search: high is not provably feasible in this problem.
        long long flowersRequired =
            static_cast<long long>(bouquetsWanted) * flowersPerBouquet;
        if (flowersRequired > static_cast<long long>(bloomDay.size())) return -1;

        int low  = *min_element(bloomDay.begin(), bloomDay.end());   // nothing opens earlier
        int high = *max_element(bloomDay.begin(), bloomDay.end());   // everything is open

        while (low < high) {
            int mid = low + (high - low) / 2;
            if (canPickEnoughBouquets(bloomDay, mid, bouquetsWanted, flowersPerBouquet)) {
                high = mid;
            } else {
                low = mid + 1;
            }
        }
        return low;
    }

private:
    // The feasible() helper: count runs of open, side-by-side flowers on this day.
    bool canPickEnoughBouquets(const vector<int>& bloomDay, int day,
                               int bouquetsWanted, int flowersPerBouquet) {
        int bouquetsMade = 0;
        int openInARow = 0;

        for (int openDay : bloomDay) {
            bool isOpen = openDay <= day;
            if (!isOpen) {
                openInARow = 0;                  // a closed flower breaks the run
                continue;
            }
            ++openInARow;
            if (openInARow == flowersPerBouquet) {
                ++bouquetsMade;
                openInARow = 0;                  // these flowers are now used up
                if (bouquetsMade >= bouquetsWanted) return true;
            }
        }
        return false;
    }
};
```

**State-wise dry run**
Input: `bloomDay = [1,10,3,10,2]`, `bouquetsWanted = 3`, `flowersPerBouquet = 1`.
Guard: 3 flowers needed, 5 exist, so continue. Start range `[1, 10]`.

| low | high | mid | open flowers on that day | bouquets | feasible? | new range | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 10 | 5 | open, shut, open, shut, open | 3 | yes | [1, 5] | three bouquets by day 5, try earlier |
| 1 | 5 | 3 | open, shut, open, shut, open | 3 | yes | [1, 3] | day 3 still gives three, try earlier |
| 1 | 3 | 2 | open, shut, shut, shut, open | 2 | no | [3, 3] | only two by day 2, so move later |
| 3 | 3 | — | — | — | — | — | range is one value, loop ends |

Answer: **3**. Day 2 falls one bouquet short, and day 3 is the first that reaches three.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1095 — Find in Mountain Array**: the odd one out of this family. The test is a slope
  comparison, `get(mid) < get(mid + 1)`, not a simulated feasibility check. Find the peak with that
  slope search, then run one ascending and one descending ordered search. Cache `get` results to
  stay inside the call budget. The lesson: binary search needs a monotonic test, and that test does
  not have to be a simulation.

---

## Q5. Smallest crate size that keeps the shipment count low · LC 1283 — Find the Smallest Divisor Given a Threshold

**The problem (as an interviewer would say it)**
A depot has several bulk orders, each with a known number of units. You must choose one crate size
for the whole depot. Every order is packed into its own crates, and a part-full crate still counts
as a crate. Head office caps the total number of crates. Find the smallest crate size that stays
inside that cap.

**Input / Output**
- Input: `nums` (array of positive ints), `threshold` (int)
- Output: the smallest divisor whose sum of rounded-up quotients stays within `threshold`
- Constraints: 1 <= n <= 50000, values up to 10^6, n <= `threshold` <= 10^6

**Example**
```
Input:  nums = [1,2,5,9], threshold = 6
Output: 5
Why:    divisor 5 gives 1 + 1 + 1 + 2 = 5 crates, and divisor 4 gives 7.
```

**How to recognise it (under 2 minutes)**
- "smallest divisor such that a total stays under a cap" -> smallest `x` where a condition holds.
- Each order is divided on its own -> a plain sum of rounded-up divisions.
- This is LC 875 with speed renamed to divisor and hours renamed to threshold.
- `threshold >= n` is guaranteed, which is what makes `high = max(nums)` work.

**The idea in plain words**
Guess a crate size. For each order, divide and round up to get its crate count. Add them up and
compare with the cap. A larger crate size never raises any order's count, so the total only falls.
That makes the check monotonic, and binary search finds the smallest size that stays inside the cap.

**Approach step by step**
1. Set `low = 1`, because a divisor of zero is undefined.
2. Set `high = max(nums)`, where every order needs exactly one crate.
3. Take `mid` as the lower middle of the range.
4. Sum the rounded-up quotients at divisor `mid`.
5. If the sum is within `threshold`, set `high = mid`. Otherwise set `low = mid + 1`.
6. Return `low`.

**Complexity**
- Time: O(n log(max value)) because each check is one pass.
- Space: O(1) because only counters are kept.

**Edge cases to say out loud**
- `threshold == n` -> the answer is the largest value.
- Divisor 0 never enters the range, so division is always safe.
- One element only -> the answer is that value divided by the threshold, rounded up.
- At divisor 1 the sum reaches 5 * 10^10, so use `long long` plus an early exit.
- Round up with `(value + divisor - 1) / divisor`, never with floating point.
- Repeated values need no special handling.

**C++ solution**
```cpp
class Solution {
public:
    int smallestDivisor(vector<int>& nums, int threshold) {
        int low  = 1;                                        // divisor 0 is undefined
        int high = *max_element(nums.begin(), nums.end());   // every term becomes 1

        while (low < high) {
            int mid = low + (high - low) / 2;
            if (canStayUnderThreshold(nums, mid, threshold)) {
                high = mid;
            } else {
                low = mid + 1;
            }
        }
        return low;
    }

private:
    long long ceilDivide(long long total, long long perUnit) {
        return (total + perUnit - 1) / perUnit;
    }

    // The feasible() helper: total crates at this crate size, compared with the cap.
    bool canStayUnderThreshold(const vector<int>& nums, int divisor, int threshold) {
        long long cratesNeeded = 0;                   // reaches 5e10, so 64-bit
        for (int value : nums) {
            cratesNeeded += ceilDivide(value, divisor);
            if (cratesNeeded > threshold) return false;    // early exit
        }
        return true;
    }
};
```

**State-wise dry run**
Input: `nums = [1,2,5,9]`, `threshold = 6`. Start range `[1, 9]`.

| low | high | mid | crates needed | feasible? | new range | What happened |
|---|---|---|---|---|---|---|
| 1 | 9 | 5 | 1+1+1+2 = 5 | yes | [1, 5] | 5 crates is under the cap of 6 |
| 1 | 5 | 3 | 1+1+2+3 = 7 | no | [4, 5] | 7 crates is over the cap, go bigger |
| 4 | 5 | 4 | 1+1+2+3 = 7 | no | [5, 5] | still 7 crates, go bigger |
| 5 | 5 | — | — | — | — | range is one value, loop ends |

Answer: **5**. Crate size 4 needs seven crates, and 5 is the first size that fits in six.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2187 — Minimum Time to Complete Trips**: the same rounding family with the test flipped to
  "at least" and the axis set to time. Here `high = (long long)min(time) * totalTrips` reaches
  10^14. The change to remember: the overflow moves out of the accumulator and into `low`, `high`
  and `mid`, so those must be `long long` too.

---

## 60-second recap

**Trigger.** The question says "smallest" or "largest" value such that a condition holds. The value
range is huge, `n` is small, and testing one value is easy.

**The three decisions.** Name the axis. Prove the test is monotonic in one sentence. Pick `low`, and
a `high` you can prove works.

**Form A, smallest value that works**

```cpp
while (low < high) {
    int mid = low + (high - low) / 2;      // rounds down
    if (feasible(mid)) high = mid;          // keep mid
    else               low  = mid + 1;
}
return low;
```

**Form B, largest value that works.** Round up with `(high - low + 1) / 2`, then `low = mid` or
`high = mid - 1`. The side that keeps `mid` decides how `mid` rounds.

**Bounds**

| Situation | Bound | Problems |
|---|---|---|
| each item handled on its own | `high = max element` | LC 875, LC 1283 |
| one group can hold every item | `high = total sum` | LC 410, LC 1011 |
| an item cannot be split | `low = max element` | LC 410, LC 1011 |
| the answer is a value from the array | `low`, `high` = min, max | LC 1482 |
| `high` not provably feasible | guard for -1 before searching | LC 1482 |

**Idioms**

- Round up: `(a + b - 1) / b`. Never `ceil()` on doubles.
- Operations to shrink a bag: `(b - 1) / m`, used by LC 1760.
- 64-bit accumulator plus `if (total > budget) return false;` prunes and caps overflow at once.
- Cast before multiplying: `(long long)m * k`.

**Top bugs**

- `high = mid - 1` loses the answer.
- Using `>=` instead of `>` in the packing test rejects a group that fills exactly.
- Starting a new group with 0 instead of the current item.
- Testing `parts == maxParts` instead of `parts <= maxParts` in LC 410.
- An `int` accumulator, which overflows on the first check in LC 875.
- A non-monotonic test, which returns a wrong answer with no crash.

**The five in one line each**

| Problem | The test |
|---|---|
| LC 875 | sum of rounded-up hours stays within the shift |
| LC 1011 | greedy packing uses at most `daysAvailable` days |
| LC 410 | greedy packing uses at most `maxParts` parts |
| LC 1482 | runs of open flowers give at least `m` bouquets |
| LC 1283 | sum of rounded-up crates stays within the cap |

**Warm-up for tomorrow:** rewrite the LC 410 check from memory, with both bound proofs and the
reason greedy is optimal.
