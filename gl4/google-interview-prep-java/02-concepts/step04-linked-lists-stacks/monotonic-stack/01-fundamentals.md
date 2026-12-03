# Monotonic Stack - Fundamentals

## What is a Monotonic Stack?

A monotonic stack is a stack that maintains its elements in either strictly increasing or strictly decreasing order from bottom to top. When a new element violates the monotonic property, elements are popped until the property is restored.

## Two Types

### Monotonic Increasing Stack (bottom to top: small → large)
- Elements increase from bottom to top
- When pushing element `x`, pop all elements **>= x** (or **> x** for non-strict)
- **Use case**: Finding the **Previous Smaller Element (PSE)** and **Next Smaller Element (NSE)**

### Monotonic Decreasing Stack (bottom to top: large → small)
- Elements decrease from bottom to top
- When pushing element `x`, pop all elements **<= x** (or **< x** for non-strict)
- **Use case**: Finding the **Previous Greater Element (PGE)** and **Next Greater Element (NGE)**

## Core Insight

The key insight is: **when an element is popped from the stack, the element causing the pop is its "next" answer, and the element below it in the stack is its "previous" answer.**

```
For element being popped:
- The incoming element = Next Greater/Smaller Element
- The element below in stack = Previous Greater/Smaller Element
```

## When to Use Monotonic Stack - Identification Checklist

1. **"Next greater/smaller element"** - Direct monotonic stack pattern
2. **"Previous greater/smaller element"** - Direct monotonic stack pattern
3. **Array + finding boundaries** - Elements bounded by first smaller/larger on both sides
4. **"Maximum rectangle" type problems** - Need left/right boundaries
5. **"Remove k digits" / optimization** - Greedy removal maintaining order
6. **Stock span / temperature problems** - Days until something changes
7. **Subarray min/max sum problems** - Each element's contribution as min/max
8. **Trapping water** - Bounded by nearest taller on both sides
9. **Sliding window maximum** - Monotonic deque (extension of stack)

## Decision Framework: Increasing vs Decreasing

```
Ask yourself: "What relationship am I looking for?"

Finding SMALLER elements → Use INCREASING stack (keeps small elements, pops larger)
Finding LARGER elements  → Use DECREASING stack (keeps large elements, pops smaller)

Memory trick: The stack keeps the TYPE of element you're LOOKING FOR.
- Looking for smaller? Keep smaller elements → Increasing stack
- Looking for larger? Keep larger elements → Decreasing stack
```

## Time & Space Complexity

- **Time**: O(n) - Each element is pushed and popped at most once
- **Space**: O(n) - Stack can hold at most n elements

## Template: Next Greater Element (Decreasing Stack)

```java
public int[] nextGreater(int[] nums) {
    int n = nums.length;
    int[] result = new int[n];
    Arrays.fill(result, -1);
    Deque<Integer> st = new ArrayDeque<>(); // stores indices

    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && nums[st.peek()] < nums[i]) {
            result[st.peek()] = nums[i]; // or i for index
            st.pop();
        }
        st.push(i);
    }
    return result;
}
```

## Template: Previous Smaller Element (Increasing Stack)

```java
public int[] prevSmaller(int[] nums) {
    int n = nums.length;
    int[] result = new int[n];
    Arrays.fill(result, -1);
    Deque<Integer> st = new ArrayDeque<>(); // stores indices

    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && nums[st.peek()] >= nums[i]) {
            st.pop();
        }
        result[i] = st.isEmpty() ? -1 : nums[st.peek()]; // or st.peek() for index
        st.push(i);
    }
    return result;
}
```

## All Four Patterns Summary

| Pattern | Stack Type | Traverse Direction | Pop Condition |
|---------|-----------|-------------------|---------------|
| Next Greater Element | Decreasing | Left to Right | `stack.top() < current` |
| Next Smaller Element | Increasing | Left to Right | `stack.top() > current` |
| Previous Greater Element | Decreasing | Left to Right | `stack.top() <= current` |
| Previous Smaller Element | Increasing | Left to Right | `stack.top() >= current` |

**Note on duplicates**: Use `>=` or `<=` for strict (first occurrence), `>` or `<` for non-strict (handles duplicates by keeping equal elements).
