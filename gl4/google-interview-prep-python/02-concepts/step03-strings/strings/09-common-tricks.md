# Common Tricks and Templates

## Trick 1: Frequency Array for Anagram Problems

### The Pattern
Instead of sorting strings (O(k log k)), use a frequency array as a hash key (O(k)).

### Template: Group Anagrams

```python
from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups: dict[str, list[str]] = defaultdict(list)

    for s in strs:
        groups[get_freq_key(s)].append(s)

    return list(groups.values())

# O(k) key generation instead of O(k log k) sorting
def get_freq_key(s: str) -> str:
    freq = [0] * 26
    for c in s:
        freq[ord(c) - ord('a')] += 1

    key = []
    for i in range(26):
        if freq[i] > 0:
            key.append(chr(ord('a') + i))
            key.append(str(freq[i]))
    return "".join(key)
```

### Sliding Window Anagram Detection

```python
# Find all anagram start indices of p in s (LC 438)
def find_anagrams(s: str, p: str) -> list[int]:
    if len(s) < len(p):
        return []

    result: list[int] = []
    freq = [0] * 26
    m = len(p)

    # Initialize: count pattern chars as "needed"
    for c in p:
        freq[ord(c) - ord('a')] += 1

    needed = m  # total characters still needed

    for i in range(len(s)):
        # Add character to window
        idx = ord(s[i]) - ord('a')
        if freq[idx] > 0:
            needed -= 1
        freq[idx] -= 1

        # Remove character from window (window too large)
        if i >= m:
            idx = ord(s[i - m]) - ord('a')
            if freq[idx] >= 0:
                needed += 1
            freq[idx] += 1

        # Check if window is a complete anagram
        if needed == 0:
            result.append(i - m + 1)
    return result
```

### Key Insight
The `needed` counter avoids checking all 26 frequencies each time. Only increment/decrement when crossing the zero boundary.

---

## Trick 2: KMP Template (Production-Ready)

### Minimal KMP for Interviews

```python
# Returns all starting positions where pattern occurs in text
def kmp_search(text: str, pattern: str) -> list[int]:
    n, m = len(text), len(pattern)
    if m == 0:
        return []

    # Build failure function
    lps = [0] * m
    i, length = 1, 0
    while i < m:
        if pattern[i] == pattern[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length:
            length = lps[length - 1]
        else:
            i += 1

    # Search
    matches: list[int] = []
    i = j = 0
    while i < n:
        if text[i] == pattern[j]:
            i += 1
            j += 1
            if j == m:
                matches.append(i - m)
                j = lps[j - 1]
        elif j:
            j = lps[j - 1]
        else:
            i += 1
    return matches
```

### KMP Applications Beyond Pattern Matching

```python
# Application 1: Find shortest period of a string
# Period = smallest repeating unit. E.g., "abcabc" has period "abc"
def shortest_period(s: str) -> int:
    n = len(s)
    lps = compute_lps(s)  # standard KMP failure function
    period = n - lps[n - 1]
    # Verify it divides n evenly
    if n % period == 0:
        return period
    return n  # no repeating period

# Application 2: Count occurrences of pattern as prefix-suffix
# lps chain: lps[n-1] -> lps[lps[n-1]-1] -> ... -> 0
# Each value in the chain is a valid prefix-suffix length
def all_prefix_suffix_lengths(s: str) -> list[int]:
    lps = compute_lps(s)
    lengths: list[int] = []
    length = lps[-1]
    while length > 0:
        lengths.append(length)
        length = lps[length - 1]
    return lengths  # sorted descending
```

---

## Trick 3: Rabin-Karp Template (Production-Ready)

### Double-Hash Version (Collision-Safe)

