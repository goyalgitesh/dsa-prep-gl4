# Recursion Template Cheat Sheet — One Skeleton Per Family

Companion to `recursion-mastery-python.md`. That doc has the trees/dry-runs/bugs per template — this is the fast-recall skeleton list. Read the lookup table first to identify the family, then jump to the matching skeleton.

## Lookup table — identify the family from the problem statement

| Problem says... | Family | Combine operator |
|---|---|---|
| "maximum/minimum depth, path sum, height" | Max/Min — Variant A | `max`/`min` |
| "diameter", "best path that can bend/turn at a node" | Max/Min — Variant B (side effect) | `max`, updated at every node |
| "find all subsets / permutations / combinations / arrangements" | Backtracking | builds a list, no arithmetic combine |
| "does there exist a way to..." / "is it possible to..." | Boolean — OR | `\|\|` |
| "is every element / entire path valid" | Boolean — AND | `&&` |
| "nth term of a sequence", "pick this item or skip it" | Branching (fixed 2 calls) | named op: `+`, `max`, `min` |
| "count all nodes / paths / total ways", n-ary tree sum | Aggregation (variable # of calls) | `+` in a loop |
| "value needed at every node, not just the root/final answer" | Per-call result capture | side map/array, still returns for parent |

---

## 1. Max/Min — Variant A (answer IS the return value)
```python
def solve(node):
    if not node:
        return BASE_VALUE        # 0 for depth; -inf/inf if node's own value competes
    a = solve(node.left)
    b = solve(node.right)
    return combine(node.val, a, b)      # e.g. 1 + max(a, b)
```

## 2. Max/Min — Variant B (answer is a SIDE quantity, not the return value)
```python
best = -math.inf                          # correct extreme init; reset before each fresh top-level call

def solve(node):
    global best
    if not node:
        return 0
    a = solve(node.left)
    b = solve(node.right)
    best = max(best, a + b)               # side quantity, checked at EVERY node
    return max(a, b) + node.val           # CONTRACT value returned to parent — never return `best`
```

## 3. Multiple recursion / Backtracking (choose → explore → un-choose)
```python
def backtrack(idx: int, path: list, result: list[list]) -> None:
    if is_complete_or_invalid(idx, path):
        if is_valid(path):
            result.append(path[:])                 # copy path (append alone would store a reference)
        return
    for choice in range(idx, n):
        if not allowed(choice, path):
            continue                               # prune early
        path.append(choice)                        # CHOOSE
        backtrack(choice + 1, path, result)        # EXPLORE
        path.pop()                                 # UN-CHOOSE
```

## 4. Boolean — multiple calls, OR semantics ("does any branch work")
```python
def solve(idx: int, remaining: int) -> bool:
    if remaining == 0:
        return True                                # success base case
    if idx == n or remaining < 0:
        return False                               # failure base case
    return (solve(idx + 1, remaining - val[idx])   # include this element
            or solve(idx + 1, remaining))          # skip this element
```

## 5. Boolean — multiple calls, AND semantics ("every branch must work")
```python
def solve(node) -> bool:
    if not node:
        return True                                # vacuously true
    return check(node) and solve(node.left) and solve(node.right)
```

## 6. Branching — fixed number of independent recursive calls, explicitly combined
```python
def solve(idx):                            # idx or whatever state defines the subproblem
    if BASE_CASE:
        return BASE_VALUE
    a = solve(stateA)                      # branch 1
    b = solve(stateB)                      # branch 2 — independent of branch 1
    return combine(a, b)                   # name the operator: '+' (fib), 'max' (knapsack), etc.
```

## 7. Aggregation — variable number of calls folded together (loop, not fixed 2)
```python
def aggregate(node) -> int:
    if not node:
        return 0                           # identity value for the fold operator
    total = 1                              # count self (0 if not counting self)
    for child in node.children:            # however many children/choices exist
        total += aggregate(child)          # fold each child's result in
    return total
# Same shape covers: count nodes, sum values, count total ways across many branches.
```

## 8. Per-call result capture (need the value at EVERY call, not just the top one)
```python
result_at = {}                             # or a list indexed by position/idx

def solve(node) -> int:
    if not node:
        return 0
    a = solve(node.left)
    b = solve(node.right)
    my_result = combine(node.val, a, b)
    result_at[node] = my_result            # record what THIS call produced
    return my_result                       # still return — parent needs it too
```

---

**Fast self-check when a new problem shows up:** name the family from the lookup table out loud, then write only that skeleton's shape before filling in problem-specific logic. Don't freehand the structure under pressure.
