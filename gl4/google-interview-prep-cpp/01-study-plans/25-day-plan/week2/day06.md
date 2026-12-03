# Day 6 (Mon Aug 17) — Binary Search on Index — 5 problems

**Problems:** LC 33, LC 34, LC 153 (**SIM**), LC 162, LC 4
**Read-only:** LC 74, LC 240, LC 81, LC 154
**Concepts folder:** `concepts/binary-search/`

Binary search bugs are almost never about the idea. They come from three mechanical decisions. Make
all three before writing the loop.

---

## The three decisions

### 1. The overflow-safe mid formula

```cpp
int mid = low + (high - low) / 2;      // safe: high - low cannot overflow when low <= high
// int mid = (low + high) / 2;         // unsafe: overflows once low + high passes INT_MAX
```

Write the safe form every time, even when the limits make the plain form fine. It costs nothing.

Note that `(high - low) / 2` rounds down. So `mid` leans toward `low`. That lean is exactly why
`high = mid` terminates and `low = mid` does not.

### 2. Choosing `while (low < high)` or `while (low <= high)`

Pick the loop by what you are looking for.

| You are looking for | Loop form | What the range means | Updates | How you return |
|---|---|---|---|---|
| An exact value that may be absent | `while (low <= high)` | closed `[low, high]`, still unsearched | `low = mid + 1` and `high = mid - 1` | return inside the loop, then -1 after it |
| A boundary that always exists | `while (low < high)` | candidates, and `high` is still possible | `low = mid + 1` and `high = mid` | after the loop `low == high` is the answer |

Three rules of thumb:

- If the answer is guaranteed to exist, use `low < high` and never return from inside. There is no
  "not found" case to report.
- If the target may be absent, use `low <= high`, so every index is tested and an empty range ends
  the loop.
- For a lower bound or upper bound, use the half-open form. Set `high = n`, not `n - 1`, so "past the
  end" is a representable answer.

### 3. Avoiding an infinite loop

The only failure is an iteration that does not shrink the range. Test it by hand with
`high = low + 1`, which makes `mid == low`.

| Loop | Update pair | With `high = low + 1` and `mid == low` | Verdict |
|---|---|---|---|
| `low < high` | `high = mid` and `low = mid + 1` | `high` drops to `low`, or `low` rises to `high` | safe |
| `low < high` | `high = mid - 1` and `low = mid` | `low` stays at `low`, no progress | infinite |
| `low <= high` | `high = mid - 1` and `low = mid + 1` | the range always shrinks by at least one | safe |
| `low <= high` | `high = mid` and `low = mid + 1` | at `low == high`, `high` is set to itself forever | infinite |

If you truly need `low = mid`, which is rare, bias `mid` upward so it can never equal `low`:

```cpp
int mid = low + (high - low + 1) / 2;   // rounds up, pairs with low = mid and high = mid - 1
```

**The ten-second audit before saying "done".** Does every branch shrink the range? Run the loop
mentally for `n == 1` and `n == 2`. Is the returned index bounds-checked before it is used.

---

## Q1. Looking up a reading in a log that wrapped around · LC 33 — Search in Rotated Sorted Array

**The problem (as an interviewer would say it)**
A ring buffer stores sensor readings in increasing order, but the writer wrapped around at some
point. So the array is two sorted runs, one after the other, with no duplicates. Find the index of a
given reading, in logarithmic time, or report -1 if it is absent.

**Input / Output**
- Input: `nums` (rotated sorted array of distinct ints), `target` (int)
- Output: index of `target`, or -1
- Constraints: 1 <= n <= 5000, values distinct, must run in O(log n)

**Example**
```
Input:  nums = [4,5,6,7,0,1,2], target = 0
Output: 4
Why:    the array is [4,5,6,7] followed by [0,1,2], and the 0 sits at index 4.
```

**How to recognise it (under 2 minutes)**
- "sorted then rotated" plus "O(log n)" plus an exact value to find.
- The target may be absent, so use the `low <= high` form.
- At any `mid`, at least one side is a clean sorted run.
- Knowing which side is sorted turns the step into a plain range check.

**The idea in plain words**
The array is two rising runs. Cut at `mid`. One of the two halves cannot contain the wrap point, so
that half is fully sorted.

