# Practice Problems by Difficulty

## Tier 1: Foundation (Easy/Medium - Must Know)

These problems test fundamental bit/math operations and should be solvable in under 10 minutes.

| # | Problem | Key Technique | LC# |
|---|---------|---------------|-----|
| 1 | Number of 1 Bits | Brian Kernighan's algorithm | 191 |
| 2 | Reverse Bits | Bit extraction and placement | 190 |
| 3 | Power of Two | `n & (n-1) == 0` | 231 |
| 4 | Counting Bits | DP: `dp[i] = dp[i>>1] + (i&1)` | 338 |
| 5 | Missing Number | XOR all indices and values | 268 |
| 6 | Single Number | XOR all elements | 136 |
| 7 | Add Binary | String addition with carry | 67 |
| 8 | Sqrt(x) | Binary search | 69 |
| 9 | Power of Three | `n > 0 && 1162261467 % n == 0` | 326 |
| 10 | Excel Sheet Column Number | Base-26 conversion | 171 |

**Target**: Complete all 10 in one sitting. Each should take 5-10 minutes max.

---

## Tier 2: Intermediate (Medium - Core Interview)

These are the bread-and-butter problems for L4 interviews. Expect to solve in 15-25 minutes.

| # | Problem | Key Technique | LC# |
|---|---------|---------------|-----|
| 11 | Sum of Two Integers | XOR + AND + shift for addition | 371 |
| 12 | Pow(x, n) | Binary exponentiation | 50 |
| 13 | Count Primes | Sieve of Eratosthenes | 204 |
| 14 | Factorial Trailing Zeroes | Count factors of 5 | 172 |
| 15 | Reverse Integer | Overflow checking pattern | 7 |
| 16 | Fraction to Recurring Decimal | Long division + cycle detection | 166 |
| 17 | Divide Two Integers | Bit shifting division | 29 |
| 18 | Next Permutation | Find pivot, swap, reverse | 31 |
| 19 | Multiply Strings | Grade-school multiplication | 43 |
| 20 | Sum of Square Numbers | Two pointers on sqrt | 633 |

**Target**: Be able to solve any of these under interview pressure with clean code.

---

## Tier 3: Advanced (Medium/Hard - Differentiators)

These problems separate strong candidates. Require deeper mathematical insight.

| # | Problem | Key Technique | LC# |
|---|---------|---------------|-----|
| 21 | Single Number II | State machine (ones, twos) | 137 |
| 22 | Max Points on a Line | GCD-based slope hashing | 149 |
| 23 | Number of Digit One | Per-position digit counting | 233 |
| 24 | Count Good Numbers | Modular exponentiation | 1922 |
| 25 | Permutation Sequence | Factorial number system | 60 |
| 26 | Concatenation of Consecutive Binary | Bit length tracking + mod | 1680 |
| 27 | Bulb Switcher | Perfect squares insight | 319 |
| 28 | Nth Digit | Digit group analysis | 400 |
| 29 | Integer Break | Math: use as many 3s as possible | 343 |
| 30 | Bitwise AND of Range | Common prefix of range | 201 |

**Target**: Recognize the pattern quickly and implement correctly within 30 minutes.

---

## Detailed Approach Hints

### Tier 1 Quick Solutions

**Power of Two (LC 231)**: A power of 2 has exactly one set bit. `n & (n-1)` clears the lowest set bit. If the result is 0, there was only one bit.

**Missing Number (LC 268)**: XOR all numbers 0..n with all array elements. Duplicates cancel, leaving the missing one. Alternative: sum formula `n*(n+1)/2 - sum(array)`.

**Power of Three (LC 326)**: The largest power of 3 that fits in int is 3^19 = 1162261467. If n divides this evenly, n is a power of 3.

### Tier 2 Approach Notes

**Fraction to Recurring Decimal (LC 166)**: The repeating part starts when a remainder appears for the second time during long division. Track remainder -> position mapping.

**Next Permutation (LC 31)**: Three steps: (1) find rightmost ascent from the right, (2) swap with the smallest larger element in the suffix, (3) reverse the suffix.

**Sum of Square Numbers (LC 633)**: Two pointer with left=0, right=sqrt(c). This works because `left^2 + right^2` is monotonically related to the pointers.

### Tier 3 Key Insights

**Single Number II (LC 137)**: Design a state machine where counting mod 3 is tracked by two variables. Transitions: 00->01->10->00.

**Number of Digit One (LC 233)**: For each position, independently count how many numbers in [0, n] have a '1' at that position using the formula based on higher/current/lower digits.

**Integer Break (LC 343)**: Mathematical proof: the optimal strategy is to break into 3s as much as possible (since e is the optimal base and 3 is closest integer). Handle remainder: if 1 left, use a 4 instead of 3+1.

**Bitwise AND of Range (LC 201)**: The AND of all numbers from m to n is the common prefix of m and n (in binary) followed by zeros. Keep right-shifting both until they're equal, then left-shift back.

---

## Study Schedule Suggestion

### Week 1: Foundations
- Day 1-2: Tier 1 problems (all 10)
- Day 3-4: Review fundamentals, memorize templates
- Day 5: Tier 2 problems 11-15

### Week 2: Core Skills
- Day 1-2: Tier 2 problems 16-20
- Day 3-4: Review and re-solve any struggled problems
- Day 5: Start Tier 3 problems 21-25

### Week 3: Advanced + Mock
- Day 1-2: Tier 3 problems 26-30
- Day 3: Mixed practice (random selection from all tiers)
- Day 4-5: Timed mock interviews (25 min per problem)

---

## Common Follow-up Questions

Interviewers often ask follow-ups. Be prepared for:

| Original Problem | Follow-up |
|-----------------|-----------|
| Single Number | What if two numbers are unique? (XOR then split by a differing bit) |
| Count Primes | What about a range [L, R]? (Segmented sieve) |
| Pow(x, n) | What about matrix exponentiation? (Same technique, different multiply) |
| Reverse Integer | What about 64-bit integers? (Same pattern, different bounds) |
| Max Points on Line | What about 3D? (Plane equation with GCD normalization) |
| Trailing Zeroes | Inverse: given k trailing zeroes, find smallest n (binary search on the formula) |
