# 10 - Common Variations and Tricks

## Trick 1: Duplicate Handling (Sort + Skip)

This is the single most important trick in backtracking interviews. Three variants:

### Variant A: Subsets/Combinations with Duplicates

```python
# Sort first, then at each recursion level, skip identical elements
nums.sort()

for i in range(start, len(nums)):
    # Only skip if this is NOT the first element at this level
    if i > start and nums[i] == nums[i - 1]:
        continue
    # ...
```

**Why it works**: At each recursion level, we try elements from left to right. If we've already tried value X, trying X again at the same level produces the same subtree. By skipping, we guarantee each value is tried exactly once per level.

### Variant B: Permutations with Duplicates

```python
nums.sort()

for i in range(len(nums)):
    if used[i]:
        continue
    # Among identical values, enforce left-to-right usage order
    if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:
        continue
    # ...
```

**Why `!used[i-1]`**: We're saying "only use nums[i] if all previous identical copies are already used." This forces duplicates to be consumed in index order, preventing duplicate arrangements.

**Alternative**: `used[i-1]` (WITH used) also works but explores more branches before pruning:
- `!used[i-1]`: Prune early (more efficient, pick duplicates left-to-right)
- `used[i-1]`: Prune late (less efficient, pick duplicates right-to-left)

### Variant C: Swap-Based Permutations with Duplicates

```python
def backtrack(nums: list[int], start: int, result: list[list[int]]) -> None:
    if start == len(nums):
        result.append(nums[:])
        return

    seen = set()  # Track values placed at position 'start'
    for i in range(start, len(nums)):
        if nums[i] in seen:
            continue  # Already tried this value here
        seen.add(nums[i])
        nums[start], nums[i] = nums[i], nums[start]
        backtrack(nums, start + 1, result)
        nums[start], nums[i] = nums[i], nums[start]
```

**Trade-off**: Uses O(n) extra space per level for the set, but avoids needing to sort.

---

## Trick 2: Swap-Based Permutation

### The Concept

Instead of maintaining a separate `current` array and `used[]` array, generate permutations by swapping elements in-place:

```
Position 0: swap each element to position 0, recurse on [1..n-1]
Position 1: swap each remaining element to position 1, recurse on [2..n-1]
...
Position n-1: only one choice, base case
```

### When to Use Swap-Based

1. **Distinct elements only** (or use set variant above for duplicates)
2. **Space is critical** - no need for used[] or current[]
3. **Generating in-place** - result is the array itself

### When NOT to Use Swap-Based

1. **Need lexicographic order** - swaps don't produce sorted output
2. **Duplicates** - harder to handle cleanly
3. **Need to reference original positions** - swaps move elements around

### Template

```python
def permute(nums: list[int], start: int, result: list[list[int]]) -> None:
    if start == len(nums):
        result.append(nums[:])
        return
    for i in range(start, len(nums)):
        nums[start], nums[i] = nums[i], nums[start]
        permute(nums, start + 1, result)
        nums[start], nums[i] = nums[i], nums[start]  # Restore
```

---

## Trick 3: Iterative Subsets via Bit Manipulation

### Concept

Each subset can be represented as a bitmask. For n elements, iterate through all 2^n bitmasks:

```python
def subsets(nums: list[int]) -> list[list[int]]:
    n = len(nums)
    result = []

    for mask in range(1 << n):
        subset = []
        for i in range(n):
            if mask & (1 << i):
                subset.append(nums[i])
        result.append(subset)

    return result
# Time: O(n * 2^n), Space: O(1) extra (beyond result)
```

### Advantages Over Recursive Backtracking

1. **No recursion overhead** - no stack frames
2. **Simpler code** - no choose/unchoose pattern needed
3. **Natural enumeration** - masks go 0, 1, 2, ..., 2^n-1
4. **Easy to skip patterns** - bit manipulation for constraints

### Handling Duplicates with Bitmask

```python
# For duplicates: generate all bitmasks, but deduplicate results
def subsetsWithDup(nums: list[int]) -> list[list[int]]:
    nums.sort()
    n = len(nums)
    unique = set()  # tuples are hashable; lists are not

    for mask in range(1 << n):
        subset = []
        for i in range(n):
            if mask & (1 << i):
                subset.append(nums[i])
        unique.add(tuple(subset))

    return [list(t) for t in sorted(unique)]
# Works but O(n * 2^n * log(2^n)) due to set insertions/sorting - recursive is better
```

