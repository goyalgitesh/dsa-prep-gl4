"""
============================================================
 3. Determine winner in stack-merging game
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Technical Screen)
 Day 14 — Interactive, Game, Math & Backtracking

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Game: Babylon stack merging (two-player, perfect play)

 You are given a two-player turn-based game. There are n
 stacks of tiles. Each stack has:
   - a height (positive integer)
   - a top color (one of Y, W, G, B)

 Initial state
   - There are n stacks, each of height = 1.
   - The i-th stack's top color is colors[i].

 Legal move
 On your turn, you must pick two different stacks A and B
 and merge the entire stack A onto the top of stack B, but
 only if at least one condition holds:
   1. height(A) == height(B), or
   2. topColor(A) == topColor(B)

 After merging:
   - height(B) = height(A) + height(B)
   - topColor(B) = topColor(A)  (because A is placed on top)
   - stack A is removed (total number of stacks decreases
     by 1)

 Winning condition
   - If it is your turn and there is no legal merge, you
     lose.
   - Equivalently, the player who makes the last legal move
     wins.

 Task
 Given the initial colors array, determine whether the
 first player has a winning strategy assuming optimal play
 from both players. Return true if the first player can
 force a win; otherwise return false.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 colors: an array where colors[i] is the top color of the
 i-th initial (height-1) stack.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 true if the first player can force a win under optimal
 play; otherwise false.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1 (illustrative)
   Input :  colors = ["Y","Y"]
   Output:  true
   Why   :  There is one legal move (same top color). First
            player moves and wins.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 12
 - colors[i] is in { 'Y','W','G','B' }

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is a combinatorial game with optimal play; the small
 n bound is a strong hint about the feasible state-space
 budget. Think carefully about how to encode a game state
 (heights and top colors) compactly.
============================================================
"""
# Run:  ../run.sh day14-interactive-game-math-misc/03-determine-winner-stack-merging-game.py      (or: python3 03-determine-winner-stack-merging-game.py)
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
