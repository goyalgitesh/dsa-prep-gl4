"""
============================================================
 2. Detect and Remove Matched Words in a Char Stream
============================================================
 Source     : Google — Software Engineer (L4)  [Onsite]
 Difficulty : Medium / Hard  (online stream + substring matching)
 Day 6 — Design Data Structures

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are processing a stream of characters (arriving one-by-one). You are
 also given a list of target words. Each time a new character arrives, it
 is appended to the end of the current stream buffer. After appending, if
 the buffer contains ANY target word as a contiguous substring, you must:
   1. Return/report a matched word. (If multiple words match you may
      return any one, but you must define and follow a consistent rule,
      such as "return the first match found" or "return the longest
      match".)
   2. Delete that occurrence of the matched word from the buffer (remove
      exactly those characters), then continue processing future
      characters.

 Clarifications to make explicit in your solution:
   - Can matches overlap? If multiple matches exist simultaneously, which
     one do you remove?
   - Do you remove only one word per incoming character, or repeatedly
     remove until no word remains?

 Input/Output (one reasonable interface):
   - Input : words: List[str], and a sequence of calls query(c: char).
   - Output per call: the matched word (or empty string / null if no
     match). The internal buffer should reflect deletions.

 ---------------------------------------------------------
 CONSTRAINTS  (typical interview-scale)
 ---------------------------------------------------------
 - Number of words: up to ~10^4
 - Total length of all words: up to ~10^5
 - Stream length can be large (online processing required).

 ---------------------------------------------------------
 EXAMPLE (construct your own to validate — define your rules first)
 ---------------------------------------------------------
 words = ["abc", "cd"]
 stream: a, b, c  -> after 'c', buffer "abc" matches "abc"; remove it.
   then: c, d     -> buffer "cd" matches "cd"; remove it.
 (Decide and document: after deletion, does a newly-formed match from the
  stitched-together remainder get removed too?)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The deletion-then-restitch behavior is the crux: removing a word can
 create a new match across the seam. State your overlap/repeat policy
 before coding, and pick a matching structure that supports the online
 setting.
============================================================
"""
# Run:  ../run.sh day6-design-data-structures/02-detect-remove-matched-words-stream.py      (or: python3 02-detect-remove-matched-words-stream.py)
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
