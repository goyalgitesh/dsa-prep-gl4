# Toolkit 04 — Subsequences & Strings

> Covers: LIS family (quadratic, patience n log n, BIT-indexed), LCS/edit family,
> alignment counting, regex/wildcard matching, the palindrome family, word break,
> and distinct-subsequence counting. The densest cluster of interview DP.

---

## 1. LIS family — Longest Increasing Subsequence

```java
import java.util.*;

// O(n log n) PATIENCE version — tails[k] = smallest possible tail of an
// increasing subsequence of length k+1. tails stays sorted -> binary search.
static int lengthOfLIS(int[] nums) {
    List<Integer> tails = new ArrayList<>();
    for (int x : nums) {
        // lowerBound -> STRICTLY increasing (replace the first tail >= x).
        // For non-decreasing, use upperBound instead. That one word is the knob.
        int it = lowerBound(tails, x);
        if (it == tails.size()) tails.add(x);        // extends the longest
        else tails.set(it, x);                       // improves a tail (same length)
    }
    return tails.size();
    // NOTE: tails is NOT the LIS itself — only its LENGTH is meaningful.
    // To reconstruct, also store each element's predecessor index.
}

// Hand-written lowerBound: first index with list.get(idx) >= x
// (Collections.binarySearch gives an arbitrary match / negative insertion point instead).
static int lowerBound(List<Integer> list, int x) {
    int lo = 0, hi = list.size();
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (list.get(mid) < x) lo = mid + 1; else hi = mid;
    }
    return lo;
}

// O(n^2) version — needed when you must COUNT or carry extra info per element.
// LC 673 Number of LIS: pair (len[i], cnt[i]).
static int findNumberOfLIS(int[] nums) {
    int n = nums.length, best = 0; long total = 0;
    int[] len = new int[n]; long[] cnt = new long[n];
    Arrays.fill(len, 1); Arrays.fill(cnt, 1);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < i; j++)
            if (nums[j] < nums[i]) {
                if (len[j] + 1 > len[i]) {           // strictly better length: RESET count
                    len[i] = len[j] + 1;
                    cnt[i] = cnt[j];
                } else if (len[j] + 1 == len[i]) {   // tie: ACCUMULATE
                    cnt[i] += cnt[j];
                }
            }
    for (int i = 0; i < n; i++) best = Math.max(best, len[i]);
    for (int i = 0; i < n; i++) if (len[i] == best) total += cnt[i];
    return (int) total;
}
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

```java
// LC 2407 LIS II (adjacent gap <= k) and CSES Increasing Subsequence II (count them).
// dp transition: dp[i] = 1 + max(dp[j]) over nums[j] in [nums[i]-k, nums[i]-1].
// That's a range-max over VALUES -> segment tree indexed by value. O(n log V).
// Iterative segment tree (range max, point update):
static class SegMax {
    int n; int[] t;
    SegMax(int n) { this.n = n; t = new int[2 * n]; }
    void update(int i, int v) {
        i += n;
        t[i] = Math.max(t[i], v);
        for (i >>= 1; i >= 1; i >>= 1) t[i] = Math.max(t[2*i], t[2*i+1]);
    }
    int query(int l, int r) {                         // max over [l, r)
        int res = 0;
        for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
            if ((l & 1) != 0) res = Math.max(res, t[l++]);
            if ((r & 1) != 0) res = Math.max(res, t[--r]);
        }
        return res;
    }
}
static int lengthOfLIS2(int[] nums, int k) {          // LC 2407
    int V = Arrays.stream(nums).max().getAsInt() + 1;
    SegMax seg = new SegMax(V);
    int best = 0;
    for (int x : nums) {
        int lo = Math.max(0, x - k);
        int len = 1 + seg.query(lo, x);               // best among values [x-k, x-1]
        seg.update(x, len);
        best = Math.max(best, len);
    }
    return best;
    // CSES Increasing Subsequence II: same structure with a SUM tree (BIT) counting
    // subsequences over compressed values, mod 1e9+7.
}
```

**Arithmetic-flavored LIS (hash the difference):**
- 1218 fixed difference: `dp[x] = dp[x - diff] + 1` over a hash map — O(n).
- 1027 any difference: `dp[i][d] = dp[j][d] + 1`, map per index.
- 446 count arithmetic subsequence SLICES: `cnt[i][d] = Σ (cnt[j][d] + 1)`, answer sums cnt[j][d] parts.
- 873 Fibonacci: `dp[j][i] = dp[k][j] + 1` where `a[k] = a[i] − a[j]` via value→index hash.
- 3409/3288-style: same "map keyed by (value or diff)" transition.

---

## 2. LCS / edit-distance family — the alignment grid

```java
// LC 1143 LCS / CSES Longest Common Subsequence (+ reconstruction).
// dp[i][j] = LCS length of a[0..i) and b[0..j).
static int longestCommonSubsequence(String a, String b) {
    int n = a.length(), m = b.length();
    int[][] dp = new int[n + 1][m + 1];   // row/col 0 = empty prefix
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            if (a.charAt(i-1) == b.charAt(j-1))
                dp[i][j] = dp[i-1][j-1] + 1;   // match: extend the diagonal
            else
                dp[i][j] = Math.max(dp[i-1][j],     // drop a's char
                                    dp[i][j-1]);    // drop b's char
    return dp[n][m];
    // Reconstruct: walk from (n, m); equal chars -> take & go diagonal;
    // else move toward the larger neighbor. (CSES asks for the string.)
}

