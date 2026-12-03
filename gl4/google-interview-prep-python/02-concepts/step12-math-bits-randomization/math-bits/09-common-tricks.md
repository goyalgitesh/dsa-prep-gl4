# Common Tricks and Templates

## 1. Fast Exponentiation Template

### Basic Modular Exponentiation
```python
MOD = 10**9 + 7

def power(base: int, exp: int, mod: int = MOD) -> int:
    result = 1
    base %= mod
    if base < 0:
        base += mod  # Handle negative base (Python's % is already non-negative)
    while exp > 0:
        if exp & 1:
            result = result * base % mod
        base = base * base % mod
        exp >>= 1
    return result
```

### Matrix Exponentiation (for recurrences like Fibonacci)
```python
Matrix = list[list[int]]

def multiply(A: Matrix, B: Matrix, mod: int) -> Matrix:
    n = len(A)
    C = [[0] * n for _ in range(n)]
    for i in range(n):
        for k in range(n):
            if A[i][k]:
                for j in range(n):
                    C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % mod
    return C

def matPow(M: Matrix, exp: int, mod: int) -> Matrix:
    n = len(M)
    result = [[0] * n for _ in range(n)]
    for i in range(n):
        result[i][i] = 1  # Identity

    while exp > 0:
        if exp & 1:
            result = multiply(result, M, mod)
        M = multiply(M, M, mod)
        exp >>= 1
    return result

# Fibonacci in O(log n):
def fib(n: int) -> int:
    if n <= 1:
        return n
    M = [[1, 1], [1, 0]]
    result = matPow(M, n - 1, MOD)
    return result[0][0]
```

---

## 2. Brian Kernighan's Bit Counting

### Count Set Bits
```python
def countSetBits(n: int) -> int:
    count = 0
    while n:
        n &= (n - 1)  # Remove lowest set bit
        count += 1
    return count
```

### Iterate Over Set Bits
```python
# Process each set bit position
def processSetBits(n: int) -> None:
    while n:
        lowestBit = n & (-n)                 # Isolate lowest set bit
        position = lowestBit.bit_length() - 1  # Position of lowest set bit
        # ... do something with position ...
        n &= (n - 1)                         # Remove it
```

### Count Set Bits in Range [0, n]
```python
# Total set bits across all numbers from 0 to n
def countBitsInRange(n: int) -> int:
    if n < 0:
        return 0
    count = 0
    bit = 1
    while bit <= n:
        fullCycles = (n + 1) // (bit << 1)
        count += fullCycles * bit
        remainder = (n + 1) % (bit << 1)
        count += max(0, remainder - bit)
        bit <<= 1
    return count
```

---

## 3. XOR Properties and Tricks

### Core Properties
```python
# Identity:      a ^ 0 = a
# Self-inverse:  a ^ a = 0
# Commutative:   a ^ b = b ^ a
# Associative:   (a ^ b) ^ c = a ^ (b ^ c)
```

### Find Single Unique (all others appear twice)
```python
def findUnique(nums: list[int]) -> int:
    result = 0
    for n in nums:
        result ^= n
    return result
```

### Find Two Uniques (all others appear twice)
```python
def findTwoUniques(nums: list[int]) -> tuple[int, int]:
    xorAll = 0
    for n in nums:
        xorAll ^= n

    # Find any set bit (difference between the two uniques)
    diffBit = xorAll & (-xorAll)  # Lowest set bit

    group1 = group2 = 0
    for n in nums:
        if n & diffBit:
            group1 ^= n
        else:
            group2 ^= n
    return (group1, group2)
```

### XOR of Range [0, n]
```python
def xorRange(n: int) -> int:
    # Pattern repeats every 4: n, 1, n+1, 0
    r = n % 4
    if r == 0:
        return n
    if r == 1:
        return 1
    if r == 2:
        return n + 1
    return 0  # r == 3

# XOR of range [a, b]
def xorRangeAB(a: int, b: int) -> int:
    return xorRange(b) ^ xorRange(a - 1)
```

### Swap Without Temp
```python
def xorSwap(a: int, b: int) -> tuple[int, int]:
    # (C++ version needs an aliasing check; Python ints are immutable values, no aliasing issue)
    a ^= b
    b ^= a
    a ^= b
    return a, b
```

---

## 4. Handling Overflow

### Safe Multiplication
```python
# In C++ a * b might overflow long long, so __int128 is needed.
# Python ints are arbitrary precision: no overflow.
def safeMul(a: int, b: int, mod: int) -> int:
    return (a * b) % mod
```

### Overflow-Safe Addition Check
```python
INT_MAX = 2**31 - 1
INT_MIN = -2**31

def willAddOverflow(a: int, b: int) -> bool:
    # (emulates a 32-bit int; Python ints themselves never overflow)
    if b > 0 and a > INT_MAX - b:
        return True
    if b < 0 and a < INT_MIN - b:
        return True
    return False
```

