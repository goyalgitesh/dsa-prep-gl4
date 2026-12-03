

### Backtracking/Recursion template

```python
def backtrack(state, results, index_or_target):
    # 1. SUCCESS BASE CASE: Have we reached our goal?
    if is_valid_target(state):
        results.append(state.copy())  # Important: Save a COPY of the state
        return

    # 2. FAILURE BASE CASE (Pruning): Have we broken a rule or gone out of bounds?
    if is_invalid(state):
        return

    # 3. EXPLORE CHOICES: What can we do from this current position?
    for i in range(index, len(choices)):

        # A. CHOOSE: Make a single decision and update the state
        state.append(choices[i])
        mark_visited(choices[i])  # If applicable

        # B. EXPLORE: Recurse into the next level of the tree
        # (Sometimes passing 'i' to reuse elements, or 'i + 1' to prevent reuse)
        backtrack(state, results, i)  # or i + 1

        # C. UNCHOOSE (The Backtrack): Undo the exact decision made in step A
        state.pop()
        unmark_visited(choices[i])  # If applicable
```
