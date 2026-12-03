# 09 - Visual Walkthroughs

## 1. Subsets Recursion Tree (nums = [1, 2, 3])

Every node in the tree is a valid subset. The tree explores "include next" branches.

```
                                    []
                          /          |          \
                       [1]          [2]         [3]
                     /     \         |
                  [1,2]   [1,3]    [2,3]
                    |
                 [1,2,3]

Level 0 (start=0): Try adding 1, 2, 3
Level 1 (start=i+1): Try adding elements after the chosen one
Level 2 (start=i+1): Continue forward
Level 3: No more elements to add
```

**Call trace with indentation**:
```
backtrack(start=0, current=[])        -> ADD []
├── i=0: choose 1
│   backtrack(start=1, current=[1])   -> ADD [1]
│   ├── i=1: choose 2
│   │   backtrack(start=2, current=[1,2]) -> ADD [1,2]
│   │   ├── i=2: choose 3
│   │   │   backtrack(start=3, current=[1,2,3]) -> ADD [1,2,3]
│   │   │   (no more elements)
│   │   │   unchoose 3
│   │   └── end loop
│   │   unchoose 2
│   ├── i=2: choose 3
│   │   backtrack(start=3, current=[1,3]) -> ADD [1,3]
│   │   unchoose 3
│   └── end loop
│   unchoose 1
├── i=1: choose 2
│   backtrack(start=2, current=[2])   -> ADD [2]
│   ├── i=2: choose 3
│   │   backtrack(start=3, current=[2,3]) -> ADD [2,3]
│   │   unchoose 3
│   └── end loop
│   unchoose 2
├── i=2: choose 3
│   backtrack(start=3, current=[3])   -> ADD [3]
│   unchoose 3
└── end loop

Total subsets: 8 = 2^3  [verified: [], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3]]
```

### With Duplicates (nums = [1, 2, 2]) - Subsets II

```
Sorted: [1, 2, 2]

                                    []
                          /          |          \
                       [1]          [2]         [2] <- PRUNED (i>start && nums[i]==nums[i-1])
                     /     \         |
                  [1,2]   [1,2]    [2,2]
                    |     PRUNED
                 [1,2,2]

Actual tree after pruning:
                                    []
                          /          |
                       [1]          [2]
                     /     \         |
                  [1,2]   (skip)   [2,2]
                    |
                 [1,2,2]

Result: [], [1], [1,2], [1,2,2], [2], [2,2]  (6 subsets)
```

---

## 2. Permutations Recursion Tree (nums = [1, 2, 3])

Each level chooses which element to place at that position. All unused elements are candidates.

```
                                        []
                        /                |                \
                    [1]                 [2]               [3]
                   / \                 / \               / \
              [1,2] [1,3]        [2,1] [2,3]       [3,1] [3,2]
                |     |            |     |           |     |
           [1,2,3] [1,3,2]   [2,1,3] [2,3,1]  [3,1,2] [3,2,1]
```

**Call trace with used[] array**:
```
backtrack(used=[F,F,F], current=[])
├── i=0: used[0]=T, current=[1]
│   ├── i=0: SKIP (used)
│   ├── i=1: used[1]=T, current=[1,2]
│   │   ├── i=0,1: SKIP
│   │   ├── i=2: used[2]=T, current=[1,2,3] -> FOUND! 
│   │   └── used[2]=F
│   │   unchoose: used[1]=F, pop
│   ├── i=2: used[2]=T, current=[1,3]
│   │   ├── i=0,2: SKIP
│   │   ├── i=1: used[1]=T, current=[1,3,2] -> FOUND!
│   │   └── used[1]=F
│   │   unchoose: used[2]=F, pop
│   └── unchoose: used[0]=F, pop
├── i=1: used[1]=T, current=[2]
│   ├── i=0: current=[2,1] -> ... -> [2,1,3] FOUND!
│   ├── i=2: current=[2,3] -> ... -> [2,3,1] FOUND!
│   └── unchoose
├── i=2: used[2]=T, current=[3]
│   ├── i=0: current=[3,1] -> ... -> [3,1,2] FOUND!
│   ├── i=1: current=[3,2] -> ... -> [3,2,1] FOUND!
│   └── unchoose

Total: 6 = 3! permutations
```

