# Basic String Manipulation Problems

## Problem 1: String to Integer (atoi) - LC 8

**Difficulty**: Medium  
**Key Concepts**: Parsing, overflow handling, state machine

### Problem
Implement `atoi` which converts a string to a 32-bit signed integer. Handle whitespace, optional sign, digits, and overflow.

### Approach
1. Skip leading whitespace
2. Handle optional sign (+/-)
3. Convert digits, checking for overflow before each multiplication/addition

### Solution

```python
class Solution:
    def myAtoi(self, s: str) -> int:
        INT_MAX, INT_MIN = 2**31 - 1, -2**31
        i, n = 0, len(s)

        # Step 1: Skip whitespace
        while i < n and s[i] == ' ':
            i += 1

        # Step 2: Handle sign
        sign = 1
        if i < n and s[i] in '+-':
            sign = -1 if s[i] == '-' else 1
            i += 1

        # Step 3: Convert digits with overflow check
        result = 0
        while i < n and s[i].isdigit():
            digit = ord(s[i]) - ord('0')

            # Overflow check BEFORE computation (kept for parity with C++; Python ints
            # never overflow, so clamping after the loop would also work)
            if (result > INT_MAX // 10 or
                    (result == INT_MAX // 10 and digit > INT_MAX % 10)):
                return INT_MAX if sign == 1 else INT_MIN

            result = result * 10 + digit
            i += 1

        return result * sign
```

### Complexity
- Time: O(n)
- Space: O(1)

### Key Interview Points
- Python ints never overflow, but in C++/Java the check `result > INT_MAX/10` must happen BEFORE `result * 10 + digit`
- 2**31 - 1 = 2147483647, -2**31 = -2147483648 (asymmetric)
- Follow-up: Implement as a state machine for cleaner code

---

## Problem 2: Integer to Roman - LC 12

**Difficulty**: Medium  
**Key Concepts**: Greedy, mapping

### Problem
Convert an integer (1 to 3999) to its Roman numeral representation.

### Approach
Greedy: use the largest possible Roman numeral symbols first. Include subtractive forms (IV, IX, XL, etc.) in the lookup table.

### Solution

```python
class Solution:
    def intToRoman(self, num: int) -> str:
        # Include subtractive forms in descending order
        value_symbols = [
            (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"),
            (100, "C"),  (90, "XC"),  (50, "L"),  (40, "XL"),
            (10, "X"),   (9, "IX"),   (5, "V"),   (4, "IV"),
            (1, "I"),
        ]

        result = []
        for value, symbol in value_symbols:
            while num >= value:
                result.append(symbol)
                num -= value
        return "".join(result)
```

### Complexity
- Time: O(1) - bounded by max value 3999
- Space: O(1)

### Key Interview Points
- The trick is including subtractive forms (4, 9, 40, 90, 400, 900) in the table
- Greedy works because each symbol's value is independent
- For Roman to Integer: scan right to left, subtract if current < next

---

## Problem 3: Reverse Words in a String - LC 151

**Difficulty**: Medium  
**Key Concepts**: Two pointers, string manipulation, in-place

### Problem
Given a string, reverse the order of words. Words are separated by spaces. Remove leading/trailing/extra spaces.

### Approach 1: Using stringstream (Clean interview solution)

```python
class Solution:
    def reverseWords(self, s: str) -> str:
        words = s.split()          # split() with no args splits on runs of whitespace (like `iss >> word`)
        words.reverse()
        return " ".join(words)
```

### Approach 2: O(1) extra space (follow-up)

