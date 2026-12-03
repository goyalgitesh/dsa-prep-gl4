# Combinatorics and Counting Problems

## Problem 1: Permutation Sequence (LC 60)

**Problem**: Given n and k, return the kth permutation sequence of numbers [1..n] (1-indexed).

**Approach**: Determine each digit by dividing k by (n-1)! to find which number goes in the current position.

**Key Insight**: There are n! permutations total. The first (n-1)! permutations have the smallest element first, the next (n-1)! have the second smallest, etc. So digit at position i is determined by k / (n-1-i)!, and we update k = k % (n-1-i)!. Use 0-indexed k (subtract 1 initially).

```java
class Solution {
    public String getPermutation(int n, int k) {
        List<Integer> numbers = new ArrayList<>();  // Available numbers
        int[] factorial = new int[n + 1];
        factorial[0] = 1;

        // Precompute factorials
        for (int i = 1; i <= n; i++) {
            factorial[i] = factorial[i - 1] * i;
            numbers.add(i);
        }

        k--;  // Convert to 0-indexed
        StringBuilder result = new StringBuilder();

        for (int i = n; i >= 1; i--) {
            // Which number goes at this position?
            int index = k / factorial[i - 1];
            result.append(numbers.get(index));
            numbers.remove(index); // remove(int index), not remove(Object)
            k %= factorial[i - 1];
        }

        return result.toString();
    }
}
```

**Time**: O(n^2) due to ArrayList remove, **Space**: O(n)

---

## Problem 2: Next Permutation (LC 31)

**Problem**: Rearrange numbers into the lexicographically next greater permutation. If no such arrangement exists, produce the lowest possible order.

**Approach**: Find the longest non-increasing suffix. The element just before it (the "pivot") needs to be swapped with the smallest element in the suffix that's larger than it, then reverse the suffix.

**Key Insight**: The algorithm identifies the rightmost position where we can make the number larger, makes the smallest possible increase at that position, then ensures everything after it is as small as possible (by reversing the now-decreasing suffix into increasing order).

```java
class Solution {
    public void nextPermutation(int[] nums) {
        int n = nums.length;

        // Step 1: Find the pivot (first decrease from right)
        int i = n - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) {
            i--;
        }

        if (i >= 0) {
            // Step 2: Find the smallest element in suffix larger than pivot
            int j = n - 1;
            while (nums[j] <= nums[i]) {
                j--;
            }
            // Step 3: Swap pivot with that element
            int tmp = nums[i]; nums[i] = nums[j]; nums[j] = tmp;
        }

        // Step 4: Reverse the suffix (from i+1 to end)
        for (int l = i + 1, r = n - 1; l < r; l++, r--) {
            int tmp = nums[l]; nums[l] = nums[r]; nums[r] = tmp;
        }
    }
}
```

**Time**: O(n), **Space**: O(1)

---

## Problem 3: Majority Element II (LC 229) - Boyer-Moore Voting

**Problem**: Find all elements that appear more than n/3 times.

**Approach**: Boyer-Moore Voting Algorithm extended to at most 2 candidates. Then verify each candidate actually exceeds n/3.

**Key Insight**: At most 2 elements can appear more than n/3 times. The extended Boyer-Moore algorithm maintains 2 candidates with counts. When an element matches a candidate, increment its count. When neither matches, decrement both (conceptually canceling 3 distinct elements). The surviving candidates are then verified in a second pass.

```java
class Solution {
    public List<Integer> majorityElement(int[] nums) {
        // Phase 1: Find candidates
        int cand1 = 0, cand2 = 0;
        int count1 = 0, count2 = 0;

        for (int n : nums) {
            if (n == cand1) {
                count1++;
            } else if (n == cand2) {
                count2++;
            } else if (count1 == 0) {
                cand1 = n;
                count1 = 1;
            } else if (count2 == 0) {
                cand2 = n;
                count2 = 1;
            } else {
                count1--;
                count2--;
            }
        }

        // Phase 2: Verify candidates
        count1 = count2 = 0;
        for (int n : nums) {
            if (n == cand1) count1++;
            else if (n == cand2) count2++;
        }

        List<Integer> result = new ArrayList<>();
        int threshold = nums.length / 3;
        if (count1 > threshold) result.add(cand1);
        if (count2 > threshold) result.add(cand2);

        return result;
    }
}
```

**Time**: O(n), **Space**: O(1)

---

## Problem 4: Alice and Bob Playing Flower Game (LC 3021)

**Problem**: Alice and Bob have flowers arranged in a circular or linear manner. Given constraints on the number of flowers, count the number of valid game configurations.

**Approach**: The key mathematical insight depends on parity analysis.

**Key Insight**: Alice wins when the total number of flowers is odd (since the player who picks the last flower wins, and Alice goes first). If total = x + y (flowers on Alice's side and Bob's side), we need x + y to be odd, meaning one of x, y is even and the other is odd. Count valid combinations using multiplication of valid ranges.

For the specific problem: Given n (flowers clockwise) and m (flowers counterclockwise), Alice wins if n + m is odd.
- Count of (n, m) pairs where n is in [1, n] and m is in [1, m] and n + m is odd.
- = (even numbers in [1,n]) * (odd numbers in [1,m]) + (odd numbers in [1,n]) * (even numbers in [1,m])

