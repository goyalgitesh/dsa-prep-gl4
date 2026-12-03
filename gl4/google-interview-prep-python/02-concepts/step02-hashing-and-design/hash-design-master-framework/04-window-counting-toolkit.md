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

```python
from collections import defaultdict

def longest_valid_window(s: str) -> int:
    cnt = defaultdict(int)                       # or Counter(), or [0] * 26
    best = 0
    l = 0
    for r in range(len(s)):
        cnt[s[r]] += 1                           # 1. ADMIT s[r]
        while False:  # replace with: window [l, r] is INVALID   # 2. SHRINK until valid again
            cnt[s[l]] -= 1
            if cnt[s[l]] == 0:
                del cnt[s[l]]
            l += 1
        best = max(best, r - l + 1)              # 3. every valid window is a candidate
    return best
# The three lines never change. Only `invalid()` and the answer update do.
# `while`, not `if` — one admission can require several evictions (2461, 904).
# delete-on-zero keeps len(cnt) == distinct count, which IS the predicate for §2.
```

### Instantiations (this is the whole family)

| Problem | `invalid()` condition |
|---|---|
| 3 Longest Substring Without Repeating | `cnt[s[r]] > 1` |
| 340 / 904 Fruit Into Baskets (≤ 2 types) | `len(cnt) > 2` |
| 340 At Most K Distinct | `len(cnt) > k` |
| 1695 Maximum Erasure Value (distinct, max sum) | `cnt[nums[r]] > 1`, track running sum |
| 2461 Max Sum of Distinct Subarrays Length K | `cnt[x] > 1 \|\| r-l+1 > k` |
| 424 Longest Repeating Char Replacement | `(r-l+1) - maxCount > k` (see §4) |
| 1004 Max Consecutive Ones III | `zeros > k` |
| 1358 Substrings Containing All Three | count *shrink to minimal*, then add `l+1` (see §5) |
| 992 Subarrays with K Different Integers | `len(cnt) > k` + subtraction trick (§6) |

```python
# LC 3 Longest Substring Without Repeating Characters — two ways; know both.
# (a) shrink version — Skeleton A verbatim:
def length_of_longest_substring(s: str) -> int:
    cnt = [0] * 128
    best = 0
    l = 0
    for r in range(len(s)):
        cnt[ord(s[r])] += 1
        while cnt[ord(s[r])] > 1:
            cnt[ord(s[l])] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best

# (b) JUMP version — map char -> last index; move l in one step. Faster, and the idiom
#     to know because the max() guard is a classic bug source:
def length_of_longest_substring_jump(s: str) -> int:
    last: dict[str, int] = {}                     # char -> most recent index
    best = 0
    l = 0
    for r in range(len(s)):
        if s[r] in last:
            l = max(l, last[s[r]] + 1)            # max() is MANDATORY: a stale duplicate
                                                  # from before l must not drag l backwards
        last[s[r]] = r
        best = max(best, r - l + 1)
    return best
# Test that catches a missing max(): "abba" → at the second 'a', last['a']=0 would set l=1,
# undoing the l=2 already forced by 'b'. Correct answer 2; buggy answer 3.
```

```python
# LC 904 Fruit Into Baskets — "at most 2 distinct", the erase-on-zero payoff.
from collections import defaultdict

def total_fruit(fruits: list[int]) -> int:
    cnt = defaultdict(int)
    best = 0
    l = 0
    for r in range(len(fruits)):
        cnt[fruits[r]] += 1
        while len(cnt) > 2:                       # len() is only correct because we delete
            cnt[fruits[l]] -= 1
            if cnt[fruits[l]] == 0:
                del cnt[fruits[l]]
            l += 1
        best = max(best, r - l + 1)
    return best
# Generalizes to "at most K" by swapping the 2. If you forget the delete, len() never
# shrinks, the while loop spins to l == r, and you silently return 1.
```

