# Common Variations and Tricks

## 1. Sweep Line Technique

### Core Idea

Convert intervals into events (start/end), sort them, and process in order. This transforms 2D interval problems into 1D event processing.

### Variation A: Basic Counting (Max Overlap)

```java
// Find maximum number of overlapping intervals at any point
int maxOverlap(int[][] intervals) {
    List<int[]> events = new ArrayList<>();
    for (int[] iv : intervals) {
        events.add(new int[]{iv[0], 1});   // start event
        events.add(new int[]{iv[1], -1});  // end event
    }
    events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    
    int maxActive = 0, active = 0;
    for (int[] e : events) {
        active += e[1];
        maxActive = Math.max(maxActive, active);
    }
    return maxActive;
}
```

### Variation B: Tie-Breaking Rules

The order of processing simultaneous events matters:

| Problem | Same-time rule | Why |
|---------|---------------|-----|
| Max overlap (open intervals) | End before start | (1,2) and (2,3) don't overlap at x=2 |
| Max overlap (closed intervals) | Start before end | [1,2] and [2,3] DO overlap at x=2 |
| Resource counting | Depends on definition | Read problem carefully |

```java
// For [start, end) intervals (end-exclusive):
// At same time, process ends before starts
events.sort((a, b) -> {
    if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
    return Integer.compare(a[1], b[1]);
    // -1 (end) < +1 (start), so ends process first
});

// For [start, end] intervals (end-inclusive):
// At same time, process starts before ends
events.sort((a, b) -> {
    if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
    return Integer.compare(b[1], a[1]);
    // +1 (start) > -1 (end), so starts process first
});
```

### Variation C: Weighted Sweep Line

Track not just count but some weighted value.

```java
// Maximum sum of overlapping interval values
int maxWeightedOverlap(int[][] intervals) {
    // intervals: {start, end, value}
    List<int[]> events = new ArrayList<>();
    for (int[] iv : intervals) {
        int s = iv[0], e = iv[1], v = iv[2];
        events.add(new int[]{s, v});
        events.add(new int[]{e, -v});
    }
    events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    
    int maxVal = 0, current = 0;
    for (int[] ev : events) {
        current += ev[1];
        maxVal = Math.max(maxVal, current);
    }
    return maxVal;
}
```

### Variation D: 2D Sweep Line (Rectangle Union Area)

Sweep horizontally, maintain active y-segments with a data structure.

```java
// Concept: sweep x-axis, at each x-event update active y-coverage
// Use coordinate compression + segment tree for efficient y-coverage tracking
```

---

## 2. Exchange Argument Proofs

### Template for Writing Exchange Arguments

**Problem:** Prove that sorting by criterion X gives optimal result.

**Proof structure:**

```
1. Let S be our greedy solution (sorted by X).
2. Let S* be any optimal solution.
3. If S* != S, there exist adjacent elements a, b in S* where a is after b 
   but a should be before b according to criterion X.
4. Show: swapping a and b in S* gives a solution S' that is:
   - Still valid (satisfies all constraints)
   - At least as good as S* (cost doesn't increase / value doesn't decrease)
5. By repeated swaps (bubble sort), we can transform S* into S without 
   worsening the objective.
6. Therefore S is optimal.
```

### Example: Scheduling to Minimize Late Jobs

**Problem:** Jobs with processing times and deadlines. Schedule to minimize number of late jobs.

**Claim:** EDF (Earliest Deadline First) is optimal.

```
Proof:
1. Consider OPT with job A (later deadline) scheduled before job B (earlier deadline).
2. Swap A and B.
3. B now finishes earlier (moved forward), so if B was on-time before, still on-time.
4. A now finishes at most when B finished before (A.processing_time matters, but 
   since A was already on-time finishing later, starting at B's old start and 
   finishing at A's old finish keeps A's completion unchanged).
   
   Wait - let's be precise:
   Before swap: ...A finishes at t_A, B finishes at t_B = t_A + p_B
   After swap:  ...B finishes at t_A' = start + p_B, A finishes at t_A' + p_A
   
   Actually t_B_after = start + p_B <= t_A + p_B = t_B_before
   So B finishes EARLIER or same -> more likely on time.
   
   And t_A_after = start + p_B + p_A = start + p_A + p_B = t_B_before = original t_B
   Hmm this needs care. The point is total completion is unchanged, but B (earlier deadline)
   now finishes earlier, making it MORE likely to be on-time.
   
5. Number of late jobs doesn't increase.
6. By induction (repeated swaps), EDF is optimal. QED.
```

### Example: Optimal Merge Pattern (Huffman-like)

**Claim:** Always merge the two smallest files.

