"""
============================================================
 4. Find k pairs with smallest sums
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy   (Technical Screen)
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given two sorted integer arrays arr1 and arr2 (each sorted
 in non-decreasing order), and an integer k.
 Consider all possible pairs formed by taking one element from arr1
 and one element from arr2. For indices i and j, the pair is
 (arr1[i], arr2[j]) with sum arr1[i] + arr2[j].
 Your task is to return the k pairs (arr1[i], arr2[j]) with the
 smallest sums. If there are fewer than k total possible pairs,
 return all possible pairs.
 You may return the pairs in any order.

 Function Signature (one possible form):
   kSmallestPairs(arr1: List[int], arr2: List[int], k: int)
       -> List[Tuple[int, int]]

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 Two sorted integer arrays arr1 and arr2 (each non-decreasing) and
 an integer k.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The k pairs (arr1[i], arr2[j]) with the smallest sums (or all
 pairs if fewer than k exist). Order among returned pairs does not
 matter.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  arr1 = [1, 7, 11], arr2 = [2, 4, 6], k = 3
   Output:  [(1, 2), (1, 4), (1, 6)]
   Why   :  All possible pairs and their sums are:
              (1, 2) -> 3      (7, 6)  -> 13
              (1, 4) -> 5      (11, 2) -> 13
              (1, 6) -> 7      (11, 4) -> 15
              (7, 2) -> 9      (11, 6) -> 17
              (7, 4) -> 11
            The 3 pairs with the smallest sums are
            [(1, 2), (1, 4), (1, 6)]. (Order does not matter.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - arr1 and arr2 are each sorted in non-decreasing order.
 - You may assume the arrays are large, so a solution that
   explicitly generates and sorts all len(arr1) * len(arr2) pairs
   is too slow.
 (No formal numeric constraints in source — construct your own to
 validate.)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The source explicitly asks you to beat the brute-force
 len(arr1) * len(arr2) generate-and-sort approach and to analyze
 time/space complexity. Mind the case where total pairs are fewer
 than k, and that the inputs are already sorted.
============================================================
"""
# Run:  ../run.sh day11-heaps-kway-sliding-window/04-k-pairs-smallest-sums.py      (or: python3 04-k-pairs-smallest-sums.py)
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
