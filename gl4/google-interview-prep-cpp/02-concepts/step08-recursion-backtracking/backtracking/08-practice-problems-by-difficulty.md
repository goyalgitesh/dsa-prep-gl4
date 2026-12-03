# 08 - Practice Problems by Difficulty (30 Problems)

## Tier 1: Warm-Up (Foundation Building)

These build muscle memory for the core templates.

| # | Problem | LC # | Pattern | Key Technique |
|---|---------|------|---------|---------------|
| 1 | Subsets | 78 | Subsets | Basic include/exclude |
| 2 | Combinations | 77 | Combinations | Size constraint + start index |
| 3 | Permutations | 46 | Permutations | used[] array |
| 4 | Letter Combinations of Phone | 17 | Cartesian product | Fixed mapping, level = digit |
| 5 | Generate Parentheses | 22 | Constrained generation | open/close counts as constraint |
| 6 | Combination Sum | 39 | Combinations | Element reuse (pass i not i+1) |
| 7 | Binary Watch | 401 | Combinations | Choose k bits from 10 positions |
| 8 | Subsets II | 90 | Subsets + dedup | Sort + skip at same level |
| 9 | Combination Sum III | 216 | Combinations | Fixed pool [1-9], triple constraint |
| 10 | Palindrome Partitioning | 131 | Partitioning | Precompute palindrome + split |

**Goal**: Complete all 10 within 20-25 minutes each. If any take longer, revisit the template.

---

## Tier 2: Standard Interview (Google L4 Level)

These are the most frequently asked backtracking problems at top companies.

| # | Problem | LC # | Pattern | Key Technique |
|---|---------|------|---------|---------------|
| 11 | Permutations II | 47 | Permutations + dedup | Sort + !used[i-1] |
| 12 | Combination Sum II | 40 | Combinations + dedup | Sort + skip + no reuse |
| 13 | Word Search | 79 | Grid backtracking | 4-directional DFS + visited |
| 14 | N-Queens | 51 | Constraint satisfaction | Column + diagonal tracking |
| 15 | Restore IP Addresses | 93 | Partitioning | Fixed 4 segments, validation |
| 16 | Path Sum II | 113 | Tree backtracking | DFS on tree, target sum |
| 17 | Word Break II | 140 | Partitioning + memo | Backtrack + memoization |
| 18 | Partition to K Equal Sum Subsets | 698 | Bin packing | Sort desc + multiple pruning |
| 19 | Beautiful Arrangement | 526 | Permutations | Divisibility constraint |
| 20 | Factor Combinations | 254 | Combinations | Start from smallest factor |

**Goal**: Complete within 25-35 minutes each. Focus on clean code + correct pruning.

---

## Tier 3: Advanced (Differentiation Problems)

These separate strong candidates. They combine backtracking with other techniques.

| # | Problem | LC # | Pattern | Key Technique |
|---|---------|------|---------|---------------|
| 21 | Sudoku Solver | 37 | Constraint satisfaction | Propagation + MCV |
| 22 | Word Search II | 212 | Grid + Trie | Trie-guided DFS |
| 23 | Expression Add Operators | 282 | Partitioning + eval | Track lastOperand for * |
| 24 | Remove Invalid Parentheses | 301 | Pruned BFS/backtrack | Count removals first |
| 25 | Unique Paths III | 980 | Grid Hamiltonian path | Count cells + exhaustive DFS |
| 26 | N-Queens II | 52 | Constraint + counting | Same as 51 but count only |
| 27 | Concatenated Words | 472 | Backtrack + DP | Word break on each word |
| 28 | Zuma Game | 488 | Backtrack + simulation | Insert at each position + reduce |
| 29 | Android Unlock Patterns | 351 | Constraint + symmetry | Skip table + 4+4+1 symmetry |
| 30 | Tiling a Rectangle with Fewest Squares | 1240 | Backtrack + greedy | Place largest square in corner |

**Goal**: 35-45 minutes each. Focus on optimization and handling edge cases.

