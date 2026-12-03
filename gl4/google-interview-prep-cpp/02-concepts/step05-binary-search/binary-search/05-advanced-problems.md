# Binary Search - Advanced Problems

## Problem 1: Median of Two Sorted Arrays (LC 4)

**Problem**: Find the median of two sorted arrays in O(log(min(m,n))).

**Pattern**: Binary search on partition point in the smaller array.

```cpp
class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        if (nums1.size() > nums2.size()) swap(nums1, nums2);
        int m = nums1.size(), n = nums2.size();
        int lo = 0, hi = m;
        
        while (lo <= hi) {
            int i = lo + (hi - lo) / 2; // partition in nums1
            int j = (m + n + 1) / 2 - i; // partition in nums2
            
            int left1 = (i == 0) ? INT_MIN : nums1[i-1];
            int right1 = (i == m) ? INT_MAX : nums1[i];
            int left2 = (j == 0) ? INT_MIN : nums2[j-1];
            int right2 = (j == n) ? INT_MAX : nums2[j];
            
            if (left1 <= right2 && left2 <= right1) {
                if ((m + n) % 2 == 0)
                    return (max(left1, left2) + min(right1, right2)) / 2.0;
                else
                    return max(left1, left2);
            } else if (left1 > right2) {
                hi = i - 1;
            } else {
                lo = i + 1;
            }
        }
        return 0;
    }
};
```

**Key Insight**: We binary search on how many elements to take from `nums1` for the left half. If we take `i` from nums1, we need `(m+n+1)/2 - i` from nums2. Valid partition: `left1 <= right2` and `left2 <= right1`.

---

## Problem 2: Find K-th Smallest Pair Distance (LC 719)

**Problem**: Given array, find the kth smallest among all `|nums[i] - nums[j]|` pairs.

**Pattern**: Binary search on distance value + two-pointer counting.

```cpp
class Solution {
public:
    int smallestDistancePair(vector<int>& nums, int k) {
        sort(nums.begin(), nums.end());
        int lo = 0, hi = nums.back() - nums.front();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (countPairs(nums, mid) >= k)
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }
    
    int countPairs(vector<int>& nums, int maxDist) {
        int count = 0, left = 0;
        for (int right = 0; right < nums.size(); right++) {
            while (nums[right] - nums[left] > maxDist) left++;
            count += right - left;
        }
        return count;
    }
};
```

**Time**: O(n log n + n log W) where W = max - min. Counting pairs with distance <= mid using sliding window is O(n).

---

## Problem 3: Russian Doll Envelopes (LC 354)

**Problem**: Find longest chain of envelopes that fit inside each other.

**Pattern**: Sort + LIS with binary search (patience sorting).

```cpp
class Solution {
public:
    int maxEnvelopes(vector<vector<int>>& envelopes) {
        sort(envelopes.begin(), envelopes.end(), [](auto& a, auto& b) {
            return a[0] < b[0] || (a[0] == b[0] && a[1] > b[1]);
        });
        
        vector<int> dp; // tails array for LIS
        for (auto& e : envelopes) {
            int h = e[1];
            auto it = lower_bound(dp.begin(), dp.end(), h);
            if (it == dp.end()) dp.push_back(h);
            else *it = h;
        }
        return dp.size();
    }
};
```

**Key Insight**: Sort by width ascending, then by height descending (for same width). This reduces to LIS on heights. LIS via patience sorting uses binary search for O(n log n).

---

## Problem 4: Count of Range Sum (LC 327)

**Problem**: Count subarrays with sum in [lower, upper].

**Pattern**: Prefix sums + merge sort (or BIT/binary search).

