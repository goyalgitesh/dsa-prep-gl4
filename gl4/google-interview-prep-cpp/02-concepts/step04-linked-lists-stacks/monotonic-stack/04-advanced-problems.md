# Monotonic Stack - Advanced Problems

## Problem 1: Maximum Width Ramp (LC 962)

**Problem**: Find maximum j - i such that nums[i] <= nums[j].

**Pattern**: Build decreasing stack of candidates for left index, then scan from right.

```cpp
class Solution {
public:
    int maxWidthRamp(vector<int>& nums) {
        int n = nums.size();
        stack<int> st;
        
        // Build decreasing stack of potential left boundaries
        // Only decreasing elements can be valid left boundaries
        // (if nums[i] <= nums[j] and i < j, then i is never a better left boundary than any k < i with nums[k] <= nums[i])
        for (int i = 0; i < n; i++) {
            if (st.empty() || nums[st.top()] > nums[i]) {
                st.push(i);
            }
        }
        
        int maxWidth = 0;
        // Scan from right - greedily match with leftmost valid boundary
        for (int j = n - 1; j >= 0; j--) {
            while (!st.empty() && nums[st.top()] <= nums[j]) {
                maxWidth = max(maxWidth, j - st.top());
                st.pop(); // This index is consumed - can't do better
            }
        }
        return maxWidth;
    }
};
```

**Key Insight**: Left boundaries must form a decreasing sequence (otherwise a smaller earlier index dominates). Then scanning from right, we greedily pop stack elements because any ramp found is the widest possible for that left boundary.

---

## Problem 2: Odd Even Jump (LC 975)

**Problem**: Find how many indices can reach the end via odd/even jumps.

**Pattern**: Monotonic stack + sorting to determine next valid jump.

```cpp
class Solution {
public:
    int oddEvenJumps(vector<int>& arr) {
        int n = arr.size();
        vector<int> nextHigher(n, -1), nextLower(n, -1);
        
        // Find next greater or equal element (odd jumps)
        {
            // Sort indices by value, break ties by index
            vector<int> indices(n);
            iota(indices.begin(), indices.end(), 0);
            sort(indices.begin(), indices.end(), [&](int a, int b) {
                return arr[a] != arr[b] ? arr[a] < arr[b] : a < b;
            });
            
            stack<int> st;
            for (int idx : indices) {
                while (!st.empty() && st.top() < idx) {
                    nextHigher[st.top()] = idx;
                    st.pop();
                }
                st.push(idx);
            }
        }
        
        // Find next smaller or equal element (even jumps)
        {
            vector<int> indices(n);
            iota(indices.begin(), indices.end(), 0);
            sort(indices.begin(), indices.end(), [&](int a, int b) {
                return arr[a] != arr[b] ? arr[a] > arr[b] : a < b;
            });
            
            stack<int> st;
            for (int idx : indices) {
                while (!st.empty() && st.top() < idx) {
                    nextLower[st.top()] = idx;
                    st.pop();
                }
                st.push(idx);
            }
        }
        
        // DP: can we reach end from index i with odd/even jump?
        vector<bool> odd(n, false), even(n, false);
        odd[n-1] = even[n-1] = true;
        int count = 1;
        
        for (int i = n - 2; i >= 0; i--) {
            if (nextHigher[i] != -1) odd[i] = even[nextHigher[i]];
            if (nextLower[i] != -1) even[i] = odd[nextLower[i]];
            if (odd[i]) count++;
        }
        return count;
    }
};
```

---

## Problem 3: Number of Visible People in a Queue (LC 1944)

**Problem**: Person i can see person j (j > i) if everyone between them is shorter than both.

**Pattern**: Decreasing stack from right. Count people visible before being blocked.

```cpp
class Solution {
public:
    vector<int> canSeePersonsCount(vector<int>& heights) {
        int n = heights.size();
        vector<int> result(n, 0);
        stack<int> st; // decreasing stack
        
        for (int i = n - 1; i >= 0; i--) {
            int count = 0;
            // Pop everyone shorter - person i can see them
            while (!st.empty() && heights[st.top()] < heights[i]) {
                count++;
                st.pop();
            }
            // If stack not empty, person i can also see the first taller person
            if (!st.empty()) count++;
            result[i] = count;
            st.push(i);
        }
        return result;
    }
};
```

