# Counting & Grouping Problems

## Problem 1: Group Anagrams (LC 49)

**Problem:** Given an array of strings, group anagrams together.

**Key Insight:** Two strings are anagrams if they have the same character frequency. Use sorted string or frequency signature as hash key.

```python
from collections import defaultdict

class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        groups = defaultdict(list)

        for s in strs:
            key = "".join(sorted(s))
            groups[key].append(s)

        return list(groups.values())
# Time: O(n * k log k) where k = max string length
# Space: O(n * k)
```

**Optimization with frequency key (avoids sorting):**

```python
from collections import defaultdict

def groupAnagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)

    for s in strs:
        count = [0] * 26
        for c in s:
            count[ord(c) - ord('a')] += 1
        groups[tuple(count)].append(s)  # tuple of counts is hashable

    return list(groups.values())
# Time: O(n * k) - linear in total characters
# Space: O(n * k)
```

---

## Problem 2: Valid Sudoku (LC 36)

**Problem:** Determine if a 9x9 Sudoku board is valid (no repeats in rows, columns, or 3x3 boxes).

**Key Insight:** Use hash sets to track seen numbers for each row, column, and box.

```python
class Solution:
    def isValidSudoku(self, board: list[list[str]]) -> bool:
        rows = [set() for _ in range(9)]
        cols = [set() for _ in range(9)]
        boxes = [set() for _ in range(9)]

        for i in range(9):
            for j in range(9):
                if board[i][j] == '.':
                    continue
                num = int(board[i][j])
                boxIdx = (i // 3) * 3 + (j // 3)

                if num in rows[i] or num in cols[j] or num in boxes[boxIdx]:
                    return False

                rows[i].add(num)
                cols[j].add(num)
                boxes[boxIdx].add(num)
        return True
# Time: O(81) = O(1)
# Space: O(81) = O(1)
```

**Alternative: Encode as single string in one set:**

```python
def isValidSudoku(board: list[list[str]]) -> bool:
    seen = set()
    for i in range(9):
        for j in range(9):
            if board[i][j] == '.':
                continue
            c = board[i][j]
            keys = (c + " in row " + str(i),
                    c + " in col " + str(j),
                    c + " in box " + str(i // 3) + str(j // 3))
            for key in keys:
                if key in seen:
                    return False
                seen.add(key)
    return True
```

---

## Problem 3: Find Players With Zero or One Losses (LC 2225)

**Problem:** Given matches[i] = [winner, loser], find players with 0 losses and players with exactly 1 loss. Return sorted.

**Key Insight:** Count losses per player. Track all players who participated.

```python
class Solution:
    def findWinners(self, matches: list[list[int]]) -> list[list[int]]:
        lossCount = {}  # sorted at the end (Python dicts keep insertion order, not key order)

        for winner, loser in matches:
            if winner not in lossCount:
                lossCount[winner] = 0  # ensure winner is tracked
            lossCount[loser] = lossCount.get(loser, 0) + 1

        zeroLoss, oneLoss = [], []
        for player, losses in sorted(lossCount.items()):
            if losses == 0:
                zeroLoss.append(player)
            elif losses == 1:
                oneLoss.append(player)

        return [zeroLoss, oneLoss]
# Time: O(n log n) due to sorting
# Space: O(n) where n = number of unique players
```

---

## Problem 4: Subdomain Visit Count (LC 811)

**Problem:** Given ["9001 discuss.leetcode.com"], count visits to each subdomain (discuss.leetcode.com, leetcode.com, com all get 9001).

**Key Insight:** For each domain, extract all suffixes and accumulate counts.

```python
from collections import defaultdict

class Solution:
    def subdomainVisits(self, cpdomains: list[str]) -> list[str]:
        counts = defaultdict(int)

        for cd in cpdomains:
            spaceIdx = cd.find(' ')
            count = int(cd[:spaceIdx])
            domain = cd[spaceIdx + 1:]

            # Add count for full domain and all parent domains
            counts[domain] += count
            for i in range(len(domain)):
                if domain[i] == '.':
                    counts[domain[i + 1:]] += count

        result = []
        for domain, count in counts.items():
            result.append(str(count) + " " + domain)
        return result
# Time: O(n * L) where L = max domain length
# Space: O(n * L)
```

