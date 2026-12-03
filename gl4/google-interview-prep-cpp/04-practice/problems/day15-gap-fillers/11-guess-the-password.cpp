/*
============================================================
 11. Guess the Password (Reconstruct Order from Fragments)
============================================================
 Source     : Google — Onsite
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW shape: topological sort on character ordering)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a set of tuples (fragments), possibly of different lengths.
 Within each tuple the characters appear in their correct relative order.
 Exactly one password is consistent with all fragments. The password has
 at most 7 characters and no repeated characters. Reconstruct it.

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
 fragments:
   b c a
   b c d
   c a d
 Password = "bcad"
   ("bcda" is invalid: d must come after a or c per the third fragment.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Distinct characters in the answer (<= 7).
 - All fragments are mutually consistent (a valid ordering exists).

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Each fragment "x before y" for consecutive pairs is a directed edge in a
 precedence graph over characters. The password is a topological order of
 that graph. This is the same machinery as "Alien Dictionary": build
 edges from adjacent characters within each tuple, then Kahn's algorithm
 (or DFS post-order). With unique characters and a consistent input the
 order is determined; think about how/whether ties could appear.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

int main() {
    return 0;
}
