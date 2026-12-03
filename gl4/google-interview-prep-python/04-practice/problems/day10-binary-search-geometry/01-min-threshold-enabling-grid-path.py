"""
============================================================
 1. Find minimum threshold enabling grid path
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Technical Screen)
 Day 10 — Binary Search on Answer & Geometry

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an m x n integer grid `grid`. You start at the
 top-left cell (0, 0) and want to reach the bottom-right cell
 (m-1, n-1). You may move one step at a time in 4 directions:
 up, down, left, right (no diagonals). You may not go outside
 the grid.

 Define a threshold value T. A path is valid under threshold T
 if every cell value on the path is <= T.

 Task: Return the minimum integer T such that there exists at
 least one valid path from (0,0) to (m-1,n-1) under threshold T.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 grid : a 2D array of integers with dimensions m x n.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the minimum T that makes the destination reachable.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  grid = [[0,2],[1,3]]
   Output:  3
   Why   :  You cannot reach the bottom-right without allowing
            the cell value 3.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= m, n <= 200
 - Cell values are integers (may be large; e.g., up to 10^9
   in absolute value).
 - Movement is 4-directional.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The answer is monotone in T: reachability never gets worse as
 T grows. Note the cell values can be negative and large, so be
 careful about the candidate range for T and not just the grid
 dimensions.
============================================================
"""
# Run:  ../run.sh day10-binary-search-geometry/01-min-threshold-enabling-grid-path.py      (or: python3 01-min-threshold-enabling-grid-path.py)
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
