# Day 4 (Sat Aug 15) — Two Pointers — 9 problems (weekend load)

**Concepts:** `concepts/two-pointers/`

**Warm-up (10 min):** re-derive LC 560 from memory — prefix→count map, why `{0:1}`, why you query before inserting. Then state, without notes, the difference between 560's map value and 523's.

---

## The one idea behind today

A two-pointer solution is legitimate only when you can **prove that moving a pointer discards nothing you needed**. Every problem below is a different version of that proof. Learn the proofs, not the loops — an interviewer's follow-up is always "why is that correct?"

Four shapes, and the trigger for each:

| Shape | Trigger | Today |
|---|---|---|
| **Converging** (`left`/`right` inward) | sorted array + pair/triple target, or a width×height tradeoff | 11, 15, 42, 167, 611, 881 |
| **Same-direction read/write** | in-place filter or compaction, output ⊆ input, O(1) space | 80 |
| **Three-region partition** | classify into a small fixed number of buckets in one pass | 75 |
| **Window** (after an inversion) | "min/max removed from the ends" ⇒ restate as a *contiguous middle* | 1658 |

Sortedness is the usual enabler, but **sorting destroys indices**. Before you sort, ask: does the answer need original indices? (167 returns indices but is *given* sorted; 15 returns values so sorting is free; 1 Two Sum returns indices on an unsorted array — that's why it's a hash problem, not a two-pointer one.)

---

## LC 11 — Container With Most Water

**Recognize (target <2 min):**
Maximize `min(h[i], h[j]) × (j − i)` — a product of a **height term you can't control** and a **width term that only shrinks**. `O(n²)` pairs, but the "shorter wall is useless" exchange argument collapses it to one converging pass. Not sortable: the indices *are* the geometry.

**Plan (say aloud before coding):**
- Start `left = 0`, `right = n−1` — the maximum possible width. Record `min(h[left], h[right]) × (right − left)`.
- **Move the shorter wall inward. Proof:** suppose `h[left] < h[right]`. Any pair still involving `left` has width strictly less than `right − left` and height at most `h[left]` (the min is capped by the shorter wall no matter what the partner is). So every remaining pair using `left` is `≤` the area you just recorded ⇒ discarding `left` loses nothing. Symmetric if `right` is shorter.
- On a tie, moving either is safe (both walls are capped identically) — pick one and say so.
- Each step decreases the width by exactly 1, so the loop runs `n−1` times: **O(n) time, O(1) space**.
- Contrast with 42 out loud: same converging skeleton, but 42 accumulates *per-index* water while 11 takes a single *global max* — that's why 42 needs running side-maxima and 11 doesn't.

**Edge cases to state:**
- `n == 2` → the only pair; loop runs once.
- `n < 2` → area 0 (guarded by `left < right`).
- Zero heights (`[0,0]`, `[0,5,0]`) → 0; nothing divides, so no special case.
- All equal heights → answer is the widest pair, i.e. the very first computation; verifies you record *before* moving.
- Strictly increasing or strictly decreasing (`[1,2,3,4,5]`) → the answer is again the first pair; a good check that you're not accidentally moving the *taller* wall.
- Overflow: `n ≤ 10⁵`, `h ≤ 10⁴` ⇒ max area `10⁹`, fits `int` — but say the number rather than assuming.

**C++ reference:**

```cpp
class Solution {
public:
    int maxArea(vector<int>& height) {
        int left = 0, right = static_cast<int>(height.size()) - 1;
        int best = 0;

        while (left < right) {
            int shorterWall = min(height[left], height[right]);
            best = max(best, shorterWall * (right - left));   // record BEFORE moving

            // The shorter wall caps every pair it could still form, and width only shrinks
            // from here -> that wall can never beat what we just recorded. Discard it.
            if (height[left] < height[right]) ++left;
            else                              --right;
        }
        return best;
    }
};
```

**Dry run:** `height = [1,8,6,2,5,4,8,3,7]`.
`(0,8)`: `min(1,7)×8 = 8`, left is shorter → `left=1`. `(1,8)`: `min(8,7)×7 = 49` → **best 49**, right shorter → `right=7`. `(1,7)`: `min(8,3)×6 = 18`, right shorter → `right=6`. `(1,6)`: `min(8,8)×5 = 40`, tie → move one.
Nothing later exceeds 49. Answer **49**. ✓

**Unlocks:**
- **42 Trapping Rain Water** — same converging skeleton; delta is that you sum water at *every* index, which forces you to carry `leftMax`/`rightMax` (see below).
- **1793 Max Score of a Good Subarray** — expand outward from `k` instead of inward from the ends, always stepping toward the **taller** neighbour; delta is direction reversal plus the fixed-index constraint. Same exchange argument.
- **2517 Maximum Tastiness of Candy Basket** — the "maximize a min" cousin that is *not* two pointers: binary search on the answer + greedy feasibility. Recognizing that it *isn't* this pattern is the drill.

---

### 45-min SIM

> Do LC 15 as a full interview. Clarify (duplicates in input? are `[-1,0,1]` and `[0,1,-1]` the same triple? output order?) → examples → approach + complexity **before typing** → code → dry run → edge sweep. The interview here is **dedup discipline**, not the two-pointer loop.

## LC 15 — 3Sum

**Recognize (target <2 min):**
`k`-sum with `k = 3`, returning **values not indices**, and the output must contain **no duplicate triples**. Values-not-indices ⇒ sorting is free ⇒ sort, then reduce to `n` instances of 2Sum-on-sorted (LC 167). The generic recipe: **k-sum = fix one element, recurse into (k−1)-sum; base case k=2 is a converging two-pointer.**

