# Binary Search - Hybrid Patterns

## Pattern 1: Binary Search + Sorting

### When to use
When the problem requires finding pairs/triplets with some property, sorting enables binary search on the complement.

### Template
```cpp
sort(arr.begin(), arr.end());
for (int i = 0; i < n; i++) {
    int target = goal - arr[i];
    auto it = lower_bound(arr.begin() + i + 1, arr.end(), target);
    // process result
}
```

### Example: Two Sum (sorted) / Count pairs with difference

---

## Pattern 2: Binary Search + Prefix Sums

### When to use
When binary search on answer requires computing range sums efficiently.

### Template
```cpp
vector<long> prefix(n + 1);
for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + arr[i];

// Binary search on answer, using prefix sums in the check function
bool feasible(int maxVal) {
    // use prefix[r] - prefix[l] for O(1) range sum queries
}
```

### Example: Maximum Sum of 3 Non-Overlapping Subarrays (LC 689)

```cpp
class Solution {
public:
    vector<int> maxSumOfThreeSubarrays(vector<int>& nums, int k) {
        int n = nums.size();
        vector<int> sums(n - k + 1);
        int windowSum = 0;
        for (int i = 0; i < n; i++) {
            windowSum += nums[i];
            if (i >= k) windowSum -= nums[i - k];
            if (i >= k - 1) sums[i - k + 1] = windowSum;
        }
        
        // left[i] = index of max sum subarray in sums[0..i]
        vector<int> left(sums.size());
        int best = 0;
        for (int i = 0; i < sums.size(); i++) {
            if (sums[i] > sums[best]) best = i;
            left[i] = best;
        }
        
        // right[i] = index of max sum subarray in sums[i..end]
        vector<int> right(sums.size());
        best = sums.size() - 1;
        for (int i = sums.size() - 1; i >= 0; i--) {
            if (sums[i] >= sums[best]) best = i;
            right[i] = best;
        }
        
        vector<int> ans(3);
        int maxTotal = 0;
        for (int mid = k; mid < (int)sums.size() - k; mid++) {
            int l = left[mid - k], r = right[mid + k];
            int total = sums[l] + sums[mid] + sums[r];
            if (total > maxTotal) {
                maxTotal = total;
                ans = {l, mid, r};
            }
        }
        return ans;
    }
};
```

---

## Pattern 3: Binary Search + Two Pointers

### When to use
When counting pairs efficiently in the feasibility check of BS on answer.

### Template
```cpp
sort(arr.begin(), arr.end());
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
```cpp
bool feasible(int target) {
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
```cpp
class Solution {
public:
    int kthSmallest(vector<vector<int>>& matrix, int k) {
        int n = matrix.size();
        int lo = matrix[0][0], hi = matrix[n-1][n-1];
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            int count = countLessEqual(matrix, mid);
            if (count >= k) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
    
    int countLessEqual(vector<vector<int>>& matrix, int target) {
        int n = matrix.size(), count = 0;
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
};
```

---

## Pattern 6: Binary Search + Segment Tree / BIT

### When to use
When the check function or the search itself requires range queries with updates.

### Example: Count of Smaller Numbers After Self (LC 315)

```cpp
class Solution {
public:
    vector<int> countSmaller(vector<int>& nums) {
        int n = nums.size();
        vector<int> result(n);
        vector<int> sorted_nums = nums;
        sort(sorted_nums.begin(), sorted_nums.end());
        sorted_nums.erase(unique(sorted_nums.begin(), sorted_nums.end()), sorted_nums.end());
        
        int m = sorted_nums.size();
        vector<int> bit(m + 1, 0);
        
        for (int i = n - 1; i >= 0; i--) {
            int rank = lower_bound(sorted_nums.begin(), sorted_nums.end(), nums[i]) 
                       - sorted_nums.begin(); // 0-indexed rank
            result[i] = query(bit, rank); // count elements with rank < current
            update(bit, rank + 1, m);     // add current element (1-indexed BIT)
        }
        return result;
    }
    
    void update(vector<int>& bit, int i, int n) {
        for (; i <= n; i += i & (-i)) bit[i]++;
    }
    
    int query(vector<int>& bit, int i) {
        int sum = 0;
        for (; i > 0; i -= i & (-i)) sum += bit[i];
        return sum;
    }
};
```

---

## Pattern 7: Binary Search + DP

### When to use
When binary search reduces the problem dimension or the DP transition uses binary search.

### Example: Longest Increasing Subsequence (LC 300) — O(n log n)

```cpp
class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        vector<int> tails;
        for (int num : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), num);
            if (it == tails.end()) tails.push_back(num);
            else *it = num;
        }
        return tails.size();
    }
};
```

**Why it works**: `tails[i]` stores the smallest tail element for LIS of length `i+1`. Binary search finds where to place the new element.
