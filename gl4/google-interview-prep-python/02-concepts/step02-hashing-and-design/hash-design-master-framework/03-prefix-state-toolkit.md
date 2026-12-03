# Toolkit 03 — Prefix State + Hash Map (the highest-yield pattern on your list)

> Covers: prefix-sum count map, prefix-mod, prefix-parity/bitmask, ±1 remapping,
> first-index vs count (longest vs how-many), "at most" via subtraction, 2D prefix sums,
> difference arrays, and the balanced-subarray family (3713/3714/3719/3721).

**Trigger phrases:** "count subarrays with sum k", "divisible by k", "equal number of 0s and
1s", "same number of X and Y", "even count of every letter", "longest subarray with …",
"subarray sum in a range", "remove the minimum prefix+suffix".

---

## 0. The master identity

```
prefix[j] − prefix[i] == target      (subarray (i, j], i.e. indices i+1 … j)
        ⟺  prefix[i] == prefix[j] − target
```

So: **walk j forward, and ask the map how many earlier prefixes equal `prefix[j] − target`.**

The entire family is that one line with a different *state* in place of the sum:

| Question form | State stored in the map | Map value |
|---|---|---|
| sum == k | running sum | count |
| sum % k == 0 | running sum **mod k** (normalized) | count (or first index) |
| equal #0s and #1s | running sum with 0→−1, 1→+1 | **first index** |
| equal #a and #b (2 kinds) | running (countA − countB) | first index / count |
| equal counts of 3+ kinds | tuple of differences, normalized | first index |
| every letter even count | 26-bit **parity mask** | count / first index |
| sum ≡ r (mod p) for "make divisible" | prefix mod | last index (for shortest) |
| max/min of a window with a value constraint | prefix sum + best-so-far map | see toolkit 02 §4 |

**Two decisions before you type:**

1. **Count or first index?** "How many subarrays" → store **counts**. "Longest subarray" →
   store the **first (smallest) index** where the state occurred, and never overwrite it.
   "Shortest subarray" → store the **latest** index, overwrite every time.
2. **Seed the empty prefix.** `cnt[0] = 1` or `firstIdx[0] = −1`. Forgetting this is the #1
   bug in this entire toolkit — it drops every subarray that starts at index 0.

---

## 1. Count subarrays with sum == k

```python
from collections import defaultdict

# LC 560 Subarray Sum Equals K — negatives allowed, so NO sliding window.
def subarraySum(nums: list[int], k: int) -> int:
    cnt = defaultdict(int)
    cnt[0] = 1                                  # SEED: the empty prefix, sum 0, seen once
    total = 0                                   # (named `total` to avoid shadowing built-in sum)
    ans = 0
    for x in nums:
        total += x
        ans += cnt.get(total - k, 0)            # how many starts give sum exactly k?
        cnt[total] += 1                         # record AFTER querying (self-exclusion)
    return ans
# WHY NOT SLIDING WINDOW: a window needs the sum to grow monotonically as you extend.
# With negatives it doesn't, so shrinking on "too big" is invalid. All-positive input?
# Then a window works too and uses O(1) space — say that distinction out loud.
# Guard: Python ints never overflow (values ±1e7 × 2e4 lengths are fine); k can be 0 or
# negative — the code already handles both, no special case.
```

**Direct relatives:**

| Problem | Change to the template |
|---|---|
| 930 Binary Subarrays With Sum | same code, values are 0/1 (also solvable as atMost(S) − atMost(S−1) with two windows — toolkit 04 §6) |
| 1248 Count Number of Nice Subarrays | map odd→1, even→0, then it's "sum == k" |
| 1781 Sum of Beauty of All Substrings | not prefix-sum: n² substrings, maintain a 26-count incrementally, beauty = max−min over nonzero |
| 2913 Distinct Element Sum of Squares | n ≤ 100 → brute force with a set; the O(n²) is intended |
| 3737 Count Subarrays With Majority Element | map value→±1 (that value vs everything else), count prefixes where the difference is positive → BIT over prefix values |

