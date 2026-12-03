# Sliding Window - Advanced Problems

## Problem 1: Substring with Concatenation of All Words (LC 30)

**Problem**: Find all starting indices of substrings that are concatenation of all words (each same length).

**Pattern**: Fixed window of size `len(words) * wordLen`, slide by wordLen. Run for each offset 0..wordLen-1.

```python
from collections import defaultdict, Counter

class Solution:
    def findSubstring(self, s: str, words: list[str]) -> list[int]:
        result = []
        if not words or not s:
            return result
        wordLen, numWords = len(words[0]), len(words)
        windowLen = wordLen * numWords

        wordCount = Counter(words)

        for offset in range(wordLen):
            window = defaultdict(int)
            matched = 0

            for i in range(offset, len(s) - wordLen + 1, wordLen):
                word = s[i:i + wordLen]
                window[word] += 1
                if word in wordCount and window[word] <= wordCount[word]:
                    matched += 1

                # shrink if window exceeds numWords words
                start = i - (numWords - 1) * wordLen
                if start < offset:
                    continue

                if matched == numWords:
                    result.append(start)

                # remove leftmost word
                leftWord = s[start:start + wordLen]
                if leftWord in wordCount and window[leftWord] <= wordCount[leftWord]:
                    matched -= 1
                window[leftWord] -= 1
        return result
```

---

## Problem 2: Minimum Window Subsequence (LC 727)

**Problem**: Find shortest substring of s1 that contains s2 as a subsequence.

**Pattern**: Two-pass sliding window — forward to find end, backward to find start.

```python
class Solution:
    def minWindow(self, s1: str, s2: str) -> str:
        m, n = len(s1), len(s2)
        minLen, start = float('inf'), -1

        i = 0
        while i < m:
            j = 0
            # forward: find a window containing s2 as subsequence
            while i < m:
                if s1[i] == s2[j]:
                    j += 1
                if j == n:
                    break
                i += 1
            if j < n:
                break

            end = i
            # backward: minimize window by moving start rightward
            j = n - 1
            while j >= 0:
                if s1[i] == s2[j]:
                    j -= 1
                i -= 1
            i += 1  # i is now the start

            if end - i + 1 < minLen:
                minLen = end - i + 1
                start = i
            i += 1  # move past current start for next search
        return "" if start == -1 else s1[start:start + minLen]
```

---

## Problem 3: K Empty Slots (LC 683)

**Problem**: Find a day when two flowers bloom with exactly k empty slots between them.

**Pattern**: Sliding window on the "bloom day" array indexed by position.

```python
class Solution:
    def kEmptySlots(self, bulbs: list[int], k: int) -> int:
        n = len(bulbs)
        days = [0] * n  # days[pos] = day when position pos blooms
        for i in range(n):
            days[bulbs[i] - 1] = i + 1

        result = float('inf')
        left, right = 0, k + 1

        i = 1
        while right < n:
            # check if days[i] breaks the window condition
            if days[i] < days[left] or days[i] < days[right]:
                # all elements in (left, right) must bloom AFTER both endpoints
                if i == right:
                    result = min(result, max(days[left], days[right]))
                left = i
                right = i + k + 1
            i += 1
        return -1 if result == float('inf') else result
```

---

## Problem 4: Longest Substring with At Most K Distinct Characters (LC 340)

**Problem**: Find length of longest substring with at most k distinct characters.

**Pattern**: Variable window — longest with <= k distinct

```python
from collections import defaultdict

class Solution:
    def lengthOfLongestSubstringKDistinct(self, s: str, k: int) -> int:
        freq = defaultdict(int)
        left, result = 0, 0
        for right in range(len(s)):
            freq[s[right]] += 1
            while len(freq) > k:
                freq[s[left]] -= 1
                if freq[s[left]] == 0:
                    del freq[s[left]]
                left += 1
            result = max(result, right - left + 1)
        return result
```

---

## Problem 5: Maximum Number of Visible Points (LC 1610)

**Problem**: Given points and a viewing angle, find max points visible from location (can rotate).

**Pattern**: Convert to angles, sort, sliding window on circular sorted array.

```python
import math

class Solution:
    def visiblePoints(self, points: list[list[int]], angle: int, location: list[int]) -> int:
        same = 0
        angles = []
        for px, py in points:
            dx, dy = px - location[0], py - location[1]
            if dx == 0 and dy == 0:
                same += 1
                continue
            angles.append(math.atan2(dy, dx) * 180.0 / math.pi)

        angles.sort()
        n = len(angles)
        # duplicate for circular handling
        for i in range(n):
            angles.append(angles[i] + 360)

        maxVisible, left = 0, 0
        for right in range(len(angles)):
            while angles[right] - angles[left] > angle:
                left += 1
            maxVisible = max(maxVisible, right - left + 1)
        return maxVisible + same
```

---

## Problem 6: Count Subarrays With Fixed Bounds (LC 2444)

**Problem**: Count subarrays where min == minK and max == maxK.

**Pattern**: Track last positions of minK, maxK, and out-of-bound elements.

```python
class Solution:
    def countSubarrays(self, nums: list[int], minK: int, maxK: int) -> int:
        result = 0  # Python int: no overflow concerns
        lastMin = lastMax = lastBad = -1

        for i in range(len(nums)):
            if nums[i] < minK or nums[i] > maxK:
                lastBad = i
            if nums[i] == minK:
                lastMin = i
            if nums[i] == maxK:
                lastMax = i

            validStart = min(lastMin, lastMax)
            if validStart > lastBad:
                result += validStart - lastBad
        return result
```

**Key Insight**: For each right endpoint `i`, the leftmost valid start must include both a minK and maxK occurrence, and no out-of-bound element between start and i.

---

## Problem 7: Maximize the Confusion of an Exam (LC 2024)

**Problem**: Longest consecutive same answers after changing at most k answers.

**Pattern**: Run sliding window twice (once for T, once for F) or use the character replacement pattern.

```python
class Solution:
    def maxConsecutiveAnswers(self, answerKey: str, k: int) -> int:
        return max(self.longest(answerKey, k, 'T'), self.longest(answerKey, k, 'F'))

    def longest(self, s: str, k: int, target: str) -> int:
        left, flips, result = 0, 0, 0
        for right in range(len(s)):
            if s[right] != target:
                flips += 1
            while flips > k:
                if s[left] != target:
                    flips -= 1
                left += 1
            result = max(result, right - left + 1)
        return result
```

---

## Problem 8: Length of Longest Subarray With at Most K Frequency (LC 2958)

**Problem**: Longest subarray where no element appears more than k times.

**Pattern**: Variable window — longest where max frequency <= k.

```python
from collections import defaultdict

class Solution:
    def maxSubarrayLength(self, nums: list[int], k: int) -> int:
        freq = defaultdict(int)
        left, result = 0, 0
        for right in range(len(nums)):
            freq[nums[right]] += 1
            while freq[nums[right]] > k:
                freq[nums[left]] -= 1
                left += 1
            result = max(result, right - left + 1)
        return result
```
