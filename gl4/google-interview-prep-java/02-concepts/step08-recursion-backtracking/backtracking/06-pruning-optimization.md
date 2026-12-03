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
```java
// WRONG: produces duplicate subsets
void backtrack(int[] nums, int start, List<Integer> current,
               List<List<Integer>> result) {
    result.add(new ArrayList<>(current));
    for (int i = start; i < nums.length; i++) {
        current.add(nums[i]);
        backtrack(nums, i + 1, current, result);
        current.remove(current.size() - 1);
    }
}
// Input: [1,2,2] -> Produces: [], [1], [1,2], [1,2,2], [1,2], [2], [2,2], [2]
//                    Duplicates: [1,2] appears twice, [2] appears twice
```

**After** (sort + skip):
```java
// CORRECT: sort first, then skip duplicates at same level
void backtrack(int[] nums, int start, List<Integer> current,
               List<List<Integer>> result) {
    result.add(new ArrayList<>(current));
    for (int i = start; i < nums.length; i++) {
        if (i > start && nums[i] == nums[i - 1]) continue; // SKIP
        current.add(nums[i]);
        backtrack(nums, i + 1, current, result);
        current.remove(current.size() - 1);
    }
}
// Input: [1,2,2] (sorted) -> Produces: [], [1], [1,2], [1,2,2], [2], [2,2]
//                             No duplicates!
```

**Performance impact**:
- Input: 20 elements with 10 pairs of duplicates
- Without skip: explores ~1,048,576 nodes
- With skip: explores ~59,049 nodes (reduction of ~17x)

### The Duplicate Skip Pattern for Different Problem Types

```java
// Subsets/Combinations: skip at same level
if (i > start && nums[i] == nums[i - 1]) continue;

// Permutations: skip if previous identical element not used
if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;

// Swap-based permutations: use a local set
Set<Integer> seen = new HashSet<>();
if (seen.contains(nums[i])) continue;
seen.add(nums[i]);
```

---

## Technique 2: Constraint Propagation

### Concept
When you make a choice, immediately propagate its effects to eliminate clearly impossible future choices. This is the heart of efficient constraint satisfaction.

### Example: Sudoku Solver

**Before** (basic backtracking):
```java
// Try all 9 digits for each empty cell, validate each
boolean solve(char[][] board) {
    for (int i = 0; i < 9; i++) {
        for (int j = 0; j < 9; j++) {
            if (board[i][j] == '.') {
                for (char c = '1'; c <= '9'; c++) {
                    if (isValid(board, i, j, c)) { // O(27) check each time
                        board[i][j] = c;
                        if (solve(board)) return true;
                        board[i][j] = '.';
                    }
                }
                return false;
            }
        }
    }
    return true;
}
// Validity check scans row (9) + col (9) + box (9) = 27 cells EVERY TIME
```

**After** (constraint propagation with precomputed sets):
```java
// Maintain sets of available digits for each row/col/box
// O(1) validity check, O(1) constraint update
boolean[][] rows = new boolean[9][10], cols = new boolean[9][10], boxes = new boolean[9][10];

boolean solve(char[][] board) {
    int[] cell = findMostConstrained(); // Pick cell with fewest options
    int r = cell[0], c = cell[1];
    if (r == -1) return true; // All filled

    int box = (r / 3) * 3 + c / 3;
    for (int num = 1; num <= 9; num++) {
        if (rows[r][num] || cols[c][num] || boxes[box][num]) continue; // O(1)!

        board[r][c] = (char) ('0' + num);
        rows[r][num] = cols[c][num] = boxes[box][num] = true;

        if (solve(board)) return true;

        board[r][c] = '.';
        rows[r][num] = cols[c][num] = boxes[box][num] = false;
    }
    return false;
}
```

**Performance impact**:
- Basic: ~100,000+ recursive calls for hard puzzles
- With constraint propagation: ~1,000-5,000 recursive calls
- With MCV heuristic added: ~100-500 recursive calls

### Constraint Propagation in N-Queens

