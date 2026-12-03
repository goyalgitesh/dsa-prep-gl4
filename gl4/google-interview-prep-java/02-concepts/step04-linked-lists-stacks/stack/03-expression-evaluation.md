# 03 - Expression Evaluation

## Core Concept: Operator Precedence via Stack

Expression evaluation problems follow a general pattern:
1. Numbers go on a number stack (or accumulate in a variable)
2. Operators are handled based on precedence
3. Parentheses create nested sub-expressions (push context, start fresh)

## Problem 1: Basic Calculator (LC 224) - Hard

Evaluate `s` containing `+`, `-`, `(`, `)`, digits, and spaces. No `*` or `/`.

```java
int calculate(String s) {
    Deque<Integer> nums = new ArrayDeque<>();
    Deque<Integer> ops = new ArrayDeque<>();  // +1 or -1 for sign context
    int result = 0;
    int num = 0;
    int sign = 1;

    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (Character.isDigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '+' || c == '-') {
            result += sign * num;
            num = 0;
            sign = (c == '+') ? 1 : -1;
        } else if (c == '(') {
            // Save current result and sign, start fresh
            nums.push(result);
            ops.push(sign);
            result = 0;
            sign = 1;
        } else if (c == ')') {
            result += sign * num;
            num = 0;
            // result = outer_result + outer_sign * inner_result
            result = nums.pop() + ops.pop() * result;
        }
    }
    return result + sign * num;
}
```

**Key insight**: `(` saves context (current result + sign). `)` computes inner result and merges with saved context. Only `+/-` means we don't need precedence handling.

**Time**: O(n), **Space**: O(n)

---

## Problem 2: Basic Calculator II (LC 227) - Medium

Evaluate `s` containing `+`, `-`, `*`, `/`, digits, and spaces. No parentheses.

```java
int calculate(String s) {
    Deque<Integer> st = new ArrayDeque<>();
    int num = 0;
    char prevOp = '+';

    for (int i = 0; i <= s.length(); i++) {
        char c = (i < s.length()) ? s.charAt(i) : '+';
        if (Character.isDigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c != ' ') {
            // Apply previous operator
            switch (prevOp) {
                case '+': st.push(num); break;
                case '-': st.push(-num); break;
                case '*': { int t = st.pop(); st.push(t * num); break; }
                case '/': { int t = st.pop(); st.push(t / num); break; }
            }
            prevOp = c;
            num = 0;
        }
    }

    int result = 0;
    while (!st.isEmpty()) { result += st.pop(); }
    return result;
}
```

**Key insight**: `*` and `/` operate immediately (higher precedence) by popping and pushing result. `+` and `-` just push (deferred to final sum). The "previous operator" pattern is crucial.

**Time**: O(n), **Space**: O(n)

---

## Problem 3: Basic Calculator III (LC 772) - Hard

Combine I and II: `+`, `-`, `*`, `/`, `(`, `)`, digits, spaces.

**Approach 1: Recursive Descent**

```java
class Solution {
    private int i = 0;

    public int calculate(String s) {
        return expr(s);
    }

    public int expr(String s) {
        Deque<Integer> st = new ArrayDeque<>();
        int num = 0;
        char op = '+';

        while (i < s.length()) {
            char c = s.charAt(i);
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            } else if (c == '(') {
                i++;  // Skip '('
                num = expr(s);  // Recursive call for sub-expression
            }

            if (c == '+' || c == '-' || c == '*' || c == '/' || c == ')' || i == s.length() - 1) {
                switch (op) {
                    case '+': st.push(num); break;
                    case '-': st.push(-num); break;
                    case '*': { int t = st.pop(); st.push(t * num); break; }
                    case '/': { int t = st.pop(); st.push(t / num); break; }
                }
                op = c;
                num = 0;
                if (c == ')') { i++; break; }  // Return to caller
            }
            i++;
        }

        int result = 0;
        while (!st.isEmpty()) { result += st.pop(); }
        return result;
    }
}
```

**Approach 2: Iterative with Stack of Stacks**

```java
// Helper replacing the C++ lambda
static void applyOp(Deque<Integer> st, int num, char op) {
    switch (op) {
        case '+': st.push(num); break;
        case '-': st.push(-num); break;
        case '*': { int t = st.pop(); st.push(t * num); break; }
        case '/': { int t = st.pop(); st.push(t / num); break; }
    }
}

int calculate(String s) {
    Deque<Deque<Integer>> numStacks = new ArrayDeque<>();
    Deque<Character> opStack = new ArrayDeque<>();
    numStacks.push(new ArrayDeque<>());

    int num = 0;
    char prevOp = '+';

    for (int i = 0; i <= s.length(); i++) {
        char c = (i < s.length()) ? s.charAt(i) : ')';
        if (Character.isDigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '(') {
            opStack.push(prevOp);
            numStacks.push(new ArrayDeque<>());
            prevOp = '+';
            num = 0;
        } else if (c != ' ') {
            applyOp(numStacks.peek(), num, prevOp);

            if (c == ')') {
                // Sum up inner expression
                int innerResult = 0;
                while (!numStacks.peek().isEmpty()) {
                    innerResult += numStacks.peek().pop();
                }
                numStacks.pop();
                prevOp = opStack.pop();
                // Apply saved operator to inner result
                applyOp(numStacks.peek(), innerResult, prevOp);
                prevOp = (i + 1 < s.length()) ? '+' : '+';  // Reset
                // Actually we need to read the next operator
                num = 0;
                // Skip - the next non-space char after ')' is the new prevOp
                // Simpler: treat innerResult as the new num
            }

            prevOp = c;
            num = 0;
        }
    }

    int result = 0;
    while (!numStacks.peek().isEmpty()) { result += numStacks.peek().pop(); }
    return result;
}
```

