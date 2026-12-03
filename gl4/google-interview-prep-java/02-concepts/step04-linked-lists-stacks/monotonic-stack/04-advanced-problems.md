# Monotonic Stack - Advanced Problems

## Problem 1: Maximum Width Ramp (LC 962)

**Problem**: Find maximum j - i such that nums[i] <= nums[j].

**Pattern**: Build decreasing stack of candidates for left index, then scan from right.

```java
class Solution {
    public int maxWidthRamp(int[] nums) {
        int n = nums.length;
        Deque<Integer> st = new ArrayDeque<>();

        // Build decreasing stack of potential left boundaries
        // Only decreasing elements can be valid left boundaries
        // (if nums[i] <= nums[j] and i < j, then i is never a better left boundary than any k < i with nums[k] <= nums[i])
        for (int i = 0; i < n; i++) {
            if (st.isEmpty() || nums[st.peek()] > nums[i]) {
                st.push(i);
            }
        }

        int maxWidth = 0;
        // Scan from right - greedily match with leftmost valid boundary
        for (int j = n - 1; j >= 0; j--) {
            while (!st.isEmpty() && nums[st.peek()] <= nums[j]) {
                maxWidth = Math.max(maxWidth, j - st.peek());
                st.pop(); // This index is consumed - can't do better
            }
        }
        return maxWidth;
    }
}
```

**Key Insight**: Left boundaries must form a decreasing sequence (otherwise a smaller earlier index dominates). Then scanning from right, we greedily pop stack elements because any ramp found is the widest possible for that left boundary.

---

## Problem 2: Odd Even Jump (LC 975)

**Problem**: Find how many indices can reach the end via odd/even jumps.

**Pattern**: Monotonic stack + sorting to determine next valid jump.

```java
class Solution {
    public int oddEvenJumps(int[] arr) {
        int n = arr.length;
        int[] nextHigher = new int[n], nextLower = new int[n];
        Arrays.fill(nextHigher, -1);
        Arrays.fill(nextLower, -1);

        // Find next greater or equal element (odd jumps)
        {
            // Sort indices by value, break ties by index
            Integer[] indices = new Integer[n];
            for (int i = 0; i < n; i++) indices[i] = i;
            Arrays.sort(indices, (a, b) ->
                arr[a] != arr[b] ? Integer.compare(arr[a], arr[b]) : Integer.compare(a, b));

            Deque<Integer> st = new ArrayDeque<>();
            for (int idx : indices) {
                while (!st.isEmpty() && st.peek() < idx) {
                    nextHigher[st.pop()] = idx;
                }
                st.push(idx);
            }
        }

        // Find next smaller or equal element (even jumps)
        {
            Integer[] indices = new Integer[n];
            for (int i = 0; i < n; i++) indices[i] = i;
            Arrays.sort(indices, (a, b) ->
                arr[a] != arr[b] ? Integer.compare(arr[b], arr[a]) : Integer.compare(a, b));

            Deque<Integer> st = new ArrayDeque<>();
            for (int idx : indices) {
                while (!st.isEmpty() && st.peek() < idx) {
                    nextLower[st.pop()] = idx;
                }
                st.push(idx);
            }
        }

        // DP: can we reach end from index i with odd/even jump?
        boolean[] odd = new boolean[n], even = new boolean[n];
        odd[n - 1] = even[n - 1] = true;
        int count = 1;

        for (int i = n - 2; i >= 0; i--) {
            if (nextHigher[i] != -1) odd[i] = even[nextHigher[i]];
            if (nextLower[i] != -1) even[i] = odd[nextLower[i]];
            if (odd[i]) count++;
        }
        return count;
    }
}
```

---

## Problem 3: Number of Visible People in a Queue (LC 1944)

**Problem**: Person i can see person j (j > i) if everyone between them is shorter than both.

**Pattern**: Decreasing stack from right. Count people visible before being blocked.

