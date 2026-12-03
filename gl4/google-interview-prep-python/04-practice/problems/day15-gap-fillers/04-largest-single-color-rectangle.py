"""
============================================================
 4. Largest Single-Color Rectangle in a Grid
============================================================
 Source     : Google — Onsite ("3 players capture cells, find biggest area")
 Difficulty : Hard
 Day 15 — Gap Fillers (NEW shape: maximal rectangle via monotonic stack, 2-D)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 An R x C grid is fully painted: each cell holds the name of the player
 who captured it. The winner is the player who owns the largest axis-
 aligned solid rectangle made entirely of their own cells. Return the area
 of that largest rectangle (and optionally the winning player).

 string getWinner(vector<string>& players, vector<vector<string>>& board);
 // or: int largestRectangleArea(board)

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
   B A A C
   B A A B
   C C A A
   B B C C
 Player A owns a 2x2 block (rows 0-1, cols 1-2) -> area 4, A wins.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Up to 1000 x 1000 cells.
 - Up to 50 distinct players.
 - Target: O(P * R * C) or better, NOT O(P * (RC)^2).

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 For a single fixed player, build a 0/1 mask and compute, per cell, the
 run of consecutive owned cells above it (a histogram height per row).
 Then "largest rectangle in a histogram" per row gives the best rectangle
 ending at that row. That histogram subproblem is the classic monotonic-
 stack question. Doing it once per player keeps you linear in the grid per
 player. Avoid rebuilding heights from scratch each row.
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/04-largest-single-color-rectangle.py      (or: python3 04-largest-single-color-rectangle.py)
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
