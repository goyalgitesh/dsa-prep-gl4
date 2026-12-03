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

```python
class Solution:
    def makeLargestSpecial(self, s: str) -> str:
        if len(s) <= 2:
            return s

        parts: list[str] = []
        balance = start = 0

        # Find top-level special substrings
        for i in range(len(s)):
            balance += 1 if s[i] == '1' else -1
            if balance == 0:
                # s[start..i] is a top-level special substring
                # Recursively optimize the interior (s[start+1..i-1])
                inner = self.makeLargestSpecial(s[start + 1:i])
                parts.append("1" + inner + "0")
                start = i + 1

        # Sort in descending order for largest lexicographic result
        parts.sort(reverse=True)

        return "".join(parts)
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

```python
from collections import defaultdict

class Solution:
    def groupStrings(self, strings: list[str]) -> list[list[str]]:
        groups: dict[str, list[str]] = defaultdict(list)

        for s in strings:
            groups[self._get_key(s)].append(s)

        return list(groups.values())

    def _get_key(self, s: str) -> str:
        if len(s) == 1:
            return "single"

        key = []
        for i in range(1, len(s)):
            diff = (ord(s[i]) - ord(s[i - 1]) + 26) % 26  # handle wrap-around
            key.append(str(diff) + ",")
        return "".join(key)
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

```python
class Solution:
    def longestSubstring(self, s: str, k: int) -> int:
        return self._helper(s, 0, len(s), k)

    # (deep recursion is bounded by 26 splits' worth of depth per branch; no recursion-limit change needed)
    def _helper(self, s: str, start: int, end: int, k: int) -> int:
        if end - start < k:
            return 0

        # Count frequencies in [start, end)
        freq = [0] * 26
        for i in range(start, end):
            freq[ord(s[i]) - ord('a')] += 1

        # Find a character that appears fewer than k times (split point)
        for i in range(start, end):
            if freq[ord(s[i]) - ord('a')] < k:
                # s[i] cannot be in any valid substring - split here
                left = self._helper(s, start, i, k)

                # Skip consecutive invalid characters
                j = i + 1
                while j < end and freq[ord(s[j]) - ord('a')] < k:
                    j += 1

                right = self._helper(s, j, end, k)
                return max(left, right)

        # All characters appear >= k times
        return end - start
```

### Approach 2: Sliding Window (enumerate unique character count)

```python
class Solution:
    def longestSubstring(self, s: str, k: int) -> int:
        n, result = len(s), 0

        # For each target number of unique characters (1 to 26)
        for unique_target in range(1, 27):
            freq = [0] * 26
            left = unique_count = valid_count = 0

            for right in range(n):
                idx = ord(s[right]) - ord('a')
                if freq[idx] == 0:
                    unique_count += 1
                freq[idx] += 1
                if freq[idx] == k:
                    valid_count += 1

                # Shrink window if too many unique characters
                while unique_count > unique_target:
                    lidx = ord(s[left]) - ord('a')
                    if freq[lidx] == k:
                        valid_count -= 1
                    freq[lidx] -= 1
                    if freq[lidx] == 0:
                        unique_count -= 1
                    left += 1

                # Check if all unique chars in window have freq >= k
                if unique_count == unique_target and valid_count == unique_target:
                    result = max(result, right - left + 1)
        return result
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

```python
from collections import deque

class Solution:
    def findLadders(self, beginWord: str, endWord: str,
                    wordList: list[str]) -> list[list[str]]:
        word_set = set(wordList)
        if endWord not in word_set:
            return []

        # BFS to find distances from beginWord
        dist: dict[str, int] = {beginWord: 0}
        q = deque([beginWord])

        while q:
            word = q.popleft()
            if word == endWord:
                break

            for i in range(len(word)):
                for c in 'abcdefghijklmnopqrstuvwxyz':
                    nxt = word[:i] + c + word[i + 1:]
                    if nxt in word_set and nxt not in dist:
                        dist[nxt] = dist[word] + 1
                        q.append(nxt)

        if endWord not in dist:
            return []

        # DFS from endWord back to beginWord
        result: list[list[str]] = []
        path = [endWord]
        self._dfs(endWord, beginWord, dist, path, result)
        return result

    def _dfs(self, word: str, target: str, dist: dict[str, int],
             path: list[str], result: list[list[str]]) -> None:
        if word == target:
            result.append(path[::-1])
            return

        for i in range(len(word)):
            for c in 'abcdefghijklmnopqrstuvwxyz':
                prev = word[:i] + c + word[i + 1:]
                if prev in dist and dist[prev] == dist[word] - 1:
                    path.append(prev)
                    self._dfs(prev, target, dist, path, result)
                    path.pop()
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

```python
class Solution:
    def generateString(self, s: str, p: str) -> str:
        n, m = len(s), len(p)
        # t has length n + m - 1 (or n depending on problem variant)
        # This solution assumes t has length n

        t: list[str | None] = [None] * n  # None means unassigned

        # Step 1: Force pattern at all '1' positions
        for i in range(n - m + 1):
            if s[i] == '1':
                for j in range(m):
                    if t[i + j] is not None and t[i + j] != p[j]:
                        return ""  # conflict - impossible
                    t[i + j] = p[j]

        # Step 2: Fill unassigned positions with 'a' (smallest)
        for i in range(n):
            if t[i] is None:
                t[i] = 'a'

        # Step 3: For each '0' position, verify pattern doesn't match
        # If it does, change the last unforced character in that window
        for i in range(n - m + 1):
            if s[i] == '0':
                matches = True
                for j in range(m):
                    if t[i + j] != p[j]:
                        matches = False
                        break
                if matches:
                    # Find rightmost position in window that isn't forced
                    # and change it to break the match
                    fixed = False
                    for j in range(m - 1, -1, -1):
                        if not self._is_forced(s, i + j, m, n):
                            # Change to smallest character != p[j]
                            for c in 'abcdefghijklmnopqrstuvwxyz':
                                if c != p[j]:
                                    t[i + j] = c
                                    fixed = True
                                    break
                            if fixed:
                                break
                    if not fixed:
                        return ""  # impossible

        return "".join(t)

    # Check if position pos is forced by any '1' in s
    def _is_forced(self, s: str, pos: int, m: int, n: int) -> bool:
        # Position pos is forced if any s[k] == '1' where k <= pos && k + m - 1 >= pos
        for k in range(max(0, pos - m + 1), min(pos, n - m) + 1):
            if s[k] == '1':
                return True
        return False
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
