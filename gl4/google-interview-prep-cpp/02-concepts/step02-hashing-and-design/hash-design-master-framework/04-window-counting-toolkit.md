# Toolkit 04 — Sliding Window Driven by Hash Counts

> Covers: the two window skeletons (shrink-while-invalid, fixed-size), distinct-count
> windows, the `matched` counter for anagram windows, minimum window substring, the
> non-decreasing-maxCount trick, "exactly K = atMost(K) − atMost(K−1)", stride windows for
> word concatenation, and windows with a sum/distinctness combo.

**Trigger phrases:** "longest substring without repeating", "at most K distinct", "contains
all characters", "permutation/anagram of", "replace at most k characters", "window of size k",
"maximum sum of distinct subarray", "fruit baskets".

**Precondition (state it before coding):** a window works only if the predicate is **monotone**
in the window — extending right can only make it "more invalid", shrinking left can only make
it "more valid". If not monotone (e.g. sums with negatives), go to toolkit 03.

---

## 1. Skeleton A — variable window, shrink while invalid

Memorize this shape; 80% of window problems are it with a different `invalid()`.

```cpp
int longestValidWindow(const string& s) {
    unordered_map<char,int> cnt;                 // or array<int,26> cnt{}
    int best = 0;
    for (int l = 0, r = 0; r < (int)s.size(); r++) {
        cnt[s[r]]++;                             // 1. ADMIT s[r]
        while (/* window [l,r] is INVALID */) {   // 2. SHRINK until valid again
            if (--cnt[s[l]] == 0) cnt.erase(s[l]);
            l++;
        }
        best = max(best, r - l + 1);             // 3. every valid window is a candidate
    }
    return best;
}
// The three lines never change. Only `invalid()` and the answer update do.
// `while`, not `if` — one admission can require several evictions (2461, 904).
// erase-on-zero keeps cnt.size() == distinct count, which IS the predicate for §2.
```

### Instantiations (this is the whole family)

| Problem | `invalid()` condition |
|---|---|
| 3 Longest Substring Without Repeating | `cnt[s[r]] > 1` |
| 340 / 904 Fruit Into Baskets (≤ 2 types) | `cnt.size() > 2` |
| 340 At Most K Distinct | `cnt.size() > k` |
| 1695 Maximum Erasure Value (distinct, max sum) | `cnt[nums[r]] > 1`, track running sum |
| 2461 Max Sum of Distinct Subarrays Length K | `cnt[x] > 1 \|\| r-l+1 > k` |
| 424 Longest Repeating Char Replacement | `(r-l+1) - maxCount > k` (see §4) |
| 1004 Max Consecutive Ones III | `zeros > k` |
| 1358 Substrings Containing All Three | count *shrink to minimal*, then add `l+1` (see §5) |
| 992 Subarrays with K Different Integers | `cnt.size() > k` + subtraction trick (§6) |

```cpp
// LC 3 Longest Substring Without Repeating Characters — two ways; know both.
// (a) shrink version — Skeleton A verbatim:
int lengthOfLongestSubstring(string s) {
    array<int,128> cnt{};
    int best = 0;
    for (int l = 0, r = 0; r < (int)s.size(); r++) {
        cnt[(unsigned char)s[r]]++;
        while (cnt[(unsigned char)s[r]] > 1) cnt[(unsigned char)s[l++]]--;
        best = max(best, r - l + 1);
    }
    return best;
}
// (b) JUMP version — map char -> last index; move l in one step. Faster, and the idiom
//     to know because the max() guard is a classic bug source:
int lengthOfLongestSubstringJump(string s) {
    unordered_map<char,int> last;                 // char -> most recent index
    int best = 0, l = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        auto it = last.find(s[r]);
        if (it != last.end())
            l = max(l, it->second + 1);           // max() is MANDATORY: a stale duplicate
                                                  // from before l must not drag l backwards
        last[s[r]] = r;
        best = max(best, r - l + 1);
    }
    return best;
}
// Test that catches a missing max(): "abba" → at the second 'a', last['a']=0 would set l=1,
// undoing the l=2 already forced by 'b'. Correct answer 2; buggy answer 3.
```

