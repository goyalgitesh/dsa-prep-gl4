# Prefix Sum - Advanced Problems

## Problem 1: Maximum Subarray Sum with One Deletion (LC 1186)

**Problem**: Maximum subarray sum, allowed to delete at most one element.

**Pattern**: For each index, compute max subarray ending here (forward prefix) and max subarray starting here (backward prefix). Answer = max(no deletion, forward[i-1] + backward[i+1]).

```python
class Solution:
    def maximumSum(self, arr: list[int]) -> int:
        n = len(arr)
        forward = [0] * n
        backward = [0] * n

        forward[0] = arr[0]
        for i in range(1, n):
            forward[i] = max(arr[i], forward[i - 1] + arr[i])

        backward[n - 1] = arr[n - 1]
        for i in range(n - 2, -1, -1):
            backward[i] = max(arr[i], backward[i + 1] + arr[i])

        result = max(forward)
        for i in range(1, n - 1):
            result = max(result, forward[i - 1] + backward[i + 1])

        return result
```

---

## Problem 2: Number of Submatrices That Sum to Target (LC 1074)

**Problem**: Count submatrices with sum equal to target.

**Pattern**: Fix top and bottom rows, compute column prefix sums, reduce to 1D "subarray sum = k".

```python
from collections import Counter


class Solution:
    def numSubmatrixSumTarget(self, matrix: list[list[int]], target: int) -> int:
        m, n = len(matrix), len(matrix[0])
        result = 0

        for top in range(m):
            col_sum = [0] * n
            for bot in range(top, m):
                for j in range(n):
                    col_sum[j] += matrix[bot][j]

                # 1D subarray sum = target
                count = Counter()
                count[0] = 1
                prefix = 0
                for j in range(n):
                    prefix += col_sum[j]
                    result += count[prefix - target]
                    count[prefix] += 1
        return result
```

---

## Problem 3: Sum of Total Strength of Wizards (LC 2281)

**Problem**: For each subarray, strength = min * sum. Find total of all subarrays' strengths.

**Pattern**: Monotonic stack for boundaries + prefix of prefix sums for efficient sum computation.

```python
class Solution:
    def totalStrength(self, strength: list[int]) -> int:
        MOD = 10**9 + 7
        n = len(strength)

        # Prefix sum and prefix of prefix sums (Python ints never overflow, so no long is needed)
        prefix = [0] * (n + 1)
        prefix_of_prefix = [0] * (n + 2)
        for i in range(n):
            prefix[i + 1] = (prefix[i] + strength[i]) % MOD
        for i in range(n + 1):
            prefix_of_prefix[i + 1] = (prefix_of_prefix[i] + prefix[i]) % MOD

        # Find left and right boundaries using increasing stack
        left_bound = [0] * n
        right_bound = [0] * n
        st = []
        for i in range(n):
            while st and strength[st[-1]] >= strength[i]:
                st.pop()
            left_bound[i] = -1 if not st else st[-1]
            st.append(i)
        st.clear()
        for i in range(n - 1, -1, -1):
            while st and strength[st[-1]] > strength[i]:
                st.pop()
            right_bound[i] = n if not st else st[-1]
            st.append(i)

        result = 0
        for i in range(n):
            l, r = left_bound[i], right_bound[i]
            right_sum = (prefix_of_prefix[r + 1] - prefix_of_prefix[i + 1] + MOD) % MOD
            left_sum = (prefix_of_prefix[i + 1] - prefix_of_prefix[l + 1] + MOD) % MOD
            contrib = (right_sum * (i - l) % MOD - left_sum * (r - i) % MOD + MOD) % MOD
            result = (result + strength[i] * contrib) % MOD
        return result
```

---

## Problem 4: Ways to Split Array Into Three Subarrays (LC 1712)

**Problem**: Count ways to split into 3 non-empty parts where left <= mid <= right sums.

**Pattern**: Prefix sum + binary search for valid mid boundaries.