**Plan (say aloud before coding):**
- Sort ascending — `O(n log n)`, dominated by the `O(n²)` main loop anyway.
- Outer loop fixes `i` as the **smallest** element of the triple. Inner converging pointers `left = i+1`, `right = n−1` hunt for `−nums[i]`.
- Move `left` up when the sum is too small, `right` down when too big — valid because the array is sorted, so those are the only directions that can help.
- **Dedup, three separate places — state all three:**
  1. `if (i > 0 && nums[i] == nums[i-1]) continue;` — a repeated fixed element regenerates the exact same triple set.
  2. After recording a hit, advance `left` past **all** copies of its value.
  3. And pull `right` back past **all** copies of its value.
  Steps 2 and 3 are both needed: skipping only one still emits `[-1,-1,2]` twice on `[-1,-1,-1,2,2]`-shaped input.
- **Early exit:** `if (nums[i] > 0) break;` — once the smallest of the triple is positive, the sum can't be 0. Cheap, and shows you're thinking about pruning.
- Complexity: **O(n²) time**, `O(1)` extra space beyond the output (sorting in place; `O(log n)` stack for the sort).
- Why not a hash set of sorted triples? It works but costs `O(n²)` memory and hides the real skill. Mention it, then don't do it.

**Edge cases to state:**
- `n < 3` → empty result (the loop bound `i + 2 < n` covers it).
- All zeros `[0,0,0,0]` → exactly one triple `[0,0,0]`; the single strongest dedup test.
- No solution at all (`[1,2,3]`) → empty vector, not a null.
- Many duplicates `[-2,0,0,2,2]` → `[-2,0,2]` once.
- All positive or all negative → empty; the `break` catches the all-positive half immediately.
- Overflow: `|nums[i]| ≤ 10⁵`, so a 3-sum reaches `3·10⁵` — fits `int`, but for **18 4Sum** (`4·10⁹`) it does **not**, so write `long long` in the comparison now and the habit carries over.

**C++ reference:**

```cpp
class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());            // values-only output => sorting is free
        int n = static_cast<int>(nums.size());
        vector<vector<int>> result;

        for (int i = 0; i + 2 < n; ++i) {
            if (nums[i] > 0) break;                // smallest element positive => sum can't be 0
            if (i > 0 && nums[i] == nums[i - 1])   // DEDUP 1: same fixed element => same triples
                continue;

            int left = i + 1, right = n - 1;
            while (left < right) {
                long long sum = static_cast<long long>(nums[i]) + nums[left] + nums[right];

                if (sum < 0) {
                    ++left;                        // sorted: only a bigger value can help
                } else if (sum > 0) {
                    --right;                       // sorted: only a smaller value can help
                } else {
                    result.push_back({nums[i], nums[left], nums[right]});

                    int leftValue = nums[left], rightValue = nums[right];
                    // DEDUP 2 and 3: skip every copy on BOTH sides, or the triple repeats
                    while (left < right && nums[left]  == leftValue)  ++left;
                    while (left < right && nums[right] == rightValue) --right;
                }
            }
        }
        return result;
    }
};
```

**Dry run:** `nums = [-1,0,1,2,-1,-4]` → sorted `[-4,-1,-1,0,1,2]`.
`i=0 (−4)`: sums max out at `−4+1+2 = −1 < 0`, `left` walks to `right`, nothing.
`i=1 (−1)`: `(-1,-1,2)=0` → record, skip dups both sides → `left=3, right=4`; `(-1,0,1)=0` → record.
`i=2 (−1)`: **skipped by DEDUP 1**. `i=3 (0)`: `0+1+2=3>0` → `right--` → loop ends.
Answer `[[-1,-1,2],[-1,0,1]]`. ✓

