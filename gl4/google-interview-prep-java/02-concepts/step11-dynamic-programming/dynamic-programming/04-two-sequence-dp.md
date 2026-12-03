# Dynamic Programming - Two Sequence DP (String DP)

## Pattern: Two Sequences

State: `dp[i][j]` = answer for first i elements of seq1 and first j elements of seq2

---

## Problem 1: Longest Common Subsequence (LC 1143)

**State**: dp[i][j] = LCS length of s1[0..i-1] and s2[0..j-1]
**Transition**:
- If s1[i-1] == s2[j-1]: dp[i][j] = dp[i-1][j-1] + 1
- Else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])

```java
class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[] dp = new int[n + 1];
        
        for (int i = 1; i <= m; i++) {
            int prev = 0;
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (text1.charAt(i-1) == text2.charAt(j-1)) {
                    dp[j] = prev + 1;
                } else {
                    dp[j] = Math.max(dp[j], dp[j-1]);
                }
                prev = temp;
            }
        }
        return dp[n];
    }
}
```

---

## Problem 2: Edit Distance (LC 72)

**State**: dp[i][j] = min operations to convert word1[0..i-1] to word2[0..j-1]
**Transition**:
- Match: dp[i][j] = dp[i-1][j-1]
- Insert: dp[i][j] = dp[i][j-1] + 1
- Delete: dp[i][j] = dp[i-1][j] + 1
- Replace: dp[i][j] = dp[i-1][j-1] + 1

```java
class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[] dp = new int[n + 1];
        for (int j = 0; j <= n; j++) dp[j] = j;
        
        for (int i = 1; i <= m; i++) {
            int prev = dp[0];
            dp[0] = i;
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (word1.charAt(i-1) == word2.charAt(j-1)) {
                    dp[j] = prev;
                } else {
                    dp[j] = 1 + Math.min(Math.min(prev, dp[j]), dp[j-1]);
                }
                prev = temp;
            }
        }
        return dp[n];
    }
}
```

---

## Problem 3: Longest Common Substring

**State**: dp[i][j] = length of longest common substring ending at s1[i-1] and s2[j-1]
**Transition**: If match: dp[i][j] = dp[i-1][j-1] + 1; Else: 0

```java
static int longestCommonSubstring(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    int[] dp = new int[n + 1];
    int maxLen = 0;
    
    for (int i = 1; i <= m; i++) {
        for (int j = n; j >= 1; j--) { // reverse to avoid overwriting
            if (s1.charAt(i-1) == s2.charAt(j-1)) {
                dp[j] = dp[j-1] + 1; // need prev row's dp[j-1]
                maxLen = Math.max(maxLen, dp[j]);
            } else {
                dp[j] = 0;
            }
        }
    }
    return maxLen;
}
```

---

## Problem 4: Distinct Subsequences (LC 115)

**State**: dp[i][j] = number of ways s[0..i-1] contains t[0..j-1] as subsequence
**Transition**:
- Skip s[i-1]: dp[i][j] = dp[i-1][j]
- Use s[i-1] (if match): dp[i][j] += dp[i-1][j-1]

```java
class Solution {
    public int numDistinct(String s, String t) {
        int m = s.length(), n = t.length();
        // Java has no unsigned 64-bit type: long wraps as signed; LC guarantees the answer fits in int
        long[] dp = new long[n + 1];
        dp[0] = 1;
        
        for (int i = 1; i <= m; i++) {
            for (int j = n; j >= 1; j--) { // reverse to preserve previous row values
                if (s.charAt(i-1) == t.charAt(j-1)) {
                    dp[j] += dp[j-1];
                }
            }
        }
        return (int) dp[n];
    }
}
```

---

## Problem 5: Interleaving String (LC 97)

**State**: dp[i][j] = can s1[0..i-1] and s2[0..j-1] interleave to form s3[0..i+j-1]?

```java
class Solution {
    public boolean isInterleave(String s1, String s2, String s3) {
        int m = s1.length(), n = s2.length();
        if (m + n != s3.length()) return false;
        
        boolean[] dp = new boolean[n + 1];
        for (int i = 0; i <= m; i++) {
            for (int j = 0; j <= n; j++) {
                if (i == 0 && j == 0) dp[j] = true;
                else if (i == 0) dp[j] = dp[j-1] && s2.charAt(j-1) == s3.charAt(j-1);
                else if (j == 0) dp[j] = dp[j] && s1.charAt(i-1) == s3.charAt(i-1);
                else dp[j] = (dp[j] && s1.charAt(i-1) == s3.charAt(i+j-1)) || 
                             (dp[j-1] && s2.charAt(j-1) == s3.charAt(i+j-1));
            }
        }
        return dp[n];
    }
}
```

---

## Problem 6: Wildcard Matching (LC 44)

**State**: dp[i][j] = does s[0..i-1] match p[0..j-1]?
**Transition**:
- p[j-1] == '?': dp[i][j] = dp[i-1][j-1]
- p[j-1] == '*': dp[i][j] = dp[i-1][j] (match one more) || dp[i][j-1] (match empty)
- Else: dp[i][j] = dp[i-1][j-1] && s[i-1] == p[j-1]

