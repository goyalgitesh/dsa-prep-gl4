# Binary Search - Problem Solving Framework

## Step-by-Step Decision Process

### Step 1: Identify if Binary Search Applies

Ask these questions:
1. Is the input **sorted** or can it be sorted?
2. Is there a **monotonic predicate** on the answer space?
3. Does the problem ask to **minimize the maximum** or **maximize the minimum**?
4. Does the problem ask for the **kth smallest/largest** value?
5. Can the problem be phrased as "find the boundary between feasible and infeasible"?

If YES to any → Binary search likely applies.

### Step 2: Determine the Type

```
Direct search in sorted data → Templates 1/2/3
Minimize answer → Template 2 (find leftmost feasible)
Maximize answer → Modified Template 3 (find rightmost feasible, use round-up mid)
Kth element → Binary search on value + counting
```

### Step 3: Define the Search Space

```
Direct search: [0, n-1] or [1, n]
BS on answer (minimize): [min_possible, max_possible]
  - lo = smallest the answer could be (often: max single element)
  - hi = largest the answer could be (often: sum of all elements)
BS on answer (maximize): same bounds, but search for rightmost
```

### Step 4: Write the Feasibility Check

```
For each mid, answer: "Is this answer achievable?"
The check is typically O(n) greedy simulation:
  - Scan left to right
  - Count partitions/groups/trips needed
  - Compare against constraint
```

### Step 5: Choose the Template

```
Minimize (leftmost TRUE):     while (lo < hi) { if (feasible(mid)) hi = mid; else lo = mid+1; }
Maximize (rightmost TRUE):    while (lo < hi) { mid = lo+(hi-lo+1)/2; if (feasible(mid)) lo = mid; else hi = mid-1; }
Exact match:                  while (lo <= hi) { if (match) return; ... }
```

---

## Common Mistakes and Fixes

### Mistake 1: Integer overflow in mid calculation
```
WRONG: int mid = (lo + hi) / 2;           // overflows when lo + hi > Integer.MAX_VALUE (wraps to negative in Java)
RIGHT: int mid = lo + (hi - lo) / 2;      // safe
```

### Mistake 2: Infinite loop with wrong rounding
```
When using lo = mid (maximize pattern):
WRONG: int mid = lo + (hi - lo) / 2;      // when hi = lo + 1, mid = lo → infinite loop
RIGHT: int mid = lo + (hi - lo + 1) / 2;  // round up
```

### Mistake 3: Wrong bounds
```
WRONG: lo = 0 for "minimum capacity to ship" (capacity must fit largest item)
RIGHT: lo = max_element  (otherwise single items don't fit)
```

### Mistake 4: Off-by-one in counting
```
WRONG: counting pairs as (right - left + 1) when left starts at 0
RIGHT: carefully trace a small example to verify the count formula
```

### Mistake 5: Confusing lower bound and upper bound
```
lowerBound: first element >= target  (leftmost insertion point)
upperBound: first element > target   (rightmost insertion point + 1)
Last occurrence of target: upperBound - 1
Count of target: upperBound - lowerBound
```

---

## Interview Tips

### 1. Verbalize the monotonic property
Before coding, state: "If X is feasible, then all values [greater/smaller] than X are also feasible." This proves binary search correctness.

### 2. Start with bounds
Explicitly state lo and hi values and why they're valid bounds. Interviewer often asks "why these bounds?"

### 3. Verify with edge cases
- What if the answer is lo itself?
- What if the answer is hi itself?
- Does your loop terminate when lo == hi - 1?

### 4. Time complexity formula
Always state: "O(log(search_space) × cost_of_check)"
- Search space for direct: O(log n)
- Search space for BS on answer: O(log(hi - lo))
- Check cost: typically O(n)

### 5. The "Binary Search on Answer" Recognition Pattern
These phrases strongly suggest BS on answer:
- "Minimize the maximum..."
- "Maximize the minimum..."
- "Find the minimum X such that..."
- "Is it possible to achieve Y with at most Z?"
- "What is the kth smallest..."

---

## Template Quick Reference

```java
// MINIMIZE answer (find leftmost feasible)
int lo = MIN_ANSWER, hi = MAX_ANSWER;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (feasible(mid)) hi = mid;
    else lo = mid + 1;
}
return lo;

// MAXIMIZE answer (find rightmost feasible)
int lo = MIN_ANSWER, hi = MAX_ANSWER;
while (lo < hi) {
    int mid = lo + (hi - lo + 1) / 2; // round UP
    if (feasible(mid)) lo = mid;
    else hi = mid - 1;
}
return lo;

// EXACT match
int lo = 0, hi = n - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (arr[mid] == target) return mid;
    else if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;
```
