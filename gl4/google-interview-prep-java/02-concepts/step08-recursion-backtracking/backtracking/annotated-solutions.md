# Backtracking: Annotated Solutions with Recursion Trees

Six canonical backtracking problems with heavily commented code, full recursion tree visualizations, and dry runs showing the state at every level of recursion.

---

## 1. Subsets (LeetCode 78)

**Problem:** Given an integer array `nums` of unique elements, return all possible subsets (the power set).

### Recursion Tree for `nums = [1, 2, 3]`

At each level, we decide: INCLUDE the current element or EXCLUDE it.

```
                                    f(idx=0, cur=[])
                                   /                  \
                        INCLUDE 1                      EXCLUDE 1
                       /                                \
               f(idx=1, cur=[1])                    f(idx=1, cur=[])
              /              \                     /              \
       INCLUDE 2         EXCLUDE 2          INCLUDE 2         EXCLUDE 2
        /                    \                /                    \
f(idx=2,cur=[1,2])   f(idx=2,cur=[1])  f(idx=2,cur=[2])   f(idx=2,cur=[])
   /        \          /        \         /        \          /        \
INC 3    EXC 3     INC 3    EXC 3     INC 3    EXC 3     INC 3    EXC 3
 |          |        |         |        |         |        |         |
[1,2,3]  [1,2]    [1,3]     [1]      [2,3]     [2]      [3]       []

LEAF NODES (all 2^3 = 8 subsets):
[1,2,3], [1,2], [1,3], [1], [2,3], [2], [3], []
```

**Key insight:** No branch is pruned. Every path from root to leaf represents a valid subset. The tree has depth `n` and `2^n` leaves.

### Heavily Commented Java Solution

```java
import java.util.*;

class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        List<Integer> current = new ArrayList<>();  // Tracks the subset being built

        // WHY: We start the recursion at index 0, meaning we haven't made
        // any include/exclude decisions yet.
        backtrack(nums, 0, current, result);
        return result;
    }

    private void backtrack(int[] nums, int idx, List<Integer> current,
                           List<List<Integer>> result) {
        // BASE CASE: We've made a decision for every element in nums.
        // WHY: When idx == nums.length, we've decided include/exclude for
        // ALL elements, so `current` holds a complete subset.
        if (idx == nums.length) {
            result.add(new ArrayList<>(current));  // Save a COPY of current subset
            return;
        }

        // DECISION 1: INCLUDE nums[idx] in our subset.
        // WHY: We add nums[idx] to explore all subsets that contain this element.
        // This corresponds to the LEFT branch in the recursion tree.
        current.add(nums[idx]);
        backtrack(nums, idx + 1, current, result);

        // UNDO: Remove the element we just added (BACKTRACK).
        // WHY: We need to restore `current` to its state BEFORE including
        // nums[idx], so we can explore subsets that EXCLUDE this element.
        // Without this removal, current would keep growing and never
        // explore the "exclude" branches.
        current.remove(current.size() - 1);

        // DECISION 2: EXCLUDE nums[idx] from our subset.
        // WHY: We skip nums[idx] entirely, meaning the subset we're building
        // does NOT contain this element. This is the RIGHT branch.
        backtrack(nums, idx + 1, current, result);
    }
}
```

### Alternative: Iterative-style Backtracking (start-index approach)

```java
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        List<Integer> current = new ArrayList<>();
        backtrack(nums, 0, current, result);
        return result;
    }

    private void backtrack(int[] nums, int startIdx, List<Integer> current,
                           List<List<Integer>> result) {
        // WHY: Every call represents a VALID subset (not just leaf nodes).
        // We add `current` at every node in the recursion tree, because
        // a subset can be of any length from 0 to n.
        result.add(new ArrayList<>(current));

        // WHY: We start from `startIdx` (not 0) because choosing element j
        // means we've already decided NOT to include elements 0..j-1 before it.
        // This avoids generating [2,1] when we already have [1,2].
        // Starting from startIdx enforces a LEFT-TO-RIGHT ordering.
        for (int i = startIdx; i < nums.length; i++) {
            // CHOOSE: Add nums[i] to current subset
            current.add(nums[i]);

            // EXPLORE: Recurse with i+1 as new startIdx
            // WHY: We pass i+1 (not startIdx+1) because we want to consider
            // elements AFTER the one we just chose. If we passed startIdx+1,
            // we'd skip elements between startIdx and i.
            backtrack(nums, i + 1, current, result);

            // UN-CHOOSE (BACKTRACK): Remove the last element
            // WHY: Restore state so the next iteration of the for-loop
            // can try nums[i+1] at this same position in the subset.
            current.remove(current.size() - 1);
        }
    }
}
```

### Dry Run: `nums = [1, 2, 3]`

```
CALL backtrack(idx=0, current=[])
  |-- INCLUDE 1 --> current = [1]
  |   CALL backtrack(idx=1, current=[1])
  |     |-- INCLUDE 2 --> current = [1,2]
  |     |   CALL backtrack(idx=2, current=[1,2])
  |     |     |-- INCLUDE 3 --> current = [1,2,3]
  |     |     |   CALL backtrack(idx=3, current=[1,2,3])
  |     |     |     BASE CASE: add [1,2,3] to result
  |     |     |   RETURN
  |     |     |-- BACKTRACK: pop 3 --> current = [1,2]
  |     |     |-- EXCLUDE 3
  |     |     |   CALL backtrack(idx=3, current=[1,2])
  |     |     |     BASE CASE: add [1,2] to result
  |     |     |   RETURN
  |     |   RETURN
  |     |-- BACKTRACK: pop 2 --> current = [1]
  |     |-- EXCLUDE 2
  |     |   CALL backtrack(idx=2, current=[1])
  |     |     |-- INCLUDE 3 --> current = [1,3]
  |     |     |   CALL backtrack(idx=3, current=[1,3])
  |     |     |     BASE CASE: add [1,3] to result
  |     |     |   RETURN
  |     |     |-- BACKTRACK: pop 3 --> current = [1]
  |     |     |-- EXCLUDE 3
  |     |     |   CALL backtrack(idx=3, current=[1])
  |     |     |     BASE CASE: add [1] to result
  |     |     |   RETURN
  |     |   RETURN
  |   RETURN
  |-- BACKTRACK: pop 1 --> current = []
  |-- EXCLUDE 1
  |   CALL backtrack(idx=1, current=[])
  |     |-- INCLUDE 2 --> current = [2]
  |     |   CALL backtrack(idx=2, current=[2])
  |     |     |-- INCLUDE 3 --> current = [2,3]
  |     |     |   CALL backtrack(idx=3, current=[2,3])
  |     |     |     BASE CASE: add [2,3] to result
  |     |     |   RETURN
  |     |     |-- BACKTRACK: pop 3 --> current = [2]
  |     |     |-- EXCLUDE 3
  |     |     |   CALL backtrack(idx=3, current=[2])
  |     |     |     BASE CASE: add [2] to result
  |     |     |   RETURN
  |     |   RETURN
  |     |-- BACKTRACK: pop 2 --> current = []
  |     |-- EXCLUDE 2
  |     |   CALL backtrack(idx=2, current=[])
  |     |     |-- INCLUDE 3 --> current = [3]
  |     |     |   CALL backtrack(idx=3, current=[3])
  |     |     |     BASE CASE: add [3] to result
  |     |     |   RETURN
  |     |     |-- BACKTRACK: pop 3 --> current = []
  |     |     |-- EXCLUDE 3
  |     |     |   CALL backtrack(idx=3, current=[])
  |     |     |     BASE CASE: add [] to result
  |     |     |   RETURN
  |     |   RETURN
  |   RETURN
RETURN

Final result: [[1,2,3], [1,2], [1,3], [1], [2,3], [2], [3], []]
```

