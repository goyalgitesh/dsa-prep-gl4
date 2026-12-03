"""
============================================================
 5. Design compressed vector and compute dot product
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy   (Onsite)
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given very long integer vectors where many adjacent
 elements repeat (e.g., long runs of the same value). Storing
 the full array is memory-expensive.

 Task:
 1. Design a compact data structure to store such a vector more
    efficiently than a raw int[] / vector<int>.
 2. Using your compact representation, implement a method to
    compute the dot product of two vectors A and B of equal
    length n:
        A . B = sum over i from 0 to n-1 of A[i] * B[i]

 Clarifications to state during interview:
   - Assume "many repeats" primarily means runs of identical
     adjacent values are common.
   - Vectors are dense (not necessarily sparse / not mostly zeros).

 Deliverables:
   - Describe the data structure and its space complexity.
   - Describe the dot product algorithm using the compressed form
     and its time complexity.
   - Provide key edge cases (e.g., negative values, different run
     boundaries, overflow concerns).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 Two equal-length integer vectors A and B (provided as input
 arrays to build your compressed structures from).

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The dot product of A and B.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - n can be very large (e.g., up to 10^7 or more), so avoid full
   decompression when possible.
 - Values fit in 32-bit signed integers; the dot product may
   require a 64-bit accumulator.
 - Your structure should support:
     - Building from an input array
     - Iterating through the logical sequence (implicitly)
     - Computing dot product between two compressed vectors
       efficiently

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Watch the accumulator width (overflow) and the fact that the two
 vectors' run boundaries need not line up — that misalignment is
 the crux of iterating both compressed forms together.
============================================================
"""
# Run:  ../run.sh day12-design-II/05-compressed-vector-dot-product.py      (or: python3 05-compressed-vector-dot-product.py)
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
