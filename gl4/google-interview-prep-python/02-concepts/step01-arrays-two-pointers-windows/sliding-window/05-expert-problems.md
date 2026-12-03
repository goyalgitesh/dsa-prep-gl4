# Sliding Window - Expert Problems

## Problem 1: Minimum Number of K Consecutive Bit Flips (LC 995)

**Problem**: Flip k consecutive bits. Find minimum flips to make all 1s.

**Pattern**: Greedy + sliding window to track active flips.

```python
class Solution:
    def minKBitFlips(self, nums: list[int], k: int) -> int:
        n, flips, result = len(nums), 0, 0
        isFlipped = [0] * n

        for i in range(n):
            if i >= k:
                flips -= isFlipped[i - k]

            if (nums[i] + flips) % 2 == 0:  # current bit is 0
                if i + k > n:
                    return -1
                isFlipped[i] = 1
                flips += 1
                result += 1
        return result
```

---

## Problem 2: Longest Substring with At Least K Repeating Characters (LC 395)

**Problem**: Longest substring where every character appears at least k times.

**Pattern**: Enumerate number of unique characters (1..26), then sliding window for each.

```python
class Solution:
    def longestSubstring(self, s: str, k: int) -> int:
        result = 0
        for uniqueTarget in range(1, 27):
            freq = [0] * 26
            left, unique, atLeastK = 0, 0, 0
            for right in range(len(s)):
                c = ord(s[right]) - ord('a')
                if freq[c] == 0:
                    unique += 1
                freq[c] += 1
                if freq[c] == k:
                    atLeastK += 1

                while unique > uniqueTarget:
                    lc = ord(s[left]) - ord('a')
                    if freq[lc] == k:
                        atLeastK -= 1
                    freq[lc] -= 1
                    if freq[lc] == 0:
                        unique -= 1
                    left += 1

                if unique == uniqueTarget and atLeastK == unique:
                    result = max(result, right - left + 1)
        return result
```

**Why enumerate?** Without fixing the number of distinct characters, the window condition isn't monotonic (adding a character might help or hurt).

---

## Problem 3: Maximum Number of Occurrences of a Substring (LC 1297)

**Problem**: Find substring with length between minSize and maxSize, at most maxLetters distinct chars, that occurs most.

**Pattern**: Only need to check minSize (shorter strings have more occurrences). Fixed window of minSize.

```python
from collections import defaultdict

class Solution:
    def maxFreq(self, s: str, maxLetters: int, minSize: int, maxSize: int) -> int:
        count = defaultdict(int)
        result = 0

        for i in range(len(s) - minSize + 1):
            sub = s[i:i + minSize]
            chars = set(sub)
            if len(chars) <= maxLetters:
                count[sub] += 1
                result = max(result, count[sub])
        return result
```

---

## Problem 4: Maximum Points You Can Obtain from Cards (LC 1423)

**Problem**: Take k cards from front or back. Maximize sum.

**Pattern**: Inverse — minimize sum of remaining `n-k` cards (fixed window of size n-k).

```python
class Solution:
    def maxScore(self, cardPoints: list[int], k: int) -> int:
        n = len(cardPoints)
        windowSize = n - k
        totalSum = sum(cardPoints)

        windowSum = sum(cardPoints[:windowSize])
        minWindowSum = windowSum

        for i in range(windowSize, n):
            windowSum += cardPoints[i] - cardPoints[i - windowSize]
            minWindowSum = min(minWindowSum, windowSum)
        return totalSum - minWindowSum
```

---

## Problem 5: Number of Substrings Containing All Three Characters (LC 1358)

**Problem**: Count substrings containing at least one 'a', 'b', and 'c'.

**Pattern**: Variable window — for each right, find smallest left such that window is valid, then add `left + 1` (all starts from 0..left are valid).

```python
class Solution:
    def numberOfSubstrings(self, s: str) -> int:
        freq = [0] * 3
        left, result = 0, 0
        for right in range(len(s)):
            freq[ord(s[right]) - ord('a')] += 1
            while freq[0] > 0 and freq[1] > 0 and freq[2] > 0:
                freq[ord(s[left]) - ord('a')] -= 1
                left += 1
            result += left  # all positions [0, left-1] as start are valid
        return result
```

---

## Problem 6: Get Equal Substrings Within Budget (LC 1208)

**Problem**: Longest substring of s that can be changed to match t with cost <= maxCost.

**Pattern**: Variable window — longest where sum of |s[i]-t[i]| <= maxCost.

```python
class Solution:
    def equalSubstring(self, s: str, t: str, maxCost: int) -> int:
        left, cost, result = 0, 0, 0
        for right in range(len(s)):
            cost += abs(ord(s[right]) - ord(t[right]))
            while cost > maxCost:
                cost -= abs(ord(s[left]) - ord(t[left]))
                left += 1
            result = max(result, right - left + 1)
        return result
```

---

## Problem 7: Minimum Operations to Reduce X to Zero (LC 1658)

**Problem**: Remove elements from front or back to make sum exactly x. Minimize operations.

**Pattern**: Inverse — find longest subarray with sum = totalSum - x.

```python
class Solution:
    def minOperations(self, nums: list[int], x: int) -> int:
        target = sum(nums) - x
        if target < 0:
            return -1
        if target == 0:
            return len(nums)

        left, total, maxLen = 0, 0, -1
        for right in range(len(nums)):
            total += nums[right]
            while total > target:
                total -= nums[left]
                left += 1
            if total == target:
                maxLen = max(maxLen, right - left + 1)
        return -1 if maxLen == -1 else len(nums) - maxLen
```

---

## Problem 8: Find All Anagrams in a String (LC 438)

**Problem**: Find all start indices of anagrams of p in s.

**Pattern**: Fixed window of size p.length with frequency matching.

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> list[int]:
        result = []
        if len(s) < len(p):
            return result

        freq = [0] * 26
        for c in p:
            freq[ord(c) - ord('a')] += 1
        matched, k = 0, len(p)

        for i in range(len(s)):
            freq[ord(s[i]) - ord('a')] -= 1
            if freq[ord(s[i]) - ord('a')] >= 0:
                matched += 1
            if i >= k:
                freq[ord(s[i - k]) - ord('a')] += 1
                if freq[ord(s[i - k]) - ord('a')] > 0:
                    matched -= 1
            if matched == k:
                result.append(i - k + 1)
        return result
```
