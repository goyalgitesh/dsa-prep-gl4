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

```java
int[] twoSumSorted(int[] nums, int target) {
    int left = 0, right = nums.length - 1;
    while (left < right) {
        int sum = nums[left] + nums[right];
        if (sum == target) return new int[]{left, right};
        else if (sum < target) left++;
        else right--;
    }
    return new int[]{-1, -1}; // not found
}
```

**Why it works**: If sum is too small, moving left rightward increases it. If too large, moving right leftward decreases it. We never miss a valid pair.

## Template 2: Opposite Direction (Container With Most Water)

```java
int maxArea(int[] height) {
    int left = 0, right = height.length - 1, result = 0;
    while (left < right) {
        int area = Math.min(height[left], height[right]) * (right - left);
        result = Math.max(result, area);
        if (height[left] < height[right]) left++;
        else right--;
    }
    return result;
}
```

**Why it works**: Moving the shorter side inward is the only way to potentially increase the area (moving the taller side can only decrease width without improving height).

## Template 3: Same Direction (Remove Duplicates / Read-Write)

```java
int removeDuplicates(int[] nums) {
    if (nums.length == 0) return 0;
    int write = 1; // slow pointer (next write position)
    for (int read = 1; read < nums.length; read++) { // fast pointer
        if (nums[read] != nums[write - 1]) {
            nums[write++] = nums[read];
        }
    }
    return write;
}
```

## Template 4: Fast-Slow (Linked List Cycle)

```java
boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}
```

## Template 5: Merge-Style (Merge Two Sorted Arrays)

```java
void merge(int[] nums1, int m, int[] nums2, int n) {
    int i = m - 1, j = n - 1, k = m + n - 1;
    while (i >= 0 && j >= 0) {
        if (nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
        else nums1[k--] = nums2[j--];
    }
    while (j >= 0) nums1[k--] = nums2[j--];
}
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
