# Toolkit 11 — Rolling Hash & Substring Identity

> Covers: polynomial rolling hash, the binary-search-on-length wrapper, collision defense,
> prefix-hash for O(1) substring hashing, fixed-window bit codes, and when to prefer
> KMP/Z-function/suffix automaton instead.

**Trigger:** you need to compare **many substrings for equality** and the number of pairs is
too large for direct comparison. Signals: "longest duplicate substring", "longest common
subarray/substring", "all codes of length k", "shortest palindrome", "distinct substrings".

**The rule to say first:** *"Hashing gives me O(1) substring equality with a small false-positive
probability; I'll verify on match (or use two mods) to make it deterministic in practice."*
Interviewers want the collision caveat volunteered, not extracted.

---

## 1. Polynomial rolling hash — the core object

```python
# hash(s) = s[0]·B^(L-1) + s[1]·B^(L-2) + … + s[L-1]   (mod M)
# Roll one character forward:  h = h·B − s[i-L]·B^L + s[i]
class RollingHash:
    M = (1 << 61) - 1                             # Mersenne prime (Python ints are big: no overflow worry)

    def __init__(self, base: int = 131):
        self.B = base                             # base, ideally random in [256, M)

    @staticmethod
    def mul(a: int, b: int) -> int:               # (a*b) % M for M = 2^61−1
        c = a * b                                 # exact: Python has no 64-bit overflow, no __int128 needed
        r = (c & RollingHash.M) + (c >> 61)       # fold: 2^61 ≡ 1 (mod 2^61−1)
        return r - RollingHash.M if r >= RollingHash.M else r

    @staticmethod
    def add(a: int, b: int) -> int:
        r = a + b
        return r - RollingHash.M if r >= RollingHash.M else r

    @staticmethod
    def sub(a: int, b: int) -> int:
        return RollingHash.add(a, RollingHash.M - b % RollingHash.M)
# Simplest acceptable interview version: plain `(h * B + ord(c)) % MOD` with MOD = 2^61−1 or
# 10^9+7 and base 131 or 1000003 (Python ints don't wrap at 2^64, so the C++ "natural
# overflow" trick doesn't exist — always take a % MOD). It is vulnerable to a crafted
# anti-hash test, but on LeetCode it passes and it's 5 lines. Say: "I'd use mod 2^61−1 with a
# random base if adversarial input were a concern." That sentence buys you the shortcut.
```

---

## 2. Prefix hashes — O(1) hash of any substring

```python
# Precompute once, then every substring hash is a subtraction.
class SubstringHasher:
    MOD = 1000000007                              # small mod ⇒ pair it with a second mod
    B = 131

    def __init__(self, s: str):
        n = len(s)
        self.h = [0] * (n + 1)                    # h[i] = hash of s[0..i-1]
        self.p = [1] * (n + 1)                    # p[i] = B^i
        for i in range(n):
            self.h[i + 1] = (self.h[i] * self.B + ord(s[i])) % self.MOD
            self.p[i + 1] = (self.p[i] * self.B) % self.MOD

    # hash of s[l .. l+length-1]
    def get(self, l: int, length: int) -> int:
        # h[l+length] − h[l]·B^length : strip the prefix's contribution, rescaled.
        return (self.h[l + length] - self.h[l] * self.p[length]) % self.MOD
        # Python's % is always non-negative, so no `+ MOD*MOD` fix-up (needed in C++ unsigned arithmetic).
# This is the form to use when you need hashes of MANY different lengths (palindrome checks,
# binary search on length, comparing two strings' substrings). The single-window roll in §3
# is for one fixed length.
```

---

## 3. Binary search on length + rolling hash — LC 1044

```python
# LC 1044 Longest Duplicate Substring — the flagship problem of this toolkit.
from collections import defaultdict

class Solution:
    # Search for ANY duplicated substring of exactly length L. Returns its start index or −1.
    def _find_dup(self, s: str, L: int) -> int:
        if L == 0:
            return 0
        B, h, power = 131, 0, 1
        for i in range(L):
            h = RollingHash.add(RollingHash.mul(h, B), ord(s[i]))
            power = RollingHash.mul(power, B)         # B^L, for removing the outgoing char
        seen: dict[int, list[int]] = defaultdict(list)   # hash -> start indices (for verifying)
        seen[h].append(0)
        for i in range(L, len(s)):
            # ROLL: shift left, drop the outgoing character's contribution, add the new one.
            h = RollingHash.mul(h, B)
            h = RollingHash.sub(h, RollingHash.mul(ord(s[i - L]), power))
            h = RollingHash.add(h, ord(s[i]))
            start = i - L + 1
            if h in seen:
                # VERIFY — a hash match is not proof. With a 61-bit mod this is nearly always
                # a real match, so the verification cost is negligible.
                for prev in seen[h]:
                    if s[prev:prev + L] == s[start:start + L]:
                        return start
            seen[h].append(start)
        return -1

    def longestDupSubstring(self, s: str) -> str:
        # MONOTONICITY: if a duplicate of length L exists, so does one of every shorter
        # length (take any prefix of it). That makes the predicate monotone ⇒ binary search.
        lo, hi, best_start, best_len = 1, len(s) - 1, -1, 0
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            start = self._find_dup(s, mid)
            if start >= 0:                            # try longer
                best_start, best_len = start, mid
                lo = mid + 1
            else:                                     # try shorter
                hi = mid - 1
        return s[best_start:best_start + best_len] if best_len else ""
# Complexity O(n log n). The two ideas, stated separately in an interview:
#   1. "The answer is monotone in length, so I binary search the length."
#   2. "For a fixed length, duplicate detection is a rolling hash into a hash map."
# Guards: L = 0 and L = n; verify on collision; `hi = n-1` (a duplicate can't be the whole
# string).
# SAME WRAPPER, other problems: 718 Maximum Length of Repeated Subarray (binary search the
# length; hash windows of A into a set, probe with windows of B — beats the O(n·m) DP when
# n·m is too large; the DP is the expected answer at LeetCode's constraints, so know both),
# 1062/1092-style longest-repeated/common substring.
```

