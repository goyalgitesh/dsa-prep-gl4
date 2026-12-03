# Binary Search - Advanced Problems

## Problem 1: Median of Two Sorted Arrays (LC 4)

**Problem**: Find the median of two sorted arrays in O(log(min(m,n))).

**Pattern**: Binary search on partition point in the smaller array.

```java
class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);  // swap so nums1 is shorter
        int m = nums1.length, n = nums2.length;
        int lo = 0, hi = m;

        while (lo <= hi) {
            int i = lo + (hi - lo) / 2; // partition in nums1
            int j = (m + n + 1) / 2 - i; // partition in nums2

            int left1 = (i == 0) ? Integer.MIN_VALUE : nums1[i - 1];
            int right1 = (i == m) ? Integer.MAX_VALUE : nums1[i];
            int left2 = (j == 0) ? Integer.MIN_VALUE : nums2[j - 1];
            int right2 = (j == n) ? Integer.MAX_VALUE : nums2[j];

            if (left1 <= right2 && left2 <= right1) {
                if ((m + n) % 2 == 0)
                    return (Math.max(left1, left2) + Math.min(right1, right2)) / 2.0;
                else
                    return Math.max(left1, left2);
            } else if (left1 > right2) {
                hi = i - 1;
            } else {
                lo = i + 1;
            }
        }
        return 0;
    }
}
```

**Key Insight**: We binary search on how many elements to take from `nums1` for the left half. If we take `i` from nums1, we need `(m+n+1)/2 - i` from nums2. Valid partition: `left1 <= right2` and `left2 <= right1`.

---

## Problem 2: Find K-th Smallest Pair Distance (LC 719)

**Problem**: Given array, find the kth smallest among all `|nums[i] - nums[j]|` pairs.

**Pattern**: Binary search on distance value + two-pointer counting.

```java
class Solution {
    public int smallestDistancePair(int[] nums, int k) {
        Arrays.sort(nums);
        int lo = 0, hi = nums[nums.length - 1] - nums[0];
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (countPairs(nums, mid) >= k)
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    public int countPairs(int[] nums, int maxDist) {
        int count = 0, left = 0;
        for (int right = 0; right < nums.length; right++) {
            while (nums[right] - nums[left] > maxDist) left++;
            count += right - left;
        }
        return count;
    }
}
```

**Time**: O(n log n + n log W) where W = max - min. Counting pairs with distance <= mid using sliding window is O(n).

---

## Problem 3: Russian Doll Envelopes (LC 354)

**Problem**: Find longest chain of envelopes that fit inside each other.

**Pattern**: Sort + LIS with binary search (patience sorting).

```java
class Solution {
    public int maxEnvelopes(int[][] envelopes) {
        Arrays.sort(envelopes, (a, b) ->
            a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(b[1], a[1]));

        int[] dp = new int[envelopes.length]; // tails array for LIS
        int size = 0;
        for (int[] e : envelopes) {
            int h = e[1];
            // lowerBound: first index in dp[0..size) with dp[idx] >= h
            int lo = 0, hi = size;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (dp[mid] < h) lo = mid + 1;
                else hi = mid;
            }
            dp[lo] = h;
            if (lo == size) size++;
        }
        return size;
    }
}
```

**Key Insight**: Sort by width ascending, then by height descending (for same width). This reduces to LIS on heights. LIS via patience sorting uses binary search for O(n log n).

---

## Problem 4: Count of Range Sum (LC 327)

**Problem**: Count subarrays with sum in [lower, upper].

**Pattern**: Prefix sums + merge sort (or BIT/binary search).

