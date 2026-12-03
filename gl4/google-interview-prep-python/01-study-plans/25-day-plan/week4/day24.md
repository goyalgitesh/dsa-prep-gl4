# Day 24 (Fri Sep 4) — Parsing, Stack Simulation, String Ops — 5 problems

Concepts: `concepts/stack/03-expression-evaluation.md`, `concepts/strings/`

Today's five problems are LC 227, LC 394, LC 636, LC 8 and LC 68.

Parsing problems are lost on bookkeeping, not on algorithms. So each problem below names
its state variables first, and only then writes the loop.

## The four parsing skeletons

| Shape | Problem | State it carries |
|---|---|---|
| Flat expression, precedence handled by keeping the previous term | LC 227 | `completedSum`, `currentTerm`, `pendingOperator` |
| Nested structure, one stack frame per nesting level | LC 394, LC 636 | a stack of frames |
| Character by character with an overflow guard | LC 8 | `index`, `sign`, `magnitude` |
| Greedy packing into fixed-width lines | LC 68 | a word window plus the space split |

---

## Q1. Evaluate a spreadsheet formula bar · LC 227 — Basic Calculator II

**The problem (as an interviewer would say it)**
A spreadsheet lets a user type a formula such as `3+5*2-8/4`. The formula holds
non-negative whole numbers and the four operators, with spaces anywhere. There are no
brackets. Multiplication and division bind tighter than addition and subtraction, and
division throws away the fractional part. Return the value of the formula.

**Input / Output**
- Input: `expression`, a string of digits, the operators `+ - * /`, and spaces
- Output: the value of the expression as an `int`
- Constraints: 1 <= length <= 3·10^5, numbers in `[0, 2^31 - 1]`, the answer fits in `int`

**Example**
```
Input:  expression = " 3+5 / 2 "
Output: 5
Why:    5 / 2 truncates to 2, and 3 + 2 is 5.
```

**How to recognise it (under 2 minutes)**
- Four operators with precedence but no brackets -> no stack is needed.
- "no brackets" -> nothing can nest, so one pass with three variables is enough.
- `*` and `/` bind tighter -> apply them to the current term at once.
- `+` and `-` end the current term -> add it to the running sum and open a new one.

**The idea in plain words**
Keep two numbers. One is the sum of every term already finished. The other is the term
still open for multiplication and division. When a `*` or `/` arrives, change the open term
in place. When a `+` or `-` arrives, add the open term to the sum and start a new term with
the right sign. At the end, add the open term once more.

*Key insight:* precedence needs no stack here. Holding the previous term aside is exactly
what makes `*` and `/` bind tighter, and it keeps the space at O(1).

**Approach step by step**
1. Set `completedSum = 0`, `currentTerm = 0`, `pendingOperator = '+'`.
2. Skip spaces, then read one whole number with `readNumber`.
3. On `+`: add `currentTerm` to `completedSum`, then set `currentTerm` to the number.
4. On `-`: add `currentTerm` to `completedSum`, then set `currentTerm` to minus the number.
5. On `*` or `/`: change `currentTerm` in place and leave it open.
6. Read the next operator with `readOperator`, then return `completedSum + currentTerm`.

**Complexity**
- Time: O(n) because every character is read once.
- Space: O(1) because only three numbers are kept.

**Edge cases to say out loud**
- Spaces at the start, at the end, and between a number and its operator.
- Multi-digit numbers, so accumulate with `number * 10 + digit`.
- Division must truncate toward zero, but Python's `//` floors, so divide magnitudes and restore the sign.
- Only `currentTerm` can be negative, and it is divided whole, so truncation stays correct.
- Python ints never overflow, so no widening is needed (C++/Java: accumulate in `long`/`long long` and cast once).
- A single number with no operator -> the final add returns it.
- Division by zero is excluded by the constraints, so say you would throw.

**Python solution**
```python
class Solution:
    def calculate(self, expression: str) -> int:
        completed_sum = 0          # sum of every finished term (Python ints never overflow)
        current_term = 0           # the term still open for * and /
        pending_operator = '+'     # operator standing before the next number
        index = 0

        while index < len(expression):
            if expression[index] == ' ':
                index += 1
                continue

            number, index = self._read_number(expression, index)

            if pending_operator == '+':
                completed_sum += current_term
                current_term = number
            elif pending_operator == '-':
                completed_sum += current_term
                current_term = -number
            elif pending_operator == '*':
                current_term *= number                 # the term stays open
            elif pending_operator == '/':
                # Python's // floors toward negative infinity, but this problem
                # truncates toward zero, so divide magnitudes and restore the sign.
                quotient = abs(current_term) // number
                current_term = quotient if current_term >= 0 else -quotient

            pending_operator, index = self._read_operator(expression, index)

        return completed_sum + current_term   # the last term is never flushed

    @staticmethod
    def _read_number(expression: str, index: int) -> tuple[int, int]:
        number = 0
        while index < len(expression) and expression[index].isdigit():
            number = number * 10 + (ord(expression[index]) - ord('0'))
            index += 1
        return number, index

    # Skips spaces, then consumes the operator. Returns '+' when nothing is left.
    @staticmethod
    def _read_operator(expression: str, index: int) -> tuple[str, int]:
        while index < len(expression) and expression[index] == ' ':
            index += 1
        if index == len(expression):
            return '+', index
        return expression[index], index + 1
```