---

## 2. Divisibility — prefix mod (and the negative-mod trap)

```python
# LC 974 Subarray Sums Divisible by K.
def subarraysDivByK(nums: list[int], k: int) -> int:
    cnt = [0] * k                               # k is small → list beats a dict
    cnt[0] = 1                                  # seed the empty prefix
    total = ans = 0
    for x in nums:
        total = ((total + x) % k + k) % k       # NORMALIZE: C++ gives -3 % 5 == -3 (Python already gives 2)
        ans += cnt[total]                       # equal residues ⇒ difference divisible by k
        cnt[total] += 1                         # (count earlier ones, then record myself)
    return ans
# The invariant: prefix[j] ≡ prefix[i] (mod k)  ⟺  sum of (i, j] ≡ 0 (mod k).
# So the answer is Σ C(f_r, 2) over residues — the streaming form above computes it in place.
# THE TRAP: forgetting `((x % k) + k) % k`. In C++/Java, the sign of % follows the dividend, so
# negative sums land in negative buckets and either crash (array) or silently split counts.
# Python's % always returns a non-negative result for k > 0, so the trap does not bite here,
# but keep the normalization when porting.
```

```python
# LC 523 Continuous Subarray Sum — does a subarray of LENGTH ≥ 2 with sum % k == 0 exist?
def checkSubarraySum(nums: list[int], k: int) -> bool:
    firstIdx = {0: -1}                           # residue -> EARLIEST index it appeared
                                                 # (0 -> -1: empty prefix "ends" before index 0)
    total = 0
    for i in range(len(nums)):
        total = ((total + nums[i]) % k + k) % k
        if total not in firstIdx:
            firstIdx[total] = i                  # FIRST occurrence only — never
                                                 # overwrite (we want max length)
        elif i - firstIdx[total] >= 2:
            return True                          # length constraint
    return False
# Two lessons: (1) length ≥ 2 is enforced by comparing indices, not by changing the state;
# (2) "does a LONG one exist" ⇒ keep the FIRST index; "count them" ⇒ keep counts.
```

```python
# LC 1590 Make Sum Divisible by P — remove the SHORTEST subarray so the rest is divisible.
def minSubarray(nums: list[int], p: int) -> int:
    total = sum(nums)
    need = total % p                             # the residue we must DELETE
    if need == 0:
        return 0

    lastIdx = {0: -1}                            # residue -> LATEST index (shortest window)
    cur, ans = 0, len(nums)
    for i in range(len(nums)):
        cur = (cur + nums[i]) % p
        # want a subarray (j, i] with sum ≡ need  ⇒  prefix[j] ≡ cur − need (mod p)
        want = ((cur - need) % p + p) % p
        if want in lastIdx:
            ans = min(ans, i - lastIdx[want])
        lastIdx[cur] = i                         # OVERWRITE — latest index gives shortest
    return -1 if ans == len(nums) else ans       # can't remove the whole array
# The reframe is the interview: "remove a subarray so the rest is divisible" becomes
# "find the shortest subarray whose sum ≡ total mod p". Note the flipped map policy versus
# 523: shortest ⇒ latest index, longest ⇒ earliest index. Say which one you need out loud.
# Guard: answer must be < n (cannot delete everything); need == 0 → 0.
# 1658 Minimum Operations to Reduce X to Zero is the mirror image: removing a PREFIX and a
# SUFFIX summing to x ⟺ keeping the LONGEST middle subarray with sum total−x. Same map,
# "longest" policy. Guard: total−x < 0 → −1; total−x == 0 → n.
```

---

## 3. ±1 remapping — "equal numbers of two things"

The move: turn a two-category balance question into a sum question by mapping one category to
`+1` and the other to `−1`. Then "equal counts" ⇔ "sum 0" ⇔ "same prefix value twice".

