# Pattern Matching Problems

## Problem 1: Find and Replace Pattern - LC 890

**Difficulty**: Medium  
**Key Concepts**: Bijection mapping, isomorphism

### Problem
Given a list of words and a pattern, find all words that match the pattern. A word matches if there exists a bijection between pattern characters and word characters.

### Approach
For each word, verify that the mapping from pattern to word AND from word to pattern are both consistent (bijection).

### Solution

```python
class Solution:
    def findAndReplacePattern(self, words: list[str], pattern: str) -> list[str]:
        return [word for word in words if self._matches(word, pattern)]

    def _matches(self, word: str, pattern: str) -> bool:
        if len(word) != len(pattern):
            return False

        w2p: dict[str, str] = {}
        p2w: dict[str, str] = {}  # bidirectional mapping

        for w, p in zip(word, pattern):
            if w in w2p and w2p[w] != p:
                return False
            if p in p2w and p2w[p] != w:
                return False

            w2p[w] = p
            p2w[p] = w
        return True
```

### Alternative: Normalize to canonical form

```python
class Solution:
    def findAndReplacePattern(self, words: list[str], pattern: str) -> list[str]:
        p_norm = self._normalize(pattern)
        return [word for word in words if self._normalize(word) == p_norm]

    def _normalize(self, s: str) -> str:
        mapping: dict[str, int] = {}
        result = []
        for c in s:
            if c not in mapping:
                mapping[c] = len(mapping)      # next id
            result.append(str(mapping[c]) + ",")
        return "".join(result)
```

### Complexity
- Time: O(n * k) where n = number of words, k = word length
- Space: O(k) for the mappings

### Key Interview Points
- Must check BOTH directions of mapping (bijection, not just injection)
- Normalizing to canonical form is a clean alternative
- Similar to "Isomorphic Strings" (LC 205)

---

## Problem 2: Find And Replace in String - LC 833

**Difficulty**: Medium  
**Key Concepts**: String replacement, offset management

### Problem
Given string `s` and parallel arrays `indices`, `sources`, `targets`: for each i, if `sources[i]` occurs in `s` starting at `indices[i]`, replace it with `targets[i]`. All replacements happen simultaneously.

