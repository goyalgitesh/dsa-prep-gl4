# Binary Search - Intermediate Problems

## Problem 1: Search in Rotated Sorted Array (LC 33)

**Problem**: Search target in a rotated sorted array (no duplicates).

**Pattern**: Modified binary search — one half is always sorted.

```java
class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;

            if (nums[lo] <= nums[mid]) { // left half sorted
                if (nums[lo] <= target && target < nums[mid])
                    hi = mid - 1;
                else
                    lo = mid + 1;
            } else { // right half sorted
                if (nums[mid] < target && target <= nums[hi])
                    lo = mid + 1;
                else
                    hi = mid - 1;
            }
        }
        return -1;
    }
}
```

**Key Insight**: At least one half is always sorted. Check if target falls in the sorted half; if yes, search there; otherwise search the other half.

---

## Problem 2: Find Minimum in Rotated Sorted Array (LC 153)

**Problem**: Find the minimum element in a rotated sorted array.

**Pattern**: Find the rotation point — leftmost element that is <= last element.

```java
class Solution {
    public int findMin(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi])
                lo = mid + 1; // min is in right half
            else
                hi = mid; // mid could be the min
        }
        return nums[lo];
    }
}
```

**Why compare with `nums[hi]`?** Comparing with `nums[lo]` fails for non-rotated arrays. Comparing with `nums[hi]` works universally.

---

## Problem 3: Find Peak Element (LC 162)

**Problem**: Find any peak (element greater than its neighbors). `nums[-1] = nums[n] = -∞`.

**Pattern**: The predicate is "the slope direction" — always move toward the uphill side.

```java
class Solution {
    public int findPeakElement(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < nums[mid + 1])
                lo = mid + 1; // peak is to the right
            else
                hi = mid; // mid could be the peak
        }
        return lo;
    }
}
```

**Why it works**: If `nums[mid] < nums[mid+1]`, there must be a peak to the right (since `nums[n] = -∞` forces a descent eventually). Same logic applies leftward.

---

## Problem 4: Search a 2D Matrix II (LC 240)

**Problem**: Search in a matrix where rows and columns are sorted independently.

**Pattern**: Start from top-right corner, eliminate row or column each step.

```java
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length;
        int r = 0, c = n - 1;
        while (r < m && c >= 0) {
            if (matrix[r][c] == target) return true;
            else if (matrix[r][c] > target) c--;
            else r++;
        }
        return false;
    }
}
```

**Time**: O(m + n). Note: this is technically a two-pointer/staircase approach, not pure binary search, but achieves optimal time.

---

## Problem 5: Koko Eating Bananas (LC 875)

**Problem**: Koko eats bananas at speed k. She has h hours to eat all piles. Find minimum k.

**Pattern**: Binary search on answer — minimize k such that `canFinish(k, h)` is true.

```java
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = Arrays.stream(piles).max().getAsInt();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canFinish(piles, mid, h))
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    public boolean canFinish(int[] piles, int k, int h) {
        long hours = 0;
        for (int p : piles)
            hours += (p + k - 1) / k; // ceil division
        return hours <= h;
    }
}
```

**Key Insight**: The predicate `canFinish(k)` is monotonic — once k is large enough, all larger k also work. We want the leftmost TRUE.

---

## Problem 6: Capacity to Ship Packages Within D Days (LC 1011)

**Problem**: Find minimum ship capacity to ship all packages in D days (must keep order).

**Pattern**: Binary search on answer — minimize capacity.

```java
class Solution {
    public int shipWithinDays(int[] weights, int days) {
        int lo = Arrays.stream(weights).max().getAsInt();
        int hi = Arrays.stream(weights).sum();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canShip(weights, mid, days))
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    public boolean canShip(int[] weights, int cap, int days) {
        int d = 1, load = 0;
        for (int w : weights) {
            if (load + w > cap) {
                d++;
                load = 0;
            }
            load += w;
        }
        return d <= days;
    }
}
```

**Bounds**: `lo = max(weights)` (must fit largest package), `hi = sum(weights)` (ship everything in one day).

---

## Problem 7: Minimum Number of Days to Make m Bouquets (LC 1482)

**Problem**: Wait for flowers to bloom. Need m bouquets of k adjacent flowers. Find minimum days.

**Pattern**: Binary search on answer (days) — minimize days such that we can form m bouquets.

```java
class Solution {
    public int minDays(int[] bloomDay, int m, int k) {
        long need = (long) m * k;
        if (need > bloomDay.length) return -1;

        int lo = Arrays.stream(bloomDay).min().getAsInt();
        int hi = Arrays.stream(bloomDay).max().getAsInt();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canMake(bloomDay, mid, m, k))
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    public boolean canMake(int[] bloomDay, int day, int m, int k) {
        int bouquets = 0, consecutive = 0;
        for (int b : bloomDay) {
            if (b <= day) {
                consecutive++;
                if (consecutive == k) {
                    bouquets++;
                    consecutive = 0;
                }
            } else {
                consecutive = 0;
            }
        }
        return bouquets >= m;
    }
}
```

---

## Problem 8: Magnetic Force Between Two Balls (LC 1552)

**Problem**: Place m balls in positions (sorted). Maximize the minimum distance between any two balls.

**Pattern**: Binary search on answer — maximize minimum distance.

```java
class Solution {
    public int maxDistance(int[] position, int m) {
        Arrays.sort(position);
        int lo = 1, hi = position[position.length - 1] - position[0];
        while (lo < hi) {
            int mid = lo + (hi - lo + 1) / 2; // round up to avoid infinite loop
            if (canPlace(position, mid, m))
                lo = mid; // try larger distance
            else
                hi = mid - 1;
        }
        return lo;
    }

    public boolean canPlace(int[] pos, int minDist, int m) {
        int count = 1, last = pos[0];
        for (int i = 1; i < pos.length; i++) {
            if (pos[i] - last >= minDist) {
                count++;
                last = pos[i];
                if (count >= m) return true;
            }
        }
        return false;
    }
}
```

**Why round up?** When `lo = mid`, we need `mid = lo + (hi - lo + 1) / 2` to avoid infinite loop when `hi - lo == 1`.
