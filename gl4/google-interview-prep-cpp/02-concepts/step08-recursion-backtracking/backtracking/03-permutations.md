# 03 - Permutations

## Two Main Templates

### Template A: Used-Array Approach
- Maintain a `used[]` boolean array
- At each position, try all elements that haven't been used
- Best for: when you need the original array intact, handling duplicates

### Template B: Swap-Based Approach
- Swap current index with each subsequent index
- Generates permutations in-place
- Best for: simple cases without duplicates, space efficiency

---

## Problem 1: Permutations (LC 46)

**Problem**: Given an array `nums` of distinct integers, return all possible permutations.

### Solution A: Used-Array Template

```cpp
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
            if (used[i]) continue;
            
            used[i] = true;
            current.push_back(nums[i]);
            backtrack(nums, used, current, result);
            current.pop_back();
            used[i] = false;
        }
    }
};
// Time: O(n * n!), Space: O(n)
```

### Solution B: Swap-Based Template

```cpp
class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> result;
        backtrack(nums, 0, result);
        return result;
    }
    
    void backtrack(vector<int>& nums, int start, vector<vector<int>>& result) {
        if (start == nums.size()) {
            result.push_back(nums);
            return;
        }
        
        for (int i = start; i < nums.size(); i++) {
            swap(nums[start], nums[i]);    // Choose: place nums[i] at position start
            backtrack(nums, start + 1, result); // Explore
            swap(nums[start], nums[i]);    // Unchoose: restore
        }
    }
};
// Time: O(n * n!), Space: O(n) recursion only (no extra arrays)
```

**Dry-run of Swap-Based** (nums = [1,2,3]):
```
start=0:
  i=0: swap(0,0) -> [1,2,3]
    start=1:
      i=1: swap(1,1) -> [1,2,3]
        start=2: -> [1,2,3] FOUND
      i=2: swap(1,2) -> [1,3,2]
        start=2: -> [1,3,2] FOUND
        swap(1,2) -> [1,2,3] (restore)
  i=1: swap(0,1) -> [2,1,3]
    start=1:
      i=1: swap(1,1) -> [2,1,3]
        start=2: -> [2,1,3] FOUND
      i=2: swap(1,2) -> [2,3,1]
        start=2: -> [2,3,1] FOUND
        swap(1,2) -> [2,1,3] (restore)
    swap(0,1) -> [1,2,3] (restore)
  i=2: swap(0,2) -> [3,2,1]
    start=1:
      i=1: swap(1,1) -> [3,2,1]
        start=2: -> [3,2,1] FOUND
      i=2: swap(1,2) -> [3,1,2]
        start=2: -> [3,1,2] FOUND
        swap(1,2) -> [3,2,1] (restore)
    swap(0,2) -> [1,2,3] (restore)

Result: [1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,2,1], [3,1,2]
```

### When to Use Which?

| Criteria | Used-Array | Swap-Based |
|----------|-----------|------------|
| Duplicates in input | Easy to handle | Harder (need set) |
| Space | O(n) extra for used[] | O(1) extra |
| Lexicographic order | Natural | Not natural |
| Clarity | More explicit | More compact |

---

## Problem 2: Permutations II (LC 47)

**Problem**: Given a collection of numbers that might contain duplicates, return all possible unique permutations.

**Key Insight**: Sort the array. Skip a number if:
1. It's already used, OR
2. It's the same as the previous number AND the previous number is NOT used (meaning we already explored that branch and backtracked)

The condition `!used[i-1]` ensures we pick duplicates in order. If the first copy wasn't picked, we don't pick the second copy either (at the same level).

```cpp
class Solution {
public:
    vector<vector<int>> permuteUnique(vector<int>& nums) {
        vector<vector<int>> result;
        vector<int> current;
        vector<bool> used(nums.size(), false);
        sort(nums.begin(), nums.end()); // CRITICAL: sort for duplicate detection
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
            if (used[i]) continue;
            
            // Key dedup logic: if same as previous AND previous not used,
            // skip to avoid duplicate permutations
            if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
            
            used[i] = true;
            current.push_back(nums[i]);
            backtrack(nums, used, current, result);
            current.pop_back();
            used[i] = false;
        }
    }
};
// Time: O(n * n!), Space: O(n)
```