```python
# LC 2461 Maximum Sum of Distinct Subarrays With Length K — two constraints at once.
from collections import defaultdict

def maximum_subarray_sum(nums: list[int], k: int) -> int:
    cnt = defaultdict(int)
    total = best = 0
    l = 0
    for r in range(len(nums)):
        cnt[nums[r]] += 1
        total += nums[r]
        # Shrink for EITHER violation: a duplicate, or overlength.
        while cnt[nums[r]] > 1 or r - l + 1 > k:
            cnt[nums[l]] -= 1
            if cnt[nums[l]] == 0:
                del cnt[nums[l]]
            total -= nums[l]
            l += 1
        if r - l + 1 == k:
            best = max(best, total)               # only EXACT length k counts
    return best
# Guard: Python ints don't overflow (C++ needed long long); return 0 when no valid window exists (best stays 0 by construction).
# The pattern "shrink on any of several violations, then check for exact size" is reusable.
```

---

## 2. Skeleton B — fixed-size window (no while loop)

When the length is fixed, admit one and evict one every step.

```python
from collections import defaultdict

def fixed_window(a: list[int], k: int) -> None:
    cnt = defaultdict(int)
    for r in range(len(a)):
        cnt[a[r]] += 1                                        # admit
        if r >= k:                                            # evict the one leaving
            cnt[a[r - k]] -= 1
            if cnt[a[r - k]] == 0:
                del cnt[a[r - k]]
        if r >= k - 1:
            pass  # window [r-k+1, r] is complete — answer check here
# Off-by-one discipline: evict a[r-k], check when r >= k-1. Write both conditions before
# filling in the body.
```

Used by: 438 Find All Anagrams, 567 Permutation in String, 1461 (rolling k-bit code),
346 Moving Average (toolkit 09), 1456 Max Vowels, 2090 K-radius averages.

---

## 3. The `matched` counter — anagram / "contains all" windows in O(1) per step

Comparing two 26-arrays per position is O(26n) and fine, but the `matched`-counter version is
the one to show: it makes each step O(1) and it's the same machinery as Minimum Window
Substring.

```python
# LC 567 Permutation in String — does s2 contain a permutation of s1?
def check_inclusion(s1: str, s2: str) -> bool:
    if len(s1) > len(s2):
        return False
    need = [0] * 26
    have = [0] * 26
    for c in s1:
        need[ord(c) - ord('a')] += 1
    k = len(s1)
    matched = sum(1 for i in range(26) if need[i] == 0)   # letters we need 0 of start matched
                                                          # (# of letters whose count is EXACTLY right)

    def adjust(c: int, delta: int) -> None:
        nonlocal matched
        if have[c] == need[c]:
            matched -= 1                           # it was right; it's about to break
        have[c] += delta
        if have[c] == need[c]:
            matched += 1                           # it just became right

    for r in range(len(s2)):
        adjust(ord(s2[r]) - ord('a'), +1)
        if r >= k:
            adjust(ord(s2[r - k]) - ord('a'), -1)
        if r >= k - 1 and matched == 26:
            return True
    return False
# The adjust() bracket — "un-match, change, re-match" — is the reusable core. Applying the
# delta before the bookkeeping is the classic bug.
# SIMPLER ALTERNATIVE worth stating: keep both arrays and compare `have == need` (O(26) per
# step). For interviews, code the simple one, then say "the matched counter makes it O(1)
# per step if the alphabet were large."
```

```python
# LC 438 Find All Anagrams in a String — same window, collect every start index.
def find_anagrams(s: str, p: str) -> list[int]:
    res: list[int] = []
    if len(p) > len(s):
        return res
    need = [0] * 26
    have = [0] * 26
    for c in p:
        need[ord(c) - ord('a')] += 1
    k = len(p)
    for r in range(len(s)):
        have[ord(s[r]) - ord('a')] += 1
        if r >= k:
            have[ord(s[r - k]) - ord('a')] -= 1
        if r >= k - 1 and have == need:            # list has ==
            res.append(r - k + 1)
    return res
# `have == need` on lists is a 26-element compare — clean and fast enough. Note this is
# exactly 567 with "collect all" instead of "return true".
```

