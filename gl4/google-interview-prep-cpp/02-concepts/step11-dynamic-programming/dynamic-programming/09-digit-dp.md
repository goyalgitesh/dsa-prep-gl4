# Dynamic Programming - Digit DP

## Pattern: Counting Numbers with Properties

**When to use**: Count numbers in range [L, R] satisfying some digit-level property.
**Key Idea**: Process digits from most significant to least significant, tracking whether we're still "tight" (bounded by the limit).

---

## Template

```cpp
// Count numbers from 0 to num that satisfy some property
// State: (position, tight, ...extra_state)

string num;
int memo[MAX_POS][2][...]; // dimensions depend on problem

int solve(int pos, bool tight, /* extra state */) {
    if (pos == num.size()) return /* base case */;
    if (memo[pos][tight][...] != -1) return memo[pos][tight][...];
    
    int limit = tight ? (num[pos] - '0') : 9;
    int result = 0;
    
    for (int digit = 0; digit <= limit; digit++) {
        bool newTight = tight && (digit == limit);
        result += solve(pos + 1, newTight, /* updated state */);
    }
    
    return memo[pos][tight][...] = result;
}

// For range [L, R]: answer = count(R) - count(L-1)
```

---

## Problem 1: Count Numbers With Unique Digits (LC 357)

**State**: dp[pos][tight][mask] where mask tracks used digits

```cpp
class Solution {
public:
    int countNumbersWithUniqueDigits(int n) {
        if (n == 0) return 1;
        string num = to_string((int)pow(10, n) - 1);
        vector<vector<vector<int>>> memo(num.size(), 
            vector<vector<int>>(2, vector<int>(1 << 10, -1)));
        return solve(num, 0, true, 0, true, memo);
    }
    
    int solve(string& num, int pos, bool tight, int mask, bool leadingZero,
              vector<vector<vector<int>>>& memo) {
        if (pos == num.size()) return 1;
        if (!tight && !leadingZero && memo[pos][0][mask] != -1) 
            return memo[pos][0][mask];
        
        int limit = tight ? (num[pos] - '0') : 9;
        int result = 0;
        
        for (int d = 0; d <= limit; d++) {
            if (!leadingZero && (mask & (1 << d))) continue; // digit already used
            
            bool newTight = tight && (d == limit);
            bool newLeading = leadingZero && (d == 0);
            int newMask = newLeading ? 0 : (mask | (1 << d));
            
            result += solve(num, pos + 1, newTight, newMask, newLeading, memo);
        }
        
        if (!tight && !leadingZero) memo[pos][0][mask] = result;
        return result;
    }
};
```

---

## Problem 2: Numbers At Most N Given Digit Set (LC 902)

**State**: dp[pos][tight]

```cpp
class Solution {
public:
    int atMostNGivenDigitSet(vector<string>& digits, int n) {
        string num = to_string(n);
        int len = num.size();
        int d = digits.size();
        int result = 0;
        
        // Count numbers with fewer digits
        for (int i = 1; i < len; i++) {
            result += pow(d, i);
        }
        
        // Count numbers with same number of digits
        for (int i = 0; i < len; i++) {
            bool hasSame = false;
            for (string& digit : digits) {
                if (digit[0] < num[i]) {
                    result += pow(d, len - i - 1);
                } else if (digit[0] == num[i]) {
                    hasSame = true;
                }
            }
            if (!hasSame) break;
            if (i == len - 1) result++; // the number itself
        }
        return result;
    }
};
```

---

## Problem 3: Count Special Integers (LC 2376)

**Problem**: Count integers in [1, n] where all digits are distinct.

```cpp
class Solution {
public:
    int countSpecialNumbers(int n) {
        string num = to_string(n);
        int len = num.size();
        // memo[pos][mask] when not tight
        vector<vector<int>> memo(len, vector<int>(1 << 10, -1));
        return solve(num, 0, true, 0, true, memo) - 1; // subtract 0
    }
    
    int solve(string& num, int pos, bool tight, int mask, bool leadingZero,
              vector<vector<int>>& memo) {
        if (pos == num.size()) return 1;
        if (!tight && !leadingZero && memo[pos][mask] != -1) return memo[pos][mask];
        
        int limit = tight ? (num[pos] - '0') : 9;
        int result = 0;
        
        for (int d = 0; d <= limit; d++) {
            if (!leadingZero && (mask & (1 << d))) continue;
            result += solve(num, pos + 1, tight && (d == limit),
                           (leadingZero && d == 0) ? 0 : (mask | (1 << d)),
                           leadingZero && (d == 0), memo);
        }
        
        if (!tight && !leadingZero) memo[pos][mask] = result;
        return result;
    }
};
```

