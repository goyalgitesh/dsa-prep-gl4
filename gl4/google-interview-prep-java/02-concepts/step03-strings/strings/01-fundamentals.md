# String Algorithms - Fundamentals

## String Operations in Java

### Basic Operations and Their Complexities

```java
// Construction
String s = "hello";                    // O(n)
String s2 = "a".repeat(5);             // "aaaaa" - O(n)
String s3 = other.substring(pos, pos + len);   // substring - O(len) (copies since Java 7u6)

// Access
s.charAt(i);                           // O(1), throws StringIndexOutOfBoundsException
s.charAt(0); s.charAt(s.length() - 1); // first / last, O(1)

// Modification (String is immutable: each of these builds a NEW string)
s += "world";                          // O(n + m) - copies; use StringBuilder in loops
StringBuilder sb = new StringBuilder(s);
sb.append('x');                        // O(1) amortized
sb.insert(pos, "str");                 // O(n) - shifts elements
sb.delete(pos, pos + len);             // O(n) - shifts elements
sb.replace(pos, pos + len, "new");     // O(n)

// Search
s.indexOf("pattern");                  // O(n*m) worst case
s.lastIndexOf("pattern");              // O(n*m) reverse search
// find_first_of("chars"): loop over s.indexOf(ch) for each ch, or scan with "chars".indexOf(c)
s.substring(pos, pos + len);           // O(len) - creates new string

// Comparison
s.compareTo(other);                    // O(min(n,m)), negative / 0 / positive
s.equals(other);                       // O(min(n,m))  (NOT ==, which compares references)
s.compareTo(other) < 0;                // Lexicographic, O(min(n,m))

// Size
s.length();                            // O(1)
s.isEmpty();                           // O(1)
```

### Important: String Immutability Misconception

