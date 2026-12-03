# Monotonic Stack - Basic Problems

## Problem 1: Next Greater Element I (LC 496)

**Problem**: Given two arrays nums1 and nums2 where nums1 is a subset of nums2, find the next greater element for each element in nums1 within nums2.

**Pattern**: Next Greater Element → Decreasing Stack

```java
class Solution {
    public int[] nextGreaterElement(int[] nums1, int[] nums2) {
        Map<Integer, Integer> nge = new HashMap<>();
        Deque<Integer> st = new ArrayDeque<>();

        for (int num : nums2) {
            while (!st.isEmpty() && st.peek() < num) {
                nge.put(st.pop(), num);
            }
            st.push(num);
        }

        int[] result = new int[nums1.length];
        for (int i = 0; i < nums1.length; i++) {
            result[i] = nge.getOrDefault(nums1[i], -1);
        }
        return result;
    }
}
```

---

## Problem 2: Next Greater Element II (LC 503) - Circular Array

**Problem**: Given a circular array, find the next greater element for each element.

**Pattern**: Circular array → traverse twice (2*n), use modulo for index

```java
class Solution {
    public int[] nextGreaterElements(int[] nums) {
        int n = nums.length;
        int[] result = new int[n];
        Arrays.fill(result, -1);
        Deque<Integer> st = new ArrayDeque<>(); // stores indices

        // Traverse twice to handle circular nature
        for (int i = 0; i < 2 * n; i++) {
            int curr = nums[i % n];
            while (!st.isEmpty() && nums[st.peek()] < curr) {
                result[st.pop()] = curr;
            }
            if (i < n) st.push(i); // only push in first pass
        }
        return result;
    }
}
```

**Key Insight**: For circular arrays, iterate 2n times but only push indices from the first n elements.

---

## Problem 3: Daily Temperatures (LC 739)

**Problem**: Given temperatures array, find how many days you have to wait for a warmer temperature.

**Pattern**: Next Greater Element (by index distance) → Decreasing Stack

```java
class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int n = temperatures.length;
        int[] result = new int[n];
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && temperatures[st.peek()] < temperatures[i]) {
                int idx = st.pop();
                result[idx] = i - idx;
            }
            st.push(i);
        }
        return result;
    }
}
```

---

## Problem 4: Online Stock Span (LC 901)

**Problem**: Find the span of stock prices - consecutive days (including today) where price was <= today's price.

**Pattern**: Previous Greater Element (count distance) → Decreasing Stack

```java
class StockSpanner {
    private Deque<int[]> st = new ArrayDeque<>(); // {price, span}

    public StockSpanner() {}

    public int next(int price) {
        int span = 1;
        while (!st.isEmpty() && st.peek()[0] <= price) {
            span += st.pop()[1];
        }
        st.push(new int[]{price, span});
        return span;
    }
}
```

**Key Insight**: Instead of storing indices, accumulate spans as elements are popped.

---

## Problem 5: Remove Duplicates (LC 316 / LC 1081)

**Problem**: Remove duplicate letters so that every letter appears once and the result is the smallest in lexicographical order.

**Pattern**: Monotonic Increasing Stack + greedy (maintain smallest order)

```java
class Solution {
    public String removeDuplicateLetters(String s) {
        int[] lastIdx = new int[26];
        boolean[] inStack = new boolean[26];

        for (int i = 0; i < s.length(); i++)
            lastIdx[s.charAt(i) - 'a'] = i;

        StringBuilder result = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            int c = s.charAt(i) - 'a';
            if (inStack[c]) continue;

            // Monotonic increasing: pop larger chars if they appear later
            while (result.length() > 0 && result.charAt(result.length() - 1) > s.charAt(i)
                   && lastIdx[result.charAt(result.length() - 1) - 'a'] > i) {
                inStack[result.charAt(result.length() - 1) - 'a'] = false;
                result.deleteCharAt(result.length() - 1);
            }
            result.append(s.charAt(i));
            inStack[c] = true;
        }
        return result.toString();
    }
}
```

---

## Problem 6: Final Prices With a Special Discount (LC 1475)

**Problem**: For each item, find the first item with price <= current price to the right (next smaller or equal).

**Pattern**: Next Smaller or Equal Element → Increasing Stack

```java
class Solution {
    public int[] finalPrices(int[] prices) {
        int n = prices.length;
        int[] result = prices.clone();
        Deque<Integer> st = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && prices[st.peek()] >= prices[i]) {
                result[st.pop()] -= prices[i];
            }
            st.push(i);
        }
        return result;
    }
}
```

---

## Problem 7: Smallest Subsequence of Distinct Characters (LC 1081)

Same as LC 316 (Remove Duplicate Letters). Identical solution.

---

## Problem 8: Buildings With an Ocean View (LC 1762)

**Problem**: Find buildings that have an ocean view (no taller building to the right).

**Pattern**: Monotonic Decreasing Stack (from right) or traverse right-to-left

```java
class Solution {
    public int[] findBuildings(int[] heights) {
        List<Integer> result = new ArrayList<>();
        int maxSoFar = 0;

        for (int i = heights.length - 1; i >= 0; i--) {
            if (heights[i] > maxSoFar) {
                result.add(i);
                maxSoFar = heights[i];
            }
        }
        Collections.reverse(result);
        return result.stream().mapToInt(Integer::intValue).toArray();
    }
}
```

**Stack-based approach**:
```java
class Solution {
    public int[] findBuildings(int[] heights) {
        Deque<Integer> st = new ArrayDeque<>(); // decreasing stack

        for (int i = 0; i < heights.length; i++) {
            while (!st.isEmpty() && heights[st.peek()] <= heights[i]) {
                st.pop();
            }
            st.push(i);
        }

        List<Integer> result = new ArrayList<>();
        while (!st.isEmpty()) {
            result.add(st.pop());
        }
        Collections.reverse(result);
        return result.stream().mapToInt(Integer::intValue).toArray();
    }
}
```