### Bitmask DP (Combining Bits with Backtracking)

For problems like "Partition to K Equal Sum Subsets" or "Shortest Superstring":

```python
# dp[mask] = can we achieve valid state with elements in 'mask' used?
dp = [-1] * (1 << n)
dp[0] = 0  # Base: no elements used, sum = 0

for mask in range(1 << n):
    if dp[mask] == -1:
        continue
    for i in range(n):
        if mask & (1 << i):
            continue  # Already used
        new_mask = mask | (1 << i)
        # State transition...
        dp[new_mask] = dp[mask] + nums[i]  # Or whatever the state is
```

---

## Trick 4: Backtracking vs DP Boundary

### When Backtracking Becomes DP

| Backtracking | DP | Boundary Case |
|-------------|-----|---------------|
| Enumerate ALL solutions | Count/optimize solutions | Word Break (I=DP, II=backtracking) |
| No overlapping subproblems | Overlapping subproblems | Unique Paths III (backtrack) vs Unique Paths (DP) |
| Small search space | Large search space | Combination Sum (small target = BT, large = DP) |
| Need actual configurations | Need count/optimal value | N-Queens (all solutions=BT, count=could be DP) |

### Decision Flowchart

```
Does the problem ask for ALL solutions?
├── YES -> Backtracking (can't avoid enumeration)
└── NO -> Does it ask for COUNT or OPTIMAL?
    ├── YES -> Can states be efficiently encoded?
    │   ├── YES -> DP (with or without bitmask)
    │   └── NO -> Backtracking with early termination
    └── NO (asks for EXISTENCE) -> 
        ├── Small search space -> Backtracking with early return
        └── Large search space -> DP or Greedy
```

### Hybrid: Backtracking with Memoization = Top-Down DP

```python
# Word Break II: enumerate all, but cache subproblem results
memo = {}

def solve(s: str, start: int, dict_: set[str]) -> list[str]:
    if start in memo:
        return memo[start]  # DP: reuse cached result

    result = []
    # ... backtracking logic ...

    memo[start] = result  # DP: cache for future use
    return result
```

### When Memoization Helps Backtracking

It helps when:
- Multiple paths lead to the same subproblem (overlapping)
- The state can be compactly encoded (int, string, bitmask)
- Results from a state don't depend on how you got there

It does NOT help when:
- Every state is reached exactly once (subsets, permutations)
- The path to a state matters (N-Queens: need actual placement)
- State space is too large to cache

---

## Trick 5: Time Complexity Formulas

### Quick Reference

| Pattern | Formula | Explanation |
|---------|---------|-------------|
| Subsets | O(2^n) | Each element: include or exclude |
| Permutations | O(n!) | n choices, then n-1, then n-2, ... |
| Combinations C(n,k) | O(n! / (k!(n-k)!)) | Binomial coefficient |
| Catalan (parentheses) | O(4^n / (n*sqrt(n))) | nth Catalan number |
| K-coloring | O(k^n) | k choices for each of n items |
| String partitioning | O(2^(n-1)) | n-1 positions to place dividers |

### Deriving Complexity for Custom Problems

**Method**: Count leaves x cost per leaf

1. Identify the branching factor at each level
2. Multiply: b1 * b2 * ... * bd = number of leaves
3. Multiply by cost to process each leaf (usually O(n) to copy)

**Example**: Permutations II with duplicates [1,1,2,2,3]
- Without dedup: 5! = 120 leaves
- With dedup: 5!/(2!*2!*1!) = 30 leaves
- Time: O(30 * 5) = O(150) operations for this specific input
- General: O(n!/product(count_i!)) for each distinct value

### Amortized Analysis for Subsets

Why subsets is O(n * 2^n), not O(2^n):
- There are 2^n subsets
- Average subset size = n/2
- Copying each subset takes O(average_size) = O(n/2)
- Total: O(2^n * n/2) = O(n * 2^n)

---

## Trick 6: Backtracking on Strings - Efficiency Tips

### Avoid String Copies

