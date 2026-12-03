# Math Problems

## Problem 1: Pow(x, n) (LC 50)

**Problem**: Implement pow(x, n) for double x and integer n.

**Approach**: Binary exponentiation. If n is negative, compute 1/x^(-n). Handle INT_MIN edge case (not an issue in Python: ints don't overflow).

**Key Insight**: x^n = (x^2)^(n/2) when n is even, x * x^(n-1) when n is odd. This reduces O(n) multiplications to O(log n). In C++/Java convert n to long to handle INT_MIN since -INT_MIN overflows int; Python ints don't overflow, so no conversion is needed.

```python
class Solution:
    def myPow(self, x: float, n: int) -> float:
        N = n  # Python ints don't overflow, so -N is safe even for INT_MIN
        if N < 0:
            x = 1.0 / x
            N = -N

        result = 1.0
        while N > 0:
            if N & 1:
                result *= x
            x *= x
            N >>= 1
        return result
```

**Time**: O(log n), **Space**: O(1)

---

## Problem 2: Reverse Integer (LC 7)

**Problem**: Reverse digits of a 32-bit signed integer. Return 0 if overflow.

**Approach**: Extract digits from the end, build reversed number. Check overflow before each multiplication/addition.

**Key Insight**: The overflow check must happen BEFORE the overflow occurs. Check if `result > (2**31 - 1) // 10` or if `result == (2**31 - 1) // 10 and digit > 7` (since 2**31 - 1 = 2147483647).

```python
import math

class Solution:
    def reverse(self, x: int) -> int:
        INT_MAX = 2**31 - 1
        INT_MIN = -2**31
        result = 0
        while x != 0:
            # C-style truncating remainder/division (Python's % and // floor toward -inf)
            digit = int(math.fmod(x, 10))
            x = (x - digit) // 10

            # Check positive overflow
            if (result > INT_MAX // 10 or
                    (result == INT_MAX // 10 and digit > 7)):
                return 0
            # Check negative overflow
            if (result < -(-INT_MIN // 10) or
                    (result == -(-INT_MIN // 10) and digit < -8)):
                return 0

            result = result * 10 + digit
        return result
```

**Time**: O(log x) = O(number of digits), **Space**: O(1)

---

## Problem 3: Count Primes (LC 204)

**Problem**: Count primes strictly less than n.

**Approach**: Sieve of Eratosthenes. Mark composites starting from each prime's square.

**Key Insight**: Start marking from i*i because smaller multiples of i have already been marked by smaller primes. Only need to sieve up to sqrt(n).

```python
class Solution:
    def countPrimes(self, n: int) -> int:
        if n <= 2:
            return 0

        is_prime = [True] * n
        is_prime[0] = is_prime[1] = False

        i = 2
        while i * i < n:
            if is_prime[i]:
                for j in range(i * i, n, i):
                    is_prime[j] = False
            i += 1

        return sum(is_prime)
```

**Time**: O(n log log n), **Space**: O(n)

---

## Problem 4: Factorial Trailing Zeroes (LC 172)

**Problem**: Count trailing zeroes in n!.

**Approach**: Count factors of 5 in n! (there are always more factors of 2).

**Key Insight**: Trailing zeroes come from factors of 10 = 2 * 5. Since factors of 2 are abundant, count factors of 5. Numbers like 25, 125, 625... contribute multiple factors of 5. Total = n/5 + n/25 + n/125 + ...

```python
class Solution:
    def trailingZeroes(self, n: int) -> int:
        count = 0
        while n >= 5:
            n //= 5
            count += n
        return count
```

**Time**: O(log_5 n), **Space**: O(1)

---

## Problem 5: Fraction to Recurring Decimal (LC 166)

**Problem**: Convert fraction numerator/denominator to string. Enclose repeating part in parentheses.

**Approach**: Long division simulation. Track remainders to detect cycle. When a remainder repeats, everything between is the repeating part.

**Key Insight**: A fraction has a repeating decimal iff the remainder repeats during long division. Use a hashmap from remainder to position in the decimal string. When we see a repeated remainder, insert parentheses at the stored position.

```python
class Solution:
    def fractionToDecimal(self, numerator: int, denominator: int) -> str:
        if numerator == 0:
            return "0"

        result = ""

        # Handle sign
        if (numerator < 0) != (denominator < 0):
            result += '-'

        num = abs(numerator)
        den = abs(denominator)

        # Integer part
        result += str(num // den)
        remainder = num % den

        if remainder == 0:
            return result

        result += '.'

        # Decimal part - track remainder positions
        remainderPos = {}

        while remainder != 0:
            if remainder in remainderPos:
                # Found cycle - insert parentheses
                pos = remainderPos[remainder]
                result = result[:pos] + "(" + result[pos:] + ")"
                return result

            remainderPos[remainder] = len(result)
            remainder *= 10
            result += str(remainder // den)
            remainder %= den

        return result
```

**Time**: O(d) where d is denominator (max possible cycle length), **Space**: O(d)

---

## Problem 6: Bulb Switcher (LC 319)

**Problem**: n bulbs initially off. Round i toggles every i-th bulb. How many are on after n rounds?

**Approach**: A bulb at position k is toggled once for each divisor of k. It ends up ON iff it has an odd number of divisors, which happens only for perfect squares.

**Key Insight**: Divisors come in pairs (d, k/d) except when d = k/d, i.e., k is a perfect square. So only bulbs at perfect square positions remain on. Answer = floor(sqrt(n)).

```python
import math

class Solution:
    def bulbSwitch(self, n: int) -> int:
        return math.isqrt(n)
```

**Time**: O(1), **Space**: O(1)

---

## Problem 7: Nth Digit (LC 400)

**Problem**: Find the nth digit in the sequence 123456789101112...

**Approach**: Determine which "group" (1-digit, 2-digit, etc.) the nth digit falls in, then find the exact number and digit position.

**Key Insight**: 1-digit numbers contribute 9*1 digits, 2-digit contribute 90*2 digits, 3-digit contribute 900*3 digits, etc. Subtract group sizes to find the group, then locate the specific number and digit within it.

```python
class Solution:
    def findNthDigit(self, n: int) -> int:
        digits = 1    # Current digit count per number
        count = 9     # How many numbers with 'digits' digits
        start = 1     # First number with 'digits' digits

        # Find which digit-group n falls into
        while n > digits * count:
            n -= digits * count
            digits += 1
            count *= 10
            start *= 10

        # Find which number within the group
        num = start + (n - 1) // digits

        # Find which digit within the number
        digitIndex = (n - 1) % digits
        s = str(num)

        return int(s[digitIndex])
```

**Time**: O(log n), **Space**: O(1)

---

## Problem 8: Rectangle Area (LC 223)

**Problem**: Find total area covered by two rectangles (may overlap).

**Approach**: Total = Area1 + Area2 - Overlap. Compute overlap as intersection of x-ranges and y-ranges.

**Key Insight**: Two rectangles overlap iff their x-projections overlap AND y-projections overlap. The overlap width = max(0, min(right1, right2) - max(left1, left2)). Same for height. Beware of overflow with large coordinates.

```python
class Solution:
    def computeArea(self, ax1: int, ay1: int, ax2: int, ay2: int,
                    bx1: int, by1: int, bx2: int, by2: int) -> int:
        # Python ints don't overflow, so no long casts needed
        area1 = (ax2 - ax1) * (ay2 - ay1)
        area2 = (bx2 - bx1) * (by2 - by1)

        # Compute overlap
        overlapWidth = max(0, min(ax2, bx2) - max(ax1, bx1))
        overlapHeight = max(0, min(ay2, by2) - max(ay1, by1))
        overlap = overlapWidth * overlapHeight

        return area1 + area2 - overlap
```

**Time**: O(1), **Space**: O(1)

---

## Problem 9: Sum of Square Numbers (LC 633)

**Problem**: Given c, determine if there exist integers a, b such that a^2 + b^2 = c.

**Approach**: Two pointers. Start with a=0, b=sqrt(c). If sum < c, increase a. If sum > c, decrease b.

**Key Insight**: This is essentially a two-sum problem on the sorted array of perfect squares. The two-pointer approach works because the search space forms a monotonic structure. Also relates to Fermat's theorem: a number is expressible as sum of two squares iff all prime factors of form 4k+3 have even exponents.

```python
import math

class Solution:
    def judgeSquareSum(self, c: int) -> bool:
        left, right = 0, math.isqrt(c)

        while left <= right:
            total = left * left + right * right
            if total == c:
                return True
            elif total < c:
                left += 1
            else:
                right -= 1
        return False
```

**Time**: O(sqrt(c)), **Space**: O(1)

---

## Problem 10: Max Points on a Line (LC 149)

**Problem**: Find the maximum number of points on the same line.

**Approach**: For each point, compute slopes to all other points. Group by slope using a hashmap. The largest group + 1 (for the reference point) is the answer for that point.

**Key Insight**: Represent slope as reduced fraction (dx/gcd, dy/gcd) to avoid floating point precision issues. Handle vertical lines (dx=0) and horizontal lines (dy=0) as special cases. Normalize sign so that dx is always non-negative (or if dx==0, dy is positive).

```python
import math
from collections import defaultdict

class Solution:
    def maxPoints(self, points: list[list[int]]) -> int:
        n = len(points)
        if n <= 2:
            return n

        maxCount = 2

        for i in range(n):
            slopeCount = defaultdict(int)

            for j in range(i + 1, n):
                dx = points[j][0] - points[i][0]
                dy = points[j][1] - points[i][1]

                # Reduce the fraction
                g = math.gcd(abs(dx), abs(dy))
                if g != 0:
                    dx //= g
                    dy //= g

                # Normalize sign: ensure dx >= 0, if dx == 0, ensure dy > 0
                if dx < 0:
                    dx = -dx
                    dy = -dy
                elif dx == 0:
                    dy = abs(dy)

                slopeCount[(dx, dy)] += 1

            for slope, count in slopeCount.items():
                maxCount = max(maxCount, count + 1)  # +1 for point i itself

        return maxCount
```

**Time**: O(n^2 log m) where m is coordinate range (for GCD), **Space**: O(n)

---

## Patterns Summary

| Pattern | Problems |
|---------|----------|
| Binary exponentiation | Pow(x,n) |
| Overflow checking | Reverse Integer |
| Sieve | Count Primes |
| Factor counting | Trailing Zeroes, Bulb Switcher |
| Long division simulation | Fraction to Decimal |
| Digit group analysis | Nth Digit |
| Geometry overlap | Rectangle Area |
| Two pointers on math structure | Sum of Square Numbers |
| Slope hashing with GCD | Max Points on a Line |
