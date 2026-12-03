# Day 3 (Fri, Aug 14) — Prefix Sums and Hash State

**Problems today:** LC 560 (timed sim), LC 523, LC 525, LC 304, LC 1109
**Older notes you can reuse:** `concepts/prefix-sum/`, `concepts/hash-design-master-framework/03-prefix-state-toolkit.md`
**Before you say "done" on any problem:** run the checklist in `03-EDGE-CASE-MASTER.md`.
**Warm-up (10 min):** rewrite LC 992 from memory using `exactly(K) = atMost(K) - atMost(K-1)`.

---

## The one idea behind all five problems

A sliding window needs one thing to be true. Growing the window must move the metric in one
direction, so shrinking can undo it. Two things break that. Negative numbers, because adding
an item can lower the sum. And conditions like "exactly k", "divisible by k" or "balanced",
because those are not monotonic at all.

When the window dies, use this identity instead:

```
sum of nums[i..j] = runningSum[j] - runningSum[i-1]
```

So "find a subarray with property P" becomes a lookup question. For each right end `j`, how
many earlier prefixes make P true? A hash map answers that in O(1).

**Only one thing changes between problems: what the map stores.**

| You want | Map stores | Seed | Problems |
|---|---|---|---|
| **Count** of subarrays | prefix -> how many times seen | `{0: 1}` | 560, 930, 974 |
| **Longest** subarray | prefix -> **earliest** index | `{0: -1}` | 525, 1124, 523 |
| **Shortest** subarray | prefix -> **latest** index | `{0: -1}` | 1590 |

Learn that table. It is most of today.

**Two rules that apply to every problem below.**
1. Query the map, then insert the current prefix. Never the other way round.
2. Seed the empty prefix. Without it, every answer starting at index 0 disappears.

Two problems today are the pattern inverted. LC 304 precomputes a 2D prefix so each rectangle
query is O(1). LC 1109 uses a difference array, which is a prefix sum run backwards.

---

### 45-min SIM — do this one as a full timed interview

> Set a 45-minute timer and do not pause it. No notes and no autocomplete. Clarify the
> question, give an example, then state the approach and the complexity **before** you write
> code. Dry run your own code by hand before you compile. Talk out loud the whole time.

## Q1. Count the billing windows that hit an exact total · LC 560 — Subarray Sum Equals K

**The problem (as an interviewer would say it)**
A ledger records one signed amount per day. Credits are positive and refunds are negative. An
auditor wants to know how many stretches of back-to-back days add up to exactly a given
figure. Count those stretches. Two stretches are different if they start or end on different
days, even if the amounts look identical.

**Input / Output**
- Input: `nums` (array of signed ints), `k` (int target)
- Output: the number of contiguous subarrays whose sum is exactly `k`
- Constraints: 1 <= n <= 20000, values -1000..1000, k in -10^7..10^7

**Example**
```
Input:  nums = [1,2,-1,1,2], k = 3
Output: 3
Why:    [1,2] at the front, [1,2,-1,1], and [1,2] at the back.
```

**How to recognise it (under 2 minutes)**
- "how many stretches" -> you return a count, so the map value is a count.
- "back-to-back days" -> contiguous subarray.
- "exactly" -> not a range, so no binary search and no two pointers.
- Values can be negative -> a sliding window is invalid, because adding a day can shrink the sum.
- Count plus exact target plus negatives is always this template.

**The idea in plain words**
Walk left to right keeping `runningSum`, the total of everything seen so far. A stretch ending
at the current day sums to `k` when some earlier prefix equals `runningSum - k`. So keep a map
from prefix value to how many times that value has appeared. At each day, look up
`runningSum - k` and add its count to the answer.

*Key insight:* you are not searching for a subarray. You are asking how many earlier prefixes
complete one. That is why the map holds a count and not an index.

**Why the map is seeded with `{0: 1}`**
The seed stands for the empty prefix, the total before any day is read. It is what lets a
stretch start at index 0. Take `nums = [3]` and `k = 3`. After one day `runningSum` is 3, so
you look up `3 - 3 = 0`. Without the seed the map has no 0, you find nothing, and you return 0
instead of 1. Every correct answer that begins at the first element vanishes.

**Why you query before you insert**
Insert first, and the current prefix can match itself. That counts an empty stretch of length
zero. It shows up whenever `k` is 0, and it inflates the answer on inputs like `[1,-1]`.

**Approach step by step**
1. Set `countOfPrefix = {0: 1}`, `runningSum = 0`, `answer = 0`.
2. For each value, add it to `runningSum`.
3. Look up `runningSum - k` in the map and add its count to `answer`.
4. Increment `countOfPrefix[runningSum]`.
5. Return `answer`.

**Complexity**
- Time: O(n) because each value is visited once and each map operation is O(1) on average.
- Space: O(n) because every prefix can be distinct.

**Edge cases to say out loud**
- `k = 0` -> real answers exist, as in `[1,-1]`. Query-before-insert is what keeps empty
  stretches out.
- All zeros with `k = 0`, like `[0,0,0]` -> answer 6, which is every one of the `n(n+1)/2`
  subarrays. Good stress test.
