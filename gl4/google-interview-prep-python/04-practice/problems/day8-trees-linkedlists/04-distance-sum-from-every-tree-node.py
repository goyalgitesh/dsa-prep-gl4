"""
============================================================
 4. Compute distance-sum from every tree node
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Technical Screen)
 Day 8 — Trees & Linked Lists

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an undirected tree with n nodes labeled
 0..n-1 and a list of n-1 edges. The tree is connected and
 contains no cycles.

 For each node i, compute:
   ans[i] = sum over j = 0..n-1 of dist(i, j)
 where dist(i, j) is the number of edges on the unique path
 between nodes i and j.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - Integer n
 - List edges, where each element is a pair [u, v]
   indicating an undirected edge between u and v

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer array ans of length n, where ans[i] is the sum
 of distances from node i to all nodes.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  n = 4, edges = [[0,1],[1,2],[1,3]]
   Output:  ans = [5,3,5,5]
   Why   :  From node 1: distances to [0,2,3] are [1,1,1],
            sum is 3. From node 0: distances to [1,2,3] are
            [1,2,2], sum is 5.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 2 * 10^5
 - edges.length = n - 1
 - 0 <= u, v < n
 - The input graph is a tree.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 With n up to 2*10^5, recomputing each node's sum from
 scratch is too slow — think about how the answer for a node
 relates to the answer for its neighbor. Watch for overflow
 in the accumulated sums.
============================================================
"""
# Run:  ../run.sh day8-trees-linkedlists/04-distance-sum-from-every-tree-node.py      (or: python3 04-distance-sum-from-every-tree-node.py)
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