**The which-half-is-sorted test:** if `nums[low] <= nums[mid]`, then `[low..mid]` is sorted.
Otherwise `[mid..high]` is sorted. The `<=` matters. When `low == mid`, a one-element left half is
trivially sorted, and a strict `<` would misclassify it.

Once you know the sorted half, check whether the target lies between that half's two endpoints. If it
does, search there. If it does not, search the other half. Always compare against the sorted half's
endpoints, never the wrapped half's.

**Approach step by step**
1. Set `low = 0` and `high = n - 1`, then loop while `low <= high`.
2. Return `mid` if `nums[mid]` equals the target.
3. Test `nums[low] <= nums[mid]` to find the sorted half.
4. Left sorted: go left when `nums[low] <= target && target < nums[mid]`, else go right.
5. Right sorted: go right when `nums[mid] < target && target <= nums[high]`, else go left.
6. Return -1 after the loop.

**Complexity**
- Time: O(log n) because each step drops half of the range.
- Space: O(1) because only three indices are kept.

**Edge cases to say out loud**
- One element, both a hit and a miss.
- Two elements, in both rotations.
- Rotation by zero, so the array is fully sorted. The left-sorted branch handles it.
- Target is the first or the last element.
- Target below every value, or above every value, gives -1.
- Target sits exactly at the wrap point, which is the minimum.
- Duplicates would break the O(1) side test. That is LC 81, see the notes below.

**C++ solution**
```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int low = 0, high = (int)nums.size() - 1;      // closed range, target may be absent

        while (low <= high) {
            const int mid = low + (high - low) / 2;
            if (nums[mid] == target) return mid;

            const bool leftHalfIsSorted = nums[low] <= nums[mid];   // '<=' covers low == mid

            if (leftHalfIsSorted) {
                const bool targetInLeftHalf = nums[low] <= target && target < nums[mid];
                if (targetInLeftHalf) high = mid - 1;
                else                  low  = mid + 1;
            } else {
                const bool targetInRightHalf = nums[mid] < target && target <= nums[high];
                if (targetInRightHalf) low  = mid + 1;
                else                   high = mid - 1;
            }
        }
        return -1;
    }
};
```

**State-wise dry run**
Input: `nums = [4,5,6,7,0,1,2]`, `target = 0`

| Step | low | high | mid | nums[mid] | Sorted half | Endpoints checked | Target inside? | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 7 | left `[4..7]` | is `4 <= 0 < 7` | no | Not in the sorted left, so move right |
| 2 | 4 | 6 | 5 | 1 | left `[0..1]` | is `0 <= 0 < 1` | yes | Inside the sorted left, so cut to `high = 4` |
| 3 | 4 | 4 | 4 | 0 | - | - | - | `nums[4]` equals the target, return 4 |

Answer: **4**. Step 3 found the target after two halvings.

Miss run, same array with `target = 3`:

| Step | low | high | mid | nums[mid] | Sorted half | Target inside? | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 7 | left `[4..7]` | no | 3 is below 4, so move right |
| 2 | 4 | 6 | 5 | 1 | left `[0..1]` | no | 3 is above 1, so move right |
| 3 | 6 | 6 | 6 | 2 | left `[2..2]` | no | 3 is above 2, so `low` becomes 7 |
| 4 | 7 | 6 | - | - | - | - | Range is empty, the loop ends |

Answer: **-1**. The range emptied at step 4 without a hit.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 81 — Search in Rotated Sorted Array II**: duplicates make the side test ambiguous, so shrink
  both ends by one when all three values are equal.
- **LC 153 — Find Minimum in Rotated Sorted Array** and **LC 154 — Find Minimum in Rotated Sorted
  Array II**: same wrapped geometry, but looking for the wrap point instead of a value.

---

## Q2. First and last order at one price · LC 34 — Find First and Last Position of Element in Sorted Array

**The problem (as an interviewer would say it)**
An exchange stores filled orders sorted by price. Many orders can share a price. Given a price,
report the index of its first order and the index of its last order, in logarithmic time. Report
`[-1,-1]` if that price has no orders.

**Input / Output**
- Input: `nums` (sorted array of ints, duplicates allowed), `target` (int)
- Output: `{firstIndex, lastIndex}`, or `{-1,-1}` if absent
- Constraints: 0 <= n <= 100000, values -1e9..1e9, must run in O(log n)

