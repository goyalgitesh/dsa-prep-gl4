# Dynamic Programming - Digit DP

## Pattern: Counting Numbers with Properties

**When to use**: Count numbers in range [L, R] satisfying some digit-level property.
**Key Idea**: Process digits from most significant to least significant, tracking whether we're still "tight" (bounded by the limit).

---

## Template

```java
// Count numbers from 0 to num that satisfy some property
// State: (position, tight, ...extra_state)

String num;
int[][][] memo; // new int[MAX_POS][2][...], filled with -1; dimensions depend on problem

int solve(int pos, boolean tight, /* extra state */) {
    if (pos == num.length()) return /* base case */;
    int t = tight ? 1 : 0;
    if (memo[pos][t][...] != -1) return memo[pos][t][...];

    int limit = tight ? (num.charAt(pos) - '0') : 9;
    int result = 0;

    for (int digit = 0; digit <= limit; digit++) {
        boolean newTight = tight && (digit == limit);
        result += solve(pos + 1, newTight, /* updated state */);
    }

    return memo[pos][t][...] = result;
}

// For range [L, R]: answer = count(R) - count(L-1)
```

---

## Problem 1: Count Numbers With Unique Digits (LC 357)

**State**: dp[pos][tight][mask] where mask tracks used digits

```java
class Solution {
    public int countNumbersWithUniqueDigits(int n) {
        if (n == 0) return 1;
        String num = String.valueOf((int) Math.pow(10, n) - 1);
        int[][][] memo = new int[num.length()][2][1 << 10];
        for (int[][] a : memo) for (int[] b : a) Arrays.fill(b, -1);
        return solve(num, 0, true, 0, true, memo);
    }

    int solve(String num, int pos, boolean tight, int mask, boolean leadingZero,
              int[][][] memo) {
        if (pos == num.length()) return 1;
        if (!tight && !leadingZero && memo[pos][0][mask] != -1)
            return memo[pos][0][mask];

        int limit = tight ? (num.charAt(pos) - '0') : 9;
        int result = 0;

        for (int d = 0; d <= limit; d++) {
            if (!leadingZero && (mask & (1 << d)) != 0) continue; // digit already used

            boolean newTight = tight && (d == limit);
            boolean newLeading = leadingZero && (d == 0);
            int newMask = newLeading ? 0 : (mask | (1 << d));

            result += solve(num, pos + 1, newTight, newMask, newLeading, memo);
        }

        if (!tight && !leadingZero) memo[pos][0][mask] = result;
        return result;
    }
}
```

---

## Problem 2: Numbers At Most N Given Digit Set (LC 902)

**State**: dp[pos][tight]

```java
class Solution {
    public int atMostNGivenDigitSet(String[] digits, int n) {
        String num = String.valueOf(n);
        int len = num.length();
        int d = digits.length;
        int result = 0;

        // Count numbers with fewer digits
        for (int i = 1; i < len; i++) {
            result += (int) Math.pow(d, i);
        }

        // Count numbers with same number of digits
        for (int i = 0; i < len; i++) {
            boolean hasSame = false;
            for (String digit : digits) {
                if (digit.charAt(0) < num.charAt(i)) {
                    result += (int) Math.pow(d, len - i - 1);
                } else if (digit.charAt(0) == num.charAt(i)) {
                    hasSame = true;
                }
            }
            if (!hasSame) break;
            if (i == len - 1) result++; // the number itself
        }
        return result;
    }
}
```

---

## Problem 3: Count Special Integers (LC 2376)

**Problem**: Count integers in [1, n] where all digits are distinct.

```java
class Solution {
    public int countSpecialNumbers(int n) {
        String num = String.valueOf(n);
        int len = num.length();
        // memo[pos][mask] when not tight
        int[][] memo = new int[len][1 << 10];
        for (int[] row : memo) Arrays.fill(row, -1);
        return solve(num, 0, true, 0, true, memo) - 1; // subtract 0
    }

    int solve(String num, int pos, boolean tight, int mask, boolean leadingZero,
              int[][] memo) {
        if (pos == num.length()) return 1;
        if (!tight && !leadingZero && memo[pos][mask] != -1) return memo[pos][mask];

        int limit = tight ? (num.charAt(pos) - '0') : 9;
        int result = 0;

        for (int d = 0; d <= limit; d++) {
            if (!leadingZero && (mask & (1 << d)) != 0) continue;
            result += solve(num, pos + 1, tight && (d == limit),
                           (leadingZero && d == 0) ? 0 : (mask | (1 << d)),
                           leadingZero && (d == 0), memo);
        }

        if (!tight && !leadingZero) memo[pos][mask] = result;
        return result;
    }
}
```

---

## Problem 4: Non-negative Integers without Consecutive Ones (LC 600)

**State**: dp[pos][tight][lastBit] — last bit was 1 or 0

