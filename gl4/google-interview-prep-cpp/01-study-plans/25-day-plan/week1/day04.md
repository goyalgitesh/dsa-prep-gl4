# Day 4 (Sat, Aug 15) — Two Pointers: nine problems, one proof each

**Problems today:** LC 11, LC 15 (timed sim), LC 42, LC 75, LC 167, LC 881, LC 80, LC 611, LC 1658
**Older notes you can reuse:** `concepts/two-pointers/`
**Before you say "done" on any problem:** run the checklist in `03-EDGE-CASE-MASTER.md`.
**Weekend load.** Nine problems. If you pass six hours, drop Q5 (LC 167) and Q6 (LC 881) and keep the rest.

---

## The one idea behind all nine problems

A two-pointer solution is only correct when you can prove one thing: **moving that pointer
throws away nothing you needed.** The loop is easy. The proof is the interview.

Every problem today is a different version of that proof. Learn the proof sentences.

**Four shapes, and what triggers each.**

| Shape | Trigger phrase | Today |
|---|---|---|
| **Converging** (`left` and `right` move inward) | sorted array plus a pair or triple target, or a width times height trade-off | 11, 15, 42, 167, 611, 881 |
| **Read and write, same direction** | in place, output is a subset of the input, O(1) space | 80 |
| **Three-region partition** | sort into a small fixed number of buckets in one pass | 75 |
| **Window, after a restatement** | "remove from either end" restated as "keep a middle block" | 1658 |

**Before you sort, ask one question: does the answer need original indices?**
Sorting destroys them. LC 167 returns indices but is handed to you sorted, so you never sort.
LC 15 returns values, so sorting is free. LC 1 returns indices on an unsorted array, so sorting
is illegal and it becomes a hash map problem instead.

**Boundary rule, worth memorising now.** Use `left < right` when you need two distinct slots
(11, 15, 42, 167, 611). Use `low <= high` when the element where the pointers meet still needs
work (75, 881).

---

## Q1. Widest pair of pillars that holds the most water · LC 11 — Container With Most Water

**The problem (as an interviewer would say it)**
A row of vertical pillars stands on a flat floor. Each pillar has a height, and they are spaced
one metre apart. Pick exactly two pillars and stretch a sheet between them to hold water. The
water level is capped by the shorter of the two pillars. Return the largest volume you can hold.

**Input / Output**
- Input: `heights`, an array of non-negative ints
- Output: the largest value of `min(heights[left], heights[right]) * (right - left)`
- Constraints: 2 <= n <= 100000, heights 0..10000

**Example**
```
Input:  heights = [1,8,6,2,5,4,8,3,7]
Output: 49
Why:    pillars at index 1 (height 8) and index 8 (height 7) are 7 apart, capped at 7, so 7*7.
```

**How to recognise it (under 2 minutes)**
- Two things multiply: a height you cannot control and a width that only shrinks.
- "pick two" plus "maximise" -> every pair is O(n²), so look for a way to discard pairs in bulk.
- The indices *are* the geometry, so you cannot sort. That rules out most tricks at once.
- Compare with Q3 (LC 42): same skeleton, but that one adds up water at every index. This one
  keeps a single global best.

**The idea in plain words**
Start as wide as possible: `left` at 0, `right` at the last pillar. Compute that area and
record it. Now you must give up one pillar, because width can only shrink from here. Give up
the shorter one.

*Key insight:* say `heights[left]` is the shorter side. Any pair that still uses `left` has a
width smaller than the width you just used. Its height is still capped by `heights[left]`,
because the cap is the shorter of the two, whoever the partner is. So every remaining pair
using `left` is smaller than or equal to what you already recorded. Dropping `left` loses
nothing.

*Why you must not move the taller side.* The taller side is not the limit. Moving it keeps the
same cap or lowers it, and shrinks the width. So it can only make things worse, and you would
also throw away the partner that might have been the answer.

On a tie, both sides are capped identically, so moving either one is safe. Pick one and say so.

**Approach step by step**
1. Set `left = 0`, `right = n - 1`, `bestArea = 0`.
2. While `left < right`, compute `shorterWall = min(heights[left], heights[right])`.
3. Record `bestArea = max(bestArea, shorterWall * (right - left))`. Record before you move.
4. If `heights[left] < heights[right]` move `left` forward, otherwise move `right` back.
5. Return `bestArea`.

**Complexity**
- Time: O(n) because each step shrinks the width by exactly 1, so the loop runs n-1 times.
- Space: O(1) because only three counters are kept.

**Edge cases to say out loud**
- n = 2 -> the only pair, so the loop runs once and returns it.
- Zero heights, like `[0,0]` or `[0,5,0]` -> area 0. Nothing divides, so no special case.
- All heights equal -> the answer is the widest pair, which is the very first computation. This
  proves you record *before* moving.
- Strictly increasing, like `[1,2,3,4,5]` -> the answer is again the first pair. This catches
  the bug where you move the taller wall.
- Overflow: 100000 width times 10000 height is 10^9, which fits in `int`. Say the number
  instead of assuming it fits.

**C++ solution**
```cpp
class Solution {
public:
    int maxArea(vector<int>& heights) {
        int left = 0;
        int right = static_cast<int>(heights.size()) - 1;
        int bestArea = 0;

        while (left < right) {
            int shorterWall = min(heights[left], heights[right]);
            int width = right - left;
            bestArea = max(bestArea, shorterWall * width);   // record BEFORE moving

            // The shorter wall caps every pair it could still form, and the width only
            // shrinks from here. So it can never beat what we just recorded. Drop it.
            if (heights[left] < heights[right]) {
                ++left;
            } else {
                --right;
            }
        }

        return bestArea;
    }
};
```

**State-wise dry run**
Input: `heights = [1,8,6,2,5,4,8,3,7]`

| Step | left | right | heights[left] | heights[right] | shorterWall | width | area | bestArea | What happened |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 8 | 1 | 7 | 1 | 8 | 8 | 8 | Left is shorter, drop it |
| 2 | 1 | 8 | 8 | 7 | 7 | 7 | 49 | **49** | Right is shorter, drop it |
| 3 | 1 | 7 | 8 | 3 | 3 | 6 | 18 | 49 | Right is shorter, drop it |
| 4 | 1 | 6 | 8 | 8 | 8 | 5 | 40 | 49 | Tie, move the right side |
| 5 | 1 | 5 | 8 | 4 | 4 | 4 | 16 | 49 | Right is shorter, drop it |
| 6 | 1 | 4 | 8 | 5 | 5 | 3 | 15 | 49 | Right is shorter, drop it |
| 7 | 1 | 3 | 8 | 2 | 2 | 2 | 4 | 49 | Right is shorter, drop it |
| 8 | 1 | 2 | 8 | 6 | 6 | 1 | 6 | 49 | Right is shorter, pointers meet |

Answer: **49**. Step 2 is the winner, the pair of heights 8 and 7 standing 7 apart.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 42 — Trapping Rain Water**: same converging loop, but you add up water at *every* index
  instead of keeping one global best. That forces you to carry a running max on each side.
- **LC 1793 — Maximum Score of a Good Subarray**: expand outward from a fixed index instead of
  inward from the ends, and always step toward the **taller** neighbour. Same exchange
  argument, reversed direction.
- **LC 2517 — Maximum Tastiness of Candy Basket**: looks like "maximise a minimum" but is
  **not** two pointers. It is binary search on the answer plus a greedy check. Recognising that
  it is a different pattern is the drill.

---

### 45-min SIM — do this one as a full timed interview

