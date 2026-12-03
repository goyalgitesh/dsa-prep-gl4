# Monotonic Stack - Expert Level Problems

## Problem 1: Largest Rectangle Under Skyline with Obstacles

### Maximum Number of Books (LC 2355)

**Problem**: Choose contiguous shelves where books taken from shelf i must be strictly increasing. Maximize total books.

**Pattern**: Monotonic stack + DP. Each position's optimal count depends on how far back we can maintain the increasing constraint.

```cpp
class Solution {
public:
    long long maximumBooks(vector<int>& books) {
        int n = books.size();
        vector<long long> dp(n);
        stack<int> st;
        long long ans = 0;
        
        for (int i = 0; i < n; i++) {
            // Pop elements that can't maintain strictly increasing sequence ending at books[i]
            // j is valid predecessor if books[j] < books[i] - (i - j)
            // i.e., books[j] - j < books[i] - i
            while (!st.empty() && books[st.top()] - st.top() >= books[i] - i) {
                st.pop();
            }
            
            int j = st.empty() ? -1 : st.top();
            long long len = i - j; // number of shelves we can take full sequence from
            
            // Arithmetic sequence sum: books[i] + (books[i]-1) + ... for len terms
            // But capped at 0 (can't take negative books)
            long long last = books[i];
            long long first = max(0LL, last - len + 1);
            long long actualLen = last - first + 1;
            long long seqSum = (first + last) * actualLen / 2;
            
            dp[i] = seqSum + (j >= 0 ? dp[j] : 0);
            ans = max(ans, dp[i]);
            st.push(i);
        }
        return ans;
    }
};
```

---

## Problem 2: Sum of Total Strength of Wizards (LC 2281)

**Problem**: For every subarray, compute min(subarray) * sum(subarray). Find the sum of this over all subarrays.

**Pattern**: For each element as min, compute sum of sums of all subarrays where it's the minimum. Uses prefix-sum of prefix-sums.

