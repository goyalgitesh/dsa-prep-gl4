"""
============================================================
 4. Maximum-Sum Subarray with Equal Endpoints  (Part 3)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array a, find indices (i, j) such that
   0 <= i <= j < n, a[i] == a[j],
 and the subarray sum a[i] + a[i+1] + ... + a[j] is as large as possible.

 Return one optimal pair. If multiple pairs achieve the same maximum sum,
 return the one with the smallest i; if there is still a tie, return the
 one with the smallest j. If the array is empty, return None.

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
   Why   :  Endpoints match and the subarray sum is 3, better than any
            single-element choice.

 Example 2
   Input :  [5, -10, 5, 5]
   Output:  (2, 3)
   Why   :  Best valid subarray is [5, 5] from indices 2 to 3, sum 10.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(a) <= 200000
============================================================
"""
# Run:  ../run.sh day1-arrays-prefix-sums/04-max-sum-subarray-equal-endpoints.py      (or: python3 04-max-sum-subarray-equal-endpoints.py)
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
