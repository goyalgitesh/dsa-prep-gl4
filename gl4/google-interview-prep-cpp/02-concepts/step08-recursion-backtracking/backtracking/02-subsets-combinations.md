# 02 - Subsets & Combinations

## Problem 1: Subsets (LC 78)

**Problem**: Given an integer array `nums` of unique elements, return all possible subsets.

**Key Insight**: At each index, we decide to include or skip the current element. The `start` parameter ensures we only look forward, preventing duplicates.

**Recursion Tree** (nums = [1,2,3]):
```
                    []
           /        |         \
         [1]       [2]       [3]
        /    \      |
     [1,2]  [1,3] [2,3]
       |
    [1,2,3]
```
Every node is a valid subset. Total nodes = 2^n = 8.

```cpp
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
        result.push_back(current); // Every partial solution is a valid subset
        
        for (int i = start; i < nums.size(); i++) {
            current.push_back(nums[i]);
            backtrack(nums, i + 1, current, result);
            current.pop_back();
        }
    }
};
// Time: O(n * 2^n), Space: O(n) for recursion stack
```

---

## Problem 2: Subsets II (LC 90)

**Problem**: Given an integer array `nums` that may contain duplicates, return all possible subsets without duplicate subsets.

**Key Insight**: Sort the array first. At each recursion level, skip elements that are the same as the previous element at that level. This prevents generating duplicate subsets.

**Why sorting works**: After sorting, duplicates are adjacent. If we've already explored a subtree starting with `nums[i]`, starting another subtree with the same value at the same position in the recursion would produce identical results.

```cpp
class Solution {
public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        vector<vector<int>> result;
        vector<int> current;
        sort(nums.begin(), nums.end()); // CRITICAL: sort to group duplicates
        backtrack(nums, 0, current, result);
        return result;
    }
    
    void backtrack(vector<int>& nums, int start, vector<int>& current, 
                   vector<vector<int>>& result) {
        result.push_back(current);
        
        for (int i = start; i < nums.size(); i++) {
            // Skip duplicates at the SAME recursion level
            // i > start means we've already processed one element at this level
            if (i > start && nums[i] == nums[i - 1]) continue;
            
            current.push_back(nums[i]);
            backtrack(nums, i + 1, current, result);
            current.pop_back();
        }
    }
};
// Time: O(n * 2^n), Space: O(n)
```

**Dry-run** (nums = [1,2,2]):
```
Sorted: [1, 2, 2]

Level 0: start=0
  i=0: pick 1 -> [1]
    Level 1: start=1
      i=1: pick 2 -> [1,2]
        Level 2: start=2
          i=2: pick 2 -> [1,2,2] => ADD
        pop -> [1,2]  => ADD at level 2 start
      i=2: nums[2]==nums[1] and i>start(1), SKIP
      pop -> [1]      => ADD at level 1 start
  i=1: pick 2 -> [2]
    Level 1: start=2
      i=2: pick 2 -> [2,2] => ADD
    pop -> [2]        => ADD
  i=2: nums[2]==nums[1] and i>start(0), SKIP

Result: [], [1], [1,2], [1,2,2], [2], [2,2]
```

---

## Problem 3: Combinations (LC 77)

**Problem**: Given two integers n and k, return all possible combinations of k numbers chosen from the range [1, n].

**Key Insight**: Like subsets but we only collect results at depth k. Prune when remaining elements are insufficient.

```cpp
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
        
        // Pruning: we need (k - current.size()) more elements
        // The maximum start value is n - (k - current.size()) + 1
        int need = k - current.size();
        for (int i = start; i <= n - need + 1; i++) {
            current.push_back(i);
            backtrack(n, k, i + 1, current, result);
            current.pop_back();
        }
    }
};
// Time: O(k * C(n,k)), Space: O(k)
```

**Pruning Analysis** (n=5, k=3):
```
Without pruning: i goes from start to n
With pruning: if current.size()=0, i goes from 1 to 3 (not 5)
  Because starting at 4: [4,5] only 2 elements left, can't form size-3 combo
  
This prunes ~40% of branches for typical inputs.
```

---

## Problem 4: Combination Sum (LC 39)

**Problem**: Given an array of distinct integers `candidates` and a target, find all unique combinations where the chosen numbers sum to target. Same number may be used unlimited times.

