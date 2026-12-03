# Monotonic Stack - Problem Solving Framework

## Step-by-Step Decision Process

### Step 1: Identify if Monotonic Stack Applies

Ask these questions:
1. Does the problem involve finding **boundaries** (next/previous greater/smaller)?
2. Does the problem involve **subarrays** where an element serves as min/max?
3. Does the problem involve **removing elements** to optimize some property?
4. Does the problem involve finding **widths/spans** between elements?
5. Can the problem be reduced to a **histogram** problem?

If YES to any → Monotonic stack is likely applicable.

### Step 2: Determine Stack Type

```
Need to find SMALLER boundaries → INCREASING stack
Need to find LARGER boundaries  → DECREASING stack
Need to build SMALLEST sequence → INCREASING stack (greedy)
Need to build LARGEST sequence  → DECREASING stack (greedy)
```

### Step 3: Determine Traversal Direction

```
Need NEXT element  → Traverse LEFT to RIGHT (pop gives answer for popped element)
Need PREVIOUS element → Traverse LEFT to RIGHT (stack top gives answer for current element)
Need BOTH → Either two passes, or single pass processing at pop time
```

### Step 4: Determine What to Store

```
Basic:     Store indices (most common)
With state: Store {index, accumulated_value}
Value-based: Store values (when indices aren't needed)
```

### Step 5: Handle Edge Cases

- **Duplicates**: Use strict on one side, non-strict on the other
- **Circular**: Iterate 2n times with modulo
- **Sentinel**: Push 0 or Integer.MAX_VALUE/Integer.MIN_VALUE at the end to force flush
- **Empty stack**: Means boundary extends to the array edge

---

## Common Mistakes and Fixes

### Mistake 1: Wrong inequality direction
```
WRONG: "I want next greater, so pop when stack.top() > current"
RIGHT: "I want next greater, so pop when stack.top() < current"
        (current IS the next greater for popped elements)
```

### Mistake 2: Forgetting to handle remaining elements
```java
// After the loop, elements still in stack have no next greater/smaller
// Either: set their answer to -1/n/0 (depending on problem)
// Or: use a sentinel value at the end
```

### Mistake 3: Double-counting with duplicates
```
Array: [2, 1, 1, 3]
For the two 1s, which one "owns" the subarray [1,1]?
Fix: Use >= on one side and > on the other
```

### Mistake 4: Off-by-one in width calculation
```
Width when stack is empty = i (extends to beginning, index 0)
Width when stack has elements = i - st.top() - 1 (exclusive boundaries)
```

### Mistake 5: Using values instead of indices
```
Almost always store INDICES in the stack.
Access values via arr[st.top()].
Indices give you position information needed for distances/widths.
```

---

## Pattern Recognition Cheat Sheet

| Problem Keywords | Pattern | Stack Type |
|-----------------|---------|------------|
| "next greater/warmer/taller" | NGE | Decreasing |
| "previous smaller" | PSE | Increasing |
| "span/consecutive days" | PGE distance | Decreasing |
| "largest rectangle" | PSE + NSE | Increasing |
| "trapping water" | Horizontal layers | Decreasing |
| "remove k digits" | Build smallest | Increasing |
| "subarray minimum sum" | Contribution | Increasing |
| "subarray maximum sum" | Contribution | Decreasing |
| "sliding window max" | Window max | Decreasing deque |
| "mountain array" | Left+Right passes | Both |
| "132 pattern" | Track popped max | Decreasing (R→L) |
| "stock span" | Count with accumulation | Decreasing |
| "visible people" | Count pops | Decreasing (R→L) |
| "car fleet" | Merge slower cars | Time-based |
| "most competitive" | Greedy removal | Increasing |

---

## Complexity Analysis Template

For any monotonic stack problem:
- **Time**: O(n) — each element pushed once, popped at most once
- **Space**: O(n) — worst case all elements in stack

For hybrid patterns:
- Stack + Prefix Sum: O(n) time, O(n) space
- Stack + Sorting: O(n log n) time, O(n) space
- Stack + Binary Search: O(n log n) time, O(n) space
- Stack + DP: O(n) time, O(n) space
- Stack per row (2D): O(m*n) time, O(n) space

---

## Interview Communication Template

### Opening (30 seconds)
"This problem is asking for [next greater / boundaries / contribution of each element]. I'll use a monotonic [increasing/decreasing] stack because [reason]."

### Approach Explanation (1-2 minutes)
1. "I'll maintain a stack of indices in [increasing/decreasing] order of values."
2. "When I encounter an element that violates the monotonic property, I pop and process."
3. "The popped element gets its answer: [what the answer represents]."
4. "After processing all elements, remaining stack elements have [boundary case answer]."

### Complexity
"Each element is pushed and popped at most once, giving O(n) time and O(n) space."

---

## Google L4 Specific Tips

1. **Always mention the O(n) insight**: Interviewers want to see you recognize that each element is processed constant times despite the while loop.

2. **Discuss trade-offs**: "I could also solve this with brute force O(n^2) or with a segment tree O(n log n), but monotonic stack gives optimal O(n)."

3. **Handle follow-ups gracefully**:
   - "What if the array is circular?" → Iterate 2n
   - "What if there are duplicates?" → Adjust strict/non-strict comparison
   - "Can you do it in one pass?" → Process at pop time (both boundaries at once)
   - "What about 2D?" → Histogram decomposition

4. **Code quality matters**: Use clear variable names, handle edge cases, use sentinels to simplify code.

5. **Test with examples**: Walk through with a small example showing stack state at each step.
