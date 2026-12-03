# Day 16 (Thu Aug 27) — Linear & Sequence DP — 5

Concepts: `concepts/dp-master-framework/01-linear-toolkit.md` + edge-case bible

| LC | Problem | Why | Unlocks |
|---|---|---|---|
| 53 | Maximum Subarray | Kadane + why it works | 152, 918, 1749, 2140-contrast |
| 198 **SIM** | House Robber | take/skip state, O(1) space | 213, 740, 2140 |
| 300 | LIS | write **both** O(n²) and O(n log n) | 354, 1048, 673, 368 |
| 139 | Word Break | dp over cut points | 140 |
| 91 | Decode Ways | counting DP with `'0'` traps | 639 |

**The one sentence that unifies today:** every problem here defines `dp[i]` as *"the answer for the prefix ending exactly at i"*, then answers the real question by combining the `dp` values — not by returning `dp[n-1]`. Say which one you are doing out loud before you code: `dp[last]` (198, 139, 91) or `max over all i` (53, 300).

---

## LC 53 — Maximum Subarray

**Recognize (target <2 min):**
Contiguous subarray + maximize a sum + no size constraint → Kadane. Trigger words: "contiguous", "at least one number". If it said "at most k elements" or "non-contiguous", it is a different family. `O(n)` one pass, no extra space.

**Plan (say aloud before coding):**
- Define `cur = best sum of a subarray that ENDS EXACTLY at index i`. This is the whole trick — restricting the subproblem to "ends here" makes the recurrence local.
- **Why it works:** a subarray ending at `i` either (a) is just `nums[i]`, or (b) extends the best subarray ending at `i-1`. There is no third option, and (b) only ever wants the *best* predecessor, so one scalar suffices. `cur = max(nums[i], cur + nums[i])`.
- Every subarray ends somewhere, so `answer = max over i of cur_i`. Track `best` separately from `cur` — they are different quantities.
- Never write `cur = max(0, cur + nums[i])`; that silently allows the empty subarray and returns `0` on an all-negative array.
- Complexity: time `O(n)`, space `O(1)`.

**Edge cases to state:**
- All negatives → answer is the single largest element (`[-3,-1,-2] → -1`). Initialize `best = nums[0]`, never `0` / never `INT_MIN` arithmetic.
- `n == 1` → return `nums[0]`.
- All zeros → `0`.
- Single positive among negatives → that positive.
- Overflow: `n ≤ 1e5`, `|nums[i]| ≤ 1e4` → max |sum| = 1e9 < INT_MAX. Fits in `int`; say so rather than defaulting to `long long` blindly.

**C++ reference:**
```cpp
class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        // cur  = best sum of a subarray that ENDS EXACTLY at i
        // best = best sum of a subarray that ends anywhere in [0, i]
        int cur = nums[0], best = nums[0];

        for (int i = 1; i < (int)nums.size(); ++i) {
            // Either start fresh at nums[i], or extend the best run ending at i-1.
            // No max(0, ...) here -> all-negative inputs stay correct.
            cur = max(nums[i], cur + nums[i]);
            best = max(best, cur);
        }
        return best;
    }
};
```

**Dry run:** `[-2,1,-3,4,-1,2,1,-5,4]`

| i | nums[i] | cur = max(x, cur+x) | best |
|---|---|---|---|
| 0 | -2 | -2 | -2 |
| 1 | 1 | max(1, -1) = 1 | 1 |
| 2 | -3 | max(-3, -2) = -2 | 1 |
| 3 | 4 | max(4, 2) = 4 | 4 |
| 4 | -1 | max(-1, 3) = 3 | 4 |
| 5 | 2 | max(2, 5) = 5 | 5 |
| 6 | 1 | max(1, 6) = 6 | **6** |
| 7 | -5 | max(-5, 1) = 1 | 6 |
| 8 | 4 | max(4, 5) = 5 | 6 |

→ `6` = `[4,-1,2,1]`. Second run `[-3,-1,-2]`: cur `-3 → -1 → -2`, best `-3 → -1 → -1` → `-1`. ✔

