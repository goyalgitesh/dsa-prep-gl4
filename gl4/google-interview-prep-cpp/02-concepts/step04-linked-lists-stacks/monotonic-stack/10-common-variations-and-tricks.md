# Monotonic Stack - Common Variations & Tricks

## Trick 1: Sentinel Values

**Problem**: Code gets complex handling empty stack cases.
**Solution**: Push a sentinel value at the beginning or end.

```cpp
// Instead of checking st.empty() everywhere:
int largestRectangleArea(vector<int>& heights) {
    heights.push_back(0); // sentinel at end forces all elements to be popped
    int n = heights.size();
    stack<int> st;
    st.push(-1); // sentinel at start: acts as left boundary
    int maxArea = 0;
    
    for (int i = 0; i < n; i++) {
        while (st.top() != -1 && heights[st.top()] > heights[i]) {
            int h = heights[st.top()]; st.pop();
            int width = i - st.top() - 1; // no empty check needed!
            maxArea = max(maxArea, h * width);
        }
        st.push(i);
    }
    heights.pop_back(); // restore
    return maxArea;
}
```

## Trick 2: Using String/Vector as Stack

**Problem**: Need to build result incrementally.
**Solution**: Use `string` or `vector` as the stack (avoids copying at the end).

```cpp
// Remove K Digits - string as stack
string removeKdigits(string num, int k) {
    string result; // acts as stack with push_back/pop_back
    for (char c : num) {
        while (!result.empty() && result.back() > c && k > 0) {
            result.pop_back();
            k--;
        }
        result.push_back(c);
    }
    // ...
}
```

## Trick 3: Single Pass for Both Boundaries

**Problem**: Need both PSE and NSE, want to avoid two passes.
**Solution**: When an element is popped, you know both boundaries.

```cpp
int largestRectangleArea(vector<int>& heights) {
    int n = heights.size();
    stack<int> st;
    int maxArea = 0;
    
    for (int i = 0; i <= n; i++) {
        int curr = (i == n) ? 0 : heights[i];
        while (!st.empty() && heights[st.top()] > curr) {
            int mid = st.top(); st.pop();
            int leftBound = st.empty() ? -1 : st.top(); // PSE index
            int rightBound = i;                           // NSE index
            int area = heights[mid] * (rightBound - leftBound - 1);
            maxArea = max(maxArea, area);
        }
        st.push(i);
    }
    return maxArea;
}
```

## Trick 4: Accumulating Values in Stack

**Problem**: Need cumulative information (span, sum, count) as elements are consumed.

```cpp
// Stock Span: accumulate spans
int next(int price) {
    int span = 1;
    while (!st.empty() && st.top().first <= price) {
        span += st.top().second; // absorb consumed element's span
        st.pop();
    }
    st.push({price, span});
    return span;
}
```

## Trick 5: Right-to-Left Traversal

**Problem**: Need to determine something about elements to the right first.
**Solution**: Process array from right to left.

```cpp
// Number of Visible People (process R→L)
for (int i = n - 1; i >= 0; i--) {
    int count = 0;
    while (!st.empty() && heights[st.top()] < heights[i]) {
        count++; // can see this person
        st.pop(); // they're blocked now
    }
    if (!st.empty()) count++; // can see the taller person too
    result[i] = count;
    st.push(i);
}
```

## Trick 6: Monotonic Stack on Transformed Data

**Problem**: The monotonic property applies to derived values, not raw input.

```cpp
// Longest Well-Performing Interval: transform hours > 8 to +1, else -1
// Then find longest subarray with sum > 0
// = find maximum width ramp on prefix sums

// Odd Even Jumps: sort indices by value, then use stack on sorted order
```

## Trick 7: Lazy Propagation with Stack

**Problem**: Elements depend on cascading effects of other elements.

```cpp
// Steps to Make Array Non-decreasing (LC 2289)
// Each element tracks how many "rounds" its removal takes
for (int i = n - 1; i >= 0; i--) {
    int steps = 0;
    while (!st.empty() && nums[i] > nums[st.top()]) {
        steps = max(steps + 1, dp[st.top()]);
        st.pop();
    }
    dp[i] = steps;
    st.push(i);
}
```

## Trick 8: Multiple Stacks

**Problem**: Need to track different properties simultaneously.

```cpp
// Longest Subarray With Absolute Diff <= Limit
// Use TWO deques: one for max, one for min
deque<int> maxDq; // decreasing
deque<int> minDq; // increasing

// Both maintained simultaneously in the same loop
```

## Trick 9: Stack + HashMap for O(1) Lookup

**Problem**: Need to check if an element exists in the "active" set.

```cpp
// Remove Duplicate Letters: track which letters are currently in stack
vector<bool> inStack(26, false);
// Before pushing, check if already present
if (inStack[c]) continue;
// When popping, mark as not in stack
inStack[result.back() - 'a'] = false;
```

## Trick 10: Monotonic Stack for Nearest Valid Position

