# Common Tricks and Templates

## Trick 1: Frequency Array for Anagram Problems

### The Pattern
Instead of sorting strings (O(k log k)), use a frequency array as a hash key (O(k)).

### Template: Group Anagrams

```java
List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();

    for (String s : strs) {
        String key = getFreqKey(s);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
    }

    return new ArrayList<>(groups.values());
}

// O(k) key generation instead of O(k log k) sorting
String getFreqKey(String s) {
    int[] freq = new int[26];
    for (char c : s.toCharArray()) freq[c - 'a']++;

    StringBuilder key = new StringBuilder();
    for (int i = 0; i < 26; i++) {
        if (freq[i] > 0) {
            key.append((char) ('a' + i));
            key.append(freq[i]);
        }
    }
    return key.toString();
}
```

### Sliding Window Anagram Detection

```java
// Find all anagram start indices of p in s (LC 438)
List<Integer> findAnagrams(String s, String p) {
    List<Integer> result = new ArrayList<>();
    if (s.length() < p.length()) return result;

    int[] freq = new int[26];
    int m = p.length();

    // Initialize: count pattern chars as "needed"
    for (char c : p.toCharArray()) freq[c - 'a']++;

    int needed = m; // total characters still needed

    for (int i = 0; i < s.length(); i++) {
        // Add character to window
        if (freq[s.charAt(i) - 'a']-- > 0) needed--;

        // Remove character from window (window too large)
        if (i >= m) {
            if (freq[s.charAt(i - m) - 'a']++ >= 0) needed++;
        }

        // Check if window is a complete anagram
        if (needed == 0) result.add(i - m + 1);
    }
    return result;
}
```

### Key Insight
The `needed` counter avoids checking all 26 frequencies each time. Only increment/decrement when crossing the zero boundary.

---

## Trick 2: KMP Template (Production-Ready)

### Minimal KMP for Interviews

```java
// Returns all starting positions where pattern occurs in text
List<Integer> kmpSearch(String text, String pattern) {
    int n = text.length(), m = pattern.length();
    List<Integer> matches = new ArrayList<>();
    if (m == 0) return matches;

    // Build failure function
    int[] lps = new int[m];
    for (int i = 1, len = 0; i < m; ) {
        if (pattern.charAt(i) == pattern.charAt(len)) {
            lps[i++] = ++len;
        } else if (len > 0) {
            len = lps[len - 1];
        } else {
            i++;
        }
    }

    // Search
    for (int i = 0, j = 0; i < n; ) {
        if (text.charAt(i) == pattern.charAt(j)) {
            i++; j++;
            if (j == m) {
                matches.add(i - m);
                j = lps[j - 1];
            }
        } else if (j > 0) {
            j = lps[j - 1];
        } else {
            i++;
        }
    }
    return matches;
}
```

### KMP Applications Beyond Pattern Matching

```java
// Application 1: Find shortest period of a string
// Period = smallest repeating unit. E.g., "abcabc" has period "abc"
int shortestPeriod(String s) {
    int n = s.length();
    int[] lps = computeLPS(s); // standard KMP failure function
    int period = n - lps[n - 1];
    // Verify it divides n evenly
    if (n % period == 0) return period;
    return n; // no repeating period
}

// Application 2: Count occurrences of pattern as prefix-suffix
// lps chain: lps[n-1] -> lps[lps[n-1]-1] -> ... -> 0
// Each value in the chain is a valid prefix-suffix length
List<Integer> allPrefixSuffixLengths(String s) {
    int[] lps = computeLPS(s);
    List<Integer> lengths = new ArrayList<>();
    int len = lps[lps.length - 1];
    while (len > 0) {
        lengths.add(len);
        len = lps[len - 1];
    }
    return lengths; // sorted descending
}
```

---

## Trick 3: Rabin-Karp Template (Production-Ready)

### Double-Hash Version (Collision-Safe)

