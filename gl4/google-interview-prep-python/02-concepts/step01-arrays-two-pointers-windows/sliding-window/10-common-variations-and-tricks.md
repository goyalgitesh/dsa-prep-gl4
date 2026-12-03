# Sliding Window - Common Variations & Tricks

## Trick 1: Exactly K = atMost(K) - atMost(K-1)

**Problem**: Counting subarrays with exactly K of something is hard directly.

**Solution**: The atMost(K) function is natural for sliding window. Subtract to get exact.

```python
from collections import defaultdict

def exactlyK(nums: list[int], k: int) -> int:
    return atMost(nums, k) - atMost(nums, k - 1)

def atMost(nums: list[int], k: int) -> int:
    left, count = 0, 0
    freq = defaultdict(int)
    for right in range(len(nums)):
        freq[nums[right]] += 1
        if freq[nums[right]] == 1:
            k -= 1  # new distinct
        while k < 0:
            freq[nums[left]] -= 1
            if freq[nums[left]] == 0:
                k += 1
            left += 1
        count += right - left + 1  # all subarrays ending at right
    return count
```

**Applies to**: Subarrays with exactly K distinct, exactly K odd numbers, exactly K zeros, etc.

## Trick 2: Frequency Array vs HashMap

```python
# Use list when charset is known and small (faster, no hash overhead):
freq = [0] * 26   # lowercase letters
freq = [0] * 128  # ASCII characters

# Use dict / Counter when values are large/unbounded:
freq = {}  # or collections.Counter() / defaultdict(int); array elements up to 10^9
```

**Performance**: Array is 5-10x faster due to no hashing, cache locality.

## Trick 3: The "Never Shrink" Optimization

For "longest" problems, the window never needs to shrink below a previously valid size:

```python
# Standard (correct but slightly slower):
#   while invalid: shrink
#   result = max(result, window_size)

# Optimized: use "if" instead of "while" — window only grows
#   if invalid: shrink once
# Window size never decreases, so result is final window size
# Works for: Longest Repeating Character Replacement, Max Consecutive Ones III
```

**Why it works**: We only care about finding a LONGER valid window. If current window is invalid and same length as best, shrinking one element is enough — either it becomes valid (same length as best) or we expand next iteration.

## Trick 4: Inverse Window Technique

**Problem**: "Pick elements from edges" → hard to window.

**Solution**: Instead, find the optimal middle (complement).

```python
# "Take k cards from front/back, maximize sum"
# → Minimize sum of middle (n-k) cards using fixed window

# "Remove elements from front/back to get sum = x"
# → Find longest middle subarray with sum = totalSum - x
```

## Trick 5: Circular Array Sliding Window

```python
# Double the array and use window of size n:
doubled = s + s
# Slide window of size n over doubled string
for i in range(2 * n):
    # add doubled[i] to window
    if i >= n:
        pass  # remove doubled[i-n]
    if i >= n - 1:
        pass  # process complete window
```

## Trick 6: Multi-Window / Two Constraint Tracking

When you need to track multiple conditions simultaneously:

```python
# Count subarrays where min=minK AND max=maxK
lastMin = lastMax = lastBad = -1
for i in range(n):
    if nums[i] == minK:
        lastMin = i
    if nums[i] == maxK:
        lastMax = i
    if nums[i] < minK or nums[i] > maxK:
        lastBad = i
    result += max(0, min(lastMin, lastMax) - lastBad)
```

## Trick 7: Window with Lazy Deletion (using Counter)

Instead of truly removing elements, use a counter to track validity:

```python
# "matched" counter pattern for Minimum Window Substring:
need = [0] * 128
required = len(t)  # how many chars still needed

# Expand: if we fulfill a needed char, decrement required
if need[ord(s[right])] > 0:
    required -= 1
need[ord(s[right])] -= 1

# Shrink: if we lose a needed char, increment required
need[ord(s[left])] += 1
if need[ord(s[left])] > 0:
    required += 1

# Valid when: required == 0
```

## Trick 8: Fixed Window Without Explicit Left Pointer

```python
# Instead of maintaining left pointer, use i - k:
for i in range(n):
    # add nums[i]
    if i >= k:
        pass  # remove nums[i - k] (this is the element leaving)
    if i >= k - 1:
        pass  # window is complete, process result
```

## Trick 9: Counting New Subarrays at Each Expansion

When each expansion creates new valid subarrays:

```python
# For valid window [left, right], new subarrays ending at right:
count += right - left + 1
# These are: [left..right], [left+1..right], ..., [right..right]
```

## Trick 10: Handling "At Least K" Problems

```python
# "At least K" = Total - "at most K-1"
atLeastK = totalSubarrays - atMost(k - 1)
# where totalSubarrays = n*(n+1)//2

# Or equivalently: for each right, find the rightmost left where condition holds,
# then count = left + 1 (all positions 0..left give valid subarrays)
```

## Quick Reference: Choosing the Right Approach

| Constraint | Approach |
|---|---|
| All positive, sum >= target | Simple variable window |
| Negative numbers, sum >= target | Prefix sum + monotonic deque |
| At most K distinct | Variable window + freq map |
| Exactly K distinct | atMost(K) - atMost(K-1) |
| Fixed size k | Fixed window template |
| Max/min in window | Monotonic deque |
| Anagram/permutation | Fixed window + frequency matching |
| From edges (front/back) | Inverse: window on the middle |
| Circular array | Double the array |