### Approach
Process replacements from right to left (so indices don't shift), or build result left to right tracking which positions are replaced.

### Solution

```python
class Solution:
    def findReplaceString(self, s: str, indices: list[int],
                          sources: list[str], targets: list[str]) -> str:
        n = len(s)
        # Map each index to its replacement info
        # replace_at[i] = source_idx if position i has a valid replacement
        replace_at = [-1] * n

        for i, idx in enumerate(indices):
            # Check if source matches at this position
            if s[idx:idx + len(sources[i])] == sources[i]:
                replace_at[idx] = i

        result = []
        i = 0
        while i < n:
            if replace_at[i] >= 0:
                result.append(targets[replace_at[i]])
                i += len(sources[replace_at[i]])
            else:
                result.append(s[i])
                i += 1
        return "".join(result)
```

### Complexity
- Time: O(n + sum of source lengths)
- Space: O(n)

### Key Interview Points
- The key insight is "simultaneous" replacement - positions don't shift
- Process left to right with a lookup table for valid replacements
- Alternative: sort by index descending and replace from right to left

---

## Problem 3: Number of Matching Subsequences - LC 792

**Difficulty**: Medium  
**Key Concepts**: Subsequence matching, binary search, bucketing

### Problem
Given string `s` and array `words`, count how many words are subsequences of `s`.

### Approach
Instead of checking each word independently (O(|s| * |words|)), bucket words by their current needed character. Then scan `s` once, advancing all words that match each character.

### Solution (Bucketing approach)

```python
class Solution:
    def numMatchingSubseq(self, s: str, words: list[str]) -> int:
        # Bucket: for each character, store the words waiting for that char
        buckets: list[list[tuple[int, int]]] = [[] for _ in range(26)]  # buckets[c] = [(word_idx, pos_in_word)]

        for i, w in enumerate(words):
            buckets[ord(w[0]) - ord('a')].append((i, 0))

        count = 0
        for c in s:
            idx = ord(c) - ord('a')
            waiting = buckets[idx]
            buckets[idx] = []  # important: replace with a fresh list before re-adding

            for word_idx, pos in waiting:
                pos += 1
                if pos == len(words[word_idx]):
                    count += 1
                else:
                    buckets[ord(words[word_idx][pos]) - ord('a')].append((word_idx, pos))
        return count
```

### Alternative: Binary Search approach

```python
from bisect import bisect_right

class Solution:
    def numMatchingSubseq(self, s: str, words: list[str]) -> int:
        # Precompute: for each character, store sorted list of indices in s
        char_positions: list[list[int]] = [[] for _ in range(26)]
        for i, ch in enumerate(s):
            char_positions[ord(ch) - ord('a')].append(i)

        return sum(1 for word in words if self._is_subsequence(word, char_positions))

    def _is_subsequence(self, word: str, char_pos: list[list[int]]) -> bool:
        prev = -1  # last matched position in s
        for c in word:
            positions = char_pos[ord(c) - ord('a')]
            # Find first position > prev using binary search
            k = bisect_right(positions, prev)
            if k == len(positions):
                return False
            prev = positions[k]
        return True
```

### Complexity
- Bucketing: O(|s| + sum of |words[i]|)
- Binary Search: O(sum of |words[i]| * log|s|)

### Key Interview Points
- Bucketing is optimal when |s| is the bottleneck
- Binary search is simpler to implement and reason about
- The bucketing approach processes ALL words in a single pass through s
- Edge case: empty string in words (always a subsequence)

---

## Problem 4: Longest Duplicate Substring - LC 1044

**Difficulty**: Hard  
**Key Concepts**: Binary search + Rabin-Karp rolling hash

### Problem
Find the longest substring that occurs at least twice in the string.

### Approach
Binary search on the length of the duplicate substring. For each candidate length, use Rabin-Karp rolling hash to check if any substring of that length appears twice.

### Solution

```python
class Solution:
    def longestDupSubstring(self, s: str) -> str:
        n = len(s)
        lo, hi = 1, n - 1
        result = ""

        while lo <= hi:
            mid = lo + (hi - lo) // 2
            dup = self._find_duplicate(s, mid)
            if dup:
                result = dup
                lo = mid + 1
            else:
                hi = mid - 1
        return result

    # Check if there's a duplicate substring of given length
    def _find_duplicate(self, s: str, length: int) -> str:
        MOD = (1 << 61) - 1  # Mersenne prime for fewer collisions
        BASE = 131

        # Compute BASE^length mod MOD
        power = 1
        for _ in range(length):
            power = self._mulmod(power, BASE, MOD)

        # Compute hash of first window
        h = 0
        for i in range(length):
            h = (self._mulmod(h, BASE, MOD) + ord(s[i])) % MOD

        seen: dict[int, list[int]] = {h: [0]}  # hash -> starting indices

        # Slide window
        for i in range(1, len(s) - length + 1):
            h = (self._mulmod(h, BASE, MOD) - self._mulmod(ord(s[i - 1]), power, MOD)
                 + ord(s[i + length - 1]) + MOD * 2) % MOD

            if h in seen:
                # Verify to handle collisions
                candidate = s[i:i + length]
                for prev_idx in seen[h]:
                    if s[prev_idx:prev_idx + length] == candidate:
                        return candidate
            seen.setdefault(h, []).append(i)
        return ""

    # Modular multiplication (Python ints are arbitrary precision, so no __int128 needed)
    def _mulmod(self, a: int, b: int, mod: int) -> int:
        return a * b % mod
```

### Complexity
- Time: O(n log n) average (binary search * O(n) hash computation)
- Space: O(n)

### Key Interview Points
- Binary search works because: if a duplicate of length k exists, duplicates of length k-1 also exist
- Use Mersenne prime (2^61 - 1) for better hash distribution
- Must verify on collision to avoid false positives
- Alternative: suffix array + LCP array gives O(n log n) deterministic

---

## Problem 5: Shortest Palindrome - LC 214

**Difficulty**: Hard  
**Key Concepts**: KMP failure function, palindrome prefix

### Problem
Find the shortest palindrome by adding characters only to the front of the string.

### Approach
Find the longest palindromic prefix of s. Then prepend the reverse of the remaining suffix.

**Key insight**: Construct `s + "#" + reverse(s)` and compute KMP failure function. The last value gives the length of the longest prefix of s that is also a suffix of reverse(s) -- which means it's a palindromic prefix.

### Solution

```python
class Solution:
    def shortestPalindrome(self, s: str) -> str:
        if not s:
            return s

        rev = s[::-1]

        # Concatenate with separator to avoid overlap
        concat = s + "#" + rev

        # Compute KMP failure function
        n = len(concat)
        lps = [0] * n
        length, i = 0, 1

        while i < n:
            if concat[i] == concat[length]:
                length += 1
                lps[i] = length
                i += 1
            else:
                if length != 0:
                    length = lps[length - 1]
                else:
                    lps[i] = 0
                    i += 1

        # lps[-1] = length of longest palindromic prefix
        palindrome_len = lps[-1]

        # Prepend reverse of suffix after the palindromic prefix
        prefix = rev[:len(s) - palindrome_len]
        return prefix + s
```

### Complexity
- Time: O(n)
- Space: O(n)

### Key Interview Points
- The "#" separator prevents the LPS from exceeding |s|
- This is a classic application of KMP failure function beyond pattern matching
- Alternative: Use Rabin-Karp to find longest palindromic prefix
- The problem reduces to: find longest prefix of s that is a palindrome

---

## Problem 6: Regular Expression Matching - LC 10

**Difficulty**: Hard  
**Key Concepts**: Dynamic programming, recursion with memoization

### Problem
Implement regex matching with '.' (matches any single character) and '*' (matches zero or more of the preceding element).

### Approach
DP where `dp[i][j]` = whether `s[0..i-1]` matches `p[0..j-1]`.

### Solution (Bottom-up DP)

```python
class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        m, n = len(s), len(p)
        # dp[i][j] = does s[0..i-1] match p[0..j-1]?
        dp = [[False] * (n + 1) for _ in range(m + 1)]
        dp[0][0] = True

        # Fill first row: empty string can match patterns like "a*b*c*"
        for j in range(1, n + 1):
            if p[j - 1] == '*':
                dp[0][j] = dp[0][j - 2]  # * matches zero occurrences

        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if p[j - 1] == '*':
                    # Case 1: * matches zero of preceding element
                    dp[i][j] = dp[i][j - 2]

                    # Case 2: * matches one or more - check if preceding matches s[i-1]
                    if p[j - 2] == '.' or p[j - 2] == s[i - 1]:
                        dp[i][j] = dp[i][j] or dp[i - 1][j]
                elif p[j - 1] == '.' or p[j - 1] == s[i - 1]:
                    dp[i][j] = dp[i - 1][j - 1]
        return dp[m][n]
```

### Solution (Top-down with memoization - often cleaner in interviews)

```python
from functools import cache

class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        @cache
        def dp(i: int, j: int) -> bool:
            if j == len(p):
                return i == len(s)

            first_match = i < len(s) and (p[j] == '.' or p[j] == s[i])

            if j + 1 < len(p) and p[j + 1] == '*':
                # Star: either skip (zero match) or consume one char and stay
                return (dp(i, j + 2) or                    # zero matches
                        (first_match and dp(i + 1, j)))    # one+ matches
            return first_match and dp(i + 1, j + 1)

        return dp(0, 0)
```

### Complexity
- Time: O(m * n)
- Space: O(m * n)

### Key Interview Points
- The '*' always refers to the PRECEDING element (never standalone)
- Two choices for '*': match zero (skip pattern[j-2..j-1]) or match one more (if current char matches)
- Top-down is often easier to get right in an interview
- Compare with Wildcard Matching (LC 44): '*' matches any sequence (simpler, greedy possible)

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| Find and Replace Pattern | Bijection / normalization | O(nk) | O(k) |
| Find And Replace in String | Position-based replacement | O(n) | O(n) |
| Matching Subsequences | Bucketing / binary search | O(n + sum) | O(n) |
| Longest Duplicate Substring | Binary search + Rabin-Karp | O(n log n) | O(n) |
| Shortest Palindrome | KMP failure function | O(n) | O(n) |
| Regular Expression Matching | DP (2D table) | O(mn) | O(mn) |
