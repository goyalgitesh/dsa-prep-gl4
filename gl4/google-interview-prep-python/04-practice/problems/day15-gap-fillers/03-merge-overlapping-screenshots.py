"""
============================================================
 3. Merge Two Overlapping Screenshots
============================================================
 Source     : Google — Onsite (full discussion in experience set)
 Difficulty : Medium/Hard
 Day 15 — Gap Fillers (NEW tool: Z-algorithm / prefix-function matching)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You screenshot a blog twice because it doesn't fit on one screen. The two
 screenshots may share overlapping content (the bottom of screenshot 1 is
 the same as the top of screenshot 2). Remove the overlap and return the
 merged document.

 Each screenshot is a vector<string> (rows). Both have the same dimensions:
   screenshot1.size() == screenshot2.size()
   every row has equal width.

 vector<string> mergeScreenshots(vector<string>& s1, vector<string>& s2);

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 s1 = [AAA, BBB, CCC]   s2 = [BBB, CCC, DDD]
   -> [AAA, BBB, CCC, DDD]      (suffix BBB,CCC of s1 == prefix of s2)

 s1 = [AAA, BBB]        s2 = [CCC, DDD]
   -> [AAA, BBB, CCC, DDD]      (no overlap)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - n = number of rows, m = row width.
 - A naive "try every overlap length and compare" is O(n^2 * m).
 - Target: O(n * m).

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 This reduces to: find the longest SUFFIX of s1 that is also a PREFIX of
 s2 (compared row by row). That is exactly the "border" question that
 string-matching automata answer in linear time. Flatten rows into tokens,
 then run the prefix-function (KMP failure) or Z-algorithm on
 (s2 + separator + s1) and read off the largest border that is a whole
 number of rows. Mind the row-width multiple when converting char index
 back to a row count.
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/03-merge-overlapping-screenshots.py      (or: python3 03-merge-overlapping-screenshots.py)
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
