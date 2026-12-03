# Dynamic Programming - Two Sequence DP (String DP)

## Pattern: Two Sequences

State: `dp[i][j]` = answer for first i elements of seq1 and first j elements of seq2

---

## Problem 1: Longest Common Subsequence (LC 1143)

**State**: dp[i][j] = LCS length of s1[0..i-1] and s2[0..j-1]
**Transition**:
- If s1[i-1] == s2[j-1]: dp[i][j] = dp[i-1][j-1] + 1
- Else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])

```cpp
class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        int m = text1.size(), n = text2.size();
        vector<int> dp(n + 1, 0);
        
        for (int i = 1; i <= m; i++) {
            int prev = 0;
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (text1[i-1] == text2[j-1]) {
                    dp[j] = prev + 1;
                } else {
                    dp[j] = max(dp[j], dp[j-1]);
                }
                prev = temp;
            }
        }
        return dp[n];
    }
};
```

---

## Problem 2: Edit Distance (LC 72)

**State**: dp[i][j] = min operations to convert word1[0..i-1] to word2[0..j-1]
**Transition**:
- Match: dp[i][j] = dp[i-1][j-1]
- Insert: dp[i][j] = dp[i][j-1] + 1
- Delete: dp[i][j] = dp[i-1][j] + 1
- Replace: dp[i][j] = dp[i-1][j-1] + 1

```cpp
class Solution {
public:
    int minDistance(string word1, string word2) {
        int m = word1.size(), n = word2.size();
        vector<int> dp(n + 1);
        for (int j = 0; j <= n; j++) dp[j] = j;
        
        for (int i = 1; i <= m; i++) {
            int prev = dp[0];
            dp[0] = i;
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (word1[i-1] == word2[j-1]) {
                    dp[j] = prev;
                } else {
                    dp[j] = 1 + min({prev, dp[j], dp[j-1]});
                }
                prev = temp;
            }
        }
        return dp[n];
    }
};
```

---

## Problem 3: Longest Common Substring

**State**: dp[i][j] = length of longest common substring ending at s1[i-1] and s2[j-1]
**Transition**: If match: dp[i][j] = dp[i-1][j-1] + 1; Else: 0

