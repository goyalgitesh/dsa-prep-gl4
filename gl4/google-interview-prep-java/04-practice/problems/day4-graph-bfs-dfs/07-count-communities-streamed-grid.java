/*
============================================================
 6. Part 4: Count communities in a huge grid streamed row by row
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 A very large city map is provided row by row, where each row
 is a string of '0' and '1' characters. A '1' is a building
 and a '0' is empty land. Two building cells are in the same
 community if they are adjacent vertically or horizontally.
 Return the total number of communities while using only
 O(columns) additional memory and no recursion.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - rows : a sequence of strings, each containing only the
   characters '0' and '1', streamed row by row. All rows have
   the same length.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - An integer: the total number of communities.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  []
   Output:  0
   Why   :  No rows means no communities.

 Example 2
   Input :  ['']
   Output:  0
   Why   :  A grid with zero columns contains no buildings.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= len(rows)
 - All rows have the same length
 - Each row contains only '0' and '1'
 - Use only O(columns) additional memory and no recursion.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The memory bound (O(columns), no recursion) is the whole
 point: you cannot hold the full grid or recurse over it.
 Adjacency is still 4-directional. Think about what state
 must survive between consecutive rows as the stream advances.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day4-graph-bfs-dfs/07-count-communities-streamed-grid.java      (or: java 07-count-communities-streamed-grid.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
