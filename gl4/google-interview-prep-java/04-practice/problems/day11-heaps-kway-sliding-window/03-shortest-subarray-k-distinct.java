/*
============================================================
 3. Find Shortest Subarray With At Least K Distinct Integers
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums and an integer k, return the length of
 the shortest contiguous subarray that contains at least k distinct
 integers. A subarray is contiguous, and values are considered
 distinct by their integer value. If no such subarray exists,
 return -1.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 An integer array nums and an integer k.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The length of the shortest contiguous subarray containing at least
 k distinct integers, or -1 if no such subarray exists.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  ([1, 2, 1, 3, 4], 3)
   Output:  3
   Why   :  The shortest valid subarrays are [2, 1, 3] and
            [1, 3, 4], both of length 3.

 Example 2
   Input :  ([1, 1, 1], 2)
   Output:  -1
   Why   :  There is only 1 distinct integer in the entire array,
            so reaching 2 distinct integers is impossible.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(nums) <= 2 * 10^5
 - 1 <= k <= len(nums)
 - -10^9 <= nums[i] <= 10^9

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Note this asks for "at least k distinct" rather than "exactly k",
 which changes how a window should expand and contract. Watch the
 impossible case where the whole array has fewer than k distinct
 values, and that values span the full signed range.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day11-heaps-kway-sliding-window/03-shortest-subarray-k-distinct.java      (or: java 03-shortest-subarray-k-distinct.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
