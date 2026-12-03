# String Algorithms - Fundamentals

## String Operations in Python

### Basic Operations and Their Complexities

```python
# Construction
s = "hello"                   # O(n)
s = "a" * 5                   # "aaaaa" - O(n)
s = other[pos:pos + length]   # substring (slice) - O(len)

# Access
s[i]                          # O(1); raises IndexError if out of range (negative i counts from the end)
s[0]; s[-1]                   # O(1) first / last character

# Modification (str is IMMUTABLE: every "modification" builds a new string)
s += "world"                  # O(n) - copies (CPython may optimize in place; don't rely on it)
s = s + "x"                   # O(n) - there is no push_back; build with a list + "".join for O(1) amortized appends
s = s[:pos] + "str" + s[pos:]         # insert - O(n)
s = s[:pos] + s[pos + length:]        # erase - O(n)
s = s[:pos] + "new" + s[pos + length:]  # replace - O(n); or s.replace(old, new)

# Search
s.find("pattern")             # O(n*m) worst case; returns -1 if absent (s.index raises ValueError)
s.rfind("pattern")            # O(n*m) reverse search
min((i for i, c in enumerate(s) if c in "chars"), default=-1)   # find_first_of - O(n*m)
s[pos:pos + length]           # O(len) - creates new string

# Comparison
s == other                    # O(min(n,m))
s < other                     # Lexicographic, O(min(n,m))

# Size
len(s)                        # O(1)
not s                         # empty check, O(1)
```

### Important: String Immutability Misconception

In Python, strings are IMMUTABLE (unlike C++). This matters for in-place algorithms:

```python
# In-place reversal - Python strings are immutable, so convert to a list: O(n) time, O(n) space
def reverse_in_place(s: str) -> str:
    chars = list(s)
    l, r = 0, len(chars) - 1
    while l < r:
        chars[l], chars[r] = chars[r], chars[l]
        l += 1
        r -= 1
    return "".join(chars)                 # (idiomatic one-liner: s[::-1])
```

---

## String Comparison

### Lexicographic Comparison

```python
# Built-in: uses lexicographic order
"abc" < "abd"    # True (first diff: 'c' < 'd')
"abc" < "abcd"   # True (prefix is smaller)
"" < "a"         # True (empty string is smallest)

# Custom comparison for sorting
# Example: sort by length, then lexicographically
words.sort(key=lambda a: (len(a), a))
```

### String Hashing for O(1) Comparison

```python
# After O(n) preprocessing, compare any two substrings in O(1)
class StringHasher:
    MOD = 10**9 + 7
    BASE = 31

    def __init__(self, s: str):
        n = len(s)
        self.h = [0] * (n + 1)
        self.pw = [1] * (n + 1)
        for i in range(n):
            self.h[i + 1] = (self.h[i] * self.BASE + (ord(s[i]) - ord('a') + 1)) % self.MOD
            self.pw[i + 1] = self.pw[i] * self.BASE % self.MOD

    # Get hash of s[l..r] (inclusive)
    def get_hash(self, l: int, r: int) -> int:
        # Python's % is non-negative, so no "+ MOD*MOD" fix-up is needed (and ints don't overflow)
        return (self.h[r + 1] - self.h[l] * self.pw[r - l + 1]) % self.MOD
```

---

## Palindrome Checking

### Basic Palindrome Check

```python
def is_palindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        if s[l] != s[r]:
            return False
        l += 1
        r -= 1
    return True                           # (idiomatic one-liner: s == s[::-1])
```

### Expand Around Center (for finding palindromic substrings)

```python
# Returns length of longest palindrome centered at index i (odd length)
# or between i and i+1 (even length)
def expand_around_center(s: str, left: int, right: int) -> int:
    while left >= 0 and right < len(s) and s[left] == s[right]:
        left -= 1
        right += 1
    return right - left - 1  # length of palindrome

# Find longest palindromic substring
def longest_palindrome(s: str) -> str:
    n, start, max_len = len(s), 0, 1
    for i in range(n):
        len1 = expand_around_center(s, i, i)        # odd length
        len2 = expand_around_center(s, i, i + 1)    # even length
        length = max(len1, len2)
        if length > max_len:
            max_len = length
            start = i - (length - 1) // 2
    return s[start:start + max_len]
```

