"""
============================================================
 4. Determine Which Requested Features Can Be Enabled  (Part 2)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (DFS dependency resolution + cycle handling)
 Day 7 — Strings, Backtracking & Mixed

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given feature definitions and a user's runtime information. Each
 feature definition contains:
   countries    : the list of allowed countries
   min_version  : the minimum OS version required
   dependencies : other features that must be enabled first

 A requested feature can be enabled if:
   - The user's country is in that feature's allowed countries.
   - The user's OS version is at least the feature's min_version.
   - Every dependency is already in pre_enabled, or can itself be enabled
     by the same rules.
   - Dependency resolution does not encounter a cycle.
   - If a dependency name does not exist in the feature definitions, treat
     that dependency as invalid.

 Return the requested features that can be enabled, in the same order
 they appear in requested. Auto-enabled dependencies should not be
 included in the result unless they were explicitly requested.

 Important: Features listed in pre_enabled are treated as already active
 and satisfy dependency checks immediately.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 features         : map name -> { countries, min_version, dependencies }
 user_country     : string
 user_os_version  : integer
 pre_enabled      : list of feature names
 requested        : list of feature names (unique)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of enabled requested features, preserving requested order.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  features = {
              'core' : {countries:['US','CA'], min_version:1, deps:[]},
              'chat' : {countries:['US'],      min_version:2, deps:['core']},
              'video': {countries:['US'],      min_version:3, deps:['chat']}},
            user_country='US', user_os_version=3, pre_enabled=[],
            requested=['chat','video']
   Output:  ['chat', 'video']
   Why   :  'core' can be enabled automatically, so both are valid.

 Example 2
   Input :  features = {
              'core': {countries:['US','CA'], min_version:1, deps:[]},
              'chat': {countries:['US'],      min_version:2, deps:['core']},
              'pay' : {countries:['GB'],      min_version:4, deps:[]}},
            user_country='US', user_os_version=3, pre_enabled=[],
            requested=['chat','pay']
   Output:  ['chat']
   Why   :  'chat' is valid. 'pay' is invalid: wrong country and below
            min version.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= number of features <= 10^4
 - 0 <= total dependency edges <= 5 * 10^4
 - 0 <= user_os_version <= 10^9
 - Feature names are unique strings
 - requested contains unique feature names
 - pre_enabled contains unique feature names

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Cycle detection + memoizing each feature's enable-ability is the core.
 Decide what a node's state can be (unvisited / in-progress / resolved)
 so a cycle returns "invalid" rather than looping forever.
============================================================
"""
# Run:  ../run.sh day7-strings-backtracking-mixed/04-determine-features-can-be-enabled.py      (or: python3 04-determine-features-can-be-enabled.py)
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
