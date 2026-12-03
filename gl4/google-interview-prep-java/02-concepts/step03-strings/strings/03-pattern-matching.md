# Pattern Matching Problems

## Problem 1: Find and Replace Pattern - LC 890

**Difficulty**: Medium  
**Key Concepts**: Bijection mapping, isomorphism

### Problem
Given a list of words and a pattern, find all words that match the pattern. A word matches if there exists a bijection between pattern characters and word characters.

### Approach
For each word, verify that the mapping from pattern to word AND from word to pattern are both consistent (bijection).

### Solution

```java
class Solution {
    public List<String> findAndReplacePattern(String[] words, String pattern) {
        List<String> result = new ArrayList<>();
        for (String word : words) {
            if (matches(word, pattern)) {
                result.add(word);
            }
        }
        return result;
    }

    private boolean matches(String word, String pattern) {
        if (word.length() != pattern.length()) return false;

        Map<Character, Character> w2p = new HashMap<>(), p2w = new HashMap<>(); // bidirectional mapping

        for (int i = 0; i < word.length(); i++) {
            char w = word.charAt(i), p = pattern.charAt(i);

            if (w2p.containsKey(w) && w2p.get(w) != p) return false;
            if (p2w.containsKey(p) && p2w.get(p) != w) return false;

            w2p.put(w, p);
            p2w.put(p, w);
        }
        return true;
    }
}
```

### Alternative: Normalize to canonical form

```java
class Solution {
    public List<String> findAndReplacePattern(String[] words, String pattern) {
        List<String> result = new ArrayList<>();
        String pNorm = normalize(pattern);
        for (String word : words) {
            if (normalize(word).equals(pNorm)) {
                result.add(word);
            }
        }
        return result;
    }

    private String normalize(String s) {
        Map<Character, Integer> mapping = new HashMap<>();
        StringBuilder result = new StringBuilder();
        int nextId = 0;
        for (char c : s.toCharArray()) {
            if (!mapping.containsKey(c)) {
                mapping.put(c, nextId++);
            }
            result.append(mapping.get(c)).append(",");
        }
        return result.toString();
    }
}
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

```java
class Solution {
    public String findReplaceString(String s, int[] indices,
                                    String[] sources, String[] targets) {
        int n = s.length();
        // Map each index to its replacement info
        // replaceAt[i] = {source_idx} if position i has a valid replacement
        int[] replaceAt = new int[n];
        Arrays.fill(replaceAt, -1);

        for (int i = 0; i < indices.length; i++) {
            int idx = indices[i];
            // Check if source matches at this position
            if (s.startsWith(sources[i], idx)) {
                replaceAt[idx] = i;
            }
        }

        StringBuilder result = new StringBuilder();
        int i = 0;
        while (i < n) {
            if (replaceAt[i] >= 0) {
                result.append(targets[replaceAt[i]]);
                i += sources[replaceAt[i]].length();
            } else {
                result.append(s.charAt(i));
                i++;
            }
        }
        return result.toString();
    }
}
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

```java
class Solution {
    @SuppressWarnings("unchecked")
    public int numMatchingSubseq(String s, String[] words) {
        // Bucket: for each character, store the words waiting for that char
        List<int[]>[] buckets = new List[26]; // buckets[c] = {(word_idx, pos_in_word)}
        for (int c = 0; c < 26; c++) buckets[c] = new ArrayList<>();

        for (int i = 0; i < words.length; i++) {
            buckets[words[i].charAt(0) - 'a'].add(new int[]{i, 0});
        }

        int count = 0;
        for (char c : s.toCharArray()) {
            List<int[]> waiting = buckets[c - 'a'];
            buckets[c - 'a'] = new ArrayList<>(); // important: start a fresh bucket before re-adding

            for (int[] w : waiting) {
                int wordIdx = w[0], pos = w[1];
                pos++;
                if (pos == words[wordIdx].length()) {
                    count++;
                } else {
                    buckets[words[wordIdx].charAt(pos) - 'a'].add(new int[]{wordIdx, pos});
                }
            }
        }
        return count;
    }
}
```

### Alternative: Binary Search approach

