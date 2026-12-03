/*
============================================================
 8. On-Call Rotation — Coverage Without Overlap
============================================================
 Source     : Google — Onsite (ran out of time, common sweep variant)
 Difficulty : Medium
 Day 15 — Gap Fillers (NEW shape: sweep line with active-membership set)

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 Given an on-call schedule of (name, startTime, endTime) — intervals may
 overlap — produce a non-overlapping timeline of who is on call during
 each maximal segment. Each output row is (segStart, segEnd, sortedNames).

 ---------------------------------------------------------
 EXAMPLE
 ---------------------------------------------------------
   Abby  1 10
   Ben   5 7
   Carla 6 12
   David 15 17
 Output:
   1  5  [Abby]
   5  6  [Abby, Ben]
   6  7  [Abby, Ben, Carla]
   7  10 [Abby, Carla]
   10 12 [Carla]
   15 17 [David]

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - Times may be large; use the event points, not a per-tick scan.
 - Gaps with nobody on call produce no row.

 ---------------------------------------------------------
 NOTE (spoiler-free)
 ---------------------------------------------------------
 Classic sweep line: turn each interval into a +name event at start and a
 -name event at end, sort all event times, and walk them. Between two
 consecutive event times the active set is constant -> emit one segment
 (only if the active set is non-empty). The subtlety is processing all
 events at the same timestamp before emitting, and deciding inclusive vs
 exclusive endpoints so adjacent segments don't double-count.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

int main() {
    return 0;
}
