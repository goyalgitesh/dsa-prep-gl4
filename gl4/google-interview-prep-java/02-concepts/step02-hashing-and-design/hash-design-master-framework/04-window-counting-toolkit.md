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

```java
int longestValidWindow(String s) {
    Map<Character, Integer> cnt = new HashMap<>();   // or int[26] cnt
    int best = 0;
    for (int l = 0, r = 0; r < s.length(); r++) {
        cnt.merge(s.charAt(r), 1, Integer::sum);     // 1. ADMIT s[r]
        while (/* window [l,r] is INVALID */ invalid(cnt)) {   // 2. SHRINK until valid again
            if (cnt.merge(s.charAt(l), -1, Integer::sum) == 0) cnt.remove(s.charAt(l));
            l++;
        }
        best = Math.max(best, r - l + 1);            // 3. every valid window is a candidate
    }
    return best;
}
// The three lines never change. Only `invalid()` and the answer update do.
// `while`, not `if` — one admission can require several evictions (2461, 904).
// remove-on-zero keeps cnt.size() == distinct count, which IS the predicate for §2.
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

```java
// LC 3 Longest Substring Without Repeating Characters — two ways; know both.
// (a) shrink version — Skeleton A verbatim:
int lengthOfLongestSubstring(String s) {
    int[] cnt = new int[128];
    int best = 0;
    for (int l = 0, r = 0; r < s.length(); r++) {
        cnt[s.charAt(r)]++;
        while (cnt[s.charAt(r)] > 1) cnt[s.charAt(l++)]--;
        best = Math.max(best, r - l + 1);
    }
    return best;
}
// (b) JUMP version — map char -> last index; move l in one step. Faster, and the idiom
//     to know because the max() guard is a classic bug source:
int lengthOfLongestSubstringJump(String s) {
    Map<Character, Integer> last = new HashMap<>();   // char -> most recent index
    int best = 0, l = 0;
    for (int r = 0; r < s.length(); r++) {
        Integer prev = last.get(s.charAt(r));
        if (prev != null)
            l = Math.max(l, prev + 1);                // max() is MANDATORY: a stale duplicate
                                                      // from before l must not drag l backwards
        last.put(s.charAt(r), r);
        best = Math.max(best, r - l + 1);
    }
    return best;
}
// Test that catches a missing max(): "abba" → at the second 'a', last['a']=0 would set l=1,
// undoing the l=2 already forced by 'b'. Correct answer 2; buggy answer 3.
```

```java
// LC 904 Fruit Into Baskets — "at most 2 distinct", the remove-on-zero payoff.
int totalFruit(int[] fruits) {
    Map<Integer, Integer> cnt = new HashMap<>();
    int best = 0;
    for (int l = 0, r = 0; r < fruits.length; r++) {
        cnt.merge(fruits[r], 1, Integer::sum);
        while (cnt.size() > 2) {                  // size() is only correct because we remove
            if (cnt.merge(fruits[l], -1, Integer::sum) == 0) cnt.remove(fruits[l]);
            l++;
        }
        best = Math.max(best, r - l + 1);
    }
    return best;
}
// Generalizes to "at most K" by swapping the 2. If you forget the remove, size() never
// shrinks, the while loop spins to l == r, and you silently return 1.
```

```java
// LC 2461 Maximum Sum of Distinct Subarrays With Length K — two constraints at once.
long maximumSubarraySum(int[] nums, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    long sum = 0, best = 0;
    for (int l = 0, r = 0; r < nums.length; r++) {
        cnt.merge(nums[r], 1, Integer::sum); sum += nums[r];
        // Shrink for EITHER violation: a duplicate, or overlength.
        while (cnt.get(nums[r]) > 1 || r - l + 1 > k) {
            if (cnt.merge(nums[l], -1, Integer::sum) == 0) cnt.remove(nums[l]);
            sum -= nums[l];
            l++;
        }
        if (r - l + 1 == k) best = Math.max(best, sum);   // only EXACT length k counts
    }
    return best;
}
// Guard: long sum; return 0 when no valid window exists (best stays 0 by construction).
// The pattern "shrink on any of several violations, then check for exact size" is reusable.
```

---

## 2. Skeleton B — fixed-size window (no while loop)

When the length is fixed, admit one and evict one every step.

```java
void fixedWindow(int[] a, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    for (int r = 0; r < a.length; r++) {
        cnt.merge(a[r], 1, Integer::sum);                                   // admit
        if (r >= k) { if (cnt.merge(a[r-k], -1, Integer::sum) == 0) cnt.remove(a[r-k]); }   // evict the one leaving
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

```java
// LC 567 Permutation in String — does s2 contain a permutation of s1?
class Solution {
    int[] need = new int[26], have = new int[26];
    int matched = 0;                              // # of letters whose count is EXACTLY right

    void adjust(int c, int delta) {
        if (have[c] == need[c]) matched--;         // it was right; it's about to break
        have[c] += delta;
        if (have[c] == need[c]) matched++;         // it just became right
    }

    public boolean checkInclusion(String s1, String s2) {
        if (s1.length() > s2.length()) return false;
        for (char c : s1.toCharArray()) need[c - 'a']++;
        int k = s1.length();
        for (int i = 0; i < 26; i++) if (need[i] == 0) matched++;   // letters we need 0 of start matched

        for (int r = 0; r < s2.length(); r++) {
            adjust(s2.charAt(r) - 'a', +1);
            if (r >= k) adjust(s2.charAt(r - k) - 'a', -1);
            if (r >= k - 1 && matched == 26) return true;
        }
        return false;
    }
}
// The adjust() bracket — "un-match, change, re-match" — is the reusable core. Applying the
// delta before the bookkeeping is the classic bug.
// SIMPLER ALTERNATIVE worth stating: keep both arrays and compare `Arrays.equals(have, need)`
// (O(26) per step). For interviews, code the simple one, then say "the matched counter makes
// it O(1) per step if the alphabet were large."
```

```java
// LC 438 Find All Anagrams in a String — same window, collect every start index.
List<Integer> findAnagrams(String s, String p) {
    List<Integer> res = new ArrayList<>();
    if (p.length() > s.length()) return res;
    int[] need = new int[26], have = new int[26];
    for (char c : p.toCharArray()) need[c - 'a']++;
    int k = p.length();
    for (int r = 0; r < s.length(); r++) {
        have[s.charAt(r) - 'a']++;
        if (r >= k) have[s.charAt(r - k) - 'a']--;
        if (r >= k - 1 && Arrays.equals(have, need)) res.add(r - k + 1);  // NOT have == need (reference compare)
    }
    return res;
}
// `Arrays.equals(have, need)` is a 26-element compare — clean and fast enough. Note this is
// exactly 567 with "collect all" instead of "return true".
```

```java
// LC 76 Minimum Window Substring — VARIABLE window with duplicate requirements.
String minWindow(String s, String t) {
    if (t.isEmpty() || s.length() < t.length()) return "";
    int[] need = new int[128];
    for (char c : t.toCharArray()) need[c]++;
    int required = 0;
    for (int i = 0; i < 128; i++) if (need[i] > 0) required++;   // # distinct chars to satisfy

    int[] have = new int[128];
    int formed = 0, bestLen = Integer.MAX_VALUE, bestL = 0;
    for (int l = 0, r = 0; r < s.length(); r++) {
        char c = s.charAt(r);
        have[c]++;
        if (need[c] > 0 && have[c] == need[c]) formed++;   // == not >= : count it ONCE

        while (formed == required) {                   // valid → try to shrink for minimality
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
            char d = s.charAt(l);
            have[d]--;
            if (need[d] > 0 && have[d] < need[d]) formed--; // < not <= : only when truly broken
            l++;
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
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

```java
// LC 424 Longest Repeating Character Replacement — replace ≤ k chars, longest uniform run.
int characterReplacement(String s, int k) {
    int[] cnt = new int[26];
    int maxCount = 0, best = 0;
    for (int l = 0, r = 0; r < s.length(); r++) {
        maxCount = Math.max(maxCount, ++cnt[s.charAt(r) - 'a']);
        // Window is valid iff (length − maxCount) ≤ k : the non-dominant chars get replaced.
        if (r - l + 1 - maxCount > k) {          // `if`, not `while` — window shifts by one
            cnt[s.charAt(l) - 'a']--;
            l++;                                  // NOTE: we deliberately do NOT recompute
                                                  // maxCount here.
        }
        best = Math.max(best, r - l + 1);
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

```java
// LC 1358 Number of Substrings Containing All Three Characters.
int numberOfSubstrings(String s) {
    int[] cnt = new int[3];
    long ans = 0;
    int l = 0;
    for (int r = 0; r < s.length(); r++) {
        cnt[s.charAt(r) - 'a']++;
        // Shrink while STILL valid, so l ends at the largest start that is still valid...
        while (cnt[0] > 0 && cnt[1] > 0 && cnt[2] > 0) cnt[s.charAt(l++) - 'a']--;
        // ...after the loop l is one PAST that start, so exactly `l` starts (0..l-1) work.
        ans += l;
    }
    return (int) ans;
}
// The counting identity: for a fixed r, valid starts form a PREFIX [0, l-1] of positions,
// because removing characters from the left can only break validity. So count = l.
// An equivalent formulation people find easier: track last[3] = last index of each char;
// ans += min(last[0], last[1], last[2]) + 1. Both are one-liners — know one cold.
```

---

## 6. "Exactly K" = atMost(K) − atMost(K−1)

`exactly` is rarely monotone, but `at most` always is. Subtract.

```java
// LC 992 Subarrays with K Different Integers.
int subarraysWithKDistinct(int[] nums, int k) {
    return (int) (atMost(nums, k) - atMost(nums, k - 1));
}
long atMost(int[] nums, int K) {
    Map<Integer, Integer> cnt = new HashMap<>();
    long res = 0;
    for (int l = 0, r = 0; r < nums.length; r++) {
        cnt.merge(nums[r], 1, Integer::sum);
        while (cnt.size() > K) { if (cnt.merge(nums[l], -1, Integer::sum) == 0) cnt.remove(nums[l]); l++; }
        res += r - l + 1;                    // # subarrays ending at r with ≤ K distinct
    }
    return res;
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

```java
List<Integer> findSubstring(String s, String[] words) {
    List<Integer> res = new ArrayList<>();
    int L = words[0].length(), k = words.length, total = L * k;
    if (s.length() < total) return res;
    Map<String, Integer> need = new HashMap<>();
    for (String w : words) need.merge(w, 1, Integer::sum);

    for (int offset = 0; offset < L; offset++) {          // L independent alignments
        Map<String, Integer> have = new HashMap<>();
        int count = 0;                                    // words currently in the window
        int l = offset;
        for (int r = offset; r + L <= s.length(); r += L) {
            String w = s.substring(r, r + L);             // one word-slot
            if (!need.containsKey(w)) {                   // an alien word: reset the chain
                have.clear(); count = 0; l = r + L;
                continue;
            }
            have.merge(w, 1, Integer::sum); count++;
            while (have.get(w) > need.get(w)) {           // too many copies of w → evict from l
                String d = s.substring(l, l + L);
                have.merge(d, -1, Integer::sum); count--; l += L;
            }
            if (count == k) {                             // full match
                res.add(l);
                String d = s.substring(l, l + L);         // slide one word forward
                have.merge(d, -1, Integer::sum); count--; l += L;
            }
        }
    }
    return res;
}
// Complexity O(L · n/L · L) = O(n·L) with substring, not O(n·k·L) like the naive version.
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

```java
// LC 219 Contains Duplicate II — the minimal "window of indices" version.
boolean containsNearbyDuplicate(int[] nums, int k) {
    Map<Integer, Integer> last = new HashMap<>();   // value -> most recent index
    for (int i = 0; i < nums.length; i++) {
        Integer prev = last.get(nums[i]);
        if (prev != null && i - prev <= k) return true;
        last.put(nums[i], i);                       // overwrite: only the NEAREST one matters
    }
    return false;
}
// The set-of-size-k alternative (remove nums[i-k-1] as you go) is equivalent; the last-index
// map is shorter and generalizes to 220 (which needs an ordered set (TreeSet) for value-nearness).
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
- `long` when counting subarrays.
- Shrink-while-**valid** minimizes; shrink-while-**invalid** maximizes. Say which one.
- Window requires monotonicity — verify it before choosing this toolkit.