```python
class RollingHash:
    MOD1, BASE1 = 10**9 + 7, 31
    MOD2, BASE2 = 10**9 + 9, 37

    def __init__(self, s: str):
        n = len(s)
        self.h1 = [0] * (n + 1)
        self.h2 = [0] * (n + 1)
        self.pw1 = [1] * (n + 1)
        self.pw2 = [1] * (n + 1)

        for i in range(n):
            self.h1[i + 1] = (self.h1[i] * self.BASE1 + ord(s[i])) % self.MOD1
            self.h2[i + 1] = (self.h2[i] * self.BASE2 + ord(s[i])) % self.MOD2
            self.pw1[i + 1] = self.pw1[i] * self.BASE1 % self.MOD1
            self.pw2[i + 1] = self.pw2[i] * self.BASE2 % self.MOD2

    # Get hash of s[l..r] (inclusive) in O(1)
    def get_hash(self, l: int, r: int) -> tuple[int, int]:
        hash1 = (self.h1[r + 1] - self.h1[l] * self.pw1[r - l + 1] % self.MOD1 + self.MOD1 * 2) % self.MOD1
        hash2 = (self.h2[r + 1] - self.h2[l] * self.pw2[r - l + 1] % self.MOD2 + self.MOD2 * 2) % self.MOD2
        return (hash1, hash2)

    # Compare substrings in O(1)
    def equal(self, l1: int, r1: int, l2: int, r2: int) -> bool:
        return self.get_hash(l1, r1) == self.get_hash(l2, r2)
```

### Usage Examples

```python
# Example 1: Find longest common substring of two strings
def longest_common_substring(a: str, b: str) -> int:
    ha, hb = RollingHash(a), RollingHash(b)

    lo, hi, result = 0, min(len(a), len(b)), 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if has_common_substring(a, b, ha, hb, mid):
            result = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return result

def has_common_substring(a: str, b: str, ha: RollingHash, hb: RollingHash, length: int) -> bool:
    if length == 0:
        return True
    hashes_a: set[tuple[int, int]] = set()   # (a sorted set isn't needed: a hash set suffices)
    for i in range(len(a) - length + 1):
        hashes_a.add(ha.get_hash(i, i + length - 1))
    for i in range(len(b) - length + 1):
        if hb.get_hash(i, i + length - 1) in hashes_a:
            return True
    return False
```

---

## Trick 4: String Comparison Tricks

### Custom Comparators for Sorting

```python
# Trick: Compare a+b vs b+a for optimal concatenation order
# Used in: Largest Number (LC 179)
from functools import cmp_to_key
strs.sort(key=cmp_to_key(lambda a, b: -1 if a + b > b + a else (1 if a + b < b + a else 0)))

# Trick: Sort strings by multiple criteria
# shorter first, then lexicographic
strs.sort(key=lambda a: (len(a), a))
```

### Lexicographic Tricks

```python
# Find lexicographically smallest rotation of a string
# Booth's Algorithm - O(n)
def least_rotation(s: str) -> int:
    n = len(s)
    ss = s + s
    f = [-1] * (2 * n)
    k = 0

    for j in range(1, 2 * n):
        i = f[j - 1 - k]
        while i != -1 and ss[j] != ss[k + i + 1]:
            if ss[j] < ss[k + i + 1]:
                k = j - i - 1
            i = f[i]
        if i == -1 and ss[j] != ss[k + i + 1]:
            if ss[j] < ss[k + i + 1]:
                k = j
            f[j - k] = -1
        else:
            f[j - k] = i + 1
    return k  # starting index of smallest rotation

# Simpler approach for interviews (O(n^2) worst case, fine for small n)
def smallest_rotation(s: str) -> str:
    doubled = s + s
    n = len(s)
    best = 0
    for i in range(1, n):
        if doubled[i:i + n] < doubled[best:best + n]:
            best = i
    return s[best:] + s[:best]
```

### Suffix Comparison

```python
# Compare two suffixes efficiently using string hashing
# Find longest common prefix (LCP) of two suffixes using binary search + hash
def lcp(rh: RollingHash, i: int, j: int, n: int) -> int:
    lo, hi = 0, min(n - i, n - j)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if rh.get_hash(i, i + mid - 1) == rh.get_hash(j, j + mid - 1):
            lo = mid
        else:
            hi = mid - 1
    return lo
```

