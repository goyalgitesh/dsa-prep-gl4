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
```java
static boolean isSet(int n, int i) {
    return ((n >> i) & 1) == 1;
    // OR: return (n & (1 << i)) != 0;
}
```

### Set bit at position i
```java
static int setBit(int n, int i) {
    return n | (1 << i);
}
```

### Clear bit at position i
```java
static int clearBit(int n, int i) {
    return n & ~(1 << i);
}
```

### Toggle bit at position i
```java
static int toggleBit(int n, int i) {
    return n ^ (1 << i);
}
```

### Clear lowest set bit
```java
static int clearLowest(int n) {
    return n & (n - 1);
}
```

### Isolate lowest set bit
```java
static int isolateLowest(int n) {
    return n & (-n);
}
```

### Check if power of 2
```java
static boolean isPowerOf2(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}
```

### Count set bits (Brian Kernighan's Algorithm)
```java
static int countBits(int n) {
    int count = 0;
    while (n != 0) {
        n &= (n - 1);  // Clear lowest set bit
        count++;
    }
    return count;
}
```

### Count set bits (builtin)
```java
int count = Integer.bitCount(n);      // for int
int count = Long.bitCount(n);         // for long
```

### Get/create mask of lowest k bits
```java
int mask = (1 << k) - 1;  // k ones: 0...0111...1
```

### Swap two numbers without temp
```java
// Java has no pass-by-reference for primitives: swap two elements of an array instead
static void swap(int[] arr, int i, int j) {
    arr[i] ^= arr[j];
    arr[j] ^= arr[i];
    arr[i] ^= arr[j];  // (breaks if i == j: the element becomes 0)
}
```

### Check if two numbers have opposite signs
```java
static boolean oppositeSign(int a, int b) {
    return (a ^ b) < 0;
}
```

### Absolute value without branching
```java
static int absVal(int n) {
    int mask = n >> 31;  // All 1s if negative, all 0s if positive
    return (n + mask) ^ mask;
}
```

## 3. XOR Properties

```
a ^ 0 = a          (identity)
a ^ a = 0          (self-inverse)
a ^ b = b ^ a      (commutative)
(a ^ b) ^ c = a ^ (b ^ c)  (associative)
```

**Key insight**: XOR of all numbers in a range [0, n]:
```java
static int xorRange(int n) {
    switch (n % 4) {
        case 0: return n;
        case 1: return 1;
        case 2: return n + 1;
        case 3: return 0;
    }
    return 0;
}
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
```java
static final int MOD = 1_000_000_007;

static long power(long base, long exp, long mod) {
    long result = 1;
    base %= mod;
    while (exp > 0) {
        if ((exp & 1) == 1) {
            result = result * base % mod;
        }
        base = base * base % mod;
        exp >>= 1;
    }
    return result;
}

static long power(long base, long exp) { // default mod = MOD
    return power(base, exp, MOD);
}
```

**Time**: O(log exp)

### Modular Multiplicative Inverse

For prime modulus p (using Fermat's little theorem):
```
a^(-1) mod p = a^(p-2) mod p
```

```java
static long modInverse(long a, long mod) {
    return power(a, mod - 2, mod);
}

static long modInverse(long a) { // default mod = MOD
    return modInverse(a, MOD);
}
```

For general modulus (using Extended Euclidean):
```java
// Returns gcd; fills xy[0] = x, xy[1] = y (Java has no reference params)
static long extGcd(long a, long b, long[] xy) {
    if (b == 0) {
        xy[0] = 1; xy[1] = 0;
        return a;
    }
    long[] xy1 = new long[2];
    long g = extGcd(b, a % b, xy1);
    xy[0] = xy1[1];
    xy[1] = xy1[0] - (a / b) * xy1[1];
    return g;
}

static long modInverseGeneral(long a, long m) {
    long[] xy = new long[2];
    long g = extGcd(a, m, xy);
    if (g != 1) return -1;  // Inverse doesn't exist
    return (xy[0] % m + m) % m;
}
```

### Modular Combination (nCr mod p)

```java
static final int MAXN = 200_005;
static long[] fact = new long[MAXN], invFact = new long[MAXN];

