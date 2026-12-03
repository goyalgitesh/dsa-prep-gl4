"""
============================================================
 5. Compute decayed power levels in a graph
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 13 — Topological Sort & Graph Variants

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an undirected, unweighted graph with N nodes
 labeled 0 to N-1 and a list of torch nodes. Each torch provides
 power 16 at its own node. Power travels across edges and
 decreases by 1 for each edge traversed. If a node can be
 reached from multiple torches, it keeps the maximum power it
 can receive. Power cannot be negative.

 For every node v, compute
   power(v) = max(0, 16 - shortest_distance_to_any_torch).
 If a node is unreachable from all torches, its power is 0.
 Return the power value for every node.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - n: number of nodes (labeled 0 .. N-1).
 - edges: list of (u, v) undirected edges.
 - torches: list of torch node indices.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list giving the power value for every node 0 .. N-1.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (6, [(0,1), (1,2), (2,3), (3,4), (4,5)], [0])
   Output:  [16, 15, 14, 13, 12, 11]
   Why   :  Node 0 is a torch with power 16, and each step along
            the line decreases power by 1.

 Example 2
   Input :  (8, [(0,1), (1,2), (1,3), (3,4), (4,5), (2,6)],
             [5, 0])
   Output:  [16, 15, 14, 14, 15, 16, 13, 0]
   Why   :  Each node takes the best power from torch 0 or torch
            5. Node 7 is isolated, so it gets 0.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - 0 <= len(edges) <= 2 * 10^5
 - 0 <= u, v < n for every edge (u, v)
 - The graph is undirected and unweighted
 - 0 <= len(torches) <= n, and torch indices are valid node
   indices
 - The graph may be disconnected, and the torch list may contain
   duplicates

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Many sources, one target per node — think about how to compute
 the distance to the nearest torch for all nodes at once, and
 mind disconnected components, duplicate torches, and the
 clamp-to-zero floor.
============================================================
"""
# Run:  ../run.sh day13-topo-graph-variants/05-decayed-power-levels-graph.py      (or: python3 05-decayed-power-levels-graph.py)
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
