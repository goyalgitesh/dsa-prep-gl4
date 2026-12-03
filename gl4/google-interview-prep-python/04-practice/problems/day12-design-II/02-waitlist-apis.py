"""
============================================================
 2. Part 2: Waitlist APIs - join, delete, and find earliest matching party
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Implement a batch simulator for a restaurant waitlist. Each
 operation is one of:
   ('join', userId, partySize)
   ('delete', userId)
   ('find_first_match', tableSize)

 join adds a new party to the end of the waitlist and returns
 True; if the userId is already active or partySize is not
 positive, return False.

 delete removes that user if present and returns True; otherwise
 return False.

 find_first_match returns the earliest-joined active userId
 whose partySize <= tableSize without removing them, or None if
 no match exists.

 Rejoining after deletion is allowed and counts as a new join
 time. Return a list of results for all operations in order.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A list of operations, each one of the three forms above.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of results for all operations in order (booleans for
 join/delete, a userId or None for find_first_match).

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [('join', 'alice', 4), ('join', 'bob', 2),
             ('find_first_match', 2), ('find_first_match', 4)]
   Output:  [True, True, 'bob', 'alice']
   Why   :  For table size 2, only 'bob' fits. For table size 4,
            the earliest fitting party is 'alice'.

 Example 2
   Input :  [('join', 'x', 2), ('delete', 'x'), ('join', 'x', 4),
             ('find_first_match', 3), ('find_first_match', 4)]
   Output:  [True, True, True, None, 'x']
   Why   :  After deletion, 'x' can rejoin as a new entry.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(operations) <= 2 * 10^5
 - 1 <= partySize, tableSize <= 10^9 for valid operations

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The query is "earliest-joined whose size fits" — think about
 what ordering must be preserved alongside fast membership and
 deletion, and how rejoin affects ordering.
============================================================
"""
# Run:  ../run.sh day12-design-II/02-waitlist-apis.py      (or: python3 02-waitlist-apis.py)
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
