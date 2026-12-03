"""
============================================================
 2. Part 3: Determine Whether a Singly Linked List Has Odd or Even Length
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy
 Day 8 — Trees & Linked Lists

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given the head of a singly linked list, determine whether
 the list length is odd or even.

 You must use O(1) extra space and should not explicitly
 compute the length with a counter.

 For testing in this problem, the linked list is represented
 as nested Python dictionaries of the form
 {'val': value, 'next': next_node}, or None for an empty
 list.

 Return 'odd' for odd length and 'even' for even length. By
 definition, the empty list has even length 0.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - head : the head node of a singly linked list (or empty)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 'odd' if the list length is odd, 'even' if it is even.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (None,)
   Output:  'even'
   Why   :  An empty list has length 0, which is even.

 Example 2
   Input :  ({'val': 7, 'next': None},)
   Output:  'odd'
   Why   :  A single-node list has odd length.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - The list may be empty.
 - The list may contain up to 10^5 nodes.
 - Use O(1) extra space.
 - Do not compute the full length with a counter.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The "no counter, O(1) space" restriction is the whole point
 — think about what you can observe about the list without
 ever recording how many nodes you have seen.
============================================================
"""
# Run:  ../run.sh day8-trees-linkedlists/02-linked-list-odd-or-even-length.py      (or: python3 02-linked-list-odd-or-even-length.py)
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