---

## Trick 5: Handling Unicode and Special Characters

### ASCII Frequency Array

```python
# For problems with only lowercase letters
freq = [0] * 26     # index: ord(c) - ord('a')

# For problems with any printable ASCII
freq = [0] * 128    # direct indexing with ord(c)

# For problems with any byte
freq = [0] * 256    # direct indexing
# (or just use collections.Counter / defaultdict(int) for arbitrary Unicode)
```

### String to Integer Safely

```python
# Handle potential overflow when building numbers from strings
# Python ints never overflow; the clamp below only mirrors the C++ 64-bit behavior.
LLONG_MAX, LLONG_MIN = 2**63 - 1, -2**63

def safe_parse_int(s: str, start: int, end: int) -> int:
    num = 0
    sign = 1
    i = start

    if i < end and s[i] in '+-':
        sign = -1 if s[i] == '-' else 1
        i += 1

    while i < end and s[i].isdigit():
        # Check overflow BEFORE multiplication
        if num > (LLONG_MAX - (ord(s[i]) - ord('0'))) // 10:
            return LLONG_MAX if sign == 1 else LLONG_MIN
        num = num * 10 + (ord(s[i]) - ord('0'))
        i += 1
    return num * sign
```

### UTF-8 Awareness

```python
# In competitive programming / interviews, strings are usually ASCII
# But know these basics:

# Check if string is valid UTF-8 (LC 393)
def valid_utf8(data: list[int]) -> bool:
    remaining = 0  # bytes remaining in current character

    for byte in data:
        if remaining == 0:
            if (byte >> 7) == 0:
                remaining = 0        # 1-byte char: 0xxxxxxx
            elif (byte >> 5) == 0b110:
                remaining = 1        # 2-byte: 110xxxxx
            elif (byte >> 4) == 0b1110:
                remaining = 2        # 3-byte: 1110xxxx
            elif (byte >> 3) == 0b11110:
                remaining = 3        # 4-byte: 11110xxx
            else:
                return False
        else:
            if (byte >> 6) != 0b10:
                return False         # continuation: 10xxxxxx
            remaining -= 1
    return remaining == 0
```

---

## Trick 6: Monotone Stack for Lexicographic Problems

### Remove K Digits to Get Smallest Number (LC 402)

```python
def remove_k_digits(num: str, k: int) -> str:
    result: list[str] = []  # acts as a stack

    for c in num:
        # Remove larger digits from stack when we have removals left
        while result and k > 0 and result[-1] > c:
            result.pop()
            k -= 1
        result.append(c)

    # Remove remaining from the end
    while k > 0:
        result.pop()
        k -= 1

    # Remove leading zeros
    ans = "".join(result).lstrip('0')
    return ans or "0"
```

### Pattern: Building Lexicographically Smallest/Largest String

```python
# Generic template: build smallest string by removing characters
def build_smallest(s: str, constraints) -> str:
    stack: list[str] = []
    removals = 0  # allowed removals (derived from constraints)

    for ch in s:
        while stack and removals > 0 and stack[-1] > ch:
            stack.pop()
            removals -= 1
        stack.append(ch)
    # Handle remaining removals
    while removals > 0:
        stack.pop()
        removals -= 1
    return "".join(stack)
```

---

## Trick 7: Bit Manipulation for String Problems

### Character Set as Bitmask

```python
# Represent lowercase character presence as a 26-bit mask
def char_mask(s: str) -> int:
    mask = 0
    for c in s:
        mask |= 1 << (ord(c) - ord('a'))
    return mask

# Check if two strings share any characters
def share_chars(a: str, b: str) -> bool:
    return (char_mask(a) & char_mask(b)) != 0

# Maximum product of lengths of two words with no common letters (LC 318)
def max_product(words: list[str]) -> int:
    n = len(words)
    masks = [char_mask(w) for w in words]

    result = 0
    for i in range(n):
        for j in range(i + 1, n):
            if (masks[i] & masks[j]) == 0:
                result = max(result, len(words[i]) * len(words[j]))
    return result
```

