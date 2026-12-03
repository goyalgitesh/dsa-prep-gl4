# Monotonic Stack - Intermediate Problems

## Problem 1: Largest Rectangle in Histogram (LC 84)

**Problem**: Find the largest rectangular area in a histogram.

**Pattern**: For each bar, find how far it can extend left and right (bounded by first shorter bar on each side). This is PSE + NSE.

**Approach**: Use increasing stack. When popping, the popped bar's rectangle is bounded by current index (right) and new stack top (left).

```cpp
class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size();
        stack<int> st;
        int maxArea = 0;
        
        for (int i = 0; i <= n; i++) {
            int currHeight = (i == n) ? 0 : heights[i];
            
            while (!st.empty() && heights[st.top()] > currHeight) {
                int h = heights[st.top()];
                st.pop();
                int width = st.empty() ? i : (i - st.top() - 1);
                maxArea = max(maxArea, h * width);
            }
            st.push(i);
        }
        return maxArea;
    }
};
```

**Why increasing stack?** We want to find boundaries where bars become shorter. An increasing stack pops when a shorter bar arrives — that shorter bar is the right boundary, and the element below in stack is the left boundary.

**Width calculation**:
- If stack is empty after pop: width = i (extends to the beginning)
- Otherwise: width = i - st.top() - 1 (between left boundary and right boundary)

---

## Problem 2: Maximal Rectangle (LC 85)

**Problem**: Find the largest rectangle containing only 1's in a binary matrix.

**Pattern**: Build histogram row by row, apply LC 84 on each row.

```cpp
class Solution {
public:
    int maximalRectangle(vector<vector<char>>& matrix) {
        if (matrix.empty()) return 0;
        int m = matrix.size(), n = matrix[0].size();
        vector<int> heights(n, 0);
        int maxArea = 0;
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                heights[j] = (matrix[i][j] == '1') ? heights[j] + 1 : 0;
            }
            maxArea = max(maxArea, largestRectangleArea(heights));
        }
        return maxArea;
    }
    
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size();
        stack<int> st;
        int maxArea = 0;
        
        for (int i = 0; i <= n; i++) {
            int h = (i == n) ? 0 : heights[i];
            while (!st.empty() && heights[st.top()] > h) {
                int height = heights[st.top()]; st.pop();
                int width = st.empty() ? i : (i - st.top() - 1);
                maxArea = max(maxArea, height * width);
            }
            st.push(i);
        }
        return maxArea;
    }
};
```

---

## Problem 3: Trapping Rain Water (LC 42)

**Problem**: Given elevation map, compute how much water it can trap.

**Pattern**: Each bar traps water bounded by previous taller bar (decreasing stack approach).

**Stack Approach** (layer-by-layer, horizontal):
```cpp
class Solution {
public:
    int trap(vector<int>& height) {
        stack<int> st;
        int water = 0;
        
        for (int i = 0; i < height.size(); i++) {
            while (!st.empty() && height[st.top()] < height[i]) {
                int bottom = height[st.top()];
                st.pop();
                if (st.empty()) break;
                
                int width = i - st.top() - 1;
                int h = min(height[i], height[st.top()]) - bottom;
                water += width * h;
            }
            st.push(i);
        }
        return water;
    }
};
```

**Why decreasing stack?** We want to find where water can be trapped — between two taller bars with a valley. A decreasing stack detects when a taller bar arrives (right wall), the popped element is the bottom, and the new stack top is the left wall.

**Two-pointer approach** (for comparison):
```cpp
class Solution {
public:
    int trap(vector<int>& height) {
        int left = 0, right = height.size() - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        
        while (left < right) {
            if (height[left] < height[right]) {
                leftMax = max(leftMax, height[left]);
                water += leftMax - height[left];
                left++;
            } else {
                rightMax = max(rightMax, height[right]);
                water += rightMax - height[right];
                right--;
            }
        }
        return water;
    }
};
```

---

## Problem 4: Remove K Digits (LC 402)

**Problem**: Remove k digits from number to make it smallest possible.

**Pattern**: Monotonic Increasing Stack (greedy: remove larger digits that precede smaller ones)

```cpp
class Solution {
public:
    string removeKdigits(string num, int k) {
        string result;
        
        for (char c : num) {
            while (!result.empty() && result.back() > c && k > 0) {
                result.pop_back();
                k--;
            }
            result.push_back(c);
        }
        
        // Remove remaining from the end
        while (k > 0) {
            result.pop_back();
            k--;
        }
        
        // Remove leading zeros
        int start = 0;
        while (start < result.size() && result[start] == '0') start++;
        
        result = result.substr(start);
        return result.empty() ? "0" : result;
    }
};
```

---

## Problem 5: 132 Pattern (LC 456)

**Problem**: Find if there exists i < j < k such that nums[i] < nums[k] < nums[j].

**Pattern**: Traverse right-to-left with decreasing stack. Track the "third" element (nums[k]) as the last popped element.