---

## Problem 4: Maximum Score of a Good Subarray (LC 1793)

**Problem**: Given array and index k, find maximum score = min(nums[i..j]) * (j - i + 1) where i <= k <= j.

**Pattern**: Histogram approach - find for each element, how far it extends as minimum containing k.

```cpp
class Solution {
public:
    int maximumScore(vector<int>& nums, int k) {
        int n = nums.size();
        vector<int> left(n), right(n);
        stack<int> st;
        
        // Previous smaller element
        for (int i = 0; i < n; i++) {
            while (!st.empty() && nums[st.top()] >= nums[i]) st.pop();
            left[i] = st.empty() ? -1 : st.top();
            st.push(i);
        }
        
        while (!st.empty()) st.pop();
        
        // Next smaller element
        for (int i = n - 1; i >= 0; i--) {
            while (!st.empty() && nums[st.top()] >= nums[i]) st.pop();
            right[i] = st.empty() ? n : st.top();
            st.push(i);
        }
        
        int maxScore = 0;
        for (int i = 0; i < n; i++) {
            // Check if subarray [left[i]+1, right[i]-1] contains k
            if (left[i] + 1 <= k && right[i] - 1 >= k) {
                int width = right[i] - left[i] - 1;
                maxScore = max(maxScore, nums[i] * width);
            }
        }
        return maxScore;
    }
};
```

---

## Problem 5: Steps to Make Array Non-decreasing (LC 2289)

**Problem**: Each step, remove elements smaller than their left neighbor. Find total steps.

**Pattern**: Process from right to left. For each element, track how many steps until it's removed.

```cpp
class Solution {
public:
    int totalSteps(vector<int>& nums) {
        int n = nums.size();
        stack<pair<int, int>> st; // {value, steps to remove elements to its right}
        int maxSteps = 0;
        
        for (int i = n - 1; i >= 0; i--) {
            int steps = 0;
            while (!st.empty() && nums[i] > st.top().first) {
                steps = max(steps + 1, st.top().second);
                st.pop();
            }
            st.push({nums[i], steps});
            maxSteps = max(maxSteps, steps);
        }
        return maxSteps;
    }
};
```

**Key Insight**: When element A removes element B, the time is max(time_to_reach_B, time_for_B_to_finish_its_removals + 1). We process right-to-left and track cascading removal times.

Wait — let me provide the correct approach:

```cpp
class Solution {
public:
    int totalSteps(vector<int>& nums) {
        int n = nums.size();
        // dp[i] = number of steps for nums[i] to be removed
        vector<int> dp(n, 0);
        stack<int> st; // decreasing stack (indices)
        int ans = 0;
        
        for (int i = n - 1; i >= 0; i--) {
            while (!st.empty() && nums[i] > nums[st.top()]) {
                dp[i] = max(dp[i] + 1, dp[st.top()]);
                st.pop();
            }
            ans = max(ans, dp[i]);
            st.push(i);
        }
        return ans;
    }
};
```

---

## Problem 6: Car Fleet (LC 853)

**Problem**: Cars on a road with different positions and speeds. A faster car behind a slower one forms a fleet. Count fleets arriving at target.

**Pattern**: Sort by position, use stack to merge fleets.

```cpp
class Solution {
public:
    int carFleet(int target, vector<int>& position, vector<int>& speed) {
        int n = position.size();
        vector<pair<int, int>> cars(n);
        for (int i = 0; i < n; i++) cars[i] = {position[i], speed[i]};
        sort(cars.begin(), cars.end());
        
        // Stack of arrival times (decreasing = each fleet is slower than the one ahead)
        vector<double> st;
        
        for (int i = n - 1; i >= 0; i--) {
            double time = (double)(target - cars[i].first) / cars[i].second;
            if (st.empty() || time > st.back()) {
                st.push_back(time); // new fleet
            }
            // Otherwise, this car catches up to the fleet ahead
        }
        return st.size();
    }
};
```

