# Binary Search - Hybrid Patterns

## Pattern 1: Binary Search + Sorting

### When to use
When the problem requires finding pairs/triplets with some property, sorting enables binary search on the complement.

### Template
```java
Arrays.sort(arr);
for (int i = 0; i < n; i++) {
    int target = goal - arr[i];
    // lowerBound(arr, from, to, target): hand-written binary search (see Template 2)
    // returning the first index in [from, to) with arr[idx] >= target
    int idx = lowerBound(arr, i + 1, n, target);
    // process result
}
```

### Example: Two Sum (sorted) / Count pairs with difference

---

## Pattern 2: Binary Search + Prefix Sums

### When to use
When binary search on answer requires computing range sums efficiently.

### Template
```java
long[] prefix = new long[n + 1];
for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + arr[i];

// Binary search on answer, using prefix sums in the check function
boolean feasible(int maxVal) {
    // use prefix[r] - prefix[l] for O(1) range sum queries
}
```

### Example: Maximum Sum of 3 Non-Overlapping Subarrays (LC 689)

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

        // left[i] = index of max sum subarray in sums[0..i]
        int[] left = new int[sums.length];
        int best = 0;
        for (int i = 0; i < sums.length; i++) {
            if (sums[i] > sums[best]) best = i;
            left[i] = best;
        }

        // right[i] = index of max sum subarray in sums[i..end]
        int[] right = new int[sums.length];
        best = sums.length - 1;
        for (int i = sums.length - 1; i >= 0; i--) {
            if (sums[i] >= sums[best]) best = i;
            right[i] = best;
        }

        int[] ans = new int[3];
        int maxTotal = 0;
        for (int mid = k; mid < sums.length - k; mid++) {
            int l = left[mid - k], r = right[mid + k];
            int total = sums[l] + sums[mid] + sums[r];
            if (total > maxTotal) {
                maxTotal = total;
                ans = new int[]{l, mid, r};
            }
        }
        return ans;
    }
}
```

---

## Pattern 3: Binary Search + Two Pointers

### When to use
When counting pairs efficiently in the feasibility check of BS on answer.

### Template
```java
Arrays.sort(arr);
int lo = 0, hi = max_range;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    // Two-pointer count of pairs with property <= mid
    int count = 0, left = 0;
    for (int right = 0; right < n; right++) {
        while (arr[right] - arr[left] > mid) left++;
        count += right - left;
    }
    if (count >= k) hi = mid;
    else lo = mid + 1;
}
```

### Example: Kth Smallest Pair Distance (LC 719) — see advanced problems

---

## Pattern 4: Binary Search + Greedy Validation

### When to use
Most "binary search on answer" problems use greedy in the check function.

### Template
```java
boolean feasible(int target) {
    // Greedily simulate: can we achieve the goal with this target?
    int count = 0;
    // ... greedy logic ...
    return count <= limit;
}
```

### Common pattern: Greedy left-to-right scan counting partitions/groups

---

## Pattern 5: Binary Search on Matrix

### When to use
Searching in sorted matrices or finding kth element in a matrix.

### Template: Kth Smallest in Sorted Matrix (LC 378)
```java
class Solution {
    public int kthSmallest(int[][] matrix, int k) {
        int n = matrix.length;
        int lo = matrix[0][0], hi = matrix[n - 1][n - 1];
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            int count = countLessEqual(matrix, mid);
            if (count >= k) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    public int countLessEqual(int[][] matrix, int target) {
        int n = matrix.length, count = 0;
        int r = n - 1, c = 0;
        while (r >= 0 && c < n) {
            if (matrix[r][c] <= target) {
                count += r + 1;
                c++;
            } else {
                r--;
            }
        }
        return count;
    }
}
```

---

## Pattern 6: Binary Search + Segment Tree / BIT

### When to use
When the check function or the search itself requires range queries with updates.

### Example: Count of Smaller Numbers After Self (LC 315)

```java
class Solution {
    public List<Integer> countSmaller(int[] nums) {
        int n = nums.length;
        Integer[] result = new Integer[n];
        // sorted, de-duplicated values (replaces sort + unique + erase)
        int[] sortedNums = Arrays.stream(nums).distinct().sorted().toArray();

        int m = sortedNums.length;
        int[] bit = new int[m + 1];

        for (int i = n - 1; i >= 0; i--) {
            // values are distinct, so Arrays.binarySearch returns the exact lowerBound index
            int rank = Arrays.binarySearch(sortedNums, nums[i]); // 0-indexed rank
            result[i] = query(bit, rank); // count elements with rank < current
            update(bit, rank + 1, m);     // add current element (1-indexed BIT)
        }
        return Arrays.asList(result);
    }

    public void update(int[] bit, int i, int n) {
        for (; i <= n; i += i & (-i)) bit[i]++;
    }

    public int query(int[] bit, int i) {
        int sum = 0;
        for (; i > 0; i -= i & (-i)) sum += bit[i];
        return sum;
    }
}
```

---

## Pattern 7: Binary Search + DP

### When to use
When binary search reduces the problem dimension or the DP transition uses binary search.

### Example: Longest Increasing Subsequence (LC 300) — O(n log n)

```java
class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;
        for (int num : nums) {
            // lowerBound: first index in tails[0..size) with tails[idx] >= num
            int lo = 0, hi = size;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (tails[mid] < num) lo = mid + 1;
                else hi = mid;
            }
            tails[lo] = num;
            if (lo == size) size++;
        }
        return size;
    }
}
```

**Why it works**: `tails[i]` stores the smallest tail element for LIS of length `i+1`. Binary search finds where to place the new element.
