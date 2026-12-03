# Binary Search - Common Variations & Tricks

## Trick 1: Avoiding Integer Overflow

```python
# WRONG - overflows for large lo + hi in C++/Java (Python ints never overflow)
mid = (lo + hi) // 2

# RIGHT - safe computation
mid = lo + (hi - lo) // 2

# For unsigned or when hi - lo might overflow (rare; C++/Java only):
mid = (lo & hi) + ((lo ^ hi) >> 1)
```

## Trick 2: Round Up for Maximize Pattern

```python
# When using lo = mid (maximize), you MUST round up to avoid infinite loop
mid = lo + (hi - lo + 1) // 2

# Why: if lo=3, hi=4, then mid = 3 + (4-3)//2 = 3, and lo=mid=3 → infinite loop
# With round up: mid = 3 + (4-3+1)//2 = 4, then either lo=4 or hi=3 → progress
```

## Trick 3: `bisect_left` and `bisect_right` (C++ STL lower_bound and upper_bound)

```python
import bisect

v = [1, 2, 2, 2, 3, 4]

# bisect_left: first element >= target
it = bisect.bisect_left(v, 2)  # index 1 (first 2)

# bisect_right: first element > target
it = bisect.bisect_right(v, 2)  # index 4 (first 3)

# Count occurrences of target:
count = bisect.bisect_right(v, target) - bisect.bisect_left(v, target)

# Last occurrence of target:
it = bisect.bisect_right(v, target) - 1  # (check it's valid and equals target)

# Custom key (Python 3.10+): the key is applied to the list elements, not to target
bisect.bisect_left(v, target, key=lambda a: a[0])
```

## Trick 4: Binary Search on Real Numbers

```python
# Use fixed iterations instead of epsilon comparison (more reliable)
lo, hi = 0.0, 1e18
for _ in range(100):  # 100 iterations ≈ 10^-30 precision
    mid = (lo + hi) / 2
    if feasible(mid):
        hi = mid
    else:
        lo = mid
return lo

# Alternatively, with epsilon:
while hi - lo > 1e-9:
    mid = (lo + hi) / 2
    if feasible(mid):
        hi = mid
    else:
        lo = mid
```

## Trick 5: Binary Search on Rotated/Cyclic Arrays

```python
# Key insight: compare with nums[hi], not nums[lo]
# Comparing with nums[lo] fails for non-rotated array

# Find minimum:
while lo < hi:
    mid = lo + (hi - lo) // 2
    if nums[mid] > nums[hi]:
        lo = mid + 1  # min is in right half
    else:
        hi = mid  # mid could be min

# With duplicates (LC 154): add elif nums[mid] == nums[hi]: hi -= 1
```

## Trick 6: Searching for First/Last TRUE in Boolean Array

```python
# Predicate: F F F F T T T T → find first T (leftmost)
lo, hi = 0, n
while lo < hi:
    mid = lo + (hi - lo) // 2
    if predicate(mid):
        hi = mid
    else:
        lo = mid + 1
# lo = first TRUE

# Find last FALSE (rightmost):
# Answer is lo - 1 from above, or equivalently:
lo, hi = 0, n - 1
while lo < hi:
    mid = lo + (hi - lo + 1) // 2
    if not predicate(mid):
        lo = mid
    else:
        hi = mid - 1
# lo = last FALSE
```

## Trick 7: Ceil Division Without Floating Point

```python
# ceil(a / b) for positive integers:
ceil_div = (a + b - 1) // b

# Or equivalently:
ceil_div = (a - 1) // b + 1

# Or with the stdlib: -(-a // b)

# Useful in BS on answer for "hours needed" type checks:
hours += (pile + speed - 1) // speed  # ceil(pile / speed)
```

## Trick 8: Binary Search to Find Insertion Point for Custom Order

```python
# Use bisect with a key function for non-standard ordering (Python 3.10+)
# Example: find insertion point in array sorted by absolute value
it = bisect.bisect_left(v, abs(target), key=abs)  # key is applied to elements only, so pass abs(target)
```

## Trick 9: Exponential Search (Unknown Bounds)

```python
# When you don't know the upper bound, double the range first
bound = 1
while bound < n and arr[bound] < target:
    bound *= 2
# Now binary search in [bound/2, min(bound, n-1)]
lo, hi = bound // 2, min(bound, n - 1)
# ... standard binary search ...
```

## Trick 10: Binary Search on Answer - Identifying Bounds

```python
# Common bound patterns:
# "Minimize maximum" → lo = max(single_element), hi = sum(all)
# "Maximize minimum" → lo = 0 or 1, hi = max_gap or max_element
# "Kth value" → lo = min_possible_value, hi = max_possible_value
# "Minimum time" → lo = 0, hi = max_time * n or similar
# "Minimum capacity" → lo = max(items), hi = sum(items)

# When in doubt, use generous bounds:
# lo = 0 (or 1 for positive)
# hi = some large safe value (1e9, sum of inputs, etc.)
# Correctness > tight bounds (extra log factor is negligible)
```

## Quick Reference: Which Template?

| Goal | Template | Mid Rounding | Update |
|------|----------|-------------|--------|
| Find exact value | `lo <= hi` | Down | `lo=mid+1` / `hi=mid-1` |
| Find leftmost >= target | `lo < hi` | Down | `lo=mid+1` / `hi=mid` |
| Find rightmost <= target | `lo < hi` | **Up** | `lo=mid` / `hi=mid-1` |
| Minimize answer | `lo < hi` | Down | `lo=mid+1` / `hi=mid` |
| Maximize answer | `lo < hi` | **Up** | `lo=mid` / `hi=mid-1` |
