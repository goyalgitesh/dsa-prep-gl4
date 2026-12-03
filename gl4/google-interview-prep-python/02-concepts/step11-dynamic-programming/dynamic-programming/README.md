# Dynamic Programming - Complete Guide for Google L4

## Overview

This guide covers dynamic programming from fundamentals to expert level, designed to help you solve any medium-to-hard DP problem on LeetCode and ace Google L4 interviews. It includes 75+ problems with full Python solutions, 12+ DP patterns, optimization techniques, and a structured study plan.

## File Structure

| File | Content | Level |
|------|---------|-------|
| [01-fundamentals.md](01-fundamentals.md) | Core concept, two approaches, 5-step framework, state types | Beginner |
| [02-linear-dp.md](02-linear-dp.md) | 15 problems: Robber, LIS, Kadane, Coin Change, Word Break | Easy-Medium |
| [03-grid-dp.md](03-grid-dp.md) | 10 problems: Paths, Triangle, Dungeon, Cherry Pickup | Medium-Hard |
| [04-two-sequence-dp.md](04-two-sequence-dp.md) | 10 problems: LCS, Edit Distance, Regex, Interleaving | Medium-Hard |
| [05-knapsack-dp.md](05-knapsack-dp.md) | All knapsack types: 0/1, unbounded, bounded, multi-dim | Medium-Hard |
| [06-interval-dp.md](06-interval-dp.md) | 10 problems: Burst Balloons, Merge Stones, Palindromes | Hard |
| [07-tree-dp.md](07-tree-dp.md) | 10 problems: Robber III, Path Sum, Cameras, Rerooting | Medium-Hard |
| [08-bitmask-dp.md](08-bitmask-dp.md) | 8 problems: TSP, Assignment, Hats, Superstring | Hard |
| [09-digit-dp.md](09-digit-dp.md) | 7 problems: Count numbers with digit properties | Hard |
| [10-state-machine-dp.md](10-state-machine-dp.md) | 11 problems: All Stock problems, Paint House, Attendance | Medium-Hard |
| [11-advanced-patterns.md](11-advanced-patterns.md) | 10 patterns: Probability, DAG, Profile, SOS, Counting | Advanced |
| [12-dp-on-subsequences.md](12-dp-on-subsequences.md) | 10 problems: Partition DP, LIS variants, Split Array | Hard |
| [13-dp-on-games.md](13-dp-on-games.md) | 10 problems: Minimax, Stone Game, Nim, Grundy | Medium-Hard |
| [14-problem-solving-framework.md](14-problem-solving-framework.md) | Decision process, pattern recognition, interview tips | Framework |
| [15-practice-problems-by-difficulty.md](15-practice-problems-by-difficulty.md) | 75 problems in 5 tiers + 6-week study plan | Practice |
| [16-dp-optimization-techniques.md](16-dp-optimization-techniques.md) | 10 techniques: CHT, Knuth, D&C, SOS, Matrix Expo | Expert |
| [17-hard-problems-walkthrough.md](17-hard-problems-walkthrough.md) | 10 hard problems with detailed solutions | Hard |
| [18-common-mistakes-and-tricks.md](18-common-mistakes-and-tricks.md) | Top 10 mistakes, 10 tricks, debugging checklist | Reference |

## Quick Start

1. Read `01-fundamentals.md` — understand the 5-step framework
2. Master `02-linear-dp.md` and `03-grid-dp.md` — build intuition
3. Work through `05-knapsack-dp.md` — the most common interview pattern
4. Study `14-problem-solving-framework.md` — pattern recognition
5. Follow the 6-week study plan in `15-practice-problems-by-difficulty.md`
6. Review `18-common-mistakes-and-tricks.md` before interviews

## The One-Line Decision Rule

> **If a problem asks to optimize/count something and choices at each step affect future options, it's DP. Define the minimum state that captures "what do I need to know to make future decisions?"**

## DP Pattern Quick Reference

| Pattern | When | State Shape |
|---------|------|-------------|
| Linear | Array scan | dp[i] |
| Grid | 2D traversal | dp[i][j] |
| Two-sequence | String matching | dp[i][j] |
| Knapsack | Items + capacity | dp[capacity] |
| Interval | Range operations | dp[i][j] on range |
| Tree | Tree structure | dp[node][state] |
| Bitmask | Subset selection (n≤20) | dp[2^n] |
| Digit | Number properties | dp[pos][tight][state] |
| State Machine | Discrete modes | dp[i][mode] |
| Game Theory | Two-player optimal | dp[state] = max(-dp[next]) |