```python
# SLOW: O(n) string copy at each recursive call
def backtrack(s: str, index: int) -> None:  # s + "(" builds a new string = copy!
    backtrack(s + "(", index + 1)

# FAST: O(1) modify in place (Python str is immutable: use a list of chars)
def backtrack(s: list[str], index: int) -> None:  # list is passed by reference
    s.append('(')
    backtrack(s, index + 1)
    s.pop()
```

### Use Index Instead of Substr

```python
# SLOW: O(n) slice at each level
def backtrack(s: str, start: int) -> None:
    remaining = s[start:]  # Creates new string!
    # ...

# FAST: O(1) just pass the index
def backtrack(s: str, start: int) -> None:
    # Use s[start:] implicitly
    for end in range(start, len(s)):
        # Check s[start..end] directly
        pass
```

### String Building for Results

```python
# Build result string efficiently
def backtrack(s: str, start: int, path: list[str], result: list[str]) -> None:
    if start == len(s):
        result.append("".join(path))
        return

    for end in range(start, len(s)):
        old_size = len(path)
        if old_size > 0:
            path.append('.')  # delimiter
        path.append(s[start:end + 1])

        backtrack(s, end + 1, path, result)

        del path[old_size:]  # Efficient undo (like resize)
```

---

## Trick 7: Converting Iterative to Recursive (and vice versa)

### Iterative Subset Generation (Non-recursive)

```python
# Build subsets iteratively by adding each element to existing subsets
def subsets(nums: list[int]) -> list[list[int]]:
    result = [[]]  # Start with empty set

    for num in nums:
        size = len(result)
        for i in range(size):
            new_subset = result[i] + [num]
            result.append(new_subset)

    return result
# Each element doubles the result set: [] -> [], [1] -> [], [1], [2], [1,2] -> ...
```

### Iterative Next Permutation (Non-recursive)

```python
# Generate all permutations in lexicographic order using itertools.permutations
# (on a sorted input it yields tuples in lexicographic order of positions)
from itertools import permutations

def permute(nums: list[int]) -> list[list[int]]:
    nums.sort()
    return [list(p) for p in permutations(nums)]
```

### When Iterative is Better

| Scenario | Use Iterative | Use Recursive |
|----------|--------------|---------------|
| Simple subsets, no constraints | Bit manipulation | Overkill |
| Permutations, no constraints | next_permutation | Overkill |
| Complex pruning needed | Hard to implement | Natural fit |
| Need to stop early | Awkward | Easy (return true) |
| Stack depth concern | Always safe | May overflow for n > ~10000 |

---

## Trick 8: Interview Communication Pattern

### How to Present a Backtracking Solution

**Step 1: Identify the pattern** (10 seconds)
> "This is a combinations/permutations/partition problem because we need to enumerate all valid configurations of..."

**Step 2: State the approach** (30 seconds)
> "I'll use backtracking with the choose-explore-unchoose pattern. At each step, my choices are [X], my constraint is [Y], and my base case is [Z]."

**Step 3: Discuss optimization** (20 seconds)
> "To prune, I'll sort the input first so I can break early when [condition]. This reduces the time from O(X) to approximately O(Y) in practice."

**Step 4: Code** (10-15 minutes)
Write clean code with clear variable names.

**Step 5: Trace through example** (3 minutes)
> "Let me trace through [small example] to verify..."

**Step 6: State complexity** (10 seconds)
> "Time: O(X), Space: O(Y). The pruning doesn't change worst-case but significantly helps average case."

---

## Summary: Pattern Decision Matrix

```
Given a backtracking problem, choose your approach:

1. WHAT type?
   - Subsets -> start index, collect all nodes
   - Permutations -> used array, collect leaves
   - Combinations -> start index + size limit
   - Partitioning -> try all split points
   - Constraint satisfaction -> try all values, validate

2. DUPLICATES in input?
   - Yes -> sort + appropriate skip logic
   - No -> basic template

3. REUSE elements?
   - Yes -> pass i (not i+1)
   - No -> pass i+1

4. NEED optimization?
   - Sort for early break
   - Precompute constraints (palindrome table, valid sets)
   - Memoize if overlapping subproblems
   - Most-constrained-first heuristic

5. OUTPUT format?
   - All solutions -> list[list[T]]
   - Count -> int (no need to store solutions)
   - Existence -> bool (early termination)
```
