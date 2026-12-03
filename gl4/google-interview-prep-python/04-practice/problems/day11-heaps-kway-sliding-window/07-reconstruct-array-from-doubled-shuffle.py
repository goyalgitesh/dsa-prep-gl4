"""
============================================================
 7. Reconstruct original array from doubled shuffle
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array changed that was produced from some
 unknown integer array original using the following process:
   1. Start with original.
   2. Create a second array by doubling every element in original
      (i.e., 2 * original[i]).
   3. Concatenate the doubled elements to the end of original.
   4. Shuffle the resulting array arbitrarily to get changed.
 Example:
   - original = [1, 4]
   - After doubling and concatenation: [1, 4, 2, 8]
   - After shuffling: [2, 1, 4, 8] (this is changed)

 Task: Given changed, return the lexicographically smallest possible
 original that could have generated it. If no valid original exists,
 return an empty array.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 Integer array changed (length n).

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Integer array original (length n/2), or [] if impossible.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  changed = [2, 1, 4, 8]
   Output:  [1, 4]
   Why   :  original = [1, 4]; doubling and concatenating gives
            [1, 4, 2, 8], which shuffles to [2, 1, 4, 8].

 (Only the illustrative example above is given in source —
 construct your own to validate edge cases.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - n = changed.length can be up to 10^5
 - Elements can be negative, zero, or positive integers
 - If n is odd, it is impossible

 Notes:
 - If multiple valid original arrays exist, return the
   lexicographically smallest one.
 - You may return original in any order only if explicitly stated;
   otherwise, return it sorted ascending to make the output
   deterministic.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is a multiset/pairing problem; the call-outs to zeros and
 negative numbers are deliberate traps, since doubling behaves
 specially for 0 and pairing direction matters for negatives. Mind
 the odd-length impossibility and the "lexicographically smallest"
 requirement.
============================================================
"""
# Run:  ../run.sh day11-heaps-kway-sliding-window/07-reconstruct-array-from-doubled-shuffle.py      (or: python3 07-reconstruct-array-from-doubled-shuffle.py)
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
