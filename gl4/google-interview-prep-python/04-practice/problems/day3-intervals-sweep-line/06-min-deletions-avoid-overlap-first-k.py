"""
============================================================
 1. Min Deletions to Avoid Overlap in First K
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given two integer arrays list1 and list2 and an
 integer k. You may delete any elements from list2, but the
 relative order of the remaining elements must stay the same.
 After deletions, list2 must still contain at least k
 elements. Let forbidden be the set of values appearing in
 the first k elements of list1. Your goal is to make sure
 that every one of the first k elements of the modified
 list2 is not in forbidden. Return the minimum number of
 deletions needed. If it is impossible to obtain k valid
 elements for the front of list2, return -1.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - list1 : integer array
 - list2 : integer array
 - k     : integer

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - An integer: the minimum number of deletions needed, or
   -1 if it is impossible.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([1, 2, 3], [2, 1, 4, 5], 2)
   Output:  2
   Why   :  The forbidden set is {1, 2}. In list2, the first
            two values must be deleted, then 4 and 5 become
            the first two remaining elements.

 Example 2
   Input :  ([1, 2, 3, 4], [2, 5, 3, 6], 2)
   Output:  1
   Why   :  The forbidden set is {1, 2}. Delete 2, then 5 and
            3 become the first two elements, and both are
            allowed.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= k <= min(len(list1), len(list2))
 - len(list1), len(list2) <= 2 * 10^5
 - Array values may be negative and may contain duplicates

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Only the first k positions of the modified list2 are
 constrained; what lies beyond them is free. Watch the
 feasibility edge case where too few allowed values exist,
 and remember values can be negative and repeated.
============================================================
"""
# Run:  ../run.sh day3-intervals-sweep-line/06-min-deletions-avoid-overlap-first-k.py      (or: python3 06-min-deletions-avoid-overlap-first-k.py)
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