// LC 72 Edit Distance / CSES Edit Distance — same grid, 3 operations.
static int minDistance(String a, String b) {
    int n = a.length(), m = b.length();
    int[][] dp = new int[n + 1][m + 1];
    for (int i = 0; i <= n; i++) dp[i][0] = i;      // delete all of a
    for (int j = 0; j <= m; j++) dp[0][j] = j;      // insert all of b
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            if (a.charAt(i-1) == b.charAt(j-1)) dp[i][j] = dp[i-1][j-1];         // free match
            else dp[i][j] = 1 + Math.min(dp[i-1][j-1],                // replace
                                Math.min(dp[i-1][j],                  // delete from a
                                         dp[i][j-1]));                // insert into a
    return dp[n][m];
}
```

**One grid, many costumes:**

| Problem | Recurrence tweak |
|---|---|
| 583 Delete to Equal | answer = n + m − 2·LCS |
| 712 ASCII Delete | weighted deletes: carry char codes instead of counts |
| 1035 Uncrossed Lines | literally LCS on numbers |
| 1092 Shortest Common Supersequence | n + m − LCS; reconstruct by walking the LCS table emitting non-LCS chars |
| 718 Repeated SUBARRAY | contiguous: mismatch RESETS to 0 (dp[i][j] = a==b ? diag+1 : 0), answer = max cell |
| 1458 Max Dot Product | must pick ≥1 pair: dp = max(diag + prod, prod, drop-a, drop-b) with Integer.MIN_VALUE care |
| 1062 Longest Repeating Substring | dp[i][j] over i<j with reset-to-0 (or binary search+hash) |
| 392 Is Subsequence | two pointers (no table needed) |
| 727 Min Window Subsequence | dp[i][j] = start index of best window, or two-pointer forward/backward |
| 2573 Find String With LCP | REVERSED build: lcp[i][j] known ⇒ same letter iff lcp>0; verify with dp lcp[i][j] = lcp[i+1][j+1]+1 |
| 1888* not string-pair | (sliding window; see map) |

---

## 3. Alignment COUNTING — embeddings and interleavings

```java
// LC 115 Distinct Subsequences — count ways s's subsequences equal t.
// dp[j] = ways to build t[0..j) from the prefix of s scanned so far.
static int numDistinct(String s, String t) {
    int m = t.length();
    long[] dp = new long[m + 1];
    dp[0] = 1;                                  // empty t: one way (pick nothing)
    for (char c : s.toCharArray())
        for (int j = m; j >= 1; j--)            // BACKWARDS: each s-char used once (0/1!)
            if (t.charAt(j-1) == c)
                dp[j] += dp[j-1];               // use this occurrence, or not (implicit)
    return (int) (dp[m] % (long) 4e18);         // LC guarantees fits int; mod if asked
}
// LC 1639 Form Target From Dictionary: same, but per COLUMN character counts:
//   dp[j] += dp[j-1] * cnt[col][t[j-1]] — iterate columns outer, j backwards.
// LC 3316 Max Removals: alignment dp[i][j] = max removals matching pattern j in source i,
//   removable positions add a "delete this char" branch.
// LC 97 Interleaving String: dp[i][j] = s3[0..i+j) formed by s1[0..i)+s2[0..j)?
//   dp[i][j] = (dp[i-1][j] && s1[i-1]==s3[i+j-1]) || (dp[i][j-1] && s2[j-1]==s3[i+j-1]).
//   Guard: |s1|+|s2| != |s3| -> false immediately.
```

## 4. Regex & wildcard matching — LC 10 / 44

```java
// LC 10: '.' any single char, "x*" = zero or more of x. dp[i][j] = s[0..i) matches p[0..j).
static boolean isMatch(String s, String p) {
    int n = s.length(), m = p.length();
    boolean[][] dp = new boolean[n + 1][m + 1];
    dp[0][0] = true;
    // Empty s vs patterns like a*b*c*: star can erase its preceding char.
    for (int j = 2; j <= m; j += 1)
        if (p.charAt(j-1) == '*') dp[0][j] = dp[0][j-2];
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++) {
            if (p.charAt(j-1) == '*') {
                dp[i][j] = dp[i][j-2]                              // zero copies of p[j-2]
                    || ((p.charAt(j-2) == '.' || p.charAt(j-2) == s.charAt(i-1)) && dp[i-1][j]); // one more copy
            } else {
                dp[i][j] = (p.charAt(j-1) == '.' || p.charAt(j-1) == s.charAt(i-1)) && dp[i-1][j-1];
            }
        }
    return dp[n][m];
}
// LC 44 wildcard: '?' single, '*' ANY SEQUENCE:
//   '*' -> dp[i][j] = dp[i][j-1] /*empty*/ || dp[i-1][j] /*absorb s[i-1]*/.
//   Base row: leading '*'s match empty. Simpler than regex — no "look back 2".
```

---

## 5. The palindrome family — one table, six problems

```java
// Foundation: pal[i][j] = s[i..j] is a palindrome. Fill by LENGTH (or i descending).
// LC 5 Longest Palindromic Substring (expand-around-center is O(n^2)/O(1) and simpler;
// the table version shown because 132/1278/etc. REUSE it).
static boolean[][] buildPal(String s) {
    int n = s.length();
    boolean[][] pal = new boolean[n][n];
    for (int i = n - 1; i >= 0; i--) {          // i DESCENDING so (i+1, j-1) is ready
        pal[i][i] = true;
        for (int j = i + 1; j < n; j++)
            pal[i][j] = (s.charAt(i) == s.charAt(j)) && (j - i < 2 || pal[i+1][j-1]);
    }
    return pal;
}
// LC 647 Count Palindromic Substrings: sum the table (or expand around 2n-1 centers).