**Unlocks:**
- **152 Maximum Product Subarray** — carry `curMax` *and* `curMin` ending here; a negative swaps them, so `if (x < 0) swap(curMax, curMin)` then `curMax = max(x, curMax*x)`, `curMin = min(x, curMin*x)`. Zeros reset both to `x` automatically.
- **918 Maximum Sum Circular Subarray** — `ans = max(kadaneMax, total - kadaneMin)`; the second term is "delete a middle block" = wrap. **Guard:** if `kadaneMax < 0` (all negatives) return `kadaneMax`, because `total - kadaneMin` would be `0`, i.e. the illegal empty subarray.
- **1749 Maximum Absolute Sum of Any Subarray** — run Kadane twice: `max(kadaneMax, -kadaneMin)`. Equivalently `maxPrefix - minPrefix` over prefix sums.
- **2140 Solving Questions With Brainpower** — contrast: adjacency is replaced by a *jump*, so go backwards: `dp[i] = max(dp[i+1], points[i] + dp[min(n, i+brainpower[i]+1)])`. Same take/skip shape, non-adjacent skip distance.

---

## LC 198 — House Robber

### 45-min SIM
Run this one as a full interview: clarify (can the array be empty? are values non-negative?) → 2 examples → state the recurrence and both complexities **before typing** → code → dry run the example out loud → edge sweep. Time-box: 5 min talk, 10 min code, 5 min dry run, rest buffer.

**Recognize (target <2 min):**
Linear array + "cannot pick two adjacent" + maximize → binary take/skip DP. Any phrasing of "adjacent is forbidden" (houses, cards, days) is this problem. `dp[i] = max(dp[i-1], dp[i-2] + a[i])`. Greedy (take all evens vs all odds) is **wrong** — say that out loud and give `[2,1,1,2] → 4` as the counterexample to max-odd/even (evens = 2+1 = 3, odds = 1+2 = 3, answer 4).

