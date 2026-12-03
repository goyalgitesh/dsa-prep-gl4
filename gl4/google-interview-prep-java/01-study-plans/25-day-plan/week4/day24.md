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
- Division truncates toward zero in Java, which is what this problem wants.
- Only `currentTerm` can be negative, and it is divided whole, so truncation stays correct.
- Intermediate values can leave `int` range, so accumulate in `long` and cast once.
- A single number with no operator -> the final add returns it.
- Division by zero is excluded by the constraints, so say you would throw.

**Java solution**
```java
class Solution {
    private int index;     // scan position shared by the helpers

    public int calculate(String expression) {
        long completedSum = 0;    // sum of every finished term
        long currentTerm = 0;     // the term still open for * and /
        char pendingOperator = '+';    // operator standing before the next number
        index = 0;

        while (index < expression.length()) {
            if (expression.charAt(index) == ' ') { ++index; continue; }

            final long number = readNumber(expression);

            switch (pendingOperator) {
                case '+': completedSum += currentTerm; currentTerm =  number; break;
                case '-': completedSum += currentTerm; currentTerm = -number; break;
                case '*': currentTerm *= number; break;    // the term stays open
                case '/': currentTerm /= number; break;    // Java truncates toward zero
            }

            pendingOperator = readOperator(expression);
        }

        return (int) (completedSum + currentTerm);   // the last term is never flushed
    }

    private long readNumber(String expression) {
        long number = 0;
        while (index < expression.length() && Character.isDigit(expression.charAt(index))) {
            number = number * 10 + (expression.charAt(index) - '0');
            ++index;
        }
        return number;
    }

    // Skips spaces, then consumes the operator. Returns '+' when nothing is left.
    private char readOperator(String expression) {
        while (index < expression.length() && expression.charAt(index) == ' ') ++index;
        if (index == expression.length()) return '+';
        return expression.charAt(index++);
    }
}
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
| 3 | 2 | `/` | 14 | -1 | none | -3 / 2 is -1 in Java, rounding toward zero |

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

**Java solution**
```java
class Solution {
    private static class Frame {
        final int repeatCount;     // how many times the inner text repeats
        final String textBefore;   // text built before this bracket opened
        Frame(int repeatCount, String textBefore) {
            this.repeatCount = repeatCount;
            this.textBefore = textBefore;
        }
    }

    public String decodeString(String encoded) {
        Deque<Frame> frames = new ArrayDeque<>();   // one frame per open bracket
        StringBuilder current = new StringBuilder();   // text built at the current nesting level
        int repeatCount = 0;       // the count being read, possibly multi-digit

        for (char symbol : encoded.toCharArray()) {
            if (Character.isDigit(symbol)) {
                repeatCount = repeatCount * 10 + (symbol - '0');
            } else if (symbol == '[') {
                frames.push(new Frame(repeatCount, current.toString()));
                repeatCount = 0;           // reset BOTH, or the frame leaks
                current = new StringBuilder();
            } else if (symbol == ']') {
                final Frame frame = frames.pop();
                current = new StringBuilder(frame.textBefore)
                              .append(repeat(current.toString(), frame.repeatCount));
            } else {
                current.append(symbol);
            }
        }

        return current.toString();
    }

    private static String repeat(String text, int times) {
        StringBuilder result = new StringBuilder(text.length() * times);   // avoid quadratic regrowth
        for (int i = 0; i < times; ++i) result.append(text);
        return result.toString();
    }
}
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
- Output: an `int[]` where slot `id` holds that function's exclusive time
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

