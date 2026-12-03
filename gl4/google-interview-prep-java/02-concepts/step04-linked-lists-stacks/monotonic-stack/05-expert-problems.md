# Monotonic Stack - Expert Level Problems

## Problem 1: Largest Rectangle Under Skyline with Obstacles

### Maximum Number of Books (LC 2355)

**Problem**: Choose contiguous shelves where books taken from shelf i must be strictly increasing. Maximize total books.

**Pattern**: Monotonic stack + DP. Each position's optimal count depends on how far back we can maintain the increasing constraint.

```java
class Solution {
    public long maximumBooks(int[] books) {
        int n = books.length;
        long[] dp = new long[n];
        Deque<Integer> st = new ArrayDeque<>();
        long ans = 0;

        for (int i = 0; i < n; i++) {
            // Pop elements that can't maintain strictly increasing sequence ending at books[i]
            // j is valid predecessor if books[j] < books[i] - (i - j)
            // i.e., books[j] - j < books[i] - i
            while (!st.isEmpty() && books[st.peek()] - st.peek() >= books[i] - i) {
                st.pop();
            }

            int j = st.isEmpty() ? -1 : st.peek();
            long len = i - j; // number of shelves we can take full sequence from

            // Arithmetic sequence sum: books[i] + (books[i]-1) + ... for len terms
            // But capped at 0 (can't take negative books)
            long last = books[i];
            long first = Math.max(0L, last - len + 1);
            long actualLen = last - first + 1;
            long seqSum = (first + last) * actualLen / 2;

            dp[i] = seqSum + (j >= 0 ? dp[j] : 0);
            ans = Math.max(ans, dp[i]);
            st.push(i);
        }
        return ans;
    }
}
```

---

## Problem 2: Sum of Total Strength of Wizards (LC 2281)

**Problem**: For every subarray, compute min(subarray) * sum(subarray). Find the sum of this over all subarrays.

**Pattern**: For each element as min, compute sum of sums of all subarrays where it's the minimum. Uses prefix-sum of prefix-sums.

```java
class Solution {
    public int totalStrength(int[] strength) {
        int n = strength.length;
        final int MOD = 1_000_000_007;

        // Prefix sum and prefix sum of prefix sums
        long[] prefix = new long[n + 1];
        for (int i = 0; i < n; i++)
            prefix[i + 1] = (prefix[i] + strength[i]) % MOD;

        long[] prefixOfPrefix = new long[n + 2];
        for (int i = 0; i <= n; i++)
            prefixOfPrefix[i + 1] = (prefixOfPrefix[i] + prefix[i]) % MOD;

        // Find left and right boundaries (previous and next smaller)
        int[] left = new int[n], right = new int[n];
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && strength[st.peek()] >= strength[i]) st.pop();
            left[i] = st.isEmpty() ? -1 : st.peek();
            st.push(i);
        }
        st.clear();

        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && strength[st.peek()] > strength[i]) st.pop();
            right[i] = st.isEmpty() ? n : st.peek();
            st.push(i);
        }

        long ans = 0;
        for (int i = 0; i < n; i++) {
            int l = left[i], r = right[i];
            // For element i as minimum in range (l, r):
            // Sum of all subarray sums =
            //   (i - l) * sum_of_prefix[i+1..r] - (r - i) * sum_of_prefix[l+1..i]
            long rightSum = (prefixOfPrefix[r + 1] - prefixOfPrefix[i + 1] + MOD) % MOD;
            long leftSum = (prefixOfPrefix[i + 1] - prefixOfPrefix[l + 1] + MOD) % MOD;

            long contribution = ((long) (i - l) % MOD * rightSum % MOD
                                 - (long) (r - i) % MOD * leftSum % MOD + MOD) % MOD;
            ans = (ans + strength[i] % MOD * contribution) % MOD;
        }
        return (int) ans;
    }
}
```

**Derivation of the formula**:
- For element at index i being the minimum, valid subarrays are [a, b] where l < a <= i <= b < r
- Sum of sums of all such subarrays can be expressed using prefix sums of prefix sums
- Each subarray sum = prefix[b+1] - prefix[a]
- Summing over all valid (a, b) pairs gives the formula above

---

## Problem 3: Count Subarrays With Score Less Than K (LC 2302)

Not directly monotonic stack, but related pattern.

### Number of Submatrices That Sum to Target (with stack optimization)