```cpp
// LC 904 Fruit Into Baskets — "at most 2 distinct", the erase-on-zero payoff.
int totalFruit(vector<int>& fruits) {
    unordered_map<int,int> cnt;
    int best = 0;
    for (int l = 0, r = 0; r < (int)fruits.size(); r++) {
        cnt[fruits[r]]++;
        while (cnt.size() > 2) {                  // size() is only correct because we erase
            if (--cnt[fruits[l]] == 0) cnt.erase(fruits[l]);
            l++;
        }
        best = max(best, r - l + 1);
    }
    return best;
}
// Generalizes to "at most K" by swapping the 2. If you forget the erase, size() never
// shrinks, the while loop spins to l == r, and you silently return 1.
```

```cpp
// LC 2461 Maximum Sum of Distinct Subarrays With Length K — two constraints at once.
long long maximumSubarraySum(vector<int>& nums, int k) {
    unordered_map<int,int> cnt;
    long long sum = 0, best = 0;
    for (int l = 0, r = 0; r < (int)nums.size(); r++) {
        cnt[nums[r]]++; sum += nums[r];
        // Shrink for EITHER violation: a duplicate, or overlength.
        while (cnt[nums[r]] > 1 || r - l + 1 > k) {
            if (--cnt[nums[l]] == 0) cnt.erase(nums[l]);
            sum -= nums[l];
            l++;
        }
        if (r - l + 1 == k) best = max(best, sum);   // only EXACT length k counts
    }
    return best;
}
// Guard: long long sum; return 0 when no valid window exists (best stays 0 by construction).
// The pattern "shrink on any of several violations, then check for exact size" is reusable.
```

---

## 2. Skeleton B — fixed-size window (no while loop)

When the length is fixed, admit one and evict one every step.

```cpp
void fixedWindow(const vector<int>& a, int k) {
    unordered_map<int,int> cnt;
    for (int r = 0; r < (int)a.size(); r++) {
        cnt[a[r]]++;                                          // admit
        if (r >= k) { if (--cnt[a[r-k]] == 0) cnt.erase(a[r-k]); }   // evict the one leaving
        if (r >= k - 1) { /* window [r-k+1, r] is complete — answer check here */ }
    }
}
// Off-by-one discipline: evict a[r-k], check when r >= k-1. Write both conditions before
// filling in the body.
```

Used by: 438 Find All Anagrams, 567 Permutation in String, 1461 (rolling k-bit code),
346 Moving Average (toolkit 09), 1456 Max Vowels, 2090 K-radius averages.

---

## 3. The `matched` counter — anagram / "contains all" windows in O(1) per step

Comparing two 26-arrays per position is O(26n) and fine, but the `matched`-counter version is
the one to show: it makes each step O(1) and it's the same machinery as Minimum Window
Substring.

```cpp
// LC 567 Permutation in String — does s2 contain a permutation of s1?
bool checkInclusion(string s1, string s2) {
    if (s1.size() > s2.size()) return false;
    array<int,26> need{}, have{};
    for (char c : s1) need[c-'a']++;
    int k = s1.size();
    int matched = 0;                              // # of letters whose count is EXACTLY right
    for (int i = 0; i < 26; i++) if (need[i] == 0) matched++;   // letters we need 0 of start matched

    auto adjust = [&](int idx, int delta) {
        int c = idx;
        if (have[c] == need[c]) matched--;         // it was right; it's about to break
        have[c] += delta;
        if (have[c] == need[c]) matched++;         // it just became right
    };
    for (int r = 0; r < (int)s2.size(); r++) {
        adjust(s2[r]-'a', +1);
        if (r >= k) adjust(s2[r-k]-'a', -1);
        if (r >= k - 1 && matched == 26) return true;
    }
    return false;
}
// The adjust() bracket — "un-match, change, re-match" — is the reusable core. Applying the
// delta before the bookkeeping is the classic bug.
// SIMPLER ALTERNATIVE worth stating: keep both arrays and compare `have == need` (O(26) per
// step). For interviews, code the simple one, then say "the matched counter makes it O(1)
// per step if the alphabet were large."
```

```cpp
// LC 438 Find All Anagrams in a String — same window, collect every start index.
vector<int> findAnagrams(string s, string p) {
    vector<int> res;
    if (p.size() > s.size()) return res;
    array<int,26> need{}, have{};
    for (char c : p) need[c-'a']++;
    int k = p.size();
    for (int r = 0; r < (int)s.size(); r++) {
        have[s[r]-'a']++;
        if (r >= k) have[s[r-k]-'a']--;
        if (r >= k - 1 && have == need) res.push_back(r - k + 1);  // std::array has ==
    }
    return res;
}
// `have == need` on std::array is a 26-byte compare — clean and fast enough. Note this is
// exactly 567 with "collect all" instead of "return true".
```

