"""
============================================================
 3. Shortest Source-to-Target Path That Must Pass Through a Required Node  (Part 3)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 5 — Shortest Path & Union-Find

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a weighted graph with non-negative edge weights. Nodes are
 labeled from 0 to n - 1. Find the minimum total distance of a path from
 source to target that must visit the required intermediate node mid. If
 no such path exists, return -1. If directed is True, each edge (u, v, w)
 is directed from u to v. If directed is False, each edge is undirected.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 n, edges (list of (u, v, w)), source, target, mid, directed

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer distance, or -1.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (5, [(0,1,2),(1,2,2),(2,4,3),(0,3,10),(3,4,1)], 0, 4, 2, True)
   Output:  7
   Why   :  Best valid route 0 -> 1 -> 2 -> 4 with distance 2 + 2 + 3 = 7.

 Example 2
   Input :  (5, [(0,1,1),(1,4,1),(0,2,1)], 0, 4, 3, True)
   Output:  -1
   Why   :  The required node 3 is not reachable from the source.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - 0 <= len(edges) <= 2 * 10^5
 - 0 <= u, v < n for every edge
 - 0 <= w <= 10^9 for every edge

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 "Must pass through mid" decomposes into pieces you already solved in
 Part 2 — but mind the directed case (the direction of the second leg
 matters for how you run the search).
============================================================
"""
# Run:  ../run.sh day5-graph-shortestpath-unionfind/03-shortest-path-through-required-node.py      (or: python3 03-shortest-path-through-required-node.py)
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