---

## 2. Permutations (LeetCode 46)

**Problem:** Given an array `nums` of distinct integers, return all possible permutations.

### Recursion Tree for `nums = [1, 2, 3]` (used-array approach)

```
                              f(cur=[], used={})
                         /           |           \
                    use 1          use 2          use 3
                      /              |              \
          f(cur=[1],           f(cur=[2],         f(cur=[3],
           used={1})            used={2})          used={3})
           /      \            /      \            /      \
       use 2    use 3      use 1    use 3      use 1    use 2
        /          \        /          \        /          \
  f([1,2],    f([1,3],  f([2,1],  f([2,3],  f([3,1],  f([3,2],
  used={1,2}) used={1,3}) used={1,2}) used={2,3}) used={1,3}) used={2,3})
     |           |          |          |          |          |
   use 3       use 2      use 3      use 1      use 2      use 1
     |           |          |          |          |          |
  [1,2,3]    [1,3,2]    [2,1,3]   [2,3,1]   [3,1,2]   [3,2,1]

All 3! = 6 permutations generated.
No pruning occurs (all branches are valid).
```

**Key difference from Subsets:** In subsets, we move left-to-right (startIdx). In permutations, we can pick ANY unused element at each position, so we loop from 0 to n-1 but skip already-used elements.

### Heavily Commented Java Solution (Used-Array Approach)

```java
import java.util.*;

class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        List<Integer> current = new ArrayList<>();
        // WHY: `used` tracks which elements are already in `current`.
        // Without it, we'd pick the same element multiple times.
        // Example: Without `used`, from [1,2,3] we might generate [1,1,1].
        boolean[] used = new boolean[nums.length];

        backtrack(nums, current, used, result);
        return result;
    }

    private void backtrack(int[] nums, List<Integer> current,
                           boolean[] used, List<List<Integer>> result) {
        // BASE CASE: We've placed ALL n elements into current.
        // WHY: A permutation must contain ALL elements exactly once.
        // When current.size() == nums.length, we have a complete permutation.
        if (current.size() == nums.length) {
            result.add(new ArrayList<>(current));
            return;
        }

        // WHY: We iterate from 0 (not from some startIdx) because
        // permutations care about ORDER. [1,2] and [2,1] are DIFFERENT
        // permutations. In subsets, [1,2] and [2,1] are the SAME subset.
        for (int i = 0; i < nums.length; i++) {
            // PRUNING: Skip elements already in the current permutation.
            // WHY: Each element can appear exactly ONCE in a permutation.
            // If used[i] is true, nums[i] is already somewhere in `current`.
            if (used[i]) continue;

            // CHOOSE: Mark nums[i] as used and add it to current.
            used[i] = true;
            current.add(nums[i]);

            // EXPLORE: Recurse to fill the next position.
            // WHY: After placing nums[i], we need to fill the remaining
            // (n - current.size()) positions with remaining unused elements.
            backtrack(nums, current, used, result);

            // UN-CHOOSE (BACKTRACK): Undo our choice.
            // WHY: We need to try OTHER elements at this position.
            // Mark nums[i] as available again and remove from current.
            current.remove(current.size() - 1);
            used[i] = false;
        }
    }
}
```

### Alternative: Swap-based Approach

```java
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        // WHY: Instead of building a separate `current` array, we rearrange
        // `nums` in-place. Elements at indices [0..fixIdx-1] are "fixed"
        // (part of the current permutation prefix).
        backtrack(nums, 0, result);
        return result;
    }

    private void backtrack(int[] nums, int fixIdx, List<List<Integer>> result) {
        // BASE CASE: All positions are fixed.
        // WHY: fixIdx == nums.length means every position [0..n-1] has been
        // assigned an element, so nums itself IS the complete permutation.
        if (fixIdx == nums.length) {
            List<Integer> perm = new ArrayList<>();
            for (int x : nums) perm.add(x);  // copy nums into a list
            result.add(perm);
            return;
        }

        // WHY: We try placing each element from position fixIdx..n-1
        // into position fixIdx. Elements 0..fixIdx-1 are already fixed.
        for (int i = fixIdx; i < nums.length; i++) {
            // CHOOSE: Swap nums[i] into position fixIdx.
            // WHY: This places nums[i] as the next element in the permutation.
            // When i == fixIdx, the element "stays in place" -- this is valid,
            // it means the element at fixIdx is chosen for position fixIdx.
            swap(nums, fixIdx, i);

            // EXPLORE: Fix position fixIdx and recurse to fix the rest.
            backtrack(nums, fixIdx + 1, result);

            // UN-CHOOSE (BACKTRACK): Swap back to restore original order.
            // WHY: We need nums in its original order for position fixIdx
            // so the next iteration can try a different element at fixIdx.
            swap(nums, fixIdx, i);
        }
    }

    private void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
}
```

### Dry Run: `nums = [1, 2, 3]` (used-array approach)

