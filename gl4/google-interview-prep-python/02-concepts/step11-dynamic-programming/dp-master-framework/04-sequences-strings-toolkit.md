# Toolkit 04 — Subsequences & Strings

> Covers: LIS family (quadratic, patience n log n, BIT-indexed), LCS/edit family,
> alignment counting, regex/wildcard matching, the palindrome family, word break,
> and distinct-subsequence counting. The densest cluster of interview DP.

---

## 1. LIS family — Longest Increasing Subsequence

```python
from bisect import bisect_left, bisect_right

# O(n log n) PATIENCE version — tails[k] = smallest possible tail of an
# increasing subsequence of length k+1. tails stays sorted -> binary search.
def length_of_lis(nums: list[int]) -> int:
    tails = []
    for x in nums:
        # bisect_left (lower_bound) -> STRICTLY increasing (replace the first tail >= x).
        # For non-decreasing, use bisect_right (upper_bound) instead. That one word is the knob.
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)                  # extends the longest
        else:
            tails[i] = x                     # improves a tail (same length)
    return len(tails)
    # NOTE: tails is NOT the LIS itself — only its LENGTH is meaningful.
    # To reconstruct, also store each element's predecessor index.

# O(n^2) version — needed when you must COUNT or carry extra info per element.
# LC 673 Number of LIS: pair (len[i], cnt[i]).
def find_number_of_lis(nums: list[int]) -> int:
    n = len(nums)
    length = [1] * n
    cnt = [1] * n
    for i in range(n):
        for j in range(i):
            if nums[j] < nums[i]:
                if length[j] + 1 > length[i]:        # strictly better length: RESET count
                    length[i] = length[j] + 1
                    cnt[i] = cnt[j]
                elif length[j] + 1 == length[i]:     # tie: ACCUMULATE
                    cnt[i] += cnt[j]
    best = max(length, default=0)
    return sum(cnt[i] for i in range(n) if length[i] == best)
```

**LIS in disguise (sort first, then LIS on the second key):**

| Problem | Reduction |
|---|---|
| 354 Russian Dolls | sort by width asc, height DESC (kills equal-width chains), LIS on height |
| 1691 Stacking Cuboids | sort each cuboid's dims, sort cuboids, LIS with all-3-dims ≤ |
| 1626 Best Team | sort by (age, score), LIS maximizing score SUM |
| 1048 String Chain | dp over words sorted by length; predecessor = delete one char (hash) |
| 368 Largest Divisible Subset | sort; "increasing" = divisibility; keep parents to output |
| 2501 Square Streak | dp[x] = 1 + dp[sqrt(x)] over sorted values (hash) |
| 960 Delete Columns III | dp over column pairs: longest chain of columns where ALL rows non-decreasing |
| 1671 Mountain Removals | LIS ending at i + LDS starting at i; peak needs both ≥ 2 |
| CSES Increasing Subsequence | plain n log n |

**LIS with value-indexed trees — when the transition is "best over a VALUE range":**

```python
# LC 2407 LIS II (adjacent gap <= k) and CSES Increasing Subsequence II (count them).
# dp transition: dp[i] = 1 + max(dp[j]) over nums[j] in [nums[i]-k, nums[i]-1].
# That's a range-max over VALUES -> segment tree indexed by value. O(n log V).
# Iterative segment tree (range max, point update):
class SegMax:
    def __init__(self, n: int):
        self.n = n
        self.t = [0] * (2 * n)

    def update(self, i: int, v: int) -> None:
        i += self.n
        self.t[i] = max(self.t[i], v)
        i >>= 1
        while i >= 1:
            self.t[i] = max(self.t[2 * i], self.t[2 * i + 1])
            i >>= 1

    def query(self, l: int, r: int) -> int:           # max over [l, r)
        res = 0
        l += self.n
        r += self.n
        while l < r:
            if l & 1:
                res = max(res, self.t[l])
                l += 1
            if r & 1:
                r -= 1
                res = max(res, self.t[r])
            l >>= 1
            r >>= 1
        return res


def length_of_lis2(nums: list[int], k: int) -> int:   # LC 2407
    V = max(nums) + 1
    seg = SegMax(V)
    best = 0
    for x in nums:
        lo = max(0, x - k)
        length = 1 + seg.query(lo, x)                 # best among values [x-k, x-1]
        seg.update(x, length)
        best = max(best, length)
    return best
    # CSES Increasing Subsequence II: same structure with a SUM tree (BIT) counting
    # subsequences over compressed values, mod 1e9+7.
```

