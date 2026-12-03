"""
============================================================
 4. Compute Minimum Servers for Cyclic Tasks
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of tasks running on servers. Each task is a pair
 (start, duration), where start is the minute within day 0 when the task
 begins, and duration is how many minutes it runs continuously. A task
 occupies the half-open interval [start, start + duration).

 If start + duration > 1440, the task continues into the next day (or
 beyond). Return the minimum number of servers needed so that no two
 overlapping tasks are assigned to the same server. If one task ends
 exactly when another starts, they do not overlap and may share a server.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 tasks : list of (start, duration) pairs

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the minimum number of servers.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [(1380, 60), (0, 30), (1380, 30)]
   Output:  2
   Why   :  The tasks at 1380 overlap with each other, so 2 servers are
            needed. The task from 0 to 30 does not overlap with them.

 Example 2
   Input :  []
   Output:  0
   Why   :  No tasks means no servers are needed.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(tasks) <= 200000
 - 0 <= start_i < 1440
 - 1 <= duration_i <= 1000000000
 - Each task occupies the interval [start_i, start_i + duration_i)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The word "cyclic" is the twist: a task can wrap past minute 1440 and
 overlap tasks early on the following day. Think carefully about what the
 day boundary means for overlap counting versus the plain interval
 problems above.
============================================================
"""
# Run:  ../run.sh day3-intervals-sweep-line/04-min-servers-cyclic-tasks.py      (or: python3 04-min-servers-cyclic-tasks.py)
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
