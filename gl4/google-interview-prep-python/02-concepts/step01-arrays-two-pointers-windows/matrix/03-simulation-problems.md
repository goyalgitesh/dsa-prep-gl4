# Simulation Problems

## Problem 1: Walking Robot Simulation (LC 874)

**Problem**: A robot starts at (0,0) facing north. Given commands (turn left, turn right, move forward k steps) and obstacles, find the maximum squared Euclidean distance from origin.

**Approach**: Simulate movement step by step. Use a HashSet of obstacles for O(1) lookup. Move one step at a time to detect obstacles.

**Key Insight**: Encode obstacle coordinates as a single value (e.g., `x * 60001 + y` or use a `set` of `(x, y)` tuples). Move one unit at a time, not k units at once.

```python
class Solution:
    def robotSim(self, commands: list[int], obstacles: list[list[int]]) -> int:
        # Directions: North, East, South, West
        dx = [0, 1, 0, -1]
        dy = [1, 0, -1, 0]
        direction = 0  # Start facing North

        obs = {(o[0], o[1]) for o in obstacles}   # set of tuples gives O(1) lookup

        x = y = max_dist = 0

        for cmd in commands:
            if cmd == -1:
                direction = (direction + 1) % 4  # Turn right
            elif cmd == -2:
                direction = (direction + 3) % 4  # Turn left
            else:
                # Move forward cmd steps, one at a time
                for _ in range(cmd):
                    nx = x + dx[direction]
                    ny = y + dy[direction]
                    if (nx, ny) in obs:
                        break
                    x, y = nx, ny
                    max_dist = max(max_dist, x * x + y * y)
        return max_dist
```

**Complexity**: O(N * max_steps + K) where N = commands, K = obstacles.

---

## Problem 2: Max Increase to Keep City Skyline (LC 807)

**Problem**: Given an n x n grid of building heights, find the maximum total increase possible without changing the skyline from any direction.

**Approach**: For each building at (i,j), the max height it can reach is min(max of row i, max of col j). The answer is the sum of all increases.

**Key Insight**: The skyline from north/south is determined by column maximums; from east/west by row maximums. A building can grow up to the minimum of these two constraints.

```python
class Solution:
    def maxIncreaseKeepingSkyline(self, grid: list[list[int]]) -> int:
        n = len(grid)
        row_max = [0] * n
        col_max = [0] * n

        for i in range(n):
            for j in range(n):
                row_max[i] = max(row_max[i], grid[i][j])
                col_max[j] = max(col_max[j], grid[i][j])

        total_increase = 0
        for i in range(n):
            for j in range(n):
                total_increase += min(row_max[i], col_max[j]) - grid[i][j]
        return total_increase
```

**Complexity**: O(n^2) time, O(n) space.

---

## Problem 3: Magic Squares In Grid (LC 840)

**Problem**: A 3x3 magic square contains distinct numbers 1-9 where every row, column, and both diagonals sum to 15. Count 3x3 magic squares in the grid.

**Approach**: For each possible 3x3 subgrid, verify: (1) contains exactly 1-9, (2) all rows, columns, diagonals sum to 15.

**Key Insight**: The center must be 5 (since each row/col/diagonal through center must sum to 15, and 1+2+...+9 = 45). Quick rejection: if center is not 5, skip.

```python
class Solution:
    def numMagicSquaresInside(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        count = 0

        for i in range(m - 2):
            for j in range(n - 2):
                if self._is_magic(grid, i, j):
                    count += 1
        return count

    def _is_magic(self, grid: list[list[int]], r: int, c: int) -> bool:
        # Quick check: center must be 5
        if grid[r + 1][c + 1] != 5:
            return False

        # Check all values are 1-9 and distinct
        seen = [False] * 10
        for i in range(r, r + 3):
            for j in range(c, c + 3):
                v = grid[i][j]
                if v < 1 or v > 9 or seen[v]:
                    return False
                seen[v] = True

        # Check rows, cols, diagonals sum to 15
        for i in range(3):
            if grid[r + i][c] + grid[r + i][c + 1] + grid[r + i][c + 2] != 15:
                return False
            if grid[r][c + i] + grid[r + 1][c + i] + grid[r + 2][c + i] != 15:
                return False
        if grid[r][c] + grid[r + 1][c + 1] + grid[r + 2][c + 2] != 15:
            return False
        if grid[r][c + 2] + grid[r + 1][c + 1] + grid[r + 2][c] != 15:
            return False

        return True
```