### Manacher's Algorithm (O(n) all palindromic substrings)

```python
# Finds longest palindrome centered at each position in O(n)
def manacher(s: str) -> list[int]:
    # Transform: "abc" -> "^#a#b#c#$"
    t = "^#" + "".join(c + "#" for c in s) + "$"

    n = len(t)
    p = [0] * n
    center = right = 0

    for i in range(1, n - 1):
        mirror = 2 * center - i
        if i < right:
            p[i] = min(right - i, p[mirror])

        while t[i + p[i] + 1] == t[i - p[i] - 1]:
            p[i] += 1

        if i + p[i] > right:
            center = i
            right = i + p[i]
    return p  # p[i] = radius of palindrome centered at t[i]
```

---

## String Hashing (Rabin-Karp Polynomial Hashing)

### Theory

Hash a string `s[0..n-1]` as a polynomial:
```
hash(s) = s[0] * B^(n-1) + s[1] * B^(n-2) + ... + s[n-1] * B^0  (mod M)
```

Key properties:
- **Rolling hash**: Can compute hash of `s[i+1..i+m]` from `s[i..i+m-1]` in O(1)
- **Collision probability**: ~1/M per comparison (use double hashing for safety)

### Rabin-Karp Template

```python
class RabinKarp:
    MOD1 = 10**9 + 7
    MOD2 = 10**9 + 9
    BASE1 = 31
    BASE2 = 37

    # Find all occurrences of pattern in text
    def search(self, text: str, pattern: str) -> list[int]:
        n, m = len(text), len(pattern)
        if m > n:
            return []

        result: list[int] = []

        # Compute hash of pattern and first window
        pat_hash1 = pat_hash2 = 0
        txt_hash1 = txt_hash2 = 0
        pow1 = pow2 = 1

        for _ in range(m - 1):
            pow1 = pow1 * self.BASE1 % self.MOD1
            pow2 = pow2 * self.BASE2 % self.MOD2

        for i in range(m):
            pat_hash1 = (pat_hash1 * self.BASE1 + ord(pattern[i])) % self.MOD1
            pat_hash2 = (pat_hash2 * self.BASE2 + ord(pattern[i])) % self.MOD2
            txt_hash1 = (txt_hash1 * self.BASE1 + ord(text[i])) % self.MOD1
            txt_hash2 = (txt_hash2 * self.BASE2 + ord(text[i])) % self.MOD2

        for i in range(n - m + 1):
            if pat_hash1 == txt_hash1 and pat_hash2 == txt_hash2:
                # Double hash match - verify (optional for double hash)
                if text[i:i + m] == pattern:
                    result.append(i)
            if i < n - m:
                txt_hash1 = (txt_hash1 * self.BASE1 - ord(text[i]) * pow1 % self.MOD1 * self.BASE1 % self.MOD1
                             + ord(text[i + m]) + self.MOD1 * 2) % self.MOD1
                txt_hash2 = (txt_hash2 * self.BASE2 - ord(text[i]) * pow2 % self.MOD2 * self.BASE2 % self.MOD2
                             + ord(text[i + m]) + self.MOD2 * 2) % self.MOD2
        return result
```

### When to Use Rabin-Karp
- Multiple pattern search (hash each pattern)
- Finding duplicate substrings (binary search + rolling hash)
- Comparing many substrings quickly
- When you need average-case O(n) and can tolerate rare O(nm) worst case

---

## KMP (Knuth-Morris-Pratt) Algorithm

### Theory

KMP precomputes a "failure function" (also called prefix function or partial match table) that tells us: for each position in the pattern, what is the longest proper prefix that is also a suffix?

This allows us to skip characters we've already matched when a mismatch occurs.

### KMP Template