> Set a 45-minute timer and do not pause it. No notes, no autocomplete. Clarify first: can the
> input contain duplicates, are `[-1,0,1]` and `[0,1,-1]` the same triple, does output order
> matter. Then examples, then approach and complexity **out loud before you type**. Then code,
> then trace it by hand, then sweep edge cases. The thing being tested here is duplicate
> handling, not the two-pointer loop.

## Q2. Three sensor readings that cancel out · LC 15 — 3Sum

**The problem (as an interviewer would say it)**
Sensors report signed drift values, one number each. You want every group of three readings
whose drifts add up to exactly zero, because those three cancel out. Return the groups as lists
of values, not positions. Two groups holding the same three values count as one group, so the
output must have no repeats.

**Input / Output**
- Input: `nums`, an array of signed ints
- Output: a list of triples of values summing to 0, with no duplicate triple
- Constraints: 3 <= n <= 3000, values -100000..100000

**Example**
```
Input:  nums = [-1,0,1,2,-1,-4]
Output: [[-1,-1,2],[-1,0,1]]
Why:    those are the only two distinct value triples that add to 0.
        [-1,0,1] appears twice in the input, but is reported once.
```

**How to recognise it (under 2 minutes)**
- "groups of three summing to a target" -> a k-sum problem with k = 3.
- Output is **values, not positions** -> sorting is free, so sort first.
- "no duplicate groups" -> duplicate skipping is the real work here.
- The general recipe: k-sum means fix one element and solve (k-1)-sum on the rest. The base
  case k = 2 on a sorted array is Q5 (LC 167).

**The idea in plain words**
Sort the array. Now walk an outer index `i` that fixes the **smallest** value of the triple.
For each `i` you need two more values adding up to `-nums[i]`. That is exactly two-sum on a
sorted array, so use converging pointers `left = i + 1` and `right = n - 1`.

If the three values sum too small, move `left` up, because only a bigger value can help. If
they sum too big, move `right` down.

*Key insight:* the duplicate skipping happens in **three separate places**, and you need all
three.

1. **Skip a repeated fixed value.** `if (i > 0 && nums[i] == nums[i-1]) continue;` A repeated
   `nums[i]` would rebuild the exact same set of triples the previous `i` already produced.
2. **After you record a hit, skip every copy of `nums[left]`.**
3. **After you record a hit, skip every copy of `nums[right]`.**

Steps 2 and 3 are both required. Skipping only one still emits `[-1,-1,2]` twice on input
shaped like `[-1,-1,-1,2,2]`, because the other side still has a copy to pair with.

**Approach step by step**
1. Sort ascending.
2. Loop `i` from 0 while `i + 2 < n`. If `nums[i] > 0`, break: the smallest is positive so no
   triple can reach 0.
3. If `i > 0` and `nums[i] == nums[i-1]`, continue. That is dedup 1.
4. Set `left = i + 1`, `right = n - 1`.
5. While `left < right`, compute the sum. Too small -> `++left`. Too big -> `--right`.
6. On an exact hit, record the triple, then advance `left` past all copies of its value and
   pull `right` back past all copies of its value. That is dedup 2 and 3.
7. Return the result.

**Complexity**
- Time: O(n²) because for each of n fixed values the two pointers make one linear pass. The
  O(n log n) sort disappears inside that.
- Space: O(1) beyond the output, since the sort is in place. Say O(log n) for the sort's stack
  if pushed.

**Edge cases to say out loud**
- n < 3 -> empty result. The loop bound `i + 2 < n` handles it.
- All zeros, like `[0,0,0,0]` -> exactly one triple `[0,0,0]`. This is the strongest dedup test.
- No triple exists, like `[1,2,3]` -> return an empty vector, not a null.
- Many duplicates, like `[-2,0,0,2,2]` -> `[-2,0,2]` reported once.
- All positive or all negative -> empty. The `break` catches the all-positive case at once.
- Overflow: three values at 100000 reach 300000, which fits `int`. But LC 18 (4Sum) reaches
  4 * 10^9, which does not, so write `long long` in the comparison now and keep the habit.

**C++ solution**
```cpp
class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());          // output is values only, so sorting is free
        const int n = static_cast<int>(nums.size());
        vector<vector<int>> result;

        for (int i = 0; i + 2 < n; ++i) {
            if (nums[i] > 0) break;              // smallest value positive => sum can't be 0

            // DEDUP 1: the same fixed value regenerates the same triples.
            if (i > 0 && nums[i] == nums[i - 1]) continue;

            int left = i + 1;
            int right = n - 1;

            while (left < right) {
                long long sum = static_cast<long long>(nums[i]) + nums[left] + nums[right];

                if (sum < 0) {
                    ++left;                      // sorted, so only a bigger value can help
                } else if (sum > 0) {
                    --right;                     // sorted, so only a smaller value can help
                } else {
                    result.push_back({nums[i], nums[left], nums[right]});

                    int leftValue = nums[left];
                    int rightValue = nums[right];

                    // DEDUP 2 and 3: skip every copy on BOTH sides, or the triple repeats.
                    while (left < right && nums[left] == leftValue) ++left;
                    while (left < right && nums[right] == rightValue) --right;
                }
            }
        }

        return result;
    }
};
```

**State-wise dry run**
Input: `nums = [-1,0,1,2,-1,-4]`, sorted to `[-4,-1,-1,0,1,2]`

| Step | i | nums[i] | left | right | sum | bestSoFar (result) | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | -4 | 1 | 5 | -4-1+2 = -3 | [] | Too small, move left up |
| 2 | 0 | -4 | 2 | 5 | -4-1+2 = -3 | [] | Too small, move left up |
| 3 | 0 | -4 | 3 | 5 | -4+0+2 = -2 | [] | Too small, move left up |
| 4 | 0 | -4 | 4 | 5 | -4+1+2 = -1 | [] | Too small, left meets right, done with i=0 |
| 5 | 1 | -1 | 2 | 5 | -1-1+2 = 0 | [[-1,-1,2]] | Hit, record it |
| 6 | 1 | -1 | 3 | 4 | — | [[-1,-1,2]] | Skipped copies of -1 on left and of 2 on right |
| 7 | 1 | -1 | 3 | 4 | -1+0+1 = 0 | [[-1,-1,2],[-1,0,1]] | Hit, record it |
| 8 | 1 | -1 | 4 | 3 | — | (unchanged) | Skipped both sides, left passed right, done |
| 9 | 2 | -1 | — | — | — | (unchanged) | Dedup 1 fires: same as i=1, skip the whole round |
| 10 | 3 | 0 | 4 | 5 | 0+1+2 = 3 | (unchanged) | Too big, move right down |
| 11 | 3 | 0 | 4 | 4 | — | (unchanged) | Pointers met, loop bound `i+2<n` ends the scan |

Answer: **[[-1,-1,2],[-1,0,1]]**. Step 9 is the row that matters: without dedup 1, `i = 2`
would have produced `[-1,0,1]` a second time.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 16 — 3Sum Closest**: identical loop, but you track the smallest `|sum - target|` instead
  of testing for 0, and you **never** dedup, because a repeated triple cannot spoil a minimum.
  You may return early on an exact hit.
- **LC 18 — 4Sum**: one more nested fixed loop, and dedup at **both** levels with the same
  `j > i+1 && nums[j] == nums[j-1]` guard. Time becomes O(n³) and the sum genuinely overflows
  `int`, so `long long` is mandatory.
- **LC 923 — 3Sum With Multiplicity**: you count triples instead of listing them, so duplicates
  now **matter**. Count each value's frequency and do combinatorics per distinct value triple.
  The dedup discipline inverts completely.
