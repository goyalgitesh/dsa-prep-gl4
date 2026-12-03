# Parsing Problems

## Problem 1: Basic Calculator II - LC 227

**Difficulty**: Medium  
**Key Concepts**: Stack-based evaluation, operator precedence

### Problem
Implement a basic calculator to evaluate a string expression with +, -, *, / and non-negative integers. Integer division truncates toward zero.

### Approach
Use a stack to handle operator precedence. When we see * or /, compute immediately. For + and -, push to stack and sum at the end.

### Solution

```python
class Solution:
    def calculate(self, s: str) -> int:
        stk: list[int] = []
        num = 0
        op = '+'  # previous operator

        for i, c in enumerate(s):
            if c.isdigit():
                num = num * 10 + (ord(c) - ord('0'))

            # Process when we hit an operator or end of string
            if (not c.isdigit() and c != ' ') or i == len(s) - 1:
                if op == '+':
                    stk.append(num)
                elif op == '-':
                    stk.append(-num)
                elif op == '*':
                    stk.append(stk.pop() * num)
                elif op == '/':
                    top = stk.pop()
                    # C++ division truncates toward zero; Python // floors, so use int(top / num)
                    # semantics via abs() to stay exact for big values
                    q = abs(top) // abs(num)
                    stk.append(q if (top < 0) == (num < 0) else -q)
                op = c
                num = 0

        return sum(stk)
```

### O(1) Space Solution (No Stack)

```python
class Solution:
    def calculate(self, s: str) -> int:
        result = last_num = num = 0
        op = '+'

        for i, c in enumerate(s):
            if c.isdigit():
                num = num * 10 + (ord(c) - ord('0'))
            if (not c.isdigit() and c != ' ') or i == len(s) - 1:
                if op == '+':
                    result += last_num
                    last_num = num
                elif op == '-':
                    result += last_num
                    last_num = -num
                elif op == '*':
                    last_num *= num
                elif op == '/':
                    # truncate toward zero like C++ (Python // would floor negatives)
                    q = abs(last_num) // abs(num)
                    last_num = q if (last_num < 0) == (num < 0) else -q
                op = c
                num = 0
        return result + last_num
```

### Complexity
- Time: O(n)
- Space: O(n) with stack, O(1) without

### Key Interview Points
- Track the PREVIOUS operator, not the current one
- Handle end of string as a trigger to process the last number
- For Basic Calculator I (with parentheses): use recursion or explicit stack for nested expressions
- Follow-up: Basic Calculator III combines all operators + parentheses

---

## Problem 2: Decode String - LC 394

**Difficulty**: Medium  
**Key Concepts**: Stack, recursion, nested structures

### Problem
Decode encoded string: `3[a2[c]]` -> `accaccacc`

### Approach
Use a stack to handle nested brackets. When we see `]`, pop and repeat the string.

### Solution (Stack-based)

```python
class Solution:
    def decodeString(self, s: str) -> str:
        str_stack: list[str] = []
        num_stack: list[int] = []
        current: list[str] = []
        num = 0

        for c in s:
            if c.isdigit():
                num = num * 10 + (ord(c) - ord('0'))
            elif c == '[':
                str_stack.append("".join(current))
                num_stack.append(num)
                current = []
                num = 0
            elif c == ']':
                prev = str_stack.pop()
                repeat = num_stack.pop()
                expanded = "".join(current) * repeat
                current = [prev + expanded]
            else:
                current.append(c)
        return "".join(current)
```

### Solution (Recursive)

```python
class Solution:
    def decodeString(self, s: str) -> str:
        i = 0

        def decode() -> str:
            nonlocal i
            result = []
            while i < len(s) and s[i] != ']':
                if s[i].isdigit():
                    num = 0
                    while i < len(s) and s[i].isdigit():
                        num = num * 10 + (ord(s[i]) - ord('0'))
                        i += 1
                    i += 1  # skip '['
                    nested = decode()
                    i += 1  # skip ']'
                    result.append(nested * num)
                else:
                    result.append(s[i])
                    i += 1
            return "".join(result)

        return decode()
```

