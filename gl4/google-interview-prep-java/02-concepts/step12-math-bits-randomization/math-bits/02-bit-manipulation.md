# Bit Manipulation Problems

## Problem 1: Single Number II (LC 137)

**Problem**: Every element appears three times except one which appears once. Find it.

**Approach**: Count bits at each position mod 3. The remaining bits form the answer. Alternatively, use a state machine with two variables (ones, twos) to track bit counts mod 3.

**Key Insight**: For each bit position, the count of 1s across all numbers mod 3 gives the bit value of the unique number. The state machine approach uses two bits to represent count states (00 -> 01 -> 10 -> 00).

```java
class Solution {
    public int singleNumber(int[] nums) {
        int ones = 0, twos = 0;
        for (int n : nums) {
            // ones holds bits that have appeared 1 mod 3 times
            // twos holds bits that have appeared 2 mod 3 times
            ones = (ones ^ n) & ~twos;
            twos = (twos ^ n) & ~ones;
        }
        return ones;
    }
}
```

**Alternative (bit counting approach)**:
```java
class Solution {
    public int singleNumber(int[] nums) {
        int result = 0;
        for (int i = 0; i < 32; i++) {
            int bitSum = 0;
            for (int n : nums) {
                bitSum += (n >> i) & 1;
            }
            if (bitSum % 3 != 0) {
                result |= (1 << i);
            }
        }
        return result;
    }
}
```

**Time**: O(n), **Space**: O(1)

---

## Problem 2: Sum of Two Integers (LC 371)

**Problem**: Calculate a + b without using + or - operators.

**Approach**: XOR gives sum without carry. AND shifted left gives carry. Repeat until carry is 0.

**Key Insight**: Addition is just XOR (sum without carry) plus carry propagation (AND shifted left). This mimics how a hardware adder works at the gate level.

```java
class Solution {
    public int getSum(int a, int b) {
        while (b != 0) {
            int carry = a & b;     // Carry bits
            a = a ^ b;             // Sum without carry
            b = carry << 1;        // Shift carry left
            // Java int shifts are well-defined (wrap in two's complement), no unsigned cast needed
        }
        return a;
    }
}
```

**Time**: O(1) - at most 32 iterations, **Space**: O(1)

---

## Problem 3: Divide Two Integers (LC 29)

**Problem**: Divide two integers without multiplication, division, or mod. Return truncated toward zero.

**Approach**: Use bit shifting to find how many times divisor fits into dividend. Shift divisor left as far as possible, subtract, accumulate the count.

**Key Insight**: Division is repeated subtraction, but we speed it up by subtracting the largest power-of-2 multiple of the divisor at each step. This is essentially binary long division.

```java
class Solution {
    public int divide(int dividend, int divisor) {
        // Handle overflow edge case
        if (dividend == Integer.MIN_VALUE && divisor == -1) return Integer.MAX_VALUE;

        // Determine sign
        boolean negative = (dividend < 0) ^ (divisor < 0);

        // Work with positive values using long to handle Integer.MIN_VALUE
        long dvd = Math.abs((long) dividend);
        long dvs = Math.abs((long) divisor);

        int quotient = 0;
        while (dvd >= dvs) {
            long temp = dvs;
            int shift = 0;
            // Find the largest shift where divisor * 2^shift <= dividend
            while (dvd >= (temp << 1)) {
                temp <<= 1;
                shift++;
            }
            quotient += (1 << shift);
            dvd -= temp;
        }

        return negative ? -quotient : quotient;
    }
}
```

**Time**: O(log^2 n) where n is dividend, **Space**: O(1)

---

## Problem 4: Counting Bits (LC 338)

**Problem**: For every number i in [0, n], count the number of 1s in its binary representation.

**Approach**: Use DP relationship: `bits[i] = bits[i >> 1] + (i & 1)` or `bits[i] = bits[i & (i-1)] + 1`.

**Key Insight**: The number of set bits in i equals the number of set bits in i/2 plus the last bit. This works because right-shifting removes the last bit, and we just add it back.

```java
class Solution {
    public int[] countBits(int n) {
        int[] dp = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            // Option 1: dp[i] = dp[i >> 1] + (i & 1);
            // Option 2: dp[i] = dp[i & (i-1)] + 1;  // Clear lowest set bit
            dp[i] = dp[i >> 1] + (i & 1);
        }
        return dp;
    }
}
```

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Reverse Bits (LC 190)