---

## Problem 4: Maximum Rectangle with Constraints

### Count Submatrices With All Ones (LC 1504)

**Problem**: Count all-ones submatrices.

**Pattern**: Histogram + counting with stack.

```java
class Solution {
    public int numSubmat(int[][] mat) {
        int m = mat.length, n = mat[0].length;
        int result = 0;

        int[] heights = new int[n];
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                heights[j] = (mat[i][j] != 0) ? heights[j] + 1 : 0;
            }
            result += countFromHistogram(heights);
        }
        return result;
    }

    public int countFromHistogram(int[] heights) {
        int n = heights.length;
        int[] sum = new int[n]; // sum[i] = # of rectangles ending at column i
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && heights[st.peek()] >= heights[i]) st.pop();

            if (st.isEmpty()) {
                sum[i] = heights[i] * (i + 1);
            } else {
                // Rectangles that extend past the previous smaller bar
                sum[i] = sum[st.peek()] + heights[i] * (i - st.peek());
            }
            st.push(i);
        }

        int total = 0;
        for (int s : sum) total += s;
        return total;
    }
}
```

---

## Problem 5: Beautiful Towers (LC 2866)

**Problem**: Given maxHeights array, find maximum sum of heights forming a mountain (increasing then decreasing).

**Pattern**: For each peak position, compute max increasing sum from left and decreasing sum from right using monotonic stack.

```java
class Solution {
    public long maximumSumOfHeights(int[] maxHeights) {
        int n = maxHeights.length;
        long[] leftSum = new long[n], rightSum = new long[n];

        // leftSum[i] = max sum of non-decreasing sequence ending at i
        {
            Deque<Integer> st = new ArrayDeque<>();
            for (int i = 0; i < n; i++) {
                while (!st.isEmpty() && maxHeights[st.peek()] >= maxHeights[i]) st.pop();
                if (st.isEmpty()) {
                    leftSum[i] = (long) maxHeights[i] * (i + 1);
                } else {
                    leftSum[i] = leftSum[st.peek()] + (long) maxHeights[i] * (i - st.peek());
                }
                st.push(i);
            }
        }

        // rightSum[i] = max sum of non-increasing sequence starting at i
        {
            Deque<Integer> st = new ArrayDeque<>();
            for (int i = n - 1; i >= 0; i--) {
                while (!st.isEmpty() && maxHeights[st.peek()] >= maxHeights[i]) st.pop();
                if (st.isEmpty()) {
                    rightSum[i] = (long) maxHeights[i] * (n - i);
                } else {
                    rightSum[i] = rightSum[st.peek()] + (long) maxHeights[i] * (st.peek() - i);
                }
                st.push(i);
            }
        }

        long ans = 0;
        for (int i = 0; i < n; i++) {
            ans = Math.max(ans, leftSum[i] + rightSum[i] - maxHeights[i]);
        }
        return ans;
    }
}
```

---

## Problem 6: Longest Well-Performing Interval (LC 1124)

**Problem**: Find longest subarray where count of elements > 8 is greater than count of elements <= 8.

**Pattern**: Transform to +1/-1, find longest subarray with positive sum using prefix sums + monotonic stack.

```java
class Solution {
    public int longestWPI(int[] hours) {
        int n = hours.length;
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) {
            prefix[i + 1] = prefix[i] + (hours[i] > 8 ? 1 : -1);
        }

        // Build decreasing stack of prefix values (left boundary candidates)
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i <= n; i++) {
            if (st.isEmpty() || prefix[st.peek()] > prefix[i]) {
                st.push(i);
            }
        }

        // Scan from right to find maximum width ramp where prefix[j] > prefix[i]
        int ans = 0;
        for (int j = n; j >= 0; j--) {
            while (!st.isEmpty() && prefix[st.peek()] < prefix[j]) {
                ans = Math.max(ans, j - st.peek());
                st.pop();
            }
        }
        return ans;
    }
}
```

**Insight**: This is the "Maximum Width Ramp" pattern applied to prefix sums.

---

## Problem 7: Sliding Window Maximum (LC 239)

**Problem**: Find maximum in each window of size k.

**Pattern**: Monotonic decreasing deque (extension of stack concept).

