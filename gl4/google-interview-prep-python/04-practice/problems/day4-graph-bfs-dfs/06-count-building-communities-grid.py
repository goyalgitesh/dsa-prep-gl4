"""
============================================================
 5. Part 3: Count independent building communities in a city grid
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a 2D grid where 1 represents a building and 0
 represents empty land. Two building cells belong to the same
 community if they are adjacent vertically or horizontally.
 Return the number of distinct building communities.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - grid : a 2D array where each cell is 0 or 1.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - An integer: the number of distinct building communities.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[1, 1, 0, 0], [0, 1, 0, 1], [0, 0, 1, 1], [1, 0, 0, 0]]
   Output:  3
   Why   :  There are three separate groups of buildings.

 Example 2
   Input :  []
   Output:  0
   Why   :  An empty grid contains no communities.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= number of rows <= 300
 - 0 <= number of columns <= 300
 - grid[r][c] is either 0 or 1

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Adjacency is 4-directional only (no diagonals). Handle the
 empty-grid and empty-row degenerate cases cleanly.
============================================================
"""
# Run:  ../run.sh day4-graph-bfs-dfs/06-count-building-communities-grid.py      (or: python3 06-count-building-communities-grid.py)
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