- One element equal to `k` -> 1. One element not equal to `k` -> 0.
- Negatives make the same prefix value recur, which is exactly why the value is a count.
- Overflow: the given limits fit in `int`, but use `long long` anyway. The tree version, LC 437,
  genuinely overflows.
- The question asks for a count, not the subarrays. Do not build a list.

**C++ solution**
```cpp
class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        // countOfPrefix[p] = how many prefixes seen so far have sum p.
        unordered_map<long long, int> countOfPrefix;
        countOfPrefix[0] = 1;              // empty prefix, so a subarray may start at index 0

        long long runningSum = 0;
        int answer = 0;

        for (int value : nums) {
            runningSum += value;

            // Every earlier prefix equal to (runningSum - k) closes a subarray summing to k.
            long long needed = runningSum - k;
            auto found = countOfPrefix.find(needed);
            if (found != countOfPrefix.end()) {
                answer += found->second;
            }

            // Insert after querying, so this index is never both ends of one subarray.
            ++countOfPrefix[runningSum];
        }

        return answer;
    }
};
```

**State-wise dry run**
Input: `nums = [1,2,-1,1,2]`, `k = 3`

| Step | value | runningSum | needed (sum - k) | found count | answer | countOfPrefix after step | What happened |
|---|---|---|---|---|---|---|---|
| 0 | - | 0 | - | - | 0 | `{0:1}` | Seeded with the empty prefix |
| 1 | 1 | 1 | -2 | 0 | 0 | `{0:1, 1:1}` | No prefix of -2, nothing closes here |
| 2 | 2 | 3 | 0 | 1 | **1** | `{0:1, 1:1, 3:1}` | The seed matched, so `[1,2]` counts |
| 3 | -1 | 2 | -1 | 0 | 1 | `{0:1, 1:1, 3:1, 2:1}` | No prefix of -1, nothing closes |
| 4 | 1 | 3 | 0 | 1 | **2** | `{0:1, 1:1, 3:2, 2:1}` | Seed matched again, so `[1,2,-1,1]` counts |
| 5 | 2 | 5 | 2 | 1 | **3** | `{0:1, 1:1, 3:2, 2:1, 5:1}` | Prefix 2 from step 3 matched, so `[1,2]` at the end counts |

Answer: **3**. Steps 2, 4 and 5 each found one earlier prefix, and prefix `3` reaching a count
of 2 is what makes later matches worth more than one.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 930 — Binary Subarrays With Sum**: identical code with 0/1 values and `goal` for `k`.
  The 0/1 limit also allows an `atMost(goal) - atMost(goal-1)` three-pointer solution in O(1)
  space. Name both, code the map.
- **LC 974 — Subarrays Divisible by K**: change the key from `runningSum` to
  `((runningSum % k) + k) % k` and keep the count map. See Q2 for the negative modulo.
- **LC 437 — Path Sum III** (Day 10): same map, but the array is a root-to-node path. Recurse,
  and decrement `countOfPrefix[runningSum]` on the way back up. Otherwise sibling branches see
  each other's prefixes.
- **LC 1524 — Number of Sub-arrays With Odd Sum**: the key becomes `runningSum & 1`, so only
  two buckets. The value stays a count.

---

## Q2. Does any multi-day stretch settle to a whole number of pallets · LC 523 — Continuous Subarray Sum

**The problem (as an interviewer would say it)**
A warehouse logs how many units arrived each day. Units ship out only in full pallets of a
fixed size. You want to know whether there is any stretch of **two or more** consecutive days
whose total is an exact multiple of the pallet size. You only need yes or no, not the days.

**Input / Output**
- Input: `nums` (array of ints), `k` (the pallet size)
- Output: `true` if some subarray of length >= 2 sums to a multiple of `k`, else `false`
- Constraints: 1 <= n <= 100000, values 0..10^9, 1 <= k <= 2^31 - 1

**Example**
```
Input:  nums = [23,2,6,4,7], k = 6
Output: true
Why:    days 2 to 4 hold [2,6,4], which sums to 12, a multiple of 6.
```

**How to recognise it (under 2 minutes)**
- "exact multiple of k" -> hash the remainder, not the sum.
- "yes or no" -> you return a boolean, so no counting.
- "two or more days" -> there is a length rule, so the map must store an index.
- "longest possible gap wins" follows from that length rule, so store the earliest index.

**The idea in plain words**
The sum of days `i..j` is a multiple of `k` when `runningSum[j] - runningSum[i-1]` divides by
`k`. That happens exactly when both prefixes leave the **same remainder** when divided by `k`.
So walk the array, compute the remainder of each prefix, and check whether that remainder was
seen before. If it was, the days between the two sightings form a valid stretch.

*Key insight:* two prefixes with the same remainder always bracket a multiple of `k`. The whole
problem reduces to "has this remainder appeared before, and far enough back".