### Overflow-Safe Multiplication Check
```python
def willMulOverflow(a: int, b: int) -> bool:
    # (emulates a 32-bit int; C-style truncating division is used for the bounds)
    if a == 0 or b == 0:
        return False
    return not (INT_MIN <= a * b <= INT_MAX)
    # Equivalent pre-check style (C++ cannot just multiply and compare):
    #   if a > 0 and b > 0 and a > INT_MAX // b: return True
    #   if a < 0 and b < 0 and a < INT_MAX // b: return True   # use truncating division here
    #   if a > 0 and b < 0 and b < INT_MIN // a: return True
    #   if a < 0 and b > 0 and a < INT_MIN // b: return True
```

### Reverse Integer Without Overflow
```python
import math

def reverseInt(x: int) -> int:
    INT_MAX, INT_MIN = 2**31 - 1, -2**31
    rev = 0
    while x != 0:
        digit = int(math.fmod(x, 10))  # C-style remainder (sign follows x)
        x = (x - digit) // 10          # C-style truncating division
        if rev > INT_MAX // 10 or (rev == INT_MAX // 10 and digit > 7):
            return 0
        if rev < -(-INT_MIN // 10) or (rev == -(-INT_MIN // 10) and digit < -8):
            return 0
        rev = rev * 10 + digit
    return rev
```

### Use Long Long Strategically
```python
# Pattern: in C++/Java cast BEFORE the operation, not after.
# Python ints are arbitrary precision, so this is never an issue:
area = width * height  # Correct, no overflow possible
# C++: int area = width * height;  // WRONG: overflow happens before assignment
```

---

## 5. Modular Inverse

### Fermat's Little Theorem (mod must be prime)
```python
# a^(-1) mod p = a^(p-2) mod p
def modInverse(a: int, mod: int = MOD) -> int:
    return power(a, mod - 2, mod)
    # (Python 3.8+: pow(a, -1, mod) also works for any coprime a, mod)
```

### Extended Euclidean (works for any coprime mod)
```python
def extGcd(a: int, b: int) -> tuple[int, int, int]:
    """Returns (g, x, y) such that a*x + b*y = g."""
    if b == 0:
        return a, 1, 0
    g, x1, y1 = extGcd(b, a % b)
    x = y1
    y = x1 - (a // b) * y1
    return g, x, y

def modInverseExt(a: int, m: int) -> int:
    g, x, y = extGcd(a, m)
    if g != 1:
        return -1  # No inverse
    return (x % m + m) % m
```

### Precomputed Inverse Factorials (for nCr queries)
```python
MAXN = 200005
fact = [0] * MAXN
inv_fact = [0] * MAXN

def precompute() -> None:
    fact[0] = 1
    for i in range(1, MAXN):
        fact[i] = fact[i-1] * i % MOD

    inv_fact[MAXN-1] = power(fact[MAXN-1], MOD - 2)
    for i in range(MAXN - 2, -1, -1):
        inv_fact[i] = inv_fact[i+1] * (i+1) % MOD

def nCr(n: int, r: int) -> int:
    if r < 0 or r > n:
        return 0
    return fact[n] % MOD * inv_fact[r] % MOD * inv_fact[n-r] % MOD

def nPr(n: int, r: int) -> int:
    if r < 0 or r > n:
        return 0
    return fact[n] % MOD * inv_fact[n-r] % MOD
```

---

## 6. GCD / LCM Tricks

### Basic
```python
def gcd(a: int, b: int) -> int:
    while b:
        a, b = b, a % b
    return a
# (builtin: math.gcd, math.lcm in Python 3.9+)

def lcm(a: int, b: int) -> int:
    return a // gcd(a, b) * b  # Divide first (habit from C++/Java; Python ints don't overflow)
```

### GCD of Array
```python
def gcdArray(arr: list[int]) -> int:
    result = arr[0]
    for i in range(1, len(arr)):
        result = gcd(result, arr[i])
        if result == 1:
            return 1  # Early termination
    return result
```

### Using GCD for Slope Representation (avoid floating point)
```python
# Represent slope as normalized (dx, dy) pair
def normalizeSlope(dx: int, dy: int) -> tuple[int, int]:
    if dx == 0 and dy == 0:
        return (0, 0)  # Same point
    if dx == 0:
        return (0, 1)  # Vertical
    if dy == 0:
        return (1, 0)  # Horizontal

    g = gcd(abs(dx), abs(dy))
    dx //= g
    dy //= g

    # Normalize sign: dx always positive
    if dx < 0:
        dx, dy = -dx, -dy
    return (dx, dy)
```

---

## 7. Useful Bit Manipulation Patterns

### Iterate Over All Subsets of a Bitmask
```python
# All subsets of mask (including empty set and mask itself)
sub = mask
while sub > 0:
    # Process subset 'sub'
    sub = (sub - 1) & mask
# Don't forget to process sub = 0 (empty set) if needed
```

### Generate All Subsets of Size k from n Elements
```python
# Gosper's hack: next permutation of bits
bits = (1 << k) - 1  # First subset: k lowest bits set
while bits < (1 << n):
    # Process 'bits' as a subset of size k

    # Generate next subset of same size
    c = bits & -bits
    r = bits + c
    bits = (((r ^ bits) >> 2) // c) | r
```