**Cleaner iterative approach** (recommended for interviews):

```java
int calculate(String s) {
    // Use the recursive descent approach - cleaner and easier to explain
    int[] i = {0};  // index passed by reference via a one-element array
    return (int) calc(s, i);
}

long calc(String s, int[] i) {
    Deque<Long> st = new ArrayDeque<>();
    long num = 0;
    char op = '+';

    for (; i[0] < s.length(); i[0]++) {
        char c = s.charAt(i[0]);
        if (Character.isDigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '(') {
            i[0]++;
            num = calc(s, i);  // i[0] will point to ')'
        }
        if ((!Character.isDigit(c) && c != ' ') || i[0] == s.length() - 1) {
            if (op == '+') st.push(num);
            else if (op == '-') st.push(-num);
            else if (op == '*') { long t = st.pop(); st.push(t * num); }
            else if (op == '/') { long t = st.pop(); st.push(t / num); }
            op = c;
            num = 0;
        }
        if (c == ')') break;
    }
    long result = 0;
    while (!st.isEmpty()) { result += st.pop(); }
    return result;
}
```

**Time**: O(n), **Space**: O(n)

---

## Problem 4: Evaluate Reverse Polish Notation (LC 150) - Medium

Evaluate an expression in Reverse Polish Notation (postfix).

```java
int evalRPN(String[] tokens) {
    Deque<Integer> st = new ArrayDeque<>();
    for (String t : tokens) {
        if (t.equals("+") || t.equals("-") || t.equals("*") || t.equals("/")) {
            int b = st.pop();
            int a = st.pop();
            if (t.equals("+")) st.push(a + b);
            else if (t.equals("-")) st.push(a - b);
            else if (t.equals("*")) st.push(a * b);
            else st.push(a / b);  // Truncates toward zero
        } else {
            st.push(Integer.parseInt(t));
        }
    }
    return st.peek();
}
```

**Key insight**: RPN eliminates the need for precedence/parentheses. Just push numbers, and when you see an operator, pop two operands and push result. Order matters: first popped is right operand.

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Decode String (LC 394) - Medium

`k[encoded_string]` means repeat `encoded_string` k times. Nesting allowed.

```java
String decodeString(String s) {
    Deque<StringBuilder> strStack = new ArrayDeque<>();
    Deque<Integer> numStack = new ArrayDeque<>();
    StringBuilder current = new StringBuilder();
    int num = 0;

    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '[') {
            strStack.push(current);
            numStack.push(num);
            current = new StringBuilder();
            num = 0;
        } else if (c == ']') {
            StringBuilder decoded = current;
            current = strStack.pop();
            int repeat = numStack.pop();
            for (int i = 0; i < repeat; i++)
                current.append(decoded);
        } else {
            current.append(c);
        }
    }
    return current.toString();
}
```

**Key insight**: Two stacks save the "context" - the string built so far and the repeat count. On `[`, push context and reset. On `]`, pop context and merge.

**Recursive alternative**:

```java
String decodeString(String s) {
    int[] i = {0};  // index passed by reference via a one-element array
    return decode(s, i);
}

String decode(String s, int[] i) {
    StringBuilder result = new StringBuilder();
    while (i[0] < s.length() && s.charAt(i[0]) != ']') {
        if (Character.isDigit(s.charAt(i[0]))) {
            int num = 0;
            while (Character.isDigit(s.charAt(i[0]))) num = num * 10 + (s.charAt(i[0]++) - '0');
            i[0]++;  // Skip '['
            String inner = decode(s, i);
            i[0]++;  // Skip ']'
            while (num-- > 0) result.append(inner);
        } else {
            result.append(s.charAt(i[0]++));
        }
    }
    return result.toString();
}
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

```java
class Parser {
    private String s;
    private int pos = 0;

    private int expr() {
        int result = term();
        while (pos < s.length() && (s.charAt(pos) == '+' || s.charAt(pos) == '-')) {
            char op = s.charAt(pos++);
            int t = term();
            result = (op == '+') ? result + t : result - t;
        }
        return result;
    }

    private int term() {
        int result = factor();
        while (pos < s.length() && (s.charAt(pos) == '*' || s.charAt(pos) == '/')) {
            char op = s.charAt(pos++);
            int f = factor();
            result = (op == '*') ? result * f : result / f;
        }
        return result;
    }

    private int factor() {
        if (s.charAt(pos) == '(') {
            pos++;  // Skip '('
            int result = expr();
            pos++;  // Skip ')'
            return result;
        }
        // Parse number (handle negative with unary minus if needed)
        int num = 0;
        int sign = 1;
        if (s.charAt(pos) == '-') { sign = -1; pos++; }
        while (pos < s.length() && Character.isDigit(s.charAt(pos)))
            num = num * 10 + (s.charAt(pos++) - '0');
        return sign * num;
    }

    public int calculate(String input) {
        // Remove spaces
        s = input.replace(" ", "");
        pos = 0;
        return expr();
    }
}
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