**Arithmetic-flavored LIS (hash the difference):**
- 1218 fixed difference: `dp[x] = dp[x - diff] + 1` over a hash map — O(n).
- 1027 any difference: `dp[i][d] = dp[j][d] + 1`, map per index.
- 446 count arithmetic subsequence SLICES: `cnt[i][d] = Σ (cnt[j][d] + 1)`, answer sums cnt[j][d] parts.
- 873 Fibonacci: `dp[j][i] = dp[k][j] + 1` where `a[k] = a[i] − a[j]` via value→index hash.
- 3409/3288-style: same "map keyed by (value or diff)" transition.

---

## 2. LCS / edit-distance family — the alignment grid

```python
# LC 1143 LCS / CSES Longest Common Subsequence (+ reconstruction).
# dp[i][j] = LCS length of a[0..i) and b[0..j).
def longest_common_subsequence(a: str, b: str) -> int:
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]   # row/col 0 = empty prefix
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1  # match: extend the diagonal
            else:
                dp[i][j] = max(dp[i - 1][j],     # drop a's char
                               dp[i][j - 1])     # drop b's char
    return dp[n][m]
    # Reconstruct: walk from (n, m); equal chars -> take & go diagonal;
    # else move toward the larger neighbor. (CSES asks for the string.)

# LC 72 Edit Distance / CSES Edit Distance — same grid, 3 operations.
def min_distance(a: str, b: str) -> int:
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = i                             # delete all of a
    for j in range(m + 1):
        dp[0][j] = j                             # insert all of b
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]      # free match
            else:
                dp[i][j] = 1 + min(dp[i - 1][j - 1],  # replace
                                   dp[i - 1][j],      # delete from a
                                   dp[i][j - 1])      # insert into a
    return dp[n][m]
```

**One grid, many costumes:**

| Problem | Recurrence tweak |
|---|---|
| 583 Delete to Equal | answer = n + m − 2·LCS |
| 712 ASCII Delete | weighted deletes: carry char codes instead of counts |
| 1035 Uncrossed Lines | literally LCS on numbers |
| 1092 Shortest Common Supersequence | n + m − LCS; reconstruct by walking the LCS table emitting non-LCS chars |
| 718 Repeated SUBARRAY | contiguous: mismatch RESETS to 0 (dp[i][j] = a==b ? diag+1 : 0), answer = max cell |
| 1458 Max Dot Product | must pick ≥1 pair: dp = max(diag + prod, prod, drop-a, drop-b) with `-inf` care |
| 1062 Longest Repeating Substring | dp[i][j] over i<j with reset-to-0 (or binary search+hash) |
| 392 Is Subsequence | two pointers (no table needed) |
| 727 Min Window Subsequence | dp[i][j] = start index of best window, or two-pointer forward/backward |
| 2573 Find String With LCP | REVERSED build: lcp[i][j] known ⇒ same letter iff lcp>0; verify with dp lcp[i][j] = lcp[i+1][j+1]+1 |
| 1888* not string-pair | (sliding window; see map) |

---

## 3. Alignment COUNTING — embeddings and interleavings

