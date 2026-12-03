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

```java
import java.util.*;
// Java has no unsigned 64-bit type: we use `long` below. Every value stays in [0, 2^61−1),
// so it is non-negative and signed arithmetic is safe.

// hash(s) = s[0]·B^(L-1) + s[1]·B^(L-2) + … + s[L-1]   (mod M)
// Roll one character forward:  h = h·B − s[i-L]·B^L + s[i]
class RollingHash {
    static final long M = (1L << 61) - 1;         // Mersenne prime: mulmod without 128-bit ints
    long B;                                       // base, ideally random in [256, M)
    RollingHash(long base) { B = base; }
    RollingHash() { this(131); }

    static long mul(long a, long b) {             // (a*b) % M for M = 2^61−1
        long hi = Math.multiplyHigh(a, b);        // upper 64 bits of the 128-bit product
        long lo = a * b;                          // lower 64 bits
        long low61  = lo & M;
        long high61 = (hi << 3) | (lo >>> 61);    // product >> 61
        long r = low61 + high61;                  // fold: 2^61 ≡ 1 (mod 2^61−1)
        return r >= M ? r - M : r;
    }
    static long add(long a, long b) { long r = a + b; return r >= M ? r - M : r; }
    static long sub(long a, long b) { return add(a, M - b % M); }
}
// Simplest acceptable interview version: `long` with natural overflow (mod 2^64)
// and base 131 or 1000003. It is vulnerable to a crafted anti-hash test, but on LeetCode it
// passes and it's 5 lines. Say: "I'd use mod 2^61−1 with a random base if adversarial input
// were a concern." That sentence buys you the shortcut.
```

---

## 2. Prefix hashes — O(1) hash of any substring

```java
// Precompute once, then every substring hash is a subtraction.
class SubstringHasher {
    static final long MOD = 1000000007L;          // small mod ⇒ pair it with a second mod
    long B = 131;
    long[] h, p;                                  // h[i] = hash of s[0..i-1]; p[i] = B^i

    SubstringHasher(String s) {
        h = new long[s.length() + 1];
        p = new long[s.length() + 1];
        p[0] = 1;
        for (int i = 0; i < s.length(); i++) {
            h[i+1] = (h[i] * B + s.charAt(i)) % MOD;
            p[i+1] = (p[i] * B) % MOD;
        }
    }
    // hash of s[l .. l+len-1]
    long get(int l, int len) {
        // h[l+len] − h[l]·B^len : strip the prefix's contribution, rescaled.
        return (h[l+len] + MOD * MOD - h[l] * p[len] % MOD) % MOD;
        // `+ MOD*MOD` before subtracting keeps the value non-negative (Java's % keeps the sign).
    }
}
// This is the form to use when you need hashes of MANY different lengths (palindrome checks,
// binary search on length, comparing two strings' substrings). The single-window roll in §3
// is for one fixed length.
```

---

## 3. Binary search on length + rolling hash — LC 1044

```java
// LC 1044 Longest Duplicate Substring — the flagship problem of this toolkit.
class Solution {
    // Search for ANY duplicated substring of exactly length L. Returns its start index or −1.
    private int findDup(String s, int L) {
        if (L == 0) return 0;
        long B = 131, hash = 0, power = 1;
        for (int i = 0; i < L; i++) {
            hash = RollingHash.add(RollingHash.mul(hash, B), s.charAt(i));
            power = RollingHash.mul(power, B);        // B^L, for removing the outgoing char
        }
        Map<Long, List<Integer>> seen = new HashMap<>();   // hash -> start indices (for verifying)
        seen.computeIfAbsent(hash, k -> new ArrayList<>()).add(0);
        for (int i = L; i < s.length(); i++) {
            // ROLL: shift left, drop the outgoing character's contribution, add the new one.
            hash = RollingHash.mul(hash, B);
            hash = RollingHash.sub(hash, RollingHash.mul(s.charAt(i - L), power));
            hash = RollingHash.add(hash, s.charAt(i));
            int start = i - L + 1;
            List<Integer> prevs = seen.get(hash);
            if (prevs != null) {
                // VERIFY — a hash match is not proof. With a 61-bit mod this is nearly always
                // a real match, so the verification cost is negligible.
                for (int prev : prevs)
                    if (s.regionMatches(prev, s, start, L)) return start;
            }
            seen.computeIfAbsent(hash, k -> new ArrayList<>()).add(start);
        }
        return -1;
    }

    public String longestDupSubstring(String s) {
        // MONOTONICITY: if a duplicate of length L exists, so does one of every shorter
        // length (take any prefix of it). That makes the predicate monotone ⇒ binary search.
        int lo = 1, hi = s.length() - 1, bestStart = -1, bestLen = 0;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int start = findDup(s, mid);
            if (start >= 0) { bestStart = start; bestLen = mid; lo = mid + 1; }  // try longer
            else hi = mid - 1;                                                    // try shorter
        }
        return bestLen > 0 ? s.substring(bestStart, bestStart + bestLen) : "";
    }
}
// Complexity O(n log n). The two ideas, stated separately in an interview:
//   1. "The answer is monotone in length, so I binary search the length."
//   2. "For a fixed length, duplicate detection is a rolling hash into a hash map."
// Guards: L = 0 and L = n; verify on collision; `hi = n-1` (a duplicate can't be the whole
// string).
// SAME WRAPPER, other problems: 718 Maximum Length of Repeated Subarray (binary search the
// length; hash windows of A into a set, probe with windows of B — beats the O(n·m) DP when
// n·m is too large; the DP is the expected answer at LeetCode's constraints, so know both),
// 1062/1092-style longest-repeated/common substring.
```