**Unlocks:**
- **16 3Sum Closest** — identical loop, but instead of testing `sum == 0` you track `min |sum − target|` and **never** dedup (a duplicate triple can't hurt a min). Delta: drop the dedup, add the best-diff tracker, and you may `return` immediately on an exact hit.
- **18 4Sum** — one more nested fixed loop (`i`, then `j`), dedup at **both** levels with the same `j > i+1 && nums[j] == nums[j-1]` guard. Delta: `O(n³)`, and the sum genuinely overflows `int` (`4 × 10⁹`) ⇒ `long long` is mandatory, plus two prunes: `nums[i]+nums[i+1]+nums[i+2]+nums[i+3] > target ⇒ break` and `nums[i]+nums[n-3]+nums[n-2]+nums[n-1] < target ⇒ continue`.
- **923 3Sum With Multiplicity** — count triples instead of listing them, so **duplicates now matter**: count frequencies and do combinatorics per distinct value triple (`C(c,3)` when all three values are equal, `C(c,2)·c'` when two are, `c·c'·c''` when all distinct), mod `10⁹+7`. Delta: dedup inverts into counting — the exact opposite discipline from 15.
- **259 3Sum Smaller** — `sum < target` ⇒ every `left' ∈ (left, right)` also works, so `count += right − left` and `--right`. Same batch-counting move as 611 below.
- **1 Two Sum** — the contrast: indices required on an **unsorted** array ⇒ sorting is illegal ⇒ hash map, not two pointers. Say why.

---

## LC 42 — Trapping Rain Water

**Recognize (target <2 min):**
Water above index `i` is `min(maxLeft(i), maxRight(i)) − height[i]`, clamped at 0. Per-index answer depending on **prefix max and suffix max** ⇒ three options: two prefix arrays (`O(n)` space), a monotonic stack (D5), or **two pointers with running side maxima** (`O(1)` space). Lead with the two-pointer version, name the other two.

**Plan (say aloud before coding):**
- Maintain `leftMax = max(height[0..left])` and `rightMax = max(height[right..n-1])` as the loop invariant.
- **The side-maxima argument (this is the whole problem):** whichever side has the *smaller* current bar is the side whose water level is already fully determined. If `height[left] <= height[right]`, then `rightMax >= height[right] >= height[left]`, so the true limiter at `left` is `leftMax`, not `rightMax` — even though you have not yet seen the rest of the array. So you can safely commit `leftMax − height[left]` and advance `left`. Symmetric on the other side.
- Update the max on the side you're about to consume **before** adding water, so `leftMax >= height[left]` always holds and the contribution is never negative.
- Advance exactly one pointer per iteration ⇒ `n` iterations: **O(n) time, O(1) space**.
- Contrast with 11 aloud: 11 keeps a global max and needs no history; 42 accumulates and therefore needs the two running maxima.

**Edge cases to state:**
- Empty or `n < 3` → 0 (the `left < right` guard handles it; `right = −1` for empty is harmless because the loop body never runs).
- Monotone input (`[1,2,3,4]` or `[4,3,2,1]`) → 0; water needs a bar on both sides.
- Flat input (`[3,3,3]`) → 0.
- Leading and trailing zeros (`[0,0,2,0,0]`) → 0; nothing traps outside the walls.
- A deep single basin (`[5,0,5]`) → 5; the smallest case that actually holds water — use it as your dry-run seed.
- Overflow: `n ≤ 2·10⁴`, `height ≤ 10⁵` ⇒ up to `2·10⁹`, which **exceeds `int`**. Say it. (LeetCode's answer fits, but the bound doesn't — accumulate in `long long` or state the bound explicitly.)

**C++ reference:**

```cpp
class Solution {
public:
    int trap(vector<int>& height) {
        int left = 0, right = static_cast<int>(height.size()) - 1;
        int leftMax = 0, rightMax = 0;
        long long water = 0;

        // Invariant: leftMax  == max(height[0 .. left])
        //            rightMax == max(height[right .. n-1])
        while (left < right) {
            if (height[left] <= height[right]) {
                // rightMax >= height[right] >= height[left], so the limiter at `left`
                // is leftMax -- decided, even though the middle is still unseen.
                leftMax = max(leftMax, height[left]);
                water  += leftMax - height[left];      // >= 0 because we updated first
                ++left;
            } else {
                rightMax = max(rightMax, height[right]);
                water   += rightMax - height[right];
                --right;
            }
        }
        return static_cast<int>(water);
    }
};
```

**Dry run:** `height = [4,2,0,3,2,5]`.
`h[0]=4 <= h[5]=5` → `leftMax=4`, `+0`, left=1. Then `+2` (bar 2), `+4` (bar 0), `+1` (bar 3), `+2` (bar 2) as `leftMax` stays 4 → **water = 9**, `left == right` → stop.
Answer **9**. ✓ Sanity: `[5,0,5]` → `+0` then `leftMax=5, +5` → 5. ✓

**Unlocks:**
- **407 Trapping Rain Water II** (D25) — 2D. Delta: "the smaller side is decided" generalizes to "**the smallest bar on the current boundary** is decided", so a min-heap over the boundary replaces the two pointers, and you flood inward tracking a rising water level.
- **11 Container With Most Water** — the reverse contrast: global max, no history needed.
- **84 Largest Rectangle in Histogram** (D5) — same "bounded by the nearest smaller bar on each side" geometry, solved with a monotonic stack. Delta: you need the *indices* of those bounds, not just the maxima.
- **238 Product Except Self** (D22) — the same prefix/suffix-array skeleton with `×` instead of `max`, then folded to O(1) extra space the same way.
- **739 Daily Temperatures** (D5) — the alternative solution to 42 in disguise: the monotonic-stack version of "nearest bigger bar".

---

## LC 75 — Sort Colors

**Recognize (target <2 min):**
Exactly **three** distinct values, one pass, in place, O(1) space, "don't use the library sort" ⇒ **Dutch national flag / 3-way partition**. Generalization to remember: *k* fixed buckets in one pass ⇒ *k−1* moving boundaries. It's also the partition step of quickselect (LC 215) and of 3-way quicksort.

**Plan (say aloud before coding):**
- Three pointers, four regions. State the invariant explicitly before typing:
  ```
  [0, low)      == 0     already placed
  [low, i)      == 1     already placed
  [i, high]     == ?     unexamined
  (high, n-1]   == 2     already placed
  ```
- Loop while `i <= high` (**inclusive** — `high` itself is still unexamined; `i < high` drops the last element).
- `nums[i] == 0` → `swap(nums[low], nums[i])`, then `++low, ++i`. **Both advance**, because `nums[low]` could only have been a 1 (region `[low, i)` is all 1s) and a 1 is exactly what belongs at the new `i`. If `low == i` the swap is a no-op — still correct.
- `nums[i] == 2` → `swap(nums[i], nums[high])`, `--high`, and **do not advance `i`**. The value swapped in came from the *unexamined* region `[i, high]`, so you know nothing about it — advancing would leave an unclassified value behind the frontier. This is the one line interviewers probe; have the sentence ready.
- `nums[i] == 1` → `++i`, it's already in the right region.
- Complexity: **O(n) time** (each iteration either advances `i` or decrements `high`, so at most `2n` steps), **O(1) space**, one pass, stable-ness not required.

**Edge cases to state:**
- `n <= 1` → nothing to do; the loop handles it.
- All one color (`[2,2,2]` / `[0,0,0]`) → correct; `[2,2,2]` walks `high` down to `-1` without ever moving `i`.
- A missing color (`[2,0,2,0]` — no 1s) → the middle region is empty; the invariant permits that.
- `[2]` and `[0]` — single-element extremes of the two swap branches.
- Already sorted input → all no-op swaps, still O(n).
- The counting-sort alternative (count 0s/1s/2s, then overwrite) is **two passes** — mention it, then do the one-pass version since the problem asks for it.

**C++ reference:**

```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {
        int low = 0;                                  // nums[0, low)   are all 0
        int i = 0;                                    // nums[low, i)   are all 1
        int high = static_cast<int>(nums.size()) - 1;  // nums(high, n-1] are all 2
                                                      // nums[i, high]  is unexamined

        while (i <= high) {                           // `high` is UNEXAMINED -> inclusive bound
            if (nums[i] == 0) {
                swap(nums[low], nums[i]);
                ++low;
                ++i;                                  // the value swapped in was a known 1 -> safe
            } else if (nums[i] == 2) {
                swap(nums[i], nums[high]);
                --high;
                // Do NOT ++i: the value swapped in came from the unexamined region,
                // so it still has to be classified on the next iteration.
            } else {
                ++i;                                  // a 1 already sits in its region
            }
        }
    }
};
```

**Dry run:** `nums = [2,0,2,1,1,0]`.
`i=0` is 2 → swap with `high=5` → `[0,0,2,1,1,2]`, `high=4`, `i` stays 0. `i=0` is 0 → `low=1, i=1`. `i=1` is 0 → `low=2, i=2`. `i=2` is 2 → swap with `high=4` → `[0,0,1,1,2,2]`, `high=3`. `i=2` is 1 → `i=3`. `i=3` is 1 → `i=4 > high=3` → stop.
Result `[0,0,1,1,2,2]`. ✓ Note how the first step would have corrupted the array if `i` had advanced.

**Unlocks:**
- **215 Kth Largest / quickselect** (D14) — this *is* the partition primitive; delta is a pivot value instead of the literal `1`, plus recursing into only one side.
- **905 Sort Array By Parity / 2149 Rearrange by Sign** — two buckets ⇒ one boundary. Delta: drop `high` entirely; it's the degenerate `k = 2` case.
- **283 Move Zeroes / 27 Remove Element** — also `k = 2`, and they don't need swaps at all if order of the non-zeros must be preserved: a single write pointer (see 80).
- **148 Sort List** (D8) — the 3-way partition idea on a linked list, where you build three chains and splice them; delta is pointer surgery instead of swaps.
- **324 Wiggle Sort II** — 3-way partition around the **median** plus virtual index mapping. Delta: partition is step 2 of 3; know it's built on this.

---

## LC 167 — Two Sum II — Input Array Is Sorted

**Recognize (target <2 min):**
Sorted + find a **pair** hitting an exact target + O(1) space required ⇒ converging pointers. This is the base case of the whole k-sum recipe: 15 and 18 both bottom out here. (If the array were unsorted and indices were required, it's LC 1 → hash map.)

**Plan (say aloud before coding):**
- `left = 0`, `right = n−1`. Compare `numbers[left] + numbers[right]` against `target`.
- Too small ⇒ `++left`: **`right` is already the largest partner available for `left`, so if even that overshoots short, no partner in `[left+1, right]` can fix `left`** — `left` is eliminated. Too big ⇒ `--right` by the mirror argument. That elimination sentence is the correctness proof; say it.
- Exact hit ⇒ return **1-indexed** positions `{left+1, right+1}`. Read the problem statement twice on this; it is the single most common careless failure here.
- Problem guarantees exactly one solution, so the fallthrough is unreachable — still return `{}` rather than leaving UB.
- Complexity: **O(n) time, O(1) space.** Also name the `O(n log n)` binary-search-per-element alternative and why the two-pointer is better.

**Edge cases to state:**
- `n == 2` → the only pair; one iteration.
- Negative values are allowed (`-1000 ≤ numbers[i] ≤ 1000`) — the logic is sign-agnostic; nothing to special-case.
- Duplicates (`[3,3], target=6`) → returns `{1,2}`; note the two answers must be **distinct indices**, which `left < right` enforces structurally.
- Overflow: `numbers[left] + numbers[right]` can exceed `INT_MAX` in the generalized problem — cast to `long long` in the comparison. Free habit, and it's exactly the bug that bites in 18.
- Never reuse the same element twice — again guaranteed by `left < right`, not by an explicit check.
- If the guarantee were dropped, the loop naturally terminates with no answer; say what you'd return.

**C++ reference:**

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {
        int left = 0, right = static_cast<int>(numbers.size()) - 1;

        while (left < right) {                     // left < right => indices are distinct
            long long sum = static_cast<long long>(numbers[left]) + numbers[right];

            if (sum == target) return {left + 1, right + 1};   // problem wants 1-INDEXED

            // Too small: `right` was already the biggest partner for `left`, so no partner
            // can rescue `left` -> eliminate it. Mirror argument for too big.
            if (sum < target) ++left;
            else              --right;
        }
        return {};                                 // unreachable: exactly one solution guaranteed
    }
};
```

**Dry run:** `numbers = [2,7,11,15], target = 9`.
`(0,3)`: `2+15=17 > 9` → `right=2`. `(0,2)`: `2+11=13 > 9` → `right=1`. `(0,1)`: `2+7=9` → return `{1,2}`.
Answer **[1,2]**, 1-indexed. ✓

**Unlocks:**
- **1 Two Sum** — unsorted, indices required ⇒ hash map in one pass. Delta: sorting is forbidden because it destroys the answer.
- **633 Sum of Square Numbers** — converge on `a` from 0 and `b` from `sqrt(c)` over an *implicit* sorted array of squares. Delta: the array is virtual (`a*a + b*b`), and use `long long` because `c` reaches `2³¹−1`.
- **653 Two Sum IV — Input is a BST** — inorder traversal gives you a sorted sequence, then this exact loop (O(n) space), or a hash set during traversal (O(h) with early exit). Delta: sortedness comes from the traversal, not the container.
- **125 Valid Palindrome / 344 Reverse String / 345 Reverse Vowels** — the same converging skeleton with a character predicate instead of a sum; 125's delta is skipping non-alphanumerics on **both** sides inside the loop while still guarding `left < right`.
- **15 / 18** — this loop is literally their inner body.

---

## LC 881 — Boats to Save People

**Recognize (target <2 min):**
Each boat carries **at most 2** people under a weight limit; minimize boats. The "at most 2" cap plus a limit is the fingerprint of **greedy pairing of the extremes**: sort, then repeatedly try lightest+heaviest. (If boats held *k* people it would be a different, harder problem — say that, it shows you know why the cap matters.)

**Plan (say aloud before coding):**
- Sort ascending. `light = 0`, `heavy = n−1`, `boats = 0`.
- Each iteration launches exactly one boat containing `people[heavy]`. **Why the heaviest always boards now:** someone has to carry them eventually, and they can share with at most one other person; among all candidates the *lightest* is the one most likely to fit. If even the lightest doesn't fit, the heaviest must ride alone. Either way `heavy` is resolved this iteration — so `--heavy` is unconditional.
- If `people[light] + people[heavy] <= limit`, the lightest boards too: `++light`. **Exchange argument:** if the heaviest travels with anyone at all, swapping that partner for the lightest keeps the boat feasible and frees a *heavier* person for future pairing — never worse.
- Loop while `light <= heavy` (**inclusive**: when they meet there is still one person left needing a boat).
- Complexity: **O(n log n)** dominated by the sort, `O(1)` extra space. Note that `limit ≤ 3·10⁴` allows a **counting sort** for `O(n)` if pushed.

**Edge cases to state:**
- `n == 1` → 1 boat; the inclusive `light <= heavy` bound is what produces it.
- Everyone must ride alone (`[3,5,3,4], limit=5`) → `n` boats.
- Everyone pairs perfectly (`[1,2], limit=3`) → `n/2` boats.
- Problem guarantees `people[i] <= limit`, so no one is unshippable — **ask this in the interview**; without the guarantee the answer would be `-1`.
- `light == heavy` on the last iteration → the same person is "paired with themselves". Verify the `people[light] + people[heavy]` test can't double-count: it can't, because `--heavy` then ends the loop and only one boat was added.
- Odd `n`, and all-equal weights (`[2,2,2], limit=4`) → 2 boats — check the parity by hand.

**C++ reference:**

```cpp
class Solution {
public:
    int numRescueBoats(vector<int>& people, int limit) {
        sort(people.begin(), people.end());

        int light = 0;
        int heavy = static_cast<int>(people.size()) - 1;
        int boats = 0;

        while (light <= heavy) {                   // inclusive: when they meet, one person remains
            // The heaviest must sail now; the lightest is their best possible partner.
            if (people[light] + people[heavy] <= limit) ++light;

            --heavy;                               // the heaviest leaves on THIS boat, always
            ++boats;
        }
        return boats;
    }
};
```

**Dry run:** `people = [3,2,2,1], limit = 3` → sorted `[1,2,2,3]`.
`1+3=4 > 3` → 3 sails alone, `heavy=2`, **boats=1**. `1+2=3 <= 3` → pair, `light=1, heavy=1`, **boats=2**. `2+2=4 > 3` → the remaining 2 sails alone, `heavy=0`, **boats=3**. `light=1 > heavy=0` → stop.
Answer **3**. ✓

**Unlocks:**
- **2126 Destroying Asteroids** — sort ascending and absorb in order; delta is that the "capacity" grows as you consume, so it's a single forward scan with an accumulator, and mass sums need `long long`.
- **1665 Min Initial Energy to Finish Tasks** — greedy with a custom comparator (`sort by minimum − actual`, descending) rather than by raw weight. Delta: the exchange argument picks a *derived* key; same proof style, different key.
- **455 Assign Cookies** — two sorted arrays, two same-direction pointers, greedily match the smallest sufficient cookie. Delta: pointers move in the same direction across two arrays instead of converging in one.
- **146x / 870 Advantage Shuffle** — sort both sides and greedily beat the opponent's largest with your largest, else dump your smallest. Delta: the "extremes" idea applied across two sequences.
- **135 Candy** (D21) — different greedy family (two local passes); listed only to contrast "pair the extremes" against "satisfy local constraints".

---

## LC 80 — Remove Duplicates from Sorted Array II

**Recognize (target <2 min):**
Sorted input, in-place, "keep at most 2 of each value", return the new length ⇒ **same-direction read/write pointers**. Sortedness means all copies of a value are adjacent, so you never need a counter map. Generalization worth stating up front: **keep at most `k` ⇒ compare against the value `k` slots back in the already-written prefix.**

**Plan (say aloud before coding):**
- One pointer conceptually reads (the range-for), one pointer `write` marks where the next kept element goes. Everything in `nums[0 .. write-1]` is final output.
- Keep `x` iff `write < k` **or** `nums[write - k] != x`. Reading the condition: `nums[write-k]` is the `k`-th most recently kept element; if it already equals `x` then `x` would be the `(k+1)`-th copy ⇒ drop it. The `write < k` clause handles the first `k` elements, which are always kept.
- **Why comparing against the written prefix instead of the raw input is the whole trick:** the input gets overwritten as you go, so a naive `nums[i-k] != nums[i]` check reads data you may have already clobbered. Anchoring to `write` is what makes it safe in place.
- Generalize on the spot: `k = 1` gives LC 26, `k = 2` gives this problem. Writing it with a named `k` constant is strictly better than hardcoding 2 — say that you're doing it deliberately.
- Complexity: **O(n) time, O(1) space**, single pass. Elements beyond `write` are allowed to be garbage.

**Edge cases to state:**
- `n <= k` → return `n`; every element is kept, all comparisons short-circuit on `write < k`.
- All identical (`[1,1,1,1]`) → returns 2, array prefix `[1,1]`.
- All distinct (`[1,2,3]`) → returns 3, nothing moves.
- Exactly `k` copies of everything (`[1,1,2,2]`) → returns 4, unchanged.
- Long runs (`[1,1,1,2,2,2,3]`) → `[1,1,2,2,3]`, length 5 — the run-boundary test.
- The caller only reads `nums[0..write-1]`; do **not** resize, erase, or clear the tail (and don't waste time doing it).
- Requires sorted input — if it weren't sorted this is a frequency-map problem instead.

**C++ reference:**

```cpp
class Solution {
public:
    int removeDuplicates(vector<int>& nums) {
        const int keepAtMost = 2;                  // k = 1 gives LC 26; k = 2 gives this problem
        int write = 0;                             // nums[0 .. write-1] is the finished output

        for (int value : nums) {
            // nums[write - k] is the k-th most recently KEPT element. If it equals `value`,
            // this would be copy k+1 -> drop it. Compare against the WRITTEN prefix, never the
            // raw input, because the input is being overwritten underneath us.
            if (write < keepAtMost || nums[write - keepAtMost] != value) {
                nums[write] = value;
                ++write;
            }
        }
        return write;                              // caller reads only nums[0 .. write-1]
    }
};
```

**Dry run:** `nums = [1,1,1,2,2,3]`, `k = 2`.
`1` (write<2) → write=1. `1` (write<2) → write=2. `1`: `nums[0]==1` → **drop**. `2`: `nums[0]=1 != 2` → `nums[2]=2`, write=3. `2`: `nums[1]=1 != 2` → `nums[3]=2`, write=4. `3`: `nums[2]=2 != 3` → `nums[4]=3`, write=5.
Prefix `[1,1,2,2,3]`, return **5**. ✓ (Note the read of `nums[1]=1` — the *original* value, still intact because `write` trails the reader.)

**Unlocks:**
- **26 Remove Duplicates from Sorted Array** — the same function with `keepAtMost = 1`. Literally free once you parameterized it.
- **27 Remove Element** — predicate becomes `value != val` instead of a duplicate check; delta is that the condition no longer looks backwards at all. Its follow-up (order doesn't matter) admits a swap-with-last trick — the same primitive as LC 380 on D23.
- **283 Move Zeroes** — write-pointer compaction of non-zeros, then zero-fill the tail. Delta: you must clean the tail here (the problem says so), unlike 26/27/80.
- **443 String Compression** — write pointer plus a run counter, writing multi-digit counts back into the same buffer. Delta: one input element can produce several output characters, so `write` can advance faster than you'd expect — the trickiest member of this family.
- **1047 / 26-on-strings** — same compaction with a stack-like write pointer when removals cascade.

---

## LC 611 — Valid Triangle Number

**Recognize (target <2 min):**
Count triples satisfying the triangle inequality. Sorting makes two of the three inequalities free: if `a <= b <= c`, then `a + c > b` and `b + c > a` hold automatically, so **only `a + b > c` needs checking**. State that reduction first — it's the insight, and it turns three conditions into one.
Then: **fix the largest** element and count valid pairs below it with converging pointers.

**Plan (say aloud before coding):**
- Sort ascending. Outer loop over `largest` from `n−1` down to `2` (a triangle needs two elements below it).
- Inner: `left = 0`, `right = largest − 1`.
- If `nums[left] + nums[right] > nums[largest]`: then **every** `left' ∈ [left, right−1]` also works with this `right`, because `nums[left'] >= nums[left]` for `left' > left`. So add `right − left` in one shot and `--right`. Batch counting is what makes this `O(n²)` instead of `O(n³)`.
- Else the sum is too small: `++left` — `right` is already the largest partner available for `left`, so `left` can never succeed with any smaller partner. `left` is eliminated.
- Fix the **largest** rather than the smallest so that the single inequality to check involves the two moving pointers; fixing the smallest leaves two unknowns on the wrong side of the inequality. Say this — it's the recognition delta from 15.
- Complexity: **O(n²)** time (`O(n log n)` sort absorbed), `O(1)` extra space.

