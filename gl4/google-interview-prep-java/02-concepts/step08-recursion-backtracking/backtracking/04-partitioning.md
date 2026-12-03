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

```java
class Solution {
    public List<List<String>> partition(String s) {
        int n = s.length();
        // Precompute palindrome table: dp[i][j] = is s[i..j] palindrome?
        boolean[][] dp = new boolean[n][n];
        for (int i = n - 1; i >= 0; i--) {
            for (int j = i; j < n; j++) {
                if (s.charAt(i) == s.charAt(j) && (j - i <= 2 || dp[i + 1][j - 1])) {
                    dp[i][j] = true;
                }
            }
        }

        List<List<String>> result = new ArrayList<>();
        List<String> current = new ArrayList<>();
        backtrack(s, dp, 0, current, result);
        return result;
    }

    void backtrack(String s, boolean[][] dp, int start,
                   List<String> current, List<List<String>> result) {
        if (start == s.length()) {
            result.add(new ArrayList<>(current));
            return;
        }

        for (int end = start; end < s.length(); end++) {
            if (!dp[start][end]) continue; // Prune: not a palindrome

            current.add(s.substring(start, end + 1));
            backtrack(s, dp, end + 1, current, result);
            current.remove(current.size() - 1);
        }
    }
}
// Time: O(n * 2^n) - 2^(n-1) possible partitions, O(n) to copy each
// Space: O(n^2) for dp table + O(n) recursion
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

```java
class Solution {
    public boolean canPartitionKSubsets(int[] nums, int k) {
        int totalSum = Arrays.stream(nums).sum();
        if (totalSum % k != 0) return false;

        int target = totalSum / k;

        // Optimization 1: Sort descending - larger numbers are harder to place,
        // try them first to fail faster
        Arrays.sort(nums); // ascending; we index from the end below
        for (int l = 0, r = nums.length - 1; l < r; l++, r--) { // reverse to descending
            int t = nums[l]; nums[l] = nums[r]; nums[r] = t;
        }

        // If largest element > target, impossible
        if (nums[0] > target) return false;

        int[] buckets = new int[k];
        return backtrack(nums, buckets, target, 0);
    }

    boolean backtrack(int[] nums, int[] buckets, int target, int index) {
        if (index == nums.length) {
            // All numbers placed - verify all buckets full (guaranteed by logic)
            return true;
        }

        Set<Integer> tried = new HashSet<>(); // Optimization 2: skip duplicate bucket sums

        for (int i = 0; i < buckets.length; i++) {
            // Prune: would exceed target
            if (buckets[i] + nums[index] > target) continue;

            // Optimization 3: skip buckets with same current sum
            if (!tried.add(buckets[i])) continue;

            // Optimization 4: if bucket is empty and we skip this number,
            // all subsequent empty buckets would also be skipped
            // (placing in first empty bucket is equivalent to any empty bucket)

            buckets[i] += nums[index];       // Choose
            if (backtrack(nums, buckets, target, index + 1)) return true;
            buckets[i] -= nums[index];       // Unchoose

            // Optimization 5: if bucket was empty before and we couldn't fill it,
            // no point trying other empty buckets
            if (buckets[i] == 0) break;
        }

        return false;
    }
}
// Time: O(k * 2^n) with optimizations, worst case O(k^n)
// Space: O(n + k)
```

**Alternative approach: Bitmask DP** (often faster for n <= 16):

```java
class Solution {
    public boolean canPartitionKSubsets(int[] nums, int k) {
        int n = nums.length;
        int totalSum = Arrays.stream(nums).sum();
        if (totalSum % k != 0) return false;
        int target = totalSum / k;

        // dp[mask] = current sum of the last (partially filled) bucket
        // -1 means this state is unreachable
        int[] dp = new int[1 << n];
        Arrays.fill(dp, -1);
        dp[0] = 0;

        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] == -1) continue;

            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) continue; // Already used

                int newSum = dp[mask] + nums[i];
                // dp[mask] % target gives current bucket's sum
                if (dp[mask] % target + nums[i] <= target) {
                    dp[mask | (1 << i)] = newSum;
                }
            }
        }

        return dp[(1 << n) - 1] == totalSum;
    }
}
// Time: O(n * 2^n), Space: O(2^n)
```

---

## Problem 3: Word Break II (LC 140)

**Problem**: Given a string `s` and a dictionary `wordDict`, add spaces to `s` to construct sentences where each word is in the dictionary. Return all such possible sentences.

**Key Insight**: This is backtracking + memoization. At each position, try all dictionary words that match from the current position. Memoize to avoid recomputation of overlapping subproblems.

```java
class Solution {
    Map<Integer, List<String>> memo = new HashMap<>();

