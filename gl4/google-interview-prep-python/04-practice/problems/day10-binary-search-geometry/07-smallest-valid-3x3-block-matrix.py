"""
============================================================
 7. Part 1: Smallest Valid 3x3 Block in a Matrix
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy
 Day 10 — Binary Search on Answer & Geometry

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a 2D integer grid. Partition it into
 non-overlapping 3x3 blocks aligned from the top-left corner,
 so valid block top-left positions are (0,0), (0,3), (3,0),
 (3,3), and so on. Ignore leftover rows or columns that do not
 form a full 3x3 block.

 For each full 3x3 block, define its representative value as the
 minimum element inside that block. A block is invalid if any
 cell in that block equals 1. Among all valid full 3x3 blocks,
 return the one with the smallest representative value.

 Return a tuple (representative_value, row, col), where
 (row, col) is the top-left coordinate of the chosen block. If
 multiple valid blocks have the same representative value, break
 ties by smaller row, then smaller column. If there is no valid
 full 3x3 block, return (-1, -1, -1).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 grid : a 2D integer grid.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A tuple (representative_value, row, col) as described above.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([[5,4,3,9,8,7],
             [6,2,8,5,4,6],
             [7,3,9,8,2,5],
             [10,11,12,0,3,4],
             [9,8,7,6,5,4],
             [3,2,9,7,8,9]],)
   Output:  (0, 3, 3)
   Why   :  There are four full 3x3 blocks. Their representative
            values are 2, 2, 2, and 0. The smallest is 0 at
            top-left coordinate (3, 3).

 Example 2
   Input :  ([[-1,5,6,-1,7,8],
             [9,10,11,12,13,14],
             [15,16,17,18,19,20],
             [21,22,23,24,25,26],
             [27,28,29,30,31,32],
             [33,34,35,36,37,38]],)
   Output:  (-1, 0, 0)
   Why   :  The top-left and top-right blocks both have
            representative value -1. Tie-breaking chooses the
            smaller row, then smaller column, so (0, 0) wins.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= number of rows, number of columns <= 2000
 - grid[i][j] fits in a 32-bit signed integer
 - Only full 3x3 blocks are considered
 - A block containing the value 1 is invalid and must be ignored

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Watch the alignment rule (blocks start only at multiples of 3)
 and the leftover-rows/columns edge case. Be precise about the
 invalidity rule versus the representative-value rule, and the
 multi-level tie-breaking.
============================================================
"""
# Run:  ../run.sh day10-binary-search-geometry/07-smallest-valid-3x3-block-matrix.py      (or: python3 07-smallest-valid-3x3-block-matrix.py)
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