```java
class Solution {
    @SuppressWarnings("unchecked")
    public int numMatchingSubseq(String s, String[] words) {
        // Precompute: for each character, store sorted list of indices in s
        List<Integer>[] charPositions = new List[26];
        for (int c = 0; c < 26; c++) charPositions[c] = new ArrayList<>();
        for (int i = 0; i < s.length(); i++) {
            charPositions[s.charAt(i) - 'a'].add(i);
        }

        int count = 0;
        for (String word : words) {
            if (isSubsequence(word, charPositions)) count++;
        }
        return count;
    }

    private boolean isSubsequence(String word, List<Integer>[] charPos) {
        int prev = -1; // last matched position in s
        for (char c : word.toCharArray()) {
            List<Integer> positions = charPos[c - 'a'];
            // Find first position > prev using binary search (upperBound)
            int idx = upperBound(positions, prev);
            if (idx == positions.size()) return false;
            prev = positions.get(idx);
        }
        return true;
    }

    // first index with positions.get(idx) > target (Collections.binarySearch has no upperBound semantics)
    private int upperBound(List<Integer> positions, int target) {
        int lo = 0, hi = positions.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (positions.get(mid) <= target) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
}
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

```java
class Solution {
    public String longestDupSubstring(String s) {
        int n = s.length();
        int lo = 1, hi = n - 1;
        String result = "";

        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            String dup = findDuplicate(s, mid);
            if (!dup.isEmpty()) {
                result = dup;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return result;
    }

    // Check if there's a duplicate substring of given length
    private String findDuplicate(String s, int len) {
        final long MOD = (1L << 61) - 1; // Mersenne prime for fewer collisions
        final long BASE = 131;

        // Compute BASE^len mod MOD
        long power = 1;
        for (int i = 0; i < len; i++) {
            power = mulmod(power, BASE, MOD);
        }

        // Compute hash of first window
        long hash = 0;
        for (int i = 0; i < len; i++) {
            hash = (mulmod(hash, BASE, MOD) + s.charAt(i)) % MOD;
        }

        Map<Long, List<Integer>> seen = new HashMap<>(); // hash -> starting indices
        seen.computeIfAbsent(hash, k -> new ArrayList<>()).add(0);

        // Slide window
        for (int i = 1; i + len - 1 < s.length(); i++) {
            hash = (mulmod(hash, BASE, MOD) - mulmod(s.charAt(i - 1), power, MOD) + s.charAt(i + len - 1) + MOD * 2) % MOD;

            if (seen.containsKey(hash)) {
                // Verify to handle collisions
                String candidate = s.substring(i, i + len);
                for (int prevIdx : seen.get(hash)) {
                    if (s.startsWith(candidate, prevIdx)) {
                        return candidate;
                    }
                }
            }
            seen.computeIfAbsent(hash, k -> new ArrayList<>()).add(i);
        }
        return "";
    }

    // Modular multiplication to avoid overflow with large MOD
    // (Java has no __int128: use Math.multiplyHigh and fold, valid because MOD = 2^61 - 1)
    private long mulmod(long a, long b, long mod) {
        long hi = Math.multiplyHigh(a, b), lo = a * b;
        long r = (lo & mod) + ((hi << 3) | (lo >>> 61));   // 2^61 ≡ 1 (mod 2^61 - 1)
        return r >= mod ? r - mod : r;
    }
}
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

```java
class Solution {
    public String shortestPalindrome(String s) {
        if (s.isEmpty()) return s;

        String rev = new StringBuilder(s).reverse().toString();

        // Concatenate with separator to avoid overlap
        String concat = s + "#" + rev;

        // Compute KMP failure function
        int n = concat.length();
        int[] lps = new int[n];
        int len = 0, i = 1;

        while (i < n) {
            if (concat.charAt(i) == concat.charAt(len)) {
                lps[i++] = ++len;
            } else {
                if (len != 0) {
                    len = lps[len - 1];
                } else {
                    lps[i++] = 0;
                }
            }
        }

        // lps[n - 1] = length of longest palindromic prefix
        int palindromeLen = lps[n - 1];

        // Prepend reverse of suffix after the palindromic prefix
        String prefix = rev.substring(0, s.length() - palindromeLen);
        return prefix + s;
    }
}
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

```java
class Solution {
    public boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        // dp[i][j] = does s[0..i-1] match p[0..j-1]?
        boolean[][] dp = new boolean[m + 1][n + 1];
        dp[0][0] = true;

        // Fill first row: empty string can match patterns like "a*b*c*"
        for (int j = 1; j <= n; j++) {
            if (p.charAt(j - 1) == '*') {
                dp[0][j] = dp[0][j - 2]; // * matches zero occurrences
            }
        }

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (p.charAt(j - 1) == '*') {
                    // Case 1: * matches zero of preceding element
                    dp[i][j] = dp[i][j - 2];

                    // Case 2: * matches one or more - check if preceding matches s[i-1]
                    if (p.charAt(j - 2) == '.' || p.charAt(j - 2) == s.charAt(i - 1)) {
                        dp[i][j] = dp[i][j] || dp[i - 1][j];
                    }
                } else if (p.charAt(j - 1) == '.' || p.charAt(j - 1) == s.charAt(i - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                }
            }
        }
        return dp[m][n];
    }
}
```

### Solution (Top-down with memoization - often cleaner in interviews)

```java
class Solution {
    private int[][] memo;

    public boolean isMatch(String s, String p) {
        memo = new int[s.length() + 1][p.length() + 1];
        for (int[] row : memo) Arrays.fill(row, -1);
        return dp(s, p, 0, 0);
    }

    private boolean dp(String s, String p, int i, int j) {
        if (j == p.length()) return i == s.length();
        if (memo[i][j] != -1) return memo[i][j] == 1;

        boolean firstMatch = (i < s.length() && (p.charAt(j) == '.' || p.charAt(j) == s.charAt(i)));

        boolean result;
        if (j + 1 < p.length() && p.charAt(j + 1) == '*') {
            // Star: either skip (zero match) or consume one char and stay
            result = dp(s, p, i, j + 2) ||            // zero matches
                     (firstMatch && dp(s, p, i + 1, j)); // one+ matches
        } else {
            result = firstMatch && dp(s, p, i + 1, j + 1);
        }

        memo[i][j] = result ? 1 : 0;
        return result;
    }
}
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