**Edge cases to state:**
- `n < 3` → 0; the loop bound `largest >= 2` covers it.
- **Zeros** — `[0,0,0]` and `[0,1,1]` must both count **0** triangles, because `0 + x > x` is false. Your strict `>` gets this for free; a `>=` would be wrong. This is the trap in the problem.
- Degenerate equality (`[1,2,3]`) → `1 + 2 > 3` is false ⇒ 0. Collinear is not a triangle.
- All equal (`[2,2,2,2]`) → every triple works: `C(4,3) = 4`.
- Duplicates must be counted as **distinct index triples** — so unlike 15, there is **no dedup** here. Explicitly say it; it's the inverted discipline.
- Overflow: `nums[i] ≤ 1000` and `n ≤ 1000` ⇒ sums and counts fit `int` comfortably; still name the bound.

**C++ reference:**

```cpp
class Solution {
public:
    int triangleNumber(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        int n = static_cast<int>(nums.size());
        int count = 0;

        // After sorting, a <= b <= c needs only a + b > c -- the other two inequalities are free.
        // So FIX the largest side and hunt for pairs below it.
        for (int largest = n - 1; largest >= 2; --largest) {
            int left = 0, right = largest - 1;

            while (left < right) {
                if (nums[left] + nums[right] > nums[largest]) {
                    // Every left' in [left, right-1] is >= nums[left], so it works too.
                    count += right - left;         // batch-count, then shrink from the right
                    --right;
                } else {
                    ++left;                        // biggest partner already failed -> drop `left`
                }
            }
        }
        return count;
    }
};
```