### Permutations with Duplicates (nums = [1, 1, 2])

```
Sorted: [1, 1, 2]

                                        []
                        /                |                \
                    [1]                 [1]               [2]
                   (idx 0)         PRUNED(*)           (idx 2)
                   / \                                   / \
              [1,1] [1,2]                          [2,1] [2,1]
             (idx 1) (idx 2)                      (idx 0) PRUNED(*)
                |     |                             |
           [1,1,2] [1,2,1]                     [2,1,1]
           
(*) Pruned by: i>0 && nums[i]==nums[i-1] && !used[i-1]

At root level:
  i=0: pick nums[0]=1, used=[T,F,F] -> proceed
  i=1: nums[1]==nums[0] && !used[0]? No, used[0]=F... wait.
       Actually at root, used[0] was just unset. Let me redo:

After i=0 subtree completes, used=[F,F,F]:
  i=1: nums[1]=1 == nums[0]=1 AND !used[0] (used[0]=false) -> SKIP!
  i=2: nums[2]=2, proceed with used=[F,F,T], current=[2]
    i=0: pick nums[0]=1, used=[T,F,T], current=[2,1]
      i=1: pick nums[1]=1, used=[T,T,T], current=[2,1,1] -> FOUND!
    i=1: nums[1]==nums[0] && !used[0](false after unchoose) -> SKIP!

Result: [1,1,2], [1,2,1], [2,1,1] = 3!/2! = 3 unique permutations
```

---

## 3. Combination Sum Recursion Tree (candidates = [2, 3, 6, 7], target = 7)

Elements can be reused. Pass `i` (not `i+1`). Sorted for early break.

```
Target = 7

                                    remain=7
                    /           |            |          \
               pick 2        pick 3       pick 6      pick 7
              remain=5      remain=4     remain=1    remain=0 -> [7] FOUND!
             /    |    \      |    \        |
          pick2  pick3 pick6 pick3 pick6   6>1
         rem=3  rem=2  6>3  rem=1  6>4   BREAK
        / |  \    |          |
      p2 p3 p6  3>2        3>1
     r=1  r=0 6>1 BREAK   BREAK
      |  [2,2,3]
    2>1  FOUND!
   BREAK
```

**Detailed trace showing pruning**:
```
backtrack(remain=7, start=0, current=[])
├── i=0: candidates[0]=2, remain=5, current=[2]
│   ├── i=0: 2, remain=3, current=[2,2]
│   │   ├── i=0: 2, remain=1, current=[2,2,2]
│   │   │   ├── i=0: 2 > 1 -> BREAK (all subsequent >= 2 > 1)
│   │   │   └── PRUNED entire subtree
│   │   ├── i=1: 3, remain=0, current=[2,2,3] -> FOUND!
│   │   ├── i=2: 6 > 3 -> BREAK
│   │   └── PRUNED
│   ├── i=1: 3, remain=2, current=[2,3]
│   │   ├── i=1: 3 > 2 -> BREAK
│   │   └── PRUNED
│   ├── i=2: 6 > 5 -> BREAK
│   └── PRUNED
├── i=1: candidates[1]=3, remain=4, current=[3]
│   ├── i=1: 3, remain=1, current=[3,3]
│   │   ├── i=1: 3 > 1 -> BREAK
│   │   └── PRUNED
│   ├── i=2: 6 > 4 -> BREAK
│   └── PRUNED
├── i=2: candidates[2]=6, remain=1, current=[6]
│   ├── i=2: 6 > 1 -> BREAK
│   └── PRUNED
├── i=3: candidates[3]=7, remain=0, current=[7] -> FOUND!
└── end

Result: [[2,2,3], [7]]
Nodes explored: 14 (vs. unbounded without pruning)
```

