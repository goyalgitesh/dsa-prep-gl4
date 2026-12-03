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

```java
class Solution {
    public String makeLargestSpecial(String s) {
        if (s.length() <= 2) return s;

        List<String> parts = new ArrayList<>();
        int balance = 0, start = 0;

        // Find top-level special substrings
        for (int i = 0; i < s.length(); i++) {
            balance += (s.charAt(i) == '1') ? 1 : -1;
            if (balance == 0) {
                // s[start..i] is a top-level special substring
                // Recursively optimize the interior (s[start+1..i-1])
                String inner = makeLargestSpecial(s.substring(start + 1, i));
                parts.add("1" + inner + "0");
                start = i + 1;
            }
        }

        // Sort in descending order for largest lexicographic result
        parts.sort(Collections.reverseOrder());

        StringBuilder result = new StringBuilder();
        for (String part : parts) {
            result.append(part);
        }
        return result.toString();
    }
}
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

```java
class Solution {
    public List<List<String>> groupStrings(String[] strings) {
        Map<String, List<String>> groups = new HashMap<>();

        for (String s : strings) {
            String key = getKey(s);
            groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
        }

        return new ArrayList<>(groups.values());
    }

    private String getKey(String s) {
        if (s.length() == 1) return "single";

        StringBuilder key = new StringBuilder();
        for (int i = 1; i < s.length(); i++) {
            int diff = ((s.charAt(i) - s.charAt(i - 1)) + 26) % 26; // handle wrap-around
            key.append(diff).append(",");
        }
        return key.toString();
    }
}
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

```java
class Solution {
    public int longestSubstring(String s, int k) {
        return helper(s, 0, s.length(), k);
    }

    private int helper(String s, int start, int end, int k) {
        if (end - start < k) return 0;

        // Count frequencies in [start, end)
        int[] freq = new int[26];
        for (int i = start; i < end; i++) {
            freq[s.charAt(i) - 'a']++;
        }

        // Find a character that appears fewer than k times (split point)
        for (int i = start; i < end; i++) {
            if (freq[s.charAt(i) - 'a'] < k) {
                // s[i] cannot be in any valid substring - split here
                int left = helper(s, start, i, k);

                // Skip consecutive invalid characters
                int j = i + 1;
                while (j < end && freq[s.charAt(j) - 'a'] < k) j++;

                int right = helper(s, j, end, k);
                return Math.max(left, right);
            }
        }

        // All characters appear >= k times
        return end - start;
    }
}
```

### Approach 2: Sliding Window (enumerate unique character count)

```java
class Solution {
    public int longestSubstring(String s, int k) {
        int n = s.length(), result = 0;

        // For each target number of unique characters (1 to 26)
        for (int uniqueTarget = 1; uniqueTarget <= 26; uniqueTarget++) {
            int[] freq = new int[26];
            int left = 0, uniqueCount = 0, validCount = 0;

            for (int right = 0; right < n; right++) {
                int idx = s.charAt(right) - 'a';
                if (freq[idx] == 0) uniqueCount++;
                freq[idx]++;
                if (freq[idx] == k) validCount++;

                // Shrink window if too many unique characters
                while (uniqueCount > uniqueTarget) {
                    int lidx = s.charAt(left) - 'a';
                    if (freq[lidx] == k) validCount--;
                    freq[lidx]--;
                    if (freq[lidx] == 0) uniqueCount--;
                    left++;
                }

                // Check if all unique chars in window have freq >= k
                if (uniqueCount == uniqueTarget && validCount == uniqueTarget) {
                    result = Math.max(result, right - left + 1);
                }
            }
        }
        return result;
    }
}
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

```java
class Solution {
    public List<List<String>> findLadders(String beginWord, String endWord,
                                          List<String> wordList) {
        Set<String> wordSet = new HashSet<>(wordList);
        if (!wordSet.contains(endWord)) return new ArrayList<>();

        // BFS to find distances from beginWord
        Map<String, Integer> dist = new HashMap<>();
        dist.put(beginWord, 0);
        Queue<String> q = new ArrayDeque<>();
        q.offer(beginWord);

        while (!q.isEmpty()) {
            String word = q.poll();
            if (word.equals(endWord)) break;

            for (int i = 0; i < word.length(); i++) {
                char[] next = word.toCharArray();
                for (char c = 'a'; c <= 'z'; c++) {
                    next[i] = c;
                    String nextWord = new String(next);
                    if (wordSet.contains(nextWord) && !dist.containsKey(nextWord)) {
                        dist.put(nextWord, dist.get(word) + 1);
                        q.offer(nextWord);
                    }
                }
            }
        }

        if (!dist.containsKey(endWord)) return new ArrayList<>();

        // DFS from endWord back to beginWord
        List<List<String>> result = new ArrayList<>();
        LinkedList<String> path = new LinkedList<>();
        path.add(endWord);
        dfs(endWord, beginWord, dist, path, result);
        return result;
    }

    // path is stored end -> begin; each result is a reversed copy (begin -> end)
    private void dfs(String word, String target,
                     Map<String, Integer> dist,
                     LinkedList<String> path, List<List<String>> result) {
        if (word.equals(target)) {
            List<String> forward = new ArrayList<>(path);
            Collections.reverse(forward);
            result.add(forward);
            return;
        }

        for (int i = 0; i < word.length(); i++) {
            char[] prev = word.toCharArray();
            for (char c = 'a'; c <= 'z'; c++) {
                prev[i] = c;
                String prevWord = new String(prev);
                if (dist.containsKey(prevWord) && dist.get(prevWord) == dist.get(word) - 1) {
                    path.addLast(prevWord);
                    dfs(prevWord, target, dist, path, result);
                    path.removeLast();
                }
            }
        }
    }
}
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

```java
class Solution {
    public String generateString(String s, String p) {
        int n = s.length(), m = p.length();
        // t has length n + m - 1 (or n depending on problem variant)
        // This solution assumes t has length n

        char[] t = new char[n]; // 0 means unassigned (default char value)

        // Step 1: Force pattern at all '1' positions
        for (int i = 0; i <= n - m; i++) {
            if (s.charAt(i) == '1') {
                for (int j = 0; j < m; j++) {
                    if (t[i + j] != 0 && t[i + j] != p.charAt(j)) {
                        return ""; // conflict - impossible
                    }
                    t[i + j] = p.charAt(j);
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
            if (s.charAt(i) == '0') {
                boolean matches = true;
                for (int j = 0; j < m; j++) {
                    if (t[i + j] != p.charAt(j)) {
                        matches = false;
                        break;
                    }
                }
                if (matches) {
                    // Find rightmost position in window that isn't forced
                    // and change it to break the match
                    boolean fixed = false;
                    for (int j = m - 1; j >= 0; j--) {
                        if (!isForced(s, i + j, m, n)) {
                            // Change to smallest character != p[j]
                            for (char c = 'a'; c <= 'z'; c++) {
                                if (c != p.charAt(j)) {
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

        return new String(t);
    }

    // Check if position pos is forced by any '1' in s
    private boolean isForced(String s, int pos, int m, int n) {
        // Position pos is forced if any s[k] == '1' where k <= pos && k + m - 1 >= pos
        for (int k = Math.max(0, pos - m + 1); k <= Math.min(pos, n - m); k++) {
            if (s.charAt(k) == '1') return true;
        }
        return false;
    }
}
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
