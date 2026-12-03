# Two Pointers - Advanced Problems

## Problem 1: 4Sum (LC 18)

**Problem**: Find all unique quadruplets that sum to target.

**Pattern**: Sort + two nested loops + two-pointer for inner pair

```python
class Solution:
    def fourSum(self, nums: list[int], target: int) -> list[list[int]]:
        nums.sort()
        result = []
        n = len(nums)

        for i in range(n - 3):
            if i > 0 and nums[i] == nums[i - 1]:
                continue
            for j in range(i + 1, n - 2):
                if j > i + 1 and nums[j] == nums[j - 1]:
                    continue
                left, right = j + 1, n - 1
                remain = target - nums[i] - nums[j]  # Python ints don't overflow

                while left < right:
                    total = nums[left] + nums[right]
                    if total == remain:
                        result.append([nums[i], nums[j], nums[left], nums[right]])
                        while left < right and nums[left] == nums[left + 1]:
                            left += 1
                        while left < right and nums[right] == nums[right - 1]:
                            right -= 1
                        left += 1
                        right -= 1
                    elif total < remain:
                        left += 1
                    else:
                        right -= 1
        return result
```

---

## Problem 2: Shortest Unsorted Continuous Subarray (LC 581)

**Problem**: Find shortest subarray that, when sorted, makes the whole array sorted.

**Pattern**: Two passes from opposite directions to find boundaries

```python
class Solution:
    def findUnsortedSubarray(self, nums: list[int]) -> int:
        n = len(nums)
        maxSeen, right = float('-inf'), -1
        minSeen, left = float('inf'), -1

        for i in range(n):
            maxSeen = max(maxSeen, nums[i])
            if nums[i] < maxSeen:
                right = i

        for i in range(n - 1, -1, -1):
            minSeen = min(minSeen, nums[i])
            if nums[i] > minSeen:
                left = i

        return 0 if right == -1 else right - left + 1
```

**Key Insight**: Scan left-to-right tracking max — any element less than current max is out of place (marks right boundary). Scan right-to-left tracking min — any element greater than current min is out of place (marks left boundary).

---

## Problem 3: Number of Subsequences That Satisfy the Given Sum Condition (LC 1498)

**Problem**: Count subsequences where min + max <= target.

**Pattern**: Sort + opposite direction. For valid pair (left, right), all 2^(right-left-1) subsets of middle elements are valid.

```python
class Solution:
    def numSubseq(self, nums: list[int], target: int) -> int:
        MOD = 10**9 + 7
        nums.sort()
        n = len(nums)

        pow2 = [0] * n
        pow2[0] = 1
        for i in range(1, n):
            pow2[i] = pow2[i - 1] * 2 % MOD

        left, right = 0, n - 1
        result = 0
        while left <= right:
            if nums[left] + nums[right] <= target:
                result = (result + pow2[right - left]) % MOD
                left += 1
            else:
                right -= 1
        return result
```

---

## Problem 4: Backspace String Compare (LC 844)

**Problem**: Compare two strings with '#' as backspace. O(1) space.

**Pattern**: Opposite direction — process both strings from the end

```python
class Solution:
    def backspaceCompare(self, s: str, t: str) -> bool:
        i, j = len(s) - 1, len(t) - 1
        while i >= 0 or j >= 0:
            i = self.getNextValid(s, i)
            j = self.getNextValid(t, j)

            if i >= 0 and j >= 0 and s[i] != t[j]:
                return False
            if (i >= 0) != (j >= 0):
                return False
            i -= 1
            j -= 1
        return True

    def getNextValid(self, s: str, idx: int) -> int:
        skip = 0
        while idx >= 0:
            if s[idx] == '#':
                skip += 1
                idx -= 1
            elif skip > 0:
                skip -= 1
                idx -= 1
            else:
                break
        return idx
```

---

## Problem 5: Minimize Maximum Pair Sum in Array (LC 1877)

**Problem**: Pair elements to minimize the maximum pair sum.

**Pattern**: Sort + opposite direction (pair smallest with largest)

```python
class Solution:
    def minPairSum(self, nums: list[int]) -> int:
        nums.sort()
        left, right, result = 0, len(nums) - 1, 0
        while left < right:
            result = max(result, nums[left] + nums[right])
            left += 1
            right -= 1
        return result
```

---

## Problem 6: Count Pairs Whose Sum is Less Than Target (LC 2824)

**Problem**: Count pairs (i, j) where nums[i] + nums[j] < target.

**Pattern**: Sort + opposite direction — when sum < target, all pairs (left, left+1..right) are valid

```python
class Solution:
    def countPairs(self, nums: list[int], target: int) -> int:
        nums.sort()
        left, right, count = 0, len(nums) - 1, 0
        while left < right:
            if nums[left] + nums[right] < target:
                count += right - left  # all pairs with this left
                left += 1
            else:
                right -= 1
        return count
```

---

## Problem 7: Maximize Distance to Closest Person (LC 849)

**Problem**: Find seat that maximizes distance to closest occupied seat.

**Pattern**: Track previous occupied seat, compute max gap

```python
class Solution:
    def maxDistToClosest(self, seats: list[int]) -> int:
        n, prev, result = len(seats), -1, 0
        for i in range(n):
            if seats[i] == 1:
                if prev == -1:
                    result = i  # edge case: start
                else:
                    result = max(result, (i - prev) // 2)
                prev = i
        result = max(result, n - 1 - prev)  # edge case: end
        return result
```

---

## Problem 8: Longest Word in Dictionary through Deleting (LC 524)

**Problem**: Find longest word in dictionary that is a subsequence of s.

**Pattern**: For each word, use two pointers to check if it's a subsequence of s.

```python
class Solution:
    def findLongestWord(self, s: str, dictionary: list[str]) -> str:
        result = ""
        for word in dictionary:
            if self.isSubsequence(word, s):
                if (len(word) > len(result) or
                        (len(word) == len(result) and word < result)):
                    result = word
        return result

    def isSubsequence(self, word: str, s: str) -> bool:
        i = 0
        for j in range(len(s)):
            if i >= len(word):
                break
            if word[i] == s[j]:
                i += 1
        return i == len(word)
```