---

## 4. Fixed-window integer codes — when the alphabet is tiny

If the window content fits in an integer, skip hashing entirely: the window **is** its own key.

```java
// LC 1461 Check If a String Contains All Binary Codes of Size K.
boolean hasAllCodes(String s, int k) {
    if (s.length() < k) return false;
    int total = 1 << k;
    // PIGEONHOLE early exit: you need `total` distinct windows, but only n−k+1 exist.
    if (s.length() - k + 1 < total) return false;
    boolean[] seen = new boolean[total];
    int code = 0, mask = total - 1, distinct = 0;
    for (int i = 0; i < s.length(); i++) {
        code = ((code << 1) | (s.charAt(i) - '0')) & mask;   // roll: shift in, mask off the top bit
        if (i >= k - 1 && !seen[code]) { seen[code] = true; if (++distinct == total) return true; }
    }
    return distinct == total;
}
// The `& mask` is the roll — no subtraction needed because a shift discards the outgoing bit
// automatically. k ≤ 20 ⇒ at most 1M states, so a boolean[] (or BitSet) is fine.
// Same trick: 187 Repeated DNA Sequences (4 letters → 2 bits each, 20-char window = 40 bits;
// pack into a long and use a hash map).
```

---

## 5. Hashing for palindromes — LC 214 Shortest Palindrome

```java
// LC 214 Shortest Palindrome — prepend the fewest characters. Find the LONGEST palindromic
// PREFIX, then mirror the rest in front.
String shortestPalindrome(String s) {
    int n = s.length();
    if (n <= 1) return s;
    // Forward hash of s[0..i] vs reverse hash of s[0..i]: equal ⇒ that prefix is a palindrome.
    final long MOD = 1000000007L, B = 131;
    long fwd = 0, rev = 0, power = 1;
    int best = 0;                                   // length of the longest palindromic prefix
    for (int i = 0; i < n; i++) {
        fwd = (fwd * B + s.charAt(i)) % MOD;        // s[0]·B^i + … + s[i]
        rev = (rev + s.charAt(i) * power) % MOD;    // s[i]·B^i + … + s[0]  (the reverse)
        power = power * B % MOD;
        if (fwd == rev) best = i + 1;               // (verify in production; fine here)
    }
    String tail = new StringBuilder(s.substring(best)).reverse().toString();
    return tail + s;
}
// Building the forward and reverse hashes in the SAME loop is the trick — the reverse hash
// weights each new character by the highest power instead of the lowest.
// THE ALTERNATIVE, and the one to mention: KMP on `s + '#' + reverse(s)`. The final failure-
// function value is exactly the longest palindromic prefix length, deterministically, no
// collision risk. The '#' separator prevents the match from spanning the two halves.
//   → see ../string-matching/ and ../strings/03-pattern-matching.md for the KMP template.
```

---

## 6. When NOT to use rolling hash

| Situation | Use instead | Why |
|---|---|---|
| Single pattern in a single text | KMP / `String.indexOf` | deterministic, O(n+m), no collisions |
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

```java
// (a) VERIFY ON MATCH — best when matches are rare (1044). Cost: one O(L) compare per hit.
// (b) DOUBLE HASH — two different (base, mod) pairs; the key is the PAIR.
class DoubleHash {
    static final long M1 = 1000000007L, M2 = 998244353L;
    long h1 = 0, h2 = 0;
    void push(char c, long B1, long B2) {
        h1 = (h1 * B1 + c) % M1;
        h2 = (h2 * B2 + c) % M2;
    }
    void push(char c) { push(c, 131, 137); }
    long key() { return h1 * 1000000009L + h2; }   // pack for a single-key map
}
// Collision probability drops to ~1/(M1·M2) ≈ 1e−18 — effectively zero for interview sizes.
// (c) BIG MOD (2^61−1) + RANDOM BASE — one hash, no packing, resistant to crafted tests.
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