```python
# LC 76 Minimum Window Substring — VARIABLE window with duplicate requirements.
def min_window(s: str, t: str) -> str:
    if not t or len(s) < len(t):
        return ""
    need = [0] * 128
    for c in t:
        need[ord(c)] += 1
    required = sum(1 for i in range(128) if need[i])      # # distinct chars to satisfy

    have = [0] * 128
    formed = 0
    best_len = float('inf')
    best_l = 0
    l = 0
    for r in range(len(s)):
        c = ord(s[r])
        have[c] += 1
        if need[c] and have[c] == need[c]:                # == not >= : count it ONCE
            formed += 1

        while formed == required:                         # valid → try to shrink for minimality
            if r - l + 1 < best_len:
                best_len = r - l + 1
                best_l = l
            d = ord(s[l])
            have[d] -= 1
            if need[d] and have[d] < need[d]:             # < not <= : only when truly broken
                formed -= 1
            l += 1
    return "" if best_len == float('inf') else s[best_l:best_l + best_len]
# THE two traps, and they are the reason this is a Hard:
#   1. `have[c] == need[c]` (exact) when incrementing — using >= double-counts surplus chars.
#   2. `have[d] < need[d]` (strict) when decrementing — using <= decrements on a surplus char.
#   Both mistakes still pass small tests. Trace "AAB"/"AB" by hand to verify.
# Note the INVERTED loop role: here we shrink WHILE VALID (to minimize), whereas Skeleton A
# shrinks WHILE INVALID (to maximize). Say which one you're doing before you write `while`.
```

---

## 4. The non-decreasing maxCount trick — LC 424

```python
# LC 424 Longest Repeating Character Replacement — replace ≤ k chars, longest uniform run.
def character_replacement(s: str, k: int) -> int:
    cnt = [0] * 26
    max_count = best = 0
    l = 0
    for r in range(len(s)):
        cnt[ord(s[r]) - ord('a')] += 1
        max_count = max(max_count, cnt[ord(s[r]) - ord('a')])
        # Window is valid iff (length − max_count) ≤ k : the non-dominant chars get replaced.
        if r - l + 1 - max_count > k:             # `if`, not `while` — window shifts by one
            cnt[ord(s[l]) - ord('a')] -= 1
            l += 1                                # NOTE: we deliberately do NOT recompute
                                                  # max_count here.
        best = max(best, r - l + 1)
    return best
# WHY A STALE maxCount IS SAFE (this is the interview answer):
#   `best` only ever grows. A window can only beat the current best if its maxCount exceeds
#   the recorded maxCount. So an over-large stale maxCount may keep an *invalid* window
#   alive, but that window's length never exceeds the best already achieved with a genuinely
#   valid window — it cannot produce a larger answer. Recomputing the max (O(26)) is also
#   correct and easier to defend; say "stale is provably safe, here's why" and you get credit
#   for the sharper version.
# Same trick: 1004 Max Consecutive Ones III (maxCount = count of 1s), 1493, 2024.
```

---

## 5. "Contains all" → count the windows that END here

When you must **count** (not measure) substrings satisfying "contains all X", shrink to the
*minimal* valid window and add `l + 1` — every start at or before `l` also works.

```python
# LC 1358 Number of Substrings Containing All Three Characters.
def number_of_substrings(s: str) -> int:
    cnt = [0] * 3
    ans = 0                                       # Python int: no overflow
    l = 0
    for r in range(len(s)):
        cnt[ord(s[r]) - ord('a')] += 1
        # Shrink while STILL valid, so l ends at the largest start that is still valid...
        while cnt[0] and cnt[1] and cnt[2]:
            cnt[ord(s[l]) - ord('a')] -= 1
            l += 1
        # ...after the loop l is one PAST that start, so exactly `l` starts (0..l-1) work.
        ans += l
    return ans
# The counting identity: for a fixed r, valid starts form a PREFIX [0, l-1] of positions,
# because removing characters from the left can only break validity. So count = l.
# An equivalent formulation people find easier: track last[3] = last index of each char;
# ans += min(last[0], last[1], last[2]) + 1. Both are one-liners — know one cold.
```

---

