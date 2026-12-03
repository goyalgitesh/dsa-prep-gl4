# Common Tricks and Templates

## 1. Fast Exponentiation Template

### Basic Modular Exponentiation
```cpp
const int MOD = 1e9 + 7;

long long power(long long base, long long exp, long long mod = MOD) {
    long long result = 1;
    base %= mod;
    if (base < 0) base += mod;  // Handle negative base
    while (exp > 0) {
        if (exp & 1) {
            result = result * base % mod;
        }
        base = base * base % mod;
        exp >>= 1;
    }
    return result;
}
```

### Matrix Exponentiation (for recurrences like Fibonacci)
```cpp
typedef vector<vector<long long>> Matrix;

Matrix multiply(const Matrix& A, const Matrix& B, long long mod) {
    int n = A.size();
    Matrix C(n, vector<long long>(n, 0));
    for (int i = 0; i < n; i++)
        for (int k = 0; k < n; k++)
            if (A[i][k])
                for (int j = 0; j < n; j++)
                    C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % mod;
    return C;
}

Matrix matPow(Matrix M, long long exp, long long mod) {
    int n = M.size();
    Matrix result(n, vector<long long>(n, 0));
    for (int i = 0; i < n; i++) result[i][i] = 1;  // Identity
    
    while (exp > 0) {
        if (exp & 1) result = multiply(result, M, mod);
        M = multiply(M, M, mod);
        exp >>= 1;
    }
    return result;
}

// Fibonacci in O(log n):
long long fib(long long n) {
    if (n <= 1) return n;
    Matrix M = {{1, 1}, {1, 0}};
    Matrix result = matPow(M, n - 1, MOD);
    return result[0][0];
}
```

---

## 2. Brian Kernighan's Bit Counting

### Count Set Bits
```cpp
int countSetBits(int n) {
    int count = 0;
    while (n) {
        n &= (n - 1);  // Remove lowest set bit
        count++;
    }
    return count;
}
```

### Iterate Over Set Bits
```cpp
// Process each set bit position
void processSetBits(int n) {
    while (n) {
        int lowestBit = n & (-n);          // Isolate lowest set bit
        int position = __builtin_ctz(n);   // Position of lowest set bit
        // ... do something with position ...
        n &= (n - 1);                     // Remove it
    }
}
```

### Count Set Bits in Range [0, n]
```cpp
// Total set bits across all numbers from 0 to n
long long countBitsInRange(long long n) {
    if (n < 0) return 0;
    long long count = 0;
    for (long long bit = 1; bit <= n; bit <<= 1) {
        long long fullCycles = (n + 1) / (bit << 1);
        count += fullCycles * bit;
        long long remainder = (n + 1) % (bit << 1);
        count += max(0LL, remainder - bit);
    }
    return count;
}
```

---

## 3. XOR Properties and Tricks

### Core Properties
```cpp
// Identity:      a ^ 0 = a
// Self-inverse:  a ^ a = 0
// Commutative:   a ^ b = b ^ a
// Associative:   (a ^ b) ^ c = a ^ (b ^ c)
```

### Find Single Unique (all others appear twice)
```cpp
int findUnique(vector<int>& nums) {
    int result = 0;
    for (int n : nums) result ^= n;
    return result;
}
```

### Find Two Uniques (all others appear twice)
```cpp
pair<int,int> findTwoUniques(vector<int>& nums) {
    int xorAll = 0;
    for (int n : nums) xorAll ^= n;
    
    // Find any set bit (difference between the two uniques)
    int diffBit = xorAll & (-xorAll);  // Lowest set bit
    
    int group1 = 0, group2 = 0;
    for (int n : nums) {
        if (n & diffBit) group1 ^= n;
        else group2 ^= n;
    }
    return {group1, group2};
}
```

### XOR of Range [0, n]
```cpp
int xorRange(int n) {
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
int xorRangeAB(int a, int b) {
    return xorRange(b) ^ xorRange(a - 1);
}
```

### Swap Without Temp
```cpp
void xorSwap(int &a, int &b) {
    if (&a == &b) return;  // Important: fails if same address
    a ^= b;
    b ^= a;
    a ^= b;
}
```

---

## 4. Handling Overflow

### Safe Multiplication
```cpp
// When a * b might overflow long long, use __int128
long long safeMul(long long a, long long b, long long mod) {
    return ((__int128)a * b) % mod;
}
```