```cpp
int longestCommonSubstring(string s1, string s2) {
    int m = s1.size(), n = s2.size();
    vector<int> dp(n + 1, 0);
    int maxLen = 0;
    
    for (int i = 1; i <= m; i++) {
        for (int j = n; j >= 1; j--) { // reverse to avoid overwriting
            if (s1[i-1] == s2[j-1]) {
                dp[j] = dp[j-1] + 1; // need prev row's dp[j-1]
                maxLen = max(maxLen, dp[j]);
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

```cpp
class Solution {
public:
    int numDistinct(string s, string t) {
        int m = s.size(), n = t.size();
        vector<unsigned long long> dp(n + 1, 0);
        dp[0] = 1;
        
        for (int i = 1; i <= m; i++) {
            for (int j = n; j >= 1; j--) { // reverse to preserve previous row values
                if (s[i-1] == t[j-1]) {
                    dp[j] += dp[j-1];
                }
            }
        }
        return dp[n];
    }
};
```

---

## Problem 5: Interleaving String (LC 97)

**State**: dp[i][j] = can s1[0..i-1] and s2[0..j-1] interleave to form s3[0..i+j-1]?

```cpp
class Solution {
public:
    bool isInterleave(string s1, string s2, string s3) {
        int m = s1.size(), n = s2.size();
        if (m + n != s3.size()) return false;
        
        vector<bool> dp(n + 1, false);
        for (int i = 0; i <= m; i++) {
            for (int j = 0; j <= n; j++) {
                if (i == 0 && j == 0) dp[j] = true;
                else if (i == 0) dp[j] = dp[j-1] && s2[j-1] == s3[j-1];
                else if (j == 0) dp[j] = dp[j] && s1[i-1] == s3[i-1];
                else dp[j] = (dp[j] && s1[i-1] == s3[i+j-1]) || 
                             (dp[j-1] && s2[j-1] == s3[i+j-1]);
            }
        }
        return dp[n];
    }
};
```

---

## Problem 6: Wildcard Matching (LC 44)

**State**: dp[i][j] = does s[0..i-1] match p[0..j-1]?
**Transition**:
- p[j-1] == '?': dp[i][j] = dp[i-1][j-1]
- p[j-1] == '*': dp[i][j] = dp[i-1][j] (match one more) || dp[i][j-1] (match empty)
- Else: dp[i][j] = dp[i-1][j-1] && s[i-1] == p[j-1]

```cpp
class Solution {
public:
    bool isMatch(string s, string p) {
        int m = s.size(), n = p.size();
        vector<bool> dp(n + 1, false);
        dp[0] = true;
        for (int j = 1; j <= n && p[j-1] == '*'; j++) dp[j] = true;
        
        for (int i = 1; i <= m; i++) {
            bool prev = dp[0];
            dp[0] = false;
            for (int j = 1; j <= n; j++) {
                bool temp = dp[j];
                if (p[j-1] == '*') {
                    dp[j] = dp[j] || dp[j-1]; // match one more || match empty
                } else if (p[j-1] == '?' || s[i-1] == p[j-1]) {
                    dp[j] = prev;
                } else {
                    dp[j] = false;
                }
                prev = temp;
            }
        }
        return dp[n];
    }
};
```

---

## Problem 7: Regular Expression Matching (LC 10)

**State**: dp[i][j] = does s[0..i-1] match p[0..j-1]?
**Key**: '*' means zero or more of the preceding character

```cpp
class Solution {
public:
    bool isMatch(string s, string p) {
        int m = s.size(), n = p.size();
        vector<vector<bool>> dp(m + 1, vector<bool>(n + 1, false));
        dp[0][0] = true;
        
        // Handle patterns like a*, a*b*, etc.
        for (int j = 2; j <= n; j++) {
            if (p[j-1] == '*') dp[0][j] = dp[0][j-2];
        }
        
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (p[j-1] == '*') {
                    dp[i][j] = dp[i][j-2]; // zero occurrences
                    if (p[j-2] == '.' || p[j-2] == s[i-1]) {
                        dp[i][j] = dp[i][j] || dp[i-1][j]; // one more occurrence
                    }
                } else if (p[j-1] == '.' || p[j-1] == s[i-1]) {
                    dp[i][j] = dp[i-1][j-1];
                }
            }
        }
        return dp[m][n];
    }
};
```

---

## Problem 8: Shortest Common Supersequence (LC 1092)

**Approach**: Find LCS, then construct supersequence by merging both strings using LCS.

```cpp
class Solution {
public:
    string shortestCommonSupersequence(string str1, string str2) {
        int m = str1.size(), n = str2.size();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
        
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = (str1[i-1] == str2[j-1]) ? 
                    dp[i-1][j-1] + 1 : max(dp[i-1][j], dp[i][j-1]);
        
        // Reconstruct
        string result;
        int i = m, j = n;
        while (i > 0 && j > 0) {
            if (str1[i-1] == str2[j-1]) {
                result += str1[i-1];
                i--; j--;
            } else if (dp[i-1][j] > dp[i][j-1]) {
                result += str1[i-1];
                i--;
            } else {
                result += str2[j-1];
                j--;
            }
        }
        while (i > 0) result += str1[--i];
        while (j > 0) result += str2[--j];
        
        reverse(result.begin(), result.end());
        return result;
    }
};
```

---

## Problem 9: Minimum ASCII Delete Sum (LC 712)

**State**: dp[i][j] = min ASCII sum of deleted chars to make s1[0..i-1] and s2[0..j-1] equal

```cpp
class Solution {
public:
    int minimumDeleteSum(string s1, string s2) {
        int m = s1.size(), n = s2.size();
        vector<int> dp(n + 1, 0);
        for (int j = 1; j <= n; j++) dp[j] = dp[j-1] + s2[j-1];
        
        for (int i = 1; i <= m; i++) {
            int prev = dp[0];
            dp[0] += s1[i-1];
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (s1[i-1] == s2[j-1]) {
                    dp[j] = prev;
                } else {
                    dp[j] = min(dp[j] + s1[i-1], dp[j-1] + s2[j-1]);
                }
                prev = temp;
            }
        }
        return dp[n];
    }
};
```

---

## Problem 10: Delete Operation for Two Strings (LC 583)

**Insight**: Answer = m + n - 2 * LCS(s1, s2)

```cpp
class Solution {
public:
    int minDistance(string word1, string word2) {
        int m = word1.size(), n = word2.size();
        vector<int> dp(n + 1, 0);
        
        for (int i = 1; i <= m; i++) {
            int prev = 0;
            for (int j = 1; j <= n; j++) {
                int temp = dp[j];
                if (word1[i-1] == word2[j-1]) dp[j] = prev + 1;
                else dp[j] = max(dp[j], dp[j-1]);
                prev = temp;
            }
        }
        return m + n - 2 * dp[n];
    }
};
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
