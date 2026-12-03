# 06 - Problem Solving Framework

## Step 1: Identify That It's a Stack Problem

### Strong Signals (Almost Certainly Stack)

| Signal | Example Problems |
|---|---|
| "Valid", "balanced", "matching" brackets/tags | LC 20, 591, 1249 |
| "Evaluate expression", "calculator" | LC 224, 227, 772 |
| "Decode", "expand" nested structure | LC 394, 726 |
| Undo/backtrack operations | LC 71 (simplify path) |
| "Collision" or cancellation from two directions | LC 735, 2751 |

### Medium Signals (Likely Stack)

| Signal | Reasoning |
|---|---|
| LIFO processing order needed | Stack by definition |
| Problem involves "nesting depth" | Stack depth = nesting depth |
| Need to remember "where we came from" | Stack saves context |
| Simulate function call behavior | Call stack |
| "Minimum add/remove to make valid" | Stack finds mismatches |

### Weak Signals (Stack Might Help)

| Signal | Could Also Be |
|---|---|
| "Next greater/smaller element" | Monotonic stack (different guide) |
| "Minimum/maximum in window" | Deque / monotonic stack |
| Design with getMin/getMax | Auxiliary stack or heap |

## Step 2: Determine the Stack Type

```
What goes on the stack?
│
├── Characters/brackets
│   └── Parenthesis matching, tag validation
│
├── Indices
│   └── Longest valid parentheses, exclusive time
│
├── Numbers
│   └── Expression evaluation, RPN
│
├── Strings (or partial results)
│   └── Decode string, number of atoms
│
├── State tuples (string + number, etc.)
│   └── Nested decoding (context save/restore)
│
└── Custom objects
    └── Min stack (value + min), text editor (two stacks)
```

## Step 3: Determine Push/Pop Triggers

| Problem Type | Push When | Pop When |
|---|---|---|
| Parenthesis matching | See opening bracket | See closing bracket |
| Expression with parens | See `(` | See `)` |
| Expression operators | See `+/-` (defer) | See `*/` (execute) or end |
| Nested decode | See `[` or start marker | See `]` or end marker |
| Path simplification | See valid directory | See `..` |
| Collision | Element moves in stack direction | Opposing element arrives |

## Step 4: Handle the "Merge" Step

Most stack problems have a merge step when popping:

```
General pattern:
1. Push: Save current context, start new scope
2. Process: Build result in current scope
3. Pop: Complete current scope, merge with parent scope

Specific merges:
- Parentheses:  pop and validate match
- Calculator:   pop context, compute sub-result, apply to parent
- Decode:       pop context, repeat inner string, append to parent
- Atoms:        pop scope map, multiply counts, merge with parent map
- Collision:    compare, destroy loser (or both), keep winner
```

## Step 5: Handle Edge Cases

### Universal Edge Cases
- Empty input
- Single element
- All opening (unmatched)
- All closing (immediately invalid)
- Stack empty when need to pop (boundary check)

### Expression-Specific
- Leading negative: `-3 + 2`
- Spaces between tokens
- Single number with no operators
- Division truncation toward zero
- Integer overflow

### Parentheses-Specific
- Empty string is valid
- Multiple valid substrings: `()()`
- Deeply nested: `(((())))`
- Mixed types: `([{}])`

## Decision Flowchart

```
Problem involves brackets/parens?
├── Yes: matching/validation → Template 1 (push opener, match closer)
│   ├── Find longest valid → Index stack + boundary marker
│   ├── Make valid (min ops) → Count unmatched opens/closes
│   └── Score/depth metric → Score stack or depth counter
│
Problem involves expression evaluation?
├── Yes: what operators?
│   ├── Only +/- → Sign-based accumulator + context stack for ()
│   ├── +/-/*// no () → Previous-operator pattern
│   ├── All ops + () → Recursive descent
│   └── Postfix (RPN) → Direct stack eval
│
Problem involves nested encoding?
├── Yes → Two stacks (context + count/operator) or recursion
│
Problem involves simulation?
├── Yes: what kind?
│   ├── Path/undo → Stack of states, pop on backtrack
│   ├── Collision → Stack + while loop resolution
│   ├── Call stack → Stack of (id, timestamp) tuples
│   └── Design with getMin → Auxiliary stack
│
None of the above?
└── Consider: Is there a LIFO order? Do you need to "go back"?
    └── If yes → Stack. If no → Maybe not a stack problem.
```

## Common Interview Dialogue

**Interviewer**: "How would you approach this?"

**Strong answer structure**:
1. "I notice [signal] which suggests a stack-based approach."
2. "The stack will store [what goes on it] because [reason]."
3. "I'll push when [trigger] and pop when [trigger]."
4. "On pop, I'll [merge/validate/compute]."
5. "Edge cases to handle: [list 2-3]."

**Example**: "I notice this involves matching brackets with nesting, which is a classic stack problem. I'll push indices of opening brackets and pop when I find a matching close. On pop, I can compute the length of the valid substring. Edge cases: empty string, all opens, unmatched closes at the start."

## Time/Space Complexity Patterns

| Problem Type | Time | Space |
|---|---|---|
| Single-pass matching | O(n) | O(n) |
| Expression evaluation | O(n) | O(n) |
| Nested decode | O(output_length) | O(depth) for stacks |
| BFS removal (LC 301) | O(2^n) worst | O(2^n) |
| Collision simulation | O(n) | O(n) |
| Two-pass (LC 1249) | O(n) | O(n) |

Every element is pushed at most once and popped at most once, giving O(n) for most stack problems. The exception is problems with exponential branching (like generating all valid results).
