/*
============================================================
 6. Find median of merged RLE arrays
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 11 — Heaps, K-way Merge & Sliding Window

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given two run-length encoded (RLE) arrays A and B. Each is
 sorted by value in non-decreasing order.
 - Each element is a pair (value, frequency) meaning value appears
   frequency times in the underlying uncompressed array.
 - Let UA be the uncompressed array represented by A, and UB
   similarly for B.
 - Consider the fully merged multiset/array U = sort(UA ∪ UB) (i.e.,
   as if you uncompressed both arrays and merged them into one
   sorted array).
 Return the median of U.

 Median Definition:
   Let N = len(U).
   - If N is odd, the median is U[N//2] (0-indexed).
   - If N is even, the median is (U[N//2 - 1] + U[N//2]) / 2.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 Two RLE arrays A and B, each a list of (value, frequency) pairs,
 each sorted by value in non-decreasing order.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The median of the merged uncompressed multiset U, as defined
 above.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  A = [(1, 2), (5, 1)]  represents [1, 1, 5]
            B = [(2, 3)]          represents [2, 2, 2]
   Output:  2
   Why   :  Merged: [1, 1, 2, 2, 2, 5] -> median is
            (2 + 2) / 2 = 2.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - frequency values may be very large, so you must NOT explicitly
   uncompress the arrays.
 - A and B are individually sorted by value.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The hard requirement is to never materialize the uncompressed
 arrays because frequencies can be huge; reason in terms of
 cumulative counts. Mind the odd vs. even total-length cases and
 potential overflow when summing frequencies.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day11-heaps-kway-sliding-window/06-median-of-merged-rle-arrays.java      (or: java 06-median-of-merged-rle-arrays.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
