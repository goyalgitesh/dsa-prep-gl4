# Monotonic Stack - Expert Level Problems

## Problem 1: Largest Rectangle Under Skyline with Obstacles

### Maximum Number of Books (LC 2355)

**Problem**: Choose contiguous shelves where books taken from shelf i must be strictly increasing. Maximize total books.

**Pattern**: Monotonic stack + DP. Each position's optimal count depends on how far back we can maintain the increasing constraint.

```python
class Solution:
    def maximumBooks(self, books: List[int]) -> int:
        n = len(books)
        dp = [0] * n
        st = []
        ans = 0

        for i in range(n):
            # Pop elements that can't maintain strictly increasing sequence ending at books[i]
            # j is valid predecessor if books[j] < books[i] - (i - j)
            # i.e., books[j] - j < books[i] - i
            while st and books[st[-1]] - st[-1] >= books[i] - i:
                st.pop()

            j = -1 if not st else st[-1]
            length = i - j  # number of shelves we can take full sequence from

            # Arithmetic sequence sum: books[i] + (books[i]-1) + ... for length terms
            # But capped at 0 (can't take negative books)
            last = books[i]
            first = max(0, last - length + 1)
            actualLen = last - first + 1
            seqSum = (first + last) * actualLen // 2

            dp[i] = seqSum + (dp[j] if j >= 0 else 0)
            ans = max(ans, dp[i])
            st.append(i)
        return ans
```

---

## Problem 2: Sum of Total Strength of Wizards (LC 2281)

**Problem**: For every subarray, compute min(subarray) * sum(subarray). Find the sum of this over all subarrays.

**Pattern**: For each element as min, compute sum of sums of all subarrays where it's the minimum. Uses prefix-sum of prefix-sums.

```python
class Solution:
    def totalStrength(self, strength: List[int]) -> int:
        n = len(strength)
        MOD = 10**9 + 7

        # Prefix sum and prefix sum of prefix sums
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = (prefix[i] + strength[i]) % MOD

        prefixOfPrefix = [0] * (n + 2)
        for i in range(n + 1):
            prefixOfPrefix[i + 1] = (prefixOfPrefix[i] + prefix[i]) % MOD

        # Find left and right boundaries (previous and next smaller)
        left, right = [0] * n, [0] * n
        st = []

        for i in range(n):
            while st and strength[st[-1]] >= strength[i]:
                st.pop()
            left[i] = -1 if not st else st[-1]
            st.append(i)
        st.clear()

        for i in range(n - 1, -1, -1):
            while st and strength[st[-1]] > strength[i]:
                st.pop()
            right[i] = n if not st else st[-1]
            st.append(i)

        ans = 0
        for i in range(n):
            l, r = left[i], right[i]
            # For element i as minimum in range (l, r):
            # Sum of all subarray sums =
            #   (i - l) * sum_of_prefix[i+1..r] - (r - i) * sum_of_prefix[l+1..i]
            rightSum = (prefixOfPrefix[r + 1] - prefixOfPrefix[i + 1] + MOD) % MOD
            leftSum = (prefixOfPrefix[i + 1] - prefixOfPrefix[l + 1] + MOD) % MOD

            contribution = ((i - l) % MOD * rightSum % MOD
                            - (r - i) % MOD * leftSum % MOD + MOD) % MOD
            ans = (ans + strength[i] % MOD * contribution) % MOD
        return ans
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

```python
class Solution:
    def numSubmat(self, mat: List[List[int]]) -> int:
        m, n = len(mat), len(mat[0])
        result = 0

        heights = [0] * n
        for i in range(m):
            for j in range(n):
                heights[j] = heights[j] + 1 if mat[i][j] else 0
            result += self.countFromHistogram(heights)
        return result

    def countFromHistogram(self, heights: List[int]) -> int:
        n = len(heights)
        total_ = [0] * n  # total_[i] = # of rectangles ending at column i
        st = []

        for i in range(n):
            while st and heights[st[-1]] >= heights[i]:
                st.pop()

            if not st:
                total_[i] = heights[i] * (i + 1)
            else:
                # Rectangles that extend past the previous smaller bar
                total_[i] = total_[st[-1]] + heights[i] * (i - st[-1])
            st.append(i)

        return sum(total_)
```

---

## Problem 5: Beautiful Towers (LC 2866)

**Problem**: Given maxHeights array, find maximum sum of heights forming a mountain (increasing then decreasing).

**Pattern**: For each peak position, compute max increasing sum from left and decreasing sum from right using monotonic stack.

```python
class Solution:
    def maximumSumOfHeights(self, maxHeights: List[int]) -> int:
        n = len(maxHeights)
        leftSum = [0] * n
        rightSum = [0] * n

        # leftSum[i] = max sum of non-decreasing sequence ending at i
        st = []
        for i in range(n):
            while st and maxHeights[st[-1]] >= maxHeights[i]:
                st.pop()
            if not st:
                leftSum[i] = maxHeights[i] * (i + 1)
            else:
                leftSum[i] = leftSum[st[-1]] + maxHeights[i] * (i - st[-1])
            st.append(i)

        # rightSum[i] = max sum of non-increasing sequence starting at i
        st = []
        for i in range(n - 1, -1, -1):
            while st and maxHeights[st[-1]] >= maxHeights[i]:
                st.pop()
            if not st:
                rightSum[i] = maxHeights[i] * (n - i)
            else:
                rightSum[i] = rightSum[st[-1]] + maxHeights[i] * (st[-1] - i)
            st.append(i)

        ans = 0
        for i in range(n):
            ans = max(ans, leftSum[i] + rightSum[i] - maxHeights[i])
        return ans
