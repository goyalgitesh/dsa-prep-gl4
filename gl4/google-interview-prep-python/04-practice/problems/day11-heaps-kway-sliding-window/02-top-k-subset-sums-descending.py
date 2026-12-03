"""
============================================================
 2. Return top-k subset sums in descending order
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Technical Screen)
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given n distinct objects, each with a non-negative
 integer weight. A subset can be any selection of these objects
 (including the empty subset).
 Define the weight of a subset as the sum of weights of the objects
 in that subset.

 Task: Return the k subset weights with the largest sums, sorted in
 descending order.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - An integer array w of length n (w[i] >= 0), where all objects
   are distinct.
 - An integer k.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list/array of length k containing the k largest subset sums in
 non-increasing order.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  w = [3, 2, 1], k = 4
   Output:  [6, 5, 4, 3]
   Why   :  Subset sums are: 0, 1, 2, 3, 3, 4, 5, 6. The top k=4
            sums (descending) are [6, 5, 4, 3].

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 2e5 (or large enough that enumerating all 2^n subsets
   is infeasible)
 - 0 <= w[i] <= 1e9
 - 1 <= k <= min(2^n, 2e5)

 Notes / Clarifications:
 - Different subsets may have the same sum; treat them as separate
   results if they correspond to different subsets.
 - You may assume 1 <= k <= 2^n.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The subset space (2^n) is far too large to enumerate; only k of
 the sums are ever needed. Mind that duplicate sums from distinct
 subsets count separately, and that weights can be up to 1e9 so
 sums can overflow 32-bit integers.
============================================================
"""
# Run:  ../run.sh day11-heaps-kway-sliding-window/02-top-k-subset-sums-descending.py      (or: python3 02-top-k-subset-sums-descending.py)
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
