"""
============================================================
 3. Validate Parent Array Forms a Tree
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 8 — Trees & Linked Lists

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array parent of length n
 describing a parent pointer for each node i where nodes are
 labeled 0 to n-1.

 parent[i] is the parent of node i. Exactly one node should
 be the root, indicated by parent[root] = -1.

 Determine whether these nodes form a valid rooted tree.

 A valid rooted tree must satisfy all of the following:
   - Exactly one root.
   - No cycles.
   - Every node belongs to the same connected structure and
     has a path to the root.

 Return True if parent represents a valid rooted tree;
 otherwise return False.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - parent : integer array of length n, where parent[i] is
            either -1 or the parent of node i

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 True if parent represents a valid rooted tree; otherwise
 False.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [-1, 0, 0, 1, 1]
   Output:  True
   Why   :  Node 0 is the only root. All other nodes are
            connected under it, and there are no cycles.

 Example 2
   Input :  [2, -1, 1, 2]
   Output:  True
   Why   :  Node 1 is the root. The paths are 0->2->1, 2->1,
            and 3->2->1, so every node reaches the same root.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 2 * 10^5
 - Each parent[i] is either -1 or an integer in [0, n-1]
 - parent[i] = i is invalid

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 All three failure modes (no/multiple roots, a cycle, a
 disconnected piece) must be ruled out — a node having a
 valid parent pointer is not enough on its own.
============================================================
"""
# Run:  ../run.sh day8-trees-linkedlists/03-validate-parent-array-forms-tree.py      (or: python3 03-validate-parent-array-forms-tree.py)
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
