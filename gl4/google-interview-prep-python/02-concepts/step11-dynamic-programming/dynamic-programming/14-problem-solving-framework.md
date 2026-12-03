# Dynamic Programming - Problem Solving Framework

## Step-by-Step Decision Process

### Step 1: Confirm it's DP

Ask:
1. Can I break this into overlapping subproblems?
2. Does it have optimal substructure?
3. Is there a brute-force recursive solution with repeated work?

**Red flags that it's DP**:
- "Count the number of ways"
- "What is the maximum/minimum"
- "Can you reach / is it possible"
- "Longest/shortest subsequence"
- Exponential brute force that can be pruned

**Not DP**:
- Each choice is independent (→ Greedy)
- No overlapping subproblems (→ Divide and conquer)
- Need all solutions, not count/optimize (→ Backtracking)

---

### Step 2: Identify the DP Pattern

| If the problem involves... | Pattern |
|---------------------------|---------|
| Single array/string, scan left to right | Linear DP |
| Two strings, matching/alignment | Two-sequence DP |
| Grid movement | Grid DP |
| Items with weight and value | Knapsack |
| Range [i, j] with split choices | Interval DP |
| Tree structure | Tree DP |
| Small n (≤ 20) with subset selection | Bitmask DP |
| Numbers in range with digit properties | Digit DP |
| Discrete modes/phases | State Machine |
| Two-player optimal play | Game Theory DP |
| Partitioning array into groups | Partition DP |

---

### Step 3: Define State

**Ask**: What's the minimum information needed to make future decisions?

Common state dimensions:
- **Index** (i): position in array/string
- **Capacity** (w): remaining budget/weight
- **Count** (k): number of operations/groups used
- **Boolean** (flag): have we done something?
- **Previous** (prev): last choice made
- **Subset** (mask): which elements selected

**Rule of thumb**: If you find yourself needing 4+ dimensions, reconsider if some dimensions can be derived or if a different formulation exists.

---

### Step 4: Define Transition

**Ask**: What choices do I have at each state? How does each choice lead to a subproblem?

Common transitions:
```
Take or skip:     dp[i] = max(dp[i-1], dp[i-2] + val[i])
Extend or start:  dp[i] = max(dp[i-1] + nums[i], nums[i])
Try all splits:   dp[i][j] = min over k: dp[i][k] + dp[k+1][j] + cost
Try all prev:     dp[i] = max over j<i: dp[j] + cost(j,i)
```

---

### Step 5: Determine Order & Base Cases

- **Order**: Ensure all dependencies computed first
  - Linear: left to right (or right to left)
  - Interval: by increasing length
  - Knapsack: depends on 0/1 vs unbounded
  - Tree: post-order (children before parent)
  
- **Base cases**: What states have trivially known answers?
  - Empty: dp[0] = 0 or dp[0][0] = 0
  - Single element: dp[i][i] = ...
  - Out of bounds: dp[-1] = 0 or ∞

---

### Step 6: Optimize

1. **Space**: Can we use rolling array? (Often O(n) → O(1) or O(n*m) → O(m))
2. **Time**: Can we use:
   - Monotonic queue (sliding window optimization)
   - Binary search (LIS pattern)
   - Convex hull trick
   - Knuth's optimization
   - Divide and conquer optimization

---

## Common Mistakes

### Mistake 1: Wrong state definition
```
Problem: State doesn't capture enough info for future decisions
Fix: Add another dimension (but keep it minimal)
```

### Mistake 2: Wrong base case
```
Problem: Off-by-one errors
Fix: Think about what dp[0] or dp[empty] means physically
```

### Mistake 3: Wrong transition direction
```
Problem: Accessing states not yet computed
Fix: Draw dependency graph, determine correct fill order
```

### Mistake 4: Integer overflow
```
Problem: Multiplying large dp values
Fix: Python ints do not overflow (use 64-bit types in C++/Java); be careful with mod arithmetic
```

### Mistake 5: Counting duplicates
```
Problem: Same configuration counted multiple times
Fix: Enforce ordering (process items in fixed order, e.g., coins outer loop)
```

### Mistake 6: Not handling "impossible" states
```
Problem: Using a large sentinel such as 2**31 - 1 and then adding to it (overflows in C++/Java; use math.inf in Python)
Fix: Skip impossible states, or use -1 as sentinel with explicit check
```

---

## Pattern Recognition Cheat Sheet

### Keyword → Pattern Mapping

| Keywords | Likely Pattern |
|----------|---------------|
| "subsequence" + "longest" | LIS/LCS |
| "substring" + "palindrome" | Interval DP or expand from center |
| "partition into k groups" | Partition DP |
| "buy and sell stock" | State Machine |
| "coins/ways to make amount" | Knapsack (unbounded) |
| "subset sum/equal partition" | Knapsack (0/1) |
| "matrix multiplication order" | Interval DP |
| "two players, optimal" | Game Theory |
| "minimum edits/operations" | Two-sequence DP |
| "paths in grid" | Grid DP |
| "assign n items to n slots" | Bitmask DP |
| "count numbers in [L,R] with property" | Digit DP |
| "tree + max/min value" | Tree DP |
| "rob houses in a row" | Linear DP (take/skip) |

---

## Interview Communication Template

### Opening (30 seconds)
"I'll solve this with dynamic programming. Let me define the state..."

### State Definition (1 minute)
"dp[i][j] represents [meaning]. The dimensions capture [what info we need]."

### Transition (1-2 minutes)
"At each state, we have [choices]. Each choice leads to [subproblem], giving us the recurrence: dp[i][j] = [formula]."

### Base Cases (30 seconds)
"The base cases are [what] because [why]."

### Complexity (30 seconds)
"We have [X] states and each transition takes [Y] time, giving O(X*Y) overall. Space is O(X) [or O(reduced) with optimization]."

### Code (5-7 minutes)
Write clean bottom-up code with:
1. Initialization
2. Fill loops in correct order
3. Return answer

---

## Google L4 Specific Tips

1. **Start with brute force**: "The brute force is O(2^n). With memoization on [states], we reduce to O(n^2)."

2. **Justify your state**: Explain WHY each dimension is needed. Can anything be derived?

3. **Discuss space optimization**: "We can reduce from O(n*m) to O(m) since each row only depends on the previous."

4. **Handle follow-ups**:
   - "Can you reconstruct the solution?" → Track choices, backtrack
   - "What if k is very large?" → Might not need that dimension
   - "Can you do it in less space?" → Rolling array
   - "What about negative numbers?" → May break greedy, need DP

5. **Common follow-up patterns**:
   - Print the actual subsequence/path (backtracking)
   - Online version (update DP incrementally)
   - Multiple queries on same structure (precompute)

---

## Debugging DP

1. **Print the DP table** for small inputs
2. **Verify base cases** manually
3. **Check transition** with a specific example: does dp[i] correctly combine its dependencies?
4. **Verify answer location**: is the final answer dp[n], dp[n-1], max(dp[...]), or something else?
5. **Watch for off-by-one**: is dp[i] "first i elements" or "ending at index i"?
