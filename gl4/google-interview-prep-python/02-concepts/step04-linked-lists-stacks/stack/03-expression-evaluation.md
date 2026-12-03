# 03 - Expression Evaluation

## Core Concept: Operator Precedence via Stack

Expression evaluation problems follow a general pattern:
1. Numbers go on a number stack (or accumulate in a variable)
2. Operators are handled based on precedence
3. Parentheses create nested sub-expressions (push context, start fresh)

## Problem 1: Basic Calculator (LC 224) - Hard

Evaluate `s` containing `+`, `-`, `(`, `)`, digits, and spaces. No `*` or `/`.

```python
def calculate(s: str) -> int:
    nums = []
    ops = []  # +1 or -1 for sign context
    result = 0
    num = 0
    sign = 1

    for i in range(len(s)):
        c = s[i]
        if c.isdigit():
            num = num * 10 + int(c)
        elif c == '+' or c == '-':
            result += sign * num
            num = 0
            sign = 1 if c == '+' else -1
        elif c == '(':
            # Save current result and sign, start fresh
            nums.append(result)
            ops.append(sign)
            result = 0
            sign = 1
        elif c == ')':
            result += sign * num
            num = 0
            # result = outer_result + outer_sign * inner_result
            result = nums.pop() + ops.pop() * result
    return result + sign * num
```

**Key insight**: `(` saves context (current result + sign). `)` computes inner result and merges with saved context. Only `+/-` means we don't need precedence handling.

**Time**: O(n), **Space**: O(n)

---

## Problem 2: Basic Calculator II (LC 227) - Medium

Evaluate `s` containing `+`, `-`, `*`, `/`, digits, and spaces. No parentheses.

```python
def calculate(s: str) -> int:
    st = []
    num = 0
    prevOp = '+'

    for i in range(len(s) + 1):
        c = s[i] if i < len(s) else '+'
        if c.isdigit():
            num = num * 10 + int(c)
        elif c != ' ':
            # Apply previous operator
            if prevOp == '+':
                st.append(num)
            elif prevOp == '-':
                st.append(-num)
            elif prevOp == '*':
                st.append(st.pop() * num)
            elif prevOp == '/':
                t = st.pop()
                st.append(int(t / num))  # int() truncates toward zero like C++ (// would floor)
            prevOp = c
            num = 0

    return sum(st)
```

**Key insight**: `*` and `/` operate immediately (higher precedence) by popping and pushing result. `+` and `-` just push (deferred to final sum). The "previous operator" pattern is crucial.

**Time**: O(n), **Space**: O(n)

---

## Problem 3: Basic Calculator III (LC 772) - Hard

Combine I and II: `+`, `-`, `*`, `/`, `(`, `)`, digits, spaces.

**Approach 1: Recursive Descent**

```python
class Solution:
    def __init__(self):
        self.i = 0

    def calculate(self, s: str) -> int:
        self.i = 0
        return self.expr(s)

    def expr(self, s: str) -> int:
        st = []
        num = 0
        op = '+'

        while self.i < len(s):
            c = s[self.i]
            if c.isdigit():
                num = num * 10 + int(c)
            elif c == '(':
                self.i += 1  # Skip '('
                num = self.expr(s)  # Recursive call for sub-expression

            if c in '+-*/)' or self.i == len(s) - 1:
                if op == '+':
                    st.append(num)
                elif op == '-':
                    st.append(-num)
                elif op == '*':
                    st.append(st.pop() * num)
                elif op == '/':
                    t = st.pop()
                    st.append(int(t / num))  # truncate toward zero
                op = c
                num = 0
                if c == ')':
                    self.i += 1
                    break  # Return to caller
            self.i += 1

        return sum(st)
```

**Approach 2: Iterative with Stack of Stacks**

```python
def calculate(s: str) -> int:
    numStacks = [[]]  # stack of stacks
    opStack = []
    num = 0
    prevOp = '+'

    def applyOp(st: List[int], num: int, op: str) -> None:
        if op == '+':
            st.append(num)
        elif op == '-':
            st.append(-num)
        elif op == '*':
            st.append(st.pop() * num)
        elif op == '/':
            t = st.pop()
            st.append(int(t / num))  # truncate toward zero

    for i in range(len(s) + 1):
        c = s[i] if i < len(s) else ')'
        if c.isdigit():
            num = num * 10 + int(c)
        elif c == '(':
            opStack.append(prevOp)
            numStacks.append([])
            prevOp = '+'
            num = 0
        elif c != ' ':
            applyOp(numStacks[-1], num, prevOp)

            if c == ')':
                # Sum up inner expression
                innerResult = sum(numStacks[-1])
                numStacks.pop()
                prevOp = opStack.pop()
                # Apply saved operator to inner result
                applyOp(numStacks[-1], innerResult, prevOp)
                prevOp = '+'  # Reset
                # Actually we need to read the next operator
                num = 0
                # Skip - the next non-space char after ')' is the new prevOp
                # Simpler: treat innerResult as the new num

            prevOp = c
            num = 0

    return sum(numStacks[-1])
```

**Cleaner iterative approach** (recommended for interviews):

