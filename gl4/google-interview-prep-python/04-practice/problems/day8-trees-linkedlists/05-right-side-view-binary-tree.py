"""
============================================================
 5. Find right-side view of binary tree
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy   (Technical Screen)
 Day 8 — Trees & Linked Lists

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given the root of a binary tree.

 From the right side of the tree, at each depth you can see
 exactly one node: the rightmost node at that depth.

 Write a function that returns a list of the values of the
 nodes visible when looking at the tree from the right side,
 ordered from top to bottom.

 You may use either breadth-first search (BFS) or
 depth-first search (DFS). Be prepared to explain the
 algorithm you would use, including its time and space
 complexity.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - root : the root of a binary tree, where TreeNode is:
       class TreeNode {
           int val;
           TreeNode left;
           TreeNode right;
       }

 Function signature (one possible form):
       rightSideView(root: TreeNode) -> List[int]

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of the node values visible from the right side,
 ordered from top to bottom.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  Consider this binary tree:
                  1
                 / \
                2   3
                 \   \
                  5   4
   Output:  [1, 3, 4]
   Why   :  At each depth, the rightmost visible node, read
            top to bottom.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 (No formal constraints in source — construct your own to validate.)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 "Rightmost at each depth" is not the same as "follow only
 right children" — make sure a deep left subtree can still
 contribute a node when the right side is shorter.
============================================================
"""
# Run:  ../run.sh day8-trees-linkedlists/05-right-side-view-binary-tree.py      (or: python3 05-right-side-view-binary-tree.py)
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
