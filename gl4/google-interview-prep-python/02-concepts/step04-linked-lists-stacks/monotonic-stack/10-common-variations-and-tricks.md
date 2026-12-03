# Monotonic Stack - Common Variations & Tricks

## Trick 1: Sentinel Values

**Problem**: Code gets complex handling empty stack cases.
**Solution**: Push a sentinel value at the beginning or end.

```python
# Instead of checking st.empty() everywhere:
def largestRectangleArea(heights: List[int]) -> int:
    heights.append(0)  # sentinel at end forces all elements to be popped
    n = len(heights)
    st = [-1]  # sentinel at start: acts as left boundary
    maxArea = 0

    for i in range(n):
        while st[-1] != -1 and heights[st[-1]] > heights[i]:
            h = heights[st.pop()]
            width = i - st[-1] - 1  # no empty check needed!
            maxArea = max(maxArea, h * width)
        st.append(i)
    heights.pop()  # restore
    return maxArea
```

## Trick 2: Using String/Vector as Stack

**Problem**: Need to build result incrementally.
**Solution**: Use a `list` (or a list of chars) as the stack (join once at the end).

```python
# Remove K Digits - list of chars as stack
def removeKdigits(num: str, k: int) -> str:
    result = []  # acts as stack with append/pop
    for c in num:
        while result and result[-1] > c and k > 0:
            result.pop()
            k -= 1
        result.append(c)
    # ...
```

## Trick 3: Single Pass for Both Boundaries

**Problem**: Need both PSE and NSE, want to avoid two passes.
**Solution**: When an element is popped, you know both boundaries.

```python
def largestRectangleArea(heights: List[int]) -> int:
    n = len(heights)
    st = []
    maxArea = 0

    for i in range(n + 1):
        curr = 0 if i == n else heights[i]
        while st and heights[st[-1]] > curr:
            mid = st.pop()
            leftBound = -1 if not st else st[-1]  # PSE index
            rightBound = i                        # NSE index
            area = heights[mid] * (rightBound - leftBound - 1)
            maxArea = max(maxArea, area)
        st.append(i)
    return maxArea
```

## Trick 4: Accumulating Values in Stack

**Problem**: Need cumulative information (span, sum, count) as elements are consumed.

```python
# Stock Span: accumulate spans
def next(price: int) -> int:
    span = 1
    while st and st[-1][0] <= price:
        span += st[-1][1]  # absorb consumed element's span
        st.pop()
    st.append((price, span))
    return span
```

## Trick 5: Right-to-Left Traversal

**Problem**: Need to determine something about elements to the right first.
**Solution**: Process array from right to left.

```python
# Number of Visible People (process R->L)
for i in range(n - 1, -1, -1):
    count = 0
    while st and heights[st[-1]] < heights[i]:
        count += 1  # can see this person
        st.pop()    # they're blocked now
    if st:
        count += 1  # can see the taller person too
    result[i] = count
    st.append(i)
```

## Trick 6: Monotonic Stack on Transformed Data

**Problem**: The monotonic property applies to derived values, not raw input.

```python
# Longest Well-Performing Interval: transform hours > 8 to +1, else -1
# Then find longest subarray with sum > 0
# = find maximum width ramp on prefix sums

# Odd Even Jumps: sort indices by value, then use stack on sorted order
```

## Trick 7: Lazy Propagation with Stack

**Problem**: Elements depend on cascading effects of other elements.

```python
# Steps to Make Array Non-decreasing (LC 2289)
# Each element tracks how many "rounds" its removal takes
for i in range(n - 1, -1, -1):
    steps = 0
    while st and nums[i] > nums[st[-1]]:
        steps = max(steps + 1, dp[st[-1]])
        st.pop()
    dp[i] = steps
    st.append(i)
```

## Trick 8: Multiple Stacks

**Problem**: Need to track different properties simultaneously.

```python
# Longest Subarray With Absolute Diff <= Limit
# Use TWO deques: one for max, one for min
maxDq = deque()  # decreasing
minDq = deque()  # increasing

# Both maintained simultaneously in the same loop
```

## Trick 9: Stack + HashMap for O(1) Lookup

**Problem**: Need to check if an element exists in the "active" set.

```python
# Remove Duplicate Letters: track which letters are currently in stack
inStack = [False] * 26
# Before pushing, check if already present
if inStack[c]:
    continue
# When popping, mark as not in stack
inStack[ord(result[-1]) - ord('a')] = False
```

## Trick 10: Monotonic Stack for Nearest Valid Position

