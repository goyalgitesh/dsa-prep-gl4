"""
============================================================
 8. Implement iterator merging lists with filtering
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Implement an iterator (or generator) that iterates over two
 input sequences:
   - favorites: a list of item IDs (or objects with an id field)
   - photos: a list of item IDs (or objects with an id field)

 The iterator must:
   1. Yield items from favorites first, then items from photos.
   2. Filter out any item whose ID is in a given blockedIds set.
   3. Ensure no duplicates are yielded across the combined
      iteration (if an ID appears multiple times in either list,
      yield it at most once total).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 favorites, photos, blockedIds

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An iterator over IDs (or items) in the required order.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  favorites = [3, 1, 2, 3]
            photos    = [2, 4, 1, 5]
            blockedIds = {4}
   Output:  3, 1, 2, 5

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - An ID may appear in both lists; it should be yielded the first
   time it is encountered (after applying blocking), and skipped
   thereafter.
 - Either list may be empty.
 - All items may be blocked.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is iterator-design: the dedup and blocking state must be
 maintained lazily across the favorites-then-photos order. Watch
 the all-blocked and empty-list edge cases.
============================================================
"""
# Run:  ../run.sh day12-design-II/08-iterator-merging-lists-filtering.py      (or: python3 08-iterator-merging-lists-filtering.py)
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
