# Day 22 (Wed Sep 2) — Arrays In-Place + Matrix — 5 problems

Concepts: `concepts/matrix/`, `hash-design-master-framework/05-index-as-hash-toolkit.md`

**Today's single idea:** when the interviewer says **"O(1) extra space"**, they are
telling you the answer must be encoded *inside the input*. There are exactly four
tricks that do this, and today is one problem per trick:

| Trick | Problem | The encoding |
|---|---|---|
| **Index as hash** | 41 | value `v` belongs at index `v-1`; presence is positional |
| **Sorted-suffix pivot** | 31 | the array itself tells you the pivot; reversing is free |
| **Compose two involutions** | 48 | rotate = transpose ∘ row-reverse |
| **Steal a row/column as flag storage** | 73 | row 0 and column 0 become the marker arrays |
| **Two directional accumulators** | 238 | the output array *is* the prefix scratch space |

Recognition cue for the whole day: **"do it in place / O(1) extra space"** in the
prompt. If you hear it, stop reaching for a hash map and ask "what can I write into
the array that I don't need to read again?"

---

### 45-min SIM

## LC 41 — First Missing Positive

> **Full interview format.** Clarify → examples → approach + complexity **before**
> typing → code → dry run → edge sweep. This problem's difficulty is 100% in
> *convincing the interviewer the while-loop terminates.* Budget 5 of your 45 minutes
> for exactly that.

**Clarifying questions to actually ask:** May I mutate the input? (Crucial — the O(1)
solution requires it; if not, the answer is a `O(n)`-space hash set, and you should
say so.) Can the array contain duplicates and negatives? (Yes to both.) Is the answer
always in `[1, n+1]`? (Yes — establish this yourself, it is the key bound.)

**Recognize (target <2 min):**
"Smallest missing **positive** integer, O(n) time, O(1) space" → **cyclic sort /
index-as-hash**. The insight to state first, before any code:

> With `n` slots, the answer is necessarily in `[1, n+1]`. Values ≤ 0 or > n are
> irrelevant — they can never be the answer *and* they can never occupy a useful
> slot's information. So the array has exactly enough room to record, positionally,
> which of `1..n` are present: put value `v` at index `v-1`. Then the first index `i`
> with `a[i] != i+1` gives the answer `i+1`; if all match, the answer is `n+1`.

**Plan (say aloud before coding):**
- Phase 1 — place: for each `i`, `while` `a[i]` is in `[1, n]` **and** it is not
  already at home (`a[a[i]-1] != a[i]`), swap it to its home index.
- Phase 2 — scan: first `i` with `a[i] != i + 1` → return `i + 1`; else `n + 1`.
- Complexity: **O(n)** time (see the termination argument), **O(1)** extra space.

**The termination argument — deliver it verbatim, this is what they are testing:**

> The `while` looks like it could be quadratic, but every iteration of it performs a
> swap that puts **at least one value permanently into its correct home slot**
> (`a[v-1] = v`), and a value in its home slot is never moved again — the guard
> `a[a[i]-1] != a[i]` refuses to touch a satisfied slot. There are only `n` slots, so
> across the *entire* outer loop there can be at most `n` swaps. Total work is
> therefore `O(n) + O(n) = O(n)`, even though the inner loop is unbounded in
> isolation.

**The duplicate guard — the second thing they test:** write the condition as
`a[a[i]-1] != a[i]` (compare **values**, not indices). The naive
`a[i] != i + 1` version infinite-loops on duplicates: with `[1,1]`, `i=0` is home,
`i=1` holds `1` whose home is index 0 which already holds `1` → swapping forever.
Comparing values makes the duplicate a no-op and exits.

**Edge cases to state:**
- Empty array → 1.
- `[1]` → 2. `[2]` → 1.
- All negatives / all zeros → 1.
- All out-of-range positives (`[10,20,30]`) → 1.
- `[1,2,3]` (complete) → n+1 = 4.
- Duplicates (`[1,1]` → 2; `[2,2,2]` → 1) — the case the guard exists for.
- `INT_MIN` present → the range check `a[i] > 0` filters it before any arithmetic, so
  no `-INT_MIN` overflow. Say this; it is a genuine trap in the naive
  "negate-to-mark" variant.
