# Prefix Sum - Basic Problems

## Problem 1: Range Sum Query - Immutable (LC 303)

**Problem**: Given array, answer multiple range sum queries.

```java
class NumArray {
    private int[] prefix;

    public NumArray(int[] nums) {
        prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++)
            prefix[i + 1] = prefix[i] + nums[i];
    }

    public int sumRange(int left, int right) {
        return prefix[right + 1] - prefix[left];
    }
}
```

---

## Problem 2: Range Sum Query 2D - Immutable (LC 304)

**Problem**: Given 2D matrix, answer submatrix sum queries.

```java
class NumMatrix {
    private int[][] prefix;

    public NumMatrix(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        prefix = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                prefix[i][j] = matrix[i-1][j-1] + prefix[i-1][j]
                             + prefix[i][j-1] - prefix[i-1][j-1];
    }

    public int sumRegion(int r1, int c1, int r2, int c2) {
        return prefix[r2+1][c2+1] - prefix[r1][c2+1] - prefix[r2+1][c1] + prefix[r1][c1];
    }
}
```

---

## Problem 3: Running Sum of 1d Array (LC 1480)

**Problem**: Return running sum where runningSum[i] = sum(nums[0..i]).

```java
class Solution {
    public int[] runningSum(int[] nums) {
        for (int i = 1; i < nums.length; i++)
            nums[i] += nums[i - 1];
        return nums;
    }
}
```

---

## Problem 4: Find Pivot Index (LC 724)

**Problem**: Find index where left sum == right sum.

```java
class Solution {
    public int pivotIndex(int[] nums) {
        int total = 0;
        for (int x : nums) total += x;
        int leftSum = 0;
        for (int i = 0; i < nums.length; i++) {
            if (leftSum == total - leftSum - nums[i]) return i;
            leftSum += nums[i];
        }
        return -1;
    }
}
```

---

## Problem 5: Subarray Sum Equals K (LC 560)

**Problem**: Count subarrays with sum exactly k.

**Pattern**: Prefix sum + hashmap

```java
class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        count.put(0, 1);
        int prefix = 0, result = 0;
        for (int num : nums) {
            prefix += num;
            result += count.getOrDefault(prefix - k, 0);
            count.merge(prefix, 1, Integer::sum);
        }
        return result;
    }
}
```

---

## Problem 6: Continuous Subarray Sum (LC 523)

**Problem**: Check if there's a subarray of length >= 2 with sum that is a multiple of k.

**Pattern**: Prefix sum mod k + hashmap. If two prefix sums have same remainder, the subarray between them has sum divisible by k.

```java
class Solution {
    public boolean checkSubarraySum(int[] nums, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, -1);
        int prefix = 0;
        for (int i = 0; i < nums.length; i++) {
            prefix = ((prefix + nums[i]) % k + k) % k;
            if (seen.containsKey(prefix)) {
                if (i - seen.get(prefix) >= 2) return true;
            } else {
                seen.put(prefix, i);
            }
        }
        return false;
    }
}
```

---

## Problem 7: Product of Array Except Self (LC 238)

**Problem**: Output array where output[i] = product of all elements except nums[i]. No division.

**Pattern**: Prefix product from left and suffix product from right.

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] result = new int[n];

        int leftProduct = 1;
        for (int i = 0; i < n; i++) {
            result[i] = leftProduct;
            leftProduct *= nums[i];
        }

        int rightProduct = 1;
        for (int i = n - 1; i >= 0; i--) {
            result[i] *= rightProduct;
            rightProduct *= nums[i];
        }
        return result;
    }
}
```

---

## Problem 8: Corporate Flight Bookings (LC 1109)

**Problem**: n flights, bookings[i] = [first, last, seats]. Return total seats reserved per flight.

**Pattern**: Difference array

```java
class Solution {
    public int[] corpFlightBookings(int[][] bookings, int n) {
        int[] diff = new int[n + 1];
        for (int[] b : bookings) {
            diff[b[0] - 1] += b[2];
            diff[b[1]] -= b[2];
        }
        int[] result = new int[n];
        result[0] = diff[0];
        for (int i = 1; i < n; i++)
            result[i] = result[i-1] + diff[i];
        return result;
    }
}
```