**Why `!used[i-1]` works** (nums = [1,1,2]):
```
Without dedup: would generate [1a,1b,2] and [1b,1a,2] - duplicates!

With !used[i-1] rule:
- We enforce: among duplicates, they must be picked in left-to-right order
- If nums[i]==nums[i-1] and nums[i-1] is NOT used, it means we skipped the
  earlier copy. We shouldn't use a later copy if an earlier one is available.
  
Example trace:
  i=0: pick nums[0]=1, used=[T,F,F]
    i=1: pick nums[1]=1, used=[T,T,F]   (OK: prev IS used)
      i=2: pick nums[2]=2 => [1,1,2] FOUND
    i=2: pick nums[2]=2, used=[T,F,T]
      i=1: pick nums[1]=1 => [1,2,1] FOUND
  i=1: nums[1]==nums[0] and !used[0] => SKIP (would duplicate i=0's subtree)
  i=2: pick nums[2]=2, used=[F,F,T]
    i=0: pick nums[0]=1, used=[T,F,T]
      i=1: pick nums[1]=1 => [2,1,1] FOUND
    i=1: nums[1]==nums[0] and !used[0] => SKIP

Result: [1,1,2], [1,2,1], [2,1,1]  (3 unique permutations = 3!/2!)
```

---

## Problem 3: Next Permutation (LC 31)

**Problem**: Given an array of integers, rearrange it into the lexicographically next greater permutation. If no such arrangement exists, rearrange to the lowest possible order (sorted ascending).

**Key Insight**: This is NOT a backtracking problem but is essential for the permutations topic. It uses a specific algorithm:

1. Find the largest index `i` such that `nums[i] < nums[i+1]` (the "pivot")
2. Find the largest index `j` greater than `i` such that `nums[j] > nums[i]`
3. Swap `nums[i]` and `nums[j]`
4. Reverse the suffix starting at `nums[i+1]`

```cpp
class Solution {
public:
    void nextPermutation(vector<int>& nums) {
        int n = nums.size();
        
        // Step 1: Find the pivot (rightmost element smaller than its next)
        int i = n - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) {
            i--;
        }
        
        if (i >= 0) {
            // Step 2: Find rightmost element greater than pivot
            int j = n - 1;
            while (nums[j] <= nums[i]) {
                j--;
            }
            // Step 3: Swap
            swap(nums[i], nums[j]);
        }
        
        // Step 4: Reverse the suffix (it was in descending order)
        reverse(nums.begin() + i + 1, nums.end());
    }
};
// Time: O(n), Space: O(1)
```

**Dry-run** (nums = [1,3,5,4,2]):
```
Step 1: Find pivot
  i=3: nums[3]=4 >= nums[4]=2, continue
  i=2: nums[2]=5 >= nums[3]=4, continue
  i=1: nums[1]=3 < nums[2]=5, FOUND pivot at i=1

Step 2: Find swap partner (rightmost > nums[1]=3)
  j=4: nums[4]=2 <= 3, continue
  j=3: nums[3]=4 > 3, FOUND at j=3

Step 3: Swap nums[1] and nums[3]
  [1,3,5,4,2] -> [1,4,5,3,2]

Step 4: Reverse suffix from i+1=2
  [1,4,5,3,2] -> [1,4,2,3,5]

Result: [1,4,2,3,5]
Verify: 13542 -> 14235 (next permutation, correct!)
```

---

## Problem 4: Permutation Sequence (LC 60)

**Problem**: Given n and k, return the k-th permutation sequence (1-indexed) of [1,2,...,n].

**Key Insight**: Instead of generating all permutations, use factorial number system to directly compute the k-th permutation. At each position, determine which element goes there by dividing k by (n-1)!.

```cpp
class Solution {
public:
    string getPermutation(int n, int k) {
        // Precompute factorials
        vector<int> factorial(n + 1, 1);
        for (int i = 1; i <= n; i++) {
            factorial[i] = factorial[i - 1] * i;
        }
        
        // Available numbers
        vector<int> numbers;
        for (int i = 1; i <= n; i++) {
            numbers.push_back(i);
        }
        
        k--; // Convert to 0-indexed
        
        string result;
        for (int i = n; i >= 1; i--) {
            // Which element goes at this position?
            int index = k / factorial[i - 1];
            result += to_string(numbers[index]);
            numbers.erase(numbers.begin() + index);
            k %= factorial[i - 1];
        }
        
        return result;
    }
};
// Time: O(n^2) due to erase, Space: O(n)
```