## 6. "Exactly K" = atMost(K) − atMost(K−1)

`exactly` is rarely monotone, but `at most` always is. Subtract.

```python
# LC 992 Subarrays with K Different Integers.
from collections import defaultdict

def subarrays_with_k_distinct(nums: list[int], k: int) -> int:
    def at_most(K: int) -> int:
        cnt = defaultdict(int)
        res = 0
        l = 0
        for r in range(len(nums)):
            cnt[nums[r]] += 1
            while len(cnt) > K:
                cnt[nums[l]] -= 1
                if cnt[nums[l]] == 0:
                    del cnt[nums[l]]
                l += 1
            res += r - l + 1                     # # subarrays ending at r with ≤ K distinct
        return res
    return at_most(k) - at_most(k - 1)
# `res += r - l + 1` is the second counting identity to memorize: every start in [l, r]
# gives a valid subarray ending at r.
# Same trick on your list: 930 Binary Subarrays With Sum (atMost(S) − atMost(S−1)),
# 1248 Nice Subarrays (atMost odd-count), 3097, 2444. Whenever you see "exactly", ask
# whether "at most" is easy — it almost always is.
```

---

## 7. Stride windows — LC 30 Substring with Concatenation of All Words

All words share one length `L`, so the string decomposes into `L` independent chains of
word-slots. Run a word-level sliding window on each chain.

```python
# LC 30 Substring with Concatenation of All Words
from collections import defaultdict, Counter

def find_substring(s: str, words: list[str]) -> list[int]:
    res: list[int] = []
    L, k = len(words[0]), len(words)
    total = L * k
    if len(s) < total:
        return res
    need = Counter(words)

    for offset in range(L):                               # L independent alignments
        have = defaultdict(int)
        count = 0                                         # words currently in the window
        l = offset
        for r in range(offset, len(s) - L + 1, L):
            w = s[r:r + L]                                # one word-slot
            if w not in need:                             # an alien word: reset the chain
                have.clear()
                count = 0
                l = r + L
                continue
            have[w] += 1
            count += 1
            while have[w] > need[w]:                      # too many copies of w → evict from l
                d = s[l:l + L]
                have[d] -= 1
                count -= 1
                l += L
            if count == k:                                # full match
                res.append(l)
                d = s[l:l + L]                            # slide one word forward
                have[d] -= 1
                count -= 1
                l += L
    return res
# Complexity O(L · n/L · L) = O(n·L) with slicing, not O(n·k·L) like the naive version.
# The two resets — alien word (clear) versus surplus word (evict from left) — are different
# and both necessary; conflating them is the standard bug.
# 3481 Apply Substitutions and 1044 Longest Duplicate Substring are the same "chunk the
# string, hash the chunk" instinct; see toolkit 11 for the rolling-hash upgrade.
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

```python
# LC 219 Contains Duplicate II — the minimal "window of indices" version.
def contains_nearby_duplicate(nums: list[int], k: int) -> bool:
    last: dict[int, int] = {}                     # value -> most recent index
    for i, x in enumerate(nums):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i                               # overwrite: only the NEAREST one matters
    return False
# The set-of-size-k alternative (discard nums[i-k-1] as you go) is equivalent; the last-index
# map is shorter and generalizes to 220 (which needs an ordered set for value-nearness).
```

---

## Edge-case quick list for this toolkit

- `while` to shrink, not `if` — except in the fixed-shift 424 pattern (know which you're in).
- **Erase-on-zero** whenever `len(cnt)` is used as "distinct count".
- Fixed windows: evict `a[r-k]`, answer-check at `r >= k-1`.
- 76: `==` when forming, `<` when breaking. Trace "AAB"/"AB".
- 3 jump version: `l = max(l, last+1)`. Trace "abba".
- Counting identities: `res += r-l+1` (subarrays ending at r), `ans += l` (minimal-window
  variant, 1358).
- Python ints don't overflow, so no `long long` needed when counting subarrays.
- Shrink-while-**valid** minimizes; shrink-while-**invalid** maximizes. Say which one.
- Window requires monotonicity — verify it before choosing this toolkit.
