# Prefix Sum - Advanced Problems

## Problem 1: Maximum Subarray Sum with One Deletion (LC 1186)

**Problem**: Maximum subarray sum, allowed to delete at most one element.

**Pattern**: For each index, compute max subarray ending here (forward prefix) and max subarray starting here (backward prefix). Answer = max(no deletion, forward[i-1] + backward[i+1]).

```java
class Solution {
    public int maximumSum(int[] arr) {
        int n = arr.length;
        int[] forward = new int[n], backward = new int[n];

        forward[0] = arr[0];
        for (int i = 1; i < n; i++)
            forward[i] = Math.max(arr[i], forward[i-1] + arr[i]);

        backward[n-1] = arr[n-1];
        for (int i = n - 2; i >= 0; i--)
            backward[i] = Math.max(arr[i], backward[i+1] + arr[i]);

        int result = Integer.MIN_VALUE;
        for (int v : forward) result = Math.max(result, v);
        for (int i = 1; i < n - 1; i++)
            result = Math.max(result, forward[i-1] + backward[i+1]);

        return result;
    }
}
```

---

## Problem 2: Number of Submatrices That Sum to Target (LC 1074)

**Problem**: Count submatrices with sum equal to target.

**Pattern**: Fix top and bottom rows, compute column prefix sums, reduce to 1D "subarray sum = k".

```java
class Solution {
    public int numSubmatrixSumTarget(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length, result = 0;

        for (int top = 0; top < m; top++) {
            int[] colSum = new int[n];
            for (int bot = top; bot < m; bot++) {
                for (int j = 0; j < n; j++)
                    colSum[j] += matrix[bot][j];

                // 1D subarray sum = target
                Map<Integer, Integer> count = new HashMap<>();
                count.put(0, 1);
                int prefix = 0;
                for (int j = 0; j < n; j++) {
                    prefix += colSum[j];
                    result += count.getOrDefault(prefix - target, 0);
                    count.merge(prefix, 1, Integer::sum);
                }
            }
        }
        return result;
    }
}
```

---

## Problem 3: Sum of Total Strength of Wizards (LC 2281)

**Problem**: For each subarray, strength = min * sum. Find total of all subarrays' strengths.

**Pattern**: Monotonic stack for boundaries + prefix of prefix sums for efficient sum computation.

```java
class Solution {
    public int totalStrength(int[] strength) {
        final int MOD = 1_000_000_007;
        int n = strength.length;

        // Prefix sum and prefix of prefix sums
        long[] prefix = new long[n + 1], prefixOfPrefix = new long[n + 2];
        for (int i = 0; i < n; i++) prefix[i+1] = (prefix[i] + strength[i]) % MOD;
        for (int i = 0; i <= n; i++) prefixOfPrefix[i+1] = (prefixOfPrefix[i] + prefix[i]) % MOD;

        // Find left and right boundaries using increasing stack
        int[] leftBound = new int[n], rightBound = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && strength[st.peek()] >= strength[i]) st.pop();
            leftBound[i] = st.isEmpty() ? -1 : st.peek();
            st.push(i);
        }
        st.clear();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && strength[st.peek()] > strength[i]) st.pop();
            rightBound[i] = st.isEmpty() ? n : st.peek();
            st.push(i);
        }

        long result = 0;
        for (int i = 0; i < n; i++) {
            int l = leftBound[i], r = rightBound[i];
            long rightSum = (prefixOfPrefix[r+1] - prefixOfPrefix[i+1] + MOD) % MOD;
            long leftSum = (prefixOfPrefix[i+1] - prefixOfPrefix[l+1] + MOD) % MOD;
            long contrib = (rightSum * (i - l) % MOD - leftSum * (r - i) % MOD + MOD) % MOD;
            result = (result + strength[i] * contrib) % MOD;
        }
        return (int) result;
    }
}
```

---

## Problem 4: Ways to Split Array Into Three Subarrays (LC 1712)

**Problem**: Count ways to split into 3 non-empty parts where left <= mid <= right sums.

**Pattern**: Prefix sum + binary search for valid mid boundaries.