```python
class Solution:
    # Python strings are immutable, so the "O(1) extra space" version works on a list of
    # characters (O(n) for the list itself; the in-place two-pass logic is what's being shown).
    def reverseWords(self, s: str) -> str:
        # Step 1: Reverse entire string
        s = list(s)
        s.reverse()

        n = len(s)
        write = 0  # position to write next character

        i = 0
        while i < n:
            if s[i] != ' ':
                # Add space between words
                if write != 0:
                    s[write] = ' '
                    write += 1

                # Copy word and reverse it
                j = i
                while j < n and s[j] != ' ':
                    s[write] = s[j]
                    write += 1
                    j += 1
                # Reverse the word we just wrote
                s[write - (j - i):write] = s[write - (j - i):write][::-1]
                i = j  # skip to end of word
            i += 1
        return "".join(s[:write])
```

### Complexity
- Approach 1: Time O(n), Space O(n)
- Approach 2: Time O(n), Space O(1)

### Key Interview Points
- The O(1) space approach: reverse all, then reverse each word
- Handle multiple spaces carefully
- Classic "reverse twice" pattern appears in many problems

---

## Problem 4: Zigzag Conversion - LC 6

**Difficulty**: Medium  
**Key Concepts**: Simulation, pattern recognition

### Problem
Write a string in a zigzag pattern on numRows rows, then read line by line.

### Approach
Instead of simulating, notice the pattern in indices:
- Row 0: indices 0, 2*(numRows-1), 4*(numRows-1), ...
- Row i (middle): indices i, 2*(numRows-1)-i, 2*(numRows-1)+i, ...
- Row numRows-1: indices numRows-1, 3*(numRows-1), 5*(numRows-1), ...

### Solution

```python
class Solution:
    def convert(self, s: str, numRows: int) -> str:
        if numRows == 1 or numRows >= len(s):
            return s

        result = []
        cycle = 2 * (numRows - 1)  # length of one full zigzag cycle

        for row in range(numRows):
            for i in range(row, len(s), cycle):
                result.append(s[i])  # downward character

                # Middle rows have an additional character in each cycle
                if 0 < row < numRows - 1:
                    mid = i + cycle - 2 * row
                    if mid < len(s):
                        result.append(s[mid])  # upward character
        return "".join(result)
```

### Complexity
- Time: O(n)
- Space: O(1) extra (output not counted)

### Key Interview Points
- The cycle length is `2 * (numRows - 1)`
- Middle rows have two characters per cycle
- Edge case: numRows = 1 (no zigzag)

---

## Problem 5: Count and Say - LC 38

**Difficulty**: Medium  
**Key Concepts**: Simulation, run-length encoding

### Problem
Generate the nth term of the "count and say" sequence: 1, 11, 21, 1211, 111221, ...

### Approach
Iteratively build each term by doing run-length encoding of the previous term.

### Solution

```python
class Solution:
    def countAndSay(self, n: int) -> str:
        current = "1"

        for _ in range(2, n + 1):
            nxt = []
            j = 0
            while j < len(current):
                ch = current[j]
                count = 0
                while j < len(current) and current[j] == ch:
                    j += 1
                    count += 1
                nxt.append(str(count) + ch)
            current = "".join(nxt)
        return current
```

### Complexity
- Time: O(2^n) in the worst case (each term can roughly double)
- Space: O(2^n) for storing the current term

### Key Interview Points
- Simple simulation problem - focus on clean implementation
- Run-length encoding is a common pattern
- The sequence grows exponentially

---

## Problem 6: Multiply Strings - LC 43

**Difficulty**: Medium  
**Key Concepts**: Math simulation, carry handling

### Problem
Multiply two non-negative integers represented as strings without using BigInteger libraries.

### Approach
Simulate grade-school multiplication:
- `num1[i] * num2[j]` contributes to position `i + j` and `i + j + 1` in the result

### Solution

```python
class Solution:
    def multiply(self, num1: str, num2: str) -> str:
        m, n = len(num1), len(num2)
        result = [0] * (m + n)

        # Multiply digit by digit
        for i in range(m - 1, -1, -1):
            for j in range(n - 1, -1, -1):
                mul = (ord(num1[i]) - ord('0')) * (ord(num2[j]) - ord('0'))
                p1, p2 = i + j, i + j + 1  # positions in result
                total = mul + result[p2]

                result[p2] = total % 10
                result[p1] += total // 10

        # Convert to string, skip leading zeros
        digits = []
        for digit in result:
            if not (not digits and digit == 0):
                digits.append(str(digit))
        return "".join(digits) or "0"          # (Python could also just do str(int(num1) * int(num2)))
```

