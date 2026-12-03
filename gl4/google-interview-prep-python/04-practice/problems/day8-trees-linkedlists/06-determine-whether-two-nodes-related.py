"""
============================================================
 6. Determine whether two nodes are related
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 8 — Trees & Linked Lists

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given genealogy information for a set of chickens.
 The data consists of parent -> child relationships (e.g.,
 (parentId, childId) pairs). Not every chicken necessarily
 appears in every role, and the data may describe multiple
 independent family groups.

 Write a function that, given two chicken IDs a and b,
 determines whether they have a blood relationship.

 For this interview question, treat two chickens as
 "blood-related" if they belong to the same family lineage,
 meaning:
   - one is an ancestor/descendant of the other, or
   - they share at least one common ancestor (i.e., they are
     in the same connected family component).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - A list of parent-child pairs relations, where each pair
   (p, c) indicates p is a parent of c.
 - Two chicken IDs a and b.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Return true if a and b are blood-related under the
 definition above, otherwise false.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  relations = (1,2), (1,3), (3,4), (10,11);  query (2,4)
   Output:  true
   Why   :  They share ancestor 1.

 Example 2
   Input :  relations = (1,2), (1,3), (3,4), (10,11);  query (2,11)
   Output:  false
   Why   :  Different family groups.

 Example 3
   Input :  relations = (1,2), (1,3), (3,4), (10,11);  query (3,4)
   Output:  true
   Why   :  Ancestor/descendant relationship.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 (No formal constraints in source — construct your own to validate.)

 Notes / edge cases to consider (from source):
 - Either a or b may not appear in relations.
 - There may be multiple roots (a forest).
 - A chicken may have 0, 1, or 2 parents depending on the
   dataset.
 - Clarify/handle whether the input could contain cycles
   (invalid genealogy); your solution should not infinite-
   loop if it does.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 "Blood-related" reduces to shared lineage rather than a
 directed ancestry test — think carefully about how two
 parents per child, forests, and possible cycles each affect
 what "same family" means.
============================================================
"""
# Run:  ../run.sh day8-trees-linkedlists/06-determine-whether-two-nodes-related.py      (or: python3 06-determine-whether-two-nodes-related.py)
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
