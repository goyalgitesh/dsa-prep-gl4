# Binary Search - Hybrid Patterns

## Pattern 1: Binary Search + Sorting

### When to use
When the problem requires finding pairs/triplets with some property, sorting enables binary search on the complement.

### Template
```python
import bisect

arr.sort()
for i in range(n):
    target = goal - arr[i]
    it = bisect.bisect_left(arr, target, i + 1)  # lower_bound on arr[i+1:]
    # process result
```

### Example: Two Sum (sorted) / Count pairs with difference

---

## Pattern 2: Binary Search + Prefix Sums

### When to use
When binary search on answer requires computing range sums efficiently.

### Template
```python
prefix = [0] * (n + 1)
for i in range(n):
    prefix[i + 1] = prefix[i] + arr[i]

# Binary search on answer, using prefix sums in the check function
def feasible(maxVal: int) -> bool:
    # use prefix[r] - prefix[l] for O(1) range sum queries
    ...
```

### Example: Maximum Sum of 3 Non-Overlapping Subarrays (LC 689)

```python
class Solution:
    def maxSumOfThreeSubarrays(self, nums: List[int], k: int) -> List[int]:
        n = len(nums)
        sums = [0] * (n - k + 1)
        windowSum = 0
        for i in range(n):
            windowSum += nums[i]
            if i >= k:
                windowSum -= nums[i - k]
            if i >= k - 1:
                sums[i - k + 1] = windowSum

        # left[i] = index of max sum subarray in sums[0..i]
        left = [0] * len(sums)
        best = 0
        for i in range(len(sums)):
            if sums[i] > sums[best]:
                best = i
            left[i] = best

        # right[i] = index of max sum subarray in sums[i..end]
        right = [0] * len(sums)
        best = len(sums) - 1
        for i in range(len(sums) - 1, -1, -1):
            if sums[i] >= sums[best]:
                best = i
            right[i] = best

        ans = [0] * 3
        maxTotal = 0
        for mid in range(k, len(sums) - k):
            l, r = left[mid - k], right[mid + k]
            total = sums[l] + sums[mid] + sums[r]
            if total > maxTotal:
                maxTotal = total
                ans = [l, mid, r]
        return ans
```

---

## Pattern 3: Binary Search + Two Pointers

### When to use
When counting pairs efficiently in the feasibility check of BS on answer.

### Template
```python
arr.sort()
lo, hi = 0, max_range
while lo < hi:
    mid = lo + (hi - lo) // 2
    # Two-pointer count of pairs with property <= mid
    count, left = 0, 0
    for right in range(n):
        while arr[right] - arr[left] > mid:
            left += 1
        count += right - left
    if count >= k:
        hi = mid
    else:
        lo = mid + 1
```

### Example: Kth Smallest Pair Distance (LC 719) — see advanced problems

---

## Pattern 4: Binary Search + Greedy Validation

### When to use
Most "binary search on answer" problems use greedy in the check function.

### Template
```python
def feasible(target: int) -> bool:
    # Greedily simulate: can we achieve the goal with this target?
    count = 0
    # ... greedy logic ...
    return count <= limit
```

### Common pattern: Greedy left-to-right scan counting partitions/groups

---

## Pattern 5: Binary Search on Matrix

### When to use
Searching in sorted matrices or finding kth element in a matrix.

### Template: Kth Smallest in Sorted Matrix (LC 378)
```python
class Solution:
    def kthSmallest(self, matrix: List[List[int]], k: int) -> int:
        n = len(matrix)
        lo, hi = matrix[0][0], matrix[n - 1][n - 1]
        while lo < hi:
            mid = lo + (hi - lo) // 2
            count = self.countLessEqual(matrix, mid)
            if count >= k:
                hi = mid
            else:
                lo = mid + 1
        return lo

    def countLessEqual(self, matrix: List[List[int]], target: int) -> int:
        n, count = len(matrix), 0
        r, c = n - 1, 0
        while r >= 0 and c < n:
            if matrix[r][c] <= target:
                count += r + 1
                c += 1
            else:
                r -= 1
        return count
```

---

## Pattern 6: Binary Search + Segment Tree / BIT

### When to use
When the check function or the search itself requires range queries with updates.

### Example: Count of Smaller Numbers After Self (LC 315)

```python
import bisect


class Solution:
    def countSmaller(self, nums: List[int]) -> List[int]:
        n = len(nums)
        result = [0] * n
        sorted_nums = sorted(set(nums))  # sort + unique

        m = len(sorted_nums)
        bit = [0] * (m + 1)

        for i in range(n - 1, -1, -1):
            rank = bisect.bisect_left(sorted_nums, nums[i])  # 0-indexed rank
            result[i] = self.query(bit, rank)  # count elements with rank < current
            self.update(bit, rank + 1, m)      # add current element (1-indexed BIT)
        return result

    def update(self, bit: List[int], i: int, n: int) -> None:
        while i <= n:
            bit[i] += 1
            i += i & (-i)

    def query(self, bit: List[int], i: int) -> int:
        total = 0
        while i > 0:
            total += bit[i]
            i -= i & (-i)
        return total
```

---

## Pattern 7: Binary Search + DP

### When to use
When binary search reduces the problem dimension or the DP transition uses binary search.

### Example: Longest Increasing Subsequence (LC 300) — O(n log n)

```python
import bisect


class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        tails = []
        for num in nums:
            i = bisect.bisect_left(tails, num)  # lower_bound
            if i == len(tails):
                tails.append(num)
            else:
                tails[i] = num
        return len(tails)
```

**Why it works**: `tails[i]` stores the smallest tail element for LIS of length `i+1`. Binary search finds where to place the new element.
