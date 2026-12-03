# 04 - Partitioning Problems

## Pattern Overview

Partitioning problems ask you to split a string or array into segments where each segment satisfies some constraint. The backtracking template:

```
For each possible split point from current position:
    If this segment is valid:
        Choose: add segment to current partition
        Explore: recurse on remaining portion
        Unchoose: remove segment
```

---

## Problem 1: Palindrome Partitioning (LC 131)

**Problem**: Given a string `s`, partition it such that every substring is a palindrome. Return all such partitions.

**Key Insight**: At each position, try all possible end points. If the substring is a palindrome, recurse on the remainder. Optimize palindrome checking with DP precomputation.

```python
class Solution:
    def partition(self, s: str) -> list[list[str]]:
        n = len(s)
        # Precompute palindrome table: dp[i][j] = is s[i..j] palindrome?
        dp = [[False] * n for _ in range(n)]
        for i in range(n - 1, -1, -1):
            for j in range(i, n):
                if s[i] == s[j] and (j - i <= 2 or dp[i + 1][j - 1]):
                    dp[i][j] = True

        result = []
        current = []
        self.backtrack(s, dp, 0, current, result)
        return result

    def backtrack(self, s: str, dp: list[list[bool]], start: int,
                  current: list[str], result: list[list[str]]) -> None:
        if start == len(s):
            result.append(current[:])
            return

        for end in range(start, len(s)):
            if not dp[start][end]:
                continue  # Prune: not a palindrome

            current.append(s[start:end + 1])
            self.backtrack(s, dp, end + 1, current, result)
            current.pop()
# Time: O(n * 2^n) - 2^(n-1) possible partitions, O(n) to copy each
# Space: O(n^2) for dp table + O(n) recursion
```

**Dry-run** (s = "aab"):
```
Palindrome table:
  dp[0][0]='a' = true
  dp[1][1]='a' = true
  dp[2][2]='b' = true
  dp[0][1]='aa' = true (s[0]==s[1], length<=2)
  dp[0][2]='aab' = false (s[0]!=s[2])
  dp[1][2]='ab' = false (s[1]!=s[2])

Backtrack:
  start=0:
    end=0: "a" is palindrome -> current=["a"]
      start=1:
        end=1: "a" is palindrome -> current=["a","a"]
          start=2:
            end=2: "b" is palindrome -> current=["a","a","b"]
              start=3: => FOUND ["a","a","b"]
        end=2: "ab" NOT palindrome, skip
    end=1: "aa" is palindrome -> current=["aa"]
      start=2:
        end=2: "b" is palindrome -> current=["aa","b"]
          start=3: => FOUND ["aa","b"]
    end=2: "aab" NOT palindrome, skip

Result: [["a","a","b"], ["aa","b"]]
```

---

## Problem 2: Partition to K Equal Sum Subsets (LC 698)

**Problem**: Given an integer array `nums` and an integer `k`, return true if it is possible to divide the array into k non-empty subsets whose sums are all equal.

**Key Insight**: This is a bin-packing problem. We have k "buckets" each with target sum = totalSum/k. Try to place each number into one of the k buckets. Critical optimizations needed to avoid TLE.

```python
class Solution:
    def canPartitionKSubsets(self, nums: list[int], k: int) -> bool:
        total_sum = sum(nums)
        if total_sum % k != 0:
            return False

        target = total_sum // k

        # Optimization 1: Sort descending - larger numbers are harder to place,
        # try them first to fail faster
        nums.sort(reverse=True)

        # If largest element > target, impossible
        if nums[0] > target:
            return False

        buckets = [0] * k
        return self.backtrack(nums, buckets, target, 0)

    def backtrack(self, nums: list[int], buckets: list[int], target: int, index: int) -> bool:
        if index == len(nums):
            # All numbers placed - verify all buckets full (guaranteed by logic)
            return True

        tried = set()  # Optimization 2: skip duplicate bucket sums

        for i in range(len(buckets)):
            # Prune: would exceed target
            if buckets[i] + nums[index] > target:
                continue

            # Optimization 3: skip buckets with same current sum
            if buckets[i] in tried:
                continue
            tried.add(buckets[i])

            # Optimization 4: if bucket is empty and we skip this number,
            # all subsequent empty buckets would also be skipped
            # (placing in first empty bucket is equivalent to any empty bucket)

            buckets[i] += nums[index]       # Choose
            if self.backtrack(nums, buckets, target, index + 1):
                return True
            buckets[i] -= nums[index]       # Unchoose

            # Optimization 5: if bucket was empty before and we couldn't fill it,
            # no point trying other empty buckets
            if buckets[i] == 0:
                break

        return False
# Time: O(k * 2^n) with optimizations, worst case O(k^n)
# Space: O(n + k)
```

**Alternative approach: Bitmask DP** (often faster for n <= 16):

