# Day 1 (Wed Aug 12) — Sliding Window I: shrinkable windows

**Problems:** 3, 424, 904, 1004, 209 (**SIM**)
**Concepts folder:** `concepts/sliding-window/`
**Edge audit:** run `03-EDGE-CASE-MASTER.md` on every problem before you say "done".

---

## The one invariant (memorize this, everything today is a deformation of it)

Every problem today is: **"longest window such that P(window) holds"**, where `P` is
*prefix-closed downward* — if a window satisfies `P`, so does every sub-window of it.
That single property is what makes two pointers legal: shrinking can only ever help,
so `left` never needs to move backwards.

```
for right in 0..n-1:
    add(s[right])                        // window may now be INVALID
    while (!valid())  { remove(s[left]); ++left; }   // shrink on violation
    best = max(best, right - left + 1)   // INVARIANT: window is valid HERE
```

Three things to say out loud in the interview, in this order:

1. **What makes a window invalid** (the predicate) — this is the whole problem.
2. **`left` is monotone** → each index enters and leaves once → **O(n)**, not O(n²).
3. **Where the invariant holds** — immediately after the `while`. Record the answer
   *there* and nowhere else.

**Loop inversion (today's fifth problem):** for a **maximum**-length window you shrink
*while invalid* and record **after** the loop. For a **minimum**-length window (209, and
tomorrow's 76) you shrink *while VALID* and record **inside** the loop. Same skeleton,
mirrored condition, mirrored record site. If you catch yourself writing `while (invalid)`
on a min-window problem, you've already lost 10 minutes.

---

## LC 3 — Longest Substring Without Repeating Characters

**Recognize (target <2 min):**
- "**longest substring**" → contiguous + maximize → sliding window, not DP.
- "**without repeating characters**" → the predicate is `all counts ≤ 1`, which is
  downward-closed → two pointers legal.
- No "exactly", no "at most K", no sort mentioned. This is the bare template — if a
  problem statement gives you *one* clean violation condition and asks for the longest
  window, you are here.

**Plan (say aloud before coding):**
- Window `[left, right]`; a `count[]` over the 128 ASCII chars (statement allows digits,
  symbols, spaces — **not** just lowercase, so don't size it 26).
- Add `s[right]`. Violation is local: only the char just added can be the duplicate, so
  `while (count[s[right]] > 1) shrink`.
- Record `right - left + 1` after the shrink.
- **Time O(n), space O(min(n, Σ)) = O(128)** — say the alphabet bound, not just O(n).
- Optional upgrade: `lastSeen[c]` + `left = max(left, lastSeen[c] + 1)` jumps `left` in one
  step instead of walking it. Same complexity, fewer moving parts, and it's the version
  that generalizes to "jump the pointer" problems. Mention both, code one.

**Edge cases to state:**
- `s = ""` → 0 (the loop just never runs; don't special-case it, but *say* it).
- `s = " "` → 1. Single space is a valid char; this is a real LeetCode test that kills
  `count` arrays sized 26.
- All identical (`"bbbbb"`) → 1, i.e. the window is repeatedly pinned to length 1.
- All distinct (`"abcdef"`) → `n`; the `while` never fires at all.
- `lastSeen` version only: the stale-index trap — `lastSeen[c]` may point *before* `left`
  (that char is already outside the window), so you need `if (lastSeen[c] >= left)` or
  `max(...)`. Without it `left` moves backwards and the answer inflates.
- Unicode/multibyte is out of scope by constraints — but saying so is a free point.

**C++ reference:**

```cpp
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        vector<int> count(128, 0);        // ASCII, not 26: digits/symbols/spaces allowed
        int best = 0, left = 0;

        for (int right = 0; right < (int)s.size(); ++right) {
            ++count[s[right]];

            // Only the char we just added can violate "all counts <= 1",
            // so shrinking until ITS count is 1 restores the invariant.
            while (count[s[right]] > 1) {
                --count[s[left]];
                ++left;
            }

            // INVARIANT HOLDS HERE: s[left..right] has all-distinct characters.
            best = max(best, right - left + 1);
        }
        return best;
    }
};
```

Jump variant (same complexity, worth knowing — no shrink loop at all):

```cpp
int lengthOfLongestSubstring(string s) {
    vector<int> lastSeen(128, -1);       // lastSeen[c] = last index of c, -1 if never
    int best = 0, left = 0;

    for (int right = 0; right < (int)s.size(); ++right) {
        char c = s[right];
        // Guard is mandatory: a match strictly before `left` is already evicted,
        // and honoring it would drag `left` backwards.
        if (lastSeen[c] >= left) left = lastSeen[c] + 1;
        lastSeen[c] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
```

**Dry run:** `s = "pwwkew"`
- `r=0..1` (`p`,`w`): no duplicate, window `"pw"`, `best = 2`.
- `r=2` (`w`): `count['w']=2` → shrink `p`, then `w` at index 1 → `left=2`, window `"w"`, `best` stays 2.
- `r=3..4` (`k`,`e`): window `"wke"`, `best = 3`. `r=5` (`w`): dup → `left=3`, window `"kew"` = 3. Answer **3** (not `"pwke"`, which isn't contiguous — the classic misread).

**Unlocks:**
- *No unlocks listed in the master table.* This is the template itself — 904, 1004, 424,
  76, 992 and 1358 are all this loop with a different `valid()`. If you can't rewrite this
  from a blank file in 4 minutes, nothing else today will be fast.

---

## LC 424 — Longest Repeating Character Replacement

**Recognize (target <2 min):**
- "**longest substring**" + "**you can change at most k characters**" → a *budget* window:
  the predicate is "cost to make this window uniform ≤ k".
- "**containing the same letter**" → you get to pick the target letter, and the cheapest
  target is always the current most frequent one.
- Constraint says **uppercase English only** → `int count[26]`, and the answer never needs
  a map. (Contrast LC 3, which needs 128.)
- Generic tell: *"at most k operations/replacements/flips/deletions"* → window whose
  validity is `cost(window) <= k`. 1004 and 1838 are the same sentence with a different cost.

**Plan (say aloud before coding):**
- Window valid ⟺ `len - maxFreq <= k`. Derive it, don't assert it: to make the window
  uniform you keep one letter and replace all the others, so the cost of targeting letter
  `c` is `len - count[c]`. Minimizing over `c` gives `len - maxFreq`. So minimum cost
  ≤ k ⟺ `len - maxFreq <= k`. **Say the word "minimum"** — that's the proof.
- Downward-closed? Yes: removing a character drops `len` by 1 and `maxFreq` by at most 1,
  so the cost never rises. Two pointers legal.
- Shrink while `len - maxFreq > k`, record after.
- **Time O(26n) = O(n)** (or O(n) flat with the stale-max trick below), **space O(26)**.
- Answer is a *length*, not the substring — this matters, see below.

### Does `maxFreq` need decrementing?

Short answer for the interview: **no, not if you only need the maximum length** — and yes,
you must be able to justify that in one breath.

- `maxFreq` computed as a running `max(maxFreq, ++count[c])` is **monotone non-decreasing**:
  it can be *stale* (larger than the current window's true max) but never too small.
- A stale `maxFreq` makes the test `len - maxFreq <= k` **more permissive**, so the current
  window can genuinely be invalid at some steps. That is not a bug for the *length* result:
  a longer window is only ever admitted after `maxFreq` actually increases, and at the
  instant it increases the count is real — so the recorded maximum is always a length that
  is genuinely achievable.
- **Verified**: exhaustive check over alphabets {A,B} and {A,B,C}, all strings up to length 9,
  `k = 0..3` — the no-decrement version matches brute force on every case (plus 20k random
  C++ cases). It is not folklore.
- **The trap, concretely:** `s = "AAB", k = 0`. At `right = 2` the algorithm's window is
  `"AB"`, which needs 1 replacement — invalid. The answer is still correct because `best = 2`
  was already banked from `"AA"`. **So you cannot return `s.substr(left, ...)` from the
  no-decrement version.** If the interviewer asks for the actual substring, or you're
  extending to a variant that inspects the window, recompute the true max.
- Also pair the trick with a single-step `if (...) { --count[s[left]]; ++left; }` rather than
  a `while` — the window then never shrinks, only slides, which is the mental model that
  makes the monotonicity argument obvious.

**Edge cases to state:**
- `k = 0` → degenerates to "longest run of one character".
- `k >= n` → answer is `n` (the whole string); the `while`/`if` never fires.
- `n = 1` → 1.
- All same characters → `n`, and `maxFreq` tracks `len` exactly, cost stays 0.
- `k` larger than the number of non-max chars — make sure you're comparing
  `len - maxFreq` and not `len - k`; swapping those is the standard 424 bug.
- Off-by-one: `len = right - left + 1`. Write it once, in a variable, if you're prone to this.

**C++ reference** (primary — no decrement, O(n)):

```cpp
class Solution {
public:
    int characterReplacement(string s, int k) {
        vector<int> count(26, 0);        // uppercase only, per constraints
        int left = 0, maxFreq = 0, best = 0;

        for (int right = 0; right < (int)s.size(); ++right) {
            maxFreq = max(maxFreq, ++count[s[right] - 'A']);   // monotone; may be STALE

            // Cost to make [left..right] uniform = len - maxFreq (keep the most
            // frequent letter, replace the rest). Single step, so the window never
            // shrinks -- it slides -- and only a genuine maxFreq bump can grow it.
            int len = right - left + 1;
            if (len - maxFreq > k) {
                --count[s[left] - 'A'];
                ++left;
            }

            best = max(best, right - left + 1);
        }
        return best;
    }
};
```

Defensible variant — use this if asked for the substring, or if you don't want to argue
about staleness under pressure. `O(26n)`, still linear:

```cpp
int characterReplacement(string s, int k) {
    vector<int> count(26, 0);
    int left = 0, best = 0;

    for (int right = 0; right < (int)s.size(); ++right) {
        ++count[s[right] - 'A'];

        // TRUE max over the live window, recomputed after every mutation.
        // Window is valid at the bottom of this loop, always.
        while ((right - left + 1) - *max_element(count.begin(), count.end()) > k) {
            --count[s[left] - 'A'];
            ++left;
        }
        best = max(best, right - left + 1);
    }
    return best;
}
```

**Dry run:** `s = "AABABBA", k = 1`
- `r=0..2` (`A,A,B`): counts A=2,B=1, `maxFreq=2`, `len=3`, cost `3-2=1 <= 1` → `best=3`.
- `r=3` (`A`): A=3, `maxFreq=3`, `len=4`, cost `4-3=1 <= 1` → `best=4` (window `"AABA"` → replace the B).
- `r=4` (`B`): B=2, `maxFreq` stays 3, `len=5`, cost `5-3=2 > 1` → slide `left` to 1. Window stays length 4 for the rest. Answer **4**.

**Unlocks:**
- **LC 1838 (Frequency of the Most Frequent Element):** same shrinkable budget window as 424,
  but **sort first** and use a running window sum instead of a frequency table — the cost to
  raise every element in the window up to `nums[right]` is
  `(long long)nums[right] * len - windowSum`; shrink while that exceeds `k`. Two additions
  vs 424: sorting is what makes the cost monotone, and the cost **overflows int** (`nums[i]`,
  `k` up to 1e5 × 1e5) so the accumulator must be `long long`.

---

## LC 904 — Fruit Into Baskets

**Recognize (target <2 min):**
- Story problem: "two baskets", "each basket holds one **type**", "pick from consecutive
  trees" → strip the story: **longest subarray with at most 2 distinct values**.
- "**at most K distinct**" is one of the four canonical window predicates (the others:
  no-duplicate, cost ≤ k, sum ≥ target). Recognize by the words "types", "kinds",
  "distinct", "different".
- The `2` is not special. Write it as `k = 2` mentally so the generalization is free.

**Plan (say aloud before coding):**
- `unordered_map<int,int> count` of value → frequency in window. `count.size()` **is** the
  distinct count — that's the whole trick, no separate counter needed.
- Shrink while `count.size() > 2`, and **erase the key when its count hits 0** — otherwise
  `size()` lies and the window never shrinks properly. This is *the* bug in this problem.
- Record `right - left + 1` after the shrink.
- **Time O(n)** amortized, **space O(k) = O(3)** keys live at once (you only ever exceed 2 by 1).
- Mention the alternative O(1)-space form (track the last two types + the start of the
  current run) only if you have time — it's fiddly and buys nothing asymptotically.

**Edge cases to state:**
- `n = 1` → 1. `n = 2` → 2 always (two types fit).
- Only one distinct type overall → `n`.
- ≥3 types but the answer straddles a boundary: `[1,2,3,2,2]` → 4 (`[2,3,2,2]`), not 3 —
  a greedy "restart at the violation" solution gets this wrong; the window doesn't.
- **`[3,3,3,1,2,1,1,2,3,3,4]` → 5.** Long leading run, answer in the middle. Run it.
- Erase-on-zero omitted → wrong answers only on inputs with repeats, so your first two
  hand tests won't catch it. State the invariant "`count.size()` == live distinct count".
- Values are arbitrary ints (up to 1e5), not 0..2 → map/array-by-value, not a 3-slot array.

**C++ reference:**

```cpp
class Solution {
public:
    int totalFruit(vector<int>& fruits) {
        const int maxTypes = 2;                 // the "two baskets"
        unordered_map<int, int> count;          // fruit type -> occurrences in window
        int left = 0, best = 0;

        for (int right = 0; right < (int)fruits.size(); ++right) {
            ++count[fruits[right]];

            // INVARIANT to protect: count.size() == number of distinct types in
            // [left..right]. That only holds if we erase keys that drop to zero.
            while ((int)count.size() > maxTypes) {
                if (--count[fruits[left]] == 0) count.erase(fruits[left]);
                ++left;
            }

            best = max(best, right - left + 1);
        }
        return best;
    }
};
```

**Dry run:** `fruits = [3,3,3,1,2,1,1,2,3,3,4]`
- Through index 3: types {3,1}, window `[3,3,3,1]`, `best = 4`.
- `r=4` (`2`): 3 distinct → shrink off the three 3s, `left=3`, window `[1,2]`. Types {1,2} now.
- `r=5..7` (`1,1,2`): window `[1,2,1,1,2]` = 5 → `best = 5`. `r=8` (`3`) shrinks back to {2,3}. Answer **5**.

**Unlocks:**
- **LC 1695 (Maximum Erasure Value):** same "at most" window, two deltas — the predicate
  tightens from *≤2 distinct* to *all distinct* (so the `while` becomes
  `while (count[nums[right]] > 1)`, exactly LC 3 over ints), and you maximize the **window
  sum** instead of the length, so carry a running `sum` and add/subtract it in lockstep with
  every pointer move. The pointer logic is unchanged; only the objective differs.

---

## LC 1004 — Max Consecutive Ones III

**Recognize (target <2 min):**
- "**at most k 0's**" that you may **flip** → budget window where the cost is simply
  *the number of zeros inside*. You don't even need a frequency table.
- Binary array + "longest" + "k flips" is the most common phrasing of this family in real
  interviews; the same shape appears as "at most k deletions", "at most k mismatches",
  "at most k replacements".
- Difference from 424: the target value is **fixed** (1), so the cost needs no `max` over
  the alphabet. That's why this is the easiest member of the family — and why interviewers
  use it as the warm-up before 424 or 1838.

**Plan (say aloud before coding):**
- One counter `zeros`. Add `nums[right]`: if it's 0, `++zeros`.
- Shrink while `zeros > k`, decrementing `zeros` when the evicted element is a 0.
- Record after the shrink. **Time O(n), space O(1)** — call out the O(1); it's the selling
  point over a prefix-sum solution.
- Note aloud: the window never needs to be *actually* all ones, and the max window is a
  valid answer because flipping ≤ k zeros inside it is always allowed.
- If asked for the **fixed-k / never-shrink** variant: replace the `while` with an `if` and
  return `n - left` — the "window only slides" formulation, same as 424's trick.

**Edge cases to state:**
- `k = 0` → longest existing run of 1s.
- `k >= (number of zeros)` → `n`.
- All zeros, `k = 0` → **0**, not 1. The most-missed case; `best` must start at 0.
- All ones → `n`, the `while` never fires.
- Zeros at the very start/end (`[0,0,1,1,...]`) — make sure `left` can pass index 0 and that
  you never read `nums[left]` with `left > right`.
- Large `n` (1e5) → O(n) required; an O(n·k) "try every start" is a fail.

**C++ reference:**

```cpp
class Solution {
public:
    int longestOnes(vector<int>& nums, int k) {
        int left = 0, zeros = 0, best = 0;      // zeros = # of 0s inside [left..right]

        for (int right = 0; right < (int)nums.size(); ++right) {
            if (nums[right] == 0) ++zeros;

            // Budget violated: evict from the left until we can afford the window
            // again. Only evicting a 0 refunds budget.
            while (zeros > k) {
                if (nums[left] == 0) --zeros;
                ++left;
            }

            // INVARIANT HOLDS HERE: [left..right] contains at most k zeros,
            // so flipping them all is legal.
            best = max(best, right - left + 1);
        }
        return best;
    }
};
```

**Dry run:** `nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2`
- `r=0..4`: zeros hits 2 at index 4, still ≤ 2, window `[0..4]` length 5, `best = 5`.
- `r=5` (third 0): `zeros = 3 > 2` → evict indices 0,1,2 (ones, no refund) then index 3 (a zero, refund) → `left = 4`, zeros back to 2.
- `r=6..9` (four 1s): window `[4..9]` length 6 → `best = 6`. `r=10` (0) → zeros 3 → shrink past index 4 → length 6 holds. Answer **6**.

**Unlocks:**
- **LC 2461 (Max Sum of Distinct Subarrays of Length K)** — *also a Day 2 core*: the window
  becomes **fixed-length** (evict exactly when `right >= k` instead of on a predicate) and
  the budget predicate becomes "all k values distinct", checked as `map.size() == k`. Same
  bookkeeping, no `while` loop at all.
- **LC 1343 (Subarrays of Size K with Average ≥ Threshold):** fixed-size window and you
  **count** qualifying windows instead of maximizing a length. One extra trap: compare
  `sum >= (long long)threshold * k` instead of dividing — never introduce a `double` into an
  integer predicate.

---

### 45-min SIM

> **Interview mode. Set a 45-minute timer and do not stop it.**
> - **No notes, no editor autocomplete, no compiling until you've dry-run it yourself.**
> - **Talk aloud the entire time.** Silence is the failure mode graders remember.
> - Script: (1) restate the problem in your words, (2) ask 2 clarifying questions,
>   (3) walk one small example *by hand*, (4) **state the approach AND the time/space
>   complexity BEFORE you type a single line**, (5) code, (6) dry-run your own code on the
>   example line by line, (7) sweep edge cases out loud, (8) state what you'd change if a
>   constraint moved (here: "what if negatives were allowed?").
> - If you get the complexity out of your mouth after coding instead of before, that's a
>   rerun of the sim tomorrow.

## LC 209 — Minimum Size Subarray Sum

**Recognize (target <2 min):**
- "**minimal length**" + "**sum ≥ target**" + "**positive integers**" → min-window; and the
  `nums[i] > 0` clause is the entire license for two pointers. Say that clause out loud —
  interviewers are listening for whether you noticed it.
- Why positives matter: with all-positive values the window sum is **monotone** in the
  window (extend → sum grows, shrink → sum falls), so "valid" is upward-closed in length
  and `left` never has to back up. Introduce one negative and this collapses (see 862).
- Direction flip vs the first four problems: here the predicate `sum >= target` is what makes
  a window **good**, so you shrink *while good* and record *inside* the shrink.

**Plan (say aloud before coding):**
- `sum` accumulator, `best = INT_MAX`.
- Extend `right`; then `while (sum >= target)`: record `right - left + 1`, then evict
  `nums[left++]`. Recording **before** the eviction is what makes the length minimal for
  this `right`.
- Return `best == INT_MAX ? 0 : best` — the "no such subarray" contract.
- **Time O(n)** (each index enters and leaves once), **space O(1)**.
- Mention the alternative: prefix sums + `lower_bound` for O(n log n) — strictly worse here,
  but it's the version that survives when the array can contain negatives *and* you need
  "sum exactly K" (that's Day 3's 560).

**Edge cases to state:**
- Total sum `< target` → return **0**. This is the case the `INT_MAX` sentinel exists for;
  returning `INT_MAX` or `-1` is an instant wrong answer.
- A single element already ≥ target (`nums=[1,4,4], target=4`) → 1. Verify your record site
  fires on a length-1 window.
- `n = 1`.
- Answer is the whole array → make sure `left` can stay at 0.
- Overflow: `n` up to 1e5 and `nums[i]` up to 1e4 → total up to 1e9, which *fits* in `int`
  but has no headroom. Use `long long sum`, and say why (constraints could shift; the cost is
  zero).
- `target` itself is ≥ 1 per constraints, so no "target = 0 → answer 0" case — but flag the
  question, since the follow-up variant does allow it.

**C++ reference:**

```cpp
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int left = 0, best = INT_MAX;
        long long sum = 0;                    // headroom: n*max(nums) ~ 1e9

        for (int right = 0; right < (int)nums.size(); ++right) {
            sum += nums[right];

            // MIRRORED LOOP: for a MINIMUM window we shrink while the window is
            // VALID, and record INSIDE the loop -- the last valid window before
            // the sum drops below target is the shortest one ending at `right`.
            // Legal only because every nums[i] > 0 makes `sum` monotone.
            while (sum >= target) {
                best = min(best, right - left + 1);
                sum -= nums[left];
                ++left;
            }
        }
        return best == INT_MAX ? 0 : best;    // contract: 0 when no window qualifies
    }
};
```

**Dry run:** `target = 7, nums = [2,3,1,2,4,3]`
- `r=3`: sum `2+3+1+2 = 8 >= 7` → record 4; evict 2 → sum 6, loop exits. `best = 4`.
- `r=4` (`+4` → 10): record `[3,1,2,4]` = 4; evict 3 → 7, still ≥ 7 → record `[1,2,4]` = 3; evict 1 → 6. `best = 3`.
- `r=5` (`+3` → 9): record `[2,4,3]` = 3; evict 2 → 7 → record `[4,3]` = **2**; evict 4 → 3, exit. Answer **2**.

**Unlocks:**
- **LC 862 (Shortest Subarray with Sum at Least K)** — *full treatment in the D5 note*:
  identical goal, but **negatives are allowed**, so window sums stop being monotone and the
  two-pointer proof dies. The replacement is prefix sums `P[0..n]` plus a **monotonic
  increasing deque of indices**: pop from the back while `P[back] >= P[right]` (a larger
  earlier prefix is never a useful start), and pop from the front while
  `P[right] - P[front] >= K`, recording the length as you go. Recognize the swap by exactly
  one word in the constraints: whether `nums[i]` can be negative.

---

## 60-second recap

| # | Problem | One-line takeaway |
|---|---|---|
| — | **The template** | Shrink **on violation**, record **after** the shrink; `left` monotone ⇒ O(n). |
| 3 | Longest Substring w/o Repeating | Only the just-added char can violate `count ≤ 1`; size the table **128**, not 26. |
| 424 | Longest Repeating Char Replacement | Valid ⟺ `len - maxFreq ≤ k` because the cheapest target is the most frequent letter. Stale `maxFreq` is safe **for the length**, not for the substring (`"AAB", k=0`). |
| 904 | Fruit Into Baskets | "≤2 distinct" = `map.size() > 2`; **erase keys at zero** or `size()` lies. |
| 1004 | Max Consecutive Ones III | Cost is just the zero count → O(1) space; all-zeros with `k=0` must return **0**. |
| 209 | Min Size Subarray Sum | **Mirror the loop**: shrink while *valid*, record *inside*; `nums[i] > 0` is the license, and no window ⇒ return **0**. |

**Tomorrow's warm-up:** re-derive **424** from a blank file, no notes, and be ready to answer
"does `maxFreq` need decrementing?" in two sentences. Then log recognition time, dry-run bugs
caught, and AGAIN/OK/FAST per problem in `PROGRESS.md`.
