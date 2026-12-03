# Fundamentals - Bit Operations, Modular Arithmetic, Number Theory

## 1. Bitwise Operators

| Operator | Symbol | Description |
|----------|--------|-------------|
| AND | `&` | 1 only if both bits are 1 |
| OR | `\|` | 1 if at least one bit is 1 |
| XOR | `^` | 1 if bits differ |
| NOT | `~` | Flips all bits |
| Left Shift | `<<` | Multiply by 2^n |
| Right Shift | `>>` | Divide by 2^n (arithmetic for signed) |

### Truth Table

```
a  b  | a&b  a|b  a^b  ~a
0  0  |  0    0    0    1
0  1  |  0    1    1    1
1  0  |  0    1    1    0
1  1  |  1    1    0    0
```

## 2. Essential Bit Tricks

### Check if bit is set at position i
```python
def isSet(n: int, i: int) -> bool:
    return bool((n >> i) & 1)
    # OR: return bool(n & (1 << i))
```

### Set bit at position i
```python
def setBit(n: int, i: int) -> int:
    return n | (1 << i)
```

### Clear bit at position i
```python
def clearBit(n: int, i: int) -> int:
    return n & ~(1 << i)
```

### Toggle bit at position i
```python
def toggleBit(n: int, i: int) -> int:
    return n ^ (1 << i)
```

### Clear lowest set bit
```python
def clearLowest(n: int) -> int:
    return n & (n - 1)
```

### Isolate lowest set bit
```python
def isolateLowest(n: int) -> int:
    return n & (-n)
```

### Check if power of 2
```python
def isPowerOf2(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0
```

### Count set bits (Brian Kernighan's Algorithm)
```python
def countBits(n: int) -> int:
    count = 0
    while n:
        n &= (n - 1)  # Clear lowest set bit
        count += 1
    return count
```

### Count set bits (builtin)
```python
count = n.bit_count()        # Python 3.10+ (any size int)
count = bin(n).count('1')    # older Python / for non-negative n
```

### Get/create mask of lowest k bits
```python
mask = (1 << k) - 1  # k ones: 0...0111...1
```

### Swap two numbers without temp
```python
def swap(a: int, b: int) -> tuple[int, int]:
    a ^= b
    b ^= a
    a ^= b
    return a, b
# (In Python you would simply write: a, b = b, a)
```

### Check if two numbers have opposite signs
```python
def oppositeSign(a: int, b: int) -> bool:
    return (a ^ b) < 0
```

### Absolute value without branching
```python
def absVal(n: int) -> int:
    mask = n >> 31  # All 1s (-1) if negative, 0 if positive (for 32-bit-range n)
    return (n + mask) ^ mask
```

## 3. XOR Properties

```
a ^ 0 = a          (identity)
a ^ a = 0          (self-inverse)
a ^ b = b ^ a      (commutative)
(a ^ b) ^ c = a ^ (b ^ c)  (associative)
```

**Key insight**: XOR of all numbers in a range [0, n]:
```python
def xorRange(n: int) -> int:
    r = n % 4
    if r == 0:
        return n
    if r == 1:
        return 1
    if r == 2:
        return n + 1
    return 0  # r == 3
```

## 4. Modular Arithmetic

### Properties
```
(a + b) % m = ((a % m) + (b % m)) % m
(a - b) % m = ((a % m) - (b % m) + m) % m
(a * b) % m = ((a % m) * (b % m)) % m
(a / b) % m = ((a % m) * modInverse(b, m)) % m  // Division requires inverse!
```

**Warning**: Subtraction can go negative, always add m before taking mod.

### Fast Exponentiation (Binary Exponentiation)
```python
MOD = 10**9 + 7

def power(base: int, exp: int, mod: int = MOD) -> int:
    result = 1
    base %= mod
    while exp > 0:
        if exp & 1:
            result = result * base % mod
        base = base * base % mod
        exp >>= 1
    return result
    # (Python also has the builtin pow(base, exp, mod))
```

**Time**: O(log exp)

### Modular Multiplicative Inverse

