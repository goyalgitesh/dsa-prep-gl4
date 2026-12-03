# Trees - Problem Solving Framework

## Decision: Top-Down vs Bottom-Up

```
Do I need info from PARENT to solve children? → Top-down (pass parameters down)
  Examples: good nodes (pass maxSoFar), path sum (pass remaining)

Do I need info from CHILDREN to solve parent? → Bottom-up (return values up)
  Examples: height, diameter, max path sum, BST validation

Do I need BOTH? → Two-pass or combination
  Examples: rerooting (pass 1 bottom-up, pass 2 top-down)
```

## Decision: DFS vs BFS

```
Need level-by-level? → BFS
Need depth-first exploration? → DFS
Need shortest path in tree? → BFS
Need path from root to leaf? → DFS
Need to process leaves first? → Postorder DFS (bottom-up)
```

## Common Patterns

| Pattern | Return Type | Global Update |
|---------|------------|---------------|
| Height/Depth | `int` | - |
| Diameter | `int` (height) | `max(l + r)` |
| Max Path Sum | `int` (best one-sided) | `max(l + r + val)` |
| BST Validation | `{min, max}` or `bool` | - |
| Include/Exclude | `{with, without}` | - |
| Subtree Sum | `int` | Track max |

## Common Mistakes

1. **Forgetting null base case**: Always handle `if (!node) return base;`
2. **Confusing height vs depth**: Height = bottom-up (leaf=0), Depth = top-down (root=0)
3. **Path sum confusion**: "Path" in tree can mean root-to-leaf, any-to-any, or node-to-descendant
4. **BST validation with INT_MIN/MAX**: Use `float('-inf')` / `float('inf')` bounds (Python ints don't overflow, but node values can equal the extremes)
5. **Modifying tree during traversal**: Be careful with flatten/delete operations

## Interview Tips

1. **Start with the recursive structure**: "For each node, I need [X] from left and [Y] from right, and I return [Z] to parent."
2. **Identify the answer location**: Is it at a specific node? Any node? Only leaves? Root?
3. **Handle the global variable pattern**: "I'll use a class member to track the global optimum, updated at each node."
