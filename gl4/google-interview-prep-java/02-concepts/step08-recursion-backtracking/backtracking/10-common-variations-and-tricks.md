# 10 - Common Variations and Tricks

## Trick 1: Duplicate Handling (Sort + Skip)

This is the single most important trick in backtracking interviews. Three variants:

### Variant A: Subsets/Combinations with Duplicates

```java
// Sort first, then at each recursion level, skip identical elements
Arrays.sort(nums);

for (int i = start; i < nums.length; i++) {
    // Only skip if this is NOT the first element at this level
    if (i > start && nums[i] == nums[i - 1]) continue;
    // ...
}
```

**Why it works**: At each recursion level, we try elements from left to right. If we've already tried value X, trying X again at the same level produces the same subtree. By skipping, we guarantee each value is tried exactly once per level.

### Variant B: Permutations with Duplicates

```java
Arrays.sort(nums);

for (int i = 0; i < nums.length; i++) {
    if (used[i]) continue;
    // Among identical values, enforce left-to-right usage order
    if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
    // ...
}
```

**Why `!used[i-1]`**: We're saying "only use nums[i] if all previous identical copies are already used." This forces duplicates to be consumed in index order, preventing duplicate arrangements.

**Alternative**: `used[i-1]` (WITH used) also works but explores more branches before pruning:
- `!used[i-1]`: Prune early (more efficient, pick duplicates left-to-right)
- `used[i-1]`: Prune late (less efficient, pick duplicates right-to-left)

### Variant C: Swap-Based Permutations with Duplicates

```java
void backtrack(int[] nums, int start, List<List<Integer>> result) {
    if (start == nums.length) {
        List<Integer> perm = new ArrayList<>();
        for (int x : nums) perm.add(x);
        result.add(perm);
        return;
    }

    Set<Integer> seen = new HashSet<>(); // Track values placed at position 'start'
    for (int i = start; i < nums.length; i++) {
        if (seen.contains(nums[i])) continue; // Already tried this value here
        seen.add(nums[i]);
        swap(nums, start, i);
        backtrack(nums, start + 1, result);
        swap(nums, start, i);
    }
}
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

```java
void permute(int[] nums, int start, List<List<Integer>> result) {
    if (start == nums.length) {
        List<Integer> perm = new ArrayList<>();
        for (int x : nums) perm.add(x);
        result.add(perm);
        return;
    }
    for (int i = start; i < nums.length; i++) {
        swap(nums, start, i);
        permute(nums, start + 1, result);
        swap(nums, start, i); // Restore
    }
}
```

---

## Trick 3: Iterative Subsets via Bit Manipulation

### Concept

Each subset can be represented as a bitmask. For n elements, iterate through all 2^n bitmasks:

```java
List<List<Integer>> subsets(int[] nums) {
    int n = nums.length;
    List<List<Integer>> result = new ArrayList<>();

    for (int mask = 0; mask < (1 << n); mask++) {
        List<Integer> subset = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0) {
                subset.add(nums[i]);
            }
        }
        result.add(subset);
    }

    return result;
}
// Time: O(n * 2^n), Space: O(1) extra (beyond result)
```

### Advantages Over Recursive Backtracking

1. **No recursion overhead** - no stack frames
2. **Simpler code** - no choose/unchoose pattern needed
3. **Natural enumeration** - masks go 0, 1, 2, ..., 2^n-1
4. **Easy to skip patterns** - bit manipulation for constraints

### Handling Duplicates with Bitmask

```java
// For duplicates: generate all bitmasks, but deduplicate results
List<List<Integer>> subsetsWithDup(int[] nums) {
    Arrays.sort(nums);
    int n = nums.length;
    // List<Integer> has equals/hashCode, so a HashSet dedups (sorted input => same order per subset)
    Set<List<Integer>> unique = new HashSet<>();

    for (int mask = 0; mask < (1 << n); mask++) {
        List<Integer> subset = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0) subset.add(nums[i]);
        }
        unique.add(subset);
    }

    return new ArrayList<>(unique);
}
// Works but O(n * 2^n) hashing work due to set insertions - recursive is better
```

### Bitmask DP (Combining Bits with Backtracking)

For problems like "Partition to K Equal Sum Subsets" or "Shortest Superstring":

```java
// dp[mask] = can we achieve valid state with elements in 'mask' used?
int[] dp = new int[1 << n];
Arrays.fill(dp, -1);
dp[0] = 0; // Base: no elements used, sum = 0

