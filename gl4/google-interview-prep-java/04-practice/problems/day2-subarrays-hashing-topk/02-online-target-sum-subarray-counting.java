/*
============================================================
 2. Online Target-Sum Subarray Counting for a Stream  (Part 2)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 2 — Subarrays, Hashing & Top-K

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Numbers arrive one by one in a stream. After each new number arrives,
 report the total number of contiguous subarrays seen so far whose sum
 is exactly k. Your algorithm should update its answer online instead of
 recomputing from scratch after every arrival.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 stream : list of integers (arriving one at a time)
 k      : target sum (integer)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list: the running total after each arrival.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  stream = [1, 1, 1], k = 2
   Output:  [0, 1, 2]
   Why   :  After each step the count becomes 0, then 1, then 2.

/*
3 < k => 0
3 +4 = k => 1
3 + 4 + 7 => 2

 Example 2
   Input :  stream = [3, 4, 7, 2, -3, 1, 4, 2], k = 7
   Output:  [0, 1, 2, 2, 2, 3, 3, 4]
   Why   :  Running total after each arrival.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(stream) <= 200000
 - -10^9 <= stream[i] <= 10^9
 - -10^9 <= k <= 10^9
============================================================
*/

import java.util.*;

// Run:  ../run.sh day2-subarrays-hashing-topk/02-online-target-sum-subarray-counting.java      (or: java 02-online-target-sum-subarray-counting.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
