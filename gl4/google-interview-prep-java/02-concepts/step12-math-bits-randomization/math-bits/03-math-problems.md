# Math Problems

## Problem 1: Pow(x, n) (LC 50)

**Problem**: Implement pow(x, n) for double x and integer n.

**Approach**: Binary exponentiation. If n is negative, compute 1/x^(-n). Handle Integer.MIN_VALUE edge case.

**Key Insight**: x^n = (x^2)^(n/2) when n is even, x * x^(n-1) when n is odd. This reduces O(n) multiplications to O(log n). Convert n to long to handle Integer.MIN_VALUE since -Integer.MIN_VALUE overflows int.

```java
class Solution {
    public double myPow(double x, int n) {
        long N = n;
        if (N < 0) {
            x = 1.0 / x;
            N = -N;
        }

        double result = 1.0;
        while (N > 0) {
            if ((N & 1) == 1) {
                result *= x;
            }
            x *= x;
            N >>= 1;
        }
        return result;
    }
}
```

**Time**: O(log n), **Space**: O(1)

---

## Problem 2: Reverse Integer (LC 7)

**Problem**: Reverse digits of a 32-bit signed integer. Return 0 if overflow.

**Approach**: Extract digits from the end, build reversed number. Check overflow before each multiplication/addition.

**Key Insight**: The overflow check must happen BEFORE the overflow occurs. Check if `result > Integer.MAX_VALUE/10` or if `result == Integer.MAX_VALUE/10 && digit > 7` (since Integer.MAX_VALUE = 2147483647).

```java
class Solution {
    public int reverse(int x) {
        int result = 0;
        while (x != 0) {
            int digit = x % 10;
            x /= 10;

            // Check positive overflow
            if (result > Integer.MAX_VALUE / 10 ||
                (result == Integer.MAX_VALUE / 10 && digit > 7)) return 0;
            // Check negative overflow
            if (result < Integer.MIN_VALUE / 10 ||
                (result == Integer.MIN_VALUE / 10 && digit < -8)) return 0;

            result = result * 10 + digit;
        }
        return result;
    }
}
```

**Time**: O(log x) = O(number of digits), **Space**: O(1)

---

## Problem 3: Count Primes (LC 204)

**Problem**: Count primes strictly less than n.

**Approach**: Sieve of Eratosthenes. Mark composites starting from each prime's square.

**Key Insight**: Start marking from i*i because smaller multiples of i have already been marked by smaller primes. Only need to sieve up to sqrt(n).

```java
class Solution {
    public int countPrimes(int n) {
        if (n <= 2) return 0;

        boolean[] isPrime = new boolean[n];
        Arrays.fill(isPrime, true);
        isPrime[0] = isPrime[1] = false;

        for (int i = 2; (long) i * i < n; i++) {
            if (isPrime[i]) {
                for (int j = i * i; j < n; j += i) {
                    isPrime[j] = false;
                }
            }
        }

        int count = 0;
        for (boolean p : isPrime) if (p) count++;
        return count;
    }
}
```

**Time**: O(n log log n), **Space**: O(n)

---

## Problem 4: Factorial Trailing Zeroes (LC 172)

**Problem**: Count trailing zeroes in n!.

**Approach**: Count factors of 5 in n! (there are always more factors of 2).

**Key Insight**: Trailing zeroes come from factors of 10 = 2 * 5. Since factors of 2 are abundant, count factors of 5. Numbers like 25, 125, 625... contribute multiple factors of 5. Total = n/5 + n/25 + n/125 + ...

```java
class Solution {
    public int trailingZeroes(int n) {
        int count = 0;
        while (n >= 5) {
            n /= 5;
            count += n;
        }
        return count;
    }
}
```

**Time**: O(log_5 n), **Space**: O(1)

---

## Problem 5: Fraction to Recurring Decimal (LC 166)

**Problem**: Convert fraction numerator/denominator to string. Enclose repeating part in parentheses.

**Approach**: Long division simulation. Track remainders to detect cycle. When a remainder repeats, everything between is the repeating part.

**Key Insight**: A fraction has a repeating decimal iff the remainder repeats during long division. Use a hashmap from remainder to position in the decimal string. When we see a repeated remainder, insert parentheses at the stored position.

```java
class Solution {
    public String fractionToDecimal(int numerator, int denominator) {
        if (numerator == 0) return "0";

        StringBuilder result = new StringBuilder();

        // Handle sign
        if ((numerator < 0) ^ (denominator < 0)) {
            result.append('-');
        }

        long num = Math.abs((long) numerator);
        long den = Math.abs((long) denominator);

        // Integer part
        result.append(num / den);
        long remainder = num % den;

        if (remainder == 0) return result.toString();

        result.append('.');

        // Decimal part - track remainder positions
        Map<Long, Integer> remainderPos = new HashMap<>();

        while (remainder != 0) {
            if (remainderPos.containsKey(remainder)) {
                // Found cycle - insert parentheses
                result.insert(remainderPos.get(remainder), "(");
                result.append(')');
                return result.toString();
            }

            remainderPos.put(remainder, result.length());
            remainder *= 10;
            result.append(remainder / den);
            remainder %= den;
        }

        return result.toString();
    }
}
```

**Time**: O(d) where d is denominator (max possible cycle length), **Space**: O(d)

---

## Problem 6: Bulb Switcher (LC 319)