```java
class Solution {
    public long flowerGame(int n, int m) {
        // Count odd and even numbers in [1, n] and [1, m]
        long oddN = (n + 1) / 2;   // Odd numbers in [1, n]
        long evenN = n / 2;         // Even numbers in [1, n]
        long oddM = (m + 1) / 2;   // Odd numbers in [1, m]
        long evenM = m / 2;         // Even numbers in [1, m]

        // Alice wins when sum is odd: (odd + even) or (even + odd)
        return oddN * evenM + evenN * oddM;
    }
}
```

**Time**: O(1), **Space**: O(1)

---

## Problem 5: Unique Paths (LC 62) - Combinatorial Solution

**Problem**: Robot moves in m x n grid from top-left to bottom-right, only moving right or down. Count unique paths.

**Approach**: The answer is C(m+n-2, m-1) - choose which m-1 of the (m+n-2) total moves are "down".

**Key Insight**: Every path consists of exactly (m-1) down moves and (n-1) right moves. The number of ways to arrange these is the binomial coefficient C(m+n-2, m-1). Compute this without overflow by doing multiplication and division simultaneously.

```java
class Solution {
    public int uniquePaths(int m, int n) {
        // C(m+n-2, min(m-1, n-1)) to minimize computation
        int N = m + n - 2;
        int k = Math.min(m - 1, n - 1);

        long result = 1;
        for (int i = 0; i < k; i++) {
            result = result * (N - i) / (i + 1);
        }
        return (int) result;
    }
}
```

**Time**: O(min(m, n)), **Space**: O(1)

---

## Problem 6: Count Number of Homogenous Substrings (LC 1759)

**Problem**: A string is homogenous if all characters are the same. Return the number of homogenous substrings of s, mod 10^9+7.

**Approach**: Group consecutive identical characters. For a run of length L, the number of homogenous substrings is L*(L+1)/2.

**Key Insight**: Each maximal run of identical characters of length L contributes L + (L-1) + ... + 1 = L*(L+1)/2 homogenous substrings (substrings of length 1, 2, ..., L). Sum these across all runs, taking mod at each step.

```java
class Solution {
    public int countHomogenous(String s) {
        final int MOD = 1_000_000_007;
        long result = 0;
        int count = 1;

        for (int i = 1; i <= s.length(); i++) {
            if (i < s.length() && s.charAt(i) == s.charAt(i - 1)) {
                count++;
            } else {
                // Add contribution of this run
                result = (result + (long) count * (count + 1) / 2) % MOD;
                count = 1;
            }
        }

        return (int) result;
    }
}
```

**Time**: O(n), **Space**: O(1)

---

## Problem 7: Count Sorted Vowel Strings (LC 1641)

**Problem**: Return the number of strings of length n that consist only of vowels (a, e, i, o, u) and are lexicographically sorted.

**Approach**: This is "stars and bars" - choosing n items from 5 types with repetition in non-decreasing order = C(n+4, 4).

**Key Insight**: A sorted vowel string of length n is equivalent to choosing a multiset of size n from 5 vowels. By stars and bars, this equals C(n + 5 - 1, 5 - 1) = C(n+4, 4). Alternatively, solve with DP: dp[i][j] = strings of length i ending with vowel j.

```java
class Solution {
    public int countVowelStrings(int n) {
        // Stars and bars: C(n+4, 4)
        return (n + 1) * (n + 2) * (n + 3) * (n + 4) / 24;
    }
}

// DP approach for understanding:
class SolutionDP {
    public int countVowelStrings(int n) {
        // dp[j] = number of sorted strings of current length ending at vowel j or later
        int[] dp = new int[5];
        Arrays.fill(dp, 1);  // Length 1: one string for each vowel

        for (int i = 2; i <= n; i++) {
            // Suffix sums: dp[j] = sum of dp[j..4]
            for (int j = 3; j >= 0; j--) {
                dp[j] += dp[j + 1];
            }
        }

        int sum = 0;
        for (int x : dp) sum += x;
        return sum;
    }
}
```

**Time**: O(1) for combinatorial, O(5n) for DP, **Space**: O(1)

---

## Key Combinatorial Formulas

### Permutations and Combinations
```
P(n, r) = n! / (n-r)!           -- ordered selections
C(n, r) = n! / (r! * (n-r)!)   -- unordered selections
C(n, r) = C(n-1, r-1) + C(n-1, r)  -- Pascal's identity
```

### Stars and Bars
- Distributing n identical items into k distinct bins (each bin >= 0): C(n+k-1, k-1)
- Each bin >= 1: C(n-1, k-1)

### Catalan Numbers
```
C_n = C(2n, n) / (n+1)
C_n = sum(C_i * C_{n-1-i}) for i=0..n-1
```
Applications: valid parentheses, BST count, polygon triangulations.

### Inclusion-Exclusion
```
|A union B union C| = |A| + |B| + |C| - |A intersect B| - |A intersect C| - |B intersect C| + |A intersect B intersect C|
```

### Boyer-Moore Generalization
For finding elements appearing more than n/k times: maintain k-1 candidates.

## Counting Patterns in Interviews

| Pattern | Template |
|---------|----------|
| Parity analysis | Count odds/evens separately, multiply |
| Factorial number system | Determine each position by dividing by (remaining)! |
| Sorted selections | Stars and bars: C(n+k-1, k-1) |
| Next in sequence | Find rightmost "improvement point", make minimal change |
| Run-length counting | Group consecutive, use L*(L+1)/2 for each run |
| Majority voting | k-1 candidates for > n/k frequency |