```java
// Before: check all placed queens O(n) per check
boolean isValid(int[] queens, int row, int col) {
    for (int i = 0; i < row; i++) {
        if (queens[i] == col ||
            Math.abs(queens[i] - col) == Math.abs(i - row)) return false;
    }
    return true;
}

// After: O(1) check with precomputed constraint arrays
boolean[] cols = new boolean[n], diag1 = new boolean[2 * n], diag2 = new boolean[2 * n];
// Check: if (cols[col] || diag1[row-col+n] || diag2[row+col]) skip;
```

---

## Technique 3: Branch and Bound

### Concept
Maintain an upper or lower bound on the best solution achievable from the current state. If the bound proves the current branch cannot beat the best-known solution, prune it.

### Example: Combination Sum with Upper Bound

```java
// Finding combinations summing to target
// If sorted, once we exceed target, ALL subsequent elements will too
void backtrack(int[] nums, int target, int start,
               List<Integer> current, List<List<Integer>> result) {
    if (target == 0) { result.add(new ArrayList<>(current)); return; }

    for (int i = start; i < nums.length; i++) {
        if (nums[i] > target) break; // BOUND: sorted, so all i+1, i+2, ... also exceed

        current.add(nums[i]);
        backtrack(nums, target - nums[i], i + 1, current, result);
        current.remove(current.size() - 1);
    }
}
```

### Example: Partition to K Equal Sum Subsets

```java
// Before: try placing each number in any bucket
boolean backtrack(int[] nums, int[] buckets, int target, int idx) {
    if (idx == nums.length) return true;
    for (int i = 0; i < buckets.length; i++) {
        buckets[i] += nums[idx];
        if (buckets[i] <= target && backtrack(nums, buckets, target, idx + 1))
            return true;
        buckets[i] -= nums[idx];
    }
    return false;
}

// After: multiple bounds
boolean backtrack(int[] nums, int[] buckets, int target, int idx) {
    if (idx == nums.length) return true;

    Set<Integer> tried = new HashSet<>(); // Bound 1: same-sum buckets are equivalent
    for (int i = 0; i < buckets.length; i++) {
        if (buckets[i] + nums[idx] > target) continue;     // Bound 2: exceeds target
        if (!tried.add(buckets[i])) continue;               // Bound 3: skip equivalent

        buckets[i] += nums[idx];
        if (backtrack(nums, buckets, target, idx + 1)) return true;
        buckets[i] -= nums[idx];

        if (buckets[i] == 0) break; // Bound 4: empty bucket failed = all will fail
    }
    return false;
}
// Sort descending BEFORE calling - this is crucial for performance
// (int[] has no comparator sort: sort ascending, then reverse in place)
Arrays.sort(nums);
for (int l = 0, r = nums.length - 1; l < r; l++, r--) { int t = nums[l]; nums[l] = nums[r]; nums[r] = t; }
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
```java
void backtrack(String s, Set<String> dict, int start,
               List<String> path, List<String> result) {
    if (start == s.length()) {
        // join path into sentence
        result.add(String.join(" ", path));
        return;
    }
    for (int end = start + 1; end <= s.length(); end++) {
        String word = s.substring(start, end);
        if (dict.contains(word)) {
            path.add(word);
            backtrack(s, dict, end, path, result);
            path.remove(path.size() - 1);
        }
    }
}
// For s = "aaa...a" (n a's), dict = ["a", "aa", "aaa", ...], this is O(2^n)
```

**With memoization**:
```java
Map<Integer, List<String>> memo = new HashMap<>();

List<String> backtrack(String s, Set<String> dict, int start) {
    if (memo.containsKey(start)) return memo.get(start);

    List<String> result = new ArrayList<>();
    if (start == s.length()) {
        result.add("");
        return result;
    }

    for (int end = start + 1; end <= s.length(); end++) {
        String word = s.substring(start, end);
        if (!dict.contains(word)) continue;

        List<String> suffixes = backtrack(s, dict, end);
        for (String suffix : suffixes) {
            result.add(word + (suffix.isEmpty() ? "" : " " + suffix));
        }
    }

    memo.put(start, result);
    return result;
}
// Now each start position is computed only once
```

### Example: Stickers to Spell Word (LC 691)

Using bitmask to represent which characters are still needed:

```java
Map<String, Integer> memo = new HashMap<>();

