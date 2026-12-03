# 03 - Expression Evaluation

## Core Concept: Operator Precedence via Stack

Expression evaluation problems follow a general pattern:
1. Numbers go on a number stack (or accumulate in a variable)
2. Operators are handled based on precedence
3. Parentheses create nested sub-expressions (push context, start fresh)

## Problem 1: Basic Calculator (LC 224) - Hard

Evaluate `s` containing `+`, `-`, `(`, `)`, digits, and spaces. No `*` or `/`.

```cpp
int calculate(string s) {
    stack<int> nums;
    stack<int> ops;  // +1 or -1 for sign context
    int result = 0;
    int num = 0;
    int sign = 1;
    
    for (int i = 0; i < s.size(); i++) {
        char c = s[i];
        if (isdigit(c)) {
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
            result = nums.top() + ops.top() * result;
            nums.pop();
            ops.pop();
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

```cpp
int calculate(string s) {
    stack<int> st;
    int num = 0;
    char prevOp = '+';
    
    for (int i = 0; i <= s.size(); i++) {
        char c = (i < s.size()) ? s[i] : '+';
        if (isdigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c != ' ') {
            // Apply previous operator
            switch (prevOp) {
                case '+': st.push(num); break;
                case '-': st.push(-num); break;
                case '*': { int t = st.top(); st.pop(); st.push(t * num); break; }
                case '/': { int t = st.top(); st.pop(); st.push(t / num); break; }
            }
            prevOp = c;
            num = 0;
        }
    }
    
    int result = 0;
    while (!st.empty()) { result += st.top(); st.pop(); }
    return result;
}
```

**Key insight**: `*` and `/` operate immediately (higher precedence) by popping and pushing result. `+` and `-` just push (deferred to final sum). The "previous operator" pattern is crucial.

**Time**: O(n), **Space**: O(n)

---

## Problem 3: Basic Calculator III (LC 772) - Hard

Combine I and II: `+`, `-`, `*`, `/`, `(`, `)`, digits, spaces.

**Approach 1: Recursive Descent**

```cpp
class Solution {
    int i = 0;
public:
    int calculate(string s) {
        return expr(s);
    }
    
