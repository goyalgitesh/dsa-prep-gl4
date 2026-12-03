# Modular Arithmetic Problems

## Problem 1: Count Good Numbers (LC 1922)

**Problem**: A digit string is "good" if digits at even indices are even (0,2,4,6,8) and digits at odd indices are prime (2,3,5,7). Given n, return the count of good digit strings of length n, mod 10^9+7.

**Approach**: Even positions have 5 choices, odd positions have 4 choices. Count even and odd positions, use fast exponentiation.

**Key Insight**: For length n, there are ceil(n/2) even-indexed positions and floor(n/2) odd-indexed positions. Answer = 5^ceil(n/2) * 4^floor(n/2) mod (10^9+7). The key is implementing modular exponentiation correctly for very large n (up to 10^15).

```python
class Solution:
    MOD = 10**9 + 7

    def power(self, base: int, exp: int, mod: int) -> int:
        result = 1
        base %= mod
        while exp > 0:
            if exp & 1:
                result = result * base % mod
            base = base * base % mod
            exp >>= 1
        return result

    def countGoodNumbers(self, n: int) -> int:
        evenPos = (n + 1) // 2  # ceil(n/2)
        oddPos = n // 2         # floor(n/2)

        ans = self.power(5, evenPos, self.MOD) * self.power(4, oddPos, self.MOD) % self.MOD
        return ans
```

**Time**: O(log n), **Space**: O(1)

---

## Problem 2: Smallest Integer Divisible by K (LC 1015)

**Problem**: Given a positive integer k, find the length of the smallest positive integer n such that n is divisible by k and n only contains the digit 1 (i.e., repunit numbers 1, 11, 111, ...).

**Approach**: Compute remainders of 1, 11, 111, ... mod k. If remainder becomes 0, return the length. If a remainder repeats, return -1.

**Key Insight**: The next repunit = previous * 10 + 1, so remainder_next = (remainder_prev * 10 + 1) % k. By the pigeonhole principle, if we don't find 0 within k iterations, we never will (a remainder must repeat). Also, if k is divisible by 2 or 5, the answer is -1 since repunits are always odd and never end in 0 or 5.

```python
class Solution:
    def smallestRepunitDivByK(self, k: int) -> int:
        # If k is divisible by 2 or 5, no repunit can be divisible by k
        if k % 2 == 0 or k % 5 == 0:
            return -1

        remainder = 0
        for length in range(1, k + 1):
            remainder = (remainder * 10 + 1) % k
            if remainder == 0:
                return length

        return -1  # Should not reach here given the check above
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

```python
class Solution:
    def countDigitOne(self, n: int) -> int:
        count = 0
        factor = 1  # 10^i: represents current position value

        while factor <= n:
            higher = n // (factor * 10)
            current = (n // factor) % 10
            lower = n % factor

            if current == 0:
                count += higher * factor
            elif current == 1:
                count += higher * factor + lower + 1
            else:
                count += (higher + 1) * factor

            factor *= 10

        return count
```

**Time**: O(log n), **Space**: O(1)

---

## Problem 4: Multiply Strings (LC 43)

**Problem**: Multiply two non-negative integers represented as strings. Cannot use built-in BigInteger or convert to integer directly.

**Approach**: Grade-school multiplication. Multiply digit by digit, accumulate results in an array indexed by digit position.

**Key Insight**: Product of digits at position i and j contributes to position i+j and i+j+1 in the result. Use an array of size m+n to store intermediate sums, then propagate carries. This avoids dealing with string addition of partial products.

```python
class Solution:
    def multiply(self, num1: str, num2: str) -> str:
        m, n = len(num1), len(num2)
        result = [0] * (m + n)

        # Multiply digit by digit
        for i in range(m - 1, -1, -1):
            for j in range(n - 1, -1, -1):
                mul = int(num1[i]) * int(num2[j])
                p1 = i + j       # Higher position
                p2 = i + j + 1   # Lower position

                total = mul + result[p2]
                result[p2] = total % 10
                result[p1] += total // 10

        # Convert to string, skip leading zeros
        digits = []
        for digit in result:
            if not (not digits and digit == 0):
                digits.append(str(digit))

        return "".join(digits) if digits else "0"
```

**Time**: O(m * n), **Space**: O(m + n)

---

## Problem 5: Four Divisors (LC 1390)

**Problem**: Given an array of integers, return the sum of divisors of each element that has exactly four divisors. If no such element exists, return 0.

**Approach**: For each number, find all its divisors. If it has exactly 4, add their sum to the result.

**Key Insight**: A number has exactly 4 divisors in two cases: (1) it's p^3 for some prime p (divisors: 1, p, p^2, p^3), or (2) it's p*q for distinct primes p, q (divisors: 1, p, q, pq). To check, iterate up to sqrt(n) counting divisors and summing them, stopping early if count exceeds 4.

```python
class Solution:
    def sumFourDivisors(self, nums: list[int]) -> int:
        totalSum = 0

        for n in nums:
            divCount = divSum = 0

            i = 1
            while i * i <= n:
                if n % i == 0:
                    divCount += 1
                    divSum += i

                    if i != n // i:
                        divCount += 1
                        divSum += n // i

                    if divCount > 4:
                        break  # Early termination
                i += 1

            if divCount == 4:
                totalSum += divSum

        return totalSum
```

**Time**: O(n * sqrt(max_val)), **Space**: O(1)

---

## Problem 6: The kth Factor of n (LC 1492)

**Problem**: Given two positive integers n and k, return the kth factor of n in ascending order. Return -1 if n has fewer than k factors.

**Approach**: Iterate from 1 to sqrt(n), collect smaller factors. Derive larger factors from them. Return kth in sorted order.

**Key Insight**: Factors come in pairs (i, n/i). Collect factors up to sqrt(n) in order, then the remaining factors in reverse order. This gives all factors sorted. Alternatively, for small n, just iterate 1 to n.

```python
class Solution:
    def kthFactor(self, n: int, k: int) -> int:
        smallFactors, largeFactors = [], []

        i = 1
        while i * i <= n:
            if n % i == 0:
                smallFactors.append(i)
                if i != n // i:
                    largeFactors.append(n // i)
            i += 1

        # smallFactors is sorted ascending
        # largeFactors is sorted descending, reverse it
        totalFactors = len(smallFactors) + len(largeFactors)
        if k > totalFactors:
            return -1

        if k <= len(smallFactors):
            return smallFactors[k - 1]
        else:
            # Index into largeFactors (reversed)
            idx = totalFactors - k  # Index from end of largeFactors
            return largeFactors[idx]

# Simpler O(n) approach (fine for n <= 1000):
class SolutionSimple:
    def kthFactor(self, n: int, k: int) -> int:
        for i in range(1, n + 1):
            if n % i == 0:
                k -= 1
                if k == 0:
                    return i
        return -1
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
- Forgetting that `(a - b) % m` can be negative in C++/Java (Python's `%` is non-negative for m > 0) - always add m when porting
- Integer overflow when multiplying before taking mod in C++/Java - cast to `long long` (Python ints never overflow)
- Off-by-one in digit position counting
- Not handling zero/negative edge cases

### Modular Arithmetic Properties to Remember
```
(a + b) % m = ((a%m) + (b%m)) % m
(a * b) % m = ((a%m) * (b%m)) % m
(a - b) % m = ((a%m) - (b%m) + m) % m   // +m to handle negative
a^(-1) % p = a^(p-2) % p                 // Only for prime p (Fermat)
```
