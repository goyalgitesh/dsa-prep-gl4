# Modular Arithmetic Problems

## Problem 1: Count Good Numbers (LC 1922)

**Problem**: A digit string is "good" if digits at even indices are even (0,2,4,6,8) and digits at odd indices are prime (2,3,5,7). Given n, return the count of good digit strings of length n, mod 10^9+7.

**Approach**: Even positions have 5 choices, odd positions have 4 choices. Count even and odd positions, use fast exponentiation.

**Key Insight**: For length n, there are ceil(n/2) even-indexed positions and floor(n/2) odd-indexed positions. Answer = 5^ceil(n/2) * 4^floor(n/2) mod (10^9+7). The key is implementing modular exponentiation correctly for very large n (up to 10^15).

```cpp
class Solution {
public:
    const int MOD = 1e9 + 7;
    
    long long power(long long base, long long exp, long long mod) {
        long long result = 1;
        base %= mod;
        while (exp > 0) {
            if (exp & 1) result = result * base % mod;
            base = base * base % mod;
            exp >>= 1;
        }
        return result;
    }
    
    int countGoodNumbers(long long n) {
        long long evenPos = (n + 1) / 2;  // ceil(n/2)
        long long oddPos = n / 2;         // floor(n/2)
        
        long long ans = power(5, evenPos, MOD) * power(4, oddPos, MOD) % MOD;
        return (int)ans;
    }
};
```

**Time**: O(log n), **Space**: O(1)

---

## Problem 2: Smallest Integer Divisible by K (LC 1015)

**Problem**: Given a positive integer k, find the length of the smallest positive integer n such that n is divisible by k and n only contains the digit 1 (i.e., repunit numbers 1, 11, 111, ...).

**Approach**: Compute remainders of 1, 11, 111, ... mod k. If remainder becomes 0, return the length. If a remainder repeats, return -1.

**Key Insight**: The next repunit = previous * 10 + 1, so remainder_next = (remainder_prev * 10 + 1) % k. By the pigeonhole principle, if we don't find 0 within k iterations, we never will (a remainder must repeat). Also, if k is divisible by 2 or 5, the answer is -1 since repunits are always odd and never end in 0 or 5.

```cpp
class Solution {
public:
    int smallestRepunitDivByK(int k) {
        // If k is divisible by 2 or 5, no repunit can be divisible by k
        if (k % 2 == 0 || k % 5 == 0) return -1;
        
        int remainder = 0;
        for (int length = 1; length <= k; length++) {
            remainder = (remainder * 10 + 1) % k;
            if (remainder == 0) return length;
        }
        
        return -1;  // Should not reach here given the check above
    }
};
```

**Time**: O(k), **Space**: O(1)

---

## Problem 3: Number of Digit One (LC 233)

**Problem**: Count the total number of digit 1 appearing in all non-negative integers less than or equal to n.

**Approach**: For each digit position, count how many times 1 appears there across all numbers 0 to n. Split into higher digits, current digit, and lower digits.

**Key Insight**: For position i (0-indexed from right), with digit d at that position, prefix = n / (10^(i+1)), suffix = n % (10^i):
- If d == 0: count = prefix * 10^i
- If d == 1: count = prefix * 10^i + suffix + 1
- If d >= 2: count = (prefix + 1) * 10^i

This counts how many numbers in [0, n] have a 1 at position i.

```cpp
class Solution {
public:
    int countDigitOne(int n) {
        long long count = 0;
        long long factor = 1;  // 10^i: represents current position value
        
        while (factor <= n) {
            long long higher = n / (factor * 10);
            long long current = (n / factor) % 10;
            long long lower = n % factor;
            
            if (current == 0) {
                count += higher * factor;
            } else if (current == 1) {
                count += higher * factor + lower + 1;
            } else {
                count += (higher + 1) * factor;
            }
            
            factor *= 10;
        }
        
        return (int)count;
    }
};
```

**Time**: O(log n), **Space**: O(1)

---

## Problem 4: Multiply Strings (LC 43)

**Problem**: Multiply two non-negative integers represented as strings. Cannot use built-in BigInteger or convert to integer directly.

**Approach**: Grade-school multiplication. Multiply digit by digit, accumulate results in an array indexed by digit position.

**Key Insight**: Product of digits at position i and j contributes to position i+j and i+j+1 in the result. Use an array of size m+n to store intermediate sums, then propagate carries. This avoids dealing with string addition of partial products.

