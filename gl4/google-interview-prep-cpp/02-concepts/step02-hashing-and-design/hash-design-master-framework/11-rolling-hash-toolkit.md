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

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long ull;

// hash(s) = s[0]·B^(L-1) + s[1]·B^(L-2) + … + s[L-1]   (mod M)
// Roll one character forward:  h = h·B − s[i-L]·B^L + s[i]
struct RollingHash {
    static const ull M = (1ULL << 61) - 1;        // Mersenne prime: mulmod without __int128
    ull B;                                        // base, ideally random in [256, M)
    RollingHash(ull base = 131) : B(base) {}

    static ull mul(ull a, ull b) {                // (a*b) % M for M = 2^61−1
        __uint128_t c = (__uint128_t)a * b;
        ull lo = (ull)(c & M), hi = (ull)(c >> 61);
        ull r = lo + hi;                          // fold: 2^61 ≡ 1 (mod 2^61−1)
        return r >= M ? r - M : r;
    }
    static ull add(ull a, ull b) { ull r = a + b; return r >= M ? r - M : r; }
    static ull sub(ull a, ull b) { return add(a, M - b % M); }
};
// Simplest acceptable interview version: `unsigned long long` with natural overflow (mod 2^64)
// and base 131 or 1000003. It is vulnerable to a crafted anti-hash test, but on LeetCode it
// passes and it's 5 lines. Say: "I'd use mod 2^61−1 with a random base if adversarial input
// were a concern." That sentence buys you the shortcut.
```

---

## 2. Prefix hashes — O(1) hash of any substring

```cpp
// Precompute once, then every substring hash is a subtraction.
struct SubstringHasher {
    static const ull MOD = 1000000007ULL;         // small mod ⇒ pair it with a second mod
    ull B = 131;
    vector<ull> h, p;                             // h[i] = hash of s[0..i-1]; p[i] = B^i

    SubstringHasher(const string& s) : h(s.size() + 1, 0), p(s.size() + 1, 1) {
        for (size_t i = 0; i < s.size(); i++) {
            h[i+1] = (h[i] * B + (ull)s[i]) % MOD;
            p[i+1] = (p[i] * B) % MOD;
        }
    }
    // hash of s[l .. l+len-1]
    ull get(int l, int len) const {
        // h[l+len] − h[l]·B^len : strip the prefix's contribution, rescaled.
        return (h[l+len] + MOD * MOD - h[l] * p[len] % MOD) % MOD;
        // `+ MOD*MOD` before subtracting keeps the value non-negative in unsigned arithmetic.
    }
};
// This is the form to use when you need hashes of MANY different lengths (palindrome checks,
// binary search on length, comparing two strings' substrings). The single-window roll in §3
// is for one fixed length.
```

---

## 3. Binary search on length + rolling hash — LC 1044

```cpp
// LC 1044 Longest Duplicate Substring — the flagship problem of this toolkit.
class Solution {
    // Search for ANY duplicated substring of exactly length L. Returns its start index or −1.
    int findDup(const string& s, int L) {
        if (L == 0) return 0;
        const ull MOD = (1ULL << 61) - 1;
        ull B = 131, hash = 0, power = 1;
        for (int i = 0; i < L; i++) {
            hash = RollingHash::add(RollingHash::mul(hash, B), (ull)s[i]);
            power = RollingHash::mul(power, B);        // B^L, for removing the outgoing char
        }
        unordered_map<ull, vector<int>> seen;          // hash -> start indices (for verifying)
        seen[hash].push_back(0);
        for (int i = L; i < (int)s.size(); i++) {
            // ROLL: shift left, drop the outgoing character's contribution, add the new one.
            hash = RollingHash::mul(hash, B);
            hash = RollingHash::sub(hash, RollingHash::mul((ull)s[i-L], power));
            hash = RollingHash::add(hash, (ull)s[i]);
            int start = i - L + 1;
            auto it = seen.find(hash);
            if (it != seen.end()) {
                // VERIFY — a hash match is not proof. With a 61-bit mod this is nearly always
                // a real match, so the verification cost is negligible.
                for (int prev : it->second)
                    if (s.compare(prev, L, s, start, L) == 0) return start;
            }
            seen[hash].push_back(start);
        }
        return -1;
    }
public:
    string longestDupSubstring(string s) {
        // MONOTONICITY: if a duplicate of length L exists, so does one of every shorter
        // length (take any prefix of it). That makes the predicate monotone ⇒ binary search.
        int lo = 1, hi = s.size() - 1, bestStart = -1, bestLen = 0;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int start = findDup(s, mid);
            if (start >= 0) { bestStart = start; bestLen = mid; lo = mid + 1; }  // try longer
            else hi = mid - 1;                                                    // try shorter
        }
        return bestLen ? s.substr(bestStart, bestLen) : "";
    }
};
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

```cpp
// LC 1461 Check If a String Contains All Binary Codes of Size K.
bool hasAllCodes(string s, int k) {
    if ((int)s.size() < k) return false;
    int total = 1 << k;
    // PIGEONHOLE early exit: you need `total` distinct windows, but only n−k+1 exist.
    if ((int)s.size() - k + 1 < total) return false;
    vector<bool> seen(total, false);
    int code = 0, mask = total - 1, distinct = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        code = ((code << 1) | (s[i] - '0')) & mask;   // roll: shift in, mask off the top bit
        if (i >= k - 1 && !seen[code]) { seen[code] = true; if (++distinct == total) return true; }
    }
    return distinct == total;
}
// The `& mask` is the roll — no subtraction needed because a shift discards the outgoing bit
// automatically. k ≤ 20 ⇒ at most 1M states, so a bitset is fine.
// Same trick: 187 Repeated DNA Sequences (4 letters → 2 bits each, 20-char window = 40 bits;
// pack into a long long and use a hash map).
```

---

## 5. Hashing for palindromes — LC 214 Shortest Palindrome

```cpp
// LC 214 Shortest Palindrome — prepend the fewest characters. Find the LONGEST palindromic
// PREFIX, then mirror the rest in front.
string shortestPalindrome(string s) {
    int n = s.size();
    if (n <= 1) return s;
    // Forward hash of s[0..i] vs reverse hash of s[0..i]: equal ⇒ that prefix is a palindrome.
    const ull MOD = 1000000007ULL, B = 131;
    ull fwd = 0, rev = 0, power = 1;
    int best = 0;                                   // length of the longest palindromic prefix
    for (int i = 0; i < n; i++) {
        fwd = (fwd * B + (ull)s[i]) % MOD;          // s[0]·B^i + … + s[i]
        rev = (rev + (ull)s[i] * power) % MOD;      // s[i]·B^i + … + s[0]  (the reverse)
        power = power * B % MOD;
        if (fwd == rev) best = i + 1;               // (verify in production; fine here)
    }
    string tail = s.substr(best);
    reverse(tail.begin(), tail.end());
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
| Single pattern in a single text | KMP / `string::find` | deterministic, O(n+m), no collisions |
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

```cpp
// (a) VERIFY ON MATCH — best when matches are rare (1044). Cost: one O(L) compare per hit.
// (b) DOUBLE HASH — two different (base, mod) pairs; the key is the PAIR.
struct DoubleHash {
    static const ull M1 = 1000000007ULL, M2 = 998244353ULL;
    ull h1 = 0, h2 = 0;
    void push(char c, ull B1 = 131, ull B2 = 137) {
        h1 = (h1 * B1 + (ull)c) % M1;
        h2 = (h2 * B2 + (ull)c) % M2;
    }
    ull key() const { return h1 * 1000000009ULL + h2; }   // pack for a single-key map
};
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