**Why you store the earliest index for each remainder, not the latest**
The only thing standing between you and `true` is the length rule. A stretch is valid when the
gap between the two sightings is at least 2. The earliest sighting gives the largest possible
gap. Overwrite it with a later index and the gap can only shrink, so a valid answer can be
missed. Take `nums = [23,2,6,4,7]` with `k = 6`. Remainder 5 first appears at index 0. At index
3 the remainder is 5 again, so the gap is 3 and the answer is `true`. If a later sighting had
replaced index 0, that gap would be gone.

This one line is the whole difference between LC 523 and LC 560. Say it out loud.

**Why you write `((value % k) + k) % k`**
C++ truncates division toward zero, so `%` keeps the sign of the left operand. `-7 % 3` is
`-1`, not `2`. That splits one remainder class across two map keys, and equivalent prefixes
never match. Adding `k` and taking the remainder again folds every result into `0..k-1`.

```
-7 % 3          = -1        wrong bucket
(-7 % 3 + 3) % 3 = (-1 + 3) % 3 = 2   correct bucket, same class as 2, 5, 8
```

Current constraints keep `nums[i]` non-negative, so you could skip it here. Write it anyway.
LC 974 and LC 1590 need it, and interviewers ask about it.

**Approach step by step**
1. Return `false` at once if `n < 2`.
2. Set `firstIndexOfRemainder = {0: -1}` and `runningSum = 0`.
3. For each index `i`, add `nums[i]` to `runningSum`.
4. Compute `remainder = ((runningSum % k) + k) % k`.
5. If the remainder is new, record `i` and continue.
6. If it was seen at index `seen`, return `true` when `i - seen >= 2`. Never overwrite `seen`.
7. Return `false` after the scan.

**Complexity**
- Time: O(n) because one pass with O(1) map work per index.
- Space: O(min(n, k)) because there are at most `k` distinct remainders.

**Edge cases to say out loud**
- `n < 2` -> `false` immediately. `[6]` with `k = 6` must be `false`.
- `[0,0]` with `k = 1` -> `true`, since 0 is a multiple of every `k`.
- `k = 1` -> every remainder is 0, so any `n >= 2` is `true`. The code gets this for free.
- The seed `{0: -1}` places the empty prefix before index 0, so `i - (-1) = i + 1` is the
  correct length.
- Overflow: n up to 100000 and values up to 10^9 push the prefix to 10^14. `long long` is
  mandatory.
- If you generalise to `k = 0`, that means "sum exactly 0", so key on the raw prefix.

**C++ solution**
```cpp
class Solution {
public:
    bool checkSubarraySum(vector<int>& nums, int k) {
        const int n = nums.size();
        if (n < 2) return false;                     // no stretch of length >= 2 can exist

        // remainder -> EARLIEST index that produced it (earliest gives the longest gap)
        unordered_map<long long, int> firstIndexOfRemainder;
        firstIndexOfRemainder[0] = -1;               // empty prefix sits before index 0

        long long runningSum = 0;

        for (int i = 0; i < n; ++i) {
            runningSum += nums[i];

            // C++ % keeps the sign of the left side: -7 % 3 == -1. Fold it into [0, k).
            long long remainder = (k == 0) ? runningSum : ((runningSum % k) + k) % k;

            auto found = firstIndexOfRemainder.find(remainder);
            if (found == firstIndexOfRemainder.end()) {
                firstIndexOfRemainder[remainder] = i;   // record earliest only, never overwrite
            } else if (i - found->second >= 2) {
                return true;                            // days (found->second + 1 .. i) qualify
            }
        }

        return false;
    }
};
```

**State-wise dry run**
Input: `nums = [23,2,6,4,7]`, `k = 6`

| Step | i | value | runningSum | remainder | seen before at | gap (i - seen) | firstIndexOfRemainder after step | What happened |
|---|---|---|---|---|---|---|---|---|
| 0 | - | - | 0 | 0 | - | - | `{0:-1}` | Seeded, empty prefix parked at -1 |
| 1 | 0 | 23 | 23 | 5 | no | - | `{0:-1, 5:0}` | New remainder, record index 0 |
| 2 | 1 | 2 | 25 | 1 | no | - | `{0:-1, 5:0, 1:1}` | New remainder, record index 1 |
| 3 | 2 | 6 | 31 | 1 | yes, at 1 | 1 | `{0:-1, 5:0, 1:1}` | Gap is 1, too short, and index 1 is kept |
| 4 | 3 | 4 | 35 | 5 | yes, at 0 | 3 | `{0:-1, 5:0, 1:1}` | Gap is 3, so return **true** |

Answer: **true**. Step 4 matched the remainder recorded back at step 1, and the gap of 3 covers
days 1 to 3, which is `[2,6,4]` summing to 12. Step 3 is the row that shows why you keep the
earliest index. Had index 2 replaced index 1 there, nothing would change for remainder 5, but
on other inputs that overwrite is what loses the answer.

Counter-check the length guard: `nums = [6]`, `k = 6` returns `false` at the `n < 2` line, even
though 6 is a multiple of 6.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 974 — Subarrays Divisible by K**: same remainder key, but the value becomes a **count**
  and the length guard disappears. Add `countOfRemainder[r]` to the answer, then increment it,
  seeded `{0: 1}`. This is the 560-versus-523 axis made explicit.
