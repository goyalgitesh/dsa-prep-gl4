"""
============================================================
 12. Odd-Even Jump — Count Good Starting Indices
============================================================
 Source     : Google — Onsite (LC 975 variant)
 Difficulty : Hard
 Day 15 — Gap Fillers (NEW shape: monotonic structure + reachability DP)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given integer array A of length N. From index J you may jump to K > J:
   - On ODD-numbered jumps (1st, 3rd, ...): jump to the smallest index K
     such that A[K] >= A[J] and A[K] is the SMALLEST such value (ties ->
     smallest index).
   - On EVEN-numbered jumps (2nd, 4th, ...): jump to the smallest index K
     such that A[K] <= A[J] and A[K] is the LARGEST such value (ties ->
     smallest index).
 If no legal jump exists, jumping stops.

 Return how many starting indices can reach the last index (N-1) by some
 sequence of jumps.

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
 A = [10, 13, 12, 14, 15]   -> 2   (indices that reach the end)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= N <= 2*10^4 (or larger; aim for O(n log n)).

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Two precomputations: for every index, where does an odd jump go, and
 where does an even jump go? "Next greater-or-equal smallest value" and
 "next smaller-or-equal largest value" are answered by sorting indices by
 value and using a monotonic stack (or an ordered set). Then DP from the
 right: oddReach[i] is true if evenReach[oddNext[i]] is true (parity
 flips each hop), and the last index is the base case. Count i with
 oddReach[i] true.
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/12-odd-even-jump.py      (or: python3 12-odd-even-jump.py)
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
