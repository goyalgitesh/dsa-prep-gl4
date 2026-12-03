# Sliding Window - Hybrid Patterns

## Pattern 1: Sliding Window + Hash Map

### When to use
When tracking frequencies, counts of distinct elements, or matching character sets.

### Template
```python
from collections import defaultdict

freq = defaultdict(int)
left = 0
for right in range(n):
    freq[s[right]] += 1
    while condition_violated(freq):  # condition violated based on freq
        freq[s[left]] -= 1
        if freq[s[left]] == 0:
            del freq[s[left]]
        left += 1
    # update result
```

### Key problems: Minimum Window Substring, Longest with K Distinct, Subarrays with K Different

---

## Pattern 2: Sliding Window + Monotonic Deque

### When to use
When you need the max/min within the current window efficiently.

### Template
```python
from collections import deque

dq = deque()  # stores indices
for i in range(n):
    # remove expired elements
    while dq and dq[0] <= i - k:
        dq.popleft()
    # maintain monotonic property (decreasing for max)
    while dq and arr[dq[-1]] <= arr[i]:
        dq.pop()
    dq.append(i)
    # arr[dq[0]] is the max of the current window
```

### Key problems: Sliding Window Maximum (LC 239), Shortest Subarray Sum >= K (LC 862), Jump Game VI (LC 1696)

---

## Pattern 3: Sliding Window + Prefix Sum

### When to use
When dealing with negative numbers where simple sum tracking doesn't maintain monotonicity.

### Template
```python
prefix = [0] * (n + 1)
for i in range(n):
    prefix[i + 1] = prefix[i] + nums[i]
# Use deque/SortedList on prefix values to find valid windows
```

### Example: Shortest Subarray with Sum at Least K (negative numbers allowed)
The deque maintains indices with increasing prefix values. For each new prefix[i], pop from front while `prefix[i] - prefix[front] >= k`.

---

## Pattern 4: Sliding Window + Binary Search

### When to use
When the window needs to satisfy a complex condition checkable via binary search on sorted data.

### Template
```python
from bisect import bisect_left
from sortedcontainers import SortedList  # pip install sortedcontainers; or use bisect.insort on a list

window = SortedList()  # multiset
for right in range(n):
    window.add(nums[right])
    if right >= k:
        window.remove(nums[right - k])  # removes one occurrence

    # Binary search within the window (SortedList is sorted)
    idx = bisect_left(window, target)
    # check condition...
```

### Example: Contains Duplicate III (LC 220) — elements within index diff k and value diff t

```python
from bisect import bisect_left
from sortedcontainers import SortedList  # pip install sortedcontainers; or use bisect.insort on a list

class Solution:
    def containsNearbyAlmostDuplicate(self, nums: list[int], indexDiff: int, valueDiff: int) -> bool:
        window = SortedList()
        for i in range(len(nums)):
            idx = bisect_left(window, nums[i] - valueDiff)
            if idx < len(window) and window[idx] <= nums[i] + valueDiff:
                return True
            window.add(nums[i])
            if i >= indexDiff:
                window.remove(nums[i - indexDiff])
        return False
```

---

## Pattern 5: Sliding Window + Two Pointers (Multi-window)

### When to use
When you need to track multiple window boundaries simultaneously.

### Template: Count Subarrays with Fixed Bounds
```python
lastMin = lastMax = lastBad = -1
for i in range(n):
    if out_of_bounds(nums[i]):  # out of bounds
        lastBad = i
    if nums[i] == minK:  # equals min
        lastMin = i
    if nums[i] == maxK:  # equals max
        lastMax = i
    result += max(0, min(lastMin, lastMax) - lastBad)
```

---

## Pattern 6: Sliding Window + Sorting (on a separate dimension)

### When to use
When the window is defined on one axis (e.g., index proximity) but the condition involves values that benefit from sorting.

### Example: Sliding Window Median (LC 480)
```python
from sortedcontainers import SortedList  # pip install sortedcontainers; or use bisect.insort on a list

class Solution:
    def medianSlidingWindow(self, nums: list[int], k: int) -> list[float]:
        lo, hi = SortedList(), SortedList()  # lo = lower half (max at lo[-1]), hi = upper half (min at hi[0])
        result = []

        for i in range(len(nums)):
            # add element
            lo.add(nums[i])
            hi.add(lo.pop())  # move the largest of lo to hi
            if len(hi) > len(lo):
                lo.add(hi.pop(0))

            if i >= k - 1:
                if k % 2:
                    result.append(float(lo[-1]))
                else:
                    result.append((lo[-1] + hi[0]) / 2)

                # remove outgoing element
                out = nums[i - k + 1]
                if lo.count(out):
                    lo.remove(out)
                else:
                    hi.remove(out)

                # rebalance
                while len(lo) < (len(lo) + len(hi) + 1) // 2:
                    lo.add(hi.pop(0))
                while len(lo) > (len(lo) + len(hi) + 1) // 2:
                    hi.add(lo.pop())
        return result
```