- **LC 1590 — Make Sum Divisible by P**: you want the **shortest** removable middle stretch with
  `sum ≡ total (mod p)`, so store the **latest** index and minimise `i - seen`. Also handle
  `total % p == 0` returning 0, and you may not remove the whole array.
- **LC 1442 and 2588-style xor variants**: swap `+` and `%` for `^`. The map machinery is
  unchanged, because a xor prefix telescopes the same way.

---

## Q3. Longest stretch where wins and losses cancel out · LC 525 — Contiguous Array

**The problem (as an interviewer would say it)**
A deployment pipeline records 1 for each build that passed and 0 for each build that failed.
You want the longest stretch of consecutive builds in which the number of passes equals the
number of failures. Return the length of that stretch.

**Input / Output**
- Input: `nums`, an array of 0s and 1s
- Output: the length of the longest subarray with equal counts of 0 and 1
- Constraints: 1 <= n <= 100000, values are 0 or 1

**Example**
```
Input:  nums = [0,1,0,1,1,0]
Output: 6
Why:    the whole array has three 0s and three 1s.
```

**How to recognise it (under 2 minutes)**
- Two counters plus an equality test -> collapse them into one signed total.
- "longest" -> the map stores an index, not a count.
- "longest" also means the earliest index wins, so never overwrite an entry.
- The answer is always even, which is a free self-check while you dry run.

**The idea in plain words**
Do not keep two counters. Score each build instead: a pass is `+1` and a failure is `-1`. Now
"equal counts" becomes "the stretch scores 0". A stretch scores 0 exactly when the running
total is the same at both ends. So keep a map from running total to the earliest index where
that total appeared. Each time a total repeats, the gap between the sightings is a balanced
stretch.

**The trick of treating 0 as -1**
This is the move worth carrying forward. Any two-way balance condition becomes a single
number by scoring one side `+1` and the other `-1`. Equal counts turns into a repeated running
total, which is a plain hash lookup. The same swap handles `L` against `R`, vowels against
consonants, open brackets against close brackets, and hours above 8 against hours at or below
8. State it in that general form, because that is the transferable part.

The seed `{0: -1}` matters for the same reason as in Q2. It parks the empty prefix before
index 0, so a balanced stretch starting at the first element reports `i - (-1) = i + 1`.
Without the seed, `[0,1]` returns 0 instead of 2.

**Approach step by step**
1. Set `firstIndexOfTotal = {0: -1}`, `runningTotal = 0`, `bestLength = 0`.
2. For each index `i`, add `+1` for a 1 and `-1` for a 0.
3. If `runningTotal` is new, record `i` and continue.
4. If it was seen at index `seen`, update `bestLength` with `i - seen`.
5. Return `bestLength`.

**Complexity**
- Time: O(n) because one pass with O(1) map work per index.
- Space: O(n) because the total ranges over `-n..n`.

**Edge cases to say out loud**
- All the same value, like `[1,1,1]` -> 0, because the total never repeats.
- A single element -> 0. No stretch of length 1 can balance.
- The answer is always even. An odd result means a bug.
- Dropping the `{0: -1}` seed is the classic failure. `[0,1]` returns 0 instead of 2.
- Overwriting a seen total shortens later answers. Short inputs still pass, which hides it.
- Several indices can share a total. Only the first one matters.
- The total is bounded by `-n..n`, so a `vector<int>` of size `2n+1` with offset `n` replaces
  the hash map. Worth naming as an optimisation.

**C++ solution**
```cpp
class Solution {
public:
    int findMaxLength(vector<int>& nums) {
        // Score a 1 as +1 and a 0 as -1. Equal counts becomes "the running total repeats".
        unordered_map<int, int> firstIndexOfTotal;
        firstIndexOfTotal[0] = -1;              // empty prefix, so a balanced start scores i+1

        int runningTotal = 0;
        int bestLength = 0;

        for (int i = 0; i < (int)nums.size(); ++i) {
            runningTotal += (nums[i] == 1 ? +1 : -1);

            auto found = firstIndexOfTotal.find(runningTotal);
            if (found == firstIndexOfTotal.end()) {
                firstIndexOfTotal[runningTotal] = i;    // earliest only, so later gaps stay long
            } else {
                bestLength = max(bestLength, i - found->second);
            }
        }

        return bestLength;
    }
};
```

**State-wise dry run**
Input: `nums = [0,1,0,1,1,0]`

