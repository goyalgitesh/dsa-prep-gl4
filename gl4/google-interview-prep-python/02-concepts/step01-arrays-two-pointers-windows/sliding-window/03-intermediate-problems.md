# Sliding Window - Intermediate Problems

## Problem 1: Minimum Window Substring (LC 76)

**Problem**: Find shortest substring of s that contains all characters of t.

**Pattern**: Variable window — find shortest valid (all chars of t present)

```python
class Solution:
    def minWindow(self, s: str, t: str) -> str:
        need = [0] * 128
        for c in t:
            need[ord(c)] += 1
        required = len(t)

        left, minLen, minStart = 0, float('inf'), 0
        for right in range(len(s)):
            if need[ord(s[right])] > 0:
                required -= 1
            need[ord(s[right])] -= 1

            while required == 0:
                if right - left + 1 < minLen:
                    minLen = right - left + 1
                    minStart = left
                need[ord(s[left])] += 1
                if need[ord(s[left])] > 0:
                    required += 1
                left += 1
        return "" if minLen == float('inf') else s[minStart:minStart + minLen]
```

**Key Insight**: `need[c]` tracks deficit (positive = still need, zero/negative = have enough/surplus). `required` counts total outstanding characters.

---

## Problem 2: Longest Repeating Character Replacement (LC 424)

**Problem**: Longest substring where you can replace at most k characters to make all same.

**Pattern**: Variable window — longest where (window_size - max_freq) <= k

```python
class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        freq = [0] * 26
        left, maxFreq, result = 0, 0, 0
        for right in range(len(s)):
            freq[ord(s[right]) - ord('A')] += 1
            maxFreq = max(maxFreq, freq[ord(s[right]) - ord('A')])

            while right - left + 1 - maxFreq > k:
                freq[ord(s[left]) - ord('A')] -= 1
                left += 1
            result = max(result, right - left + 1)
        return result
```

**Why not update maxFreq when shrinking?** We only care about the maximum possible window. If maxFreq was achieved before, we can't get a longer window without exceeding it. The window only grows when maxFreq increases.

---

## Problem 3: Sliding Window Maximum (LC 239)

**Problem**: Return max element in each window of size k.

**Pattern**: Fixed window + monotonic deque

```python
from collections import deque

class Solution:
    def maxSlidingWindow(self, nums: list[int], k: int) -> list[int]:
        dq = deque()  # stores indices, front = max
        result = []

        for i in range(len(nums)):
            # remove elements outside window
            while dq and dq[0] <= i - k:
                dq.popleft()

            # maintain decreasing order: remove smaller elements from back
            while dq and nums[dq[-1]] <= nums[i]:
                dq.pop()

            dq.append(i)

            if i >= k - 1:
                result.append(nums[dq[0]])
        return result
```

---

## Problem 4: Subarrays with K Different Integers (LC 992)

**Problem**: Count subarrays with exactly K distinct integers.

**Pattern**: exactly(K) = atMost(K) - atMost(K-1)

```python
from collections import defaultdict

class Solution:
    def subarraysWithKDistinct(self, nums: list[int], k: int) -> int:
        return self.atMost(nums, k) - self.atMost(nums, k - 1)

    def atMost(self, nums: list[int], k: int) -> int:
        freq = defaultdict(int)
        left, count = 0, 0
        for right in range(len(nums)):
            freq[nums[right]] += 1
            if freq[nums[right]] == 1:
                k -= 1
            while k < 0:
                freq[nums[left]] -= 1
                if freq[nums[left]] == 0:
                    k += 1
                left += 1
            count += right - left + 1
        return count
```

**Why this works**: `atMost(K)` counts all subarrays with <= K distinct. Subtracting `atMost(K-1)` leaves exactly those with exactly K distinct.

---

## Problem 5: Count Number of Nice Subarrays (LC 1248)

**Problem**: Count subarrays with exactly k odd numbers.

**Pattern**: exactly(K) = atMost(K) - atMost(K-1)

```python
class Solution:
    def numberOfSubarrays(self, nums: list[int], k: int) -> int:
        return self.atMost(nums, k) - self.atMost(nums, k - 1)

    def atMost(self, nums: list[int], k: int) -> int:
        left, count = 0, 0
        for right in range(len(nums)):
            if nums[right] % 2 == 1:
                k -= 1
            while k < 0:
                if nums[left] % 2 == 1:
                    k += 1
                left += 1
            count += right - left + 1
        return count
```

---

## Problem 6: Max Value of Equation (LC 1499)

**Problem**: Find max `yi + yj + |xi - xj|` where `|xi - xj| <= k` and `i < j`.

**Pattern**: Sliding window + monotonic deque. Rewrite as `(yj + xj) + max(yi - xi)` for all valid i.

```python
from collections import deque

class Solution:
    def findMaxValueOfEquation(self, points: list[list[int]], k: int) -> int:
        dq = deque()  # (y-x, x)
        result = float('-inf')

        for x, y in points:
            # remove points outside window [x-k, x]
            while dq and x - dq[0][1] > k:
                dq.popleft()

            if dq:
                result = max(result, y + x + dq[0][0])

            # maintain decreasing deque on (y - x)
            while dq and dq[-1][0] <= y - x:
                dq.pop()

            dq.append((y - x, x))
        return result
```

---

## Problem 7: Shortest Subarray with Sum at Least K (LC 862)

**Problem**: Shortest subarray with sum >= k (array may contain negatives!).

**Pattern**: Prefix sum + monotonic deque (can't use simple sliding window due to negatives)

```python
from collections import deque

class Solution:
    def shortestSubarray(self, nums: list[int], k: int) -> int:
        n = len(nums)
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = prefix[i] + nums[i]

        dq = deque()  # indices into prefix array, increasing values
        result = float('inf')

        for i in range(n + 1):
            # check if window is valid: prefix[i] - prefix[dq[0]] >= k
            while dq and prefix[i] - prefix[dq[0]] >= k:
                result = min(result, i - dq.popleft())
            # maintain increasing deque
            while dq and prefix[i] <= prefix[dq[-1]]:
                dq.pop()
            dq.append(i)
        return -1 if result == float('inf') else result
```

**Why monotonic deque?** We want the largest `prefix[j]` such that `prefix[i] - prefix[j] >= k`. Smaller prefix values at later indices are better candidates — remove dominated elements.

---

## Problem 8: Minimum Number of Flips to Make Binary String Alternating (LC 1888)

**Problem**: Can prepend chars to end. Find min flips to make alternating.

**Pattern**: Circular sliding window of size n over doubled string.

```python
class Solution:
    def minFlips(self, s: str) -> int:
        n = len(s)
        doubled = s + s
        target0 = ['0'] * (2 * n)
        target1 = ['0'] * (2 * n)
        for i in range(2 * n):
            target0[i] = '0' if i % 2 == 0 else '1'
            target1[i] = '1' if i % 2 == 0 else '0'

        diff0, diff1, result = 0, 0, n
        for i in range(2 * n):
            if doubled[i] != target0[i]:
                diff0 += 1
            if doubled[i] != target1[i]:
                diff1 += 1
            if i >= n:
                if doubled[i - n] != target0[i - n]:
                    diff0 -= 1
                if doubled[i - n] != target1[i - n]:
                    diff1 -= 1
            if i >= n - 1:
                result = min(result, diff0, diff1)
        return result
```
