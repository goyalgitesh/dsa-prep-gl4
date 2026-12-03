# Intervals Pattern - Study Guide

## One-Line Rule

> **If the problem involves ranges with start/end points and you need to merge, select, count overlaps, or find gaps -- it's an interval problem.**

## Core Insight

Every interval problem reduces to one of five operations:
1. **Merge** overlapping intervals into fewer intervals
2. **Select** maximum non-overlapping intervals (greedy by end)
3. **Count** maximum concurrent overlaps (sweep line)
4. **Insert/Remove** intervals dynamically (ordered map)
5. **Update ranges** in bulk (difference array)

## File Structure

| File | Topic | Key Problems |
|------|-------|--------------|
| `01-fundamentals.md` | Core concepts, relationships, templates | Overlap formula, sort strategies, 3 techniques |
| `02-merge-and-insert.md` | Merge/Insert/Intersect operations | LC 56, 57, 986 |
| `03-scheduling-selection.md` | Scheduling and selection problems | LC 435, 452, 253, 1229, 759 |
| `04-sweep-line.md` | Sweep line technique in depth | LC 1094, 729, 731 |
| `05-advanced-intervals.md` | Harder interval problems | LC 715, 757, 2589, 2332 |
| `06-problem-solving-framework.md` | Decision tree and patterns | When to use which technique |
| `07-practice-problems-by-difficulty.md` | 25 problems by tier | Easy/Medium/Hard progression |
| `08-annotated-solutions.md` | 5 key problems fully annotated | Line-by-line comments + dry runs |

## Prerequisites

- Sorting (comparators)
- Priority queues (min-heap)
- Two pointers
- Greedy algorithms
- Ordered maps (`sortedcontainers.SortedDict`, `SortedList`, `bisect`)

## Complexity Quick Reference

| Technique | Time | Space | Use When |
|-----------|------|-------|----------|
| Sort + Merge | O(n log n) | O(n) | Merge overlapping, insert |
| Sort by End + Greedy | O(n log n) | O(1) | Max non-overlapping |
| Sweep Line (events) | O(n log n) | O(n) | Count max overlap |
| Min-Heap | O(n log n) | O(n) | Meeting rooms, resources |
| Ordered Map | O(n log n) | O(n) | Dynamic insert/remove |
| Difference Array | O(n + range) | O(range) | Range updates, fixed range |
