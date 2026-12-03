# String Algorithms - Fundamentals

## String Operations in C++

### Basic Operations and Their Complexities

```cpp
#include <string>
#include <algorithm>

// Construction
string s = "hello";           // O(n)
string s(5, 'a');             // "aaaaa" - O(n)
string s(other, pos, len);   // substring constructor - O(len)

// Access
s[i];                         // O(1), no bounds checking
s.at(i);                      // O(1), throws out_of_range
s.front(); s.back();          // O(1)

// Modification
s += "world";                 // O(m) amortized, m = length of appended string
s.push_back('x');             // O(1) amortized
s.insert(pos, "str");        // O(n) - shifts elements
s.erase(pos, len);           // O(n) - shifts elements
s.replace(pos, len, "new");  // O(n)

// Search
s.find("pattern");            // O(n*m) worst case
s.rfind("pattern");           // O(n*m) reverse search
s.find_first_of("chars");    // O(n*m)
s.substr(pos, len);          // O(len) - creates new string

// Comparison
s.compare(other);             // O(min(n,m))
s == other;                   // O(min(n,m))
s < other;                    // Lexicographic, O(min(n,m))

// Size
s.size(); s.length();         // O(1)
s.empty();                    // O(1)
```

### Important: String Immutability Misconception

In C++, strings ARE mutable (unlike Java/Python). This matters for in-place algorithms:

```cpp
// In-place reversal - O(n) time, O(1) space
void reverseInPlace(string& s) {
    int l = 0, r = s.size() - 1;
    while (l < r) {
        swap(s[l++], s[r--]);
    }
}
```

---

## String Comparison

### Lexicographic Comparison

```cpp
// Built-in: uses lexicographic order
"abc" < "abd"    // true (first diff: 'c' < 'd')
"abc" < "abcd"   // true (prefix is smaller)
"" < "a"         // true (empty string is smallest)

// Custom comparison for sorting
sort(words.begin(), words.end(), [](const string& a, const string& b) {
    // Example: sort by length, then lexicographically
    if (a.size() != b.size()) return a.size() < b.size();
    return a < b;
});
```

### String Hashing for O(1) Comparison

```cpp
// After O(n) preprocessing, compare any two substrings in O(1)
struct StringHasher {
    vector<long long> h, pw;
    static const long long MOD = 1e9 + 7, BASE = 31;
    
    StringHasher(const string& s) {
        int n = s.size();
        h.resize(n + 1, 0);
        pw.resize(n + 1, 1);
        for (int i = 0; i < n; i++) {
            h[i + 1] = (h[i] * BASE + (s[i] - 'a' + 1)) % MOD;
            pw[i + 1] = pw[i] * BASE % MOD;
        }
    }
    
    // Get hash of s[l..r] (inclusive)
    long long getHash(int l, int r) {
        return (h[r + 1] - h[l] * pw[r - l + 1] % MOD + MOD * MOD) % MOD;
    }
};
```

---

## Palindrome Checking

### Basic Palindrome Check

```cpp
bool isPalindrome(const string& s) {
    int l = 0, r = s.size() - 1;
    while (l < r) {
        if (s[l++] != s[r--]) return false;
    }
    return true;
}
```

### Expand Around Center (for finding palindromic substrings)

```cpp
// Returns length of longest palindrome centered at index i (odd length)
// or between i and i+1 (even length)
int expandAroundCenter(const string& s, int left, int right) {
    while (left >= 0 && right < s.size() && s[left] == s[right]) {
        left--;
        right++;
    }
    return right - left - 1; // length of palindrome
}

// Find longest palindromic substring
string longestPalindrome(string s) {
    int n = s.size(), start = 0, maxLen = 1;
    for (int i = 0; i < n; i++) {
        int len1 = expandAroundCenter(s, i, i);     // odd length
        int len2 = expandAroundCenter(s, i, i + 1); // even length
        int len = max(len1, len2);
        if (len > maxLen) {
            maxLen = len;
            start = i - (len - 1) / 2;
        }
    }
    return s.substr(start, maxLen);
}
```

### Manacher's Algorithm (O(n) all palindromic substrings)

