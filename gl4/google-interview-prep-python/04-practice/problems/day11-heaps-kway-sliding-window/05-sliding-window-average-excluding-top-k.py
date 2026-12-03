"""
============================================================
 5. Compute sliding-window average excluding top k
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums, a window size windowSize = w,
 and an integer k.
 For every contiguous subarray (window) of length w as the window
 slides from left to right by 1, compute the average of the
 elements after removing the largest k elements in that window.
 More precisely, for each window nums[i .. i+w-1]:
   1. Identify the k largest values in the window (if there are
      ties, removing any k elements among the maximum values is
      fine).
   2. Remove those k elements.
   3. Compute the arithmetic mean of the remaining w - k elements.
 Return the list of averages in order, one per window.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - nums: array of integers
 - w: window size (1 <= w <= len(nums))
 - k: number of largest elements to exclude (0 <= k < w)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An array ans of length len(nums) - w + 1, where ans[i] is the
 average for the window starting at index i.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  w = 3, k = 1, nums = [1, 3, 2, 6, 4]
   Output:  [1.5, 2.5, 3.0]
   Why   :  Window [1,3,2] remove max 3 -> average of [1,2] = 1.5
            Window [3,2,6] remove max 6 -> average of [3,2] = 2.5
            Window [2,6,4] remove max 6 -> average of [2,4] = 3.0

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= w <= len(nums)
 - 0 <= k < w
 - Use floating-point averages (do not floor/round unless
   specified).
 - Constraints are not provided; propose an algorithm more
   efficient than recomputing from scratch for each window.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The source asks for something better than recomputing each window
 from scratch, so think about incremental maintenance as the window
 slides. Mind tie handling when the k-th largest value repeats and
 the boundary where k could equal w-1.
============================================================
"""
# Run:  ../run.sh day11-heaps-kway-sliding-window/05-sliding-window-average-excluding-top-k.py      (or: python3 05-sliding-window-average-excluding-top-k.py)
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