For prime modulus p (using Fermat's little theorem):
```
a^(-1) mod p = a^(p-2) mod p
```

```python
def modInverse(a: int, mod: int = MOD) -> int:
    return power(a, mod - 2, mod)
    # (Python 3.8+: pow(a, -1, mod) for any coprime a, mod)
```

For general modulus (using Extended Euclidean):
```python
def extGcd(a: int, b: int) -> tuple[int, int, int]:
    """Returns (g, x, y) such that a*x + b*y = g."""
    if b == 0:
        return a, 1, 0
    g, x1, y1 = extGcd(b, a % b)
    x = y1
    y = x1 - (a // b) * y1
    return g, x, y

def modInverseGeneral(a: int, m: int) -> int:
    g, x, y = extGcd(a, m)
    if g != 1:
        return -1  # Inverse doesn't exist
    return (x % m + m) % m
```

### Modular Combination (nCr mod p)

```python
MAXN = 200005
fact = [0] * MAXN
inv_fact = [0] * MAXN

def precompute() -> None:
    fact[0] = 1
    for i in range(1, MAXN):
        fact[i] = fact[i-1] * i % MOD
    inv_fact[MAXN-1] = power(fact[MAXN-1], MOD - 2)
    for i in range(MAXN-2, -1, -1):
        inv_fact[i] = inv_fact[i+1] * (i+1) % MOD

def nCr(n: int, r: int) -> int:
    if r < 0 or r > n:
        return 0
    return fact[n] % MOD * inv_fact[r] % MOD * inv_fact[n-r] % MOD
```

## 5. GCD and LCM

### Euclidean Algorithm
```python
def gcd(a: int, b: int) -> int:
    while b:
        a, b = b, a % b
    return a
# Or simply: math.gcd(a, b) (and math.lcm(a, b) in Python 3.9+)

def lcm(a: int, b: int) -> int:
    return a // gcd(a, b) * b  # Divide first (habit from C++/Java; Python ints don't overflow)
```

### Extended Euclidean Algorithm
Finds x, y such that ax + by = gcd(a, b):
```python
def extGcd(a: int, b: int) -> tuple[int, int, int]:
    """Returns (g, x, y) such that a*x + b*y = g."""
    if b == 0:
        return a, 1, 0
    g, x1, y1 = extGcd(b, a % b)
    x = y1
    y = x1 - (a // b) * y1
    return g, x, y
```

## 6. Prime Numbers

### Trial Division
```python
def isPrime(n: int) -> bool:
    if n < 2:
        return False
    if n < 4:
        return True
    if n % 2 == 0 or n % 3 == 0:
        return False
    i = 5
    while i * i <= n:
        if n % i == 0 or n % (i + 2) == 0:
            return False
        i += 6
    return True
```

### Sieve of Eratosthenes
```python
def sieve(n: int) -> list[bool]:
    is_prime = [True] * (n + 1)
    is_prime[0] = is_prime[1] = False
    i = 2
    while i * i <= n:
        if is_prime[i]:
            for j in range(i * i, n + 1, i):
                is_prime[j] = False
        i += 1
    return is_prime
```

**Time**: O(n log log n), **Space**: O(n)

### Prime Factorization
```python
def factorize(n: int) -> list[tuple[int, int]]:
    factors = []
    i = 2
    while i * i <= n:  # Python ints don't overflow, no (long long) cast needed
        if n % i == 0:
            cnt = 0
            while n % i == 0:
                n //= i
                cnt += 1
            factors.append((i, cnt))
        i += 1
    if n > 1:
        factors.append((n, 1))
    return factors
```

### Count Divisors from Prime Factorization
If n = p1^a1 * p2^a2 * ... * pk^ak, then:
- Number of divisors = (a1+1) * (a2+1) * ... * (ak+1)
- Sum of divisors = product of (p_i^(a_i+1) - 1) / (p_i - 1)

## 7. Overflow Handling

### Safe multiplication for mod
```python
# In C++ a * b might overflow long long (needs __int128).
# Python ints are arbitrary precision, so a * b never overflows.
def safeMul(a: int, b: int, mod: int) -> int:
    return a * b % mod
```

### Check overflow before it happens
```python
# Check if a + b overflows a 32-bit int (Python ints never overflow; emulating 32-bit)
INT_MAX = 2**31 - 1
INT_MIN = -2**31

def addOverflow(a: int, b: int) -> bool:
    if b > 0 and a > INT_MAX - b:
        return True
    if b < 0 and a < INT_MIN - b:
        return True
    return False
```

### Reverse integer safely
```python
import math

INT_MAX = 2**31 - 1
INT_MIN = -2**31

def reverseInt(x: int) -> int:
    rev = 0
    while x != 0:
        digit = int(math.fmod(x, 10))  # C-style remainder (sign follows x)
        x = (x - digit) // 10          # C-style truncating division
        # Check overflow BEFORE it happens (LeetCode asks for 32-bit results)
        if rev > INT_MAX // 10 or (rev == INT_MAX // 10 and digit > 7):
            return 0
        if rev < -(-INT_MIN // 10) or (rev == -(-INT_MIN // 10) and digit < -8):
            return 0
        rev = rev * 10 + digit
    return rev
```

## 8. Summary of Time Complexities

| Operation | Time Complexity |
|-----------|----------------|
| Bit operations | O(1) |
| Count set bits (Kernighan) | O(number of set bits) |
| GCD (Euclidean) | O(log min(a,b)) |
| Fast exponentiation | O(log n) |
| Trial division | O(sqrt(n)) |
| Sieve of Eratosthenes | O(n log log n) |
| Prime factorization | O(sqrt(n)) |
| Modular inverse (Fermat) | O(log p) |
| nCr with precomputation | O(1) per query, O(n) precompute |