---

## Trick 8: Two-Pointer Techniques for Strings

### Palindrome Check with Skipping

```python
# Valid Palindrome II: can remove at most one character
def valid_palindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        if s[l] != s[r]:
            # Try removing either character
            return is_palindrome(s, l + 1, r) or is_palindrome(s, l, r - 1)
        l += 1
        r -= 1
    return True

def is_palindrome(s: str, l: int, r: int) -> bool:
    while l < r:
        if s[l] != s[r]:
            return False
        l += 1
        r -= 1
    return True
```

### Interleaving Strings Check

```python
# Check if c is an interleaving of a and b
def is_interleave(a: str, b: str, c: str) -> bool:
    m, n = len(a), len(b)
    if m + n != len(c):
        return False

    # DP: dp[i][j] = can a[0..i-1] and b[0..j-1] form c[0..i+j-1]?
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True

    for i in range(m + 1):
        for j in range(n + 1):
            if i > 0 and a[i - 1] == c[i + j - 1]:
                dp[i][j] = dp[i][j] or dp[i - 1][j]
            if j > 0 and b[j - 1] == c[i + j - 1]:
                dp[i][j] = dp[i][j] or dp[i][j - 1]
    return dp[m][n]
```

---

## Trick 9: Trie for String Problems (Quick Template)

```python
class TrieNode:
    def __init__(self):
        self.children: list["TrieNode | None"] = [None] * 26
        self.is_end = False
        # Add extra fields as needed: count, word reference, etc.

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for c in word:
            idx = ord(c) - ord('a')
            if node.children[idx] is None:
                node.children[idx] = TrieNode()
            node = node.children[idx]
        node.is_end = True

    def search(self, word: str) -> bool:
        node = self._find(word)
        return node is not None and node.is_end

    def starts_with(self, prefix: str) -> bool:
        return self._find(prefix) is not None

    def _find(self, s: str) -> "TrieNode | None":
        node = self.root
        for c in s:
            idx = ord(c) - ord('a')
            if node.children[idx] is None:
                return None
            node = node.children[idx]
        return node
```

---

## Trick 10: String Builder Pattern (Avoiding O(n^2) Concatenation)

### The Problem

```python
# BAD: O(n^2) due to repeated copying (str is immutable; CPython sometimes optimizes
# `result += x`, but don't rely on it)
result = ""
for i in range(n):
    result = result + some_string  # creates new string each time!

# GOOD: O(n) - collect pieces in a list, join once
parts = []
for i in range(n):
    parts.append(some_string)      # amortized O(1)
result = "".join(parts)
```

### When Building Complex Strings

```python
# Use "".join / io.StringIO for complex formatting
import io

def build_complex(nums: list[int]) -> str:
    return ",".join(map(str, nums))

# Or collect the parts and join once (join computes the total size up front)
def build_efficient(parts: list[str]) -> str:
    return "".join(parts)

# StringIO equivalent of ostringstream, if you need incremental writes
def build_with_stream(nums: list[int]) -> str:
    buf = io.StringIO()
    for i, x in enumerate(nums):
        if i > 0:
            buf.write(",")
        buf.write(str(x))
    return buf.getvalue()
```

---

## Quick Reference: Which Trick for Which Problem Type

| Problem Type | Go-To Trick |
|-------------|------------|
| Anagram detection/grouping | Frequency array (Trick 1) |
| Pattern matching | KMP template (Trick 2) |
| Substring comparison | Rolling hash (Trick 3) |
| Optimal concatenation order | Custom comparator (Trick 4) |
| Any ASCII character | freq[128] array (Trick 5) |
| Smallest/largest by removing | Monotone stack (Trick 6) |
| Character set operations | Bitmask (Trick 7) |
| Palindrome variants | Two pointers (Trick 8) |
| Prefix-based lookup | Trie (Trick 9) |
| Building large strings | Reserve + append (Trick 10) |
