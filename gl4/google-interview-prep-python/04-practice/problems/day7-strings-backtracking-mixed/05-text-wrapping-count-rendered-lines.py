"""
============================================================
 8. Part 1: Text wrapping - count rendered lines in a fixed-width document
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 7 — Strings, Backtracking & Mixed

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given a string text and an integer maxWidth, return how many
 lines are needed to render the text in a monospace document.
 Newline characters force a new rendered line. Words are
 wrapped greedily, multiple spaces act as one separator, and
 leading/trailing spaces on each line are ignored. If a word
 is longer than maxWidth, split it into consecutive chunks of
 length maxWidth, with the last chunk possibly shorter. An
 entirely empty string renders as 0 lines; otherwise, each
 segment between newline characters occupies at least one
 line, even if it becomes blank after trimming spaces.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - text     : a string
 - maxWidth : an integer

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - An integer: the number of rendered lines.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ('Hello world', 6)
   Output:  2
   Why   :  'Hello' fits on the first line and 'world' goes
            on the second.

 Example 2
   Input :  ('a bb ccc', 6)
   Output:  2
   Why   :  Multiple spaces collapse to one separator, so the
            lines are 'a bb' and 'ccc'.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= maxWidth <= 10^4
 - 0 <= len(text) <= 10^5
 - text contains printable characters, spaces, and newline
   characters

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The subtle rules are the trap here: empty string vs. a
 segment that trims to blank (still one line), how a word
 longer than maxWidth is chunked, and how greedy wrapping
 interacts with the running line width. Enumerate the special
 cases before counting.
============================================================
"""
# Run:  ../run.sh day7-strings-backtracking-mixed/05-text-wrapping-count-rendered-lines.py      (or: python3 05-text-wrapping-count-rendered-lines.py)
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
