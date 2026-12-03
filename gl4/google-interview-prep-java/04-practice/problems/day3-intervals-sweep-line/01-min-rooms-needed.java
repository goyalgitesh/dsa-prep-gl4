/*
============================================================
 1. Compute Minimum Number of Rooms Needed
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 3 — Intervals & Sweep Line

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a list of meetings, where each meeting is represented as
 [start, end]. A single room can host only one meeting at a time.
 Meetings are treated as half-open intervals [start, end), so a meeting
 ending at time t does not conflict with another meeting starting at t.

 Return the minimum number of rooms required to host all meetings. If
 start == end, the meeting occupies no time and does not require a room.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 meetings : list of [start, end] pairs

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the minimum number of rooms.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[0,30],[5,10],[15,20]]
   Output:  2
   Why   :  [0,30] overlaps with both [5,10] and [15,20], so at most 2
            rooms are needed at the same time.

 Example 2
   Input :  [[7,10],[2,4],[4,7],[10,12]]
   Output:  1
   Why   :  These meetings only touch at endpoints, so one room suffices.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= n <= 200000
 - 0 <= start <= end <= 10^9
============================================================
*/

import java.util.*;

// Run:  ../run.sh day3-intervals-sweep-line/01-min-rooms-needed.java      (or: java 01-min-rooms-needed.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