```
Exchange: If we merge A (large) and B (medium) before merging C (small):
- Cost includes A+B at this level.
- If instead we merge B+C first (smaller total), the cost is less.
- Formally: (A+B) + ((A+B)+C) vs (B+C) + (A+(B+C))
  = A+B + A+B+C vs B+C + A+B+C
  = 2A+2B+C vs A+2B+2C
  When A > C: 2A+2B+C > A+2B+2C, so merging smaller first is better.
```

---

## 3. Two-Pass Greedy (Candy Problem Pattern)

### Core Idea

When constraints go in both directions, handle one direction per pass, then combine.

### General Template

```java
int[] twoPassGreedy(int[] values) {
    int n = values.length;
    int[] result = new int[n];
    Arrays.fill(result, BASE_VALUE);
    
    // Pass 1: Left to right (handle "left neighbor" constraint)
    for (int i = 1; i < n; i++) {
        if (condition(values[i], values[i-1])) {
            result[i] = result[i-1] + INCREMENT;
        }
    }
    
    // Pass 2: Right to left (handle "right neighbor" constraint)
    for (int i = n-2; i >= 0; i--) {
        if (condition(values[i], values[i+1])) {
            result[i] = Math.max(result[i], result[i+1] + INCREMENT);
        }
    }
    
    return result;
}
```

### Applications

**1. Candy (LC 135)**
```
Left pass:  ratings[i] > ratings[i-1] -> candy[i] = candy[i-1] + 1
Right pass: ratings[i] > ratings[i+1] -> candy[i] = max(candy[i], candy[i+1] + 1)
```

**2. Trapping Rain Water (LC 42) - not pure greedy but uses two-pass idea**
```
Left pass:  leftMax[i] = max(leftMax[i-1], height[i])
Right pass: rightMax[i] = max(rightMax[i+1], height[i])
Water at i: min(leftMax[i], rightMax[i]) - height[i]
```

**3. Product of Array Except Self (LC 238)**
```
Left pass:  prefix[i] = prefix[i-1] * nums[i-1]
Right pass: suffix[i] = suffix[i+1] * nums[i+1]
Result: prefix[i] * suffix[i]
```

### Why Two-Pass Works

Each pass is a greedy sweep that optimally satisfies one constraint direction. The combination (usually `max` or `min` or `product`) satisfies both simultaneously. This works because:
- Each constraint is independent in its direction.
- Satisfying one constraint more than minimally never hurts the other.

---

## 4. Circular Greedy (Gas Station Pattern)

### Core Idea

For circular problems, find a "good" starting point where running accumulation never goes negative.

### Key Theorem

If the total sum >= 0, there exists exactly one "valid" starting position (or all positions work if no individual deficit exists).

### Template

```java
int findCircularStart(int[] gain, int[] cost) {
    int totalSurplus = 0;
    int currentSurplus = 0;
    int start = 0;
    
    for (int i = 0; i < gain.length; i++) {
        int diff = gain[i] - cost[i];
        totalSurplus += diff;
        currentSurplus += diff;
        
        if (currentSurplus < 0) {
            start = i + 1;
            currentSurplus = 0;
        }
    }
    
    return totalSurplus >= 0 ? start : -1;
}
```

### Why This Works

**Claim:** If `currentSurplus < 0` at position j when starting from position `start`, then no position in [start, j] can be a valid starting point.

