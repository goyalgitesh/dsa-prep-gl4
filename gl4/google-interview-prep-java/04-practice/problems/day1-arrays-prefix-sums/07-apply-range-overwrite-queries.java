/*
============================================================
 7. Apply Range Overwrite Queries
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums and a list of range-assignment
 queries. Each query is a tuple (left, right, value), meaning every
 element from index left to index right inclusive should be set to value.

 Queries are applied in the given order, so later queries overwrite
 earlier ones on overlapping positions.

 Return the final state of the array after processing all queries.

 A naive O(n * q) simulation may be too slow for large inputs, so your
 solution should be as efficient as possible.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums    : list of integers
 queries : list of (left, right, value) tuples, applied in order

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The final array after all queries.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  nums = [1, 2, 3, 4, 5], queries = [(1, 3, 9), (2, 4, 7)]
   Output:  [1, 9, 7, 7, 7]
   Why   :  After (1,3,9): [1, 9, 9, 9, 5]. After (2,4,7): positions 2..4
            overwritten -> [1, 9, 7, 7, 7].

 Example 2
   Input :  nums = [5, 6, 7], queries = []
   Output:  [5, 6, 7]
   Why   :  No queries, so the array is unchanged.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= n <= 200000
 - 0 <= q <= 200000  (q = len(queries))
 - -10^9 <= nums[i], value <= 10^9
 - For every query (left, right, value): 0 <= left <= right < n  (when n > 0)
============================================================
*/

import java.util.*;

// Run:  ../run.sh day1-arrays-prefix-sums/07-apply-range-overwrite-queries.java      (or: java 07-apply-range-overwrite-queries.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