**Dry run:** `nums = [2,2,3,4]` (sorted).
`largest=3 (4)`: `left=0,right=2`: `2+3=5 > 4` → `count += 2` (pairs `(0,2)`,`(1,2)`), `right=1`; `2+2=4 > 4` false → `left=1` → stop.
`largest=2 (3)`: `left=0,right=1`: `2+2=4 > 3` → `count += 1` → total **3**, `right=0` → stop.
Answer **3**. ✓ Zero check: `[0,0,0]` → `0+0 > 0` false throughout → 0. ✓

**Unlocks:**
- **259 3Sum Smaller** — mirror image: count triples with `sum < target`, so the batch-count fires on the *small* side (`count += right − left`, then `--right`) while fixing the smallest element. Delta: which side of the inequality gets batched.
- **923 3Sum With Multiplicity** — also counts rather than lists, but with a fixed target ⇒ frequency combinatorics beats two pointers there. Delta: exact target + huge counts ⇒ count values, not pairs.
- **16 3Sum Closest** — same "fix one, converge two" skeleton, minimizing a distance instead of counting.
- **1712 Ways to Split Array Into Three Subarrays** — the same "count a contiguous range of valid partners in one shot" move, with the range found by two `lower_bound`/`upper_bound` calls on a prefix-sum array. Delta: binary search replaces the moving pointer, batch counting is identical.
- **2824 Count Pairs Whose Sum is Less than Target** — the two-element version; `count += right − left` with a single converging pass. Free after this.

