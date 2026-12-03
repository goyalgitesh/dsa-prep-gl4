# Binary Search - Basic Problems

## Problem 1: Binary Search (LC 704)

**Problem**: Given a sorted array and target, return the index of target or -1.

**Pattern**: Exact match → Template 1

```java
class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            else if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}
```

---

## Problem 2: Search Insert Position (LC 35)

**Problem**: Find the index where target would be inserted in a sorted array.

**Pattern**: Lower bound → Template 2

```java
class Solution {
    public int searchInsert(int[] nums, int target) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}
```

**Key Insight**: This is exactly a lower-bound search (the same idea as C++'s `lower_bound`; in Java hand-write it, or use `TreeMap.ceilingKey`) — find first position where `nums[i] >= target`.

---

## Problem 3: First Bad Version (LC 278)

**Problem**: Versions 1..n, find the first bad version. `isBadVersion(v)` is the API.

**Pattern**: Find leftmost TRUE in a predicate → Template 2

```java
class Solution {  // isBadVersion(int) is provided by the judge (inherited from VersionControl on LeetCode)
    public int firstBadVersion(int n) {
        int lo = 1, hi = n;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (isBadVersion(mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
}
```

**Why it works**: `isBadVersion` is monotonic: FFFF...TTTT. We find the first T.

---

## Problem 4: Find First and Last Position of Element in Sorted Array (LC 34)

**Problem**: Find starting and ending position of target in sorted array.

**Pattern**: Lower bound + Upper bound (Templates 2 + 3)

```java
class Solution {
    public int[] searchRange(int[] nums, int target) {
        int left = lowerBound(nums, target);
        if (left == nums.length || nums[left] != target) return new int[]{-1, -1};
        int right = upperBound(nums, target) - 1;
        return new int[]{left, right};
    }

    public int lowerBound(int[] nums, int target) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    public int upperBound(int[] nums, int target) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] <= target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}
```

---

## Problem 5: Search a 2D Matrix (LC 74)

**Problem**: Search in a row-sorted, column-sorted matrix where first element of each row > last element of previous row.

**Pattern**: Treat as 1D sorted array → Template 1

```java
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length;
        int lo = 0, hi = m * n - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int val = matrix[mid / n][mid % n];
            if (val == target) return true;
            else if (val < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
}
```

**Key Insight**: Map 1D index to 2D: `row = mid / cols`, `col = mid % cols`.

---

## Problem 6: Sqrt(x) (LC 69)

**Problem**: Compute floor(sqrt(x)) without using sqrt function.

**Pattern**: Find rightmost `mid` where `mid * mid <= x` → Modified Template 3

```java
class Solution {
    public int mySqrt(int x) {
        if (x == 0) return 0;
        int lo = 1, hi = x;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (mid <= x / mid) { // avoid overflow: mid*mid <= x ↔ mid <= x/mid
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return hi; // hi is the last valid value
    }
}
```

**Overflow trick**: Instead of `mid * mid <= x`, use `mid <= x / mid` to avoid overflow.

---

## Problem 7: Guess Number Higher or Lower (LC 374)

**Problem**: Guess the number from 1 to n. API `guess(num)` returns -1 (too high), 1 (too low), 0 (correct).

**Pattern**: Exact match → Template 1

```java
class Solution {  // guess(int) is provided by the judge (inherited from GuessGame on LeetCode)
    public int guessNumber(int n) {
        int lo = 1, hi = n;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int g = guess(mid);
            if (g == 0) return mid;
            else if (g == 1) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}
```

---

## Problem 8: Valid Perfect Square (LC 367)

**Problem**: Determine if num is a perfect square without using sqrt.

**Pattern**: Find exact match where `mid * mid == num`

```java
class Solution {
    public boolean isPerfectSquare(int num) {
        long lo = 1, hi = num;  // long so that mid * mid cannot overflow
        while (lo <= hi) {
            long mid = lo + (hi - lo) / 2;
            long sq = mid * mid;
            if (sq == num) return true;
            else if (sq < num) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
}
```