- Alternative if mutation is banned: `unordered_set` + scan from 1 → O(n)/O(n). Offer
  it as the fallback.

**C++ reference:**

```cpp
class Solution {
public:
    int firstMissingPositive(vector<int>& nums) {
        const int n = nums.size();

        // Phase 1 — cyclic sort: send every value v ∈ [1,n] to index v-1.
        for (int i = 0; i < n; ++i) {
            // guard compares VALUES (nums[nums[i]-1] != nums[i]) so duplicates are a
            // no-op instead of an infinite swap. Each swap seats one value for good,
            // hence ≤ n swaps total across the whole outer loop → O(n).
            while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
                swap(nums[i], nums[nums[i] - 1]);
        }

        // Phase 2 — the first slot that is not "at home" names the missing value.
        for (int i = 0; i < n; ++i)
            if (nums[i] != i + 1) return i + 1;

        return n + 1;      // 1..n all present
    }
};
```

**Dry run:** `nums = [3,4,-1,1]` (n = 4, expected 2).

| i | array | inner-loop action |
|---|---|---|
| 0 | `[3,4,-1,1]` | `a[0]=3` → home idx 2 holds -1 ≠ 3 → swap → `[-1,4,3,1]` |
| 0 | `[-1,4,3,1]` | `a[0]=-1` not in [1,4] → stop |
| 1 | `[-1,4,3,1]` | `a[1]=4` → home idx 3 holds 1 ≠ 4 → swap → `[-1,1,3,4]` |
| 1 | `[-1,1,3,4]` | `a[1]=1` → home idx 0 holds -1 ≠ 1 → swap → `[1,-1,3,4]` |
| 1 | `[1,-1,3,4]` | `a[1]=-1` not in range → stop |
| 2 | `[1,-1,3,4]` | `a[2]=3` → home idx 2 holds 3 → already home → stop |
| 3 | `[1,-1,3,4]` | `a[3]=4` → home idx 3 → already home → stop |

Scan: `a[0]=1 == 1` ✔; `a[1]=-1 != 2` → return **2** ✔. Count the swaps: 3 swaps for
n = 4 — the bound holds.

Duplicate dry run: `[1,1]` → i=0: `a[0]=1`, home idx 0 already holds 1 → no swap.
i=1: `a[1]=1`, home idx 0 holds `1` → guard `nums[0] != nums[1]` is false → **no
swap, exit**. Scan: `a[0]=1` ok, `a[1]=1 != 2` → **2** ✔ (no infinite loop).

**Post-mortem (2 min):** did you state the `[1, n+1]` bound *before* coding? did you
give the termination argument unprompted? did you write the guard on values?
Log recognition time in `PROGRESS.md`.

**Unlocks:**
- **442 Find All Duplicates in an Array** (values in `[1,n]`, each appears once or
  twice) — same cyclic placement, then any index where `a[i] != i+1` holds a
  duplicate. Or the **negation marker** variant: for each `x`, flip the sign of
  `a[|x|-1]`; if it is already negative, `|x|` is a duplicate. Cheaper, but note it
  requires the "values in `[1,n]`" guarantee that 41 does *not* have — which is
  exactly why 41 needs the range filter and 442 doesn't.
- **448 Find All Numbers Disappeared in an Array** — the same negation pass; the
  indices left positive are the missing values (`i+1`). One-line difference from 442:
  you report the positives instead of the repeats.
- **287 Find the Duplicate Number** (link to Day 8 / LC 142) — do **not** use cyclic
  sort here if the array must stay read-only: treat `i → nums[i]` as a linked list
  with a cycle and run **Floyd's tortoise/hare**, then the entry-point math. O(n) time,
  O(1) space, no mutation. The transferable idea: index-as-hash and
  cycle-detection-on-an-array are two different exploits of the same "values are
  indices" structure — pick by whether mutation is allowed. (Binary search on the
  value range, counting elements ≤ mid, is the third read-only option: O(n log n).)

---

## LC 31 — Next Permutation

**Recognize (target <2 min):**
"Next lexicographically greater permutation, in place, O(1) extra memory" → the
**three-step pivot algorithm**. Cue: a permutation problem that must run in place
means there is a structural characterization, not a search. The characterization: the
suffix that is non-increasing is already the *largest* arrangement of those elements,
so it cannot be improved — the change must happen at the element just before it.