---

## Problem 5: Group Shifted Strings (LC 249)

**Problem:** Given strings, group those that can become each other by shifting all characters by the same amount. e.g., "abc" -> "bcd" -> ... -> "xyz".

**Key Insight:** Normalize each string by computing the difference sequence between consecutive characters (mod 26).

```python
from collections import defaultdict

class Solution:
    def groupStrings(self, strings: list[str]) -> list[list[str]]:
        groups = defaultdict(list)

        for s in strings:
            key = self.getKey(s)
            groups[key].append(s)

        return list(groups.values())

    def getKey(self, s: str) -> str:
        if not s:
            return ""
        key = []
        for i in range(1, len(s)):
            diff = ((ord(s[i]) - ord(s[i - 1])) + 26) % 26  # +26 for portability (Python's % is already non-negative)
            key.append(str(diff) + ",")
        return "".join(key)
# Time: O(n * k) where k = max string length
# Space: O(n * k)
```

---

## Problem 6: Longest Consecutive Sequence (LC 128)

**Problem:** Given unsorted array, find the length of the longest consecutive elements sequence in O(n) time.

**Key Insight:** Use a hash set. For each number, only start counting if (num-1) is NOT in the set (this is the start of a sequence).

```python
class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        numSet = set(nums)
        maxLen = 0

        for num in numSet:
            # Only start counting from the beginning of a sequence
            if (num - 1) in numSet:
                continue

            length = 1
            while (num + length) in numSet:
                length += 1
            maxLen = max(maxLen, length)
        return maxLen
# Time: O(n) - each element visited at most twice
# Space: O(n)
```

**Why this is O(n):** The inner while loop only executes for sequence starts. Every element is visited at most once as a sequence start and at most once as part of another sequence's extension.

---

## Problem 7: First Missing Positive (LC 41)

**Problem:** Given unsorted array, find the smallest missing positive integer in O(n) time and O(1) space.

**Key Insight:** Use the array itself as a hash map. Place each number in its "correct" position (value i at index i-1). This is "index-as-hash."

```python
class Solution:
    def firstMissingPositive(self, nums: list[int]) -> int:
        n = len(nums)

        # Place each number i at index i-1
        for i in range(n):
            while 0 < nums[i] <= n and nums[nums[i] - 1] != nums[i]:
                j = nums[i] - 1  # compute the target index first: tuple-swap evaluates the RHS before assigning
                nums[i], nums[j] = nums[j], nums[i]

        # First index where nums[i] != i+1 is the answer
        for i in range(n):
            if nums[i] != i + 1:
                return i + 1
        return n + 1
# Time: O(n) - each element swapped at most once to its correct position
# Space: O(1) - in-place
```

**Why this is O(n):** Each swap places at least one element in its correct position. An element is never moved from its correct position. So total swaps across all iterations of the outer loop is at most n.

---

## Problem 8: Find All Duplicates in an Array (LC 442)

**Problem:** Array where 1 <= a[i] <= n, some elements appear twice. Find all duplicates in O(n) time, O(1) extra space.

**Key Insight:** Use index-as-hash by negating the value at index (a[i]-1). If already negative, it is a duplicate.

```python
class Solution:
    def findDuplicates(self, nums: list[int]) -> list[int]:
        result = []

        for i in range(len(nums)):
            idx = abs(nums[i]) - 1
            if nums[idx] < 0:
                result.append(idx + 1)
            else:
                nums[idx] = -nums[idx]
        return result
# Time: O(n)
# Space: O(1) extra (output not counted)
```

---

## Pattern Summary

| Pattern | When to Use | Examples |
|---------|-------------|----------|
| Frequency counting | Count occurrences, find modes | LC 2225, LC 811 |
| Grouping by key | Items share a computed property | LC 49, LC 249 |
| Index as hash | Array with values in [1,n], O(1) space needed | LC 41, LC 442 |
| Set for existence | Need O(1) contains check | LC 128, LC 36 |

## Key Takeaways

1. **Choosing the hash key is the core insight** - for grouping problems, the key defines the groups
2. **Index-as-hash** gives O(1) space when values are bounded by array length
3. **Sequence detection** with sets: only start from sequence beginnings to maintain O(n)
4. **Negation trick** marks "visited" indices without extra space
