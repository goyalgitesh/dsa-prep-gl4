# Sliding Window - Fundamentals

## What is a Sliding Window?

A sliding window maintains a contiguous subarray/substring that expands or shrinks to satisfy constraints. Instead of recalculating from scratch for every subarray, we adjust the previous result by adding/removing elements at the window edges.

## Two Types

### Fixed-Size Window
- Window size is given (e.g., "subarray of size k")
- Slide one element at a time: add right, remove left
- **Use case**: Maximum/minimum/average of all subarrays of size k

### Variable-Size Window
- Window size adapts to satisfy a constraint
- Expand right until constraint violated, then shrink from left
- **Use case**: Longest/shortest subarray satisfying a condition

## Core Insight

> **The window maintains an invariant. Expand to explore, shrink to restore the invariant. Each element enters and leaves the window at most once → O(n).**

## When to Use Sliding Window - Identification Checklist

1. **"Longest subarray/substring with at most..."** → Variable window (maximize)
2. **"Shortest subarray with at least..."** → Variable window (minimize)
3. **"Fixed-size subarray maximum/minimum/sum"** → Fixed window
4. **"Number of subarrays satisfying..."** → Variable window with counting
5. **"Substring containing all characters of..."** → Variable window
6. **"Permutation/anagram in string"** → Fixed window with frequency map

## Decision Framework

```
Is the window size fixed?
├─ YES → Fixed-size template
└─ NO → What are we optimizing?
         ├─ Longest valid → Expand right, shrink left when invalid
         ├─ Shortest valid → Expand right until valid, then shrink left
         └─ Count of valid → Usually atMost(K) - atMost(K-1)
```

## Time & Space Complexity

- **Time**: O(n) — each element is added and removed at most once
- **Space**: O(1) or O(k) where k = alphabet size or constraint size

## Template 1: Fixed-Size Window

```java
int fixedWindow(int[] nums, int k) {
    int n = nums.length;
    int windowSum = 0, result = 0;
    
    for (int i = 0; i < n; i++) {
        windowSum += nums[i]; // expand: add right element
        
        if (i >= k) {
            windowSum -= nums[i - k]; // shrink: remove leftmost
        }
        
        if (i >= k - 1) {
            result = Math.max(result, windowSum); // window is complete
        }
    }
    return result;
}
```

## Template 2: Variable Window — Find Longest

```java
int longestWindow(String s) {
    int n = s.length();
    int left = 0, result = 0;
    // state (e.g., frequency map, count of distinct, etc.)
    
    for (int right = 0; right < n; right++) {
        // expand: add s.charAt(right) to window state
        
        while (/* window is invalid */) {
            // shrink: remove s.charAt(left) from window state
            left++;
        }
        
        // window [left, right] is valid — update result
        result = Math.max(result, right - left + 1);
    }
    return result;
}
```

## Template 3: Variable Window — Find Shortest

```java
int shortestWindow(int[] nums, int target) {
    int n = nums.length;
    int left = 0, result = Integer.MAX_VALUE;
    int windowSum = 0;
    
    for (int right = 0; right < n; right++) {
        windowSum += nums[right]; // expand
        
        while (windowSum >= target) { // window satisfies condition
            result = Math.min(result, right - left + 1); // update BEFORE shrinking
            windowSum -= nums[left];
            left++;
        }
    }
    return result == Integer.MAX_VALUE ? 0 : result;
}
```

## Key Differences: Longest vs Shortest

| | Longest (maximize) | Shortest (minimize) |
|---|---|---|
| When to shrink | Window is **invalid** | Window is **valid** |
| Update result | After shrink loop (window is valid) | Inside shrink loop (before shrinking) |
| Initial result | 0 | Integer.MAX_VALUE |

## Common State Tracking

| State | Data Structure | Example Problem |
|-------|---------------|-----------------|
| Character frequency | `int[128]` or `HashMap<Character, Integer>` | Permutation in String |
| Count of distinct | `int distinct` + frequency map | Longest with K Distinct |
| Sum | `int windowSum` | Minimum Size Subarray Sum |
| Product | `int windowProduct` | Subarray Product < K |
| Count matching | `int matched` + need map | Minimum Window Substring |
