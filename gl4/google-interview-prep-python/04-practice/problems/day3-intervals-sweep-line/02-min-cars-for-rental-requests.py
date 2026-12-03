"""
============================================================
 2. Minimum Number of Cars Needed for Rental Requests  (Part 4)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of rental requests, where each request is a pair
 (pickup_time, return_time). A car can handle at most one active request
 at a time. Return the minimum number of cars required to satisfy all
 requests. Requests may be given in any order. Assume that
 return_time == pickup_time is non-overlapping, so a car returned at time
 t can be reused for another request starting at time t.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 requests : list of (pickup_time, return_time) pairs, possibly unsorted

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the minimum number of cars.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [(1, 4), (2, 5), (7, 9)]
   Output:  2
   Why   :  The first two requests overlap, so at least two cars needed.

 Example 2
   Input :  [(1, 2), (2, 3), (3, 4)]
   Output:  1
   Why   :  return_time == pickup_time is allowed, so one car serves all.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(requests) <= 2 * 10^5
 - 0 <= pickup_time <= return_time <= 10^9
 - Requests may be unsorted
============================================================
"""
# Run:  ../run.sh day3-intervals-sweep-line/02-min-cars-for-rental-requests.py      (or: python3 02-min-cars-for-rental-requests.py)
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
