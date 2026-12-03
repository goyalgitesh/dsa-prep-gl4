/*
============================================================
 6. Check Pivot After Removing One Element
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array nums. You must remove exactly one element
 (choose one index to delete). The remaining elements stay in their
 original relative order.

 A pivot index in an array is an index p such that the sum of elements
 strictly to the left of p equals the sum of elements strictly to the
 right of p.

 Return True if there exists some single element you can remove so that
 the resulting array has at least one pivot index. Otherwise return False.

 Notes:
   - The pivot element itself is not included in either sum.
   - Empty sides have sum 0.
   - Pivot indices are checked only after the removal.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 nums : list of integers

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A boolean.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [1, 2]
   Output:  True
   Why   :  Remove either element. The remaining single-element array has
            index 0 as a pivot because both side sums are 0.

 Example 2
   Input :  [2, 1, 1, 2]
   Output:  True
   Why   :  Remove one of the middle 1s to get [2, 1, 2]. Index 1 is a
            pivot because the left sum and right sum are both 2.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 2 <= len(nums) <= 2 * 10^5
 - -10^9 <= nums[i] <= 10^9
 - The total sum can exceed 32-bit range; use 64-bit arithmetic.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day1-arrays-prefix-sums/06-pivot-after-removing-one-element.java      (or: java 06-pivot-after-removing-one-element.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
