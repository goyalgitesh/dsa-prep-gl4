# 06 - Pruning & Optimization Techniques

## Why Pruning Matters

Backtracking explores a potentially exponential search space. Without pruning, even small inputs can be intractable. Effective pruning can reduce runtime by orders of magnitude.

**Example**: N-Queens on 8x8 board
- Without pruning: 8^8 = 16,777,216 states
- With column pruning: 8! = 40,320 states
- With column + diagonal pruning: ~15,720 states explored to find 92 solutions

---

## Technique 1: Sorting to Skip Duplicates

### Problem: Subsets II with duplicates

**Before** (no sorting, no duplicate handling):
```python
# WRONG: produces duplicate subsets
def backtrack(nums: list[int], start: int, current: list[int],
              result: list[list[int]]) -> None:
    result.append(current[:])
    for i in range(start, len(nums)):
        current.append(nums[i])
        backtrack(nums, i + 1, current, result)
        current.pop()
# Input: [1,2,2] -> Produces: [], [1], [1,2], [1,2,2], [1,2], [2], [2,2], [2]
#                    Duplicates: [1,2] appears twice, [2] appears twice
```

**After** (sort + skip):
```python
# CORRECT: sort first, then skip duplicates at same level
def backtrack(nums: list[int], start: int, current: list[int],
              result: list[list[int]]) -> None:
    result.append(current[:])
    for i in range(start, len(nums)):
        if i > start and nums[i] == nums[i - 1]:
            continue  # SKIP
        current.append(nums[i])
        backtrack(nums, i + 1, current, result)
        current.pop()
# Input: [1,2,2] (sorted) -> Produces: [], [1], [1,2], [1,2,2], [2], [2,2]
#                             No duplicates!
```

**Performance impact**:
- Input: 20 elements with 10 pairs of duplicates
- Without skip: explores ~1,048,576 nodes
- With skip: explores ~59,049 nodes (reduction of ~17x)

### The Duplicate Skip Pattern for Different Problem Types

```python
# Subsets/Combinations: skip at same level
if i > start and nums[i] == nums[i - 1]:
    continue

# Permutations: skip if previous identical element not used
if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:
    continue

# Swap-based permutations: use a local set
seen = set()
if nums[i] in seen:
    continue
seen.add(nums[i])
```

---

## Technique 2: Constraint Propagation

### Concept
When you make a choice, immediately propagate its effects to eliminate clearly impossible future choices. This is the heart of efficient constraint satisfaction.

### Example: Sudoku Solver

**Before** (basic backtracking):
```python
# Try all 9 digits for each empty cell, validate each
def solve(board: list[list[str]]) -> bool:
    for i in range(9):
        for j in range(9):
            if board[i][j] == '.':
                for c in "123456789":
                    if isValid(board, i, j, c):  # O(27) check each time
                        board[i][j] = c
                        if solve(board):
                            return True
                        board[i][j] = '.'
                return False
    return True
# Validity check scans row (9) + col (9) + box (9) = 27 cells EVERY TIME
```

**After** (constraint propagation with precomputed sets):
```python
# Maintain sets of available digits for each row/col/box
# O(1) validity check, O(1) constraint update
rows = [[False] * 10 for _ in range(9)]
cols = [[False] * 10 for _ in range(9)]
boxes = [[False] * 10 for _ in range(9)]

def solve(board: list[list[str]]) -> bool:
    r, c = findMostConstrained()  # Pick cell with fewest options
    if r == -1:
        return True  # All filled

    box = (r // 3) * 3 + c // 3
    for num in range(1, 10):
        if rows[r][num] or cols[c][num] or boxes[box][num]:
            continue  # O(1)!

        board[r][c] = str(num)
        rows[r][num] = cols[c][num] = boxes[box][num] = True

        if solve(board):
            return True

        board[r][c] = '.'
        rows[r][num] = cols[c][num] = boxes[box][num] = False
    return False
```

**Performance impact**:
- Basic: ~100,000+ recursive calls for hard puzzles
- With constraint propagation: ~1,000-5,000 recursive calls
- With MCV heuristic added: ~100-500 recursive calls

### Constraint Propagation in N-Queens

```python
# Before: check all placed queens O(n) per check
def isValid(queens: list[int], row: int, col: int) -> bool:
    for i in range(row):
        if (queens[i] == col or
                abs(queens[i] - col) == abs(i - row)):
            return False
    return True

# After: O(1) check with precomputed constraint arrays
cols = [False] * n
diag1 = [False] * (2 * n)
diag2 = [False] * (2 * n)
# Check: if cols[col] or diag1[row - col + n] or diag2[row + col]: skip
```