```java
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        Deque<Integer> dq = new ArrayDeque<>(); // decreasing deque of indices
        int[] result = new int[nums.length - k + 1];

        for (int i = 0; i < nums.length; i++) {
            // Remove elements outside window
            while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();

            // Maintain decreasing order
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();

            dq.offerLast(i);

            if (i >= k - 1) result[i - k + 1] = nums[dq.peekFirst()];
        }
        return result;
    }
}
```

---

## Problem 8: Constrained Subsequence Sum (LC 1425)

**Problem**: Maximum sum subsequence where consecutive elements are at most k indices apart.

**Pattern**: DP + monotonic deque to maintain maximum in window.

```java
class Solution {
    public int constrainedSubsetSum(int[] nums, int k) {
        int n = nums.length;
        int[] dp = new int[n];
        Deque<Integer> dq = new ArrayDeque<>(); // decreasing deque of dp values (indices)
        int ans = Integer.MIN_VALUE;

        for (int i = 0; i < n; i++) {
            // Remove expired elements
            while (!dq.isEmpty() && dq.peekFirst() < i - k) dq.pollFirst();

            dp[i] = nums[i] + (dq.isEmpty() ? Math.max(0, 0) : Math.max(0, dp[dq.peekFirst()]));

            // Maintain decreasing deque of dp values
            while (!dq.isEmpty() && dp[dq.peekLast()] <= dp[i]) dq.pollLast();
            dq.offerLast(i);

            ans = Math.max(ans, dp[i]);
        }
        return ans;
    }
}
```

---

## Problem 9: Minimum Number of Removals to Make Mountain Array (LC 1671)

**Pattern**: LIS from left + LIS from right using patience sorting (related but not pure monotonic stack).

---

## Problem 10: Create Maximum Number (LC 321)

**Problem**: Given two arrays, create maximum number of length k using elements from both arrays while preserving relative order.

**Pattern**: For each split (take i from nums1, k-i from nums2), use monotonic stack to find max subsequence of given length, then merge.

```java
class Solution {
    public int[] maxNumber(int[] nums1, int[] nums2, int k) {
        int[] best = new int[0];

        for (int i = Math.max(0, k - nums2.length);
             i <= Math.min(k, nums1.length); i++) {
            int[] sub1 = maxSubsequence(nums1, i);
            int[] sub2 = maxSubsequence(nums2, k - i);
            int[] merged = merge(sub1, sub2);
            if (Arrays.compare(merged, best) > 0) best = merged;  // lexicographic comparison (Java 9+)
        }
        return best;
    }

    // Monotonic decreasing stack to find max subsequence of length len
    public int[] maxSubsequence(int[] nums, int len) {
        int n = nums.length;
        int drop = n - len;
        int[] result = new int[n];
        int size = 0;  // array used as a stack

        for (int num : nums) {
            while (size > 0 && result[size - 1] < num && drop > 0) {
                size--;
                drop--;
            }
            result[size++] = num;
        }
        return Arrays.copyOf(result, len);  // like result.resize(len)
    }

    public int[] merge(int[] a, int[] b) {
        int[] result = new int[a.length + b.length];
        int i = 0, j = 0, r = 0;
        while (i < a.length || j < b.length) {
            // Compare remaining sequences lexicographically
            if (Arrays.compare(a, i, a.length, b, j, b.length) >= 0) {
                result[r++] = a[i++];
            } else {
                result[r++] = b[j++];
            }
        }
        return result;
    }
}
```

---

## Problem 11: Minimum Cost Tree From Leaf Values (LC 1130)

**Problem**: Build binary tree where each non-leaf = max(left_leaves) * max(right_leaves). Minimize sum of non-leaves.

**Pattern**: Greedily remove smallest leaf by pairing with its smaller neighbor. Monotonic decreasing stack.

```java
class Solution {
    public int mctFromLeafValues(int[] arr) {
        Deque<Integer> st = new ArrayDeque<>();
        st.push(Integer.MAX_VALUE);
        int result = 0;

        for (int val : arr) {
            while (st.peek() <= val) {
                int mid = st.pop();
                result += mid * Math.min(st.peek(), val);
            }
            st.push(val);
        }

        while (st.size() > 2) {
            int top = st.pop();
            result += top * st.peek();
        }
        return result;
    }
}
```

**Insight**: Each leaf must be "removed" by being multiplied with a neighbor. The smallest leaves should be paired with the smallest possible partner. The decreasing stack naturally processes leaves in optimal order.
