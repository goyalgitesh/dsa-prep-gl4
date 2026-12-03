# String Matching — Z-Algorithm & KMP Prefix Function

> Added for Google prep: powers "merge two overlapping screenshots" (day15/03,
> = longest suffix of A that is a prefix of B) and the "bad string" Aho-Corasick
> question. Linear-time string overlap/border problems.

## When to reach for it
Trigger words: "longest prefix that is also a suffix", "overlap between two
strings", "does pattern occur in text" in O(n+m), "border", "period of a
string", "remove repeated substrings until none remain" (multi-pattern →
Aho-Corasick). If a naive solution is "try every overlap length and compare"
(O(n²·m)), a prefix-function / Z-array usually drops it to O(n+m).

## Prefix function (KMP failure array)
`pi[i]` = length of the longest proper prefix of s[0..i] that is also a suffix.
```cpp
vector<int> prefixFunction(const string& s) {
    int n = s.size(); vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int j = pi[i-1];
        while (j && s[i] != s[j]) j = pi[j-1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    return pi;
}
```
**Longest suffix of A that is a prefix of B** (the screenshot merge):
build `pi` of `B + '#' + A` (sentinel not in alphabet). The last value `pi.back()`
is the answer length. Then append `B[answer..]` to `A`.

## Z-algorithm
`z[i]` = length of the longest substring starting at i that matches a prefix of s.
```cpp
vector<int> zArray(const string& s) {
    int n = s.size(); vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; i++) {
        if (i <= r) z[i] = min(r - i + 1, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }
    }
    return z;
}
```
For the screenshot merge with row width m: run Z on `B + '#' + A`, then a
suffix-of-A == prefix-of-B alignment shows up as `z[i] == n - i`; pick the one
that is a whole number of rows (index divisible by m).

## Aho-Corasick (multi-pattern, the "bad string" question)
When you must remove/detect MANY patterns simultaneously in one pass: build a
trie of patterns + failure links (BFS) → a finite automaton that scans the text
in O(text + total pattern length + matches). Overkill for single-pattern; the
go-to when the input is "a set of forbidden substrings."

## Pitfalls
- Pick a sentinel character guaranteed absent from the alphabet.
- Convert char index ↔ row index carefully when strings are concatenated rows.
- Prefix function is "proper" prefix (not the whole string) — important for
  period detection.
