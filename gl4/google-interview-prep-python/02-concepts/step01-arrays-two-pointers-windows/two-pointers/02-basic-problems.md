# Two Pointers - Basic Problems

## Problem 1: Two Sum II - Input Array Is Sorted (LC 167)

**Problem**: Find two numbers in sorted array that sum to target.

**Pattern**: Opposite direction

```python
class Solution:
    def twoSum(self, numbers: list[int], target: int) -> list[int]:
        left, right = 0, len(numbers) - 1
        while left < right:
            total = numbers[left] + numbers[right]
            if total == target:
                return [left + 1, right + 1]
            elif total < target:
                left += 1
            else:
                right -= 1
        return []
```

---

## Problem 2: Remove Duplicates from Sorted Array (LC 26)

**Problem**: Remove duplicates in-place from sorted array, return new length.

**Pattern**: Same direction (read-write)

```python
class Solution:
    def removeDuplicates(self, nums: list[int]) -> int:
        if not nums:
            return 0
        write = 1
        for read in range(1, len(nums)):
            if nums[read] != nums[write - 1]:
                nums[write] = nums[read]
                write += 1
        return write
```

---

## Problem 3: Move Zeroes (LC 283)

**Problem**: Move all zeros to end while maintaining relative order of non-zeros.

**Pattern**: Same direction (read-write) — write pointer tracks next non-zero position

```python
class Solution:
    def moveZeroes(self, nums: list[int]) -> None:
        write = 0
        for read in range(len(nums)):
            if nums[read] != 0:
                nums[write], nums[read] = nums[read], nums[write]
                write += 1
```

---

## Problem 4: Valid Palindrome (LC 125)

**Problem**: Check if string is palindrome considering only alphanumeric characters.

**Pattern**: Opposite direction

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        left, right = 0, len(s) - 1
        while left < right:
            while left < right and not s[left].isalnum():
                left += 1
            while left < right and not s[right].isalnum():
                right -= 1
            if s[left].lower() != s[right].lower():
                return False
            left += 1
            right -= 1
        return True
```

---

## Problem 5: Merge Sorted Array (LC 88)

**Problem**: Merge nums2 into nums1 (both sorted). nums1 has extra space.

**Pattern**: Merge-style from the end (avoids overwriting)

```python
class Solution:
    def merge(self, nums1: list[int], m: int, nums2: list[int], n: int) -> None:
        i, j, k = m - 1, n - 1, m + n - 1
        while i >= 0 and j >= 0:
            if nums1[i] > nums2[j]:
                nums1[k] = nums1[i]
                i -= 1
            else:
                nums1[k] = nums2[j]
                j -= 1
            k -= 1
        while j >= 0:
            nums1[k] = nums2[j]
            j -= 1
            k -= 1
```

**Key Insight**: Merge from the end to avoid overwriting unprocessed elements.

---

## Problem 6: Squares of a Sorted Array (LC 977)

**Problem**: Return squares of sorted array in sorted order.

**Pattern**: Opposite direction — largest squares come from the ends

```python
class Solution:
    def sortedSquares(self, nums: list[int]) -> list[int]:
        n = len(nums)
        result = [0] * n
        left, right, pos = 0, n - 1, n - 1
        while left <= right:
            lsq = nums[left] * nums[left]
            rsq = nums[right] * nums[right]
            if lsq > rsq:
                result[pos] = lsq
                left += 1
            else:
                result[pos] = rsq
                right -= 1
            pos -= 1
        return result
```

---

## Problem 7: Is Subsequence (LC 392)

**Problem**: Check if s is a subsequence of t.

**Pattern**: Same direction — one pointer per string

```python
class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        i = j = 0
        while i < len(s) and j < len(t):
            if s[i] == t[j]:
                i += 1
            j += 1
        return i == len(s)
```

---

## Problem 8: Reverse String (LC 344)

**Problem**: Reverse a string in-place.

**Pattern**: Opposite direction — swap from both ends

```python
class Solution:
    def reverseString(self, s: list[str]) -> None:
        left, right = 0, len(s) - 1
        while left < right:
            s[left], s[right] = s[right], s[left]
            left += 1
            right -= 1
```
