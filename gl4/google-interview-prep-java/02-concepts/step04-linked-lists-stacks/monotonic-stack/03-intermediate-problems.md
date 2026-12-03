# Monotonic Stack - Intermediate Problems

## Problem 1: Largest Rectangle in Histogram (LC 84)

**Problem**: Find the largest rectangular area in a histogram.

**Pattern**: For each bar, find how far it can extend left and right (bounded by first shorter bar on each side). This is PSE + NSE.

**Approach**: Use increasing stack. When popping, the popped bar's rectangle is bounded by current index (right) and new stack top (left).

```java
class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        Deque<Integer> st = new ArrayDeque<>();
        int maxArea = 0;

        for (int i = 0; i <= n; i++) {
            int currHeight = (i == n) ? 0 : heights[i];

            while (!st.isEmpty() && heights[st.peek()] > currHeight) {
                int h = heights[st.pop()];
                int width = st.isEmpty() ? i : (i - st.peek() - 1);
                maxArea = Math.max(maxArea, h * width);
            }
            st.push(i);
        }
        return maxArea;
    }
}
```

**Why increasing stack?** We want to find boundaries where bars become shorter. An increasing stack pops when a shorter bar arrives — that shorter bar is the right boundary, and the element below in stack is the left boundary.

**Width calculation**:
- If stack is empty after pop: width = i (extends to the beginning)
- Otherwise: width = i - st.top() - 1 (between left boundary and right boundary)

---

## Problem 2: Maximal Rectangle (LC 85)

**Problem**: Find the largest rectangle containing only 1's in a binary matrix.

**Pattern**: Build histogram row by row, apply LC 84 on each row.

```java
class Solution {
    public int maximalRectangle(char[][] matrix) {
        if (matrix.length == 0) return 0;
        int m = matrix.length, n = matrix[0].length;
        int[] heights = new int[n];
        int maxArea = 0;

        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                heights[j] = (matrix[i][j] == '1') ? heights[j] + 1 : 0;
            }
            maxArea = Math.max(maxArea, largestRectangleArea(heights));
        }
        return maxArea;
    }

    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        Deque<Integer> st = new ArrayDeque<>();
        int maxArea = 0;

        for (int i = 0; i <= n; i++) {
            int h = (i == n) ? 0 : heights[i];
            while (!st.isEmpty() && heights[st.peek()] > h) {
                int height = heights[st.pop()];
                int width = st.isEmpty() ? i : (i - st.peek() - 1);
                maxArea = Math.max(maxArea, height * width);
            }
            st.push(i);
        }
        return maxArea;
    }
}
```

---

## Problem 3: Trapping Rain Water (LC 42)

**Problem**: Given elevation map, compute how much water it can trap.

**Pattern**: Each bar traps water bounded by previous taller bar (decreasing stack approach).

**Stack Approach** (layer-by-layer, horizontal):
```java
class Solution {
    public int trap(int[] height) {
        Deque<Integer> st = new ArrayDeque<>();
        int water = 0;

        for (int i = 0; i < height.length; i++) {
            while (!st.isEmpty() && height[st.peek()] < height[i]) {
                int bottom = height[st.pop()];
                if (st.isEmpty()) break;

                int width = i - st.peek() - 1;
                int h = Math.min(height[i], height[st.peek()]) - bottom;
                water += width * h;
            }
            st.push(i);
        }
        return water;
    }
}
```

**Why decreasing stack?** We want to find where water can be trapped — between two taller bars with a valley. A decreasing stack detects when a taller bar arrives (right wall), the popped element is the bottom, and the new stack top is the left wall.

**Two-pointer approach** (for comparison):
```java
class Solution {
    public int trap(int[] height) {
        int left = 0, right = height.length - 1;
        int leftMax = 0, rightMax = 0, water = 0;

        while (left < right) {
            if (height[left] < height[right]) {
                leftMax = Math.max(leftMax, height[left]);
                water += leftMax - height[left];
                left++;
            } else {
                rightMax = Math.max(rightMax, height[right]);
                water += rightMax - height[right];
                right--;
            }
        }
        return water;
    }
}
```

---

## Problem 4: Remove K Digits (LC 402)

**Problem**: Remove k digits from number to make it smallest possible.

**Pattern**: Monotonic Increasing Stack (greedy: remove larger digits that precede smaller ones)

```java
class Solution {
    public String removeKdigits(String num, int k) {
        StringBuilder result = new StringBuilder();

        for (char c : num.toCharArray()) {
            while (result.length() > 0 && result.charAt(result.length() - 1) > c && k > 0) {
                result.deleteCharAt(result.length() - 1);
                k--;
            }
            result.append(c);
        }

        // Remove remaining from the end
        while (k > 0) {
            result.deleteCharAt(result.length() - 1);
            k--;
        }

        // Remove leading zeros
        int start = 0;
        while (start < result.length() && result.charAt(start) == '0') start++;

        String res = result.substring(start);
        return res.isEmpty() ? "0" : res;
    }
}
```

---

## Problem 5: 132 Pattern (LC 456)

**Problem**: Find if there exists i < j < k such that nums[i] < nums[k] < nums[j].

**Pattern**: Traverse right-to-left with decreasing stack. Track the "third" element (nums[k]) as the last popped element.

