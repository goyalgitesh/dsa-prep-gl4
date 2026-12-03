/*
============================================================
 4. Count Smaller Elements to the Right
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard  (merge sort / BIT — very high frequency)
 Day 9 — Dynamic Programming (+ advanced data structures)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an integer array nums of length n, for each index i compute
 the number of indices j > i such that nums[j] < nums[i].

 Return an array ans of length n where ans[i] is the count of
 elements strictly smaller than nums[i] to its right.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 Input  : nums — integer array (may contain duplicates and negatives)
 Output : ans  — integer array of same length

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  nums = [5, 2, 6, 1]
   Output:  [2, 1, 1, 0]
   Why   :  For 5: elements 2 and 1 are smaller to the right.
            For 2: only 1 is smaller to the right.
            For 6: only 1 is smaller to the right.
            For 1: nothing to the right.

 Example 2
   Input :  nums = [-1, -1]
   Output:  [0, 0]
   Why   :  Neither is strictly smaller than the other.

 Example 3
   Input :  nums = [2, 0, 1]
   Output:  [2, 0, 0]

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - -10^9 <= nums[i] <= 10^9
 - Time target: O(n log n)
 - Space target: O(n)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Multiple O(n log n) approaches exist: modified merge sort that
 counts inversions, or a Binary Indexed Tree (Fenwick tree) /
 segment tree after coordinate compression. The merge sort
 approach is tricky — you need to track original indices through
 the sort. The BIT approach processes right-to-left, inserting
 compressed values and querying prefix sums.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day9-dynamic-programming/04-count-smaller-elements-to-right.java      (or: java 04-count-smaller-elements-to-right.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