```java
class Solution {
    public boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        boolean[] dp = new boolean[n + 1];
        dp[0] = true;
        for (int j = 1; j <= n && p.charAt(j-1) == '*'; j++) dp[j] = true;
        
        for (int i = 1; i <= m; i++) {
            boolean prev = dp[0];
            dp[0] = false;
            for (int j = 1; j <= n; j++) {
                boolean temp = dp[j];
                if (p.charAt(j-1) == '*') {
                    dp[j] = dp[j] || dp[j-1]; // match one more || match empty
                } else if (p.charAt(j-1) == '?' || s.charAt(i-1) == p.charAt(j-1)) {
                    dp[j] = prev;
                } else {
                    dp[j] = false;
                }
                prev = temp;
            }
        }
        return dp[n];
    }
}
```

---

## Problem 7: Regular Expression Matching (LC 10)

**State**: dp[i][j] = does s[0..i-1] match p[0..j-1]?
**Key**: '*' means zero or more of the preceding character

```java
class Solution {
    public boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        boolean[][] dp = new boolean[m + 1][n + 1];
        dp[0][0] = true;
        
        // Handle patterns like a*, a*b*, etc.
        for (int j = 2; j <= n; j++) {
            if (p.charAt(j-1) == '*') dp[0][j] = dp[0][j-2];
        }
        
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (p.charAt(j-1) == '*') {
                    dp[i][j] = dp[i][j-2]; // zero occurrences
                    if (p.charAt(j-2) == '.' || p.charAt(j-2) == s.charAt(i-1)) {
                        dp[i][j] = dp[i][j] || dp[i-1][j]; // one more occurrence
                    }
                } else if (p.charAt(j-1) == '.' || p.charAt(j-1) == s.charAt(i-1)) {
                    dp[i][j] = dp[i-1][j-1];
                }
            }
        }
        return dp[m][n];
    }
}
```

---

## Problem 8: Shortest Common Supersequence (LC 1092)

**Approach**: Find LCS, then construct supersequence by merging both strings using LCS.

```java
class Solution {
    public String shortestCommonSupersequence(String str1, String str2) {
        int m = str1.length(), n = str2.length();
        int[][] dp = new int[m + 1][n + 1];
        
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = (str1.charAt(i-1) == str2.charAt(j-1)) ? 
                    dp[i-1][j-1] + 1 : Math.max(dp[i-1][j], dp[i][j-1]);
        
        // Reconstruct
        StringBuilder result = new StringBuilder();
        int i = m, j = n;
        while (i > 0 && j > 0) {
            if (str1.charAt(i-1) == str2.charAt(j-1)) {
                result.append(str1.charAt(i-1));
                i--; j--;
            } else if (dp[i-1][j] > dp[i][j-1]) {
                result.append(str1.charAt(i-1));
                i--;
            } else {
                result.append(str2.charAt(j-1));
                j--;
            }
        }
        while (i > 0) result.append(str1.charAt(--i));
        while (j > 0) result.append(str2.charAt(--j));
        
        return result.reverse().toString();
    }
}
```

---

## Problem 9: Minimum ASCII Delete Sum (LC 712)

**State**: dp[i][j] = min ASCII sum of deleted chars to make s1[0..i-1] and s2[0..j-1] equal

```java
class Solution {
    public int minimumDeleteSum(String s1, String s2) {
        int m = s1.length(), n = s2.length();
        int[] dp = new int[n + 1];
        for (int j = 1; j <= n; j++) dp[j] = dp[j-1] + s2.charAt(j-1);
        
        for (int i = 1; i <= m; i++) {
            int prev = dp[0];
            dp[0] += s1.charAt(i-1);
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (s1.charAt(i-1) == s2.charAt(j-1)) {
                    dp[j] = prev;
                } else {
                    dp[j] = Math.min(dp[j] + s1.charAt(i-1), dp[j-1] + s2.charAt(j-1));
                }
                prev = temp;
            }
        }
        return dp[n];
    }
}
```

---

## Problem 10: Delete Operation for Two Strings (LC 583)

**Insight**: Answer = m + n - 2 * LCS(s1, s2)

```java
class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[] dp = new int[n + 1];
        
        for (int i = 1; i <= m; i++) {
            int prev = 0;
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (word1.charAt(i-1) == word2.charAt(j-1)) dp[j] = prev + 1;
                else dp[j] = Math.max(dp[j], dp[j-1]);
                prev = temp;
            }
        }
        return m + n - 2 * dp[n];
    }
}
```

---

## Two-Sequence DP Summary

| Problem | State Meaning | Key Transition |
|---------|--------------|----------------|
| LCS | Length of LCS | Match: diagonal+1; No match: max(up, left) |
| Edit Distance | Min operations | Match: diagonal; Else: 1+min(diag, up, left) |
| Distinct Subseq | Count of subsequences | Skip or use (if match) |
| Interleaving | Feasibility | Take from s1 or s2 |
| Regex/Wildcard | Pattern matching | Special char handling |
| SCS | Reconstruction | LCS + merge |
