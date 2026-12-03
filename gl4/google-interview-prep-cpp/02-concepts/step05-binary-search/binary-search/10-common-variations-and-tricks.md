# Binary Search - Common Variations & Tricks

## Trick 1: Avoiding Integer Overflow

```cpp
// WRONG - overflows for large lo + hi
int mid = (lo + hi) / 2;

// RIGHT - safe computation
int mid = lo + (hi - lo) / 2;

// For unsigned or when hi - lo might overflow (rare):
int mid = (lo & hi) + ((lo ^ hi) >> 1);
```

## Trick 2: Round Up for Maximize Pattern

```cpp
// When using lo = mid (maximize), you MUST round up to avoid infinite loop
int mid = lo + (hi - lo + 1) / 2;

// Why: if lo=3, hi=4, then mid = 3 + (4-3)/2 = 3, and lo=mid=3 → infinite loop
// With round up: mid = 3 + (4-3+1)/2 = 4, then either lo=4 or hi=3 → progress
```

## Trick 3: STL lower_bound and upper_bound

```cpp
vector<int> v = {1, 2, 2, 2, 3, 4};

// lower_bound: first element >= target
auto it = lower_bound(v.begin(), v.end(), 2); // points to index 1 (first 2)

// upper_bound: first element > target
auto it = upper_bound(v.begin(), v.end(), 2); // points to index 4 (first 3)

// Count occurrences of target:
int count = upper_bound(..., target) - lower_bound(..., target);

// Last occurrence of target:
auto it = upper_bound(..., target) - 1; // (check it's valid and equals target)

// Custom comparator:
lower_bound(v.begin(), v.end(), target, [](const auto& a, int val) {
    return a.first < val;
});
```

## Trick 4: Binary Search on Real Numbers

```cpp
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

```cpp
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

```cpp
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

```cpp
// ceil(a / b) for positive integers:
int ceil_div = (a + b - 1) / b;

// Or equivalently:
int ceil_div = (a - 1) / b + 1;

// Useful in BS on answer for "hours needed" type checks:
hours += (pile + speed - 1) / speed; // ceil(pile / speed)
```

## Trick 8: Binary Search to Find Insertion Point for Custom Order

```cpp
// Use lower_bound with custom comparator for non-standard ordering
// Example: find insertion point in array sorted by absolute value
auto it = lower_bound(v.begin(), v.end(), target, [](int a, int b) {
    return abs(a) < abs(b);
});
```

## Trick 9: Exponential Search (Unknown Bounds)

```cpp
// When you don't know the upper bound, double the range first
int bound = 1;
while (bound < n && arr[bound] < target) bound *= 2;
// Now binary search in [bound/2, min(bound, n-1)]
int lo = bound / 2, hi = min(bound, n - 1);
// ... standard binary search ...
```

## Trick 10: Binary Search on Answer - Identifying Bounds

```cpp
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
