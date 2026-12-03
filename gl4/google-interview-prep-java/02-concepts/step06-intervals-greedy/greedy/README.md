# Greedy & Intervals Pattern Study Guide

## One-Line Rule

> "If making the locally optimal choice at each step leads to the global optimum, use greedy."

## What This Guide Covers

This study guide provides a comprehensive treatment of greedy algorithms and interval-based problems at the Google L4 interview level. It covers theory, proof techniques, and extensive problem sets with full Java solutions.

## Table of Contents

| File | Topic | Key Focus |
|------|-------|-----------|
| [01-fundamentals.md](./01-fundamentals.md) | Core Concepts | Greedy choice property, optimal substructure, proof techniques |
| [02-interval-problems.md](./02-interval-problems.md) | Interval Problems | Merge, insert, scheduling, sweep line (8 problems) |
| [03-array-greedy.md](./03-array-greedy.md) | Array Greedy | Jump games, gas station, Kadane's (8 problems) |
| [04-scheduling-greedy.md](./04-scheduling-greedy.md) | Scheduling | Task scheduler, reorganize string, events (8 problems) |
| [05-advanced-greedy.md](./05-advanced-greedy.md) | Advanced/Hard | IPO, refueling stops, set intersection (6 problems) |
| [06-hybrid-patterns.md](./06-hybrid-patterns.md) | Hybrid Patterns | Greedy + heap, greedy + sorting, sweep line |
| [07-problem-solving-framework.md](./07-problem-solving-framework.md) | Framework | Recognition, proof, when greedy fails |
| [08-practice-problems-by-difficulty.md](./08-practice-problems-by-difficulty.md) | Practice Set | 35 problems organized by tier |
| [09-visual-walkthroughs.md](./09-visual-walkthroughs.md) | Visual Walkthroughs | Step-by-step for 5 key problems |
| [10-common-variations-and-tricks.md](./10-common-variations-and-tricks.md) | Variations & Tricks | Sweep line, exchange argument, two-pass, circular |

## How to Use This Guide

1. Start with **01-fundamentals.md** to understand when and why greedy works.
2. Work through **02** through **05** for problem categories with full solutions.
3. Study **06-hybrid-patterns.md** for combining greedy with other techniques.
4. Use **07-problem-solving-framework.md** as your interview decision tree.
5. Practice with **08-practice-problems-by-difficulty.md** for breadth.
6. Review **09-visual-walkthroughs.md** for building intuition.
7. Master **10-common-variations-and-tricks.md** for edge cases and advanced techniques.

## Complexity Quick Reference

| Pattern | Typical Time | Typical Space |
|---------|-------------|---------------|
| Sort + single pass | O(n log n) | O(1) or O(n) |
| Sweep line | O(n log n) | O(n) |
| Greedy + heap | O(n log n) | O(n) |
| Two-pass greedy | O(n) | O(n) |
| Interval merge | O(n log n) | O(n) |

## Prerequisites

- Solid understanding of sorting algorithms
- Familiarity with priority queues (heaps)
- Basic knowledge of dynamic programming (to understand when greedy fails)
- Comfortable with the Java Collections Framework (arrays, `PriorityQueue`, `Arrays.sort` with custom comparators)
