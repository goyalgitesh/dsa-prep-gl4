/*
============================================================
 6. Part 3: Balanced Horizontal Cut in Non-Overlapping
    Rectangles
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 10 — Binary Search on Answer & Geometry

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given n axis-aligned rectangles on a 2D plane with a
 top-left origin, so y increases downward. Each rectangle is
 represented as [x, y, w, h], where (x, y) is the top-left
 corner, w is width, and h is height. Rectangles do not overlap
 in area, though they may touch at edges.

 Find the smallest horizontal cut y* such that the total
 rectangle area strictly above the line y = y* equals the total
 rectangle area strictly below it.

 Return y* rounded to 5 decimal places.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 rectangles : list of [x, y, w, h] (top-left corner, width,
              height).

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The smallest valid cut y*, rounded to 5 decimal places.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[0, 0, 4, 2]]
   Output:  1
   Why   :  A single rectangle is balanced at its vertical
            midpoint.

 Example 2
   Input :  (garbled in source; reconstruct your own)
   Output:  1
   Why   :  Half the total area is already reached at the end of
            the first rectangle, and there is a gap before the
            second one starts — so the smallest balancing cut sits
            at that boundary.
   (Source example input was corrupted — build a 2-3 rectangle
    case with a vertical gap to test the "smallest cut" tie rule.)

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= len(rectangles) <= 200000
 - Each rectangle is [x, y, w, h] with x and y real-valued
 - w > 0 and h > 0
 - Rectangles do not overlap in interior area

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 As with the square variants, ties (vertical gaps where area is
 already balanced) force you to return the smallest valid cut.
 Different rectangles span different y-intervals, so the area
 above the cut is a piecewise function of y — keep precision and
 boundary handling in mind.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day10-binary-search-geometry/06-balanced-cut-nonoverlap-rectangles.java      (or: java 06-balanced-cut-nonoverlap-rectangles.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
