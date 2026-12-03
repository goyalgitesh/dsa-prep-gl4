# Two Pointers - Hybrid Patterns

## Pattern 1: Two Pointers + Sorting

### When to use
When the problem involves finding pairs/triplets/k-tuples with a sum or comparison condition, sorting enables the two-pointer approach.

### Template: kSum
```python
# General k-sum: sort + recursively reduce to 2Sum
def kSum(nums: list[int], k: int, start: int, target: int) -> list[list[int]]:
    result = []
    if k == 2:
        lo, hi = start, len(nums) - 1
        while lo < hi:
            total = nums[lo] + nums[hi]  # Python ints don't overflow
            if total == target:
                result.append([nums[lo], nums[hi]])
                while lo < hi and nums[lo] == nums[lo + 1]:
                    lo += 1
                while lo < hi and nums[hi] == nums[hi - 1]:
                    hi -= 1
                lo += 1
                hi -= 1
            elif total < target:
                lo += 1
            else:
                hi -= 1
    else:
        for i in range(start, len(nums) - k + 1):
            if i > start and nums[i] == nums[i - 1]:
                continue
            sub = kSum(nums, k - 1, i + 1, target - nums[i])
            for v in sub:
                result.append([nums[i]] + v)
    return result
```

---

## Pattern 2: Two Pointers + Binary Search

### When to use
When one dimension is handled by two pointers and another requires binary search for efficiency.

### Example: 3Sum Closest (LC 16)
```python
class Solution:
    def threeSumClosest(self, nums: list[int], target: int) -> int:
        nums.sort()
        closest = nums[0] + nums[1] + nums[2]

        for i in range(len(nums) - 2):
            lo, hi = i + 1, len(nums) - 1
            while lo < hi:
                total = nums[i] + nums[lo] + nums[hi]
                if abs(total - target) < abs(closest - target):
                    closest = total
                if total < target:
                    lo += 1
                elif total > target:
                    hi -= 1
                else:
                    return target
        return closest
```

---

## Pattern 3: Two Pointers + Hash Map

### When to use
When two pointers alone can't handle the problem (e.g., unsorted data, need to track seen elements).

### Example: Two Sum (unsorted) — hash map replaces the second pointer
```python
def twoSum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i in range(len(nums)):
        complement = target - nums[i]
        if complement in seen:
            return [seen[complement], i]
        seen[nums[i]] = i
    return []
```

---

## Pattern 4: Two Pointers + Sliding Window

### When to use
Sliding window IS a special case of two pointers (same direction). The combination arises when both a window constraint and a pointer comparison are needed.

### Example: Longest Substring with At Most Two Distinct (combining window state with pointer logic)
```python
from collections import defaultdict

def lengthOfLongestSubstringTwoDistinct(s: str) -> int:
    freq = defaultdict(int)
    left, result = 0, 0
    for right in range(len(s)):
        freq[s[right]] += 1
        while len(freq) > 2:
            freq[s[left]] -= 1
            if freq[s[left]] == 0:
                del freq[s[left]]
            left += 1
        result = max(result, right - left + 1)
    return result
```

---

## Pattern 5: Two Pointers on Two Arrays (Merge Pattern)

### When to use
When processing two sorted sequences in tandem.

### Example: Find Median of Two Sorted Arrays — virtual merge with pointers
### Example: Intersection of Two Arrays II (LC 350)

```python
class Solution:
    def intersect(self, nums1: list[int], nums2: list[int]) -> list[int]:
        nums1.sort()
        nums2.sort()
        result = []
        i = j = 0
        while i < len(nums1) and j < len(nums2):
            if nums1[i] == nums2[j]:
                result.append(nums1[i])
                i += 1
                j += 1
            elif nums1[i] < nums2[j]:
                i += 1
            else:
                j += 1
        return result
```

---

## Pattern 6: Two Pointers + Greedy

### When to use
When the greedy choice determines which pointer to advance.

### Example: Assign Cookies (LC 455)
```python
class Solution:
    def findContentChildren(self, g: list[int], s: list[int]) -> int:
        g.sort()
        s.sort()
        child = cookie = 0
        while child < len(g) and cookie < len(s):
            if s[cookie] >= g[child]:
                child += 1
            cookie += 1
        return child
```