**Key Insight**: Unlike standard combinations, we pass `i` (not `i+1`) to allow reuse of the same element. Sort for early termination.

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        vector<vector<int>> result;
        vector<int> current;
        sort(candidates.begin(), candidates.end()); // Sort for pruning
        backtrack(candidates, target, 0, current, result);
        return result;
    }
    
    void backtrack(vector<int>& candidates, int remaining, int start,
                   vector<int>& current, vector<vector<int>>& result) {
        if (remaining == 0) {
            result.push_back(current);
            return;
        }
        
        for (int i = start; i < candidates.size(); i++) {
            // If current candidate exceeds remaining, all subsequent will too (sorted)
            if (candidates[i] > remaining) break;
            
            current.push_back(candidates[i]);
            // Pass i (not i+1) because we can reuse same element
            backtrack(candidates, remaining - candidates[i], i, current, result);
            current.pop_back();
        }
    }
};
// Time: O(N^(T/M)) where T=target, M=min candidate
// Space: O(T/M) recursion depth
```

**Dry-run** (candidates=[2,3,6,7], target=7):
```
backtrack(remain=7, start=0, current=[])
  i=0: pick 2, remain=5, current=[2]
    i=0: pick 2, remain=3, current=[2,2]
      i=0: pick 2, remain=1, current=[2,2,2]
        i=0: 2 > 1, break
      i=1: pick 3, remain=0, current=[2,2,3] => FOUND!
    i=1: pick 3, remain=2, current=[2,3]
      i=1: 3 > 2, break
    i=2: 6 > 3, break
  i=1: pick 3, remain=4, current=[3]
    i=1: pick 3, remain=1, current=[3,3]
      i=1: 3 > 1, break
    i=2: 6 > 4, break
  i=2: pick 6, remain=1, current=[6]
    i=2: 6 > 1, break
  i=3: pick 7, remain=0, current=[7] => FOUND!

Result: [[2,2,3], [7]]
```

---

## Problem 5: Combination Sum II (LC 40)

**Problem**: Same as Combination Sum, but each number may only be used once, and input may contain duplicates. No duplicate combinations in result.

**Key Insight**: Combine the "no reuse" rule (pass `i+1`) with the "skip duplicates" rule (sort + skip same value at same level).

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
        vector<vector<int>> result;
        vector<int> current;
        sort(candidates.begin(), candidates.end());
        backtrack(candidates, target, 0, current, result);
        return result;
    }
    
    void backtrack(vector<int>& candidates, int remaining, int start,
                   vector<int>& current, vector<vector<int>>& result) {
        if (remaining == 0) {
            result.push_back(current);
            return;
        }
        
        for (int i = start; i < candidates.size(); i++) {
            if (candidates[i] > remaining) break; // Pruning: sorted, so break
            
            // Skip duplicates at the same recursion level
            if (i > start && candidates[i] == candidates[i - 1]) continue;
            
            current.push_back(candidates[i]);
            backtrack(candidates, remaining - candidates[i], i + 1, current, result);
            current.pop_back();
        }
    }
};
// Time: O(2^n), Space: O(n)
```

**Key difference from Combination Sum I**:
- `i + 1` instead of `i` (no reuse)
- Duplicate skip logic added

---

## Problem 6: Combination Sum III (LC 216)

**Problem**: Find all valid combinations of k numbers that sum to n, using only numbers 1-9, each used at most once.

**Key Insight**: Fixed pool [1..9], fixed size k, fixed target n. Triple constraint makes pruning very effective.

```cpp
class Solution {
public:
    vector<vector<int>> combinationSum3(int k, int n) {
        vector<vector<int>> result;
        vector<int> current;
        backtrack(k, n, 1, current, result);
        return result;
    }
    
    void backtrack(int k, int remaining, int start, vector<int>& current, 
                   vector<vector<int>>& result) {
        if (current.size() == k) {
            if (remaining == 0) {
                result.push_back(current);
            }
            return; // Don't explore further even if remaining != 0
        }
        
        for (int i = start; i <= 9; i++) {
            if (i > remaining) break; // Pruning: can't contribute
            
            // Pruning: not enough numbers left to fill k slots
            if (9 - i + 1 < k - (int)current.size()) break;
            
            current.push_back(i);
            backtrack(k, remaining - i, i + 1, current, result);
            current.pop_back();
        }
    }
};
// Time: O(C(9,k) * k), Space: O(k)
```

---

## Problem 7: Letter Combinations of a Phone Number (LC 17)

**Problem**: Given a string containing digits 2-9, return all possible letter combinations that the number could represent (phone keypad mapping).

**Key Insight**: This is a Cartesian product problem. At each digit position, branch into all possible letters for that digit. No duplicates possible since each position is independent.