**Example**
```
Input:  nums = [5,7,7,8,8,10], target = 8
Output: [3,4]
Why:    the two 8s sit at indices 3 and 4.
```

**How to recognise it (under 2 minutes)**
- "first and last occurrence" -> two boundary searches, not one value search.
- Each boundary always exists as a position, even when the value does not.
- So use the half-open converging form for both.
- The count of occurrences is `upperBound - lowerBound`, which is a common follow-up.

**The idea in plain words**
Write both bounds by hand. `lowerBound` returns the first index whose value is at least the target.
`upperBound` returns the first index whose value is strictly greater than the target. Both return `n`
when no such index exists.

Both use `low = 0`, `high = n`, and `while (low < high)`. When `mid` fails the test, drop it with
`low = mid + 1`. When `mid` passes, keep it with `high = mid`. The only difference between the two
functions is `<` versus `<=` in the test.

*Key insight:* `lowerBound` gives a position, not a match. Check `firstIndex != n` and
`nums[firstIndex] == target` before trusting it. Only then is `upperBound(target) - 1` safe.

**Approach step by step**
1. Run `lowerBound` to get `firstIndex`.
2. If `firstIndex == n` or `nums[firstIndex] != target`, return `{-1,-1}`.
3. Run `upperBound` and subtract 1 to get `lastIndex`.
4. Return `{firstIndex, lastIndex}`.

**Complexity**
- Time: O(log n) because two independent halving searches run.
- Space: O(1) because only indices are kept.

**Edge cases to say out loud**
- Empty array -> `{-1,-1}`. The half-open form handles it with `low == high == 0`.
- Target absent but inside the value range, like `[1,3,5]` with target 4.
- Target below every value, or above every value.
- Every element equal to the target -> `{0, n-1}`.
- Exactly one occurrence -> the two indices are equal.
- Never read `nums[firstIndex]` before checking `firstIndex != n`.

**C++ solution**
```cpp
class Solution {
    // First index whose value is >= target. Returns values.size() if none exists.
    int lowerBound(const vector<int>& values, int target) {
        int low = 0, high = (int)values.size();     // half open, high == n is a valid answer
        while (low < high) {                        // converging form, no return inside
            const int mid = low + (high - low) / 2;
            if (values[mid] < target) low  = mid + 1;   // mid is too small, drop it
            else                      high = mid;       // mid may be the answer, keep it
        }
        return low;                                 // low == high == the boundary
    }

    // First index whose value is > target. Returns values.size() if none exists.
    int upperBound(const vector<int>& values, int target) {
        int low = 0, high = (int)values.size();
        while (low < high) {
            const int mid = low + (high - low) / 2;
            if (values[mid] <= target) low  = mid + 1;   // only change: '<=' instead of '<'
            else                       high = mid;
        }
        return low;
    }

public:
    vector<int> searchRange(vector<int>& nums, int target) {
        const int firstIndex = lowerBound(nums, target);

        const bool targetMissing = firstIndex == (int)nums.size() || nums[firstIndex] != target;
        if (targetMissing) return {-1, -1};        // bounds check before the read

        const int lastIndex = upperBound(nums, target) - 1;   // safe, the target exists
        return {firstIndex, lastIndex};
    }
};
```

**State-wise dry run**
Input: `nums = [5,7,7,8,8,10]`, `target = 8`

`lowerBound`, testing `values[mid] < 8`:

| Step | low | high | mid | nums[mid] | Test result | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 8 | `8 < 8` is false | Index 3 is a candidate, keep it with `high = 3` |
| 2 | 0 | 3 | 1 | 7 | `7 < 8` is true | Index 1 is too small, drop it with `low = 2` |
| 3 | 2 | 3 | 2 | 7 | `7 < 8` is true | Index 2 is too small, `low` becomes 3 |
| 4 | 3 | 3 | - | - | - | `low == high`, the boundary is 3 |

`upperBound`, testing `values[mid] <= 8`:

| Step | low | high | mid | nums[mid] | Test result | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 8 | `8 <= 8` is true | Not past the 8s yet, `low` becomes 4 |
| 2 | 4 | 6 | 5 | 10 | `10 <= 8` is false | Index 5 is past the 8s, keep it with `high = 5` |
| 3 | 4 | 5 | 4 | 8 | `8 <= 8` is true | Still an 8, `low` becomes 5 |
| 4 | 5 | 5 | - | - | - | `low == high`, the boundary is 5 |

