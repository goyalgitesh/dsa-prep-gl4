# Math & Bits Flash Block

17 cards. Two 60-minute passes (D12 evening, D19 evening). Cover the **Python** block, state the
trick from the trigger alone, then check. These are "know it or don't" — no practice slot,
no partial credit.

`MOD = 1'000'000'007` throughout.

---

## LC 7 — Reverse Integer

**Trigger** Reverse the digits of a 32-bit int; return 0 on overflow.

**Trick**
- Peel with `x % 10`, `x //= 10`. In Python both floor toward negative infinity (`-12 % 10 == 8`), so
  work on `abs(x)` and reapply the sign at the end (or use `math.fmod`).
- Python ints never overflow, so you could check after the fact; the guard simulates the 32-bit
  limit the problem states. In C++/Java check **before** the multiply, since after is already UB.
- Two guards: positive side against `(2**31 - 1) // 10` (last digit 7), negative side against
  `-2**31 // 10` (last digit −8).
- Never `abs(x)` first in C++/Java: `abs(-2**31)` is UB / overflows (safe in Python).

**Python**
```python
import math

def reverse(x: int) -> int:
    INT_MAX, INT_MIN = 2**31 - 1, -2**31   # Python ints don't overflow: emulate the 32-bit guards
    res = 0
    while x != 0:
        d = int(math.fmod(x, 10))           # keeps sign (C-style); Python's % would not
        x = (x - d) // 10                   # truncates toward zero, exact division
        if res > INT_MAX // 10 or (res == INT_MAX // 10 and d > 7):
            return 0
        if res < -(2**31 // 10) or (res == -(2**31 // 10) and d < -8):
            return 0
        res = res * 10 + d
    return res
```

**The edge case that kills people** `x = -2**31` — in C++/Java any solution that starts with `abs(x)` or
accumulates into an `int` without a pre-multiply guard is already undefined behavior; Python won't overflow, so you must emulate the 32-bit guard explicitly.

---

## LC 8 — String to Integer (atoi)

**Trigger** Parse a leading integer out of a messy string; clamp instead of overflowing.

**Trick**
- Fixed order, no deviation: skip leading spaces → **at most one** optional sign → digits →
  stop at the first non-digit.
- Clamp to `2**31 - 1` / `-2**31` at the moment of the overflow check; in C++/Java don't parse into a
  wide int and clamp at the end if the string can be 200 digits (Python ints could, but stopping early is cheaper).
- No sign after a digit, no second sign, no spaces inside — all mean "stop here".
- Empty result (no digits at all) → 0.

**Python**
```python
def myAtoi(s: str) -> int:
    INT_MAX, INT_MIN = 2**31 - 1, -2**31
    n = len(s)
    i = 0
    while i < n and s[i] == ' ':
        i += 1
    sign = 1
    if i < n and s[i] in '+-':
        sign = -1 if s[i] == '-' else 1
        i += 1
    res = 0
    while i < n and s[i].isdigit():
        d = ord(s[i]) - ord('0')
        i += 1
        if res > INT_MAX // 10 or (res == INT_MAX // 10 and d > 7):
            return INT_MAX if sign == 1 else INT_MIN
        res = res * 10 + d
    return sign * res
```

**The edge case that kills people** `"   +-12"` and `"words 987"` must both return 0 — the sign
is consumed *once* and only immediately after the whitespace.

---

## LC 29 — Divide Two Integers

**Trigger** Integer division without `/`, `*`, or `%`.

**Trick**
- Work on absolute values (Python ints are unbounded, so there is no overflow); `-2**31` cannot be negated as a 32-bit int.
- The one overflow case is specified: `-2**31 / -1` → return `2**31 - 1`.
- Greedy from the top bit: for `shift` 31 → 0, if `(a >> shift) >= b`, add `1 << shift` to the
  quotient and subtract `b << shift`. O(32).
- Sign = XOR of the two input signs, applied at the very end.