```cpp
class Solution {
public:
    int totalStrength(vector<int>& strength) {
        int n = strength.size();
        const int MOD = 1e9 + 7;
        
        // Prefix sum and prefix sum of prefix sums
        vector<long long> prefix(n + 1, 0);
        for (int i = 0; i < n; i++)
            prefix[i + 1] = (prefix[i] + strength[i]) % MOD;
        
        vector<long long> prefixOfPrefix(n + 2, 0);
        for (int i = 0; i <= n; i++)
            prefixOfPrefix[i + 1] = (prefixOfPrefix[i] + prefix[i]) % MOD;
        
        // Find left and right boundaries (previous and next smaller)
        vector<int> left(n), right(n);
        stack<int> st;
        
        for (int i = 0; i < n; i++) {
            while (!st.empty() && strength[st.top()] >= strength[i]) st.pop();
            left[i] = st.empty() ? -1 : st.top();
            st.push(i);
        }
        while (!st.empty()) st.pop();
        
        for (int i = n - 1; i >= 0; i--) {
            while (!st.empty() && strength[st.top()] > strength[i]) st.pop();
            right[i] = st.empty() ? n : st.top();
            st.push(i);
        }
        
        long long ans = 0;
        for (int i = 0; i < n; i++) {
            int l = left[i], r = right[i];
            // For element i as minimum in range (l, r):
            // Sum of all subarray sums = 
            //   (i - l) * sum_of_prefix[i+1..r] - (r - i) * sum_of_prefix[l+1..i]
            long long rightSum = (prefixOfPrefix[r + 1] - prefixOfPrefix[i + 1] + MOD) % MOD;
            long long leftSum = (prefixOfPrefix[i + 1] - prefixOfPrefix[l + 1] + MOD) % MOD;
            
            long long contribution = ((long long)(i - l) % MOD * rightSum % MOD 
                                     - (long long)(r - i) % MOD * leftSum % MOD + MOD) % MOD;
            ans = (ans + strength[i] % MOD * contribution) % MOD;
        }
        return ans;
    }
};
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

```cpp
class Solution {
public:
    int numSubmat(vector<vector<int>>& mat) {
        int m = mat.size(), n = mat[0].size();
        int result = 0;
        
        vector<int> heights(n, 0);
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                heights[j] = mat[i][j] ? heights[j] + 1 : 0;
            }
            result += countFromHistogram(heights);
        }
        return result;
    }
    
    int countFromHistogram(vector<int>& heights) {
        int n = heights.size();
        vector<int> sum(n); // sum[i] = # of rectangles ending at column i
        stack<int> st;
        
        for (int i = 0; i < n; i++) {
            while (!st.empty() && heights[st.top()] >= heights[i]) st.pop();
            
            if (st.empty()) {
                sum[i] = heights[i] * (i + 1);
            } else {
                // Rectangles that extend past the previous smaller bar
                sum[i] = sum[st.top()] + heights[i] * (i - st.top());
            }
            st.push(i);
        }
        
        int total = 0;
        for (int s : sum) total += s;
        return total;
    }
};
```

---

## Problem 5: Beautiful Towers (LC 2866)

**Problem**: Given maxHeights array, find maximum sum of heights forming a mountain (increasing then decreasing).

**Pattern**: For each peak position, compute max increasing sum from left and decreasing sum from right using monotonic stack.

```cpp
class Solution {
public:
    long long maximumSumOfHeights(vector<int>& maxHeights) {
        int n = maxHeights.size();
        vector<long long> leftSum(n), rightSum(n);
        
        // leftSum[i] = max sum of non-decreasing sequence ending at i
        {
            stack<int> st;
            for (int i = 0; i < n; i++) {
                while (!st.empty() && maxHeights[st.top()] >= maxHeights[i]) st.pop();
                if (st.empty()) {
                    leftSum[i] = (long long)maxHeights[i] * (i + 1);
                } else {
                    leftSum[i] = leftSum[st.top()] + (long long)maxHeights[i] * (i - st.top());
                }
                st.push(i);
            }
        }
        
        // rightSum[i] = max sum of non-increasing sequence starting at i
        {
            stack<int> st;
            for (int i = n - 1; i >= 0; i--) {
                while (!st.empty() && maxHeights[st.top()] >= maxHeights[i]) st.pop();
                if (st.empty()) {
                    rightSum[i] = (long long)maxHeights[i] * (n - i);
                } else {
                    rightSum[i] = rightSum[st.top()] + (long long)maxHeights[i] * (st.top() - i);
                }
                st.push(i);
            }
        }
        
        long long ans = 0;
        for (int i = 0; i < n; i++) {
            ans = max(ans, leftSum[i] + rightSum[i] - maxHeights[i]);
        }
        return ans;
    }
};
```

---

## Problem 6: Longest Well-Performing Interval (LC 1124)

**Problem**: Find longest subarray where count of elements > 8 is greater than count of elements <= 8.

**Pattern**: Transform to +1/-1, find longest subarray with positive sum using prefix sums + monotonic stack.

```cpp
class Solution {
public:
    int longestWPI(vector<int>& hours) {
        int n = hours.size();
        vector<int> prefix(n + 1, 0);
        for (int i = 0; i < n; i++) {
            prefix[i + 1] = prefix[i] + (hours[i] > 8 ? 1 : -1);
        }
        
        // Build decreasing stack of prefix values (left boundary candidates)
        stack<int> st;
        for (int i = 0; i <= n; i++) {
            if (st.empty() || prefix[st.top()] > prefix[i]) {
                st.push(i);
            }
        }
        
        // Scan from right to find maximum width ramp where prefix[j] > prefix[i]
        int ans = 0;
        for (int j = n; j >= 0; j--) {
            while (!st.empty() && prefix[st.top()] < prefix[j]) {
                ans = max(ans, j - st.top());
                st.pop();
            }
        }
        return ans;
    }
};
```

**Insight**: This is the "Maximum Width Ramp" pattern applied to prefix sums.

---

## Problem 7: Sliding Window Maximum (LC 239)

**Problem**: Find maximum in each window of size k.

**Pattern**: Monotonic decreasing deque (extension of stack concept).

```cpp
class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        deque<int> dq; // decreasing deque of indices
        vector<int> result;
        
        for (int i = 0; i < nums.size(); i++) {
            // Remove elements outside window
            while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
            
            // Maintain decreasing order
            while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
            
            dq.push_back(i);
            
            if (i >= k - 1) result.push_back(nums[dq.front()]);
        }
        return result;
    }
};
```

---

## Problem 8: Constrained Subsequence Sum (LC 1425)

**Problem**: Maximum sum subsequence where consecutive elements are at most k indices apart.

**Pattern**: DP + monotonic deque to maintain maximum in window.

```cpp
class Solution {
public:
    int constrainedSubsetSum(vector<int>& nums, int k) {
        int n = nums.size();
        vector<int> dp(n);
        deque<int> dq; // decreasing deque of dp values (indices)
        int ans = INT_MIN;
        
        for (int i = 0; i < n; i++) {
            // Remove expired elements
            while (!dq.empty() && dq.front() < i - k) dq.pop_front();
            
            dp[i] = nums[i] + (dq.empty() ? max(0, 0) : max(0, dp[dq.front()]));
            
            // Maintain decreasing deque of dp values
            while (!dq.empty() && dp[dq.back()] <= dp[i]) dq.pop_back();
            dq.push_back(i);
            
            ans = max(ans, dp[i]);
        }
        return ans;
    }
};
```

---

## Problem 9: Minimum Number of Removals to Make Mountain Array (LC 1671)

**Pattern**: LIS from left + LIS from right using patience sorting (related but not pure monotonic stack).

---

## Problem 10: Create Maximum Number (LC 321)

**Problem**: Given two arrays, create maximum number of length k using elements from both arrays while preserving relative order.

**Pattern**: For each split (take i from nums1, k-i from nums2), use monotonic stack to find max subsequence of given length, then merge.

```cpp
class Solution {
public:
    vector<int> maxNumber(vector<int>& nums1, vector<int>& nums2, int k) {
        vector<int> best;
        
        for (int i = max(0, k - (int)nums2.size()); 
             i <= min(k, (int)nums1.size()); i++) {
            vector<int> sub1 = maxSubsequence(nums1, i);
            vector<int> sub2 = maxSubsequence(nums2, k - i);
            vector<int> merged = merge(sub1, sub2);
            if (merged > best) best = merged;
        }
        return best;
    }
    