```
CALL backtrack(current=[], used=[F,F,F])
  |
  |-- i=0: nums[0]=1 not used
  |   CHOOSE: current=[1], used=[T,F,F]
  |   CALL backtrack(current=[1], used=[T,F,F])
  |     |-- i=0: used[0]=T, SKIP  <-- 1 already in permutation
  |     |-- i=1: nums[1]=2 not used
  |     |   CHOOSE: current=[1,2], used=[T,T,F]
  |     |   CALL backtrack(current=[1,2], used=[T,T,F])
  |     |     |-- i=0: used[0]=T, SKIP
  |     |     |-- i=1: used[1]=T, SKIP
  |     |     |-- i=2: nums[2]=3 not used
  |     |     |   CHOOSE: current=[1,2,3], used=[T,T,T]
  |     |     |   CALL backtrack(current=[1,2,3], used=[T,T,T])
  |     |     |     BASE CASE: add [1,2,3] to result
  |     |     |   RETURN
  |     |     |   UN-CHOOSE: current=[1,2], used=[T,T,F]
  |     |   RETURN
  |     |   UN-CHOOSE: current=[1], used=[T,F,F]
  |     |-- i=2: nums[2]=3 not used
  |     |   CHOOSE: current=[1,3], used=[T,F,T]
  |     |   CALL backtrack(current=[1,3], used=[T,F,T])
  |     |     |-- i=0: used[0]=T, SKIP
  |     |     |-- i=1: nums[1]=2 not used
  |     |     |   CHOOSE: current=[1,3,2], used=[T,T,T]
  |     |     |   CALL backtrack(current=[1,3,2], used=[T,T,T])
  |     |     |     BASE CASE: add [1,3,2] to result
  |     |     |   RETURN
  |     |     |   UN-CHOOSE: current=[1,3], used=[T,F,T]
  |     |     |-- i=2: used[2]=T, SKIP
  |     |   RETURN
  |     |   UN-CHOOSE: current=[1], used=[T,F,F]
  |   RETURN
  |   UN-CHOOSE: current=[], used=[F,F,F]
  |
  |-- i=1: nums[1]=2 not used
  |   CHOOSE: current=[2], used=[F,T,F]
  |   ... (generates [2,1,3] and [2,3,1])
  |   UN-CHOOSE: current=[], used=[F,F,F]
  |
  |-- i=2: nums[2]=3 not used
  |   CHOOSE: current=[3], used=[F,F,T]
  |   ... (generates [3,1,2] and [3,2,1])
  |   UN-CHOOSE: current=[], used=[F,F,F]

Final result: [[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]]
```

---

## 3. Combination Sum (LeetCode 39)

**Problem:** Given an array of distinct integers `candidates` and a target integer `target`, return all unique combinations where the chosen numbers sum to `target`. The same number may be chosen an unlimited number of times.

### Recursion Tree for `candidates = [2, 3, 6, 7]`, `target = 7`

```
                            f(start=0, remain=7, cur=[])
                     /            |            |            \
                pick 2        pick 3        pick 6        pick 7
               remain=5      remain=4      remain=1      remain=0
                  /              |              |              |
    f(start=0,       f(start=1,      f(start=2,       FOUND! [7]
     remain=5,        remain=4,       remain=1,
     cur=[2])         cur=[3])        cur=[6])
    /    |  |  \      / |  \          / |  \
  p2  p3  p6 p7    p3  p6  p7     p6  p7   <-- all exceed remain
  r=3 r=2 X   X   r=1  X   X      X   X
  /    |           |
f(..)  f(..)      f(..)
cur=   cur=       cur=[3,3]
[2,2]  [2,3]      |
 / \    |       p3  <-- remain=1, 3>1, PRUNED
p2 p3  p3
r=1 r=0 X=exceed
|   |
f   FOUND![2,3,3]  <-- we never reach here from this path
|                       (see corrected trace below)
p2
r=1<2
PRUNED!

DETAILED CORRECT PATHS:
[2] -> [2,2] -> [2,2,2] -> [2,2,2,2]? remain=-1 PRUNED (sum exceeds)
                         -> [2,2,3]? remain=0 FOUND! [2,2,3]
       [2,3] -> [2,3,3]? remain=-1 PRUNED
             -> remain=2, pick3: 3>2 PRUNED, pick6: 6>2 PRUNED...
[3] -> [3,3] -> [3,3,3]? remain=-2 PRUNED
             -> remain=1, all candidates >= 2 > 1, PRUNED
[6] -> remain=1, 6>1, 7>1, all PRUNED
[7] -> remain=0, FOUND! [7]

PRUNED BRANCHES (marked with X):
- Any branch where remain < candidate[i] is PRUNED.
- This saves exploring exponentially many invalid combinations.
```

### Pruning Visualization (sorted candidates = [2, 3, 6, 7], target = 7)

```
Branches that get PRUNED:
  [2,2,2] -> try 2: remain=7-6=1 < 2, PRUNED (and all after 2 are bigger)
  [2,3]   -> try 3: remain=7-5=2 < 3, PRUNED
  [2,6]   -> 2+6=8 > 7, NEVER EVEN TRIED (6 > remain=5)
  [3,3]   -> try 3: remain=7-6=1 < 3, PRUNED
  [3,6]   -> 3+6=9 > 7, NEVER TRIED (6 > remain=4)
  [6,6]   -> 6+6=12 > 7, NEVER TRIED (6 > remain=1)

Valid solutions found: [2,2,3] and [7]
```

### Heavily Commented Java Solution

```java
import java.util.*;

class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> result = new ArrayList<>();
        List<Integer> current = new ArrayList<>();

        // WHY: Sorting enables early termination (pruning).
        // Once candidates[i] > remaining, ALL candidates[j] for j > i
        // also exceed remaining, so we can break out of the loop.
        Arrays.sort(candidates);

        backtrack(candidates, target, 0, current, result);
        return result;
    }

    private void backtrack(int[] candidates, int remaining, int startIdx,
                           List<Integer> current, List<List<Integer>> result) {
        // BASE CASE: We've hit the target exactly.
        // WHY: remaining == 0 means sum of elements in `current` equals target.
        if (remaining == 0) {
            result.add(new ArrayList<>(current));
            return;
        }

        // WHY: We start from startIdx to avoid duplicate combinations.
        // Example: Without startIdx, we'd generate both [2,3] and [3,2].
        // By only looking at candidates[startIdx..], we enforce that elements
        // appear in non-decreasing order, giving us each combination once.
        for (int i = startIdx; i < candidates.length; i++) {
            // PRUNING: If current candidate exceeds remaining sum, STOP.
            // WHY: Since candidates is SORTED, if candidates[i] > remaining,
            // then candidates[i+1], candidates[i+2], ... are all ALSO too big.
            // This is the KEY optimization -- we can break (not just continue).
            // Without sorting, we'd have to `continue` and check every element.
            if (candidates[i] > remaining) {
                break;  // NOT continue! All subsequent candidates are bigger.
            }

            // CHOOSE: Add candidates[i] to current combination.
            current.add(candidates[i]);

            // EXPLORE: Recurse with reduced remaining.
            // WHY: We pass `i` (not i+1) as startIdx because the SAME element
            // can be reused unlimited times. If we passed i+1, each element
            // could only be used once (that would be Combination Sum II / LC 40).
            backtrack(candidates, remaining - candidates[i], i, current, result);

            // UN-CHOOSE (BACKTRACK): Remove the candidate we just tried.
            // WHY: We need to restore `current` to try the next candidate
            // at this same position in the combination.
            current.remove(current.size() - 1);
        }
    }
}
```

### Dry Run: `candidates = [2, 3, 6, 7]`, `target = 7`

