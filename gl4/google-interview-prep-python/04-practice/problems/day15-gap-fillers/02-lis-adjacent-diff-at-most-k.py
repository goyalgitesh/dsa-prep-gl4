"""
============================================================
 2. Longest Increasing Subsequence with Adjacent Diff <= K
============================================================
 Source     : Google — Onsite follow-up (LC 2407, asked 3+ times)
 Difficulty : Hard
 Day 15 — Gap Fillers (NEW tool: segment tree / range-max DP)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums and an integer k, find the length of the
 longest STRICTLY increasing subsequence such that the difference between
 every pair of adjacent chosen elements is at most k.

 (Subsequence = keep order, delete some elements.)

 This usually appears as the 2nd follow-up to "longest consecutive /
 increasing subsequence":
   FU1: longest increasing run following input order (contiguous).
   FU2: longest increasing subsequence with adjacent diff <= k. <-- this file

 ---------------------------------------------------------
 INPUT  : nums (array of ints), k (int)
 OUTPUT : int — length of the best subsequence.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 nums = [4,2,1,4,3,4,5,8,15], k = 3   -> 5   ([1,3,4,5,8])
 nums = [7,4,5,1,8,12,4,7],   k = 5   -> 4   ([4,5,8,12])
 nums = [1,5],                k = 1   -> 1

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= nums.length <= 10^5
 - 1 <= nums[i], k <= 10^5
 - O(n log n) or O(n + maxVal) expected; O(n^2) DP will TLE.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Plain LIS DP is dp[i] = 1 + max(dp[j]) over valid earlier j. Here the
 "valid earlier j" are those whose VALUE lies in [nums[i]-k, nums[i]-1].
 That is a range-max query over a structure keyed by VALUE, with point
 updates as you sweep left to right. Which structure answers "max in a
 value range" in O(log V) and updates in O(log V)? Watch for the strict
 increase (exclude nums[i] itself) and the lower bound clamp at 0/1.
============================================================
"""
# Run:  ../run.sh day15-gap-fillers/02-lis-adjacent-diff-at-most-k.py      (or: python3 02-lis-adjacent-diff-at-most-k.py)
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