| Step | i | value | score | runningTotal | seen before at | gap (i - seen) | firstIndexOfTotal after step | bestLength | What happened |
|---|---|---|---|---|---|---|---|---|---|
| 0 | - | - | - | 0 | - | - | `{0:-1}` | 0 | Seeded, empty prefix parked at -1 |
| 1 | 0 | 0 | -1 | -1 | no | - | `{0:-1, -1:0}` | 0 | New total, record index 0 |
| 2 | 1 | 1 | +1 | 0 | yes, at -1 | 2 | `{0:-1, -1:0}` | **2** | Back to 0, so builds 0 to 1 balance |
| 3 | 2 | 0 | -1 | -1 | yes, at 0 | 2 | `{0:-1, -1:0}` | 2 | Gap of 2 ties, index 0 is kept |
| 4 | 3 | 1 | +1 | 0 | yes, at -1 | 4 | `{0:-1, -1:0}` | **4** | The seed pays off again, record 4 |
| 5 | 4 | 1 | +1 | 1 | no | - | `{0:-1, -1:0, 1:4}` | 4 | New total, record index 4 |
| 6 | 5 | 0 | -1 | 0 | yes, at -1 | 6 | `{0:-1, -1:0, 1:4}` | **6** | Back to 0 once more, record 6 |

Answer: **6**. The winning row is step 6, where the total returned to 0 and the gap from the
seeded index -1 covers the whole array. The map only ever gained three keys, because a repeat
is read and never rewritten.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1124 — Longest Well-Performing Interval**: same `+1 / -1` scoring, with `hours[i] > 8`
  as the `+1`. The target is `total > 0` rather than `total == 0`. Because the score moves by
  one step at a time, when `runningTotal <= 0` you look up `runningTotal - 1`, the nearest
  reachable smaller score. That argument is the whole problem.
- **LC 3713 — Longest Balanced Substring I**: "every distinct character appears the same number
  of times", with small `n`. Brute force every window using `maxFreq * distinct == windowLength`.
  The single signed score becomes a frequency vector you check directly.
- **LC 3714 — Longest Balanced Substring II**: same condition with large `n`. Hash a normalised
  count vector as the key, or fix the distinct count `d = 1..26` and run one window per `d`.
  With more than two symbols the state stops being a scalar and becomes a canonical tuple.
- **LC 3721 — Longest Balanced Subarray II**: distinct even count equals distinct odd count.
  This is where the `+1 / -1` trick **breaks**. "Distinct" is not additive, because a repeat
  contributes nothing, so prefixes no longer telescope. Fall back to a window with
  last-occurrence bookkeeping. Knowing why it fails is the point of pairing it here.
- **LC 3026 — Maximum Good Subarray Sum**: pairs the prefix map with a value-keyed map. Key on
  `nums[i] - k` and `nums[i] + k`, and store the **minimum** prefix seen. You are maximising a
  difference, not counting.

---

## Q4. Answer thousands of rectangle totals on a fixed heat map · LC 304 — Range Sum Query 2D - Immutable

**The problem (as an interviewer would say it)**
You have a fixed grid of sensor readings for a warehouse floor. The grid never changes after
setup. An analytics service will ask for the total reading inside a rectangle thousands of
times, giving the top-left and bottom-right cells each time. Every request must be fast. Build
whatever you need up front so each request is answered in constant time.

**Input / Output**
- Input: `matrix` in the constructor, then many `sumRegion(row1, col1, row2, col2)` calls
- Output: the sum of all cells in the inclusive rectangle from `(row1, col1)` to `(row2, col2)`
- Constraints: up to 200 x 200 cells, values -10^4..10^4, up to 10^4 queries

**Example**
```
Input:  matrix = [[1,2,3],[4,5,6],[7,8,9]], sumRegion(1,1,2,2)
Output: 28
Why:    the bottom-right 2x2 block is 5, 6, 8, 9.
```

**How to recognise it (under 2 minutes)**
- "grid never changes" plus "many queries" -> precompute once, answer in O(1).
- Rectangle sums on an immutable grid -> 2D prefix sum.
- If the grid were **mutable**, that is LC 308, and the answer is a 2D Fenwick tree. Say the
  contrast, because it is the standard follow-up.
- Scanning the rectangle per query is the trap. 10^4 queries times 4 x 10^4 cells is too slow.

**The idea in plain words**
Build a table where each entry holds the sum of everything above and to the left of a cell.
Call it `prefix`, and pad it with one zero row on top and one zero column on the left. So
`prefix[r][c]` is the sum of the block `matrix[0..r-1][0..c-1]`. The padding means no query
ever needs a bounds check.

With that table, any rectangle is four lookups. Take the big block from the origin down to the
bottom-right corner, then remove the parts you did not want.

**The inclusion-exclusion formula, on a labelled grid**
Here is the example grid with the query rectangle `(1,1)` to `(2,2)` marked `*`:

```
        col 0   col 1   col 2
row 0     1       2       3
row 1     4      5*      6*
row 2     7      8*      9*
```

The four regions the formula touches:

```
  A = prefix[row1][col1]        the corner block above AND left of the rectangle  -> cell 1
  B = prefix[row1][col2+1]      the whole strip above the rectangle               -> 1+2+3 = 6
  C = prefix[row2+1][col1]      the whole strip left of the rectangle             -> 1+4+7 = 12
  D = prefix[row2+1][col2+1]    everything from the origin to the bottom-right    -> 1..9  = 45
```

```
  answer = D - B - C + A
         = 45 - 6 - 12 + 1
         = 28          matches 5 + 6 + 8 + 9
```

