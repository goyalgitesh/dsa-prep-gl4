"""
============================================================
 7. Compute distance to nearest taxi in grid
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (Technical Screen)
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an R x C grid representing a city map.
   - grid[r][c] = 1 means there is a taxi located at cell
     (r, c).
   - grid[r][c] = 0 means the cell is empty.
   - You can move from a cell to its 4-directional neighbors
     (up/down/left/right). Each move costs 1.

 Return an R x C matrix dist where dist[r][c] is the length
 of the shortest path from cell (r, c) to any taxi. If a cell
 cannot reach any taxi, set its distance to -1.

 Follow-ups:
   1. Is DFS an appropriate alternative here if we want
      shortest distances? Why or why not?
   2. What changes if movement is allowed in 8 directions
      instead of 4?

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - grid : a 2D array of 0/1 integers.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - dist : a 2D array of integers.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= R, C <= 2000 (or any size where an O(R*C) solution is
   expected)
 - There may be 0 taxis or many taxis.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is a multi-source shortest-path-on-a-grid problem. The
 "0 taxis" case (everything unreachable, all -1) and the
 large R*C bound both shape which traversal strategy is
 acceptable; the follow-ups about DFS and 8-directional
 movement are worth reasoning through.
============================================================
"""
# Run:  ../run.sh day4-graph-bfs-dfs/08-distance-to-nearest-taxi-grid.py      (or: python3 08-distance-to-nearest-taxi-grid.py)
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