    public List<String> wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        return backtrack(s, dict, 0);
    }

    List<String> backtrack(String s, Set<String> dict, int start) {
        if (memo.containsKey(start)) return memo.get(start);

        List<String> result = new ArrayList<>();

        if (start == s.length()) {
            result.add(""); // Empty string signals end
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
}
// Time: O(n^2 * 2^n) worst case, much better with memoization in practice
// Space: O(n * 2^n) for storing results
```

**Alternative without memoization (pure backtracking)**:

```java
class Solution {
    public List<String> wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        List<String> result = new ArrayList<>();
        List<String> current = new ArrayList<>();
        backtrack(s, dict, 0, current, result);
        return result;
    }

    void backtrack(String s, Set<String> dict, int start,
                   List<String> current, List<String> result) {
        if (start == s.length()) {
            result.add(String.join(" ", current)); // build the sentence
            return;
        }

        for (int end = start + 1; end <= s.length(); end++) {
            String word = s.substring(start, end);
            if (!dict.contains(word)) continue;

            current.add(word);
            backtrack(s, dict, end, current, result);
            current.remove(current.size() - 1);
        }
    }
}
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

```java
class Solution {
    public List<String> restoreIpAddresses(String s) {
        List<String> result = new ArrayList<>();
        List<String> current = new ArrayList<>();
        backtrack(s, 0, current, result);
        return result;
    }

    void backtrack(String s, int start, List<String> current,
                   List<String> result) {
        // Base case: used all 4 segments and consumed entire string
        if (current.size() == 4) {
            if (start == s.length()) {
                result.add(current.get(0) + "." + current.get(1) + "." +
                           current.get(2) + "." + current.get(3));
            }
            return;
        }

        // Pruning: remaining characters must fit remaining segments
        int remaining = s.length() - start;
        int segmentsLeft = 4 - current.size();
        if (remaining < segmentsLeft || remaining > segmentsLeft * 3) return;

        // Try segments of length 1, 2, or 3
        for (int len = 1; len <= 3 && start + len <= s.length(); len++) {
            String segment = s.substring(start, start + len);

            // Validation
            if (len > 1 && segment.charAt(0) == '0') break;    // No leading zeros
            if (len == 3 && Integer.parseInt(segment) > 255) break;  // Max value 255

            current.add(segment);
            backtrack(s, start + len, current, result);
            current.remove(current.size() - 1);
        }
    }
}
// Time: O(1) - bounded by 3^4 = 81 combinations, string length <= 12
// Space: O(1) - at most 4 levels deep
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

```java
class Solution {
    public List<String> addOperators(String num, int target) {
        List<String> result = new ArrayList<>();
        StringBuilder expr = new StringBuilder();
        backtrack(num, target, 0, 0, 0, expr, result);
        return result;
    }

    void backtrack(String num, int target, int index,
                   long currentVal, long lastOperand,
                   StringBuilder expr, List<String> result) {
        if (index == num.length()) {
            if (currentVal == target) {
                result.add(expr.toString());
            }
            return;
        }

        int startLen = expr.length();

        for (int i = index; i < num.length(); i++) {
            // No leading zeros (except "0" itself)
            if (i > index && num.charAt(index) == '0') break;

            String part = num.substring(index, i + 1);
            long val = Long.parseLong(part);

            if (index == 0) {
                // First number: no operator needed
                expr.append(part);
                backtrack(num, target, i + 1, val, val, expr, result);
                expr.setLength(startLen);
            } else {
                // Try addition
                expr.append('+').append(part);
                backtrack(num, target, i + 1, currentVal + val, val, expr, result);
                expr.setLength(startLen);

                // Try subtraction
                expr.append('-').append(part);
                backtrack(num, target, i + 1, currentVal - val, -val, expr, result);
                expr.setLength(startLen);

                // Try multiplication
                // Undo last operand, then apply (lastOperand * val)
                expr.append('*').append(part);
                backtrack(num, target, i + 1,
                          currentVal - lastOperand + lastOperand * val,
                          lastOperand * val, expr, result);
                expr.setLength(startLen);
            }
        }
    }
}
// Time: O(4^n * n) - at each of n positions, 4 choices (digit or +,-,*)
// Space: O(n) recursion depth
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
2. **Integer overflow**: Use `long` for Expression Add Operators
3. **Forgetting to consume entire input**: Base case should verify start == s.length()
4. **K Equal Sum**: Without optimizations, TLE is almost guaranteed - sorting descending is crucial
5. **Multiplication precedence**: The lastOperand trick is unintuitive but essential