---

## Problem 4: Non-negative Integers without Consecutive Ones (LC 600)

**State**: dp[pos][tight][lastBit] — last bit was 1 or 0

```cpp
class Solution {
public:
    int findIntegers(int n) {
        string binary;
        while (n > 0) { binary += (n & 1) ? '1' : '0'; n >>= 1; }
        reverse(binary.begin(), binary.end());
        
        int len = binary.size();
        vector<vector<vector<int>>> memo(len, vector<vector<int>>(2, vector<int>(2, -1)));
        return solve(binary, 0, true, 0, memo);
    }
    
    int solve(string& num, int pos, bool tight, int prevBit,
              vector<vector<vector<int>>>& memo) {
        if (pos == num.size()) return 1;
        if (memo[pos][tight][prevBit] != -1) return memo[pos][tight][prevBit];
        
        int limit = tight ? (num[pos] - '0') : 1;
        int result = 0;
        
        for (int d = 0; d <= limit; d++) {
            if (d == 1 && prevBit == 1) continue; // no consecutive ones
            result += solve(num, pos + 1, tight && (d == limit), d, memo);
        }
        
        return memo[pos][tight][prevBit] = result;
    }
};
```

---

## Problem 5: Digit Sum (Count numbers where digit sum = S)

```cpp
// Count numbers in [0, num] with digit sum exactly S
int countDigitSum(string& num, int targetSum) {
    int len = num.size();
    // memo[pos][tight][currentSum]
    vector<vector<vector<int>>> memo(len, 
        vector<vector<int>>(2, vector<int>(targetSum + 1, -1)));
    return solve(num, 0, true, 0, targetSum, memo);
}

int solve(string& num, int pos, bool tight, int sum, int target,
          vector<vector<vector<int>>>& memo) {
    if (sum > target) return 0;
    if (pos == num.size()) return (sum == target) ? 1 : 0;
    if (memo[pos][tight][sum] != -1) return memo[pos][tight][sum];
    
    int limit = tight ? (num[pos] - '0') : 9;
    int result = 0;
    
    for (int d = 0; d <= limit; d++) {
        result += solve(num, pos + 1, tight && (d == limit), sum + d, target, memo);
    }
    return memo[pos][tight][sum] = result;
}
```

---

## Problem 6: Numbers With Repeated Digits (LC 1012)

**Problem**: Count numbers in [1, n] that have at least one repeated digit.
**Approach**: Total - count with all unique digits (complement counting)

```cpp
class Solution {
public:
    int numDupDigitsAtMostN(int n) {
        return n - countUnique(n);
    }
    
    int countUnique(int n) {
        string num = to_string(n);
        int len = num.size();
        int count = 0;
        
        // Numbers with fewer digits (all unique)
        for (int i = 1; i < len; i++) {
            count += 9 * perm(9, i - 1); // first digit 1-9, rest from remaining
        }
        
        // Numbers with same number of digits, bounded by n
        unordered_set<int> used;
        for (int i = 0; i < len; i++) {
            int limit = num[i] - '0';
            for (int d = (i == 0 ? 1 : 0); d < limit; d++) {
                if (used.count(d)) continue;
                count += perm(9 - i, len - i - 1);
            }
            if (used.count(limit)) break;
            used.insert(limit);
            if (i == len - 1) count++; // n itself
        }
        return count;
    }
    
    int perm(int n, int r) {
        int result = 1;
        for (int i = 0; i < r; i++) result *= (n - i);
        return result;
    }
};
```

---

## Problem 7: Count Integers With Even Digit Sum (LC 2180)

```cpp
class Solution {
public:
    int countEven(int num) {
        string s = to_string(num);
        int len = s.size();
        // Count numbers [1, num] with even digit sum
        vector<vector<vector<int>>> memo(len, vector<vector<int>>(2, vector<int>(37, -1)));
        return solve(s, 0, true, 0, true, memo);
    }
    
    int solve(string& num, int pos, bool tight, int sum, bool leadingZero,
              vector<vector<vector<int>>>& memo) {
        if (pos == num.size()) {
            return (!leadingZero && sum % 2 == 0) ? 1 : 0;
        }
        if (!tight && !leadingZero && memo[pos][0][sum] != -1) return memo[pos][0][sum];
        
        int limit = tight ? (num[pos] - '0') : 9;
        int result = 0;
        for (int d = 0; d <= limit; d++) {
            result += solve(num, pos + 1, tight && (d == limit),
                           sum + d, leadingZero && (d == 0), memo);
        }
        if (!tight && !leadingZero) memo[pos][0][sum] = result;
        return result;
    }
};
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
