# Bit Manipulation Problems

## Problem 1: Single Number II (LC 137)

**Problem**: Every element appears three times except one which appears once. Find it.

**Approach**: Count bits at each position mod 3. The remaining bits form the answer. Alternatively, use a state machine with two variables (ones, twos) to track bit counts mod 3.

**Key Insight**: For each bit position, the count of 1s across all numbers mod 3 gives the bit value of the unique number. The state machine approach uses two bits to represent count states (00 -> 01 -> 10 -> 00).

```python
class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        ones = twos = 0
        for n in nums:
            # ones holds bits that have appeared 1 mod 3 times
            # twos holds bits that have appeared 2 mod 3 times
            ones = (ones ^ n) & ~twos
            twos = (twos ^ n) & ~ones
        return ones  # (for negative answers Python ints sign-extend correctly here)
```

**Alternative (bit counting approach)**:
```python
class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        result = 0
        for i in range(32):
            bitSum = 0
            for n in nums:
                bitSum += (n >> i) & 1
            if bitSum % 3 != 0:
                result |= (1 << i)
        # Python ints are unbounded: convert from unsigned 32-bit to signed
        if result >= 2**31:
            result -= 2**32
        return result
```

**Time**: O(n), **Space**: O(1)

---

## Problem 2: Sum of Two Integers (LC 371)

**Problem**: Calculate a + b without using + or - operators.

**Approach**: XOR gives sum without carry. AND shifted left gives carry. Repeat until carry is 0.

**Key Insight**: Addition is just XOR (sum without carry) plus carry propagation (AND shifted left). This mimics how a hardware adder works at the gate level.

```python
class Solution:
    def getSum(self, a: int, b: int) -> int:
        # Python ints are unbounded, so emulate 32-bit with a mask
        MASK = 0xFFFFFFFF
        while b != 0:
            carry = a & b            # Carry bits
            a = (a ^ b) & MASK       # Sum without carry
            b = (carry << 1) & MASK  # Shift carry left
        # Convert back to signed 32-bit
        return a if a <= 0x7FFFFFFF else ~(a ^ MASK)
```

**Time**: O(1) - at most 32 iterations, **Space**: O(1)

---

## Problem 3: Divide Two Integers (LC 29)

**Problem**: Divide two integers without multiplication, division, or mod. Return truncated toward zero.

**Approach**: Use bit shifting to find how many times divisor fits into dividend. Shift divisor left as far as possible, subtract, accumulate the count.

**Key Insight**: Division is repeated subtraction, but we speed it up by subtracting the largest power-of-2 multiple of the divisor at each step. This is essentially binary long division.

```python
class Solution:
    def divide(self, dividend: int, divisor: int) -> int:
        INT_MAX, INT_MIN = 2**31 - 1, -2**31
        # Handle overflow edge case
        if dividend == INT_MIN and divisor == -1:
            return INT_MAX

        # Determine sign
        negative = (dividend < 0) != (divisor < 0)

        # Work with positive values (Python ints never overflow, so INT_MIN is fine)
        dvd = abs(dividend)
        dvs = abs(divisor)

        quotient = 0
        while dvd >= dvs:
            temp = dvs
            shift = 0
            # Find the largest shift where divisor * 2^shift <= dividend
            while dvd >= (temp << 1):
                temp <<= 1
                shift += 1
            quotient += (1 << shift)
            dvd -= temp

        return -quotient if negative else quotient
```

**Time**: O(log^2 n) where n is dividend, **Space**: O(1)

---

## Problem 4: Counting Bits (LC 338)

**Problem**: For every number i in [0, n], count the number of 1s in its binary representation.

**Approach**: Use DP relationship: `bits[i] = bits[i >> 1] + (i & 1)` or `bits[i] = bits[i & (i-1)] + 1`.

**Key Insight**: The number of set bits in i equals the number of set bits in i/2 plus the last bit. This works because right-shifting removes the last bit, and we just add it back.

```python
class Solution:
    def countBits(self, n: int) -> list[int]:
        dp = [0] * (n + 1)
        for i in range(1, n + 1):
            # Option 1: dp[i] = dp[i >> 1] + (i & 1)
            # Option 2: dp[i] = dp[i & (i-1)] + 1  # Clear lowest set bit
            dp[i] = dp[i >> 1] + (i & 1)
        return dp
```

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Reverse Bits (LC 190)

**Problem**: Reverse bits of a 32-bit unsigned integer.

**Approach**: Extract bits from right, place them from the left. Or use divide-and-conquer swapping.