**Problem**: n bulbs initially off. Round i toggles every i-th bulb. How many are on after n rounds?

**Approach**: A bulb at position k is toggled once for each divisor of k. It ends up ON iff it has an odd number of divisors, which happens only for perfect squares.

**Key Insight**: Divisors come in pairs (d, k/d) except when d = k/d, i.e., k is a perfect square. So only bulbs at perfect square positions remain on. Answer = floor(sqrt(n)).

```java
class Solution {
    public int bulbSwitch(int n) {
        return (int) Math.sqrt(n);
    }
}
```

**Time**: O(1), **Space**: O(1)

---

## Problem 7: Nth Digit (LC 400)

**Problem**: Find the nth digit in the sequence 123456789101112...

**Approach**: Determine which "group" (1-digit, 2-digit, etc.) the nth digit falls in, then find the exact number and digit position.

**Key Insight**: 1-digit numbers contribute 9*1 digits, 2-digit contribute 90*2 digits, 3-digit contribute 900*3 digits, etc. Subtract group sizes to find the group, then locate the specific number and digit within it.

```java
class Solution {
    public int findNthDigit(int n) {
        long digits = 1;    // Current digit count per number
        long count = 9;     // How many numbers with 'digits' digits
        long start = 1;     // First number with 'digits' digits

        // Find which digit-group n falls into
        while (n > digits * count) {
            n -= digits * count;
            digits++;
            count *= 10;
            start *= 10;
        }

        // Find which number within the group
        long num = start + (n - 1) / digits;

        // Find which digit within the number
        int digitIndex = (int) ((n - 1) % digits);
        String s = String.valueOf(num);

        return s.charAt(digitIndex) - '0';
    }
}
```

**Time**: O(log n), **Space**: O(1)

---

## Problem 8: Rectangle Area (LC 223)

**Problem**: Find total area covered by two rectangles (may overlap).

**Approach**: Total = Area1 + Area2 - Overlap. Compute overlap as intersection of x-ranges and y-ranges.

**Key Insight**: Two rectangles overlap iff their x-projections overlap AND y-projections overlap. The overlap width = max(0, min(right1, right2) - max(left1, left2)). Same for height. Beware of overflow with large coordinates.

```java
class Solution {
    public int computeArea(int ax1, int ay1, int ax2, int ay2,
                           int bx1, int by1, int bx2, int by2) {
        long area1 = (long) (ax2 - ax1) * (ay2 - ay1);
        long area2 = (long) (bx2 - bx1) * (by2 - by1);

        // Compute overlap
        int overlapWidth = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
        int overlapHeight = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
        long overlap = (long) overlapWidth * overlapHeight;

        return (int) (area1 + area2 - overlap);
    }
}
```

**Time**: O(1), **Space**: O(1)

---

## Problem 9: Sum of Square Numbers (LC 633)

**Problem**: Given c, determine if there exist integers a, b such that a^2 + b^2 = c.

**Approach**: Two pointers. Start with a=0, b=sqrt(c). If sum < c, increase a. If sum > c, decrease b.

**Key Insight**: This is essentially a two-sum problem on the sorted array of perfect squares. The two-pointer approach works because the search space forms a monotonic structure. Also relates to Fermat's theorem: a number is expressible as sum of two squares iff all prime factors of form 4k+3 have even exponents.

```java
class Solution {
    public boolean judgeSquareSum(int c) {
        long left = 0, right = (long) Math.sqrt(c);

        while (left <= right) {
            long sum = left * left + right * right;
            if (sum == c) return true;
            else if (sum < c) left++;
            else right--;
        }
        return false;
    }
}
```

**Time**: O(sqrt(c)), **Space**: O(1)

---

## Problem 10: Max Points on a Line (LC 149)

**Problem**: Find the maximum number of points on the same line.

**Approach**: For each point, compute slopes to all other points. Group by slope using a hashmap. The largest group + 1 (for the reference point) is the answer for that point.

**Key Insight**: Represent slope as reduced fraction (dx/gcd, dy/gcd) to avoid floating point precision issues. Handle vertical lines (dx=0) and horizontal lines (dy=0) as special cases. Normalize sign so that dx is always non-negative (or if dx==0, dy is positive).

```java
class Solution {
    public int maxPoints(int[][] points) {
        int n = points.length;
        if (n <= 2) return n;

        int maxCount = 2;

        for (int i = 0; i < n; i++) {
            Map<String, Integer> slopeCount = new HashMap<>(); // key = "dx,dy"

            for (int j = i + 1; j < n; j++) {
                int dx = points[j][0] - points[i][0];
                int dy = points[j][1] - points[i][1];

                // Reduce the fraction
                int g = gcd(Math.abs(dx), Math.abs(dy));
                if (g != 0) {
                    dx /= g;
                    dy /= g;
                }

                // Normalize sign: ensure dx >= 0, if dx == 0, ensure dy > 0
                if (dx < 0) {
                    dx = -dx;
                    dy = -dy;
                } else if (dx == 0) {
                    dy = Math.abs(dy);
                }

                slopeCount.merge(dx + "," + dy, 1, Integer::sum);
            }

            for (int count : slopeCount.values()) {
                maxCount = Math.max(maxCount, count + 1);  // +1 for point i itself
            }
        }

        return maxCount;
    }

    private int gcd(int a, int b) {
        return b == 0 ? a : gcd(b, a % b);
    }
}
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
