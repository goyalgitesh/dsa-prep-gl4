"""
============================================================
 2. Find Shortest Relationship Path Using BFS
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of pairwise relationships between entities. Treat
 each relationship as an undirected edge in a graph, where each entity is
 a node.

 Given relationships, start, and target, build an adjacency structure and
 use Breadth-First Search (BFS) to find the minimum number of
 relationship-hops needed to reach target from start.

 Return the number of edges in the shortest path. If target cannot be
 reached from start, return -1. If start and target are the same entity,
 return 0.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 relationships : list of [u, v] pairs (node IDs are hashable; ints or strings)
 start, target : node IDs

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: number of edges in the shortest path, or -1.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [['A','B'],['B','C'],['C','D']], start='A', target='D'
   Output:  3
   Why   :  Shortest path A -> B -> C -> D uses 3 edges.

 Example 2
   Input :  [[1,2],[2,5],[1,3],[3,4],[4,5]], start=1, target=5
   Output:  2
   Why   :  Shortest is 1 -> 2 -> 5, which has 2 hops.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(relationships) <= 200000
 - Each relationship contains exactly two node IDs
 - Node IDs are hashable values such as strings or integers
 - The graph may be disconnected
 - Duplicate relationships and self-loops may appear
============================================================
"""
# Run:  ../run.sh day4-graph-bfs-dfs/02-shortest-relationship-path-bfs.py      (or: python3 02-shortest-relationship-path-bfs.py)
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