```java
class Solution {
    public boolean find132pattern(int[] nums) {
        int n = nums.length;
        Deque<Integer> st = new ArrayDeque<>(); // decreasing stack
        int third = Integer.MIN_VALUE; // candidate for nums[k] (the "2" in 132)

        for (int i = n - 1; i >= 0; i--) {
            if (nums[i] < third) return true; // found nums[i] < third < top

            while (!st.isEmpty() && st.peek() < nums[i]) {
                third = st.pop(); // largest value smaller than some element to its left
            }
            st.push(nums[i]);
        }
        return false;
    }
}
```

**Key Insight**: Traversing right-to-left, we maintain a decreasing stack. When we pop elements (they're smaller than current), the last popped becomes our "third" candidate. If any future element (to the left) is smaller than "third", we found the pattern.

---

## Problem 6: Sum of Subarray Minimums (LC 907)

**Problem**: Find the sum of min(subarray) for all subarrays.

**Pattern**: For each element, count how many subarrays have it as the minimum. Use PSE and NSE to determine the range.

```java
class Solution {
    public int sumSubarrayMins(int[] arr) {
        int n = arr.length;
        final int MOD = 1_000_000_007;

        int[] left = new int[n], right = new int[n];
        Deque<Integer> st = new ArrayDeque<>();

        // PSE: distance to previous smaller element (strictly smaller)
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && arr[st.peek()] >= arr[i]) st.pop();
            left[i] = st.isEmpty() ? (i + 1) : (i - st.peek());
            st.push(i);
        }

        st.clear();

        // NSE: distance to next smaller element (strictly smaller for one side to handle duplicates)
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && arr[st.peek()] > arr[i]) st.pop();
            right[i] = st.isEmpty() ? (n - i) : (st.peek() - i);
            st.push(i);
        }

        long result = 0;
        for (int i = 0; i < n; i++) {
            result = (result + (long) arr[i] * left[i] % MOD * right[i]) % MOD;
        }
        return (int) result;
    }
}
```

**Critical: Handling Duplicates**
- Use `>=` for left boundary and `>` for right boundary (or vice versa)
- This ensures each subarray is counted exactly once
- If both sides use `>=`, duplicate elements cause double-counting

---

## Problem 7: Sum of Subarray Ranges (LC 2104)

**Problem**: Sum of (max - min) for all subarrays = Sum of all subarray maximums - Sum of all subarray minimums.

```java
class Solution {
    public long subArrayRanges(int[] nums) {
        int n = nums.length;
        long sumMax = 0, sumMin = 0;

        // Sum of subarray minimums
        {
            Deque<Integer> st = new ArrayDeque<>();
            int[] left = new int[n], right = new int[n];
            for (int i = 0; i < n; i++) {
                while (!st.isEmpty() && nums[st.peek()] >= nums[i]) st.pop();
                left[i] = st.isEmpty() ? (i + 1) : (i - st.peek());
                st.push(i);
            }
            st.clear();
            for (int i = n - 1; i >= 0; i--) {
                while (!st.isEmpty() && nums[st.peek()] > nums[i]) st.pop();
                right[i] = st.isEmpty() ? (n - i) : (st.peek() - i);
                st.push(i);
            }
            for (int i = 0; i < n; i++)
                sumMin += (long) nums[i] * left[i] * right[i];
        }

        // Sum of subarray maximums
        {
            Deque<Integer> st = new ArrayDeque<>();
            int[] left = new int[n], right = new int[n];
            for (int i = 0; i < n; i++) {
                while (!st.isEmpty() && nums[st.peek()] <= nums[i]) st.pop();
                left[i] = st.isEmpty() ? (i + 1) : (i - st.peek());
                st.push(i);
            }
            st.clear();
            for (int i = n - 1; i >= 0; i--) {
                while (!st.isEmpty() && nums[st.peek()] < nums[i]) st.pop();
                right[i] = st.isEmpty() ? (n - i) : (st.peek() - i);
                st.push(i);
            }
            for (int i = 0; i < n; i++)
                sumMax += (long) nums[i] * left[i] * right[i];
        }

        return sumMax - sumMin;
    }
}
```

---

## Problem 8: Asteroid Collision (LC 735)

**Problem**: Asteroids moving in a line; positive = right, negative = left. Find state after all collisions.

**Pattern**: Stack simulation with collision logic.

```java
class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        List<Integer> st = new ArrayList<>();  // list used as a stack (supports indexed access for the result)

        for (int a : asteroids) {
            boolean destroyed = false;

            while (!st.isEmpty() && a < 0 && st.get(st.size() - 1) > 0) {
                int top = st.get(st.size() - 1);
                if (top < -a) {
                    st.remove(st.size() - 1);
                } else if (top == -a) {
                    st.remove(st.size() - 1);
                    destroyed = true;
                    break;
                } else {
                    destroyed = true;
                    break;
                }
            }

            if (!destroyed) st.add(a);
        }
        return st.stream().mapToInt(Integer::intValue).toArray();
    }
}
```

---

## Problem 9: Validate Stack Sequences (LC 946)

**Problem**: Given pushed and popped sequences, determine if this is a valid sequence of stack operations.

```java
class Solution {
    public boolean validateStackSequences(int[] pushed, int[] popped) {
        Deque<Integer> st = new ArrayDeque<>();
        int j = 0;

        for (int x : pushed) {
            st.push(x);
            while (!st.isEmpty() && st.peek() == popped[j]) {
                st.pop();
                j++;
            }
        }
        return st.isEmpty();
    }
}
```
