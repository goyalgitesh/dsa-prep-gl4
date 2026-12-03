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

```python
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
                continue

            used[i] = True
            current.append(nums[i])
            self.backtrack(nums, used, current, result)
            current.pop()
            used[i] = False
# Time: O(n * n!), Space: O(n)
```

### Solution B: Swap-Based Template

```python
class Solution:
    def permute(self, nums: list[int]) -> list[list[int]]:
        result = []
        self.backtrack(nums, 0, result)
        return result

    def backtrack(self, nums: list[int], start: int, result: list[list[int]]) -> None:
        if start == len(nums):
            result.append(nums[:])
            return

        for i in range(start, len(nums)):
            nums[start], nums[i] = nums[i], nums[start]    # Choose: place nums[i] at position start
            self.backtrack(nums, start + 1, result)        # Explore
            nums[start], nums[i] = nums[i], nums[start]    # Unchoose: restore
# Time: O(n * n!), Space: O(n) recursion only (no extra arrays)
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

```python
class Solution:
    def permuteUnique(self, nums: list[int]) -> list[list[int]]:
        result = []
        current = []
        used = [False] * len(nums)
        nums.sort()  # CRITICAL: sort for duplicate detection
        self.backtrack(nums, used, current, result)
        return result

    def backtrack(self, nums: list[int], used: list[bool],
                  current: list[int], result: list[list[int]]) -> None:
        if len(current) == len(nums):
            result.append(current[:])
            return

        for i in range(len(nums)):
            if used[i]:
                continue

            # Key dedup logic: if same as previous AND previous not used,
            # skip to avoid duplicate permutations
            if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:
                continue

            used[i] = True
            current.append(nums[i])
            self.backtrack(nums, used, current, result)
            current.pop()
            used[i] = False
# Time: O(n * n!), Space: O(n)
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

```python
class Solution:
    def nextPermutation(self, nums: list[int]) -> None:
        n = len(nums)

        # Step 1: Find the pivot (rightmost element smaller than its next)
        i = n - 2
        while i >= 0 and nums[i] >= nums[i + 1]:
            i -= 1

        if i >= 0:
            # Step 2: Find rightmost element greater than pivot
            j = n - 1
            while nums[j] <= nums[i]:
                j -= 1
            # Step 3: Swap
            nums[i], nums[j] = nums[j], nums[i]

        # Step 4: Reverse the suffix (it was in descending order)
        nums[i + 1:] = reversed(nums[i + 1:])
# Time: O(n), Space: O(1)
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

```python
class Solution:
    def getPermutation(self, n: int, k: int) -> str:
        # Precompute factorials
        factorial = [1] * (n + 1)
        for i in range(1, n + 1):
            factorial[i] = factorial[i - 1] * i

        # Available numbers
        numbers = list(range(1, n + 1))

        k -= 1  # Convert to 0-indexed

        result = []
        for i in range(n, 0, -1):
            # Which element goes at this position?
            index = k // factorial[i - 1]
            result.append(str(numbers[index]))
            numbers.pop(index)
            k %= factorial[i - 1]

        return "".join(result)
# Time: O(n^2) due to pop(index), Space: O(n)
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

```python
class Solution:
    def getHappyString(self, n: int, k: int) -> str:
        current = []
        result = []  # empty until the k-th string is found
        count = [0]  # mutable counter shared with the recursion
        self.backtrack(n, k, current, result, count)
        return "".join(result)

    def backtrack(self, n: int, k: int, current: list[str], result: list[str],
                  count: list[int]) -> None:
        if result:
            return  # Already found k-th, stop

        if len(current) == n:
            count[0] += 1
            if count[0] == k:
                result.extend(current)
            return

        for c in "abc":
            # Constraint: no two adjacent characters are equal
            if current and current[-1] == c:
                continue

            current.append(c)
            self.backtrack(n, k, current, result, count)
            current.pop()

            if result:
                return  # Early exit
# Time: O(k * n) in practice (early termination), O(3 * 2^(n-1)) worst case
# Space: O(n)
```

**Optimization**: Since the tree is regular (3 choices for first, 2 for rest), we can compute directly:
- Total happy strings of length n = 3 * 2^(n-1)
- If k > total, return ""
- Otherwise, use math to find which branch to take at each level

```python
class Solution:
    def getHappyString(self, n: int, k: int) -> str:
        # Total happy strings = 3 * 2^(n-1)
        total = 3 * (1 << (n - 1))
        if k > total:
            return ""

        k -= 1  # 0-indexed
        result = []

        # First character: 3 choices, each branch has 2^(n-1) strings
        group_size = 1 << (n - 1)
        first_idx = k // group_size
        result.append(chr(ord('a') + first_idx))
        k %= group_size

        # Subsequent characters: 2 choices per position
        for i in range(1, n):
            group_size //= 2
            idx = k // group_size
            k %= group_size

            # Two valid choices (not equal to previous)
            count = 0
            for c in "abc":
                if c == result[-1]:
                    continue
                if count == idx:
                    result.append(c)
                    break
                count += 1

        return "".join(result)
# Time: O(n), Space: O(n)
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

```python
# Using a local set to track what we've placed at position 'start'
def backtrack(nums: list[int], start: int, result: list[list[int]]) -> None:
    if start == len(nums):
        result.append(nums[:])
        return

    seen = set()  # Track values placed at 'start'
    for i in range(start, len(nums)):
        if nums[i] in seen:
            continue  # Already tried this value at 'start'
        seen.add(nums[i])

        nums[start], nums[i] = nums[i], nums[start]
        backtrack(nums, start + 1, result)
        nums[start], nums[i] = nums[i], nums[start]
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
