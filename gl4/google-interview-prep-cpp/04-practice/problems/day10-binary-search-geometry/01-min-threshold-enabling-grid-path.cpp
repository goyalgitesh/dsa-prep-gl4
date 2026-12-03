/*
============================================================
 1. Find minimum threshold enabling grid path
============================================================
 Source     : Google — Software Engineer (L4)
 Difficulty : Hard   (Technical Screen)
 Day 10 — Binary Search on Answer & Geometry

 ---------------------------------------------------------
 PROBLEM
 ---------------------------------------------------------
 You are given an m x n integer grid `grid`. You start at the
 top-left cell (0, 0) and want to reach the bottom-right cell
 (m-1, n-1). You may move one step at a time in 4 directions:
 up, down, left, right (no diagonals). You may not go outside
 the grid.

 Define a threshold value T. A path is valid under threshold T
 if every cell value on the path is <= T.

 Task: Return the minimum integer T such that there exists at
 least one valid path from (0,0) to (m-1,n-1) under threshold T.

 ---------------------------------------------------------
 INPUT
 ---------------------------------------------------------
 grid : a 2D array of integers with dimensions m x n.

 ---------------------------------------------------------
 OUTPUT
 ---------------------------------------------------------
 An integer: the minimum T that makes the destination reachable.

 ---------------------------------------------------------
 EXAMPLES
 ---------------------------------------------------------
 Example 1
   Input :  grid = [[0,2],[1,3]]
   Output:  3
   Why   :  You cannot reach the bottom-right without allowing
            the cell value 3.

 ---------------------------------------------------------
 CONSTRAINTS
 ---------------------------------------------------------
 - 1 <= m, n <= 200
 - Cell values are integers (may be large; e.g., up to 10^9
   in absolute value).
 - Movement is 4-directional.

 ---------------------------------------------------------
 NOTE
 ---------------------------------------------------------
 The answer is monotone in T: reachability never gets worse as
 T grows. Note the cell values can be negative and large, so be
 careful about the candidate range for T and not just the grid
 dimensions.
============================================================
*/

#include <bits/stdc++.h>
using namespace std;

// TODO: design your interface, implement, and test below.

class Solution {
private:
    // Helper function to check if a valid path exists for a given threshold T
    bool hasPath(const vector<vector<int>>& grid, int T) {
        int m = grid.size();
        int n = grid[0].size();
        
        // If the starting cell itself is strictly greater than T, we can't even start.
        if (grid[0][0] > T) return false;

        vector<vector<bool>> visited(m, vector<bool>(n, false));
        queue<pair<int, int>> q;
        
        q.push({0, 0});
        visited[0][0] = true;

        // 4-directional movement
        int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();

            // If we reached the bottom-right corner, a valid path exists!
            if (r == m - 1 && c == n - 1) return true;

            for (auto& dir : dirs) {
                int nr = r + dir[0];
                int nc = c + dir[1];

                // Check bounds, visited state, AND the threshold condition
                if (nr >= 0 && nr < m && nc >= 0 && nc < n && !visited[nr][nc]) {
                    if (grid[nr][nc] <= T) {
                        visited[nr][nc] = true;
                        q.push({nr, nc});
                    }
                }
            }
        }
        return false;
    }

public:
    int minimumThreshold(vector<vector<int>>& grid) {
        int m = grid.size();
        int n = grid[0].size();

        int max_val = grid[0][0];
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                max_val = max(max_val, grid[i][j]);
            }
        }

        // Tighter bounds based on start and end points
        int low = max(grid[0][0], grid[m - 1][n - 1]);
        int high = max_val;
        int ans = high;

        // Binary Search on the Answer Space
        while (low <= high) {
            int mid = low + (high - low) / 2;

            if (hasPath(grid, mid)) {
                ans = mid;       // Record the valid answer
                high = mid - 1;  // Try to find a tighter (smaller) threshold
            } else {
                low = mid + 1;   // Threshold is too strict, we need a larger one
            }
        }

        return ans;
    }
};

int main() {
    return 0;
}