```python
class Solution:
    def canPartitionKSubsets(self, nums: list[int], k: int) -> bool:
        n = len(nums)
        total_sum = sum(nums)
        if total_sum % k != 0:
            return False
        target = total_sum // k

        # dp[mask] = current sum of the last (partially filled) bucket
        # -1 means this state is unreachable
        dp = [-1] * (1 << n)
        dp[0] = 0

        for mask in range(1 << n):
            if dp[mask] == -1:
                continue

            for i in range(n):
                if mask & (1 << i):
                    continue  # Already used

                new_sum = dp[mask] + nums[i]
                # dp[mask] % target gives current bucket's sum
                if dp[mask] % target + nums[i] <= target:
                    dp[mask | (1 << i)] = new_sum

        return dp[(1 << n) - 1] == total_sum
# Time: O(n * 2^n), Space: O(2^n)
```

---

## Problem 3: Word Break II (LC 140)

**Problem**: Given a string `s` and a dictionary `wordDict`, add spaces to `s` to construct sentences where each word is in the dictionary. Return all such possible sentences.

**Key Insight**: This is backtracking + memoization. At each position, try all dictionary words that match from the current position. Memoize to avoid recomputation of overlapping subproblems.

```python
class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> list[str]:
        dict_ = set(wordDict)
        memo = {}  # start -> list of sentences

        def backtrack(start: int) -> list[str]:
            if start in memo:
                return memo[start]

            result = []

            if start == len(s):
                result.append("")  # Empty string signals end
                return result

            for end in range(start + 1, len(s) + 1):
                word = s[start:end]
                if word not in dict_:
                    continue

                suffixes = backtrack(end)
                for suffix in suffixes:
                    result.append(word + (" " + suffix if suffix else ""))

            memo[start] = result
            return result

        return backtrack(0)
# Time: O(n^2 * 2^n) worst case, much better with memoization in practice
# Space: O(n * 2^n) for storing results
```

**Alternative without memoization (pure backtracking)**:

```python
class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> list[str]:
        dict_ = set(wordDict)
        result = []
        current = []
        self.backtrack(s, dict_, 0, current, result)
        return result

    def backtrack(self, s: str, dict_: set[str], start: int,
                  current: list[str], result: list[str]) -> None:
        if start == len(s):
            result.append(" ".join(current))
            return

        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word not in dict_:
                continue

            current.append(word)
            self.backtrack(s, dict_, end, current, result)
            current.pop()
```

**Dry-run** (s = "catsanddog", dict = ["cat","cats","and","sand","dog"]):
```
start=0:
  end=3: "cat" in dict -> recurse(start=3)
    start=3:
      end=7: "sand" in dict -> recurse(start=7)
        start=7:
          end=10: "dog" in dict -> recurse(start=10)
            start==10: => "cat sand dog"
      end=6: "san" NOT in dict
      ...
  end=4: "cats" in dict -> recurse(start=4)
    start=4:
      end=7: "and" in dict -> recurse(start=7)
        start=7:
          end=10: "dog" in dict -> recurse(start=10)
            start==10: => "cats and dog"

Result: ["cat sand dog", "cats and dog"]
```

---

## Problem 4: Restore IP Addresses (LC 93)

**Problem**: Given a string `s` containing only digits, return all possible valid IP addresses by inserting dots.

**Key Insight**: An IP has exactly 4 segments, each 1-3 digits, value 0-255, no leading zeros (except "0" itself). We partition the string into exactly 4 parts.

```python
class Solution:
    def restoreIpAddresses(self, s: str) -> list[str]:
        result = []
        current = []
        self.backtrack(s, 0, current, result)
        return result

    def backtrack(self, s: str, start: int, current: list[str],
                  result: list[str]) -> None:
        # Base case: used all 4 segments and consumed entire string
        if len(current) == 4:
            if start == len(s):
                result.append(".".join(current))
            return

        # Pruning: remaining characters must fit remaining segments
        remaining = len(s) - start
        segments_left = 4 - len(current)
        if remaining < segments_left or remaining > segments_left * 3:
            return

        # Try segments of length 1, 2, or 3
        length = 1
        while length <= 3 and start + length <= len(s):
            segment = s[start:start + length]

            # Validation
            if length > 1 and segment[0] == '0':
                break    # No leading zeros
            if length == 3 and int(segment) > 255:
                break    # Max value 255

            current.append(segment)
            self.backtrack(s, start + length, current, result)
            current.pop()
            length += 1
# Time: O(1) - bounded by 3^4 = 81 combinations, string length <= 12
# Space: O(1) - at most 4 levels deep
```

**Dry-run** (s = "25525511135"):
```
Segments tried (showing valid paths only):
  "2" . "5" . "5" . "25511135" -> too long for last segment, pruned
  "2" . "55" . "255" . "11135" -> too long for last segment, pruned
  "255" . "2" . "55" . "11135" -> too long for last segment, pruned
  "255" . "25" . "5" . "11135" -> too long for last segment, pruned
  "255" . "255" . "1" . "1135" -> too long for last segment, pruned
  "255" . "255" . "11" . "135" -> valid! => "255.255.11.135"
  "255" . "255" . "111" . "35" -> valid! => "255.255.111.35"

Result: ["255.255.11.135", "255.255.111.35"]
```

---