```cpp
// LC 76 Minimum Window Substring — VARIABLE window with duplicate requirements.
string minWindow(string s, string t) {
    if (t.empty() || s.size() < t.size()) return "";
    array<int,128> need{};
    for (char c : t) need[(unsigned char)c]++;
    int required = 0;
    for (int i = 0; i < 128; i++) if (need[i]) required++;   // # distinct chars to satisfy

    array<int,128> have{};
    int formed = 0, bestLen = INT_MAX, bestL = 0;
    for (int l = 0, r = 0; r < (int)s.size(); r++) {
        unsigned char c = s[r];
        have[c]++;
        if (need[c] && have[c] == need[c]) formed++;   // == not >= : count it ONCE

        while (formed == required) {                   // valid → try to shrink for minimality
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
            unsigned char d = s[l];
            have[d]--;
            if (need[d] && have[d] < need[d]) formed--; // < not <= : only when truly broken
            l++;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestL, bestLen);
}
// THE two traps, and they are the reason this is a Hard:
//   1. `have[c] == need[c]` (exact) when incrementing — using >= double-counts surplus chars.
//   2. `have[d] < need[d]` (strict) when decrementing — using <= decrements on a surplus char.
//   Both mistakes still pass small tests. Trace "AAB"/"AB" by hand to verify.
// Note the INVERTED loop role: here we shrink WHILE VALID (to minimize), whereas Skeleton A
// shrinks WHILE INVALID (to maximize). Say which one you're doing before you write `while`.
```

---

## 4. The non-decreasing maxCount trick — LC 424

```cpp
// LC 424 Longest Repeating Character Replacement — replace ≤ k chars, longest uniform run.
int characterReplacement(string s, int k) {
    array<int,26> cnt{};
    int maxCount = 0, best = 0;
    for (int l = 0, r = 0; r < (int)s.size(); r++) {
        maxCount = max(maxCount, ++cnt[s[r]-'a']);
        // Window is valid iff (length − maxCount) ≤ k : the non-dominant chars get replaced.
        if (r - l + 1 - maxCount > k) {          // `if`, not `while` — window shifts by one
            cnt[s[l]-'a']--;
            l++;                                  // NOTE: we deliberately do NOT recompute
                                                  // maxCount here.
        }
        best = max(best, r - l + 1);
    }
    return best;
}
// WHY A STALE maxCount IS SAFE (this is the interview answer):
//   `best` only ever grows. A window can only beat the current best if its maxCount exceeds
//   the recorded maxCount. So an over-large stale maxCount may keep an *invalid* window
//   alive, but that window's length never exceeds the best already achieved with a genuinely
//   valid window — it cannot produce a larger answer. Recomputing the max (O(26)) is also
//   correct and easier to defend; say "stale is provably safe, here's why" and you get credit
//   for the sharper version.
// Same trick: 1004 Max Consecutive Ones III (maxCount = count of 1s), 1493, 2024.
```

---

## 5. "Contains all" → count the windows that END here

When you must **count** (not measure) substrings satisfying "contains all X", shrink to the
*minimal* valid window and add `l + 1` — every start at or before `l` also works.

```cpp
// LC 1358 Number of Substrings Containing All Three Characters.
int numberOfSubstrings(string s) {
    array<int,3> cnt{};
    long long ans = 0;
    int l = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        cnt[s[r]-'a']++;
        // Shrink while STILL valid, so l ends at the largest start that is still valid... 
        while (cnt[0] && cnt[1] && cnt[2]) cnt[s[l++]-'a']--;
        // ...after the loop l is one PAST that start, so exactly `l` starts (0..l-1) work.
        ans += l;
    }
    return (int)ans;
}
// The counting identity: for a fixed r, valid starts form a PREFIX [0, l-1] of positions,
// because removing characters from the left can only break validity. So count = l.
// An equivalent formulation people find easier: track last[3] = last index of each char;
// ans += min(last[0], last[1], last[2]) + 1. Both are one-liners — know one cold.
```

---

## 6. "Exactly K" = atMost(K) − atMost(K−1)

`exactly` is rarely monotone, but `at most` always is. Subtract.

