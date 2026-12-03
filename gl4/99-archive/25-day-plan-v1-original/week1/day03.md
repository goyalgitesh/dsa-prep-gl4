# Day 3 (Fri Aug 14) — Prefix Sum + Hash State — 5 problems

**Concepts:** `concepts/prefix-sum/`, `concepts/hash-design-master-framework/03-prefix-state-toolkit.md`

**Warm-up (10 min):** re-derive LC 992 (Subarrays with K Distinct) from memory — the `exactly(K) = atMost(K) − atMost(K−1)` decomposition. If you can't, it goes on the AGAIN pile.

---

## The one idea behind today

Sliding window (D1/D2) needs **monotonicity**: growing the window must move the metric one way so shrinking can fix it. The moment the array has **negative numbers**, or the condition is "sum is *exactly* / *divisible by* / *balanced*", monotonicity dies and the window breaks.

Prefix sum + hash replaces it with a different move:

```
sum(i..j) = prefix[j] − prefix[i−1]
```

So "find a subarray with property P" becomes "**for each right end j, how many earlier prefixes make P true?**" — a hash lookup. The hash's *value* is what changes per problem:

| Want | Map value | Seed | Problem |
|---|---|---|---|
| **count** of subarrays | prefix → **count** | `{0: 1}` | 560, 930, 974 |
| **longest** subarray | prefix → **earliest** index | `{0: −1}` | 525, 1124, 523 |
| **shortest** subarray | prefix → **latest** index | `{0: −1}` | 1590 |

Memorize that table. It is 80% of today.

---

### 45-min SIM

> Do LC 560 as a full interview: clarify → examples → state approach + complexity **before typing** → code → dry run on your own example → edge sweep. Talk out loud the whole time. Strict 45-min timer.

## LC 560 — Subarray Sum Equals K

**Recognize (target <2 min):**
"Count **contiguous** subarrays whose sum equals `k`", and the constraints say `-1000 <= nums[i] <= 1000` — **negatives present**. Negatives kill sliding window (adding an element can *decrease* the sum, so shrinking from the left is not a valid repair). Counting + exact target + negatives ⇒ **prefix sum → count map**. This is the mother pattern: 523, 525, 974, 1590, 930, and LC 437 (path sum on a tree) are all this template with one field swapped.

**Plan (say aloud before coding):**
- Walk left to right keeping `prefix` = sum of `nums[0..i]`. A subarray `(i..j)` sums to `k` iff `prefix[j] − prefix[i−1] == k`, i.e. `prefix[i−1] == prefix[j] − k`.
- Keep `count[p]` = how many prefix values equal `p` have been seen **strictly before** the current index. At each `j`, add `count[prefix − k]` to the answer.
- **Seed `count[0] = 1`** — the empty prefix. It represents "the subarray starts at index 0". Without it every subarray anchored at index 0 is silently dropped: for `nums=[3], k=3` you'd look up `count[0]`, find nothing, and return 0.
- **Order matters: query, then insert.** Inserting `prefix` before the lookup would let index `j` pair with itself and count a length-0 subarray whenever `k == 0`.
- Complexity: **O(n) time, O(n) space** (all prefixes distinct in the worst case). Mention the O(n²) brute force and why you're not doing it.

**Edge cases to state:**
- `k == 0` — real answers exist (e.g. `[1,-1]`); the query-before-insert order is exactly what keeps length-0 subarrays out.
- Negative numbers ⇒ the same prefix value recurs; that's why the map holds a **count**, not a boolean or an index.
- All zeros, e.g. `[0,0,0], k=0` → answer 6 (all `n(n+1)/2` subarrays). Good stress test for the counting logic.
- Single element: `[k]` → 1; `[x], x != k` → 0.
- Overflow: `n = 2·10⁴`, `|nums[i]| ≤ 1000` ⇒ prefix fits in `int` here, but **say it out loud and use `long long`** — the habit is what you're graded on, and the tree variant (437) genuinely overflows.
- Return type is a count of subarrays, not the subarrays themselves — don't over-build.

**C++ reference:**

```cpp
class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        // prefixCount[p] = number of prefixes seen SO FAR whose sum is p.
        unordered_map<long long, int> prefixCount;
        prefixCount[0] = 1;               // empty prefix: lets a subarray start at index 0
        long long prefix = 0;
        int answer = 0;

        for (int value : nums) {
            prefix += value;
            // Every earlier prefix equal to (prefix - k) closes a subarray summing to k.
            auto it = prefixCount.find(prefix - k);
            if (it != prefixCount.end()) answer += it->second;

            // Insert AFTER querying, so index i is never both ends of the same subarray.
            ++prefixCount[prefix];
        }
        return answer;
    }
};
```

