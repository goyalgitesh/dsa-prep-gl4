# Problem-Solving Framework for Greedy

## Step 1: Recognize Greedy

### Strong Indicators

| Signal | Example |
|--------|---------|
| "Minimum number of..." | Min arrows, min removals |
| "Maximum number of..." | Max events attended, max non-overlapping |
| "Earliest/latest time..." | Meeting scheduler, latest bus |
| Intervals with scheduling constraints | Meeting rooms, merge intervals |
| "Can you reach...?" with forward-only movement | Jump game |
| Sorting clearly simplifies the problem | Most interval problems |
| Each choice is independent of future state | Fractional knapsack |

### Weak Indicators (Might Be Greedy)

| Signal | Could Also Be |
|--------|--------------|
| "Minimize cost" | DP if choices interact |
| "Maximize profit" | DP if limited resources |
| Array traversal with local decisions | Sliding window, two pointers |
| "Assign/schedule optimally" | Bipartite matching, DP |

### Red Flags (Probably NOT Greedy)

| Signal | Likely Technique |
|--------|-----------------|
| "Count all ways" | DP or combinatorics |
| "Shortest path in graph" | BFS/Dijkstra |
| Choices have long-range dependencies | DP |
| "Exactly k" constraint | DP |
| Need to backtrack | DFS/Backtracking |
| 0/1 selection with weight constraint | DP (knapsack) |

---

## Step 2: Formulate the Greedy Strategy

### Question Checklist

1. **What are we optimizing?** (minimize cost, maximize count, etc.)
2. **What choices do we make?** (select/reject items, assign resources, order tasks)
3. **What makes one choice "locally optimal"?**
   - Earliest end time? -> Interval scheduling
   - Largest value? -> Maximize sum
   - Smallest cost? -> Minimize total
   - Best ratio? -> Fractional optimization
4. **Does the choice reduce the problem to a smaller instance of the same type?** (Optimal substructure)

### Common Greedy Strategies by Problem Type

```
Interval Selection:       Sort by END time, take earliest-ending non-conflicting
Interval Covering:        Sort by START time, extend as far as possible
Scheduling with Deadlines: Sort by DEADLINE, process earliest deadline first
Minimize Maximum:         Sort, pair extremes (or binary search + greedy check)
Maximize Minimum:         Binary search + greedy feasibility
Two-constraint:          Sort by one, use heap/structure for other
Circular:                Find a valid start point, prove uniqueness
Multi-direction:         Two-pass (left-to-right, then right-to-left)
```

---

## Step 3: Prove Correctness

### Method 1: Exchange Argument (Most Common)

**Template:**
1. Let OPT be any optimal solution.
2. Let GREEDY be our greedy solution.
3. Find the first position where they differ.
4. Show we can swap OPT's choice for GREEDY's choice without worsening the solution.
5. Repeat until OPT = GREEDY.

**Example for Interval Scheduling:**
- OPT picks interval A at step i; GREEDY picks interval B (which ends earlier).
- Since B ends no later than A, replacing A with B in OPT doesn't create new conflicts.
- The modified OPT has same count and agrees with GREEDY at step i.
- By induction, GREEDY is optimal.

### Method 2: Stay-Ahead Argument

**Template:**
1. Define a measure M(i) for "how well we're doing after i steps."
2. Prove: M_greedy(i) >= M_opt(i) for all i.
3. Conclude: M_greedy(final) >= M_opt(final), so greedy is optimal.

**Example for Interval Scheduling:**
- Let f_greedy(i) = finish time of i-th selected interval by greedy.
- Let f_opt(i) = finish time of i-th selected interval by OPT.
- Prove: f_greedy(i) <= f_opt(i) for all i (greedy finishes earlier or same).
- This means greedy can always match or beat OPT's selection count.

### Method 3: Contradiction

**Template:**
1. Assume greedy is not optimal.
2. Then there exists a better solution X.
3. Show X contradicts some known property.

---

