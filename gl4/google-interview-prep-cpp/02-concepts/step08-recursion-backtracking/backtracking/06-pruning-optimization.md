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
```cpp
// WRONG: produces duplicate subsets
void backtrack(vector<int>& nums, int start, vector<int>& current,
               vector<vector<int>>& result) {
    result.push_back(current);
    for (int i = start; i < nums.size(); i++) {
        current.push_back(nums[i]);
        backtrack(nums, i + 1, current, result);
        current.pop_back();
    }
}
// Input: [1,2,2] -> Produces: [], [1], [1,2], [1,2,2], [1,2], [2], [2,2], [2]
//                    Duplicates: [1,2] appears twice, [2] appears twice
```

**After** (sort + skip):
```cpp
// CORRECT: sort first, then skip duplicates at same level
void backtrack(vector<int>& nums, int start, vector<int>& current,
               vector<vector<int>>& result) {
    result.push_back(current);
    for (int i = start; i < nums.size(); i++) {
        if (i > start && nums[i] == nums[i - 1]) continue; // SKIP
        current.push_back(nums[i]);
        backtrack(nums, i + 1, current, result);
        current.pop_back();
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

```cpp
// Subsets/Combinations: skip at same level
if (i > start && nums[i] == nums[i-1]) continue;

// Permutations: skip if previous identical element not used
if (i > 0 && nums[i] == nums[i-1] && !used[i-1]) continue;