---

## Technique 3: Branch and Bound

### Concept
Maintain an upper or lower bound on the best solution achievable from the current state. If the bound proves the current branch cannot beat the best-known solution, prune it.

### Example: Combination Sum with Upper Bound

```python
# Finding combinations summing to target
# If sorted, once we exceed target, ALL subsequent elements will too
def backtrack(nums: list[int], target: int, start: int,
              current: list[int], result: list[list[int]]) -> None:
    if target == 0:
        result.append(current[:])
        return

    for i in range(start, len(nums)):
        if nums[i] > target:
            break  # BOUND: sorted, so all i+1, i+2, ... also exceed

        current.append(nums[i])
        backtrack(nums, target - nums[i], i + 1, current, result)
        current.pop()
```

### Example: Partition to K Equal Sum Subsets

```python
# Before: try placing each number in any bucket
def backtrack(nums: list[int], buckets: list[int], target: int, idx: int) -> bool:
    if idx == len(nums):
        return True
    for i in range(len(buckets)):
        buckets[i] += nums[idx]
        if buckets[i] <= target and backtrack(nums, buckets, target, idx + 1):
            return True
        buckets[i] -= nums[idx]
    return False

# After: multiple bounds
def backtrack(nums: list[int], buckets: list[int], target: int, idx: int) -> bool:
    if idx == len(nums):
        return True

    tried = set()  # Bound 1: same-sum buckets are equivalent
    for i in range(len(buckets)):
        if buckets[i] + nums[idx] > target:
            continue                  # Bound 2: exceeds target
        if buckets[i] in tried:
            continue                  # Bound 3: skip equivalent
        tried.add(buckets[i])

        buckets[i] += nums[idx]
        if backtrack(nums, buckets, target, idx + 1):
            return True
        buckets[i] -= nums[idx]

        if buckets[i] == 0:
            break  # Bound 4: empty bucket failed = all will fail
    return False

# Sort descending BEFORE calling - this is crucial for performance
nums.sort(reverse=True)
```

**Performance comparison** (nums = [4,3,2,3,5,2,1], k=4):
- Without bounds: ~16,384 recursive calls
- With all bounds + sorting: ~47 recursive calls

---

## Technique 4: Memoization (When Backtracking Meets DP)

### When to Add Memoization

Memoization helps when:
1. Same state can be reached via different paths
2. The answer from a state doesn't depend on how you got there
3. The state can be efficiently encoded as a key

### Example: Word Break II (LC 140)

**Without memoization** (can be exponential):
```python
def backtrack(s: str, dict_: set[str], start: int,
              path: list[str], result: list[str]) -> None:
    if start == len(s):
        # join path into sentence
        result.append(" ".join(path))
        return
    for end in range(start + 1, len(s) + 1):
        word = s[start:end]
        if word in dict_:
            path.append(word)
            backtrack(s, dict_, end, path, result)
            path.pop()
# For s = "aaa...a" (n a's), dict = ["a", "aa", "aaa", ...], this is O(2^n)
```

**With memoization**:
```python
memo = {}  # start -> list of sentences

def backtrack(s: str, dict_: set[str], start: int) -> list[str]:
    if start in memo:
        return memo[start]

    result = []
    if start == len(s):
        result.append("")
        return result

    for end in range(start + 1, len(s) + 1):
        word = s[start:end]
        if word not in dict_:
            continue

        suffixes = backtrack(s, dict_, end)
        for suffix in suffixes:
            result.append(word + (" " + suffix if suffix else ""))

    memo[start] = result
    return result
# Now each start position is computed only once
```

### Example: Stickers to Spell Word (LC 691)

Using bitmask to represent which characters are still needed:

```python
memo = {}  # remaining string -> min stickers

def backtrack(stickerCounts: list[list[int]], remaining: str) -> int:
    if not remaining:
        return 0
    if remaining in memo:
        return memo[remaining]

    result = math.inf
    for sticker in stickerCounts:
        # Only try stickers that have the first remaining character
        if sticker[ord(remaining[0]) - ord('a')] == 0:
            continue

        # Apply sticker
        nxt = applySticker(sticker, remaining)
        sub = backtrack(stickerCounts, nxt)
        if sub != -1:
            result = min(result, sub + 1)

    memo[remaining] = -1 if result == math.inf else result
    return memo[remaining]
```

