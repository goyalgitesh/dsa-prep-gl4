# 12-Day Google L4 Study Plan (Maximum ROI)

## The 5 Things That Win Google L4 Interviews

### 1. Pattern Recognition Speed (40% of success)
You have 45 minutes. If you spend 15 minutes figuring out the approach, you won't finish.
- **Study**: Read `07-problem-solving-framework.md` in EVERY pattern guide
- **Practice**: For each problem, write the pattern name BEFORE coding

### 2. Clean Implementation (25% of success)
Google values readable, bug-free code over clever solutions.
- **Always** use the templates from the guides
- **Always** name variables meaningfully
- **Always** handle edge cases explicitly

### 3. Communication (20% of success)
Think out loud. Structure your approach:
- "I notice this is a [pattern] problem because [signal]"
- "My approach is [algorithm] with time O(X) and space O(Y)"
- "Let me handle these edge cases: [list]"
- "Let me trace through this example..."

### 4. Time & Space Optimization (10% of success)
Google L4 expects you to identify O(n) vs O(n log n) vs O(n²) and choose optimally.
- State complexity BEFORE coding
- If asked "can you do better?" — look for: hash map, binary search, or two-pointer optimization

### 5. Testing & Edge Cases (5% of success)
After coding, trace through:
- Empty input
- Single element
- All same values
- Maximum constraints

---

## Daily Schedule

### Day 1: Graphs (BFS/DFS)
**Read**: `graphs/01-fundamentals.md`, `graphs/02-bfs-problems.md`, `graphs/03-dfs-problems.md`

**Must-solve** (25 min each):
- [ ] Number of Islands (LC 200) — flood fill template
- [ ] Rotting Oranges (LC 994) — multi-source BFS
- [ ] Course Schedule II (LC 210) — topological sort
- [ ] Pacific Atlantic Water Flow (LC 417) — multi-source DFS

**Templates to memorize**:
- BFS on grid (4-direction)
- DFS with coloring (white/gray/black for cycle detection)
- Kahn's topological sort

---

### Day 2: Graphs (Shortest Path + Union-Find)
**Read**: `graphs/04-shortest-path.md`, `graphs/06-union-find.md`

**Must-solve**:
- [ ] Network Delay Time (LC 743) — Dijkstra
- [ ] Cheapest Flights Within K Stops (LC 787) — modified Bellman-Ford
- [ ] Accounts Merge (LC 721) — Union-Find
- [ ] Path With Minimum Effort (LC 1631) — Dijkstra on grid

**Templates to memorize**:
- Dijkstra with priority queue
- Union-Find with path compression + union by rank

---

### Day 3: Trees
**Read**: `trees/01-fundamentals.md`, `trees/03-intermediate-problems.md`, `trees/06-tree-dp.md`

**Must-solve**:
- [ ] Binary Tree Maximum Path Sum (LC 124) — bottom-up + global
- [ ] Lowest Common Ancestor (LC 236) — bottom-up
- [ ] Serialize and Deserialize (LC 297) — preorder encoding
- [ ] Validate BST (LC 98) — bound passing
- [ ] All Nodes Distance K (LC 863) — parent map + BFS
- [ ] House Robber III (LC 337) — tree DP include/exclude

**Templates to memorize**:
- Bottom-up DFS returning info to parent
- Top-down DFS passing info to children
- Level-order BFS

---

### Day 4: Binary Search
**Read**: `binary-search/01-fundamentals.md`, `binary-search/03-intermediate-problems.md`, `binary-search/04-binary-search-on-answer.md`

**Must-solve**:
- [ ] Search in Rotated Sorted Array (LC 33) — modified BS
- [ ] Find Peak Element (LC 162) — slope-based
- [ ] Koko Eating Bananas (LC 875) — BS on answer
- [ ] Capacity to Ship Packages (LC 1011) — BS on answer
- [ ] Split Array Largest Sum (LC 410) — BS on answer
- [ ] Median of Two Sorted Arrays (LC 4) — BS on partition