```python
# LC 115 Distinct Subsequences — count ways s's subsequences equal t.
# dp[j] = ways to build t[0..j) from the prefix of s scanned so far.
def num_distinct(s: str, t: str) -> int:
    m = len(t)
    dp = [0] * (m + 1)
    dp[0] = 1                                   # empty t: one way (pick nothing)
    for c in s:
        for j in range(m, 0, -1):               # BACKWARDS: each s-char used once (0/1!)
            if t[j - 1] == c:
                dp[j] += dp[j - 1]              # use this occurrence, or not (implicit)
    return dp[m]                                # Python ints never overflow; mod if asked
# LC 1639 Form Target From Dictionary: same, but per COLUMN character counts:
#   dp[j] += dp[j-1] * cnt[col][t[j-1]] — iterate columns outer, j backwards.
# LC 3316 Max Removals: alignment dp[i][j] = max removals matching pattern j in source i,
#   removable positions add a "delete this char" branch.
# LC 97 Interleaving String: dp[i][j] = s3[0..i+j) formed by s1[0..i)+s2[0..j)?
#   dp[i][j] = (dp[i-1][j] && s1[i-1]==s3[i+j-1]) || (dp[i][j-1] && s2[j-1]==s3[i+j-1]).
#   Guard: |s1|+|s2| != |s3| -> false immediately.
```

## 4. Regex & wildcard matching — LC 10 / 44

```python
# LC 10: '.' any single char, "x*" = zero or more of x. dp[i][j] = s[0..i) matches p[0..j).
def is_match(s: str, p: str) -> bool:
    n, m = len(s), len(p)
    dp = [[False] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = True
    # Empty s vs patterns like a*b*c*: star can erase its preceding char.
    for j in range(2, m + 1):
        if p[j - 1] == '*':
            dp[0][j] = dp[0][j - 2]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if p[j - 1] == '*':
                dp[i][j] = (dp[i][j - 2]                                  # zero copies of p[j-2]
                            or ((p[j - 2] == '.' or p[j - 2] == s[i - 1]) and dp[i - 1][j]))  # one more copy
            else:
                dp[i][j] = (p[j - 1] == '.' or p[j - 1] == s[i - 1]) and dp[i - 1][j - 1]
    return dp[n][m]
# LC 44 wildcard: '?' single, '*' ANY SEQUENCE:
#   '*' -> dp[i][j] = dp[i][j-1] /*empty*/ || dp[i-1][j] /*absorb s[i-1]*/.
#   Base row: leading '*'s match empty. Simpler than regex — no "look back 2".
```

---

## 5. The palindrome family — one table, six problems

```python
# Foundation: pal[i][j] = s[i..j] is a palindrome. Fill by LENGTH (or i descending).
# LC 5 Longest Palindromic Substring (expand-around-center is O(n^2)/O(1) and simpler;
# the table version shown because 132/1278/etc. REUSE it).
def build_pal(s: str) -> list[list[bool]]:
    n = len(s)
    pal = [[False] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):              # i DESCENDING so (i+1, j-1) is ready
        pal[i][i] = True
        for j in range(i + 1, n):
            pal[i][j] = (s[i] == s[j]) and (j - i < 2 or pal[i + 1][j - 1])
    return pal
# LC 647 Count Palindromic Substrings: sum the table (or expand around 2n-1 centers).

# LC 516 Longest Palindromic SUBSEQUENCE — interval DP on the same shape.
def longest_palindrome_subseq(s: str) -> int:
    n = len(s)
    dp = [[0] * n for _ in range(n)]            # dp[i][j] = LPS inside s[i..j]
    for i in range(n - 1, -1, -1):
        dp[i][i] = 1
        for j in range(i + 1, n):
            dp[i][j] = (dp[i + 1][j - 1] + 2 if s[i] == s[j]     # ends pair up
                        else max(dp[i + 1][j], dp[i][j - 1]))
    return dp[0][n - 1]
# LC 1312 Min Insertions to Palindrome = n - LPS(s).   (Also = n - LCS(s, reverse(s)).)
# LC 3472 LPS with <= k changes: add dimension dp[i][j][k']; pairing cost
#   min(|a-b|, 26-|a-b|) if cyclic, else 1 — read the cost model!
# LC 132 Palindrome Partitioning II: cut dp over the pal table:
#   cuts[j] = min over i<=j with pal[i][j] of (i==0 ? 0 : cuts[i-1] + 1).
# LC 131 (list all): backtracking over the pal table (not DP output).
# LC 730 Count DISTINCT palindromic subsequences: interval dp with inner-duplicate
#   handling (3 cases by whether s[i]==s[j] and inner occurrences) — hard but same frame.
# LC 2484 Count 5-length palindromic subsequences: prefix pair-counts + suffix pair-counts
#   around each middle — counting decomposition, not the table.
# LC 2002 Two Disjoint Palindromic Subseq: bitmask over <=12 chars + LPS per mask.
# LC 3503/3504 Concat Palindromes: enumerate the split; expand LPS across boundary
#   (dp over pairs (i in s, j in t) expanding inward).
```