**Dry run:** `nums = [1,2,3], k = 3`. Map `{0:1}`.
`prefix=1` → need `-2`, absent → store `{0:1, 1:1}`. `prefix=3` → need `0`, found ×1 → **ans=1** → store `3:1`. `prefix=6` → need `3`, found ×1 → **ans=2** → store `6:1`.
Answer **2** = `[1,2]` and `[3]`. ✓

**Unlocks:**
- **930 Binary Subarrays With Sum** — identical code, `nums` is 0/1 and `goal` replaces `k`; delta is that the 0/1 restriction also admits an `atMost(goal) − atMost(goal−1)` three-pointer O(1)-space solution — name both, code the map.
- **974 Subarrays Divisible by K** — replace the key `prefix` with `((prefix % k) + k) % k` and keep the **count** map; delta is C++ negative modulo (see 523).
- **437 Path Sum III** (D10) — same map, but the "array" is the root→node path: recurse, and **decrement `prefixCount[prefix]` on the way back up** so sibling branches don't see each other's prefixes.
- **1524 Odd-Sum Subarrays** — key becomes `prefix & 1` (only 2 buckets), value stays a count.

---

## LC 523 — Continuous Subarray Sum

**Recognize (target <2 min):**
"Is there a subarray of length **≥ 2** whose sum is a multiple of `k`?" Divisibility ⇒ hash on the **residue**, not the sum: `(prefix[j] − prefix[i−1]) % k == 0` ⟺ `prefix[j] ≡ prefix[i−1] (mod k)`. Boolean answer + a **length constraint** ⇒ store `residue → earliest index` so the candidate window is as long as possible.

**Plan (say aloud before coding):**
- Map `residue → earliest index at which that residue appeared`. Seed `{0: −1}` (empty prefix sits notionally at index −1, so `i − (−1) = i + 1` = correct length).
- At index `i`: if the residue is new, **record it and move on**. If it's already there, the window `(seen+1 .. i)` sums to a multiple of `k`; return true iff `i − seen >= 2`.
- **Never overwrite an existing residue.** Only the earliest index can produce a length-≥2 window; overwriting with a later index can only shrink the gap and makes you miss the answer. This is the single line that separates 523 from 560, so say it explicitly.
- **C++ negative modulo:** `%` in C++ truncates toward zero, so `-7 % 3 == -1`, not `2`. Normalize with `((prefix % k) + k) % k` — otherwise `-1` and `2` land in different buckets and equivalent prefixes never match. (Current LC constraints have `nums[i] >= 0`, but write the normalization anyway: 974 and 1590 need it, and interviewers ask.)
- Complexity: **O(n) time, O(min(n, k)) space** — at most `k` distinct residues, which is a nice thing to point out.