    // Monotonic decreasing stack to find max subsequence of length len
    vector<int> maxSubsequence(vector<int>& nums, int len) {
        int n = nums.size();
        int drop = n - len;
        vector<int> result;
        
        for (int num : nums) {
            while (!result.empty() && result.back() < num && drop > 0) {
                result.pop_back();
                drop--;
            }
            result.push_back(num);
        }
        result.resize(len);
        return result;
    }
    
    vector<int> merge(vector<int>& a, vector<int>& b) {
        vector<int> result;
        int i = 0, j = 0;
        while (i < a.size() || j < b.size()) {
            // Compare remaining sequences lexicographically
            if (vector<int>(a.begin() + i, a.end()) >= vector<int>(b.begin() + j, b.end())) {
                result.push_back(a[i++]);
            } else {
                result.push_back(b[j++]);
            }
        }
        return result;
    }
};
```

---

## Problem 11: Minimum Cost Tree From Leaf Values (LC 1130)

**Problem**: Build binary tree where each non-leaf = max(left_leaves) * max(right_leaves). Minimize sum of non-leaves.

**Pattern**: Greedily remove smallest leaf by pairing with its smaller neighbor. Monotonic decreasing stack.

```cpp
class Solution {
public:
    int mctFromLeafValues(vector<int>& arr) {
        stack<int> st;
        st.push(INT_MAX);
        int result = 0;
        
        for (int val : arr) {
            while (st.top() <= val) {
                int mid = st.top(); st.pop();
                result += mid * min(st.top(), val);
            }
            st.push(val);
        }
        
        while (st.size() > 2) {
            int top = st.top(); st.pop();
            result += top * st.top();
        }
        return result;
    }
};
```

**Insight**: Each leaf must be "removed" by being multiplied with a neighbor. The smallest leaves should be paired with the smallest possible partner. The decreasing stack naturally processes leaves in optimal order.
