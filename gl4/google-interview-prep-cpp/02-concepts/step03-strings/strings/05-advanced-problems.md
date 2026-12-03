# Advanced String Problems

## Problem 1: Special Binary String - LC 761

**Difficulty**: Hard  
**Key Concepts**: Recursion, sorting, balanced parentheses analogy

### Problem
A special binary string has equal 0s and 1s, and every prefix has at least as many 1s as 0s. Given a special binary string, return the lexicographically largest string obtainable by swapping adjacent special substrings.

### Insight
Special binary strings are analogous to valid parentheses: '1' = '(' and '0' = ')'. The problem becomes: given valid parentheses, rearrange top-level groups to get the largest string.

### Approach
1. Find all top-level special substrings (track balance of 1s and 0s)
2. Recursively make each substring as large as possible
3. Sort the top-level substrings in descending order

### Solution

```cpp
class Solution {
public:
    string makeLargestSpecial(string s) {
        if (s.size() <= 2) return s;
        
        vector<string> parts;
        int balance = 0, start = 0;
        
        // Find top-level special substrings
        for (int i = 0; i < s.size(); i++) {
            balance += (s[i] == '1') ? 1 : -1;
            if (balance == 0) {
                // s[start..i] is a top-level special substring
                // Recursively optimize the interior (s[start+1..i-1])
                string inner = makeLargestSpecial(s.substr(start + 1, i - start - 1));
                parts.push_back("1" + inner + "0");
                start = i + 1;
            }
        }
        
        // Sort in descending order for largest lexicographic result
        sort(parts.begin(), parts.end(), greater<string>());
        
        string result;
        for (const string& part : parts) {
            result += part;
        }
        return result;
    }
};
```

### Complexity
- Time: O(n^2) in the worst case (each recursive level processes O(n) characters)
- Space: O(n^2) for recursive string copies

