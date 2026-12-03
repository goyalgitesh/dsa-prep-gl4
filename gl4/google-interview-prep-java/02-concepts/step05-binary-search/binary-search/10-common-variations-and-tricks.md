# Binary Search - Common Variations & Tricks

## Trick 1: Avoiding Integer Overflow

```java
// WRONG - overflows for large lo + hi
int mid = (lo + hi) / 2;

// RIGHT - safe computation
int mid = lo + (hi - lo) / 2;

// Alternative (Java): unsigned shift treats the overflowed sum as unsigned
int mid = (lo + hi) >>> 1;

// Bit trick that never overflows:
int mid = (lo & hi) + ((lo ^ hi) >> 1);
```

## Trick 2: Round Up for Maximize Pattern

```java
// When using lo = mid (maximize), you MUST round up to avoid infinite loop
int mid = lo + (hi - lo + 1) / 2;

// Why: if lo=3, hi=4, then mid = 3 + (4-3)/2 = 3, and lo=mid=3 → infinite loop
// With round up: mid = 3 + (4-3+1)/2 = 4, then either lo=4 or hi=3 → progress
```

## Trick 3: Hand-Written lower_bound and upper_bound (no STL in Java)

```java
int[] v = {1, 2, 2, 2, 3, 4};

// Java has no lower_bound/upper_bound. Arrays.binarySearch returns ANY matching index
// (or -(insertionPoint) - 1 if absent), so with duplicates hand-write the helpers
// (see Templates 2 and 3 in 01-fundamentals):

// lowerBound: first element >= target
int lb = lowerBound(v, 2); // 1 (first 2)

// upperBound: first element > target
int ub = upperBound(v, 2); // 4 (first 3)

// Count occurrences of target:
int count = upperBound(v, target) - lowerBound(v, target);

// Last occurrence of target:
int last = upperBound(v, target) - 1; // (check it's valid and equals target)

// Custom comparator: pass a Comparator / key function into your own helper
int lowerBound(List<int[]> v, int val) {  // v sorted by pair.first
    int lo = 0, hi = v.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (v.get(mid)[0] < val) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}
```

## Trick 4: Binary Search on Real Numbers

```java
// Use fixed iterations instead of epsilon comparison (more reliable)
double lo = 0, hi = 1e18;
for (int iter = 0; iter < 100; iter++) { // 100 iterations ≈ 10^-30 precision
    double mid = (lo + hi) / 2;
    if (feasible(mid)) hi = mid;
    else lo = mid;
}
return lo;

// Alternatively, with epsilon:
while (hi - lo > 1e-9) {
    double mid = (lo + hi) / 2;
    if (feasible(mid)) hi = mid;
    else lo = mid;
}
```

## Trick 5: Binary Search on Rotated/Cyclic Arrays

```java
// Key insight: compare with nums[hi], not nums[lo]
// Comparing with nums[lo] fails for non-rotated array

// Find minimum:
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] > nums[hi]) lo = mid + 1; // min is in right half
    else hi = mid; // mid could be min
}

// With duplicates (LC 154): add else if nums[mid] == nums[hi] → hi--
```

## Trick 6: Searching for First/Last TRUE in Boolean Array

```java
// Predicate: F F F F T T T T → find first T (leftmost)
int lo = 0, hi = n;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (predicate(mid)) hi = mid;
    else lo = mid + 1;
}
// lo = first TRUE

// Find last FALSE (rightmost):
// Answer is lo - 1 from above, or equivalently:
int lo = 0, hi = n - 1;
while (lo < hi) {
    int mid = lo + (hi - lo + 1) / 2;
    if (!predicate(mid)) lo = mid;
    else hi = mid - 1;
}
// lo = last FALSE
```

## Trick 7: Ceil Division Without Floating Point

```java
// ceil(a / b) for positive integers:
int ceilDiv = (a + b - 1) / b;

// Or equivalently:
int ceilDiv = (a - 1) / b + 1;

// Useful in BS on answer for "hours needed" type checks:
hours += (pile + speed - 1) / speed; // ceil(pile / speed)
```

## Trick 8: Binary Search to Find Insertion Point for Custom Order

```java
// Write a lower-bound loop with a custom comparator for non-standard ordering
// Example: find insertion point in array sorted by absolute value
int lo = 0, hi = v.length;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (Math.abs(v[mid]) < Math.abs(target)) lo = mid + 1;
    else hi = mid;
}
// lo = insertion point
```

## Trick 9: Exponential Search (Unknown Bounds)

```java
// When you don't know the upper bound, double the range first
int bound = 1;
while (bound < n && arr[bound] < target) bound *= 2;
// Now binary search in [bound/2, min(bound, n-1)]
int lo = bound / 2, hi = Math.min(bound, n - 1);
// ... standard binary search ...
```

## Trick 10: Binary Search on Answer - Identifying Bounds

```java
// Common bound patterns:
// "Minimize maximum" → lo = max(single_element), hi = sum(all)
// "Maximize minimum" → lo = 0 or 1, hi = max_gap or max_element
// "Kth value" → lo = min_possible_value, hi = max_possible_value
// "Minimum time" → lo = 0, hi = max_time * n or similar
// "Minimum capacity" → lo = max(items), hi = sum(items)

// When in doubt, use generous bounds:
// lo = 0 (or 1 for positive)
// hi = some large safe value (1e9, sum of inputs, etc.)
// Correctness > tight bounds (extra log factor is negligible)
```

## Quick Reference: Which Template?

| Goal | Template | Mid Rounding | Update |
|------|----------|-------------|--------|
| Find exact value | `lo <= hi` | Down | `lo=mid+1` / `hi=mid-1` |
| Find leftmost >= target | `lo < hi` | Down | `lo=mid+1` / `hi=mid` |
| Find rightmost <= target | `lo < hi` | **Up** | `lo=mid` / `hi=mid-1` |
| Minimize answer | `lo < hi` | Down | `lo=mid+1` / `hi=mid` |
| Maximize answer | `lo < hi` | **Up** | `lo=mid` / `hi=mid-1` |