## Step 4: When Greedy Fails - Switch to DP

### The Critical Test

Ask: "Can making the locally optimal choice now prevent me from reaching the global optimum?"

If YES -> Greedy fails, consider DP.

### Classic Examples Where Greedy Fails

**1. 0/1 Knapsack**
- Items: [(value=60, weight=10), (value=100, weight=20), (value=120, weight=30)]
- Capacity: 50
- Greedy by ratio: takes item 1 (ratio 6) + item 2 (ratio 5) = value 160, weight 30
- Optimal: item 2 + item 3 = value 220, weight 50
- Why fails: taking a "good" item uses capacity that a better combination needs.

**2. Coin Change (arbitrary denominations)**
- Coins: [1, 3, 4], Amount: 6
- Greedy: 4 + 1 + 1 = 3 coins
- Optimal: 3 + 3 = 2 coins
- Why fails: taking the largest coin isn't always optimal.

**3. Longest Increasing Subsequence**
- Can't greedily extend because including a smaller element now might enable longer sequence later.
- Need DP to track all possible "endpoints" at each length.

**4. Edit Distance**
- Local edits interact: inserting here affects alignment everywhere else.
- Need DP over (i,j) prefixes.

### The Spectrum

```
Pure Greedy ---- Greedy+Heap ---- Greedy+DP ---- Pure DP
   O(n)          O(n log n)       O(n log n)     O(n^2) or more

Simple choices   Repeated best    Greedy for      Full state
No interactions  from candidates  subroutine      exploration
```

---

## Step 5: Common Patterns Cheat Sheet

### Earliest Deadline First

**Use when:** Tasks have deadlines, minimize lateness or maximize on-time tasks.
```
Sort by deadline. Process in order.
If can't finish by deadline -> handle penalty/skip.
```

### Smallest Gap / Closest Match

**Use when:** Pairing or matching with minimum "waste."
```
Sort both sequences. Match adjacent or use two pointers.
Exchange argument: any swap of a matched pair increases total cost.
```

### Largest Value First

**Use when:** Selecting items to maximize sum with constraints.
```
Sort by value descending. Take if constraint allows.
Often combined with heap when constraints change.
```

### Interval Scheduling Template

**Use when:** Select max non-overlapping or min groups.
```
Sort by end time. Keep if start >= last_end.
Removals = total - kept.
```

### Two-Pass Template

**Use when:** Constraints go both directions (left neighbor AND right neighbor).
```
Pass 1 (left to right): enforce left constraint.
Pass 2 (right to left): enforce right constraint, take max.
```

### Circular Array Template

**Use when:** Problem has wrap-around structure.
```
Method 1: Try all starting points (but prove only one works).
Method 2: Double the array, process with window of size n.
Method 3: Find where cumulative sum is minimum (start after it).
```

---

## Step 6: Interview Execution

### Communication Template

1. **State the greedy strategy:** "I'll sort by [criterion] and greedily [select/assign/process] based on [rule]."

2. **Briefly justify:** "This works because [exchange argument / intuition]. Taking [alternative] would [worse outcome] because [reason]."

3. **State complexity:** "Sorting is O(n log n), single pass is O(n), so total O(n log n) time, O(1/n) space."

4. **Handle edge cases:** Empty input, single element, all same values, ties in sort.

### Time Management

- Recognize greedy: 1-2 minutes
- Formulate strategy + brief proof: 3-4 minutes  
- Code: 10-12 minutes
- Test with examples: 3-4 minutes
- Total: ~20 minutes per problem

### Common Mistakes to Avoid

1. **Wrong sort criterion:** End time vs start time makes a huge difference.
2. **Off-by-one in overlap check:** `>=` vs `>` for interval boundaries.
3. **Forgetting ties:** What happens when values are equal?
4. **Not handling empty input.**
5. **Assuming greedy works without verification:** Always do at least a mental exchange argument.
6. **Greedy on wrong dimension:** In 2D problems, sort by one dimension and greedily handle the other.