### Complexity
- Time: O(output length) - each character in the output is produced once
- Space: O(nesting depth) for stack/recursion

### Key Interview Points
- Stack approach: push context when entering `[`, pop when exiting `]`
- Recursive approach: cleaner but harder to get the index management right
- Pass index by reference in recursive solution
- Numbers can be multi-digit (e.g., `100[a]`)

---

## Problem 3: Sort Characters By Frequency - LC 451

**Difficulty**: Medium  
**Key Concepts**: Frequency counting, bucket sort

### Problem
Sort characters in a string by frequency (descending). Characters with equal frequency can be in any order.

### Approach
Count frequencies, then sort by frequency. Bucket sort gives O(n) time.

### Solution (Bucket Sort)

```python
from collections import Counter

class Solution:
    def frequencySort(self, s: str) -> str:
        # Count frequency
        freq = Counter(s)

        # Bucket sort: bucket[i] = characters that appear i times
        max_freq = max(freq.values(), default=0)

        buckets: list[list[str]] = [[] for _ in range(max_freq + 1)]
        for c, f in freq.items():
            buckets[f].append(c)

        # Build result from highest frequency bucket down
        result = []
        for i in range(max_freq, 0, -1):
            for c in buckets[i]:
                result.append(c * i)  # append character i times
        return "".join(result)
```

### Solution (Priority Queue - simpler but O(n log n))

```python
import heapq
from collections import Counter

class Solution:
    def frequencySort(self, s: str) -> str:
        freq = Counter(s)

        # Sort by frequency (heapq is a min-heap: negate the count for max-heap behavior)
        pq = [(-f, c) for c, f in freq.items()]
        heapq.heapify(pq)

        result = []
        while pq:
            f, c = heapq.heappop(pq)
            result.append(c * -f)
        return "".join(result)
```

### Complexity
- Bucket Sort: Time O(n), Space O(n)
- Priority Queue: Time O(n log k), Space O(n) where k = unique characters

### Key Interview Points
- Bucket sort is optimal here since max bucket index = n
- Case sensitive: 'a' and 'A' are different characters
- This is a good warm-up problem to show bucket sort knowledge

---

## Problem 4: Longest Absolute File Path - LC 388

**Difficulty**: Medium  
**Key Concepts**: Stack-based parsing, level tracking

### Problem
Given a string representing a file system in a format like `"dir\n\tsubdir1\n\t\tfile.ext"`, find the longest absolute path to a file.

### Approach
Track the cumulative path length at each depth level using a stack or hash map.

### Solution

```python
from collections import defaultdict

class Solution:
    def lengthLongestPath(self, input: str) -> int:
        # path_len[depth] = cumulative path length at that depth (including '/')
        path_len: dict[int, int] = defaultdict(int)
        path_len[-1] = 0  # base case: before root

        max_len = 0

        for line in input.split('\n'):
            # Count depth (number of leading tabs)
            depth = 0
            while depth < len(line) and line[depth] == '\t':
                depth += 1

            name = line[depth:]

            if '.' in name:
                # It's a file
                max_len = max(max_len, path_len[depth - 1] + len(name))
            else:
                # It's a directory
                path_len[depth] = path_len[depth - 1] + len(name) + 1  # +1 for '/'
        return max_len
```

### Complexity
- Time: O(n) where n = length of input string
- Space: O(d) where d = maximum depth

### Key Interview Points
- The '\t' character gives the depth level
- A "file" is identified by having a '.' in its name
- We only care about the cumulative length, not the actual path
- The hash map implicitly "pops" deeper entries when we encounter shallower ones
- Edge case: no files at all -> return 0

---

## Problem 5: Integer to English Words - LC 273

**Difficulty**: Hard  
**Key Concepts**: Recursive decomposition, number chunking

### Problem
Convert a non-negative integer to its English words representation (e.g., 1234567 -> "One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven").

### Approach
Process number in groups of three digits (thousands, millions, billions). Recursively convert each group.

### Solution

