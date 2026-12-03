/*
============================================================
 4. Part 2: Signal Propagation Time in a Directed Weighted Graph
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 13 — Topological Sort & Graph Variants

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a directed graph with positive edge weights. A
 signal starts from node k at time 0 and travels along outgoing
 edges. The time to traverse an edge is its weight.

 Compute the earliest time by which all nodes have received the
 signal. This is the maximum among the shortest-path times from
 k to every node. If at least one node is unreachable, return
 -1.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - n: number of nodes.
 - edges: list of (u, v, w) directed edges with weight w.
 - k: the source node from which the signal starts.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The earliest time by which all nodes have received the signal,
 or -1 if at least one node is unreachable.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  (4, [(2, 1, 1), (2, 3, 1), (3, 4, 1)], 2)
   Output:  2
   Why   :  From node 2, the shortest times are 1 to node 1, 1
            to node 3, and 2 to node 4, so the last node
            receives the signal at time 2.

 Example 2
   Input :  (2, [(1, 2, 1)], 2)
   Output:  -1
   Why   :  Starting from node 2, node 1 is unreachable.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - 0 <= len(edges) <= 2 * 10^5
 - 1 <= u, v <= n for every edge (u, v, w)
 - 1 <= w <= 10^9
 - All edge weights are positive integers.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Edges are directed and nodes appear to be 1-indexed; with large
 weights the accumulated path cost can exceed 32-bit range, and
 any single unreachable node makes the whole answer -1.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day13-topo-graph-variants/04-signal-propagation-time.java      (or: java 04-signal-propagation-time.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