```
candidates sorted: [2, 3, 6, 7]

CALL backtrack(remain=7, startIdx=0, current=[])
  |
  |-- i=0: candidates[0]=2, 2 <= 7, OK
  |   CHOOSE: current=[2], remain=7-2=5
  |   CALL backtrack(remain=5, startIdx=0, current=[2])
  |     |-- i=0: candidates[0]=2, 2 <= 5, OK
  |     |   CHOOSE: current=[2,2], remain=5-2=3
  |     |   CALL backtrack(remain=3, startIdx=0, current=[2,2])
  |     |     |-- i=0: candidates[0]=2, 2 <= 3, OK
  |     |     |   CHOOSE: current=[2,2,2], remain=3-2=1
  |     |     |   CALL backtrack(remain=1, startIdx=0, current=[2,2,2])
  |     |     |     |-- i=0: candidates[0]=2, 2 > 1, BREAK!
  |     |     |     |   PRUNED: 2 > remain=1, so 3,6,7 also too big
  |     |     |   RETURN (no valid extension)
  |     |     |   UN-CHOOSE: current=[2,2], remain=3
  |     |     |-- i=1: candidates[1]=3, 3 <= 3, OK
  |     |     |   CHOOSE: current=[2,2,3], remain=3-3=0
  |     |     |   CALL backtrack(remain=0, startIdx=1, current=[2,2,3])
  |     |     |     BASE CASE: remain==0, add [2,2,3] to result!
  |     |     |   RETURN
  |     |     |   UN-CHOOSE: current=[2,2], remain=3
  |     |     |-- i=2: candidates[2]=6, 6 > 3, BREAK!
  |     |     |   PRUNED: 6 > remain=3, so 7 also too big
  |     |   RETURN
  |     |   UN-CHOOSE: current=[2], remain=5
  |     |-- i=1: candidates[1]=3, 3 <= 5, OK
  |     |   CHOOSE: current=[2,3], remain=5-3=2
  |     |   CALL backtrack(remain=2, startIdx=1, current=[2,3])
  |     |     |-- i=1: candidates[1]=3, 3 > 2, BREAK!
  |     |     |   PRUNED: 3 > remain=2, so 6,7 also too big
  |     |   RETURN (no valid extension)
  |     |   UN-CHOOSE: current=[2], remain=5
  |     |-- i=2: candidates[2]=6, 6 > 5, BREAK!
  |     |   PRUNED: 6 > remain=5, so 7 also too big
  |   RETURN
  |   UN-CHOOSE: current=[], remain=7
  |
  |-- i=1: candidates[1]=3, 3 <= 7, OK
  |   CHOOSE: current=[3], remain=7-3=4
  |   CALL backtrack(remain=4, startIdx=1, current=[3])
  |     |-- i=1: candidates[1]=3, 3 <= 4, OK
  |     |   CHOOSE: current=[3,3], remain=4-3=1
  |     |   CALL backtrack(remain=1, startIdx=1, current=[3,3])
  |     |     |-- i=1: candidates[1]=3, 3 > 1, BREAK!
  |     |     |   PRUNED
  |     |   RETURN
  |     |   UN-CHOOSE: current=[3], remain=4
  |     |-- i=2: candidates[2]=6, 6 > 4, BREAK!
  |     |   PRUNED
  |   RETURN
  |   UN-CHOOSE: current=[], remain=7
  |
  |-- i=2: candidates[2]=6, 6 <= 7, OK
  |   CHOOSE: current=[6], remain=7-6=1
  |   CALL backtrack(remain=1, startIdx=2, current=[6])
  |     |-- i=2: candidates[2]=6, 6 > 1, BREAK!
  |     |   PRUNED
  |   RETURN
  |   UN-CHOOSE: current=[], remain=7
  |
  |-- i=3: candidates[3]=7, 7 <= 7, OK
  |   CHOOSE: current=[7], remain=7-7=0
  |   CALL backtrack(remain=0, startIdx=3, current=[7])
  |     BASE CASE: remain==0, add [7] to result!
  |   RETURN
  |   UN-CHOOSE: current=[], remain=7

Final result: [[2,2,3], [7]]
Total branches explored: 14
Branches pruned (saved from exploring): Many subtrees avoided by `break`
```

---

## 4. Generate Parentheses (LeetCode 22)

**Problem:** Given `n` pairs of parentheses, generate all combinations of well-formed parentheses.

### Recursion Tree for `n = 3`

At each position, we can place `(` or `)`, subject to:
- `open < n` (can still add open parens)
- `close < open` (can close only if there are unclosed opens)

```
                                f(s="", open=0, close=0)
                                         |
                                    only '(' valid
                                    (open<3, close==open so no ')')
                                         |
                              f(s="(", open=1, close=0)
                              /                        \
                         '(' valid                  ')' valid
                        (open<3)                   (close<open=1)
                        /                               \
          f(s="((", open=2, close=0)         f(s="()", open=1, close=1)
           /              \                    /              \
      '(' valid       ')' valid           '(' valid       ')' INVALID
     (open<3)        (close<open=2)      (open<3)        (close=1, open=1
      /                    \              /                close NOT < open)
f(s="(((", o=3,c=0)  f(s="(()", o=2,c=1)  f(s="()(", o=2, c=1)    X PRUNED
    |                   /          \            /          \
 only ')'          '(' valid   ')' valid   '(' valid   ')' valid
 (open=3=n)       (open<3)    (close<open) (open<3)   (close<open)
    |               /              \          /              \
f("(((",o=3,c=0) f("((()" f("(()" f("()((", f("()()",
  only ')'        ...      ...      o=3,c=1)  o=2,c=2)
    |                                 |           |
f("((()",o=3,c=1)                  only ')'    only '('
  only ')'                           |       (close==open)
    |                            f("()((",       |
f("((())",o=3,c=2)              o=3,c=1)    f("()(((",
  only ')'                        |         ... 
    |                          only ')'
f("((()))",o=3,c=3)              |
  DONE!                     -> "()(())" DONE!
                            -> "()()()" DONE!

ALL 5 VALID RESULTS for n=3:
  ((()))  -- all opens first, then all closes
  (()())  -- interleaved
  (())()  -- two groups
  ()(())  -- two groups, second nested
  ()()()  -- three simple groups

PRUNED BRANCHES:
  - Cannot add ')' when close == open (would create "())" which is invalid)
  - Cannot add '(' when open == n (already used all n open parens)
```

### Heavily Commented Java Solution