```python
# LC 525 Contiguous Array — longest subarray with equal 0s and 1s.
def findMaxLength(nums: list[int]) -> int:
    firstIdx = {0: -1}                           # seed: balance 0 before the array starts
    bal, ans = 0, 0
    for i in range(len(nums)):
        bal += 1 if nums[i] == 1 else -1         # THE REMAP
        if bal not in firstIdx:
            firstIdx[bal] = i                    # keep EARLIEST for max length
        else:
            ans = max(ans, i - firstIdx[bal])
    return ans
```

**This one idea covers a whole cluster of the newer problems on your list:**

| Problem | The remap |
|---|---|
| 525 Contiguous Array | 1→+1, 0→−1; longest zero-balance |
| 3713 / 3714 Longest Balanced Substring | two symbol classes → ±1; longest zero-balance (II adds a size/second-condition twist → keep a *pair* of states as the key) |
| 3719 / 3721 Longest Balanced Subarray | balance of the defining property → ±1; II scales up, so the key becomes a normalized tuple |
| 1124 Longest Well-Performing Interval | hours>8 → +1 else −1; want sum **> 0**, not == 0 (see below) |
| 1590 / 974 | mod version of the same identity |
| 2225-style "wins vs losses" | count maps, not prefix — don't over-apply the pattern |

```python
# LC 1124 Longest Well-Performing Interval — sum STRICTLY POSITIVE (an inequality!).
def longestWPI(hours: list[int]) -> int:
    firstIdx = {}                                # score -> earliest index
    score, ans = 0, 0
    for i in range(len(hours)):
        score += 1 if hours[i] > 8 else -1
        if score > 0:
            ans = i + 1                          # whole prefix works — can't beat that
        else:
            # Need an earlier prefix with score exactly (score − 1). Why only −1 and not
            # −2, −3…? Because prefix scores change by ±1 each step, so to have EVER been
            # at score−2 the walk must have passed through score−1 EARLIER. The first
            # occurrence of score−1 therefore dominates. That argument is the problem.
            if (score - 1) in firstIdx:
                ans = max(ans, i - firstIdx[score - 1])
        if score not in firstIdx:
            firstIdx[score] = i
    return ans
# Generalization for inequalities on a ±1 walk: only the immediate neighbour state matters.
# If the steps are NOT ±1, an inequality needs a BIT/ordered structure (prefix-count of
# values < x), not a plain hash map — recognize that fork.
```

**Three-way balance (equal counts of 3+ categories):** the state is a *tuple of differences*,
normalized so translation doesn't matter.

```python
# "Longest subarray with equal counts of a, b, c" — state = (cntA − cntB, cntB − cntC).
firstIdx = {(0, 0): -1}                           # tuple keys are hashable; no packing needed
a = b = c = ans = 0
for i in range(n):
    # update a, b, c from s[i]
    key = (a - b, b - c)
    if key not in firstIdx:
        firstIdx[key] = i
    else:
        ans = max(ans, i - firstIdx[key])
# Rule: with k categories the key has k−1 differences. Using raw counts as the key is WRONG
# (it demands equal absolute counts, not equal-to-each-other) — a classic silent failure.
```

---

## 4. Parity bitmask — "every letter appears an even number of times"

Counts only matter mod 2 ⇒ the whole prefix state fits in one integer.

```python
# LC 1915 Number of Wonderful Substrings — at most ONE letter has an odd count ('a'..'j').
def wonderfulSubstrings(word: str) -> int:
    cnt = [0] * (1 << 10)                        # 10 letters → 1024 states
    cnt[0] = 1                                   # seed the empty prefix
    mask = 0
    ans = 0
    for ch in word:
        mask ^= 1 << (ord(ch) - ord('a'))        # toggle parity
        ans += cnt[mask]                         # ZERO odd letters: identical mask
        for b in range(10):
            ans += cnt[mask ^ (1 << b)]          # EXACTLY ONE odd letter: masks differ in 1 bit
        cnt[mask] += 1
    return ans
# Complexity O(10n) — the inner loop is over the ALPHABET, not the string. This is the
# canonical "count subarrays where the multiset condition is a parity condition" solution.
# Guard: Python ints don't overflow (answers exceed 1e10); seed cnt[0]; XOR toggles (don't use +=).
```