```java
class Solution {
    public int findIntegers(int n) {
        StringBuilder sb = new StringBuilder();
        while (n > 0) { sb.append((n & 1) != 0 ? '1' : '0'); n >>= 1; }
        String binary = sb.reverse().toString();

        int len = binary.length();
        int[][][] memo = new int[len][2][2];
        for (int[][] a : memo) for (int[] b : a) Arrays.fill(b, -1);
        return solve(binary, 0, true, 0, memo);
    }

    int solve(String num, int pos, boolean tight, int prevBit,
              int[][][] memo) {
        if (pos == num.length()) return 1;
        int t = tight ? 1 : 0;
        if (memo[pos][t][prevBit] != -1) return memo[pos][t][prevBit];

        int limit = tight ? (num.charAt(pos) - '0') : 1;
        int result = 0;

        for (int d = 0; d <= limit; d++) {
            if (d == 1 && prevBit == 1) continue; // no consecutive ones
            result += solve(num, pos + 1, tight && (d == limit), d, memo);
        }

        return memo[pos][t][prevBit] = result;
    }
}
```

---

## Problem 5: Digit Sum (Count numbers where digit sum = S)

```java
// Count numbers in [0, num] with digit sum exactly S
static int countDigitSum(String num, int targetSum) {
    int len = num.length();
    // memo[pos][tight][currentSum]
    int[][][] memo = new int[len][2][targetSum + 1];
    for (int[][] a : memo) for (int[] b : a) Arrays.fill(b, -1);
    return solve(num, 0, true, 0, targetSum, memo);
}

static int solve(String num, int pos, boolean tight, int sum, int target,
                 int[][][] memo) {
    if (sum > target) return 0;
    if (pos == num.length()) return (sum == target) ? 1 : 0;
    int t = tight ? 1 : 0;
    if (memo[pos][t][sum] != -1) return memo[pos][t][sum];

    int limit = tight ? (num.charAt(pos) - '0') : 9;
    int result = 0;

    for (int d = 0; d <= limit; d++) {
        result += solve(num, pos + 1, tight && (d == limit), sum + d, target, memo);
    }
    return memo[pos][t][sum] = result;
}
```

---

## Problem 6: Numbers With Repeated Digits (LC 1012)

**Problem**: Count numbers in [1, n] that have at least one repeated digit.
**Approach**: Total - count with all unique digits (complement counting)

```java
class Solution {
    public int numDupDigitsAtMostN(int n) {
        return n - countUnique(n);
    }

    int countUnique(int n) {
        String num = String.valueOf(n);
        int len = num.length();
        int count = 0;

        // Numbers with fewer digits (all unique)
        for (int i = 1; i < len; i++) {
            count += 9 * perm(9, i - 1); // first digit 1-9, rest from remaining
        }

        // Numbers with same number of digits, bounded by n
        Set<Integer> used = new HashSet<>();
        for (int i = 0; i < len; i++) {
            int limit = num.charAt(i) - '0';
            for (int d = (i == 0 ? 1 : 0); d < limit; d++) {
                if (used.contains(d)) continue;
                count += perm(9 - i, len - i - 1);
            }
            if (used.contains(limit)) break;
            used.add(limit);
            if (i == len - 1) count++; // n itself
        }
        return count;
    }

    int perm(int n, int r) {
        int result = 1;
        for (int i = 0; i < r; i++) result *= (n - i);
        return result;
    }
}
```

---

## Problem 7: Count Integers With Even Digit Sum (LC 2180)

```java
class Solution {
    public int countEven(int num) {
        String s = String.valueOf(num);
        int len = s.length();
        // Count numbers [1, num] with even digit sum
        int[][][] memo = new int[len][2][37];
        for (int[][] a : memo) for (int[] b : a) Arrays.fill(b, -1);
        return solve(s, 0, true, 0, true, memo);
    }

    int solve(String num, int pos, boolean tight, int sum, boolean leadingZero,
              int[][][] memo) {
        if (pos == num.length()) {
            return (!leadingZero && sum % 2 == 0) ? 1 : 0;
        }
        if (!tight && !leadingZero && memo[pos][0][sum] != -1) return memo[pos][0][sum];

        int limit = tight ? (num.charAt(pos) - '0') : 9;
        int result = 0;
        for (int d = 0; d <= limit; d++) {
            result += solve(num, pos + 1, tight && (d == limit),
                           sum + d, leadingZero && (d == 0), memo);
        }
        if (!tight && !leadingZero) memo[pos][0][sum] = result;
        return result;
    }
}
```

---

## Digit DP Framework Summary

### Required State Dimensions:
1. **pos**: Current digit position (always needed)
2. **tight**: Are we still bounded by the upper limit? (always needed)
3. **leading zero**: Have we started placing non-zero digits? (often needed)
4. **problem-specific**: digit sum, mask of used digits, last digit, remainder, etc.

### Common Extra States:
| Property | Extra State | Size |
|----------|-------------|------|
| Unique digits | bitmask of used digits | 2^10 |
| Digit sum | running sum | ~max_sum |
| Divisibility | number mod k | k |
| Consecutive constraint | last digit | 10 |
| Count of specific digit | count | len+1 |

### Tips:
- For range [L, R]: compute f(R) - f(L-1)
- Handle leading zeros carefully (they don't count as "used")
- Only memoize when NOT tight (tight states are unique, few calls)
- Complexity: O(pos * tight_states * extra_state * 10)