**Plan (say aloud before coding) — three steps, name them:**
1. **Find the pivot:** scan from the right for the first `i` with `a[i] < a[i+1]`.
   Everything after `i` is non-increasing (already maximal).
2. **Swap:** find the rightmost `j > i` with `a[j] > a[i]` and swap. Because the
   suffix is non-increasing, the rightmost such `j` is the *smallest* value exceeding
   `a[i]` → the minimal increase.
3. **Reverse the suffix** `i+1 .. n-1` to turn it from non-increasing (maximal) into
   non-decreasing (minimal).
- If no pivot exists (`i < 0`), the whole array is non-increasing = the last
  permutation → reverse the whole thing (wrap to the first).
- Complexity: **O(n)** time, **O(1)** space.

**Edge cases to state:**
- `n == 1` → unchanged (loop never runs; reverse of a 1-element range is a no-op).
- Fully descending (`[3,2,1]`) → the `i < 0` branch → `[1,2,3]`.
- Fully ascending → only the last two swap (`[1,2,3]` → `[1,3,2]`).
- **Duplicates:** the comparisons must be `a[i] >= a[i+1]` in step 1 and
  `a[j] <= a[i]` in step 2 — using strict/non-strict wrongly breaks `[1,5,1]` and
  `[2,3,1,3,3]`. Say which side gets the equality and why (equal elements are not an
  *increase*, so skip them in step 1; and in step 2 you need strictly greater to make
  progress).
- The reverse must run from `i+1` even when `i == -1` (i.e. `begin()`), which is why
  writing `reverse(nums.begin() + i + 1, nums.end())` handles both branches with no
  `if`.

**C++ reference:**

```cpp
class Solution {
public:
    void nextPermutation(vector<int>& nums) {
        const int n = nums.size();

        // 1) pivot: rightmost i with a[i] < a[i+1]; the suffix after i is
        //    non-increasing, i.e. already the largest arrangement of those values.
        int i = n - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) --i;   // >= : equals are not an increase

        // 2) swap the pivot with the SMALLEST value to its right that exceeds it.
        //    Suffix is non-increasing ⇒ scanning from the right finds it first.
        if (i >= 0) {
            int j = n - 1;
            while (nums[j] <= nums[i]) --j;             // <= : need strictly greater
            swap(nums[i], nums[j]);
        }

        // 3) the suffix is still non-increasing (maximal) → reverse it to minimal.
        //    i == -1 (fully descending) falls through here and reverses everything.
        reverse(nums.begin() + i + 1, nums.end());
    }
};
```

**Dry run:** `nums = [1,3,5,4,2]` (expected `[1,4,2,3,5]`).

Step 1: i=3: `4 >= 2` → --i. i=2: `5 >= 4` → --i. i=1: `3 >= 5`? no → **pivot i = 1
(value 3)**. Suffix `[5,4,2]` is non-increasing ✔.
Step 2: j=4: `2 <= 3` → --j. j=3: `4 <= 3`? no → **j = 3 (value 4)**. Swap →
`[1,4,5,3,2]`.
Step 3: reverse indices 2..4 (`[5,3,2]` → `[2,3,5]`) → **`[1,4,2,3,5]`** ✔

Second dry run (duplicates): `[2,3,1,3,3]`. Step 1: i=3: `3>=3` → --i; i=2: `1>=3`?
no → pivot i=2 (value 1). Step 2: j=4: `3 <= 1`? no → j=4. Swap → `[2,3,3,3,1]`.
Step 3: reverse 3..4 → `[2,3,3,1,3]` ✔ (next permutation, correct).

**Unlocks:**
- **556 Next Greater Element III** — turn the integer into its digit string, run
  exactly the code above, convert back, and **return -1 on overflow**
  (`result > INT_MAX` → check with a `long long`, or compare against the digit string
  of `INT_MAX`). Also -1 if no pivot exists (the digits are fully descending). The
  only new content is the overflow guard — which is the same guard as LC 8 (Day 24).