- **LC 259 — 3Sum Smaller**: when the sum is under the target, every `left` between `left` and
  `right` also works, so add `right - left` in one shot and move `right` down. Same batch trick
  as Q8 (LC 611).
- **LC 1 — Two Sum**: the contrast. Indices are required on an **unsorted** array, so sorting
  is illegal and it becomes a hash map problem. Say why out loud.

---

## Q3. Rainwater trapped between city rooftops · LC 42 — Trapping Rain Water

**The problem (as an interviewer would say it)**
A city block is a row of buildings of different heights. Each one is a single unit wide and they
stand side by side. It rains until nothing more can be held. Water sits on top of a building
only if a taller building stands somewhere to its left. A taller one must also stand somewhere
to its right. Return the total units of water trapped across the whole block.

**Input / Output**
- Input: `heights`, an array of non-negative ints
- Output: total trapped water, an int
- Constraints: 1 <= n <= 20000, heights 0..100000

**Example**
```
Input:  heights = [4,2,0,3,2,5]
Output: 9
Why:    the dip between the 4 on the left and the 5 on the right fills to level 4,
        holding 2 + 4 + 1 + 2 = 9 units above the four inner buildings.
```

**How to recognise it (under 2 minutes)**
- The answer per index is `min(tallest to the left, tallest to the right) - height[index]`,
  clamped at 0.
- Depends on a prefix max **and** a suffix max -> three known solutions: two extra arrays for
  O(n) space, a monotonic stack, or two pointers with running side maxima for O(1) space.
- Lead with the two-pointer version and **name the other two**. Interviewers ask.
- Compare with Q1 (LC 11): that one keeps a single global best and needs no history. This one
  accumulates, which is exactly why it needs the two running maxima.

**The idea in plain words**
Keep two running values as you converge. `leftMax` is the tallest building seen from the left
end up to `left`. `rightMax` is the tallest seen from the right end back to `right`. These are
your invariant.

Now the whole problem in one move. Look at whichever side has the **smaller** current building.
Say `heights[left] <= heights[right]`. Then `rightMax` is at least `heights[right]`, which is at
least `heights[left]`. So the right wall is definitely tall enough. The real limit on the water
at `left` is `leftMax`, and you already know `leftMax`.

*Key insight:* the smaller side is **decided**. You can commit `leftMax - heights[left]` to the
total and move on, even though you have not looked at the middle of the array yet. The middle
cannot change the answer at `left`, because the right wall is already known to be tall enough.

Update the max on the side you are about to consume **before** you add water. That keeps
`leftMax >= heights[left]` true, so the contribution is never negative and you need no clamp.

**Approach step by step**
1. Set `left = 0`, `right = n - 1`, `leftMax = 0`, `rightMax = 0`, `water = 0`.
2. While `left < right`, compare `heights[left]` with `heights[right]`.
3. If the left side is smaller or equal: update `leftMax`, add `leftMax - heights[left]` to
   `water`, then move `left` forward.
4. Otherwise: update `rightMax`, add `rightMax - heights[right]` to `water`, then move `right`
   back.
5. Return `water`.

**Complexity**
- Time: O(n) because exactly one pointer advances on every iteration.
- Space: O(1) because only the two maxima and the running total are kept.

**Edge cases to say out loud**
- Empty or n < 3 -> 0. The `left < right` guard handles it with no special case.
- Monotone input, like `[1,2,3,4]` or `[4,3,2,1]` -> 0. Water needs a wall on both sides.
- Flat input, like `[3,3,3]` -> 0.
- Leading and trailing zeros, like `[0,0,2,0,0]` -> 0. Nothing traps outside the walls.
- A single deep basin, `[5,0,5]` -> 5. This is the smallest input that holds water, so use it as
  your hand-trace seed.
- Overflow: 20000 buildings times 100000 height is 2 * 10^9, which **exceeds `int`**. Say it,
  and accumulate in `long long`.

**C++ solution**
```cpp
class Solution {
public:
    int trap(vector<int>& heights) {
        int left = 0;
        int right = static_cast<int>(heights.size()) - 1;
        int leftMax = 0;
        int rightMax = 0;
        long long water = 0;

        // Invariant: leftMax  == tallest of heights[0 .. left]
        //            rightMax == tallest of heights[right .. n-1]
        while (left < right) {
            if (heights[left] <= heights[right]) {
                // rightMax >= heights[right] >= heights[left], so the right wall is tall
                // enough. The limit at `left` is leftMax, and it is already decided.
                leftMax = max(leftMax, heights[left]);
                water += leftMax - heights[left];      // never negative, we updated first
                ++left;
            } else {
                rightMax = max(rightMax, heights[right]);
                water += rightMax - heights[right];
                --right;
            }
        }

        return static_cast<int>(water);
    }
};
```

**State-wise dry run**
Input: `heights = [4,2,0,3,2,5]`

| Step | left | right | heights[left] | heights[right] | leftMax | rightMax | added | water | What happened |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 5 | 4 | 5 | 4 | 0 | 0 | 0 | Left is smaller, its own height, adds nothing |
| 2 | 1 | 5 | 2 | 5 | 4 | 0 | 2 | 2 | Left is smaller, fills to level 4 above the 2 |
| 3 | 2 | 5 | 0 | 5 | 4 | 0 | 4 | 6 | Left is smaller, fills to level 4 above the 0 |
| 4 | 3 | 5 | 3 | 5 | 4 | 0 | 1 | 7 | Left is smaller, fills to level 4 above the 3 |
| 5 | 4 | 5 | 2 | 5 | 4 | 0 | 2 | 9 | Left is smaller, fills to level 4 above the 2 |
| 6 | 5 | 5 | — | — | 4 | 0 | — | 9 | Pointers met, scan ends |

Answer: **9**. The 5 on the right was never consumed, because the left side stayed smaller the
whole way. That is exactly why `leftMax` alone was enough to decide every step.

Second trace to keep in your pocket: `[5,0,5]`. Step 1 sets `leftMax = 5` and adds 0. Step 2
adds `5 - 0 = 5`. Total **5**.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 407 — Trapping Rain Water II** (Day 25): the same block in two dimensions. "The smaller
  side is decided" becomes "the **smallest bar on the current boundary** is decided", so a
  min-heap over the boundary replaces the two pointers and you flood inward.
- **LC 11 — Container With Most Water**: the reverse contrast, a single global best and no
  history needed.
- **LC 84 — Largest Rectangle in Histogram** (Day 5): the same "bounded by the nearest smaller
  bar on each side" geometry, solved with a monotonic stack. You need the *indices* of those
  bounds, not just the maxima.
- **LC 238 — Product of Array Except Self** (Day 22): the same prefix and suffix skeleton with
  multiply instead of max, then folded down to O(1) extra space the same way.
- **LC 739 — Daily Temperatures** (Day 5): the monotonic-stack answer to "nearest taller bar",
  which is this problem seen from the other side.

---

## Q4. Sort a conveyor of three package sizes in one pass · LC 75 — Sort Colors

**The problem (as an interviewer would say it)**
A conveyor belt carries packages labelled 0, 1 or 2 for small, medium and large. You need them
grouped in that order: all smalls, then all mediums, then all larges. You may only swap two
packages at a time. You must do it in the same belt slots, with no extra storage. You get one
pass over the belt. Do not call the library sort.

**Input / Output**
- Input: `nums`, an array where every value is 0, 1 or 2
- Output: nothing returned. `nums` is rearranged in place.
- Constraints: 1 <= n <= 300, values are exactly 0, 1 or 2

**Example**
```
Input:  nums = [2,0,2,1,1,0]
Output: [0,0,1,1,2,2]
Why:    two 0s, then two 1s, then two 2s.
```

