# Backtracking Pattern - Comprehensive Study Guide

## Decision Rule

> **If the problem asks to generate/enumerate all valid configurations (permutations, combinations, subsets, partitions), use backtracking.**

## What is Backtracking?

Backtracking is a systematic way to explore all potential solutions by building candidates incrementally and abandoning a candidate ("backtracking") as soon as it is determined that the candidate cannot lead to a valid solution. It is essentially a depth-first search on the solution space tree.

## File Structure

| # | File | Topic | Key Concepts |
|---|------|-------|--------------|
| 1 | `01-fundamentals.md` | Core Concepts & Templates | Recursion tree, choose-explore-unchoose, pruning, complexity analysis, base templates |
| 2 | `02-subsets-combinations.md` | Subsets & Combinations | LC 78, 90, 77, 39, 40, 216, 17, 22 |
| 3 | `03-permutations.md` | Permutations | LC 46, 47, 31, 60, 1415, swap vs used-array templates |
| 4 | `04-partitioning.md` | Partitioning Problems | LC 131, 698, 140, 93, 282 |
| 5 | `05-grid-backtracking.md` | Grid & Constraint Problems | LC 79, 212, 51, 37, 980, 351, 301 |
| 6 | `06-pruning-optimization.md` | Pruning & Optimization | Sorting, constraint propagation, branch bounding, memoization |
| 7 | `07-problem-solving-framework.md` | Framework & Mistakes | State identification, decision process, common pitfalls |
| 8 | `08-practice-problems-by-difficulty.md` | 30 Practice Problems | Organized by Easy / Medium / Hard tiers |
| 9 | `09-visual-walkthroughs.md` | Visual Recursion Trees | Full decision trees with pruning for 5 classic problems |
| 10 | `10-common-variations-and-tricks.md` | Variations & Tricks | Duplicate handling, swap-based, bit manipulation, BT vs DP |

## When to Use Backtracking vs Other Approaches

| Signal | Approach |
|--------|----------|
| "Find ALL solutions" / "Generate all" | Backtracking |
| "Count the number of ways" (large N) | DP (backtracking may TLE) |
| "Find ONE optimal solution" | DP or Greedy |
| "Find shortest path" | BFS |
| "Enumerate with constraints" | Backtracking + Pruning |

## Complexity Quick Reference

| Problem Type | Time Complexity | Space Complexity |
|-------------|----------------|-----------------|
| Subsets | O(2^n) | O(n) recursion depth |
| Permutations | O(n!) | O(n) |
| Combinations C(n,k) | O(C(n,k)) | O(k) |
| N-Queens | O(n!) | O(n) |
| Sudoku | O(9^(empty cells)) | O(1) |

## Study Order

1. Start with `01-fundamentals.md` to understand the framework
2. Work through `02` to `05` for problem categories
3. Study `06` for optimization techniques
4. Use `07` as a problem-solving checklist
5. Practice with `08` problem list
6. Reference `09` for visual understanding
7. Review `10` for interview tricks
