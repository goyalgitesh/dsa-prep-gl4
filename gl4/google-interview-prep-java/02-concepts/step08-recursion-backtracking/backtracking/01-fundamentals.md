# 01 - Backtracking Fundamentals

## Core Concept: The Recursion Tree

Every backtracking problem can be visualized as a tree where:
- **Nodes** represent partial solutions (states)
- **Edges** represent choices (decisions)
- **Leaves** represent complete candidates (either valid solutions or dead ends)
- **Pruning** removes entire subtrees that cannot yield valid solutions

```
                        []
                /       |        \
             [1]       [2]       [3]
            /   \       |
          [1,2] [1,3]  [2,3]
           |
         [1,2,3]
```

## The Choose-Explore-Unchoose Pattern

This is the heartbeat of every backtracking algorithm:

```
1. CHOOSE    - Make a choice (add element to current path)
2. EXPLORE   - Recurse with that choice made
3. UNCHOOSE  - Undo the choice (backtrack to try other options)
```

## General Backtracking Framework Template

```java
class Solution {
    List<List<Integer>> result = new ArrayList<>();

    void backtrack(List<Integer> path, /* state parameters */) {
        // BASE CASE: When to add current path to result
        if (isComplete(path)) {
            result.add(new ArrayList<>(path)); // copy: path is mutated later
            return;
        }

        // ITERATE over choices available at this state
        for (int i = start; i < choices.size(); i++) {
            // PRUNE: Skip invalid choices
            if (!isValid(choices.get(i))) continue;

            // CHOOSE
            path.add(choices.get(i));

            // EXPLORE
            backtrack(path, /* updated state */);

            // UNCHOOSE (backtrack)
            path.remove(path.size() - 1);
        }
    }
}
```

## Base Templates

### Template 1: Subsets (Include/Exclude at each position)

```java
// Generate all subsets of nums
// Key insight: At each index, we either include or exclude the element
// Time: O(2^n * n) - 2^n subsets, each takes O(n) to copy
// Space: O(n) recursion depth
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        List<Integer> current = new ArrayList<>();
        backtrack(nums, 0, current, result);
        return result;
    }

    void backtrack(int[] nums, int start, List<Integer> current,
                   List<List<Integer>> result) {
        // Every node in the recursion tree is a valid subset
        result.add(new ArrayList<>(current));

        for (int i = start; i < nums.length; i++) {
            current.add(nums[i]);                    // Choose
            backtrack(nums, i + 1, current, result); // Explore (i+1 prevents reuse)
            current.remove(current.size() - 1);      // Unchoose
        }
    }
}
```

### Template 2: Permutations (All orderings)

```java
// Generate all permutations of nums
// Key insight: At each position, try every unused element
// Time: O(n! * n) - n! permutations, each takes O(n) to copy
// Space: O(n)
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        List<Integer> current = new ArrayList<>();
        boolean[] used = new boolean[nums.length];
        backtrack(nums, used, current, result);
        return result;
    }

    void backtrack(int[] nums, boolean[] used,
                   List<Integer> current, List<List<Integer>> result) {
        if (current.size() == nums.length) {
            result.add(new ArrayList<>(current));
            return;
        }

        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;           // Skip used elements

            used[i] = true;                  // Choose
            current.add(nums[i]);

            backtrack(nums, used, current, result); // Explore

            current.remove(current.size() - 1);     // Unchoose
            used[i] = false;
        }
    }
}
```

### Template 3: Combinations (Choose k from n)

```java
// Generate all combinations of k numbers from [1..n]
// Key insight: Like subsets but with a fixed size constraint
// Time: O(C(n,k) * k)
// Space: O(k)
class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> result = new ArrayList<>();
        List<Integer> current = new ArrayList<>();
        backtrack(n, k, 1, current, result);
        return result;
    }

    void backtrack(int n, int k, int start, List<Integer> current,
                   List<List<Integer>> result) {
        if (current.size() == k) {
            result.add(new ArrayList<>(current));
            return;
        }

        // Pruning: need (k - current.size()) more elements
        // so i can go at most n - (k - current.size()) + 1
        for (int i = start; i <= n - (k - current.size()) + 1; i++) {
            current.add(i);                          // Choose
            backtrack(n, k, i + 1, current, result); // Explore
            current.remove(current.size() - 1);      // Unchoose
        }
    }
}
```