for (int mask = 0; mask < (1 << n); mask++) {
    if (dp[mask] == -1) continue;
    for (int i = 0; i < n; i++) {
        if ((mask & (1 << i)) != 0) continue; // Already used
        int newMask = mask | (1 << i);
        // State transition...
        dp[newMask] = dp[mask] + nums[i]; // Or whatever the state is
    }
}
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

```java
// Word Break II: enumerate all, but cache subproblem results
Map<Integer, List<String>> memo = new HashMap<>();

List<String> solve(String s, int start, Set<String> dict) {
    if (memo.containsKey(start)) return memo.get(start); // DP: reuse cached result

    List<String> result = new ArrayList<>();
    // ... backtracking logic ...

    memo.put(start, result); // DP: cache for future use
    return result;
}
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

```java
// SLOW: O(n) string copy at each recursive call (Java Strings are immutable)
void backtrack(String s, int index) {
    backtrack(s + "(", index + 1);
}

// FAST: O(1) modify in place
void backtrack(StringBuilder s, int index) { // StringBuilder is mutable, passed by reference
    s.append('(');
    backtrack(s, index + 1);
    s.setLength(s.length() - 1);
}
```

### Use Index Instead of Substr

```java
// SLOW: O(n) substring at each level
void backtrack(String s, int start) {
    String remaining = s.substring(start); // Creates new string!
    // ...
}

// FAST: O(1) just pass the index
void backtrack(String s, int start) {
    // Use s.charAt(start..) implicitly
    for (int end = start; end < s.length(); end++) {
        // Check s[start..end] directly
    }
}
```

### String Building for Results

```java
// Build result string efficiently
void backtrack(String s, int start, StringBuilder path, List<String> result) {
    if (start == s.length()) {
        result.add(path.toString());
        return;
    }

    for (int end = start; end < s.length(); end++) {
        int oldSize = path.length();
        if (oldSize > 0) path.append('.'); // delimiter
        path.append(s, start, end + 1);

        backtrack(s, end + 1, path, result);

        path.setLength(oldSize); // Efficient undo (O(1))
    }
}
```

---

## Trick 7: Converting Iterative to Recursive (and vice versa)

### Iterative Subset Generation (Non-recursive)

```java
// Build subsets iteratively by adding each element to existing subsets
List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> result = new ArrayList<>();
    result.add(new ArrayList<>()); // Start with empty set

    for (int num : nums) {
        int size = result.size();
        for (int i = 0; i < size; i++) {
            List<Integer> newSubset = new ArrayList<>(result.get(i));
            newSubset.add(num);
            result.add(newSubset);
        }
    }

    return result;
}
// Each element doubles the result set: [] -> [], [1] -> [], [1], [2], [1,2] -> ...
```

### Iterative Next Permutation (Non-recursive)

```java
// Generate all permutations in lexicographic order using a nextPermutation helper
// (Java has no next_permutation; see the Next Permutation (LC 31) solution)
List<List<Integer>> permute(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> result = new ArrayList<>();

    do {
        List<Integer> perm = new ArrayList<>();
        for (int x : nums) perm.add(x);
        result.add(perm);
    } while (nextPermutation(nums)); // returns false after the last permutation

    return result;
}

boolean nextPermutation(int[] a) {
    int i = a.length - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i < 0) return false;
    int j = a.length - 1;
    while (a[j] <= a[i]) j--;
    int t = a[i]; a[i] = a[j]; a[j] = t;
    for (int l = i + 1, r = a.length - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
    return true;
}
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
   - All solutions -> List<List<T>>
   - Count -> int (no need to store solutions)
   - Existence -> boolean (early termination)
```