**How to recognise it (under 2 minutes)**
- Exactly **three** distinct values, one pass, in place, O(1) space -> Dutch national flag, also
  called a three-way partition.
- The general rule: k fixed buckets in one pass needs k-1 moving boundaries.
- "do not use the library sort" is the giveaway that they want the partition, not a sort.
- This is also the partition step inside quickselect (LC 215) and three-way quicksort.

**The idea in plain words**
Three pointers carve the array into four regions. Write the invariant down before you type
anything.

```
[0, low)        all 0    already placed
[low, scan)     all 1    already placed
[scan, high]    unknown  not yet examined
(high, n-1]     all 2    already placed
```

Walk `scan` forward and classify one package at a time.

A 1 is already in the right region, so just move `scan` forward.

A 0 belongs at `low`, so swap it there and move **both** `low` and `scan` forward. That is safe
because the slot at `low` could only have held a 1, since the region `[low, scan)` is all 1s. A
1 is exactly what belongs at the new `scan` position. If `low` and `scan` are equal the swap is
a no-op, which is still correct.

A 2 belongs at `high`, so swap it there and move `high` back.

*Key insight:* after swapping with the tail you **do not advance `scan`**. The value that came
back from `high` came out of the **unexamined** region `[scan, high]`. You know nothing about
it. If you advanced `scan`, you would leave an unclassified value behind your own frontier and
it would never be looked at again. This is the one line an interviewer will probe. Have the
sentence ready.

Loop while `scan <= high`, inclusive, because `high` itself has not been examined yet. Using
`scan < high` silently drops the last element.

**Approach step by step**
1. Set `low = 0`, `scan = 0`, `high = n - 1`.
2. While `scan <= high`, look at `nums[scan]`.
3. If it is 0: swap `nums[low]` with `nums[scan]`, then `++low` and `++scan`.
4. If it is 2: swap `nums[scan]` with `nums[high]`, then `--high` only. Do not touch `scan`.
5. If it is 1: `++scan`.

**Complexity**
- Time: O(n) because every iteration either advances `scan` or lowers `high`, so at most 2n
  steps total.
- Space: O(1) because the swaps happen in the input array.

**Edge cases to say out loud**
- n <= 1 -> nothing to do, and the loop handles it.
- All one value, like `[2,2,2]` -> `high` walks down to -1 and `scan` never moves. Correct.
- A missing value, like `[2,0,2,0]` with no 1s -> the middle region stays empty. The invariant
  allows that.
- Single element `[2]` and `[0]` -> the smallest cases for each swap branch.
- Already sorted -> every swap is a no-op, still O(n).
- The counting alternative, count the 0s, 1s and 2s then overwrite, is **two passes**. Mention
  it, then do the one-pass version because the problem asks for it.

**C++ solution**
```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {
        int low = 0;                                     // nums[0, low)     are all 0
        int scan = 0;                                    // nums[low, scan)  are all 1
        int high = static_cast<int>(nums.size()) - 1;     // nums(high, n-1] are all 2
                                                         // nums[scan, high] is unexamined

        while (scan <= high) {                           // `high` is UNEXAMINED, so inclusive
            if (nums[scan] == 0) {
                swap(nums[low], nums[scan]);
                ++low;
                ++scan;                                  // the value swapped in was a known 1
            } else if (nums[scan] == 2) {
                swap(nums[scan], nums[high]);
                --high;
                // Do NOT ++scan. The value swapped in came from the unexamined region,
                // so it still has to be classified on the next iteration.
            } else {
                ++scan;                                  // a 1 already sits in its region
            }
        }
    }
};
```

**State-wise dry run**
Input: `nums = [2,0,2,1,1,0]`

| Step | low | scan | high | nums[scan] | array after this step | What happened |
|---|---|---|---|---|---|---|
| start | 0 | 0 | 5 | 2 | `[2,0,2,1,1,0]` | Nothing placed yet |
| 1 | 0 | 0 | 4 | 2 | `[0,0,2,1,1,2]` | Swapped with tail, high drops, **scan stays at 0** |
| 2 | 1 | 1 | 4 | 0 | `[0,0,2,1,1,2]` | The 0 that arrived is now classified, both move |
| 3 | 2 | 2 | 4 | 0 | `[0,0,2,1,1,2]` | Another 0, no-op swap, both move |
| 4 | 2 | 2 | 3 | 2 | `[0,0,1,1,2,2]` | Swapped with tail, high drops, **scan stays at 2** |
| 5 | 2 | 3 | 3 | 1 | `[0,0,1,1,2,2]` | A 1, already correct, scan moves |
| 6 | 2 | 4 | 3 | — | `[0,0,1,1,2,2]` | `scan > high`, loop ends |

Answer: **[0,0,1,1,2,2]**. Look at step 1. If `scan` had advanced there, the 0 that arrived at
index 0 would never have been examined and the array would end wrong.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 215 — Kth Largest Element / quickselect** (Day 14): this *is* the partition primitive.
  The change is a pivot value instead of the literal 1, plus recursing into only one side.
- **LC 905 — Sort Array By Parity** and **LC 2149 — Rearrange Array Elements by Sign**: two
  buckets, so one boundary. Drop `high` entirely. This is the k = 2 case.
- **LC 283 — Move Zeroes** and **LC 27 — Remove Element**: also k = 2, and they need no swaps
  at all when the order of the kept values must survive. A single write pointer does it, which
  is Q7 (LC 80).
- **LC 148 — Sort List** (Day 8): the three-way partition idea on a linked list. You build three
  chains and splice them, so it is pointer surgery instead of swaps.
- **LC 324 — Wiggle Sort II**: a three-way partition around the median plus a virtual index
  mapping. The partition is only step 2 of 3, but know that it is built on this.

---

## Q5. Two priced items that hit a budget exactly · LC 167 — Two Sum II, Input Array Is Sorted

**The problem (as an interviewer would say it)**
A catalogue lists item prices already sorted from cheapest to most expensive. A customer has an
exact budget and wants to buy exactly two different items that use it up completely. Return the
positions of those two items, counting from 1. You may not use extra storage that grows with the
catalogue.

**Input / Output**
- Input: `numbers`, a sorted array of ints; `target`, an int
- Output: the two positions, **1-indexed**, as `{smallerIndex + 1, largerIndex + 1}`
- Constraints: 2 <= n <= 30000, values -1000..1000, exactly one solution is guaranteed

**Example**
```
Input:  numbers = [2,7,11,15], target = 9
Output: [1,2]
Why:    2 + 7 = 9, at positions 1 and 2 counting from 1.
```

**How to recognise it (under 2 minutes)**
- Sorted, plus an exact pair target, plus O(1) space -> converging pointers.
- This is the base case of the whole k-sum recipe. Q2 (LC 15) and LC 18 both bottom out here.
- If the array were unsorted and indices were required, it would be LC 1 and a hash map.
- The word "sorted" in the title is doing real work. Do not sort it again.

**The idea in plain words**
Put `left` at the cheapest item and `right` at the most expensive. Add them.

If the sum is too small, move `left` up. Here is why that is safe: `right` is already the most
expensive partner available to `left`. If even that pairing falls short, no cheaper partner can
rescue `left`, so `left` can be eliminated entirely.

If the sum is too big, move `right` down by the mirror argument: `left` is already the cheapest
partner available to `right`.

That elimination sentence is the correctness proof. Say it out loud in the interview.

On an exact hit, return the positions **plus one each**, because the problem counts from 1. Read
the statement twice on this. It is the most common careless mistake in this problem.