// Swap-based permutations: use a local set
unordered_set<int> seen;
if (seen.count(nums[i])) continue;
seen.insert(nums[i]);
```

---

## Technique 2: Constraint Propagation

### Concept
When you make a choice, immediately propagate its effects to eliminate clearly impossible future choices. This is the heart of efficient constraint satisfaction.

### Example: Sudoku Solver

**Before** (basic backtracking):
```cpp
// Try all 9 digits for each empty cell, validate each
bool solve(vector<vector<char>>& board) {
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
```cpp
// Maintain sets of available digits for each row/col/box
// O(1) validity check, O(1) constraint update
bool rows[9][10] = {}, cols[9][10] = {}, boxes[9][10] = {};

bool solve(vector<vector<char>>& board) {
    auto [r, c] = findMostConstrained(); // Pick cell with fewest options
    if (r == -1) return true; // All filled
    
    int box = (r/3)*3 + c/3;
    for (int num = 1; num <= 9; num++) {
        if (rows[r][num] || cols[c][num] || boxes[box][num]) continue; // O(1)!
        
        board[r][c] = '0' + num;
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

```cpp
// Before: check all placed queens O(n) per check
bool isValid(vector<int>& queens, int row, int col) {
    for (int i = 0; i < row; i++) {
        if (queens[i] == col || 
            abs(queens[i] - col) == abs(i - row)) return false;
    }
    return true;
}

// After: O(1) check with precomputed constraint arrays
vector<bool> cols(n), diag1(2*n), diag2(2*n);
// Check: if (cols[col] || diag1[row-col+n] || diag2[row+col]) skip;
```

---

## Technique 3: Branch and Bound

### Concept
Maintain an upper or lower bound on the best solution achievable from the current state. If the bound proves the current branch cannot beat the best-known solution, prune it.

### Example: Combination Sum with Upper Bound

```cpp
// Finding combinations summing to target
// If sorted, once we exceed target, ALL subsequent elements will too
void backtrack(vector<int>& nums, int target, int start, 
               vector<int>& current, vector<vector<int>>& result) {
    if (target == 0) { result.push_back(current); return; }
    
    for (int i = start; i < nums.size(); i++) {
        if (nums[i] > target) break; // BOUND: sorted, so all i+1, i+2, ... also exceed
        
        current.push_back(nums[i]);
        backtrack(nums, target - nums[i], i + 1, current, result);
        current.pop_back();
    }
}
```

### Example: Partition to K Equal Sum Subsets

```cpp
// Before: try placing each number in any bucket
bool backtrack(vector<int>& nums, vector<int>& buckets, int target, int idx) {
    if (idx == nums.size()) return true;
    for (int i = 0; i < buckets.size(); i++) {
        buckets[i] += nums[idx];
        if (buckets[i] <= target && backtrack(nums, buckets, target, idx + 1))
            return true;
        buckets[i] -= nums[idx];
    }
    return false;
}

// After: multiple bounds
bool backtrack(vector<int>& nums, vector<int>& buckets, int target, int idx) {
    if (idx == nums.size()) return true;
    
    unordered_set<int> tried; // Bound 1: same-sum buckets are equivalent
    for (int i = 0; i < buckets.size(); i++) {
        if (buckets[i] + nums[idx] > target) continue;     // Bound 2: exceeds target
        if (tried.count(buckets[i])) continue;              // Bound 3: skip equivalent
        tried.insert(buckets[i]);
        
        buckets[i] += nums[idx];
        if (backtrack(nums, buckets, target, idx + 1)) return true;
        buckets[i] -= nums[idx];
        
        if (buckets[i] == 0) break; // Bound 4: empty bucket failed = all will fail
    }
    return false;
}
// Sort descending BEFORE calling - this is crucial for performance
sort(nums.rbegin(), nums.rend());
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
```cpp
void backtrack(string& s, unordered_set<string>& dict, int start,
               vector<string>& path, vector<string>& result) {
    if (start == s.size()) {
        // join path into sentence
        result.push_back(join(path));
        return;
    }
    for (int end = start + 1; end <= s.size(); end++) {
        string word = s.substr(start, end - start);
        if (dict.count(word)) {
            path.push_back(word);
            backtrack(s, dict, end, path, result);
            path.pop_back();
        }
    }
}
// For s = "aaa...a" (n a's), dict = ["a", "aa", "aaa", ...], this is O(2^n)
```

**With memoization**:
```cpp
unordered_map<int, vector<string>> memo;

vector<string> backtrack(string& s, unordered_set<string>& dict, int start) {
    if (memo.count(start)) return memo[start];
    
    vector<string> result;
    if (start == s.size()) {
        result.push_back("");
        return result;
    }
    
    for (int end = start + 1; end <= s.size(); end++) {
        string word = s.substr(start, end - start);
        if (!dict.count(word)) continue;
        
        auto suffixes = backtrack(s, dict, end);
        for (auto& suffix : suffixes) {
            result.push_back(word + (suffix.empty() ? "" : " " + suffix));
        }
    }
    
    memo[start] = result;
    return result;
}
// Now each start position is computed only once
```

### Example: Stickers to Spell Word (LC 691)

Using bitmask to represent which characters are still needed:

```cpp
unordered_map<string, int> memo;

int backtrack(vector<vector<int>>& stickerCounts, string remaining) {
    if (remaining.empty()) return 0;
    if (memo.count(remaining)) return memo[remaining];
    
    int result = INT_MAX;
    for (auto& sticker : stickerCounts) {
        // Only try stickers that have the first remaining character
        if (sticker[remaining[0] - 'a'] == 0) continue;
        
        // Apply sticker
        string next = applySticker(sticker, remaining);
        int sub = backtrack(stickerCounts, next);
        if (sub != -1) result = min(result, sub + 1);
    }
    
    memo[remaining] = (result == INT_MAX) ? -1 : result;
    return memo[remaining];
}
```

---

## Technique 5: Early Termination

### Return immediately when a solution is found (for existence problems):

```cpp
// Sudoku: only need one solution
bool solve(board) {
    // ...
    if (solve(board)) return true; // PROPAGATE success immediately
    // ...
    return false;
}

// Word Search: only need to know if word exists
bool exist(board, word) {
    // ...
    if (dfs(board, word, i, j, 0)) return true; // Found! Stop all exploration
    // ...
}
```

### Count-based early termination:

```cpp
// K-th permutation: stop after finding k results
void backtrack(/* ... */, int& count, int k) {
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

```cpp
// Combinations: if remaining elements insufficient for target size
void backtrack(int n, int k, int start, vector<int>& current, 
               vector<vector<int>>& result) {
    // EARLY TERMINATION: not enough elements left
    if (n - start + 1 < k - (int)current.size()) return;
    
    // ... regular logic
}
```

---

## Technique 6: Search Order Optimization

### Process most constrained first (fail-fast):

```cpp
// Partition to K Equal Sum: sort descending
sort(nums.rbegin(), nums.rend());
// Why: Larger numbers have fewer valid placements, so we fail fast

// Sudoku: fill most constrained cell first (MCV heuristic)
// Why: Cell with 1 option -> no branching needed
// Cell with 9 options -> 9 branches (expensive)
```

### Process most common first (for counting problems):

```cpp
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

```cpp
class Solution {
public:
    // Precomputed constraints (Technique 2)
    vector<unordered_set<int>> rowSets, colSets, boxSets;
    
    void solve(vector<vector<int>>& board) {
        // Sort/order for fast failure (Technique 6)
        auto constrained = getMostConstrained(board);
        
        backtrack(board, constrained, 0);
    }
    
    bool backtrack(vector<vector<int>>& board, vector<pair<int,int>>& order, int idx) {
        if (idx == order.size()) return true; // Technique 5: early termination
        
        auto [r, c] = order[idx];
        int box = (r/3)*3 + c/3;
        
        for (int num = 1; num <= 9; num++) {
            // Technique 2: O(1) constraint check
            if (rowSets[r].count(num) || colSets[c].count(num) || 
                boxSets[box].count(num)) continue;
            
            // Technique 3: bound check (if applicable)
            if (!canComplete(board, idx + 1)) continue;
            
            // Choose
            board[r][c] = num;
            rowSets[r].insert(num);
            colSets[c].insert(num);
            boxSets[box].insert(num);
            
            // Explore
            if (backtrack(board, order, idx + 1)) return true; // Technique 5
            
            // Unchoose
            board[r][c] = 0;
            rowSets[r].erase(num);
            colSets[c].erase(num);
            boxSets[box].erase(num);
        }
        
        return false;
    }
};
```
