# Monotonic Stack - Advanced Problems

## Problem 1: Maximum Width Ramp (LC 962)

**Problem**: Find maximum j - i such that nums[i] <= nums[j].

**Pattern**: Build decreasing stack of candidates for left index, then scan from right.

```python
class Solution:
    def maxWidthRamp(self, nums: List[int]) -> int:
        n = len(nums)
        st = []

        # Build decreasing stack of potential left boundaries
        # Only decreasing elements can be valid left boundaries
        # (if nums[i] <= nums[j] and i < j, then i is never a better left boundary than any k < i with nums[k] <= nums[i])
        for i in range(n):
            if not st or nums[st[-1]] > nums[i]:
                st.append(i)

        maxWidth = 0
        # Scan from right - greedily match with leftmost valid boundary
        for j in range(n - 1, -1, -1):
            while st and nums[st[-1]] <= nums[j]:
                maxWidth = max(maxWidth, j - st[-1])
                st.pop()  # This index is consumed - can't do better
        return maxWidth
```

**Key Insight**: Left boundaries must form a decreasing sequence (otherwise a smaller earlier index dominates). Then scanning from right, we greedily pop stack elements because any ramp found is the widest possible for that left boundary.

---

## Problem 2: Odd Even Jump (LC 975)

**Problem**: Find how many indices can reach the end via odd/even jumps.

**Pattern**: Monotonic stack + sorting to determine next valid jump.

```python
class Solution:
    def oddEvenJumps(self, arr: List[int]) -> int:
        n = len(arr)
        nextHigher = [-1] * n
        nextLower = [-1] * n

        # Find next greater or equal element (odd jumps)
        # Sort indices by value, break ties by index
        indices = sorted(range(n), key=lambda a: (arr[a], a))

        st = []
        for idx in indices:
            while st and st[-1] < idx:
                nextHigher[st.pop()] = idx
            st.append(idx)

        # Find next smaller or equal element (even jumps)
        indices = sorted(range(n), key=lambda a: (-arr[a], a))

        st = []
        for idx in indices:
            while st and st[-1] < idx:
                nextLower[st.pop()] = idx
            st.append(idx)

        # DP: can we reach end from index i with odd/even jump?
        odd = [False] * n
        even = [False] * n
        odd[n - 1] = even[n - 1] = True
        count = 1

        for i in range(n - 2, -1, -1):
            if nextHigher[i] != -1:
                odd[i] = even[nextHigher[i]]
            if nextLower[i] != -1:
                even[i] = odd[nextLower[i]]
            if odd[i]:
                count += 1
        return count
```

---

## Problem 3: Number of Visible People in a Queue (LC 1944)

**Problem**: Person i can see person j (j > i) if everyone between them is shorter than both.

**Pattern**: Decreasing stack from right. Count people visible before being blocked.

```python
class Solution:
    def canSeePersonsCount(self, heights: List[int]) -> List[int]:
        n = len(heights)
        result = [0] * n
        st = []  # decreasing stack

        for i in range(n - 1, -1, -1):
            count = 0
            # Pop everyone shorter - person i can see them
            while st and heights[st[-1]] < heights[i]:
                count += 1
                st.pop()
            # If stack not empty, person i can also see the first taller person
            if st:
                count += 1
            result[i] = count
            st.append(i)
        return result
```

---

## Problem 4: Maximum Score of a Good Subarray (LC 1793)

**Problem**: Given array and index k, find maximum score = min(nums[i..j]) * (j - i + 1) where i <= k <= j.

**Pattern**: Histogram approach - find for each element, how far it extends as minimum containing k.

```python
class Solution:
    def maximumScore(self, nums: List[int], k: int) -> int:
        n = len(nums)
        left, right = [0] * n, [0] * n
        st = []

        # Previous smaller element
        for i in range(n):
            while st and nums[st[-1]] >= nums[i]:
                st.pop()
            left[i] = -1 if not st else st[-1]
            st.append(i)

        st.clear()

        # Next smaller element
        for i in range(n - 1, -1, -1):
            while st and nums[st[-1]] >= nums[i]:
                st.pop()
            right[i] = n if not st else st[-1]
            st.append(i)

        maxScore = 0
        for i in range(n):
            # Check if subarray [left[i]+1, right[i]-1] contains k
            if left[i] + 1 <= k and right[i] - 1 >= k:
                width = right[i] - left[i] - 1
                maxScore = max(maxScore, nums[i] * width)
        return maxScore
```

---

## Problem 5: Steps to Make Array Non-decreasing (LC 2289)

**Problem**: Each step, remove elements smaller than their left neighbor. Find total steps.

**Pattern**: Process from right to left. For each element, track how many steps until it's removed.

```python
class Solution:
    def totalSteps(self, nums: List[int]) -> int:
        n = len(nums)
        st = []  # (value, steps to remove elements to its right)
        maxSteps = 0

        for i in range(n - 1, -1, -1):
            steps = 0
            while st and nums[i] > st[-1][0]:
                steps = max(steps + 1, st[-1][1])
                st.pop()
            st.append((nums[i], steps))
            maxSteps = max(maxSteps, steps)
        return maxSteps
```