Read it aloud as: **whole block, minus the strip above, minus the strip on the left, plus the
corner**. The corner sits inside both strips, so subtracting both removes it twice. Adding it
back once repairs that. The build step uses the same identity the other way round:

```
  prefix[r+1][c+1] = matrix[r][c] + prefix[r][c+1] + prefix[r+1][c] - prefix[r][c]
```

The two neighbours each already counted the top-left block, so subtract it once.

**Off-by-one drill.** Use `row2 + 1` and `col2 + 1` because the bottom-right bound is
inclusive. Use `row1` and `col1` unpadded, because you are cutting everything strictly before
them.

**Approach step by step**
1. Read `rows`, then read `cols` from `matrix[0]` only if `rows` is non-zero.
2. Allocate `prefix` as `(rows + 1) x (cols + 1)` filled with zeros.
3. For each cell, set `prefix[r+1][c+1]` using the build formula above.
4. For each query, return `D - B - C + A` using the four padded lookups.

**Complexity**
- Time: O(rows x cols) to build, then O(1) per query because it is four array reads.
- Space: O(rows x cols) for the padded table.

**Edge cases to say out loud**
- Empty matrix or empty first row -> guard `cols` behind the `rows` check.
- Single-cell query where `row1 == row2` and `col1 == col2` -> the formula still holds. Verify
  it by hand once.
- Full-grid query `(0,0,rows-1,cols-1)` -> reduces to `prefix[rows][cols]`, because the other
  three terms are zero. A good sanity check.
- Negative values are allowed, so the prefix table is not increasing. Nothing in the formula
  cares, but never assume it is sorted.
- Overflow: 200 x 200 x 10^4 is 4 x 10^8, which fits `int` but only just. Build in `long long`
  and cast on return.
- Up to 10^4 queries means per-query work must be O(1).

**C++ solution**
```cpp
class NumMatrix {
public:
    NumMatrix(vector<vector<int>>& matrix) {
        const int rows = matrix.size();
        const int cols = rows ? matrix[0].size() : 0;

        // prefix is padded by one zero row and one zero column.
        // prefix[r][c] = sum of matrix[0..r-1][0..c-1], so no query needs a bounds check.
        prefix.assign(rows + 1, vector<long long>(cols + 1, 0));

        for (int row = 0; row < rows; ++row) {
            for (int col = 0; col < cols; ++col) {
                // Add the block above and the block on the left, then remove the
                // top-left block that both of them already counted.
                prefix[row + 1][col + 1] = matrix[row][col]
                                         + prefix[row][col + 1]
                                         + prefix[row + 1][col]
                                         - prefix[row][col];
            }
        }
    }

    int sumRegion(int row1, int col1, int row2, int col2) {
        long long wholeBlock  = prefix[row2 + 1][col2 + 1];
        long long stripAbove  = prefix[row1][col2 + 1];
        long long stripLeft   = prefix[row2 + 1][col1];
        long long cornerBlock = prefix[row1][col1];

        // The corner sits in both strips, so it was removed twice. Add it back once.
        long long total = wholeBlock - stripAbove - stripLeft + cornerBlock;
        return static_cast<int>(total);
    }

private:
    vector<vector<long long>> prefix;   // (rows + 1) x (cols + 1)
};
```

**State-wise dry run**
Input: `matrix = [[1,2,3],[4,5,6],[7,8,9]]`, then `sumRegion(1,1,2,2)`

Build loop, one row per cell filled:

| Step | row | col | matrix[row][col] | above = prefix[row][col+1] | left = prefix[row+1][col] | corner = prefix[row][col] | prefix[row+1][col+1] | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | 1 | 0 | 0 | 0 | 1 | First cell, both neighbours are padding |
| 2 | 0 | 1 | 2 | 0 | 1 | 0 | 3 | Top row, so it is just a running total |
| 3 | 0 | 2 | 3 | 0 | 3 | 0 | 6 | Top row complete, 1+2+3 |
| 4 | 1 | 0 | 4 | 1 | 0 | 0 | 5 | Left column, 1+4 |
| 5 | 1 | 1 | 5 | 3 | 5 | 1 | 12 | First real overlap, corner 1 removed once |
| 6 | 1 | 2 | 6 | 6 | 12 | 3 | 21 | Top two rows entirely, 1+2+3+4+5+6 |
| 7 | 2 | 0 | 7 | 5 | 0 | 0 | 12 | Left column, 1+4+7 |
| 8 | 2 | 1 | 8 | 12 | 12 | 5 | 27 | 1+2+4+5+7+8 |
| 9 | 2 | 2 | 9 | 21 | 27 | 12 | 45 | Whole grid, 1 through 9 |

Query `sumRegion(1,1,2,2)`:

| Step | Term | Lookup | Value | Running result | What happened |
|---|---|---|---|---|---|
| 1 | whole block | prefix[3][3] | 45 | 45 | Everything from the origin to the corner |
| 2 | strip above | prefix[1][3] | 6 | 39 | Removed row 0, which is 1+2+3 |
| 3 | strip left | prefix[3][1] | 12 | 27 | Removed column 0, which is 1+4+7 |
| 4 | corner | prefix[1][1] | 1 | **28** | Cell 1 was removed twice, so add it back |

