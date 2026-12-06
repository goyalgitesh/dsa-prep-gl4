"""
============================================================
 13. Count Lock Combinations Within Tolerance
============================================================
 Source     : Google — Onsite Round 3 (3-digit combination lock)
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW shape: counting + inclusion-exclusion, wrap-around)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 A lock has a fixed number of digit positions; each digit rotates
 circularly over numOptions values (0..numOptions-1, wrapping). The lock
 opens if all digits are within tolerance of the USER combination,
 OR all digits are within tolerance of the BYPASS combination, using
 circular distance. Mixing matches to different combinations at different
 positions is not sufficient.
 tolerance 0 means exact match.

 Count the number of distinct full combinations (order matters) that open
 the lock.

   int countNumberCombinations(vector<int> user, vector<int> bypass,
                               int tolerance, int numOptions);

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
 numOptions=10, tolerance=2, user=[0,1,2], bypass=[3,4,5]
   [0,9,4] opens (all positions match user); [1,3,7] opens
   (all positions match bypass). [0,4,5] does not open: it matches only
   by mixing positions from different combinations.
   Each product has 5^3=125 combinations; their intersection has 2^3=8.
   Expected count: 242.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Combinations that satisfy user OR bypass must not be double counted.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Per position, the count of values within tolerance is min(2*tol+1,
 numOptions) (wrap saturates at numOptions). The set opened by "user" is a
 product across positions; same for "bypass". Use inclusion-exclusion:
 |A ∪ B| = |A| + |B| - |A ∩ B|. The intersection is the product, per
 position, of how many values lie within tolerance of BOTH the user digit
 and the bypass digit (a circular-interval overlap count). The whole trick
 is computing that per-position overlap correctly with wrap-around.
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/13-lock-combinations-within-tolerance.py      (or: python3 13-lock-combinations-within-tolerance.py)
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
