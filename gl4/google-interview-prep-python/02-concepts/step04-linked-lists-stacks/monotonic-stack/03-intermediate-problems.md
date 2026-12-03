# Monotonic Stack - Intermediate Problems

## Problem 1: Largest Rectangle in Histogram (LC 84)

**Problem**: Find the largest rectangular area in a histogram.

**Pattern**: For each bar, find how far it can extend left and right (bounded by first shorter bar on each side). This is PSE + NSE.

**Approach**: Use increasing stack. When popping, the popped bar's rectangle is bounded by current index (right) and new stack top (left).

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        n = len(heights)
        st = []
        maxArea = 0

        for i in range(n + 1):
            currHeight = 0 if i == n else heights[i]

            while st and heights[st[-1]] > currHeight:
                h = heights[st.pop()]
                width = i if not st else (i - st[-1] - 1)
                maxArea = max(maxArea, h * width)
            st.append(i)
        return maxArea
```

**Why increasing stack?** We want to find boundaries where bars become shorter. An increasing stack pops when a shorter bar arrives — that shorter bar is the right boundary, and the element below in stack is the left boundary.

**Width calculation**:
- If stack is empty after pop: width = i (extends to the beginning)
- Otherwise: width = i - st.top() - 1 (between left boundary and right boundary)

---

## Problem 2: Maximal Rectangle (LC 85)

**Problem**: Find the largest rectangle containing only 1's in a binary matrix.

**Pattern**: Build histogram row by row, apply LC 84 on each row.

```python
class Solution:
    def maximalRectangle(self, matrix: List[List[str]]) -> int:
        if not matrix:
            return 0
        m, n = len(matrix), len(matrix[0])
        heights = [0] * n
        maxArea = 0

        for i in range(m):
            for j in range(n):
                heights[j] = heights[j] + 1 if matrix[i][j] == '1' else 0
            maxArea = max(maxArea, self.largestRectangleArea(heights))
        return maxArea

    def largestRectangleArea(self, heights: List[int]) -> int:
        n = len(heights)
        st = []
        maxArea = 0

        for i in range(n + 1):
            h = 0 if i == n else heights[i]
            while st and heights[st[-1]] > h:
                height = heights[st.pop()]
                width = i if not st else (i - st[-1] - 1)
                maxArea = max(maxArea, height * width)
            st.append(i)
        return maxArea
```

---

## Problem 3: Trapping Rain Water (LC 42)

**Problem**: Given elevation map, compute how much water it can trap.

**Pattern**: Each bar traps water bounded by previous taller bar (decreasing stack approach).

**Stack Approach** (layer-by-layer, horizontal):
```python
class Solution:
    def trap(self, height: List[int]) -> int:
        st = []
        water = 0

        for i in range(len(height)):
            while st and height[st[-1]] < height[i]:
                bottom = height[st.pop()]
                if not st:
                    break

                width = i - st[-1] - 1
                h = min(height[i], height[st[-1]]) - bottom
                water += width * h
            st.append(i)
        return water
```

**Why decreasing stack?** We want to find where water can be trapped — between two taller bars with a valley. A decreasing stack detects when a taller bar arrives (right wall), the popped element is the bottom, and the new stack top is the left wall.

**Two-pointer approach** (for comparison):
```python
class Solution:
    def trap(self, height: List[int]) -> int:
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

---

## Problem 4: Remove K Digits (LC 402)

**Problem**: Remove k digits from number to make it smallest possible.

**Pattern**: Monotonic Increasing Stack (greedy: remove larger digits that precede smaller ones)

```python
class Solution:
    def removeKdigits(self, num: str, k: int) -> str:
        result = []  # list of chars used as a stack

        for c in num:
            while result and result[-1] > c and k > 0:
                result.pop()
                k -= 1
            result.append(c)

        # Remove remaining from the end
        while k > 0:
            result.pop()
            k -= 1

        # Remove leading zeros
        start = 0
        while start < len(result) and result[start] == '0':
            start += 1

        res = "".join(result[start:])
        return "0" if not res else res
```

---

## Problem 5: 132 Pattern (LC 456)

**Problem**: Find if there exists i < j < k such that nums[i] < nums[k] < nums[j].

**Pattern**: Traverse right-to-left with decreasing stack. Track the "third" element (nums[k]) as the last popped element.

