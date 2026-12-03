# Monotonic Stack - Hybrid & Advanced Patterns

## Pattern 1: Monotonic Stack + DP

### When to use
When the DP transition requires finding previous/next boundary efficiently.

### Template
```cpp
// dp[i] depends on finding the nearest element with some property
// Stack maintains candidates for the transition
for (int i = 0; i < n; i++) {
    while (!st.empty() && transition_condition(st.top(), i)) {
        // Update dp or process popped element
        st.pop();
    }
    dp[i] = compute(st.top(), i); // use stack top as the boundary
    st.push(i);
}
```

### Example: Largest Rectangle (dp[i] = max rectangle ending at bar i)
### Example: Jump Game VI (LC 1696) - DP + Monotonic Deque

```cpp
class Solution {
public:
    int maxResult(vector<int>& nums, int k) {
        int n = nums.size();
        vector<int> dp(n);
        dp[0] = nums[0];
        deque<int> dq;
        dq.push_back(0);
        
        for (int i = 1; i < n; i++) {
            while (!dq.empty() && dq.front() < i - k) dq.pop_front();
            dp[i] = dp[dq.front()] + nums[i];
            while (!dq.empty() && dp[dq.back()] <= dp[i]) dq.pop_back();
            dq.push_back(i);
        }
        return dp[n-1];
    }
};
```

---

## Pattern 2: Monotonic Stack + Prefix Sum

### When to use
When you need the sum of elements in the range defined by stack boundaries.

### Template
```cpp
vector<long long> prefix(n + 1, 0);
for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + arr[i];

// For each element, find boundaries via stack, then:
long long rangeSum = prefix[right] - prefix[left + 1];
long long contribution = arr[i] * rangeSum;
```

### Key Problems
- Maximum Subarray Min-Product (LC 1856)
- Sum of Total Strength of Wizards (LC 2281) — prefix of prefix sums

---

## Pattern 3: Monotonic Stack + Sorting/Coordinate Compression

### When to use
When "next greater" is not by position but by value ordering.

### Example: Odd Even Jumps (LC 975)
Sort indices by value, then use monotonic stack on sorted order to find next valid jump target.

### Example: Number of Visible Points
Sort by angle, use stack to handle visibility.

---

## Pattern 4: Monotonic Stack + Binary Search

### When to use
When you need to find a specific position in the stack efficiently.

### Example: Russian Doll Envelopes / LIS

```cpp
// Patience sorting: maintain sorted "tops" of piles
// Binary search for position = monotonic property on the "stack" of piles
int lengthOfLIS(vector<int>& nums) {
    vector<int> tails; // tails[i] = smallest tail of all increasing subsequences of length i+1
    
    for (int num : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), num);
        if (it == tails.end()) tails.push_back(num);
        else *it = num;
    }
    return tails.size();
}
```

---

## Pattern 5: Monotonic Stack + Contribution Technique

### When to use
Instead of iterating over all subarrays, compute each element's contribution as min/max.

### Core Formula
For element at index i as the minimum:
- left[i] = distance to previous smaller element = number of valid left endpoints
- right[i] = distance to next smaller element = number of valid right endpoints
- Number of subarrays where arr[i] is minimum = left[i] * right[i]
- Contribution = arr[i] * left[i] * right[i]

### Handling Duplicates (CRITICAL)
```
// To avoid double-counting when duplicates exist:
// One side uses STRICT inequality, the other uses NON-STRICT

// Option A: strict left, non-strict right
left:  while (stack.top() >= arr[i]) pop   // pop equal elements
right: while (stack.top() > arr[i]) pop    // keep equal elements

// Option B: non-strict left, strict right
left:  while (stack.top() > arr[i]) pop    // keep equal elements  
right: while (stack.top() >= arr[i]) pop   // pop equal elements
```

### Problems using this pattern:
- Sum of Subarray Minimums (LC 907)
- Sum of Subarray Ranges (LC 2104)
- Sum of Total Strength of Wizards (LC 2281)
- Maximum Subarray Min-Product (LC 1856)

---

## Pattern 6: Monotonic Stack + Greedy

### When to use
When building optimal sequence by greedily removing suboptimal elements.

