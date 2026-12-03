"""
============================================================
 7. Find fair split of a two-color necklace
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Onsite)
 Day 14 — Interactive, Game, Math & Backtracking

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a circular necklace represented by a string s over
 {'a','b'}, you may cut the necklace at most twice
 (yielding three contiguous pieces). Can you assign these
 three pieces to two people so that each person receives
 exactly the same number of 'a' beads and the same number
 of 'b' beads?

 If it is possible, return any valid pair of cut indices on
 the circle and the assignment of pieces to each person;
 otherwise return 'impossible'.

 Explicitly state feasibility conditions (e.g., necessary
 parity constraints) and design an algorithm that runs in
 O(n) time with O(1) or O(n) extra space. Analyze
 correctness and complexity.

 Follow-up: extend to three gem types (e.g., {'a','b','c'})
 where you may make at most three cuts (producing four
 pieces) and still split between two people so each
 receives equal counts of every type. Provide the
 generalized algorithm, state required conditions, and
 discuss how your approach scales with the number of gem
 types.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A circular necklace string s over {'a','b'}.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 If possible, any valid pair of cut indices on the circle
 plus the assignment of pieces to each person; otherwise
 'impossible'.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to
 validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - The necklace is circular.
 - At most two cuts (three contiguous pieces).
 - Target: O(n) time, O(1) or O(n) extra space.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The string is circular, not linear, so cuts wrap around;
 begin by identifying the feasibility (parity) conditions
 before searching for cut positions. The follow-up
 generalizes the bead types and the number of cuts.
============================================================
"""
# Run:  ../run.sh day14-interactive-game-math-misc/07-fair-split-two-color-necklace.py      (or: python3 07-fair-split-two-color-necklace.py)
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
