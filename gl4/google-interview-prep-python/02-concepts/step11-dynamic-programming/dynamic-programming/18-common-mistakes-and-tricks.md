# Dynamic Programming - Common Mistakes, Tips & Tricks

## Top 10 Mistakes

### 1. Wrong Loop Direction (Knapsack)
```python
# WRONG for 0/1 Knapsack:
for j in range(w[i], W + 1):  # Uses item multiple times!
    dp[j] = max(dp[j], dp[j-w[i]] + v[i])

# CORRECT for 0/1 Knapsack:
for j in range(W, w[i] - 1, -1):  # Each item used at most once
    dp[j] = max(dp[j], dp[j-w[i]] + v[i])

# CORRECT for Unbounded Knapsack:
for j in range(w[i], W + 1):  # Item can be reused
    dp[j] = max(dp[j], dp[j-w[i]] + v[i])
```

### 2. Combinations vs Permutations
```python
# COMBINATIONS (coins outer): {1,2} and {2,1} counted once
for coin in coins:
    for j in range(coin, amount + 1):
        dp[j] += dp[j - coin]

# PERMUTATIONS (amount outer): {1,2} and {2,1} counted separately
for j in range(1, amount + 1):
    for coin in coins:
        if j >= coin:
            dp[j] += dp[j - coin]
```

### 3. Off-by-One in State Definition
```
dp[i] = "answer for first i elements" → index 1..n, answer at dp[n]
dp[i] = "answer ending at index i" → index 0..n-1, answer at max(dp[i])

KNOW WHICH ONE YOU'RE USING. The transition changes accordingly.
```

### 4. Integer Overflow
```python
# Python ints never overflow, so the product/sum is always exact.
# Still reduce mod MOD each step to keep numbers small and fast.

# WRONG in C++/Java (overflows a 32-bit int); fine in Python:
dp[i] = dp[j] * dp[k]  # exact in Python, but grows huge without % MOD

# CORRECT:
dp[i] = dp[j] * dp[k] % MOD

# ALSO WRONG in C++/Java:
dp[i] = (dp[j] + dp[k]) % MOD
# If dp[j] and dp[k] are both close to MOD, their sum overflows a 32-bit int!
# In Python this is safe (no overflow).

# CORRECT (same in Python):
dp[i] = (dp[j] + dp[k]) % MOD
```

### 5. Missing Base Cases
```python
# Forgetting dp[0] = 1 for counting problems
# Forgetting dp[i][0] = 0 for LCS
# Forgetting to handle when i == 0 or j == 0 specially
```

### 6. Accessing Negative Indices
```python
# WRONG:
dp[i] = dp[i-1] + dp[i-2]  # What if i == 0 or i == 1?
# (In Python, dp[-1] silently wraps to the LAST element instead of raising an error!)

# CORRECT: Handle base cases
if i >= 1:
    dp[i] += dp[i-1]
if i >= 2:
    dp[i] += dp[i-2]
```

### 7. Not Initializing DP Properly
```python
# For minimization problems:
dp = [float('inf')] * n  # NOT 0!
dp[base] = 0

# For maximization:
dp = [float('-inf')] * n  # or 0 if non-negative
dp[base] = 0

# Python ints don't overflow, and float('inf') + anything = inf,
# so there's no INT_MAX + x overflow danger. In C++/Java use a large-but-safe value:
dp = [10**9] * n
```

### 8. Modular Arithmetic with Subtraction
```python
# WRONG in C++/Java (the % operator can return negative):
result = (dp[i] - dp[j]) % MOD  # Can be negative in C++/Java!
# In Python, % with a positive MOD is always non-negative, so this is already safe.

# CORRECT (portable across languages):
result = ((dp[i] - dp[j]) % MOD + MOD) % MOD
```

### 9. Memoization with Wrong Hash
```python
# WRONG: Using mutable reference (list) as dict key / lru_cache argument -> unhashable
# WRONG: Forgetting to include all state dimensions in key

# CORRECT: Include ALL varying parameters in memo key
memo = [[-1] * MAX_STATE for _ in range(MAX_N)]  # Use list of lists for speed
# Or: memo = {} keyed by tuple (i, j, k), or @cache on the function, for complex states
```

### 10. Space Optimization Breaking Correctness
```python
# When optimizing 2D to 1D, the inner loop direction matters!

# LCS (needs dp[i-1][j-1]):
# Must save dp[j-1] from previous row before overwriting
prev = 0
for j in range(1, n + 1):
    temp = dp[j]
    if match:
        dp[j] = prev + 1
    else:
        dp[j] = max(dp[j], dp[j-1])
    prev = temp  # Save for next iteration
```