### Template: Build Smallest/Largest Subsequence of Length k
```cpp
vector<int> maxSubsequence(vector<int>& nums, int k) {
    int n = nums.size();
    int toRemove = n - k;
    vector<int> result;
    
    for (int num : nums) {
        while (!result.empty() && result.back() < num && toRemove > 0) {
            result.pop_back();
            toRemove--;
        }
        result.push_back(num);
    }
    result.resize(k);
    return result;
}
```

### Problems:
- Remove K Digits (LC 402)
- Create Maximum Number (LC 321)
- Remove Duplicate Letters (LC 316)
- Most Competitive Subsequence (LC 1673)

---

## Pattern 7: Monotonic Stack + Histogram

### When to use
2D problems that can be decomposed into per-row histograms.

### Template
```cpp
for (int row = 0; row < m; row++) {
    // Build histogram heights
    for (int col = 0; col < n; col++) {
        heights[col] = (matrix[row][col] == '1') ? heights[col] + 1 : 0;
    }
    // Apply 1D monotonic stack solution
    answer = combine(answer, solveHistogram(heights));
}
```

### Problems:
- Maximal Rectangle (LC 85)
- Count Submatrices With All Ones (LC 1504)
- Maximum Score of a Good Subarray (LC 1793)

---

## Pattern 8: Monotonic Stack on Indices after Transformation

### When to use
When the monotonic property applies after transforming the data (e.g., prefix sums, ratios, angles).

### Example: Maximum Width Ramp on Prefix Sums
```cpp
// Transform: prefix[i] 
// Problem becomes: find max j - i where prefix[j] >= prefix[i]
// Use monotonic stack on prefix array
```

### Example: Longest Well-Performing Interval (LC 1124)
Transform to +1/-1 prefix sums, then apply maximum width ramp.

---

## Pattern 9: Two-Stack / Double-Ended Monotonic Stack

### When to use
When you need both left and right boundaries simultaneously, or process from both directions.

### Template: Find left and right boundaries in single pass
```cpp
// Single-pass approach using what's popped and what remains
for (int i = 0; i <= n; i++) {
    int curr = (i == n) ? sentinel : arr[i];
    while (!st.empty() && arr[st.top()] > curr) {
        int mid = st.top(); st.pop();
        int left = st.empty() ? -1 : st.top();  // PSE
        int right = i;                            // NSE
        // Process element mid with boundaries [left, right]
    }
    st.push(i);
}
```

This avoids needing two separate passes.

---

## Pattern 10: Monotonic Stack with State

### When to use
When each stack element needs additional information beyond just index/value.

### Stack stores tuples: {index, value, count/time/sum/...}

### Example: Steps to Make Array Non-Decreasing (LC 2289)
Stack stores {value, removal_time}

### Example: Online Stock Span (LC 901)
Stack stores {price, accumulated_span}

### Example: Longest Continuous Subarray With Absolute Diff <= Limit (LC 1438)
Two deques tracking running min and max.

```cpp
class Solution {
public:
    int longestSubarray(vector<int>& nums, int limit) {
        deque<int> minDq, maxDq;
        int left = 0, ans = 0;
        
        for (int right = 0; right < nums.size(); right++) {
            while (!maxDq.empty() && nums[maxDq.back()] <= nums[right]) maxDq.pop_back();
            while (!minDq.empty() && nums[minDq.back()] >= nums[right]) minDq.pop_back();
            maxDq.push_back(right);
            minDq.push_back(right);
            
            while (nums[maxDq.front()] - nums[minDq.front()] > limit) {
                left++;
                if (maxDq.front() < left) maxDq.pop_front();
                if (minDq.front() < left) minDq.pop_front();
            }
            ans = max(ans, right - left + 1);
        }
        return ans;
    }
};
```

---

## Pattern 11: Monotonic Stack + Segment Tree / BIT

### When to use
When you need range queries on boundaries found by monotonic stack.

### Example: Count of Range Sum with Stack Boundaries
For each element, after finding its extent as minimum, query a segment tree for some aggregate over that range.

---

## Pattern 12: Circular Array + Monotonic Stack

### Template
```cpp
// Iterate 2*n times, use modulo
for (int i = 0; i < 2 * n; i++) {
    int idx = i % n;
    while (!st.empty() && condition(st.top(), idx)) {
        process(st.top(), idx);
        st.pop();
    }
    if (i < n) st.push(idx);
}
```

### Problems:
- Next Greater Element II (LC 503)
- Circular subarray problems
