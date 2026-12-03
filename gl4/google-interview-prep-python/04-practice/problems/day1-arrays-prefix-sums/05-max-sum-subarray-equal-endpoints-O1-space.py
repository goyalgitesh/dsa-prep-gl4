"""
============================================================
 5. Maximum-Sum Subarray with Equal Endpoints — O(1) Extra Space  (Part 4)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Solve the same task as Part 3, but now you must use strictly O(1) extra
 space, excluding the returned answer.

 Given an integer array a, return indices (i, j) such that a[i] == a[j]
 and the sum of a[i..j] is maximized. If multiple pairs achieve the same
 maximum sum, return the one with the smallest i; if still tied, the one
 with the smallest j. If the array is empty, return None.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 a : list of integers

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An (i, j) pair, or None if a is empty.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [2, -1, 2]
   Output:  (0, 2)
   Why   :  Best valid subarray has equal endpoints 2 and sum 3.

 Example 2
   Input :  [5, -10, 5, 5]
   Output:  (2, 3)
   Why   :  Subarray from 2 to 3 has equal endpoints and sum 10, optimal.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(a) <= 5000
 - Use strictly O(1) extra space (excluding the returned answer).
============================================================
"""
# Run:  ../run.sh day1-arrays-prefix-sums/05-max-sum-subarray-equal-endpoints-O1-space.py      (or: python3 05-max-sum-subarray-equal-endpoints-O1-space.py)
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
