"""
============================================================
 3. Assign Rental Requests to Specific Cars  (Part 5)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of rental requests, where each request is a pair
 (pickup_time, return_time). Create cars with consecutive ids starting
 from 0 and assign every request to a car so that no car has overlapping
 requests. Record each assigned request in that car's rental_record.

 Return the final assignment as a list of dictionaries in ascending car
 id order, where each dictionary has keys 'id' and 'rental_record'.

 Requests may be given in any order. Assume return_time == pickup_time is
 non-overlapping, so a car returned at time t can be reused for another
 request starting at time t. Your assignment should use the minimum
 possible number of cars.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 requests : list of (pickup_time, return_time) pairs, possibly unsorted

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of { 'id', 'rental_record' } entries in ascending id order.
 (Choose an equivalent C++ representation, e.g. vector of structs.)

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  []
   Output:  []
   Why   :  No requests means no cars are created.

 Example 2
   Input :  [(5, 8)]
   Output:  [{'id': 0, 'rental_record': [(5, 8)]}]
   Why   :  A single request needs one car.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(requests) <= 2 * 10^5
 - 0 <= pickup_time <= return_time <= 10^9
 - Requests may be unsorted

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This extends Part 4 (count) to actual assignment. Think about what extra
 bookkeeping turns the counting solution into a constructive one, and how
 to keep the assignment consistent with "minimum cars".
============================================================
"""
# Run:  ../run.sh day3-intervals-sweep-line/03-assign-rental-requests-to-cars.py      (or: python3 03-assign-rental-requests-to-cars.py)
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
