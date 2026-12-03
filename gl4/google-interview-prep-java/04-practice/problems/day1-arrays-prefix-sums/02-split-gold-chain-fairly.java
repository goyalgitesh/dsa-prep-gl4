/*
============================================================
 2. Split a Gold Chain Fairly  (Part 1)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array weights representing the weights of
 consecutive links in a gold chain. Remove exactly one link, reconnect
 the remaining links without changing their relative order, and then cut
 the new chain once so that it becomes two non-empty contiguous parts.

 Return True if there exists some removed index r and cut index k in the
 new array such that the two parts have the same total weight.
 Otherwise, return False.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 weights : list of integers (may be negative)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A boolean.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [1, 2, 1]
   Output:  True
   Why   :  Remove index 1 to get [1, 1]. Cutting after k = 0 gives two
            parts with sums 1 and 1.

 Example 2
   Input :  [1, 3, 2, 2]
   Output:  False
   Why   : 
   

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(weights) <= 2000
 - -10^9 <= weights[i] <= 10^9
============================================================
*/

import java.util.*;

// Run:  ../run.sh day1-arrays-prefix-sums/02-split-gold-chain-fairly.java      (or: java 02-split-gold-chain-fairly.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