---

## 4. N-Queens Recursion Tree (n = 4)

Place queens row by row. At each row, try each column. Prune if column or diagonal is attacked.

```
Legend: Q=queen placed, X=attacked (pruned), .=empty

Row 0: Try columns 0,1,2,3
                                    (empty board)
                /          |              |           \
           Q at (0,0)  Q at (0,1)   Q at (0,2)   Q at (0,3)
           
Branch: Queen at (0,0)
Row 1: col0=SAME_COL, col1=DIAGONAL, col2=ok, col3=ok

    Q . . .        Q . . .
    . . Q .        . . . Q
    Row 2:         Row 2:
    
  Q at (0,0), (1,2):
  Row 2: col0=COL_0, col1=DIAG, col2=COL_2, col3=DIAG -> ALL BLOCKED!
  BACKTRACK!
  
  Q at (0,0), (1,3):
  Row 2: col0=COL_0, col1=ok!, col2=DIAG, col3=COL_3
  
    Q . . .
    . . . Q
    . Q . .
    Row 3: col0=DIAG, col1=COL_1, col2=DIAG, col3=COL_3 -> ALL BLOCKED!
    BACKTRACK!

Branch: Queen at (0,1)
Row 1: col0=DIAG, col1=COL, col2=DIAG, col3=ok

  . Q . .
  . . . Q
  Row 2: col0=ok!, col1=COL_1, col2=DIAG, col3=COL_3
  
    . Q . .
    . . . Q
    Q . . .
    Row 3: col0=COL_0, col1=COL_1, col2=ok!, col3=COL_3
    
      . Q . .       SOLUTION #1!
      . . . Q
      Q . . .
      . . Q .

Branch: Queen at (0,2)
Row 1: col0=ok!, col1=DIAG, col2=COL, col3=DIAG

  . . Q .
  Q . . .
  Row 2: col0=COL_0, col1=DIAG, col2=COL_2, col3=ok!
  
    . . Q .
    Q . . .
    . . . Q
    Row 3: col0=COL_0, col1=ok!, col2=COL_2, col3=COL_3
    
      . . Q .       SOLUTION #2!
      Q . . .
      . . . Q
      . Q . .
```

**Full decision tree with pruning marked**:
```
Row 0, Col 0: PLACE
├── Row 1, Col 0: X (same col)
├── Row 1, Col 1: X (diagonal: 0-0=0, 1-1=0)
├── Row 1, Col 2: PLACE
│   ├── Row 2, Col 0: X (diag with row1)
│   ├── Row 2, Col 1: X (diag with row0)
│   ├── Row 2, Col 2: X (same col as row1)
│   └── Row 2, Col 3: X (diag with row1)
│   DEAD END -> backtrack
├── Row 1, Col 3: PLACE
│   ├── Row 2, Col 0: X (same col as row0)
│   ├── Row 2, Col 1: PLACE
│   │   ├── Row 3, Col 0: X (diag with row2)
│   │   ├── Row 3, Col 1: X (same col as row2)
│   │   ├── Row 3, Col 2: X (diag with row1)
│   │   └── Row 3, Col 3: X (same col as row1)
│   │   DEAD END -> backtrack
│   ├── Row 2, Col 2: X (diag with row1)
│   └── Row 2, Col 3: X (same col as row1)
│   DEAD END -> backtrack
DEAD END for Col 0 start -> backtrack

Row 0, Col 1: PLACE
├── Row 1, Col 0: X (diagonal)
├── Row 1, Col 1: X (same col)
├── Row 1, Col 2: X (diagonal)
├── Row 1, Col 3: PLACE
│   ├── Row 2, Col 0: PLACE
│   │   ├── Row 3, Col 0: X (same col)
│   │   ├── Row 3, Col 1: X (same col as row0)
│   │   ├── Row 3, Col 2: PLACE -> SOLUTION! [1,3,0,2]
│   │   └── ...
│   ...

Solutions found: [1,3,0,2] and [2,0,3,1]
Total nodes explored: ~24 (vs 256 without pruning)
```