**Python**
```python
def divide(dividend: int, divisor: int) -> int:
    INT_MAX, INT_MIN = 2**31 - 1, -2**31
    if dividend == INT_MIN and divisor == -1:
        return INT_MAX
    neg = (dividend < 0) != (divisor < 0)
    a = abs(dividend)       # Python ints are arbitrary precision: abs(INT_MIN) is safe
    b = abs(divisor)
    q = 0
    for shift in range(31, -1, -1):
        if (a >> shift) >= b:
            q += 1 << shift
            a -= b << shift
    return -q if neg else q
```

**The edge case that kills people** `divide(-2**31, -1)` — and the near-miss where the loop
subtracts inside `int`, so `b << shift` overflows for large divisors.

---

## LC 50 — Pow(x, n)

**Trigger** `x^n` for a double base and a possibly negative 32-bit exponent.

**Trick**
- In C++/Java copy `n` into a `long` **first**: `-(-2**31)` overflows an `int` (Python ints are unbounded).
- Negative exponent → `x = 1/x`, then negate the exponent.
- Iterative binary exponentiation: square the base each round, multiply into the result when
  the low bit is set. O(log n), no recursion depth risk.
- Same skeleton is your `powmod` for LC 1922 — memorize one shape, swap the multiply.

**Python**
```python
def myPow(x: float, n: int) -> float:
    e = n                       # Python ints never overflow, so -e is safe (C++: widen BEFORE negating)
    if e < 0:
        x = 1.0 / x
        e = -e
    res = 1.0
    while e > 0:
        if e & 1:
            res *= x
        x *= x
        e >>= 1
    return res
```

**The edge case that kills people** `n = -2**31` — in C++ `n = -n` inside an `int` is UB and silently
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

**Python**
```python
def singleNumber(nums: list[int]) -> int:      # ones/twos state machine
    ones = twos = 0
    for x in nums:
        ones = (ones ^ x) & ~twos
        twos = (twos ^ x) & ~ones              # uses the UPDATED ones
    return ones
# bit-count variant: for b in 0..31 -> cnt = sum((x>>b)&1); if cnt%3: res |= 1<<b
# (then convert: if res >= 2**31: res -= 2**32, since Python ints are unbounded)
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
- `x & -x` isolates the low bit; in C++ do it in `unsigned` — if `x == -2**31`, `-x` on a signed
  int is UB.

**Python**
```python
def singleNumber(nums: list[int]) -> list[int]:
    x = 0
    for v in nums:
        x ^= v
    low_bit = x & -x           # Python ints are unbounded, so -x never overflows
    a = b = 0
    for v in nums:
        if v & low_bit:
            a ^= v
        else:
            b ^= v
    return [a, b]
```

**The edge case that kills people** `x & -x` on a signed `int` when the differing bit is bit 31
(e.g. `-2**31` is one of the singletons) — signed negation overflow in C++/Java (not in Python).

---

## LC 172 — Factorial Trailing Zeroes

**Trigger** Count trailing zeros of `n!` without computing it.

**Trick**
- A trailing zero needs a 2×5 pair; 2s are always in surplus, so count the 5s.
- Number of 5s in `n!` = `n/5 + n/25 + n/125 + …` (Legendre's formula) — multiples of 25
  contribute a second 5, and so on.
- Loop `p = 5; p <= n; p *= 5` (Python `p` can't overflow; C++ needs `long long`), or divide `n` by 5 repeatedly.
- O(log₅ n).

**Python**
```python
def trailingZeroes(n: int) -> int:
    count = 0
    p = 5
    while p <= n:
        count += n // p
        p *= 5                 # no overflow in Python (C++: p must be long long)
    return count
