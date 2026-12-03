# Two Pointers - Intermediate Problems

## Problem 1: 3Sum (LC 15)

**Problem**: Find all unique triplets that sum to zero.

**Pattern**: Sort + fix one element + two-pointer on remainder

```python
class Solution:
    def threeSum(self, nums: list[int]) -> list[list[int]]:
        nums.sort()
        result = []

        for i in range(len(nums) - 2):
            if i > 0 and nums[i] == nums[i - 1]:
                continue  # skip duplicates
            left, right = i + 1, len(nums) - 1
            target = -nums[i]

            while left < right:
                total = nums[left] + nums[right]
                if total == target:
                    result.append([nums[i], nums[left], nums[right]])
                    while left < right and nums[left] == nums[left + 1]:
                        left += 1
                    while left < right and nums[right] == nums[right - 1]:
                        right -= 1
                    left += 1
                    right -= 1
                elif total < target:
                    left += 1
                else:
                    right -= 1
        return result
```

**Duplicate handling**: Skip duplicate values for `i`, `left`, and `right` after finding a triplet.

---

## Problem 2: Container With Most Water (LC 11)

**Problem**: Find two lines forming container with most water.

**Pattern**: Opposite direction — move the shorter line inward

```python
class Solution:
    def maxArea(self, height: list[int]) -> int:
        left, right, result = 0, len(height) - 1, 0
        while left < right:
            area = min(height[left], height[right]) * (right - left)
            result = max(result, area)
            if height[left] < height[right]:
                left += 1
            else:
                right -= 1
        return result
```

---

## Problem 3: Sort Colors (LC 75) - Dutch National Flag

**Problem**: Sort array of 0s, 1s, 2s in-place with one pass.

**Pattern**: Three pointers — low, mid, high

```python
class Solution:
    def sortColors(self, nums: list[int]) -> None:
        low, mid, high = 0, 0, len(nums) - 1
        while mid <= high:
            if nums[mid] == 0:
                nums[low], nums[mid] = nums[mid], nums[low]
                low += 1
                mid += 1
            elif nums[mid] == 1:
                mid += 1
            else:
                nums[mid], nums[high] = nums[high], nums[mid]
                high -= 1
                # don't advance mid — swapped element needs inspection
```

**Invariant**: [0..low-1] = 0s, [low..mid-1] = 1s, [high+1..n-1] = 2s, [mid..high] = unprocessed.

---

## Problem 4: Trapping Rain Water (LC 42) - Two Pointer Approach

**Problem**: Compute trapped water given elevation map.

**Pattern**: Opposite direction — track leftMax and rightMax

```python
class Solution:
    def trap(self, height: list[int]) -> int:
        left, right = 0, len(height) - 1
        leftMax = rightMax = water = 0
        while left < right:
            if height[left] < height[right]:
                leftMax = max(leftMax, height[left])
                water += leftMax - height[left]
                left += 1
            else:
                rightMax = max(rightMax, height[right])
                water += rightMax - height[right]
                right -= 1
        return water
```

**Why it works**: Water at any position = `min(leftMax, rightMax) - height[i]`. By processing the shorter side, we know `min(leftMax, rightMax)` is the side we're processing (the other side is guaranteed >= current side's max).

---

## Problem 5: Longest Mountain in Array (LC 845)

**Problem**: Find length of longest mountain (strictly increasing then strictly decreasing).

**Pattern**: Same direction — expand from peak

```python
class Solution:
    def longestMountain(self, arr: list[int]) -> int:
        n, result = len(arr), 0
        i = 1
        while i < n - 1:
            if arr[i] > arr[i - 1] and arr[i] > arr[i + 1]:
                left = right = i
                while left > 0 and arr[left - 1] < arr[left]:
                    left -= 1
                while right < n - 1 and arr[right + 1] < arr[right]:
                    right += 1
                result = max(result, right - left + 1)
                i = right + 1
            else:
                i += 1
        return result
```

---

## Problem 6: Boats to Save People (LC 881)

**Problem**: Each boat carries at most 2 people with weight limit. Minimize boats.

**Pattern**: Sort + opposite direction — pair heaviest with lightest if possible

```python
class Solution:
    def numRescueBoats(self, people: list[int], limit: int) -> int:
        people.sort()
        left, right, boats = 0, len(people) - 1, 0
        while left <= right:
            if people[left] + people[right] <= limit:
                left += 1
            right -= 1
            boats += 1
        return boats
```

---

## Problem 7: Interval List Intersections (LC 986)

**Problem**: Find intersection of two sorted interval lists.

**Pattern**: Merge-style — advance the pointer whose interval ends first

```python
class Solution:
    def intervalIntersection(self, firstList: list[list[int]],
                             secondList: list[list[int]]) -> list[list[int]]:
        result = []
        i = j = 0
        while i < len(firstList) and j < len(secondList):
            lo = max(firstList[i][0], secondList[j][0])
            hi = min(firstList[i][1], secondList[j][1])
            if lo <= hi:
                result.append([lo, hi])

            if firstList[i][1] < secondList[j][1]:
                i += 1
            else:
                j += 1
        return result
```

---

## Problem 8: Partition Labels (LC 763)

**Problem**: Partition string into max parts where each letter appears in at most one part.

**Pattern**: Greedy with end-tracking pointer

```python
class Solution:
    def partitionLabels(self, s: str) -> list[int]:
        lastIndex = [0] * 26
        for i in range(len(s)):
            lastIndex[ord(s[i]) - ord('a')] = i

        result = []
        start = end = 0
        for i in range(len(s)):
            end = max(end, lastIndex[ord(s[i]) - ord('a')])
            if i == end:
                result.append(end - start + 1)
                start = i + 1
        return result
```