```python
class Solution:
    def waysToSplit(self, nums: list[int]) -> int:
        MOD = 10**9 + 7
        n = len(nums)
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = prefix[i] + nums[i]

        result = 0
        for i in range(1, n - 1):
            left_sum = prefix[i]
            if left_sum * 3 > prefix[n]:
                break  # left must be <= 1/3

            # Find leftmost j where mid sum >= left sum
            lo, hi = i + 1, n - 1
            while lo < hi:
                mid = lo + (hi - lo) // 2
                if prefix[mid] - prefix[i] >= left_sum:
                    hi = mid
                else:
                    lo = mid + 1
            left_j = lo

            # Find rightmost j where mid sum <= right sum
            lo, hi = i + 1, n - 1
            while lo < hi:
                mid = lo + (hi - lo + 1) // 2
                if prefix[mid] - prefix[i] <= prefix[n] - prefix[mid]:
                    lo = mid
                else:
                    hi = mid - 1
            right_j = lo

            if right_j >= left_j:
                result = (result + right_j - left_j + 1) % MOD
        return result
```

---

## Problem 5: Maximum Sum of 3 Non-Overlapping Subarrays (LC 689)

**Problem**: Find 3 non-overlapping subarrays of size k with maximum total sum.

**Pattern**: Prefix sums for window sums, then left-best and right-best arrays.

```python
class Solution:
    def maxSumOfThreeSubarrays(self, nums: list[int], k: int) -> list[int]:
        n = len(nums)
        sums = [0] * (n - k + 1)
        window_sum = 0
        for i in range(n):
            window_sum += nums[i]
            if i >= k:
                window_sum -= nums[i - k]
            if i >= k - 1:
                sums[i - k + 1] = window_sum

        m = len(sums)
        left = [0] * m
        right = [0] * m

        best = 0
        for i in range(m):
            if sums[i] > sums[best]:
                best = i
            left[i] = best

        best = m - 1
        for i in range(m - 1, -1, -1):
            if sums[i] >= sums[best]:
                best = i
            right[i] = best

        ans = [0] * 3
        max_total = 0
        for mid in range(k, m - k):
            l, r = left[mid - k], right[mid + k]
            total = sums[l] + sums[mid] + sums[r]
            if total > max_total:
                max_total = total
                ans = [l, mid, r]
        return ans
```

---

## Problem 6: Minimum Penalty for a Shop (LC 2483)

**Problem**: Customers come at certain hours. Find closing time that minimizes penalty.

**Pattern**: Prefix sum of N's (penalty for closing too early) and suffix sum of Y's (penalty for closing too late).

```python
class Solution:
    def bestClosingTime(self, customers: str) -> int:
        n = len(customers)
        suffix_y = customers.count('Y')
        prefix_n = 0
        min_penalty = suffix_y
        best_time = 0

        for i in range(n):
            if customers[i] == 'N':
                prefix_n += 1
            else:
                suffix_y -= 1
            penalty = prefix_n + suffix_y
            if penalty < min_penalty:
                min_penalty = penalty
                best_time = i + 1
        return best_time
```

---

## Problem 7: Count Subarrays With Score Less Than K (LC 2302)

**Problem**: Score = sum × length. Count subarrays with score < k.

**Pattern**: Prefix sum + binary search (or sliding window since all positive).

```python
class Solution:
    def countSubarrays(self, nums: list[int], k: int) -> int:
        n = len(nums)
        result = total = 0   # Python ints never overflow, so no long long is needed
        left = 0
        for right in range(n):
            total += nums[right]
            while total * (right - left + 1) >= k:
                total -= nums[left]
                left += 1
            result += right - left + 1
        return result
```

---

## Problem 8: Minimum Number of Operations to Make Array Continuous (LC 2009)

**Problem**: Make array "continuous" (sorted, distinct, max-min = n-1) with minimum operations.

**Pattern**: Sort + deduplicate + sliding window/binary search to find max elements to keep.

```python
from bisect import bisect_right


class Solution:
    def minOperations(self, nums: list[int]) -> int:
        n = len(nums)
        nums = sorted(set(nums))   # sort and remove duplicates
        m = len(nums)
        result = n

        for i in range(m):
            max_val = nums[i] + n - 1
            j = bisect_right(nums, max_val)
            keep = j - i
            result = min(result, n - keep)
        return result
```