| Problem | Parity/mask state |
|---|---|
| 1915 Wonderful Substrings | 10-bit parity, allow 0 or 1 odd bits |
| 1371-style "even vowels" | 5-bit parity, need exactly equal masks, longest → first index |
| 1461 All Binary Codes of Size K | not parity — rolling k-bit *value* + a `bitset<1<<20>`; early-exit if `n − k + 1 < 2^k` |
| 409 Longest Palindrome | counts mod 2 only: `ans = Σ (f/2)*2`, `+1` if any odd exists |
| 3518 Smallest Palindromic Rearrangement II | counts mod 2 decide feasibility, then build half lexicographically with combinatorics |
| 266/267 Palindrome Permutation | at most one odd count (a mask popcount test) |

```python
# LC 409 Longest Palindrome — pure counting, no prefix needed. Included because the
# "pairs + one optional center" argument recurs in 767, 621, 3518.
def longestPalindrome(s: str) -> int:
    f = [0] * 128
    for c in s:
        f[ord(c)] += 1
    length, odd = 0, False
    for c in range(128):
        length += f[c] // 2 * 2
        if f[c] & 1:
            odd = True
    return length + (1 if odd else 0)           # one unpaired char may sit in the middle
```

---

## 5. Static range queries — prefix sums without a map

```python
# LC 303 Range Sum Query — Immutable.
class NumArray:
    def __init__(self, nums: list[int]):
        self.pre = [0] * (len(nums) + 1)        # pre[i] = sum of first i elements
        for i in range(len(nums)):
            self.pre[i + 1] = self.pre[i] + nums[i]

    def sumRange(self, l: int, r: int) -> int:
        return self.pre[r + 1] - self.pre[l]    # inclusive [l,r]
# The +1 offset is the whole design: pre[0] = 0 removes every boundary special case.

# LC 304 Range Sum Query 2D — Immutable.
class NumMatrix:
    def __init__(self, mat: list[list[int]]):
        m, n = len(mat), len(mat[0]) if mat else 0
        self.pre = [[0] * (n + 1) for _ in range(m + 1)]   # (m+1) x (n+1)
        for i in range(m):
            for j in range(n):
                self.pre[i + 1][j + 1] = mat[i][j] + self.pre[i][j + 1] + self.pre[i + 1][j] - self.pre[i][j]

    def sumRegion(self, r1: int, c1: int, r2: int, c2: int) -> int:
        pre = self.pre
        return pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]
# INCLUSION–EXCLUSION: subtract the two overhanging rectangles, add back the double-subtracted
# corner. Draw the four rectangles on the whiteboard while you say it — that's the expected
# explanation, and the `+ pre[r1][c1]` term is the part people forget.
```

**Mutable version → BIT.** 307 Range Sum Query — Mutable is the same interface with updates,
so a prefix array (O(n) update) is out. See toolkit 10 §4 for the Fenwick tree.

**2D prefix relatives:** 2768 Number of Black Blocks (don't build the grid — count 2×2 blocks
containing each coordinate in a hash map keyed by the block's top-left; blocks with 0 painted
cells = total − map size), 3548 Equal Sum Grid Partition II (prefix row/col sums + a hash set
of achievable partial sums), 1477/1074-style (prefix + the §1 map).

---

## 6. Difference array — range updates, then one sweep