---

## LC 1658 — Minimum Operations to Reduce X to Zero

**Recognize (target <2 min):**
You may only remove elements from the **left or right end**, minimizing the count removed to reach a total of `x`. Removing prefixes and suffixes means what **remains is a contiguous middle window**. So:

> minimize (removed count) summing to `x` ⟺ **maximize the length of a contiguous window summing to `total − x`**

That inversion converts an awkward two-ended problem into the standard longest-window problem. All values are `>= 1`, so the window sum is **monotone** in the window bounds ⇒ a plain sliding window works (this is the one problem today where the D1/D2 machinery is the right tool, reached through a restatement). Answer is `n − bestLength`.

**Plan (say aloud before coding):**
- Compute `total`. Set `need = total − x`. If `need < 0` return `-1` immediately — you can't remove more than exists.
- Slide `right` forward accumulating `windowSum`; while `windowSum > need`, drop from `left`. Valid **only because all values are positive** — dropping a positive element strictly decreases the sum, so the shrink terminates and never skips a solution.
- Whenever `windowSum == need`, update `bestLength = max(bestLength, right − left + 1)`.
- Return `n − bestLength`, or `-1` if no window ever matched.
- **`need == 0` is a real case**: the empty window matches, `bestLength` becomes 0, and the answer is `n` (remove everything). Verify the code produces 0 not `-1` — initialize `bestLength = -1` and let the `== need` branch set it.
- Complexity: **O(n) time, O(1) space.** Also name the prefix-hash alternative (`prefix → index`, LC 325-style) and say it's required the moment negatives are allowed — which is precisely why 325 exists.

