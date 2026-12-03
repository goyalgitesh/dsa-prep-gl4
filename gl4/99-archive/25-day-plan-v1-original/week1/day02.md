# Day 2 (Thu Aug 13) — Sliding Window II: counting maps + exactly-K

**Problems:** 76 (**SIM**), 567, 992, 1358, 2461
**Concepts folder:** `concepts/sliding-window/`
**Warm-up (10 min, no notes):** re-derive **424** from scratch and answer "does `maxFreq` need
decrementing?" in two sentences. If you can't, 424 goes on the AGAIN pile.

---

## The centerpiece: `exactly(K) = atMost(K) − atMost(K−1)`

Yesterday every window maximized a **length**. Today most of them **count subarrays**, and the
counting family has exactly one hard idea. Learn it once and 992, 1248, 930, 713 and a dozen
"how many subarrays with exactly …" problems collapse into a 12-line function.

**Why you can't window "exactly K" directly.** Sliding windows need the predicate to be
**downward-closed**: valid window ⇒ every sub-window valid. "At most K distinct" is
downward-closed (throwing elements away can't add distinct values). "**Exactly** K distinct"
is **not** — shrink a 3-distinct window and you may land on 2. So there is no single monotone
`left` for it, and any attempt to write one produces a subtly wrong `while` condition. Say
this out loud; it's the sentence that shows you understand *why* the trick exists rather than
just having memorized it.

**The counting primitive.** In an `atMost` window, once `[left..right]` is the *longest* valid
window ending at `right`, every one of its suffixes is also valid, and those are exactly the
valid subarrays ending at `right`:

```
total += right - left + 1;     // # of valid subarrays ending at `right`
```

That one line is the whole `atMost` function. Then:

```
exactly(K) = atMost(K) - atMost(K-1)
```

because the set of "≤ K" subarrays minus the set of "≤ K−1" subarrays is precisely the "= K"
subarrays. **Cost:** two linear passes, still O(n) — say "two passes, still linear" before an
interviewer asks.

**When it applies:** the measure you're bounding must be **monotone non-decreasing as the
window grows** — distinct count, sum of **non-negative** values, count of odds, product of
values ≥ 1. If the measure isn't monotone (sums with negatives), `atMost` itself can't be
computed with a window and you fall back to prefix sums + a hash map (Day 3's 560).

**The other way (mention it, don't default to it):** keep **two** left pointers — `leftNear`
(smallest window still having ≥K distinct) and `leftFar` (window with ≥K−1) — and add
`leftFar - leftNear` per `right`. One pass, but two interlocked invariants to keep straight
under pressure. The subtraction identity is the one to write in an interview.

---

### 45-min SIM

> **Interview mode. Set a 45-minute timer and do not stop it.**
> - **No notes, no autocomplete, no compiling until you have dry-run it yourself.**
> - **Talk aloud the entire time.** Narrate the invariant, not just the syntax.
> - Script: (1) restate the problem, (2) ask 2 clarifying questions — for 76 the real ones are
>   *"is it case-sensitive?"* and *"do duplicates in `t` have to be matched with multiplicity?"*,
>   (3) hand-walk one example, (4) **state approach + time/space complexity BEFORE typing**,
>   (5) code, (6) dry-run your own code line by line, (7) edge sweep aloud, (8) answer the
>   standard follow-up: *"what if `t` were huge / the alphabet unbounded?"*
> - Complexity stated after coding instead of before ⇒ rerun this sim tomorrow.

## LC 76 — Minimum Window Substring

**Recognize (target <2 min):**
- "**minimum window** in `s` such that every character of `t` (**including duplicates**) is
  included" → min-window + **multiplicity** counting. The words "including duplicates" are the
  problem; without them a bitmask would do.
- Min-window ⇒ **mirrored loop** (yesterday's 209): shrink *while valid*, record *inside* the
  shrink loop.
- The tell for the `need/have` template: a **multiset containment** requirement
  ("contains all of", "covers", "at least this many of each"). 567 and 438 are the fixed-length
  cousins; 30 is the same thing keyed by words.

**Plan (say aloud before coding):**
- `need[c]` initialized from `t`. A single scalar `missing = t.size()` tracks *total* unmet
  demand — this is what turns an O(Σ) per-step comparison into O(1).
- Extend: `if (need[s[right]]-- > 0) --missing;` — **post-decrement compare**. Only a char that
  was still *demanded* (`need > 0`) reduces `missing`; surplus and irrelevant chars just drive
  `need` negative, which harmlessly records how much slack we can evict later.
- Shrink while `missing == 0`: record the best `(len, start)` **first**, then
  `if (need[s[left]]++ == 0) ++missing;` — a char only becomes "missing" again when its need
  returns from 0 to 1, i.e. it was genuinely load-bearing.
- Return `s.substr(bestStart, bestLen)`, or `""` if never satisfied.
- **Time O(|s| + |t|)**, **space O(Σ) = O(128)**. Say `O(|s|)` not `O(128·|s|)` — the `missing`
  counter is precisely what removes the alphabet factor.

**Edge cases to state:**
- `|t| > |s|` → `""` (early return, and it also protects the `substr`).
- `t` empty → `""` by convention; ask, then handle it.
- **Case sensitivity**: constraints allow **upper and lower case**, so size the table `128`.
  A 26-slot array is the single most common 76 bug.
- Duplicates in `t` (`s="ADOBECODEBANC", t="AABC"`) → the multiset requirement bites; a
  set-based solution silently returns a too-short window.
- `s == t` → the whole string. Answer is the entire `s` → make sure `left` may stay at 0.
- No valid window at all → `""`, not `s`, not a crash on `substr`.
- Ties: the statement guarantees uniqueness, but write `<` (strictly better) so you return the
  **first** minimal window rather than depending on that guarantee.

**C++ reference:**

```cpp
class Solution {
public:
    string minWindow(string s, string t) {
        if (t.empty() || s.size() < t.size()) return "";

        vector<int> need(128, 0);              // 128: s and t contain BOTH cases
        for (char c : t) ++need[c];

        int missing = (int)t.size();           // total unmet demand, counting duplicates
        int bestLen = INT_MAX, bestStart = 0, left = 0;

        for (int right = 0; right < (int)s.size(); ++right) {
            // Post-decrement compare: only a still-DEMANDED char (need > 0) pays down
            // `missing`. Surplus/irrelevant chars push need negative = evictable slack.
            if (need[s[right]]-- > 0) --missing;

            // MIRRORED LOOP: window is valid, so shrink while it stays valid and
            // record INSIDE -- the last valid window is the shortest ending at `right`.
            while (missing == 0) {
                if (right - left + 1 < bestLen) {      // strict: keep the first minimum
                    bestLen   = right - left + 1;
                    bestStart = left;
                }
                // A char re-enters "missing" only when its need climbs 0 -> 1,
                // i.e. it was load-bearing rather than surplus.
                if (need[s[left]]++ == 0) ++missing;
                ++left;
            }
        }
        return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
    }
};
```

**Dry run:** `s = "ADOBECODEBANC", t = "ABC"`
- `right = 5` (`C`): `missing` hits 0 → record window `[0..5] = "ADOBEC"`, len 6; evicting `A` sends `need['A']` 0→1 so `missing = 1`, `left = 1`.
- `right = 10` (`A`): valid again. The shrink walks `left` from 1 to 6 — every evicted char is surplus (`need < 0`, no `missing` change) and no window beats len 6 — and stops when the `C` at index 5 leaves, restoring `missing = 1`.
- `right = 12` (`C`): valid; the shrink records `"EBANC"` (5) then `"BANC"` (**4**) and halts when the `B` at index 9 leaves. Answer **"BANC"**.

**Unlocks:**
- **LC 30 (Substring with Concatenation of All Words):** identical `need`/`have` template with
  three deltas — (1) the map is keyed by **whole words**, not chars
  (`unordered_map<string,int>`), (2) the window slides in **`wordLen` strides**, so you run
  `wordLen` independent windows for offsets `0..wordLen-1`, and (3) a word not in the map is a
  hard reset (clear the window and jump `left` past it) rather than negative slack. All words
  having equal length is exactly what makes the striding legal.

---

## LC 567 — Permutation in String

**Recognize (target <2 min):**
- "**permutation of `s1`**" is a synonym for "**same character multiset**" → frequency match,
  never generate permutations. If you hear yourself say "backtracking", you've misread it.
- A permutation has a **fixed length** → **fixed-size window** of `|s1|` over `s2`. No `while`
  loop, no shrink condition: you add on the right and evict at `right - |s1|` unconditionally.
- Family tell: "anagram", "permutation", "rearrangement", "same letters" + a length-`m`
  substring ⇒ fixed window + freq compare.

**Plan (say aloud before coding):**
- Naive-but-fine: keep `count[26]` for the window and compare against `need[26]` each step →
  **O(26n)**. Perfectly acceptable; say it, then offer the upgrade.
- Upgrade to **O(n)**: keep a single `diff[26]` = `need − window`, plus a scalar
  `matched` = number of letters with `diff == 0`. Every pointer move touches one letter, so
  update `matched` in O(1): the letter either just reached 0 (`++matched`) or just left 0
  (`--matched`). Return `true` when `matched == 26`.
- **Time O(n), space O(26)**.
- Say the early return: the first matching window is enough, no need to scan on.
- Constraints are lowercase-only here → 26 is correct (unlike 76). Note the contrast; it shows
  you read constraints rather than pattern-matching table sizes.

**Edge cases to state:**
- `|s1| > |s2|` → `false`, early return (also guards the eviction index).
- `|s1| == |s2|` → single window; the loop must still evaluate it (off-by-one on the eviction
  guard `right >= m` is the classic bug).
- `s1` with repeats (`s1 = "aab"`) → multiplicity matters; a 26-bool "seen" array fails.
- `s1 == s2` → `true`.
- `s1 = "adc", s2 = "dcda"` → `true` (match is `"dca"`, offset 1) — proves you're sliding, not
  just checking the prefix.
- `s1 = "hello", s2 = "ooolleoooleh"` → `false`; the letters are all present overall but never
  inside one window. Nails "window, not global count".

**C++ reference:**

```cpp
class Solution {
public:
    bool checkInclusion(string s1, string s2) {
        int m = (int)s1.size(), n = (int)s2.size();
        if (m > n) return false;

        // diff[c] = (# of c still needed) - (# of c currently in the window).
        vector<int> diff(26, 0);
        for (char c : s1) ++diff[c - 'a'];

        int matched = 0;                        // # of letters whose diff == 0
        for (int i = 0; i < 26; ++i) if (diff[i] == 0) ++matched;

        for (int right = 0; right < n; ++right) {
            int in = s2[right] - 'a';           // one letter enters the window
            if (--diff[in] == 0)      ++matched;      // just became balanced
            else if (diff[in] == -1)  --matched;      // just left balance (now surplus)

            if (right >= m) {                   // FIXED window: unconditional eviction
                int out = s2[right - m] - 'a';
                if (++diff[out] == 0)     ++matched;
                else if (diff[out] == 1)  --matched;
            }

            // INVARIANT: after the eviction the window is exactly min(right+1, m) wide;
            // all 26 letters balanced <=> that window is a permutation of s1.
            if (matched == 26) return true;
        }
        return false;
    }
};
```

**Dry run:** `s1 = "ab", s2 = "eidbaooo"`
- `right = 0..2` (`e,i,d`): window is 2 wide from `right=1` on, but `a`/`b` stay unbalanced → `matched < 26`.
- `right = 3` (`b`): `diff['b'] 1→0` → `++matched`; window `"db"`, `d` is surplus (`diff = -1`) → still short.
- `right = 4` (`a`): `diff['a'] 1→0` → `++matched`; eviction of `d` at index 2 restores `diff['d']` to 0 → `++matched` → `matched == 26`, window `"ba"`. Answer **true**.

**Unlocks:**
- **LC 438 (Find All Anagrams in a String):** the same fixed window verbatim — instead of
  `return true`, `push_back(right - m + 1)` and keep scanning. One-line delta; the only new
  thought is that the output is O(n) sized.
- **LC 49 (Group Anagrams):** **no window at all** — the frequency signature stops being a
  *comparison* and becomes a **hash key** (`sorted(word)` or a 26-count string). Same insight
  ("a permutation class ≡ its char multiset"), different data structure. Recognize the switch by
  "group / bucket all of them" versus "find one substring".

---

## LC 992 — Subarrays with K Different Integers

**Recognize (target <2 min):**
- "**good** subarray = **exactly** `k` different integers" + "**return the number of** good
  subarrays" → the word **exactly** plus **count** ⇒ `atMost(K) − atMost(K−1)`. Two words, one
  decision, under 30 seconds.
- Contrast with yesterday's 904, which was *at most 2 distinct* and asked for a **length**.
  Same `atMost` window; the objective (count vs max length) and the *exactly* wrapper are the
  only deltas.
- If instead it said "at most k", you'd write **one** pass and be done. If it says "exactly",
  you write the subtraction. Never try to window "exactly" directly.

**Plan (say aloud before coding):**
- Write `atMost(nums, k)`: standard shrinkable distinct window (`map.size() > k` → evict, and
  **erase keys at zero**), accumulating `total += right - left + 1`.
- Answer = `atMost(k) - atMost(k-1)`. State *why* before coding: the "≤ k" set minus the
  "≤ k−1" set is the "= k" set.
- **Time O(n)** (two linear passes), **space O(k)** live keys.
- Complexity of the naive alternative for contrast: O(n²) subarrays — say it and reject it.
- Prove the counting line: if `[left..right]` is the longest valid window ending at `right`,
  its `right - left + 1` suffixes are all valid and nothing longer is — so no double counting
  across different `right` values, since each subarray has exactly one right endpoint.

**Edge cases to state:**
- `k = 1` → `atMost(0)` must return **0**. Verify it naturally does: the shrink loop drives
  `left` to `right + 1`, making each term 0. No special case needed, but *say* it.
- All elements identical, `k = 1` → `n(n+1)/2` (`[1,1,1,1]` → 10). Good overflow smoke test.
- `k > (distinct in nums)` → 0.
- `n = 1`.
- **Overflow:** `n` up to 2e4 ⇒ intermediate `atMost` up to ~2e8. Fits in `int`, but there is no
  headroom, so accumulate in `long long` and cast once at the end. On the near-identical 930
  with larger `n`, `long long` is mandatory.
- Erase-on-zero omitted ⇒ `map.size()` overcounts and both passes are wrong in the same
  direction, so the *difference* can still look plausible on small tests. Call the invariant out.

**C++ reference:**

```cpp
class Solution {
    // Number of subarrays containing AT MOST k distinct values.
    // Monotone: growing the window can only raise the distinct count, so the
    // predicate is downward-closed and a single monotone `left` is legal.
    static long long atMostKDistinct(const vector<int>& nums, int k) {
        if (k < 0) return 0;                    // defensive: atMost(-1) is empty
        unordered_map<int, int> count;          // value -> occurrences in window
        long long total = 0;
        int left = 0;

        for (int right = 0; right < (int)nums.size(); ++right) {
            ++count[nums[right]];

            // count.size() == live distinct count -- true only if we erase at zero.
            while ((int)count.size() > k) {
                if (--count[nums[left]] == 0) count.erase(nums[left]);
                ++left;
            }

            // [left..right] is the LONGEST valid window ending at `right`, so its
            // (right-left+1) suffixes are exactly the valid subarrays ending here.
            total += right - left + 1;
        }
        return total;
    }

public:
    int subarraysWithKDistinct(vector<int>& nums, int k) {
        // exactly(k) = atMost(k) - atMost(k-1)
        return (int)(atMostKDistinct(nums, k) - atMostKDistinct(nums, k - 1));
    }
};
```

**Dry run:** `nums = [1,2,1,2,3], k = 2` (expected 7)
- `atMost(2)`: per-`right` contributions `1, 2, 3, 4, 2` → **12** (at `right=4` the window shrinks to `[2,3]`).
- `atMost(1)`: contributions `1, 1, 1, 1, 1` → **5** (no two adjacent equal values, so every window is length 1).
- `12 − 5 = ` **7** — matching the enumerated `[1,2] [2,1] [1,2] [2,1] [1,2,1] [2,1,2] [1,2,1,2]`.

**Unlocks:**
- **LC 1248 (Count Number of Nice Subarrays):** same identity, different monotone measure —
  replace "distinct count" with "**count of odd numbers**" (`nums[i] & 1`), so `atMost(k)` needs
  a single `int odds` instead of a map. `exactly(k) = atMost(k) − atMost(k−1)` verbatim.
- **LC 930 (Binary Subarrays With Sum):** the measure becomes the **window sum**, monotone only
  because the values are 0/1 (non-negative). `exactly(goal) = atMost(goal) − atMost(goal−1)`,
  and `goal = 0` needs `atMost(-1) = 0` — which is exactly what the `k < 0` guard is for.
- **LC 713 (Subarray Product Less Than K):** this is **the `atMost` half alone** — one pass, no
  subtraction, because it already says "less than". Deltas: maintain a running **product**
  (divide out on eviction, and `long long` it), and guard `k <= 1` → return **0**, since with
  `nums[i] >= 1` no product can be below 1 and the shrink loop would otherwise run `left` past
  `right`.

---

## LC 1358 — Number of Substrings Containing All Three Characters

**Recognize (target <2 min):**
- Alphabet is exactly `{a,b,c}` + "**return the number of substrings containing all three**"
  → counting window, but the *complement* of 992: the predicate ("has all 3") is **upward**-closed
  (grow the window and it stays valid), not downward-closed.
- That flip changes the counting line. Upward-closed + "count them" ⇒ for each `right`, count
  the valid **starts**, which form a **prefix** `[0 .. maxValidStart]` → `ans += left + 1`.
  Compare 992's downward-closed case, where you counted valid **suffixes** as `right - left + 1`.
- Recognizing which of the two counting lines applies, in one look, is the whole skill here.

**Plan (say aloud before coding):**
- Keep `cnt[3]`. For each `right`, shrink from the left **while the leftmost char is redundant**
  (`cnt[s[left]] > 1`) — that never breaks validity, and it drives `left` to the **largest**
  start whose window still holds all three.
- Then if `cnt[0] && cnt[1] && cnt[2]`, every start in `0..left` is valid (they're supersets of
  a valid window) and `left+1` is maximal because `s[left]` now has count 1 — removing it would
  drop a letter to zero. So `ans += left + 1`.
- **Time O(n), space O(1)** (three counters).
- Equivalent one-liner worth naming: track `last[a], last[b], last[c]` and add
  `min(last[a], last[b], last[c]) + 1` per `right`. It's the *same number* — `left` after the
  shrink **is** that min — and it's the version to write if you'd rather not defend a shrink
  condition. Know both; they're the same fact from two angles.
- Overflow: answer up to ~n²/2 with n = 5e4 ⇒ ~1.25e9. The statement guarantees a 32-bit fit,
  but say `long long` for the accumulator and move on.

**Edge cases to state:**
- `n < 3` → 0; the `all three` test never passes.
- A letter missing entirely → 0 (`"ccccc"` → 0). Contrast `"aaacb"` → **3** (only the windows
  ending at `b` qualify) — a good check that you're counting starts, not windows.
- The **complement/dual** framing: if the answer had been "count substrings **missing** at least
  one letter", you'd take `n(n+1)/2 − ans`. Mention it; it's a common follow-up.
- Redundancy shrink must use `> 1`, not `>= 1` — `>= 1` evicts a load-bearing char and `left`
  overshoots (and can pass `right`).
- All same letter repeated → 0, and `left` must not run past `right`. The `> 1` condition
  guarantees that: the char at `right` always has count ≥ 1 so the loop stops.
- Uniform-ish strings like `"abcabc"` → 10; run it, it exercises every branch.

**C++ reference:**

```cpp
class Solution {
public:
    int numberOfSubstrings(string s) {
        int cnt[3] = {0, 0, 0};                 // occurrences of 'a','b','c' in window
        int left = 0;
        long long ans = 0;

        for (int right = 0; right < (int)s.size(); ++right) {
            ++cnt[s[right] - 'a'];

            // Drop only REDUNDANT leading chars (count > 1): validity is preserved,
            // and `left` ends at the LARGEST start whose window still has all three.
            while (cnt[s[left] - 'a'] > 1) {
                --cnt[s[left] - 'a'];
                ++left;
            }

            // Predicate is upward-closed: if [left..right] is valid, so is every
            // window starting at 0..left. `left` is maximal (s[left] has count 1),
            // hence exactly left+1 valid substrings END at `right`.
            if (cnt[0] > 0 && cnt[1] > 0 && cnt[2] > 0) ans += left + 1;
        }
        return (int)ans;
    }
};
```

**Dry run:** `s = "abcabc"` (expected 10)
- `right = 2`: window `"abc"`, nothing redundant, `left = 0` → `ans += 1` → **1**.
- `right = 3` (`a`): `cnt[a] = 2` → evict `s[0]='a'`, `left = 1`; window `"bca"` valid → `ans += 2` → **3**.
- `right = 4` → `left = 2`, `ans += 3` → 6; `right = 5` → `left = 3`, `ans += 4` → **10**.

**Unlocks:**
- **LC 2799 (Count Complete Subarrays in an Array)** — the *2799-type* note in the master table:
  identical `left + 1` counting, with "contains all three letters" generalized to "contains **as
  many distinct values as the whole array**". Two deltas: precompute
  `total = distinct(nums)` once, and swap the three counters for an `unordered_map` whose
  `size()` you compare against `total` (erase at zero, as always). The redundancy shrink becomes
  `while (count[nums[left]] > 1)`. Same proof, same counting line.

---

## LC 2461 — Maximum Sum of Distinct Subarrays With Length K

**Recognize (target <2 min):**
- "**subarrays of length k**" → **fixed-size** window: evict unconditionally at `right >= k`,
  no shrink loop, no `while`. Fixed length is the single strongest structural hint in the whole
  sliding-window family — spot the literal `k`-length phrasing and half the code is decided.
- "**all elements are distinct**" → dedup map, checked as `map.size() == k`. In a window of
  exactly `k` elements, `size() == k` ⟺ all distinct. That equivalence is the trick; don't keep
  a separate "duplicates" counter.
- "**maximum sum**" → running sum, updated in lockstep with both pointer moves.
- So: yesterday's 1004 with the predicate swapped for distinctness and the window pinned to
  length `k`.

**Plan (say aloud before coding):**
- Running `long long sum` + `unordered_map<int,int> count`.
- Per `right`: add to sum and map; if `right >= k`, evict `nums[right-k]` from both (**erase at
  zero**); then if `right >= k-1 && count.size() == k`, candidate `best = max(best, sum)`.
- Return `best`, initialized to **0** — the contract is "return 0 if no such subarray exists".
- **Time O(n), space O(k)**.
- Call out the overflow up front: `k` up to 1e5, `nums[i]` up to 1e9 ⇒ sums to ~1e14. `int`
  is wrong; the return type is `long long` for exactly this reason.

**Edge cases to state:**
- No valid window at all (`[4,4,4], k = 3`) → **0**, not `LLONG_MIN`, not the best invalid sum.
- `k = 1` → answer is `max(nums)`; every single-element window is trivially distinct.
- `k == n` → one window; the guard must still evaluate it (`right >= k-1`).
- `k > n` → 0 (the eviction/candidate guards never both fire; no special case needed, but say it).
- All elements distinct → it degenerates to plain max-sum-of-`k`-consecutive.
- **Overflow** (repeat it — it's the graded detail): accumulate and return `long long`.
- Erase-on-zero: without it `count.size()` never returns to `k` after the first duplicate and
  you'll return 0 on valid inputs.

**C++ reference:**

```cpp
class Solution {
public:
    long long maximumSubarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> count;           // value -> occurrences in window
        long long sum = 0, best = 0;             // best = 0 is the "none exists" contract

        for (int right = 0; right < (int)nums.size(); ++right) {
            sum += nums[right];
            ++count[nums[right]];

            if (right >= k) {                    // FIXED window: unconditional eviction
                int out = nums[right - k];
                sum -= out;
                if (--count[out] == 0) count.erase(out);
            }

            // Window is exactly k wide once right >= k-1. In a k-wide window,
            // count.size() == k  <=>  all k elements are distinct.
            if (right >= k - 1 && (int)count.size() == k) {
                best = max(best, sum);
            }
        }
        return best;
    }
};
```

**Dry run:** `nums = [1,5,4,2,9,9,9], k = 3` (expected 15)
- `right = 2`: window `[1,5,4]`, sum 10, `size() == 3` → `best = 10`.
- `right = 3`: evict 1 → `[5,4,2]`, sum 11, distinct → `best = 11`. `right = 4`: `[4,2,9]`, sum **15** → `best = 15`.
- `right = 5`: `[2,9,9]`, `size() == 2 ≠ 3` → rejected. `right = 6`: `[9,9,9]`, `size() == 1` → rejected. Answer **15**.

**Unlocks:**
- **LC 1423 (Maximum Points You Can Obtain from Cards)** — the *inverted window*: you take `k`
  cards from **either end**, so the cards you **leave** form one contiguous block of size `n−k`.
  Answer = `totalSum − (minimum sum of a window of size n−k)`. Same fixed-window machinery,
  flipped objective (minimize the complement). Edge case the inversion creates: `k == n` ⇒
  window size 0 ⇒ answer is the whole total.
- **LC 1695 (Maximum Erasure Value):** relax the fixed `k` back to a **variable-length**
  shrinkable window (`while (count[nums[right]] > 1) evict`) while keeping the distinctness
  predicate and the sum objective. It is 2461 with the length pin removed — and it's the same
  problem 904 unlocks from the other direction, which is a good sign your pattern map is right.

---

## 60-second recap

| # | Problem | One-line takeaway |
|---|---|---|
| — | **The identity** | `exactly(K) = atMost(K) − atMost(K−1)`, because "exactly" isn't downward-closed and can't be windowed directly. Two linear passes = still O(n). |
| 76 | Min Window Substring | `need[]` + one scalar `missing`; post-decrement compare so surplus chars go negative. Min-window ⇒ shrink while **valid**, record **inside**. Table size **128**. |
| 567 | Permutation in String | Permutation ≡ same multiset ⇒ **fixed** window + `diff[26]` with a `matched` counter for O(1) updates. |
| 992 | Subarrays with K Distinct | `atMost` counts with `total += right - left + 1`; `atMost(0) = 0` falls out for free. Erase map keys at zero or `size()` lies. |
| 1358 | Substrings With All Three Chars | Upward-closed predicate ⇒ count valid **starts**: shrink only redundant (`count > 1`) chars, then `ans += left + 1`. Same as `min(lastA,lastB,lastC)+1`. |
| 2461 | Max Sum Distinct Subarray Len K | Fixed window: unconditional evict at `right >= k`; `map.size() == k` ⟺ distinct; **`long long`**; no window ⇒ return **0**. |

**Direction cheat-line:** downward-closed predicate → count **suffixes** (`right-left+1`);
upward-closed predicate → count **starts** (`left+1`). Getting that dichotomy right in under a
minute is the entire day.

**Tomorrow's warm-up:** re-derive **992** from a blank file — both `atMost` and the subtraction
— and state in one sentence why a single "exactly K" window is impossible. Then log recognition
time, dry-run bugs caught, and AGAIN/OK/FAST per problem in `PROGRESS.md`.