In Java, `String` is immutable (unlike C++'s `string`); use `char[]` or `StringBuilder` for in-place algorithms:

```java
// In-place reversal - O(n) time, O(n) space (String is immutable: work on a char[])
void reverseInPlace(char[] s) {
    int l = 0, r = s.length - 1;
    while (l < r) {
        char tmp = s[l]; s[l++] = s[r]; s[r--] = tmp;
    }
}
```

---

## String Comparison

### Lexicographic Comparison

```java
// Built-in: uses lexicographic order (compareTo)
"abc".compareTo("abd") < 0    // true (first diff: 'c' < 'd')
"abc".compareTo("abcd") < 0   // true (prefix is smaller)
"".compareTo("a") < 0         // true (empty string is smallest)

// Custom comparison for sorting
Arrays.sort(words, (a, b) -> {
    // Example: sort by length, then lexicographically
    if (a.length() != b.length()) return Integer.compare(a.length(), b.length());
    return a.compareTo(b);
});
```

### String Hashing for O(1) Comparison

```java
// After O(n) preprocessing, compare any two substrings in O(1)
class StringHasher {
    long[] h, pw;
    static final long MOD = 1_000_000_007L, BASE = 31;

    StringHasher(String s) {
        int n = s.length();
        h = new long[n + 1];
        pw = new long[n + 1];
        pw[0] = 1;
        for (int i = 0; i < n; i++) {
            h[i + 1] = (h[i] * BASE + (s.charAt(i) - 'a' + 1)) % MOD;
            pw[i + 1] = pw[i] * BASE % MOD;
        }
    }

    // Get hash of s[l..r] (inclusive)
    long getHash(int l, int r) {
        return (h[r + 1] - h[l] * pw[r - l + 1] % MOD + MOD * MOD) % MOD;
    }
}
```

---

## Palindrome Checking

### Basic Palindrome Check

```java
boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        if (s.charAt(l++) != s.charAt(r--)) return false;
    }
    return true;
}
```

### Expand Around Center (for finding palindromic substrings)

```java
// Returns length of longest palindrome centered at index i (odd length)
// or between i and i+1 (even length)
int expandAroundCenter(String s, int left, int right) {
    while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {
        left--;
        right++;
    }
    return right - left - 1; // length of palindrome
}

// Find longest palindromic substring
String longestPalindrome(String s) {
    int n = s.length(), start = 0, maxLen = 1;
    for (int i = 0; i < n; i++) {
        int len1 = expandAroundCenter(s, i, i);     // odd length
        int len2 = expandAroundCenter(s, i, i + 1); // even length
        int len = Math.max(len1, len2);
        if (len > maxLen) {
            maxLen = len;
            start = i - (len - 1) / 2;
        }
    }
    return s.substring(start, start + maxLen);
}
```

### Manacher's Algorithm (O(n) all palindromic substrings)

```java
// Finds longest palindrome centered at each position in O(n)
int[] manacher(String s) {
    // Transform: "abc" -> "^#a#b#c#$"
    StringBuilder sb = new StringBuilder("^#");
    for (char c : s.toCharArray()) { sb.append(c); sb.append('#'); }
    sb.append('$');
    String t = sb.toString();

    int n = t.length();
    int[] p = new int[n];
    int center = 0, right = 0;

    for (int i = 1; i < n - 1; i++) {
        int mirror = 2 * center - i;
        if (i < right) p[i] = Math.min(right - i, p[mirror]);

        while (t.charAt(i + p[i] + 1) == t.charAt(i - p[i] - 1)) p[i]++;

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

```java
class RabinKarp {
    static final long MOD1 = 1_000_000_007L;
    static final long MOD2 = 1_000_000_009L;
    static final long BASE1 = 31;
    static final long BASE2 = 37;

    // Find all occurrences of pattern in text
    public List<Integer> search(String text, String pattern) {
        int n = text.length(), m = pattern.length();
        List<Integer> result = new ArrayList<>();
        if (m > n) return result;

        // Compute hash of pattern and first window
        long patHash1 = 0, patHash2 = 0;
        long txtHash1 = 0, txtHash2 = 0;
        long pow1 = 1, pow2 = 1;

        for (int i = 0; i < m - 1; i++) {
            pow1 = pow1 * BASE1 % MOD1;
            pow2 = pow2 * BASE2 % MOD2;
        }

        for (int i = 0; i < m; i++) {
            patHash1 = (patHash1 * BASE1 + pattern.charAt(i)) % MOD1;
            patHash2 = (patHash2 * BASE2 + pattern.charAt(i)) % MOD2;
            txtHash1 = (txtHash1 * BASE1 + text.charAt(i)) % MOD1;
            txtHash2 = (txtHash2 * BASE2 + text.charAt(i)) % MOD2;
        }

        for (int i = 0; i <= n - m; i++) {
            if (patHash1 == txtHash1 && patHash2 == txtHash2) {
                // Double hash match - verify (optional for double hash)
                if (text.startsWith(pattern, i)) {
                    result.add(i);
                }
            }
            if (i < n - m) {
                txtHash1 = (txtHash1 * BASE1 - text.charAt(i) * pow1 % MOD1 * BASE1 % MOD1
                           + text.charAt(i + m) + MOD1 * 2) % MOD1;
                txtHash2 = (txtHash2 * BASE2 - text.charAt(i) * pow2 % MOD2 * BASE2 % MOD2
                           + text.charAt(i + m) + MOD2 * 2) % MOD2;
            }
        }
        return result;
    }
}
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

```java
class KMP {
    // Compute failure function (longest prefix-suffix array)
    // lps[i] = length of longest proper prefix of pattern[0..i] that is also a suffix
    static int[] computeLPS(String pattern) {
        int m = pattern.length();
        int[] lps = new int[m];
        int len = 0, i = 1;

        while (i < m) {
            if (pattern.charAt(i) == pattern.charAt(len)) {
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
    static List<Integer> search(String text, String pattern) {
        int n = text.length(), m = pattern.length();
        int[] lps = computeLPS(pattern);
        List<Integer> result = new ArrayList<>();

        int i = 0, j = 0; // i for text, j for pattern
        while (i < n) {
            if (text.charAt(i) == pattern.charAt(j)) {
                i++; j++;
            }
            if (j == m) {
                result.add(i - m);
                j = lps[j - 1];
            } else if (i < n && text.charAt(i) != pattern.charAt(j)) {
                if (j != 0) {
                    j = lps[j - 1];
                } else {
                    i++;
                }
            }
        }
        return result;
    }
}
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

```java
class ZAlgorithm {
    // Compute Z-array for string s
    static int[] computeZ(String s) {
        int n = s.length();
        int[] z = new int[n];
        z[0] = n;
        int l = 0, r = 0;

        for (int i = 1; i < n; i++) {
            if (i < r) {
                z[i] = Math.min(r - i, z[i - l]);
            }
            while (i + z[i] < n && s.charAt(z[i]) == s.charAt(i + z[i])) {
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
    static List<Integer> search(String text, String pattern) {
        String concat = pattern + "$" + text;
        int[] z = computeZ(concat);
        int m = pattern.length();
        List<Integer> result = new ArrayList<>();

        for (int i = m + 1; i < concat.length(); i++) {
            if (z[i] == m) {
                result.add(i - m - 1);
            }
        }
        return result;
    }
}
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
