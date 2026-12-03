# Visual Walkthroughs

## 1. Binary Representations and Bit Operations

### Visualizing Common Bit Tricks

#### n & (n-1): Clear Lowest Set Bit
```
n     = 1 0 1 1 0 0    (44)
n-1   = 1 0 1 0 1 1    (43)
              ^^^^^     (rightmost 1 and everything below it flips)
n&(n-1)= 1 0 1 0 0 0   (40) -- lowest set bit cleared!

Another example:
n     = 0 1 1 0 0 0    (24)
n-1   = 0 1 0 1 1 1    (23)
n&(n-1)= 0 1 0 0 0 0   (16)
```

#### n & (-n): Isolate Lowest Set Bit
```
n     = 1 0 1 1 0 0    (44)
-n    = 0 1 0 1 0 0    (two's complement: flip all bits, add 1)

Actually in binary:
n     = ...0 1 0 1 1 0 0
~n    = ...1 0 1 0 0 1 1
~n+1  = ...1 0 1 0 1 0 0   (-n in two's complement)
n&(-n)= ...0 0 0 0 1 0 0   (4) -- only the lowest set bit remains!
```

#### XOR for Finding Unique Element
```
Array: [4, 1, 2, 1, 2]

Running XOR:
  0 0 0  (start)
^ 1 0 0  (4)
= 1 0 0
^ 0 0 1  (1)
= 1 0 1
^ 0 1 0  (2)
= 1 1 1
^ 0 0 1  (1)  -- cancels with first 1
= 1 1 0
^ 0 1 0  (2)  -- cancels with first 2
= 1 0 0  (4)  -- unique element remains!
```

### Binary Addition Without + Operator
```
a = 13:  1 1 0 1
b =  9:  1 0 0 1

Iteration 1:
  sum (XOR):     0 1 0 0  (bits that don't carry)
  carry (AND<<1): 1 0 0 1 << 1 = 1 0 0 1 0  (bits that carry)
  
  a = 0100, b = 10010

Iteration 2:
  sum (XOR):     1 0 1 1 0
  carry (AND<<1): 0 0 0 0 0 << 1 = 0  (no more carries!)

  a = 10110 = 22, b = 0  -> DONE!
  
Verify: 13 + 9 = 22 ✓
```

---

## 2. Modular Arithmetic Examples

### Fast Exponentiation: Computing 3^13 mod 1000

```
3^13, binary of 13 = 1101

Step-by-step:
  exp = 1101 (binary)
  
  Bit 0 (rightmost, value 1): exp is ODD
    result = 1 * 3 = 3
    base = 3 * 3 = 9
    exp = 110
    
  Bit 1 (value 0): exp is EVEN
    result = 3 (unchanged)
    base = 9 * 9 = 81
    exp = 11
    
  Bit 2 (value 1): exp is ODD
    result = 3 * 81 = 243
    base = 81 * 81 = 6561
    exp = 1
    
  Bit 3 (value 1): exp is ODD
    result = 243 * 6561 = 1594323
    base = 6561 * 6561 (irrelevant)
    exp = 0 -> STOP

  result = 1594323 mod 1000 = 323

Verification: 3^13 = 1594323, mod 1000 = 323 ✓
```

### Modular Inverse Example

```
Find 3^(-1) mod 7 (i.e., x such that 3x ≡ 1 mod 7)

Using Fermat's Little Theorem (7 is prime):
  3^(-1) mod 7 = 3^(7-2) mod 7 = 3^5 mod 7

  3^1 = 3
  3^2 = 9 mod 7 = 2
  3^4 = 2^2 = 4
  3^5 = 3^4 * 3^1 = 4 * 3 = 12 mod 7 = 5

  Verify: 3 * 5 = 15 = 2*7 + 1 ≡ 1 mod 7 ✓
```

### Cycle in Remainders (LC 1015: Repunit Divisible by K)

```
K = 7, looking for 111...1 divisible by 7

remainder = 0
  i=1: remainder = (0 * 10 + 1) % 7 = 1
  i=2: remainder = (1 * 10 + 1) % 7 = 11 % 7 = 4
  i=3: remainder = (4 * 10 + 1) % 7 = 41 % 7 = 6
  i=4: remainder = (6 * 10 + 1) % 7 = 61 % 7 = 5
  i=5: remainder = (5 * 10 + 1) % 7 = 51 % 7 = 2
  i=6: remainder = (2 * 10 + 1) % 7 = 21 % 7 = 0  ← FOUND!

Answer: 6 (the number 111111 is divisible by 7)
Verify: 111111 / 7 = 15873 ✓
```