    int expr(const string& s) {
        stack<int> st;
        int num = 0;
        char op = '+';
        
        while (i < s.size()) {
            char c = s[i];
            if (isdigit(c)) {
                num = num * 10 + (c - '0');
            } else if (c == '(') {
                i++;  // Skip '('
                num = expr(s);  // Recursive call for sub-expression
            }
            
            if (c == '+' || c == '-' || c == '*' || c == '/' || c == ')' || i == s.size() - 1) {
                switch (op) {
                    case '+': st.push(num); break;
                    case '-': st.push(-num); break;
                    case '*': { int t = st.top(); st.pop(); st.push(t * num); break; }
                    case '/': { int t = st.top(); st.pop(); st.push(t / num); break; }
                }
                op = c;
                num = 0;
                if (c == ')') { i++; break; }  // Return to caller
            }
            i++;
        }
        
        int result = 0;
        while (!st.empty()) { result += st.top(); st.pop(); }
        return result;
    }
};
```

**Approach 2: Iterative with Stack of Stacks**

```cpp
int calculate(string s) {
    stack<stack<int>> numStacks;
    stack<char> opStack;
    numStacks.push(stack<int>());
    
    int num = 0;
    char prevOp = '+';
    
    auto applyOp = [](stack<int>& st, int num, char op) {
        switch (op) {
            case '+': st.push(num); break;
            case '-': st.push(-num); break;
            case '*': { int t = st.top(); st.pop(); st.push(t * num); break; }
            case '/': { int t = st.top(); st.pop(); st.push(t / num); break; }
        }
    };
    
    for (int i = 0; i <= s.size(); i++) {
        char c = (i < s.size()) ? s[i] : ')';
        if (isdigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '(') {
            opStack.push(prevOp);
            numStacks.push(stack<int>());
            prevOp = '+';
            num = 0;
        } else if (c != ' ') {
            applyOp(numStacks.top(), num, prevOp);
            
            if (c == ')') {
                // Sum up inner expression
                int innerResult = 0;
                while (!numStacks.top().empty()) {
                    innerResult += numStacks.top().top();
                    numStacks.top().pop();
                }
                numStacks.pop();
                prevOp = opStack.top(); opStack.pop();
                // Apply saved operator to inner result
                applyOp(numStacks.top(), innerResult, prevOp);
                prevOp = (i + 1 < s.size()) ? '+' : '+';  // Reset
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
    while (!numStacks.top().empty()) { result += numStacks.top().top(); numStacks.top().pop(); }
    return result;
}
```

**Cleaner iterative approach** (recommended for interviews):

```cpp
int calculate(string s) {
    // Use the recursive descent approach - cleaner and easier to explain
    int i = 0;
    return calc(s, i);
}

int calc(const string& s, int& i) {
    stack<long> st;
    long num = 0;
    char op = '+';
    
    for (; i < s.size(); i++) {
        char c = s[i];
        if (isdigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '(') {
            i++;
            num = calc(s, i);  // i will point to ')'
        }
        if ((!isdigit(c) && c != ' ') || i == s.size() - 1) {
            if (op == '+') st.push(num);
            else if (op == '-') st.push(-num);
            else if (op == '*') { long t = st.top(); st.pop(); st.push(t * num); }
            else if (op == '/') { long t = st.top(); st.pop(); st.push(t / num); }
            op = c;
            num = 0;
        }
        if (c == ')') break;
    }
    long result = 0;
    while (!st.empty()) { result += st.top(); st.pop(); }
    return result;
}
```

**Time**: O(n), **Space**: O(n)

---

## Problem 4: Evaluate Reverse Polish Notation (LC 150) - Medium

Evaluate an expression in Reverse Polish Notation (postfix).

```cpp
int evalRPN(vector<string>& tokens) {
    stack<int> st;
    for (const string& t : tokens) {
        if (t == "+" || t == "-" || t == "*" || t == "/") {
            int b = st.top(); st.pop();
            int a = st.top(); st.pop();
            if (t == "+") st.push(a + b);
            else if (t == "-") st.push(a - b);
            else if (t == "*") st.push(a * b);
            else st.push(a / b);  // Truncates toward zero
        } else {
            st.push(stoi(t));
        }
    }
    return st.top();
}
```

**Key insight**: RPN eliminates the need for precedence/parentheses. Just push numbers, and when you see an operator, pop two operands and push result. Order matters: first popped is right operand.

**Time**: O(n), **Space**: O(n)

---

## Problem 5: Decode String (LC 394) - Medium

`k[encoded_string]` means repeat `encoded_string` k times. Nesting allowed.

```cpp
string decodeString(string s) {
    stack<string> strStack;
    stack<int> numStack;
    string current = "";
    int num = 0;
    
    for (char c : s) {
        if (isdigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '[') {
            strStack.push(current);
            numStack.push(num);
            current = "";
            num = 0;
        } else if (c == ']') {
            string decoded = current;
            current = strStack.top(); strStack.pop();
            int repeat = numStack.top(); numStack.pop();
            for (int i = 0; i < repeat; i++)
                current += decoded;
        } else {
            current += c;
        }
    }
    return current;
}
```

**Key insight**: Two stacks save the "context" - the string built so far and the repeat count. On `[`, push context and reset. On `]`, pop context and merge.

**Recursive alternative**:

```cpp
string decodeString(string s) {
    int i = 0;
    return decode(s, i);
}

string decode(const string& s, int& i) {
    string result;
    while (i < s.size() && s[i] != ']') {
        if (isdigit(s[i])) {
            int num = 0;
            while (isdigit(s[i])) num = num * 10 + (s[i++] - '0');
            i++;  // Skip '['
            string inner = decode(s, i);
            i++;  // Skip ']'
            while (num-- > 0) result += inner;
        } else {
            result += s[i++];
        }
    }
    return result;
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

```cpp
class Parser {
    string s;
    int pos = 0;
    
    int expr() {
        int result = term();
        while (pos < s.size() && (s[pos] == '+' || s[pos] == '-')) {
            char op = s[pos++];
            int t = term();
            result = (op == '+') ? result + t : result - t;
        }
        return result;
    }
    
    int term() {
        int result = factor();
        while (pos < s.size() && (s[pos] == '*' || s[pos] == '/')) {
            char op = s[pos++];
            int f = factor();
            result = (op == '*') ? result * f : result / f;
        }
        return result;
    }
    
    int factor() {
        if (s[pos] == '(') {
            pos++;  // Skip '('
            int result = expr();
            pos++;  // Skip ')'
            return result;
        }
        // Parse number (handle negative with unary minus if needed)
        int num = 0;
        int sign = 1;
        if (s[pos] == '-') { sign = -1; pos++; }
        while (pos < s.size() && isdigit(s[pos]))
            num = num * 10 + (s[pos++] - '0');
        return sign * num;
    }
    
public:
    int calculate(string input) {
        s = input;
        // Remove spaces
        s.erase(remove(s.begin(), s.end(), ' '), s.end());
        pos = 0;
        return expr();
    }
};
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
