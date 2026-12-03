# Two Pointers - Fundamentals

## What are Two Pointers?

Two pointers is a technique where two index variables traverse a data structure (usually array or linked list) in a coordinated manner to solve problems in O(n) time that might otherwise require O(n²).

## Three Subtypes

### 1. Opposite Direction (Converging)
- Left pointer starts at beginning, right pointer at end
- They move toward each other
- **Use case**: Pair finding in sorted array, palindrome check, container problems

### 2. Same Direction (Fast-Slow / Read-Write)
- Both pointers start at beginning, move in same direction
- Fast pointer explores, slow pointer marks valid position
- **Use case**: Remove duplicates, partition, cycle detection

### 3. Merge-Style (Two Sequences)
- One pointer per sequence, advance based on comparison
- **Use case**: Merge sorted arrays, intersection, interval problems

## Core Insight

> **Two pointers reduce O(n²) brute force to O(n) by exploiting ordering or structure to eliminate impossible combinations without checking them.**

## When to Use - Identification Checklist

1. **Sorted array + find pair with property** → Opposite direction
2. **Remove/rearrange elements in-place** → Same direction (read-write)
3. **Palindrome/symmetry check** → Opposite direction
4. **Merge two sorted sequences** → Merge-style
5. **Linked list cycle/middle/nth from end** → Fast-slow
6. **Container/area problems** → Opposite direction
7. **kSum problems** → Sort + nested opposite direction

## Time & Space Complexity

- **Time**: O(n) for single pass, O(n²) for nested (like 3Sum)
- **Space**: O(1) — in-place manipulation

## Template 1: Opposite Direction (Two Sum in Sorted Array)

```python
def twoSumSorted(nums: list[int], target: int) -> tuple[int, int]:
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return (left, right)
        elif total < target:
            left += 1
        else:
            right -= 1
    return (-1, -1)  # not found
```

**Why it works**: If sum is too small, moving left rightward increases it. If too large, moving right leftward decreases it. We never miss a valid pair.

## Template 2: Opposite Direction (Container With Most Water)

```python
def maxArea(height: list[int]) -> int:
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

**Why it works**: Moving the shorter side inward is the only way to potentially increase the area (moving the taller side can only decrease width without improving height).

## Template 3: Same Direction (Remove Duplicates / Read-Write)

```python
def removeDuplicates(nums: list[int]) -> int:
    if not nums:
        return 0
    write = 1  # slow pointer (next write position)
    for read in range(1, len(nums)):  # fast pointer
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write
```

## Template 4: Fast-Slow (Linked List Cycle)

```python
def hasCycle(head: 'ListNode | None') -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
```

## Template 5: Merge-Style (Merge Two Sorted Arrays)

```python
def merge(nums1: list[int], m: int, nums2: list[int], n: int) -> None:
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

## Decision Framework

```
Is the array sorted (or can be sorted)?
├─ YES → Are we finding pairs/triplets?
│         ├─ YES → Opposite direction (converging)
│         └─ NO → Merge-style (if two sequences)
└─ NO → Are we partitioning/removing in-place?
          ├─ YES → Same direction (read-write)
          └─ NO → Is it a linked list?
                   ├─ YES → Fast-slow pointer
                   └─ NO → Consider sorting first, then two pointers
```