```cpp
// Finds longest palindrome centered at each position in O(n)
vector<int> manacher(const string& s) {
    // Transform: "abc" -> "^#a#b#c#$"
    string t = "^#";
    for (char c : s) { t += c; t += '#'; }
    t += '$';
    
    int n = t.size();
    vector<int> p(n, 0);
    int center = 0, right = 0;
    
    for (int i = 1; i < n - 1; i++) {
        int mirror = 2 * center - i;
        if (i < right) p[i] = min(right - i, p[mirror]);
        
        while (t[i + p[i] + 1] == t[i - p[i] - 1]) p[i]++;
        
        if (i + p[i] > right) {
            center = i;
            right = i + p[i];
        }
    }
    return p; // p[i] = radius of palindrome centered at t[i]
}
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

```cpp
class RabinKarp {
    static const long long MOD1 = 1e9 + 7;
    static const long long MOD2 = 1e9 + 9;
    static const long long BASE1 = 31;
    static const long long BASE2 = 37;
    
public:
    // Find all occurrences of pattern in text
    vector<int> search(const string& text, const string& pattern) {
        int n = text.size(), m = pattern.size();
        if (m > n) return {};
        
        vector<int> result;
        
        // Compute hash of pattern and first window
        long long patHash1 = 0, patHash2 = 0;
        long long txtHash1 = 0, txtHash2 = 0;
        long long pow1 = 1, pow2 = 1;
        
        for (int i = 0; i < m - 1; i++) {
            pow1 = pow1 * BASE1 % MOD1;
            pow2 = pow2 * BASE2 % MOD2;
        }
        
        for (int i = 0; i < m; i++) {
            patHash1 = (patHash1 * BASE1 + pattern[i]) % MOD1;
            patHash2 = (patHash2 * BASE2 + pattern[i]) % MOD2;
            txtHash1 = (txtHash1 * BASE1 + text[i]) % MOD1;
            txtHash2 = (txtHash2 * BASE2 + text[i]) % MOD2;
        }
        
        for (int i = 0; i <= n - m; i++) {
            if (patHash1 == txtHash1 && patHash2 == txtHash2) {
                // Double hash match - verify (optional for double hash)
                if (text.substr(i, m) == pattern) {
                    result.push_back(i);
                }
            }
            if (i < n - m) {
                txtHash1 = (txtHash1 * BASE1 - text[i] * pow1 % MOD1 * BASE1 % MOD1
                           + text[i + m] + MOD1 * 2) % MOD1;
                txtHash2 = (txtHash2 * BASE2 - text[i] * pow2 % MOD2 * BASE2 % MOD2
                           + text[i + m] + MOD2 * 2) % MOD2;
            }
        }
        return result;
    }
};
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

```cpp
class KMP {
public:
    // Compute failure function (longest prefix-suffix array)
    // lps[i] = length of longest proper prefix of pattern[0..i] that is also a suffix
    static vector<int> computeLPS(const string& pattern) {
        int m = pattern.size();
        vector<int> lps(m, 0);
        int len = 0, i = 1;
        
        while (i < m) {
            if (pattern[i] == pattern[len]) {
                lps[i++] = ++len;
            } else {
                if (len != 0) {
                    len = lps[len - 1]; // Key insight: don't increment i
                } else {
                    lps[i++] = 0;
                }
            }
        }
        return lps;
    }
    
    // Find all occurrences of pattern in text
    static vector<int> search(const string& text, const string& pattern) {
        int n = text.size(), m = pattern.size();
        vector<int> lps = computeLPS(pattern);
        vector<int> result;
        
        int i = 0, j = 0; // i for text, j for pattern
        while (i < n) {
            if (text[i] == pattern[j]) {
                i++; j++;
            }
            if (j == m) {
                result.push_back(i - m);
                j = lps[j - 1];
            } else if (i < n && text[i] != pattern[j]) {
                if (j != 0) {
                    j = lps[j - 1];
                } else {
                    i++;
                }
            }
        }
        return result;
    }
};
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

```cpp
class ZAlgorithm {
public:
    // Compute Z-array for string s
    static vector<int> computeZ(const string& s) {
        int n = s.size();
        vector<int> z(n, 0);
        z[0] = n;
        int l = 0, r = 0;
        
        for (int i = 1; i < n; i++) {
            if (i < r) {
                z[i] = min(r - i, z[i - l]);
            }
            while (i + z[i] < n && s[z[i]] == s[i + z[i]]) {
                z[i]++;
            }
            if (i + z[i] > r) {
                l = i;
                r = i + z[i];
            }
        }
        return z;
    }
    
    // Pattern matching using Z-algorithm
    // Concatenate: pattern + "$" + text, then find Z[i] == m
    static vector<int> search(const string& text, const string& pattern) {
        string concat = pattern + "$" + text;
        vector<int> z = computeZ(concat);
        int m = pattern.size();
        vector<int> result;
        
        for (int i = m + 1; i < (int)concat.size(); i++) {
            if (z[i] == m) {
                result.push_back(i - m - 1);
            }
        }
        return result;
    }
};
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
