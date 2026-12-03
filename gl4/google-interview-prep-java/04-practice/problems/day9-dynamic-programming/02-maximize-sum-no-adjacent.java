/*
============================================================
 2. Maximize sum without choosing adjacent elements
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 9 — Dynamic Programming

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums where nums[i] is the value in
 position i. Select a subset of indices such that no two selected
 indices are adjacent (i.e., you cannot select both i and i+1).
 Return the maximum possible sum of the selected values.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : array of integers (can include 0).

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the maximum achievable sum under the non-adjacent
 constraint.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  nums = [2, 7, 9, 3, 1]
   Output:  12
   Why   :  pick 2 + 9 + 1.

 Example 2
   Input :  nums = [1, 2, 3, 1]
   Output:  4
   Why   :  pick 1 + 3.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= nums.length <= 2 * 10^5
 - 0 <= nums[i] <= 10^9
 - Time target: O(n)
 - Space target: O(1) or O(n)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Watch the single-element and all-zero cases, and mind that with
 values up to 1e9 and length up to 2e5 the running total can
 exceed 32-bit range.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day9-dynamic-programming/02-maximize-sum-no-adjacent.java      (or: java 02-maximize-sum-no-adjacent.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
