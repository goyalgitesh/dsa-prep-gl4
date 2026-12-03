/*
============================================================
 5. Part 3: Count independent building communities in a city grid
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given a 2D grid where 1 represents a building and 0
 represents empty land. Two building cells belong to the same
 community if they are adjacent vertically or horizontally.
 Return the number of distinct building communities.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 - grid : a 2D array where each cell is 0 or 1.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 - An integer: the number of distinct building communities.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[1, 1, 0, 0], [0, 1, 0, 1], [0, 0, 1, 1], [1, 0, 0, 0]]
   Output:  3
   Why   :  There are three separate groups of buildings.

 Example 2
   Input :  []
   Output:  0
   Why   :  An empty grid contains no communities.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= number of rows <= 300
 - 0 <= number of columns <= 300
 - grid[r][c] is either 0 or 1

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 Adjacency is 4-directional only (no diagonals). Handle the
 empty-grid and empty-row degenerate cases cleanly.
============================================================
*/

import java.util.*;

// Run:  ../run.sh day4-graph-bfs-dfs/06-count-building-communities-grid.java      (or: java 06-count-building-communities-grid.java)
// Java 11+ single-file launch: the file name does not need to match the class.
class Main {

    // TODO: design your interface, implement, and test below.

    public static void main(String[] args) {
        // Write your own tests here (given examples + edge cases).
    }
}
