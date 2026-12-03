/*
============================================================
 8. Kth Largest Element in a Stream
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Easy/Medium  (min-heap stream — must-know pattern)
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Design a class that finds the k-th largest element in a stream.
 Note that it is the k-th largest element in sorted order, not the
 k-th distinct element.

 Implement KthLargest:
   KthLargest(int k, vector<int> nums)
       — initializes the object with the integer k and the initial
         stream of integers nums.
   int add(int val)
       — appends val to the stream and returns the element
         representing the k-th largest element in the stream.

 ---------------------------------------------------------
 INPUT / OUTPUT
 ---------------------------------------------------------
 Construct with k and an initial array, then process add() calls.
 Each add() returns the current k-th largest.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  k = 3, nums = [4, 5, 8, 2]
            add(3) -> 4
            add(5) -> 5
            add(10) -> 5
            add(9) -> 8
            add(4) -> 8
   Why   :  After adding 3, sorted desc = [8,5,4,3,2], 3rd = 4.
            After adding 5, sorted desc = [8,5,5,4,3,2], 3rd = 5.
            After adding 10, sorted desc = [10,8,5,5,4,3,2], 3rd = 5.
            After adding 9, sorted desc = [10,9,8,5,5,4,3,2], 3rd = 8.
            After adding 4, sorted desc = [10,9,8,5,5,4,4,3,2], 3rd = 8.

 Example 2
   Input :  k = 1, nums = []
            add(3) -> 3
            add(5) -> 5
            add(10) -> 10
   Why   :  k=1 means "largest so far" after each insertion.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= k <= 10^4
 - 0 <= nums.length <= 10^4
 - -10^4 <= nums[i], val <= 10^4
 - At most 10^4 calls to add
 - It is guaranteed that there will be at least k elements when
   you search for the k-th element
 - Time target: O(log k) per add
 - Space target: O(k)

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 A min-heap of size k always has the k-th largest at its top.
 Think about what to do when nums.size() < k initially, and
 what happens with duplicates.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day11-heaps-kway-sliding-window/08-kth-largest-element-in-stream.java      (or: java 08-kth-largest-element-in-stream.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
