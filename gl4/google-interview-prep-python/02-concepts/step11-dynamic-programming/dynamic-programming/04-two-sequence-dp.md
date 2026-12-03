# Dynamic Programming - Two Sequence DP (String DP)

## Pattern: Two Sequences

State: `dp[i][j]` = answer for first i elements of seq1 and first j elements of seq2

---

## Problem 1: Longest Common Subsequence (LC 1143)

**State**: dp[i][j] = LCS length of s1[0..i-1] and s2[0..j-1]
**Transition**:
- If s1[i-1] == s2[j-1]: dp[i][j] = dp[i-1][j-1] + 1
- Else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])

```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        m, n = len(text1), len(text2)
        dp = [0] * (n + 1)

        for i in range(1, m + 1):
            prev = 0
            for j in range(1, n + 1):
                temp = dp[j]
                if text1[i - 1] == text2[j - 1]:
                    dp[j] = prev + 1
                else:
                    dp[j] = max(dp[j], dp[j - 1])
                prev = temp
        return dp[n]
```

---

## Problem 2: Edit Distance (LC 72)

**State**: dp[i][j] = min operations to convert word1[0..i-1] to word2[0..j-1]
**Transition**:
- Match: dp[i][j] = dp[i-1][j-1]
- Insert: dp[i][j] = dp[i][j-1] + 1
- Delete: dp[i][j] = dp[i-1][j] + 1
- Replace: dp[i][j] = dp[i-1][j-1] + 1

```python
class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        m, n = len(word1), len(word2)
        dp = list(range(n + 1))

        for i in range(1, m + 1):
            prev = dp[0]
            dp[0] = i
            for j in range(1, n + 1):
                temp = dp[j]
                if word1[i - 1] == word2[j - 1]:
                    dp[j] = prev
                else:
                    dp[j] = 1 + min(prev, dp[j], dp[j - 1])
                prev = temp
        return dp[n]
```

---

## Problem 3: Longest Common Substring

**State**: dp[i][j] = length of longest common substring ending at s1[i-1] and s2[j-1]
**Transition**: If match: dp[i][j] = dp[i-1][j-1] + 1; Else: 0

```python
def longest_common_substring(s1: str, s2: str) -> int:
    m, n = len(s1), len(s2)
    dp = [0] * (n + 1)
    max_len = 0

    for i in range(1, m + 1):
        for j in range(n, 0, -1):  # reverse to avoid overwriting
            if s1[i - 1] == s2[j - 1]:
                dp[j] = dp[j - 1] + 1  # need prev row's dp[j-1]
                max_len = max(max_len, dp[j])
            else:
                dp[j] = 0
    return max_len
```

---

## Problem 4: Distinct Subsequences (LC 115)

**State**: dp[i][j] = number of ways s[0..i-1] contains t[0..j-1] as subsequence
**Transition**:
- Skip s[i-1]: dp[i][j] = dp[i-1][j]
- Use s[i-1] (if match): dp[i][j] += dp[i-1][j-1]

```python
class Solution:
    def numDistinct(self, s: str, t: str) -> int:
        m, n = len(s), len(t)
        dp = [0] * (n + 1)  # Python ints are unbounded (C++ used unsigned long long)
        dp[0] = 1

        for i in range(1, m + 1):
            for j in range(n, 0, -1):  # reverse to preserve previous row values
                if s[i - 1] == t[j - 1]:
                    dp[j] += dp[j - 1]
        return dp[n]
```

---

## Problem 5: Interleaving String (LC 97)

**State**: dp[i][j] = can s1[0..i-1] and s2[0..j-1] interleave to form s3[0..i+j-1]?

```python
class Solution:
    def isInterleave(self, s1: str, s2: str, s3: str) -> bool:
        m, n = len(s1), len(s2)
        if m + n != len(s3):
            return False

        dp = [False] * (n + 1)
        for i in range(m + 1):
            for j in range(n + 1):
                if i == 0 and j == 0:
                    dp[j] = True
                elif i == 0:
                    dp[j] = dp[j - 1] and s2[j - 1] == s3[j - 1]
                elif j == 0:
                    dp[j] = dp[j] and s1[i - 1] == s3[i - 1]
                else:
                    dp[j] = ((dp[j] and s1[i - 1] == s3[i + j - 1]) or
                             (dp[j - 1] and s2[j - 1] == s3[i + j - 1]))
        return dp[n]
```

---

## Problem 6: Wildcard Matching (LC 44)

**State**: dp[i][j] = does s[0..i-1] match p[0..j-1]?
**Transition**:
- p[j-1] == '?': dp[i][j] = dp[i-1][j-1]
- p[j-1] == '*': dp[i][j] = dp[i-1][j] (match one more) || dp[i][j-1] (match empty)
- Else: dp[i][j] = dp[i-1][j-1] && s[i-1] == p[j-1]