**Key Insight**: When element A removes element B, the time is max(time_to_reach_B, time_for_B_to_finish_its_removals + 1). We process right-to-left and track cascading removal times.

Wait — let me provide the correct approach:

```python
class Solution:
    def totalSteps(self, nums: List[int]) -> int:
        n = len(nums)
        # dp[i] = number of steps for nums[i] to be removed
        dp = [0] * n
        st = []  # decreasing stack (indices)
        ans = 0

        for i in range(n - 1, -1, -1):
            while st and nums[i] > nums[st[-1]]:
                dp[i] = max(dp[i] + 1, dp[st.pop()])
            ans = max(ans, dp[i])
            st.append(i)
        return ans
```

---

## Problem 6: Car Fleet (LC 853)

**Problem**: Cars on a road with different positions and speeds. A faster car behind a slower one forms a fleet. Count fleets arriving at target.

**Pattern**: Sort by position, use stack to merge fleets.

```python
class Solution:
    def carFleet(self, target: int, position: List[int], speed: List[int]) -> int:
        n = len(position)
        cars = sorted(zip(position, speed))

        # Stack of arrival times (decreasing = each fleet is slower than the one ahead)
        st = []

        for i in range(n - 1, -1, -1):
            time = (target - cars[i][0]) / cars[i][1]
            if not st or time > st[-1]:
                st.append(time)  # new fleet
            # Otherwise, this car catches up to the fleet ahead
        return len(st)
```

---

## Problem 7: Car Fleet II (LC 1776)

**Problem**: Cars on a road moving right. Find when each car collides with the car in front.

**Pattern**: Process right to left. Stack tracks cars that haven't been absorbed yet.

```python
class Solution:
    def getCollisionTimes(self, cars: List[List[int]]) -> List[float]:
        n = len(cars)
        result = [-1.0] * n
        st = []  # indices of cars ahead (not yet absorbed)

        for i in range(n - 1, -1, -1):
            # Pop cars that are faster or equal (will never be caught by car i)
            # Also pop cars that will be absorbed before car i reaches them
            while st:
                j = st[-1]
                # If car i is not faster than car j, can't catch it
                if cars[i][1] <= cars[j][1]:
                    st.pop()
                    continue
                # Time for car i to reach car j
                t = (cars[j][0] - cars[i][0]) / (cars[i][1] - cars[j][1])
                # If car j is absorbed before car i reaches it, skip
                if result[j] > 0 and t > result[j]:
                    st.pop()
                    continue
                break

            if st:
                j = st[-1]
                result[i] = (cars[j][0] - cars[i][0]) / (cars[i][1] - cars[j][1])
            st.append(i)
        return result
```

---

## Problem 8: Shortest Unsorted Continuous Subarray (LC 581)

**Problem**: Find shortest subarray such that sorting it makes the whole array sorted.

**Pattern**: Use increasing stack to find left boundary, decreasing stack for right boundary.

```python
class Solution:
    def findUnsortedSubarray(self, nums: List[int]) -> int:
        n = len(nums)
        left, right = n, -1
        st = []

        # Find left boundary: first element out of place (from left)
        for i in range(n):
            while st and nums[st[-1]] > nums[i]:
                left = min(left, st.pop())
            st.append(i)

        st.clear()

        # Find right boundary: first element out of place (from right)
        for i in range(n - 1, -1, -1):
            while st and nums[st[-1]] < nums[i]:
                right = max(right, st.pop())
            st.append(i)

        return right - left + 1 if right > left else 0
```

---

## Problem 9: Maximum Subarray Min-Product (LC 1856)

**Problem**: Min-product = min(subarray) * sum(subarray). Find maximum min-product.

**Pattern**: For each element as the minimum, find its extent (PSE + NSE), compute sum using prefix sums.

```python
class Solution:
    def maxSumMinProduct(self, nums: List[int]) -> int:
        n = len(nums)
        MOD = 10**9 + 7

        # Prefix sum (Python ints don't overflow, so no long long needed)
        prefix = [0] * (n + 1)
        for i in range(n):
            prefix[i + 1] = prefix[i] + nums[i]

        # PSE and NSE
        left, right = [0] * n, [0] * n
        st = []

        for i in range(n):
            while st and nums[st[-1]] >= nums[i]:
                st.pop()
            left[i] = -1 if not st else st[-1]
            st.append(i)
        st.clear()

        for i in range(n - 1, -1, -1):
            while st and nums[st[-1]] >= nums[i]:
                st.pop()
            right[i] = n if not st else st[-1]
            st.append(i)

        maxProduct = 0
        for i in range(n):
            total = prefix[right[i]] - prefix[left[i] + 1]
            maxProduct = max(maxProduct, nums[i] * total)
        return maxProduct % MOD
```