**Complexity**: O(m*n) time (constant work per 3x3 check), O(1) space.

---

## Problem 4: Count Unguarded Cells (LC 2257)

**Problem**: Given an m x n grid with guards and walls, count cells that are not guarded. Guards can see in 4 cardinal directions until blocked by a wall or another guard.

**Approach**: For each guard, mark all visible cells in 4 directions. A cell is visible if there is no wall or guard between it and the guard in a straight line.

**Key Insight**: Simulate each guard's line of sight. Use a grid to mark states: 0=unguarded, 1=guard, 2=wall, 3=guarded. Process each guard's 4 rays.

```python
class Solution:
    def countUnguarded(self, m: int, n: int, guards: list[list[int]], walls: list[list[int]]) -> int:
        grid = [[0] * n for _ in range(m)]

        # Mark guards and walls
        for g in guards:
            grid[g[0]][g[1]] = 1  # guard
        for w in walls:
            grid[w[0]][w[1]] = 2  # wall

        dx = [-1, 1, 0, 0]
        dy = [0, 0, -1, 1]

        # For each guard, cast rays in 4 directions
        for g in guards:
            for d in range(4):
                r = g[0] + dx[d]
                c = g[1] + dy[d]
                while 0 <= r < m and 0 <= c < n:
                    if grid[r][c] == 1 or grid[r][c] == 2:
                        break  # blocked
                    grid[r][c] = 3  # guarded
                    r += dx[d]
                    c += dy[d]

        # Count unguarded cells (value 0)
        return sum(row.count(0) for row in grid)
```

**Complexity**: O(m*n + G*(m+n)) time where G = number of guards, O(m*n) space.

---

## Problem 5: Minimum Absolute Difference in Sliding Submatrix

**Problem**: Given a matrix and submatrix size k, for each k x k submatrix find the minimum absolute difference between any two elements, then return the result matrix.

**Approach**: For each top-left corner of a k x k submatrix, collect all elements, sort them, and find the minimum adjacent difference (since min abs diff in a sorted array is always between adjacent elements).

**Key Insight**: After sorting the k^2 elements, the minimum absolute difference must occur between consecutive elements. This reduces the problem from O(k^4) pairwise comparisons to O(k^2 log k).

```python
class Solution:
    def minAbsDiff(self, mat: list[list[int]], k: int) -> list[list[int]]:
        m, n = len(mat), len(mat[0])
        rows, cols = m - k + 1, n - k + 1
        result = [[0] * cols for _ in range(rows)]

        for i in range(rows):
            for j in range(cols):
                # Collect all elements in k x k submatrix
                elements = []
                for r in range(i, i + k):
                    for c in range(j, j + k):
                        elements.append(mat[r][c])

                elements.sort()

                min_diff = float('inf')
                for idx in range(1, len(elements)):
                    min_diff = min(min_diff, elements[idx] - elements[idx - 1])

                result[i][j] = min_diff
        return result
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

```python
class Solution:
    def gameOfLife(self, board: list[list[int]]) -> None:
        m, n = len(board), len(board[0])
        dx = [-1, -1, -1, 0, 0, 1, 1, 1]
        dy = [-1, 0, 1, -1, 1, -1, 0, 1]

        for i in range(m):
            for j in range(n):
                live_neighbors = 0
                for d in range(8):
                    ni, nj = i + dx[d], j + dy[d]
                    if 0 <= ni < m and 0 <= nj < n:
                        live_neighbors += board[ni][nj] & 1  # current state

                alive = board[i][j] & 1
                if alive:
                    # Survives with 2 or 3 neighbors
                    if live_neighbors == 2 or live_neighbors == 3:
                        board[i][j] = 3  # 11: alive -> alive
                    # else stays 1 (01: alive -> dead)
                else:
                    # Becomes alive with exactly 3 neighbors
                    if live_neighbors == 3:
                        board[i][j] = 2  # 10: dead -> alive
                    # else stays 0 (00: dead -> dead)

        # Extract next state
        for i in range(m):
            for j in range(n):
                board[i][j] >>= 1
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