```

**The edge case that kills people** `p *= 5` inside an `int` overflows at `p = 5^13 > 2^31`, so
the loop condition wraps negative in C++/Java and never terminates — Python ints don't overflow, so no issue here.

---

## LC 204 — Count Primes

**Trigger** Count primes strictly less than `n`.

**Trick**
- Sieve of Eratosthenes over `[2, n)`. A `list` of bools (or a `bytearray` for bitset density).
- Outer loop only needs `i * i < n`, but if you loop `i` to `n` and `continue` on composites
  it's the same complexity and one fewer bound to get wrong.
- Inner loop starts at `i * i` (smaller multiples were struck by smaller primes) and steps by `i`.
- `i * i` overflows a 32-bit `int` at `i ≈ 46341` in C++/Java; Python ints are unbounded.
- O(n log log n).

**Python**
```python
def countPrimes(n: int) -> int:
    if n < 3:
        return 0                               # 0, 1, 2 -> no primes below n
    composite = [False] * n
    count = 0
    for i in range(2, n):
        if composite[i]:
            continue
        count += 1
        for j in range(i * i, n, i):
            composite[j] = True
    return count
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

**Python**
```python
def countDigitOne(n: int) -> int:
    count = 0
    p = 1
    while p <= n:
        high, cur, low = n // (p * 10), (n // p) % 10, n % p
        if cur == 0:
            count += high * p
        elif cur == 1:
            count += high * p + low + 1
        else:
            count += (high + 1) * p
        p *= 10
    return count
```

**The edge case that kills people** `n = 0` (loop must not execute → 0) and `p * 10` overflowing
at `p = 1e9` in C++/Java — fixed by widening `p` to `long`; Python needs nothing.

---

## LC 319 — Bulb Switcher

**Trigger** `n` bulbs, round `i` toggles every `i`-th bulb; how many are on at the end?

**Trick**
- Bulb `k` is toggled once per divisor of `k`. It ends **on** iff it has an odd number of
  divisors, which happens iff `k` is a perfect square.
- Answer = number of perfect squares ≤ `n` = `floor(sqrt(n))`.
- Never trust `sqrt` on a large int: compute then correct with an integer comparison.
- O(1) — say the divisor-parity argument, not just the formula.

**Python**
```python
import math

def bulbSwitch(n: int) -> int:
    r = int(math.sqrt(n))
    while (r + 1) * (r + 1) <= n:      # correct upward
        r += 1
    while r * r > n:                   # correct downward
        r -= 1
    return r                           # (or simply math.isqrt(n))
```

**The edge case that kills people** `sqrt(2147395600)` returning `46339.999…` and truncating to
one below the true root — always fix up with integer multiplication (or use `math.isqrt`).

---

## LC 371 — Sum of Two Integers

**Trigger** Add two ints without `+` or `-`.

**Trick**
- `a ^ b` is the sum without carries; `(a & b) << 1` is the carry. Iterate until the carry is 0.
- Must be done in `unsigned`: left-shifting a negative signed value and signed overflow are
  both UB, and the whole point of the trick is wraparound arithmetic.
- Terminates in ≤ 32 iterations because the carry moves strictly left each round.
- Subtraction with the same trick: `a - b = a + (~b + 1)`.

**Python**
```python
def getSum(a: int, b: int) -> int:
    MASK = 0xFFFFFFFF                  # emulate 32-bit unsigned: Python ints have no fixed width
    x, y = a & MASK, b & MASK
    while y != 0:
        carry = x & y
        x ^= y
        y = (carry << 1) & MASK
    return x if x <= 0x7FFFFFFF else ~(x ^ MASK)   # reinterpret as signed 32-bit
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

**Python**
```python
def findNthDigit(n: int) -> int:
    length, count, start = 1, 9, 1
    while n > length * count:
        n -= length * count
        length += 1
        count *= 10
        start *= 10
    num = start + (n - 1) // length
    s = str(num)
    return int(s[(n - 1) % length])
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
- `n` is up to 1e15, so the exponent is a big int and you need modular fast pow.
- Multiply the two powers with a `% MOD` between them; `(1e9)^2` needs `long long` in C++ (Python is safe).

