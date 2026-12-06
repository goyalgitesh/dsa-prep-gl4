"""
============================================================
 9. Bank — Maximize Number of Customers Served
============================================================
 Source     : Google — Onsite (asked 2+ times, "max transactions / customers")
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW shape: prefix balance + greedy choice of start)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 A bank starts with initial money T. An array of transactions arrives in
 order. A positive value is a withdrawal (money leaves the bank); a
 negative value is a deposit (money comes in). The bank may CHOOSE which
 index to start serving from, and may refuse any prefix before it. Once it
 starts it must serve every customer in order until serving the next one
 would make the balance negative (then it stops).

 Return the maximum number of customers the bank can serve.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 T = 1, tx = [1, -3, 5, -2, 1]   -> 2
   Starting at index 0 serves [1, -3]; starting at index 3 serves [-2, 1].
 T = 5, tx = [-2, 5, 1, 3, 2, -3, -1, 4, 1] -> 5

 (Sign convention varies across write-ups; pick one, state it, be
  consistent. Here: positive = withdraw, negative = deposit.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - Target better than O(n^2) brute force over all start indices.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Brute force tries every start and walks forward — O(n^2). Think in terms
 of running balance: starting at index i with capital T, you survive up to
 the first j where the cumulative withdrawal exceeds T plus deposits seen.
 Let P[0]=0 and P[j+1]=P[j]+tx[j]. For each start i, find the first
 prefix index j>i with P[j]>P[i]+T. The served length is j-i-1, or n-i
 if no such index exists. A segment tree of prefix maxima finds the
 first violation in O(log n) per start, O(n log n) total, O(n) space.
 A basic sliding window is not justified for signed transactions.
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/09-bank-maximize-customers.py      (or: python3 09-bank-maximize-customers.py)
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