```python
class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        m, n = len(s), len(p)
        dp = [False] * (n + 1)
        dp[0] = True
        j = 1
        while j <= n and p[j - 1] == '*':
            dp[j] = True
            j += 1

        for i in range(1, m + 1):
            prev = dp[0]
            dp[0] = False
            for j in range(1, n + 1):
                temp = dp[j]
                if p[j - 1] == '*':
                    dp[j] = dp[j] or dp[j - 1]  # match one more || match empty
                elif p[j - 1] == '?' or s[i - 1] == p[j - 1]:
                    dp[j] = prev
                else:
                    dp[j] = False
                prev = temp
        return dp[n]
```

---

## Problem 7: Regular Expression Matching (LC 10)

**State**: dp[i][j] = does s[0..i-1] match p[0..j-1]?
**Key**: '*' means zero or more of the preceding character

```python
class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        m, n = len(s), len(p)
        dp = [[False] * (n + 1) for _ in range(m + 1)]
        dp[0][0] = True

        # Handle patterns like a*, a*b*, etc.
        for j in range(2, n + 1):
            if p[j - 1] == '*':
                dp[0][j] = dp[0][j - 2]

        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if p[j - 1] == '*':
                    dp[i][j] = dp[i][j - 2]  # zero occurrences
                    if p[j - 2] == '.' or p[j - 2] == s[i - 1]:
                        dp[i][j] = dp[i][j] or dp[i - 1][j]  # one more occurrence
                elif p[j - 1] == '.' or p[j - 1] == s[i - 1]:
                    dp[i][j] = dp[i - 1][j - 1]
        return dp[m][n]
```

---

## Problem 8: Shortest Common Supersequence (LC 1092)

**Approach**: Find LCS, then construct supersequence by merging both strings using LCS.

```python
class Solution:
    def shortestCommonSupersequence(self, str1: str, str2: str) -> str:
        m, n = len(str1), len(str2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]

        for i in range(1, m + 1):
            for j in range(1, n + 1):
                dp[i][j] = (dp[i - 1][j - 1] + 1 if str1[i - 1] == str2[j - 1]
                            else max(dp[i - 1][j], dp[i][j - 1]))

        # Reconstruct
        result = []
        i, j = m, n
        while i > 0 and j > 0:
            if str1[i - 1] == str2[j - 1]:
                result.append(str1[i - 1])
                i -= 1
                j -= 1
            elif dp[i - 1][j] > dp[i][j - 1]:
                result.append(str1[i - 1])
                i -= 1
            else:
                result.append(str2[j - 1])
                j -= 1
        while i > 0:
            i -= 1
            result.append(str1[i])
        while j > 0:
            j -= 1
            result.append(str2[j])

        result.reverse()
        return "".join(result)
```

---

## Problem 9: Minimum ASCII Delete Sum (LC 712)

**State**: dp[i][j] = min ASCII sum of deleted chars to make s1[0..i-1] and s2[0..j-1] equal

```python
class Solution:
    def minimumDeleteSum(self, s1: str, s2: str) -> int:
        m, n = len(s1), len(s2)
        dp = [0] * (n + 1)
        for j in range(1, n + 1):
            dp[j] = dp[j - 1] + ord(s2[j - 1])

        for i in range(1, m + 1):
            prev = dp[0]
            dp[0] += ord(s1[i - 1])
            for j in range(1, n + 1):
                temp = dp[j]
                if s1[i - 1] == s2[j - 1]:
                    dp[j] = prev
                else:
                    dp[j] = min(dp[j] + ord(s1[i - 1]), dp[j - 1] + ord(s2[j - 1]))
                prev = temp
        return dp[n]
```

---

## Problem 10: Delete Operation for Two Strings (LC 583)

**Insight**: Answer = m + n - 2 * LCS(s1, s2)

```python
class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        m, n = len(word1), len(word2)
        dp = [0] * (n + 1)

        for i in range(1, m + 1):
            prev = 0
            for j in range(1, n + 1):
                temp = dp[j]
                if word1[i - 1] == word2[j - 1]:
                    dp[j] = prev + 1
                else:
                    dp[j] = max(dp[j], dp[j - 1])
                prev = temp
        return m + n - 2 * dp[n]
```

---

## Two-Sequence DP Summary

| Problem | State Meaning | Key Transition |
|---------|--------------|----------------|
| LCS | Length of LCS | Match: diagonal+1; No match: max(up, left) |
| Edit Distance | Min operations | Match: diagonal; Else: 1+min(diag, up, left) |
| Distinct Subseq | Count of subsequences | Skip or use (if match) |
| Interleaving | Feasibility | Take from s1 or s2 |
| Regex/Wildcard | Pattern matching | Special char handling |
| SCS | Reconstruction | LCS + merge |