```java
class RollingHash {
    static final long MOD1 = 1_000_000_007L, BASE1 = 31;
    static final long MOD2 = 1_000_000_009L, BASE2 = 37;

    long[] h1, h2, pw1, pw2;

    RollingHash(String s) {
        int n = s.length();
        h1 = new long[n + 1]; h2 = new long[n + 1];
        pw1 = new long[n + 1]; pw2 = new long[n + 1];
        pw1[0] = 1; pw2[0] = 1;

        for (int i = 0; i < n; i++) {
            h1[i + 1] = (h1[i] * BASE1 + s.charAt(i)) % MOD1;
            h2[i + 1] = (h2[i] * BASE2 + s.charAt(i)) % MOD2;
            pw1[i + 1] = pw1[i] * BASE1 % MOD1;
            pw2[i + 1] = pw2[i] * BASE2 % MOD2;
        }
    }

    // Get hash of s[l..r] (inclusive) in O(1)
    // Returned as a List<Long> pair so it has value equals/hashCode (usable in a Set/Map)
    List<Long> getHash(int l, int r) {
        long hash1 = (h1[r + 1] - h1[l] * pw1[r - l + 1] % MOD1 + MOD1 * 2) % MOD1;
        long hash2 = (h2[r + 1] - h2[l] * pw2[r - l + 1] % MOD2 + MOD2 * 2) % MOD2;
        return List.of(hash1, hash2);
    }

    // Compare substrings in O(1)
    boolean equal(int l1, int r1, int l2, int r2) {
        return getHash(l1, r1).equals(getHash(l2, r2));
    }
}
```

### Usage Examples

```java
// Example 1: Find longest common substring of two strings
int longestCommonSubstring(String a, String b) {
    RollingHash ha = new RollingHash(a), hb = new RollingHash(b);

    int lo = 0, hi = Math.min(a.length(), b.length()), result = 0;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (hasCommonSubstring(a, b, ha, hb, mid)) {
            result = mid;
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return result;
}

boolean hasCommonSubstring(String a, String b,
                           RollingHash ha, RollingHash hb, int len) {
    if (len == 0) return true;
    Set<List<Long>> hashesA = new HashSet<>();
    for (int i = 0; i + len - 1 < a.length(); i++) {
        hashesA.add(ha.getHash(i, i + len - 1));
    }
    for (int i = 0; i + len - 1 < b.length(); i++) {
        if (hashesA.contains(hb.getHash(i, i + len - 1))) return true;
    }
    return false;
}
```

---

## Trick 4: String Comparison Tricks

### Custom Comparators for Sorting

```java
// Trick: Compare a+b vs b+a for optimal concatenation order
// Used in: Largest Number (LC 179)
Arrays.sort(strs, (a, b) -> (b + a).compareTo(a + b));

// Trick: Sort strings by multiple criteria
Arrays.sort(strs, (a, b) -> {
    if (a.length() != b.length()) return Integer.compare(a.length(), b.length()); // shorter first
    return a.compareTo(b); // then lexicographic
});
```

### Lexicographic Tricks

```java
// Find lexicographically smallest rotation of a string
// Booth's Algorithm - O(n)
int leastRotation(String s) {
    int n = s.length();
    String ss = s + s;
    int[] f = new int[2 * n];
    Arrays.fill(f, -1);
    int k = 0;

    for (int j = 1; j < 2 * n; j++) {
        int i = f[j - 1 - k];
        while (i != -1 && ss.charAt(j) != ss.charAt(k + i + 1)) {
            if (ss.charAt(j) < ss.charAt(k + i + 1)) k = j - i - 1;
            i = f[i];
        }
        if (i == -1 && ss.charAt(j) != ss.charAt(k + i + 1)) {
            if (ss.charAt(j) < ss.charAt(k + i + 1)) k = j;
            f[j - k] = -1;
        } else {
            f[j - k] = i + 1;
        }
    }
    return k; // starting index of smallest rotation
}

// Simpler approach for interviews (O(n) average with hashing)
String smallestRotation(String s) {
    String doubled = s + s;
    int n = s.length();
    int best = 0;
    for (int i = 1; i < n; i++) {
        if (doubled.substring(i, i + n).compareTo(doubled.substring(best, best + n)) < 0) {
            best = i;
        }
    }
    return s.substring(best) + s.substring(0, best);
}
```

### Suffix Comparison