---

## 5. Generate Parentheses Recursion Tree (n = 3)

At each step: add '(' if open < n, add ')' if close < open.

```
Legend: (o,c) = (open_count, close_count)

                                ""
                               (0,0)
                                |
                               "("
                              (1,0)
                       /               \
                    "(("              "()"
                   (2,0)             (1,1)
                  /     \               |
              "((("    "(()"          "()("
              (3,0)    (2,1)         (2,1)
                |      /    \        /    \
            "((()""(()(" "(())"  "()((" "()()"
            (3,1) (3,1)  (2,2)  (3,1)  (2,2)
              |     |      |      |       |
          "((()" "(()(" "(()(""()((""()()"
                   ...    ...    ...     ...
```

**Full tree with all paths to leaves**:

```
                                         "" (0,0)
                                         |
                                        "(" (1,0)
                              /                        \
                         "((" (2,0)                   "()" (1,1)
                      /            \                      |
                "(((" (3,0)    "(()" (2,1)           "()(" (2,1)
                    |          /         \           /         \
             "((())" (3,1)  "(()(" (3,1) "(())" (2,2) "()((" (3,1) "()()" (2,2)
                 |           |             |           |            |
          "((()))" (3,2)  "(()()" (3,2)  "(())(" ... "()(()" (3,2) "()()" ... 
              |              |                           |
         "((())) " (3,3)  "(()())" (3,3)           "()(())" (3,3)
          FOUND!          FOUND!                    FOUND!
          
Continuing other branches...
         "(())()" (3,3) FOUND!    "()()()" (3,3) FOUND!
```

**Cleaner view - just the valid paths**:
```
Path 1: ( -> ( -> ( -> ) -> ) -> )  =>  "((()))"
Path 2: ( -> ( -> ) -> ( -> ) -> )  =>  "(()())"
Path 3: ( -> ( -> ) -> ) -> ( -> )  =>  "(())()"
Path 4: ( -> ) -> ( -> ( -> ) -> )  =>  "()(())"
Path 5: ( -> ) -> ( -> ) -> ( -> )  =>  "()()()"

Decision at each step:
- Can add '(' if open < 3
- Can add ')' if close < open
- Both conditions can be true simultaneously (branching point)
```

**Pruning visualization** (showing what gets cut):
```
                    "" (0,0)
                   /        \
                "(" (1,0)   ")" X PRUNED (close=0, not < open=0)
               /       \
          "((" (2,0)   "()" (1,1)
         /    \    \       |      \
    "(((" X    "(()" "()" "()" "())" X PRUNED (close=1, not < open=1... 
   (open=3)  (2,1)  X     X         wait: close=2 > open=1, PRUNED)
   can't     OK
   add more
   '(' 
   
Actually let me be more precise:

At "((" (open=2, close=0):
  Add '(': "(((" open=3 -> can't add more '(' after this (open==n)
  Add ')': "(()" open=2, close=1 -> OK

At "()" (open=1, close=1):
  Add '(': "()(" open=2, close=1 -> OK
  Add ')': X PRUNED because close(1) is NOT < open(1)
  
This constraint (close < open to add ')') prevents EVERY invalid sequence.
```

---

## Summary: How to Draw Recursion Trees

### General Rules:
1. **Root** = initial state (empty solution)
2. **Each level** = one decision point
3. **Branches** = available choices at that point
4. **Leaves** = complete solutions (or dead ends)
5. **X marks** = pruned branches (constraint violated)

### Tips for Whiteboard:
- Draw only 2-3 levels deep for large trees
- Mark pruned branches clearly with X and reason
- Show at least one complete path to a solution
- Annotate state parameters at each node
- Use dotted lines for "and so on..." subtrees

### Mental Model:
- Subsets: Binary tree (include/exclude), all nodes are results
- Permutations: n-ary tree getting narrower, only leaves are results
- Combinations: Like subsets but only collect at specific depth
- Constraint problems: n-ary with many pruned branches