Answer: **[3,4]**. `nums[3]` is 8, so the target exists, and `lastIndex` is `5 - 1 = 4`. The
occurrence count is `5 - 3 = 2`.

Absent run: `target = 6` gives `lowerBound = 1`, and `nums[1]` is 7, so the answer is `[-1,-1]`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 658 — Find K Closest Elements**: binary search the window start over `[0, n-k]`, comparing
  `x - nums[mid]` against `nums[mid+k] - x`.

---

### 45-min SIM — do this one as a full timed interview

Clarify first: how many rotations, are duplicates allowed, is the array guaranteed non-empty, must it
be O(log n). Then write examples, including the non-rotated case. State the invariant and the
complexity before typing code. Code it, dry run it, then sweep `n == 1`, `n == 2`, and rotation zero.
Budget: 5 clarify, 5 approach, 15 code, 15 dry run and edges and the LC 154 follow-up, 5 spare.

## Q3. Finding where the wrapped log starts · LC 153 — Find Minimum in Rotated Sorted Array

**The problem (as an interviewer would say it)**
A ring buffer of distinct readings was written in increasing order and wrapped around once. So the
array rises, drops once, then rises again. Find the smallest value, which is the reading right after
the drop, in logarithmic time.

**Input / Output**
- Input: `nums` (rotated sorted array of distinct ints)
- Output: the minimum value
- Constraints: 1 <= n <= 5000, values distinct, must run in O(log n)

**Example**
```
Input:  nums = [4,5,6,7,0,1,2]
Output: 0
Why:    the drop happens between the 7 and the 0.
```

**How to recognise it (under 2 minutes)**
- The answer always exists, so this is a boundary search, not a value search.
- Use `low < high` and never return from inside the loop.
- There are two rising runs, and the answer is the first element of the second run.
- Comparing `mid` against `high` is a complete two-way test.

**The idea in plain words**
Hold this invariant: the minimum is always inside `[low, high]`.

If `nums[mid] > nums[high]`, then `mid` sits in the earlier, higher run. Everything up to `mid` is
also in that run, so the drop is strictly to the right. Set `low = mid + 1`.

Otherwise `nums[mid] < nums[high]`, because there are no duplicates. Then `mid` sits in the same run
as `high`, so the minimum is at `mid` or to its left. Set `high = mid` and keep `mid` as a candidate.

*Key insight:* compare `mid` against `high`, not against `low`. `nums[mid] > nums[high]` is true
exactly when the drop lies in `(mid, high]`. Comparing against `nums[low]` cannot tell "not rotated"
from "rotated past mid" without an extra early-exit check.

Termination: with `high = low + 1`, `mid` is `low`, so either `low` rises to `high` or `high` drops to
`low`. Both end the loop.

**Approach step by step**
1. Set `low = 0` and `high = n - 1`.
2. Loop while `low < high`.
3. If `nums[mid] > nums[high]`, set `low = mid + 1`.
4. Otherwise set `high = mid`.
5. Return `nums[low]`, since `low == high`.

**Complexity**
- Time: O(log n) because each step drops half of the range.
- Space: O(1) because only indices are kept.

**Edge cases to say out loud**
- Not rotated at all, like `[1,2,3,4,5]`. Every step takes the else branch and returns `nums[0]`.
- One element -> the loop body never runs, so `nums[0]`.
- Two elements, in both rotations.
- Rotated by `n-1`, like `[2,3,4,5,1]`, where the minimum is last.
- Only `nums[mid]` and `nums[high]` are read, and `mid <= high` always holds.
- Follow-up to volunteer: with duplicates, LC 154 allows `nums[mid] == nums[high]`, which carries no
  information. The fix is `--high`, which degrades to O(n) on input like `[1,1,1,1]`. No
  comparison-based method can guarantee O(log n) there.

**C++ solution**
```cpp
class Solution {
public:
    int findMin(vector<int>& nums) {
        int low = 0, high = (int)nums.size() - 1;

        // The answer always exists, so never return from inside the loop.
        while (low < high) {
            const int mid = low + (high - low) / 2;
            if (nums[mid] > nums[high]) {
                low = mid + 1;      // mid is in the higher run, the drop is further right
            } else {
                high = mid;         // mid is in the lower run, so keep it as a candidate
            }
        }
        return nums[low];           // low == high
    }
};
```

