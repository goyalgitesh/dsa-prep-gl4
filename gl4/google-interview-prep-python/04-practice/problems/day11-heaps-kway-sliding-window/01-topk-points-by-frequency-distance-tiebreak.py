"""
============================================================
 1. Part 1: Top-K Points by Frequency with Distance Tie-Break
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a list of 2D integer points, where duplicate points may
 appear, return the top k distinct points ranked by these rules:
   (1) higher frequency first,
   (2) if frequencies tie, smaller squared distance to the origin
       first, and
   (3) if still tied, smaller x first, then smaller y.
 The result must contain exactly k distinct points in ranked order.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A list of 2D integer points (duplicates may appear) and an
 integer k.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Exactly k distinct points, in ranked order according to the rules
 above.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([[1,1],[2,2],[2,2],[1,1],[2,2],[3,3]], 2)
   Output:  [[2, 2], [1, 1]]
   Why   :  Point [2,2] appears 3 times and [1,1] appears 2
            times, so they are the top 2 distinct points.

 Example 2
   Input :  ([[1,2],[0,2],[1,2],[2,1],[0,2],[2,1],[3,0]], 3)
   Output:  [[0, 2], [1, 2], [2, 1]]
   Why   :  The points [0,2], [1,2], and [2,1] each appear twice.
            Their squared distances are 4, 5, and 5, so [0,2]
            comes first. Between [1,2] and [2,1], x is smaller for
            [1,2].

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(points) <= 2 * 10^5
 - -10^4 <= x, y <= 10^4
 - 1 <= k <= number of distinct points

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The ranking is a multi-key comparison; be precise about the exact
 tie-break order and remember "distinct" means duplicates collapse
 before ranking. Watch how squared distance behaves with the full
 negative coordinate range.
============================================================
"""
# Run:  ../run.sh day11-heaps-kway-sliding-window/01-topk-points-by-frequency-distance-tiebreak.py      (or: python3 01-topk-points-by-frequency-distance-tiebreak.py)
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