```java
import java.util.*;

class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> result = new ArrayList<>();
        StringBuilder current = new StringBuilder();

        // WHY: Start with 0 open and 0 close brackets placed.
        // The recursion will decide at each position whether to place '(' or ')'.
        backtrack(n, 0, 0, current, result);
        return result;
    }

    private void backtrack(int n, int openCount, int closeCount,
                           StringBuilder current, List<String> result) {
        // BASE CASE: We've placed all 2n characters (n opens + n closes).
        // WHY: A valid combination has exactly n '(' and n ')' characters,
        // totaling 2n. If we reach this length, the string is guaranteed
        // valid because our constraints below prevent invalid placements.
        if (current.length() == 2 * n) {
            result.add(current.toString());
            return;
        }

        // OPTION 1: Place an open parenthesis '('.
        // WHY: We can place '(' only if we haven't used all n open parens yet.
        // Constraint: openCount < n
        // INTUITION: Think of '(' as "opening a debt" -- we owe a future ')'.
        // We're allowed at most n such debts.
        if (openCount < n) {
            current.append('(');
            backtrack(n, openCount + 1, closeCount, current, result);
            // BACKTRACK: undo the '(' we just placed.
            // WHY: We need to try placing ')' at this same position.
            current.deleteCharAt(current.length() - 1);
        }

        // OPTION 2: Place a close parenthesis ')'.
        // WHY: We can place ')' only if there's an unmatched '(' to close.
        // Constraint: closeCount < openCount
        // INTUITION: closeCount < openCount means there are (openCount - closeCount)
        // unmatched '(' characters waiting to be closed.
        //
        // WHY NOT closeCount < n? Because that would allow ')(', '))((' etc.
        // The constraint closeCount < openCount ensures that at ANY prefix of the
        // string, #open >= #close (the definition of a valid prefix).
        if (closeCount < openCount) {
            current.append(')');
            backtrack(n, openCount, closeCount + 1, current, result);
            // BACKTRACK: undo the ')' we just placed.
            current.deleteCharAt(current.length() - 1);
        }

        // NOTE: If neither condition is met, this path is a dead end.
        // This happens only at the base case (length == 2n), which is
        // already handled above. So in practice, at least one branch is
        // always taken before reaching the base case.
    }
}
```

### Dry Run: `n = 2` (4 characters total, 2 opens + 2 closes)

```
CALL backtrack(open=0, close=0, current="")
  |
  |-- CAN ADD '('? open=0 < n=2, YES
  |   current="("
  |   CALL backtrack(open=1, close=0, current="(")
  |     |
  |     |-- CAN ADD '('? open=1 < n=2, YES
  |     |   current="(("
  |     |   CALL backtrack(open=2, close=0, current="((")
  |     |     |
  |     |     |-- CAN ADD '('? open=2 == n=2, NO  <-- ALL opens used
  |     |     |
  |     |     |-- CAN ADD ')'? close=0 < open=2, YES
  |     |     |   current="(()"
  |     |     |   CALL backtrack(open=2, close=1, current="(()")
  |     |     |     |
  |     |     |     |-- CAN ADD '('? open=2 == n=2, NO
  |     |     |     |
  |     |     |     |-- CAN ADD ')'? close=1 < open=2, YES
  |     |     |     |   current="(())"
  |     |     |     |   CALL backtrack(open=2, close=2, current="(())")
  |     |     |     |     BASE CASE: length=4=2n, add "(())" to result!
  |     |     |     |   RETURN
  |     |     |     |   BACKTRACK: current="(()"
  |     |     |   RETURN
  |     |     |   BACKTRACK: current="(("
  |     |   RETURN
  |     |   BACKTRACK: current="("
  |     |
  |     |-- CAN ADD ')'? close=0 < open=1, YES
  |     |   current="()"
  |     |   CALL backtrack(open=1, close=1, current="()")
  |     |     |
  |     |     |-- CAN ADD '('? open=1 < n=2, YES
  |     |     |   current="()("
  |     |     |   CALL backtrack(open=2, close=1, current="()(")
  |     |     |     |
  |     |     |     |-- CAN ADD '('? open=2 == n=2, NO
  |     |     |     |
  |     |     |     |-- CAN ADD ')'? close=1 < open=2, YES
  |     |     |     |   current="()()"
  |     |     |     |   CALL backtrack(open=2, close=2, current="()()")
  |     |     |     |     BASE CASE: length=4=2n, add "()()" to result!
  |     |     |     |   RETURN
  |     |     |     |   BACKTRACK: current="()("
  |     |     |   RETURN
  |     |     |   BACKTRACK: current="()"
  |     |     |
  |     |     |-- CAN ADD ')'? close=1 == open=1, NO  <-- PRUNED!
  |     |     |   WHY: close is not less than open. Placing ')' here would mean
  |     |     |   more closes than opens in the prefix, which is ALWAYS invalid.
  |     |     |   We'd get "())" which has no matching '(' for the last ')'.
  |     |   RETURN
  |     |   BACKTRACK: current="("
  |   RETURN
  |   BACKTRACK: current=""
  |
  |-- CAN ADD ')'? close=0 == open=0, NO  <-- PRUNED!
  |   WHY: Can't start with ')'. That would be immediately unmatched.

Final result: ["(())", "()()"]
(The Catalan number C(2) = 2, which matches.)
```

---

## 5. N-Queens (LeetCode 51)

**Problem:** Place `n` queens on an `n x n` chessboard such that no two queens attack each other (no same row, column, or diagonal).

### Recursion Tree for `n = 4`

We place queens row by row. At each row, we try each column and check safety.

```
Row 0: Try columns 0,1,2,3
                                f(row=0, board=empty)
                /           |              |            \
           col=0          col=1          col=2         col=3
          Q at (0,0)     Q at (0,1)     Q at (0,2)   Q at (0,3)
              |              |              |              |
         f(row=1)       f(row=1)       f(row=1)       f(row=1)

For Q at (0,1) [column 1]:
  Row 1: Check each column
    col=0: diagonal check -- (1,0) on diagonal with (0,1)? 
           |1-0|==|0-1|? 1==1 YES -> CONFLICT, PRUNE X
    col=1: same column as (0,1) -> CONFLICT, PRUNE X  
    col=2: diagonal check -- |1-0|==|2-1|? 1==1 YES -> CONFLICT, PRUNE X
    col=3: no conflicts! Place Q at (1,3)
           |
      f(row=2, queens at (0,1),(1,3))
        col=0: check (0,1): |2-0|==|0-1|? 2!=1 OK
               check (1,3): |2-1|==|0-3|? 1!=3 OK
               Place Q at (2,0)!
               |
          f(row=3, queens at (0,1),(1,3),(2,0))
            col=0: same col as (2,0) -> PRUNE X
            col=1: same col as (0,1) -> PRUNE X
            col=2: check (0,1): |3-0|==|2-1|? 3!=1 OK
                   check (1,3): |3-1|==|2-3|? 2!=1 OK
                   check (2,0): |3-2|==|2-0|? 1!=2 OK
                   Place Q at (3,2)!
                   SOLUTION FOUND! [(0,1),(1,3),(2,0),(3,2)]
                   .Q..
                   ...Q
                   Q...
                   ..Q.
            col=3: same col as (1,3) -> PRUNE X
        col=1: same col as (0,1) -> PRUNE X
        col=2: check (0,1): |2-0|==|2-1|? 2!=1 OK
               check (1,3): |2-1|==|2-3|? 1==1 -> CONFLICT, PRUNE X
        col=3: same col as (1,3) -> PRUNE X

PRUNING SUMMARY for n=4:
  Total possible placements without constraints: 4^4 = 256
  Valid solutions: 2
  Branches pruned: The vast majority (column and diagonal conflicts cut early)

BOTH SOLUTIONS for n=4:
  Solution 1:        Solution 2:
  . Q . .            . . Q .
  . . . Q            Q . . .
  Q . . .            . . . Q
  . . Q .            . Q . .
```