### Overflow-Safe Addition Check
```cpp
bool willAddOverflow(int a, int b) {
    if (b > 0 && a > INT_MAX - b) return true;
    if (b < 0 && a < INT_MIN - b) return true;
    return false;
}
```

### Overflow-Safe Multiplication Check
```cpp
bool willMulOverflow(int a, int b) {
    if (a == 0 || b == 0) return false;
    if (a > 0 && b > 0 && a > INT_MAX / b) return true;
    if (a < 0 && b < 0 && a < INT_MAX / b) return true;
    if (a > 0 && b < 0 && b < INT_MIN / a) return true;
    if (a < 0 && b > 0 && a < INT_MIN / b) return true;
    return false;
}
```

### Reverse Integer Without Overflow
```cpp
int reverseInt(int x) {
    int rev = 0;
    while (x != 0) {
        int digit = x % 10;
        if (rev > INT_MAX / 10 || (rev == INT_MAX / 10 && digit > 7)) return 0;
        if (rev < INT_MIN / 10 || (rev == INT_MIN / 10 && digit < -8)) return 0;
        rev = rev * 10 + digit;
        x /= 10;
    }
    return rev;
}
```

### Use Long Long Strategically
```cpp
// Pattern: cast BEFORE the operation, not after
long long area = (long long)width * height;  // Correct
// int area = width * height;  // WRONG: overflow happens before assignment
```

---

## 5. Modular Inverse

### Fermat's Little Theorem (mod must be prime)
```cpp
// a^(-1) mod p = a^(p-2) mod p
long long modInverse(long long a, long long mod = MOD) {
    return power(a, mod - 2, mod);
}
```

### Extended Euclidean (works for any coprime mod)
```cpp
long long extGcd(long long a, long long b, long long &x, long long &y) {
    if (b == 0) {
        x = 1; y = 0;
        return a;
    }
    long long x1, y1;
    long long g = extGcd(b, a % b, x1, y1);
    x = y1;
    y = x1 - (a / b) * y1;
    return g;
}

long long modInverseExt(long long a, long long m) {
    long long x, y;
    long long g = extGcd(a, m, x, y);
    if (g != 1) return -1;  // No inverse
    return (x % m + m) % m;
}
```

### Precomputed Inverse Factorials (for nCr queries)
```cpp
const int MAXN = 2e5 + 5;
long long fact[MAXN], inv_fact[MAXN];

void precompute() {
    fact[0] = 1;
    for (int i = 1; i < MAXN; i++)
        fact[i] = fact[i-1] * i % MOD;
    
    inv_fact[MAXN-1] = power(fact[MAXN-1], MOD - 2);
    for (int i = MAXN - 2; i >= 0; i--)
        inv_fact[i] = inv_fact[i+1] * (i+1) % MOD;
}

long long nCr(int n, int r) {
    if (r < 0 || r > n) return 0;
    return fact[n] % MOD * inv_fact[r] % MOD * inv_fact[n-r] % MOD;
}

long long nPr(int n, int r) {
    if (r < 0 || r > n) return 0;
    return fact[n] % MOD * inv_fact[n-r] % MOD;
}
```

---

## 6. GCD / LCM Tricks

### Basic
```cpp
int gcd(int a, int b) {
    while (b) { a %= b; swap(a, b); }
    return a;
}
long long lcm(long long a, long long b) {
    return a / gcd(a, b) * b;  // Divide first to prevent overflow
}
```

### GCD of Array
```cpp
int gcdArray(vector<int>& arr) {
    int result = arr[0];
    for (int i = 1; i < arr.size(); i++) {
        result = gcd(result, arr[i]);
        if (result == 1) return 1;  // Early termination
    }
    return result;
}
```

### Using GCD for Slope Representation (avoid floating point)
```cpp
// Represent slope as normalized (dx, dy) pair
pair<int,int> normalizeSlope(int dx, int dy) {
    if (dx == 0 && dy == 0) return {0, 0};  // Same point
    if (dx == 0) return {0, 1};              // Vertical
    if (dy == 0) return {1, 0};              // Horizontal
    
    int g = gcd(abs(dx), abs(dy));
    dx /= g; dy /= g;
    
    // Normalize sign: dx always positive
    if (dx < 0) { dx = -dx; dy = -dy; }
    return {dx, dy};
}
```

---

## 7. Useful Bit Manipulation Patterns

### Iterate Over All Subsets of a Bitmask
```cpp
// All subsets of mask (including empty set and mask itself)
for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // Process subset 'sub'
}
// Don't forget to process sub = 0 (empty set) if needed
```