### Complexity
- Time: O(m * n)
- Space: O(m + n)

### Key Interview Points
- Position mapping: `num1[i] * num2[j]` goes to `result[i+j]` and `result[i+j+1]`
- Handle carries in a separate pass or inline
- Edge case: "0" * anything = "0"
- This is essentially how hardware multipliers work

---

## Problem 7: Encode and Decode Strings - LC 271

**Difficulty**: Medium  
**Key Concepts**: Serialization, delimiter design

### Problem
Design an algorithm to encode a list of strings to a single string and decode it back.

### Approach
Use length-prefixed encoding: for each string, store its length followed by a delimiter, then the string itself. This handles any character in the strings.

### Solution

```python
class Codec:
    # Encodes a list of strings to a single string
    def encode(self, strs: list[str]) -> str:
        return "".join(str(len(s)) + "#" + s for s in strs)

    # Decodes a single string to a list of strings
    def decode(self, s: str) -> list[str]:
        result: list[str] = []
        i = 0
        while i < len(s):
            hash_pos = s.find('#', i)
            length = int(s[i:hash_pos])
            result.append(s[hash_pos + 1:hash_pos + 1 + length])
            i = hash_pos + 1 + length
        return result
```

### Complexity
- Time: O(n) for both encode and decode, where n = total characters
- Space: O(1) extra (output not counted)

### Key Interview Points
- Length-prefixed encoding is unambiguous for any character set
- Alternative: use escaping (e.g., escape the delimiter), but more complex
- This pattern is used in real protocols (HTTP chunked transfer, Protocol Buffers)
- Cannot use a simple delimiter because strings might contain any character

---

## Problem 8: Largest Number - LC 179

**Difficulty**: Medium  
**Key Concepts**: Custom comparator, sorting, string concatenation

### Problem
Given a list of non-negative integers, arrange them to form the largest number.

### Approach
Custom sort: compare two numbers by which concatenation order produces a larger result.

### Solution

```python
from functools import cmp_to_key

class Solution:
    def largestNumber(self, nums: list[int]) -> str:
        # Convert to strings
        strs = [str(num) for num in nums]

        # Custom comparator: a+b vs b+a
        def cmp(a: str, b: str) -> int:
            # "30" + "3" = "303" < "3" + "30" = "330"
            return -1 if a + b > b + a else (1 if a + b < b + a else 0)

        strs.sort(key=cmp_to_key(cmp))

        # Edge case: all zeros
        if strs[0] == "0":
            return "0"

        return "".join(strs)
```

### Complexity
- Time: O(n * k * log n) where k = average number length (comparison is O(k))
- Space: O(n * k)

### Key Interview Points
- The comparator `a+b > b+a` defines a valid total ordering (prove transitivity)
- Edge case: [0, 0] should return "0", not "00"
- Proof of correctness: if a+b > b+a and b+c > c+b, then a+c > c+a (transitive)
- Follow-up: Can you prove this comparator gives the globally optimal arrangement?

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| String to Integer | Overflow check before op | O(n) | O(1) |
| Integer to Roman | Greedy with value table | O(1) | O(1) |
| Reverse Words | Reverse twice / stringstream | O(n) | O(1)/O(n) |
| Zigzag Conversion | Cycle pattern recognition | O(n) | O(1) |
| Count and Say | Run-length encoding | O(2^n) | O(2^n) |
| Multiply Strings | Position-based multiplication | O(mn) | O(m+n) |
| Encode/Decode Strings | Length-prefixed encoding | O(n) | O(1) |
| Largest Number | Custom comparator sort | O(nk log n) | O(nk) |
