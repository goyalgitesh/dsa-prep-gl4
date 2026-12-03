"""
============================================================
 3. Assign meetings to rooms with delays
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (Technical Screen)
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given:
   - An integer n (number of meeting rooms, labeled 0..n-1).
   - A list of m meetings meetings[i] = [start_i, end_i)
     with start_i < end_i.

 All meetings are processed in increasing order of start_i
 (if two meetings have the same start time, process the one
 with the earlier end time first).

 Scheduling rules:
   1. If at time start_i there is at least one free room,
      assign the meeting to the free room with the smallest
      index. The meeting runs during [start_i, end_i).
   2. If no rooms are free at time start_i, you must delay
      the meeting: wait until the room that becomes available
      the earliest is free (if multiple rooms free at the
      same earliest time, pick the smallest index). Then
      start the meeting immediately at that time, keeping the
      same duration (end_i - start_i).

 After all meetings are scheduled, return the room index that
 was used for the largest number of meetings. If there is a
 tie, return the smallest room index.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - n        : integer
 - meetings : list of pairs [start, end)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - Integer room index.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^3
 - 1 <= m <= 2*10^5
 - 0 <= start_i < end_i <= 10^9
 - (Implementation should be efficient enough for large m.)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Note the explicit ordering rule for equal start times
 (earlier end first) and the two-level tie-break for delayed
 meetings. The gap between n (small) and m (large) is a hint
 about which dimension to optimize against.
============================================================
"""
# Run:  ../run.sh day3-intervals-sweep-line/08-assign-meetings-to-rooms-with-delays.py      (or: python3 08-assign-meetings-to-rooms-with-delays.py)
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
