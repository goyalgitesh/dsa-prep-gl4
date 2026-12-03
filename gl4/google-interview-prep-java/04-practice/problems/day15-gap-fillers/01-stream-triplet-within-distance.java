/*
============================================================
 1. Stream — Find a Triplet Within Distance D
============================================================
 Source     : Google — Phone Screen (asked 3+ times, 2024-2025)
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW tool: ordered multiset over a stream)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 A stream of unique floating-point values (-inf, inf) arrives one at a
 time, along with an integer D given up front.

 As soon as three values a, b, c currently in memory satisfy all of:
     |a - b| <= D, |b - c| <= D, |a - c| <= D
 you must output that triplet, remove those three values from memory, and
 keep processing the stream.

 Implement:
     void init(double d);
     void func(double item);   // called once per streamed value

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
 D = 5, stream = [1, 10, 7, -2, 8, ...]
   When 8 arrives, {7, 8, 10} all lie within 5 of each other → print
   "7 8 10", remove them, continue.

 D = 3, stream = [1.0, 2.0, 8.0, 12.0, 3.0]
   When 3.0 arrives, {1.0, 2.0, 3.0} qualifies → print and remove.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - All stream values are distinct.
 - D in [0, inf).
 - Stream length can be large; per-element work should be sub-linear.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 A valid triplet is always "tight": its three members are consecutive in
 sorted order. So you only ever need to inspect the new element's nearest
 neighbours on each side. What data structure gives you sorted neighbours
 with O(log n) insert / erase / predecessor / successor over a live set?
 The three candidate windows around the inserted value are the only ones
 that can newly become valid.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day15-gap-fillers/01-stream-triplet-within-distance.java      (or: java 01-stream-triplet-within-distance.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
