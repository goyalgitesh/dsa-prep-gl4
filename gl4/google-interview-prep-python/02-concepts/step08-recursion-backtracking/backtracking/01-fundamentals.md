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

```python
class Solution:
    def __init__(self):
        self.result = []

    def backtrack(self, path, *state):  # state parameters
        # BASE CASE: When to add current path to result
        if self.is_complete(path):
            self.result.append(path[:])  # copy! path is mutated later
            return

        # ITERATE over choices available at this state
        for i in range(start, len(choices)):
            # PRUNE: Skip invalid choices
            if not self.is_valid(choices[i]):
                continue

            # CHOOSE
            path.append(choices[i])

            # EXPLORE
            self.backtrack(path, *updated_state)

            # UNCHOOSE (backtrack)
            path.pop()
```

## Base Templates

### Template 1: Subsets (Include/Exclude at each position)

```python
# Generate all subsets of nums
# Key insight: At each index, we either include or exclude the element
# Time: O(2^n * n) - 2^n subsets, each takes O(n) to copy
# Space: O(n) recursion depth
class Solution:
    def subsets(self, nums: list[int]) -> list[list[int]]:
        result = []
        current = []
        self.backtrack(nums, 0, current, result)
        return result

    def backtrack(self, nums: list[int], start: int, current: list[int],
                  result: list[list[int]]) -> None:
        # Every node in the recursion tree is a valid subset
        result.append(current[:])

        for i in range(start, len(nums)):
            current.append(nums[i])                    # Choose
            self.backtrack(nums, i + 1, current, result)  # Explore (i+1 prevents reuse)
            current.pop()                              # Unchoose
```

### Template 2: Permutations (All orderings)

```python
# Generate all permutations of nums
# Key insight: At each position, try every unused element
# Time: O(n! * n) - n! permutations, each takes O(n) to copy
# Space: O(n)
class Solution:
    def permute(self, nums: list[int]) -> list[list[int]]:
        result = []
        current = []
        used = [False] * len(nums)
        self.backtrack(nums, used, current, result)
        return result

    def backtrack(self, nums: list[int], used: list[bool],
                  current: list[int], result: list[list[int]]) -> None:
        if len(current) == len(nums):
            result.append(current[:])
            return

        for i in range(len(nums)):
            if used[i]:
                continue                   # Skip used elements

            used[i] = True                 # Choose
            current.append(nums[i])

            self.backtrack(nums, used, current, result)  # Explore

            current.pop()                  # Unchoose
            used[i] = False
```

### Template 3: Combinations (Choose k from n)

```python
# Generate all combinations of k numbers from [1..n]
# Key insight: Like subsets but with a fixed size constraint
# Time: O(C(n,k) * k)
# Space: O(k)
class Solution:
    def combine(self, n: int, k: int) -> list[list[int]]:
        result = []
        current = []
        self.backtrack(n, k, 1, current, result)
        return result

    def backtrack(self, n: int, k: int, start: int, current: list[int],
                  result: list[list[int]]) -> None:
        if len(current) == k:
            result.append(current[:])
            return

        # Pruning: need (k - len(current)) more elements
        # so i can go at most n - (k - len(current)) + 1
        for i in range(start, n - (k - len(current)) + 2):
            current.append(i)                          # Choose
            self.backtrack(n, k, i + 1, current, result)  # Explore
            current.pop()                              # Unchoose
```

### Template 4: Partitioning (Split string/array into valid parts)

```python
# Partition a string into valid parts
# Key insight: At each position, try all possible split lengths
# Time: O(2^n * n) in worst case
# Space: O(n)
class Solution:
    def partition(self, s: str) -> list[list[str]]:
        result = []
        current = []
        self.backtrack(s, 0, current, result)
        return result

    def backtrack(self, s: str, start: int, current: list[str],
                  result: list[list[str]]) -> None:
        if start == len(s):
            result.append(current[:])
            return

        for end in range(start + 1, len(s) + 1):
            part = s[start:end]
            if not self.isValid(part):
                continue                   # Prune

            current.append(part)           # Choose
            self.backtrack(s, end, current, result)  # Explore
            current.pop()                  # Unchoose

    def isValid(self, part: str) -> bool:
        # Problem-specific validation
        return True
```

## Pruning Strategies

Pruning is what separates efficient backtracking from brute-force enumeration.

### 1. Constraint-based Pruning
Skip choices that immediately violate constraints:
```python
if sum_ + nums[i] > target:
    break  # If sorted, all subsequent will also exceed
```

### 2. Symmetry-based Pruning
Skip duplicate states caused by identical elements:
```python
nums.sort()
if i > start and nums[i] == nums[i - 1]:
    continue  # Skip duplicates at same level
```

### 3. Feasibility Pruning
Check if remaining elements can still form a valid solution:
```python
# If we need k elements but only have n-i left
if len(current) + (n - i) < k:
    return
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

```python
memo = {}  # start -> list of results

def backtrack(s: str, start: int) -> list[str]:
    key = start
    if key in memo:
        return memo[key]

    # ... regular backtracking logic ...

    memo[key] = results
    return results
```

This transforms backtracking into top-down DP. Classic example: Word Break II (LC 140).
