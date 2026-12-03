# 01 - Stack Fundamentals

## Core Operations

```python
st = []        # a list used as a stack
st.append(x)   # O(1) amortized - push
st[-1]         # O(1) - peek without removing
st.pop()       # O(1)
not st         # O(1) - empty check
len(st)        # O(1)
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

```python
# Recursive DFS
def dfs(node):
    if not node:
        return
    process(node)
    for child in node.children:
        dfs(child)


# Iterative DFS with explicit stack
def dfs_iterative(root):
    st = [root]
    while st:
        node = st.pop()
        process(node)
        # Push in reverse order so first child is processed first
        for i in range(len(node.children) - 1, -1, -1):
            st.append(node.children[i])
```

When to prefer explicit stack over recursion:
- Deep recursion risk (stack overflow for large inputs)
- Need to pause/resume processing (generators/iterators)
- Need to inspect the "call stack" state during processing

## Template 1: Parenthesis Validation

```python
def isValid(s: str) -> bool:
    st = []
    match = {')': '(', ']': '[', '}': '{'}
    for c in s:
        if c in match:
            # Closing bracket
            if not st or st[-1] != match[c]:
                return False
            st.pop()
        else:
            # Opening bracket
            st.append(c)
    return not st
```

**Pattern**: Push openers, pop on matching closer, reject on mismatch.

## Template 2: Expression Evaluation (Basic)

```python
# Handles +, -, *, / with correct precedence
def calculate(s: str) -> int:
    nums = []
    num = 0
    op = '+'  # Previous operator

    for i in range(len(s) + 1):
        c = s[i] if i < len(s) else '+'  # Sentinel at end
        if c.isdigit():
            num = num * 10 + int(c)
        elif c != ' ':
            # Apply previous operator
            if op == '+':
                nums.append(num)
            elif op == '-':
                nums.append(-num)
            elif op == '*':
                nums.append(nums.pop() * num)
            elif op == '/':
                t = nums.pop()
                nums.append(int(t / num))  # int() truncates toward zero like C++ (// would floor)
            op = c
            num = 0

    return sum(nums)
```

**Pattern**: Defer lower-precedence ops by pushing to stack. Execute higher-precedence ops immediately.

## Template 3: Nested Decoding (Recursive Structure)

```python
# Pattern: "3[a2[c]]" -> "accaccacc"
def decodeString(s: str) -> str:
    strStack = []
    numStack = []
    current = ""
    num = 0

    for c in s:
        if c.isdigit():
            num = num * 10 + int(c)
        elif c == '[':
            # Save current context, start new level
            strStack.append(current)
            numStack.append(num)
            current = ""
            num = 0
        elif c == ']':
            # Complete this level, merge with parent
            temp = current
            current = strStack.pop()
            repeat = numStack.pop()
            current += temp * repeat
        else:
            current += c
    return current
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
4. **String concatenation in loops** - Collect pieces in a list and use `"".join(...)` for performance
