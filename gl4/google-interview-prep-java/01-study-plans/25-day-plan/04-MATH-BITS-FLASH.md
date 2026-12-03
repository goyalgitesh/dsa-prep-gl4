# Math & Bits Flash Block

17 cards. Two 60-minute passes (D12 evening, D19 evening). Cover the **Java** block, state the
trick from the trigger alone, then check. These are "know it or don't" — no practice slot,
no partial credit.

`MOD = 1'000'000'007` throughout.

---

## LC 7 — Reverse Integer

**Trigger** Reverse the digits of a 32-bit int; return 0 on overflow.

**Trick**
- Peel with `x % 10`, `x /= 10`. In Java both keep the sign and truncate toward zero, so a
  negative `x` needs no special handling at all.
- Check overflow **before** the multiply, not after — after is already UB.
- Two guards: positive side against `Integer.MAX_VALUE/10` (last digit 7), negative side against
  `Integer.MIN_VALUE/10` (last digit −8).
- Never `Math.abs(x)` first: `Math.abs(Integer.MIN_VALUE)` is still `Integer.MIN_VALUE` (negative).

**Java**
```java
int reverse(int x) {
    int res = 0;
    while (x != 0) {
        int d = x % 10;                 // keeps sign
        x /= 10;
        if (res >  Integer.MAX_VALUE / 10 || (res ==  Integer.MAX_VALUE / 10 && d >  7)) return 0;
        if (res <  Integer.MIN_VALUE / 10 || (res ==  Integer.MIN_VALUE / 10 && d < -8)) return 0;
        res = res * 10 + d;
    }
    return res;
}
```

**The edge case that kills people** `x = Integer.MIN_VALUE` — any solution that starts with `Math.abs(x)` or
accumulates into an `int` without a pre-multiply guard silently overflows (Java wraps, no exception).

---

## LC 8 — String to Integer (atoi)

**Trigger** Parse a leading integer out of a messy string; clamp instead of overflowing.

**Trick**
- Fixed order, no deviation: skip leading spaces → **at most one** optional sign → digits →
  stop at the first non-digit.
- Clamp to `Integer.MAX_VALUE` / `Integer.MIN_VALUE` at the moment of the overflow check; don't parse into a
  `long` and clamp at the end if the string can be 200 digits.
- No sign after a digit, no second sign, no spaces inside — all mean "stop here".
- Empty result (no digits at all) → 0.

**Java**
```java
int myAtoi(String s) {
    final int n = s.length();
    int i = 0;
    while (i < n && s.charAt(i) == ' ') ++i;
    int sign = 1;
    if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) sign = (s.charAt(i++) == '-') ? -1 : 1;
    int res = 0;
    while (i < n && s.charAt(i) >= '0' && s.charAt(i) <= '9') {
        final int d = s.charAt(i++) - '0';
        if (res > Integer.MAX_VALUE / 10 || (res == Integer.MAX_VALUE / 10 && d > 7))
            return sign == 1 ? Integer.MAX_VALUE : Integer.MIN_VALUE;
        res = res * 10 + d;
    }
    return sign * res;
}
```

**The edge case that kills people** `"   +-12"` and `"words 987"` must both return 0 — the sign
is consumed *once* and only immediately after the whitespace.

---

## LC 29 — Divide Two Integers

**Trigger** Integer division without `/`, `*`, or `%`.

**Trick**
- Work in `long` on absolute values; `Integer.MIN_VALUE` cannot be negated as an `int`.
- The one overflow case is specified: `Integer.MIN_VALUE / -1` → return `Integer.MAX_VALUE`.
- Greedy from the top bit: for `shift` 31 → 0, if `(a >> shift) >= b`, add `1 << shift` to the
  quotient and subtract `b << shift`. O(32).
- Sign = XOR of the two input signs, applied at the very end.

**Java**
```java
int divide(int dividend, int divisor) {
    if (dividend == Integer.MIN_VALUE && divisor == -1) return Integer.MAX_VALUE;
    final boolean neg = (dividend < 0) ^ (divisor < 0);
    long a = Math.abs((long) dividend);
    long b = Math.abs((long) divisor);
    long q = 0;
    for (int shift = 31; shift >= 0; --shift) {
        if ((a >> shift) >= b) { q += 1L << shift; a -= b << shift; }
    }
    return (int) (neg ? -q : q);
}
```