**Problem**: Reverse bits of a 32-bit unsigned integer.

**Approach**: Extract bits from right, place them from the left. Or use divide-and-conquer swapping.

**Key Insight**: Process bit by bit: take the last bit of n, place it at position (31-i) in the result. The divide-and-conquer approach swaps halves at decreasing granularity (like reversing an array by swapping halves).

```java
class Solution {
    // Java has no unsigned int: treat n as a 32-bit pattern, use >>> (unsigned shift)
    public int reverseBits(int n) {
        int result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);
            n >>>= 1;
        }
        return result;
    }
}

// Divide and conquer O(1) approach:
class SolutionDC {
    public int reverseBits(int n) {
        n = ((n & 0xffff0000) >>> 16) | ((n & 0x0000ffff) << 16);
        n = ((n & 0xff00ff00) >>>  8) | ((n & 0x00ff00ff) <<  8);
        n = ((n & 0xf0f0f0f0) >>>  4) | ((n & 0x0f0f0f0f) <<  4);
        n = ((n & 0xcccccccc) >>>  2) | ((n & 0x33333333) <<  2);
        n = ((n & 0xaaaaaaaa) >>>  1) | ((n & 0x55555555) <<  1);
        return n;
    }
}
```

**Time**: O(1), **Space**: O(1)

---

## Problem 6: Number of 1 Bits (LC 191)

**Problem**: Return the number of set bits (Hamming weight) of an unsigned integer.

**Approach**: Brian Kernighan's algorithm - repeatedly clear the lowest set bit.

**Key Insight**: `n & (n-1)` clears the lowest set bit. Each iteration removes exactly one set bit, so we iterate exactly popcount times.

```java
class Solution {
    public int hammingWeight(int n) { // n treated as unsigned 32-bit pattern
        int count = 0;
        while (n != 0) {
            n &= (n - 1);  // Clear lowest set bit
            count++;
        }
        return count;
    }
}

// Alternative with lookup table for O(1):
class SolutionLookup {
    public int hammingWeight(int n) {
        // Process 8 bits at a time with precomputed table
        // Or just use: return Integer.bitCount(n);
        return Integer.bitCount(n);
    }
}
```

**Time**: O(number of set bits), **Space**: O(1)

---

## Problem 7: Concatenation of Consecutive Binary Numbers (LC 1680)

**Problem**: Return the decimal value of the binary string formed by concatenating binary representations of 1 to n, modulo 10^9 + 7.

**Approach**: For each number i, shift the accumulated result left by the number of bits in i, then OR/add i.

**Key Insight**: Track the bit length of each number. When i is a power of 2, its bit length increases by 1. The running concatenation is: `result = result * 2^(bits of i) + i`.

```java
class Solution {
    public int concatenatedBinary(int n) {
        final long MOD = 1_000_000_007L;
        long result = 0;
        int bits = 0;

        for (int i = 1; i <= n; i++) {
            // When i is a power of 2, bit length increases
            if ((i & (i - 1)) == 0) {
                bits++;
            }
            result = ((result << bits) % MOD + i) % MOD;
        }

        return (int) result;
    }
}
```

**Time**: O(n), **Space**: O(1)

---

## Problem 8: Number of Steps to Reduce a Number in Binary Representation to One (LC 1404)

**Problem**: Given a binary string s, return the number of steps to reduce it to "1". If even, divide by 2. If odd, add 1.

**Approach**: Process from right to left, tracking carry. Division by 2 = remove last bit (1 step). Add 1 to odd = may propagate carry.

**Key Insight**: Work with the string directly to avoid big number issues. Track a carry bit. Each '0' with no carry is just a shift (1 step). Each '1' or carry situation requires addition (2 steps: add makes it even, then divide). Process right to left, accumulating carry.

```java
class Solution {
    public int numSteps(String s) {
        int steps = 0;
        int carry = 0;

        // Process from rightmost bit to second bit (stop before MSB)
        for (int i = s.length() - 1; i > 0; i--) {
            int bit = (s.charAt(i) - '0') + carry;

            if (bit % 2 == 1) {
                // Odd: need to add 1 (1 step), then divide (1 step)
                steps += 2;
                carry = 1;
            } else {
                // Even: just divide by 2 (1 step)
                steps += 1;
                // carry stays as is
            }
        }

        // Handle final carry on MSB
        // If there's a carry on the leading 1, we get 10, need one more step
        return steps + carry;
    }
}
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