### Template 4: Partitioning (Split string/array into valid parts)

```java
// Partition a string into valid parts
// Key insight: At each position, try all possible split lengths
// Time: O(2^n * n) in worst case
// Space: O(n)
class Solution {
    public List<List<String>> partition(String s) {
        List<List<String>> result = new ArrayList<>();
        List<String> current = new ArrayList<>();
        backtrack(s, 0, current, result);
        return result;
    }

    void backtrack(String s, int start, List<String> current,
                   List<List<String>> result) {
        if (start == s.length()) {
            result.add(new ArrayList<>(current));
            return;
        }

        for (int end = start + 1; end <= s.length(); end++) {
            String part = s.substring(start, end);
            if (!isValid(part)) continue;    // Prune

            current.add(part);                       // Choose
            backtrack(s, end, current, result);      // Explore
            current.remove(current.size() - 1);      // Unchoose
        }
    }

    boolean isValid(String part) {
        // Problem-specific validation
        return true;
    }
}
```

## Pruning Strategies

Pruning is what separates efficient backtracking from brute-force enumeration.

### 1. Constraint-based Pruning
Skip choices that immediately violate constraints:
```java
if (sum + nums[i] > target) break; // If sorted, all subsequent will also exceed
```

### 2. Symmetry-based Pruning
Skip duplicate states caused by identical elements:
```java
Arrays.sort(nums);
if (i > start && nums[i] == nums[i - 1]) continue; // Skip duplicates at same level
```

### 3. Feasibility Pruning
Check if remaining elements can still form a valid solution:
```java
// If we need k elements but only have n-i left
if (current.size() + (n - i) < k) return;
```

## Time Complexity Analysis

### How to Estimate Backtracking Complexity

1. **Identify the branching factor** (b): How many choices at each decision point?
2. **Identify the depth** (d): How many decisions before reaching a leaf?
3. **Upper bound**: O(b^d) but usually much less due to pruning

### Common Complexity Patterns

| Pattern | Branching | Depth | Complexity |
|---------|-----------|-------|-----------|
| Subsets | 2 (include/exclude) | n | O(2^n) |
| Permutations | n, n-1, n-2, ... | n | O(n!) |
| Combinations C(n,k) | variable | k | O(C(n,k)) |
| k-partitioning | k | n | O(k^n) |
| Grid traversal | 4 (directions) | m*n | O(4^(m*n)) but pruned |

### Tighter Analysis Method

For many problems, count the number of **leaves** (valid complete solutions) and multiply by the **cost per solution** (usually O(n) to copy):

- Subsets: 2^n leaves x O(n) per copy = O(n * 2^n)
- Permutations: n! leaves x O(n) per copy = O(n * n!)
- N-Queens: ~n! leaves (due to constraints) x O(n) = O(n * n!)

## Key Differences Between Templates

| Aspect | Subsets | Permutations | Combinations |
|--------|---------|--------------|--------------|
| Start index | Yes (i+1) | No (use `used[]`) | Yes (i+1) |
| Base case | Every node | Size == n | Size == k |
| Reuse elements? | No (i+1) | No (used[]) | Depends on problem |
| Order matters? | No | Yes | No |

## When Backtracking Becomes DP

If you notice **overlapping subproblems** in your recursion tree (same state reached multiple times), consider adding **memoization**:

```java
Map<String, List<String>> memo = new HashMap<>();

List<String> backtrack(String s, int start) {
    String key = String.valueOf(start);
    if (memo.containsKey(key)) return memo.get(key);

    // ... regular backtracking logic ...

    memo.put(key, results);
    return results;
}
```

This transforms backtracking into top-down DP. Classic example: Word Break II (LC 140).
