# Binary Search - Complete Guide for Google L4

## Overview

This guide covers binary search from fundamentals to expert level, designed to help you solve any binary search problem on LeetCode and ace Google L4 interviews.

## File Structure

| File | Content | Level |
|------|---------|-------|
| [01-fundamentals.md](01-fundamentals.md) | Three templates, loop invariants, decision framework | Beginner |
| [02-basic-problems.md](02-basic-problems.md) | 8 easy/medium problems with full solutions | Easy-Medium |
| [03-intermediate-problems.md](03-intermediate-problems.md) | 8 problems: rotated arrays, search on answer intro | Medium-Hard |
| [04-binary-search-on-answer.md](04-binary-search-on-answer.md) | 8 problems using the "binary search on answer" paradigm | Hard |
| [05-advanced-problems.md](05-advanced-problems.md) | 8 expert problems: median of arrays, pair distance | Hard+ |
| [06-hybrid-patterns.md](06-hybrid-patterns.md) | Combined with sorting, prefix sums, greedy, matrices | Advanced |
| [07-problem-solving-framework.md](07-problem-solving-framework.md) | Decision process, common mistakes, interview tips | Framework |
| [08-practice-problems-by-difficulty.md](08-practice-problems-by-difficulty.md) | 40 problems organized by tier + study plan | Practice |
| [09-visual-walkthroughs.md](09-visual-walkthroughs.md) | Step-by-step lo/hi/mid state for 5 key problems | Visual |
| [10-common-variations-and-tricks.md](10-common-variations-and-tricks.md) | Overflow tricks, bisect functions, real-number search | Reference |

## Quick Start

1. Read `01-fundamentals.md` — master the three templates
2. Code all three templates from memory
3. Work through `02-basic-problems.md` and `03-intermediate-problems.md`
4. Study `04-binary-search-on-answer.md` — this is the most common interview pattern
5. Use `07-problem-solving-framework.md` during practice
6. Follow the study plan in `08-practice-problems-by-difficulty.md`

## The One-Line Decision Rule

> **If the search space has a monotonic predicate (all FALSE then all TRUE, or vice versa), binary search finds the boundary in O(log n).**
