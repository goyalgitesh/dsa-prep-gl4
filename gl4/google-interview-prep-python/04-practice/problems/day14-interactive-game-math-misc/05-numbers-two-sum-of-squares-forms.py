"""
============================================================
 5. Find numbers with exactly two sum-of-squares forms
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Technical Screen)
 Day 14 — Interactive, Game, Math & Backtracking

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer n, find all integers s such that
 0 <= s < n and s can be expressed as a sum of two squares
 in exactly two distinct unordered ways:

   s = a^2 + b^2

 where a and b are non-negative integers, and (a, b) and
 (b, a) are considered the same representation (i.e., order
 does not matter).

 Return all such s (in any order, unless otherwise
 specified).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 An integer n.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 All integers s with 0 <= s < n that have exactly two
 distinct unordered sum-of-two-squares representations.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  n > 50
   Output:  ... (includes 50)
   Why   :  50 qualifies because:
              50 = 1^2 + 7^2
              50 = 5^2 + 5^2
            and there are exactly two unordered
            representations.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n < 2^31 - 1

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Representations must use non-negative integers. Count
 unordered pairs: enforce a <= b to avoid double-counting.
 The large n bound is worth weighing against any brute-force
 enumeration budget.
============================================================
"""
# Run:  ../run.sh day14-interactive-game-math-misc/05-numbers-two-sum-of-squares-forms.py      (or: python3 05-numbers-two-sum-of-squares-forms.py)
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
