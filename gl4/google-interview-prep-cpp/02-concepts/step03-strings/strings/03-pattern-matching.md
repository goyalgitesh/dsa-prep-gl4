# Pattern Matching Problems

## Problem 1: Find and Replace Pattern - LC 890

**Difficulty**: Medium  
**Key Concepts**: Bijection mapping, isomorphism

### Problem
Given a list of words and a pattern, find all words that match the pattern. A word matches if there exists a bijection between pattern characters and word characters.

### Approach
For each word, verify that the mapping from pattern to word AND from word to pattern are both consistent (bijection).

### Solution

```cpp
class Solution {
public:
    vector<string> findAndReplacePattern(vector<string>& words, string pattern) {
        vector<string> result;
        for (const string& word : words) {
            if (matches(word, pattern)) {
                result.push_back(word);
            }
        }
        return result;
    }
    
private:
    bool matches(const string& word, const string& pattern) {
        if (word.size() != pattern.size()) return false;
        
        unordered_map<char, char> w2p, p2w; // bidirectional mapping
        
        for (int i = 0; i < word.size(); i++) {
            char w = word[i], p = pattern[i];
            
            if (w2p.count(w) && w2p[w] != p) return false;
            if (p2w.count(p) && p2w[p] != w) return false;
            
            w2p[w] = p;
            p2w[p] = w;
        }
        return true;
    }
};
```

### Alternative: Normalize to canonical form

```cpp
class Solution {
public:
    vector<string> findAndReplacePattern(vector<string>& words, string pattern) {
        vector<string> result;
        string pNorm = normalize(pattern);
        for (const string& word : words) {
            if (normalize(word) == pNorm) {
                result.push_back(word);
            }
        }
        return result;
    }
    
private:
    string normalize(const string& s) {
        unordered_map<char, int> mapping;
        string result;
        int nextId = 0;
        for (char c : s) {
            if (!mapping.count(c)) {
                mapping[c] = nextId++;
            }
            result += to_string(mapping[c]) + ",";
        }
        return result;
    }
};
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

```cpp
class Solution {
public:
    string findReplaceString(string s, vector<int>& indices, 
                             vector<string>& sources, vector<string>& targets) {
        int n = s.size();
        // Map each index to its replacement info
        // replaceAt[i] = {source_idx} if position i has a valid replacement
        vector<int> replaceAt(n, -1);
        
        for (int i = 0; i < indices.size(); i++) {
            int idx = indices[i];
            // Check if source matches at this position
            if (s.substr(idx, sources[i].size()) == sources[i]) {
                replaceAt[idx] = i;
            }
        }
        
        string result;
        int i = 0;
        while (i < n) {
            if (replaceAt[i] >= 0) {
                result += targets[replaceAt[i]];
                i += sources[replaceAt[i]].size();
            } else {
                result += s[i];
                i++;
            }
        }
        return result;
    }
};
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

```cpp
class Solution {
public:
    int numMatchingSubseq(string s, vector<string>& words) {
        // Bucket: for each character, store iterators of words waiting for that char
        vector<vector<pair<int, int>>> buckets(26); // buckets[c] = {(word_idx, pos_in_word)}
        
        for (int i = 0; i < words.size(); i++) {
            buckets[words[i][0] - 'a'].push_back({i, 0});
        }
        
        int count = 0;
        for (char c : s) {
            auto& bucket = buckets[c - 'a'];
            auto waiting = move(bucket);
            bucket.clear(); // important: clear before re-adding
            
            for (auto& [wordIdx, pos] : waiting) {
                pos++;
                if (pos == words[wordIdx].size()) {
                    count++;
                } else {
                    buckets[words[wordIdx][pos] - 'a'].push_back({wordIdx, pos});
                }
            }
        }
        return count;
    }
};
```

### Alternative: Binary Search approach