**Templates to memorize**:
- Minimize: `while(lo<hi) { if(feasible(mid)) hi=mid; else lo=mid+1; }`
- Maximize: `while(lo<hi) { mid=lo+(hi-lo+1)/2; if(feasible(mid)) lo=mid; else hi=mid-1; }`
- The 3 questions: search space? predicate? which boundary?

---

### Day 5: Sliding Window
**Read**: `sliding-window/01-fundamentals.md`, `sliding-window/02-basic-problems.md`, `sliding-window/03-intermediate-problems.md`

**Must-solve**:
- [ ] Longest Substring Without Repeating (LC 3) — variable, no dup
- [ ] Minimum Window Substring (LC 76) — variable, shortest
- [ ] Max Consecutive Ones III (LC 1004) — variable, at most k
- [ ] Subarrays with K Different Integers (LC 992) — atMost(K)-atMost(K-1)
- [ ] Sliding Window Maximum (LC 239) — monotonic deque

**Templates to memorize**:
- Variable window (longest): expand right, shrink while invalid
- Variable window (shortest): expand right, shrink while valid
- exactly(K) = atMost(K) - atMost(K-1)

---

### Day 6: Dynamic Programming (Linear + Knapsack)
**Read**: `dynamic-programming/01-fundamentals.md`, `dynamic-programming/02-linear-dp.md`, `dynamic-programming/05-knapsack-dp.md`

**Must-solve**:
- [ ] House Robber (LC 198) — linear include/exclude
- [ ] Coin Change (LC 322) — unbounded knapsack
- [ ] Longest Increasing Subsequence (LC 300) — O(n log n)
- [ ] Partition Equal Subset Sum (LC 416) — 0/1 knapsack
- [ ] Word Break (LC 139) — linear DP
- [ ] Maximum Product Subarray (LC 152) — track min and max

**Key insight**: Define state as "minimum info needed for future decisions"

---

### Day 7: Dynamic Programming (Strings + Intervals)
**Read**: `dynamic-programming/04-two-sequence-dp.md`, `dynamic-programming/06-interval-dp.md`

**Must-solve**:
- [ ] Edit Distance (LC 72) — two-sequence
- [ ] Longest Common Subsequence (LC 1143) — two-sequence
- [ ] Longest Palindromic Subsequence (LC 516) — interval/two-seq
- [ ] Burst Balloons (LC 312) — interval DP
- [ ] Best Time to Buy/Sell Stock with Cooldown (LC 309) — state machine
- [ ] Target Sum (LC 494) — 0/1 knapsack variant

**Key insight for two-sequence**: `dp[i][j]` = answer for first i chars of s1 and first j chars of s2

---

### Day 8: Backtracking
**Read**: `backtracking/01-fundamentals.md`, `backtracking/02-subsets-combinations.md`, `backtracking/05-grid-backtracking.md`

**Must-solve**:
- [ ] Subsets (LC 78) — include/exclude template
- [ ] Permutations (LC 46) — swap or used-array
- [ ] Combination Sum (LC 39) — unbounded with start index
- [ ] Generate Parentheses (LC 22) — constrained generation
- [ ] Word Search (LC 79) — grid DFS + backtrack
- [ ] N-Queens (LC 51) — constraint propagation

**Template to memorize**:
```
void backtrack(state, choices):
    if (base_case): add to result; return
    for choice in choices:
        if (valid(choice)):
            make(choice)
            backtrack(next_state, remaining_choices)
            undo(choice)
```

---

### Day 9: Greedy + Intervals
**Read**: `greedy/01-fundamentals.md`, `greedy/02-interval-problems.md`, `greedy/03-array-greedy.md`

**Must-solve**:
- [ ] Merge Intervals (LC 56) — sort + sweep
- [ ] Non-overlapping Intervals (LC 435) — interval scheduling
- [ ] Jump Game II (LC 45) — greedy BFS-like
- [ ] Task Scheduler (LC 621) — frequency greedy
- [ ] Meeting Rooms II (LC 253) — sweep line / heap
- [ ] Candy (LC 135) — two-pass greedy

