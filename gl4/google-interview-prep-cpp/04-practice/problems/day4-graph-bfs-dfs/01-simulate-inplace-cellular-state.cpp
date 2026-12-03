/*
============================================================
 1. Simulate In-Place Cellular State Updates  (Game of Life)
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Medium  (in-place / O(1) space twist)
 Day 4 — Graphs, Grids & Traversal

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an m x n grid of cells where each cell is either 0
 (inactive) or 1 (active). Every cell updates simultaneously using these
 rules:
   - An active cell with fewer than two active neighbors becomes inactive.
   - An active cell with two or three active neighbors remains active.
   - An active cell with more than three active neighbors becomes inactive.
   - An inactive cell with exactly three active neighbors becomes active.

 Each cell has up to eight neighbors: horizontal, vertical, and diagonal
 adjacent cells.

 Modify the input grid in place so it represents the next state. You may
 not allocate another m x n grid, but you may use constant extra space.
 For testing, return the modified grid after updating it in place.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 grid : m x n grid of 0/1

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 The same grid, updated in place to the next state.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  [[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]
   Output:  [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]]
   Why   :  All cells update simultaneously based on the original grid.

 Example 2
   Input :  [[1, 1], [1, 1]]
   Output:  [[1, 1], [1, 1]]
   Why   :  Each active cell has exactly three active neighbors, so all
            four cells remain active.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 0 <= m, n <= 200
 - grid[i][j] is either 0 or 1
 - All rows have the same length
 - Use O(1) extra space excluding the input grid itself
============================================================
*/

#include <bits/stdc++.h>
using namespace std;
// TODO: design your interface, implement, and test below.

/*

[0 1 0]
[1 1 0]
[0 0 1]

// suppose i add +2 
0 + 2 -> 2 means previously this cell is 0  and 2 means (it need to update to 1)
    so if 0 -> same state
    and if 2 -> prev 0, now 1
1 + 2 -> 3 means previously this cell is 1 and 3 means (it needs to update to 0)
   so if 1 -> same state
      if 3 -> prev 1 now 0

next State
[1 ]
[]
[]
*/


void gameOfLife(vector<vector<int>> &grid) {
  int m = grid.size();
  if(m==0) return;
  int n = grid[0].size();

  if(m == 0 && n == 0) return;


    //   x


  vector<int> dx = {-1, -1, -1, 0, 0,  1, 1, 1};
  vector<int> dy = {-1,  0,  1,-1, 1, -1, 0, 1};

  for(int i=0; i<m; i++) {
    for(int j=0; j<n; j++) {

      int activeCount = 0;
      for(int k=0; k<8; k++) {
        int nr = dx[k] + i;
        int nc = dy[k] + j;

        if(nr >=0 && nr < m && nc >= 0 && nc < n) {
          if(grid[nr][nc] == 1 || grid[nr][nc] == 3) activeCount++;
        }
      }

      bool isActive = (grid[i][j] == 1 || grid[i][j] == 3) ? true : false;

      if(isActive && activeCount < 2) {
        grid[i][j] = 3; // previously active , now 0
      }

      else if(isActive && activeCount > 3) {
        grid[i][j] = 3;  // previously active , now 0
      }
      else if(!isActive && activeCount == 3) {
        grid[i][j] = 2; // previously inactive , now 1
      }

    }
  }


  for(int i=0; i<m; i++) {
    for(int j=0; j<n; j++) {
      if(grid[i][j] == 2) {
        grid[i][j] = 1;
      }
      if(grid[i][j] == 3) {
        grid[i][j] = 0;
      }
    }
  }



}


int main() {
    return 0;
}
