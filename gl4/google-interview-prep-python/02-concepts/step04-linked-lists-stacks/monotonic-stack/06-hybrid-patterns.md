# Monotonic Stack - Hybrid & Advanced Patterns

## Pattern 1: Monotonic Stack + DP

### When to use
When the DP transition requires finding previous/next boundary efficiently.

### Template
```python
# dp[i] depends on finding the nearest element with some property
# Stack maintains candidates for the transition
for i in range(n):
    while st and transition_condition(st[-1], i):
        # Update dp or process popped element
        st.pop()
    dp[i] = compute(st[-1], i)  # use stack top as the boundary
    st.append(i)
```

### Example: Largest Rectangle (dp[i] = max rectangle ending at bar i)
### Example: Jump Game VI (LC 1696) - DP + Monotonic Deque

```python
from collections import deque


class Solution:
    def maxResult(self, nums: List[int], k: int) -> int:
        n = len(nums)
        dp = [0] * n
        dp[0] = nums[0]
        dq = deque()
        dq.append(0)

        for i in range(1, n):
            while dq and dq[0] < i - k:
                dq.popleft()
            dp[i] = dp[dq[0]] + nums[i]
            while dq and dp[dq[-1]] <= dp[i]:
                dq.pop()
            dq.append(i)
        return dp[n - 1]
```

---

## Pattern 2: Monotonic Stack + Prefix Sum

### When to use
When you need the sum of elements in the range defined by stack boundaries.

### Template
```python
prefix = [0] * (n + 1)
for i in range(n):
    prefix[i + 1] = prefix[i] + arr[i]

# For each element, find boundaries via stack, then:
rangeSum = prefix[right] - prefix[left + 1]
contribution = arr[i] * rangeSum
```

### Key Problems
- Maximum Subarray Min-Product (LC 1856)
- Sum of Total Strength of Wizards (LC 2281) — prefix of prefix sums

---

## Pattern 3: Monotonic Stack + Sorting/Coordinate Compression

### When to use
When "next greater" is not by position but by value ordering.

### Example: Odd Even Jumps (LC 975)
Sort indices by value, then use monotonic stack on sorted order to find next valid jump target.

### Example: Number of Visible Points
Sort by angle, use stack to handle visibility.

---

## Pattern 4: Monotonic Stack + Binary Search

### When to use
When you need to find a specific position in the stack efficiently.

### Example: Russian Doll Envelopes / LIS

```python
# Patience sorting: maintain sorted "tops" of piles
# Binary search for position = monotonic property on the "stack" of piles
import bisect


def lengthOfLIS(nums: List[int]) -> int:
    tails = []  # tails[i] = smallest tail of all increasing subsequences of length i+1

    for num in nums:
        i = bisect.bisect_left(tails, num)  # lower_bound
        if i == len(tails):
            tails.append(num)
        else:
            tails[i] = num
    return len(tails)
```

---

## Pattern 5: Monotonic Stack + Contribution Technique

### When to use
Instead of iterating over all subarrays, compute each element's contribution as min/max.

### Core Formula
For element at index i as the minimum:
- left[i] = distance to previous smaller element = number of valid left endpoints
- right[i] = distance to next smaller element = number of valid right endpoints
- Number of subarrays where arr[i] is minimum = left[i] * right[i]
- Contribution = arr[i] * left[i] * right[i]

### Handling Duplicates (CRITICAL)
```
// To avoid double-counting when duplicates exist:
// One side uses STRICT inequality, the other uses NON-STRICT

// Option A: strict left, non-strict right
left:  while (stack.top() >= arr[i]) pop   // pop equal elements
right: while (stack.top() > arr[i]) pop    // keep equal elements

// Option B: non-strict left, strict right
left:  while (stack.top() > arr[i]) pop    // keep equal elements  
right: while (stack.top() >= arr[i]) pop   // pop equal elements
```

### Problems using this pattern:
- Sum of Subarray Minimums (LC 907)
- Sum of Subarray Ranges (LC 2104)
- Sum of Total Strength of Wizards (LC 2281)
- Maximum Subarray Min-Product (LC 1856)

---

## Pattern 6: Monotonic Stack + Greedy