```java
class Solution {
    public int countRangeSum(int[] nums, int lower, int upper) {
        int n = nums.length;
        long[] prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
        return mergeCount(prefix, 0, n + 1, lower, upper);
    }

    public int mergeCount(long[] prefix, int lo, int hi, int lower, int upper) {
        if (hi - lo <= 1) return 0;
        int mid = lo + (hi - lo) / 2;
        int count = mergeCount(prefix, lo, mid, lower, upper)
                  + mergeCount(prefix, mid, hi, lower, upper);

        int j = mid, k = mid;
        for (int i = lo; i < mid; i++) {
            while (j < hi && prefix[j] - prefix[i] < lower) j++;
            while (k < hi && prefix[k] - prefix[i] <= upper) k++;
            count += k - j;
        }

        inplaceMerge(prefix, lo, mid, hi);
        return count;
    }

    // Merge sorted ranges [lo, mid) and [mid, hi) (replaces C++ inplace_merge)
    private void inplaceMerge(long[] a, int lo, int mid, int hi) {
        long[] tmp = new long[hi - lo];
        int p = lo, q = mid, t = 0;
        while (p < mid && q < hi) tmp[t++] = (a[p] <= a[q]) ? a[p++] : a[q++];
        while (p < mid) tmp[t++] = a[p++];
        while (q < hi) tmp[t++] = a[q++];
        System.arraycopy(tmp, 0, a, lo, tmp.length);
    }
}
```

---

## Problem 5: Aggressive Cows (Classic)

**Problem**: Place C cows in N stalls to maximize minimum distance between any two cows.

**Pattern**: Binary search on answer — maximize minimum distance (same as LC 1552).

```java
int aggressiveCows(int[] stalls, int c) {
    Arrays.sort(stalls);
    int lo = 1, hi = stalls[stalls.length - 1] - stalls[0];
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        if (canPlace(stalls, mid, c))
            lo = mid;
        else
            hi = mid - 1;
    }
    return lo;
}

boolean canPlace(int[] stalls, int minDist, int c) {
    int count = 1, last = stalls[0];
    for (int i = 1; i < stalls.length; i++) {
        if (stalls[i] - last >= minDist) {
            count++;
            last = stalls[i];
        }
    }
    return count >= c;
}
```

---

## Problem 6: Painter's Partition / Allocate Books (Classic)

**Problem**: Allocate books to students such that maximum pages assigned to a student is minimized.

**Pattern**: Identical to Split Array Largest Sum (LC 410).

```java
int allocateBooks(int[] pages, int students) {
    if (students > pages.length) return -1;
    int lo = Arrays.stream(pages).max().getAsInt();
    int hi = Arrays.stream(pages).sum();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canAllocate(pages, mid, students))
            hi = mid;
        else
            lo = mid + 1;
    }
    return lo;
}

boolean canAllocate(int[] pages, int maxPages, int students) {
    int count = 1, curr = 0;
    for (int p : pages) {
        if (curr + p > maxPages) {
            count++;
            curr = 0;
        }
        curr += p;
    }
    return count <= students;
}
```

---

## Problem 7: Maximum Running Time of N Computers (LC 2141)

**Problem**: Run n computers simultaneously using batteries. Find max minutes all n can run.

**Pattern**: Binary search on time. Check if total energy is enough.

```java
class Solution {
    public long maxRunTime(int n, int[] batteries) {
        long lo = 1, hi = Arrays.stream(batteries).asLongStream().sum() / n;
        while (lo < hi) {
            long mid = lo + (hi - lo + 1) / 2;
            if (canRun(batteries, n, mid))
                lo = mid;
            else
                hi = mid - 1;
        }
        return lo;
    }

    public boolean canRun(int[] batteries, int n, long minutes) {
        long total = 0;
        for (int b : batteries)
            total += Math.min((long) b, minutes);
        return total >= (long) n * minutes;
    }
}
```

**Key Insight**: Each battery contributes `min(b, minutes)` to the pool (can't use more than `minutes` from any one battery). Need total >= n * minutes.

---

## Problem 8: Koko Eating Bananas II / Minimized Maximum of Products (LC 2064)

**Problem**: Distribute n products among m stores. Minimize the maximum products any store gets.

**Pattern**: Binary search on maximum. Check if distribution is feasible.

```java
class Solution {
    public int minimizedMaximum(int n, int[] quantities) {
        int lo = 1, hi = Arrays.stream(quantities).max().getAsInt();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long stores = 0;
            for (int q : quantities)
                stores += (q + mid - 1) / mid;
            if (stores <= n)
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }
}
```