static void precompute() {
    fact[0] = 1;
    for (int i = 1; i < MAXN; i++)
        fact[i] = fact[i - 1] * i % MOD;
    invFact[MAXN - 1] = power(fact[MAXN - 1], MOD - 2);
    for (int i = MAXN - 2; i >= 0; i--)
        invFact[i] = invFact[i + 1] * (i + 1) % MOD;
}

static long nCr(int n, int r) {
    if (r < 0 || r > n) return 0;
    return fact[n] % MOD * invFact[r] % MOD * invFact[n - r] % MOD;
}
```

## 5. GCD and LCM

### Euclidean Algorithm
```java
static int gcd(int a, int b) {
    while (b != 0) {
        a %= b;
        int t = a; a = b; b = t; // swap(a, b)
    }
    return a;
}
// Or simply: BigInteger.valueOf(a).gcd(BigInteger.valueOf(b)).intValue()

static long lcm(long a, long b) {
    return a / gcd((int) a, (int) b) * b;  // Divide first to avoid overflow
}
```

### Extended Euclidean Algorithm
Finds x, y such that ax + by = gcd(a, b):
```java
// Returns gcd; fills xy[0] = x, xy[1] = y
static int extGcd(int a, int b, int[] xy) {
    if (b == 0) {
        xy[0] = 1; xy[1] = 0;
        return a;
    }
    int[] xy1 = new int[2];
    int g = extGcd(b, a % b, xy1);
    xy[0] = xy1[1];
    xy[1] = xy1[0] - (a / b) * xy1[1];
    return g;
}
```

## 6. Prime Numbers

### Trial Division
```java
static boolean isPrime(int n) {
    if (n < 2) return false;
    if (n < 4) return true;
    if (n % 2 == 0 || n % 3 == 0) return false;
    for (int i = 5; i * i <= n; i += 6) {
        if (n % i == 0 || n % (i + 2) == 0)
            return false;
    }
    return true;
}
```

### Sieve of Eratosthenes
```java
static boolean[] sieve(int n) {
    boolean[] isPrime = new boolean[n + 1];
    Arrays.fill(isPrime, true);
    isPrime[0] = isPrime[1] = false;
    for (int i = 2; i * i <= n; i++) {
        if (isPrime[i]) {
            for (int j = i * i; j <= n; j += i) {
                isPrime[j] = false;
            }
        }
    }
    return isPrime;
}
```

**Time**: O(n log log n), **Space**: O(n)

### Prime Factorization
```java
static List<int[]> factorize(int n) { // each entry: {prime, exponent}
    List<int[]> factors = new ArrayList<>();
    for (int i = 2; (long) i * i <= n; i++) {
        if (n % i == 0) {
            int cnt = 0;
            while (n % i == 0) {
                n /= i;
                cnt++;
            }
            factors.add(new int[]{i, cnt});
        }
    }
    if (n > 1) factors.add(new int[]{n, 1});
    return factors;
}
```

### Count Divisors from Prime Factorization
If n = p1^a1 * p2^a2 * ... * pk^ak, then:
- Number of divisors = (a1+1) * (a2+1) * ... * (ak+1)
- Sum of divisors = product of (p_i^(a_i+1) - 1) / (p_i - 1)

## 7. Overflow Handling

### Safe multiplication for mod
```java
// When a * b might overflow long (Java has no __int128; use BigInteger)
static long safeMul(long a, long b, long mod) {
    return BigInteger.valueOf(a).multiply(BigInteger.valueOf(b))
                     .mod(BigInteger.valueOf(mod)).longValue();
}
```

### Check overflow before it happens
```java
// Check if a + b overflows int
// (or just use Math.addExact(a, b), which throws ArithmeticException on overflow)
static boolean addOverflow(int a, int b) {
    if (b > 0 && a > Integer.MAX_VALUE - b) return true;
    if (b < 0 && a < Integer.MIN_VALUE - b) return true;
    return false;
}
```

### Reverse integer safely
```java
static int reverseInt(int x) {
    int rev = 0;
    while (x != 0) {
        int digit = x % 10;
        // Check overflow BEFORE it happens
        if (rev > Integer.MAX_VALUE / 10 || (rev == Integer.MAX_VALUE / 10 && digit > 7)) return 0;
        if (rev < Integer.MIN_VALUE / 10 || (rev == Integer.MIN_VALUE / 10 && digit < -8)) return 0;
        rev = rev * 10 + digit;
        x /= 10;
    }
    return rev;
}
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