**Key insight**: If greedy fails, it's probably DP. Test greedy with counterexamples.

---

### Day 10: Design + Stack + Prefix Sum
**Read**: `hash-design/03-design-data-structures.md`, `stack/03-expression-evaluation.md`, `prefix-sum/01-fundamentals.md`

**Must-solve**:
- [ ] LRU Cache (LC 146) — doubly linked list + hashmap
- [ ] Insert Delete GetRandom O(1) (LC 380) — array + hashmap
- [ ] Basic Calculator (LC 224) — recursive descent
- [ ] Subarray Sum Equals K (LC 560) — prefix + hashmap
- [ ] Time Based Key-Value Store (LC 981) — hashmap + binary search

**Design template**:
1. Clarify requirements (what operations? what complexity?)
2. Choose data structures
3. Define class API
4. Implement core operations
5. Handle edge cases

---

### Day 11: Weak Area Deep Dive
Pick your 3 weakest patterns from Days 1-10. For each:
- Re-read the `07-problem-solving-framework.md`
- Solve 2-3 NEW problems (25 min timer)
- If stuck after 10 min, read the approach, then code it yourself

**Also solve these high-frequency Google problems if not done**:
- [ ] Trapping Rain Water (LC 42)
- [ ] Longest Consecutive Sequence (LC 128)
- [ ] Product of Array Except Self (LC 238)
- [ ] Group Anagrams (LC 49)
- [ ] Find Median from Data Stream (LC 295)

---

### Day 12: Mock Interview Simulation
**Morning**: 2 problems, 45 min each. Talk out loud. Time yourself.
Pick from:
- 1 Graph/Tree medium-hard
- 1 DP or Binary Search hard

**Afternoon**: 2 more problems, same format.
Pick from:
- 1 Design problem
- 1 Sliding Window or Backtracking medium

**Evening**: Review all `07-problem-solving-framework.md` decision trees.
Write down on paper: "When I see X signal → I use Y pattern"

---

## Problem-to-Pattern Cheat Sheet (Memorize This)

| Signal in Problem | Pattern |
|-------------------|---------|
| "Shortest path" / "minimum steps" | BFS |
| "Connected components" / "groups" | DFS or Union-Find |
| "Dependencies" / "ordering" | Topological Sort |
| "Weighted shortest path" | Dijkstra |
| "Minimum/maximum that satisfies condition" | Binary Search on Answer |
| "Contiguous subarray with property" | Sliding Window |
| "Subarray sum = k" | Prefix Sum + HashMap |
| "Generate all / enumerate" | Backtracking |
| "Optimal choice affects future" | Dynamic Programming |
| "Locally optimal = globally optimal" | Greedy |
| "Merge overlapping intervals" | Sort + Sweep |
| "Next greater/smaller" | Monotonic Stack |
| "Stream median / top-k" | Heap |
| "Prefix matching / dictionary" | Trie |
| "O(1) insert/delete/random" | HashMap + Array |
| "Nested structure / matching" | Stack |
| "Sorted + find pair" | Two Pointers |
| "Tree: info from children" | Bottom-up DFS |
| "Tree: info from parent" | Top-down DFS |

---

## The Night Before

1. Re-read this cheat sheet
2. Review templates you wrote down
3. Sleep well (seriously — fatigue kills problem-solving speed)

## During the Interview

1. **First 3 min**: Understand the problem. Ask clarifying questions. State examples.
2. **Next 5 min**: Identify pattern. State approach and complexity. Get confirmation.
3. **Next 25 min**: Code cleanly. Use meaningful names. Handle edge cases.
4. **Last 7 min**: Trace through example. Test edge cases. Optimize if asked.

If stuck: "Let me think about what data structure gives me efficient [operation]" or "Let me consider what subproblems this breaks into."