**State-wise dry run**
Input: `nums = [4,5,6,7,0,1,2]`

| Step | low | high | mid | nums[mid] | nums[high] | Test `mid > high` | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 7 | 2 | true | 7 is in the higher run, so the drop is to the right |
| 2 | 4 | 6 | 5 | 1 | 2 | false | 1 shares a run with 2, so keep `mid` as `high = 5` |
| 3 | 4 | 5 | 4 | 0 | 1 | false | 0 shares a run with 1, so `high` becomes 4 |
| 4 | 4 | 4 | - | - | - | - | `low == high`, the loop ends |

Answer: **0**. The range collapsed onto index 4 at step 4, and `nums[4]` is 0.

Non-rotated run, `nums = [1,2,3]`:

| Step | low | high | mid | nums[mid] | nums[high] | Test `mid > high` | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 2 | 1 | 2 | 3 | false | Already sorted, so move `high` left to 1 |
| 2 | 0 | 1 | 0 | 1 | 2 | false | Still sorted, so `high` becomes 0 |
| 3 | 0 | 0 | - | - | - | - | `low == high`, the loop ends |

Answer: **1**. The else branch alone handles a non-rotated array.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 154 — Find Minimum in Rotated Sorted Array II**: identical loop plus a third branch, where
  `nums[mid] == nums[high]` leads to `--high`.

---

## Q4. Any hill top on a ridge of signal strengths · LC 162 — Find Peak Element

**The problem (as an interviewer would say it)**
A drive-through scan records signal strength at evenly spaced points. No two neighbouring readings
are equal. Return the index of any point stronger than both of its neighbours. Treat anything outside
the array as negative infinity. It must run in logarithmic time.

**Input / Output**
- Input: `nums` (array of ints, no two adjacent values equal)
- Output: the index of any peak
- Constraints: 1 <= n <= 1000, values -2^31..2^31-1, must run in O(log n)

**Example**
```
Input:  nums = [1,2,1,3,5,6,4]
Output: 5
Why:    index 5 holds 6, which beats the 5 before it and the 4 after it. Index 1 is also valid.
```

**How to recognise it (under 2 minutes)**
- "O(log n)" on an unsorted array is the giveaway.
- You are not searching for a value, you are walking uphill.
- Any peak is acceptable, which makes a local decision safe.
- The answer always exists, so use `low < high` with no return inside.

**The idea in plain words**
Compare `nums[mid]` with `nums[mid + 1]` and always move toward the higher neighbour.

*Key insight:* a peak always exists in the current range. Treat `nums[-1]` and `nums[n]` as negative
infinity. If the step at `mid` goes uphill, then the rise starting at `mid + 1` must stop before the
end, because the value past the end is negative infinity. So a peak lies in `[mid + 1, high]`. A
downhill step means a peak lies in `[low, mid]`. The invariant holds every step, and when the range
collapses to one index, that index is a peak.

`mid + 1` is always in range. `low < high` gives `mid < high`, so `mid + 1 <= high`.

**Approach step by step**
1. Set `low = 0` and `high = n - 1`.
2. Loop while `low < high`.
3. If `nums[mid] < nums[mid + 1]`, the slope goes up, so set `low = mid + 1`.
4. Otherwise set `high = mid`, keeping `mid` as a candidate.
5. Return `low`, since `low == high`.

**Complexity**
- Time: O(log n) because each step drops half of the range.
- Space: O(1) because only indices are kept.

**Edge cases to say out loud**
- One element -> return 0, since the loop never runs.
- Two elements -> returns the larger index, in both orders.
- Strictly rising -> answer is `n-1`. Strictly falling -> answer is 0. Both are edge peaks.
- Several peaks -> returning any one is fine.
- Never read `nums[mid - 1]`. The one-sided test is enough and avoids a second bounds worry.
- Adjacent values are never equal, so there is no flat plateau. A plateau would break the O(log n)
  claim.