```java
class Solution {
    public int waysToSplit(int[] nums) {
        final int MOD = 1_000_000_007;
        int n = nums.length;
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + nums[i];

        long result = 0;
        for (int i = 1; i < n - 1; i++) {
            int leftSum = prefix[i];
            if (leftSum * 3 > prefix[n]) break; // left must be <= 1/3

            // Find leftmost j where mid sum >= left sum
            int lo = i + 1, hi = n - 1;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (prefix[mid] - prefix[i] >= leftSum) hi = mid;
                else lo = mid + 1;
            }
            int left_j = lo;

            // Find rightmost j where mid sum <= right sum
            lo = i + 1; hi = n - 1;
            while (lo < hi) {
                int mid = lo + (hi - lo + 1) / 2;
                if (prefix[mid] - prefix[i] <= prefix[n] - prefix[mid]) lo = mid;
                else hi = mid - 1;
            }
            int right_j = lo;

            if (right_j >= left_j)
                result = (result + right_j - left_j + 1) % MOD;
        }
        return (int) result;
    }
}
```

---

## Problem 5: Maximum Sum of 3 Non-Overlapping Subarrays (LC 689)

**Problem**: Find 3 non-overlapping subarrays of size k with maximum total sum.

**Pattern**: Prefix sums for window sums, then left-best and right-best arrays.

```java
class Solution {
    public int[] maxSumOfThreeSubarrays(int[] nums, int k) {
        int n = nums.length;
        int[] sums = new int[n - k + 1];
        int windowSum = 0;
        for (int i = 0; i < n; i++) {
            windowSum += nums[i];
            if (i >= k) windowSum -= nums[i - k];
            if (i >= k - 1) sums[i - k + 1] = windowSum;
        }

        int m = sums.length;
        int[] left = new int[m], right = new int[m];

        int best = 0;
        for (int i = 0; i < m; i++) {
            if (sums[i] > sums[best]) best = i;
            left[i] = best;
        }

        best = m - 1;
        for (int i = m - 1; i >= 0; i--) {
            if (sums[i] >= sums[best]) best = i;
            right[i] = best;
        }

        int[] ans = new int[3];
        int maxTotal = 0;
        for (int mid = k; mid < m - k; mid++) {
            int l = left[mid - k], r = right[mid + k];
            int total = sums[l] + sums[mid] + sums[r];
            if (total > maxTotal) {
                maxTotal = total;
                ans = new int[] {l, mid, r};
            }
        }
        return ans;
    }
}
```

---

## Problem 6: Minimum Penalty for a Shop (LC 2483)

**Problem**: Customers come at certain hours. Find closing time that minimizes penalty.

**Pattern**: Prefix sum of N's (penalty for closing too early) and suffix sum of Y's (penalty for closing too late).

```java
class Solution {
    public int bestClosingTime(String customers) {
        int n = customers.length();
        int suffixY = 0;
        for (int i = 0; i < n; i++) if (customers.charAt(i) == 'Y') suffixY++;
        int prefixN = 0, minPenalty = suffixY, bestTime = 0;

        for (int i = 0; i < n; i++) {
            if (customers.charAt(i) == 'N') prefixN++;
            else suffixY--;
            int penalty = prefixN + suffixY;
            if (penalty < minPenalty) {
                minPenalty = penalty;
                bestTime = i + 1;
            }
        }
        return bestTime;
    }
}
```

---

## Problem 7: Count Subarrays With Score Less Than K (LC 2302)

**Problem**: Score = sum × length. Count subarrays with score < k.

**Pattern**: Prefix sum + binary search (or sliding window since all positive).

```java
class Solution {
    public long countSubarrays(int[] nums, long k) {
        int n = nums.length;
        long result = 0, sum = 0;
        int left = 0;
        for (int right = 0; right < n; right++) {
            sum += nums[right];
            while (sum * (right - left + 1) >= k) {
                sum -= nums[left++];
            }
            result += right - left + 1;
        }
        return result;
    }
}
```

---

## Problem 8: Minimum Number of Operations to Make Array Continuous (LC 2009)

**Problem**: Make array "continuous" (sorted, distinct, max-min = n-1) with minimum operations.

**Pattern**: Sort + deduplicate + sliding window/binary search to find max elements to keep.

```java
class Solution {
    public int minOperations(int[] nums) {
        int n = nums.length;
        Arrays.sort(nums);
        // Remove duplicates in place: the first m entries are the distinct sorted values
        int m = 0;
        for (int i = 0; i < n; i++)
            if (i == 0 || nums[i] != nums[i - 1]) nums[m++] = nums[i];
        int result = n;

        for (int i = 0; i < m; i++) {
            int maxVal = nums[i] + n - 1;
            int j = upperBound(nums, m, maxVal);
            int keep = j - i;
            result = Math.min(result, n - keep);
        }
        return result;
    }

    // First index in [0, size) whose value is > target (size if none).
    private int upperBound(int[] arr, int size, int target) {
        int lo = 0, hi = size;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid] <= target) lo = mid + 1;
            else                    hi = mid;
        }
        return lo;
    }
}
```