- **1053 Previous Permutation With One Swap** — the mirror: find the rightmost `i`
  with `a[i] > a[i+1]`, then to its right pick the **largest value strictly less than
  `a[i]`**, and among equal candidates take the **leftmost** one (so the swap changes
  the number as little as possible). Only one swap is allowed, so there is no reverse
  step. Stating the "leftmost among duplicates" rule is the whole problem.

---

## LC 48 — Rotate Image

**Recognize (target <2 min):**
"Rotate the n×n matrix 90° clockwise **in place**" → **transpose, then reverse each
row**. Two O(n²) passes, no scratch matrix. The general principle worth saying:
*any* 90°/180°/270° rotation or flip is a composition of two of {transpose, row
reverse, column reverse}, so you never need to derive index formulas under pressure.

**The cheat table (memorize; it answers every variant instantly):**

| Wanted | Composition |
|---|---|
| 90° clockwise | transpose, then reverse each **row** |
| 90° counter-clockwise | transpose, then reverse each **column** (equivalently reverse rows order, then transpose) |
| 180° | reverse row order, then reverse each row |

**Plan (say aloud before coding):**
- Transpose: swap `m[i][j]` with `m[j][i]` for `j > i` only. The `j = i + 1` start is
  the whole correctness condition — looping over all `j` swaps every pair twice and
  yields the original matrix.
- Reverse each row.
- Complexity: **O(n²)** time (each element touched twice), **O(1)** extra space.
- Mention the alternative: the four-way cyclic swap over concentric rings
  (`m[i][j] → m[j][n-1-i] → m[n-1-i][n-1-j] → m[n-1-j][i]`), one pass, same
  complexity, far easier to get wrong. Code the transpose version; *offer* the ring
  version.

**Edge cases to state:**
- `n == 1` → no-op.
- `n == 2` → verify by hand; the ring version has exactly one ring here.
- Even vs odd `n`: the transpose version needs no case split (the diagonal is fixed
  automatically); the ring version does need `i < n/2` and `j < (n+1)/2`. Point this
  out as the reason you chose transpose.
- Non-square matrices **cannot** be rotated in place (the shape changes) — say it;
  interviewers ask.

**C++ reference:**

```cpp
class Solution {
public:
    void rotate(vector<vector<int>>& matrix) {
        const int n = matrix.size();

        // 1) transpose across the main diagonal — j starts at i+1 so each pair is
        //    swapped exactly ONCE (j from 0 would undo every swap).
        for (int i = 0; i < n; ++i)
            for (int j = i + 1; j < n; ++j)
                swap(matrix[i][j], matrix[j][i]);

        // 2) reverse each row → composition = 90° clockwise
        for (auto& row : matrix)
            reverse(row.begin(), row.end());
    }
};
```

**Dry run:** `[[1,2,3],[4,5,6],[7,8,9]]`.

Transpose → `[[1,4,7],[2,5,8],[3,6,9]]` (only 3 swaps: (0,1),(0,2),(1,2)).
Reverse rows → `[[7,4,1],[8,5,2],[9,6,3]]` ✔ — matches the expected clockwise
rotation (the old first column `1,4,7` became the new first row reversed).

**Unlocks:**
- **54 Spiral Matrix** — not a composition trick; **four moving bounds**
  `top, bottom, left, right`. Loop `while (top <= bottom && left <= right)`: walk
  right along `top` then `++top`; walk down `right` then `--right`; then **guard**
  `if (top <= bottom)` before walking left along `bottom`, and `if (left <= right)`
  before walking up `left`. Those two guards are the entire problem — without them, a
  single remaining row or column is emitted twice. Complete reference:

  ```cpp
  vector<int> spiralOrder(vector<vector<int>>& m) {
      if (m.empty() || m[0].empty()) return {};
      int top = 0, bottom = m.size() - 1, left = 0, right = m[0].size() - 1;
      vector<int> res;
      res.reserve(m.size() * m[0].size());
      while (top <= bottom && left <= right) {
          for (int j = left; j <= right; ++j) res.push_back(m[top][j]);
          ++top;
          for (int i = top; i <= bottom; ++i) res.push_back(m[i][right]);
          --right;
          if (top <= bottom) {                                   // guard: single row left
              for (int j = right; j >= left; --j) res.push_back(m[bottom][j]);
              --bottom;
          }
          if (left <= right) {                                   // guard: single col left
              for (int i = bottom; i >= top; --i) res.push_back(m[i][left]);
              ++left;
          }
      }
      return res;
  }
  ```
  Edge cases it adds: a 1×n and an n×1 matrix (exactly what the guards protect).
  LC 59 (Spiral Matrix II) is the same four bounds writing instead of reading.
