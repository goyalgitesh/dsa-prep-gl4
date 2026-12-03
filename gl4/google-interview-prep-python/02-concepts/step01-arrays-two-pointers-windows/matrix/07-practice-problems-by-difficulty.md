# Practice Problems by Difficulty

## Tier 1: Warm-Up (Easy)

These problems build foundational matrix manipulation skills.

| # | Problem | LC # | Key Skill |
|---|---------|------|-----------|
| 1 | Transpose Matrix | 867 | Basic row/col swap |
| 2 | Flipping an Image | 832 | Row reversal + bit flip |
| 3 | Reshape the Matrix | 566 | Index mapping between shapes |
| 4 | Toeplitz Matrix | 766 | Diagonal property check |
| 5 | Matrix Diagonal Sum | 1572 | Diagonal indexing |

### Quick Notes

**Transpose Matrix (LC 867)**: For non-square matrix, create new m x n -> n x m matrix. `result[j][i] = matrix[i][j]`.

**Flipping an Image (LC 832)**: Reverse each row, then toggle each bit. Can combine: if symmetric positions are equal, flip both; if different, leave both.

**Toeplitz Matrix (LC 766)**: Every element must equal its top-left neighbor: `matrix[i][j] == matrix[i-1][j-1]` for all valid i,j.

---

## Tier 2: Core Interview (Medium)

These are frequently asked in interviews and test multiple techniques.

| # | Problem | LC # | Key Skill |
|---|---------|------|-----------|
| 6 | Spiral Matrix | 54 | Four-boundary traversal |
| 7 | Rotate Image | 48 | Transpose + reverse |
| 8 | Set Matrix Zeroes | 73 | In-place marker technique |
| 9 | Game of Life | 289 | Bit encoding for state |
| 10 | Diagonal Traverse | 498 | Anti-diagonal grouping |
| 11 | Maximal Square | 221 | DP on 2D grid |
| 12 | Count Square Submatrices | 1277 | DP counting |
| 13 | Where Will the Ball Fall | 1706 | Column-by-column simulation |
| 14 | Minimum Path Sum | 64 | Basic 2D DP |
| 15 | Search a 2D Matrix II | 240 | Staircase search |

### Quick Notes

**Where Will the Ball Fall (LC 1706)**: For each ball, simulate falling through each row. A ball gets stuck if adjacent cell in the direction has opposite diagonal. Track column position row by row.

**Search a 2D Matrix II (LC 240)**: Start at top-right corner. If target < current, move left. If target > current, move down. O(m + n) time.

**Minimum Path Sum (LC 64)**: `dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])`. Can optimize to O(n) space.

---

## Tier 3: Advanced Interview (Medium-Hard)

These problems combine matrix techniques with other algorithms.

| # | Problem | LC # | Key Skill |
|---|---------|------|-----------|
| 16 | Maximal Rectangle | 85 | Histogram + monotonic stack |
| 17 | Largest Submatrix with Rearrangements | 1727 | Sort heights per row |
| 18 | Largest 1-Bordered Square | 1139 | Consecutive-1s precompute |
| 19 | Minimum Area Rectangle | 939 | Point set + diagonal check |
| 20 | Rectangle Area II | 850 | Sweep line + coordinate compression |

### Quick Notes

**Maximal Rectangle (LC 85)**: Build histogram heights per row. For each row, apply "largest rectangle in histogram" with monotonic stack. O(m*n) total.

**Rectangle Area II (LC 850)**: Sweep line from left to right. Events at rectangle left/right edges. Maintain covered y-intervals with a segment tree or count array. O(n^2) or O(n log n).

---

## Tier 4: Challenge (Hard)

These are less common but excellent for deep understanding.

| # | Problem | LC # | Key Skill |
|---|---------|------|-----------|
| 21 | Stamping the Grid | 2132 | 2D prefix sum + difference array |
| 22 | Maximum Number of Visible Points | 1610 | atan2 + circular sliding window |
| 23 | Shortest Path in Grid with Obstacles | 1293 | BFS with state (row, col, k) |
| 24 | Largest Magic Square | 1895 | Prefix sums + brute force |
| 25 | Escape a Large Maze | 1036 | BFS with bounded exploration |

### Quick Notes

**Stamping the Grid (LC 2132)**: Check where stamps can be placed using 2D prefix sum (region must have no blocked cells). Then use 2D difference array to mark stamped regions. Finally verify all unblocked cells are covered.

**Shortest Path with Obstacles (LC 1293)**: BFS on state (row, col, obstacles_remaining). Visit same cell with different remaining obstacles as different states. O(m * n * k) time.

**Escape a Large Maze (LC 1036)**: Grid is 10^6 x 10^6 but only 200 blocked cells. Key insight: if BFS from source explores more cells than the blocked cells could possibly enclose (bounded by n*(n-1)/2 for n blocked cells), then source is not trapped.

---

## Study Plan

### Week 1: Fundamentals
- Days 1-2: Tier 1 problems (warm-up)
- Days 3-5: Tier 2 problems 6-10 (traversal and transformation)

### Week 2: DP and Submatrix
- Days 1-3: Tier 2 problems 11-15 (DP-based)
- Days 4-5: Tier 3 problems 16-18 (advanced submatrix)

### Week 3: Geometry and Advanced
- Days 1-2: Tier 3 problems 19-20 (geometry)
- Days 3-5: Tier 4 problems (challenge level)

### Key Patterns to Drill

1. **Write spiral traversal from memory** - should take < 5 minutes
2. **Rotation in-place** - both transpose+reverse and layer-rotation methods
3. **2D prefix sum** - build and query without bugs
4. **Histogram to maximal rectangle** - this pattern appears in many variations
5. **Direction arrays** - write 4-dir and 8-dir without thinking
