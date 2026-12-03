"""
============================================================
 7. Minimum Window Substring
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard  (sliding window + frequency — must-know)
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given two strings s and t, return the shortest contiguous substring
 of s that contains every character of t with at least the same
 multiplicities. If multiple answers exist return any one of the
 shortest; if none exist return an empty string.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 Input  : s (string, 1 <= |s| <= 10^5), t (string, 1 <= |t| <= |s|)
 Output : the minimum window substring, or "" if impossible.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  s = "ADOBECODEBANC", t = "ABC"
   Output:  "BANC"
   Why   :  The window [9..12] "BANC" contains A, B, C and is the
            shortest such window.

 Example 2
   Input :  s = "a", t = "a"
   Output:  "a"

 Example 3
   Input :  s = "a", t = "aa"
   Output:  ""
   Why   :  s has only one 'a', but t needs two.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= |s|, |t| <= 10^5
 - s and t consist of uppercase and lowercase English letters
 - Time target: O(|s| + |t|)
 - Space target: O(|s| + |t|) (output string) or O(1) extra
   if characters are bounded (ASCII)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The classic two-pointer / sliding window approach needs a "formed"
 counter that tracks how many distinct characters in t have their
 required count met. Shrink the left pointer only when the window
 is valid. Watch: characters in s that are NOT in t should not
 affect your counters.
============================================================
"""
# Run:  ../run.sh day2-subarrays-hashing-topk/07-minimum-window-substring.py      (or: python3 07-minimum-window-substring.py)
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
