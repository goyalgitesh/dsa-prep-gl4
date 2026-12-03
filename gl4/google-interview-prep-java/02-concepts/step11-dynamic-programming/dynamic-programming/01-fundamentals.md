# Dynamic Programming - Fundamentals

## What is Dynamic Programming?

Dynamic Programming (DP) is an optimization technique that solves problems by breaking them into overlapping subproblems, solving each subproblem once, and storing the results to avoid redundant computation.

## Two Requirements for DP

1. **Optimal Substructure**: The optimal solution to the problem can be constructed from optimal solutions to its subproblems.
2. **Overlapping Subproblems**: The same subproblems are solved multiple times in a recursive solution.

## Two Approaches

### Top-Down (Memoization)
- Start from the original problem, recurse into subproblems
- Cache results of subproblems
- More intuitive, follows the recurrence naturally
- May have stack overflow for deep recursion

```java
int[] memo;   // filled with -1 beforehand: Arrays.fill(memo, -1)
int solve(int state) {
    if (base_case) return base_value;
    if (memo[state] != -1) return memo[state];
    memo[state] = transition(solve(subproblems));
    return memo[state];
}
```

### Bottom-Up (Tabulation)
- Build solution from smallest subproblems up
- Fill a table iteratively
- No recursion overhead, better cache performance
- Requires understanding the dependency order

```java
int[] dp = new int[n + 1];
Arrays.fill(dp, base_value);
for (int i = 1; i <= n; i++) {
    dp[i] = transition(dp[smaller_states]);
}
return dp[n];
```

## The DP Framework (5 Steps)

### Step 1: Define the State
What information do we need to uniquely identify a subproblem?
- `dp[i]` = answer for the first i elements
- `dp[i][j]` = answer for range [i, j] or using i items with capacity j
- `dp[mask]` = answer for the subset represented by bitmask

### Step 2: Define the Transition (Recurrence)
How does the current state relate to smaller states?
- `dp[i] = max(dp[i-1], dp[i-2] + val[i])` (take or skip)
- `dp[i][j] = dp[i-1][j-w[i]] + v[i]` (knapsack)

### Step 3: Define the Base Case
What are the smallest subproblems with known answers?
- `dp[0] = 0`, `dp[1] = arr[0]`, etc.

### Step 4: Define the Computation Order
Ensure all dependencies are computed before the current state.
- Usually left-to-right, or smaller to larger

### Step 5: Extract the Answer
Where is the final answer in the DP table?
- `dp[n]`, `max(dp[i])`, `dp[0][n-1]`, etc.

## When to Use DP - Identification

1. **"Maximum/Minimum" of something** → Likely DP or greedy
2. **"Count the number of ways"** → Almost certainly DP
3. **"Is it possible?"** → DP or BFS/DFS
4. **"Optimal subsequence/subarray"** → DP
5. **Choices at each step that affect future** → DP
6. **Problem has O(2^n) brute force** → DP might reduce to O(n*2^n) or O(n^2)

## DP vs Greedy

| DP | Greedy |
|---|---|
| Explores all valid options | Makes locally optimal choice |
| Guaranteed optimal | May not be optimal (needs proof) |
| Higher time complexity | Usually linear |
| Problems with dependencies between choices | Independent choices |

## Common State Types

| State Type | Dimensions | Example |
|-----------|-----------|---------|
| Linear | dp[i] | LIS, House Robber |
| Two-sequence | dp[i][j] | LCS, Edit Distance |
| Interval | dp[i][j] on range | Matrix Chain, Burst Balloons |
| Knapsack | dp[i][w] | 0/1 Knapsack, Subset Sum |
| Bitmask | dp[mask] | TSP, Assignment |
| Tree | dp[node][state] | Tree DP |
| Digit | dp[pos][tight][state] | Digit DP |
| Grid | dp[i][j] | Unique Paths, Min Path Sum |

## Space Optimization

Many DP problems only depend on the previous row/state:
```java
// Instead of dp[n][m], use two rows:
int[] prev = new int[m], curr = new int[m];
for (int i = 0; i < n; i++) {
    for (int j = 0; j < m; j++) {
        curr[j] = f(prev[...]);
    }
    int[] tmp = prev; prev = curr; curr = tmp;   // swap the references (O(1))
}

// Or even single row if dependency allows:
for (int i = 0; i < n; i++) {
    for (int j = m-1; j >= 0; j--) { // reverse order for 0/1 knapsack
        dp[j] = f(dp[...]);
    }
}
```

## Time Complexity Analysis

```
Time = (Number of states) × (Transition cost per state)

Examples:
- Linear DP: O(n) states × O(1) transition = O(n)
- LCS: O(n*m) states × O(1) transition = O(n*m)
- Knapsack: O(n*W) states × O(1) transition = O(n*W)
- Bitmask DP: O(2^n * n) states × O(n) transition = O(n^2 * 2^n)
- Interval DP: O(n^2) states × O(n) transition = O(n^3)
```
