"""
============================================================
 10. Autocomplete Service Using Trie with Top-K
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard  (Trie + heap design — very high frequency)
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Design and implement an autocomplete service using a prefix tree
 (Trie). Support these operations:

   insert(word, weight)  — insert word with given weight.
   update(word, newWeight) — update an existing word's weight.
   delete(word)          — remove word from the structure.
   topK(prefix, k)      — return the k highest-weight words that
                           share the given prefix, breaking ties
                           lexicographically.

 All words consist of lowercase English letters only.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 A sequence of operations. topK returns a list of strings.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Operations:
     insert("cat", 5)
     insert("car", 3)
     insert("cart", 8)
     insert("dog", 2)
     topK("ca", 2)       -> ["cart", "cat"]
     update("car", 9)
     topK("ca", 2)       -> ["car", "cart"]
     delete("cart")
     topK("ca", 2)       -> ["car", "cat"]

   Why:  Initially "cart"(8) > "cat"(5) > "car"(3) under prefix "ca".
         After update, "car"(9) > "cart"(8). After deleting "cart",
         only "car"(9) and "cat"(5) remain.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Words: lowercase a-z only, length 1..200
 - Weight: 1 <= weight <= 10^9
 - Up to 5*10^4 total operations
 - topK: 1 <= k <= total words with that prefix
 - Time targets:
     insert/update/delete: O(L) where L = word length
     topK: O(L + N log k) where N = words under prefix
   (discuss node-level optimizations for better topK)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The key design decision is what to store at each Trie node to
 make topK efficient. Options: (a) traverse the entire subtree
 on each query, (b) maintain a sorted list or heap of top-k
 candidates at each prefix node (trades insert cost for query
 speed). Discuss both trade-offs. For interviews, option (a)
 with a heap during DFS is usually sufficient.
============================================================
"""
# Run:  ../run.sh day12-design-II/10-autocomplete-trie-topk.py      (or: python3 10-autocomplete-trie-topk.py)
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
