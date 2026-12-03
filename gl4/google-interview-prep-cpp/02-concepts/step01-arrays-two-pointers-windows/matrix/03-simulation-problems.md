# Simulation Problems

## Problem 1: Walking Robot Simulation (LC 874)

**Problem**: A robot starts at (0,0) facing north. Given commands (turn left, turn right, move forward k steps) and obstacles, find the maximum squared Euclidean distance from origin.

**Approach**: Simulate movement step by step. Use a HashSet of obstacles for O(1) lookup. Move one step at a time to detect obstacles.

**Key Insight**: Encode obstacle coordinates as a single value (e.g., `x * 60001 + y` or use `set<pair<int,int>>`). Move one unit at a time, not k units at once.

```cpp
class Solution {
public:
    int robotSim(vector<int>& commands, vector<vector<int>>& obstacles) {
        // Directions: North, East, South, West
        int dx[] = {0, 1, 0, -1};
        int dy[] = {1, 0, -1, 0};
        int dir = 0; // Start facing North
        
        set<pair<int,int>> obs;
        for (auto& o : obstacles)
            obs.insert({o[0], o[1]});
        
        int x = 0, y = 0, maxDist = 0;
        
        for (int cmd : commands) {
            if (cmd == -1) {
                dir = (dir + 1) % 4; // Turn right
            } else if (cmd == -2) {
                dir = (dir + 3) % 4; // Turn left
            } else {
                // Move forward cmd steps, one at a time
                for (int i = 0; i < cmd; i++) {
                    int nx = x + dx[dir];
                    int ny = y + dy[dir];
                    if (obs.count({nx, ny})) break;
                    x = nx;
                    y = ny;
                    maxDist = max(maxDist, x * x + y * y);
                }
            }
        }
        return maxDist;
    }
};
```

**Complexity**: O(N * max_steps + K) where N = commands, K = obstacles.

---

## Problem 2: Max Increase to Keep City Skyline (LC 807)

**Problem**: Given an n x n grid of building heights, find the maximum total increase possible without changing the skyline from any direction.

**Approach**: For each building at (i,j), the max height it can reach is min(max of row i, max of col j). The answer is the sum of all increases.

**Key Insight**: The skyline from north/south is determined by column maximums; from east/west by row maximums. A building can grow up to the minimum of these two constraints.

```cpp
class Solution {
public:
    int maxIncreaseKeepingSkyline(vector<vector<int>>& grid) {
        int n = grid.size();
        vector<int> rowMax(n, 0), colMax(n, 0);
        
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                rowMax[i] = max(rowMax[i], grid[i][j]);
                colMax[j] = max(colMax[j], grid[i][j]);
            }
        }
        
        int totalIncrease = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                totalIncrease += min(rowMax[i], colMax[j]) - grid[i][j];
            }
        }
        return totalIncrease;
    }
};
```

**Complexity**: O(n^2) time, O(n) space.

---

## Problem 3: Magic Squares In Grid (LC 840)

**Problem**: A 3x3 magic square contains distinct numbers 1-9 where every row, column, and both diagonals sum to 15. Count 3x3 magic squares in the grid.

**Approach**: For each possible 3x3 subgrid, verify: (1) contains exactly 1-9, (2) all rows, columns, diagonals sum to 15.

**Key Insight**: The center must be 5 (since each row/col/diagonal through center must sum to 15, and 1+2+...+9 = 45). Quick rejection: if center is not 5, skip.

```cpp
class Solution {
public:
    int numMagicSquaresInside(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        int count = 0;
        
        for (int i = 0; i + 2 < m; i++) {
            for (int j = 0; j + 2 < n; j++) {
                if (isMagic(grid, i, j))
                    count++;
            }
        }
        return count;
    }
    
private:
    bool isMagic(vector<vector<int>>& grid, int r, int c) {
        // Quick check: center must be 5
        if (grid[r+1][c+1] != 5) return false;
        
        // Check all values are 1-9 and distinct
        vector<bool> seen(10, false);
        for (int i = r; i < r + 3; i++) {
            for (int j = c; j < c + 3; j++) {
                int v = grid[i][j];
                if (v < 1 || v > 9 || seen[v]) return false;
                seen[v] = true;
            }
        }
        
        // Check rows, cols, diagonals sum to 15
        for (int i = 0; i < 3; i++) {
            if (grid[r+i][c] + grid[r+i][c+1] + grid[r+i][c+2] != 15) return false;
            if (grid[r][c+i] + grid[r+1][c+i] + grid[r+2][c+i] != 15) return false;
        }
        if (grid[r][c] + grid[r+1][c+1] + grid[r+2][c+2] != 15) return false;
        if (grid[r][c+2] + grid[r+1][c+1] + grid[r+2][c] != 15) return false;
        
        return true;
    }
};
```

**Complexity**: O(m*n) time (constant work per 3x3 check), O(1) space.

---

## Problem 4: Count Unguarded Cells (LC 2257)

**Problem**: Given an m x n grid with guards and walls, count cells that are not guarded. Guards can see in 4 cardinal directions until blocked by a wall or another guard.

**Approach**: For each guard, mark all visible cells in 4 directions. A cell is visible if there is no wall or guard between it and the guard in a straight line.

**Key Insight**: Simulate each guard's line of sight. Use a grid to mark states: 0=unguarded, 1=guard, 2=wall, 3=guarded. Process each guard's 4 rays.

