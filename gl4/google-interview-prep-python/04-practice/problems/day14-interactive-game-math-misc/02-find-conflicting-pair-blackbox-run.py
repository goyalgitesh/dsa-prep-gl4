"""
============================================================
 2. Find conflicting pair using black-box run()
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Onsite)
 Day 14 — Interactive, Game, Math & Backtracking

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list `tests` of n distinct test cases (you
 can treat them as IDs or objects). You also have access to
 a black-box function:

   run(subset) -> returns PASS or FAIL

 `subset` is any list (or set) of test cases chosen from
 `tests`.

 Hidden property
 There exist exactly two distinct test cases a and b in
 tests such that:
   - run(S) returns FAIL iff both a and b are included in S.
   - If S contains only one of {a, b}, or neither, then
     run(S) returns PASS.

 In other words, the failure is caused only by the
 interaction of a specific pair; each test passes on its
 own.

 Task
 Return the two failing-interaction test cases (a, b) (or
 their indices in tests).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A list `tests` of n distinct test cases, plus access to
 the black-box oracle run(subset).

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Return the pair {a, b} (order does not matter).

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to
 validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - You may call run() on any subsets you choose.
 - Assume run() is expensive; your goal is to minimize the
   number of calls.
 - n can be large (e.g., up to 10^5), so solutions that are
   O(n^2) in calls are not acceptable.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is a query-complexity problem: the metric you are
 graded on is the number of run() calls, not running time.
 Think about how a single PASS/FAIL answer over a subset
 can prune large portions of the search space at once.
============================================================
"""
# Run:  ../run.sh day14-interactive-game-math-misc/02-find-conflicting-pair-blackbox-run.py      (or: python3 02-find-conflicting-pair-blackbox-run.py)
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