**The edge case that kills people** `divide(Integer.MIN_VALUE, -1)` — and the near-miss where the loop
subtracts inside `int`, so `b << shift` overflows for large divisors.

---

## LC 50 — Pow(x, n)

**Trigger** `x^n` for a double base and a possibly negative 32-bit exponent.

**Trick**
- Copy `n` into a `long` **first**: `-Integer.MIN_VALUE` overflows an `int`.
- Negative exponent → `x = 1/x`, then negate the exponent.
- Iterative binary exponentiation: square the base each round, multiply into the result when
  the low bit is set. O(log n), no recursion depth risk.
- Same skeleton is your `powmod` for LC 1922 — memorize one shape, swap the multiply.

**Java**
```java
double myPow(double x, int n) {
    long e = n;                         // widen BEFORE negating
    if (e < 0) { x = 1.0 / x; e = -e; }
    double res = 1.0;
    while (e > 0) {
        if ((e & 1) == 1) res *= x;
        x *= x;
        e >>= 1;
    }
    return res;
}
```

**The edge case that kills people** `n = Integer.MIN_VALUE` — `n = -n` inside an `int` silently wraps back to
returns garbage.

---

## LC 137 — Single Number II

**Trigger** Every element appears exactly three times except one; O(1) space.

**Trick**
- Plain XOR fails: it cancels pairs, not triples.
- Portable version: for each of the 32 bit positions, sum that bit across all numbers and take
  `% 3`. Works for any k, and handles negatives if you build the result in `unsigned`.
- Slick version: two accumulators tracking "seen once" and "seen twice"; the update order
  matters (`ones` first, then `twos` using the *new* `ones`).
- Generalization to "every element k times": bit sums `% k`.

**Java**
```java
int singleNumber(int[] nums) {                 // ones/twos state machine
    int ones = 0, twos = 0;
    for (int x : nums) {
        ones = (ones ^ x) & ~twos;
        twos = (twos ^ x) & ~ones;             // uses the UPDATED ones
    }
    return ones;
}
// bit-count variant: for b in 0..31 -> cnt = sum((x>>b)&1); if (cnt%3 != 0) res |= 1 << b;
```

**The edge case that kills people** Negative inputs in the bit-counting variant — accumulate into
`unsigned` and cast at the end, or bit 31 sign-extends and you get the wrong number.

---

## LC 260 — Single Number III

**Trigger** Exactly two elements appear once, everything else twice; O(1) space.

**Trick**
- XOR everything → `x = a ^ b`, which is non-zero, so some bit differs between `a` and `b`.
- Isolate the lowest set bit and use it to split the array into two groups; each group now
  contains exactly one singleton, so XOR each group.
- `x & -x` isolates the low bit; Java `int` negation wraps with no UB — if `x == Integer.MIN_VALUE`, `-x` on a signed
  int is UB.

**Java**
```java
int[] singleNumber(int[] nums) {
    int x = 0;
    for (int v : nums) x ^= v;
    final int lowBit = x & (~x + 1);           // == x & -x; Java int arithmetic wraps, no UB
    int a = 0, b = 0;
    for (int v : nums) {
        if ((v & lowBit) != 0) a ^= v;
        else                   b ^= v;
    }
    return new int[]{a, b};
}
```

**The edge case that kills people** `x & -x` on a signed `int` when the differing bit is bit 31
(e.g. `Integer.MIN_VALUE` is one of the singletons) — signed negation overflow.

---

## LC 172 — Factorial Trailing Zeroes

**Trigger** Count trailing zeros of `n!` without computing it.

