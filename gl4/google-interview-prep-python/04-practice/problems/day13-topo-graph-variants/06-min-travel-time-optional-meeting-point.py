"""
============================================================
 6. Minimize travel time with optional meeting point
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Technical Screen)
 Day 13 — Topological Sort & Graph Variants

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a connected graph representing travel between
 locations.
 - Each node is a location.
 - Each edge has a non-negative travel time (if your interviewer
   prefers "steps", treat each edge as weight 1).
 - Person A starts at node startA.
 - Person B starts at node startB.
 - Both need to reach the same destination node dest.

 They are allowed to meet at any node m (possibly startA,
 startB, or dest), and after they meet, they travel together
 from m to dest.

 Assume:
 - A and B can travel simultaneously before meeting.
 - They can only continue together after both have arrived at
   the meeting node.

 Task: Compute the minimum possible arrival time for both people
 to reach dest under this strategy.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - A connected graph of n nodes and m edges with non-negative
   edge travel times.
 - startA, startB: the starting nodes of persons A and B.
 - dest: the shared destination node.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Return the minimum arrival time (and optionally the meeting
 node m that achieves it).

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 (Reasonable interview defaults)
 - n nodes, m edges
 - Edge weights are non-negative
 - Graph can be directed or undirected (state your assumption
   and adapt)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The arrival time is governed by whichever person reaches the
 meeting node last plus the shared leg to dest; think about what
 quantities you would precompute for every candidate meeting
 node, and state your directed-vs-undirected assumption clearly.
============================================================
"""
# Run:  ../run.sh day13-topo-graph-variants/06-min-travel-time-optional-meeting-point.py      (or: python3 06-min-travel-time-optional-meeting-point.py)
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
