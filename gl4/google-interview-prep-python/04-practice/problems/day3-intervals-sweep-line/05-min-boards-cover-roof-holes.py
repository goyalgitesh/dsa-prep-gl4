"""
============================================================
 5. Min Boards to Cover Roof Holes
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 3 — Intervals & Sweep Line  (greedy / set-cover reasoning)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an m x n binary grid roof representing a roof surface.
 roof[i][j] = 1 means the cell is intact, and roof[i][j] = 0 means it is
 a hole.

 You can place any number of wooden boards of two types:
   - A vertical board covers an entire column.
   - A horizontal board covers an entire row.

 A hole at position (i, j) is considered covered if you place either the
 board for row i, the board for column j, or both. Boards may overlap,
 and they may also cover intact cells.

 Return the minimum number of boards needed so that every hole cell is
 covered.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 roof : m x n grid of 0/1

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the minimum number of boards.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[1,0,1],[0,1,1]]
   Output:  2
   Why   :  The two holes (0,1) and (1,0) are in different rows and
            different columns, so one board is not enough; two suffice.

 Example 2
   Input :  [[1,1],[1,1]]
   Output:  0
   Why   :  There are no holes, so no boards are needed.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= m <= 2000
 - 1 <= n <= 2000
 - roof[i][j] is either 0 or 1
 - The grid can be large, so an O((m*n)^2) solution is too slow.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Reframe "cover every hole with row-board OR column-board" as a known
 combinatorial structure on a bipartite (rows vs columns) relationship.
 The phrase "minimum boards" is a strong hint about which classic result
 applies.
============================================================
"""
# Run:  ../run.sh day3-intervals-sweep-line/05-min-boards-cover-roof-holes.py      (or: python3 05-min-boards-cover-roof-holes.py)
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