---

## 3. Sieve of Eratosthenes Visualization

```
Finding primes up to 30:

Initial: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]

i=2: Mark multiples of 2 starting from 4:
  [2, 3, X, 5, X, 7, X, 9, X, 11, X, 13, X, 15, X, 17, X, 19, X, 21, X, 23, X, 25, X, 27, X, 29, X]
  
i=3: Mark multiples of 3 starting from 9:
  [2, 3, X, 5, X, 7, X, X, X, 11, X, 13, X, X, X, 17, X, 19, X, X, X, 23, X, 25, X, X, X, 29, X]

i=4: 4 is marked, skip

i=5: Mark multiples of 5 starting from 25:
  [2, 3, X, 5, X, 7, X, X, X, 11, X, 13, X, X, X, 17, X, 19, X, X, X, 23, X, X, X, X, X, 29, X]

i=6: 6 > sqrt(30) ≈ 5.47 -> STOP

Primes: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 (10 primes below 30)

Key observation: We start marking from i*i because smaller multiples 
(2*i, 3*i, ..., (i-1)*i) were already marked by smaller primes.
```

---

## 4. Division Without Division (LC 29)

```
Divide 43 by 5:

Step 1: Find largest power-of-2 multiple of 5 that fits in 43
  5 << 0 = 5   <= 43 ✓
  5 << 1 = 10  <= 43 ✓
  5 << 2 = 20  <= 43 ✓
  5 << 3 = 40  <= 43 ✓
  5 << 4 = 80  > 43  ✗
  
  Use shift=3: quotient += 8, dividend = 43 - 40 = 3

Step 2: dividend=3 < divisor=5 -> STOP

Result: quotient = 8, remainder = 3
Verify: 43 / 5 = 8 remainder 3 ✓
```

---

## 5. Factorial Trailing Zeroes

```
Count trailing zeroes in 30!

Trailing zeroes = min(factors of 2, factors of 5) = factors of 5

Count factors of 5 in 30!:
  Numbers with at least one factor of 5:  5, 10, 15, 20, 25, 30  -> 30/5 = 6
  Numbers with at least two factors of 5: 25                       -> 30/25 = 1
  Numbers with at least three factors: none                        -> 30/125 = 0

Total = 6 + 1 + 0 = 7

Verify: 30! = 265252859812191058636308480000000 (7 trailing zeroes) ✓

Visual breakdown:
  30! includes factors: 5, 10=2*5, 15=3*5, 20=4*5, 25=5*5, 30=6*5
  That's 6 fives, plus 25 contributes an EXTRA five = 7 total
```

---

## 6. Number of Digit One (LC 233) - Digit Position Analysis

```
n = 2314, count all 1s in numbers from 0 to 2314

Position: thousands | hundreds | tens | ones
Digit:        2     |    3     |  1   |  4

For ONES position (factor = 1):
  higher = 231, current = 4, lower = 0
  current >= 2: count = (231 + 1) * 1 = 232
  (Numbers: 1, 11, 21, ..., 2311)

For TENS position (factor = 10):
  higher = 23, current = 1, lower = 4
  current == 1: count = 23 * 10 + 4 + 1 = 235
  (Numbers: 10-19, 110-119, ..., 2210-2219, 2310-2314)

For HUNDREDS position (factor = 100):
  higher = 2, current = 3, lower = 14
  current >= 2: count = (2 + 1) * 100 = 300
  (Numbers: 100-199, 1100-1199, 2100-2199)

For THOUSANDS position (factor = 1000):
  higher = 0, current = 2, lower = 314
  current >= 2: count = (0 + 1) * 1000 = 1000
  (Numbers: 1000-1999)

Total = 232 + 235 + 300 + 1000 = 1767
```

---

## 7. Next Permutation Walkthrough