```cpp
class Solution {
public:
    vector<string> letterCombinations(string digits) {
        if (digits.empty()) return {};
        
        vector<string> result;
        string current;
        
        // Phone keypad mapping
        vector<string> mapping = {"", "", "abc", "def", "ghi", "jkl", 
                                   "mno", "pqrs", "tuv", "wxyz"};
        
        backtrack(digits, mapping, 0, current, result);
        return result;
    }
    
    void backtrack(string& digits, vector<string>& mapping, int index,
                   string& current, vector<string>& result) {
        if (index == digits.size()) {
            result.push_back(current);
            return;
        }
        
        string& letters = mapping[digits[index] - '0'];
        for (char c : letters) {
            current.push_back(c);           // Choose
            backtrack(digits, mapping, index + 1, current, result); // Explore
            current.pop_back();             // Unchoose
        }
    }
};
// Time: O(4^n * n) where n = digits.length (worst case: 7,9 have 4 letters)
// Space: O(n) recursion depth
```

**Recursion Tree** (digits = "23"):
```
         ""
       / | \
      a   b   c        <- letters for '2'
    /|\  /|\  /|\
   d e f d e f d e f   <- letters for '3'
   
Result: [ad, ae, af, bd, be, bf, cd, ce, cf]
```

---

## Problem 8: Generate Parentheses (LC 22)

**Problem**: Given n pairs of parentheses, generate all combinations of well-formed parentheses.

**Key Insight**: At each position, we can place '(' if open count < n, or ')' if close count < open count. These two constraints naturally prune invalid sequences.

```cpp
class Solution {
public:
    vector<string> generateParenthesis(int n) {
        vector<string> result;
        string current;
        backtrack(n, 0, 0, current, result);
        return result;
    }
    
    void backtrack(int n, int open, int close, string& current, 
                   vector<string>& result) {
        // Base case: used all n pairs
        if (current.size() == 2 * n) {
            result.push_back(current);
            return;
        }
        
        // Choice 1: Add '(' if we haven't used all n open parens
        if (open < n) {
            current.push_back('(');
            backtrack(n, open + 1, close, current, result);
            current.pop_back();
        }
        
        // Choice 2: Add ')' if it wouldn't create invalid sequence
        if (close < open) {
            current.push_back(')');
            backtrack(n, open, close + 1, current, result);
            current.pop_back();
        }
    }
};
// Time: O(4^n / sqrt(n)) - the nth Catalan number
// Space: O(n)
```

**Dry-run** (n=2):
```
backtrack(open=0, close=0, current="")
  Add '(': backtrack(open=1, close=0, current="(")
    Add '(': backtrack(open=2, close=0, current="((")
      Can't add '(' (open==n)
      Add ')': backtrack(open=2, close=1, current="(()")
        Can't add '('
        Add ')': backtrack(open=2, close=2, current="(())") => FOUND!
    Add ')': backtrack(open=1, close=1, current="()")
      Add '(': backtrack(open=2, close=1, current="()(")
        Can't add '('
        Add ')': backtrack(open=2, close=2, current="()()") => FOUND!
      Can't add ')' (close == open)
  Can't add ')' (close == open, both 0)

Result: ["(())", "()()"]
```

---

## Summary: Subsets/Combinations Pattern Recognition

| Problem | Reuse? | Duplicates in input? | Fixed size? | Key technique |
|---------|--------|---------------------|-------------|---------------|
| Subsets | No | No | No | Basic template |
| Subsets II | No | Yes | No | Sort + skip at same level |
| Combinations | No | No | Yes (k) | Size constraint + pruning |
| Combo Sum I | Yes | No | No | Pass `i` not `i+1` |
| Combo Sum II | No | Yes | No | Pass `i+1` + skip dups |
| Combo Sum III | No | No | Yes (k) | Fixed pool [1-9] |
| Phone Letters | N/A | N/A | Yes (n digits) | Cartesian product |
| Parentheses | N/A | N/A | Yes (2n) | Constraint-based choices |

## Common Mistakes

1. **Forgetting to sort** before duplicate skipping -> duplicates appear in result
2. **Using `i` vs `i+1`** incorrectly -> unintended element reuse
3. **Pruning condition wrong**: `i > 0` vs `i > start` for duplicate skipping
   - `i > 0`: prevents ANY duplicate at consecutive indices (wrong for most cases)
   - `i > start`: prevents duplicates at the same recursion LEVEL (correct)
4. **Not breaking early** when sorted array + remaining < 0