```python
class Solution:
    ones = ["", "One", "Two", "Three", "Four", "Five", "Six",
            "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
            "Thirteen", "Fourteen", "Fifteen", "Sixteen",
            "Seventeen", "Eighteen", "Nineteen"]
    tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty",
            "Sixty", "Seventy", "Eighty", "Ninety"]
    thousands = ["", "Thousand", "Million", "Billion"]

    def numberToWords(self, num: int) -> str:
        if num == 0:
            return "Zero"
        return self._helper(num)

    def _helper(self, num: int) -> str:
        result = ""
        group_idx = 0

        while num > 0:
            group = num % 1000
            if group != 0:
                group_str = self._convert_group(group)
                if self.thousands[group_idx]:
                    group_str += " " + self.thousands[group_idx]
                if result:
                    result = group_str + " " + result
                else:
                    result = group_str
            num //= 1000
            group_idx += 1
        return result

    def _convert_group(self, num: int) -> str:
        if num == 0:
            return ""
        if num < 20:
            return self.ones[num]
        if num < 100:
            result = self.tens[num // 10]
            if num % 10 != 0:
                result += " " + self.ones[num % 10]
            return result
        # num >= 100
        result = self.ones[num // 100] + " Hundred"
        if num % 100 != 0:
            result += " " + self._convert_group(num % 100)
        return result
```

### Complexity
- Time: O(1) - bounded number of operations for 32-bit integers
- Space: O(1)

### Key Interview Points
- Handle special cases: 0, teens (11-19 are irregular)
- Process in chunks of 3 digits
- No leading/trailing/double spaces
- Max value: 2,147,483,647 = "Two Billion ..."
- This is a detail-heavy problem - be methodical about edge cases

---

## Problem 6: Text Justification - LC 68

**Difficulty**: Hard  
**Key Concepts**: Greedy packing, space distribution

### Problem
Format text into lines of maxWidth. Each line should be fully justified (left and right aligned) by distributing extra spaces evenly. The last line is left-justified.

### Approach
1. Greedily pack words into lines
2. For each line (except last): distribute spaces evenly between words
3. Last line: left-justify with single spaces

### Solution

```python
class Solution:
    def fullJustify(self, words: list[str], maxWidth: int) -> list[str]:
        result: list[str] = []
        i, n = 0, len(words)

        while i < n:
            # Step 1: Determine how many words fit on this line
            line_len = len(words[i])
            j = i + 1
            while j < n and line_len + 1 + len(words[j]) <= maxWidth:
                line_len += 1 + len(words[j])
                j += 1

            num_words = j - i

            # Step 2: Build the line
            if j == n or num_words == 1:
                # Last line or single word: left-justify
                line = " ".join(words[i:j])
                line += " " * (maxWidth - len(line))  # pad right
            else:
                # Middle line: distribute spaces evenly
                gaps = num_words - 1
                chars_len = line_len - (num_words - 1)  # total chars without any spaces
                total_space = maxWidth - chars_len
                space_per_gap = total_space // gaps
                extra_spaces = total_space % gaps  # first 'extra_spaces' gaps get one more

                parts = []
                for k in range(i, j):
                    if k > i:
                        spaces = space_per_gap + (1 if k - i <= extra_spaces else 0)
                        parts.append(" " * spaces)
                    parts.append(words[k])
                line = "".join(parts)

            result.append(line)
            i = j
        return result
```

### Complexity
- Time: O(n) where n = total characters in all words
- Space: O(maxWidth) per line

### Key Interview Points
- Three cases: single word, last line, middle line
- Extra spaces go to LEFT gaps first (distribute left to right)
- Single word on a line: pad with spaces on the right
- This problem is purely about careful implementation - no tricky algorithms
- Common follow-up: What if we want to minimize "raggedness" (DP solution)?

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| Basic Calculator II | Stack with operator precedence | O(n) | O(n)/O(1) |
| Decode String | Stack or recursion for nesting | O(output) | O(depth) |
| Sort Characters by Frequency | Bucket sort | O(n) | O(n) |
| Longest Absolute File Path | Level tracking with map | O(n) | O(d) |
| Integer to English Words | Chunk-by-1000 decomposition | O(1) | O(1) |
| Text Justification | Greedy packing + space distribution | O(n) | O(maxWidth) |