**Java solution**
```java
class Solution {
    private static class LogEntry {
        int functionId;
        boolean isStart;
        int timestamp;
    }

    public int[] exclusiveTime(int functionCount, List<String> logs) {
        int[] exclusive = new int[functionCount];
        Deque<Integer> runningStack = new ArrayDeque<>();   // ids currently on the call stack
        int intervalStart = 0;        // first time unit not charged to anybody yet

        for (String line : logs) {
            final LogEntry entry = parseLog(line);

            if (entry.isStart) {
                // the function on top ran over [intervalStart, timestamp)
                if (!runningStack.isEmpty())
                    exclusive[runningStack.peek()] += entry.timestamp - intervalStart;
                runningStack.push(entry.functionId);
                intervalStart = entry.timestamp;
            } else {
                // an end at t means the function also owned the unit t itself
                exclusive[runningStack.peek()] += entry.timestamp - intervalStart + 1;
                runningStack.pop();
                intervalStart = entry.timestamp + 1;
            }
        }

        return exclusive;
    }

    private static LogEntry parseLog(String line) {
        final int firstColon = line.indexOf(':');
        final int lastColon  = line.lastIndexOf(':');

        LogEntry entry = new LogEntry();
        entry.functionId = Integer.parseInt(line.substring(0, firstColon));
        entry.isStart    = (line.charAt(firstColon + 1) == 's');
        entry.timestamp  = Integer.parseInt(line.substring(lastColon + 1));
        return entry;
    }
}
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
- Java `int` overflow wraps silently instead of failing, so the guard must run before the multiply.

**The idea in plain words**
Walk the four phases in order and never revisit one. Accumulate the magnitude one digit at a
time. Before each accumulation, ask whether the next step would leave the range, and clamp
if it would.

*Key insight:* `Integer.MAX_VALUE` is 2147483647, so `Integer.MAX_VALUE / 10` is 214748364 and `Integer.MAX_VALUE % 10`
is 7. A magnitude above that quotient always overflows. A magnitude equal to it overflows
only when the digit exceeds that remainder.

**Approach step by step**
1. Skip leading spaces only, not tabs or newlines.
2. Read at most one `+` or `-` and record the sign.
3. For each digit: if `wouldOverflow`, return `Integer.MAX_VALUE` or `Integer.MIN_VALUE` by sign.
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
- Overflow in both directions -> `Integer.MAX_VALUE` and `Integer.MIN_VALUE`.
- `"2147483647"` and `"-2147483648"` must not clamp wrongly.
- A dot or an `e` is not special, so `"3.14"` gives 3.
- Never negate `Integer.MIN_VALUE`, because that value has no positive counterpart in `int`.

**Java solution**
```java
class Solution {
    public int myAtoi(String text) {
        int index = 0;
        while (index < text.length() && text.charAt(index) == ' ') ++index;   // skip leading spaces

        int sign = 1;                                      // read the sign
        if (index < text.length() && (text.charAt(index) == '+' || text.charAt(index) == '-'))
            sign = text.charAt(index++) == '-' ? -1 : 1;

        int magnitude = 0;
        while (index < text.length() && Character.isDigit(text.charAt(index))) {
            final int digit = text.charAt(index) - '0';
            if (wouldOverflow(magnitude, digit))
                return sign == 1 ? Integer.MAX_VALUE : Integer.MIN_VALUE;   // clamp, per the spec
            magnitude = magnitude * 10 + digit;
            ++index;
        }

        return sign * magnitude;
    }

    // Integer.MAX_VALUE is 2147483647, so MAX_VALUE / 10 is 214748364 and MAX_VALUE % 10 is 7.
    // The test runs BEFORE the multiply, because Java int overflow wraps silently.
    private static boolean wouldOverflow(int magnitude, int digit) {
        if (magnitude > Integer.MAX_VALUE / 10) return true;
        return magnitude == Integer.MAX_VALUE / 10 && digit > Integer.MAX_VALUE % 10;
    }
}
```

The guard is conservative by one value for negatives. `"-2147483648"` trips it and returns
`Integer.MIN_VALUE`, which is the right answer anyway. For an exact version, accumulate in
`long` and compare against a sign-aware limit.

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

Answer: **2147483647**, which is `Integer.MAX_VALUE`. No multiplication ever overflowed, because the
guard ran first.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 7 — Reverse Integer**: the same guard while building the reversed number, returning 0 instead of clamping. Keep the sign inside the accumulator and check both bounds, and never negate `Integer.MIN_VALUE` first.
- **LC 29 — Divide Two Integers**: the same overflow discipline plus bit-shift doubling. Double the divisor while it fits, subtract, and accumulate the quotient. The one special case is `Integer.MIN_VALUE / -1`, which overflows and returns `Integer.MAX_VALUE`.
- **LC 165 — Compare Version Numbers**: split both strings on dots and compare numerically, treating a missing part as zero. Leading zeros must not matter, and a part can reach 2^31 - 1, so parse into `long`.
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
- Input: `words`, an array of non-empty words, and `maxWidth`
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

**Java solution**
```java
class Solution {
    public List<String> fullJustify(String[] words, int maxWidth) {
        List<String> lines = new ArrayList<>();
        final int wordCount = words.length;
        int first = 0;

        while (first < wordCount) {
            final int afterLast = packLine(words, first, maxWidth);
            final boolean isLastLine  = (afterLast == wordCount);
            final boolean oneWordOnly = (afterLast - first == 1);

            if (isLastLine || oneWordOnly)
                lines.add(leftAligned(words, first, afterLast, maxWidth));
            else
                lines.add(fullyJustified(words, first, afterLast, maxWidth));

            first = afterLast;
        }

        return lines;
    }

