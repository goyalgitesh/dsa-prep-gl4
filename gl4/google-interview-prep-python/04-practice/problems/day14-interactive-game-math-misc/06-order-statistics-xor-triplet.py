"""
============================================================
 6. Solve order-statistics and XOR-triplet problems
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Onsite)
 Day 14 — Interactive, Game, Math & Backtracking

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given two separate algorithmic problems.

 Problem 1: Count smaller elements to the right
 Given an integer array nums of length n, for each index i
 compute the number of indices j > i such that
 nums[j] < nums[i].
   - Input:  nums (may contain duplicates and negative
     values)
   - Output: an array ans of length n, where ans[i] is the
     count of smaller elements strictly to the right of i
   - Expectation: design an appropriate data structure /
     approach to meet an efficient time bound (e.g.,
     ~O(n log n)), and be ready to discuss complexity and
     edge cases.

 Problem 2: Count triplets satisfying an XOR inequality on
 subarray XORs
 You are given n integers a1, a2, ..., an. Define the
 function
   F(i, j) = ai XOR a(i+1) XOR ... XOR aj   for 1 <= i <= j <= n.
 Count the number of index triplets (x, y, z) with
 1 <= x <= y <= z <= n such that:
   F(x, y) XOR F(y, z) > F(x, z).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - Problem 1: array nums of length n.
 - Problem 2: n integers a1, a2, ..., an.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - Problem 1: array ans of length n.
 - Problem 2: the count of valid triplets (a single number).

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to
 validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Problem 1: 1 <= n <= 10^5, |nums[i]| <= 10^9
 - Problem 2: 1 <= n <= 10^5, 0 <= ai <= 10^9
 - XOR is the bitwise exclusive-or.
 - The output for Problem 2 should be the count of valid
   triplets (an O(n^3) enumeration is not acceptable for
   the given constraints).
 - You may assume the answer fits in 64-bit signed integer
   unless otherwise specified.
 - Interview expectation: simplify using prefix XOR and
   reason about the inequality bit-by-bit to derive an
   efficient algorithm.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Two independent sub-problems share a theme of efficient
 counting under tight constraints; the naive O(n^2) /
 O(n^3) approaches will not pass. For Problem 1 mind the
 duplicates and negatives; for Problem 2 think about what
 the inequality says bit-by-bit.
============================================================
"""
# Run:  ../run.sh day14-interactive-game-math-misc/06-order-statistics-xor-triplet.py      (or: python3 06-order-statistics-xor-triplet.py)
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