---

## Problem 7: Car Fleet II (LC 1776)

**Problem**: Cars on a road moving right. Find when each car collides with the car in front.

**Pattern**: Process right to left. Stack tracks cars that haven't been absorbed yet.

```cpp
class Solution {
public:
    vector<double> getCollisionTimes(vector<vector<int>>& cars) {
        int n = cars.size();
        vector<double> result(n, -1);
        stack<int> st; // indices of cars ahead (not yet absorbed)
        
        for (int i = n - 1; i >= 0; i--) {
            // Pop cars that are faster or equal (will never be caught by car i)
            // Also pop cars that will be absorbed before car i reaches them
            while (!st.empty()) {
                int j = st.top();
                // If car i is not faster than car j, can't catch it
                if (cars[i][1] <= cars[j][1]) {
                    st.pop();
                    continue;
                }
                // Time for car i to reach car j
                double t = (double)(cars[j][0] - cars[i][0]) / (cars[i][1] - cars[j][1]);
                // If car j is absorbed before car i reaches it, skip
                if (result[j] > 0 && t > result[j]) {
                    st.pop();
                    continue;
                }
                break;
            }
            
            if (!st.empty()) {
                int j = st.top();
                result[i] = (double)(cars[j][0] - cars[i][0]) / (cars[i][1] - cars[j][1]);
            }
            st.push(i);
        }
        return result;
    }
};
```

---

## Problem 8: Shortest Unsorted Continuous Subarray (LC 581)

**Problem**: Find shortest subarray such that sorting it makes the whole array sorted.

**Pattern**: Use increasing stack to find left boundary, decreasing stack for right boundary.

```cpp
class Solution {
public:
    int findUnsortedSubarray(vector<int>& nums) {
        int n = nums.size();
        int left = n, right = -1;
        stack<int> st;
        
        // Find left boundary: first element out of place (from left)
        for (int i = 0; i < n; i++) {
            while (!st.empty() && nums[st.top()] > nums[i]) {
                left = min(left, st.top());
                st.pop();
            }
            st.push(i);
        }
        
        while (!st.empty()) st.pop();
        
        // Find right boundary: first element out of place (from right)
        for (int i = n - 1; i >= 0; i--) {
            while (!st.empty() && nums[st.top()] < nums[i]) {
                right = max(right, st.top());
                st.pop();
            }
            st.push(i);
        }
        
        return right > left ? right - left + 1 : 0;
    }
};
```

---

## Problem 9: Maximum Subarray Min-Product (LC 1856)

**Problem**: Min-product = min(subarray) * sum(subarray). Find maximum min-product.

**Pattern**: For each element as the minimum, find its extent (PSE + NSE), compute sum using prefix sums.

```cpp
class Solution {
public:
    int maxSumMinProduct(vector<int>& nums) {
        int n = nums.size();
        const int MOD = 1e9 + 7;
        
        // Prefix sum
        vector<long long> prefix(n + 1, 0);
        for (int i = 0; i < n; i++) prefix[i+1] = prefix[i] + nums[i];
        
        // PSE and NSE
        vector<int> left(n), right(n);
        stack<int> st;
        
        for (int i = 0; i < n; i++) {
            while (!st.empty() && nums[st.top()] >= nums[i]) st.pop();
            left[i] = st.empty() ? -1 : st.top();
            st.push(i);
        }
        while (!st.empty()) st.pop();
        
        for (int i = n - 1; i >= 0; i--) {
            while (!st.empty() && nums[st.top()] >= nums[i]) st.pop();
            right[i] = st.empty() ? n : st.top();
            st.push(i);
        }
        
        long long maxProduct = 0;
        for (int i = 0; i < n; i++) {
            long long sum = prefix[right[i]] - prefix[left[i] + 1];
            maxProduct = max(maxProduct, (long long)nums[i] * sum);
        }
        return maxProduct % MOD;
    }
};
```
