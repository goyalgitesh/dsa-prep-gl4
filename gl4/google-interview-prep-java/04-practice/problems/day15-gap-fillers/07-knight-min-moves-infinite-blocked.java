/*
============================================================
 7. Knight Minimum Moves — Infinite Board with Blocked Cells
============================================================
 Source     : Google — Onsite Round 1 (infinite board + blocked twist)
 Difficulty : Medium/Hard
 Day 15 — Gap Fillers (NEW shape: BFS on infinite space + termination proof)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 An infinite chessboard (coordinates -inf..+inf). A knight starts at a
 given point. Return the minimum number of knight moves to reach a given
 target point.

 Part 2: you are also given a set of blocked points the knight may not
 land on. If the target is unreachable (e.g. fully fenced by blocked
 cells), return -1 — WITHOUT looping forever on the infinite board.

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
 start = (0,0), target = (5,5)            -> some minimal move count
 target surrounded by blocked cells        -> -1

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - No fixed grid bounds are given.
 - Coordinates can be negative.
 - Must terminate even when the target is unreachable.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Unweighted shortest path -> BFS, but you can't allocate an infinite grid:
 track visited cells in a hash set keyed by (x,y), and a map cell->dist.
 The real trap is termination on the infinite plane. Since a knight only
 ever needs to wander a bounded distance beyond the bounding box of
 {start, target}, cap exploration to a reasonable margin around that box
 (or symmetry-fold into one quadrant). If BFS drains its queue without
 reaching the target inside that bound, answer is -1. Be ready to justify
 the bound you pick.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day15-gap-fillers/07-knight-min-moves-infinite-blocked.java      (or: java 07-knight-min-moves-infinite-blocked.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