### Heavily Commented Java Solution

```java
import java.util.*;

class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> result = new ArrayList<>();
        // WHY: `queens[row] = col` means there's a queen at (row, col).
        // We use a 1D array because there's exactly ONE queen per row.
        // This automatically prevents two queens in the same row.
        int[] queens = new int[n];
        Arrays.fill(queens, -1);

        // WHY: These arrays track which columns and diagonals are "attacked".
        // Using boolean arrays gives O(1) lookup instead of scanning all placed queens.
        //
        // DIAGONAL ENCODING:
        // - Main diagonal (top-left to bottom-right): all cells on the same
        //   diagonal have the SAME value of (row - col).
        //   Example: (0,0),(1,1),(2,2) all have row-col = 0
        //   Example: (0,1),(1,2),(2,3) all have row-col = -1
        //
        // - Anti-diagonal (top-right to bottom-left): all cells on the same
        //   anti-diagonal have the SAME value of (row + col).
        //   Example: (0,2),(1,1),(2,0) all have row+col = 2
        boolean[] cols = new boolean[n];            // cols[c] = true if column c is attacked
        boolean[] diag1 = new boolean[2 * n - 1];   // diag1[row-col+n-1] for main diagonals
        boolean[] diag2 = new boolean[2 * n - 1];   // diag2[row+col] for anti-diagonals

        backtrack(n, 0, queens, cols, diag1, diag2, result);
        return result;
    }

    private void backtrack(int n, int row, int[] queens,
                           boolean[] cols, boolean[] diag1, boolean[] diag2,
                           List<List<String>> result) {
        // BASE CASE: All n queens have been placed successfully.
        // WHY: If we reach row == n, we've placed queens in rows 0..n-1
        // without any conflicts, so this is a valid solution.
        if (row == n) {
            // Convert queens[] array to the board string representation.
            List<String> board = new ArrayList<>();
            for (int r = 0; r < n; r++) {
                char[] line = new char[n];
                Arrays.fill(line, '.');
                line[queens[r]] = 'Q';
                board.add(new String(line));
            }
            result.add(board);
            return;
        }

        // TRY each column in the current row.
        // WHY: We process ONE row at a time (row 0, then 1, then 2...).
        // This guarantees no two queens share a row (each row gets exactly one queen).
        // We only need to check column and diagonal conflicts.
        for (int col = 0; col < n; col++) {
            // CHECK 1: Is this column already occupied?
            // WHY: If cols[col] is true, another queen in a previous row
            // is in the same column. Queens attack along columns.
            if (cols[col]) continue;  // PRUNE: column conflict

            // CHECK 2: Is the main diagonal (row-col) already occupied?
            // WHY: Two queens at (r1,c1) and (r2,c2) are on the same main
            // diagonal if r1-c1 == r2-c2. We offset by n-1 to make the index non-negative.
            int d1 = row - col + n - 1;
            if (diag1[d1]) continue;  // PRUNE: main diagonal conflict

            // CHECK 3: Is the anti-diagonal (row+col) already occupied?
            // WHY: Two queens are on the same anti-diagonal if r1+c1 == r2+c2.
            int d2 = row + col;
            if (diag2[d2]) continue;  // PRUNE: anti-diagonal conflict

            // CHOOSE: Place queen at (row, col).
            // Mark the column and both diagonals as attacked.
            queens[row] = col;
            cols[col] = true;
            diag1[d1] = true;
            diag2[d2] = true;

            // EXPLORE: Move to the next row.
            backtrack(n, row + 1, queens, cols, diag1, diag2, result);

            // UN-CHOOSE (BACKTRACK): Remove queen from (row, col).
            // WHY: We need to try other columns for this row.
            // Restore the column and diagonal markers.
            queens[row] = -1;
            cols[col] = false;
            diag1[d1] = false;
            diag2[d2] = false;
        }
    }
}
```

### Dry Run: `n = 4`

