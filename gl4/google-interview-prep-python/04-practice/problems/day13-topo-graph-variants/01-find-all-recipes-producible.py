"""
============================================================
 1. Part 1: Find All Recipes That Can Be Produced
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 13 — Topological Sort & Graph Variants

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of recipe names, the ingredient list for
 each recipe, and a list of supplies that are already available.
 An ingredient can be either a basic supply or another recipe.
 A recipe becomes available only when all of its required
 ingredient names are available. Once a recipe is produced, it
 can be used as an ingredient for other recipes.

 Return every recipe that can eventually be produced. To make
 the result deterministic, return them in the same order as they
 appear in recipes.

 Cycles may exist, so some recipes may never become available.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - recipes: a list of recipe names (distinct strings).
 - ingredients: ingredients[i] is the list of ingredient names
   required to produce recipes[i].
 - supplies: a list of names that are already available.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The list of recipes that can eventually be produced, in the
 same order they appear in recipes.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (['bread', 'sandwich', 'burger'],
             [['yeast', 'flour'], ['bread', 'meat'],
              ['sandwich', 'bread']],
             ['yeast', 'flour', 'meat'])
   Output:  ['bread', 'sandwich', 'burger']
   Why   :  bread can be made first, then sandwich using bread
            and meat, then burger using sandwich and bread.

 Example 2
   Input :  (['A', 'B'], [['B'], ['A']], [])
   Output:  []
   Why   :  A and B form a cycle, so neither can be produced.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(recipes) == len(ingredients) <= 10^5
 - Recipes are distinct strings.
 - 0 <= total number of ingredient references across all
   recipes <= 2 * 10^5
 - 0 <= len(supplies) <= 10^5
 - Ingredient names and recipe names are strings.
 - Cycles may exist in the dependency graph.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 An ingredient may be a raw supply or another recipe, and the
 dependency graph may contain cycles — think carefully about
 which recipes are forever stuck versus eventually unlockable,
 and about preserving the original recipe ordering in the output.
============================================================
"""
# Run:  ../run.sh day13-topo-graph-variants/01-find-all-recipes-producible.py      (or: python3 01-find-all-recipes-producible.py)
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
