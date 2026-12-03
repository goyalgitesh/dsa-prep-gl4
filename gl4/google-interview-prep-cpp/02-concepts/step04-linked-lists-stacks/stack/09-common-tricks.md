# 09 - Common Tricks

## Trick 1: Two-Stack Technique

### Pattern: Use two stacks to achieve functionality neither can alone

**Example 1: Queue from Two Stacks (LC 232)**

```cpp
class MyQueue {
    stack<int> input, output;
    
    void transfer() {
        if (output.empty())
            while (!input.empty()) {
                output.push(input.top());
                input.pop();
            }
    }
public:
    void push(int x) { input.push(x); }
    
    int pop() { transfer(); int val = output.top(); output.pop(); return val; }
    
    int peek() { transfer(); return output.top(); }
    
    bool empty() { return input.empty() && output.empty(); }
};
```

**Why it works**: Input stack reverses insertion order. Transferring to output stack reverses it again, restoring FIFO order. Amortized O(1) per operation.

**Example 2: Text Editor (LC 2296) - Two stacks as gap buffer**

Left stack = text before cursor. Right stack = text after cursor (reversed).
Moving cursor = transfer between stacks.

**Example 3: Min Stack variant - Separate data and metadata**

```cpp
// Two stacks: one for values, one tracking min at each depth
stack<int> data;
stack<int> mins;  // mins.top() = minimum of all elements currently in data
```

### When to Use Two Stacks
- Need both FIFO and LIFO access
- Need to split a sequence at a movable point (cursor)
- Need O(1) access to metadata (min, max) alongside data

---

## Trick 2: Lazy Operations (Deferred Computation)

### Pattern: Store an operation description instead of executing it immediately

**Example: Design Stack with Increment (LC 1381)**

Instead of incrementing k elements in O(k):
```cpp
// BAD: O(k) per increment
void increment(int k, int val) {
    for (int i = 0; i < min(k, size); i++)
        stack[i] += val;
}

// GOOD: O(1) per increment, propagate on pop
vector<int> inc;  // inc[i] = total increment for elements 0..i
void increment(int k, int val) {
    inc[min(k, size) - 1] += val;
}
int pop() {
    int val = stack.back() + inc.back();
    if (inc.size() > 1) inc[inc.size()-2] += inc.back();  // Propagate down
    stack.pop_back(); inc.pop_back();
    return val;
}
```

**Key principle**: Delay work until it's absolutely needed (when the element is accessed/popped).

**Other applications of lazy on stack**:
- Increment all elements below index k
- Apply multiplier to nested scope (Number of Atoms)
- Deferred sign application in calculators

---

## Trick 3: Sentinel Values

### Pattern: Add dummy elements to eliminate edge-case checks

**Example 1: Longest Valid Parentheses - push -1 as boundary**
```cpp
stack<int> st;
st.push(-1);  // Eliminates "stack empty" check after pop
```

**Example 2: Expression evaluation - add sentinel operator at end**
```cpp
// Process the last number by pretending there's a '+' at the end
for (int i = 0; i <= s.size(); i++) {
    char c = (i < s.size()) ? s[i] : '+';  // Sentinel
    ...
}
```

**Example 3: Monotonic stack - push INT_MIN/INT_MAX as floor/ceiling**
```cpp
// Ensures every element gets processed (nothing stays in stack)
nums.push_back(INT_MIN);  // Everything will be popped
```

**When to use sentinels**:
- Avoid special-casing first/last element
- Ensure all elements get processed (flushing)
- Eliminate repeated `if (stack.empty())` checks

---

## Trick 4: Index Stack vs Value Stack

### Pattern: Store indices instead of values when you need positional information

**Store values when**: You only need the value (expression evaluation, parenthesis matching by character)

**Store indices when**:
- Need to compute distances/lengths (Longest Valid Parentheses, Daily Temperatures)
- Need to know which element to update (Exclusive Time)
- Values can be looked up from the original array by index