**C++ solution**
```cpp
class Solution {
public:
    int findPeakElement(vector<int>& nums) {
        int low = 0, high = (int)nums.size() - 1;

        // Invariant: [low, high] always contains a peak, using nums[-1] = nums[n] = -infinity.
        while (low < high) {
            const int mid = low + (high - low) / 2;   // low < high, so mid + 1 is in range
            const bool slopeGoesUp = nums[mid] < nums[mid + 1];

            if (slopeGoesUp) low  = mid + 1;   // a peak must exist strictly to the right
            else             high = mid;       // downhill, so mid itself may be the peak
        }
        return low;                            // low == high
    }
};
```

**State-wise dry run**
Input: `nums = [1,2,1,3,5,6,4]`

| Step | low | high | mid | nums[mid] | nums[mid+1] | Slope | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | 3 | 5 | up | Rising, so a peak lies to the right, `low = 4` |
| 2 | 4 | 6 | 5 | 6 | 4 | down | Falling, so index 5 may be the peak, `high = 5` |
| 3 | 4 | 5 | 4 | 5 | 6 | up | Rising, so `low` becomes 5 |
| 4 | 5 | 5 | - | - | - | - | `low == high`, the loop ends |

Answer: **5**. `nums[5]` is 6, which beats the 5 on its left and the 4 on its right.

Monotone run, `nums = [1,2,3]`:

| Step | low | high | mid | nums[mid] | nums[mid+1] | Slope | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 2 | 1 | 2 | 3 | up | Rising, so `low` becomes 2 |
| 2 | 2 | 2 | - | - | - | - | `low == high`, the loop ends |

Answer: **2**. The last index is a peak, because the value past the end counts as negative infinity.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 852 — Peak Index in a Mountain Array**: exactly the same loop, with a single peak guaranteed.
- **LC 1095 — Find in Mountain Array**: run LC 852 to locate the peak, then two ordinary binary
  searches on the rising and falling halves, within the API call budget.

---

## Q5. Median pay across two sorted payrolls · LC 4 — Median of Two Sorted Arrays

**The problem (as an interviewer would say it)**
Two departments each hand you their salaries, already sorted. You need the median salary of the two
lists combined, without merging them. It must run in time logarithmic in the size of the smaller
list.

**Input / Output**
- Input: `nums1` and `nums2`, both sorted arrays of ints
- Output: the median of the combined list, as a double
- Constraints: 0 <= each size <= 1000, combined size >= 1, values -1e6..1e6

**Example**
```
Input:  nums1 = [1,3], nums2 = [2]
Output: 2.0
Why:    the combined list is [1,2,3], and its middle value is 2.
```

**How to recognise it (under 2 minutes)**
- "median of two sorted arrays" with a log bound on the smaller size.
- Merging until halfway is O(m+n), so it misses the bound.
- You are not searching for a value, you are searching for a cut.
- One cut position decides the other by arithmetic, so there is only one unknown.

**The idea in plain words**
Cut both arrays into a left part and a right part. A valid cut has two properties. The two left parts
together hold exactly half of all elements. And every element on the left is at most every element on
the right. At a valid cut, the median comes from the values touching the cut.

*Key insight:* only one cut is free. Let `leftSideSize = (m + n + 1) / 2`. If the short array gives
`shortCut` elements to the left, then the long array must give `leftSideSize - shortCut`. So binary
search only `shortCut`, over `[0, m]`.

Always search the shorter array. That bounds the work by `log min(m, n)`, and it also guarantees the
derived cut stays in range. With `m <= n`, `longCut <= leftSideSize <= n` and
`longCut >= leftSideSize - m >= 0`.

**The sentinels.** An empty side has no value to compare. So treat the value left of an empty left
side as negative infinity, and the value right of an empty right side as positive infinity. That
makes both tests total, with no special cases for empty arrays or extreme cuts.

**The feasibility test.** If `shortLeft > longRight`, the cut took too much from the short array, so
move left. If `longLeft > shortRight`, it took too little, so move right. Otherwise the cut is valid.

At a valid cut, `maxLeft = max(shortLeft, longLeft)`. The `+1` in `leftSideSize` puts an odd median on
the left, so an odd total returns `maxLeft`. An even total averages `maxLeft` with
`min(shortRight, longRight)`.

**Approach step by step**
1. If the first array is longer, call again with the arguments swapped.
2. Compute `leftSideSize = (m + n + 1) / 2`.
3. Binary search `shortCut` over `[0, m]` with `low <= high`, and derive `longCut`.
4. Read the four values around the cuts, using sentinels for empty sides.
5. Move the range on a failing test, or return the median at a valid cut.

