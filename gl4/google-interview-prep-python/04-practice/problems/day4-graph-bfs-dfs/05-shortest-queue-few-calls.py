"""
============================================================
 5. Find Shortest Queue with Few Calls
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (API-constrained reasoning)
 Day 4 — Graphs, Grids & Traversal  (placed here as a "restricted-access"
          traversal/iteration design problem)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of queues of integers. Each inner list represents
 one queue from front to back.

 Conceptually, the only allowed operations on a queue are:
   isEmpty() -> tells whether the queue has no elements
   poll()    -> removes and returns the front element

 You do NOT have access to size(), indexing, or iteration over a queue.
 You may consume queues destructively while processing them.

 Return a tuple (min_length, queue_sum) where:
   - min_length is the minimum length among all queues.
   - queue_sum is the sum of elements in any queue whose length equals
     min_length.

 If multiple queues are tied for shortest, returning the sum for any one
 of them is acceptable. For this reference solution, ties are broken by
 returning the first shortest queue encountered in input order.

 If the outer list of queues is empty, return (0, 0).

 Goal: design an algorithm that minimizes total queue API calls. In
 particular, avoid fully consuming long queues once you already know they
 cannot be shorter than the current best answer.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 queues : list of queues (only isEmpty()/poll() allowed per queue)
 returns (min_length, queue_sum)

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[1, 2, 3], [4, 5], [6, 7, 8, 9]]
   Output:  (2, 9)
   Why   :  Shortest queue is [4, 5]; min length 2, sum 4 + 5 = 9.

 Example 2
   Input :  [[], [1, 2, 3], [4]]
   Output:  (0, 0)
   Why   :  An empty queue exists, so min length 0 and that queue's sum 0.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= number of queues <= 10^5
 - 0 <= total number of integers across all queues <= 2 * 10^5
 - -10^9 <= each queue element <= 10^9

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The scoring criterion here is total API calls, not wall-clock Big-O.
 Think about processing the queues "in parallel" rather than one fully at
 a time, and what lets you stop early.
============================================================
"""
# Run:  ../run.sh day4-graph-bfs-dfs/05-shortest-queue-few-calls.py      (or: python3 05-shortest-queue-few-calls.py)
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
