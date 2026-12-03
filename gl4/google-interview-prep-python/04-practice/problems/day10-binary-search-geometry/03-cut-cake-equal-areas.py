"""
============================================================
 3. Find where to cut cake into equal areas
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 10 — Binary Search on Answer & Geometry

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Cut a cake so both sides have equal area.

 A cake is made of N rectangular blocks arranged left-to-right
 in a straight line (no gaps, no overlap). Block i has:
   - width  w_i
   - height h_i
 All blocks share the same baseline; the cake's top edge forms
 a step-like profile.

 You want to make one vertical cut at position x (measured from
 the cake's left edge) so that the area to the left of the cut
 equals the area to the right.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - An integer N.
 - Arrays w[0..N-1], h[0..N-1].

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Return the cut position x as a real number such that:
   - 0 <= x <= sum(w_i)
   - area(left of x) = total_area / 2

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - If the cut falls inside a block, that block is split
   proportionally by width.
 - Assume total_area is "even" in the sense that an exact cut
   position exists.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The profile is piecewise-constant in height, so the
 left-area-as-a-function-of-x is piecewise-linear. Mind
 numerical precision when partitioning contiguous segments and
 when locating the exact offset inside the block that straddles
 the half-area point. Source asks you to explain time/space
 complexity.
============================================================
"""
# Run:  ../run.sh day10-binary-search-geometry/03-cut-cake-equal-areas.py      (or: python3 03-cut-cake-equal-areas.py)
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