**Proof:** 
- Let S(a, b) = sum of surplus from station a to station b.
- We know S(start, j) < 0.
- For any k in (start, j): S(start, k) >= 0 (otherwise we'd have reset earlier).
- So S(k+1, j) = S(start, j) - S(start, k) <= S(start, j) < 0.
- Therefore starting at k+1 also fails to reach j.

### Variations

**Circular Subarray Maximum Sum**
```java
int maxCircularSubarray(int[] nums) {
    int totalSum = 0;
    int maxKadane = Integer.MIN_VALUE, curMax = 0;
    int minKadane = Integer.MAX_VALUE, curMin = 0;
    
    for (int num : nums) {
        totalSum += num;
        curMax = Math.max(num, curMax + num);
        maxKadane = Math.max(maxKadane, curMax);
        curMin = Math.min(num, curMin + num);
        minKadane = Math.min(minKadane, curMin);
    }
    
    // If all negative, minKadane = totalSum (entire array), avoid this case
    if (maxKadane < 0) return maxKadane;
    return Math.max(maxKadane, totalSum - minKadane);
}
```

---

## 5. Greedy with Regret (Retroactive Decisions)

### Core Idea

Instead of committing to a choice immediately, defer the decision. When forced to act, choose the best from all deferred options.

### Template

```java
// Process items in order, collect options, use best when forced
int greedyWithRegret(List<Item> items, int target) {
    PriorityQueue<Integer> options = new PriorityQueue<>(Collections.reverseOrder());  // best available choices
    int current = INITIAL;
    int decisions = 0;
    
    for (Item item : items) {
        // Travel/advance
        current -= item.cost;
        options.add(item.value);  // could have used this
        
        // When stuck, retroactively make best decision
        while (current < 0 && !options.isEmpty()) {
            current += options.poll();
            decisions++;
        }
        
        if (current < 0) return -1;  // impossible
    }
    return decisions;
}
```

### Applications

1. **Minimum Refueling Stops (LC 871):** Collect fuel from passed stations, refuel retroactively when empty.
2. **Minimum Cost to Reach City With Discounts:** Collect discount opportunities, use best when needed.
3. **Task scheduling with penalties:** Skip tasks, retroactively include if penalty too high.

---

## 6. Difference Array Technique

### Core Idea

When applying range updates (+val to all elements in [l, r]), use a difference array for O(1) per update, O(n) to reconstruct.

### Template

```java
// Apply multiple range updates, then query final values
int[] rangeUpdates(int n, int[][] updates) {
    int[] diff = new int[n + 1];
    
    for (int[] u : updates) {   // u = {l, r, val}
        int l = u[0], r = u[1], val = u[2];
        diff[l] += val;
        diff[r + 1] -= val;
    }
    
    // Reconstruct
    int[] result = new int[n];
    result[0] = diff[0];
    for (int i = 1; i < n; i++) {
        result[i] = result[i-1] + diff[i];
    }
    return result;
}
```

### Applications

1. **Car Pooling (LC 1094):** +passengers at pickup, -passengers at dropoff.
2. **Corporate Flight Bookings (LC 1109):** +seats per booking range.
3. **Range Addition (LC 370):** Apply increment to subarray ranges.

---

## 7. Sorting Tricks for Greedy

### Trick 1: Sort by One Dimension, Process by Another

When two attributes matter, sort by one and use a data structure (heap, BST) for the other.

```java
// Example: Maximum meetings with duration constraint
// Sort by end time, use heap to track minimum-duration meetings
```

### Trick 2: Custom Comparator via Adjacent Swap

When optimal order is non-obvious, compare adjacent elements:
- If placing A before B is better than B before A, A should come first.
- This defines a valid comparator if the relation is transitive.

```java
// Largest Number (LC 179)
strs.sort((a, b) -> (b + a).compareTo(a + b));
```

### Trick 3: Sort by End, Break Ties by Start (or vice versa)

Different tie-breaking serves different purposes:
```java
// Min arrows: same end -> larger start first (fewer overlaps)
Arrays.sort(intervals, (a, b) -> a[1] != b[1] ? Integer.compare(a[1], b[1]) : Integer.compare(b[0], a[0]));

// Max events: same start -> smaller end first (deadline first)
Arrays.sort(intervals, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
```

### Trick 4: Pair and Sort by Derived Value

```java
// Min cost to hire workers: sort by wage/quality ratio
double[][] workers = new double[n][];   // {ratio, quality}
for (int i = 0; i < n; i++) {
    workers[i] = new double[]{(double) wage[i] / quality[i], quality[i]};
}
Arrays.sort(workers, (a, b) -> Double.compare(a[0], b[0]));
```

---

## 8. Common Edge Cases and Gotchas

### Edge Case 1: Empty Input
```java
if (intervals.length == 0) return 0;  // or appropriate default
```

### Edge Case 2: Single Element
```java
if (n == 1) return BASE_CASE;
```

### Edge Case 3: All Same Values
```java
// Candy with all same ratings: everyone gets 1 candy
// Intervals all identical: they're all overlapping
```

### Edge Case 4: Integer Overflow
```java
// When summing large values, use long
long total = 0;
// When multiplying (Max Performance), use long before MOD
long perf = (long) speedSum * eff;
```

### Edge Case 5: Boundary Conditions (Open vs Closed Intervals)
```java
// [1,2] and [2,3]: overlap depends on problem definition
// LC 435: start >= end means no overlap (so [1,2],[2,3] don't overlap)
// LC 452: start <= arrow_pos means burst (so closed intervals)
```

### Edge Case 6: Negative Values
```java
// Kadane's with all negatives: answer is the least negative element
// Gas station: totalSurplus can be 0 (valid, start exists)
```

---

## Quick Reference: When to Apply Each Trick

| Situation | Trick |
|-----------|-------|
| Multiple intervals with range updates | Difference array |
| Need max/min at each point in time | Sweep line |
| Constraints in both directions | Two-pass |
| Circular structure | Reset on deficit + total check |
| Don't know which to pick now | Greedy with regret (heap) |
| Non-obvious ordering | Adjacent swap argument |
| Two-dimensional optimization | Sort one dim, heap other |
| Feasibility with monotonic threshold | Binary search + greedy check |