```python
class Solution:
    def find132pattern(self, nums: List[int]) -> bool:
        n = len(nums)
        st = []  # decreasing stack
        third = -math.inf  # candidate for nums[k] (the "2" in 132)

        for i in range(n - 1, -1, -1):
            if nums[i] < third:
                return True  # found nums[i] < third < top

            while st and st[-1] < nums[i]:
                third = st.pop()  # largest value smaller than some element to its left
            st.append(nums[i])
        return False
```

**Key Insight**: Traversing right-to-left, we maintain a decreasing stack. When we pop elements (they're smaller than current), the last popped becomes our "third" candidate. If any future element (to the left) is smaller than "third", we found the pattern.

---

## Problem 6: Sum of Subarray Minimums (LC 907)

**Problem**: Find the sum of min(subarray) for all subarrays.

**Pattern**: For each element, count how many subarrays have it as the minimum. Use PSE and NSE to determine the range.

```python
class Solution:
    def sumSubarrayMins(self, arr: List[int]) -> int:
        n = len(arr)
        MOD = 10**9 + 7  # Python ints don't overflow; MOD is only needed for the required output

        left, right = [0] * n, [0] * n
        st = []

        # PSE: distance to previous smaller element (strictly smaller)
        for i in range(n):
            while st and arr[st[-1]] >= arr[i]:
                st.pop()
            left[i] = (i + 1) if not st else (i - st[-1])
            st.append(i)

        st.clear()

        # NSE: distance to next smaller element (strictly smaller for one side to handle duplicates)
        for i in range(n - 1, -1, -1):
            while st and arr[st[-1]] > arr[i]:
                st.pop()
            right[i] = (n - i) if not st else (st[-1] - i)
            st.append(i)

        result = 0
        for i in range(n):
            result = (result + arr[i] * left[i] % MOD * right[i]) % MOD
        return result
```

**Critical: Handling Duplicates**
- Use `>=` for left boundary and `>` for right boundary (or vice versa)
- This ensures each subarray is counted exactly once
- If both sides use `>=`, duplicate elements cause double-counting

---

## Problem 7: Sum of Subarray Ranges (LC 2104)

**Problem**: Sum of (max - min) for all subarrays = Sum of all subarray maximums - Sum of all subarray minimums.

```python
class Solution:
    def subArrayRanges(self, nums: List[int]) -> int:
        n = len(nums)
        sumMax = sumMin = 0  # Python ints are arbitrary precision (no long long needed)

        # Sum of subarray minimums
        st = []
        left, right = [0] * n, [0] * n
        for i in range(n):
            while st and nums[st[-1]] >= nums[i]:
                st.pop()
            left[i] = (i + 1) if not st else (i - st[-1])
            st.append(i)
        st.clear()
        for i in range(n - 1, -1, -1):
            while st and nums[st[-1]] > nums[i]:
                st.pop()
            right[i] = (n - i) if not st else (st[-1] - i)
            st.append(i)
        for i in range(n):
            sumMin += nums[i] * left[i] * right[i]

        # Sum of subarray maximums
        st = []
        left, right = [0] * n, [0] * n
        for i in range(n):
            while st and nums[st[-1]] <= nums[i]:
                st.pop()
            left[i] = (i + 1) if not st else (i - st[-1])
            st.append(i)
        st.clear()
        for i in range(n - 1, -1, -1):
            while st and nums[st[-1]] < nums[i]:
                st.pop()
            right[i] = (n - i) if not st else (st[-1] - i)
            st.append(i)
        for i in range(n):
            sumMax += nums[i] * left[i] * right[i]

        return sumMax - sumMin
```

---

## Problem 8: Asteroid Collision (LC 735)

**Problem**: Asteroids moving in a line; positive = right, negative = left. Find state after all collisions.

**Pattern**: Stack simulation with collision logic.

```python
class Solution:
    def asteroidCollision(self, asteroids: List[int]) -> List[int]:
        st = []

        for a in asteroids:
            destroyed = False

            while st and a < 0 and st[-1] > 0:
                if st[-1] < -a:
                    st.pop()
                elif st[-1] == -a:
                    st.pop()
                    destroyed = True
                    break
                else:
                    destroyed = True
                    break

            if not destroyed:
                st.append(a)
        return st
```

---

## Problem 9: Validate Stack Sequences (LC 946)

**Problem**: Given pushed and popped sequences, determine if this is a valid sequence of stack operations.

```python
class Solution:
    def validateStackSequences(self, pushed: List[int], popped: List[int]) -> bool:
        st = []
        j = 0

        for x in pushed:
            st.append(x)
            while st and st[-1] == popped[j]:
                st.pop()
                j += 1
        return not st
```