Answer: **28**. The four lookups land on 5, 6, 8 and 9 by elimination, which is what step 4
confirms. Corner check: `sumRegion(0,0,2,2)` is `45 - 0 - 0 + 0 = 45`, the whole grid.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1314 — Matrix Block Sum**: same table, but clamp the query box to the grid with
  `row1 = max(0, i - k)` and `row2 = min(rows - 1, i + k)`, and the same for columns. The
  clamping is the only new part.
- **LC 3070 — Count Submatrices with Top-Left Element and Sum Less Than or Equal to k**: same
  table, then walk every `(row, col)` and test `prefix[row+1][col+1] <= k`. Because `row1` and
  `col1` are always 0, the formula collapses to one lookup.
- **LC 221 — Maximal Square** and **LC 1277 — Count Square Submatrices** (Day 18): a contrast,
  not a variant. Those need a **DP** table using `min(three neighbours) + 1`, not a prefix sum.
  Telling the two apart on sight is the drill.
- **LC 308 — Range Sum Query 2D Mutable**: the follow-up. A point update costs O(rows) to
  repair in a prefix table, so switch to a 2D Fenwick tree with O(log r · log c) per operation.
- **LC 363 — Max Sum of Rectangle No Larger Than K**: collapse the 2D prefix one column pair at
  a time into a 1D array, then use `std::set::lower_bound` over the running sums. The prefix
  sum is only step one.

---

## Q5. Apply thousands of seat reservations to a flight list · LC 1109 — Corporate Flight Bookings

**The problem (as an interviewer would say it)**
An airline numbers its flights 1 through n. Each corporate booking reserves the same number of
seats on every flight in a range, from a first flight to a last flight inclusive. You get a
long list of bookings. Nobody asks a question in the middle. Return the total seats reserved on
each flight after all bookings are applied.

**Input / Output**
- Input: `bookings`, where each entry is `[first, last, seats]` and flights are 1-indexed; `n`
- Output: an array of length `n` giving the total seats per flight
- Constraints: 1 <= n <= 20000, 1 <= bookings.length <= 20000, 1 <= seats <= 10^4

**Example**
```
Input:  bookings = [[1,2,10],[2,3,20],[2,5,25]], n = 5
Output: [10,55,45,25,25]
Why:    flight 2 takes 10 from the first booking, 20 from the second, 25 from the third.
```

**How to recognise it (under 2 minutes)**
- Many **range updates** and one final read of the whole array -> difference array.
- No query happens between the updates, so nothing needs to be correct in the middle.
- The naive loop is bookings times n, which is 20000 x 20000 = 4 x 10^8. Say that number aloud.
- The rule of thumb: range update plus one final full read means difference array. Range read
  plus point update means prefix sum or Fenwick tree.

**The idea in plain words**
A difference array stores the **change** between neighbours, not the values. Define
`diff[i] = answer[i] - answer[i-1]`. Adding `seats` to a whole range then costs only two
writes. Write `+seats` where the range starts, and `-seats` just past where it ends. Nothing in
between is touched.

Once every booking is recorded, run a running total across `diff`. That prefix sum rebuilds the
real answer. The difference array is the prefix sum run backwards, which is why one undoes the
other.

*Key insight:* size `diff` as `n + 1`, not `n`. Then writing `diff[last + 1]` is always legal,
even when `last` is the final flight. That deletes the boundary branch entirely.

**The 1-indexed trap.** Convert once at the top with `first = booking[0] - 1` and
`last = booking[1] - 1`. Then never think about it again. Mixing conventions halfway through
the function is the usual bug here.

**Approach step by step**
1. Allocate `diff` of length `n + 1`, filled with zeros.
2. For each booking, convert to 0-based, then do `diff[first] += seats` and
   `diff[last + 1] -= seats`.
3. Walk `i` from 0 to `n - 1`, adding `diff[i]` to `running`.
4. Write `running` into `answer[i]` and return `answer`.

**Complexity**
- Time: O(bookings + n) because each booking costs two writes and the rebuild is one pass.
- Space: O(n) for the difference array, and you can reuse the output buffer.

**Edge cases to say out loud**
- A booking reaching the final flight, so `last == n - 1` -> handled by the `n + 1` sizing, not
  by an `if`.
- A single-flight booking where `first == last` -> `+seats` at `i` and `-seats` at `i + 1`.
  Still correct.
- Flights with no bookings must report 0 -> they do, since `diff` starts zeroed.
- Overlapping bookings on the same range just add up. Nothing special is needed.
- Overflow: 20000 bookings times 10^4 seats is 2 x 10^8, close to the `int` edge. Accumulate in
  `long long` and cast on write.
- `n = 1` with the booking `[1,1,s]` -> `[s]`.