```
CALL backtrack(row=0)
  State: cols=[F,F,F,F], no queens placed

  |-- col=0: cols[0]=F, diag1[0-0+3]=diag1[3]=F, diag2[0+0]=diag2[0]=F
  |   ALL CLEAR. Place Q at (0,0)
  |   cols=[T,F,F,F], diag1[3]=T, diag2[0]=T
  |   CALL backtrack(row=1)
  |     |-- col=0: cols[0]=T, SKIP (column conflict with row 0)
  |     |-- col=1: cols[1]=F, diag1[1-1+3]=diag1[3]=T, SKIP (diagonal conflict!)
  |     |          WHY: (0,0) and (1,1) have same row-col = 0, same main diagonal
  |     |-- col=2: cols[2]=F, diag1[1-2+3]=diag1[2]=F, diag2[1+2]=diag2[3]=F
  |     |   ALL CLEAR. Place Q at (1,2)
  |     |   cols=[T,F,T,F], diag1[2]=T, diag2[3]=T
  |     |   CALL backtrack(row=2)
  |     |     |-- col=0: cols[0]=T, SKIP
  |     |     |-- col=1: cols[1]=F, diag1[2-1+3]=diag1[4]=F, diag2[2+1]=diag2[3]=T
  |     |     |   SKIP (anti-diagonal conflict with (1,2): 1+2=3=2+1)
  |     |     |-- col=2: cols[2]=T, SKIP
  |     |     |-- col=3: cols[3]=F, diag1[2-3+3]=diag1[2]=T
  |     |     |   SKIP (main diagonal conflict with (1,2): 1-2=-1=2-3)
  |     |     ALL COLUMNS FAILED. Return (dead end, fully pruned!)
  |     |   BACKTRACK: remove Q from (1,2)
  |     |
  |     |-- col=3: cols[3]=F, diag1[1-3+3]=diag1[1]=F, diag2[1+3]=diag2[4]=F
  |     |   ALL CLEAR. Place Q at (1,3)
  |     |   cols=[T,F,F,T], diag1[1]=T, diag2[4]=T
  |     |   CALL backtrack(row=2)
  |     |     |-- col=0: cols[0]=T, SKIP
  |     |     |-- col=1: cols[1]=F, diag1[2-1+3]=diag1[4]=F... wait
  |     |     |          diag1[4]? Let me recalculate: diag1 for (1,3) is 1-3+3=1
  |     |     |          For (2,1): diag1[2-1+3]=diag1[4]=F
  |     |     |          diag2[2+1]=diag2[3]=F
  |     |     |          ALL CLEAR. Place Q at (2,1)
  |     |     |          cols=[T,T,F,T], diag1[4]=T, diag2[3]=T
  |     |     |          CALL backtrack(row=3)
  |     |     |            |-- col=0: cols[0]=T, SKIP
  |     |     |            |-- col=1: cols[1]=T, SKIP
  |     |     |            |-- col=2: cols[2]=F
  |     |     |            |   diag1[3-2+3]=diag1[4]=T, SKIP (diagonal!)
  |     |     |            |-- col=3: cols[3]=T, SKIP
  |     |     |            ALL FAILED. Dead end.
  |     |     |          BACKTRACK: remove Q from (2,1)
  |     |     |
  |     |     |-- col=2: cols[2]=F, diag1[2-2+3]=diag1[3]=T
  |     |     |   SKIP (main diagonal conflict with (0,0): row-col both = 0)
  |     |     |-- col=3: cols[3]=T, SKIP
  |     |     ALL COLUMNS FAILED.
  |     |   BACKTRACK: remove Q from (1,3)
  |   BACKTRACK: remove Q from (0,0)

  |-- col=1: Place Q at (0,1)
  |   cols=[F,T,F,F], diag1[0-1+3]=diag1[2]=T, diag2[0+1]=diag2[1]=T
  |   CALL backtrack(row=1)
  |     |-- col=0: diag1[1-0+3]=diag1[4]=F, diag2[1+0]=diag2[1]=T
  |     |   SKIP (anti-diagonal conflict: (0,1) and (1,0) have 0+1=1+0=1)
  |     |-- col=1: cols[1]=T, SKIP
  |     |-- col=2: diag1[1-2+3]=diag1[2]=T
  |     |   SKIP (main diagonal conflict: (0,1) and (1,2) have 0-1=1-2=-1)
  |     |-- col=3: cols[3]=F, diag1[1-3+3]=diag1[1]=F, diag2[1+3]=diag2[4]=F
  |     |   ALL CLEAR. Place Q at (1,3)
  |     |   CALL backtrack(row=2)
  |     |     |-- col=0: cols[0]=F, diag1[2-0+3]=diag1[5]=F, diag2[2+0]=diag2[2]=F
  |     |     |   ALL CLEAR! Place Q at (2,0)
  |     |     |   CALL backtrack(row=3)
  |     |     |     |-- col=0: cols[0]=T, SKIP
  |     |     |     |-- col=1: cols[1]=T, SKIP
  |     |     |     |-- col=2: cols[2]=F, diag1[3-2+3]=diag1[4]=F
  |     |     |     |          diag2[3+2]=diag2[5]=F
  |     |     |     |          ALL CLEAR! Place Q at (3,2)
  |     |     |     |          row=4 == n=4, SOLUTION FOUND!
  |     |     |     |          Queens at: (0,1),(1,3),(2,0),(3,2)
  |     |     |     |           .Q..
  |     |     |     |           ...Q
  |     |     |     |           Q...
  |     |     |     |           ..Q.
  |     |     |     |-- col=3: cols[3]=T, SKIP
  |     |     |   BACKTRACK: remove Q from (2,0)
  |     |     |
  |     |     |-- ... (continue exploring, eventually find second solution)

  ... (col=2 at row 0 leads to second solution: (0,2),(1,0),(2,3),(3,1))

Final result: 2 solutions for n=4
```

---

## 6. Word Search (LeetCode 79)

**Problem:** Given an `m x n` grid of characters and a string `word`, return `true` if `word` exists in the grid. The word can be constructed from letters of sequentially adjacent cells (horizontally or vertically), without using the same cell twice.

### Recursion Tree for small example

```
Board:         Word: "ABC"
A B C
D E F

Starting at (0,0) = 'A' matches word[0]:

                    f(row=0, col=0, idx=0)
                    'A' == word[0]='A', MATCH!
                    Mark (0,0) as visited: board[0][0] = '#'
                    /        |         |         \
               UP(invalid) DOWN    LEFT(invalid) RIGHT
               (-1,0)     (1,0)    (0,-1)       (0,1)
                 X          |         X            |
                         'D'!=word[1]='B'      'B'==word[1]='B'
                         PRUNE X               MATCH!
                                               Mark (0,1)='#'
                                               /    |      |       \
                                           UP(inv) DOWN  LEFT     RIGHT
                                           (-1,1)  (1,1) (0,0)   (0,2)
                                             X      |     |        |
                                                'E'!='C' '#'!='C' 'C'=='C'
                                                PRUNE X  PRUNE X  MATCH!
                                                                   idx=2=len-1
                                                                   FOUND!
                                                                   return true

BACKTRACKING IN ACTION:
- When we visit (0,0), we mark it '#' so the path through (0,1) can't revisit it.
- After exploring from (0,1), if we backtrack, we RESTORE (0,0) back to 'A'.
- The '#' mark prevents cycles like A->B->A->B->...

PRUNING CONDITIONS:
1. Out of bounds: row < 0 || row >= m || col < 0 || col >= n
2. Character mismatch: board[row][col] != word[idx]
3. Already visited: board[row][col] == '#' (our visited marker)
```

### Full Grid Example

```
Board:           Word: "ABCCED"
A B C E
S F C S
A D E E

Attempt starting from (0,0)='A':
  (0,0)A -> (0,1)B -> (0,2)C -> (0,3)E? No, word[3]='C'
                                 BACKTRACK to (0,2)
                       (0,2)C -> (1,2)C -> (1,1)? 'F'!='E' PRUNE
                                           (2,2)E -> (2,1)D -> FOUND "ABCCED"!

PATH TAKEN: (0,0)->(0,1)->(0,2)->(1,2)->(2,2)->(2,1)
             A       B       C      C      E      D

Cells marked '#' during the successful path:
Step 0: A# B  C  E     Step 3: #  #  #  E
        S  F  C  S             S  F  C# S
        A  D  E  E             A  D  E  E

After finding the word, all marks are restored (backtracking unwinds).
```

### Heavily Commented Java Solution