**Dry-run** (n=4, k=14):
```
factorial = [1, 1, 2, 6, 24]
numbers = [1, 2, 3, 4]
k = 14 - 1 = 13 (0-indexed)

Position 1: index = 13 / 6 = 2, pick numbers[2] = 3
  result = "3", numbers = [1, 2, 4], k = 13 % 6 = 1

Position 2: index = 1 / 2 = 0, pick numbers[0] = 1
  result = "31", numbers = [2, 4], k = 1 % 2 = 1

Position 3: index = 1 / 1 = 1, pick numbers[1] = 4
  result = "314", numbers = [2], k = 1 % 1 = 0

Position 4: index = 0 / 1 = 0, pick numbers[0] = 2
  result = "3142", numbers = [], k = 0

Result: "3142"
```

---

## Problem 5: The k-th Lexicographically Happy String (LC 1415)

**Problem**: A happy string only contains 'a', 'b', 'c' and no two adjacent characters are equal. Return the k-th lexicographically smallest happy string of length n.

**Key Insight**: Generate happy strings in lexicographic order using backtracking. Count until we reach the k-th one. Prune by only allowing characters different from the last one.

```cpp
class Solution {
public:
    string getHappyString(int n, int k) {
        string current;
        string result;
        int count = 0;
        backtrack(n, k, current, result, count);
        return result;
    }
    
    void backtrack(int n, int k, string& current, string& result, int& count) {
        if (!result.empty()) return; // Already found k-th, stop
        
        if (current.size() == n) {
            count++;
            if (count == k) {
                result = current;
            }
            return;
        }
        
        for (char c = 'a'; c <= 'c'; c++) {
            // Constraint: no two adjacent characters are equal
            if (!current.empty() && current.back() == c) continue;
            
            current.push_back(c);
            backtrack(n, k, current, result, count);
            current.pop_back();
            
            if (!result.empty()) return; // Early exit
        }
    }
};
// Time: O(k * n) in practice (early termination), O(3 * 2^(n-1)) worst case
// Space: O(n)
```

**Optimization**: Since the tree is regular (3 choices for first, 2 for rest), we can compute directly:
- Total happy strings of length n = 3 * 2^(n-1)
- If k > total, return ""
- Otherwise, use math to find which branch to take at each level

```cpp
class Solution {
public:
    string getHappyString(int n, int k) {
        // Total happy strings = 3 * 2^(n-1)
        int total = 3 * (1 << (n - 1));
        if (k > total) return "";
        
        k--; // 0-indexed
        string result;
        
        // First character: 3 choices, each branch has 2^(n-1) strings
        int groupSize = 1 << (n - 1);
        int firstIdx = k / groupSize;
        result += ('a' + firstIdx);
        k %= groupSize;
        
        // Subsequent characters: 2 choices per position
        for (int i = 1; i < n; i++) {
            groupSize /= 2;
            int idx = k / groupSize;
            k %= groupSize;
            
            // Two valid choices (not equal to previous)
            int count = 0;
            for (char c = 'a'; c <= 'c'; c++) {
                if (c == result.back()) continue;
                if (count == idx) {
                    result += c;
                    break;
                }
                count++;
            }
        }
        
        return result;
    }
};
// Time: O(n), Space: O(n)
```

---

## Swap-Based vs Used-Array: Detailed Comparison

### Swap-Based Advantages:
1. **No extra space** for `used[]` array
2. **Faster** in practice (no boolean checks)
3. **In-place** modification

### Swap-Based Disadvantages:
1. **Harder to handle duplicates** (need a set at each level or sort+skip won't work directly because swaps disrupt sorted order)
2. **Doesn't produce lexicographic order** by default
3. **Harder to understand** for beginners

### Handling Duplicates with Swap-Based:

```cpp
// Using a local set to track what we've placed at position 'start'
void backtrack(vector<int>& nums, int start, vector<vector<int>>& result) {
    if (start == nums.size()) {
        result.push_back(nums);
        return;
    }
    
    unordered_set<int> seen; // Track values placed at 'start'
    for (int i = start; i < nums.size(); i++) {
        if (seen.count(nums[i])) continue; // Already tried this value at 'start'
        seen.insert(nums[i]);
        
        swap(nums[start], nums[i]);
        backtrack(nums, start + 1, result);
        swap(nums[start], nums[i]);
    }
}
```

---

## Summary: Key Points for Interviews

1. **Default to Used-Array** for permutations with duplicates - it's cleaner and less error-prone
2. **Swap-Based** is elegant for distinct elements but be ready to explain why it works
3. **Next Permutation** is O(n) - don't use backtracking, use the algorithm
4. **Permutation Sequence** uses factorial number system for direct computation
5. **Duplicate handling**: Sort + `!used[i-1]` condition is the standard pattern
6. **Time complexity** for permutations is always O(n * n!) in the worst case
7. **Space**: O(n) for recursion depth in all approaches
