/*
============================================================
 5. Find Maximum Envelope Nesting
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard  (sort + LIS)
 Day 5 — Shortest Path & Union-Find  (grouped here as an "ordering /
          longest-chain" problem; classic LIS pattern)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of envelopes, where each envelope is represented by
 [width, height]. One envelope can be placed inside another only if both
 its width and height are strictly smaller than the other envelope's.
 Envelopes cannot be rotated.

 Return the maximum number of envelopes that can be nested.

 For example, given [[5,4],[6,4],[6,7],[2,3]], the answer is 3 because one
 valid chain is [2,3] -> [5,4] -> [6,7].

 The input can be large, so an efficient solution is required.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 envelopes : list of [width, height]

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the maximum nesting count.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[5, 4], [6, 4], [6, 7], [2, 3]]
   Output:  3
   Why   :  A valid nesting [2,3] -> [5,4] -> [6,7].

 Example 2
   Input :  []
   Output:  0
   Why   :  No envelopes, no nesting.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(envelopes) <= 100000
 - 1 <= width, height <= 1000000000
 - Envelopes cannot be rotated
 - A fits in B only if A.width < B.width and A.height < B.height

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Two dimensions with a strict-less constraint. Think about how to sort so
 that the problem collapses to a one-dimensional longest-increasing
 structure — and be careful about ties in the first dimension (strictness
 matters).
============================================================
*/

import java.util.*;

// Run:  ../run.sh day5-graph-shortestpath-unionfind/05-find-max-envelope-nesting.java      (or: java 05-find-max-envelope-nesting.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