---

## Tips & Tricks

### Trick 1: Sentinel Values to Avoid Edge Cases
```python
# Add padding to avoid boundary checks
dp = [[0] * (m + 2) for _ in range(n + 2)]
# Now dp[0][...] and dp[...][0] are valid boundaries

# For interval DP: add sentinel elements
nums.insert(0, 1)
nums.append(1)
```

### Trick 2: State Compression
```python
# If dp[i][j] where j has limited range, encode:
# dp[i * maxJ + j] instead of dp[i][j]
# Saves allocation overhead for small second dimensions

# If boolean values: use bitmask
# dp[mask] where each bit represents a boolean dimension
```

### Trick 3: Converting Minimization to Maximization
```
Minimize cost = Maximize (total - cost)
Sometimes the complement is easier to compute.

Example: "min deletions to make palindrome" = n - LPS(s)
```

### Trick 4: Coordinate Compression
```python
# When values are large but count is small:
# Compress values to [0, n) using sorting + mapping
sorted_vals = sorted(set(values))
# Map: compressed[i] = bisect_left(sorted_vals, values[i])
```

### Trick 5: Decomposing Complex States
```
If dp[i][j][k][l] is too much memory:
1. Can any dimension be derived from others?
   (e.g., if i + j + k = constant, we only need 2 of 3)
2. Can we process dimensions sequentially?
   (e.g., fix i, compute 3D DP over j,k,l)
3. Can we use map instead of array for sparse states?
```

### Trick 6: Top-Down vs Bottom-Up Decision
```
Use TOP-DOWN (memoization) when:
- Not all states are reachable (sparse state space)
- Complex state dependencies (hard to determine fill order)
- Tree/graph problems
- You want quick implementation during contest

Use BOTTOM-UP (tabulation) when:
- All states are reachable
- You need space optimization
- Iterative is clearer
- You need to avoid stack overflow
```

### Trick 7: Print the Optimal Solution
```python
# Two approaches:
# 1. Store choices in separate array
choice = [[0] * m for _ in range(n)]
# During DP: choice[i][j] = which option was best

# 2. Backtrack through DP table
def reconstruct(i: int, j: int) -> None:
    if base:
        return
    if dp[i][j] == dp[i-1][j]:
        reconstruct(i-1, j)  # didn't use item i
    else:
        result.append(i)
        reconstruct(i-1, j-w[i])  # used item i
```

### Trick 8: DP on Sorted Input
```
Many problems become easier after sorting:
- LIS on sorted pairs (Russian Dolls)
- Weighted job scheduling (sort by end time)
- Interval problems (sort by start/end)
- Partition problems (sort to identify structure)
```

### Trick 9: Converting "Exactly K" to "At Most K"
```
count(exactly K) = count(at most K) - count(at most K-1)

This is useful when "at most K" is easier to compute.
Example: Subarrays with exactly K distinct = atMost(K) - atMost(K-1)
```

### Trick 10: DP Value as Index
```python
# Sometimes dp[i] = value, but flipping gives better complexity
# Example: LIS in O(n log n)
# Instead of dp[i] = length of LIS ending at i
# Use tails[length] = smallest ending value for that length
# This is searchable with binary search!
```

---

## Debugging Checklist

1. [ ] Are base cases correct?
2. [ ] Is the fill order correct (all dependencies computed first)?
3. [ ] For space-optimized: is loop direction correct?
4. [ ] Are you reading the right answer from the table?
5. [ ] Integer overflow? (especially with multiplication or MOD)
6. [ ] Off-by-one? (0-indexed vs 1-indexed)
7. [ ] All states initialized properly? (inf, -1, 0, or True/False)
8. [ ] For counting: are you double-counting or missing cases?
9. [ ] Does your transition correctly handle ALL cases?
10. [ ] Print dp table for small example — does it match hand computation?

---

## Performance Tips

1. **list > dict > dict keyed by tuples** for DP tables (by ~10x each step)
2. **`[0] * n` > list comprehension > loop** for initialization
3. **Bottom-up > top-down** typically faster (no function call overhead)
4. **1D array with offset > 2D array** for some problems
5. **Break early** when possible (Word Break: stop after dp[i] = true)
6. **Prune impossible states** (don't process dp[i] = inf)
7. **Precompute** costs/prefix sums outside the main DP loop
