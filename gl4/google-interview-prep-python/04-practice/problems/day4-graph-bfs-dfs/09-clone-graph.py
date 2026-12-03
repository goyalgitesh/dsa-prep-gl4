"""
============================================================
 9. Clone Graph
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (BFS/DFS + hashmap — must-know)
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a reference of a node in a connected undirected graph,
 return a deep copy (clone) of the graph.

 Each node in the graph contains:
   - int val
   - vector<Node*> neighbors

 The graph is represented as an adjacency list. The given node
 will always be the first node with val = 1. All values are
 unique and in range [1, n]. There are no repeated edges or
 self-loops.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 Input  : pointer/reference to a node in the original graph
 Output : pointer/reference to the corresponding node in the
          cloned graph (entirely new nodes, same structure)

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  adjList = [[2,4],[1,3],[2,4],[1,3]]
            (node 1 connects to 2,4; node 2 to 1,3; etc.)
   Output:  same structure, but all new node objects

 Example 2
   Input :  adjList = [[]]
            (single node, no neighbors)
   Output:  single new node with no neighbors

 Example 3
   Input :  adjList = []
            (empty graph — null input)
   Output:  null

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= n <= 100
 - 1 <= Node.val <= n
 - All values are unique
 - No repeated edges, no self-loops
 - The graph is connected (if non-empty)
 - Time target: O(V + E)
 - Space target: O(V) for the visited/clone map

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The core challenge is avoiding infinite loops on cycles: you
 need a map from original-node to clone-node. Both BFS and DFS
 work. Think about what happens if you try to clone a neighbor
 that's already been cloned — you must reuse the existing clone,
 not create a duplicate.
============================================================
"""
# Run:  ../run.sh day4-graph-bfs-dfs/09-clone-graph.py      (or: python3 09-clone-graph.py)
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