### Generate All Subsets of Size k from n Elements
```cpp
// Gosper's hack: next permutation of bits
int bits = (1 << k) - 1;  // First subset: k lowest bits set
while (bits < (1 << n)) {
    // Process 'bits' as a subset of size k
    
    // Generate next subset of same size
    int c = bits & -bits;
    int r = bits + c;
    bits = (((r ^ bits) >> 2) / c) | r;
}
```

### Check if Exactly One Bit Set
```cpp
bool exactlyOneBit(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}
```

### Round Up to Next Power of 2
```cpp
uint32_t nextPowerOf2(uint32_t n) {
    n--;
    n |= n >> 1;
    n |= n >> 2;
    n |= n >> 4;
    n |= n >> 8;
    n |= n >> 16;
    return n + 1;
}
```

### Count Leading/Trailing Zeros
```cpp
int leadingZeros = __builtin_clz(n);    // 32-bit
int trailingZeros = __builtin_ctz(n);   // Position of lowest set bit
int leadingZeros64 = __builtin_clzll(n); // 64-bit
```

### Bit Length (position of highest set bit + 1)
```cpp
int bitLength(int n) {
    if (n == 0) return 0;
    return 32 - __builtin_clz(n);
}
```

---

## 8. Number Theory Quick Reference

### Euler's Totient Function
```cpp
// Count numbers in [1, n] coprime to n
int euler_totient(int n) {
    int result = n;
    for (int i = 2; (long long)i * i <= n; i++) {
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
```cpp
vector<int> spf(int n) {
    vector<int> sp(n + 1);
    iota(sp.begin(), sp.end(), 0);  // sp[i] = i initially
    for (int i = 2; (long long)i * i <= n; i++) {
        if (sp[i] == i) {  // i is prime
            for (int j = i * i; j <= n; j += i) {
                if (sp[j] == j) sp[j] = i;
            }
        }
    }
    return sp;
}

// Fast factorization using SPF
vector<pair<int,int>> factorize(int n, vector<int>& sp) {
    vector<pair<int,int>> factors;
    while (n > 1) {
        int p = sp[n], cnt = 0;
        while (n % p == 0) { n /= p; cnt++; }
        factors.push_back({p, cnt});
    }
    return factors;
}
```

### Chinese Remainder Theorem (two equations)
```cpp
// Solve: x ≡ r1 (mod m1), x ≡ r2 (mod m2)
// Returns {x, lcm(m1, m2)} or {-1, -1} if no solution
pair<long long, long long> crt(long long r1, long long m1, 
                                long long r2, long long m2) {
    long long x, y;
    long long g = extGcd(m1, m2, x, y);
    if ((r2 - r1) % g != 0) return {-1, -1};
    
    long long lcm = m1 / g * m2;
    long long diff = (r2 - r1) / g;
    long long mod = m2 / g;
    x = ((__int128)x * diff % mod + mod) % mod;
    long long result = (r1 + (__int128)m1 * x) % lcm;
    return {result, lcm};
}
```

---

## 9. Interview Quick-Draw Templates

### Template: "Return answer mod 10^9+7"
```cpp
const int MOD = 1e9 + 7;
// Use long long for all intermediate computations
// Apply % MOD after every multiplication
// For subtraction: (a - b + MOD) % MOD
// For division: multiply by modular inverse
```

### Template: "Without using +, -, *, /"
```cpp
// Addition: XOR + carry propagation
// Subtraction: add the negative (flip bits + 1 for two's complement)
// Multiplication: repeated addition with shifts
// Division: repeated subtraction with shifts
```

### Template: "Handle overflow"
```cpp
// Check BEFORE the operation, not after
// Use long long or __int128 for intermediate results
// For reverse/digit problems: check against INT_MAX/10 before *10
```

### Template: "Count something in range [1, n]"
```cpp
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
| INT_MIN negation | `-INT_MIN` overflows int | Cast to long long first |
| Mod of negative | `(-7) % 3 = -1` in C++ (not 2) | Add mod: `(a % m + m) % m` |
| Division by zero | Runtime crash | Check divisor before dividing |
| Power of 0 | `0^0 = 1` by convention | Handle base=0, exp=0 explicitly |
| GCD with zero | `gcd(0, n) = n` | Most implementations handle this |
| Floating point comparison | `0.1 + 0.2 != 0.3` | Use integer math or epsilon |
| Large n in sieve | n = 10^9 needs 1GB bool array | Use segmented sieve |
| XOR swap same variable | `a ^= a` gives 0, not a | Check `&a != &b` first |
