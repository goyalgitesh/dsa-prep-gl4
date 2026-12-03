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

```cpp
class Solution {
public:
    vector<vector<int>> result;
    
    void backtrack(vector<int>& path, /* state parameters */) {
        // BASE CASE: When to add current path to result
        if (isComplete(path)) {
            result.push_back(path);
            return;
        }
        
        // ITERATE over choices available at this state
        for (int i = start; i < choices.size(); i++) {
            // PRUNE: Skip invalid choices
            if (!isValid(choices[i])) continue;
            
            // CHOOSE
            path.push_back(choices[i]);
            
            // EXPLORE
            backtrack(path, /* updated state */);
            
            // UNCHOOSE (backtrack)
            path.pop_back();
        }
    }
};
```

## Base Templates

### Template 1: Subsets (Include/Exclude at each position)

```cpp
// Generate all subsets of nums
// Key insight: At each index, we either include or exclude the element
// Time: O(2^n * n) - 2^n subsets, each takes O(n) to copy
// Space: O(n) recursion depth
class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        vector<vector<int>> result;
        vector<int> current;
        backtrack(nums, 0, current, result);
        return result;
    }
    
    void backtrack(vector<int>& nums, int start, vector<int>& current, 
                   vector<vector<int>>& result) {
        // Every node in the recursion tree is a valid subset
        result.push_back(current);
        
        for (int i = start; i < nums.size(); i++) {
            current.push_back(nums[i]);       // Choose
            backtrack(nums, i + 1, current, result); // Explore (i+1 prevents reuse)
            current.pop_back();                // Unchoose
        }
    }
};
```

### Template 2: Permutations (All orderings)

```cpp
// Generate all permutations of nums
// Key insight: At each position, try every unused element
// Time: O(n! * n) - n! permutations, each takes O(n) to copy
// Space: O(n)
class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> result;
        vector<int> current;
        vector<bool> used(nums.size(), false);
        backtrack(nums, used, current, result);
        return result;
    }
    
    void backtrack(vector<int>& nums, vector<bool>& used, 
                   vector<int>& current, vector<vector<int>>& result) {
        if (current.size() == nums.size()) {
            result.push_back(current);
            return;
        }
        
        for (int i = 0; i < nums.size(); i++) {
            if (used[i]) continue;           // Skip used elements
            
            used[i] = true;                  // Choose
            current.push_back(nums[i]);
            
            backtrack(nums, used, current, result); // Explore
            
            current.pop_back();              // Unchoose
            used[i] = false;
        }
    }
};
```

### Template 3: Combinations (Choose k from n)

```cpp
// Generate all combinations of k numbers from [1..n]
// Key insight: Like subsets but with a fixed size constraint
// Time: O(C(n,k) * k)
// Space: O(k)
class Solution {
public:
    vector<vector<int>> combine(int n, int k) {
        vector<vector<int>> result;
        vector<int> current;
        backtrack(n, k, 1, current, result);
        return result;
    }
    
    void backtrack(int n, int k, int start, vector<int>& current, 
                   vector<vector<int>>& result) {
        if (current.size() == k) {
            result.push_back(current);
            return;
        }
        
        // Pruning: need (k - current.size()) more elements
        // so i can go at most n - (k - current.size()) + 1
        for (int i = start; i <= n - (k - current.size()) + 1; i++) {
            current.push_back(i);            // Choose
            backtrack(n, k, i + 1, current, result); // Explore
            current.pop_back();              // Unchoose
        }
    }
};
```

### Template 4: Partitioning (Split string/array into valid parts)

```cpp
// Partition a string into valid parts
// Key insight: At each position, try all possible split lengths
// Time: O(2^n * n) in worst case
// Space: O(n)
class Solution {
public:
    vector<vector<string>> partition(string s) {
        vector<vector<string>> result;
        vector<string> current;
        backtrack(s, 0, current, result);
        return result;
    }
    
    void backtrack(string& s, int start, vector<string>& current, 
                   vector<vector<string>>& result) {
        if (start == s.size()) {
            result.push_back(current);
            return;
        }
        
        for (int end = start + 1; end <= s.size(); end++) {
            string part = s.substr(start, end - start);
            if (!isValid(part)) continue;    // Prune
            
            current.push_back(part);         // Choose
            backtrack(s, end, current, result); // Explore
            current.pop_back();              // Unchoose
        }
    }
    
    bool isValid(string& part) {
        // Problem-specific validation
        return true;
    }
};
```

## Pruning Strategies

Pruning is what separates efficient backtracking from brute-force enumeration.

### 1. Constraint-based Pruning
Skip choices that immediately violate constraints:
```cpp
if (sum + nums[i] > target) break; // If sorted, all subsequent will also exceed
```

### 2. Symmetry-based Pruning
Skip duplicate states caused by identical elements:
```cpp
sort(nums.begin(), nums.end());
if (i > start && nums[i] == nums[i-1]) continue; // Skip duplicates at same level
```

### 3. Feasibility Pruning
Check if remaining elements can still form a valid solution:
```cpp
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

```cpp
unordered_map<string, vector<string>> memo;

vector<string> backtrack(string s, int start) {
    string key = to_string(start);
    if (memo.count(key)) return memo[key];
    
    // ... regular backtracking logic ...
    
    memo[key] = results;
    return results;
}
```

This transforms backtracking into top-down DP. Classic example: Word Break II (LC 140).