**Approach step by step**
1. Set `left = 0`, `right = n - 1`.
2. While `left < right`, compute `sum = numbers[left] + numbers[right]`.
3. If `sum == target`, return `{left + 1, right + 1}`.
4. If `sum < target`, move `left` forward. Otherwise move `right` back.
5. Return an empty vector after the loop, even though the problem says it cannot happen.

**Complexity**
- Time: O(n) because each pointer only moves in one direction and they meet once.
- Space: O(1) because only two indices are kept.
- Also name the alternative: binary search a partner for every item is O(n log n). Two pointers
  is strictly better here.

**Edge cases to say out loud**
- n = 2 -> the only pair, one iteration.
- Negative values are allowed, and the logic is sign-agnostic, so nothing to special-case.
- Duplicates, like `[3,3]` with target 6 -> returns `{1,2}`. The two positions must be
  different, and `left < right` enforces that structurally, not by an extra check.
- The same element may never be used twice, which again `left < right` gives you for free.
- Overflow: in the generalised version the sum of two values can pass `INT_MAX`, so cast to
  `long long` in the comparison. It is free, and it is exactly the bug that bites in LC 18.
- If the "exactly one solution" guarantee were dropped, the loop just ends. Say what you would
  return.

**C++ solution**
```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {
        int left = 0;
        int right = static_cast<int>(numbers.size()) - 1;

        while (left < right) {                     // left < right => the indices differ
            long long sum = static_cast<long long>(numbers[left]) + numbers[right];

            if (sum == target) {
                return {left + 1, right + 1};      // the problem wants 1-INDEXED positions
            }

            // Too small: `right` was already the biggest partner for `left`, so nothing
            // can rescue `left`. Eliminate it. Mirror argument when the sum is too big.
            if (sum < target) {
                ++left;
            } else {
                --right;
            }
        }

        return {};                                 // unreachable, one solution is guaranteed
    }
};
```

**State-wise dry run**
Input: `numbers = [2,7,11,15]`, `target = 9`

| Step | left | right | numbers[left] | numbers[right] | sum | vs target | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 3 | 2 | 15 | 17 | too big | Cheapest partner already failed for 15, drop 15 |
| 2 | 0 | 2 | 2 | 11 | 13 | too big | Same argument, drop 11 |
| 3 | 0 | 1 | 2 | 7 | 9 | exact | Hit, return positions 0 and 1 plus one each |

Answer: **[1,2]**. Step 3 found it, and the plus-one on each index is what makes the output
1-indexed as the problem demands.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1 — Two Sum**: unsorted and indices are required, so sorting is forbidden because it
  destroys the answer. Use a one-pass hash map instead.
- **LC 633 — Sum of Square Numbers**: converge `a` up from 0 and `b` down from `sqrt(c)` over an
  **implicit** sorted array of squares. The array is virtual, and `c` reaches 2^31 - 1 so use
  `long long`.
- **LC 653 — Two Sum IV, Input is a BST**: an inorder walk gives you a sorted sequence, then
  this exact loop. Sortedness comes from the traversal, not the container.
- **LC 125 — Valid Palindrome**, **LC 344 — Reverse String**, **LC 345 — Reverse Vowels of a
  String**: the same converging skeleton with a character test instead of a sum. LC 125 adds
  skipping non-alphanumerics on **both** sides inside the loop while still guarding
  `left < right`.
- **LC 15 and LC 18**: this loop is literally their inner body.

---

## Q6. Fewest lifeboats for a queue of survivors · LC 881 — Boats to Save People

**The problem (as an interviewer would say it)**
You are evacuating people by boat. Every boat holds **at most two** people and has a fixed
weight limit. You may load the queue in any order you like. Return the smallest number of boats
that gets everyone off.

**Input / Output**
- Input: `people`, an array of weights; `limit`, the per-boat weight cap
- Output: the minimum number of boats
- Constraints: 1 <= n <= 50000, weights 1..limit, limit up to 30000

**Example**
```
Input:  people = [3,2,2,1], limit = 3
Output: 3
Why:    boats are [3], [1,2] and [2]. The 3 cannot share with anyone.
```

**How to recognise it (under 2 minutes)**
- "at most 2 per boat" plus a weight cap plus "minimise boats" -> greedy pairing of the extremes.
- Sort, then repeatedly try the lightest with the heaviest.
- If boats held k people this would be a different and much harder problem. **Say that**, because
  it shows you know why the cap of 2 matters.
- Any greedy claim needs an exchange argument. Have it ready before you code.

**The idea in plain words**
Sort ascending. Put `light` at the lightest person and `heavy` at the heaviest.

Each iteration launches exactly one boat, and that boat always contains `people[heavy]`. Why?
Someone has to carry the heaviest person eventually, and they can share with at most one other
person. Among everyone left, the **lightest** is the one most likely to fit alongside them. If
even the lightest does not fit, the heaviest must ride alone. Either way the heaviest is resolved
this iteration, so `--heavy` is unconditional.

*Exchange argument:* say the heaviest travels with somebody. Swap that partner for the lightest.
The boat is still under the limit, and a **heavier** person is now free for future pairing. So
the swap is never worse. That is the proof.

If `people[light] + people[heavy] <= limit`, the lightest boards too, so `++light`.

Loop while `light <= heavy`, inclusive, because when they meet there is still one person left
who needs a boat.

**Approach step by step**
1. Sort `people` ascending.
2. Set `light = 0`, `heavy = n - 1`, `boats = 0`.
3. While `light <= heavy`: if `people[light] + people[heavy] <= limit`, move `light` forward.
4. Always move `heavy` back and add one boat.
5. Return `boats`.

**Complexity**
- Time: O(n log n) because the sort dominates. The scan itself is O(n).
- Space: O(1) extra, since the sort is in place.
- Since `limit` is at most 30000, a counting sort would give O(n). Mention it if pushed.

**Edge cases to say out loud**
- n = 1 -> 1 boat. The inclusive `light <= heavy` bound is what produces it.
- Everybody rides alone, like `[3,5,3,4]` with limit 5 -> n boats.
- Everybody pairs perfectly, like `[1,2]` with limit 3 -> n/2 boats.
- The problem guarantees every weight is at most `limit`, so nobody is unshippable. **Ask about
  this in the interview.** Without the guarantee the answer would be -1.
- `light == heavy` on the last iteration means one person is tested against themselves. It cannot
  double count, because `--heavy` then ends the loop and only one boat was added.
- Odd n with equal weights, like `[2,2,2]` with limit 4 -> 2 boats. Check the parity by hand.

**C++ solution**
```cpp
class Solution {
public:
    int numRescueBoats(vector<int>& people, int limit) {
        sort(people.begin(), people.end());

        int light = 0;
        int heavy = static_cast<int>(people.size()) - 1;
        int boats = 0;

        while (light <= heavy) {                   // inclusive: when they meet, one remains
            // The heaviest must sail now, and the lightest is their best possible partner.
            if (people[light] + people[heavy] <= limit) {
                ++light;
            }

            --heavy;                               // the heaviest leaves on THIS boat, always
            ++boats;
        }

        return boats;
    }
};
```

**State-wise dry run**
Input: `people = [3,2,2,1]`, `limit = 3`, sorted to `[1,2,2,3]`

| Step | light | heavy | people[light] | people[heavy] | sum | fits? | boats | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 3 | 1 | 3 | 4 | no | 1 | Even the lightest is too heavy, the 3 sails alone |
| 2 | 0 | 2 | 1 | 2 | 3 | yes | 2 | Pair the 1 with the 2, both leave |
| 3 | 1 | 1 | 2 | 2 | 4 | no | 3 | Same person on both pointers, sails alone |
| 4 | 1 | 0 | — | — | — | — | 3 | `light > heavy`, everyone is off |