**Problem**: Jump to nearest position satisfying some condition.

```cpp
// Next Greater Element with frequency condition
// Store in stack only elements that satisfy the condition
// Stack acts as a filter + monotonic structure
```

---

## Common Pitfalls and Debugging

### Pitfall 1: Infinite Loop
```cpp
// WRONG: condition that never makes progress
while (!st.empty() && arr[st.top()] > arr[i]) {
    // forgot to pop!
}
// FIX: Always pop inside the while loop
```

### Pitfall 2: Accessing Popped Element
```cpp
// WRONG: accessing top after pop
st.pop();
int prev = st.top(); // This is the element BELOW, not the popped one!

// FIX: Save before popping
int popped = st.top();
st.pop();
int prev = st.empty() ? -1 : st.top();
```

### Pitfall 3: Wrong Width for Histogram
```cpp
// After popping element at index mid:
// Width is NOT (i - mid)
// Width IS (i - st.top() - 1) or (i) if stack is empty

// Because there might be elements between st.top() and mid that were 
// already popped (they were taller than mid), so mid's rectangle 
// extends past them.
```

### Pitfall 4: Modifying Input Array
```cpp
// BAD: heights.push_back(0) modifies input
// GOOD: check (i == n) ? 0 : heights[i]
```

### Pitfall 5: Integer Overflow in Contribution
```cpp
// When computing arr[i] * left[i] * right[i]:
// Use long long!
long long contribution = (long long)arr[i] * left[i] * right[i];
```

---

## Template Library (Copy-Paste Ready)

### Template A: All Four Boundaries in One File
```cpp
struct Boundaries {
    vector<int> prevSmaller, nextSmaller, prevGreater, nextGreater;
};

Boundaries computeAll(vector<int>& arr) {
    int n = arr.size();
    Boundaries b;
    b.prevSmaller.resize(n, -1);
    b.nextSmaller.resize(n, n);
    b.prevGreater.resize(n, -1);
    b.nextGreater.resize(n, n);
    
    stack<int> incSt, decSt;
    
    for (int i = 0; i < n; i++) {
        // Previous Smaller
        while (!incSt.empty() && arr[incSt.top()] >= arr[i]) incSt.pop();
        b.prevSmaller[i] = incSt.empty() ? -1 : incSt.top();
        incSt.push(i);
        
        // Previous Greater
        while (!decSt.empty() && arr[decSt.top()] <= arr[i]) decSt.pop();
        b.prevGreater[i] = decSt.empty() ? -1 : decSt.top();
        decSt.push(i);
    }
    
    while (!incSt.empty()) incSt.pop();
    while (!decSt.empty()) decSt.pop();
    
    for (int i = n - 1; i >= 0; i--) {
        // Next Smaller
        while (!incSt.empty() && arr[incSt.top()] >= arr[i]) incSt.pop();
        b.nextSmaller[i] = incSt.empty() ? n : incSt.top();
        incSt.push(i);
        
        // Next Greater
        while (!decSt.empty() && arr[decSt.top()] <= arr[i]) decSt.pop();
        b.nextGreater[i] = decSt.empty() ? n : decSt.top();
        decSt.push(i);
    }
    
    return b;
}
```

### Template B: Contribution Technique with Duplicate Handling
```cpp
long long sumOfSubarrayProperty(vector<int>& arr, bool asMinimum) {
    int n = arr.size();
    vector<int> left(n), right(n);
    stack<int> st;
    
    for (int i = 0; i < n; i++) {
        if (asMinimum) {
            while (!st.empty() && arr[st.top()] >= arr[i]) st.pop();
        } else {
            while (!st.empty() && arr[st.top()] <= arr[i]) st.pop();
        }
        left[i] = st.empty() ? (i + 1) : (i - st.top());
        st.push(i);
    }
    while (!st.empty()) st.pop();
    
    for (int i = n - 1; i >= 0; i--) {
        if (asMinimum) {
            while (!st.empty() && arr[st.top()] > arr[i]) st.pop();
        } else {
            while (!st.empty() && arr[st.top()] < arr[i]) st.pop();
        }
        right[i] = st.empty() ? (n - i) : (st.top() - i);
        st.push(i);
    }
    
    long long sum = 0;
    for (int i = 0; i < n; i++) {
        sum += (long long)arr[i] * left[i] * right[i];
    }
    return sum;
}
```

### Template C: Maximum Width Ramp
```cpp
int maxWidthRamp(vector<int>& nums) {
    int n = nums.size();
    stack<int> st;
    
    // Build decreasing stack (potential left boundaries)
    for (int i = 0; i < n; i++) {
        if (st.empty() || nums[st.top()] > nums[i]) st.push(i);
    }
    
    // Scan from right
    int ans = 0;
    for (int j = n - 1; j >= 0; j--) {
        while (!st.empty() && nums[st.top()] <= nums[j]) {
            ans = max(ans, j - st.top());
            st.pop();
        }
    }
    return ans;
}
```
