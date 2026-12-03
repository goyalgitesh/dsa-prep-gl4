/*
============================================================
 4. Maximum-Sum Subarray with Equal Endpoints  (Part 3)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array a, find indices (i, j) such that
   0 <= i <= j < n, a[i] == a[j],
 and the subarray sum a[i] + a[i+1] + ... + a[j] is as large as possible.

 Return one optimal pair. If multiple pairs achieve the same maximum sum,
 return the one with the smallest i; if there is still a tie, return the
 one with the smallest j. If the array is empty, return None.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 a : list of integers

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An (i, j) pair, or None if a is empty.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [2, -1, 2]
   Output:  (0, 2)
   Why   :  Endpoints match and the subarray sum is 3, better than any
            single-element choice.

 Example 2
   Input :  [5, -10, 5, 5]
   Output:  (2, 3)
   Why   :  Best valid subarray is [5, 5] from indices 2 to 3, sum 10.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(a) <= 200000
============================================================
*/

import java.util.*;

// Run:  ../run.sh day1-arrays-prefix-sums/04-max-sum-subarray-equal-endpoints.java      (or: java 04-max-sum-subarray-equal-endpoints.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