```cpp
class Solution {
public:
    bool find132pattern(vector<int>& nums) {
        int n = nums.size();
        stack<int> st; // decreasing stack
        int third = INT_MIN; // candidate for nums[k] (the "2" in 132)
        
        for (int i = n - 1; i >= 0; i--) {
            if (nums[i] < third) return true; // found nums[i] < third < top
            
            while (!st.empty() && st.top() < nums[i]) {
                third = st.top(); // largest value smaller than some element to its left
                st.pop();
            }
            st.push(nums[i]);
        }
        return false;
    }
};
```

**Key Insight**: Traversing right-to-left, we maintain a decreasing stack. When we pop elements (they're smaller than current), the last popped becomes our "third" candidate. If any future element (to the left) is smaller than "third", we found the pattern.

---

## Problem 6: Sum of Subarray Minimums (LC 907)

**Problem**: Find the sum of min(subarray) for all subarrays.

**Pattern**: For each element, count how many subarrays have it as the minimum. Use PSE and NSE to determine the range.

```cpp
class Solution {
public:
    int sumSubarrayMins(vector<int>& arr) {
        int n = arr.size();
        const int MOD = 1e9 + 7;
        
        vector<int> left(n), right(n);
        stack<int> st;
        
        // PSE: distance to previous smaller element (strictly smaller)
        for (int i = 0; i < n; i++) {
            while (!st.empty() && arr[st.top()] >= arr[i]) st.pop();
            left[i] = st.empty() ? (i + 1) : (i - st.top());
            st.push(i);
        }
        
        while (!st.empty()) st.pop();
        
        // NSE: distance to next smaller element (strictly smaller for one side to handle duplicates)
        for (int i = n - 1; i >= 0; i--) {
            while (!st.empty() && arr[st.top()] > arr[i]) st.pop();
            right[i] = st.empty() ? (n - i) : (st.top() - i);
            st.push(i);
        }
        
        long long result = 0;
        for (int i = 0; i < n; i++) {
            result = (result + (long long)arr[i] * left[i] % MOD * right[i]) % MOD;
        }
        return result;
    }
};
```

**Critical: Handling Duplicates**
- Use `>=` for left boundary and `>` for right boundary (or vice versa)
- This ensures each subarray is counted exactly once
- If both sides use `>=`, duplicate elements cause double-counting

---

## Problem 7: Sum of Subarray Ranges (LC 2104)

**Problem**: Sum of (max - min) for all subarrays = Sum of all subarray maximums - Sum of all subarray minimums.

```cpp
class Solution {
public:
    long long subArrayRanges(vector<int>& nums) {
        int n = nums.size();
        long long sumMax = 0, sumMin = 0;
        
        // Sum of subarray minimums
        {
            stack<int> st;
            vector<int> left(n), right(n);
            for (int i = 0; i < n; i++) {
                while (!st.empty() && nums[st.top()] >= nums[i]) st.pop();
                left[i] = st.empty() ? (i + 1) : (i - st.top());
                st.push(i);
            }
            while (!st.empty()) st.pop();
            for (int i = n - 1; i >= 0; i--) {
                while (!st.empty() && nums[st.top()] > nums[i]) st.pop();
                right[i] = st.empty() ? (n - i) : (st.top() - i);
                st.push(i);
            }
            for (int i = 0; i < n; i++)
                sumMin += (long long)nums[i] * left[i] * right[i];
        }
        
        // Sum of subarray maximums
        {
            stack<int> st;
            vector<int> left(n), right(n);
            for (int i = 0; i < n; i++) {
                while (!st.empty() && nums[st.top()] <= nums[i]) st.pop();
                left[i] = st.empty() ? (i + 1) : (i - st.top());
                st.push(i);
            }
            while (!st.empty()) st.pop();
            for (int i = n - 1; i >= 0; i--) {
                while (!st.empty() && nums[st.top()] < nums[i]) st.pop();
                right[i] = st.empty() ? (n - i) : (st.top() - i);
                st.push(i);
            }
            for (int i = 0; i < n; i++)
                sumMax += (long long)nums[i] * left[i] * right[i];
        }
        
        return sumMax - sumMin;
    }
};
```

---

## Problem 8: Asteroid Collision (LC 735)

**Problem**: Asteroids moving in a line; positive = right, negative = left. Find state after all collisions.

**Pattern**: Stack simulation with collision logic.

```cpp
class Solution {
public:
    vector<int> asteroidCollision(vector<int>& asteroids) {
        vector<int> st;
        
        for (int a : asteroids) {
            bool destroyed = false;
            
            while (!st.empty() && a < 0 && st.back() > 0) {
                if (st.back() < -a) {
                    st.pop_back();
                } else if (st.back() == -a) {
                    st.pop_back();
                    destroyed = true;
                    break;
                } else {
                    destroyed = true;
                    break;
                }
            }
            
            if (!destroyed) st.push_back(a);
        }
        return st;
    }
};
```

---

## Problem 9: Validate Stack Sequences (LC 946)

**Problem**: Given pushed and popped sequences, determine if this is a valid sequence of stack operations.

```cpp
class Solution {
public:
    bool validateStackSequences(vector<int>& pushed, vector<int>& popped) {
        stack<int> st;
        int j = 0;
        
        for (int x : pushed) {
            st.push(x);
            while (!st.empty() && st.top() == popped[j]) {
                st.pop();
                j++;
            }
        }
        return st.empty();
    }
};
```