**State-wise dry run**
Input: `expression = " 3+5 / 2 "`

| Step | Number read | Operator applied | completedSum | currentTerm | Next operator | What happened |
|---|---|---|---|---|---|---|
| 1 | 3 | `+` | 0 | 3 | `+` | Flushed a zero term, opened the term 3 |
| 2 | 5 | `+` | 3 | 5 | `/` | Flushed 3 into the sum, opened the term 5 |
| 3 | 2 | `/` | 3 | 2 | none | 5 / 2 truncates to 2, and the term stays open |
| end | - | - | 3 | 2 | - | Loop ends, so add the open term |

Answer: **5**. The term stayed open across the `/`, which is how precedence is enforced
without a stack.

Second dry run, for truncation: `expression = "14-3/2"`

| Step | Number read | Operator applied | completedSum | currentTerm | Next operator | What happened |
|---|---|---|---|---|---|---|
| 1 | 14 | `+` | 0 | 14 | `-` | Opened the term 14 |
| 2 | 3 | `-` | 14 | -3 | `/` | Flushed 14, opened the term -3 |
| 3 | 2 | `/` | 14 | -1 | none | -3 / 2 is -1 when truncating toward zero (Python's `//` would give -2) |

Answer: **13**. Python would give -2 here, so the language's rounding rule matters.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 224 — Basic Calculator**: brackets and unary minus, but no `*` or `/`. The change is a sign stack: keep `result` and `sign`, push both on `(`, and on `)` set `result = poppedResult + poppedSign * result`. Nesting needs a stack, and precedence needs the previous-term trick, which is why the two problems use different machinery.
- **LC 772 — Basic Calculator III**: brackets and precedence together. Run this problem's loop recursively, calling itself on `(` and returning at `)`, with the index passed by reference.

---

## Q2. Expand a compressed template string · LC 394 — Decode String

### 45-min SIM — do this one as a full timed interview

**The problem (as an interviewer would say it)**
A template format compresses repeated text. A number followed by a bracketed block means
repeat that block that many times. Blocks can sit inside other blocks, and plain letters
can appear before, between, and after blocks. The input is always well formed. Return the
expanded text.

**Input / Output**
- Input: `encoded`, a string of lowercase letters, digits, and square brackets
- Output: the expanded string
- Constraints: 1 <= length <= 30, counts in `[1, 300]`, the output fits in memory

**Example**
```
Input:  encoded = "3[a2[c]]"
Output: "accaccacc"
Why:    the inner block gives "acc", and the outer block repeats it three times.
```

**How to recognise it (under 2 minutes)**
- A block can contain a block -> the structure can contain itself, so use a stack.
- Each frame must remember what was being built before the bracket opened.
- Digits can be multi-digit -> accumulate the count, do not read one character.
- The frame is a pair: the repeat count, and the text built so far.

**The idea in plain words**
Walk the characters. Letters go onto the text for the current level. A digit extends the
count being read. An opening bracket saves the count and the text built so far on a stack,
then clears both. A closing bracket pops that frame, repeats the current text, and glues it
after the saved text. What is left at the end is the answer.

**Approach step by step**
1. Keep `current` for the text at this level, `repeatCount` for the number being read, and a stack of frames.
2. Digit: `repeatCount = repeatCount * 10 + digit`.
3. Opening bracket: push `{repeatCount, current}`, then reset both.
4. Closing bracket: pop the frame, set `current = frame.textBefore + repeat(current, frame.repeatCount)`.
5. Letter: append it to `current`.
6. Return `current`.

**Complexity**
- Time: O(total output length) because every output character is written once.
- Space: O(output length + nesting depth), and the output is the honest bound here.

**Edge cases to say out loud**
- No brackets at all -> the input is returned unchanged.
- Multi-digit counts such as `100[leetcode]`.
- Nesting such as `3[a2[c]]`.
- Letters before, between, and after blocks, so a frame's saved text is often non-empty.
- An empty body such as `3[]` -> repeating nothing is harmless.
- Deep nesting -> the explicit stack cannot overflow the call stack, unlike recursion.
- Reserve capacity before repeating, or the repeated appends turn quadratic.

**Python solution**
```python
from typing import List


class Solution:
    def decodeString(self, encoded: str) -> str:
        frames: List[tuple[int, str]] = []   # one (repeat_count, text_before) frame per open bracket
        current = ""                         # text built at the current nesting level
        repeat_count = 0                     # the count being read, possibly multi-digit

        for symbol in encoded:
            if symbol.isdigit():
                repeat_count = repeat_count * 10 + (ord(symbol) - ord('0'))
            elif symbol == '[':
                frames.append((repeat_count, current))
                repeat_count = 0             # reset BOTH, or the frame leaks
                current = ""
            elif symbol == ']':
                frame_repeat_count, text_before = frames.pop()
                current = text_before + current * frame_repeat_count
            else:
                current += symbol

        return current
```

**State-wise dry run**
Input: `encoded = "3[a2[c]]"`

| Token | repeatCount | current | Stack after the token (bottom -> top) | What happened |
|---|---|---|---|---|
| `3` | 3 | `""` | empty | Count read, could still grow |
| `[` | 0 | `""` | (3, `""`) | Saved the empty prefix, reset both |
| `a` | 0 | `"a"` | (3, `""`) | Plain letter appended |
| `2` | 2 | `"a"` | (3, `""`) | Inner count read |
| `[` | 0 | `""` | (3, `""`), (2, `"a"`) | Saved `"a"`, reset both |
| `c` | 0 | `"c"` | (3, `""`), (2, `"a"`) | Plain letter appended |
| `]` | 0 | `"acc"` | (3, `""`) | Popped (2, `"a"`), so `"a"` plus `"c"` twice |
| `]` | 0 | `"accaccacc"` | empty | Popped (3, `""`), so `"acc"` three times |

Answer: **"accaccacc"**. The stack column shows one frame per open bracket, and it empties
exactly when the last block closes.

Second dry run: `encoded = "2[abc]3[cd]ef"`

| Token | repeatCount | current | Stack after the token | What happened |
|---|---|---|---|---|
| `2` | 2 | `""` | empty | Count read |
| `[` | 0 | `""` | (2, `""`) | Saved an empty prefix |
| `a` | 0 | `"a"` | (2, `""`) | Letter appended |
| `b` | 0 | `"ab"` | (2, `""`) | Letter appended |
| `c` | 0 | `"abc"` | (2, `""`) | Letter appended |
| `]` | 0 | `"abcabc"` | empty | Popped (2, `""`), so `"abc"` twice |
| `3` | 3 | `"abcabc"` | empty | Count read while the text is non-empty |
| `[` | 0 | `""` | (3, `"abcabc"`) | Saved a non-empty prefix |
| `c` | 0 | `"c"` | (3, `"abcabc"`) | Letter appended |
| `d` | 0 | `"cd"` | (3, `"abcabc"`) | Letter appended |
| `]` | 0 | `"abcabccdcdcd"` | empty | Popped, then `"cd"` three times |
| `e` | 0 | `"abcabccdcdcde"` | empty | Trailing letter |
| `f` | 0 | `"abcabccdcdcdef"` | empty | Trailing letter |

Answer: **"abcabccdcdcdef"**. Row 8 is the case that proves the frame must store the text
so far, because it is not empty there.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 726 — Number of Atoms**: the frame holds a map of element to count instead of a string. On `)` multiply the popped map by the trailing number and merge it into the parent. Output must be sorted, so use `map`.
- **LC 1087 — Brace Expansion**: the frame holds a set of options, and closing a brace takes a cartesian product. Recursive descent is the natural shape.

---

## Q3. Profiler that charges CPU to the right function · LC 636 — Exclusive Time of Functions

**The problem (as an interviewer would say it)**
A single-threaded profiler writes one log line each time a function starts or ends, with a
timestamp. Functions call each other, so the logs nest. A caller earns no time while its
callee is running. Timestamps name whole time units, so a function that ends at time 5 owned
unit 5. Return the time each function id owned by itself.

**Input / Output**
- Input: `functionCount`, and `logs` as strings shaped `id:start:time` or `id:end:time`
- Output: a list where slot `id` holds that function's exclusive time
- Constraints: 1 <= functionCount <= 100, up to 500 logs, timestamps up to 10^9, logs are ordered and well formed

**Example**
```
Input:  functionCount = 2
        logs = ["0:start:0","1:start:2","1:end:5","0:end:6"]
Output: [3,4]
Why:    function 0 owned units 0, 1 and 6, and function 1 owned units 2 to 5.
```

**How to recognise it (under 2 minutes)**
- Start and end lines that nest -> a call stack of ids.
- "exclusive" -> only the id on top of the stack is burning time.
- Every log line closes one accounting interval, so carry the interval's start.
- The nesting depth is what a stack tracks, and no other structure is needed.

**The idea in plain words**
Keep a stack of the ids currently running. Keep one integer holding the first time unit not
yet charged to anybody. Each log line closes the interval from that integer up to the log's
timestamp, and the top of the stack pays for it. Then push or pop, and move the integer
forward.

*Key insight:* a start at time `t` closes the half-open interval `[start, t)`, while an end
at time `t` closes the closed interval `[start, t]`. That is why the end case adds one, and
why the next interval begins at `t + 1`.

**Approach step by step**
1. Parse each line into an id, a start-or-end flag, and a timestamp.
2. On a start with a non-empty stack: charge `timestamp - intervalStart` to the top id.
3. On a start: push the new id, then set `intervalStart = timestamp`.
4. On an end: charge `timestamp - intervalStart + 1` to the top id.
5. On an end: pop the stack, then set `intervalStart = timestamp + 1`.

**Complexity**
- Time: O(L) for L log lines, plus the cost of parsing each line.
- Space: O(functionCount + depth) for the result and the stack.

**Edge cases to say out loud**
- One function with one start and one end -> `end - start + 1`.
- Recursion puts the same id on the stack twice, and the additive charging handles it.
- Two starts at consecutive timestamps -> the first charge can be zero, which is correct.
- An end at `t` followed by a start at `t + 1` -> the convention makes the arithmetic land exactly.
- Logs are ordered by time, and you would sort first if they were not.
- Ids can be multi-digit, so parse with `find` and `rfind` instead of single characters.
- Self-check: the charges must add up to the whole wall-clock span.

**Python solution**
```python
from typing import List


class Solution:
    def exclusiveTime(self, functionCount: int, logs: List[str]) -> List[int]:
        exclusive = [0] * functionCount
        running_stack: List[int] = []     # ids currently on the call stack
        interval_start = 0                # first time unit not charged to anybody yet

        for line in logs:
            function_id, is_start, timestamp = self._parse_log(line)

            if is_start:
                # the function on top ran over [interval_start, timestamp)
                if running_stack:
                    exclusive[running_stack[-1]] += timestamp - interval_start
                running_stack.append(function_id)
                interval_start = timestamp
            else:
                # an end at t means the function also owned the unit t itself
                exclusive[running_stack[-1]] += timestamp - interval_start + 1
                running_stack.pop()
                interval_start = timestamp + 1

        return exclusive

    @staticmethod
    def _parse_log(line: str) -> tuple[int, bool, int]:
        first_colon = line.find(':')
        last_colon = line.rfind(':')

        function_id = int(line[:first_colon])
        is_start = line[first_colon + 1] == 's'
        timestamp = int(line[last_colon + 1:])
        return function_id, is_start, timestamp
```

**State-wise dry run**
Input: `functionCount = 2`, `logs = ["0:start:0","1:start:2","1:end:5","0:end:6"]`

| Log line | Charge made | exclusive | intervalStart | Stack after (bottom -> top) | What happened |
|---|---|---|---|---|---|
| 0:start:0 | none | [0,0] | 0 | [0] | The stack was empty, so nobody was charged |
| 1:start:2 | id 0 gets 2 - 0 = 2 | [2,0] | 2 | [0,1] | Function 0 owned units 0 and 1 |
| 1:end:5 | id 1 gets 5 - 2 + 1 = 4 | [2,4] | 6 | [0] | Function 1 owned units 2 to 5 |
| 0:end:6 | id 0 gets 6 - 6 + 1 = 1 | [3,4] | 7 | empty | Function 0 came back and owned unit 6 |

Answer: **[3,4]**. The charges total 7, which is the whole span from unit 0 to unit 6, so
nothing was lost or double counted.

Second dry run, recursion with one id: `functionCount = 1`,
`logs = ["0:start:0","0:start:2","0:end:5","0:end:6"]`

| Log line | Charge made | exclusive | intervalStart | Stack after | What happened |
|---|---|---|---|---|---|
| 0:start:0 | none | [0] | 0 | [0] | Outer call begins |
| 0:start:2 | id 0 gets 2 - 0 = 2 | [2] | 2 | [0,0] | Same id sits on the stack twice |
| 0:end:5 | id 0 gets 5 - 2 + 1 = 4 | [6] | 6 | [0] | Inner call charged to the same slot |
| 0:end:6 | id 0 gets 6 - 6 + 1 = 1 | [7] | 7 | empty | Outer call finishes |

Answer: **[7]**. Recursion needs no special case, because every charge lands in the same
slot anyway.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 227 — Basic Calculator II** (above): the same single-pass accountant. The change is that the carried value is an open term, not an uncharged time interval.
- **LC 150 — Evaluate Reverse Polish Notation**: the same stack simulation. The change is that a frame holds one operand and there is no timestamp to carry. On an operator pop two values, and remember that the second pop is the left operand.

---

## Q4. Parse a numeric field from a messy export · LC 8 — String to Integer (atoi)

**The problem (as an interviewer would say it)**
A data import reads numbers out of a hand-edited text export. A field may hold leading
spaces, then an optional sign, then digits, then any trailing junk. Read the number at the
front and stop at the first character that is not a digit. If the number does not fit in a
32-bit signed integer, clamp it to the nearest limit. Fields with no digits give zero.

**Input / Output**
- Input: `text`, a string
- Output: the parsed value as an `int`, clamped to `[-2^31, 2^31 - 1]`
- Constraints: 0 <= length <= 200, any printable characters

**Example**
```
Input:  text = "  -042junk"
Output: -42
Why:    two spaces are skipped, the sign is read, leading zeros add nothing, and 'j' stops it.
```

**How to recognise it (under 2 minutes)**
- The prompt is a list of rules -> this is specification following, not an algorithm.
- Four phases in order: spaces, one sign, digits, clamp.
- "does not fit in a 32-bit integer" -> the only interesting part is the overflow guard.
- Python ints never overflow, but the result must clamp to 32 bits, so keep the guard before the multiply (it is mandatory in C++/Java).

**The idea in plain words**
Walk the four phases in order and never revisit one. Accumulate the magnitude one digit at a
time. Before each accumulation, ask whether the next step would leave the range, and clamp
if it would.

*Key insight:* `2**31 - 1` is 2147483647, so `(2**31 - 1) // 10` is 214748364 and `(2**31 - 1) % 10`
is 7. A magnitude above that quotient always overflows. A magnitude equal to it overflows
only when the digit exceeds that remainder.

**Approach step by step**
1. Skip leading spaces only, not tabs or newlines.
2. Read at most one `+` or `-` and record the sign.
3. For each digit: if `wouldOverflow`, return `2**31 - 1` or `-2**31` by sign.
4. Otherwise set `magnitude = magnitude * 10 + digit` and advance.
5. Stop at the first non-digit and return `sign * magnitude`.

**Complexity**
- Time: O(n) because every character is looked at once.
- Space: O(1) because only counters are kept.

**Edge cases to say out loud**
- Empty string, or all spaces -> 0.
- A sign with no digits, such as `"-"` or `"+-12"` -> 0, and only one sign is allowed.
- Leading zeros such as `"0032"` -> 32.
- Trailing junk such as `"4193 with words"` -> 4193, and leading junk gives 0.
- Overflow in both directions -> `2**31 - 1` and `-2**31`.
- `"2147483647"` and `"-2147483648"` must not clamp wrongly.
- A dot or an `e` is not special, so `"3.14"` gives 3.
- Never negate `INT_MIN` in C++/Java, because that value has no positive counterpart in `int`. (Not an issue for Python ints.)

**Python solution**
```python
INT_MAX = 2**31 - 1
INT_MIN = -2**31


class Solution:
    def myAtoi(self, text: str) -> int:
        index = self._skip_leading_spaces(text, 0)
        sign, index = self._read_sign(text, index)

        magnitude = 0
        while index < len(text) and text[index].isdigit():
            digit = ord(text[index]) - ord('0')
            if self._would_overflow(magnitude, digit):
                return INT_MAX if sign == 1 else INT_MIN      # clamp, per the spec
            magnitude = magnitude * 10 + digit
            index += 1

        return sign * magnitude

    @staticmethod
    def _skip_leading_spaces(text: str, index: int) -> int:
        while index < len(text) and text[index] == ' ':
            index += 1
        return index

    @staticmethod
    def _read_sign(text: str, index: int) -> tuple[int, int]:
        if index < len(text) and text[index] in '+-':
            return (-1 if text[index] == '-' else 1), index + 1
        return 1, index

    # INT_MAX is 2147483647, so INT_MAX // 10 is 214748364 and INT_MAX % 10 is 7.
    # Python ints never overflow, so this guard is only needed to clamp to the
    # 32-bit range the problem asks for (in C++/Java it must run BEFORE the multiply).
    @staticmethod
    def _would_overflow(magnitude: int, digit: int) -> bool:
        if magnitude > INT_MAX // 10:
            return True
        return magnitude == INT_MAX // 10 and digit > INT_MAX % 10
```

The guard is conservative by one value for negatives. `"-2147483648"` trips it and returns
`INT_MIN`, which is the right answer anyway. For an exact version, accumulate the
whole number as a Python int (no overflow) and clamp against a sign-aware limit.

**State-wise dry run**
Input: `text = "  -042junk"`

| Step | index | Character | sign | magnitude | What happened |
|---|---|---|---|---|---|
| 1 | 0 | space | +1 | 0 | Leading space skipped |
| 2 | 1 | space | +1 | 0 | Leading space skipped |
| 3 | 2 | `-` | -1 | 0 | The single sign is consumed |
| 4 | 3 | `0` | -1 | 0 | A leading zero adds nothing |
| 5 | 4 | `4` | -1 | 4 | First significant digit |
| 6 | 5 | `2` | -1 | 42 | Second digit |
| 7 | 6 | `j` | -1 | 42 | Not a digit, so parsing stops |

Answer: **-42**, which is the sign times the magnitude.

Second dry run, the overflow path: `text = "91283472332"`

| Digit | magnitude before | Above 214748364? | magnitude after | What happened |
|---|---|---|---|---|
| 9 | 0 | no | 9 | Safe |
| 1 | 9 | no | 91 | Safe |
| 2 | 91 | no | 912 | Safe |
| 8 | 912 | no | 9128 | Safe |
| 3 | 9128 | no | 91283 | Safe |
| 4 | 91283 | no | 912834 | Safe |
| 7 | 912834 | no | 9128347 | Safe |
| 2 | 9128347 | no | 91283472 | Safe |
| 3 | 91283472 | no | 912834723 | Still below the limit |
| 3 | 912834723 | **yes** | - | Guard fires before the multiply, so clamp |

Answer: **2147483647**, which is `2**31 - 1`. The guard stopped the accumulation before the value passed 32 bits, because the
guard ran first.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 7 — Reverse Integer**: the same guard while building the reversed number, returning 0 instead of clamping. Keep the sign inside the accumulator and check both bounds, and never negate `INT_MIN` first (a fixed-width-int concern; Python ints cannot overflow).
- **LC 29 — Divide Two Integers**: the same overflow discipline plus bit-shift doubling. Double the divisor while it fits, subtract, and accumulate the quotient. The one special case is `-2**31 / -1`, which exceeds 32 bits and must return `2**31 - 1`.
- **LC 165 — Compare Version Numbers**: split both strings on dots and compare numerically, treating a missing part as zero. Leading zeros must not matter, and a part can reach 2^31 - 1, which `int(...)` in Python parses without overflow.
- **LC 468 — Validate IP Address**: pure rule checking. IPv4 is four dotted parts of one to three digits, no leading zero unless the part is `"0"`, each at most 255. IPv6 is eight colon parts of one to four hex digits, with no compression allowed here.

---

## Q5. Lay out a justified newspaper column · LC 68 — Text Justification

**The problem (as an interviewer would say it)**
A typesetter fills a column of fixed width with words in order. Pack as many words onto a
line as fit, with at least one space between them. Then stretch the gaps so the line is
exactly the column width. When the spaces do not divide evenly, the left gaps get the
extra ones. The last line, and any line holding a single word, is left aligned and padded with
spaces on the right.

**Input / Output**
- Input: `words`, a list of non-empty words, and `maxWidth`
- Output: a list of lines, each exactly `maxWidth` characters
- Constraints: 1 <= words <= 300, each word 1 to 20 characters, 1 <= maxWidth <= 100, every word fits on a line

**Example**
```
Input:  words = ["This","is","an","example","of","text","justification."], maxWidth = 16
Output: ["This    is    an", "example  of text", "justification.  "]
Why:    line 2 has three leftover spaces over two gaps, so the left gap gets the extra one.
```

**How to recognise it (under 2 minutes)**
- "as many words as fit" -> greedy packing, and no lookahead is needed.
- "exactly the column width" -> a separate arithmetic step for the spaces.
- "extra spaces to the left" -> a remainder split, not a rounding choice.
- Two special lines are called out, so handle them before the division.

**The idea in plain words**
Do two independent jobs. First decide which words go on the line, by adding words while the
width with single spaces still fits. Then decide how wide each gap is. The leftover spaces
divide across the gaps, and the remainder gives one extra space to the leftmost gaps.

*Key insight:* the last line and a single-word line have no gaps to stretch. Handling them
first is also what stops a divide by zero.

**Approach step by step**
1. `packLine`: start with one word, then add words while `width + 1 + nextWord <= maxWidth`.
2. If the line ends the input, or holds one word, build it left aligned and pad the right.
3. Otherwise count the letters on the line and subtract from `maxWidth` to get the spaces to give.
4. `baseSpaces = spacesToGive / gapCount` and `widerGaps = spacesToGive % gapCount`.
5. Give the first `widerGaps` gaps one extra space, then join the words.
6. Continue from the first word not packed.

**Complexity**
- Time: O(total characters) because each word is packed once and written once.
- Space: O(1) beyond the output lines.

**Edge cases to say out loud**
- A line with one word -> left aligned and padded, whether or not it is the last line.
- The last line -> single spaces, then padding on the right.
- Zero gaps must never reach the modulo, or the program divides by zero.
- Every line must be exactly `maxWidth` characters, which is the best self-check here.
- One word in total -> one padded line.
- Spaces that do not divide evenly -> the leftmost gaps are the wider ones.
- Every word fits on a line by the constraints, and it is worth confirming.

**Python solution**
```python
from typing import List


class Solution:
    def fullJustify(self, words: List[str], maxWidth: int) -> List[str]:
        lines: List[str] = []
        word_count = len(words)
        first = 0

        while first < word_count:
            after_last = self._pack_line(words, first, maxWidth)
            is_last_line = after_last == word_count
            one_word_only = after_last - first == 1

            if is_last_line or one_word_only:
                lines.append(self._left_aligned(words, first, after_last, maxWidth))
            else:
                lines.append(self._fully_justified(words, first, after_last, maxWidth))

            first = after_last

        return lines

    # Returns one past the last word that fits on the line starting at `first`.
    @staticmethod
    def _pack_line(words: List[str], first: int, max_width: int) -> int:
        after_last = first + 1
        width_with_single_spaces = len(words[first])

        while after_last < len(words):
            # the + 1 is the one space this next word must be preceded by
            grown_width = width_with_single_spaces + 1 + len(words[after_last])
            if grown_width > max_width:
                break
            width_with_single_spaces = grown_width
            after_last += 1

        return after_last

    @staticmethod
    def _letter_count(words: List[str], first: int, after_last: int) -> int:
        return sum(len(words[i]) for i in range(first, after_last))

    @staticmethod
    def _left_aligned(words: List[str], first: int, after_last: int, max_width: int) -> str:
        line = " ".join(words[first:after_last])
        return line + " " * (max_width - len(line))

    @classmethod
    def _fully_justified(cls, words: List[str], first: int, after_last: int, max_width: int) -> str:
        gap_count = after_last - first - 1                       # at least one here
        spaces_to_give = max_width - cls._letter_count(words, first, after_last)
        base_spaces = spaces_to_give // gap_count
        wider_gaps = spaces_to_give % gap_count                  # these gaps get one extra

        parts = [words[first]]
        for gap in range(gap_count):
            gap_width = base_spaces + (1 if gap < wider_gaps else 0)
            parts.append(" " * gap_width)
            parts.append(words[first + 1 + gap])
        return "".join(parts)
```

**State-wise dry run**
Input: `words = ["This","is","an","example","of","text","justification."]`, `maxWidth = 16`.
A middle dot stands for a space in the output column.

| Line | Words packed | Letters | Spaces to give | baseSpaces | widerGaps | Output | What happened |
|---|---|---|---|---|---|---|---|
| 1 | This, is, an | 8 | 8 | 4 | 0 | `This····is····an` | Even split, so both gaps are four wide |
| 2 | example, of, text | 13 | 3 | 1 | 1 | `example··of·text` | One leftover space goes to the left gap |
| 3 | justification. | 14 | - | - | - | `justification.··` | Last line, so left aligned then padded |

Answer: **three lines of exactly 16 characters each**. Line 2 is the row that proves extra
spaces go to the left.

Second dry run, the packing decision for line 1:

| Candidate word | Width with single spaces if taken | Fits in 16? | Decision | What happened |
|---|---|---|---|---|
| This | 4 | yes | take | The first word always goes on the line |
| is | 4 + 1 + 2 = 7 | yes | take | One space plus two letters still fits |
| an | 7 + 1 + 2 = 10 | yes | take | Still fits |
| example | 10 + 1 + 7 = 18 | no | stop | Over the width, so line 1 closes here |

Answer: **line 1 holds three words**, and the same test then restarts at `"example"`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 443 — String Compression**: one read pointer and one write pointer in place. A run of length one writes no digit, and multi-digit counts are written digit by digit.
- **LC 151 — Reverse Words in a String**: reverse the whole string, reverse each word, then squeeze the spaces with a write pointer. That gives O(1) extra space on a mutable input.
- **LC 6 — Zigzag Conversion**: do not build the grid. Append each character to `rows[current]` while bouncing `current` between the ends. When there is one row, return the input unchanged.
- **LC 12 — Integer to Roman**: a descending table of the thirteen value and symbol pairs, including 900, 400, 90, 40, 9 and 4, plus greedy subtraction. The table is the algorithm.
- **LC 38 — Count and Say**: run-length encode the previous term, repeated n minus one times. The only trap is building each term in one pass.
- **LC 43 — Multiply Strings**: schoolbook multiplication into an int array of size m plus n, where digit `i` times digit `j` lands at `i + j` and `i + j + 1`. Carry afterwards and strip leading zeros. Either input being `"0"` returns `"0"`.

---

## Short brief — LC 166 — Fraction to Recurring Decimal

**Why it is here:** the algorithm is long division, which is easy. The three traps are the
interview.

**The idea:** emit the integer part, then loop on the remainder. Multiply the remainder by
ten, emit the quotient digit, and take the remainder again. A remainder you have seen before
means the digits repeat from the position where you first saw it. So map each remainder to
its position in the output, and wrap that suffix in brackets.

**The three traps**
1. Sign. Take it from the two signs before you take magnitudes, and handle a zero numerator first, or you print `"-0"`.
2. `INT_MIN`. Python's `abs` is safe on it, but in C++/Java promote both operands to a 64-bit type before taking absolute values, because `abs(INT_MIN)` overflows `int`.
3. The map stores a position in the output string, not a digit.

```python
def fraction_to_decimal(numerator: int, denominator: int) -> str:
    if numerator == 0:
        return "0"                                           # trap 1: avoid "-0"

    result = ""
    is_negative = (numerator < 0) != (denominator < 0)
    if is_negative:
        result += '-'

    # trap 2: take magnitudes only after the sign is recorded
    # (Python ints do not overflow, so abs(INT_MIN) is safe here)
    top = abs(numerator)
    bottom = abs(denominator)

    result += str(top // bottom)
    remainder = top % bottom
    if remainder == 0:
        return result                                        # it divides exactly

    result += '.'
    position_of_remainder: dict[int, int] = {}               # trap 3: a POSITION
    while remainder != 0:
        if remainder in position_of_remainder:               # the cycle starts there
            pos = position_of_remainder[remainder]
            result = result[:pos] + "(" + result[pos:]
            result += ')'
            break
        position_of_remainder[remainder] = len(result)       # where this digit lands
        remainder *= 10
        result += str(remainder // bottom)
        remainder %= bottom
    return result
```

**State-wise dry run**
Input: `numerator = 2`, `denominator = 3`

| Step | remainder | result so far | positionOfRemainder | What happened |
|---|---|---|---|---|
| 1 | 2 | `"0."` | {} | Integer part is 0, remainder is 2 |
| 2 | 2 | `"0."` | {2: 2} | Remainder 2 is new, and its digit lands at position 2 |
| 3 | 2 | `"0.6"` | {2: 2} | 20 / 3 is 6, and 20 % 3 is 2 again |
| 4 | 2 | `"0.(6)"` | {2: 2} | Remainder 2 repeats, so bracket from position 2 |

Answer: **"0.(6)"**. Other checks: `4 / 333` gives `"0.(012)"`, `1 / 2` gives `"0.5"`, and
`-50 / 8` gives `"-6.25"`.

---

## 60-second recap

| Problem | The one thing to remember |
|---|---|
| **LC 227 — Basic Calculator II** | Keep the previous term. `+` and `-` flush `currentTerm` into `completedSum`, while `*` and `/` change the open term in place. Return `completedSum + currentTerm`, because the last term is never flushed. Python ints never overflow, and remember that Python's `//` floors, so truncate toward zero by hand. |
| **LC 394 — Decode String** | One stack frame per open bracket, holding the count and the text so far. `[` resets both the count and the text. `]` pops and glues. Counts are multi-digit, and the complexity is measured in output length. |
| **LC 636 — Exclusive Time** | Stack of ids plus one `intervalStart`. A start charges `t - intervalStart`, then sets `intervalStart = t`. An end charges `t - intervalStart + 1`, then sets `intervalStart = t + 1`. The charges must total the wall-clock span. |
| **LC 8 — String to Integer** | Four phases: spaces, one sign, digits, clamp. The guard is `magnitude > (2**31 - 1) // 10`, or equal with `digit > (2**31 - 1) % 10`. It runs before the multiply, as it must in fixed-width languages. A sign with no digits gives 0. |
| **LC 68 — Text Justification** | Pack while `width + 1 + nextWord <= maxWidth`. Then `spacesToGive = maxWidth - letters`, `baseSpaces = spacesToGive / gapCount`, and the first `spacesToGive % gapCount` gaps get one extra. The last line and a single-word line skip the division. |
| **LC 166 — Fraction to Recurring Decimal** | Long division plus a dict from remainder to output position. Sign before magnitudes, `abs` is safe on `INT_MIN` in Python, and a zero numerator first. |
| **Follow-ups** | LC 224 and LC 772 extend LC 227. LC 150 is the plain operand stack. LC 7, LC 29, LC 165 and LC 468 share LC 8's discipline. LC 443, LC 151, LC 6, LC 12, LC 38 and LC 43 are the string-operations set. |
