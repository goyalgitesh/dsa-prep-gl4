# Prefix Sum - Basic Problems

## Problem 1: Range Sum Query - Immutable (LC 303)

**Problem**: Given array, answer multiple range sum queries.

```cpp
class NumArray {
    vector<int> prefix;
public:
    NumArray(vector<int>& nums) {
        prefix.resize(nums.size() + 1, 0);
        for (int i = 0; i < nums.size(); i++)
            prefix[i + 1] = prefix[i] + nums[i];
    }
    int sumRange(int left, int right) {
        return prefix[right + 1] - prefix[left];
    }
};
```

---

## Problem 2: Range Sum Query 2D - Immutable (LC 304)

**Problem**: Given 2D matrix, answer submatrix sum queries.

```cpp
class NumMatrix {
    vector<vector<int>> prefix;
public:
    NumMatrix(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        prefix.assign(m + 1, vector<int>(n + 1, 0));
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                prefix[i][j] = matrix[i-1][j-1] + prefix[i-1][j] 
                             + prefix[i][j-1] - prefix[i-1][j-1];
    }
    int sumRegion(int r1, int c1, int r2, int c2) {
        return prefix[r2+1][c2+1] - prefix[r1][c2+1] - prefix[r2+1][c1] + prefix[r1][c1];
    }
};
```

---

## Problem 3: Running Sum of 1d Array (LC 1480)

**Problem**: Return running sum where runningSum[i] = sum(nums[0..i]).

```cpp
class Solution {
public:
    vector<int> runningSum(vector<int>& nums) {
        for (int i = 1; i < nums.size(); i++)
            nums[i] += nums[i - 1];
        return nums;
    }
};
```

---

## Problem 4: Find Pivot Index (LC 724)

**Problem**: Find index where left sum == right sum.

```cpp
class Solution {
public:
    int pivotIndex(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        int leftSum = 0;
        for (int i = 0; i < nums.size(); i++) {
            if (leftSum == total - leftSum - nums[i]) return i;
            leftSum += nums[i];
        }
        return -1;
    }
};
```

---

## Problem 5: Subarray Sum Equals K (LC 560)

**Problem**: Count subarrays with sum exactly k.

**Pattern**: Prefix sum + hashmap

```cpp
class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> count;
        count[0] = 1;
        int prefix = 0, result = 0;
        for (int num : nums) {
            prefix += num;
            result += count[prefix - k];
            count[prefix]++;
        }
        return result;
    }
};
```

---

## Problem 6: Continuous Subarray Sum (LC 523)

**Problem**: Check if there's a subarray of length >= 2 with sum that is a multiple of k.

**Pattern**: Prefix sum mod k + hashmap. If two prefix sums have same remainder, the subarray between them has sum divisible by k.

```cpp
class Solution {
public:
    bool checkSubarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> seen;
        seen[0] = -1;
        int prefix = 0;
        for (int i = 0; i < nums.size(); i++) {
            prefix = ((prefix + nums[i]) % k + k) % k;
            if (seen.count(prefix)) {
                if (i - seen[prefix] >= 2) return true;
            } else {
                seen[prefix] = i;
            }
        }
        return false;
    }
};
```

---

## Problem 7: Product of Array Except Self (LC 238)

**Problem**: Output array where output[i] = product of all elements except nums[i]. No division.

**Pattern**: Prefix product from left and suffix product from right.

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> result(n, 1);
        
        int leftProduct = 1;
        for (int i = 0; i < n; i++) {
            result[i] = leftProduct;
            leftProduct *= nums[i];
        }
        
        int rightProduct = 1;
        for (int i = n - 1; i >= 0; i--) {
            result[i] *= rightProduct;
            rightProduct *= nums[i];
        }
        return result;
    }
};
```

---

## Problem 8: Corporate Flight Bookings (LC 1109)

**Problem**: n flights, bookings[i] = [first, last, seats]. Return total seats reserved per flight.

**Pattern**: Difference array

```cpp
class Solution {
public:
    vector<int> corpFlightBookings(vector<vector<int>>& bookings, int n) {
        vector<int> diff(n + 1, 0);
        for (auto& b : bookings) {
            diff[b[0] - 1] += b[2];
            diff[b[1]] -= b[2];
        }
        vector<int> result(n);
        result[0] = diff[0];
        for (int i = 1; i < n; i++)
            result[i] = result[i-1] + diff[i];
        return result;
    }
};
```