```java
// Compare two suffixes efficiently using string hashing
// Find longest common prefix (LCP) of two suffixes using binary search + hash
int lcp(RollingHash rh, int i, int j, int n) {
    int lo = 0, hi = Math.min(n - i, n - j);
    while (lo < hi) {
        int mid = (lo + hi + 1) / 2;
        if (rh.getHash(i, i + mid - 1).equals(rh.getHash(j, j + mid - 1))) {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    return lo;
}
```

---

## Trick 5: Handling Unicode and Special Characters

### ASCII Frequency Array

```java
// For problems with only lowercase letters
int[] freq = new int[26];   // index: c - 'a'

// For problems with any printable ASCII
int[] freq = new int[128];  // direct indexing

// For problems with any byte
int[] freq = new int[256];  // direct indexing
```

### String to Integer Safely

```java
// Handle potential overflow when building numbers from strings
long safeParseInt(String s, int start, int end) {
    long num = 0;
    int sign = 1;
    int i = start;

    if (i < end && (s.charAt(i) == '+' || s.charAt(i) == '-')) {
        sign = (s.charAt(i) == '-') ? -1 : 1;
        i++;
    }

    while (i < end && Character.isDigit(s.charAt(i))) {
        // Check overflow BEFORE multiplication
        if (num > (Long.MAX_VALUE - (s.charAt(i) - '0')) / 10) {
            return (sign == 1) ? Long.MAX_VALUE : Long.MIN_VALUE;
        }
        num = num * 10 + (s.charAt(i) - '0');
        i++;
    }
    return num * sign;
}
```

### UTF-8 Awareness

```java
// In competitive programming / interviews, strings are usually ASCII
// But know these basics:

// Check if string is valid UTF-8 (LC 393)
boolean validUtf8(int[] data) {
    int remaining = 0; // bytes remaining in current character

    for (int b : data) {
        if (remaining == 0) {
            if ((b >> 7) == 0) remaining = 0;       // 1-byte char: 0xxxxxxx
            else if ((b >> 5) == 0b110) remaining = 1; // 2-byte: 110xxxxx
            else if ((b >> 4) == 0b1110) remaining = 2; // 3-byte: 1110xxxx
            else if ((b >> 3) == 0b11110) remaining = 3; // 4-byte: 11110xxx
            else return false;
        } else {
            if ((b >> 6) != 0b10) return false; // continuation: 10xxxxxx
            remaining--;
        }
    }
    return remaining == 0;
}
```

---

## Trick 6: Monotone Stack for Lexicographic Problems

### Remove K Digits to Get Smallest Number (LC 402)

```java
String removeKdigits(String num, int k) {
    StringBuilder result = new StringBuilder(); // acts as a stack

    for (char c : num.toCharArray()) {
        // Remove larger digits from stack when we have removals left
        while (result.length() > 0 && k > 0 && result.charAt(result.length() - 1) > c) {
            result.deleteCharAt(result.length() - 1);
            k--;
        }
        result.append(c);
    }

    // Remove remaining from the end
    while (k > 0) { result.deleteCharAt(result.length() - 1); k--; }

    // Remove leading zeros
    int start = 0;
    while (start < result.length() && result.charAt(start) == '0') start++;

    String ans = result.substring(start);
    return ans.isEmpty() ? "0" : ans;
}
```

### Pattern: Building Lexicographically Smallest/Largest String

```java
// Generic template: build smallest string by removing characters
String buildSmallest(String s /* , constraints */) {
    StringBuilder stack = new StringBuilder();
    int removals = 0; /* allowed removals */

    for (int i = 0; i < s.length(); i++) {
        while (stack.length() > 0 && removals > 0 && stack.charAt(stack.length() - 1) > s.charAt(i)) {
            stack.deleteCharAt(stack.length() - 1);
            removals--;
        }
        stack.append(s.charAt(i));
    }
    // Handle remaining removals
    while (removals > 0) { stack.deleteCharAt(stack.length() - 1); removals--; }
    return stack.toString();
}
```

---

## Trick 7: Bit Manipulation for String Problems

### Character Set as Bitmask

