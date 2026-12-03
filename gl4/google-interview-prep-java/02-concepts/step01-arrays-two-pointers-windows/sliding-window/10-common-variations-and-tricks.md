# Sliding Window - Common Variations & Tricks

## Trick 1: Exactly K = atMost(K) - atMost(K-1)

**Problem**: Counting subarrays with exactly K of something is hard directly.

**Solution**: The atMost(K) function is natural for sliding window. Subtract to get exact.

```java
int exactlyK(int[] nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}

int atMost(int[] nums, int k) {
    int left = 0, count = 0;
    Map<Integer, Integer> freq = new HashMap<>();
    for (int right = 0; right < nums.length; right++) {
        if (freq.merge(nums[right], 1, Integer::sum) == 1) k--; // new distinct
        while (k < 0) {
            if (freq.merge(nums[left], -1, Integer::sum) == 0) k++;
            left++;
        }
        count += right - left + 1; // all subarrays ending at right
    }
    return count;
}
```

**Applies to**: Subarrays with exactly K distinct, exactly K odd numbers, exactly K zeros, etc.

## Trick 2: Frequency Array vs HashMap

```java
// Use array when charset is known and small (faster, no hash overhead):
int[] freq = new int[26];   // lowercase letters
int[] freq = new int[128];  // ASCII characters

// Use hashmap when values are large/unbounded:
Map<Integer, Integer> freq = new HashMap<>(); // array elements up to 10^9
```

**Performance**: Array is 5-10x faster due to no hashing, cache locality.

## Trick 3: The "Never Shrink" Optimization

For "longest" problems, the window never needs to shrink below a previously valid size:

```java
// Standard (correct but slightly slower):
while (invalid) { shrink; }
result = Math.max(result, windowSize);

// Optimized: use "if" instead of "while" — window only grows
if (invalid) { shrink once; }
// Window size never decreases, so result is final window size
// Works for: Longest Repeating Character Replacement, Max Consecutive Ones III
```

**Why it works**: We only care about finding a LONGER valid window. If current window is invalid and same length as best, shrinking one element is enough — either it becomes valid (same length as best) or we expand next iteration.

## Trick 4: Inverse Window Technique

**Problem**: "Pick elements from edges" → hard to window.

**Solution**: Instead, find the optimal middle (complement).

```java
// "Take k cards from front/back, maximize sum"
// → Minimize sum of middle (n-k) cards using fixed window

// "Remove elements from front/back to get sum = x"
// → Find longest middle subarray with sum = totalSum - x
```

## Trick 5: Circular Array Sliding Window

```java
// Double the array and use window of size n:
String doubled = s + s;
// Slide window of size n over doubled string
for (int i = 0; i < 2 * n; i++) {
    // add doubled.charAt(i) to window
    if (i >= n) { /* remove doubled.charAt(i - n) */ }
    if (i >= n - 1) { /* process complete window */ }
}
```

## Trick 6: Multi-Window / Two Constraint Tracking

When you need to track multiple conditions simultaneously:

```java
// Count subarrays where min=minK AND max=maxK
int lastMin = -1, lastMax = -1, lastBad = -1;
for (int i = 0; i < n; i++) {
    if (nums[i] == minK) lastMin = i;
    if (nums[i] == maxK) lastMax = i;
    if (nums[i] < minK || nums[i] > maxK) lastBad = i;
    result += Math.max(0, Math.min(lastMin, lastMax) - lastBad);
}
```

## Trick 7: Window with Lazy Deletion (using Counter)

Instead of truly removing elements, use a counter to track validity:

```java
// "matched" counter pattern for Minimum Window Substring:
int[] need = new int[128];
int required = t.length();  // how many chars still needed

// Expand: if we fulfill a needed char, decrement required
if (need[s.charAt(right)]-- > 0) required--;

// Shrink: if we lose a needed char, increment required
if (++need[s.charAt(left)] > 0) required++;

// Valid when: required == 0
```

## Trick 8: Fixed Window Without Explicit Left Pointer

```java
// Instead of maintaining left pointer, use i - k:
for (int i = 0; i < n; i++) {
    // add nums[i]
    if (i >= k) {
        // remove nums[i - k] (this is the element leaving)
    }
    if (i >= k - 1) {
        // window is complete, process result
    }
}
```

## Trick 9: Counting New Subarrays at Each Expansion

When each expansion creates new valid subarrays:

```java
// For valid window [left, right], new subarrays ending at right:
count += right - left + 1;
// These are: [left..right], [left+1..right], ..., [right..right]
```

## Trick 10: Handling "At Least K" Problems

```java
// "At least K" = Total - "at most K-1"
int atLeastK = totalSubarrays - atMost(k - 1);
// where totalSubarrays = n*(n+1)/2

// Or equivalently: for each right, find the rightmost left where condition holds,
// then count = left + 1 (all positions 0..left give valid subarrays)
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
