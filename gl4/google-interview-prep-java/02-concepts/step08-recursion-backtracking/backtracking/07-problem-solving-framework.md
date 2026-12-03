# 07 - Problem Solving Framework

## The 5-Step Process for Any Backtracking Problem

### Step 1: Identify if Backtracking Applies

**Signals that indicate backtracking**:
- "Find ALL valid ..."
- "Generate all ..."
- "List every possible ..."
- "Return all combinations/permutations/subsets ..."
- "Count the number of ways ..." (small N)
- Constraint satisfaction (Sudoku, N-Queens)
- Partitioning with validity constraints

**Signals that indicate NOT backtracking** (use DP/Greedy instead):
- "Find the optimal/minimum/maximum ..."
- "Count ways ..." with large N (10^5+)
- "Find shortest path ..." (use BFS)
- Overlapping subproblems with no need to enumerate

### Step 2: Define the State

Ask yourself: **"What information do I need to make the next decision?"**

| Problem | State |
|---------|-------|
| Subsets | (start_index, current_subset) |
| Permutations | (used_array, current_permutation) |
| N-Queens | (current_row, occupied_cols, occupied_diagonals) |
| Sudoku | (next_empty_cell, board_configuration) |
| Combination Sum | (start_index, remaining_sum, current_combination) |
| Word Break II | (start_position, current_sentence) |
| Palindrome Partition | (start_position, current_partition) |

### Step 3: Identify the Choices

Ask yourself: **"At each state, what are my options?"**

| Problem | Choices at each state |
|---------|----------------------|
| Subsets | Include or exclude element at index |
| Permutations | Any unused element |
| N-Queens | Any non-attacked column in current row |
| Sudoku | Any valid digit (1-9) for current cell |
| Combination Sum | Any candidate from start index onward |
| Word Break II | Any dictionary word matching from current position |
| Generate Parentheses | '(' if open < n, ')' if close < open |

### Step 4: Define Constraints and Pruning

Ask yourself: **"When should I NOT explore a choice?"**

```
Constraint Checklist:
[ ] Element reuse: Can I use an element more than once?
[ ] Order: Does the order of elements matter?
[ ] Duplicates: Does the input have duplicates? How to avoid duplicate results?
[ ] Size: Is there a fixed size for the result?
[ ] Sum/Target: Is there a numerical constraint?
[ ] Validity: What makes a partial solution invalid?
[ ] Remaining: Can remaining elements satisfy the constraint?
```

### Step 5: Define the Base Case

Ask yourself: **"When is a solution complete?"**

| Problem | Base Case | Action |
|---------|-----------|--------|
| Subsets | Every node (no explicit base) | Add to result at every level |
| Permutations | current.size() == n | Add to result |
| N-Queens | row == n | Add board to result |
| Sudoku | No empty cells | Return true |
| Combination Sum | remaining == 0 | Add to result |
| Word Break II | start == s.length() | Join path, add to result |
| Generate Parentheses | current.size() == 2*n | Add to result |

---

## Template for Thinking Through Any Problem

```
PROBLEM: [Problem statement]

1. TYPE: Is this subsets/permutations/combinations/partitioning/constraint?

2. STATE:
   - What parameters define my current position in the search tree?
   - Parameters: _______________

3. CHOICES:
   - What can I pick at each decision point?
   - Iterator: for (int i = ___; i < ___; i++)

4. CONSTRAINTS:
   - What makes a choice invalid? 
   - Pruning conditions: if (___) continue/break;

5. BASE CASE:
   - When is the solution complete?
   - Condition: if (___)  { result.add(new ArrayList<>(current)); return; }

6. CHOOSE-EXPLORE-UNCHOOSE:
   - Choose: [what to modify]
   - Recurse: backtrack(___);
   - Unchoose: [what to restore]

7. OPTIMIZATION:
   - Can I sort for pruning?
   - Can I precompute constraints?
   - Does memoization apply?
```

---

## Worked Example: Apply Framework to LC 90 (Subsets II)

```
PROBLEM: Given nums with possible duplicates, return all unique subsets.

1. TYPE: Subsets (with duplicates)

2. STATE:
   - start: which index we're considering from
   - current: the subset built so far
   - Parameters: (nums, start, current, result)

3. CHOICES:
   - At each level, pick any element from index 'start' to end
   - Iterator: for (int i = start; i < nums.length; i++)

4. CONSTRAINTS:
   - No duplicate subsets
   - Pruning: sort + skip if (i > start && nums[i] == nums[i-1])

5. BASE CASE:
   - Every node is a valid subset (no explicit base case needed)
   - Just add a copy of current to result at the start of each call

6. CHOOSE-EXPLORE-UNCHOOSE:
   - Choose: current.add(nums[i])
   - Recurse: backtrack(nums, i+1, current, result)
   - Unchoose: current.remove(current.size() - 1)

7. OPTIMIZATION:
   - Sort the array first (required for duplicate skipping)
   - No memoization needed (each path is unique after dedup)
```

---

## Common Mistakes and How to Fix Them

### Mistake 1: Forgetting to Unchoose

```java
// BUG: Never removes elements from current!
void backtrack(int[] nums, int start, List<Integer> current,
               List<List<Integer>> result) {
    result.add(new ArrayList<>(current));
    for (int i = start; i < nums.length; i++) {
        current.add(nums[i]);
        backtrack(nums, i + 1, current, result);
        // MISSING: current.remove(current.size() - 1);  <-- elements accumulate forever
    }
}
```

**Fix**: Always pair every "choose" with an "unchoose" after recursion.

**Symptom**: Results contain too many elements, growing without bound.