```cpp
// LC 992 Subarrays with K Different Integers.
int subarraysWithKDistinct(vector<int>& nums, int k) {
    auto atMost = [&](int K) -> long long {
        unordered_map<int,int> cnt;
        long long res = 0;
        for (int l = 0, r = 0; r < (int)nums.size(); r++) {
            cnt[nums[r]]++;
            while ((int)cnt.size() > K) { if (--cnt[nums[l]] == 0) cnt.erase(nums[l]); l++; }
            res += r - l + 1;                    // # subarrays ending at r with ≤ K distinct
        }
        return res;
    };
    return (int)(atMost(k) - atMost(k - 1));
}
// `res += r - l + 1` is the second counting identity to memorize: every start in [l, r]
// gives a valid subarray ending at r.
// Same trick on your list: 930 Binary Subarrays With Sum (atMost(S) − atMost(S−1)),
// 1248 Nice Subarrays (atMost odd-count), 3097, 2444. Whenever you see "exactly", ask
// whether "at most" is easy — it almost always is.
```

---

## 7. Stride windows — LC 30 Substring with Concatenation of All Words

All words share one length `L`, so the string decomposes into `L` independent chains of
word-slots. Run a word-level sliding window on each chain.

```cpp
vector<int> findSubstring(string s, vector<string>& words) {
    vector<int> res;
    int L = words[0].size(), k = words.size(), total = L * k;
    if ((int)s.size() < total) return res;
    unordered_map<string,int> need;
    for (auto& w : words) need[w]++;

    for (int offset = 0; offset < L; offset++) {          // L independent alignments
        unordered_map<string,int> have;
        int count = 0;                                    // words currently in the window
        int l = offset;
        for (int r = offset; r + L <= (int)s.size(); r += L) {
            string w = s.substr(r, L);                    // one word-slot
            if (!need.count(w)) {                         // an alien word: reset the chain
                have.clear(); count = 0; l = r + L;
                continue;
            }
            have[w]++; count++;
            while (have[w] > need[w]) {                   // too many copies of w → evict from l
                string d = s.substr(l, L);
                have[d]--; count--; l += L;
            }
            if (count == k) {                             // full match
                res.push_back(l);
                string d = s.substr(l, L);                // slide one word forward
                have[d]--; count--; l += L;
            }
        }
    }
    return res;
}
// Complexity O(L · n/L · L) = O(n·L) with substr, not O(n·k·L) like the naive version.
// The two resets — alien word (clear) versus surplus word (evict from left) — are different
// and both necessary; conflating them is the standard bug.
// 3481 Apply Substitutions and 1044 Longest Duplicate Substring are the same "chunk the
// string, hash the chunk" instinct; see toolkit 11 for the rolling-hash upgrade.
```

---

## 8. Windows that are NOT windows (know the boundary)

| Problem | Looks like a window, actually is… |
|---|---|
| 560 Subarray Sum Equals K | prefix map (negatives break monotonicity) → 03 §1 |
| 763 Partition Labels | last-occurrence greedy sweep, not a shrinking window → 06 §5 |
| 219 Contains Duplicate II | last-index map comparison (`i − last[v] ≤ k`) — a window of *indices*, no counts |
| 1695 vs 2461 | both windows, but 1695 has no length cap and 2461 does — read the constraint |
| 862 Shortest Subarray Sum ≥ K | negatives ⇒ monotonic deque on prefix sums, not a window |
| 30 Concatenation of Words | stride window (above) — plain per-character window fails |

```cpp
// LC 219 Contains Duplicate II — the minimal "window of indices" version.
bool containsNearbyDuplicate(vector<int>& nums, int k) {
    unordered_map<int,int> last;                  // value -> most recent index
    for (int i = 0; i < (int)nums.size(); i++) {
        auto it = last.find(nums[i]);
        if (it != last.end() && i - it->second <= k) return true;
        last[nums[i]] = i;                        // overwrite: only the NEAREST one matters
    }
    return false;
}
// The set-of-size-k alternative (erase nums[i-k-1] as you go) is equivalent; the last-index
// map is shorter and generalizes to 220 (which needs an ordered set for value-nearness).
```

---

## Edge-case quick list for this toolkit

- `while` to shrink, not `if` — except in the fixed-shift 424 pattern (know which you're in).
- **Erase-on-zero** whenever `cnt.size()` is used as "distinct count".
- Fixed windows: evict `a[r-k]`, answer-check at `r >= k-1`.
- 76: `==` when forming, `<` when breaking. Trace "AAB"/"AB".
- 3 jump version: `l = max(l, last+1)`. Trace "abba".
- Counting identities: `res += r-l+1` (subarrays ending at r), `ans += l` (minimal-window
  variant, 1358).
- `long long` when counting subarrays.
- Shrink-while-**valid** minimizes; shrink-while-**invalid** maximizes. Say which one.
- Window requires monotonicity — verify it before choosing this toolkit.
