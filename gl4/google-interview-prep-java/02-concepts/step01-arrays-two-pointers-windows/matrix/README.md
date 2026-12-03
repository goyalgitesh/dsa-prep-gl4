# Matrix Problems - Study Guide

## Overview

This study guide covers matrix (2D array) problems commonly asked in Google L4 interviews. Matrix problems test your ability to work with 2D data structures, coordinate systems, and spatial reasoning.

## Core Topics

### 1. Traversal Patterns
- Row-major, column-major traversal
- Diagonal and anti-diagonal traversal
- Spiral order traversal
- Zigzag traversal
- Boundary/layer-based traversal

### 2. Transformations
- Rotation (90, 180, 270 degrees)
- Reflection (horizontal, vertical, diagonal)
- Transpose
- In-place modifications with state encoding

### 3. Submatrix Problems
- 2D prefix sums for range queries
- Maximal square/rectangle using DP
- Histogram-based approaches for largest rectangles
- Sliding window in 2D

### 4. Geometry on Grid
- Finding rectangles/squares given point sets
- Sweep line for area calculations
- Coordinate geometry mapped to grid

### 5. Simulation
- Direction arrays for movement
- Game of Life style state transitions
- Robot/agent simulation on grid

## File Structure

| File | Topic |
|------|-------|
| `01-fundamentals.md` | Core traversal patterns, direction arrays, boundary checking, 2D prefix sums |
| `02-traversal-transformation.md` | Spiral, rotation, diagonal, and zigzag problems |
| `03-simulation-problems.md` | Grid simulation, robot movement, Game of Life |
| `04-geometry-problems.md` | Rectangles, squares, sweep line, visible points |
| `05-submatrix-problems.md` | Maximal square/rectangle, prefix sum submatrix queries |
| `06-problem-solving-framework.md` | Decision trees and templates for matrix problems |
| `07-practice-problems-by-difficulty.md` | 25 problems organized by difficulty tier |
| `08-visual-walkthroughs.md` | ASCII diagrams for spiral, rotation, diagonal patterns |

## Key Complexity Targets

For an m x n matrix:
- Traversal: O(m*n) time, O(1) extra space (ideal)
- Submatrix queries with prefix sum: O(1) per query after O(m*n) preprocessing
- Maximal square DP: O(m*n) time and space
- Largest rectangle (histogram): O(m*n) time, O(n) space

## Interview Tips

1. **Clarify dimensions**: Is the matrix square (n x n) or rectangular (m x n)?
2. **In-place requirement**: Can you modify the input? If yes, encode states in unused bits.
3. **Boundary conditions**: Empty matrix, single row/column, 1x1 matrix.
4. **Direction of traversal**: Always define direction arrays explicitly for clarity.
5. **Coordinate convention**: Be consistent with (row, col) vs (x, y) throughout your solution.