### Mistake 2: Wrong Duplicate Handling

```java
// BUG: Using i > 0 instead of i > start
for (int i = start; i < nums.length; i++) {
    if (i > 0 && nums[i] == nums[i - 1]) continue; // WRONG!
    // This prevents using IDENTICAL elements even at DIFFERENT levels
    // e.g., for [1,2,2], we'd never include the second 2 anywhere
}

// FIX: Use i > start
for (int i = start; i < nums.length; i++) {
    if (i > start && nums[i] == nums[i - 1]) continue; // CORRECT!
    // This only prevents choosing duplicates at the SAME level
}
```

**Symptom**: Missing valid results that include duplicate elements.

### Mistake 3: Wrong Base Case

```java
// BUG: For Combination Sum, checking size instead of remaining sum
void backtrack(int[] nums, int remaining, int start,
               List<Integer> current, List<List<Integer>> result) {
    if (current.size() == nums.length) {  // WRONG! Size isn't the constraint
        result.add(new ArrayList<>(current));
        return;
    }
    // ...
}

// FIX: Check the actual constraint
void backtrack(int[] nums, int remaining, int start,
               List<Integer> current, List<List<Integer>> result) {
    if (remaining == 0) {  // CORRECT! Sum reached target
        result.add(new ArrayList<>(current));
        return;
    }
    if (remaining < 0) return; // Also need this guard
    // ...
}
```

**Symptom**: Either no results (never hits wrong base case) or infinite recursion.

### Mistake 4: Modifying State Outside Choose-Unchoose

```java
// BUG: Modifying input array without restoring
void backtrack(char[][] board, String word, int r, int c, int idx) {
    if (idx == word.length()) { found = true; return; }
    if (board[r][c] != word.charAt(idx)) return;

    board[r][c] = '#'; // Mark visited
    // explore neighbors...
    // MISSING: board[r][c] = original;  <-- board is permanently corrupted
}
```

**Symptom**: First call might work, subsequent calls fail because state is corrupted.

### Mistake 5: Not Handling "Use Each Element Once" vs "Unlimited Use"

```java
// For Combination Sum I (unlimited use):
backtrack(nums, remaining - nums[i], i, current, result);     // Pass i

// For Combination Sum II (use once):
backtrack(nums, remaining - nums[i], i + 1, current, result); // Pass i+1

// Getting this wrong is a common source of bugs:
// i instead of i+1 = infinite recursion (keeps picking same element)
// i+1 instead of i = misses valid solutions with repeated elements
```

### Mistake 6: Permutation - Confusing used[] with start index

```java
// BUG: Using start index for permutations
void backtrack(int[] nums, int start, List<Integer> current, ...) {
    for (int i = start; i < nums.length; i++) { // WRONG for permutations!
        // This generates combinations, not permutations!
        // [1,2] but never [2,1]
    }
}

// FIX: Use used[] array, iterate from 0 every time
void backtrack(int[] nums, boolean[] used, List<Integer> current, ...) {
    for (int i = 0; i < nums.length; i++) { // Start from 0 always
        if (used[i]) continue;
        // This allows any unused element at any position
    }
}
```

**Key insight**: 
- `start` index -> order doesn't matter (subsets, combinations)
- `used[]` array -> order matters (permutations)

### Mistake 7: String Concatenation in Hot Path

```java
// SLOW: Creating new string every recursive call
// (Java Strings are immutable, so every concatenation copies: O(n))
void backtrack(String s, int start) {
    // ...
    backtrack(s + "(", start + 1); // Another copy + concatenation
}

// FAST: Modify in place, then restore
void backtrack(StringBuilder s, int start) { // StringBuilder is passed by reference
    s.append('(');                    // O(1) amortized
    backtrack(s, start + 1);
    s.deleteCharAt(s.length() - 1);   // O(1)
}
```

---

## Interview Checklist

Before coding, confirm with interviewer:
```
[ ] "Can the input contain duplicates?" (determines dedup strategy)
[ ] "Can elements be reused?" (determines i vs i+1)
[ ] "Do you want ALL solutions or just ONE?" (determines early termination)
[ ] "What's the input size?" (determines if pruning is sufficient or need DP)
[ ] "Is there a specific order for the output?" (determines if sorting needed)
```

While coding:
```
[ ] Sorted input (if needed for pruning/dedup)
[ ] Correct loop bounds (start to n? 0 to n with used[]?)
[ ] Duplicate skip condition correct (i > start? i > 0? !used[i-1]?)
[ ] Every choose has matching unchoose
[ ] Base case is correct and reachable
[ ] No integer overflow for sum-based problems
```

After coding:
```
[ ] Dry-run with small example
[ ] Verify edge cases: empty input, single element, all duplicates
[ ] State time/space complexity
[ ] Mention possible optimizations if asked
```

---

## Quick Decision Tree for Problem Type

```
Does order of elements matter?
├── YES: PERMUTATIONS
│   └── Has duplicates?
│       ├── YES: Sort + used[] + !used[i-1] skip
│       └── NO: Swap-based or used[] basic
└── NO: SUBSETS/COMBINATIONS
    ├── Fixed size k?
    │   ├── YES: COMBINATIONS
    │   │   └── Element reuse?
    │   │       ├── YES: pass i (Combo Sum I)
    │   │       └── NO: pass i+1 (Combo Sum II, III)
    │   └── NO: SUBSETS
    │       └── Has duplicates?
    │           ├── YES: Sort + i>start skip
    │           └── NO: Basic subset template
    └── Is it partitioning?
        └── YES: PARTITION
            └── Try all split points from current position
```
