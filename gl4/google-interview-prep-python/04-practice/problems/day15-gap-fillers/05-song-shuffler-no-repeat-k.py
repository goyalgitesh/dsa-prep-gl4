"""
============================================================
 5. Song Shuffler — No Repeat in Last K Plays
============================================================
 Source     : Google — Onsite (asked 2+ times, "music playlist shuffler")
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW shape: cooldown streaming design)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Design a shuffler over a fixed playlist. It does NOT pre-shuffle. Each
 call to playNext() returns one random song such that:
   - A song played within the last K calls is NOT eligible.
   - Among all currently-eligible songs, each has EQUAL probability of
     being chosen next.

 class Shuffler {
   Shuffler(vector<T> songs, int k);
   T playNext();
 };

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
 songs = [A,B,C,D], k = 2
   playNext -> C        (any of A,B,C,D)
   playNext -> A        (not C; A,B,D eligible)
   playNext -> B        (not C,A; B,D eligible)
   playNext -> D or C   (C is now 2 plays old -> eligible again)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - K < number of songs.
 - Target follow-up: O(1) time per playNext, O(K) extra space.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Keep the eligible songs in a structure that supports "pick uniformly at
 random in O(1)" and "remove an arbitrary element in O(1)" — think
 array + swap-with-last + index map. A song leaving cooldown must be
 re-added at exactly the right time; a fixed-size queue of the last K
 picks tells you which song becomes eligible again on this call. The
 trap is keeping selection uniform while elements enter and leave.
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/05-song-shuffler-no-repeat-k.py      (or: python3 05-song-shuffler-no-repeat-k.py)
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
