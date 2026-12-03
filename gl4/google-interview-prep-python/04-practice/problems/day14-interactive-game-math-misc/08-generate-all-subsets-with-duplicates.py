"""
============================================================
 8. Generate all subsets (handle duplicates)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Onsite)
 Day 14 — Interactive, Game, Math & Backtracking

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums, return all possible subsets
 (the power set).

 Part A (no duplicates)
 Assume all elements in nums are distinct. Return all
 subsets in any order.

 Part B (follow-up: may contain duplicates)
 Now assume nums may contain duplicate values. Return all
 unique subsets (no duplicate subsets). Subsets can be
 returned in any order.

 Clarifications to ask
   - Are elements guaranteed distinct, or can there be
     duplicates?
   - If duplicates exist, should the output contain only
     unique subsets?

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - nums: an array of integers, length n

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - A list of lists, where each inner list is a subset of
   nums

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1 (Part A)
   Input :  nums = [1,2,3]
   Output:  (one valid ordering)
            [[],[1],[2],[3],[1,2],[1,3],[2,3],[1,2,3]]

 Example 2 (Part B)
   Input :  nums = [1,2,2]
   Output:  (one valid ordering)
            [[],[1],[2],[1,2],[2,2],[1,2,2]]

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= n <= 20
 - -10 <= nums[i] <= 10

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The key trap is Part B: with duplicate values you must
 avoid emitting the same subset twice. Consider how element
 ordering interacts with that de-duplication, and don't
 forget the empty subset.
============================================================
"""
# Run:  ../run.sh day14-interactive-game-math-misc/08-generate-all-subsets-with-duplicates.py      (or: python3 08-generate-all-subsets-with-duplicates.py)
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
