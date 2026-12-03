"""
============================================================
 1. Implement an LRU Cache
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard  (O(1) design — a must-know)
 Day 6 — Design Data Structures

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Design and simulate a key-value cache with a fixed capacity using Least
 Recently Used (LRU) eviction. The cache stores integer keys and values
 and must support two operations:
   get(key)        : returns the value for the key if it exists, else -1.
   put(key, value) : inserts or updates a key.

 Whenever a key is accessed by get or inserted/updated by put, it becomes
 the most recently used key. If a new key is inserted when the cache is
 already full, evict the least recently used key first.

 Both operations should run in O(1) average time.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 Construct with a capacity, then process a list of operations. Each get
 returns a value (or -1); each put returns None.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  capacity = 2,
            [("put",1,1),("put",2,2),("get",1),("put",3,3),("get",2),
             ("put",4,4),("get",1),("get",3),("get",4)]
   Output:  [None, None, 1, None, -1, None, -1, 3, 4]
   Why   :  After inserting 1 and 2, get(1) makes key 1 most recent.
            Putting 3 evicts key 2. Putting 4 later evicts key 1. Final
            gets return -1, 3, and 4.

 Example 2
   Input :  capacity = 1,
            [("put",2,1),("get",2),("put",2,2),("get",2),("put",3,3),
             ("get",2),("get",3)]
   Output:  [None, 1, None, 2, None, -1, 3]
   Why   :  With capacity 1, updating key 2 changes its value to 2.
            Inserting key 3 then evicts key 2.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The O(1) requirement on BOTH operations dictates the structure. Decide
 what gives O(1) lookup and what gives O(1) recency reordering, and how
 they reference each other.
============================================================
"""
# Run:  ../run.sh day6-design-data-structures/01-implement-lru-cache.py      (or: python3 01-implement-lru-cache.py)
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
