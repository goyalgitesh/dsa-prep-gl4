# Binary Search on Answer

## The Paradigm

Instead of searching in an array, we search over the **space of possible answers**. The key insight: if we can verify whether an answer `x` is feasible in O(n) or O(n log n), and feasibility is monotonic, we can binary search on `x`.

**Template**:
```java
int lo = min_possible_answer, hi = max_possible_answer;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (feasible(mid))
        hi = mid;   // minimize answer
    else
        lo = mid + 1;
}
return lo;
```

---

## Problem 1: Split Array Largest Sum (LC 410)

**Problem**: Split array into m subarrays to minimize the largest subarray sum.

**Pattern**: Binary search on the answer (the largest sum). Check if we can split into <= m parts each with sum <= mid.

```java
class Solution {
    public int splitArray(int[] nums, int k) {
        int lo = Arrays.stream(nums).max().getAsInt();
        int hi = Arrays.stream(nums).sum();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canSplit(nums, mid, k))
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    public boolean canSplit(int[] nums, int maxSum, int k) {
        int parts = 1, curSum = 0;
        for (int n : nums) {
            if (curSum + n > maxSum) {
                parts++;
                curSum = 0;
            }
            curSum += n;
        }
        return parts <= k;
    }
}
```

**Bounds**: `lo = max(nums)` (each element must fit), `hi = sum(nums)` (one partition).

---

## Problem 2: Minimize Max Distance to Gas Station (LC 774)

**Problem**: Add K gas stations to minimize the maximum gap between adjacent stations.

**Pattern**: Binary search on real-valued answer (the maximum gap).

```java
class Solution {
    public double minmaxGasDist(int[] stations, int k) {
        double lo = 0, hi = 1e8;
        while (hi - lo > 1e-6) {
            double mid = (lo + hi) / 2;
            if (canAchieve(stations, mid, k))
                hi = mid;
            else
                lo = mid;
        }
        return lo;
    }

    public boolean canAchieve(int[] stations, double maxGap, int k) {
        int count = 0;
        for (int i = 1; i < stations.length; i++) {
            double gap = stations[i] - stations[i - 1];
            count += (int) (gap / maxGap); // stations needed in this gap
        }
        return count <= k;
    }
}
```

**Real-number binary search**: Instead of `lo < hi`, use `hi - lo > eps` or fixed iterations (100 iterations gives ~10^-30 precision).

---

## Problem 3: Kth Smallest Number in Multiplication Table (LC 668)

**Problem**: Find the kth smallest number in an m×n multiplication table.

**Pattern**: Binary search on value. Count how many numbers <= mid.

```java
class Solution {
    public int findKthNumber(int m, int n, int k) {
        int lo = 1, hi = m * n;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (countLessEqual(m, n, mid) >= k)
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    public int countLessEqual(int m, int n, int x) {
        int count = 0;
        for (int i = 1; i <= m; i++)
            count += Math.min(x / i, n); // in row i, values are i, 2i, ..., ni
        return count;
    }
}
```

**Key Insight**: In row i, numbers are `i, 2i, 3i, ..., n*i`. Numbers <= x in this row: `min(x/i, n)`.

---

## Problem 4: Nth Magical Number (LC 878)

**Problem**: Find the nth number divisible by a or b.

**Pattern**: Binary search on value. Count numbers divisible by a or b up to mid using inclusion-exclusion.

```java
class Solution {
    public int nthMagicalNumber(int n, int a, int b) {
        final int MOD = 1_000_000_007;
        long lcm = (long) a / gcd(a, b) * b;
        long lo = 1, hi = (long) Math.min(a, b) * n;
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            long count = mid / a + mid / b - mid / lcm;
            if (count >= n)
                hi = mid;
            else
                lo = mid + 1;
        }
        return (int) (lo % MOD);
    }

    private int gcd(int x, int y) {  // replaces C++ __gcd
        return y == 0 ? x : gcd(y, x % y);
    }
}
```

**Counting**: Numbers divisible by a or b up to x = `x/a + x/b - x/lcm(a,b)` (inclusion-exclusion).

---

## Problem 5: Preimage Size of Factorial Zeroes Function (LC 793)

**Problem**: How many non-negative integers x have `trailingZeroes(x!) == k`?

**Pattern**: Answer is either 0 or 5. Binary search for leftmost x with `zeros(x) >= k` and `zeros(x) >= k+1`.

```java
class Solution {
    public int preimageSizeFZF(int k) {
        return (int) (rightBound(k + 1) - rightBound(k));
    }

    public long rightBound(int k) {
        long lo = 0, hi = 5L * k + 1;
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (trailingZeroes(mid) >= k)
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    public long trailingZeroes(long n) {
        long count = 0;
        while (n > 0) {
            n /= 5;
            count += n;
        }
        return count;
    }
}
```

---

## Problem 6: Find the Smallest Divisor Given a Threshold (LC 1283)

**Problem**: Find smallest divisor such that sum of ceil(nums[i]/divisor) <= threshold.

**Pattern**: Binary search on divisor value. Minimize divisor.

```java
class Solution {
    public int smallestDivisor(int[] nums, int threshold) {
        int lo = 1, hi = Arrays.stream(nums).max().getAsInt();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            int sum = 0;
            for (int n : nums) sum += (n + mid - 1) / mid;
            if (sum <= threshold)
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }
}
```

---

## Problem 7: Minimum Time to Complete Trips (LC 2187)

**Problem**: Given bus trip times, find minimum total time for all buses to complete totalTrips.

**Pattern**: Binary search on time. Count total trips at time=mid.

```java
class Solution {
    public long minimumTime(int[] time, int totalTrips) {
        long lo = 1, hi = (long) Arrays.stream(time).min().getAsInt() * totalTrips;
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            long trips = 0;
            for (int t : time) trips += mid / t;
            if (trips >= totalTrips)
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }
}
```

---

## Problem 8: Minimize Maximum of Array (LC 2439)

**Problem**: You can decrease nums[i] by 1 and increase nums[i-1] by 1. Minimize the maximum value.

**Pattern**: Binary search on the maximum value. Check if achievable by ensuring prefix sums accommodate the limit.

```java
class Solution {
    public int minimizeArrayValue(int[] nums) {
        int lo = 0, hi = Arrays.stream(nums).max().getAsInt();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canAchieve(nums, mid))
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }

    public boolean canAchieve(int[] nums, int maxVal) {
        long excess = 0;
        for (int n : nums) {
            excess += n - maxVal;
            if (excess > 0) return false; // can't push excess leftward
        }
        return true;
    }
}
```

**Insight**: Elements can only pass excess to the left. If at any prefix the total exceeds `maxVal * length`, it's impossible.