```
Input: [2, 3, 6, 5, 4, 1]

Step 1: Find the pivot (rightmost ascent from right)
  Compare from right: 1<4<5<6>3 STOP
  Pivot at index 1 (value 3)
  
  [2, (3), 6, 5, 4, 1]
        ^pivot

Step 2: Find smallest value in suffix larger than pivot
  Suffix: [6, 5, 4, 1]
  Smallest > 3: value 4 at index 4
  
  [2, (3), 6, 5, (4), 1]
        ^           ^swap these

Step 3: Swap pivot with found element
  [2, 4, 6, 5, 3, 1]

Step 4: Reverse the suffix (after pivot position)
  [2, 4, | 6, 5, 3, 1] -> [2, 4, | 1, 3, 5, 6]
          reverse this

Result: [2, 4, 1, 3, 5, 6]

Verify: 236541 -> 241356 (next permutation in sorted order) ✓
```

---

## 8. Brian Kernighan's Bit Counting

```
Count set bits in n = 52 (binary: 110100)

Iteration 1:
  n     = 1 1 0 1 0 0  (52)
  n-1   = 1 1 0 0 1 1  (51)
  n&(n-1)= 1 1 0 0 0 0  (48)  count = 1

Iteration 2:
  n     = 1 1 0 0 0 0  (48)
  n-1   = 1 0 1 1 1 1  (47)
  n&(n-1)= 1 0 0 0 0 0  (32)  count = 2

Iteration 3:
  n     = 1 0 0 0 0 0  (32)
  n-1   = 0 1 1 1 1 1  (31)
  n&(n-1)= 0 0 0 0 0 0  (0)   count = 3

n = 0 -> DONE. Answer: 3 set bits.

Key insight: Each iteration removes exactly ONE set bit.
Number of iterations = number of set bits (not number of total bits!)
```

---

## 9. Single Number II State Machine

```
For each bit position, track count mod 3 using (twos, ones):

State transitions for one bit:
  (0,0) --input 1--> (0,1)  [count = 1]
  (0,1) --input 1--> (1,0)  [count = 2]
  (1,0) --input 1--> (0,0)  [count = 0, reset]
  
  (0,0) --input 0--> (0,0)  [unchanged]
  (0,1) --input 0--> (0,1)  [unchanged]
  (1,0) --input 0--> (1,0)  [unchanged]

Example: [2, 2, 3, 2] = [10, 10, 11, 10] in binary

Processing bit 0 (LSB):
  inputs: 0, 0, 1, 0
  (ones, twos) = (0,0) -> (0,0) -> (1,0) -> (1,0)
  Final ones bit 0 = 1

Processing bit 1:
  inputs: 1, 1, 1, 1
  (ones, twos) = (0,0) -> (1,0) -> (0,1) -> (0,0) -> (1,0)
  Wait, that's 4 inputs for bit 1...
  Actually [2,2,3,2] bit 1: [1, 1, 1, 1]
  (0,0) -1-> (1,0) -1-> (0,1) -1-> (0,0) -1-> (1,0)
  Final ones bit 1 = 1
  
  Hmm, let me redo: 2=10, 2=10, 3=11, 2=10
  Bit 0: 0, 0, 1, 0  -> count = 1 mod 3 = 1 -> ones=1
  Bit 1: 1, 1, 1, 1  -> count = 4 mod 3 = 1 -> ones=1

Result: ones = 11 (binary) = 3 ✓ (3 is the unique number)
```

---

## 10. Permutation Sequence (Factorial Number System)

```
n=4, k=14: Find the 14th permutation of [1,2,3,4]

Available: [1, 2, 3, 4]
k = 14 - 1 = 13 (0-indexed)

Position 1: 13 / 3! = 13 / 6 = 2 (index 2 in available)
  Pick numbers[2] = 3
  Available: [1, 2, 4], k = 13 % 6 = 1

Position 2: 1 / 2! = 1 / 2 = 0 (index 0 in available)
  Pick numbers[0] = 1
  Available: [2, 4], k = 1 % 2 = 1

Position 3: 1 / 1! = 1 / 1 = 1 (index 1 in available)
  Pick numbers[1] = 4
  Available: [2], k = 1 % 1 = 0

Position 4: remaining = 2
  Pick 2

Result: "3142"

Verify by listing: 1234(1), 1243(2), 1324(3), 1342(4), 1423(5), 1432(6),
2134(7), 2143(8), 2314(9), 2341(10), 2413(11), 2431(12),
3124(13), 3142(14) ✓
```
