"""
============================================================
 4. Find Earliest Fully Connected Time
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard  (Union-Find + ordering; UNFRIEND twist)
 Day 5 — Shortest Path & Union-Find

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given n people labeled from 0 to n - 1 and a list of friendship
 logs. Each log is a tuple (timestamp, action, u, v) where action is
 either 'FRIEND' or 'UNFRIEND'.

 A 'FRIEND' log means an undirected friendship edge between u and v
 becomes active. An 'UNFRIEND' log means that edge is removed. After each
 log is applied, consider the current friendship graph.

 Return the earliest timestamp at which the graph becomes fully connected,
 meaning every person can reach every other person through some chain of
 friendships. If this never happens, return -1.

 Special case: if n <= 1, return 0 because a single person is already
 connected.

 The input logs may be unsorted. Process them in increasing timestamp
 order. If multiple logs have the same timestamp, process them in their
 original input order.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 n    : number of people
 logs : list of (timestamp, action, u, v), possibly unsorted

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer timestamp, or -1.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  4, [(3,'FRIEND',1,2),(1,'FRIEND',0,1),(2,'FRIEND',2,3),(4,'FRIEND',0,3)]
   Output:  3
   Why   :  After sorting, edges added 0-1, 2-3, then 1-2. At timestamp 3,
            all 4 people become connected for the first time.

 Example 2
   Input :  4, [(1,'FRIEND',0,1),(2,'FRIEND',2,3),(3,'FRIEND',1,2),
                (4,'UNFRIEND',1,2),(5,'FRIEND',0,2)]
   Output:  3
   Why   :  Fully connected at timestamp 3. It later disconnects at 4,
            but the earliest connected time is still 3.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 2 * 10^5
 - 0 <= len(logs) <= 2 * 10^5
 - Each log is (timestamp, action, u, v); action in {'FRIEND','UNFRIEND'}
 - 0 <= u, v < n and u != v
 - Logs are valid: 'FRIEND' only when that pair is currently not friends;
   'UNFRIEND' only when that pair is currently friends

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Plain Union-Find handles unions but not edge removal. Think about what
 changes once UNFRIEND is in play, and whether you actually need to
 support deletion to answer "earliest" — re-read what the question asks.
============================================================
"""
# Run:  ../run.sh day5-graph-shortestpath-unionfind/04-earliest-fully-connected-time.py      (or: python3 04-earliest-fully-connected-time.py)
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