```cpp
// Value stack: simpler but less information
stack<char> st;
st.push('(');

// Index stack: more powerful
stack<int> st;
st.push(i);  // Can recover value as s[st.top()], AND know position
```

---

## Trick 5: Stack for "Previous State" Recovery

### Pattern: Push entire state before modification, pop to restore

```cpp
// Decode String: save (string_so_far, repeat_count) before entering nested scope
struct State {
    string str;
    int count;
};
stack<State> st;

// Number of Atoms: save entire frequency map before entering parenthesized group
stack<map<string, int>> st;
```

**Key insight**: The stack frame concept from recursion. Each level of the stack is equivalent to one recursive call's local variables.

---

## Trick 6: Monotonic Stack vs Regular Stack - Decision Guide

| Criterion | Regular Stack | Monotonic Stack |
|---|---|---|
| **What triggers pop** | Matching/closing event | Element violating monotonic property |
| **What's in stack** | Unmatched/pending elements | Candidates for "next greater/smaller" |
| **Pop means** | "Found a match" or "resolve conflict" | "Found the answer for this element" |
| **Problem type** | Matching, parsing, nesting | Range queries, spans, bounds |

### Quick Decision

```
"Find next greater/smaller element" -> Monotonic stack
"Find matching bracket/tag" -> Regular stack
"Evaluate with precedence" -> Regular stack (with operator priority)
"Maximum rectangle / trapping water" -> Monotonic stack
"Decode nested structure" -> Regular stack
"Collision/cancellation" -> Regular stack
"Stock span / days until warmer" -> Monotonic stack
```

### Hybrid Cases

Some problems use both:
- **Remove K Digits (LC 402)**: Greedy removal using a monotonic-like stack (remove larger digits to get smaller number), but it's not finding "next greater" - it's building an optimal result.
- **Largest Rectangle in Histogram**: Monotonic stack where each pop computes an area (combining monotonic property with computation on pop).

---

## Trick 7: String as Stack

### Pattern: Use `string` directly instead of `stack<char>`

```cpp
// Instead of:
stack<char> st;
// ...
string result;
while (!st.empty()) { result += st.top(); st.pop(); }
reverse(result.begin(), result.end());

// Just use:
string result;
result.push_back(c);   // Like stack push
result.pop_back();     // Like stack pop
result.back();         // Like stack top
// Already in correct order!
```

**Benefits**:
- No need to reverse at the end
- Direct access to the result
- Can use `result.substr()` for extracting portions
- Slightly faster (no overhead of stack container adapter)

**Used in**: LC 1047 (Remove Adjacent Duplicates), LC 844 (Backspace String Compare), LC 71 (Simplify Path - with vector<string>)

---

## Trick 8: Processing Direction

### Pattern: Choose left-to-right vs right-to-left based on what you need

**Left-to-right**: Standard. Process as you encounter elements.
- Matching opening to closing
- Building result incrementally
- Expression evaluation (natural reading order)

**Right-to-left**: When you need to handle "excess" from the left side.
- Remove excess `(` in LC 1249 (second pass)
- Some monotonic stack problems (previous smaller element)
- When answer depends on "what comes after"

**Both directions (two-pass)**:
```cpp
// LC 1249: First pass L->R removes invalid ')', second pass R->L removes invalid '('
// LC 42 (Trapping Rain Water): Left max + right max arrays
```

---

## Summary: Which Trick to Apply When

| Situation | Trick |
|---|---|
| Need both FIFO and LIFO, or split at cursor | Two-stack |
| Operation affects many elements but access is one-at-a-time | Lazy operations |
| Edge cases for first/last element or empty stack | Sentinel values |
| Need position information alongside values | Index stack |
| Nested scopes with state to save/restore | State stack |
| Building a string result with stack logic | String as stack |
| Need to handle "excess" from one direction | Two-pass (L->R then R->L) |