### Key Interview Points
- The analogy to balanced parentheses is the key insight
- Top-level groups can be freely rearranged (they don't overlap)
- Sorting descending gives the lexicographically largest arrangement
- Each special substring starts with '1' and ends with '0'
- Recursive structure: optimize interior, then sort at current level

---

## Problem 2: Group Shifted Strings - LC 249

**Difficulty**: Medium  
**Key Concepts**: Hashing, shift normalization

### Problem
Two strings belong to the same shifting sequence if one can be shifted to become the other (e.g., "abc" -> "bcd" -> "cde"). Group strings by their shifting sequence.

### Approach
Compute a canonical key for each string based on the differences between consecutive characters (mod 26).

### Solution

```cpp
class Solution {
public:
    vector<vector<string>> groupStrings(vector<string>& strings) {
        unordered_map<string, vector<string>> groups;
        
        for (const string& s : strings) {
            string key = getKey(s);
            groups[key].push_back(s);
        }
        
        vector<vector<string>> result;
        for (auto& [key, group] : groups) {
            result.push_back(move(group));
        }
        return result;
    }
    
private:
    string getKey(const string& s) {
        if (s.size() == 1) return "single";
        
        string key;
        for (int i = 1; i < s.size(); i++) {
            int diff = ((s[i] - s[i - 1]) + 26) % 26; // handle wrap-around
            key += to_string(diff) + ",";
        }
        return key;
    }
};
```

### Complexity
- Time: O(n * k) where n = number of strings, k = average string length
- Space: O(n * k)

### Key Interview Points
- The key insight: two strings are in the same group if their difference arrays are identical
- Must use `(diff + 26) % 26` to handle wrap-around (e.g., 'a' - 'z' = -25 -> 1)
- Edge case: single character strings all belong to one group
- Similar pattern to "Group Anagrams" but with a different key function

---

## Problem 3: Longest Substring with At Least K Repeating Characters - LC 395

**Difficulty**: Medium  
**Key Concepts**: Divide and conquer, sliding window with unique character constraint

### Problem
Find the length of the longest substring where every character appears at least k times.

### Approach 1: Divide and Conquer
If any character in the current window appears fewer than k times, it cannot be part of the answer. Split on that character and recurse on each part.

### Solution (Divide and Conquer)

```cpp
class Solution {
public:
    int longestSubstring(string s, int k) {
        return helper(s, 0, s.size(), k);
    }
    
private:
    int helper(const string& s, int start, int end, int k) {
        if (end - start < k) return 0;
        
        // Count frequencies in [start, end)
        int freq[26] = {};
        for (int i = start; i < end; i++) {
            freq[s[i] - 'a']++;
        }
        
        // Find a character that appears fewer than k times (split point)
        for (int i = start; i < end; i++) {
            if (freq[s[i] - 'a'] < k) {
                // s[i] cannot be in any valid substring - split here
                int left = helper(s, start, i, k);
                
                // Skip consecutive invalid characters
                int j = i + 1;
                while (j < end && freq[s[j] - 'a'] < k) j++;
                
                int right = helper(s, j, end, k);
                return max(left, right);
            }
        }
        
        // All characters appear >= k times
        return end - start;
    }
};
```

### Approach 2: Sliding Window (enumerate unique character count)

```cpp
class Solution {
public:
    int longestSubstring(string s, int k) {
        int n = s.size(), result = 0;
        
        // For each target number of unique characters (1 to 26)
        for (int uniqueTarget = 1; uniqueTarget <= 26; uniqueTarget++) {
            int freq[26] = {};
            int left = 0, uniqueCount = 0, validCount = 0;
            
            for (int right = 0; right < n; right++) {
                int idx = s[right] - 'a';
                if (freq[idx] == 0) uniqueCount++;
                freq[idx]++;
                if (freq[idx] == k) validCount++;
                
                // Shrink window if too many unique characters
                while (uniqueCount > uniqueTarget) {
                    int lidx = s[left] - 'a';
                    if (freq[lidx] == k) validCount--;
                    freq[lidx]--;
                    if (freq[lidx] == 0) uniqueCount--;
                    left++;
                }
                
                // Check if all unique chars in window have freq >= k
                if (uniqueCount == uniqueTarget && validCount == uniqueTarget) {
                    result = max(result, right - left + 1);
                }
            }
        }
        return result;
    }
};
```

### Complexity
- Divide and Conquer: O(n * 26) = O(n) average, O(n^2) worst case
- Sliding Window: O(26 * n) = O(n)

### Key Interview Points
- The sliding window approach is harder to come up with but guarantees O(n)
- The trick: you cannot directly apply sliding window because there's no clear shrink condition. Fixing the number of unique characters gives you a shrink condition.
- Divide and conquer is more intuitive: split on "bad" characters
- This is a great example of turning a hard problem into 26 easier problems

---

## Problem 4: Word Ladder II - LC 126

**Difficulty**: Hard  
**Key Concepts**: BFS for shortest path, DFS for all paths, backtracking

### Problem
Find all shortest transformation sequences from beginWord to endWord, changing one letter at a time, where each intermediate word must be in the word list.

### Approach
1. BFS from beginWord to find shortest distance to each word
2. DFS/backtracking from endWord to beginWord following decreasing distances

### Solution

```cpp
class Solution {
public:
    vector<vector<string>> findLadders(string beginWord, string endWord, 
                                        vector<string>& wordList) {
        unordered_set<string> wordSet(wordList.begin(), wordList.end());
        if (!wordSet.count(endWord)) return {};
        
        // BFS to find distances from beginWord
        unordered_map<string, int> dist;
        dist[beginWord] = 0;
        queue<string> q;
        q.push(beginWord);
        
        while (!q.empty()) {
            string word = q.front(); q.pop();
            if (word == endWord) break;
            
            for (int i = 0; i < word.size(); i++) {
                string next = word;
                for (char c = 'a'; c <= 'z'; c++) {
                    next[i] = c;
                    if (wordSet.count(next) && !dist.count(next)) {
                        dist[next] = dist[word] + 1;
                        q.push(next);
                    }
                }
            }
        }
        
        if (!dist.count(endWord)) return {};
        
        // DFS from endWord back to beginWord
        vector<vector<string>> result;
        vector<string> path = {endWord};
        dfs(endWord, beginWord, dist, path, result);
        return result;
    }
    
private:
    void dfs(const string& word, const string& target,
             unordered_map<string, int>& dist,
             vector<string>& path, vector<vector<string>>& result) {
        if (word == target) {
            result.push_back(vector<string>(path.rbegin(), path.rend()));
            return;
        }
        
        for (int i = 0; i < word.size(); i++) {
            string prev = word;
            for (char c = 'a'; c <= 'z'; c++) {
                prev[i] = c;
                if (dist.count(prev) && dist[prev] == dist[word] - 1) {
                    path.push_back(prev);
                    dfs(prev, target, dist, path, result);
                    path.pop_back();
                }
            }
        }
    }
};
```

### Complexity
- Time: O(n * L * 26 + number of shortest paths * path length)
  - n = number of words, L = word length
- Space: O(n * L)

### Key Interview Points
- BFS gives shortest distance; DFS reconstructs all shortest paths
- Must do BFS first to establish distance constraints
- DFS goes backwards (from end to begin) following decreasing distance
- Alternative: bidirectional BFS for the distance computation
- This is one of the hardest graph/string problems - rarely asked in full but good to understand the pattern

---

## Problem 5: Lexicographically Smallest Generated String

**Difficulty**: Hard  
**Key Concepts**: Greedy construction, constraint propagation, KMP-style matching

### Problem
Given a binary string `s` of length `n` and a pattern string `p` of length `m`, construct the lexicographically smallest string `t` of length `n` such that:
- For each index `i` where `s[i] == '1'`, the substring `t[i..i+m-1]` must equal `p`
- For each index `i` where `s[i] == '0'`, the substring `t[i..i+m-1]` must NOT equal `p`

### Approach
1. First, handle all '1' positions: enforce that `t[i..i+m-1] = p` for all positions where `s[i] == '1'`
2. Check for conflicts (two overlapping forced patterns that contradict)
3. For remaining positions, greedily assign 'a' (smallest character) but verify it doesn't accidentally create a forbidden match at a '0' position

### Solution

```cpp
class Solution {
public:
    string generateString(string s, string p) {
        int n = s.size(), m = p.size();
        // t has length n + m - 1 (or n depending on problem variant)
        // This solution assumes t has length n
        
        vector<char> t(n, 0); // 0 means unassigned
        
        // Step 1: Force pattern at all '1' positions
        for (int i = 0; i <= n - m; i++) {
            if (s[i] == '1') {
                for (int j = 0; j < m; j++) {
                    if (t[i + j] != 0 && t[i + j] != p[j]) {
                        return ""; // conflict - impossible
                    }
                    t[i + j] = p[j];
                }
            }
        }
        
        // Step 2: Fill unassigned positions with 'a' (smallest)
        for (int i = 0; i < n; i++) {
            if (t[i] == 0) t[i] = 'a';
        }
        
        // Step 3: For each '0' position, verify pattern doesn't match
        // If it does, change the last unforced character in that window
        for (int i = 0; i <= n - m; i++) {
            if (s[i] == '0') {
                bool matches = true;
                for (int j = 0; j < m; j++) {
                    if (t[i + j] != p[j]) {
                        matches = false;
                        break;
                    }
                }
                if (matches) {
                    // Find rightmost position in window that isn't forced
                    // and change it to break the match
                    bool fixed = false;
                    for (int j = m - 1; j >= 0; j--) {
                        if (!isForced(s, i + j, m, n)) {
                            // Change to smallest character != p[j]
                            for (char c = 'a'; c <= 'z'; c++) {
                                if (c != p[j]) {
                                    t[i + j] = c;
                                    fixed = true;
                                    break;
                                }
                            }
                            if (fixed) break;
                        }
                    }
                    if (!fixed) return ""; // impossible
                }
            }
        }
        
        return string(t.begin(), t.end());
    }
    
private:
    // Check if position pos is forced by any '1' in s
    bool isForced(const string& s, int pos, int m, int n) {
        // Position pos is forced if any s[k] == '1' where k <= pos && k + m - 1 >= pos
        for (int k = max(0, pos - m + 1); k <= min(pos, n - m); k++) {
            if (s[k] == '1') return true;
        }
        return false;
    }
};
```

### Complexity
- Time: O(n * m) for the basic approach
- Space: O(n)

### Key Interview Points
- This is a constraint satisfaction problem
- Forced positions from '1' entries must be consistent (no conflicts)
- After filling forced positions, greedily use 'a' for lexicographic minimality
- Must verify that '0' positions don't accidentally match the pattern
- For optimization: precompute which positions are forced using prefix sums
- KMP can help efficiently detect pattern matches in the constructed string

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| Special Binary String | Recursive sort (parentheses analogy) | O(n^2) | O(n^2) |
| Group Shifted Strings | Difference array as hash key | O(nk) | O(nk) |
| Longest Substr K Repeating | Divide & conquer / fixed unique sliding window | O(n) | O(1) |
| Word Ladder II | BFS distances + DFS paths | O(nL*26 + paths) | O(nL) |
| Lexicographically Smallest | Greedy + constraint propagation | O(nm) | O(n) |