---

## Technique 5: Early Termination

### Return immediately when a solution is found (for existence problems):

```python
# Sudoku: only need one solution
def solve(board):
    # ...
    if solve(board):
        return True  # PROPAGATE success immediately
    # ...
    return False

# Word Search: only need to know if word exists
def exist(board, word):
    # ...
    if dfs(board, word, i, j, 0):
        return True  # Found! Stop all exploration
    # ...
```

### Count-based early termination:

```python
# K-th permutation: stop after finding k results
# (count is a mutable holder, e.g. a one-element list or an attribute, since ints are immutable)
def backtrack(*args, count, k):
    if count[0] == k:
        return  # Done! No need to explore more

    if isComplete():
        count[0] += 1
        if count[0] == k:
            result = current[:]
        return
    # ...
```

### Feasibility check before recursing:

```python
# Combinations: if remaining elements insufficient for target size
def backtrack(n: int, k: int, start: int, current: list[int],
              result: list[list[int]]) -> None:
    # EARLY TERMINATION: not enough elements left
    if n - start + 1 < k - len(current):
        return

    # ... regular logic
```

---

## Technique 6: Search Order Optimization

### Process most constrained first (fail-fast):

```python
# Partition to K Equal Sum: sort descending
nums.sort(reverse=True)
# Why: Larger numbers have fewer valid placements, so we fail fast

# Sudoku: fill most constrained cell first (MCV heuristic)
# Why: Cell with 1 option -> no branching needed
# Cell with 9 options -> 9 branches (expensive)
```

### Process most common first (for counting problems):

```python
# Word Search II: start from cells that match rare first characters
# This reduces the number of starting points dramatically
```

---

## Before/After Performance Summary

| Problem | Technique | Before | After | Speedup |
|---------|-----------|--------|-------|---------|
| Subsets II (20 elements) | Sort + skip duplicates | 2^20 = 1M nodes | ~59K nodes | 17x |
| N-Queens (8) | Column + diagonal arrays | 16.7M checks | 15.7K nodes | 1000x |
| Sudoku (hard) | Constraint propagation + MCV | 100K+ calls | 100-500 calls | 200-1000x |
| K-Partition (16 elements) | Sort desc + all bounds | TLE | ~50 calls | 300x+ |
| Combination Sum | Sorted + break on exceed | exponential | linear pruning | varies |

---

## Decision Matrix: Which Optimization to Apply

```
Problem has duplicates in input?
  YES -> Sort + skip duplicates (Technique 1)
  
Problem has constraints (row/col/box/sum)?
  YES -> Precompute constraint sets for O(1) check (Technique 2)
  
Problem has a target/budget?
  YES -> Sort for early break, bound checking (Technique 3)
  
Same state reachable via multiple paths?
  YES -> Add memoization (Technique 4)
  
Only need one solution / first k solutions?
  YES -> Early termination (Technique 5)
  
Branching factor varies by decision?
  YES -> Process most constrained first (Technique 6)
```

---

## Code Template: Maximum Optimization Backtracking

```python
class Solution:
    def __init__(self):
        # Precomputed constraints (Technique 2)
        self.rowSets = [set() for _ in range(9)]
        self.colSets = [set() for _ in range(9)]
        self.boxSets = [set() for _ in range(9)]

    def solve(self, board: list[list[int]]) -> None:
        # Sort/order for fast failure (Technique 6)
        constrained = self.getMostConstrained(board)

        self.backtrack(board, constrained, 0)

    def backtrack(self, board: list[list[int]], order: list[tuple[int, int]], idx: int) -> bool:
        if idx == len(order):
            return True  # Technique 5: early termination

        r, c = order[idx]
        box = (r // 3) * 3 + c // 3

        for num in range(1, 10):
            # Technique 2: O(1) constraint check
            if (num in self.rowSets[r] or num in self.colSets[c] or
                    num in self.boxSets[box]):
                continue

            # Technique 3: bound check (if applicable)
            if not self.canComplete(board, idx + 1):
                continue

            # Choose
            board[r][c] = num
            self.rowSets[r].add(num)
            self.colSets[c].add(num)
            self.boxSets[box].add(num)

            # Explore
            if self.backtrack(board, order, idx + 1):
                return True  # Technique 5

            # Unchoose
            board[r][c] = 0
            self.rowSets[r].remove(num)
            self.colSets[c].remove(num)
            self.boxSets[box].remove(num)

        return False
```
