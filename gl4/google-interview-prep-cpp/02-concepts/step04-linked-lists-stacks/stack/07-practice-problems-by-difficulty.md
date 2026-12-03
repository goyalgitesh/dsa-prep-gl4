# 07 - Practice Problems by Difficulty

## Tier 1: Warm-Up (Easy/Medium - Should Solve in <10 min)

| # | Problem | LC | Key Technique |
|---|---|---|---|
| 1 | Valid Parentheses | 20 | Push expected close, match |
| 2 | Min Stack | 155 | Auxiliary min stack |
| 3 | Evaluate Reverse Polish Notation | 150 | Direct stack eval |
| 4 | Implement Queue using Stacks | 232 | Two-stack inversion |
| 5 | Remove All Adjacent Duplicates | 1047 | Stack as result builder |
| 6 | Baseball Game | 682 | Stack simulation |
| 7 | Backspace String Compare | 844 | Stack or two-pointer |

## Tier 2: Core (Medium - Should Solve in 15-20 min)

| # | Problem | LC | Key Technique |
|---|---|---|---|
| 8 | Decode String | 394 | Two stacks: string + count |
| 9 | Asteroid Collision | 735 | Collision resolution loop |
| 10 | Basic Calculator II | 227 | Previous-operator pattern |
| 11 | Simplify Path | 71 | Stack of directory names |
| 12 | Minimum Remove to Make Valid | 1249 | Two-pass or index set |
| 13 | Minimum Add for Valid Parens | 921 | Open/close counter |
| 14 | Score of Parentheses | 856 | Depth-based scoring |
| 15 | Daily Temperatures | 739 | Monotonic stack (see other guide) |
| 16 | Remove K Digits | 402 | Greedy with stack |
| 17 | Validate Stack Sequences | 946 | Simulate push/pop sequence |

## Tier 3: Interview Level (Medium-Hard - Target 20-25 min)

| # | Problem | LC | Key Technique |
|---|---|---|---|
| 18 | Basic Calculator | 224 | Sign stack + context save |
| 19 | Longest Valid Parentheses | 32 | Index stack + boundary |
| 20 | Exclusive Time of Functions | 636 | Call stack simulation |
| 21 | Basic Calculator III | 772 | Recursive descent |
| 22 | Design Stack with Increment | 1381 | Lazy propagation |
| 23 | Number of Atoms | 726 | Stack of maps |
| 24 | Robot Collisions | 2751 | Sort + collision stack |
| 25 | Design a Text Editor | 2296 | Two-stack (gap buffer) |

## Recommended Practice Order

### Week 1: Foundations
- Day 1: LC 20, 155, 232
- Day 2: LC 150, 1047, 844
- Day 3: LC 394, 71

### Week 2: Core Patterns
- Day 4: LC 227, 921, 1249
- Day 5: LC 735, 856, 946
- Day 6: LC 402, 636

### Week 3: Hard Problems
- Day 7: LC 224, 32
- Day 8: LC 772, 726
- Day 9: LC 2751, 2296
- Day 10: Review + LC 301 (BFS approach)

## Problem Groupings by Pattern

### Matching/Validation
LC 20, 32, 921, 856, 1249, 301, 22

### Expression Evaluation
LC 224, 227, 772, 150

### Nested Structure Decode/Parse
LC 394, 726, 591

### Simulation/Collision
LC 735, 2751, 636

### Stack Design
LC 155, 1381, 2296, 232

### Greedy + Stack
LC 402, 1047, 844, 946

## Self-Assessment Checkpoints

**You're ready for L4 interviews when you can**:
- [ ] Solve any Tier 1 problem in under 8 minutes
- [ ] Solve Tier 2 problems in 15 minutes with clean code
- [ ] Identify the stack pattern within 2 minutes of reading a new problem
- [ ] Implement Basic Calculator III without hints
- [ ] Explain the lazy propagation trick in Design Stack with Increment
- [ ] Handle all edge cases for Longest Valid Parentheses
- [ ] Convert any recursive solution to iterative with explicit stack