// LC 516 Longest Palindromic SUBSEQUENCE — interval DP on the same shape.
static int longestPalindromeSubseq(String s) {
    int n = s.length();
    int[][] dp = new int[n][n];   // dp[i][j] = LPS inside s[i..j]
    for (int i = n - 1; i >= 0; i--) {
        dp[i][i] = 1;
        for (int j = i + 1; j < n; j++)
            dp[i][j] = (s.charAt(i) == s.charAt(j)) ? dp[i+1][j-1] + 2        // ends pair up
                                                    : Math.max(dp[i+1][j], dp[i][j-1]);
    }
    return dp[0][n-1];
}
// LC 1312 Min Insertions to Palindrome = n - LPS(s).   (Also = n - LCS(s, reverse(s)).)
// LC 3472 LPS with <= k changes: add dimension dp[i][j][k']; pairing cost
//   min(|a-b|, 26-|a-b|) if cyclic, else 1 — read the cost model!
// LC 132 Palindrome Partitioning II: cut dp over the pal table:
//   cuts[j] = min over i<=j with pal[i][j] of (i==0 ? 0 : cuts[i-1] + 1).
// LC 131 (list all): backtracking over the pal table (not DP output).
// LC 730 Count DISTINCT palindromic subsequences: interval dp with inner-duplicate
//   handling (3 cases by whether s[i]==s[j] and inner occurrences) — hard but same frame.
// LC 2484 Count 5-length palindromic subsequences: prefix pair-counts + suffix pair-counts
//   around each middle — counting decomposition, not the table.
// LC 2002 Two Disjoint Palindromic Subseq: bitmask over <=12 chars + LPS per mask.
// LC 3503/3504 Concat Palindromes: enumerate the split; expand LPS across boundary
//   (dp over pairs (i in s, j in t) expanding inward).
```

---

## 6. Word break / dictionary partition — LC 139 / 140 / 2707

```java
// dp[i] = can s[0..i) be segmented?  O(n^2 * substr) or O(n * maxWordLen) with a set.
static boolean wordBreak(String s, List<String> wordDict) {
    Set<String> dict = new HashSet<>(wordDict);
    int n = s.length(), maxLen = 0;
    for (String w : wordDict) maxLen = Math.max(maxLen, w.length());
    boolean[] dp = new boolean[n + 1];
    dp[0] = true;                               // empty prefix segments trivially
    for (int i = 1; i <= n; i++)
        for (int j = Math.max(0, i - maxLen); j < i; j++)   // only look back word-lengths
            if (dp[j] && dict.contains(s.substring(j, i))) {
                dp[i] = true;
                break;                          // one witness suffices
            }
    return dp[n];
}
// LC 140 Word Break II (output all): memoized DFS returning sentence lists — the dp
//   bool table first PRUNES dead branches.
// LC 2707 Extra Characters: min version — dp[i] = dp[i-1] + 1 (skip char) or dp[j] if
//   s[j..i) in dict.  LC 2977's alignment cousin lives in graph framework (Dijkstra).
// CSES-style: same with counting (+ mod).
```

---

## 7. Distinct-subsequence counting — the last-occurrence subtraction

```java
// LC 940 Distinct Subsequences II — count distinct non-empty subsequences.
// dp = total distinct (incl. empty). Appending char c doubles dp, then SUBTRACT the
// count that existed before c's PREVIOUS occurrence (those got double-created).
static int distinctSubseqII(String s) {
    final long MOD = 1_000_000_007L;
    long dp = 1;                                // just the empty subsequence
    long[] lastContribution = new long[26];     // dp value when char last appeared
    for (char ch : s.toCharArray()) {
        int c = ch - 'a';
        long ndp = (dp * 2 - lastContribution[c] % MOD + MOD) % MOD;  // dedupe
        lastContribution[c] = dp;               // remember for next occurrence
        dp = ndp;
    }
    return (int) ((dp - 1 + MOD) % MOD);        // minus the empty one
}
// LC 1987 Unique GOOD Subsequences (binary, no leading zeros): track endsWith0/endsWith1
//   counts; answer = ends0-variants via "0" special case + ends1 counts. Same doubling idea.
// LC 2262 Total Appeal / 828-style: CONTRIBUTION counting — for each position, count
//   subarrays where it's the FIRST occurrence: (i - last[c]) * (n - i). Related mindset.
// LC 3351 Good Subsequences / 2501-style value chains: hash-map dp keyed by value,
//   sum-of-counts and sum-of-sums arrays evolved together.
```

---

## Recall table

| Signal | Template |
|---|---|
| longest increasing... | §1 patience (strict: lowerBound; non-strict: upperBound) |
| ...with counts or payloads | §1 O(n²) pair version |
| ...with value-window transition | §1 segment tree / BIT |
| pairs sorted then chained | §1 disguise table (sort trick) |
| two strings, similarity | §2 LCS grid |
| two strings, count embeddings | §3 backwards-j counting |
| pattern with * ? . | §4 |
| palindrome anything | §5 (substring→table/expand; subsequence→interval; cuts→cut dp) |
| segment by dictionary | §6 |
| count distinct subsequences | §7 doubling − last occurrence |
