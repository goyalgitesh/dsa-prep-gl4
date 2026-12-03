# 01 - Stack Fundamentals

## Core Operations

```cpp
stack<T> st;
st.push(x);    // O(1)
st.top();      // O(1) - peek without removing
st.pop();      // O(1)
st.empty();    // O(1)
st.size();     // O(1)
```

## When to Use a Stack

| Signal in Problem | Stack Application |
|---|---|
| "Valid parentheses", "balanced" | Matching open/close |
| "Evaluate expression", "calculator" | Operator precedence + operands |
| "Decode", "nested structure" | Recursive nesting via stack |
| "Undo", "back button" | LIFO reversal |
| "Function call log", "exclusive time" | Call stack simulation |
| "Simplify path", "canonicalize" | Directory traversal with backtrack |
| "Collision", "cancel out" | Process from one direction, resolve conflicts |

## Stack vs Recursion Equivalence

Every recursive solution can be converted to an iterative one using an explicit stack. Key insight: the system call stack IS a stack.

```cpp
// Recursive DFS
void dfs(Node* node) {
    if (!node) return;
    process(node);
    for (auto child : node->children)
        dfs(child);
}

// Iterative DFS with explicit stack
void dfs_iterative(Node* root) {
    stack<Node*> st;
    st.push(root);
    while (!st.empty()) {
        Node* node = st.top(); st.pop();
        process(node);
        // Push in reverse order so first child is processed first
        for (int i = node->children.size() - 1; i >= 0; i--)
            st.push(node->children[i]);
    }
}
```

When to prefer explicit stack over recursion:
- Deep recursion risk (stack overflow for large inputs)
- Need to pause/resume processing (iterators)
- Need to inspect the "call stack" state during processing

## Template 1: Parenthesis Validation

```cpp
bool isValid(string s) {
    stack<char> st;
    unordered_map<char, char> match = {{')', '('}, {']', '['}, {'}', '{'}};
    for (char c : s) {
        if (match.count(c)) {
            // Closing bracket
            if (st.empty() || st.top() != match[c]) return false;
            st.pop();
        } else {
            // Opening bracket
            st.push(c);
        }
    }
    return st.empty();
}
```

**Pattern**: Push openers, pop on matching closer, reject on mismatch.

## Template 2: Expression Evaluation (Basic)

```cpp
// Handles +, -, *, / with correct precedence
int calculate(string s) {
    stack<int> nums;
    int num = 0;
    char op = '+';  // Previous operator
    
    for (int i = 0; i <= s.size(); i++) {
        char c = (i < s.size()) ? s[i] : '+';  // Sentinel at end
        if (isdigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c != ' ') {
            // Apply previous operator
            if (op == '+') nums.push(num);
            else if (op == '-') nums.push(-num);
            else if (op == '*') { int t = nums.top(); nums.pop(); nums.push(t * num); }
            else if (op == '/') { int t = nums.top(); nums.pop(); nums.push(t / num); }
            op = c;
            num = 0;
        }
    }
    
    int result = 0;
    while (!nums.empty()) { result += nums.top(); nums.pop(); }
    return result;
}
```

**Pattern**: Defer lower-precedence ops by pushing to stack. Execute higher-precedence ops immediately.

## Template 3: Nested Decoding (Recursive Structure)

```cpp
// Pattern: "3[a2[c]]" -> "accaccacc"
string decodeString(string s) {
    stack<string> strStack;
    stack<int> numStack;
    string current = "";
    int num = 0;
    
    for (char c : s) {
        if (isdigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '[') {
            // Save current context, start new level
            strStack.push(current);
            numStack.push(num);
            current = "";
            num = 0;
        } else if (c == ']') {
            // Complete this level, merge with parent
            string temp = current;
            current = strStack.top(); strStack.pop();
            int repeat = numStack.top(); numStack.pop();
            for (int i = 0; i < repeat; i++) current += temp;
        } else {
            current += c;
        }
    }
    return current;
}
```

**Pattern**: On `[`, push current state and start fresh. On `]`, pop parent state and merge.

## Complexity Notes

- Stack operations are all O(1) amortized
- Most stack problems process each element at most twice (push + pop) giving O(n) time
- Space is O(n) worst case (e.g., all opening brackets)

## Common Pitfalls

1. **Forgetting to check `st.empty()` before `st.top()`** - Undefined behavior
2. **Not handling the last element** - Expression evaluation often needs a sentinel
3. **Confusing when to push vs when to process** - Clearly define what triggers processing
4. **String concatenation in loops** - Use `string::append` or reserve capacity for performance