The dual of prefix sums: to add `v` over `[l, r]`, do `d[l] += v; d[r+1] -= v;` and prefix-sum
`d` at the end. When coordinates are large/sparse, use an **ordered map** as the difference
array (this is the sweep-line pattern).

```python
# LC 1674 Minimum Moves to Make Array Complementary — the flagship difference-array problem.
def minMoves(nums: list[int], limit: int) -> int:
    n = len(nums)
    # For each pair (a,b) = (nums[i], nums[n-1-i]) and each possible target T in [2, 2*limit],
    # the cost is: 0 if a+b==T; 1 if T is reachable by changing ONE element; else 2.
    # One change spans T ∈ [min(a,b)+1, max(a,b)+limit]  → a RANGE of targets costing ≤ 1.
    diff = [0] * (2 * limit + 2)
    for i in range(n // 2):
        a, b = nums[i], nums[n - 1 - i]
        lo, hi = min(a, b) + 1, max(a, b) + limit
        diff[2] += 2                        # baseline: assume 2 changes for every T
        diff[lo] -= 1                       # inside [lo,hi], one change suffices → −1
        diff[hi + 1] += 1
        diff[a + b] -= 1                    # at exactly T == a+b, zero changes → another −1
        diff[a + b + 1] += 1
    best, run = float('inf'), 0
    for T in range(2, 2 * limit + 1):
        run += diff[T]
        best = min(best, run)
    return best
# The pattern: "cost as a function of a candidate answer T" is piecewise-constant ⇒ express
# each pair's contribution as O(1) range updates, then sweep all T. Recognizing that the
# per-pair cost is a step function of T is the entire insight.
```

Same machinery: 554 Brick Wall (count edge positions in a hash map; answer = rows − max
count — a "vertical cut" is where the most brick edges align), 731/729 calendars, 253 rooms,
370 range addition, 1094 car pooling.

---

## 7. Choosing between prefix map, sliding window, and monotonic structure

This fork decides correctness, so make it explicitly:

```
Constraint on the subarray is …
├─ a SUM with all-positive values, and you want longest/shortest/count
│    → SLIDING WINDOW (O(1) space). Monotone: extending grows the sum.
├─ a SUM with negatives possible
│    → PREFIX MAP (window is invalid — shrinking may be wrong).
├─ a COUNT of distinct / a frequency cap
│    → SLIDING WINDOW + count map (monotone in the window length).
├─ EQUALITY of a derived state (mod, parity, balance)
│    → PREFIX MAP keyed by that state.
├─ an INEQUALITY on a non-±1 walk (e.g. "sum > x" with arbitrary values)
│    → prefix + BIT/ordered set, or monotonic-deque (862 shortest subarray ≥ k).
└─ MAX/MIN inside the window
     → monotonic deque (239 Sliding Window Maximum). The stack cousins — 496 next-greater
       and 901 stock span — are in toolkit 08 §8 and toolkit 12 §7.
```

**Say the monotonicity test out loud**: *"Is the quantity monotone as the window grows?"* If
yes, window. If no, prefix map. That one question separates 560 (map) from 209 (window) and is
a very common interview probe.

---

## Edge-case quick list for this toolkit

- **SEED the empty prefix**: `cnt[0] = 1` (counting) or `firstIdx[0] = −1` (longest). Missing
  seed = every answer starting at index 0 is lost.
- **Query before insert** so a subarray can't use itself as its own prefix.
- **Normalize mods**: `((x % k) + k) % k`, always.
- **First index for LONGEST, last index for SHORTEST.** Never overwrite in the longest case.
- **Python `int`s never overflow**, so no `long long` is needed for sums and for counts (answers can exceed 2^31).
- k categories → k−1 differences as the key; raw counts as the key is wrong.
- Parity states are XOR-toggled, never incremented.
- Length constraints (≥ 2, exactly k) are enforced by comparing **indices**, not by changing
  the state.
- 2D prefix: the `+ pre[r1][c1]` inclusion–exclusion term.
