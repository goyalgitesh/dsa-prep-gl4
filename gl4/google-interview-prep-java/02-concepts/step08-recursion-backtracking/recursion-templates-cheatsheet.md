# Recursion Template Cheat Sheet — One Skeleton Per Family

Companion to `recursion-mastery-java.md`. That doc has the trees/dry-runs/bugs per template — this is the fast-recall skeleton list. Read the lookup table first to identify the family, then jump to the matching skeleton.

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
```java
int solve(Node node) {
    if (node == null) return BASE_VALUE;  // 0 for depth; Integer.MIN_VALUE/MAX_VALUE if node's own value competes
    int a = solve(node.left);
    int b = solve(node.right);
    return combine(node.val, a, b);       // e.g. 1 + Math.max(a, b)
}
```

## 2. Max/Min — Variant B (answer is a SIDE quantity, not the return value)
```java
int best = Integer.MIN_VALUE;             // correct extreme init; reset before each fresh top-level call

int solve(Node node) {
    if (node == null) return 0;
    int a = solve(node.left);
    int b = solve(node.right);
    best = Math.max(best, a + b);         // side quantity, checked at EVERY node
    return Math.max(a, b) + node.val;     // CONTRACT value returned to parent — never return `best`
}
```

## 3. Multiple recursion / Backtracking (choose → explore → un-choose)
```java
void backtrack(int idx, List<T> path, List<List<T>> result) {
    if (isCompleteOrInvalid(idx, path)) {
        if (isValid(path)) result.add(new ArrayList<>(path));   // explicit copy of path (Java lists are references)
        return;
    }
    for (int choice = idx; choice < n; choice++) {
        if (!allowed(choice, path)) continue;          // prune early
        path.add(choice);                              // CHOOSE
        backtrack(choice + 1, path, result);           // EXPLORE
        path.remove(path.size() - 1);                  // UN-CHOOSE
    }
}
```

## 4. Boolean — multiple calls, OR semantics ("does any branch work")
```java
boolean solve(int idx, int remaining) {
    if (remaining == 0) return true;                   // success base case
    if (idx == n || remaining < 0) return false;       // failure base case
    return solve(idx + 1, remaining - val[idx])        // include this element
        || solve(idx + 1, remaining);                  // skip this element
}
```

## 5. Boolean — multiple calls, AND semantics ("every branch must work")
```java
boolean solve(Node node) {
    if (node == null) return true;                     // vacuously true
    return check(node) && solve(node.left) && solve(node.right);
}
```

## 6. Branching — fixed number of independent recursive calls, explicitly combined
```java
int solve(int idx) {                       // idx or whatever state defines the subproblem
    if (BASE_CASE) return BASE_VALUE;
    int a = solve(stateA);                  // branch 1
    int b = solve(stateB);                  // branch 2 — independent of branch 1
    return combine(a, b);                    // name the operator: '+' (fib), 'max' (knapsack), etc.
}
```

## 7. Aggregation — variable number of calls folded together (loop, not fixed 2)
```java
int aggregate(Node node) {
    if (node == null) return 0;              // identity value for the fold operator
    int total = 1;                            // count self (0 if not counting self)
    for (Node child : node.children) {        // however many children/choices exist
        total += aggregate(child);            // fold each child's result in
    }
    return total;
}
// Same shape covers: count nodes, sum values, count total ways across many branches.
```

## 8. Per-call result capture (need the value at EVERY call, not just the top one)
```java
Map<Node, Integer> resultAt = new HashMap<>();   // or int[] indexed by position/idx

int solve(Node node) {
    if (node == null) return 0;
    int a = solve(node.left);
    int b = solve(node.right);
    int myResult = combine(node.val, a, b);
    resultAt.put(node, myResult);             // record what THIS call produced
    return myResult;                           // still return — parent needs it too
}
```

---

**Fast self-check when a new problem shows up:** name the family from the lookup table out loud, then write only that skeleton's shape before filling in problem-specific logic. Don't freehand the structure under pressure.