```cpp
class Solution {
public:
    int countUnguarded(int m, int n, vector<vector<int>>& guards, vector<vector<int>>& walls) {
        vector<vector<int>> grid(m, vector<int>(n, 0));
        
        // Mark guards and walls
        for (auto& g : guards) grid[g[0]][g[1]] = 1; // guard
        for (auto& w : walls) grid[w[0]][w[1]] = 2;  // wall
        
        int dx[] = {-1, 1, 0, 0};
        int dy[] = {0, 0, -1, 1};
        
        // For each guard, cast rays in 4 directions
        for (auto& g : guards) {
            for (int d = 0; d < 4; d++) {
                int r = g[0] + dx[d];
                int c = g[1] + dy[d];
                while (r >= 0 && r < m && c >= 0 && c < n) {
                    if (grid[r][c] == 1 || grid[r][c] == 2) break; // blocked
                    grid[r][c] = 3; // guarded
                    r += dx[d];
                    c += dy[d];
                }
            }
        }
        
        // Count unguarded cells (value 0)
        int count = 0;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (grid[i][j] == 0) count++;
        
        return count;
    }
};
```

**Complexity**: O(m*n + G*(m+n)) time where G = number of guards, O(m*n) space.

---

## Problem 5: Minimum Absolute Difference in Sliding Submatrix

**Problem**: Given a matrix and submatrix size k, for each k x k submatrix find the minimum absolute difference between any two elements, then return the result matrix.

**Approach**: For each top-left corner of a k x k submatrix, collect all elements, sort them, and find the minimum adjacent difference (since min abs diff in a sorted array is always between adjacent elements).

**Key Insight**: After sorting the k^2 elements, the minimum absolute difference must occur between consecutive elements. This reduces the problem from O(k^4) pairwise comparisons to O(k^2 log k).

```cpp
class Solution {
public:
    vector<vector<int>> minAbsDiff(vector<vector<int>>& mat, int k) {
        int m = mat.size(), n = mat[0].size();
        int rows = m - k + 1, cols = n - k + 1;
        vector<vector<int>> result(rows, vector<int>(cols, 0));
        
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                // Collect all elements in k x k submatrix
                vector<int> elements;
                for (int r = i; r < i + k; r++)
                    for (int c = j; c < j + k; c++)
                        elements.push_back(mat[r][c]);
                
                sort(elements.begin(), elements.end());
                
                int minDiff = INT_MAX;
                for (int idx = 1; idx < (int)elements.size(); idx++)
                    minDiff = min(minDiff, elements[idx] - elements[idx-1]);
                
                result[i][j] = minDiff;
            }
        }
        return result;
    }
};
```

**Complexity**: O((m-k)*(n-k)*k^2*log(k^2)) time, O(k^2) extra space.

---

## Problem 6: Game of Life (LC 289)

**Problem**: Implement Conway's Game of Life in-place. Each cell is alive (1) or dead (0). Rules based on 8 neighbors:
- Live cell with 2-3 live neighbors survives; otherwise dies.
- Dead cell with exactly 3 live neighbors becomes alive.

**Approach**: Encode both current and next state in the same cell using extra bits. After computing all next states, shift bits to get the final board.

**Key Insight**: Use bit encoding:
- `00` (0): was dead, stays dead
- `01` (1): was alive, will die  
- `10` (2): was dead, becomes alive
- `11` (3): was alive, stays alive

The current state is `val & 1`, the next state is `val >> 1`.

```cpp
class Solution {
public:
    void gameOfLife(vector<vector<int>>& board) {
        int m = board.size(), n = board[0].size();
        int dx[] = {-1, -1, -1, 0, 0, 1, 1, 1};
        int dy[] = {-1, 0, 1, -1, 1, -1, 0, 1};
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                int liveNeighbors = 0;
                for (int d = 0; d < 8; d++) {
                    int ni = i + dx[d], nj = j + dy[d];
                    if (ni >= 0 && ni < m && nj >= 0 && nj < n)
                        liveNeighbors += (board[ni][nj] & 1); // current state
                }
                
                int alive = board[i][j] & 1;
                if (alive) {
                    // Survives with 2 or 3 neighbors
                    if (liveNeighbors == 2 || liveNeighbors == 3)
                        board[i][j] = 3; // 11: alive -> alive
                    // else stays 1 (01: alive -> dead)
                } else {
                    // Becomes alive with exactly 3 neighbors
                    if (liveNeighbors == 3)
                        board[i][j] = 2; // 10: dead -> alive
                    // else stays 0 (00: dead -> dead)
                }
            }
        }
        
        // Extract next state
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                board[i][j] >>= 1;
    }
};
```

**Complexity**: O(m*n) time, O(1) space (in-place with bit encoding).

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| Walking Robot Simulation | Direction array + obstacle HashSet | O(N*steps + K) | O(K) |
| Max Increase Skyline | Row/col maximums as constraints | O(n^2) | O(n) |
| Magic Squares In Grid | Validate 3x3 properties, center=5 | O(m*n) | O(1) |
| Count Unguarded Cells | Ray casting from each guard | O(m*n + G*(m+n)) | O(m*n) |
| Min Abs Diff Submatrix | Sort submatrix, check adjacent diffs | O((m-k)(n-k)k^2 log k) | O(k^2) |
| Game of Life | Bit encoding for in-place state transition | O(m*n) | O(1) |
