# Linked Lists - Comprehensive Study Guide

## One-Line Rule

> **For linked list problems, think about: dummy nodes, two-pointer techniques, and in-place pointer manipulation.**

## Overview

Linked lists are a fundamental data structure that appear frequently in coding interviews, especially at Google L4 level. Unlike arrays, linked lists provide O(1) insertion/deletion at known positions but O(n) access time. The key to mastering linked list problems is developing strong intuition for pointer manipulation.

## Why Linked Lists Matter in Interviews

- Tests ability to handle edge cases (empty list, single node, head/tail operations)
- Requires careful pointer manipulation without introducing cycles or losing references
- Often combined with other concepts (hash maps, recursion, sorting)
- In-place operations test spatial reasoning about data structures

## Study Plan

| File | Topic | Focus |
|------|-------|-------|
| 01 | Fundamentals | Core concepts, templates, when to use |
| 02 | Basic Operations | Insert, delete, rotate, swap - 8 problems |
| 03 | Reversal Problems | Full/partial reversal, k-group, sort - 6 problems |
| 04 | Two-Pointer Problems | Cycle detection, intersection, partitioning - 6 problems |
| 05 | Advanced Problems | Merge k lists, reservoir sampling, LRU cache |
| 06 | Problem-Solving Framework | Decision process, patterns, common mistakes |
| 07 | Practice Problems by Difficulty | 25 curated problems by tier |
| 08 | Visual Walkthroughs | Pointer diagrams for key operations |
| 09 | Common Tricks | Sentinel nodes, runner technique, recursion vs iteration |

## Complexity Quick Reference

| Operation | Singly Linked | Doubly Linked |
|-----------|--------------|---------------|
| Access by index | O(n) | O(n) |
| Insert at head | O(1) | O(1) |
| Insert at tail (with tail ptr) | O(1) | O(1) |
| Delete at head | O(1) | O(1) |
| Delete given node (with prev) | O(1) | O(1) |
| Search | O(n) | O(n) |
| Reverse | O(n) | O(n) |

## Key Insight

Most linked list problems reduce to a small set of patterns. Master the patterns in this guide, and you will be able to solve any linked list problem in an interview setting.