Answer: **3**. Step 3 shows the inclusive bound doing its job. With `light < heavy` the last
person would have been left on the dock.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2126 — Destroying Asteroids**: sort ascending and absorb in order. The capacity **grows**
  as you consume, so it becomes a single forward scan with an accumulator, and the running mass
  needs `long long`.
- **LC 1665 — Minimum Initial Energy to Finish Tasks**: greedy with a custom comparator, sorting
  by `minimum - actual` descending. The exchange argument picks a **derived** key, same proof
  style with a different key.
- **LC 455 — Assign Cookies**: two sorted arrays and two same-direction pointers, greedily
  matching the smallest cookie that satisfies each child. The pointers move the same way across
  two arrays instead of converging in one.
- **LC 870 — Advantage Shuffle**: sort both sides, then beat the opponent's largest with your
  largest, otherwise dump your smallest. The extremes idea applied across two sequences.
- **LC 135 — Candy** (Day 21): a different greedy family, two local passes. Listed only to
  contrast "pair the extremes" against "satisfy local constraints".

---

## Q7. Trim a sorted log so no event repeats more than twice · LC 80 — Remove Duplicates from Sorted Array II

**The problem (as an interviewer would say it)**
A log file holds event ids already sorted, so all copies of an id sit next to each other. Policy
says keep at most two copies of any id and drop the rest. Rewrite the log in place, keeping the
kept entries in their original order at the front, and return how many entries you kept. The
caller will only read that many.

**Input / Output**
- Input: `nums`, a sorted array of ints
- Output: the new length. `nums[0 .. length-1]` holds the kept values.
- Constraints: 1 <= n <= 30000, values -10000..10000, input is sorted ascending

**Example**
```
Input:  nums = [1,1,1,2,2,3]
Output: 5, with nums starting [1,1,2,2,3]
Why:    the third 1 is dropped. Everything else is within the limit of two.
```

**How to recognise it (under 2 minutes)**
- Sorted, in place, "keep at most 2 of each", return the new length -> a read pointer and a
  write pointer moving the same direction.
- Sorted means every copy of a value is adjacent, so you never need a frequency map.
- State the generalisation up front: **keep at most k means compare against the value k slots
  back in the part you have already written.**
- "Return the length, the extra slots do not matter" is the fingerprint of write-pointer
  compaction.

**The idea in plain words**
One pointer reads through the input. A second pointer, `writeIndex`, marks where the next kept
value goes. Everything in `nums[0 .. writeIndex - 1]` is finished output.

Keep the current value when either of these is true: `writeIndex < keepAtMost`, or
`nums[writeIndex - keepAtMost] != value`.

Read that second condition slowly. `nums[writeIndex - keepAtMost]` is the k-th most recently
**kept** value. If it already equals the current value, then writing this one would make it copy
number k+1, so drop it. The `writeIndex < keepAtMost` clause covers the first k values, which are
always kept.

*Key insight:* you compare against the **written prefix**, never the raw input. The input is
being overwritten underneath you as you go, so a naive `nums[readIndex - k] != nums[readIndex]`
check can read data you already clobbered. Anchoring the comparison to `writeIndex` is exactly
what makes this safe in place.

Write it with a named `keepAtMost` constant. Setting it to 1 gives LC 26 for free. Say that you
are doing it on purpose.

**Approach step by step**
1. Set `keepAtMost = 2` and `writeIndex = 0`.
2. Read each `value` in order.
3. Keep it if `writeIndex < keepAtMost` or `nums[writeIndex - keepAtMost] != value`.
4. To keep it: write `nums[writeIndex] = value` and move `writeIndex` forward.
5. Return `writeIndex`.

**Complexity**
- Time: O(n) because it is a single pass and each value is examined once.
- Space: O(1) because the writes land in the input array.

**Edge cases to say out loud**
- n <= k -> return n. Every value is kept, and the comparisons short-circuit on
  `writeIndex < keepAtMost`.
- All identical, like `[1,1,1,1]` -> returns 2, with the prefix `[1,1]`.
- All distinct, like `[1,2,3]` -> returns 3 and nothing moves.
- Exactly k copies of everything, like `[1,1,2,2]` -> returns 4, unchanged.
- Long runs, like `[1,1,1,2,2,2,3]` -> `[1,1,2,2,3]` and length 5. This is the run-boundary test.
- The caller only reads the prefix, so do **not** resize, erase or clear the tail. Do not waste
  interview time on it.
- The input must be sorted. If it were not, this becomes a frequency-map problem instead.

**C++ solution**
```cpp
class Solution {
public:
    int removeDuplicates(vector<int>& nums) {
        const int keepAtMost = 2;              // set this to 1 and you have LC 26
        int writeIndex = 0;                    // nums[0 .. writeIndex-1] is finished output

        for (int value : nums) {
            // nums[writeIndex - keepAtMost] is the k-th most recently KEPT value. If it
            // equals `value`, this would be copy k+1, so drop it. Compare against the
            // WRITTEN prefix, never the raw input, which is being overwritten underneath us.
            bool roomAtTheStart = writeIndex < keepAtMost;
            bool notTooManyCopies = roomAtTheStart
                                 || nums[writeIndex - keepAtMost] != value;

            if (notTooManyCopies) {
                nums[writeIndex] = value;
                ++writeIndex;
            }
        }

        return writeIndex;                     // caller reads only nums[0 .. writeIndex-1]
    }
};
```

**State-wise dry run**
Input: `nums = [1,1,1,2,2,3]`, `keepAtMost = 2`

| Step | value read | writeIndex | check | keep? | array after this step | What happened |
|---|---|---|---|---|---|---|
| 1 | 1 | 0 | writeIndex < 2 | yes | `[1,1,1,2,2,3]` | First two are always kept |
| 2 | 1 | 1 | writeIndex < 2 | yes | `[1,1,1,2,2,3]` | Second copy allowed |
| 3 | 1 | 2 | nums[0] = 1 equals 1 | no | `[1,1,1,2,2,3]` | Third copy, dropped |
| 4 | 2 | 2 | nums[0] = 1 differs | yes | `[1,1,2,2,2,3]` | Wrote 2 at index 2 |
| 5 | 2 | 3 | nums[1] = 1 differs | yes | `[1,1,2,2,2,3]` | Wrote 2 at index 3, no visible change |
| 6 | 3 | 4 | nums[2] = 2 differs | yes | `[1,1,2,2,3,3]` | Wrote 3 at index 4 |
| end | — | 5 | — | — | `[1,1,2,2,3,...]` | Return 5 |

Answer: **5**, with the prefix `[1,1,2,2,3]`. Watch step 5. It read `nums[1] = 1`, the original
value, which is still intact because `writeIndex` trails the reader and has not reached it.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 26 — Remove Duplicates from Sorted Array**: the same function with `keepAtMost = 1`. Free,
  once you named the constant.
- **LC 27 — Remove Element**: the test becomes `value != val`, so it no longer looks backwards at
  all. Its follow-up, where order does not matter, allows a swap-with-last trick, which is the
  same primitive as LC 380 on Day 23.
- **LC 283 — Move Zeroes**: compact the non-zeros with a write pointer, then fill the tail with
  zeros. Here you **must** clean the tail, unlike 26, 27 and 80.
- **LC 443 — String Compression**: write pointer plus a run counter, writing multi-digit counts
  back into the same buffer. One input element can produce several output characters, so
  `writeIndex` can advance faster than you expect. The hardest of this family.
- **LC 1047 — Remove All Adjacent Duplicates In String**: the same compaction with a stack-like
  write pointer, for when removals cascade.

