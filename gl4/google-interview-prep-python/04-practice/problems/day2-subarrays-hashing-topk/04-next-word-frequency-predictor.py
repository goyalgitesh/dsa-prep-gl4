"""
============================================================
 4. Build a Next-Word Frequency Predictor
============================================================
 Source     : Google — Software Engineer (L4)  [Onsite]
 Difficulty : Easy / Design
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a sequence of tokens (words) representing a corpus, e.g.:
   tokens = [w0, w1, w2, ..., wK-1]

 You need to build a next-word predictor that supports queries of the form:
   predict(word) -> next_word

 where next_word is the word that most frequently follows word in the
 corpus. More precisely:
   - For every adjacent pair (tokens[i], tokens[i+1]), count it as one
     occurrence of "tokens[i+1] follows tokens[i]".
   - For a query word = x, return the y that maximizes count(x, y).
   - If x never appears or never has a following word (e.g. it only
     appears as the last token), return a sentinel such as null / "".
   - If there is a tie for max frequency, you may return any tied word,
     or specify a deterministic tie-break (e.g. lexicographically smallest).

 TASK — design the data structures and implement:
   1. A one-time build(tokens) preprocessing step.
   2. A predict(word) query.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 build : takes a list of word tokens.
 predict(word) : returns the most-frequent following word (or sentinel).

 ---------------------------------------------------------
 EXPECTATIONS
 ---------------------------------------------------------
 - The corpus is processed once (batch/offline build), then many queries
   may follow.
 - Aim for efficient preprocessing and fast queries.
 - State and justify your chosen tie-breaking rule.

 ---------------------------------------------------------
 EXAMPLE (construct your own to validate)
 ---------------------------------------------------------
 tokens = ["the", "cat", "sat", "the", "cat", "ran"]
   predict("the") -> "cat"  (follows "the" twice)
   predict("cat") -> "sat" or "ran" (tie; apply your rule)
   predict("ran") -> sentinel (no following word)
============================================================
"""
# Run:  ../run.sh day2-subarrays-hashing-topk/04-next-word-frequency-predictor.py      (or: python3 04-next-word-frequency-predictor.py)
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
