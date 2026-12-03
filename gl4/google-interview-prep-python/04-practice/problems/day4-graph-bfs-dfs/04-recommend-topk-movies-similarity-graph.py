"""
============================================================
 4. Recommend Top-K Movies from Similarity Graph
============================================================
 Source     : Google — Software Engineer (L4)  [Onsite]
 Difficulty : Medium  (BFS layering + multi-criteria ranking)
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are building a simple movie recommendation feature.

 Input:
   - A set of movies 0..(M-1).
   - An undirected similarity graph adj, where adj[i] lists movies
     similar to movie i.
   - An array rating[i] (or score[i]) for each movie.
   - A starting movie start that the user liked.
   - A set watched of movies the user has already watched.
   - An integer K.

 Output:
   Return a list of up to K recommended movie IDs that the user has NOT
   watched.

 Ranking rules:
   1. Prefer movies with smaller graph distance (fewer similarity hops)
      from start.
   2. If distances tie, prefer higher rating.
   3. If still tied, break ties by smaller movie ID.

 Notes / constraints:
   - The graph can be large; avoid revisiting nodes.
   - If fewer than K unwatched movies are reachable, return all reachable
     unwatched movies.

 Follow-up (production thinking):
   What issues might arise deploying this in production (caching,
   concurrency, hot keys, stale data), and how would you mitigate them?

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 (adj, rating, start, watched, K) -> list of up to K movie IDs.

 ---------------------------------------------------------
 EXAMPLE (construct your own to validate)
 ---------------------------------------------------------
 M=4, adj = {0:[1,2], 1:[0,3], 2:[0], 3:[1]}, rating=[_,5,3,4]
 start=0, watched={0}, K=2
   distance-1: 1 (rating 5), 2 (rating 3) -> pick 1 then 2
   result -> [1, 2]

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Whether you need a full Dijkstra or plain BFS depends on what "distance"
 means here — read rule 1 carefully before choosing your traversal.
============================================================
"""
# Run:  ../run.sh day4-graph-bfs-dfs/04-recommend-topk-movies-similarity-graph.py      (or: python3 04-recommend-topk-movies-similarity-graph.py)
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
