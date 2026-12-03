"""
============================================================
 5. Find Top / Bottom-K Words in List or Stream
============================================================
 Source     : Google — Software Engineer (L4)  [Technical Screen]
 Difficulty : Medium / Design
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given words (strings) either as a finite list or as an unbounded
 stream.

 1) LIST VERSION:
    Given an array words and an integer k, return:
      - the k most frequent distinct words, and
      - the k least frequent distinct words.
    Specify how you break ties (e.g. lexicographically, or any order).

 2) STREAM VERSION (online):
    Design a data structure that supports:
      - ingest(word)  : process the next word in the stream
      - topK(k)       : return the k most frequent distinct words so far
      - bottomK(k)    : return the k least frequent distinct words so far
    Discuss time/space complexity and how to implement efficiently.

 3) VARIANT (discuss/design):
    Extend the stream design to support returning the first k and/or
    last k words that are currently non-repeating (frequency exactly 1)
    according to stream arrival order.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 List version : (words, k) -> (topK list, bottomK list)
 Stream version: ingest(word); topK(k); bottomK(k)

 ---------------------------------------------------------
 EXAMPLE (construct your own to validate)
 ---------------------------------------------------------
 words = ["a","b","a","c","b","a"], k = 1
   frequencies: a=3, b=2, c=1
   topK(1)    -> ["a"]
   bottomK(1) -> ["c"]

 ---------------------------------------------------------
 EXPECTATIONS
 ---------------------------------------------------------
 - Clearly state tie-breaking.
 - Discuss complexity for each operation in both versions.
============================================================
"""
# Run:  ../run.sh day2-subarrays-hashing-topk/05-top-bottom-k-words.py      (or: python3 05-top-bottom-k-words.py)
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