**C++ solution**
```cpp
class Solution {
public:
    vector<int> corpFlightBookings(vector<vector<int>>& bookings, int n) {
        // diff[i] = answer[i] - answer[i-1]. One spare slot means writing diff[last + 1]
        // is always legal, even for the final flight, so there is no boundary branch.
        vector<long long> diff(n + 1, 0);

        for (const auto& booking : bookings) {
            int first = booking[0] - 1;      // input is 1-indexed, normalise once, here
            int last  = booking[1] - 1;
            int seats = booking[2];

            diff[first] += seats;            // start adding seats at `first`
            diff[last + 1] -= seats;         // stop adding seats after `last`
        }

        vector<int> answer(n);
        long long running = 0;

        for (int i = 0; i < n; ++i) {
            running += diff[i];              // a prefix sum over diff rebuilds the answer
            answer[i] = static_cast<int>(running);
        }

        return answer;
    }
};
```

**State-wise dry run**
Input: `bookings = [[1,2,10],[2,3,20],[2,5,25]]`, `n = 5`

Recording the bookings, one row per booking:

| Step | booking | first (0-based) | last (0-based) | seats | writes | diff after step | What happened |
|---|---|---|---|---|---|---|---|
| 0 | - | - | - | - | - | `[0,0,0,0,0,0]` | Six slots for five flights, the last is spare |
| 1 | [1,2,10] | 0 | 1 | 10 | `diff[0] += 10`, `diff[2] -= 10` | `[10,0,-10,0,0,0]` | Seats switch on at 0 and off after 1 |
| 2 | [2,3,20] | 1 | 2 | 20 | `diff[1] += 20`, `diff[3] -= 20` | `[10,20,-10,-20,0,0]` | Two ranges now overlap on flight 2 |
| 3 | [2,5,25] | 1 | 4 | 25 | `diff[1] += 25`, `diff[5] -= 25` | `[10,45,-10,-20,0,-25]` | The `-25` lands in the spare slot, no branch |

Rebuilding the answer, one row per flight:

| Step | i | diff[i] | running | answer[i] | What happened |
|---|---|---|---|---|---|
| 1 | 0 | 10 | 10 | 10 | Only the first booking covers flight 1 |
| 2 | 1 | 45 | 55 | 55 | All three bookings stack on flight 2 |
| 3 | 2 | -10 | 45 | 45 | The first booking ended, so 10 drops off |
| 4 | 3 | -20 | 25 | 25 | The second booking ended, so 20 drops off |
| 5 | 4 | 0 | 25 | 25 | Nothing changed, only the third booking is live |

Answer: **[10,55,45,25,25]**. The `-25` written into slot 5 is never read by the rebuild loop,
which is exactly why the spare slot removes the bounds check.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1094 — Car Pooling**: the difference array runs over the **location** axis, 0 to 1000,
  instead of a flight index. You then scan and assert `running <= capacity` rather than
  returning the array. The `to` endpoint is **exclusive**, because passengers get off, so write
  `diff[to] -= num`, not `diff[to + 1]`.
- **LC 1589 — Maximum Sum Obtained of Any Permutation**: use a difference array to count how
  many requests cover each index, then sort those counts and pair them with the sorted `nums`.
  Here the difference array is a counting step feeding a greedy exchange argument.
- **LC 2381 — Shifting Letters II**: the same two writes, but the accumulated value is a letter
  shift applied mod 26. Guard it with `((running % 26) + 26) % 26`, the same negative modulo
  fix as Q2.
- **LC 370 — Range Addition**: this problem with the story removed. Free once you have this one.
- **LC 732 — My Calendar III** and **LC 253 — Meeting Rooms II** (Day 15): the same `+1 / -1`
  idea as an event sweep, for when coordinates are sparse or huge. Sort events, or use a
  `map<int,int>`, instead of indexing a flat array.

---

## 60-second recap

| LC | In one line |
|---|---|
| **560** | Count map keyed on the prefix, seeded `{0:1}`. At each step add the count of `runningSum - k`. Query before you insert. |
| **523** | Key on the remainder, store the **earliest** index, seed `{0:-1}`. Earliest gives the longest gap, so the length-2 rule can pass. |
| **525** | Score 0 as -1 and 1 as +1. Equal counts becomes a repeated running total, so store the earliest index of each total. |
| **304** | Pad to `(rows+1) x (cols+1)`. Query is whole block minus strip above minus strip left plus corner. Immutable means prefix, mutable means Fenwick. |
| **1109** | Range update plus one final read means difference array. `diff[first] += v`, `diff[last+1] -= v`, size `n+1`, then one prefix sum. |

**The decision that carries the whole day:** pick the map value. Count means seed `{0:1}`.
Longest means earliest index and seed `{0:-1}`. Shortest means latest index and seed `{0:-1}`.

**Always:** query the map before inserting the current prefix. Seed the empty prefix or every
answer starting at index 0 disappears. Never overwrite an earliest-index entry. Use
`long long` for prefixes even when `int` would survive. Fold every modulo with
`((value % k) + k) % k`.

**Before bed:** log each problem in `PROGRESS.md` with your recognition time and a verdict of
AGAIN, OK or FAST.
**Tomorrow (Day 4):** two pointers, nine problems. LC 15 is the timed sim.
