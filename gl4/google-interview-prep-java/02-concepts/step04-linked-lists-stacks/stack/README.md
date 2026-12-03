# Stack (General Applications)

## One-Line Rule

> "If the problem involves matching/nesting (parentheses, calculators), or LIFO processing order, use a stack."

## How This Guide Differs from Monotonic Stack

| This Guide (General Stack) | Monotonic Stack Guide |
|---|---|
| Parenthesis matching & validation | Next Greater/Smaller Element |
| Expression evaluation & calculators | Sliding window maximum |
| Simulation (asteroid collision, etc.) | Stock span, temperatures |
| Nested structure decoding | Histogram / trapping rain water |
| LIFO-order processing | Maintaining sorted invariant in stack |

The monotonic stack guide focuses on problems where you maintain a sorted (increasing/decreasing) invariant in the stack to efficiently find bounds. This guide covers everything else: matching, nesting, parsing, simulation, and design problems that use a stack as their core data structure.

## Guide Structure

| File | Topic |
|---|---|
| 01-fundamentals.md | Core operations, when to use, templates |
| 02-parentheses-problems.md | 7 parenthesis problems |
| 03-expression-evaluation.md | 5 calculator/parsing problems |
| 04-simulation-problems.md | 6 simulation/design problems |
| 05-advanced-problems.md | 3 harder design/parsing problems |
| 06-problem-solving-framework.md | Decision process |
| 07-practice-problems-by-difficulty.md | 25 problems by tier |
| 08-visual-walkthroughs.md | Stack state diagrams |
| 09-common-tricks.md | Two-stack, lazy ops, choosing stack type |

## Prerequisites

- Basic understanding of stack data structure (LIFO)
- Familiarity with Java `Deque`/`ArrayDeque`, `String`/`StringBuilder`, `ArrayList`
- Recursion fundamentals (stack-recursion equivalence is covered)