**Problem**: Jump to nearest position satisfying some condition.

```python
# Next Greater Element with frequency condition
# Store in stack only elements that satisfy the condition
# Stack acts as a filter + monotonic structure
```

---

## Common Pitfalls and Debugging

### Pitfall 1: Infinite Loop
```python
# WRONG: condition that never makes progress
while st and arr[st[-1]] > arr[i]:
    pass  # forgot to pop!
# FIX: Always pop inside the while loop
```

### Pitfall 2: Accessing Popped Element
```python
# WRONG: accessing top after pop
st.pop()
prev = st[-1]  # This is the element BELOW, not the popped one! (IndexError if now empty)

# FIX: Save before popping
popped = st.pop()
prev = -1 if not st else st[-1]
```

### Pitfall 3: Wrong Width for Histogram
```python
# After popping element at index mid:
# Width is NOT (i - mid)
# Width IS (i - st[-1] - 1) or (i) if stack is empty

# Because there might be elements between st[-1] and mid that were
# already popped (they were taller than mid), so mid's rectangle
# extends past them.
```

### Pitfall 4: Modifying Input Array
```python
# BAD: heights.append(0) modifies input
# GOOD: check 0 if i == n else heights[i]
```

### Pitfall 5: Integer Overflow in Contribution
```python
# When computing arr[i] * left[i] * right[i]:
# In C++ you must use long long; Python ints never overflow
contribution = arr[i] * left[i] * right[i]
```

---

## Template Library (Copy-Paste Ready)

### Template A: All Four Boundaries in One File
```python
from dataclasses import dataclass, field


@dataclass
class Boundaries:
    prevSmaller: List[int] = field(default_factory=list)
    nextSmaller: List[int] = field(default_factory=list)
    prevGreater: List[int] = field(default_factory=list)
    nextGreater: List[int] = field(default_factory=list)


def computeAll(arr: List[int]) -> Boundaries:
    n = len(arr)
    b = Boundaries()
    b.prevSmaller = [-1] * n
    b.nextSmaller = [n] * n
    b.prevGreater = [-1] * n
    b.nextGreater = [n] * n

    incSt, decSt = [], []

    for i in range(n):
        # Previous Smaller
        while incSt and arr[incSt[-1]] >= arr[i]:
            incSt.pop()
        b.prevSmaller[i] = -1 if not incSt else incSt[-1]
        incSt.append(i)

        # Previous Greater
        while decSt and arr[decSt[-1]] <= arr[i]:
            decSt.pop()
        b.prevGreater[i] = -1 if not decSt else decSt[-1]
        decSt.append(i)

    incSt.clear()
    decSt.clear()

    for i in range(n - 1, -1, -1):
        # Next Smaller
        while incSt and arr[incSt[-1]] >= arr[i]:
            incSt.pop()
        b.nextSmaller[i] = n if not incSt else incSt[-1]
        incSt.append(i)

        # Next Greater
        while decSt and arr[decSt[-1]] <= arr[i]:
            decSt.pop()
        b.nextGreater[i] = n if not decSt else decSt[-1]
        decSt.append(i)

    return b
```

### Template B: Contribution Technique with Duplicate Handling
```python
def sumOfSubarrayProperty(arr: List[int], asMinimum: bool) -> int:
    n = len(arr)
    left, right = [0] * n, [0] * n
    st = []

    for i in range(n):
        if asMinimum:
            while st and arr[st[-1]] >= arr[i]:
                st.pop()
        else:
            while st and arr[st[-1]] <= arr[i]:
                st.pop()
        left[i] = (i + 1) if not st else (i - st[-1])
        st.append(i)
    st.clear()

    for i in range(n - 1, -1, -1):
        if asMinimum:
            while st and arr[st[-1]] > arr[i]:
                st.pop()
        else:
            while st and arr[st[-1]] < arr[i]:
                st.pop()
        right[i] = (n - i) if not st else (st[-1] - i)
        st.append(i)

    total = 0  # Python int: no overflow
    for i in range(n):
        total += arr[i] * left[i] * right[i]
    return total
```

### Template C: Maximum Width Ramp
```python
def maxWidthRamp(nums: List[int]) -> int:
    n = len(nums)
    st = []

    # Build decreasing stack (potential left boundaries)
    for i in range(n):
        if not st or nums[st[-1]] > nums[i]:
            st.append(i)

    # Scan from right
    ans = 0
    for j in range(n - 1, -1, -1):
        while st and nums[st[-1]] <= nums[j]:
            ans = max(ans, j - st.pop())
    return ans
```