## Problem 5: Expression Add Operators (LC 282)

**Problem**: Given a string `num` of digits and an integer `target`, return all expressions by inserting +, -, or * between digits that evaluate to target.

**Key Insight**: At each position, we decide:
1. How many digits form the next number (handle leading zeros)
2. Which operator to use (+, -, *)

For multiplication precedence, we track the last operand so we can "undo" the previous addition and apply multiplication correctly.

```python
class Solution:
    def addOperators(self, num: str, target: int) -> list[str]:
        result = []
        # expr is built as an immutable str, so no resize/undo step is needed
        self.backtrack(num, target, 0, 0, 0, "", result)
        return result

    def backtrack(self, num: str, target: int, index: int,
                  currentVal: int, lastOperand: int,
                  expr: str, result: list[str]) -> None:
        # Python ints are arbitrary precision: no long long needed
        if index == len(num):
            if currentVal == target:
                result.append(expr)
            return

        for i in range(index, len(num)):
            # No leading zeros (except "0" itself)
            if i > index and num[index] == '0':
                break

            part = num[index:i + 1]
            val = int(part)

            if index == 0:
                # First number: no operator needed
                self.backtrack(num, target, i + 1, val, val, expr + part, result)
            else:
                # Try addition
                self.backtrack(num, target, i + 1, currentVal + val, val,
                               expr + "+" + part, result)

                # Try subtraction
                self.backtrack(num, target, i + 1, currentVal - val, -val,
                               expr + "-" + part, result)

                # Try multiplication
                # Undo last operand, then apply (lastOperand * val)
                self.backtrack(num, target, i + 1,
                               currentVal - lastOperand + lastOperand * val,
                               lastOperand * val, expr + "*" + part, result)
# Time: O(4^n * n) - at each of n positions, 4 choices (digit or +,-,*)
# Space: O(n) recursion depth
```

**Multiplication Handling Explained**:
```
Consider "1+2*3":
- After processing "1+2": currentVal=3, lastOperand=2
- When we see "*3":
  - Wrong: 3 * 3 = 9 (treating it as (1+2)*3)
  - Correct: Undo last addition: 3 - 2 = 1, then add 2*3: 1 + 6 = 7
  - Formula: currentVal - lastOperand + lastOperand * newVal
            = 3 - 2 + 2*3 = 7

This is why we track lastOperand: to handle operator precedence without
building an expression tree.
```

**Dry-run** (num = "123", target = 6):
```
index=0, expr=""
  part="1", val=1: expr="1", currentVal=1, lastOp=1
    index=1:
      part="2", val=2:
        +: expr="1+2", currentVal=3, lastOp=2
          index=2:
            part="3", val=3:
              +: expr="1+2+3", currentVal=6, lastOp=3 => 6==6 FOUND!
              -: expr="1+2-3", currentVal=0
              *: expr="1+2*3", currentVal=3-2+2*3=7
        -: expr="1-2", currentVal=-1, lastOp=-2
          index=2:
            part="3", val=3:
              +: expr="1-2+3", currentVal=2
              -: expr="1-2-3", currentVal=-4
              *: expr="1-2*3", currentVal=-1-(-2)+(-2)*3=-1+2-6=-5
        *: expr="1*2", currentVal=1-1+1*2=2, lastOp=1*2=2
          index=2:
            part="3", val=3:
              +: expr="1*2+3", currentVal=5
              -: expr="1*2-3", currentVal=-1
              *: expr="1*2*3", currentVal=2-2+2*3=6 => 6==6 FOUND!
      part="23", val=23:
        +: expr="1+23", currentVal=24
        -: expr="1-23", currentVal=-22
        *: expr="1*23", currentVal=23
  part="12", val=12: expr="12", currentVal=12, lastOp=12
    ... (generates "12-6"? no, remaining is "3")
    part="3":
      +: "12+3"=15, -: "12-3"=9, *: "12*3"=36
  part="123", val=123: expr="123", currentVal=123 != 6

Result: ["1+2+3", "1*2*3"]
```

---

## Summary: Partitioning Pattern

| Problem | Segments | Constraint | Key Technique |
|---------|----------|-----------|---------------|
| Palindrome Partition | Variable | Each part is palindrome | DP precomputation for palindrome check |
| K Equal Sum Subsets | Exactly k | Equal sums | Sort descending + bucket filling |
| Word Break II | Variable | Each word in dictionary | Memoization on start index |
| Restore IP | Exactly 4 | 0-255, no leading zeros | Length pruning (1-3 per segment) |
| Expression Operators | n digits | Evaluate to target | Track lastOperand for * precedence |

## Common Pitfalls

1. **Leading zeros**: "01" is not a valid number in most problems
2. **Integer overflow**: In C++/Java you need `long long`/`long` for Expression Add Operators; Python ints are arbitrary precision, so it is not an issue
3. **Forgetting to consume entire input**: Base case should verify start == len(s)
4. **K Equal Sum**: Without optimizations, TLE is almost guaranteed - sorting descending is crucial
5. **Multiplication precedence**: The lastOperand trick is unintuitive but essential