```

---

## Problem 6: Longest Well-Performing Interval (LC 1124)

**Problem**: Find longest subarray where count of elements > 8 is greater than count of elements <= 8.

**Pattern**: Transform to +1/-1, find longest subarray with positive sum using prefix sums + monotonic stack.

```python
class Solution:
    def longestWPI(self, hours: List[int]) -> int:
        n = len(hours)
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = prefix[i] + (1 if hours[i] > 8 else -1)

        # Build decreasing stack of prefix values (left boundary candidates)
        st = []
        for i in range(n + 1):
            if not st or prefix[st[-1]] > prefix[i]:
                st.append(i)

        # Scan from right to find maximum width ramp where prefix[j] > prefix[i]
        ans = 0
        for j in range(n, -1, -1):
            while st and prefix[st[-1]] < prefix[j]:
                ans = max(ans, j - st.pop())
        return ans
```

**Insight**: This is the "Maximum Width Ramp" pattern applied to prefix sums.

---

## Problem 7: Sliding Window Maximum (LC 239)

**Problem**: Find maximum in each window of size k.

**Pattern**: Monotonic decreasing deque (extension of stack concept).

```python
from collections import deque


class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        dq = deque()  # decreasing deque of indices
        result = []

        for i in range(len(nums)):
            # Remove elements outside window
            while dq and dq[0] <= i - k:
                dq.popleft()

            # Maintain decreasing order
            while dq and nums[dq[-1]] <= nums[i]:
                dq.pop()

            dq.append(i)

            if i >= k - 1:
                result.append(nums[dq[0]])
        return result
```

---

## Problem 8: Constrained Subsequence Sum (LC 1425)

**Problem**: Maximum sum subsequence where consecutive elements are at most k indices apart.

**Pattern**: DP + monotonic deque to maintain maximum in window.

```python
from collections import deque


class Solution:
    def constrainedSubsetSum(self, nums: List[int], k: int) -> int:
        n = len(nums)
        dp = [0] * n
        dq = deque()  # decreasing deque of dp values (indices)
        ans = -math.inf  # C++ used INT_MIN

        for i in range(n):
            # Remove expired elements
            while dq and dq[0] < i - k:
                dq.popleft()

            dp[i] = nums[i] + (0 if not dq else max(0, dp[dq[0]]))

            # Maintain decreasing deque of dp values
            while dq and dp[dq[-1]] <= dp[i]:
                dq.pop()
            dq.append(i)

            ans = max(ans, dp[i])
        return ans
```

---

## Problem 9: Minimum Number of Removals to Make Mountain Array (LC 1671)

**Pattern**: LIS from left + LIS from right using patience sorting (related but not pure monotonic stack).

---

## Problem 10: Create Maximum Number (LC 321)

**Problem**: Given two arrays, create maximum number of length k using elements from both arrays while preserving relative order.

**Pattern**: For each split (take i from nums1, k-i from nums2), use monotonic stack to find max subsequence of given length, then merge.

```python
class Solution:
    def maxNumber(self, nums1: List[int], nums2: List[int], k: int) -> List[int]:
        best = []

        for i in range(max(0, k - len(nums2)), min(k, len(nums1)) + 1):
            sub1 = self.maxSubsequence(nums1, i)
            sub2 = self.maxSubsequence(nums2, k - i)
            merged = self.merge(sub1, sub2)
            if merged > best:  # list comparison is lexicographic
                best = merged
        return best

    # Monotonic decreasing stack to find max subsequence of length len
    def maxSubsequence(self, nums: List[int], length: int) -> List[int]:
        n = len(nums)
        drop = n - length
        result = []

        for num in nums:
            while result and result[-1] < num and drop > 0:
                result.pop()
                drop -= 1
            result.append(num)
        return result[:length]

    def merge(self, a: List[int], b: List[int]) -> List[int]:
        result = []
        i = j = 0
        while i < len(a) or j < len(b):
            # Compare remaining sequences lexicographically
            if a[i:] >= b[j:]:
                result.append(a[i])
                i += 1
            else:
                result.append(b[j])
                j += 1
        return result
```

---

## Problem 11: Minimum Cost Tree From Leaf Values (LC 1130)

**Problem**: Build binary tree where each non-leaf = max(left_leaves) * max(right_leaves). Minimize sum of non-leaves.

**Pattern**: Greedily remove smallest leaf by pairing with its smaller neighbor. Monotonic decreasing stack.

```python
class Solution:
    def mctFromLeafValues(self, arr: List[int]) -> int:
        st = [math.inf]  # sentinel (C++ used INT_MAX)
        result = 0

        for val in arr:
            while st[-1] <= val:
                mid = st.pop()
                result += mid * min(st[-1], val)
            st.append(val)

        while len(st) > 2:
            top = st.pop()
            result += top * st[-1]
        return result
```

**Insight**: Each leaf must be "removed" by being multiplied with a neighbor. The smallest leaves should be paired with the smallest possible partner. The decreasing stack naturally processes leaves in optimal order.