---

## Study Plan: 2-Week Sprint

### Week 1: Templates and Standard Problems

| Day | Problems | Focus |
|-----|----------|-------|
| Mon | #1, #2, #3 | Core templates: subsets, combinations, permutations |
| Tue | #4, #5, #6 | Variations: phone, parentheses, reuse |
| Wed | #7, #8, #9, #10 | Dedup and partitioning |
| Thu | #11, #12, #13 | Dedup in permutations, grid |
| Fri | #14, #15, #16 | Constraint satisfaction, partitioning |
| Sat | Review week 1, re-solve any problem > 25 min |
| Sun | #17, #18 | Memoization + bin packing |

### Week 2: Advanced and Timed Practice

| Day | Problems | Focus |
|-----|----------|-------|
| Mon | #19, #20, #21 | Complex constraints |
| Tue | #22, #23 | Trie + expression evaluation |
| Wed | #24, #25, #26 | BFS variant, counting |
| Thu | #27, #28 | Combined patterns |
| Fri | #29, #30 | Symmetry + greedy hybrid |
| Sat | Mock: Pick 2 random Tier 2, solve in 30 min each |
| Sun | Mock: Pick 1 Tier 3, solve in 40 min |

---

## Problem Patterns Quick Reference

### By Input Type

| Input | Likely Problems |
|-------|----------------|
| Array of distinct numbers | Subsets (78), Permutations (46), Combo Sum (39) |
| Array with duplicates | Subsets II (90), Permutations II (47), Combo Sum II (40) |
| String of digits | Phone (17), Restore IP (93), Expression (282) |
| String of characters | Palindrome Partition (131), Word Break II (140) |
| 2D grid | Word Search (79, 212), N-Queens (51), Sudoku (37) |
| Integer n | Parentheses (22), N-Queens (51), Combinations (77) |

### By Output Type

| Required Output | Likely Pattern |
|----------------|----------------|
| All subsets | Subsets template |
| All permutations | Permutations template |
| All combinations of size k | Combinations template |
| All ways to partition | Partitioning template |
| All valid placements | Constraint satisfaction |
| Count of valid arrangements | Return int, not vector |
| Whether solution exists | Return bool, early termination |

---

## Complexity Cheat Sheet

| Problem | Time | Space |
|---------|------|-------|
| Subsets (n distinct) | O(n * 2^n) | O(n) |
| Subsets II (with dups) | O(n * 2^n) | O(n) |
| Permutations (n distinct) | O(n * n!) | O(n) |
| Permutations II (with dups) | O(n * n!) | O(n) |
| Combinations C(n,k) | O(k * C(n,k)) | O(k) |
| Combination Sum (target T, min M) | O(n^(T/M)) | O(T/M) |
| N-Queens | O(n!) | O(n) |
| Sudoku | O(9^m) where m = empty cells | O(1) |
| Word Search | O(m*n * 4^L) | O(L) |
| Word Search II | O(m*n * 4^L) | O(total chars) |
| Generate Parentheses | O(4^n / sqrt(n)) | O(n) |
| Palindrome Partition | O(n * 2^n) | O(n^2) for DP table |
| Expression Add Operators | O(4^n) | O(n) |

---

## Interview Tips by Tier

### Tier 1 Problems in Interviews
- These are asked for junior roles or as warm-ups
- Must be solved in < 15 minutes
- Focus on clean, bug-free code
- Interviewer may ask follow-up: "Now handle duplicates" -> Tier 2

### Tier 2 Problems in Interviews
- Most common at Google L4 / equivalent
- Expected time: 20-30 minutes including discussion
- Must explain pruning strategy clearly
- Dry-run with small example to verify correctness
- Discuss time complexity unprompted

### Tier 3 Problems in Interviews
- Asked for senior roles or as "stretch" problems
- Not expected to fully solve in 45 minutes
- Showing clear thought process is more important than completion
- Partial solution with correct framework scores well
- Discuss trade-offs (backtracking vs DP, time vs space)
