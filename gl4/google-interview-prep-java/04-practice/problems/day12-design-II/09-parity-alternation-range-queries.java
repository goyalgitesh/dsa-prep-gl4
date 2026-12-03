/*
============================================================
 9. Answer parity-alternation range queries
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums of length n and q queries.
 Each query is a pair [l, r] (0-indexed, inclusive).

 A subarray nums[l..r] is called alternating-parity if for every
 index i with l < i <= r, nums[i] and nums[i-1] have different
 parity (one even, one odd).

 For each query [l, r], determine whether nums[l..r] is
 alternating-parity.

 Goal: answer all queries efficiently (faster than checking each
 subarray element-by-element per query).

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - nums: array of integers
 - queries: list of [l, r]

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An array of booleans ans, where ans[j] corresponds to query
 queries[j].

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n, q <= 2 * 10^5
 - 0 <= l <= r < n
 - |nums[i]| <= 10^9

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 With n and q both large, per-query scanning is too slow — think
 about what can be precomputed so each query is answered fast.
 A single-element subarray (l == r) is trivially alternating.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day12-design-II/09-parity-alternation-range-queries.java      (or: java 09-parity-alternation-range-queries.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