int backtrack(int[][] stickerCounts, String remaining) {
    if (remaining.isEmpty()) return 0;
    if (memo.containsKey(remaining)) return memo.get(remaining);

    int result = Integer.MAX_VALUE;
    for (int[] sticker : stickerCounts) {
        // Only try stickers that have the first remaining character
        if (sticker[remaining.charAt(0) - 'a'] == 0) continue;

        // Apply sticker
        String next = applySticker(sticker, remaining);
        int sub = backtrack(stickerCounts, next);
        if (sub != -1) result = Math.min(result, sub + 1);
    }

    memo.put(remaining, (result == Integer.MAX_VALUE) ? -1 : result);
    return memo.get(remaining);
}
```

---

## Technique 5: Early Termination

### Return immediately when a solution is found (for existence problems):

```java
// Sudoku: only need one solution
boolean solve(char[][] board) {
    // ...
    if (solve(board)) return true; // PROPAGATE success immediately
    // ...
    return false;
}

// Word Search: only need to know if word exists
boolean exist(char[][] board, String word) {
    // ...
    if (dfs(board, word, i, j, 0)) return true; // Found! Stop all exploration
    // ...
}
```

### Count-based early termination:

```java
// K-th permutation: stop after finding k results
// (Java has no int& parameters: keep count and result as fields)
int count = 0;
void backtrack(/* ... */, int k) {
    if (count == k) return; // Done! No need to explore more

    if (isComplete()) {
        count++;
        if (count == k) result = current;
        return;
    }
    // ...
}
```

### Feasibility check before recursing:

```java
// Combinations: if remaining elements insufficient for target size
void backtrack(int n, int k, int start, List<Integer> current,
               List<List<Integer>> result) {
    // EARLY TERMINATION: not enough elements left
    if (n - start + 1 < k - current.size()) return;

    // ... regular logic
}
```

---

## Technique 6: Search Order Optimization

### Process most constrained first (fail-fast):

```java
// Partition to K Equal Sum: sort descending
// (int[]: Arrays.sort(nums) then reverse; or sort an Integer[] with Collections.reverseOrder())
Arrays.sort(nums);
for (int l = 0, r = nums.length - 1; l < r; l++, r--) { int t = nums[l]; nums[l] = nums[r]; nums[r] = t; }
// Why: Larger numbers have fewer valid placements, so we fail fast

// Sudoku: fill most constrained cell first (MCV heuristic)
// Why: Cell with 1 option -> no branching needed
// Cell with 9 options -> 9 branches (expensive)
```

### Process most common first (for counting problems):

```java
// Word Search II: start from cells that match rare first characters
// This reduces the number of starting points dramatically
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

```java
class Solution {
    // Precomputed constraints (Technique 2)
    List<Set<Integer>> rowSets, colSets, boxSets;

    void solve(int[][] board) {
        // Sort/order for fast failure (Technique 6)
        List<int[]> constrained = getMostConstrained(board);

        backtrack(board, constrained, 0);
    }

    boolean backtrack(int[][] board, List<int[]> order, int idx) {
        if (idx == order.size()) return true; // Technique 5: early termination

        int r = order.get(idx)[0], c = order.get(idx)[1];
        int box = (r / 3) * 3 + c / 3;

        for (int num = 1; num <= 9; num++) {
            // Technique 2: O(1) constraint check
            if (rowSets.get(r).contains(num) || colSets.get(c).contains(num) ||
                boxSets.get(box).contains(num)) continue;

            // Technique 3: bound check (if applicable)
            if (!canComplete(board, idx + 1)) continue;

            // Choose
            board[r][c] = num;
            rowSets.get(r).add(num);
            colSets.get(c).add(num);
            boxSets.get(box).add(num);

            // Explore
            if (backtrack(board, order, idx + 1)) return true; // Technique 5

            // Unchoose
            board[r][c] = 0;
            rowSets.get(r).remove(num); // Set<Integer>.remove(Object): autoboxes, removes the value
            colSets.get(c).remove(num);
            boxSets.get(box).remove(num);
        }

        return false;
    }
}
```
