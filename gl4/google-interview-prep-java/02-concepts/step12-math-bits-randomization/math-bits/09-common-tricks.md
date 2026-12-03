# Common Tricks and Templates

## 1. Fast Exponentiation Template

### Basic Modular Exponentiation
```java
static final int MOD = 1_000_000_007;

static long power(long base, long exp, long mod) {
    long result = 1;
    base %= mod;
    if (base < 0) base += mod;  // Handle negative base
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

### Matrix Exponentiation (for recurrences like Fibonacci)
```java
// Matrix = long[][]
static long[][] multiply(long[][] A, long[][] B, long mod) {
    int n = A.length;
    long[][] C = new long[n][n];
    for (int i = 0; i < n; i++)
        for (int k = 0; k < n; k++)
            if (A[i][k] != 0)
                for (int j = 0; j < n; j++)
                    C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % mod;
    return C;
}

static long[][] matPow(long[][] M, long exp, long mod) {
    int n = M.length;
    long[][] result = new long[n][n];
    for (int i = 0; i < n; i++) result[i][i] = 1;  // Identity

    while (exp > 0) {
        if ((exp & 1) == 1) result = multiply(result, M, mod);
        M = multiply(M, M, mod);
        exp >>= 1;
    }
    return result;
}

// Fibonacci in O(log n):
static long fib(long n) {
    if (n <= 1) return n;
    long[][] M = {{1, 1}, {1, 0}};
    long[][] result = matPow(M, n - 1, MOD);
    return result[0][0];
}
```

---

## 2. Brian Kernighan's Bit Counting

### Count Set Bits
```java
static int countSetBits(int n) {
    int count = 0;
    while (n != 0) {
        n &= (n - 1);  // Remove lowest set bit
        count++;
    }
    return count;
}
```

### Iterate Over Set Bits
```java
// Process each set bit position
static void processSetBits(int n) {
    while (n != 0) {
        int lowestBit = n & (-n);                        // Isolate lowest set bit
        int position = Integer.numberOfTrailingZeros(n); // Position of lowest set bit
        // ... do something with position ...
        n &= (n - 1);                                    // Remove it
    }
}
```

### Count Set Bits in Range [0, n]
```java
// Total set bits across all numbers from 0 to n
static long countBitsInRange(long n) {
    if (n < 0) return 0;
    long count = 0;
    for (long bit = 1; bit <= n; bit <<= 1) {
        long fullCycles = (n + 1) / (bit << 1);
        count += fullCycles * bit;
        long remainder = (n + 1) % (bit << 1);
        count += Math.max(0L, remainder - bit);
    }
    return count;
}
```

---

## 3. XOR Properties and Tricks

### Core Properties
```java
// Identity:      a ^ 0 = a
// Self-inverse:  a ^ a = 0
// Commutative:   a ^ b = b ^ a
// Associative:   (a ^ b) ^ c = a ^ (b ^ c)
```

### Find Single Unique (all others appear twice)
```java
static int findUnique(int[] nums) {
    int result = 0;
    for (int n : nums) result ^= n;
    return result;
}
```

### Find Two Uniques (all others appear twice)
```java
static int[] findTwoUniques(int[] nums) {
    int xorAll = 0;
    for (int n : nums) xorAll ^= n;

    // Find any set bit (difference between the two uniques)
    int diffBit = xorAll & (-xorAll);  // Lowest set bit

    int group1 = 0, group2 = 0;
    for (int n : nums) {
        if ((n & diffBit) != 0) group1 ^= n;
        else group2 ^= n;
    }
    return new int[]{group1, group2};
}
```

### XOR of Range [0, n]
```java
static int xorRange(int n) {
    // Pattern repeats every 4: n, 1, n+1, 0
    switch (n % 4) {
        case 0: return n;
        case 1: return 1;
        case 2: return n + 1;
        case 3: return 0;
    }
    return 0;
}