---

## 4. Fixed-window integer codes — when the alphabet is tiny

If the window content fits in an integer, skip hashing entirely: the window **is** its own key.

```python
# LC 1461 Check If a String Contains All Binary Codes of Size K.
def has_all_codes(s: str, k: int) -> bool:
    if len(s) < k:
        return False
    total = 1 << k
    # PIGEONHOLE early exit: you need `total` distinct windows, but only n−k+1 exist.
    if len(s) - k + 1 < total:
        return False
    seen = [False] * total
    code, mask, distinct = 0, total - 1, 0
    for i in range(len(s)):
        code = ((code << 1) | (ord(s[i]) - ord('0'))) & mask   # roll: shift in, mask off the top bit
        if i >= k - 1 and not seen[code]:
            seen[code] = True
            distinct += 1
            if distinct == total:
                return True
    return distinct == total
# The `& mask` is the roll — no subtraction needed because a shift discards the outgoing bit
# automatically. k ≤ 20 ⇒ at most 1M states, so a bool list (or bytearray) is fine.
# Same trick: 187 Repeated DNA Sequences (4 letters → 2 bits each, 20-char window = 40 bits;
# pack into a Python int and use a set/dict — no overflow concerns).
```

---

## 5. Hashing for palindromes — LC 214 Shortest Palindrome

```python
# LC 214 Shortest Palindrome — prepend the fewest characters. Find the LONGEST palindromic
# PREFIX, then mirror the rest in front.
def shortest_palindrome(s: str) -> str:
    n = len(s)
    if n <= 1:
        return s
    # Forward hash of s[0..i] vs reverse hash of s[0..i]: equal ⇒ that prefix is a palindrome.
    MOD, B = 1000000007, 131
    fwd = rev = 0
    power = 1
    best = 0                                        # length of the longest palindromic prefix
    for i in range(n):
        fwd = (fwd * B + ord(s[i])) % MOD           # s[0]·B^i + … + s[i]
        rev = (rev + ord(s[i]) * power) % MOD       # s[i]·B^i + … + s[0]  (the reverse)
        power = power * B % MOD
        if fwd == rev:
            best = i + 1                            # (verify in production; fine here)
    tail = s[best:][::-1]
    return tail + s
# Building the forward and reverse hashes in the SAME loop is the trick — the reverse hash
# weights each new character by the highest power instead of the lowest.
# THE ALTERNATIVE, and the one to mention: KMP on `s + '#' + s[::-1]`. The final failure-
# function value is exactly the longest palindromic prefix length, deterministically, no
# collision risk. The '#' separator prevents the match from spanning the two halves.
#   → see ../string-matching/ and ../strings/03-pattern-matching.md for the KMP template.
```

---

## 6. When NOT to use rolling hash

| Situation | Use instead | Why |
|---|---|---|
| Single pattern in a single text | KMP / `str.find` | deterministic, O(n+m), no collisions |
| Longest common prefix of all suffixes | Z-function / suffix array | exact, and gives more information |
| Longest palindromic substring | expand-around-center or Manacher | simpler and exact |
| Counting distinct substrings exactly | suffix automaton / suffix array | hashing risks collisions at scale |
| Small n (≤ ~1000) | direct comparison / DP | O(n²) is already fast enough; 718's DP is expected |
| Adversarial/graded-against test data | randomized base + 61-bit mod, or exact algorithm | fixed-base hashes get hacked |

**The honest interview position:** *"I'd reach for a rolling hash because it's short and it
generalizes, and I'd verify matches so a collision can't produce a wrong answer. If you want a
deterministic solution, KMP/Z-function gives the same bound without the caveat."*

---

## 7. Collision defense — pick one and say which

```python
# (a) VERIFY ON MATCH — best when matches are rare (1044). Cost: one O(L) compare per hit.
# (b) DOUBLE HASH — two different (base, mod) pairs; the key is the PAIR.
class DoubleHash:
    M1, M2 = 1000000007, 998244353

    def __init__(self):
        self.h1 = 0
        self.h2 = 0

    def push(self, c: str, B1: int = 131, B2: int = 137) -> None:
        self.h1 = (self.h1 * B1 + ord(c)) % self.M1
        self.h2 = (self.h2 * B2 + ord(c)) % self.M2

    def key(self) -> tuple[int, int]:             # the PAIR is hashable: no packing needed
        return (self.h1, self.h2)
# Collision probability drops to ~1/(M1·M2) ≈ 1e−18 — effectively zero for interview sizes.
# (c) BIG MOD (2^61−1) + RANDOM BASE — one hash, no packing, resistant to crafted tests.
```

Never rely on `mod 2^64` natural overflow *and* claim determinism — that combination has a
known constructive attack (Thue-Morse strings). It's fine to use it and say so.

---

## Edge-case quick list for this toolkit

- Roll = `h·B − out·B^L + in`; precompute `B^L` once.
- Unsigned subtraction underflows: add `MOD*MOD` (or the modulus) before subtracting.
- Binary search on length: monotonicity argument first, then `lo=1, hi=n-1`, handle `L=0`.
- Always **verify** a hash hit, or use two mods; say which one you chose and why.
- Bit-code windows: mask off the outgoing bit, and use the pigeonhole early exit (1461).
- 214: build forward and reverse hashes together; KMP is the exact alternative.
- Empty string / single character inputs.
