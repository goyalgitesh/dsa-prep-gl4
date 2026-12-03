# Dynamic Programming - Digit DP

## Pattern: Counting Numbers with Properties

**When to use**: Count numbers in range [L, R] satisfying some digit-level property.
**Key Idea**: Process digits from most significant to least significant, tracking whether we're still "tight" (bounded by the limit).

---

## Template

```python
# Count numbers from 0 to num that satisfy some property
# State: (position, tight, ...extra_state)

num = ""
memo = {}  # key: (pos, tight, ...extra_state) -- dimensions depend on problem

def solve(pos: int, tight: bool, *extra_state):
    if pos == len(num):
        return ...  # base case
    key = (pos, tight, *extra_state)
    if key in memo:
        return memo[key]

    limit = int(num[pos]) if tight else 9
    result = 0

    for digit in range(limit + 1):
        newTight = tight and (digit == limit)
        result += solve(pos + 1, newTight, *extra_state)  # pass updated extra state

    memo[key] = result
    return result

# For range [L, R]: answer = count(R) - count(L-1)
```

---

## Problem 1: Count Numbers With Unique Digits (LC 357)

**State**: dp[pos][tight][mask] where mask tracks used digits

```python
class Solution:
    def countNumbersWithUniqueDigits(self, n: int) -> int:
        if n == 0:
            return 1
        num = str(10 ** n - 1)
        memo = [[[-1] * (1 << 10) for _ in range(2)] for _ in range(len(num))]
        return self.solve(num, 0, True, 0, True, memo)

    def solve(self, num: str, pos: int, tight: bool, mask: int, leadingZero: bool,
              memo: list[list[list[int]]]) -> int:
        if pos == len(num):
            return 1
        if not tight and not leadingZero and memo[pos][0][mask] != -1:
            return memo[pos][0][mask]

        limit = int(num[pos]) if tight else 9
        result = 0

        for d in range(limit + 1):
            if not leadingZero and (mask & (1 << d)):
                continue  # digit already used

            newTight = tight and (d == limit)
            newLeading = leadingZero and (d == 0)
            newMask = 0 if newLeading else (mask | (1 << d))

            result += self.solve(num, pos + 1, newTight, newMask, newLeading, memo)

        if not tight and not leadingZero:
            memo[pos][0][mask] = result
        return result
```

---

## Problem 2: Numbers At Most N Given Digit Set (LC 902)

**State**: dp[pos][tight]

```python
class Solution:
    def atMostNGivenDigitSet(self, digits: list[str], n: int) -> int:
        num = str(n)
        length = len(num)
        d = len(digits)
        result = 0

        # Count numbers with fewer digits
        for i in range(1, length):
            result += d ** i

        # Count numbers with same number of digits
        for i in range(length):
            hasSame = False
            for digit in digits:
                if digit[0] < num[i]:
                    result += d ** (length - i - 1)
                elif digit[0] == num[i]:
                    hasSame = True
            if not hasSame:
                break
            if i == length - 1:
                result += 1  # the number itself
        return result
```

---

## Problem 3: Count Special Integers (LC 2376)

**Problem**: Count integers in [1, n] where all digits are distinct.

```python
class Solution:
    def countSpecialNumbers(self, n: int) -> int:
        num = str(n)
        length = len(num)
        # memo[pos][mask] when not tight
        memo = [[-1] * (1 << 10) for _ in range(length)]
        return self.solve(num, 0, True, 0, True, memo) - 1  # subtract 0

    def solve(self, num: str, pos: int, tight: bool, mask: int, leadingZero: bool,
              memo: list[list[int]]) -> int:
        if pos == len(num):
            return 1
        if not tight and not leadingZero and memo[pos][mask] != -1:
            return memo[pos][mask]

        limit = int(num[pos]) if tight else 9
        result = 0

        for d in range(limit + 1):
            if not leadingZero and (mask & (1 << d)):
                continue
            result += self.solve(num, pos + 1, tight and (d == limit),
                                 0 if (leadingZero and d == 0) else (mask | (1 << d)),
                                 leadingZero and (d == 0), memo)

        if not tight and not leadingZero:
            memo[pos][mask] = result
        return result
```

---

## Problem 4: Non-negative Integers without Consecutive Ones (LC 600)

**State**: dp[pos][tight][lastBit] — last bit was 1 or 0

