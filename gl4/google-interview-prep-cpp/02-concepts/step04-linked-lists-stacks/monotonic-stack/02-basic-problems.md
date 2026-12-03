# Monotonic Stack - Basic Problems

## Problem 1: Next Greater Element I (LC 496)

**Problem**: Given two arrays nums1 and nums2 where nums1 is a subset of nums2, find the next greater element for each element in nums1 within nums2.

**Pattern**: Next Greater Element → Decreasing Stack

```cpp
class Solution {
public:
    vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
        unordered_map<int, int> nge;
        stack<int> st;
        
        for (int num : nums2) {
            while (!st.empty() && st.top() < num) {
                nge[st.top()] = num;
                st.pop();
            }
            st.push(num);
        }
        
        vector<int> result;
        for (int num : nums1) {
            result.push_back(nge.count(num) ? nge[num] : -1);
        }
        return result;
    }
};
```

---

## Problem 2: Next Greater Element II (LC 503) - Circular Array

**Problem**: Given a circular array, find the next greater element for each element.

**Pattern**: Circular array → traverse twice (2*n), use modulo for index

```cpp
class Solution {
public:
    vector<int> nextGreaterElements(vector<int>& nums) {
        int n = nums.size();
        vector<int> result(n, -1);
        stack<int> st; // stores indices
        
        // Traverse twice to handle circular nature
        for (int i = 0; i < 2 * n; i++) {
            int curr = nums[i % n];
            while (!st.empty() && nums[st.top()] < curr) {
                result[st.top()] = curr;
                st.pop();
            }
            if (i < n) st.push(i); // only push in first pass
        }
        return result;
    }
};
```

**Key Insight**: For circular arrays, iterate 2n times but only push indices from the first n elements.

---

## Problem 3: Daily Temperatures (LC 739)

**Problem**: Given temperatures array, find how many days you have to wait for a warmer temperature.

**Pattern**: Next Greater Element (by index distance) → Decreasing Stack

```cpp
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> result(n, 0);
        stack<int> st;
        
        for (int i = 0; i < n; i++) {
            while (!st.empty() && temperatures[st.top()] < temperatures[i]) {
                int idx = st.top();
                st.pop();
                result[idx] = i - idx;
            }
            st.push(i);
        }
        return result;
    }
};
```

---

## Problem 4: Online Stock Span (LC 901)

**Problem**: Find the span of stock prices - consecutive days (including today) where price was <= today's price.

**Pattern**: Previous Greater Element (count distance) → Decreasing Stack

```cpp
class StockSpanner {
    stack<pair<int, int>> st; // {price, span}
public:
    StockSpanner() {}
    
    int next(int price) {
        int span = 1;
        while (!st.empty() && st.top().first <= price) {
            span += st.top().second;
            st.pop();
        }
        st.push({price, span});
        return span;
    }
};
```

**Key Insight**: Instead of storing indices, accumulate spans as elements are popped.

---

## Problem 5: Remove Duplicates (LC 316 / LC 1081)

**Problem**: Remove duplicate letters so that every letter appears once and the result is the smallest in lexicographical order.

**Pattern**: Monotonic Increasing Stack + greedy (maintain smallest order)

```cpp
class Solution {
public:
    string removeDuplicateLetters(string s) {
        vector<int> lastIdx(26, 0);
        vector<bool> inStack(26, false);
        
        for (int i = 0; i < s.size(); i++)
            lastIdx[s[i] - 'a'] = i;
        
        string result;
        for (int i = 0; i < s.size(); i++) {
            int c = s[i] - 'a';
            if (inStack[c]) continue;
            
            // Monotonic increasing: pop larger chars if they appear later
            while (!result.empty() && result.back() > s[i] 
                   && lastIdx[result.back() - 'a'] > i) {
                inStack[result.back() - 'a'] = false;
                result.pop_back();
            }
            result.push_back(s[i]);
            inStack[c] = true;
        }
        return result;
    }
};
```

---

## Problem 6: Final Prices With a Special Discount (LC 1475)

**Problem**: For each item, find the first item with price <= current price to the right (next smaller or equal).

**Pattern**: Next Smaller or Equal Element → Increasing Stack

```cpp
class Solution {
public:
    vector<int> finalPrices(vector<int>& prices) {
        int n = prices.size();
        vector<int> result = prices;
        stack<int> st;
        
        for (int i = 0; i < n; i++) {
            while (!st.empty() && prices[st.top()] >= prices[i]) {
                result[st.top()] -= prices[i];
                st.pop();
            }
            st.push(i);
        }
        return result;
    }
};
```

---

## Problem 7: Smallest Subsequence of Distinct Characters (LC 1081)

Same as LC 316 (Remove Duplicate Letters). Identical solution.

---

## Problem 8: Buildings With an Ocean View (LC 1762)

**Problem**: Find buildings that have an ocean view (no taller building to the right).

**Pattern**: Monotonic Decreasing Stack (from right) or traverse right-to-left

```cpp
class Solution {
public:
    vector<int> findBuildings(vector<int>& heights) {
        vector<int> result;
        int maxSoFar = 0;
        
        for (int i = heights.size() - 1; i >= 0; i--) {
            if (heights[i] > maxSoFar) {
                result.push_back(i);
                maxSoFar = heights[i];
            }
        }
        reverse(result.begin(), result.end());
        return result;
    }
};
```

**Stack-based approach**:
```cpp
class Solution {
public:
    vector<int> findBuildings(vector<int>& heights) {
        stack<int> st; // decreasing stack
        
        for (int i = 0; i < heights.size(); i++) {
            while (!st.empty() && heights[st.top()] <= heights[i]) {
                st.pop();
            }
            st.push(i);
        }
        
        vector<int> result;
        while (!st.empty()) {
            result.push_back(st.top());
            st.pop();
        }
        reverse(result.begin(), result.end());
        return result;
    }
};
```