```java
class Solution {
    public int[] canSeePersonsCount(int[] heights) {
        int n = heights.length;
        int[] result = new int[n];
        Deque<Integer> st = new ArrayDeque<>(); // decreasing stack

        for (int i = n - 1; i >= 0; i--) {
            int count = 0;
            // Pop everyone shorter - person i can see them
            while (!st.isEmpty() && heights[st.peek()] < heights[i]) {
                count++;
                st.pop();
            }
            // If stack not empty, person i can also see the first taller person
            if (!st.isEmpty()) count++;
            result[i] = count;
            st.push(i);
        }
        return result;
    }
}
```

---

## Problem 4: Maximum Score of a Good Subarray (LC 1793)

**Problem**: Given array and index k, find maximum score = min(nums[i..j]) * (j - i + 1) where i <= k <= j.

**Pattern**: Histogram approach - find for each element, how far it extends as minimum containing k.

```java
class Solution {
    public int maximumScore(int[] nums, int k) {
        int n = nums.length;
        int[] left = new int[n], right = new int[n];
        Deque<Integer> st = new ArrayDeque<>();

        // Previous smaller element
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && nums[st.peek()] >= nums[i]) st.pop();
            left[i] = st.isEmpty() ? -1 : st.peek();
            st.push(i);
        }

        st.clear();

        // Next smaller element
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && nums[st.peek()] >= nums[i]) st.pop();
            right[i] = st.isEmpty() ? n : st.peek();
            st.push(i);
        }

        int maxScore = 0;
        for (int i = 0; i < n; i++) {
            // Check if subarray [left[i]+1, right[i]-1] contains k
            if (left[i] + 1 <= k && right[i] - 1 >= k) {
                int width = right[i] - left[i] - 1;
                maxScore = Math.max(maxScore, nums[i] * width);
            }
        }
        return maxScore;
    }
}
```

---

## Problem 5: Steps to Make Array Non-decreasing (LC 2289)

**Problem**: Each step, remove elements smaller than their left neighbor. Find total steps.

**Pattern**: Process from right to left. For each element, track how many steps until it's removed.

```java
class Solution {
    public int totalSteps(int[] nums) {
        int n = nums.length;
        Deque<int[]> st = new ArrayDeque<>(); // {value, steps to remove elements to its right}
        int maxSteps = 0;

        for (int i = n - 1; i >= 0; i--) {
            int steps = 0;
            while (!st.isEmpty() && nums[i] > st.peek()[0]) {
                steps = Math.max(steps + 1, st.pop()[1]);
            }
            st.push(new int[]{nums[i], steps});
            maxSteps = Math.max(maxSteps, steps);
        }
        return maxSteps;
    }
}
```

**Key Insight**: When element A removes element B, the time is max(time_to_reach_B, time_for_B_to_finish_its_removals + 1). We process right-to-left and track cascading removal times.

Wait — let me provide the correct approach:

```java
class Solution {
    public int totalSteps(int[] nums) {
        int n = nums.length;
        // dp[i] = number of steps for nums[i] to be removed
        int[] dp = new int[n];
        Deque<Integer> st = new ArrayDeque<>(); // decreasing stack (indices)
        int ans = 0;

        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && nums[i] > nums[st.peek()]) {
                dp[i] = Math.max(dp[i] + 1, dp[st.pop()]);
            }
            ans = Math.max(ans, dp[i]);
            st.push(i);
        }
        return ans;
    }
}
```

---

## Problem 6: Car Fleet (LC 853)

**Problem**: Cars on a road with different positions and speeds. A faster car behind a slower one forms a fleet. Count fleets arriving at target.

**Pattern**: Sort by position, use stack to merge fleets.