**Trick**
- A trailing zero needs a 2×5 pair; 2s are always in surplus, so count the 5s.
- Number of 5s in `n!` = `n/5 + n/25 + n/125 + …` (Legendre's formula) — multiples of 25
  contribute a second 5, and so on.
- Loop `p = 5; p <= n; p *= 5` with `p` as `long`, or divide `n` by 5 repeatedly.
- O(log₅ n).

**Java**
```java
int trailingZeroes(int n) {
    int count = 0;
    for (long p = 5; p <= n; p *= 5) count += (int) (n / p);
    return count;
}
```

**The edge case that kills people** `p *= 5` inside an `int` overflows at `p = 5^13 > 2^31`, so
the loop condition wraps negative and never terminates — `p` must be `long`.

---

## LC 204 — Count Primes

**Trigger** Count primes strictly less than `n`.

**Trick**
- Sieve of Eratosthenes over `[2, n)`. `boolean[]` (or `BitSet`) for the bitset density.
- Outer loop only needs `i * i < n`, but if you loop `i` to `n` and `continue` on composites
  it's the same complexity and one fewer bound to get wrong.
- Inner loop starts at `i * i` (smaller multiples were struck by smaller primes) and steps by `i`.
- `i * i` must be `long` — at `i ≈ 46341` it overflows an `int`.
- O(n log log n).

**Java**
```java
int countPrimes(int n) {
    if (n < 3) return 0;                       // 0, 1, 2 -> no primes below n
    boolean[] composite = new boolean[n];
    int count = 0;
    for (int i = 2; i < n; ++i) {
        if (composite[i]) continue;
        ++count;
        for (long j = 1L * i * i; j < n; j += i) composite[(int) j] = true;
    }
    return count;
}
```

**The edge case that kills people** `n = 0`, `1`, or `2` all return 0 — and `int j = i * i`
overflows before the sieve ever finishes for large `n`.

---

## LC 233 — Number of Digit One

**Trigger** Count occurrences of the digit 1 across all numbers in `[1, n]`.

**Trick**
- Count per digit position `p = 1, 10, 100, …`. Split `n` into `high = n/(10p)`,
  `cur = (n/p)%10`, `low = n%p`.
- `cur > 1` → the position is a full cycle: `(high + 1) * p`.
- `cur == 1` → partial: `high * p + low + 1`.
- `cur == 0` → `high * p`.
- O(log n). This is the digit-DP intuition in closed form; be ready to derive it out loud.

**Java**
```java
int countDigitOne(int n) {
    long count = 0;
    for (long p = 1; p <= n; p *= 10) {
        final long high = n / (p * 10), cur = (n / p) % 10, low = n % p;
        if (cur == 0)      count += high * p;
        else if (cur == 1) count += high * p + low + 1;
        else               count += (high + 1) * p;
    }
    return (int) count;
}
```

**The edge case that kills people** `n = 0` (loop must not execute → 0) and `p * 10` overflowing
at `p = 1e9` — both fixed by making `p` a `long`.

---

## LC 319 — Bulb Switcher

**Trigger** `n` bulbs, round `i` toggles every `i`-th bulb; how many are on at the end?

**Trick**
- Bulb `k` is toggled once per divisor of `k`. It ends **on** iff it has an odd number of
  divisors, which happens iff `k` is a perfect square.
- Answer = number of perfect squares ≤ `n` = `floor(sqrt(n))`.
- Never trust `sqrt` on a large int: compute then correct with an integer comparison.
- O(1) — say the divisor-parity argument, not just the formula.

**Java**
```java
int bulbSwitch(int n) {
    int r = (int) Math.sqrt((double) n);
    while (1L * (r + 1) * (r + 1) <= n) ++r;       // correct upward
    while (1L * r * r > n)              --r;       // correct downward
    return r;
}
```

**The edge case that kills people** `sqrt(2147395600)` returning `46339.999…` and truncating to
one below the true root — always fix up with integer multiplication in `long`.

---

## LC 371 — Sum of Two Integers

**Trigger** Add two ints without `+` or `-`.

**Trick**
- `a ^ b` is the sum without carries; `(a & b) << 1` is the carry. Iterate until the carry is 0.
- Must be done in `unsigned`: left-shifting a negative signed value and signed overflow are
  both UB, and the whole point of the trick is wraparound arithmetic.
- Terminates in ≤ 32 iterations because the carry moves strictly left each round.
- Subtraction with the same trick: `a - b = a + (~b + 1)`.

**Java**
```java
int getSum(int a, int b) {
    // Java int is 32-bit two's complement and << wraps silently, so no unsigned cast is needed
    int x = a, y = b;
    while (y != 0) {
        final int carry = x & y;
        x ^= y;
        y = carry << 1;
    }
    return x;
}
```

**The edge case that kills people** Mixed signs (`-1 + 1`) written with signed ints — it is UB
and compilers do miscompile it at `-O2`.

---

## LC 400 — Nth Digit

**Trigger** Find the `n`-th digit of the infinite string `123456789101112…`.

**Trick**
- Digits come in blocks: 9 numbers of length 1, 90 of length 2, 900 of length 3 — block size
  is `9 * 10^(len-1) * len` digits.
- Subtract whole blocks until `n` fits in the current `len`.
- Then `num = start + (n - 1) / len` and the digit index inside it is `(n - 1) % len`.
- Two independent off-by-ones live here: the `n - 1` in both the division and the modulus.

**Java**
```java
int findNthDigit(int n) {
    long len = 1, count = 9, start = 1;
    while (n > len * count) {
        n -= (int) (len * count);
        ++len;
        count *= 10;
        start *= 10;
    }
    final long num = start + (n - 1) / len;
    final String s = Long.toString(num);
    return s.charAt((int) ((n - 1) % len)) - '0';
}
```

**The edge case that kills people** `len * count` in an `int` overflows once `len` hits 10
(`9 * 10^9`), so the loop exits early and returns a digit from the wrong number.

---

## LC 1922 — Count Good Numbers

**Trigger** Length-`n` digit strings where even indices hold an even digit and odd indices hold
a prime digit; count mod 1e9+7.

**Trick**
- Even positions: `{0,2,4,6,8}` → 5 choices. Odd positions: `{2,3,5,7}` → 4 choices.
- Positions are independent → `5^ceil(n/2) * 4^floor(n/2)` = `5^((n+1)/2) * 4^(n/2)`.
- `n` is up to 1e15, so the exponent is `long` and you need modular fast pow.
- Multiply the two powers with a `% MOD` between them; `(1e9)^2` needs `long`.

**Java**
```java
static final long MOD = 1_000_000_007L;

long powMod(long base, long exp) {
    long res = 1;
    base %= MOD;
    while (exp > 0) {
        if ((exp & 1) == 1) res = res * base % MOD;
        base = base * base % MOD;
        exp >>= 1;
    }
    return res;
}

int countGoodNumbers(long n) {
    return (int) (powMod(5, (n + 1) / 2) * powMod(4, n / 2) % MOD);
}
```

**The edge case that kills people** Odd `n` — the even-index count is `ceil(n/2)`, not `n/2`;
and an `int` exponent silently truncates `n = 1e15`.

---

## LC 2396 — Strictly Palindromic Number

**Trigger** Is `n` a palindrome in every base from 2 to `n - 2`?

**Trick**
- Always `false`. Constraints give `n >= 4`.
- Proof in one line: in base `n - 2`, `n = 1 * (n - 2) + 2`, so the representation is the two
  digits `"12"` — never a palindrome. (`n = 4` → base 2 → `"100"`, also not.)
- The interview value here is recognizing that it's a proof question, not a coding question.
  Say the base `n - 2` argument; do not write the loop.

**Java**
```java
boolean isStrictlyPalindromic(int n) { return false; }
```

**The edge case that kills people** Writing the brute-force base converter and "discovering"
`false` empirically — the interviewer is checking whether you can prove it, and a loop over
bases reads as not having understood the question.

---

## LC 1404 — Steps to Reduce a Binary Number to One

**Trigger** Binary string; per step, `/2` if even, `+1` if odd; count steps to reach 1.

**Trick**
- Scan right to left with a carry, never materializing the number (the string is up to 500 bits).
- Effective bit is `s[i] + carry` ∈ {0,1,2}. If it's **1** (odd): 2 steps (`+1` then `/2`) and
  the carry propagates. If it's **0 or 2** (even): 1 step (`/2`) and `carry = bit / 2`.
- Stop before index 0; if a carry survives, the leading `1` became `10`, costing one final step.
- O(len), no big integers.

**Java**
```java
int numSteps(String s) {
    int steps = 0, carry = 0;
    for (int i = s.length() - 1; i > 0; --i) {
        final int bit = (s.charAt(i) - '0') + carry;
        if (bit == 1) { steps += 2; carry = 1; }    // odd: +1, then /2
        else          { steps += 1; carry = bit / 2; }
    }
    return steps + (carry != 0 ? 1 : 0);
}
```

**The edge case that kills people** `s = "1"` → 0 steps (the loop must not run), and forgetting
the trailing `+1` when a carry reaches the most significant bit.

---

## LC 166 — Fraction to Recurring Decimal

**Trigger** Print `numerator / denominator` as a string, parenthesizing the repeating part.

**Trick**
- Sign from `(n < 0) ^ (d < 0)`, then work with `long` absolute values — `Integer.MIN_VALUE` again.
- Integer part is `n / d`; if the remainder is 0, you're done.
- Long division: `rem *= 10`, emit `rem / d`, then `rem %= d`. Record `remainder → output
  position` in a hash map; the first repeated remainder is where the cycle started.
- Insert `'('` at the stored position and append `')'`.

**Java**
```java
String fractionToDecimal(int numerator, int denominator) {
    if (numerator == 0) return "0";
    StringBuilder res = new StringBuilder();
    if ((numerator < 0) ^ (denominator < 0)) res.append('-');
    long n = Math.abs((long) numerator);
    long d = Math.abs((long) denominator);
    res.append(n / d);
    long rem = n % d;
    if (rem == 0) return res.toString();
    res.append('.');
    Map<Long, Integer> seenAt = new HashMap<>();     // remainder -> index in res
    while (rem != 0 && !seenAt.containsKey(rem)) {
        seenAt.put(rem, res.length());
        rem *= 10;
        res.append((char) ('0' + rem / d));
        rem %= d;
    }
    if (rem != 0) { res.insert(seenAt.get(rem), "("); res.append(')'); }
    return res.toString();
}
```

**The edge case that kills people** `numerator = Integer.MIN_VALUE` (`Math.abs` before widening stays negative) and
`-1 / 2` → `"-0.5"`, where the sign must be emitted even though the integer part is `0`.

---

## LC 396 — Rotate Function

**Trigger** Maximize `F(k) = Σ i * rotate(nums, k)[i]` over all `k`.

**Trick**
- Recurrence, not recomputation. Rotating right by one adds 1 to every index-weight except the
  element that wraps from the front to the back.
- `F(k) = F(k-1) + sum - n * nums[n-k]`.
- Compute `F(0) = Σ i * nums[i]` and `sum` in one pass, then sweep `k = 1..n-1` in O(1) each.
  Total O(n), O(1) space.
- Derive the recurrence out loud on `n = 3` — that derivation is the whole point of the problem.

**Java**
```java
int maxRotateFunction(int[] nums) {
    final int n = nums.length;
    long sum = 0, f = 0;
    for (int i = 0; i < n; ++i) {
        sum += nums[i];
        f   += 1L * i * nums[i];
    }
    long best = f;
    for (int k = 1; k < n; ++k) {
        f += sum - 1L * n * nums[n - k];
        best = Math.max(best, f);
    }
    return (int) best;
}
```

**The edge case that kills people** `int` accumulation — with `n = 1e5` and values to ±100,
`Σ i * nums[i]` reaches ~5e11 and silently wraps; also `nums[n - k]` (not `nums[n - k - 1]`),
which is the off-by-one everyone writes first.

---

## Recall drill (cover the right column)

| Trigger | One-line answer |
|---|---|
| trailing zeros of `n!` | count 5s: `n/5 + n/25 + …` |
| bulbs still on | `floor(sqrt(n))` — odd divisor count ⇔ perfect square |
| single element among triples | bit sums `% 3`, or ones/twos state machine |
| two singles among pairs | XOR all, split on the lowest set bit |
| add without `+` | `x ^ y` sum, `(x & y) << 1` carry (Java `int` wraps, no `unsigned` needed) |
| `x^n` | binary exponentiation, exponent widened to `long` |
| huge modular count | `powMod` with `long` intermediates |
| count digit `1` in `[1,n]` | per-position `high/cur/low` split |
| `n`-th digit of `123456789101112…` | subtract length blocks, then `(n-1)/len`, `(n-1)%len` |
| count primes < `n` | sieve, inner from `i*i` in `long` |
| repeating decimal | long division + `remainder → position` map |
| divide without `/` | shift-and-subtract from bit 31, `Integer.MIN_VALUE/-1 → Integer.MAX_VALUE` |
| reverse int / atoi | pre-multiply guard on `Integer.MAX_VALUE/10` |
| binary steps to 1 | right-to-left carry: odd = 2 steps, even = 1 |
| strictly palindromic | `false`; base `n-2` gives `"12"` |
| max rotate function | `F(k) = F(k-1) + sum - n * nums[n-k]` |

**The single recurring theme:** every card above fails on `Integer.MIN_VALUE`, a silent signed overflow, or a
`long` you didn't widen. When in doubt, widen.