**Edge cases to state:**
- `n < 2` → immediately false; no window of length ≥ 2 exists.
- The length-≥2 guard: `[k]` alone must **not** count. Two zeros `[0,0], k=1` **must** count (sum 0 is a multiple of every `k`).
- `k = 1` → any two adjacent elements work, so any `n >= 2` is true; your code gets this free because every residue is 0.
- Negative values ⇒ the normalization above; `k` could be treated as negative in a general implementation — take `k = abs(k)` if you generalize.
- Overflow: `n = 10⁵`, `nums[i] ≤ 10⁹` ⇒ prefix up to `10¹⁴` — **`long long` is mandatory**, not optional, here.
- `k == 0` in a generalized version means "sum exactly 0" — then key on the raw prefix (this is what the code's ternary does).

**C++ reference:**

```cpp
class Solution {
public:
    bool checkSubarraySum(vector<int>& nums, int k) {
        int n = nums.size();
        if (n < 2) return false;                  // no window of length >= 2 can exist

        // residue -> EARLIEST prefix index producing it (earliest => longest reachable window)
        unordered_map<long long, int> firstIndex;
        firstIndex[0] = -1;                       // empty prefix lives "before" index 0
        long long prefix = 0;

        for (int i = 0; i < n; ++i) {
            prefix += nums[i];
            // C++ % truncates toward zero: -7 % 3 == -1. Normalize into [0, k).
            long long residue = (k == 0) ? prefix : ((prefix % k) + k) % k;

            auto it = firstIndex.find(residue);
            if (it == firstIndex.end()) {
                firstIndex[residue] = i;          // record earliest ONLY; never overwrite
            } else if (i - it->second >= 2) {     // window (it->second+1 .. i) has length >= 2
                return true;
            }
        }
        return false;
    }
};
```

**Dry run:** `nums = [23,2,4,6,7], k = 6`. Map `{0:-1}`.
`i=0 prefix=23 res=5` new → `{5:0}`. `i=1 prefix=25 res=1` new → `{1:1}`. `i=2 prefix=29 res=5` seen at 0, `2 − 0 = 2 >= 2` → **true** (subarray `[2,4]`, sum 6). ✓
Counter-check the guard: `nums=[6], k=6` → `n < 2` → false, even though 6 is a multiple of 6.

**Unlocks:**
- **974 Subarrays Divisible by K** — same residue key, but **count** instead of earliest index, and no length guard: `answer += residueCount[r]` then `++residueCount[r]`, seeded `{0:1}`. Delta = swap the map's value type (this is the 560↔523 axis, made explicit).
- **1590 Make Sum Divisible by P** — want the **shortest** removable middle subarray with `sum ≡ total (mod p)`, so store `residue → LATEST index` and minimize `i − seen`. Delta = earliest→latest, plus the special case `total % p == 0` → answer 0, and the rule that you may not remove the whole array (answer `-1` if the best is `n`).
- **1442 / 2588-style xor variants** — replace `+`/`%` with `^`; the map machinery is unchanged because xor-prefix also telescopes.

---

## LC 525 — Contiguous Array

**Recognize (target <2 min):**
"Longest subarray with **equal numbers of 0 and 1**." Two counters with an equality condition ⇒ collapse them into **one signed running score**: map `0 → −1`, `1 → +1`. Then `count(0) == count(1)` ⟺ `score(i..j) == 0` ⟺ `prefix[j] == prefix[i−1]`. "Longest" ⇒ store **earliest index**.

**Plan (say aloud before coding):**
- Transform in-flight (no extra array): `running += (nums[i] == 1 ? +1 : -1)`.
- Map `running → earliest index`, seeded `{0: −1}`. That seed is what makes a balanced prefix starting at index 0 report its full length: `i − (−1) = i + 1`.
- New score ⇒ record it. Seen score ⇒ candidate answer `i − firstIndex[running]`; **do not overwrite** (an earlier left edge is always at least as good for a max-length query).
- The `−1/+1` trick is the general move for **any two-way balance condition**: `L`/`R`, vowels/consonants, `(`/`)`, `hours>8`/`hours<=8`. Say it in that general form — it's the transferable insight.
- Complexity: **O(n) time, O(n) space**; the score is bounded in `[−n, n]`, so a `vector<int>` of size `2n+1` with offset `n` is a valid O(n) array-instead-of-hash optimization worth naming.

**Edge cases to state:**
- All same value (`[1,1,1]` or `[0,0,0]`) → 0; the score never revisits a value, so `best` stays 0.
- Answer is always **even** — a useful self-check while dry running.
- Length 1 → 0. Empty → 0.
- `{0: −1}` seed omitted is the classic bug: `[0,1]` would return 0 instead of 2.
- Do **not** overwrite a seen score, or `[0,1,0]` reports 2 correctly by luck but longer inputs shorten wrongly.
- Ties: several indices share a score; only the first matters.

**C++ reference:**

```cpp
class Solution {
public:
    int findMaxLength(vector<int>& nums) {
        // 0 -> -1, 1 -> +1 : "equal counts" becomes "running score revisits an earlier value"
        unordered_map<int, int> firstIndex;
        firstIndex[0] = -1;                      // empty prefix, so a balanced prefix scores i+1
        int running = 0, best = 0;

        for (int i = 0; i < (int)nums.size(); ++i) {
            running += (nums[i] == 1 ? +1 : -1);

            auto it = firstIndex.find(running);
            if (it == firstIndex.end()) {
                firstIndex[running] = i;         // earliest occurrence only => longest window later
            } else {
                best = max(best, i - it->second);
            }
        }
        return best;
    }
};
```

**Dry run:** `nums = [0,1,0]`. Map `{0:-1}`.
`i=0 running=-1` new → `{-1:0}`. `i=1 running=0` seen at `-1` → `best = 1 − (−1) = 2`. `i=2 running=-1` seen at 0 → `best = max(2, 2−0=2) = 2`.
Answer **2** (`[0,1]`). Even, as expected. ✓

**Unlocks:**
- **1124 Longest Well-Performing Interval** — same `+1 / −1` transform (`hours[i] > 8` → +1 else −1), but the target is `score > 0`, **not** `== 0`. Delta: since the running score changes by ±1, if `running <= 0` you look up `running − 1` (the nearest reachable smaller score) rather than `running` itself. That "±1 steps ⇒ only need score−1" argument is the whole problem.
- **3713 Longest Balanced Substring I** — "every distinct character appears the same number of times", small `n`: brute force all windows with the identity *balanced ⟺ maxFreq × distinct == windowLength*. Delta: 525's single signed score generalizes to a frequency vector; here you check it directly instead of hashing it.
- **3714 Longest Balanced Substring II** — same condition, large `n`. Delta: hash a **normalized count vector** (subtract the min count, or fix the number of distinct characters `d = 1..26` and run a window per `d`) as the map key. The lesson: when the balance condition is over more than two symbols, the "state" stops being a scalar and becomes a canonicalized tuple — same map, richer key.
- **3721 Longest Balanced Subarray II** — distinct **even** count equals distinct **odd** count. Delta: this is where the ±1 trick **breaks** — "distinct" is not additive (a repeat contributes 0), so prefix scores don't telescope; you fall back to a window with last-occurrence bookkeeping. Know why it fails, that's the point of pairing it here.
- **3026 Max Good Subarray Sum** — pairs the prefix map with a value-keyed map: `nums[i] − k` / `nums[i] + k` → **minimum prefix seen**. Delta: key on the *value*, store the *min prefix* (you're maximizing a difference, not counting).

---

## LC 304 — Range Sum Query 2D — Immutable

**Recognize (target <2 min):**
"Many `sumRegion` queries, matrix never changes" ⇒ **precompute once, answer in O(1)**. Immutable + rectangle sums ⇒ 2D prefix sum. (If it were *mutable* — LC 308 — the answer is a 2D BIT / Fenwick tree instead. Say that contrast; it's the follow-up.)

**Plan (say aloud before coding):**
- Define `pre[r][c] = sum of all cells strictly above row r and strictly left of column c` — i.e. the rectangle `matrix[0..r-1][0..c-1]`. **Pad with a zero row and zero column** (size `(rows+1) × (cols+1)`) so no query needs a bounds check.
- Build with inclusion-exclusion: `pre[r+1][c+1] = matrix[r][c] + pre[r][c+1] + pre[r+1][c] − pre[r][c]` — the top-left block got counted twice by the two neighbors, so subtract it once.
- Query with the same identity, inverted:
  `sumRegion = pre[row2+1][col2+1] − pre[row1][col2+1] − pre[row2+1][col1] + pre[row1][col1]`
  Read it aloud as: **whole − above-strip − left-strip + top-left corner** (the corner was removed twice, add it back).
- Off-by-one drill: `row2+1 / col2+1` because the bounds are **inclusive**; `row1 / col1` **unpadded** because you're cutting everything strictly before them.
- Complexity: constructor **O(rows × cols)** time and space, `sumRegion` **O(1)**.

**Edge cases to state:**
- Empty matrix / empty first row — guard `cols` off `matrix[0]` only after checking `rows`.
- Single-cell query `row1==row2, col1==col2` → the formula still holds; verify it once by hand.
- Full-matrix query `(0,0,rows-1,cols-1)` → reduces to `pre[rows][cols]`, since the three subtracted/added terms are all 0. Nice sanity check.
- Negative values are allowed (`-10⁴ ≤ matrix[i][j] ≤ 10⁴`) — prefix sums are non-monotonic; nothing in the formula cares, but don't assume monotonicity anywhere.
- Overflow: `200 × 200 × 10⁴ = 4·10⁸` fits `int` but is uncomfortably close — build in **`long long`** and cast on return.
- Up to `10⁴` queries ⇒ per-query work must be O(1); an O(rows×cols) loop per query is the trap answer.

**C++ reference:**

```cpp
class NumMatrix {
public:
    NumMatrix(vector<vector<int>>& matrix) {
        int rows = matrix.size();
        int cols = rows ? matrix[0].size() : 0;

        // pre is 1-based-padded: pre[r][c] = sum of matrix[0..r-1][0..c-1].
        // The zero row/column removes every bounds check from sumRegion.
        pre.assign(rows + 1, vector<long long>(cols + 1, 0));

        for (int r = 0; r < rows; ++r) {
            for (int c = 0; c < cols; ++c) {
                // add the two overlapping neighbours, subtract their double-counted overlap
                pre[r + 1][c + 1] = matrix[r][c]
                                  + pre[r][c + 1]
                                  + pre[r + 1][c]
                                  - pre[r][c];
            }
        }
    }

    int sumRegion(int row1, int col1, int row2, int col2) {
        // whole - above strip - left strip + top-left corner (removed twice, add back once)
        long long total = pre[row2 + 1][col2 + 1]
                        - pre[row1][col2 + 1]
                        - pre[row2 + 1][col1]
                        + pre[row1][col1];
        return static_cast<int>(total);
    }

private:
    vector<vector<long long>> pre;   // (rows+1) x (cols+1)
};
```

**Dry run:** `matrix = [[1,2,3],[4,5,6],[7,8,9]]` → `pre[3][3] = 45`, `pre[1][3] = 6`, `pre[3][1] = 12`, `pre[1][1] = 1`.
`sumRegion(1,1,2,2) = 45 − 6 − 12 + 1 = 28`, and by hand `5+6+8+9 = 28`. ✓
Corner check: `sumRegion(0,0,2,2) = 45 − 0 − 0 + 0 = 45` = sum of 1..9. ✓

**Unlocks:**
- **1314 Matrix Block Sum** — same `pre`, but clamp the query box to the grid: `r1 = max(0, i−k)`, `r2 = min(rows−1, i+k)`, same for columns. Delta is purely the clamping.
- **3070 Count Submatrices with Top-Left Element and Sum ≤ k** — same `pre`, then iterate all `(r,c)` and test `pre[r+1][c+1] <= k`; delta is that `row1 = col1 = 0` always, so the formula collapses to a single lookup.
- **221 Maximal Square / 1277 Count Square Submatrices** (D18) — contrast, not a delta: those want a **DP** table (`min(3 neighbours)+1`), not a prefix sum. Knowing which of the two a 2D problem wants *is* the recognition drill.
- **308 Range Sum Query 2D — Mutable** — the follow-up. Delta: point updates make prefix sums O(rows) to repair, so switch to a **2D Fenwick tree** (`O(log r · log c)` update and query).
- **363 Max Sum of Rectangle No Larger Than K** — 2D prefix collapsed column-pair-by-column-pair into a 1D array, then `std::set::lower_bound` over running sums. Delta: prefix sum is only step 1.

---

## LC 1109 — Corporate Flight Bookings

**Recognize (target <2 min):**
Many **range updates**, one final read of the whole array, and **no queries in between** ⇒ **difference array** (prefix sum's inverse). The naive loop is `O(bookings × n) = 10⁵ × 2·10⁴ = 2·10⁹` — say that number out loud, it's the reason for the pattern. Rule of thumb: *range update + final full read ⇒ difference array; range read + point update ⇒ prefix sum/BIT.*

**Plan (say aloud before coding):**
- Keep `diff` where `diff[i] = answer[i] − answer[i−1]`. Adding `seats` to every index in `[first, last]` is exactly **two point writes**: `diff[first] += seats` and `diff[last+1] -= seats`.
- Size `diff` as `n + 1` so `last + 1 == n` is a legal, harmless write — that removes the `if (last+1 < n)` guard entirely. Cleaner than branching.
- The problem is **1-indexed**; convert once at the top (`first = b[0]-1, last = b[1]-1`) and never think about it again. Mixing conventions mid-function is the #1 bug here.
- Recover the answer with a single running prefix sum over `diff[0..n-1]`.
- Complexity: **O(bookings + n) time, O(n) space** (in-place if you're allowed to reuse the output buffer).

**Edge cases to state:**
- `last == n-1` (booking reaches the final flight) — handled by the `n+1` sizing, not by a branch.
- `first == last` (single-flight booking) → `+seats` at `i`, `−seats` at `i+1`; still correct.
- Flights with **no** bookings must report 0 — they do, since `diff` starts zeroed.
- Duplicate/overlapping bookings on the same range just accumulate; nothing special.
- Overflow: `10⁵` bookings × `10⁴` seats = `10⁹`, which fits `int` only barely — accumulate in **`long long`**, cast on write. State this; it's the exact kind of guard the rubric rewards.
- `n = 1` with one booking `[1,1,s]` → `[s]`.

**C++ reference:**

```cpp
class Solution {
public:
    vector<int> corpFlightBookings(vector<vector<int>>& bookings, int n) {
        // diff[i] = answer[i] - answer[i-1]. One extra slot so writing diff[last+1] == diff[n]
        // is always legal -> no boundary branch.
        vector<long long> diff(n + 1, 0);

        for (const auto& booking : bookings) {
            int first = booking[0] - 1;      // problem is 1-indexed; normalize once, here
            int last  = booking[1] - 1;
            int seats = booking[2];

            diff[first]    += seats;         // start adding at `first`
            diff[last + 1] -= seats;         // stop adding after `last`
        }

        vector<int> answer(n);
        long long running = 0;
        for (int i = 0; i < n; ++i) {
            running += diff[i];              // prefix sum of the difference array = the answer
            answer[i] = static_cast<int>(running);
        }
        return answer;
    }
};
```

**Dry run:** `bookings = [[1,2,10],[2,3,20],[2,5,25]], n = 5`.
`diff = [10, 45, −10, −20, 0, −25]` (slot 5 is the scratch slot).
Running: `10, 55, 45, 25, 25` → `[10,55,45,25,25]`. ✓

**Unlocks:**
- **1094 Car Pooling** — difference array over the **location** axis (capacity 0..1000) instead of the flight index; delta is that you then scan and assert `running <= capacity` rather than returning the array. Note the `to` endpoint is **exclusive** (passengers get off), so it's `diff[to] -= num`, not `diff[to+1]`.
- **1589 Max Sum of Range Sum Query** — use a difference array to count **how many requests cover each index**, then sort those frequencies and pair them with the sorted `nums` (greedy exchange argument). Delta: the difference array is a *counting* step feeding a greedy.
- **2381 Shifting Letters II** — same two point writes, but the accumulated value is a shift amount applied mod 26. Delta: `((running % 26) + 26) % 26` — the same negative-modulo guard as 523.
- **370 Range Addition** — literally this problem with the wrapper removed; free.
- **732 My Calendar III / 253 Meeting Rooms II** (D15) — the same `+1 / −1` idea on an event **sweep** when coordinates are sparse or huge: sort events instead of indexing an array. Delta: `map<int,int>` or sorted event list replaces the flat array.

---

## 60-second recap

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ PREFIX SUM + HASH STATE — Day 3                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ TRIGGER  contiguous subarray + exact/divisible/balanced target,              │
│          AND (negatives present OR condition not monotone)                   │
│          ⇒ sliding window is dead. Use prefix + hash.                        │
│                                                                              │
│ IDENTITY sum(i..j) = prefix[j] − prefix[i−1]                                 │
│          "for each right end j, which earlier prefix completes it?"           │
│                                                                              │
│ PICK THE MAP VALUE — this is the whole decision:                             │
│   COUNT   subarrays   → prefix → count,   seed {0:1}    560, 930, 974        │
│   LONGEST subarray    → prefix → EARLIEST idx, seed {0:−1}  525, 1124, 523   │
│   SHORTEST subarray   → prefix → LATEST   idx, seed {0:−1}  1590             │
│                                                                              │
│ KEY TRANSFORMS                                                               │
│   divisible by k   → key = ((prefix % k) + k) % k   ← C++ % can be NEGATIVE  │
│   equal 0s and 1s  → 0 ↦ −1, 1 ↦ +1, look for score repeat (525)            │
│   >2 symbols       → key = normalized count vector (3713/3714)               │
│   "distinct" count → NOT additive; prefix breaks, use a window (3721)        │
│                                                                              │
│ ALWAYS  query the map BEFORE inserting the current prefix                    │
│         seed the empty prefix ({0:1} or {0:−1}) or index-0 answers vanish     │
│         never overwrite an "earliest index" entry                            │
│         long long for prefixes — say it even when int would survive          │
│                                                                              │
│ 2D      pad to (rows+1)×(cols+1); query = whole − above − left + corner      │
│         immutable ⇒ prefix; mutable ⇒ 2D Fenwick (308)                       │
│                                                                              │
│ INVERSE range UPDATE + one final read ⇒ DIFFERENCE ARRAY                     │
│         diff[l] += v; diff[r+1] −= v; size n+1 to kill the boundary branch   │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Log in `PROGRESS.md`:** recognition time per problem, bugs caught in dry run, verdict AGAIN / OK / FAST.
**Tomorrow (D4):** two pointers × 9 — the other way to exploit sortedness. 15 is the SIM.
