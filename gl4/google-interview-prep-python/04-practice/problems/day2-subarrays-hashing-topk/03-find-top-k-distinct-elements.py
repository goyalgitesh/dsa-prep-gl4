"""
============================================================
 3. Find Top-K Distinct Elements
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums and an integer k, return the k largest
 distinct values from nums. The returned values must be unique and sorted
 in descending order. If nums contains fewer than k distinct values,
 return all distinct values in descending order.

 As a follow-up, aim for a solution better than sorting the entire array
 when possible.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : list of integers
 k    : integer

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of distinct values, descending.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  nums = [5, 2, 2, 9, 1, 9, 7], k = 3
   Output:  [9, 7, 5]
   Why   :  Distinct values are [5, 2, 9, 1, 7]; the 3 largest are 9, 7, 5.

 Example 2
   Input :  nums = [4, 4, 4, 4], k = 2
   Output:  [4]
   Why   :  Only one distinct value, so return all distinct values.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(nums) <= 10^5
 - 1 <= k <= len(nums)
 - -10^9 <= nums[i] <= 10^9
============================================================
"""
# Run:  ../run.sh day2-subarrays-hashing-topk/03-find-top-k-distinct-elements.py      (or: python3 03-find-top-k-distinct-elements.py)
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
