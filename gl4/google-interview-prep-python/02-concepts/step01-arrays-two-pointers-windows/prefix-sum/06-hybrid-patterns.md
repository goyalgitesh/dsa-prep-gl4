# Prefix Sum - Hybrid Patterns

## Pattern 1: Prefix Sum + Hash Map (The "Sum = K" Pattern)

### Template
```python
from collections import defaultdict

def subarrayWithProperty(nums: list[int], k: int) -> int:
    count = defaultdict(int)  # prefix_value → count
    count[0] = 1
    prefix = result = 0
    for num in nums:
        prefix += num  # or XOR, or transform
        result += count[prefix - k]  # complement lookup
        count[prefix] += 1
    return result
```

### Variants
- **Count subarrays with sum = k**: Track `prefix - k` (LC 560)
- **Longest subarray with sum = k**: Store first occurrence (LC 325)
- **Divisible by k**: Track `prefix % k` (LC 974)
- **Equal 0s and 1s**: Replace 0→-1, sum = 0 (LC 525)

---

## Pattern 2: Prefix Sum + Binary Search

### When to use
When prefix sums are monotonically increasing (all positive values) and you need to find boundaries.

### Template
```python
from bisect import bisect_right

# Find leftmost index where prefix sum exceeds threshold
prefix = [0] * (n + 1)
for i in range(n):
    prefix[i + 1] = prefix[i] + nums[i]

# For each right, binary search for left where prefix[right] - prefix[left] >= target
for r in range(1, n + 1):
    idx = bisect_right(prefix, prefix[r] - target, 0, r)
    # idx-1 is the rightmost start giving sum >= target
```

---

## Pattern 3: Prefix Sum + Monotonic Stack

### When to use
For problems combining element boundaries (stack) with range sums (prefix).

### Template
```python
prefix = [0] * (n + 1)
for i in range(n):
    prefix[i + 1] = prefix[i] + nums[i]

st = []  # monotonic stack of indices
for i in range(n):
    while st and nums[st[-1]] > nums[i]:
        idx = st.pop()
        left = st[-1] if st else -1
        rangeSum = prefix[i] - prefix[left + 1]
        # contribution = nums[idx] * rangeSum
    st.append(i)
```

### Key problem: Sum of Total Strength of Wizards (LC 2281) — needs prefix of prefix sums

---

## Pattern 4: Prefix Sum + Sliding Window

### When to use
When sliding window needs range sum queries for non-trivial conditions.

### Example: Maximum Subarray Sum with window size constraint
```python
# Max subarray sum with length between minLen and maxLen
# prefix[j] - min(prefix[i]) where j - maxLen <= i <= j - minLen
# Use deque to track min prefix in valid range
```

---

## Pattern 5: Difference Array + 2D Prefix Sum

### When to use
Multiple rectangular range updates followed by point queries.

### Template
```python
# Apply update to rectangle (r1,c1)-(r2,c2):
diff[r1][c1] += val
diff[r1][c2 + 1] -= val
diff[r2 + 1][c1] -= val
diff[r2 + 1][c2 + 1] += val

# Reconstruct by computing 2D prefix sum of diff array
```

---

## Pattern 6: Prefix Sum + DP

### When to use
DP transitions that need range sums for efficient computation.

### Example: Minimum Cost to Cut a Stick (prefix for rod segment lengths)
```python
# dp[i][j] = min cost to cut segment between cuts[i] and cuts[j]
# Cost of a cut = length of current segment = prefix[j] - prefix[i]
```
