# Two Heaps - Complete Guide for Google L4

## Overview

This guide covers the two heaps pattern from fundamentals to expert level, designed to help you solve median-finding, scheduling, and optimization problems.

## File Structure

| File | Content | Level |
|------|---------|-------|
| [01-fundamentals.md](01-fundamentals.md) | Two-heap concept, balancing invariant, templates | Beginner |
| [02-basic-problems.md](02-basic-problems.md) | 6 problems: median stream, sliding median, IPO | Easy-Medium |
| [03-intermediate-problems.md](03-intermediate-problems.md) | 6 problems: scheduling, reorganize, hire workers | Medium-Hard |
| [04-advanced-problems.md](04-advanced-problems.md) | 6 problems: 2D trapping, K sorted, refueling | Hard |
| [05-expert-problems.md](05-expert-problems.md) | Expert heap problems with advanced combinations | Hard+ |
| [06-hybrid-patterns.md](06-hybrid-patterns.md) | Combined with sliding window, sorting, greedy | Advanced |
| [07-problem-solving-framework.md](07-problem-solving-framework.md) | Decision process, common mistakes, interview tips | Framework |
| [08-practice-problems-by-difficulty.md](08-practice-problems-by-difficulty.md) | 30 problems organized by tier | Practice |
| [09-visual-walkthroughs.md](09-visual-walkthroughs.md) | Step-by-step heap state for 5 key problems | Visual |
| [10-common-variations-and-tricks.md](10-common-variations-and-tricks.md) | Lazy deletion, TreeMap multiset alternative, K-way merge | Reference |

## Quick Start

1. Read `01-fundamentals.md` — understand the balancing invariant
2. Implement Find Median from Data Stream from memory
3. Work through `02-basic-problems.md`
4. Master lazy deletion in `10-common-variations-and-tricks.md`
5. Follow the study plan in `08-practice-problems-by-difficulty.md`

## The One-Line Decision Rule

> **If a problem requires maintaining the median, kth element, or splitting data into "top half" and "bottom half" dynamically, use two heaps.**
