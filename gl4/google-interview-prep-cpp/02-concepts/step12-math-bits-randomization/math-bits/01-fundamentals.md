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
```cpp
bool isSet(int n, int i) {
    return (n >> i) & 1;
    // OR: return n & (1 << i);
}
```

### Set bit at position i
```cpp
int setBit(int n, int i) {
    return n | (1 << i);
}
```

### Clear bit at position i
```cpp
int clearBit(int n, int i) {
    return n & ~(1 << i);
}
```

### Toggle bit at position i
```cpp
int toggleBit(int n, int i) {
    return n ^ (1 << i);
}
```

### Clear lowest set bit
```cpp
int clearLowest(int n) {
    return n & (n - 1);
}
```

### Isolate lowest set bit
```cpp
int isolateLowest(int n) {
    return n & (-n);
}
```

### Check if power of 2
```cpp
bool isPowerOf2(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}
```

### Count set bits (Brian Kernighan's Algorithm)
```cpp
int countBits(int n) {
    int count = 0;
    while (n) {
        n &= (n - 1);  // Clear lowest set bit
        count++;
    }
    return count;
}
```

### Count set bits (builtin)
```cpp
int count = __builtin_popcount(n);      // for int
int count = __builtin_popcountll(n);    // for long long
```

### Get/create mask of lowest k bits
```cpp
int mask = (1 << k) - 1;  // k ones: 0...0111...1
```

### Swap two numbers without temp
```cpp
void swap(int &a, int &b) {
    a ^= b;
    b ^= a;
    a ^= b;
}
```

### Check if two numbers have opposite signs
```cpp
bool oppositeSign(int a, int b) {
    return (a ^ b) < 0;
}
```

### Absolute value without branching
```cpp
int absVal(int n) {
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
```cpp
int xorRange(int n) {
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
```cpp
const int MOD = 1e9 + 7;

long long power(long long base, long long exp, long long mod = MOD) {
    long long result = 1;
    base %= mod;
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

**Time**: O(log exp)

### Modular Multiplicative Inverse

For prime modulus p (using Fermat's little theorem):
```
a^(-1) mod p = a^(p-2) mod p
```

```cpp
long long modInverse(long long a, long long mod = MOD) {
    return power(a, mod - 2, mod);
}
```

For general modulus (using Extended Euclidean):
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

long long modInverseGeneral(long long a, long long m) {
    long long x, y;
    long long g = extGcd(a, m, x, y);
    if (g != 1) return -1;  // Inverse doesn't exist
    return (x % m + m) % m;
}
```

### Modular Combination (nCr mod p)

```cpp
const int MAXN = 2e5 + 5;
long long fact[MAXN], inv_fact[MAXN];

void precompute() {
    fact[0] = 1;
    for (int i = 1; i < MAXN; i++)
        fact[i] = fact[i-1] * i % MOD;
    inv_fact[MAXN-1] = power(fact[MAXN-1], MOD - 2);
    for (int i = MAXN-2; i >= 0; i--)
        inv_fact[i] = inv_fact[i+1] * (i+1) % MOD;
}

long long nCr(int n, int r) {
    if (r < 0 || r > n) return 0;
    return fact[n] % MOD * inv_fact[r] % MOD * inv_fact[n-r] % MOD;
}
```

## 5. GCD and LCM

### Euclidean Algorithm
```cpp
int gcd(int a, int b) {
    while (b) {
        a %= b;
        swap(a, b);
    }
    return a;
}
// Or simply: __gcd(a, b) or std::gcd(a, b) in C++17

long long lcm(long long a, long long b) {
    return a / gcd(a, b) * b;  // Divide first to avoid overflow
}
```

### Extended Euclidean Algorithm
Finds x, y such that ax + by = gcd(a, b):
```cpp
int extGcd(int a, int b, int &x, int &y) {
    if (b == 0) {
        x = 1; y = 0;
        return a;
    }
    int x1, y1;
    int g = extGcd(b, a % b, x1, y1);
    x = y1;
    y = x1 - (a / b) * y1;
    return g;
}
```

## 6. Prime Numbers

### Trial Division
```cpp
bool isPrime(int n) {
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
```cpp
vector<bool> sieve(int n) {
    vector<bool> is_prime(n + 1, true);
    is_prime[0] = is_prime[1] = false;
    for (int i = 2; i * i <= n; i++) {
        if (is_prime[i]) {
            for (int j = i * i; j <= n; j += i) {
                is_prime[j] = false;
            }
        }
    }
    return is_prime;
}
```

**Time**: O(n log log n), **Space**: O(n)

### Prime Factorization
```cpp
vector<pair<int,int>> factorize(int n) {
    vector<pair<int,int>> factors;
    for (int i = 2; (long long)i * i <= n; i++) {
        if (n % i == 0) {
            int cnt = 0;
            while (n % i == 0) {
                n /= i;
                cnt++;
            }
            factors.push_back({i, cnt});
        }
    }
    if (n > 1) factors.push_back({n, 1});
    return factors;
}
```

### Count Divisors from Prime Factorization
If n = p1^a1 * p2^a2 * ... * pk^ak, then:
- Number of divisors = (a1+1) * (a2+1) * ... * (ak+1)
- Sum of divisors = product of (p_i^(a_i+1) - 1) / (p_i - 1)

## 7. Overflow Handling

### Safe multiplication for mod
```cpp
// When a * b might overflow long long
long long safeMul(long long a, long long b, long long mod) {
    return (__int128)a * b % mod;
}
```

### Check overflow before it happens
```cpp
// Check if a + b overflows int
bool addOverflow(int a, int b) {
    if (b > 0 && a > INT_MAX - b) return true;
    if (b < 0 && a < INT_MIN - b) return true;
    return false;
}
```

### Reverse integer safely
```cpp
int reverseInt(int x) {
    int rev = 0;
    while (x != 0) {
        int digit = x % 10;
        // Check overflow BEFORE it happens
        if (rev > INT_MAX / 10 || (rev == INT_MAX / 10 && digit > 7)) return 0;
        if (rev < INT_MIN / 10 || (rev == INT_MIN / 10 && digit < -8)) return 0;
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