### When to use
When building optimal sequence by greedily removing suboptimal elements.

### Template: Build Smallest/Largest Subsequence of Length k
```python
def maxSubsequence(nums: List[int], k: int) -> List[int]:
    n = len(nums)
    toRemove = n - k
    result = []

    for num in nums:
        while result and result[-1] < num and toRemove > 0:
            result.pop()
            toRemove -= 1
        result.append(num)
    return result[:k]
```

### Problems:
- Remove K Digits (LC 402)
- Create Maximum Number (LC 321)
- Remove Duplicate Letters (LC 316)
- Most Competitive Subsequence (LC 1673)

---

## Pattern 7: Monotonic Stack + Histogram

### When to use
2D problems that can be decomposed into per-row histograms.

### Template
```python
for row in range(m):
    # Build histogram heights
    for col in range(n):
        heights[col] = heights[col] + 1 if matrix[row][col] == '1' else 0
    # Apply 1D monotonic stack solution
    answer = combine(answer, solveHistogram(heights))
```

### Problems:
- Maximal Rectangle (LC 85)
- Count Submatrices With All Ones (LC 1504)
- Maximum Score of a Good Subarray (LC 1793)

---

## Pattern 8: Monotonic Stack on Indices after Transformation

### When to use
When the monotonic property applies after transforming the data (e.g., prefix sums, ratios, angles).

### Example: Maximum Width Ramp on Prefix Sums
```python
# Transform: prefix[i]
# Problem becomes: find max j - i where prefix[j] >= prefix[i]
# Use monotonic stack on prefix array
```

### Example: Longest Well-Performing Interval (LC 1124)
Transform to +1/-1 prefix sums, then apply maximum width ramp.

---

## Pattern 9: Two-Stack / Double-Ended Monotonic Stack

### When to use
When you need both left and right boundaries simultaneously, or process from both directions.

### Template: Find left and right boundaries in single pass
```python
# Single-pass approach using what's popped and what remains
for i in range(n + 1):
    curr = sentinel if i == n else arr[i]
    while st and arr[st[-1]] > curr:
        mid = st.pop()
        left = -1 if not st else st[-1]  # PSE
        right = i                        # NSE
        # Process element mid with boundaries [left, right]
    st.append(i)
```

This avoids needing two separate passes.

---

## Pattern 10: Monotonic Stack with State

### When to use
When each stack element needs additional information beyond just index/value.

### Stack stores tuples: {index, value, count/time/sum/...}

### Example: Steps to Make Array Non-Decreasing (LC 2289)
Stack stores {value, removal_time}

### Example: Online Stock Span (LC 901)
Stack stores (price, accumulated_span)

### Example: Longest Continuous Subarray With Absolute Diff <= Limit (LC 1438)
Two deques tracking running min and max.

```python
from collections import deque


class Solution:
    def longestSubarray(self, nums: List[int], limit: int) -> int:
        minDq, maxDq = deque(), deque()
        left = ans = 0

        for right in range(len(nums)):
            while maxDq and nums[maxDq[-1]] <= nums[right]:
                maxDq.pop()
            while minDq and nums[minDq[-1]] >= nums[right]:
                minDq.pop()
            maxDq.append(right)
            minDq.append(right)

            while nums[maxDq[0]] - nums[minDq[0]] > limit:
                left += 1
                if maxDq[0] < left:
                    maxDq.popleft()
                if minDq[0] < left:
                    minDq.popleft()
            ans = max(ans, right - left + 1)
        return ans
```

---

## Pattern 11: Monotonic Stack + Segment Tree / BIT

### When to use
When you need range queries on boundaries found by monotonic stack.

### Example: Count of Range Sum with Stack Boundaries
For each element, after finding its extent as minimum, query a segment tree for some aggregate over that range.

---

## Pattern 12: Circular Array + Monotonic Stack

### Template
```python
# Iterate 2*n times, use modulo
for i in range(2 * n):
    idx = i % n
    while st and condition(st[-1], idx):
        process(st[-1], idx)
        st.pop()
    if i < n:
        st.append(idx)
```

### Problems:
- Next Greater Element II (LC 503)
- Circular subarray problems
