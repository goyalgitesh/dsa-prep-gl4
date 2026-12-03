"""
============================================================
 5. Part 2: Balanced Horizontal Cut in Overlapping Squares
    Using Union Area
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 10 — Binary Search on Answer & Geometry

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given n axis-aligned squares on a 2D plane with a
 top-left origin, so y increases downward. Each square is
 represented as [x, y, s]. Unlike Part 1, squares may overlap.

 The cake area is the area of the union of all squares, so
 overlapping regions count only once.

 Find the smallest horizontal cut y* such that the union area
 strictly above the line y = y* equals the union area strictly
 below it.

 Return y* rounded to 5 decimal places.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 squares : list of [x, y, s] (top-left corner and side length),
           which may overlap.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The smallest valid cut y*, rounded to 5 decimal places.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[0, 0, 2]]
   Output:  1
   Why   :  A single square still balances at its midpoint.

 Example 2
   Input :  [[0, 0, 2], [0, 0, 2]]
   Output:  1
   Why   :  The two squares are identical, so the union is just
            one 2x2 square.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(squares) <= 20000
 - Each square is [x, y, s] with x and y real-valued and s an
   integer
 - 1 <= s <= 10^6
 - Squares may overlap arbitrarily

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Overlap means you cannot just sum individual areas — the same
 region must be counted once. Consider how the union's
 horizontal extent changes with y and how that affects the
 area-balance condition along the vertical axis.
============================================================
"""
# Run:  ../run.sh day10-binary-search-geometry/05-balanced-cut-overlap-squares-union-area.py      (or: python3 05-balanced-cut-overlap-squares-union-area.py)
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
