# Monotonic Stack - Basic Problems

## Problem 1: Next Greater Element I (LC 496)

**Problem**: Given two arrays nums1 and nums2 where nums1 is a subset of nums2, find the next greater element for each element in nums1 within nums2.

**Pattern**: Next Greater Element → Decreasing Stack

```python
class Solution:
    def nextGreaterElement(self, nums1: List[int], nums2: List[int]) -> List[int]:
        nge = {}
        st = []

        for num in nums2:
            while st and st[-1] < num:
                nge[st.pop()] = num
            st.append(num)

        result = []
        for num in nums1:
            result.append(nge[num] if num in nge else -1)
        return result
```

---

## Problem 2: Next Greater Element II (LC 503) - Circular Array

**Problem**: Given a circular array, find the next greater element for each element.

**Pattern**: Circular array → traverse twice (2*n), use modulo for index

```python
class Solution:
    def nextGreaterElements(self, nums: List[int]) -> List[int]:
        n = len(nums)
        result = [-1] * n
        st = []  # stores indices

        # Traverse twice to handle circular nature
        for i in range(2 * n):
            curr = nums[i % n]
            while st and nums[st[-1]] < curr:
                result[st.pop()] = curr
            if i < n:
                st.append(i)  # only push in first pass
        return result
```

**Key Insight**: For circular arrays, iterate 2n times but only push indices from the first n elements.

---

## Problem 3: Daily Temperatures (LC 739)

**Problem**: Given temperatures array, find how many days you have to wait for a warmer temperature.

**Pattern**: Next Greater Element (by index distance) → Decreasing Stack

```python
class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        n = len(temperatures)
        result = [0] * n
        st = []

        for i in range(n):
            while st and temperatures[st[-1]] < temperatures[i]:
                idx = st.pop()
                result[idx] = i - idx
            st.append(i)
        return result
```

---

## Problem 4: Online Stock Span (LC 901)

**Problem**: Find the span of stock prices - consecutive days (including today) where price was <= today's price.

**Pattern**: Previous Greater Element (count distance) → Decreasing Stack

```python
class StockSpanner:
    def __init__(self):
        self.st = []  # (price, span)

    def next(self, price: int) -> int:
        span = 1
        while self.st and self.st[-1][0] <= price:
            span += self.st.pop()[1]
        self.st.append((price, span))
        return span
```

**Key Insight**: Instead of storing indices, accumulate spans as elements are popped.

---

## Problem 5: Remove Duplicates (LC 316 / LC 1081)

**Problem**: Remove duplicate letters so that every letter appears once and the result is the smallest in lexicographical order.

**Pattern**: Monotonic Increasing Stack + greedy (maintain smallest order)

```python
class Solution:
    def removeDuplicateLetters(self, s: str) -> str:
        lastIdx = [0] * 26
        inStack = [False] * 26

        for i in range(len(s)):
            lastIdx[ord(s[i]) - ord('a')] = i

        result = []  # list of chars used as a stack
        for i in range(len(s)):
            c = ord(s[i]) - ord('a')
            if inStack[c]:
                continue

            # Monotonic increasing: pop larger chars if they appear later
            while (result and result[-1] > s[i]
                   and lastIdx[ord(result[-1]) - ord('a')] > i):
                inStack[ord(result[-1]) - ord('a')] = False
                result.pop()
            result.append(s[i])
            inStack[c] = True
        return "".join(result)
```

---

## Problem 6: Final Prices With a Special Discount (LC 1475)

**Problem**: For each item, find the first item with price <= current price to the right (next smaller or equal).

**Pattern**: Next Smaller or Equal Element → Increasing Stack

```python
class Solution:
    def finalPrices(self, prices: List[int]) -> List[int]:
        n = len(prices)
        result = prices[:]
        st = []

        for i in range(n):
            while st and prices[st[-1]] >= prices[i]:
                result[st.pop()] -= prices[i]
            st.append(i)
        return result
```

---

## Problem 7: Smallest Subsequence of Distinct Characters (LC 1081)

Same as LC 316 (Remove Duplicate Letters). Identical solution.

---

## Problem 8: Buildings With an Ocean View (LC 1762)

**Problem**: Find buildings that have an ocean view (no taller building to the right).

**Pattern**: Monotonic Decreasing Stack (from right) or traverse right-to-left

```python
class Solution:
    def findBuildings(self, heights: List[int]) -> List[int]:
        result = []
        maxSoFar = 0

        for i in range(len(heights) - 1, -1, -1):
            if heights[i] > maxSoFar:
                result.append(i)
                maxSoFar = heights[i]
        result.reverse()
        return result
```

**Stack-based approach**:
```python
class Solution:
    def findBuildings(self, heights: List[int]) -> List[int]:
        st = []  # decreasing stack

        for i in range(len(heights)):
            while st and heights[st[-1]] <= heights[i]:
                st.pop()
            st.append(i)

        result = []
        while st:
            result.append(st.pop())
        result.reverse()
        return result
```