- **1914 Cyclic Rotating a Grid** — the ring decomposition made explicit: peel each
  ring into a 1-D vector, rotate it by `k % ringLength` (that modulo is the trick —
  `k` can be 10⁹), write it back. The transferable skill is the ring↔linear index
  mapping, which is the honest version of the "four-way swap" you declined in 48.
- **1861 Rotating the Box** — rotate 90° clockwise (today's composition) plus a
  **gravity simulation** per row: process each row from the right, keeping a "next
  free slot" write pointer that resets at every obstacle `'*'`. The lesson: recognize
  the composite — a known transform plus an independent one-pass simulation — instead
  of trying to do both at once with index math.

---

## LC 73 — Set Matrix Zeroes

**Recognize (target <2 min):**
"If an element is 0, set its entire row and column to 0, **in place, O(1) extra
space**" → **steal the first row and first column as the marker arrays**. The naive
answer (two `bool` arrays) is O(m+n) space; the "no extra space" follow-up is the
whole interview, and the trap is that the two marker arrays *overlap at `m[0][0]`*.

**Plan (say aloud before coding) — the ordering is everything:**
1. Record whether **row 0** originally contains a zero in a separate `bool`
   (`firstRowZero`). This resolves the `m[0][0]` collision: `m[0][0]` will serve as
   the flag for **column 0** only.
2. Scan rows `1..m-1`, all columns: on a zero, set `m[i][0] = 0` and `m[0][j] = 0`.
3. Fill the interior (`i ≥ 1, j ≥ 1`): zero it if `m[i][0] == 0 || m[0][j] == 0`.
   Interior first, because the flags must stay readable.
4. If `m[0][0] == 0`, zero **column 0** (rows 1..m-1).
5. If `firstRowZero`, zero **row 0**.
- Complexity: **O(m·n)** time, **O(1)** extra space.
- Say the alternative up front so the interviewer knows you know it: "two boolean
  arrays is O(m+n) and much clearer; I'll do the O(1) version since you asked, but
  I'd flag the readability cost in a code review."

**Edge cases to state:**
- A zero in row 0 and/or column 0 — the case the whole flag design exists for. Test
  `[[0,1],[1,1]]` and `[[1,1],[1,0]]`.
- A single row, or a single column (`m == 1` or `n == 1`) — the interior loops don't
  execute, and steps 4/5 do all the work. Verify.
- All zeros → all zeros. All non-zero → unchanged.
- Doing step 5 before step 3 would corrupt the column flags (`m[0][j]`); doing step 4
  before step 3 would corrupt the row flags (`m[i][0]`). Say the dependency out loud —
  that is the answer they are listening for.

**C++ reference:**

```cpp
class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        const int m = matrix.size(), n = matrix[0].size();

        // 1) row 0 needs its OWN flag: m[0][0] can only encode one of
        //    {row 0 has a zero, column 0 has a zero} — we give it column 0.
        bool firstRowZero = false;
        for (int j = 0; j < n; ++j)
            if (matrix[0][j] == 0) { firstRowZero = true; break; }

        // 2) mark: a zero at (i,j) sets the row flag m[i][0] and the col flag m[0][j]
        for (int i = 1; i < m; ++i)
            for (int j = 0; j < n; ++j)
                if (matrix[i][j] == 0) { matrix[i][0] = 0; matrix[0][j] = 0; }

        // 3) interior FIRST (flags must still be readable)
        for (int i = 1; i < m; ++i)
            for (int j = 1; j < n; ++j)
                if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;

        // 4) column 0, flagged by m[0][0]
        if (matrix[0][0] == 0)
            for (int i = 1; i < m; ++i) matrix[i][0] = 0;

        // 5) row 0, flagged by the separate bool — LAST, or step 3 loses its flags
        if (firstRowZero)
            for (int j = 0; j < n; ++j) matrix[0][j] = 0;
    }
};
```

**Dry run:** `[[0,1,2,0],[3,4,5,2],[1,3,1,5]]` (expected
`[[0,0,0,0],[0,4,5,0],[0,3,1,0]]`).

Step 1: row 0 has zeros → `firstRowZero = true`.
Step 2: scan rows 1,2 — no zeros there → no flags set by this loop. Row 0 already
reads `[0,1,2,0]`, so the **column flags** `m[0][0]=0` and `m[0][3]=0` are already in
place from the original data (this is why we scan row 0 for the bool but let its
zeros stand as flags).
Step 3: interior — `i=1`: `m[1][0]=3 ≠ 0`; `j=1` → `m[0][1]=1` → keep 4; `j=2` →
keep 5; `j=3` → `m[0][3]==0` → `m[1][3]=0`. `i=2` similarly → `m[2][3]=0`. Matrix now
`[[0,1,2,0],[3,4,5,0],[1,3,1,0]]`.
Step 4: `m[0][0] == 0` → zero column 0 rows 1,2 → `[[0,1,2,0],[0,4,5,0],[0,3,1,0]]`.
Step 5: `firstRowZero` → row 0 all zeros → **`[[0,0,0,0],[0,4,5,0],[0,3,1,0]]`** ✔

**Unlocks:**
- **289 Game of Life** — the same "encode extra state inside the input" idea, but with
  **bit packing** instead of a stolen row: store the next state in bit 1 while the
  current state stays in bit 0 (`cell |= next << 1`), then a second pass shifts
  everything right (`cell >>= 1`). O(1) space, and it also solves the "all updates must
  be simultaneous" requirement — which is the actual reason you cannot update in place
  naively. Edge case it adds: the infinite-board follow-up (store only live cells in a
  hash set of coordinates).

---

## LC 238 — Product of Array Except Self

**Recognize (target <2 min):**
"Product of all elements except self, **without division**, O(n)" → **prefix product ×
suffix product**, with the output array doubling as the prefix scratch space so the
extra space is O(1). Cue: "except self" for *any* associative operation (sum, product,
xor, min-of-two-sides) is always the same two-directional accumulator pattern.

**Plan (say aloud before coding):**
- Pass 1 (left→right): `res[i] = product of everything strictly left of i`. Seed
  `res[0] = 1`.
- Pass 2 (right→left): carry a running `suffix` scalar; `res[i] *= suffix`, then
  `suffix *= nums[i]`. **Multiply before updating** — order matters, because `suffix`
  must exclude `nums[i]` when it is applied.
- Complexity: **O(n)** time, **O(1)** extra space (the output array is not counted, per
  the problem's own note — say that explicitly so your claim is honest).
- Why no division: a single zero makes division undefined for the other entries, and
  two zeros make everything zero; the two-sided product handles both without any case
  analysis. **That is the selling sentence.**

**Edge cases to state:**
- **One zero** → that position gets the product of the rest; every other position gets
  0. Falls out automatically.
- **Two or more zeros** → all zeros. Also automatic. (Contrast: the
  "divide the total product" hack needs an explicit zero-count case split — mention
  that you deliberately avoided it.)
- `n == 2` → `[nums[1], nums[0]]`.
- Negative numbers → sign handled by ordinary multiplication; nothing special.
- **Overflow:** LC guarantees the answer fits `int`, but *intermediate* prefix products
  can overflow if the guarantee is dropped. Say: "given the guarantee I'll use `int`;
  otherwise `long long`, or I'd ask about a modulus."

**C++ reference:**

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        const int n = nums.size();
        vector<int> res(n, 1);

        // pass 1: res[i] = product of nums[0..i-1]   (strictly left of i)
        for (int i = 1; i < n; ++i)
            res[i] = res[i - 1] * nums[i - 1];

        // pass 2: fold in the product of nums[i+1..n-1] with one running scalar.
        // multiply FIRST, then extend the suffix — so suffix never includes nums[i].
        int suffix = 1;
        for (int i = n - 1; i >= 0; --i) {
            res[i] *= suffix;
            suffix *= nums[i];
        }
        return res;
    }
};
```

**Dry run:** `nums = [1,2,3,4]` (expected `[24,12,8,6]`).

Pass 1: `res = [1, 1, 1·2 = 2, 2·3 = 6]` → `[1,1,2,6]`.
Pass 2: `suffix = 1`.
| i | res[i] before | × suffix | res[i] after | suffix after |
|---|---|---|---|---|
| 3 | 6 | ×1 | **6** | 1·4 = 4 |
| 2 | 2 | ×4 | **8** | 4·3 = 12 |
| 1 | 1 | ×12 | **12** | 12·2 = 24 |
| 0 | 1 | ×24 | **24** | 24·1 = 24 |

→ `[24,12,8,6]` ✔

Zero dry run: `nums = [0,4,0]`. Pass 1 → `[1, 0, 0]`. Pass 2: i=2: `res[2] = 0·1 = 0`,
suffix = 0; i=1: `res[1] = 0·0 = 0`, suffix = 0; i=0: `res[0] = 1·0 = 0`. →
`[0,0,0]` ✔ with no zero-counting logic.

**Unlocks:**
- **189 Rotate Array** — the **three-reversals** identity: `reverse(all)`,
  `reverse(first k)`, `reverse(rest)`, with `k %= n` first (the modulo is the bug
  everyone hits, and `k` may exceed `n`). O(n)/O(1). Say the alternative (cyclic
  replacement with `gcd(n,k)` cycles) and why you prefer the reversals: no gcd
  bookkeeping.
- **128 Longest Consecutive Sequence** — hash set, then **only start counting at a
  chain start** (`!set.count(x - 1)`). That single condition is what makes it O(n)
  instead of O(n²): every element is walked at most once across all chains. Edge
  cases it adds: duplicates (the set absorbs them) and empty input.
- **396 Rotate Function** — derive the recurrence instead of recomputing:
  `F(k) = F(k-1) + total - n · a[n-k]`. Same "reuse the neighbouring answer" instinct
  as the prefix/suffix pass — the point is spotting that consecutive answers differ by
  an O(1) correction. Watch the `long long` overflow.

---

## 60-second recap

> ```
> ┌──────────────────────────────────────────────────────────────────────────┐
> │ DAY 22 RECAP — In-place arrays & matrices ("O(1) space" ⇒ encode the     │
> │ answer INSIDE the input)                                                 │
> ├──────────────────────────────────────────────────────────────────────────┤
> │ 41  First Missing Positive — answer ∈ [1, n+1]. Cyclic sort: send v to   │
> │     index v-1.  while (a[i]∈[1,n] && a[a[i]-1] != a[i]) swap.            │
> │     GUARD ON VALUES (not a[i] != i+1) or duplicates loop forever.        │
> │     TERMINATION: each swap seats one value permanently ⇒ ≤ n swaps ⇒ O(n).│
> │                                                                          │
> │ 31  Next Permutation — 3 steps: (1) rightmost i with a[i] < a[i+1]       │
> │     (scan with >=); (2) rightmost j with a[j] > a[i] (scan with <=),     │
> │     swap; (3) reverse i+1..end. i == -1 falls through to reverse-all.    │
> │                                                                          │
> │ 48  Rotate Image — transpose (j = i+1 !) then reverse each row.          │
> │     CCW = transpose + reverse each column. 180° = reverse rows + reverse │
> │     row order. Never derive index formulas under pressure.               │
> │                                                                          │
> │ 73  Set Matrix Zeroes — row0/col0 as flags + a SEPARATE bool for row 0   │
> │     (m[0][0] is shared). Order: mark → interior → col 0 → row 0.         │
> │                                                                          │
> │ 238 Product Except Self — prefix into res[], then one suffix scalar      │
> │     right→left; multiply BEFORE extending suffix. Zeros need no cases;   │
> │     that is why you avoid division.                                      │
> │                                                                          │
> │ Bonus one-liners: 54 spiral = 4 bounds + the two "if (top<=bottom)" /    │
> │ "if (left<=right)" guards. 189 = k%=n + three reversals. 128 = only      │
> │ start a chain when x-1 ∉ set. 289 = pack next state in bit 1.            │
> └──────────────────────────────────────────────────────────────────────────┘
> ```
