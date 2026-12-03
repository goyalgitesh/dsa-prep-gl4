# Monotonic Stack - Common Variations & Tricks

## Trick 1: Sentinel Values

**Problem**: Code gets complex handling empty stack cases.
**Solution**: Push a sentinel value at the beginning or end.

```java
// Instead of checking st.isEmpty() everywhere:
public int largestRectangleArea(int[] heights) {
    int n = heights.length + 1;
    int[] h = Arrays.copyOf(heights, n); // extra slot defaults to 0: sentinel at end forces all elements to be popped
    Deque<Integer> st = new ArrayDeque<>();
    st.push(-1); // sentinel at start: acts as left boundary
    int maxArea = 0;

    for (int i = 0; i < n; i++) {
        while (st.peek() != -1 && h[st.peek()] > h[i]) {
            int height = h[st.pop()];
            int width = i - st.peek() - 1; // no empty check needed!
            maxArea = Math.max(maxArea, height * width);
        }
        st.push(i);
    }
    return maxArea; // input array is untouched (we worked on a copy)
}
```

## Trick 2: Using String/Vector as Stack

**Problem**: Need to build result incrementally.
**Solution**: Use `StringBuilder` or `ArrayList` as the stack (avoids copying at the end).

```java
// Remove K Digits - StringBuilder as stack
public String removeKdigits(String num, int k) {
    StringBuilder result = new StringBuilder(); // acts as stack with append/deleteCharAt(length-1)
    for (char c : num.toCharArray()) {
        while (result.length() > 0 && result.charAt(result.length() - 1) > c && k > 0) {
            result.deleteCharAt(result.length() - 1);
            k--;
        }
        result.append(c);
    }
    // ...
}
```

## Trick 3: Single Pass for Both Boundaries

**Problem**: Need both PSE and NSE, want to avoid two passes.
**Solution**: When an element is popped, you know both boundaries.

```java
public int largestRectangleArea(int[] heights) {
    int n = heights.length;
    Deque<Integer> st = new ArrayDeque<>();
    int maxArea = 0;

    for (int i = 0; i <= n; i++) {
        int curr = (i == n) ? 0 : heights[i];
        while (!st.isEmpty() && heights[st.peek()] > curr) {
            int mid = st.pop();
            int leftBound = st.isEmpty() ? -1 : st.peek(); // PSE index
            int rightBound = i;                             // NSE index
            int area = heights[mid] * (rightBound - leftBound - 1);
            maxArea = Math.max(maxArea, area);
        }
        st.push(i);
    }
    return maxArea;
}
```

## Trick 4: Accumulating Values in Stack

**Problem**: Need cumulative information (span, sum, count) as elements are consumed.

```java
// Stock Span: accumulate spans (st is a Deque<int[]> of {price, span})
public int next(int price) {
    int span = 1;
    while (!st.isEmpty() && st.peek()[0] <= price) {
        span += st.peek()[1]; // absorb consumed element's span
        st.pop();
    }
    st.push(new int[]{price, span});
    return span;
}
```

## Trick 5: Right-to-Left Traversal

**Problem**: Need to determine something about elements to the right first.
**Solution**: Process array from right to left.

```java
// Number of Visible People (process R→L)
for (int i = n - 1; i >= 0; i--) {
    int count = 0;
    while (!st.isEmpty() && heights[st.peek()] < heights[i]) {
        count++; // can see this person
        st.pop(); // they're blocked now
    }
    if (!st.isEmpty()) count++; // can see the taller person too
    result[i] = count;
    st.push(i);
}
```

## Trick 6: Monotonic Stack on Transformed Data

**Problem**: The monotonic property applies to derived values, not raw input.

```java
// Longest Well-Performing Interval: transform hours > 8 to +1, else -1
// Then find longest subarray with sum > 0
// = find maximum width ramp on prefix sums

// Odd Even Jumps: sort indices by value, then use stack on sorted order
```

## Trick 7: Lazy Propagation with Stack

**Problem**: Elements depend on cascading effects of other elements.

```java
// Steps to Make Array Non-decreasing (LC 2289)
// Each element tracks how many "rounds" its removal takes
for (int i = n - 1; i >= 0; i--) {
    int steps = 0;
    while (!st.isEmpty() && nums[i] > nums[st.peek()]) {
        steps = Math.max(steps + 1, dp[st.peek()]);
        st.pop();
    }
    dp[i] = steps;
    st.push(i);
}
```

## Trick 8: Multiple Stacks

**Problem**: Need to track different properties simultaneously.

```java
// Longest Subarray With Absolute Diff <= Limit
// Use TWO deques: one for max, one for min
Deque<Integer> maxDq = new ArrayDeque<>(); // decreasing
Deque<Integer> minDq = new ArrayDeque<>(); // increasing

// Both maintained simultaneously in the same loop
```

## Trick 9: Stack + HashMap for O(1) Lookup

**Problem**: Need to check if an element exists in the "active" set.

```java
// Remove Duplicate Letters: track which letters are currently in stack
boolean[] inStack = new boolean[26];
// Before pushing, check if already present
if (inStack[c]) continue;
// When popping, mark as not in stack
inStack[result.charAt(result.length() - 1) - 'a'] = false;
```

## Trick 10: Monotonic Stack for Nearest Valid Position

**Problem**: Jump to nearest position satisfying some condition.