```java
import java.util.*;

class Solution {
    public boolean exist(char[][] board, String word) {
        int m = board.length, n = board[0].length;

        // WHY: We try EVERY cell as a potential starting position.
        // The word can start anywhere on the board.
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                // OPTIMIZATION: Only start DFS if the first character matches.
                // WHY: If board[i][j] != word.charAt(0), there's no point exploring
                // from this cell. This is a simple but effective pruning.
                if (board[i][j] == word.charAt(0)) {
                    if (backtrack(board, word, i, j, 0)) {
                        return true;  // Found the word! Early exit.
                    }
                }
            }
        }
        return false;  // Tried all starting positions, word not found.
    }

    // WHY: directions array makes the "try all 4 neighbors" code clean.
    // Instead of 4 separate recursive calls, we loop over directions.
    private final int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};  // up, down, left, right

    private boolean backtrack(char[][] board, String word,
                              int row, int col, int idx) {
        // BASE CASE: We've matched ALL characters of the word.
        // WHY: idx == word.length() means characters word[0..length-1] have all
        // been matched by cells along our path. The word exists!
        if (idx == word.length()) {
            return true;
        }

        // PRUNING CHECK 1: Out of bounds.
        // WHY: We can't step outside the grid.
        if (row < 0 || row >= board.length || col < 0 || col >= board[0].length) {
            return false;
        }

        // PRUNING CHECK 2: Character mismatch OR already visited.
        // WHY: If board[row][col] != word.charAt(idx), this path can't form the word.
        // If board[row][col] == '#', we've already used this cell in our
        // current path (cycle detection).
        if (board[row][col] != word.charAt(idx)) {
            return false;
        }

        // CHOOSE: Mark current cell as visited.
        // WHY: We use '#' as a sentinel to mark "this cell is part of our
        // current path." This prevents revisiting the same cell, which would
        // create invalid paths. We save the original character to restore later.
        //
        // ALTERNATIVE: We could use a separate visited[][] matrix, but modifying
        // the board in-place saves O(m*n) space. The tradeoff is we temporarily
        // mutate the input (fine for this problem).
        char saved = board[row][col];
        board[row][col] = '#';  // Mark as visited (any char not in word works)

        // EXPLORE: Try all 4 adjacent cells.
        // WHY: The word can go in any direction (up/down/left/right) at each step.
        // We recurse with idx+1 because we've just matched word.charAt(idx) at (row,col).
        for (int[] dir : dirs) {
            int newRow = row + dir[0];
            int newCol = col + dir[1];

            if (backtrack(board, word, newRow, newCol, idx + 1)) {
                // WHY: If any direction leads to a complete match, return true
                // immediately. No need to explore other directions (short-circuit).
                // NOTE: We could restore board[row][col] here for cleanliness,
                // but since we're returning true all the way up, it doesn't matter.
                board[row][col] = saved;  // Restore before returning (good practice)
                return true;
            }
        }

        // UN-CHOOSE (BACKTRACK): Restore the cell's original character.
        // WHY: We're done exploring all paths through this cell from this
        // direction. We need to "unvisit" it so that OTHER paths (starting
        // from different cells or different directions) can use this cell.
        //
        // CRITICAL INSIGHT: Without this restoration, once we mark (row,col)
        // as '#' and fail to find the word through it, ALL future paths that
        // need this cell would also fail. This would give wrong answers.
        board[row][col] = saved;

        return false;  // None of the 4 directions led to a complete match.
    }
}
```

### Dry Run: Board = `[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]`, Word = "SEE"

```
Try every starting cell looking for 'S':
  (0,0)='A' != 'S', skip
  (0,1)='B' != 'S', skip
  (0,2)='C' != 'S', skip
  (0,3)='E' != 'S', skip
  (1,0)='S' == 'S'! Start backtracking from here.

CALL backtrack(row=1, col=0, idx=0)
  board[1][0]='S' == word[0]='S', MATCH!
  SAVE 'S', mark board[1][0]='#'
  Board state: A B C E
               # F C S
               A D E E
  
  Try UP (0,0): board[0][0]='A' != word[1]='E', return false
  Try DOWN (2,0): board[2][0]='A' != word[1]='E', return false
  Try LEFT (1,-1): out of bounds, return false
  Try RIGHT (1,1): board[1][1]='F' != word[1]='E', return false
  
  ALL DIRECTIONS FAILED.
  BACKTRACK: restore board[1][0]='S'
  Return false.

Continue scanning... (1,3)='S' == 'S'! Start backtracking from here.

CALL backtrack(row=1, col=3, idx=0)
  board[1][3]='S' == word[0]='S', MATCH!
  SAVE 'S', mark board[1][3]='#'
  Board state: A B C E
               S F C #
               A D E E
  
  Try UP (0,3): board[0][3]='E' == word[1]='E', MATCH!
    CALL backtrack(row=0, col=3, idx=1)
      SAVE 'E', mark board[0][3]='#'
      Board state: A B C #
                   S F C #
                   A D E E
      
      Try UP (-1,3): out of bounds, return false
      Try DOWN (1,3): board[1][3]='#' != word[2]='E', return false
        WHY: (1,3) is marked '#' because it's our starting cell!
        This prevents revisiting it. The backtrack mark is working!
      Try LEFT (0,2): board[0][2]='C' != word[2]='E', return false
      Try RIGHT (0,4): out of bounds, return false
      
      ALL FAILED. BACKTRACK: restore board[0][3]='E'. Return false.
  
  Try DOWN (2,3): board[2][3]='E' == word[1]='E', MATCH!
    CALL backtrack(row=2, col=3, idx=1)
      SAVE 'E', mark board[2][3]='#'
      Board state: A B C E
                   S F C #
                   A D E #
      
      Try UP (1,3): board[1][3]='#' != word[2]='E', return false
        (Visited marker prevents going back to start!)
      Try DOWN (3,3): out of bounds, return false
      Try LEFT (2,2): board[2][2]='E' == word[2]='E', MATCH!
        CALL backtrack(row=2, col=2, idx=2)
          idx+1 = 3 == word.length() = 3
          BASE CASE REACHED! Return true!
        Return true propagates up!
      
      Restore board[2][3]='E' (good practice)
      Return true!
  
  Restore board[1][3]='S'
  Return true!

FINAL ANSWER: true

Path found: (1,3)S -> (2,3)E -> (2,2)E = "SEE"
```

---

## Summary: Common Backtracking Patterns

| Problem | Branching Factor | Pruning Strategy | Key Insight |
|---------|-----------------|------------------|-------------|
| Subsets | 2 (include/exclude) | None needed | Every node is valid |
| Permutations | n (all unused) | Skip used elements | Order matters, loop from 0 |
| Combination Sum | k candidates | Sum exceeds target | Pass `i` not `i+1` for reuse |
| Generate Parens | 2 (open/close) | Count constraints | close < open invariant |
| N-Queens | n columns | Col + 2 diagonals | row-col and row+col encoding |
| Word Search | 4 directions | Bounds + visited + mismatch | In-place marking with restore |

### The Universal Backtracking Template

```java
void backtrack(state, choices) {
    if (isGoal(state)) {
        recordSolution(state);
        return;
    }

    for (choice : choices) {
        if (!isValid(choice, state)) continue;  // PRUNE

        makeChoice(choice, state);              // CHOOSE
        backtrack(nextState, nextChoices);       // EXPLORE
        undoChoice(choice, state);              // UN-CHOOSE (BACKTRACK)
    }
}
```

The key questions for any backtracking problem:
1. **What is a "choice"?** (element to include, column to place queen, direction to move)
2. **What makes a choice invalid?** (sum too large, column attacked, cell visited)
3. **When is a solution complete?** (all elements decided, all queens placed, word fully matched)
4. **How do we avoid duplicates?** (startIdx for combinations, used[] for permutations)