**Python**
```python
MOD = 1_000_000_007

def pow_mod(base: int, exp: int) -> int:
    res = 1
    base %= MOD
    while exp > 0:
        if exp & 1:
            res = res * base % MOD
        base = base * base % MOD
        exp >>= 1
    return res                         # (or the built-in pow(base, exp, MOD))

def countGoodNumbers(n: int) -> int:
    return pow_mod(5, (n + 1) // 2) * pow_mod(4, n // 2) % MOD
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

**Python**
```python
def isStrictlyPalindromic(n: int) -> bool:
    return False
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

**Python**
```python
def numSteps(s: str) -> int:
    steps = carry = 0
    for i in range(len(s) - 1, 0, -1):
        bit = int(s[i]) + carry
        if bit == 1:
            steps += 2
            carry = 1                           # odd: +1, then /2
        else:
            steps += 1
            carry = bit // 2
    return steps + (1 if carry else 0)
```

**The edge case that kills people** `s = "1"` → 0 steps (the loop must not run), and forgetting
the trailing `+1` when a carry reaches the most significant bit.

---

## LC 166 — Fraction to Recurring Decimal

**Trigger** Print `numerator / denominator` as a string, parenthesizing the repeating part.

**Trick**
- Sign from `(n < 0) != (d < 0)`, then work with absolute values — `-2**31` again (Python ints are unbounded).
- Integer part is `n / d`; if the remainder is 0, you're done.
- Long division: `rem *= 10`, emit `rem / d`, then `rem %= d`. Record `remainder → output
  position` in a hash map; the first repeated remainder is where the cycle started.
- Insert `'('` at the stored position and append `')'`.

**Python**
```python
def fractionToDecimal(numerator: int, denominator: int) -> str:
    if numerator == 0:
        return "0"
    res = ""
    if (numerator < 0) != (denominator < 0):
        res += '-'
    n = abs(numerator)          # arbitrary-precision ints: abs(INT_MIN) is safe
    d = abs(denominator)
    res += str(n // d)
    rem = n % d
    if rem == 0:
        return res
    res += '.'
    seen_at: dict[int, int] = {}                # remainder -> index in res
    while rem != 0 and rem not in seen_at:
        seen_at[rem] = len(res)
        rem *= 10
        res += chr(ord('0') + rem // d)
        rem %= d
    if rem != 0:
        idx = seen_at[rem]
        res = res[:idx] + "(" + res[idx:] + ")"
    return res
```

**The edge case that kills people** `numerator = -2**31` (`abs` before widening is UB in C++) and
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

**Python**
```python
def maxRotateFunction(nums: list[int]) -> int:
    n = len(nums)
    total = f = 0
    for i in range(n):
        total += nums[i]
        f += i * nums[i]
    best = f
    for k in range(1, n):
        f += total - n * nums[n - k]
        best = max(best, f)
    return best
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
| add without `+` | `x ^ y` sum, `(x & y) << 1` carry, masked to 32 bits (`& 0xFFFFFFFF`) |
| `x^n` | binary exponentiation (Python ints are unbounded, no widening needed) |
| huge modular count | `pow_mod` / built-in `pow(b, e, MOD)` |
| count digit `1` in `[1,n]` | per-position `high/cur/low` split |
| `n`-th digit of `123456789101112…` | subtract length blocks, then `(n-1)/len`, `(n-1)%len` |
| count primes < `n` | sieve, inner from `i*i` |
| repeating decimal | long division + `remainder → position` map |
| divide without `/` | shift-and-subtract from bit 31, `-2**31/-1 → 2**31 - 1` |
| reverse int / atoi | pre-multiply guard on `(2**31 - 1) // 10` |
| binary steps to 1 | right-to-left carry: odd = 2 steps, even = 1 |
| strictly palindromic | `false`; base `n-2` gives `"12"` |
| max rotate function | `F(k) = F(k-1) + sum - n * nums[n-k]` |

**The single recurring theme:** every card above fails on `-2**31`, a signed overflow, or a
`long` you didn't widen in C++/Java (Python ints don't overflow, but emulate the 32-bit limits when the problem requires them). When in doubt, widen.