**Key Insight**: Process bit by bit: take the last bit of n, place it at position (31-i) in the result. The divide-and-conquer approach swaps halves at decreasing granularity (like reversing an array by swapping halves).

```python
class Solution:
    def reverseBits(self, n: int) -> int:
        result = 0
        for i in range(32):
            result = (result << 1) | (n & 1)
            n >>= 1
        return result

# Divide and conquer O(1) approach:
class SolutionDC:
    def reverseBits(self, n: int) -> int:
        n = ((n & 0xffff0000) >> 16) | ((n & 0x0000ffff) << 16)
        n = ((n & 0xff00ff00) >>  8) | ((n & 0x00ff00ff) <<  8)
        n = ((n & 0xf0f0f0f0) >>  4) | ((n & 0x0f0f0f0f) <<  4)
        n = ((n & 0xcccccccc) >>  2) | ((n & 0x33333333) <<  2)
        n = ((n & 0xaaaaaaaa) >>  1) | ((n & 0x55555555) <<  1)
        return n
```

**Time**: O(1), **Space**: O(1)

---

## Problem 6: Number of 1 Bits (LC 191)

**Problem**: Return the number of set bits (Hamming weight) of an unsigned integer.

**Approach**: Brian Kernighan's algorithm - repeatedly clear the lowest set bit.

**Key Insight**: `n & (n-1)` clears the lowest set bit. Each iteration removes exactly one set bit, so we iterate exactly popcount times.

```python
class Solution:
    def hammingWeight(self, n: int) -> int:
        count = 0
        while n:
            n &= (n - 1)  # Clear lowest set bit
            count += 1
        return count

# Alternative with lookup table for O(1):
class SolutionLookup:
    def hammingWeight(self, n: int) -> int:
        # Process 8 bits at a time with precomputed table
        # Or just use: return n.bit_count()  (Python 3.10+)
        return bin(n).count('1')
```

**Time**: O(number of set bits), **Space**: O(1)

---

## Problem 7: Concatenation of Consecutive Binary Numbers (LC 1680)

**Problem**: Return the decimal value of the binary string formed by concatenating binary representations of 1 to n, modulo 10^9 + 7.

**Approach**: For each number i, shift the accumulated result left by the number of bits in i, then OR/add i.

**Key Insight**: Track the bit length of each number. When i is a power of 2, its bit length increases by 1. The running concatenation is: `result = result * 2^(bits of i) + i`.

```python
class Solution:
    def concatenatedBinary(self, n: int) -> int:
        MOD = 10**9 + 7
        result = 0
        bits = 0

        for i in range(1, n + 1):
            # When i is a power of 2, bit length increases
            if (i & (i - 1)) == 0:
                bits += 1
            result = ((result << bits) % MOD + i) % MOD

        return result
```

**Time**: O(n), **Space**: O(1)

---

## Problem 8: Number of Steps to Reduce a Number in Binary Representation to One (LC 1404)

**Problem**: Given a binary string s, return the number of steps to reduce it to "1". If even, divide by 2. If odd, add 1.

**Approach**: Process from right to left, tracking carry. Division by 2 = remove last bit (1 step). Add 1 to odd = may propagate carry.

**Key Insight**: Work with the string directly to avoid big number issues. Track a carry bit. Each '0' with no carry is just a shift (1 step). Each '1' or carry situation requires addition (2 steps: add makes it even, then divide). Process right to left, accumulating carry.

```python
class Solution:
    def numSteps(self, s: str) -> int:
        steps = 0
        carry = 0

        # Process from rightmost bit to second bit (stop before MSB)
        for i in range(len(s) - 1, 0, -1):
            bit = int(s[i]) + carry

            if bit % 2 == 1:
                # Odd: need to add 1 (1 step), then divide (1 step)
                steps += 2
                carry = 1
            else:
                # Even: just divide by 2 (1 step)
                steps += 1
                # carry stays as is

        # Handle final carry on MSB
        # If there's a carry on the leading 1, we get 10, need one more step
        return steps + carry
```

**Time**: O(n) where n is string length, **Space**: O(1)

---

## Patterns Summary

| Pattern | When to Use |
|---------|-------------|
| XOR all elements | Find unique element(s) |
| Bit-by-bit counting mod k | Element appearing non-k times |
| XOR + AND + shift | Simulate arithmetic |
| Shift and accumulate | Divide without division |
| DP with bit clearing | Count bits for range |
| Process binary right-to-left | String-based binary ops |
| Track power-of-2 boundaries | Concatenation / bit length changes |
