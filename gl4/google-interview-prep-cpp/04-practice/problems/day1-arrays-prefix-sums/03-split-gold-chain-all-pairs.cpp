/*
============================================================
 3. Split a Gold Chain Fairly — Return All Valid Pairs  (Part 2)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 1 — Arrays & Prefix Sums

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an integer array weights representing consecutive link
 weights in a gold chain. Remove exactly one link, reconnect the
 remaining links without changing their relative order, and cut the new
 chain once into two non-empty contiguous parts.

 Return all valid (r, k) pairs where r is the removed index in the
 original array and k is the 0-based cut index in the array after
 removal. A pair is valid if the left and right parts have the same
 total weight.

 Return the pairs sorted by increasing r, then increasing k.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 weights : list of integers (may be negative)

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 A list of (r, k) integer pairs, sorted by r then k.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [1, 2, 1]
   Output:  [(1, 0)]
   Why   :  Only removing index 1 leaves [1, 1], and cutting after
            k = 0 is balanced.

 Example 2
   Input :  [1, 1, 1]
   Output:  [(0, 0), (1, 0), (2, 0)]
   Why   :  Any removed index leaves [1, 1], and the only cut k = 0 works.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(weights) <= 2000
 - -10^9 <= weights[i] <= 10^9
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

int main() {
    return 0;
}