---

## Q8. How many triples of sticks can form a triangle · LC 611 — Valid Triangle Number

**The problem (as an interviewer would say it)**
You have a pile of sticks with given lengths. Pick any three and lay them end to end. They form a
real triangle only if every two of them together are strictly longer than the third. Count how
many ways you can pick three sticks that form a triangle. Sticks at different positions count
separately even if their lengths match.

**Input / Output**
- Input: `nums`, an array of stick lengths
- Output: the count of index triples forming a valid triangle
- Constraints: 1 <= n <= 1000, lengths 0..1000

**Example**
```
Input:  nums = [2,2,3,4]
Output: 3
Why:    (2,3,4), (2,3,4) using the other 2, and (2,2,3). The pair (2,2,4) fails, since 2+2 = 4.
```

**How to recognise it (under 2 minutes)**
- The triangle rule looks like three conditions, but sorting kills two of them.
- If `a <= b <= c`, then `a + c > b` and `b + c > a` are automatic, because `c` alone is already
  at least as big as either of the others. **Only `a + b > c` needs checking.** State this
  reduction first. It is the insight.
- "count triples" plus a sorted array plus a single inequality -> fix one element and converge
  two pointers.
- "count, not list" means there is **no duplicate skipping**. That is the inverse of Q2 (LC 15).

**The idea in plain words**
Sort ascending. Now **fix the largest** side and hunt for pairs below it. Loop `largest` from
`n - 1` down to 2, since a triangle needs two sticks below it. Inside, put `left` at 0 and `right`
at `largest - 1`.

If `nums[left] + nums[right] > nums[largest]`, you have a valid triangle. But you have more than
one. Every index between `left` and `right - 1` holds a value at least as big as `nums[left]`.
So each of them also works with this same `right`. Add `right - left` in a single shot, then lower
`right`. That batch counting is what turns O(n³) into O(n²).

If the sum is too small, move `left` up. `right` was already the longest partner available to
`left`, so no shorter partner can rescue it. Eliminate `left`.

*Why fix the largest and not the smallest.* You only have to check `a + b > c`. Fixing the
largest puts that whole inequality in terms of your two moving pointers. Fixing the smallest
would leave two unknowns on the wrong side of it, so the pointer moves would not be decidable.
Say this out loud. It is the recognition delta from LC 15.

**Approach step by step**
1. Sort ascending and set `count = 0`.
2. Loop `largest` from `n - 1` down to 2.
3. Set `left = 0`, `right = largest - 1`.
4. While `left < right`: if `nums[left] + nums[right] > nums[largest]`, add `right - left` to
   `count` and lower `right`. Otherwise raise `left`.
5. Return `count`.

**Complexity**
- Time: O(n²) because each of n fixed largest values runs one linear two-pointer pass. The sort
  is absorbed.
- Space: O(1) extra, since the sort is in place.

**Edge cases to say out loud**
- n < 3 -> 0. The loop bound `largest >= 2` covers it.
- **Zeros are the trap.** `[0,0,0]` and `[0,1,1]` must both count 0 triangles, because
  `0 + x > x` is false. The strict `>` gets this right for free. A `>=` would be wrong.
- Degenerate equality, like `[1,2,3]` -> `1 + 2 > 3` is false, so 0. Flat sticks are not a
  triangle.
- All equal, like `[2,2,2,2]` -> every triple works, which is 4.
- Duplicates count as **distinct index triples**, so there is no dedup here at all. Say it
  explicitly, because it is the opposite discipline from LC 15.
- Overflow: lengths up to 1000 and n up to 1000 means sums and counts fit `int` comfortably. Name
  the bound anyway.

**C++ solution**
```cpp
class Solution {
public:
    int triangleNumber(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        const int n = static_cast<int>(nums.size());
        int count = 0;

        // After sorting, a <= b <= c needs only a + b > c. The other two inequalities are
        // free. So FIX the largest side and hunt for pairs below it.
        for (int largest = n - 1; largest >= 2; --largest) {
            int left = 0;
            int right = largest - 1;

            while (left < right) {
                if (nums[left] + nums[right] > nums[largest]) {
                    // Every index in [left, right-1] holds a value >= nums[left],
                    // so all of those pair with this `right` too. Count them at once.
                    count += right - left;
                    --right;
                } else {
                    ++left;                  // biggest partner already failed, drop `left`
                }
            }
        }

        return count;
    }
};
```

**State-wise dry run**
Input: `nums = [2,2,3,4]`, already sorted

| Step | largest | nums[largest] | left | right | sum of the two | valid? | added | count | What happened |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 3 | 4 | 0 | 2 | 2 + 3 = 5 | yes | 2 | 2 | Both indices 0 and 1 pair with the 3, count both |
| 2 | 3 | 4 | 0 | 1 | 2 + 2 = 4 | no | 0 | 2 | 4 is not greater than 4, so raise left |
| 3 | 3 | 4 | 1 | 1 | — | — | 0 | 2 | Pointers met, done with largest = 4 |
| 4 | 2 | 3 | 0 | 1 | 2 + 2 = 4 | yes | 1 | 3 | The pair (2,2) with the 3 works, count it |
| 5 | 2 | 3 | 0 | 0 | — | — | 0 | 3 | Pointers met, loop ends |

Answer: **3**. Step 1 is the batch count: one comparison paid for two triangles at once.

Zero check to keep in your pocket: `[0,0,0]` gives `0 + 0 > 0`, which is false everywhere, so the
count stays 0.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 259 — 3Sum Smaller**: the mirror image. You count triples with sum **below** a target, so
  the batch count fires on the small side and you fix the smallest element. Only the side of the
  inequality that gets batched changes.
- **LC 923 — 3Sum With Multiplicity**: also counts instead of listing, but the target is exact, so
  frequency combinatorics beats two pointers there. Count values, not pairs.
- **LC 16 — 3Sum Closest**: the same fix-one-converge-two skeleton, minimising a distance instead
  of counting.
- **LC 1712 — Ways to Split Array Into Three Subarrays**: the same "count a whole range of valid
  partners in one shot" move, with the range found by two binary searches on a prefix-sum array.
  Binary search replaces the moving pointer, and the batch counting is identical.
- **LC 2824 — Count Pairs Whose Sum is Less than Target**: the two-element version. One converging
  pass with `count += right - left`. Free after this one.

---

## Q9. Peel packages off both ends of a shelf to hit a weight · LC 1658 — Minimum Operations to Reduce X to Zero

**The problem (as an interviewer would say it)**
Packages sit in a row on a shelf. You may only take one off the **leftmost** end or the
**rightmost** end, one at a time. You must remove packages whose weights add up to exactly a given
number. Return the fewest removals that achieves it, or -1 if it is impossible.

**Input / Output**
- Input: `nums`, an array of positive ints; `x`, the exact total to remove
- Output: the minimum count of removals, or -1
- Constraints: 1 <= n <= 100000, values 1..10000, 1 <= x <= 1000000000

**Example**
```
Input:  nums = [1,1,4,2,3], x = 5
Output: 2
Why:    remove the last two, 2 and 3, which sum to exactly 5.
```

**How to recognise it (under 2 minutes)**
- Removal is restricted to the two ends. That is the trigger phrase.
- **Whatever is left over is a contiguous middle block.** Write that down the moment you read
  "either end".
- Minimising the removed count is the same as maximising the kept length, since the two add to n.
- All values are at least 1, which is the licence to use a sliding window. Confirm it out loud.

**The idea in plain words**
Removing a prefix and a suffix always leaves a contiguous middle window. So restate the problem:

