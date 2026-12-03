/*
============================================================
 3. Optimize 0/1 to bounded knapsack DP
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Onsite)
 Day 9 — Dynamic Programming

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Solve the 0/1 knapsack problem: given arrays weight[i], value[i]
 for i = 0..n-1 and capacity W, return the maximum value and
 reconstruct one optimal set of item indices. Provide both
 O(nW) time / O(nW) space and O(nW) time / O(W) space solutions.

 Next, extend your solution to the bounded knapsack variant where
 each item i has a limited count count[i]. Implement an O(nW)
 approach using binary decomposition of counts (or another
 efficient method), and explain the complexity and memory
 trade-offs.

 Dry-run both variants on:
   weight = [2, 3, 4], value = [4, 5, 10], W = 7   (0/1 case),
 then count = [3, 1, 2]                            (bounded case).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 weight : array of item weights, length n.
 value  : array of item values, length n.
 W      : the knapsack capacity.
 count  : (bounded variant) maximum number of copies of each item.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The maximum achievable value, plus one optimal set of chosen item
 indices (for the bounded variant, the selected items with counts).

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 Dry-run targets given by the source:
   0/1 case     : weight = [2, 3, 4], value = [4, 5, 10], W = 7
   bounded case : same arrays with count = [3, 1, 2]

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 (No formal constraints in source — construct your own to
  validate.)
 - Provide O(nW) time / O(nW) space and O(nW) time / O(W) space
   solutions for the 0/1 case.
 - For the bounded variant, achieve an O(nW) approach (e.g. binary
   decomposition of counts).

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 This is as much about state formulation and reconstructing the
 chosen items as about the value itself; think about how the
 iteration order over capacity differs between the two variants and
 what extra bookkeeping the rolling 1-D table needs to recover the
 actual selection.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day9-dynamic-programming/03-optimize-01-to-bounded-knapsack.java      (or: java 03-optimize-01-to-bounded-knapsack.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