**Complexity**
- Time: O(log min(m, n)) because only the shorter array's cut is searched.
- Space: O(1) apart from one recursive swap frame.

**Edge cases to say out loud**
- One array empty -> `shortCut` is always 0, and the sentinels carry the answer.
- Fully disjoint ranges, like `[1,2]` and `[3,4]` -> the cut lands at `0` or at `m`.
- Odd total versus even total, handled by `leftSideSize` plus the parity branch.
- Equal sizes, and single-element arrays.
- Use sentinels near plus or minus 2e9, not `LLONG_MIN` and `LLONG_MAX`. The extremes would overflow
  when added in the even branch.
- Return a double. Divide by `2.0`, never by `2`.
- Say out loud that merging halfway is O(m+n) and misses the required bound.

**C++ solution**
```cpp
class Solution {
    static constexpr long long NEGATIVE_INFINITY = -2'000'000'000LL;  // outside the value range,
    static constexpr long long POSITIVE_INFINITY =  2'000'000'000LL;  // small enough to add safely

    // Largest value left of a cut, or negative infinity when that side is empty.
    static long long leftOfCut(const vector<int>& values, int cut) {
        return cut == 0 ? NEGATIVE_INFINITY : (long long)values[cut - 1];
    }

    // Smallest value right of a cut, or positive infinity when that side is empty.
    static long long rightOfCut(const vector<int>& values, int cut) {
        return cut == (int)values.size() ? POSITIVE_INFINITY : (long long)values[cut];
    }

public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);

        const vector<int>& shortArray = nums1;      // searching the shorter array keeps longCut valid
        const vector<int>& longArray  = nums2;
        const int shortCount = shortArray.size();
        const int longCount  = longArray.size();
        const int leftSideSize = (shortCount + longCount + 1) / 2;  // '+1' puts an odd median left

        int low = 0, high = shortCount;             // how many short-array elements go left
        while (low <= high) {
            const int shortCut = low + (high - low) / 2;
            const int longCut  = leftSideSize - shortCut;           // forced by arithmetic

            const long long shortLeft  = leftOfCut(shortArray, shortCut);
            const long long shortRight = rightOfCut(shortArray, shortCut);
            const long long longLeft   = leftOfCut(longArray, longCut);
            const long long longRight  = rightOfCut(longArray, longCut);

            if (shortLeft > longRight) {
                high = shortCut - 1;                // took too many from the short array
            } else if (longLeft > shortRight) {
                low = shortCut + 1;                 // took too few from the short array
            } else {                                // valid cut: every left value <= every right value
                const long long maxLeft = max(shortLeft, longLeft);
                if ((shortCount + longCount) % 2 == 1) return (double)maxLeft;

                const long long minRight = min(shortRight, longRight);
                return (maxLeft + minRight) / 2.0;
            }
        }
        return 0.0;                                 // unreachable for sorted inputs
    }
};
```

**State-wise dry run**
Input: `nums1 = [1,3]`, `nums2 = [2]`. The first array is longer, so they swap. Now
`shortArray = [2]`, `longArray = [1,3]`, `shortCount = 1`, `longCount = 2`, `leftSideSize = 2`.

| Step | low | high | shortCut | longCut | shortLeft | shortRight | longLeft | longRight | Test | What happened |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | 2 | -inf | 2 | 3 | +inf | `longLeft 3 > shortRight 2` | Took too few from the short array, `low = 1` |
| 2 | 1 | 1 | 1 | 1 | 2 | +inf | 1 | 3 | both tests fail | Valid cut, left is `{2,1}` and right is `{3}` |

Answer: **2.0**. `maxLeft` is `max(2,1) = 2`, and the total of 3 is odd, so the median is 2.

Second run, even total with disjoint ranges: `nums1 = [1,2]`, `nums2 = [3,4]`. No swap,
`leftSideSize = 2`.

| Step | low | high | shortCut | longCut | shortLeft | shortRight | longLeft | longRight | Test | What happened |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 2 | 1 | 1 | 1 | 2 | 3 | 4 | `longLeft 3 > shortRight 2` | Took too few from the short array, `low = 2` |
| 2 | 2 | 2 | 2 | 0 | 2 | +inf | -inf | 3 | both tests fail | Valid cut, left is `{1,2}` and right is `{3,4}` |