```java
class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        int n = position.length;
        int[][] cars = new int[n][2];
        for (int i = 0; i < n; i++) cars[i] = new int[]{position[i], speed[i]};
        Arrays.sort(cars, (a, b) -> Integer.compare(a[0], b[0]));

        // Stack of arrival times (decreasing = each fleet is slower than the one ahead)
        List<Double> st = new ArrayList<>();

        for (int i = n - 1; i >= 0; i--) {
            double time = (double) (target - cars[i][0]) / cars[i][1];
            if (st.isEmpty() || time > st.get(st.size() - 1)) {
                st.add(time); // new fleet
            }
            // Otherwise, this car catches up to the fleet ahead
        }
        return st.size();
    }
}
```

---

## Problem 7: Car Fleet II (LC 1776)

**Problem**: Cars on a road moving right. Find when each car collides with the car in front.

**Pattern**: Process right to left. Stack tracks cars that haven't been absorbed yet.

```java
class Solution {
    public double[] getCollisionTimes(int[][] cars) {
        int n = cars.length;
        double[] result = new double[n];
        Arrays.fill(result, -1);
        Deque<Integer> st = new ArrayDeque<>(); // indices of cars ahead (not yet absorbed)

        for (int i = n - 1; i >= 0; i--) {
            // Pop cars that are faster or equal (will never be caught by car i)
            // Also pop cars that will be absorbed before car i reaches them
            while (!st.isEmpty()) {
                int j = st.peek();
                // If car i is not faster than car j, can't catch it
                if (cars[i][1] <= cars[j][1]) {
                    st.pop();
                    continue;
                }
                // Time for car i to reach car j
                double t = (double) (cars[j][0] - cars[i][0]) / (cars[i][1] - cars[j][1]);
                // If car j is absorbed before car i reaches it, skip
                if (result[j] > 0 && t > result[j]) {
                    st.pop();
                    continue;
                }
                break;
            }

            if (!st.isEmpty()) {
                int j = st.peek();
                result[i] = (double) (cars[j][0] - cars[i][0]) / (cars[i][1] - cars[j][1]);
            }
            st.push(i);
        }
        return result;
    }
}
```

---

## Problem 8: Shortest Unsorted Continuous Subarray (LC 581)

**Problem**: Find shortest subarray such that sorting it makes the whole array sorted.

**Pattern**: Use increasing stack to find left boundary, decreasing stack for right boundary.

```java
class Solution {
    public int findUnsortedSubarray(int[] nums) {
        int n = nums.length;
        int left = n, right = -1;
        Deque<Integer> st = new ArrayDeque<>();

        // Find left boundary: first element out of place (from left)
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && nums[st.peek()] > nums[i]) {
                left = Math.min(left, st.pop());
            }
            st.push(i);
        }

        st.clear();

        // Find right boundary: first element out of place (from right)
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && nums[st.peek()] < nums[i]) {
                right = Math.max(right, st.pop());
            }
            st.push(i);
        }

        return right > left ? right - left + 1 : 0;
    }
}
```

---

## Problem 9: Maximum Subarray Min-Product (LC 1856)

**Problem**: Min-product = min(subarray) * sum(subarray). Find maximum min-product.

**Pattern**: For each element as the minimum, find its extent (PSE + NSE), compute sum using prefix sums.

```java
class Solution {
    public int maxSumMinProduct(int[] nums) {
        int n = nums.length;
        final int MOD = 1_000_000_007;

        // Prefix sum
        long[] prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];

        // PSE and NSE
        int[] left = new int[n], right = new int[n];
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && nums[st.peek()] >= nums[i]) st.pop();
            left[i] = st.isEmpty() ? -1 : st.peek();
            st.push(i);
        }
        st.clear();

        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && nums[st.peek()] >= nums[i]) st.pop();
            right[i] = st.isEmpty() ? n : st.peek();
            st.push(i);
        }

        long maxProduct = 0;
        for (int i = 0; i < n; i++) {
            long sum = prefix[right[i]] - prefix[left[i] + 1];
            maxProduct = Math.max(maxProduct, (long) nums[i] * sum);
        }
        return (int) (maxProduct % MOD);
    }
}
```