```java
// Next Greater Element with frequency condition
// Store in stack only elements that satisfy the condition
// Stack acts as a filter + monotonic structure
```

---

## Common Pitfalls and Debugging

### Pitfall 1: Infinite Loop
```java
// WRONG: condition that never makes progress
while (!st.isEmpty() && arr[st.peek()] > arr[i]) {
    // forgot to pop!
}
// FIX: Always pop inside the while loop
```

### Pitfall 2: Accessing Popped Element
```java
// WRONG: accessing top after pop
st.pop();
int prev = st.peek(); // This is the element BELOW, not the popped one! (peek() returns null on an empty ArrayDeque)

// FIX: Save before popping
int popped = st.peek();
st.pop();
int prev = st.isEmpty() ? -1 : st.peek();
```

### Pitfall 3: Wrong Width for Histogram
```java
// After popping element at index mid:
// Width is NOT (i - mid)
// Width IS (i - st.peek() - 1) or (i) if stack is empty

// Because there might be elements between st.peek() and mid that were
// already popped (they were taller than mid), so mid's rectangle
// extends past them.
```

### Pitfall 4: Modifying Input Array
```java
// BAD: copying heights with an appended 0 and then mutating/reusing it as the input (changes the caller's data if you reuse the array)
// GOOD: check (i == n) ? 0 : heights[i]
```

### Pitfall 5: Integer Overflow in Contribution
```java
// When computing arr[i] * left[i] * right[i]:
// Use long!
long contribution = (long) arr[i] * left[i] * right[i];
```

---

## Template Library (Copy-Paste Ready)

### Template A: All Four Boundaries in One File
```java
class Boundaries {
    int[] prevSmaller, nextSmaller, prevGreater, nextGreater;
}

public Boundaries computeAll(int[] arr) {
    int n = arr.length;
    Boundaries b = new Boundaries();
    b.prevSmaller = new int[n];
    b.nextSmaller = new int[n];
    b.prevGreater = new int[n];
    b.nextGreater = new int[n];
    Arrays.fill(b.prevSmaller, -1);
    Arrays.fill(b.nextSmaller, n);
    Arrays.fill(b.prevGreater, -1);
    Arrays.fill(b.nextGreater, n);

    Deque<Integer> incSt = new ArrayDeque<>(), decSt = new ArrayDeque<>();

    for (int i = 0; i < n; i++) {
        // Previous Smaller
        while (!incSt.isEmpty() && arr[incSt.peek()] >= arr[i]) incSt.pop();
        b.prevSmaller[i] = incSt.isEmpty() ? -1 : incSt.peek();
        incSt.push(i);

        // Previous Greater
        while (!decSt.isEmpty() && arr[decSt.peek()] <= arr[i]) decSt.pop();
        b.prevGreater[i] = decSt.isEmpty() ? -1 : decSt.peek();
        decSt.push(i);
    }

    incSt.clear();
    decSt.clear();

    for (int i = n - 1; i >= 0; i--) {
        // Next Smaller
        while (!incSt.isEmpty() && arr[incSt.peek()] >= arr[i]) incSt.pop();
        b.nextSmaller[i] = incSt.isEmpty() ? n : incSt.peek();
        incSt.push(i);

        // Next Greater
        while (!decSt.isEmpty() && arr[decSt.peek()] <= arr[i]) decSt.pop();
        b.nextGreater[i] = decSt.isEmpty() ? n : decSt.peek();
        decSt.push(i);
    }

    return b;
}
```

### Template B: Contribution Technique with Duplicate Handling
```java
public long sumOfSubarrayProperty(int[] arr, boolean asMinimum) {
    int n = arr.length;
    int[] left = new int[n], right = new int[n];
    Deque<Integer> st = new ArrayDeque<>();

    for (int i = 0; i < n; i++) {
        if (asMinimum) {
            while (!st.isEmpty() && arr[st.peek()] >= arr[i]) st.pop();
        } else {
            while (!st.isEmpty() && arr[st.peek()] <= arr[i]) st.pop();
        }
        left[i] = st.isEmpty() ? (i + 1) : (i - st.peek());
        st.push(i);
    }
    st.clear();

    for (int i = n - 1; i >= 0; i--) {
        if (asMinimum) {
            while (!st.isEmpty() && arr[st.peek()] > arr[i]) st.pop();
        } else {
            while (!st.isEmpty() && arr[st.peek()] < arr[i]) st.pop();
        }
        right[i] = st.isEmpty() ? (n - i) : (st.peek() - i);
        st.push(i);
    }

    long sum = 0;
    for (int i = 0; i < n; i++) {
        sum += (long) arr[i] * left[i] * right[i];
    }
    return sum;
}
```

### Template C: Maximum Width Ramp
```java
public int maxWidthRamp(int[] nums) {
    int n = nums.length;
    Deque<Integer> st = new ArrayDeque<>();

    // Build decreasing stack (potential left boundaries)
    for (int i = 0; i < n; i++) {
        if (st.isEmpty() || nums[st.peek()] > nums[i]) st.push(i);
    }

    // Scan from right
    int ans = 0;
    for (int j = n - 1; j >= 0; j--) {
        while (!st.isEmpty() && nums[st.peek()] <= nums[j]) {
            ans = Math.max(ans, j - st.peek());
            st.pop();
        }
    }
    return ans;
}
```
