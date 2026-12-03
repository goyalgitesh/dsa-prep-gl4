

### Backtracking/Recursion template

```cpp
void backtrack(State& state, vector<Result>& results, int index/target) {
    // 1. SUCCESS BASE CASE: Have we reached our goal?
    if (isValidTarget(state)) {
        results.push_back(state.copy()); // Important: Save a COPY of the state
        return; 
    }
    
    // 2. FAILURE BASE CASE (Pruning): Have we broken a rule or gone out of bounds?
    if (isInvalid(state)) {
        return; 
    }
    
    // 3. EXPLORE CHOICES: What can we do from this current position?
    for (int i = index; i < choices.size(); i++) {
        
        // A. CHOOSE: Make a single decision and update the state
        state.add(choices[i]);
        markVisited(choices[i]); // If applicable
        
        // B. EXPLORE: Recurse into the next level of the tree
        // (Sometimes passing 'i' to reuse elements, or 'i + 1' to prevent reuse)
        backtrack(state, results, i (or i + 1));
        
        // C. UNCHOOSE (The Backtrack): Undo the exact decision made in step A
        state.remove(choices[i]);
        unmarkVisited(choices[i]); // If applicable
    }
}

```
