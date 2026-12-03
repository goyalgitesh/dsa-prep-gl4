"""
============================================================
 4. Find best-matching binary pattern with wildcards
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Onsite)
 Day 14 — Interactive, Game, Math & Backtracking

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are building a rule engine that maps an input binary
 string to a configuration value.

 You are given a list of rules in priority order (earlier
 rules have higher priority). Each rule is:

   pattern: a string consisting of characters:
     - '0' matches the character 0
     - '1' matches the character 1
     - '*' matches any binary substring of any length,
       including the empty substring (i.e., like regex .*)
     - (optional, if present) '.' matches exactly one
       binary character (0 or 1)
   value: an associated identifier to return
     (integer/string)

 Given an input string s (containing only 0 and 1),
 implement a function:

   match(s) -> value | null

 that returns the value of the best rule that matches s.

 Best-rule selection
   1. Prefer the matching rule with the longest pattern
      string length (number of characters in the pattern,
      counting * as one character).
   2. If multiple matching rules have the same maximum
      length, choose the one that appears earliest in the
      original rules list.
   3. If no rule matches, return null.

 What to implement
 Design an API that supports:
   - Preprocess: ingest the list of (pattern, value) rules
     once.
   - Query: answer match(s).
 State any assumptions and target time complexity for
 preprocessing and per-query matching (e.g., handle many
 queries efficiently).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - A list of (pattern, value) rules in priority order.
 - Query strings s containing only '0' and '1'.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 For each query, the value of the best matching rule, or
 null if no rule matches.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Rules (in order):
   1. "10*1" -> A
   2. "0*"   -> B
   3. "*11"  -> C

 Example 1
   Input :  match("10001")
   Output:  A
   Why   :  Matches rule 1 ("10" + "00" + "1").

 Example 2
   Input :  match("01110")
   Output:  B
   Why   :  Matches rule 2.

 Example 3
   Input :  match("111")
   Output:  C
   Why   :  Matches rule 3 ("" + "11" after matching the
            first 1 via *).

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 (No formal numeric constraints in source — construct your
 own to validate.)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is a wildcard string-matching design problem with a
 tie-break/priority rule layered on top. Be precise about
 how '*' (any-length) and '.' (exactly one) differ, and
 separate the preprocessing step from per-query cost.
============================================================
"""
# Run:  ../run.sh day14-interactive-game-math-misc/04-best-matching-binary-pattern-wildcards.py      (or: python3 04-best-matching-binary-pattern-wildcards.py)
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
