"""
============================================================
 2. Part 2: Can Inventory Produce the Target Recipe?
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 13 — Topological Sort & Graph Variants

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given recipes, an inventory, and a production target.

 Each recipe has the form:
   product -> [(ingredient1, qty1), (ingredient2, qty2), ...]
 meaning that producing 1 unit of product consumes the listed
 ingredient quantities. Ingredients may themselves be products
 with recipes, creating nested dependencies.

 The inventory maps item names to available quantities.
 Inventory may contain both raw materials and already-made
 products.

 Task: determine whether it is possible to obtain
 target_quantity units of target_item.

 This problem uses the following explicit rule for cycles: if a
 dependency cycle is reachable from the target through the
 recipe graph, production is considered impossible and you must
 return False. This keeps the behavior deterministic.

 Return True if the target can be produced or already satisfied
 by inventory under that rule; otherwise return False.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - recipes: a map from product name to a list of
   (ingredient, quantity) pairs needed per unit of product.
 - inventory: a map from item name to available quantity.
 - target_item: the item to produce.
 - target_quantity: how many units of target_item are needed.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 True if target_quantity units of target_item can be obtained,
 otherwise False.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ({'cake': [('sugar', 2), ('flour', 3), ('egg', 1)],
              'sugar': [('cane', 5)]},
             {'cane': 100, 'flour': 10, 'egg': 3}, 'cake', 2)
   Output:  True
   Why   :  Two cakes need 4 sugar, 6 flour, and 2 eggs. The 4
            sugar require 20 cane. Inventory has enough cane,
            flour, and eggs.

 Example 2
   Input :  ({'cake': [('sugar', 2), ('flour', 3), ('egg', 1)],
              'sugar': [('cane', 5)]},
             {'cane': 15, 'flour': 10, 'egg': 3}, 'cake', 2)
   Output:  False
   Why   :  Two cakes still need 20 cane through sugar
            production, but only 15 are available.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= target_quantity <= 10^9
 - 0 <= inventory[item] <= 10^9
 - Each recipe quantity is a positive integer

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Existing inventory of an intermediate product can offset
 deeper production, quantities multiply down a nested chain
 (mind possible overflow), and a reachable cycle forces a
 deterministic False — watch each of these edges.
============================================================
"""
# Run:  ../run.sh day13-topo-graph-variants/02-can-inventory-produce-recipe.py      (or: python3 02-can-inventory-produce-recipe.py)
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