---

## 6. Word break / dictionary partition — LC 139 / 140 / 2707

```python
# dp[i] = can s[0..i) be segmented?  O(n^2 * substr) or O(n * maxWordLen) with a set.
def word_break(s: str, word_dict: list[str]) -> bool:
    words = set(word_dict)
    n = len(s)
    max_len = max((len(w) for w in word_dict), default=0)
    dp = [False] * (n + 1)
    dp[0] = True                                # empty prefix segments trivially
    for i in range(1, n + 1):
        for j in range(max(0, i - max_len), i):  # only look back word-lengths
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break                           # one witness suffices
    return dp[n]
# LC 140 Word Break II (output all): memoized DFS returning sentence lists — the dp
#   bool table first PRUNES dead branches.
# LC 2707 Extra Characters: min version — dp[i] = dp[i-1] + 1 (skip char) or dp[j] if
#   s[j..i) in dict.  LC 2977's alignment cousin lives in graph framework (Dijkstra).
# CSES-style: same with counting (+ mod).
```

---

## 7. Distinct-subsequence counting — the last-occurrence subtraction

```python
# LC 940 Distinct Subsequences II — count distinct non-empty subsequences.
# dp = total distinct (incl. empty). Appending char c doubles dp, then SUBTRACT the
# count that existed before c's PREVIOUS occurrence (those got double-created).
def distinct_subseq_ii(s: str) -> int:
    MOD = 10**9 + 7
    dp = 1                                      # just the empty subsequence
    last_contribution = [0] * 26                # dp value when char last appeared
    for ch in s:
        c = ord(ch) - ord('a')
        ndp = (dp * 2 - last_contribution[c] % MOD + MOD) % MOD   # dedupe
        last_contribution[c] = dp               # remember for next occurrence
        dp = ndp
    return (dp - 1 + MOD) % MOD                 # minus the empty one
# LC 1987 Unique GOOD Subsequences (binary, no leading zeros): track endsWith0/endsWith1
#   counts; answer = ends0-variants via "0" special case + ends1 counts. Same doubling idea.
# LC 2262 Total Appeal / 828-style: CONTRIBUTION counting — for each position, count
#   subarrays where it's the FIRST occurrence: (i - last[c]) * (n - i). Related mindset.
# LC 3351 Good Subsequences / 2501-style value chains: hash-map dp keyed by value,
#   sum-of-counts and sum-of-sums arrays evolved together.
```

---

## Recall table

| Signal | Template |
|---|---|
| longest increasing... | §1 patience (strict: bisect_left; non-strict: bisect_right) |
| ...with counts or payloads | §1 O(n²) pair version |
| ...with value-window transition | §1 segment tree / BIT |
| pairs sorted then chained | §1 disguise table (sort trick) |
| two strings, similarity | §2 LCS grid |
| two strings, count embeddings | §3 backwards-j counting |
| pattern with * ? . | §4 |
| palindrome anything | §5 (substring→table/expand; subsequence→interval; cuts→cut dp) |
| segment by dictionary | §6 |
| count distinct subsequences | §7 doubling − last occurrence |