```cpp
class Solution {
public:
    int numMatchingSubseq(string s, vector<string>& words) {
        // Precompute: for each character, store sorted list of indices in s
        vector<vector<int>> charPositions(26);
        for (int i = 0; i < s.size(); i++) {
            charPositions[s[i] - 'a'].push_back(i);
        }
        
        int count = 0;
        for (const string& word : words) {
            if (isSubsequence(word, charPositions)) count++;
        }
        return count;
    }
    
private:
    bool isSubsequence(const string& word, vector<vector<int>>& charPos) {
        int prev = -1; // last matched position in s
        for (char c : word) {
            auto& positions = charPos[c - 'a'];
            // Find first position > prev using binary search
            auto it = upper_bound(positions.begin(), positions.end(), prev);
            if (it == positions.end()) return false;
            prev = *it;
        }
        return true;
    }
};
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

```cpp
class Solution {
public:
    string longestDupSubstring(string s) {
        int n = s.size();
        int lo = 1, hi = n - 1;
        string result;
        
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            string dup = findDuplicate(s, mid);
            if (!dup.empty()) {
                result = dup;
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return result;
    }
    
private:
    // Check if there's a duplicate substring of given length
    string findDuplicate(const string& s, int len) {
        const long long MOD = (1LL << 61) - 1; // Mersenne prime for fewer collisions
        const long long BASE = 131;
        
        // Compute BASE^len mod MOD
        long long power = 1;
        for (int i = 0; i < len; i++) {
            power = mulmod(power, BASE, MOD);
        }
        
        // Compute hash of first window
        long long hash = 0;
        for (int i = 0; i < len; i++) {
            hash = (mulmod(hash, BASE, MOD) + s[i]) % MOD;
        }
        
        unordered_map<long long, vector<int>> seen; // hash -> starting indices
        seen[hash].push_back(0);
        
        // Slide window
        for (int i = 1; i + len - 1 < s.size(); i++) {
            hash = (mulmod(hash, BASE, MOD) - mulmod(s[i - 1], power, MOD) + s[i + len - 1] + MOD * 2) % MOD;
            
            if (seen.count(hash)) {
                // Verify to handle collisions
                string candidate = s.substr(i, len);
                for (int prevIdx : seen[hash]) {
                    if (s.substr(prevIdx, len) == candidate) {
                        return candidate;
                    }
                }
            }
            seen[hash].push_back(i);
        }
        return "";
    }
    
    // Modular multiplication to avoid overflow with large MOD
    long long mulmod(long long a, long long b, long long mod) {
        return (__int128)a * b % mod;
    }
};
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

```cpp
class Solution {
public:
    string shortestPalindrome(string s) {
        if (s.empty()) return s;
        
        string rev = s;
        reverse(rev.begin(), rev.end());
        
        // Concatenate with separator to avoid overlap
        string concat = s + "#" + rev;
        
        // Compute KMP failure function
        int n = concat.size();
        vector<int> lps(n, 0);
        int len = 0, i = 1;
        
        while (i < n) {
            if (concat[i] == concat[len]) {
                lps[i++] = ++len;
            } else {
                if (len != 0) {
                    len = lps[len - 1];
                } else {
                    lps[i++] = 0;
                }
            }
        }
        
        // lps.back() = length of longest palindromic prefix
        int palindromeLen = lps.back();
        
        // Prepend reverse of suffix after the palindromic prefix
        string prefix = rev.substr(0, s.size() - palindromeLen);
        return prefix + s;
    }
};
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

```cpp
class Solution {
public:
    bool isMatch(string s, string p) {
        int m = s.size(), n = p.size();
        // dp[i][j] = does s[0..i-1] match p[0..j-1]?
        vector<vector<bool>> dp(m + 1, vector<bool>(n + 1, false));
        dp[0][0] = true;
        
        // Fill first row: empty string can match patterns like "a*b*c*"
        for (int j = 1; j <= n; j++) {
            if (p[j - 1] == '*') {
                dp[0][j] = dp[0][j - 2]; // * matches zero occurrences
            }
        }
        
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (p[j - 1] == '*') {
                    // Case 1: * matches zero of preceding element
                    dp[i][j] = dp[i][j - 2];
                    
                    // Case 2: * matches one or more - check if preceding matches s[i-1]
                    if (p[j - 2] == '.' || p[j - 2] == s[i - 1]) {
                        dp[i][j] = dp[i][j] || dp[i - 1][j];
                    }
                } else if (p[j - 1] == '.' || p[j - 1] == s[i - 1]) {
                    dp[i][j] = dp[i - 1][j - 1];
                }
            }
        }
        return dp[m][n];
    }
};
```

### Solution (Top-down with memoization - often cleaner in interviews)

```cpp
class Solution {
public:
    bool isMatch(string s, string p) {
        memo.assign(s.size() + 1, vector<int>(p.size() + 1, -1));
        return dp(s, p, 0, 0);
    }
    
private:
    vector<vector<int>> memo;
    
    bool dp(const string& s, const string& p, int i, int j) {
        if (j == p.size()) return i == s.size();
        if (memo[i][j] != -1) return memo[i][j];
        
        bool firstMatch = (i < s.size() && (p[j] == '.' || p[j] == s[i]));
        
        bool result;
        if (j + 1 < p.size() && p[j + 1] == '*') {
            // Star: either skip (zero match) or consume one char and stay
            result = dp(s, p, i, j + 2) ||            // zero matches
                     (firstMatch && dp(s, p, i + 1, j)); // one+ matches
        } else {
            result = firstMatch && dp(s, p, i + 1, j + 1);
        }
        
        return memo[i][j] = result;
    }
};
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