Answer: **2.5**. `maxLeft` is 2, `minRight` is 3, and the total of 4 is even, so `(2 + 3) / 2.0`.

Empty-array check: `nums1 = []` and `nums2 = [1]` gives `leftSideSize = 1`, `shortCut = 0`,
`longCut = 1`. The sentinels make the cut valid, `maxLeft` is 1, and the odd total returns 1.0.

**Same pattern, small change (submit these on LeetCode too)**
- No new problem in this list. The "search one degree of freedom and derive the rest" idea is what
  Day 7's binary-search-on-answer problems generalise.

---

## Read-only template notes (do not code today)

**LC 74 and LC 240 — Search a 2D Matrix I and II.** Two different structures, so two different
algorithms. Telling them apart is the whole exercise.

- **LC 74** has each row sorted, and every value in a row below the first value of the next row. So
  the matrix is one sorted array in disguise. Flatten the index: search `[0, rows*cols - 1]` and read
  `matrix[mid / cols][mid % cols]`. O(log(rows*cols)). Divide by the column count. Swapping the two
  counts here is the classic bug.
- **LC 240** has rows sorted and columns sorted, but rows may overlap, so flattening is invalid. Walk
  a staircase from the top-right corner. If the value equals the target you are done. If it is too
  big, the whole column is too big, so move left. Otherwise the whole row is too small, so move down.
  O(rows + cols). Bottom-left works the same way. Top-left and bottom-right do not, because from
  there neither move is forced.

**LC 81 and LC 154 — rotated arrays with duplicates.** Duplicates destroy the O(1) test for which
half is sorted, because `nums[low] == nums[mid] == nums[high]` says nothing. The fix in both problems
is to detect that case and shrink by one.

- **LC 81** searches for a value. Before the usual branches, add
  `if (nums[low] == nums[mid] && nums[mid] == nums[high]) { ++low; --high; continue; }`.
- **LC 154** finds the minimum. Keep the Day 6 `mid` against `high` loop and add a third branch,
  `else if (nums[mid] == nums[high]) --high;`. It is safe, because when those two are equal, `high` is
  never the only index holding the answer.
- Both are O(n) in the worst case, on input like `[1,1,1,1]`. No comparison-based method does better.
  Say that rather than claiming O(log n).

---

## 60-second recap

**Always** write `int mid = low + (high - low) / 2;` and never `(low + high) / 2`.

**`mid` rounds down**, so `high = mid` terminates and `low = mid` does not. If you need `low = mid`,
switch to `mid = low + (high - low + 1) / 2`.

| Looking for | Loop | Updates | Return |
|---|---|---|---|
| Exact value, may be absent | `while (low <= high)` | `high = mid - 1` and `low = mid + 1` | inside the loop, then -1 |
| Boundary, always exists | `while (low < high)` | `high = mid` and `low = mid + 1` | `low == high` after the loop |

**Never** pair `low <= high` with `high = mid`. It loops forever once `low == high`. Hand-run
`high = low + 1` and check that every branch shrinks the range.

| LC | The one thing to remember |
|---|---|
| 33 | `nums[low] <= nums[mid]` means the left half is sorted. The `<=` covers `low == mid`. |
| 33 | Range-test only against the sorted half's two endpoints. |
| 34 | Hand-written bounds, half-open `high = n`, and the only difference is `<` versus `<=`. |
| 34 | Check `firstIndex != n && nums[firstIndex] == target` before reading. Count is `upper - lower`. |
| 153 | `nums[mid] > nums[high]` means `low = mid + 1`, else `high = mid`. Compare against `high`. |
| 162 | `nums[mid] < nums[mid+1]` means `low = mid + 1`, else `high = mid`. `mid+1` is always in range. |
| 4 | Search the shorter array. `leftSideSize = (m+n+1)/2` and `longCut = leftSideSize - shortCut`. |
| 4 | Sentinels near plus or minus 2e9. Odd total returns `maxLeft`, even averages with `minRight`. |

**Read-only:** LC 74 flattens with `mid / cols` and `mid % cols`. LC 240 walks a staircase from the
top-right in O(rows + cols). LC 81 and LC 154 shrink a boundary on ties, giving O(n) worst case.