```python
def calculate(s: str) -> int:
    # Use the recursive descent approach - cleaner and easier to explain
    i = [0]  # one-element list emulates C++ int& i
    return calc(s, i)


def calc(s: str, i: List[int]) -> int:
    st = []
    num = 0
    op = '+'

    while i[0] < len(s):
        c = s[i[0]]
        if c.isdigit():
            num = num * 10 + int(c)
        elif c == '(':
            i[0] += 1
            num = calc(s, i)  # i will point to ')'
        if (not c.isdigit() and c != ' ') or i[0] == len(s) - 1:
            if op == '+':
                st.append(num)
            elif op == '-':
                st.append(-num)
            elif op == '*':
                st.append(st.pop() * num)
            elif op == '/':
                t = st.pop()
                st.append(int(t / num))  # truncate toward zero
            op = c
            num = 0
        if c == ')':
            break
        i[0] += 1
    return sum(st)
```

**Time**: O(n), **Space**: O(n)

---

## Problem 4: Evaluate Reverse Polish Notation (LC 150) - Medium

Evaluate an expression in Reverse Polish Notation (postfix).

```python
def evalRPN(tokens: List[str]) -> int:
    st = []
    for t in tokens:
        if t in ("+", "-", "*", "/"):
            b = st.pop()
            a = st.pop()
            if t == "+":
                st.append(a + b)
            elif t == "-":
                st.append(a - b)
            elif t == "*":
                st.append(a * b)
            else:
                st.append(int(a / b))  # Truncates toward zero (// would floor for negatives)
        else:
            st.append(int(t))
    return st[-1]
```

**Key insight**: RPN eliminates the need for precedence/parentheses. Just push numbers, and when you see an operator, pop two operands and push result. Order matters: first popped is right operand.

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Decode String (LC 394) - Medium

`k[encoded_string]` means repeat `encoded_string` k times. Nesting allowed.

```python
def decodeString(s: str) -> str:
    strStack = []
    numStack = []
    current = ""
    num = 0

    for c in s:
        if c.isdigit():
            num = num * 10 + int(c)
        elif c == '[':
            strStack.append(current)
            numStack.append(num)
            current = ""
            num = 0
        elif c == ']':
            decoded = current
            current = strStack.pop()
            repeat = numStack.pop()
            for _ in range(repeat):
                current += decoded
        else:
            current += c
    return current
```

**Key insight**: Two stacks save the "context" - the string built so far and the repeat count. On `[`, push context and reset. On `]`, pop context and merge.

**Recursive alternative**:

```python
def decodeString(s: str) -> str:
    i = [0]  # one-element list emulates C++ int& i
    return decode(s, i)


def decode(s: str, i: List[int]) -> str:
    result = []
    while i[0] < len(s) and s[i[0]] != ']':
        if s[i[0]].isdigit():
            num = 0
            while s[i[0]].isdigit():
                num = num * 10 + int(s[i[0]])
                i[0] += 1
            i[0] += 1  # Skip '['
            inner = decode(s, i)
            i[0] += 1  # Skip ']'
            result.append(inner * num)
        else:
            result.append(s[i[0]])
            i[0] += 1
    return "".join(result)
```

**Time**: O(n * maxK^depth) for output length, **Space**: O(n)

---

## Recursive Descent Parsing Technique

For complex parsing problems, recursive descent is often cleaner than managing multiple stacks.

**General pattern**:
```
expr     -> term (('+' | '-') term)*
term     -> factor (('*' | '/') factor)*
factor   -> NUMBER | '(' expr ')'
```

```python
class Parser:
    def __init__(self):
        self.s = ""
        self.pos = 0

    def expr(self) -> int:
        result = self.term()
        while self.pos < len(self.s) and (self.s[self.pos] == '+' or self.s[self.pos] == '-'):
            op = self.s[self.pos]
            self.pos += 1
            t = self.term()
            result = result + t if op == '+' else result - t
        return result

    def term(self) -> int:
        result = self.factor()
        while self.pos < len(self.s) and (self.s[self.pos] == '*' or self.s[self.pos] == '/'):
            op = self.s[self.pos]
            self.pos += 1
            f = self.factor()
            result = result * f if op == '*' else int(result / f)  # truncate toward zero
        return result

    def factor(self) -> int:
        if self.s[self.pos] == '(':
            self.pos += 1  # Skip '('
            result = self.expr()
            self.pos += 1  # Skip ')'
            return result
        # Parse number (handle negative with unary minus if needed)
        num = 0
        sign = 1
        if self.s[self.pos] == '-':
            sign = -1
            self.pos += 1
        while self.pos < len(self.s) and self.s[self.pos].isdigit():
            num = num * 10 + int(self.s[self.pos])
            self.pos += 1
        return sign * num

    def calculate(self, input: str) -> int:
        # Remove spaces
        self.s = input.replace(' ', '')
        self.pos = 0
        return self.expr()
```

**When to use recursive descent**:
- Multiple precedence levels
- Nested parentheses
- Grammar is naturally recursive
- Cleaner than managing stack state manually

---

## Summary: Expression Evaluation Decision Tree

```
Has parentheses?
├── Yes: Has */? 
│   ├── Yes (BC III): Recursive descent or nested stack
│   └── No (BC I): Single stack with sign context
└── No: Has */?
    ├── Yes (BC II): Previous-op pattern with stack
    └── No (RPN): Direct stack evaluation
    
Nested encoding (Decode String)?
└── Two stacks: one for strings, one for counts
```