    // Returns one past the last word that fits on the line starting at `first`.
    private static int packLine(String[] words, int first, int maxWidth) {
        int afterLast = first + 1;
        int widthWithSingleSpaces = words[first].length();

        while (afterLast < words.length) {
            // the + 1 is the one space this next word must be preceded by
            final int grownWidth = widthWithSingleSpaces + 1 + words[afterLast].length();
            if (grownWidth > maxWidth) break;
            widthWithSingleSpaces = grownWidth;
            ++afterLast;
        }

        return afterLast;
    }

    private static int letterCount(String[] words, int first, int afterLast) {
        int letters = 0;
        for (int i = first; i < afterLast; ++i) letters += words[i].length();
        return letters;
    }

    private static String leftAligned(String[] words, int first, int afterLast, int maxWidth) {
        StringBuilder line = new StringBuilder(words[first]);
        for (int i = first + 1; i < afterLast; ++i) {
            line.append(' ');
            line.append(words[i]);
        }
        line.append(" ".repeat(maxWidth - line.length()));
        return line.toString();
    }

    private static String fullyJustified(String[] words, int first, int afterLast, int maxWidth) {
        final int gapCount     = afterLast - first - 1;      // at least one here
        final int spacesToGive = maxWidth - letterCount(words, first, afterLast);
        final int baseSpaces   = spacesToGive / gapCount;
        final int widerGaps    = spacesToGive % gapCount;    // these gaps get one extra

        StringBuilder line = new StringBuilder(words[first]);
        for (int gap = 0; gap < gapCount; ++gap) {
            final int gapWidth = baseSpaces + (gap < widerGaps ? 1 : 0);
            line.append(" ".repeat(gapWidth));
            line.append(words[first + 1 + gap]);
        }
        return line.toString();
    }
}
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
2. `Integer.MIN_VALUE`. Promote both operands to `long` before taking absolute values, because `Math.abs(Integer.MIN_VALUE)` stays negative in `int`.
3. The map stores a position in the output string, not a digit.

```java
static String fractionToDecimal(int numerator, int denominator) {
    if (numerator == 0) return "0";                            // trap 1: avoid "-0"

    StringBuilder result = new StringBuilder();
    final boolean isNegative = (numerator < 0) != (denominator < 0);
    if (isNegative) result.append('-');

    // trap 2: promote before taking magnitudes
    final long top    = Math.abs((long) numerator);
    final long bottom = Math.abs((long) denominator);

    result.append(top / bottom);
    long remainder = top % bottom;
    if (remainder == 0) return result.toString();               // it divides exactly

    result.append('.');
    Map<Long, Integer> positionOfRemainder = new HashMap<>();   // trap 3: a POSITION
    while (remainder != 0) {
        Integer seen = positionOfRemainder.get(remainder);
        if (seen != null) {                                     // the cycle starts there
            result.insert(seen, "(");
            result.append(')');
            break;
        }
        positionOfRemainder.put(remainder, result.length());    // where this digit lands
        remainder *= 10;
        result.append(remainder / bottom);
        remainder %= bottom;
    }
    return result.toString();
}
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
| **LC 227 — Basic Calculator II** | Keep the previous term. `+` and `-` flush `currentTerm` into `completedSum`, while `*` and `/` change the open term in place. Return `completedSum + currentTerm`, because the last term is never flushed. Use `long`, and remember that Java division rounds toward zero. |
| **LC 394 — Decode String** | One stack frame per open bracket, holding the count and the text so far. `[` resets both the count and the text. `]` pops and glues. Counts are multi-digit, and the complexity is measured in output length. |
| **LC 636 — Exclusive Time** | Stack of ids plus one `intervalStart`. A start charges `t - intervalStart`, then sets `intervalStart = t`. An end charges `t - intervalStart + 1`, then sets `intervalStart = t + 1`. The charges must total the wall-clock span. |
| **LC 8 — String to Integer** | Four phases: spaces, one sign, digits, clamp. The guard is `magnitude > Integer.MAX_VALUE / 10`, or equal with `digit > Integer.MAX_VALUE % 10`. It runs before the multiply, because `int` overflow wraps silently. A sign with no digits gives 0. |
| **LC 68 — Text Justification** | Pack while `width + 1 + nextWord <= maxWidth`. Then `spacesToGive = maxWidth - letters`, `baseSpaces = spacesToGive / gapCount`, and the first `spacesToGive % gapCount` gaps get one extra. The last line and a single-word line skip the division. |
| **LC 166 — Fraction to Recurring Decimal** | Long division plus a map from remainder to output position. Sign before magnitudes, `long` for `Integer.MIN_VALUE`, and a zero numerator first. |
| **Follow-ups** | LC 224 and LC 772 extend LC 227. LC 150 is the plain operand stack. LC 7, LC 29, LC 165 and LC 468 share LC 8's discipline. LC 443, LC 151, LC 6, LC 12, LC 38 and LC 43 are the string-operations set. |