```cpp
class Solution {
public:
    string multiply(string num1, string num2) {
        int m = num1.size(), n = num2.size();
        vector<int> result(m + n, 0);
        
        // Multiply digit by digit
        for (int i = m - 1; i >= 0; i--) {
            for (int j = n - 1; j >= 0; j--) {
                int mul = (num1[i] - '0') * (num2[j] - '0');
                int p1 = i + j;      // Higher position
                int p2 = i + j + 1;  // Lower position
                
                int sum = mul + result[p2];
                result[p2] = sum % 10;
                result[p1] += sum / 10;
            }
        }
        
        // Convert to string, skip leading zeros
        string str;
        for (int digit : result) {
            if (!(str.empty() && digit == 0)) {
                str += to_string(digit);
            }
        }
        
        return str.empty() ? "0" : str;
    }
};
```

**Time**: O(m * n), **Space**: O(m + n)

---

## Problem 5: Four Divisors (LC 1390)

**Problem**: Given an array of integers, return the sum of divisors of each element that has exactly four divisors. If no such element exists, return 0.

**Approach**: For each number, find all its divisors. If it has exactly 4, add their sum to the result.

**Key Insight**: A number has exactly 4 divisors in two cases: (1) it's p^3 for some prime p (divisors: 1, p, p^2, p^3), or (2) it's p*q for distinct primes p, q (divisors: 1, p, q, pq). To check, iterate up to sqrt(n) counting divisors and summing them, stopping early if count exceeds 4.

```cpp
class Solution {
public:
    int sumFourDivisors(vector<int>& nums) {
        int totalSum = 0;
        
        for (int n : nums) {
            int divCount = 0, divSum = 0;
            
            for (int i = 1; (long long)i * i <= n; i++) {
                if (n % i == 0) {
                    divCount++;
                    divSum += i;
                    
                    if (i != n / i) {
                        divCount++;
                        divSum += n / i;
                    }
                    
                    if (divCount > 4) break;  // Early termination
                }
            }
            
            if (divCount == 4) {
                totalSum += divSum;
            }
        }
        
        return totalSum;
    }
};
```

**Time**: O(n * sqrt(max_val)), **Space**: O(1)

---

## Problem 6: The kth Factor of n (LC 1492)

**Problem**: Given two positive integers n and k, return the kth factor of n in ascending order. Return -1 if n has fewer than k factors.

**Approach**: Iterate from 1 to sqrt(n), collect smaller factors. Derive larger factors from them. Return kth in sorted order.

**Key Insight**: Factors come in pairs (i, n/i). Collect factors up to sqrt(n) in order, then the remaining factors in reverse order. This gives all factors sorted. Alternatively, for small n, just iterate 1 to n.

```cpp
class Solution {
public:
    int kthFactor(int n, int k) {
        vector<int> smallFactors, largeFactors;
        
        for (int i = 1; (long long)i * i <= n; i++) {
            if (n % i == 0) {
                smallFactors.push_back(i);
                if (i != n / i) {
                    largeFactors.push_back(n / i);
                }
            }
        }
        
        // smallFactors is sorted ascending
        // largeFactors is sorted descending, reverse it
        int totalFactors = smallFactors.size() + largeFactors.size();
        if (k > totalFactors) return -1;
        
        if (k <= (int)smallFactors.size()) {
            return smallFactors[k - 1];
        } else {
            // Index into largeFactors (reversed)
            int idx = totalFactors - k;  // Index from end of largeFactors
            return largeFactors[idx];
        }
    }
};

// Simpler O(n) approach (fine for n <= 1000):
class SolutionSimple {
public:
    int kthFactor(int n, int k) {
        for (int i = 1; i <= n; i++) {
            if (n % i == 0) {
                k--;
                if (k == 0) return i;
            }
        }
        return -1;
    }
};
```

**Time**: O(sqrt(n)), **Space**: O(sqrt(n))

---

## Key Takeaways

### When to Use Modular Arithmetic
1. **Answer is huge**: Problem says "return answer mod 10^9+7" - use modular exponentiation
2. **Cycle detection in remainders**: Track remainders to find patterns (repunit problem)
3. **Digit-by-digit analysis**: Count contributions per digit position independently
4. **Big number simulation**: When numbers exceed 64-bit, simulate multiplication manually

### Common Pitfalls
- Forgetting that `(a - b) % m` can be negative in C++ - always add m
- Integer overflow when multiplying before taking mod - cast to `long long`
- Off-by-one in digit position counting
- Not handling zero/negative edge cases

### Modular Arithmetic Properties to Remember
```
(a + b) % m = ((a%m) + (b%m)) % m
(a * b) % m = ((a%m) * (b%m)) % m
(a - b) % m = ((a%m) - (b%m) + m) % m   // +m to handle negative
a^(-1) % p = a^(p-2) % p                 // Only for prime p (Fermat)
```
