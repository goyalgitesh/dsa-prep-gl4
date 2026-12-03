# 01 - Stack Fundamentals

## Core Operations

```java
Deque<T> st = new ArrayDeque<>();
st.push(x);    // O(1)
st.peek();     // O(1) - peek without removing (returns null if empty)
st.pop();      // O(1) (throws NoSuchElementException if empty)
st.isEmpty();  // O(1)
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

```java
// Recursive DFS
void dfs(Node node) {
    if (node == null) return;
    process(node);
    for (Node child : node.children)
        dfs(child);
}

// Iterative DFS with explicit stack
void dfsIterative(Node root) {
    Deque<Node> st = new ArrayDeque<>();
    st.push(root);
    while (!st.isEmpty()) {
        Node node = st.pop();
        process(node);
        // Push in reverse order so first child is processed first
        for (int i = node.children.size() - 1; i >= 0; i--)
            st.push(node.children.get(i));
    }
}
```

When to prefer explicit stack over recursion:
- Deep recursion risk (stack overflow for large inputs)
- Need to pause/resume processing (iterators)
- Need to inspect the "call stack" state during processing

## Template 1: Parenthesis Validation

```java
boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();
    Map<Character, Character> match = Map.of(')', '(', ']', '[', '}', '{');
    for (char c : s.toCharArray()) {
        if (match.containsKey(c)) {
            // Closing bracket
            if (st.isEmpty() || st.peek() != match.get(c)) return false;
            st.pop();
        } else {
            // Opening bracket
            st.push(c);
        }
    }
    return st.isEmpty();
}
```

**Pattern**: Push openers, pop on matching closer, reject on mismatch.

## Template 2: Expression Evaluation (Basic)

```java
// Handles +, -, *, / with correct precedence
int calculate(String s) {
    Deque<Integer> nums = new ArrayDeque<>();
    int num = 0;
    char op = '+';  // Previous operator

    for (int i = 0; i <= s.length(); i++) {
        char c = (i < s.length()) ? s.charAt(i) : '+';  // Sentinel at end
        if (Character.isDigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c != ' ') {
            // Apply previous operator
            if (op == '+') nums.push(num);
            else if (op == '-') nums.push(-num);
            else if (op == '*') { int t = nums.pop(); nums.push(t * num); }
            else if (op == '/') { int t = nums.pop(); nums.push(t / num); }
            op = c;
            num = 0;
        }
    }

    int result = 0;
    while (!nums.isEmpty()) { result += nums.pop(); }
    return result;
}
```

**Pattern**: Defer lower-precedence ops by pushing to stack. Execute higher-precedence ops immediately.

## Template 3: Nested Decoding (Recursive Structure)

```java
// Pattern: "3[a2[c]]" -> "accaccacc"
String decodeString(String s) {
    Deque<StringBuilder> strStack = new ArrayDeque<>();
    Deque<Integer> numStack = new ArrayDeque<>();
    StringBuilder current = new StringBuilder();
    int num = 0;

    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) {
            num = num * 10 + (c - '0');
        } else if (c == '[') {
            // Save current context, start new level
            strStack.push(current);
            numStack.push(num);
            current = new StringBuilder();
            num = 0;
        } else if (c == ']') {
            // Complete this level, merge with parent
            StringBuilder temp = current;
            current = strStack.pop();
            int repeat = numStack.pop();
            for (int i = 0; i < repeat; i++) current.append(temp);
        } else {
            current.append(c);
        }
    }
    return current.toString();
}
```

**Pattern**: On `[`, push current state and start fresh. On `]`, pop parent state and merge.

## Complexity Notes

- Stack operations are all O(1) amortized
- Most stack problems process each element at most twice (push + pop) giving O(n) time
- Space is O(n) worst case (e.g., all opening brackets)

## Common Pitfalls

1. **Forgetting to check `st.isEmpty()` before `st.peek()`** - throws `EmptyStackException`
2. **Not handling the last element** - Expression evaluation often needs a sentinel
3. **Confusing when to push vs when to process** - Clearly define what triggers processing
4. **String concatenation in loops** - Use `StringBuilder.append` (and optionally pre-size its capacity) instead of `+=` for performance