**Plan (say aloud before coding):**
- `dp[i] = best loot considering houses [0..i]`, free to end anywhere. Two choices for house `i`: **skip** it → `dp[i-1]`; **take** it → `nums[i] + dp[i-2]` (can't be `dp[i-1]`, that may include `i-1`).
- Note `dp[i-2]` and not "the max of everything before `i-1`" — `dp` is already monotone non-decreasing, so `dp[i-2]` *is* that max.
- The recurrence only reaches back two slots → two scalars replace the array. `prev2 = dp[i-2]`, `prev1 = dp[i-1]`.
- Complexity: time `O(n)`, space `O(1)`. (State the `O(n)`-space table version first if that is clearer to talk through, then compress — interviewers like seeing the compression justified.)

**Edge cases to state:**
- `n == 0` → `0`; `n == 1` → `nums[0]`; `n == 2` → `max(nums[0], nums[1])`. All three fall out of `prev2 = prev1 = 0` with no special-casing — point that out instead of writing `if`s.
- All zeros → `0`. Single huge value → that value.
- Values are non-negative per constraints, so "rob nothing" is never strictly better. If values *could* be negative, `dp[i] = max(dp[i-1], dp[i-2] + nums[i])` still works because skipping is always available.
- Overflow: `n ≤ 100`, `nums[i] ≤ 400` → max 20000. `int` is fine.

**C++ reference:**
```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        // prev2 = best loot using houses [0 .. i-2]
        // prev1 = best loot using houses [0 .. i-1]
        int prev2 = 0, prev1 = 0;

        for (int x : nums) {
            // skip house i -> prev1 ; rob house i -> x + prev2 (i-1 must be untouched)
            int cur = max(prev1, prev2 + x);
            prev2 = prev1;
            prev1 = cur;
        }
        // n == 0 -> 0 and n == 1 -> nums[0] both fall out with no special cases.
        return prev1;
    }
};
```

**Dry run:** `[2,7,9,3,1]`

| x | cur = max(prev1, prev2+x) | prev2 | prev1 |
|---|---|---|---|
| — | — | 0 | 0 |
| 2 | max(0, 0+2) = 2 | 0 | 2 |
| 7 | max(2, 0+7) = 7 | 2 | 7 |
| 9 | max(7, 2+9) = 11 | 7 | 11 |
| 3 | max(11, 7+3) = 11 | 11 | 11 |
| 1 | max(11, 11+1) = 12 | 11 | **12** |

→ `12` = houses `2 + 9 + 1`. ✔ (Note house 3 being skipped shows up as the `cur == prev1` row.)

**Unlocks:**
- **213 House Robber II (circular)** — houses `0` and `n-1` are now adjacent, so at least one of them is unused: `max(rob(nums[0..n-2]), rob(nums[1..n-1]))`, two runs of the same helper. Guard `n == 1` before slicing.
- **740 Delete and Earn** — collapse duplicates first: `bucket[v] = v * count(v)`, then it is *literally* House Robber over the **value axis** `1..maxV` (deleting `v` kills `v±1`). Use a `vector` sized `maxV+1` when `maxV ≤ 1e4`, else sort unique values and only treat consecutive-by-1 neighbours as adjacent.
- **2140** — same take/skip skeleton with a variable-length skip (see 53's unlocks); solve backwards.

---

## LC 300 — Longest Increasing Subsequence

**Recognize (target <2 min):**
"Subsequence" (not substring) + strictly increasing + length only → LIS. If they ask for the *sequence itself*, you need parent pointers, which pushes you toward the `O(n²)` version. Decide up front which of the two you are writing — and in an interview, **write `O(n²)` first, then offer `O(n log n)`**; that ordering is worth more than jumping to patience sorting.

**Plan (say aloud before coding):**
- **O(n²):** `dp[i] = length of the LIS ENDING at i`, init all `1`. For each `i`, scan `j < i`, and if `nums[j] < nums[i]` take `dp[i] = max(dp[i], dp[j]+1)`. Answer = `max(dp)`. Time `O(n²)`, space `O(n)`.
- **O(n log n) patience:** keep `tails`, where `tails[k] = the SMALLEST possible tail value among all increasing subsequences of length k+1`. For each `x`, `lower_bound` (first element `≥ x`) — if none, `push_back` (LIS grew by 1); else overwrite that slot (a length-`k+1` subsequence now ends on something smaller, which can only help later). Answer = `tails.size()`. Time `O(n log n)`, space `O(n)`.
- **What `tails` DOES mean:** it is always sorted ascending; its size is the current LIS length; `tails[k]` is a *minimal achievable tail*.
- **What `tails` does NOT mean:** it is **not** an actual increasing subsequence of the array. On `[3,4,5,1]` it ends as `[1,4,5]`, and `1` occurs *after* `5` in the input — the contents need not co-occur in order. To output a real LIS you must record, per element, the length it landed at plus a predecessor index, and rebuild backwards.
- Strict vs non-strict is one function name: `lower_bound` = strictly increasing (300), `upper_bound` = non-decreasing (allows equals).

**Edge cases to state:**
- `n == 1` → `1`. All equal (`[7,7,7]`) → `1` (strict!) — this is the case that catches a wrong `upper_bound`.
- Strictly decreasing → `1`.
- Already sorted ascending → `n`.
- Duplicates interleaved (`[1,3,3,4]`) → `3`.
- `dp` init must be `1`, not `0`; `best` init `1` (or `0` and updated in-loop) — `n ≥ 1` per constraints.

**C++ reference:**
```cpp
class Solution {
public:
    // ---------- Version A: O(n^2), the one to write first in an interview ----------
    int lengthOfLIS_quadratic(vector<int>& nums) {
        int n = nums.size();
        vector<int> dp(n, 1);          // dp[i] = LIS length ENDING at index i
        int best = 0;

        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < i; ++j)
                if (nums[j] < nums[i])              // strict: '<' not '<='
                    dp[i] = max(dp[i], dp[j] + 1);
            best = max(best, dp[i]);                // the LIS can end anywhere
        }
        return best;
    }

    // ---------- Version B: O(n log n) patience ----------
    int lengthOfLIS(vector<int>& nums) {
        // tails[k] = smallest possible TAIL of an increasing subsequence of length k+1.
        // Always sorted ascending -> binary searchable.
        vector<int> tails;

        for (int x : nums) {
            // first tail >= x  (use upper_bound instead for NON-decreasing LIS)
            auto it = lower_bound(tails.begin(), tails.end(), x);
            if (it == tails.end()) tails.push_back(x);   // x extends the longest chain
            else *it = x;                               // same length, smaller tail = strictly better
        }
        // NOTE: tails.size() is correct, but `tails` itself is NOT a real subsequence.
        return (int)tails.size();
    }
};
```

**Dry run:** `[10,9,2,5,3,7,101,18]` (Version B)

| x | lower_bound lands | tails after |
|---|---|---|
| 10 | end | `[10]` |
| 9 | idx 0 (10 ≥ 9) | `[9]` |
| 2 | idx 0 | `[2]` |
| 5 | end | `[2,5]` |
| 3 | idx 1 (5 ≥ 3) | `[2,3]` |
| 7 | end | `[2,3,7]` |
| 101 | end | `[2,3,7,101]` |
| 18 | idx 3 (101 ≥ 18) | `[2,3,7,18]` |

→ `4` (e.g. `[2,3,7,18]` or `[2,5,7,101]`). ✔
Counterexample to "tails is the answer sequence": `[3,4,5,1]` → `[3] → [3,4] → [3,4,5] → [1,4,5]`; length `3` is right, but `[1,4,5]` is not a subsequence of the input.

**Unlocks:**
- **354 Russian Doll Envelopes** — sort width **ascending**, and height **descending** when widths tie; then strict LIS on the height array. The descending tie-break is what forbids two equal widths from nesting (they would otherwise look increasing in height).
- **1048 Longest String Chain** — sort words by length, `dp[w] = 1 + max over (w with one char deleted) dp[pred]` via a hash map. Same "LIS ending here" shape, predecessor generated instead of scanned.
- **673 Number of LIS** — carry `cnt[i]` beside `dp[i]`: on `dp[j]+1 > dp[i]` set `dp[i] = dp[j]+1, cnt[i] = cnt[j]`; on `dp[j]+1 == dp[i]` do `cnt[i] += cnt[j]`. Sum `cnt[i]` over all `i` with maximal `dp[i]`.
- **368 Largest Divisible Subset** — sort, then LIS with `nums[i] % nums[j] == 0` as the comparison, plus a `parent[]` array to reconstruct the actual subset (sorting makes divisibility transitive along the chain).

---

## LC 139 — Word Break

**Recognize (target <2 min):**
"Can the string be segmented into dictionary words" → boolean DP over **cut points**, not over words. Backtracking without memo is exponential (`"aaaa...a"` + `{a, aa, aaa}`) — mention that, then go DP. Same skeleton as 91: `dp[i]` describes the *prefix of length i*.

**Plan (say aloud before coding):**
- `dp[i] = true` iff `s[0..i-1]` (prefix of length `i`) is fully segmentable. Size `n+1`, `dp[0] = true` (empty prefix).
- Transition: `dp[i] = OR over j < i of (dp[j] && s[j..i-1] ∈ dict)` — `j` is the start of the **last** word.
- Two speedups you should volunteer without being asked: put the dictionary in an `unordered_set` (`O(1)` lookup instead of scanning the vector), and **cap the inner loop by the longest word length** — a last word longer than `maxLen` can never be in the dict, so `i - j ≤ maxLen`.
- Complexity: time `O(n · maxLen · L)` for hashing the substring (`L = maxLen`), space `O(n + dictionary)`. Without the length cap it is `O(n²·L)`. A trie is the alternative that removes `substr` allocation entirely — mention it as the follow-up.
- Break out of the inner loop as soon as one `j` works.

**Edge cases to state:**
- Empty `s` → `true` by the `dp[0]` convention (LC constrains `n ≥ 1`, but state the convention).
- Empty dict → `false` unless `s` is empty; `maxLen = 0` then makes the inner loop run zero times, which is correct by construction.
- A word may be reused unlimited times (`"aaaaaaa"`, `{"aaa","aaaa"}` → true) — nothing in the DP forbids reuse; say it so the interviewer knows you noticed.
- Dictionary words longer than `s` → harmless, the cap just never fires.
- The classic false case: `"catsandog"`, `{"cats","dog","sand","and","cat"}` → `false`. Greedy left-to-right longest-match fails here; DP does not.
- Duplicate words in the dict → the set dedupes them.

**C++ reference:**
```cpp
class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        unordered_set<string> dict(wordDict.begin(), wordDict.end());

        int maxLen = 0;                                  // longest word: prunes the inner loop
        for (const string& w : wordDict) maxLen = max(maxLen, (int)w.size());

        int n = s.size();
        vector<char> dp(n + 1, false);                   // dp[i]: is prefix of LENGTH i segmentable?
        dp[0] = true;                                    // empty prefix

        for (int i = 1; i <= n; ++i) {
            // j = start index of the LAST word, so the last word is s[j .. i-1], length i-j.
            // Only lengths 1..maxLen can possibly be dictionary words.
            for (int j = i - 1; j >= 0 && i - j <= maxLen; --j) {
                if (dp[j] && dict.count(s.substr(j, i - j))) {
                    dp[i] = true;
                    break;                               // one witness is enough
                }
            }
        }
        return dp[n];
    }
};
```

**Dry run:** `s = "applepenapple"`, dict `{"apple","pen"}`, `maxLen = 5`

- `dp[0] = T`.
- `i = 5`: `j = 0` → `dp[0] && "apple"` ✓ → `dp[5] = T`.
- `i = 6..7`: no `j` with `dp[j]` true and a matching word → `F`.
- `i = 8`: `j = 5` → `dp[5] && s[5..7] = "pen"` ✓ → `dp[8] = T`.
- `i = 13`: `j = 8` → `dp[8] && s[8..12] = "apple"` ✓ → `dp[13] = T`.

→ `true`. ✔
Negative check `"catsandog"`: `dp[3] = T` (`cat`), `dp[4] = T` (`cats`), `dp[7] = T` (`cats`+`and` or `cat`+`sand`), then for `i = 9` every candidate last word (`og`, `dog` needs `dp[6] = F`, …) fails → `dp[9] = false`. ✔

**Unlocks:**
- **140 Word Break II (reconstruct, brief)** — run 139 first as a **feasibility filter** (bail out early on impossible inputs, which is what makes the worst case survivable), then DFS from index `0` with `unordered_map<int, vector<string>> memo` mapping "suffix start → all sentences for that suffix". Build results as `word + (rest.empty() ? "" : " " + rest)`. Output can be exponential, so memoize the *lists*, not booleans.
- **Link to 91** — identical prefix-DP skeleton; 139 ORs booleans over cut points, 91 SUMs counts over cut points of width 1 and 2 only.

---

## LC 91 — Decode Ways

**Recognize (target <2 min):**
Count the ways to split a digit string into tokens `1..26` → counting DP with a fixed window of 2. It is Fibonacci **with validity gates**. `dp[i] = dp[i-1]·[single valid] + dp[i-2]·[pair valid]`. Every bug in this problem is a `'0'` bug — decide the gates before typing.

**Plan (say aloud before coding):**
- `dp[i] = number of decodings of the prefix of length i`, `dp[0] = 1` (one way to decode nothing).
- Gate 1 — **single**: `s[i-1]` decodes alone iff it is `'1'..'9'`, i.e. `!= '0'`. Codes are `1..26`, there is no letter `0`.
- Gate 2 — **pair**: `s[i-2..i-1]` decodes iff the two-digit value is in `[10,26]`. Writing the test as `10 ≤ two ≤ 26` automatically rejects a leading `'0'` (`"05" = 5 < 10`), which is why that form is better than `s[i-2]=='1' || (s[i-2]=='2' && s[i-1]<='6')`.
- Only two slots back → roll two scalars.
- Early exit: if `cur == 0` at any `i`, the whole string is undecodable — return `0` immediately (also prevents wasted work).
- Complexity: time `O(n)`, space `O(1)`.

**Edge cases to state — every `'0'` trap enumerated:**
| Input | Answer | Why |
|---|---|---|
| `"0"` | 0 | leading zero, nothing maps to `0` |
| `"06"` | 0 | single `'0'` invalid; pair `06 = 6 < 10` invalid |
| `"10"` | 1 | only `"10"`; `"1","0"` invalid |
| `"20"` | 1 | only `"20"` |
| `"27"` | 1 | `27 > 26`, so only `"2","7"` |
| `"30"` | 0 | `'0'` alone invalid and `30 > 26` |
| `"100"` | 0 | `"10"+"0"` invalid, `"1"+"00"` invalid |
| `"101"` | 1 | `"10","1"`; the middle `'0'` must pair leftwards |
| `"110"` | 1 | `"1","10"` — the `'0'` steals the `'1'` |
| `"1001"` | 0 | the `"00"` is undecodable no matter how you cut |
| `"226"` | 3 | no zeros — the sanity case |
| `"11106"` | 2 | `"1,11,0,6"` dies; `"1,1,10,6"` and `"11,10,6"` live |
- Also: `n == 1` non-zero → `1`. Leading `'0'` → `0` (check before the loop). No overflow (`n ≤ 100`, answer fits in `int` per constraints).

**C++ reference:**
```cpp
class Solution {
public:
    int numDecodings(string s) {
        int n = s.size();
        if (n == 0 || s[0] == '0') return 0;   // a leading '0' can never start a valid code

        int prev2 = 1;   // ways(prefix length i-2)   ; ways(0) = 1 (empty string)
        int prev1 = 1;   // ways(prefix length i-1)   ; ways(1) = 1 (s[0] != '0' checked above)

        for (int i = 1; i < n; ++i) {
            int cur = 0;

            // (a) take s[i] as a single letter: valid for '1'..'9' only
            if (s[i] != '0') cur += prev1;

            // (b) take s[i-1]s[i] as one letter: valid iff the value is 10..26.
            //     The ">= 10" test also rejects a leading '0' pair like "05".
            int two = (s[i - 1] - '0') * 10 + (s[i] - '0');
            if (two >= 10 && two <= 26) cur += prev2;

            if (cur == 0) return 0;            // dead prefix -> whole string undecodable

            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
};
```

**Dry run:** `s = "226"` → `prev2=1, prev1=1`

| i | s[i] | single? | pair | cur | prev2 | prev1 |
|---|---|---|---|---|---|---|
| 1 | `'2'` | yes (+1) | `22` ✓ (+1) | 2 | 1 | 2 |
| 2 | `'6'` | yes (+2) | `26` ✓ (+1) | 3 | 2 | **3** |

→ `3`: `"2 2 6"`, `"22 6"`, `"2 26"`. ✔
Second run `"100"`: `i=1` → single `'0'` no, pair `10` ✓ → `cur = prev2 = 1` (`prev2=1, prev1=1`); `i=2` → single `'0'` no, pair `00 = 0` not in `[10,26]` → `cur = 0` → return `0`. ✔

**Unlocks:**
- **639 Decode Ways II (`'*'` wildcard, brief)** — same two gates, now counting the wildcard's options: single `'*'` → `9`; pair `"1*"` → `9` (11–19), `"2*"` → `6` (21–26), `"*d"` → `2` if `d ≤ 6` else `1`, `"**"` → `15` (11–19 plus 21–26). Accumulate in `long long` and take `% 1'000'000'007` every step.

---

## 60-second recap

```text
+--------------------------------------------------------------------------+
| LINEAR & SEQUENCE DP — Day 16                                            |
|                                                                          |
| 53  Kadane      cur = max(x, cur+x)   "best ending HERE"                 |
|                 best is SEPARATE from cur; never max(0,...) -> all-neg   |
| 198 Rob         cur = max(prev1, prev2 + x)   take/skip, 2 scalars       |
|                 n=0 and n=1 fall out of prev2=prev1=0, no if-guards      |
| 300 LIS         O(n^2): dp[i] = LIS ending at i, answer = max(dp)        |
|                 O(n log n): tails[k] = SMALLEST tail of length k+1;      |
|                 lower_bound = strict, upper_bound = non-decreasing;      |
|                 tails.size() is the answer, tails itself is NOT a subseq |
| 139 WordBreak   dp[i] over prefix LENGTH; dp[0]=true; j = last word's    |
|                 start; unordered_set + cap i-j <= maxWordLen             |
| 91  DecodeWays  single valid iff s[i]!='0'; pair valid iff 10<=two<=26   |
|                 (that test also kills "0x"); cur==0 -> return 0          |
|                                                                          |
| ONE RULE: define dp[i] as "answer for the prefix ENDING AT i", then      |
| decide out loud whether the answer is dp[n] or max over all i.           |
+--------------------------------------------------------------------------+
```
