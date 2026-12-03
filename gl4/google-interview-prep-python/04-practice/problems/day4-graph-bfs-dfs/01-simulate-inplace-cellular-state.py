"""
============================================================
 1. Simulate In-Place Cellular State Updates  (Game of Life)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (in-place / O(1) space twist)
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an m x n grid of cells where each cell is either 0
 (inactive) or 1 (active). Every cell updates simultaneously using these
 rules:
   - An active cell with fewer than two active neighbors becomes inactive.
   - An active cell with two or three active neighbors remains active.
   - An active cell with more than three active neighbors becomes inactive.
   - An inactive cell with exactly three active neighbors becomes active.

 Each cell has up to eight neighbors: horizontal, vertical, and diagonal
 adjacent cells.

 Modify the input grid in place so it represents the next state. You may
 not allocate another m x n grid, but you may use constant extra space.
 For testing, return the modified grid after updating it in place.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 grid : m x n grid of 0/1

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The same grid, updated in place to the next state.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]
   Output:  [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]]
   Why   :  All cells update simultaneously based on the original grid.

 Example 2
   Input :  [[1, 1], [1, 1]]
   Output:  [[1, 1], [1, 1]]
   Why   :  Each active cell has exactly three active neighbors, so all
            four cells remain active.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= m, n <= 200
 - grid[i][j] is either 0 or 1
 - All rows have the same length
 - Use O(1) extra space excluding the input grid itself
============================================================
"""
# Run:  ../run.sh day4-graph-bfs-dfs/01-simulate-inplace-cellular-state.py      (or: python3 01-simulate-inplace-cellular-state.py)
from __future__ import annotations

import bisect
import heapq
import math
from collections import Counter, defaultdict, deque
from functools import cache
from typing import List, Optional


# TODO: design your interface, implement, and test below.


def main() -> None:
    # Write your own tests here (given examples + edge cases).
    pass


if __name__ == "__main__":
    main()