```python
class Solution:
    def findIntegers(self, n: int) -> int:
        binary = bin(n)[2:] if n > 0 else ""

        length = len(binary)
        memo = [[[-1] * 2 for _ in range(2)] for _ in range(length)]
        return self.solve(binary, 0, True, 0, memo)

    def solve(self, num: str, pos: int, tight: bool, prevBit: int,
              memo: list[list[list[int]]]) -> int:
        if pos == len(num):
            return 1
        if memo[pos][tight][prevBit] != -1:
            return memo[pos][tight][prevBit]

        limit = int(num[pos]) if tight else 1
        result = 0

        for d in range(limit + 1):
            if d == 1 and prevBit == 1:
                continue  # no consecutive ones
            result += self.solve(num, pos + 1, tight and (d == limit), d, memo)

        memo[pos][tight][prevBit] = result
        return result
```

---

## Problem 5: Digit Sum (Count numbers where digit sum = S)

```python
# Count numbers in [0, num] with digit sum exactly S
def countDigitSum(num: str, targetSum: int) -> int:
    length = len(num)
    # memo[pos][tight][currentSum]
    memo = [[[-1] * (targetSum + 1) for _ in range(2)] for _ in range(length)]
    return solve(num, 0, True, 0, targetSum, memo)

def solve(num: str, pos: int, tight: bool, total: int, target: int,
          memo: list[list[list[int]]]) -> int:
    if total > target:
        return 0
    if pos == len(num):
        return 1 if total == target else 0
    if memo[pos][tight][total] != -1:
        return memo[pos][tight][total]

    limit = int(num[pos]) if tight else 9
    result = 0

    for d in range(limit + 1):
        result += solve(num, pos + 1, tight and (d == limit), total + d, target, memo)
    memo[pos][tight][total] = result
    return result
```

---

## Problem 6: Numbers With Repeated Digits (LC 1012)

**Problem**: Count numbers in [1, n] that have at least one repeated digit.
**Approach**: Total - count with all unique digits (complement counting)

```python
class Solution:
    def numDupDigitsAtMostN(self, n: int) -> int:
        return n - self.countUnique(n)

    def countUnique(self, n: int) -> int:
        num = str(n)
        length = len(num)
        count = 0

        # Numbers with fewer digits (all unique)
        for i in range(1, length):
            count += 9 * self.perm(9, i - 1)  # first digit 1-9, rest from remaining

        # Numbers with same number of digits, bounded by n
        used = set()
        for i in range(length):
            limit = int(num[i])
            for d in range(1 if i == 0 else 0, limit):
                if d in used:
                    continue
                count += self.perm(9 - i, length - i - 1)
            if limit in used:
                break
            used.add(limit)
            if i == length - 1:
                count += 1  # n itself
        return count

    def perm(self, n: int, r: int) -> int:
        result = 1
        for i in range(r):
            result *= (n - i)
        return result
```

---

## Problem 7: Count Integers With Even Digit Sum (LC 2180)

```python
class Solution:
    def countEven(self, num: int) -> int:
        s = str(num)
        length = len(s)
        # Count numbers [1, num] with even digit sum
        memo = [[[-1] * 37 for _ in range(2)] for _ in range(length)]
        return self.solve(s, 0, True, 0, True, memo)

    def solve(self, num: str, pos: int, tight: bool, total: int, leadingZero: bool,
              memo: list[list[list[int]]]) -> int:
        if pos == len(num):
            return 1 if (not leadingZero and total % 2 == 0) else 0
        if not tight and not leadingZero and memo[pos][0][total] != -1:
            return memo[pos][0][total]

        limit = int(num[pos]) if tight else 9
        result = 0
        for d in range(limit + 1):
            result += self.solve(num, pos + 1, tight and (d == limit),
                                 total + d, leadingZero and (d == 0), memo)
        if not tight and not leadingZero:
            memo[pos][0][total] = result
        return result
```

---

## Digit DP Framework Summary

### Required State Dimensions:
1. **pos**: Current digit position (always needed)
2. **tight**: Are we still bounded by the upper limit? (always needed)
3. **leading zero**: Have we started placing non-zero digits? (often needed)
4. **problem-specific**: digit sum, mask of used digits, last digit, remainder, etc.

### Common Extra States:
| Property | Extra State | Size |
|----------|-------------|------|
| Unique digits | bitmask of used digits | 2^10 |
| Digit sum | running sum | ~max_sum |
| Divisibility | number mod k | k |
| Consecutive constraint | last digit | 10 |
| Count of specific digit | count | len+1 |

### Tips:
- For range [L, R]: compute f(R) - f(L-1)
- Handle leading zeros carefully (they don't count as "used")
- Only memoize when NOT tight (tight states are unique, few calls)
- Complexity: O(pos * tight_states * extra_state * 10)
