"""
============================================================
 1. Count Contiguous Segments with a Target Sum  (Part 1)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums and an integer k, return the number of
 contiguous subarrays whose sum is exactly k. The array may contain
 positive numbers, negative numbers, and zeros.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : list of integers
 k    : target sum (integer)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer count.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  nums = [1, 1, 1], k = 2
   Output:  2
   Why   :  Valid subarrays are [1, 1] at indices 0..1 and 1..2.

 Example 2
   Input :  nums = [1, 2, 3], k = 3
   Output:  2
   Why   :  Valid subarrays are [1, 2] and [3].

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(nums) <= 200000
 - -10^9 <= nums[i] <= 10^9
 - -10^9 <= k <= 10^9
 - The answer fits in a signed 64-bit integer.
============================================================
"""
# Run:  ../run.sh day2-subarrays-hashing-topk/01-count-subarrays-target-sum.py      (or: python3 01-count-subarrays-target-sum.py)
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