> minimise the count removed summing to `x`
> is the same as
> **maximise the length of a contiguous window summing to `total - x`**

*Key insight:* that inversion is the entire problem. An awkward two-ended removal turns into the
plain longest-window question from Day 1. The answer is then `n - bestLength`.

Call the window target `need = total - x`. If `need` is negative, return -1, because you cannot
remove more weight than the shelf holds.

Now slide. Move `right` forward adding weights. While `windowSum > need`, drop from the left. That
shrink is valid **only because every value is positive**. Dropping a positive value strictly
lowers the sum. So the loop terminates and can never skip past a match. Whenever
`windowSum == need`, record the length.

**Approach step by step**
1. Compute `total`, then `need = total - x`. If `need < 0`, return -1.
2. Set `left = 0`, `windowSum = 0`, `bestLength = -1`.
3. Move `right` across the array adding `nums[right]` to `windowSum`.
4. While `windowSum > need` and `left <= right`, subtract `nums[left]` and move `left` forward.
5. If `windowSum == need`, record `right - left + 1` as `bestLength` if it is bigger.
6. Return -1 if `bestLength` stayed -1, otherwise `n - bestLength`.

**Complexity**
- Time: O(n) because `left` and `right` each move forward at most n times.
- Space: O(1), just the running sum and two indices.
- Name the alternative: a prefix-sum hash map, LC 325 style, is required the moment negatives are
  allowed. That is precisely why LC 325 exists.

**Edge cases to say out loud**
- `x > total` -> `need` is negative -> return -1.
- `x == total` -> `need` is 0, so the empty window matches, `bestLength` becomes 0, and the answer
  is n. Remove everything. **This is the most missed case**, so initialise `bestLength` to -1 and
  let the equality branch set 0.
- No window matches, like `nums = [5,6,7,8,9]` with `x = 4` -> `need = 31` is unreachable -> -1.
- n = 1: `[1]` with `x = 1` gives 1. `[1]` with `x = 2` gives -1.
- Overflow: 100000 values at 10000 makes `total` up to 10^9, and `x` reaches 10^9 too, so use
  `long long` for `total`, `need` and `windowSum`. Doing `total - x` in `int` is asking for
  trouble.
- Guard `left <= right` in the shrink loop, so it cannot run past the right end when one single
  value already exceeds `need`.
- The constraint that every value is at least 1 is what licenses a window instead of a hash map.
  Confirm it aloud.

**C++ solution**
```cpp
class Solution {
public:
    int minOperations(vector<int>& nums, int x) {
        long long total = accumulate(nums.begin(), nums.end(), 0LL);

        // INVERSION: removing a prefix plus a suffix leaves a contiguous MIDDLE window.
        // Minimising removals that sum to x == maximising a window that sums to total - x.
        long long need = total - x;
        if (need < 0) return -1;               // cannot remove more than the array holds

        const int n = static_cast<int>(nums.size());
        long long windowSum = 0;
        int left = 0;
        int bestLength = -1;

        for (int right = 0; right < n; ++right) {
            windowSum += nums[right];

            // Every value is >= 1, so shrinking strictly lowers the sum. That is the ONLY
            // reason a plain window is valid here.
            while (windowSum > need && left <= right) {
                windowSum -= nums[left];
                ++left;
            }

            if (windowSum == need) {           // need == 0 legitimately gives length 0
                bestLength = max(bestLength, right - left + 1);
            }
        }

        return bestLength == -1 ? -1 : n - bestLength;
    }
};
```

**State-wise dry run**
Input: `nums = [1,1,4,2,3]`, `x = 5`, so `total = 11` and `need = 6`

| Step | right | nums[right] | windowSum | left | window | bestLength | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 1 | 0 | [1] | -1 | Under 6, keep growing |
| 2 | 1 | 1 | 2 | 0 | [1,1] | -1 | Under 6, keep growing |
| 3 | 2 | 4 | 6 | 0 | [1,1,4] | **3** | Hit 6 exactly, record length 3 |
| 4 | 3 | 2 | 8 | 0 | [1,1,4,2] | 3 | Over 6, must shrink |
| 5 | 3 | — | 7 | 1 | [1,4,2] | 3 | Dropped a 1, still over 6 |
| 6 | 3 | — | 6 | 2 | [4,2] | 3 | Dropped a 1, hit 6, length 2 does not beat 3 |
| 7 | 4 | 3 | 9 | 2 | [4,2,3] | 3 | Over 6, must shrink |
| 8 | 4 | — | 5 | 3 | [2,3] | 3 | Dropped the 4, now under 6, no match, scan ends |

Answer: **2**. The best kept window is step 3, `[1,1,4]` of length 3. Keeping the first three
means the removals are the suffix `2 + 3 = 5`, and `5 - 3 = 2` removals.

Second trace for the missed case: if `x == total` then `need = 0`. At `right = 0` the shrink loop
empties the window, `windowSum == 0` matches, `bestLength` becomes 0, and the answer is
`n - 0 = n`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 325 — Maximum Size Subarray Sum Equals k**: the same longest-window-with-a-given-sum, but
  **negatives are allowed**, so the window is invalid. Use a map from prefix sum to earliest
  index, which is Day 3's LC 525 machinery. Memorise the trigger: positive values means window,
  negatives means prefix hash.
- **LC 209 — Minimum Size Subarray Sum** (Day 1): the shortest-length sibling on positive values.
  There you record the length while the window is still valid and shrink greedily.
- **LC 3, LC 424, LC 1004**: the same shrinkable window with a different validity test. Listed to
  make the point that 1658's only difficulty was the **restatement**, not the loop.
- **LC 1234 — Minimum Swaps to Make Strings Balanced** and **LC 1888 — Minimum Number of Flips**:
  the same inversion habit, where "fix the ends" is restated as "find the best middle".
- Any "remove from either end" problem: the instant you see that phrasing, write down "what
  remains is a middle window" and re-derive the target from the total.

---

## 60-second recap

| LC | In one line |
|---|---|
| **11** | Record before moving, then drop the **shorter** wall. It caps every pair it could still form, and the width only shrinks. |
| **15** | Sort, fix the smallest, converge the rest. Dedup in **three** places: the fixed value, and both sides after a hit. |
| **42** | The **smaller** side is decided, because the other wall is already known to be tall enough. Carry a running max per side. |
| **75** | Three regions, three pointers, `scan <= high`. After swapping with the tail, **do not advance `scan`** — the arriving value is unexamined. |
| **167** | `right` was already the biggest partner for `left`, so if the sum is short, `left` is eliminated. Return **1-indexed**. |
| **881** | The heaviest must sail now, and the lightest is their best partner. `--heavy` is unconditional, bound is `light <= heavy`. |
| **80** | Compare against `nums[writeIndex - k]`, the written prefix, never the raw input, which is being overwritten. |
| **611** | Sorting leaves only `a + b > c`. Fix the **largest**, then `count += right - left` batches many triangles per comparison. |
| **1658** | Removing from both ends means keeping a middle window. Maximise a window summing to `total - x`, answer `n - bestLength`. |

**Two discipline reminders.** Dedup when you **list** results (15) and never dedup when you
**count** them (16, 611). Use `<` when a pair needs two distinct slots (11, 15, 42, 167, 611) and
`<=` when the meeting element still needs work (75, 881).

**Before bed:** log each problem in `PROGRESS.md` with your recognition time and a verdict of
AGAIN, OK or FAST.
**Tomorrow (Day 5):** monotonic stack, nine problems. It is the nearest-smaller and nearest-greater
family, which is LC 42 and LC 611 seen from the other side. LC 84 is the timed sim.