**Edge cases to state:**
- `x > total` → `need < 0` → `-1`.
- `x == total` → `need == 0` → answer `n` (remove the entire array). The most-missed case.
- No valid window (`nums=[1,1], x=3` → `need = -1`) → `-1`; and `nums=[5,6,7,8,9], x=4` → `need = 31`, unreachable → `-1`.
- `n == 1`: `[1], x=1` → 1; `[1], x=2` → `-1`.
- Overflow: `n ≤ 10⁵`, `nums[i] ≤ 10⁴` ⇒ `total ≤ 10⁹`, and `x ≤ 10⁹` ⇒ **use `long long`** for `total`, `need`, and `windowSum`; `total − x` in `int` is asking for trouble.
- Guard `left <= right` in the shrink loop so it can't run past the right end when a single element already exceeds `need`.
- All values `>= 1` is stated in the constraints — **confirm it aloud**, because it is the entire licence for using a window instead of a hash map.

**C++ reference:**

```cpp
class Solution {
public:
    int minOperations(vector<int>& nums, int x) {
        long long total = accumulate(nums.begin(), nums.end(), 0LL);

        // INVERSION: removing a prefix + a suffix leaves a contiguous MIDDLE window.
        // Minimizing removals summing to x == maximizing a window summing to (total - x).
        long long need = total - x;
        if (need < 0) return -1;                   // can't remove more than the array holds

        int n = static_cast<int>(nums.size());
        long long windowSum = 0;
        int left = 0, bestLength = -1;

        for (int right = 0; right < n; ++right) {
            windowSum += nums[right];

            // All nums[i] >= 1, so the sum is monotone in the bounds: shrinking strictly
            // decreases it. That is the ONLY reason a plain window is valid here.
            while (windowSum > need && left <= right) {
                windowSum -= nums[left];
                ++left;
            }

            if (windowSum == need)                 // need == 0 legitimately gives length 0
                bestLength = max(bestLength, right - left + 1);
        }

        return bestLength == -1 ? -1 : n - bestLength;
    }
};
```

