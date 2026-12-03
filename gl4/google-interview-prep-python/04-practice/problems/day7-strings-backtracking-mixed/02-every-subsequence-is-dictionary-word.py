"""
============================================================
 2. Check Whether Every Subsequence of Length >= 3 Is a Dictionary Word  (Part 1)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (subset/subsequence enumeration)
 Day 7 — Strings, Backtracking & Mixed

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a lowercase string s and a dictionary of valid words, return True
 if every distinct subsequence of s whose length is at least 3 appears in
 the dictionary. A subsequence keeps the original character order but
 does not need to be contiguous.

 If s has length less than 3, return True. If the same subsequence string
 can be formed from multiple index choices, it only needs to be checked
 once.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 s          : lowercase string
 dictionary : list of valid words

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A boolean.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  s = "cat", dictionary = ["cat"]
   Output:  True
   Why   :  The only subsequence of length >= 3 is "cat", in the dict.

 Example 2
   Input :  s = "cats", dictionary = ["cat","cas","cts","ats","cats"]
   Output:  True
   Why   :  All distinct subsequences of length >= 3 are "cat","cas",
            "cts","ats","cats"; all present.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(s) <= 18
 - 0 <= len(dictionary) <= 3000
 - 1 <= len(word) <= 18 for each word
 - s and all dictionary words contain only lowercase English letters

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 len(s) <= 18 is the signal for the enumeration budget. Watch the word
 "distinct" — identical subsequence strings from different index sets
 count once.
============================================================
"""
# Run:  ../run.sh day7-strings-backtracking-mixed/02-every-subsequence-is-dictionary-word.py      (or: python3 02-every-subsequence-is-dictionary-word.py)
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