```cpp
class Solution {
public:
    int countRangeSum(vector<int>& nums, int lower, int upper) {
        int n = nums.size();
        vector<long> prefix(n + 1);
        for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + nums[i];
        return mergeCount(prefix, 0, n + 1, lower, upper);
    }
    
    int mergeCount(vector<long>& prefix, int lo, int hi, int lower, int upper) {
        if (hi - lo <= 1) return 0;
        int mid = lo + (hi - lo) / 2;
        int count = mergeCount(prefix, lo, mid, lower, upper)
                  + mergeCount(prefix, mid, hi, lower, upper);
        
        int j = mid, k = mid;
        for (int i = lo; i < mid; i++) {
            while (j < hi && prefix[j] - prefix[i] < lower) j++;
            while (k < hi && prefix[k] - prefix[i] <= upper) k++;
            count += k - j;
        }
        
        inplace_merge(prefix.begin() + lo, prefix.begin() + mid, prefix.begin() + hi);
        return count;
    }
};
```

---

## Problem 5: Aggressive Cows (Classic)

**Problem**: Place C cows in N stalls to maximize minimum distance between any two cows.

**Pattern**: Binary search on answer — maximize minimum distance (same as LC 1552).

```cpp
int aggressiveCows(vector<int>& stalls, int c) {
    sort(stalls.begin(), stalls.end());
    int lo = 1, hi = stalls.back() - stalls.front();
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        if (canPlace(stalls, mid, c))
            lo = mid;
        else
            hi = mid - 1;
    }
    return lo;
}

bool canPlace(vector<int>& stalls, int minDist, int c) {
    int count = 1, last = stalls[0];
    for (int i = 1; i < stalls.size(); i++) {
        if (stalls[i] - last >= minDist) {
            count++;
            last = stalls[i];
        }
    }
    return count >= c;
}
```

---

## Problem 6: Painter's Partition / Allocate Books (Classic)

**Problem**: Allocate books to students such that maximum pages assigned to a student is minimized.

**Pattern**: Identical to Split Array Largest Sum (LC 410).

```cpp
int allocateBooks(vector<int>& pages, int students) {
    if (students > pages.size()) return -1;
    int lo = *max_element(pages.begin(), pages.end());
    int hi = accumulate(pages.begin(), pages.end(), 0);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canAllocate(pages, mid, students))
            hi = mid;
        else
            lo = mid + 1;
    }
    return lo;
}

bool canAllocate(vector<int>& pages, int maxPages, int students) {
    int count = 1, curr = 0;
    for (int p : pages) {
        if (curr + p > maxPages) {
            count++;
            curr = 0;
        }
        curr += p;
    }
    return count <= students;
}
```

---

## Problem 7: Maximum Running Time of N Computers (LC 2141)

**Problem**: Run n computers simultaneously using batteries. Find max minutes all n can run.

**Pattern**: Binary search on time. Check if total energy is enough.

```cpp
class Solution {
public:
    long long maxRunTime(int n, vector<int>& batteries) {
        long long lo = 1, hi = accumulate(batteries.begin(), batteries.end(), 0LL) / n;
        while (lo < hi) {
            long long mid = lo + (hi - lo + 1) / 2;
            if (canRun(batteries, n, mid))
                lo = mid;
            else
                hi = mid - 1;
        }
        return lo;
    }
    
    bool canRun(vector<int>& batteries, int n, long long minutes) {
        long long total = 0;
        for (int b : batteries)
            total += min((long long)b, minutes);
        return total >= (long long)n * minutes;
    }
};
```

**Key Insight**: Each battery contributes `min(b, minutes)` to the pool (can't use more than `minutes` from any one battery). Need total >= n * minutes.

---

## Problem 8: Koko Eating Bananas II / Minimized Maximum of Products (LC 2064)

**Problem**: Distribute n products among m stores. Minimize the maximum products any store gets.

**Pattern**: Binary search on maximum. Check if distribution is feasible.

```cpp
class Solution {
public:
    int minimizedMaximum(int n, vector<int>& quantities) {
        int lo = 1, hi = *max_element(quantities.begin(), quantities.end());
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long stores = 0;
            for (int q : quantities)
                stores += (q + mid - 1) / mid;
            if (stores <= n)
                hi = mid;
            else
                lo = mid + 1;
        }
        return lo;
    }
};
```
