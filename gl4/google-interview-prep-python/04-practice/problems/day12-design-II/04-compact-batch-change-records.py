"""
============================================================
 4. Part 2: Compact a Batch into Memory-Efficient Change Records
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given the document state before a batch and the raw
 setProperty edits that happened inside that batch. Multiple
 edits may target the same key.

 Build a compact history so that each key appears at most once,
 while still storing enough information for correct undo and
 redo. For each touched key, store a record
   (key, final_value, old_value_or_None, had_old_value).
 The records must be returned in the order each key first appears
 in the batch.

 Then use only these compact records to compute the document
 after applying the batch, after undoing the batch, and after
 redoing the batch. There is no delete operation in this problem.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A tuple (initial_document, edits) where:
   - initial_document is a map<string, string>
   - edits is a list of (key, value) set operations

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An object with keys:
   - 'changes'     : the list of compact records, in first-appearance order
   - 'after_apply' : document after applying the batch
   - 'after_undo'  : document after undoing the batch
   - 'after_redo'  : document after redoing the batch

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ({'a': '1', 'b': '2'}, [('a', '3'), ('a', '4'), ('c', '5')])
   Output:  {'changes': [('a', '4', '1', True), ('c', '5', None, False)],
             'after_apply': {'a': '4', 'b': '2', 'c': '5'},
             'after_undo': {'a': '1', 'b': '2'},
             'after_redo': {'a': '4', 'b': '2', 'c': '5'}}
   Why   :  Repeated edits to 'a' collapse into one record that
            keeps the original old value and the final new value.

 Example 2
   Input :  ({}, [('x', '1'), ('x', '2'), ('x', '3')])
   Output:  {'changes': [('x', '3', None, False)],
             'after_apply': {'x': '3'},
             'after_undo': {},
             'after_redo': {'x': '3'}}
   Why   :  Edge case: a new key is written multiple times in an
            otherwise empty document.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(initial_document) <= 200000
 - 0 <= len(edits) <= 200000
 - Keys and values are strings of length 1 to 50
 - Each edit is a set operation only
 - The output order of 'changes' must follow the first time each
   key appears in edits

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The distinction between a key that had a prior value and one
 that is newly introduced (had_old_value flag) is what makes
 undo correct; preserve first-appearance ordering of records.
============================================================
"""
# Run:  ../run.sh day12-design-II/04-compact-batch-change-records.py      (or: python3 04-compact-batch-change-records.py)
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
