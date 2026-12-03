"""
============================================================
 6. Random Node / Random Leaf in a Growing Tree
============================================================
 Source     : Google — Onsite ("addNode + getRandomNode, all O(1)")
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW tool: reservoir sampling)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You start with a root TreeNode. Support:
   addNode(TreeNode* parent, int val) -> create a node, attach to parent.
   getRandomNode()                    -> return a uniformly random node.
 Follow-up:
   getRandomLeafNode()                -> uniformly random among leaves.

 Aim for O(1) (amortized) per operation.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Tree grows over time; total node count is not known in advance.
 - getRandomNode must be uniform over ALL nodes added so far.
 - The leaf follow-up must stay uniform as nodes stop being leaves when
   they gain a child.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Two angles depending on whether you may store all nodes:
   (a) If you can keep a flat list/array of node pointers, getRandomNode
       is just one index pick — O(1). Maintaining the leaf set is the
       interesting part: when a node gets its first child it leaves the
       leaf collection; use the swap-with-last + index-map trick so
       removal is O(1) and the pick stays uniform.
   (b) If you may NOT store them all and only have a stream of nodes, this
       is the textbook reservoir-sampling problem: keep the chosen node
       and replace it with probability 1/count as each new node arrives.
 Be ready to explain WHY reservoir sampling is uniform (induction on the
 nth element). The leaf variant samples only over the current leaf set.
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/06-random-tree-node-and-leaf.py      (or: python3 06-random-tree-node-and-leaf.py)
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