```python
class KMP:
    # Compute failure function (longest prefix-suffix array)
    # lps[i] = length of longest proper prefix of pattern[0..i] that is also a suffix
    @staticmethod
    def compute_lps(pattern: str) -> list[int]:
        m = len(pattern)
        lps = [0] * m
        length, i = 0, 1

        while i < m:
            if pattern[i] == pattern[length]:
                length += 1
                lps[i] = length
                i += 1
            else:
                if length != 0:
                    length = lps[length - 1]  # Key insight: don't increment i
                else:
                    lps[i] = 0
                    i += 1
        return lps

    # Find all occurrences of pattern in text
    @staticmethod
    def search(text: str, pattern: str) -> list[int]:
        n, m = len(text), len(pattern)
        lps = KMP.compute_lps(pattern)
        result: list[int] = []

        i = j = 0  # i for text, j for pattern
        while i < n:
            if text[i] == pattern[j]:
                i += 1
                j += 1
            if j == m:
                result.append(i - m)
                j = lps[j - 1]
            elif i < n and text[i] != pattern[j]:
                if j != 0:
                    j = lps[j - 1]
                else:
                    i += 1
        return result
```

### When to Use KMP
- Guaranteed O(n+m) time (no worst case degradation)
- Single pattern search
- When you need the failure function itself (e.g., shortest palindrome prefix)
- Finding periods/repetitions in strings

---

## Z-Algorithm

### Theory

Z[i] = length of the longest substring starting at position i that is also a prefix of the string.

### Z-Algorithm Template

```python
class ZAlgorithm:
    # Compute Z-array for string s
    @staticmethod
    def compute_z(s: str) -> list[int]:
        n = len(s)
        z = [0] * n
        z[0] = n
        l = r = 0

        for i in range(1, n):
            if i < r:
                z[i] = min(r - i, z[i - l])
            while i + z[i] < n and s[z[i]] == s[i + z[i]]:
                z[i] += 1
            if i + z[i] > r:
                l = i
                r = i + z[i]
        return z

    # Pattern matching using Z-algorithm
    # Concatenate: pattern + "$" + text, then find Z[i] == m
    @staticmethod
    def search(text: str, pattern: str) -> list[int]:
        concat = pattern + "$" + text
        z = ZAlgorithm.compute_z(concat)
        m = len(pattern)
        result: list[int] = []

        for i in range(m + 1, len(concat)):
            if z[i] == m:
                result.append(i - m - 1)
        return result
```

### When to Use Z-Algorithm
- Simpler to implement than KMP for many problems
- Finding all occurrences of a pattern
- Computing the period of a string
- String matching with wildcards (with modifications)

---

## Algorithm Comparison: When to Use Which

| Scenario | Best Choice | Why |
|----------|-------------|-----|
| Single pattern, guaranteed O(n+m) | KMP | Deterministic linear time |
| Multiple patterns in one text | Rabin-Karp | Hash each pattern, single pass |
| Finding duplicate substrings | Rabin-Karp + Binary Search | Rolling hash enables O(1) comparison |
| Need prefix-suffix relationships | KMP (failure function) | LPS array captures this directly |
| Simple implementation needed | Z-Algorithm | Easier to code correctly than KMP |
| Substring equality queries | Polynomial Hashing | O(1) per query after O(n) preprocess |
| Multiple patterns, different lengths | Aho-Corasick | Builds automaton for all patterns |
| Longest common substring | Suffix Array + LCP | O(n log n) construction |

---

## Key Complexity Summary

| Algorithm | Preprocessing | Search | Space |
|-----------|--------------|--------|-------|
| Brute Force | O(1) | O(nm) | O(1) |
| KMP | O(m) | O(n) | O(m) |
| Rabin-Karp | O(m) | O(n) avg | O(1) |
| Z-Algorithm | O(n+m) | O(n+m) | O(n+m) |
| Aho-Corasick | O(sum of patterns) | O(n + matches) | O(sum) |
| Suffix Array | O(n log n) | O(m log n) per query | O(n) |
