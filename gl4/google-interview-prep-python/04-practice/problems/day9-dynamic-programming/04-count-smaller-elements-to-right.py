"""
============================================================
 4. Count Smaller Elements to the Right
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard  (merge sort / BIT — very high frequency)
 Day 9 — Dynamic Programming (+ advanced data structures)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums of length n, for each index i compute
 the number of indices j > i such that nums[j] < nums[i].

 Return an array ans of length n where ans[i] is the count of
 elements strictly smaller than nums[i] to its right.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 Input  : nums — integer array (may contain duplicates and negatives)
 Output : ans  — integer array of same length

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  nums = [5, 2, 6, 1]
   Output:  [2, 1, 1, 0]
   Why   :  For 5: elements 2 and 1 are smaller to the right.
            For 2: only 1 is smaller to the right.
            For 6: only 1 is smaller to the right.
            For 1: nothing to the right.

 Example 2
   Input :  nums = [-1, -1]
   Output:  [0, 0]
   Why   :  Neither is strictly smaller than the other.

 Example 3
   Input :  nums = [2, 0, 1]
   Output:  [2, 0, 0]

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - -10^9 <= nums[i] <= 10^9
 - Time target: O(n log n)
 - Space target: O(n)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Multiple O(n log n) approaches exist: modified merge sort that
 counts inversions, or a Binary Indexed Tree (Fenwick tree) /
 segment tree after coordinate compression. The merge sort
 approach is tricky — you need to track original indices through
 the sort. The BIT approach processes right-to-left, inserting
 compressed values and querying prefix sums.
============================================================
"""
# Run:  ../run.sh day9-dynamic-programming/04-count-smaller-elements-to-right.py      (or: python3 04-count-smaller-elements-to-right.py)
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
