/*
============================================================
 4. Find longest increasing contiguous subarray
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums (length n).

 Part 1
 Find the length of the longest contiguous subarray that is
 strictly increasing (i.e., for every adjacent pair in the
 subarray, a[i] < a[i+1]).
   Input  : nums: int[]
   Output : maxLen: int

 Follow-up
 Now suppose you may modify (replace) the value of at most one
 element within a chosen contiguous subarray (replace it with any
 integer value you want) in order to make that subarray strictly
 increasing. Return the maximum possible length of a contiguous
 subarray that can be made strictly increasing with <= 1
 replacement.

 Clarification/assumption (make explicit in interview): The
 replacement value is unconstrained (can be any integer), and you
 are asked only for the maximum achievable length.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : an integer array of length n.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 Part 1   : maxLen, the length of the longest strictly increasing
            contiguous subarray.
 Follow-up: the maximum length of a contiguous subarray that can be
            made strictly increasing with at most one replacement.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1 (Part 1)
   Input :  nums = [1, 2, 2, 3, 4]
   Output:  3
   Why   :  longest strictly increasing contiguous subarray is
            [2, 3, 4], so maxLen = 3.

 Example 2 (Follow-up)
   Input :  nums = [1, 5, 3, 4]
   Output:  4
   Why   :  by replacing 5 with 2, the whole array can become
            [1, 2, 3, 4], so the answer is 4.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 2e5
 - -1e9 <= nums[i] <= 1e9
 - Aim for better than O(n^2) in the follow-up.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 "Strictly" increasing matters at equal adjacent values; in the
 follow-up be careful about where a single replacement can bridge
 two runs and whether such a bridge is actually feasible given the
 surrounding values.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day1-arrays-prefix-sums/08-longest-increasing-contiguous-subarray.java      (or: java 08-longest-increasing-contiguous-subarray.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