// XOR of range [a, b]
static int xorRangeAB(int a, int b) {
    return xorRange(b) ^ xorRange(a - 1);
}
```

### Swap Without Temp
```java
// Java passes primitives by value: swap two array slots instead
static void xorSwap(int[] arr, int i, int j) {
    if (i == j) return;  // Important: fails if same slot (value becomes 0)
    arr[i] ^= arr[j];
    arr[j] ^= arr[i];
    arr[i] ^= arr[j];
}
```

---

## 4. Handling Overflow

### Safe Multiplication
```java
// When a * b might overflow long, use BigInteger (Java has no __int128)
static long safeMul(long a, long b, long mod) {
    return BigInteger.valueOf(a).multiply(BigInteger.valueOf(b))
                     .mod(BigInteger.valueOf(mod)).longValue();
}
```

### Overflow-Safe Addition Check
```java
// (or Math.addExact(a, b), which throws ArithmeticException on overflow)
static boolean willAddOverflow(int a, int b) {
    if (b > 0 && a > Integer.MAX_VALUE - b) return true;
    if (b < 0 && a < Integer.MIN_VALUE - b) return true;
    return false;
}
```

### Overflow-Safe Multiplication Check
```java
// (or Math.multiplyExact(a, b), which throws ArithmeticException on overflow)
static boolean willMulOverflow(int a, int b) {
    if (a == 0 || b == 0) return false;
    if (a > 0 && b > 0 && a > Integer.MAX_VALUE / b) return true;
    if (a < 0 && b < 0 && a < Integer.MAX_VALUE / b) return true;
    if (a > 0 && b < 0 && b < Integer.MIN_VALUE / a) return true;
    if (a < 0 && b > 0 && a < Integer.MIN_VALUE / b) return true;
    return false;
}
```

### Reverse Integer Without Overflow
```java
static int reverseInt(int x) {
    int rev = 0;
    while (x != 0) {
        int digit = x % 10;
        if (rev > Integer.MAX_VALUE / 10 || (rev == Integer.MAX_VALUE / 10 && digit > 7)) return 0;
        if (rev < Integer.MIN_VALUE / 10 || (rev == Integer.MIN_VALUE / 10 && digit < -8)) return 0;
        rev = rev * 10 + digit;
        x /= 10;
    }
    return rev;
}
```

### Use Long Long Strategically
```java
// Pattern: cast BEFORE the operation, not after
long area = (long) width * height;  // Correct
// int area = width * height;  // WRONG: overflow happens before assignment
```

---

## 5. Modular Inverse

### Fermat's Little Theorem (mod must be prime)
```java
// a^(-1) mod p = a^(p-2) mod p
static long modInverse(long a, long mod) {
    return power(a, mod - 2, mod);
}

static long modInverse(long a) { // default mod = MOD
    return modInverse(a, MOD);
}
```

### Extended Euclidean (works for any coprime mod)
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

static long modInverseExt(long a, long m) {
    long[] xy = new long[2];
    long g = extGcd(a, m, xy);
    if (g != 1) return -1;  // No inverse
    return (xy[0] % m + m) % m;
}
```

### Precomputed Inverse Factorials (for nCr queries)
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

static long nPr(int n, int r) {
    if (r < 0 || r > n) return 0;
    return fact[n] % MOD * invFact[n - r] % MOD;
}
```

---

## 6. GCD / LCM Tricks

### Basic
```java
static int gcd(int a, int b) {
    while (b != 0) { a %= b; int t = a; a = b; b = t; }
    return a;
}
static long lcm(long a, long b) {
    return a / gcd((int) a, (int) b) * b;  // Divide first to prevent overflow
}
```

### GCD of Array
```java
static int gcdArray(int[] arr) {
    int result = arr[0];
    for (int i = 1; i < arr.length; i++) {
        result = gcd(result, arr[i]);
        if (result == 1) return 1;  // Early termination
    }
    return result;
}
```

### Using GCD for Slope Representation (avoid floating point)
```java
// Represent slope as normalized (dx, dy) pair
static int[] normalizeSlope(int dx, int dy) {
    if (dx == 0 && dy == 0) return new int[]{0, 0};  // Same point
    if (dx == 0) return new int[]{0, 1};              // Vertical
    if (dy == 0) return new int[]{1, 0};              // Horizontal

    int g = gcd(Math.abs(dx), Math.abs(dy));
    dx /= g; dy /= g;

    // Normalize sign: dx always positive
    if (dx < 0) { dx = -dx; dy = -dy; }
    return new int[]{dx, dy};
}
```

---

## 7. Useful Bit Manipulation Patterns

### Iterate Over All Subsets of a Bitmask
```java
// All subsets of mask (including empty set and mask itself)
for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // Process subset 'sub'
}
// Don't forget to process sub = 0 (empty set) if needed
```

### Generate All Subsets of Size k from n Elements
```java
// Gosper's hack: next permutation of bits
int bits = (1 << k) - 1;  // First subset: k lowest bits set
while (bits < (1 << n)) {
    // Process 'bits' as a subset of size k

    // Generate next subset of same size
    int c = bits & -bits;
    int r = bits + c;
    bits = (((r ^ bits) >>> 2) / c) | r;
}
```

### Check if Exactly One Bit Set
```java
static boolean exactlyOneBit(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}
```

### Round Up to Next Power of 2
```java
// Java int is signed: >>> keeps the bit-pattern semantics of uint32_t
static int nextPowerOf2(int n) {
    n--;
    n |= n >>> 1;
    n |= n >>> 2;
    n |= n >>> 4;
    n |= n >>> 8;
    n |= n >>> 16;
    return n + 1;
}
```

### Count Leading/Trailing Zeros
```java
int leadingZeros = Integer.numberOfLeadingZeros(n);     // 32-bit
int trailingZeros = Integer.numberOfTrailingZeros(n);   // Position of lowest set bit
int leadingZeros64 = Long.numberOfLeadingZeros(n);      // 64-bit
```

### Bit Length (position of highest set bit + 1)
```java
static int bitLength(int n) {
    if (n == 0) return 0;
    return 32 - Integer.numberOfLeadingZeros(n);
}
```

---

## 8. Number Theory Quick Reference

### Euler's Totient Function
```java
// Count numbers in [1, n] coprime to n
static int eulerTotient(int n) {
    int result = n;
    for (int i = 2; (long) i * i <= n; i++) {
        if (n % i == 0) {
            while (n % i == 0) n /= i;
            result -= result / i;
        }
    }
    if (n > 1) result -= result / n;
    return result;
}
```

### Sieve for Smallest Prime Factor
```java
static int[] spf(int n) {
    int[] sp = new int[n + 1];
    for (int i = 0; i <= n; i++) sp[i] = i;  // sp[i] = i initially
    for (int i = 2; (long) i * i <= n; i++) {
        if (sp[i] == i) {  // i is prime
            for (int j = i * i; j <= n; j += i) {
                if (sp[j] == j) sp[j] = i;
            }
        }
    }
    return sp;
}

