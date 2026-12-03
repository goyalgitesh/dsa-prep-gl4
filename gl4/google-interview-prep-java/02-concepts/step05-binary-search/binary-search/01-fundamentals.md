# Binary Search - Fundamentals

## What is Binary Search?

Binary search is an algorithm that finds a target value (or boundary) in a sorted/monotonic search space by repeatedly eliminating half of the remaining candidates. Each iteration compares the middle element to determine which half to discard.

## Core Insight

> **Binary search works whenever there's a monotonic predicate over the search space** — a function that returns FALSE for all elements on one side and TRUE for all elements on the other. Binary search finds the boundary between FALSE and TRUE.

## Three Templates

### Template 1: Find Exact Value

```java
int binarySearch(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        else if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1; // not found
}
```

**Loop invariant**: Target, if it exists, is in `[lo, hi]`.  
**Terminates**: When `lo > hi` (empty range) or target found.  
**Use when**: You need the exact position of a known value.

### Template 2: Find Leftmost (Lower Bound)

```java
// (Arrays.binarySearch is NOT a lower bound: with duplicates it may return any matching index,
//  and it returns -(insertionPoint) - 1 when absent. Hand-write the loop instead.)
int lowerBound(int[] nums, int target) {
    int lo = 0, hi = nums.length; // hi = n, not n-1
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid; // mid could be the answer
    }
    return lo; // first position where nums[i] >= target
}
```

**Loop invariant**: Answer is in `[lo, hi]`.  
**Terminates**: When `lo == hi` — that's the answer.  
**Use when**: Find the first element >= target (insertion point).  
**Key**: `hi = mid` (not `mid - 1`) because `mid` itself might be the answer.

### Template 3: Find Rightmost (Upper Bound)

```java
int upperBound(int[] nums, int target) {
    int lo = 0, hi = nums.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    return lo; // first position where nums[i] > target
}
```

**Loop invariant**: Answer is in `[lo, hi]`.  
**Use when**: Find the first element > target (last occurrence of target is at `lo - 1`).

## When to Use Binary Search - Identification Checklist

1. **Sorted array** — Direct binary search for target
2. **"Find minimum/maximum that satisfies condition"** — Binary search on answer
3. **"Kth smallest/largest"** — Binary search on value + counting
4. **Monotonic predicate** — feasible(x) changes from F→T or T→F
5. **Minimize the maximum / maximize the minimum** — Classic BS on answer
6. **Search in rotated/modified sorted array** — Modified binary search

## Decision Framework

```
Is the array sorted?
├─ YES → Template 1/2/3 directly
└─ NO → Is there a monotonic predicate on the answer space?
         ├─ YES → Binary search on answer (Template 2)
         └─ NO → Binary search doesn't apply
```

## The Three Questions for Binary Search on Answer

1. **What is the search space?** (range of possible answers: `[lo, hi]`)
2. **What is the predicate?** (feasible(x): can we achieve the goal with answer = x?)
3. **Which boundary do we want?** (leftmost TRUE = minimize, rightmost TRUE = maximize)

## Time & Space Complexity

- **Time**: O(log n) for the search itself. For BS on answer: O(log(range) × cost_of_check)
- **Space**: O(1) — binary search is inherently constant space

## Common Pitfalls

| Pitfall | Fix |
|---------|-----|
| Integer overflow in `(lo + hi) / 2` | Use `lo + (hi - lo) / 2` |
| Infinite loop with `lo < hi` and `lo = mid` | Use `mid = lo + (hi - lo + 1) / 2` (round up) |
| Off-by-one in search bounds | Decide upfront: is `hi` inclusive or exclusive? |
| Wrong template for the problem | Ask: do I want exact, leftmost, or rightmost? |
