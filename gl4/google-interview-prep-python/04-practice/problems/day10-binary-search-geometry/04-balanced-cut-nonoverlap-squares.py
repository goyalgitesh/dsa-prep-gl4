"""
============================================================
 4. Part 1: Balanced Horizontal Cut in Non-Overlapping Squares
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 10 — Binary Search on Answer & Geometry

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given n axis-aligned squares on a 2D plane with a
 top-left origin, so y increases downward. Each square is
 represented as [x, y, s], where (x, y) is the top-left corner
 and s is the side length. The squares do not overlap in area,
 though they may touch at edges.

 Find the smallest horizontal cut y* such that the total square
 area strictly above the line y = y* equals the total square
 area strictly below it. Because the line itself has zero area,
 points exactly on the line do not matter.

 Return y* rounded to 5 decimal places.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 squares : list of [x, y, s] (top-left corner and side length).

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The smallest valid cut y*, rounded to 5 decimal places.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([[0, 0, 2]],)
   Output:  1.0
   Why   :  A 2x2 square has total area 4, so each side must
            contain area 2. The cut is halfway down the square
            at y = 1.0.

 Example 2
   Input :  ([[0, 0, 2], [3, 4, 2]],)
   Output:  2.0
   Why   :  The first square contributes area 4 above y = 2, and
            the second square starts at y = 4. Any cut in [2, 4]
            balances the areas, so the smallest valid cut is 2.0.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(squares) <= 200000
 - Each square is [x, y, s] with x and y real-valued and s an
   integer
 - 1 <= s <= 10^6
 - Squares do not overlap in interior area
 - 0 < eps <= 1e-3

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 "Smallest" matters: there can be a flat range of valid cuts
 (a vertical gap between squares), so think about which end of a
 tie you must return. Watch the rounding/eps requirement and the
 fact that y is real-valued.
============================================================
"""
# Run:  ../run.sh day10-binary-search-geometry/04-balanced-cut-nonoverlap-squares.py      (or: python3 04-balanced-cut-nonoverlap-squares.py)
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
