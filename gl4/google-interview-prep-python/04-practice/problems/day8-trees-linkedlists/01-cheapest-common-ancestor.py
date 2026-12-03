"""
============================================================
 1. Find Cheapest Common Ancestor in a Tree
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 8 — Trees & Linked Lists

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a rooted tree with nodes labeled from 0 to
 n - 1. The tree is represented by a parent array, where
 parent[i] is the parent of node i and the root has
 parent[i] = -1. Each node also has an integer price given
 by prices[i].

 For two nodes a and b, return the identifier of the common
 ancestor of both nodes that has the minimum price. A node
 is considered an ancestor of itself. If multiple common
 ancestors have the same minimum price, return the deepest
 one (the one farthest from the root).

 A brute-force approach may compare ancestor chains directly,
 but you should aim for an O(h) solution for a single query,
 where h is the tree height.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - parent : array of length n (parent[root] = -1)
 - prices : array of length n (price of each node)
 - a, b   : two node identifiers to query

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The identifier of the cheapest common ancestor of a and b.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([-1, 0, 0, 1, 1, 2, 2], [10, 5, 8, 7, 2, 6, 1], 3, 4)
   Output:  1
   Why   :  The common ancestors of nodes 3 and 4 are 1 and
            0. Their prices are 5 and 10, so node 1 is the
            cheapest.

 Example 2
   Input :  ([-1, 0, 0, 1, 1, 2, 2], [10, 5, 8, 7, 2, 6, 1], 5, 6)
   Output:  2
   Why   :  The common ancestors of nodes 5 and 6 are 2 and
            0. Their prices are 8 and 10, so node 2 is the
            cheapest.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n == len(parent) == len(prices) <= 10^5
 - The input forms a valid rooted tree with exactly one root
 - -10^9 <= prices[i] <= 10^9
 - 0 <= a, b < n
 - a and b belong to the same tree and may be equal

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 A node is its own ancestor, and equal prices break ties by
 depth — be careful about which "common" ancestors actually
 qualify and how you compare across the two ancestor chains.
============================================================
"""
# Run:  ../run.sh day8-trees-linkedlists/01-cheapest-common-ancestor.py      (or: python3 01-cheapest-common-ancestor.py)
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
