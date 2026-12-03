/*
============================================================
 2. Shortest Distance from Source to Target in a Weighted Graph  (Part 2)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 5 — Shortest Path & Union-Find

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a weighted graph with non-negative edge weights. Nodes are
 labeled from 0 to n - 1. Return the shortest distance from source to
 target. If target is unreachable, return -1. If directed is True, each
 edge (u, v, w) is directed from u to v. If directed is False, each edge
 is undirected.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 n, edges (list of (u, v, w)), source, target, directed

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer distance, or -1 if unreachable.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (5, [(0,1,2),(1,2,3),(0,2,10),(2,4,1)], 0, 4, True)
   Output:  6
   Why   :  Shortest path 0 -> 1 -> 2 -> 4 with weight 2 + 3 + 1 = 6.

 Example 2
   Input :  (4, [(0,1,5),(1,2,1)], 0, 3, True)
   Output:  -1
   Why   :  Node 3 is unreachable from node 0.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - 0 <= len(edges) <= 2 * 10^5
 - 0 <= u, v < n for every edge
 - 0 <= w <= 10^9 for every edge
 - 0 <= source, target < n
============================================================
*/

import java.util.*;

// Run:  ../run.sh day5-graph-shortestpath-unionfind/02-shortest-distance-source-target.java      (or: java 02-shortest-distance-source-target.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