**Dry run:** `nums = [1,1,4,2,3], x = 5` → `total = 11`, `need = 6`.
`right=2`: window `[1,1,4]` sums 6 → `bestLength = 3`. `right=3`: sum 8 > 6 → shrink to `[4,2]` = 6 → `bestLength` stays 3. `right=4`: sum 9 > 6 → shrink to `[2,3]` = 5, no match.
Best window is `[1,1,4]` at indices 0..2, so the kept middle is a prefix and everything removed is the suffix `2 + 3 = 5` — answer `5 − 3 =` **2** operations. ✓
`x == total` check: `need = 0` → at `right=0` the shrink empties the window, `windowSum == 0` → `bestLength = 0` → answer `n`. ✓

**Unlocks:**
- **325 Maximum Size Subarray Sum Equals k** — the same "longest window with a given sum", but **negatives allowed** ⇒ the window is invalid; use `prefix → earliest index` (Day 3's 525 machinery). Delta: this is the exact boundary between D3 and D4 toolkits — memorize the trigger, *positive values ⇒ window; negatives ⇒ prefix hash*.
- **209 Minimum Size Subarray Sum** (D1) — the min-length sibling on positive values; delta is that you record the length while the window is *valid* and shrink greedily.
- **1004 / 424 / 003** — the same shrinkable window with a different validity predicate; listed to reinforce that 1658's only difficulty was the *restatement*, not the loop.
- **1234 Minimum Swaps to Make String Balanced / 1888** — same inversion habit: "fix the ends" restated as "find the best middle".
- **1461-style "remove from either end"** problems generally — whenever removal is restricted to the two ends, immediately write down "what remains is a middle window" and re-derive the target.

---

## 60-second recap

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ TWO POINTERS — Day 4                                                         │
├──────────────────────────────────────────────────────────────────────────────┤
│ LICENCE  a pointer may move only if you can PROVE it discards nothing.        │
│          Interviewers ask "why is that correct?" -- have the sentence ready.  │
│                                                                              │
│ FOUR SHAPES                                                                  │
│  CONVERGE  sorted + pair/triple target, or width×height  11 15 42 167 611 881│
│  READ/WRITE in-place compaction, output ⊆ input, O(1) space          80      │
│  3-REGION  k fixed buckets in one pass ⇒ k−1 boundaries             75      │
│  WINDOW    after inverting "remove from the ends"                   1658     │
│                                                                              │
│ THE PROOFS (say them out loud)                                               │
│  11   shorter wall caps every remaining pair AND width only shrinks ⇒ drop it│
│  167  `right` was already the biggest partner for `left` ⇒ eliminate `left`   │
│  42   the smaller side is DECIDED: rightMax ≥ h[right] ≥ h[left]             │
│  75   swapping with the TAIL brings in an UNEXAMINED value ⇒ do NOT ++i       │
│  881  the heaviest must sail now; the lightest is their best partner          │
│  611  sort ⇒ only a+b>c matters; fix the LARGEST; count += right − left       │
│  80   compare against nums[write−k], not the input -- input gets clobbered    │
│  1658 remove from both ends ⟺ keep a contiguous middle summing to total−x    │
│                                                                              │
│ DEDUP DISCIPLINE (15) -- three places, all required                          │
│  1. skip a repeated FIXED element    i>0 && nums[i]==nums[i-1] ⇒ continue    │
│  2. after a hit, skip all copies of nums[left]                               │
│  3. after a hit, skip all copies of nums[right]                              │
│  INVERTED when you COUNT instead of LIST: 16 (no dedup), 611 (no dedup),     │
│  923 (duplicates become the combinatorics)                                    │
│                                                                              │
│ BEFORE YOU SORT   does the answer need original indices?                     │
│                   yes + unsorted ⇒ HASH MAP, not two pointers (LC 1 vs 167)  │
│ BOUNDARY BUGS     75 & 881 use <=  (the meeting element still needs work)    │
│                   11 15 42 167 611 use <  (a pair needs two distinct slots)  │
│ POSITIVE VALUES?  yes ⇒ window is legal (1658). negatives ⇒ prefix hash (325)│
└──────────────────────────────────────────────────────────────────────────────┘
```

**Log in `PROGRESS.md`:** recognition time per problem, bugs caught in dry run, verdict AGAIN / OK / FAST. Nine problems is the weekend load — if you're over 6 hours, cut 167 and 881 (they're the cheapest) and keep 15, 42, 75, 1658.
**Tomorrow (D5):** monotonic stack × 9 — the "nearest smaller/greater element" family, which is 42 and 611 seen from the other side. 84 is the SIM.
