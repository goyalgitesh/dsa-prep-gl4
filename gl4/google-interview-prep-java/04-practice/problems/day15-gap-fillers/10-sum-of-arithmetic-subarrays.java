/*
============================================================
 10. Sum of All "Good" Arithmetic Subarrays (common diff +/-1)
============================================================
 Source     : Google — Onsite (asked 2+ times, "AP subarrays diff 1/-1")
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW shape: DP on extending runs)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 A subarray is "good" if it forms an arithmetic progression with common
 difference exactly +1 or exactly -1 (length-1 subarrays count as good).
 Return the SUM of the elements of every good subarray.

 (A close cousin only asks for the COUNT of good subarrays — same DP.)

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
 arr = [2,3,4,5,6,5]
 Good subarrays:
   length 1: [2],[3],[4],[5],[6],[5]
   length 2: [2,3],[3,4],[4,5],[5,6],[6,5]
   length 3: [2,3,4],[3,4,5],[4,5,6]
   length 4: [2,3,4,5],[3,4,5,6]
   length 5: [2,3,4,5,6]
 Answer = sum of the elements across all of those subarrays.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= n <= 10^5
 - Target O(n); enumerating subarrays is O(n^2).

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Walk left to right tracking the length of the current maximal run whose
 every adjacent step is +1 (and separately -1, or merge by tracking the
 last valid direction). When you extend a run by one element, every new
 good subarray that ENDS at the current index is accounted for; keep a
 running contribution so each index adds in O(1). For the SUM variant
 (not just count), also track how each element participates as an endpoint
 across the runs ending here. Reset the run length when the step breaks.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day15-gap-fillers/10-sum-of-arithmetic-subarrays.java      (or: java 10-sum-of-arithmetic-subarrays.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
