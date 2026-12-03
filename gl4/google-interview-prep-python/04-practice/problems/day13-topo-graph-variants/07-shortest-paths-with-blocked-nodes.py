"""
============================================================
 7. Compute shortest paths with blocked nodes
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 13 — Topological Sort & Graph Variants

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a graph with nodes and edges and a designated source node
 s, compute the shortest distance from s to every other node.
 Some nodes are inaccessible (blocked) and cannot be traversed
 or reached; treat them as removed from the graph. Return a
 distance for each node where unreachable nodes (including
 blocked ones) are -1. Describe your algorithm, data structures,
 and time/space complexity, and note any differences for
 directed vs. undirected graphs.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - A graph given by its nodes and edges.
 - s: the designated source node.
 - A set of blocked (inaccessible) nodes to treat as removed.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A distance for each node: the shortest distance from s, with -1
 for unreachable nodes (including blocked ones).

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 (No formal constraints in source — construct your own to
 validate.)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 A blocked node is neither traversable nor a valid destination —
 decide how it differs from a merely unreachable node, and be
 ready to discuss how the approach and complexity shift between
 directed and undirected graphs (and weighted vs. unweighted).
============================================================
"""
# Run:  ../run.sh day13-topo-graph-variants/07-shortest-paths-with-blocked-nodes.py      (or: python3 07-shortest-paths-with-blocked-nodes.py)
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
