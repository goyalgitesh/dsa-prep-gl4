# Problem Solving Framework for Math & Bit Problems

## 1. Pattern Recognition

### Identifying Math Problems

Math problems in interviews often have these signals:
- The answer is a count or value that seems computationally expensive to brute-force
- The problem involves numbers with specific properties (primes, squares, divisibility)
- Constraints are extremely large (n up to 10^9 or 10^18) suggesting O(log n) or O(1) solution
- The brute force is obvious but the optimal solution requires a "trick"

### Decision Tree: Which Technique to Apply

```
Is the answer extremely large? 
  YES -> Use modular arithmetic (mod 10^9 + 7)
  
Does the problem involve bit patterns?
  YES -> Consider XOR properties, bit counting, masks

Is the constraint n <= 10^18 (too large to iterate)?
  YES -> Think O(log n): binary exponentiation, digit DP, math formula

Does the problem say "without using +, -, *, /"?
  YES -> Use bit manipulation to simulate arithmetic

Does the problem involve counting/dividing into groups?
  YES -> Think combinatorics: C(n,r), stars and bars, inclusion-exclusion

Does the problem involve "find the unique element"?
  YES -> XOR all elements (or generalized bit counting for k duplicates)

Does the problem involve divisors or factors?
  YES -> Think sqrt decomposition, sieve, prime factorization

Is there a pattern in small examples?
  YES -> Check if it's a known sequence (Catalan, Fibonacci, powers, squares)
```

## 2. When to Use Bit Tricks vs Arithmetic

### Use Bit Manipulation When:
- Checking/setting/clearing specific flags or states
- Working with subsets (bitmask DP)
- The problem explicitly mentions binary representation
- You need to find a unique element among duplicates
- You need parity (even/odd) checks: `n & 1`
- Multiplying/dividing by powers of 2
- You need to iterate over subsets of a set

### Use Arithmetic When:
- The problem involves digit manipulation
- Working with primes, divisibility, or modular constraints
- Counting arrangements or combinations
- The mathematical formula gives direct O(1) or O(log n) solution
- Geometry: slopes, areas, distances

### Hybrid Situations:
- Counting bits in a range (math + bits)
- Concatenation of binary numbers (modular arithmetic + bit length tracking)
- Division without / operator (bit shifting + subtraction)

## 3. Proving Solutions Mathematically

### Technique 1: Invariant Arguments
**Used for**: Bulb Switcher, Stone Game variants

Strategy: Identify a quantity that is preserved or has a simple rule across operations.

Example - Bulb Switcher:
- Claim: Bulb k ends ON iff k is a perfect square
- Proof: Bulb k is toggled once for each divisor d of k (at round d). A number has an odd number of divisors iff it's a perfect square (since divisors pair up except d = sqrt(k)).
- Therefore: Answer = floor(sqrt(n))

### Technique 2: Reduction to Known Problem
**Used for**: Problems that reduce to GCD, counting, or graph theory

Strategy: Transform the problem statement into a known mathematical formulation.

Example - Water Jug Problem:
- Claim: We can measure z liters iff z is a multiple of gcd(x, y) and z <= x + y
- This reduces to Bezout's identity: ax + by = gcd(x,y) has solutions for any gcd(x,y)

### Technique 3: Digit-by-Digit Independence
**Used for**: Number of Digit One, counting problems on ranges

Strategy: Instead of iterating over all numbers, count each digit position's contribution independently.

Pattern:
```
For each position i from 0 to log10(n):
    count[i] = f(higher digits, current digit, lower digits)
Total = sum of count[i]
```

### Technique 4: Pigeonhole Principle
**Used for**: Cycle detection, impossibility proofs

Strategy: If there are more items than containers, at least one container has multiple items.

Example - Smallest Repunit Divisible by K:
- There are only k possible remainders (0 to k-1)
- If we compute k+1 repunit remainders without finding 0, some remainder repeats
- Once a remainder repeats, the sequence cycles and we'll never find 0
- Thus, we only need to check k iterations

### Technique 5: Parity and Modular Arguments
**Used for**: Game theory, counting valid configurations

Strategy: Analyze the problem modulo a small number to constrain the solution space.

Example - Nim Game:
- If n % 4 == 0, the second player wins (they can always mirror the first player's move)
- Otherwise, the first player can reduce to a multiple of 4

## 4. Common Mathematical Insights by Problem Type

### Trailing Zeroes / Counting Specific Digits
- Factor the operation (e.g., 10 = 2 * 5)
- Count the limiting factor
- For factorial: count prime factor p in n! = n/p + n/p^2 + n/p^3 + ...

### Perfect Squares and Divisor Counting
- Number of divisors of n = product of (exponent + 1) in prime factorization
- A number is a perfect square iff all prime exponents are even
- Perfect squares have an odd number of divisors

### Cycle Detection in Sequences
- Remainders mod k cycle with period at most k
- Use Floyd's or Brent's algorithm for implicit sequences
- Pisano period for Fibonacci mod m

### Sum Formulas
```
1 + 2 + ... + n = n(n+1)/2
1^2 + 2^2 + ... + n^2 = n(n+1)(2n+1)/6
1 + 3 + 5 + ... + (2n-1) = n^2
Geometric: 1 + r + r^2 + ... + r^n = (r^(n+1) - 1) / (r - 1)
```

## 5. Interview Communication Framework

### Step 1: Clarify
- What are the constraints? (This determines the target complexity)
- Are there edge cases? (negative numbers, overflow, zero)
- What should I return for invalid input?

### Step 2: Identify the Pattern
- Try small examples manually
- Look for mathematical structure
- State the insight clearly: "I notice that..."

### Step 3: Prove Correctness (briefly)
- For math problems, explain WHY the formula works
- "This works because [mathematical property]"
- Show it holds for the examples

### Step 4: Implement
- Handle edge cases first
- Use appropriate types (Python ints never overflow; in C++/Java use long for overflow-prone operations)
- Add brief comments for non-obvious steps

### Step 5: Verify
- Trace through example
- Check edge cases: 0, 1, negative, INT_MIN, large values
- Confirm time/space complexity matches expectations

## 6. Red Flags: When Your Approach is Wrong

| Signal | What It Means |
|--------|---------------|
| Your solution is O(n) but n can be 10^18 | Need O(log n) approach - binary exponentiation or formula |
| You're iterating over all pairs but n = 10^5 | O(n^2) too slow - need math to count directly |
| Your answer overflows a 64-bit integer | Need modular arithmetic throughout |
| You're using floating point for exact answer | Use integer arithmetic - GCD for fractions, cross products for slopes |
| The "obvious" solution is trivially simple | The hard part is proving it's correct (Bulb Switcher = sqrt(n)) |
| You need division under mod | Remember: division requires modular inverse, not direct / |

## 7. Template: Approaching an Unfamiliar Math Problem

```
1. Read problem, identify constraints
2. Try n = 1, 2, 3, 4, 5 manually
3. Look for pattern in outputs
4. Ask: "Is this a known sequence?" (OEIS lookup in practice)
5. If yes: implement the formula
6. If no: 
   a. Can I decompose into independent subproblems? (digit-by-digit, bit-by-bit)
   b. Is there an invariant? (what doesn't change)
   c. Can I reduce to a simpler problem?
   d. Does the constraint suggest the approach? (n<=20 -> 2^n, n<=10^9 -> O(sqrt(n)) or O(log n))
7. Implement and verify
```
