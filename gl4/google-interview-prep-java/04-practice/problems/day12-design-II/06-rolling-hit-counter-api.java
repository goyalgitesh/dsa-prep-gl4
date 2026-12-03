/*
============================================================
 6. Design a rolling hit counter API
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium   (Technical Screen)
 Day 12 — Design & Data Structures II

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Design a data structure that records events ("hits") and can
 return how many hits happened in the most recent 300 seconds.

 Implement two operations:
   - hit(t): record a hit at integer timestamp t (seconds).
   - getHits(t): return the number of hits with timestamps in the
     inclusive range [t-299, t].

 Assumptions / requirements:
   - Timestamps are non-decreasing across calls.
   - Multiple hits may occur at the same timestamp.
   - You should optimize for time and space (avoid storing every
     hit individually if many occur at the same second).

 Complexity discussion: Be prepared to justify the time/space
 complexity of your approach and how it behaves under very high
 hit volume.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 A sequence of hit(t) and getHits(t) calls with non-decreasing
 integer timestamps t.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 For each getHits query, the number of hits in [t-299, t].

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 (No formal examples in source — construct your own to validate.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Window is the most recent 300 seconds: inclusive range
   [t-299, t].
 - Timestamps are non-decreasing across calls.
 - Multiple hits may occur at the same timestamp.
 - Optimize for time and space under very high hit volume.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The hint to avoid storing every hit individually points at how
 to bucket many same-second hits; think about what behaves well
 under very high volume versus a fixed 300-second window.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day12-design-II/06-rolling-hit-counter-api.java      (or: java 06-rolling-hit-counter-api.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