```java
// Represent lowercase character presence as a 26-bit mask
int charMask(String s) {
    int mask = 0;
    for (char c : s.toCharArray()) mask |= (1 << (c - 'a'));
    return mask;
}

// Check if two strings share any characters
boolean shareChars(String a, String b) {
    return (charMask(a) & charMask(b)) != 0;
}

// Maximum product of lengths of two words with no common letters (LC 318)
int maxProduct(String[] words) {
    int n = words.length;
    int[] masks = new int[n];
    for (int i = 0; i < n; i++) masks[i] = charMask(words[i]);

    int result = 0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if ((masks[i] & masks[j]) == 0) {
                result = Math.max(result, words[i].length() * words[j].length());
            }
        }
    }
    return result;
}
```

---

## Trick 8: Two-Pointer Techniques for Strings

### Palindrome Check with Skipping

```java
// Valid Palindrome II: can remove at most one character
boolean validPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        if (s.charAt(l) != s.charAt(r)) {
            // Try removing either character
            return isPalindrome(s, l + 1, r) || isPalindrome(s, l, r - 1);
        }
        l++; r--;
    }
    return true;
}

boolean isPalindrome(String s, int l, int r) {
    while (l < r) {
        if (s.charAt(l++) != s.charAt(r--)) return false;
    }
    return true;
}
```

### Interleaving Strings Check

```java
// Check if c is an interleaving of a and b
boolean isInterleave(String a, String b, String c) {
    int m = a.length(), n = b.length();
    if (m + n != c.length()) return false;

    // DP: dp[i][j] = can a[0..i-1] and b[0..j-1] form c[0..i+j-1]?
    boolean[][] dp = new boolean[m + 1][n + 1];
    dp[0][0] = true;

    for (int i = 0; i <= m; i++) {
        for (int j = 0; j <= n; j++) {
            if (i > 0 && a.charAt(i-1) == c.charAt(i+j-1)) dp[i][j] = dp[i][j] || dp[i-1][j];
            if (j > 0 && b.charAt(j-1) == c.charAt(i+j-1)) dp[i][j] = dp[i][j] || dp[i][j-1];
        }
    }
    return dp[m][n];
}
```

---

## Trick 9: Trie for String Problems (Quick Template)

```java
class TrieNode {
    TrieNode[] children = new TrieNode[26];
    boolean isEnd = false;
    // Add extra fields as needed: count, word reference, etc.
}

class Trie {
    private final TrieNode root = new TrieNode();

    public Trie() {}

    public void insert(String word) {
        TrieNode node = root;
        for (char c : word.toCharArray()) {
            int idx = c - 'a';
            if (node.children[idx] == null) {
                node.children[idx] = new TrieNode();
            }
            node = node.children[idx];
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        TrieNode node = find(word);
        return node != null && node.isEnd;
    }

    public boolean startsWith(String prefix) {
        return find(prefix) != null;
    }

    private TrieNode find(String s) {
        TrieNode node = root;
        for (char c : s.toCharArray()) {
            int idx = c - 'a';
            if (node.children[idx] == null) return null;
            node = node.children[idx];
        }
        return node;
    }
}
```

---

## Trick 10: String Builder Pattern (Avoiding O(n^2) Concatenation)

### The Problem

```java
// BAD: O(n^2) due to repeated copying (Java String is immutable)
String result = "";
for (int i = 0; i < n; i++) {
    result = result + someString; // creates new string each time!
}

// GOOD: O(n) amortized with StringBuilder
StringBuilder sb = new StringBuilder(expectedSize); // initial capacity is optional but helpful
for (int i = 0; i < n; i++) {
    sb.append(someString); // appends in place (amortized O(1))
}
String built = sb.toString();
```

### When Building Complex Strings

```java
// Use StringBuilder (or StringJoiner / String.join) for complex formatting
String buildComplex(int[] nums) {
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < nums.length; i++) {
        if (i > 0) sb.append(",");
        sb.append(nums[i]);
    }
    return sb.toString();
}

// Or pre-calculate size and pass it as the initial capacity
String buildEfficient(List<String> parts) {
    int totalLen = 0;
    for (String p : parts) totalLen += p.length();

    StringBuilder result = new StringBuilder(totalLen);
    for (String p : parts) result.append(p);
    return result.toString();
}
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