// Fast factorization using SPF
static List<int[]> factorize(int n, int[] sp) { // each entry: {prime, exponent}
    List<int[]> factors = new ArrayList<>();
    while (n > 1) {
        int p = sp[n], cnt = 0;
        while (n % p == 0) { n /= p; cnt++; }
        factors.add(new int[]{p, cnt});
    }
    return factors;
}
```

### Chinese Remainder Theorem (two equations)
```java
// Solve: x ≡ r1 (mod m1), x ≡ r2 (mod m2)
// Returns {x, lcm(m1, m2)} or {-1, -1} if no solution
// (BigInteger replaces __int128 for the intermediate products)
static long[] crt(long r1, long m1, long r2, long m2) {
    long[] xy = new long[2];
    long g = extGcd(m1, m2, xy);
    if ((r2 - r1) % g != 0) return new long[]{-1, -1};

    long lcm = m1 / g * m2;
    long diff = (r2 - r1) / g;
    long mod = m2 / g;
    BigInteger bx = BigInteger.valueOf(xy[0]).multiply(BigInteger.valueOf(diff))
                              .mod(BigInteger.valueOf(mod)); // BigInteger.mod is already non-negative
    long x = bx.longValue();
    long result = BigInteger.valueOf(r1)
        .add(BigInteger.valueOf(m1).multiply(BigInteger.valueOf(x)))
        .mod(BigInteger.valueOf(lcm)).longValue();
    return new long[]{result, lcm};
}
```

---

## 9. Interview Quick-Draw Templates

### Template: "Return answer mod 10^9+7"
```java
static final int MOD = 1_000_000_007;
// Use long for all intermediate computations
// Apply % MOD after every multiplication
// For subtraction: (a - b + MOD) % MOD
// For division: multiply by modular inverse
```

### Template: "Without using +, -, *, /"
```java
// Addition: XOR + carry propagation
// Subtraction: add the negative (flip bits + 1 for two's complement)
// Multiplication: repeated addition with shifts
// Division: repeated subtraction with shifts
```

### Template: "Handle overflow"
```java
// Check BEFORE the operation, not after
// Use long or BigInteger for intermediate results (Math.addExact/multiplyExact also throw on overflow)
// For reverse/digit problems: check against Integer.MAX_VALUE/10 before *10
```

### Template: "Count something in range [1, n]"
```java
// Per-digit-position analysis
// For each position i:
//   higher = n / (10^(i+1))
//   current = (n / 10^i) % 10
//   lower = n % 10^i
//   Apply formula based on current digit value
```

---

## 10. Gotchas and Edge Cases

| Situation | Gotcha | Fix |
|-----------|--------|-----|
| Left shift | `1 << 31` is UB for int | Use `1LL << 31` or `1u << 31` |
| Right shift negative | Implementation-defined (arithmetic vs logical) | Cast to unsigned for logical shift |
| Integer.MIN_VALUE negation | `-Integer.MIN_VALUE` overflows int | Cast to long first |
| Mod of negative | `(-7) % 3 = -1` in Java (not 2) | Add mod: `(a % m + m) % m` (or `Math.floorMod`) |
| Division by zero | Runtime crash | Check divisor before dividing |
| Power of 0 | `0^0 = 1` by convention | Handle base=0, exp=0 explicitly |
| GCD with zero | `gcd(0, n) = n` | Most implementations handle this |
| Floating point comparison | `0.1 + 0.2 != 0.3` | Use integer math or epsilon |
| Large n in sieve | n = 10^9 needs 1GB bool array | Use segmented sieve |
| XOR swap same variable | `a ^= a` gives 0, not a | Check `&a != &b` first |
