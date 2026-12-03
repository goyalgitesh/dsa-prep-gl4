"""
============================================================
 2. Simulate room assignments for scheduled meetings
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (Technical Screen)
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given n meeting rooms labeled 0..n-1 and a list of
 meetings meetings, where each meeting is [start, end] with
 start < end. Meetings are processed in increasing order of
 start time.

 Assign each meeting to a room using these rules:
   1. If one or more rooms are free at start, assign the
      meeting to the free room with the smallest index.
   2. If no rooms are free at start, the meeting must wait
      until a room becomes free. It is then scheduled in the
      room that becomes available earliest (break ties by
      smallest room index). If it waits, its duration stays
      the same, so if the original duration is end - start
      and the room becomes free at time t, the meeting runs
      on [t, t + (end - start)].

 Each time a meeting is assigned to a room (even after
 waiting), that room's meeting count increases by 1.

 Task: Return the index of the room that hosted the most
 meetings. If there is a tie, return the smallest index.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - n        : int
 - meetings : list of [start, end]

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - An integer room index.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - 1 <= len(meetings) <= 10^5
 - Times fit in 32-bit signed integer; waiting can increase
   end times beyond original but still fits in 64-bit.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is an event-simulation / resource-allocation problem
 with two layers of tie-breaking (smallest free index, then
 earliest-available room). Mind how waiting shifts a
 meeting's end time and how that ripples to later meetings,
 and pick data structures that keep both "free rooms" and
 "soonest-to-free room" queries cheap.
============================================================
"""
# Run:  ../run.sh day3-intervals-sweep-line/07-simulate-room-assignments-scheduled-meetings.py      (or: python3 07-simulate-room-assignments-scheduled-meetings.py)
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
