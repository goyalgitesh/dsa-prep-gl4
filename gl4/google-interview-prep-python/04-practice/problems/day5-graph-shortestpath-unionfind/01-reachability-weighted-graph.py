"""
============================================================
 1. Determine Reachability in a Weighted Graph  (Part 1)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy
 Day 5 — Shortest Path & Union-Find

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a weighted graph with non-negative edge weights. For this
 sub-problem, the weights do not affect the answer; only connectivity
 matters. Nodes are labeled from 0 to n - 1.

 Given a source node and a target node, return whether target is
 reachable from source. If directed is True, each edge (u, v, w) can only
 be used from u to v. If directed is False, each edge can be used in both
 directions.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 n        : number of nodes
 edges    : list of (u, v, w)
 source   : start node
 target   : end node
 directed : boolean

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A boolean.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (5, [(0,1,4),(1,2,3),(3,4,1)], 0, 2, True)
   Output:  True
   Why   :  Directed path 0 -> 1 -> 2.

 Example 2
   Input :  (4, [(0,1,1),(2,3,1)], 0, 3, False)
   Output:  False
   Why   :  Even undirected, nodes 0 and 3 are in different components.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - 0 <= len(edges) <= 2 * 10^5
 - 0 <= u, v < n for every edge
 - 0 <= w <= 10^9 for every edge
 - 0 <= source, target < n
============================================================
"""
# Run:  ../run.sh day5-graph-shortestpath-unionfind/01-reachability-weighted-graph.py      (or: python3 01-reachability-weighted-graph.py)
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
