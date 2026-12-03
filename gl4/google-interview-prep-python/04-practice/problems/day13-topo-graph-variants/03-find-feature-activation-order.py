"""
============================================================
 3. Find Feature Activation Order
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy   (Take-home Project)
 Day 13 — Topological Sort & Graph Variants

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are building a feature-flag system for a product.

 There are n features labeled 0 to n - 1. Each dependency pair
 [a, b] means feature a depends on feature b, so b must be
 active before a can be activated.

 You are also given:
 - a set active of features that are already enabled, and
 - a target feature t that a user wants to activate.

 A feature can be activated only after all of its direct and
 indirect prerequisites are active. If a prerequisite is not
 active yet, it must be activated first.

 Write a function that returns one valid order of newly
 activated features needed to enable t.

 Rules:
 1. Only include features that are not already active.
 2. The returned order must activate prerequisites before any
    dependent feature.
 3. If t is already active, return an empty list.
 4. If t cannot be activated because its dependency chain
    contains a cycle, return null.

 Implement this efficiently.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - n: number of features (labeled 0 .. n - 1).
 - dependencies: list of pairs [a, b] meaning a depends on b.
 - active: set of features already enabled.
 - t: the target feature to activate.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 One valid activation order (list) of the newly activated
 features needed to enable t; an empty list if t is already
 active; null if a cycle in t's dependency chain prevents it.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  dependencies = [[3,1],[3,2],[2,0]]
            active = {1}
            t = 3
   Output:  [0,2,3]
   Why   :  A valid answer is [0,2,3]; prerequisites are
            activated before any dependent feature, and feature
            1 is skipped since it is already active.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)
 - There are n features labeled 0 to n - 1.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Only the part of the graph reachable from t matters; already
 active features prune their entire subtree, and a cycle within
 the relevant chain is the case that flips the answer to null —
 distinguish "already active" from "must activate".
============================================================
"""
# Run:  ../run.sh day13-topo-graph-variants/03-find-feature-activation-order.py      (or: python3 03-find-feature-activation-order.py)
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