### Check if Exactly One Bit Set
```python
def exactlyOneBit(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0
```

### Round Up to Next Power of 2
```python
def nextPowerOf2(n: int) -> int:
    # 32-bit version (n treated as uint32)
    n -= 1
    n |= n >> 1
    n |= n >> 2
    n |= n >> 4
    n |= n >> 8
    n |= n >> 16
    return n + 1
    # (general Python: 1 << (n - 1).bit_length() for n >= 1)
```

### Count Leading/Trailing Zeros
```python
leadingZeros = 32 - n.bit_length()              # 32-bit
trailingZeros = (n & -n).bit_length() - 1       # Position of lowest set bit (n > 0)
leadingZeros64 = 64 - n.bit_length()            # 64-bit
```

### Bit Length (position of highest set bit + 1)
```python
def bitLength(n: int) -> int:
    if n == 0:
        return 0
    return n.bit_length()  # same as 32 - clz(n) for 32-bit n
```

---

## 8. Number Theory Quick Reference

### Euler's Totient Function
```python
# Count numbers in [1, n] coprime to n
def euler_totient(n: int) -> int:
    result = n
    i = 2
    while i * i <= n:
        if n % i == 0:
            while n % i == 0:
                n //= i
            result -= result // i
        i += 1
    if n > 1:
        result -= result // n
    return result
```

### Sieve for Smallest Prime Factor
```python
def spf(n: int) -> list[int]:
    sp = list(range(n + 1))  # sp[i] = i initially
    i = 2
    while i * i <= n:
        if sp[i] == i:  # i is prime
            for j in range(i * i, n + 1, i):
                if sp[j] == j:
                    sp[j] = i
        i += 1
    return sp

# Fast factorization using SPF
def factorize(n: int, sp: list[int]) -> list[tuple[int, int]]:
    factors = []
    while n > 1:
        p, cnt = sp[n], 0
        while n % p == 0:
            n //= p
            cnt += 1
        factors.append((p, cnt))
    return factors
```

### Chinese Remainder Theorem (two equations)
```python
# Solve: x ≡ r1 (mod m1), x ≡ r2 (mod m2)
# Returns (x, lcm(m1, m2)) or (-1, -1) if no solution
def crt(r1: int, m1: int, r2: int, m2: int) -> tuple[int, int]:
    g, x, y = extGcd(m1, m2)
    if (r2 - r1) % g != 0:
        return (-1, -1)

    lcm = m1 // g * m2
    diff = (r2 - r1) // g
    mod = m2 // g
    x = (x * diff % mod + mod) % mod  # Python ints: no __int128 needed
    result = (r1 + m1 * x) % lcm
    return (result, lcm)
```

---

## 9. Interview Quick-Draw Templates

### Template: "Return answer mod 10^9+7"
```python
MOD = 10**9 + 7
# Python ints never overflow (use C++/Java long for intermediates elsewhere)
# Apply % MOD after every multiplication (keeps numbers small and fast)
# For subtraction: (a - b + MOD) % MOD  (Python's % is already non-negative)
# For division: multiply by modular inverse
```

### Template: "Without using +, -, *, /"
```python
# Addition: XOR + carry propagation
# Subtraction: add the negative (flip bits + 1 for two's complement)
# Multiplication: repeated addition with shifts
# Division: repeated subtraction with shifts
```

### Template: "Handle overflow"
```python
# Check BEFORE the operation, not after
# Python ints are unbounded; in C++/Java use long long / __int128 for intermediates
# For reverse/digit problems: check against INT_MAX/10 before *10
```

### Template: "Count something in range [1, n]"
```python
# Per-digit-position analysis
# For each position i:
#   higher = n // (10^(i+1))
#   current = (n // 10^i) % 10
#   lower = n % 10^i
#   Apply formula based on current digit value
```

---

## 10. Gotchas and Edge Cases

| Situation | Gotcha | Fix |
|-----------|--------|-----|
| Left shift | `1 << 31` is UB for int | Use `1LL << 31` or `1u << 31` |
| Right shift negative | Implementation-defined (arithmetic vs logical) | Cast to unsigned for logical shift |
| INT_MIN negation | `-INT_MIN` overflows int in C++/Java | Cast to long first (not needed in Python) |
| Mod of negative | `(-7) % 3 = -1` in C++/Java (Python gives 2) | Add mod: `(a % m + m) % m` |
| Division by zero | Runtime crash | Check divisor before dividing |
| Power of 0 | `0^0 = 1` by convention | Handle base=0, exp=0 explicitly |
| GCD with zero | `gcd(0, n) = n` | Most implementations handle this |
| Floating point comparison | `0.1 + 0.2 != 0.3` | Use integer math or epsilon |
| Large n in sieve | n = 10^9 needs 1GB bool array | Use segmented sieve |
| XOR swap same variable | `a ^= a` gives 0, not a | Check `&a != &b` first |
