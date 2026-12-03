# Day 11 (Sat Aug 22) — Grid BFS/DFS — 9 problems (weekend)

Concepts: `concepts/graphs/`, `concepts/graph-master-framework/`

**Warm-up (10 min):** re-derive LC 987 vertical order from memory. The sort key is `(col, row, value)`.

**Today's plan.** A grid is a graph. The edges are the four neighbour cells. You write one
flood fill and one multi-source BFS. The other seven problems are small changes on those two.

---

## The one flood-fill template

Write this from memory before problem 1. Every grid problem today starts from it.

```java
// The four moves: up, down, left, right.
static final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

// The eight moves: the four above plus the four diagonals.
static final int[][] DIRECTIONS_8 = {{-1, -1}, {-1, 0}, {-1, 1}, {0, -1},
                                     {0, 1},   {1, -1}, {1, 0},  {1, 1}};

int numRows = 0;
int numCols = 0;

// One in-bounds helper. Never inline this test four times.
boolean inBounds(int row, int col) {
    return row >= 0 && row < numRows && col >= 0 && col < numCols;
}

void floodFill(char[][] grid, int row, int col) {
    if (!inBounds(row, col)) return;      // bounds first
    if (grid[row][col] != '1') return;    // then the cell value
    grid[row][col] = '#';                 // mark on entry
    for (int[] step : DIRECTIONS_4) {
        floodFill(grid, row + step[0], col + step[1]);
    }
}
```

Three rules. Every grid bug breaks one of them.

1. Check bounds before reading the cell. The other order reads outside the grid.
2. Mark on entry for DFS. Mark on push for BFS. Never mark on pop.
3. Recursion depth is at most `numRows * numCols`. At 300 by 300 that is safe.

## The one multi-source BFS template

The whole trick is the seeding. Push every source into the queue **before** the loop starts.
BFS then gives the distance to the nearest source for every cell, in one pass.

```java
Queue<int[]> frontier = new ArrayDeque<>();
for (each source cell) { mark it; frontier.offer(source); }
```

Two flavours of the loop.

```java
// Flavour 1 — count levels. Use it when the answer is "how many steps in total".
int steps = 0;
while (!frontier.isEmpty()) {
    int cellsInThisLevel = frontier.size();     // freeze the level size
    while (cellsInThisLevel-- > 0) {
        int[] cell = frontier.poll();
        int row = cell[0], col = cell[1];
        // push every valid unvisited neighbour, marking on push
    }
    ++steps;
}

// Flavour 2 — fill a distance grid. Use it when the answer is per cell.
// distance == -1 doubles as the visited marker.
while (!frontier.isEmpty()) {
    int[] cell = frontier.poll();
    int row = cell[0], col = cell[1];
    // for each unvisited neighbour: distance[next] = distance[current] + 1, then push
}
```

Pick BFS when the edges are unweighted and you need a shortest path. Pick DFS when you only
need connectivity or area. DFS is shorter to write.

---

## Q1. Counting separate islands in a satellite scan · LC 200 — Number of Islands

**The problem (as an interviewer would say it)**
A satellite gives you a black-and-white bitmap of an ocean region. A `1` means land, a `0`
means water. Two land cells belong to the same island if they touch up, down, left or right.
Diagonal contact does not count. Report how many separate islands the bitmap contains.

**Input / Output**
- Input: `grid`, a 2-D array of the characters `'1'` and `'0'`
- Output: the number of connected groups of `'1'`
- Constraints: 1 <= rows, cols <= 300, characters are only `'0'` or `'1'`

**Example**
```
Input:  1 1 0
        1 0 0
        0 0 1
Output: 2
Why:    three cells in the top-left form one island, the lone bottom-right cell forms another.
```

**How to recognise it (under 2 minutes)**
- "How many separate groups" -> count connected components.
- No distance or step count is asked -> DFS, not BFS.
- Touching means up, down, left, right -> `DIRECTIONS_4`, not `DIRECTIONS_8`.
- Cells are characters `'1'`, not integers. LC 695 uses integers.

**The idea in plain words**
Walk the grid cell by cell. When you meet land you have never seen, you found a new island.
Add one to the count. Then sink that whole island so no later cell can count it again.
Sinking means flood filling the component and turning every `'1'` in it into `'0'`.
After the sweep, the counter holds the number of islands.

*Key insight:* the counter increases only on the first cell of each island. The flood fill
guarantees that every other cell of that island is already water when the scan reaches it.

**Approach step by step**
1. Set `islands = 0`.
2. Loop over every cell of the grid.
3. If the cell is `'1'`, add one to `islands` and flood fill from it.
4. The flood fill writes `'0'` over every connected `'1'`.
5. Return `islands`.

**Complexity**
- Time: O(rows * cols) because every cell is entered at most once across all fills.
- Space: O(rows * cols) because a snake-shaped island makes the recursion that deep.

**Edge cases to say out loud**
- Empty grid or empty first row -> 0.
- All water -> 0. All land -> 1.
- A single cell `[["1"]]` -> 1.
- One row or one column still works, no special case needed.
- Diagonal contact does not join islands. Confirm that with the interviewer.
- Overwriting the input is the cheapest visited set. Ask whether mutation is allowed.

**Java solution**
```java
class Solution {
    private static final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    private int numRows = 0;
    private int numCols = 0;

    private boolean inBounds(int row, int col) {
        return row >= 0 && row < numRows && col >= 0 && col < numCols;
    }

    // Turns the whole island containing (row, col) into water.
    private void sinkIsland(char[][] grid, int row, int col) {
        if (!inBounds(row, col)) return;      // bounds first
        if (grid[row][col] != '1') return;    // then the cell value
        grid[row][col] = '0';                 // mark on entry, so no visited grid is needed
        for (int[] step : DIRECTIONS_4) {
            sinkIsland(grid, row + step[0], col + step[1]);
        }
    }

    public int numIslands(char[][] grid) {
        if (grid.length == 0 || grid[0].length == 0) return 0;
        numRows = grid.length;
        numCols = grid[0].length;

        int islands = 0;
        for (int row = 0; row < numRows; ++row) {
            for (int col = 0; col < numCols; ++col) {
                if (grid[row][col] == '1') {   // land we have never reached
                    ++islands;
                    sinkIsland(grid, row, col);
                }
            }
        }
        return islands;
    }
}
```

**State-wise dry run**
Input:
```
row0:  1 1 0
row1:  1 0 0
row2:  0 0 1
```

| Step | Call | Cell value | Recursion stack | Cell marked | islands | What happened |
|---|---|---|---|---|---|---|
| 1 | scan reaches (0,0) | 1 | empty | – | 0 -> 1 | New island, start the fill |
| 2 | sink(0,0) | 1 | (0,0) | (0,0) -> 0 | 1 | Marked, now try down |
| 3 | sink(1,0) | 1 | (0,0), (1,0) | (1,0) -> 0 | 1 | Marked, its neighbours are water or outside |
| 4 | back in sink(0,0) | – | (0,0) | – | 1 | Down finished, now try right |
| 5 | sink(0,1) | 1 | (0,0), (0,1) | (0,1) -> 0 | 1 | Marked, its neighbours are water or outside |
| 6 | fill returns | – | empty | – | 1 | Island of 3 cells is fully sunk |
| 7 | scan (0,1) through (2,1) | all 0 | empty | – | 1 | Every cell already water, skipped |
| 8 | scan reaches (2,2) | 1 | empty | – | 1 -> 2 | Second island found |
| 9 | sink(2,2) | 1 | (2,2) | (2,2) -> 0 | 2 | Lone cell, fill stops at once |
| 10 | scan ends | – | empty | – | 2 | No land left in the grid |

Answer: **2**. The counter moved only at steps 1 and 8, once per island.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 695 — Max Area of Island**: the fill returns a size instead of returning nothing.
- **LC 130 — Surrounded Regions**: fill from the border and invert the marking.
- **LC 1254 — Number of Closed Islands**: kill the border components first, then count.
- **LC 305 — Number of Islands II**: land is added one cell at a time, so use union-find.

---

## Q2. Largest single landmass in the same scan · LC 695 — Max Area of Island

**The problem (as an interviewer would say it)**
Same satellite bitmap, but here land is the integer `1` and water is the integer `0`. You are
planning a survey and need the biggest island. Report the number of cells in the largest
connected group of land. Report 0 if there is no land at all.

**Input / Output**
- Input: `grid`, a 2-D array of the integers 0 and 1
- Output: the cell count of the largest connected group of 1s
- Constraints: 1 <= rows, cols <= 50, values are 0 or 1

**Example**
```
Input:  1 1 0
        1 0 0
        0 0 1
Output: 3
Why:    the top-left island holds three cells, the other holds one.
```

**How to recognise it (under 2 minutes)**
- "Largest" plus "connected group" -> flood fill that reports a size.
- Same scan as LC 200. Only the return type of the fill changes.
- Values are integers here. Copying LC 200's `'1'` comparison is the classic bug.

**The idea in plain words**
Use the same scan and the same fill. Make the fill return a number instead of returning
nothing. A cell that is water or outside contributes 0. A land cell contributes itself plus
whatever its four neighbours report. Keep the largest number any fill ever returned.

**Approach step by step**
1. Set `bestArea = 0`.
2. Loop over every cell.
3. If the cell is 1, run the fill and keep the larger of `bestArea` and the returned size.
4. Inside the fill, mark the cell before recursing, then return `1 + the four child sizes`.
5. Return `bestArea`.

**Complexity**
- Time: O(rows * cols) because each cell is entered at most once.
- Space: O(rows * cols) for the recursion stack in the worst shape.

**Edge cases to say out loud**
- No land at all -> 0, so start `bestArea` at 0 and not at `Integer.MIN_VALUE`.
- The whole grid is land -> `rows * cols`.
- A single cell of land -> 1.
- Mark before recursing. Marking after the loop counts the same cell twice.
- Values are `int` here and `char` in LC 200.

**Java solution**
```java
class Solution {
    private static final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    private int numRows = 0;
    private int numCols = 0;

    private boolean inBounds(int row, int col) {
        return row >= 0 && row < numRows && col >= 0 && col < numCols;
    }

    // Same fill as LC 200, but it reports how many cells it swallowed.
    private int islandArea(int[][] grid, int row, int col) {
        if (!inBounds(row, col)) return 0;
        if (grid[row][col] != 1) return 0;

        grid[row][col] = 0;               // mark BEFORE recursing
        int area = 1;                     // this cell
        for (int[] step : DIRECTIONS_4) {
            area += islandArea(grid, row + step[0], col + step[1]);
        }
        return area;
    }

    public int maxAreaOfIsland(int[][] grid) {
        numRows = grid.length;
        numCols = grid[0].length;

        int bestArea = 0;
        for (int row = 0; row < numRows; ++row) {
            for (int col = 0; col < numCols; ++col) {
                if (grid[row][col] == 1) {
                    bestArea = Math.max(bestArea, islandArea(grid, row, col));
                }
            }
        }
        return bestArea;
    }
}
```

**State-wise dry run**
Input:
```
row0:  1 1 0
row1:  1 0 0
row2:  0 0 1
```

| Step | Call | Cell value | Recursion stack | Returns | bestArea | What happened |
|---|---|---|---|---|---|---|
| 1 | area(0,0) | 1 | (0,0) | pending | 0 | Marked, running total is 1 |
| 2 | area(-1,0) | outside | (0,0) | 0 | 0 | Off the grid, contributes nothing |
| 3 | area(1,0) | 1 | (0,0), (1,0) | 1 | 0 | Marked, all four of its neighbours give 0 |
| 4 | area(0,-1) | outside | (0,0) | 0 | 0 | Off the grid |
| 5 | area(0,1) | 1 | (0,0), (0,1) | 1 | 0 | Marked, all four of its neighbours give 0 |
| 6 | area(0,0) finishes | – | empty | 3 | 3 | 1 + 0 + 1 + 0 + 1 |
| 7 | scan reaches (2,2) | 1 | (2,2) | 1 | 3 | Lone cell, 1 does not beat 3 |
| 8 | scan ends | – | empty | – | 3 | No land left |

Answer: **3**. Step 6 is the row that produced the answer.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 827 — Making A Large Island**: label each island with an id and store `id -> size`.
  For every `0`, add up the sizes of the distinct neighbouring ids and add 1.
- **LC 1020 — Number of Enclaves**: sum the land that the border fill never reached.
- **LC 1254 — Number of Closed Islands**: count, rather than measure, the survivors.

---

## Q3. Marking the fenced-in plots on a map · LC 130 — Surrounded Regions

**The problem (as an interviewer would say it)**
A land map is a grid of `'X'` for wall and `'O'` for open ground. Open ground that can reach
the outside of the map through other open ground is safe. Open ground with walls on every
escape route is fenced in. Rewrite every fenced-in `'O'` as `'X'`. Change the map in place.

**Input / Output**
- Input: `board`, a 2-D array of the characters `'X'` and `'O'`
- Output: nothing. `board` is modified in place.
- Constraints: 1 <= rows, cols <= 200, characters are only `'X'` or `'O'`

**Example**
```
Input:   X X X X          Output:  X X X X
         X O O X                   X X X X
         X X O X                   X X X X
         X O X X                   X O X X
Why:     the three inner O cells cannot reach the outside, so they are captured.
         The O at the bottom edge is already outside, so it survives.
```

**How to recognise it (under 2 minutes)**
- "Not touching the border" -> do not test enclosure from the inside.
- Proving a cell cannot escape is expensive. Proving a cell can escape is one fill.
- Return type is `void` -> mutate the board, do not build a new one.
- Two symbols are not enough during the work, so you need a third.

**The idea in plain words**
Turn the question around. Instead of finding cells that are trapped, find cells that are free.
A cell is free exactly when it connects to an `'O'` sitting on the border. So flood fill from
every border `'O'` and paint everything you reach with a third symbol, `'#'`.

That is the border-first idea. After the fills, every `'O'` still spelled `'O'` was never
reached from the border, which means it is fenced in. One sweep finishes the job. Turn `'#'`
back into `'O'` and turn everything else into `'X'`.

*Key insight:* the third symbol is mandatory. With only `'X'` and `'O'` you cannot tell a
proven-safe `'O'` from an `'O'` you have not visited yet.

**Approach step by step**
1. Walk the left and right columns. Flood fill from every `'O'` you find.
2. Walk the top and bottom rows. Flood fill from every `'O'` you find.
3. Each fill paints connected `'O'` cells as `'#'`.
4. Sweep the whole board once: `'#'` becomes `'O'`, everything else becomes `'X'`.

**Complexity**
- Time: O(rows * cols) because each cell is painted at most once and swept once.
- Space: O(rows * cols) for the recursion stack. No second grid is allocated.

**Edge cases to say out loud**
- Every cell is on the border when rows <= 2 or cols <= 2 -> nothing is ever captured.
- All `'X'` -> unchanged. All `'O'` -> unchanged, since all of it is border-connected.
- Corner cells are visited by both loops. The `!= 'O'` guard makes the second visit free.
- A single row or a single column -> nothing is captured.
- Do not return a new board. The signature is `void`.

**Java solution**
```java
class Solution {
    private static final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    private int numRows = 0;
    private int numCols = 0;

    private boolean inBounds(int row, int col) {
        return row >= 0 && row < numRows && col >= 0 && col < numCols;
    }

    // Paints every 'O' reachable from (row, col) as '#', meaning "proven to reach outside".
    private void markReachableFromBorder(char[][] board, int row, int col) {
        if (!inBounds(row, col)) return;
        if (board[row][col] != 'O') return;

        board[row][col] = '#';            // the third symbol
        for (int[] step : DIRECTIONS_4) {
            markReachableFromBorder(board, row + step[0], col + step[1]);
        }
    }

    public void solve(char[][] board) {
        if (board.length == 0 || board[0].length == 0) return;
        numRows = board.length;
        numCols = board[0].length;

        // Seed only from the border.
        for (int row = 0; row < numRows; ++row) {
            markReachableFromBorder(board, row, 0);
            markReachableFromBorder(board, row, numCols - 1);
        }
        for (int col = 0; col < numCols; ++col) {
            markReachableFromBorder(board, 0, col);
            markReachableFromBorder(board, numRows - 1, col);
        }

        // '#' was safe. Every remaining 'O' was fenced in.
        for (char[] boardRow : board) {
            for (int c = 0; c < boardRow.length; ++c) {
                boardRow[c] = (boardRow[c] == '#') ? 'O' : 'X';
            }
        }
    }
}
```

**State-wise dry run**
Input:
```
row0:  X X X X
row1:  X O O X
row2:  X X O X
row3:  X O X X
```

| Step | Border cell examined | Value | Action | Cells painted `#` | What happened |
|---|---|---|---|---|---|
| 1 | left column (0,0) to (3,0) | all X | no fill | none | No open ground on the left edge |
| 2 | right column (0,3) to (3,3) | all X | no fill | none | No open ground on the right edge |
| 3 | top row (0,0) to (0,3) | all X | no fill | none | No open ground on the top edge |
| 4 | bottom row (3,0) | X | no fill | none | Not open ground |
| 5 | bottom row (3,1) | O | start fill | (3,1) | Sits on the border, so it is safe |
| 6 | neighbours of (3,1) | (2,1)=X, (3,0)=X, (3,2)=X | stop | (3,1) | Fill cannot spread anywhere |
| 7 | bottom row (3,2), (3,3) | X | no fill | (3,1) | Not open ground |
| 8 | final sweep | – | `#` to O, rest to X | – | (1,1), (1,2), (2,2) were never reached |

Answer: the board becomes
```
X X X X
X X X X
X X X X
X O X X
```
Only `(3,1)` survived, because it is the only `'O'` the border fill ever reached.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1254 — Number of Closed Islands**: same border fill, then count the leftover groups.
  Careful, `0` means land in that problem.
- **LC 1020 — Number of Enclaves**: same border fill, then sum the leftover land cells.
- **LC 417 — Pacific Atlantic Water Flow**: the same inversion, run twice, then intersect.

---

### 45-min SIM — do this one as a full timed interview

Clarify, then give examples, then state the approach and the complexity out loud before you
type. Code it, dry run the given example, then sweep the edge cases. Set a timer. Stop at
45:00 in whatever state you are in and log the verdict in `PROGRESS.md`.

## Q4. Rain that reaches both coasts · LC 417 — Pacific Atlantic Water Flow

**The problem (as an interviewer would say it)**
You have an elevation map of an island. Water on a cell can move to a neighbouring cell if
that neighbour is at the same height or lower. The top edge and the left edge touch the
Pacific. The bottom edge and the right edge touch the Atlantic. List every cell from which
rain can reach both oceans.

**Input / Output**
- Input: `heights`, a 2-D array of non-negative integers
- Output: a list of `[row, col]` pairs, in any order
- Constraints: 1 <= rows, cols <= 200, heights up to 100000

**Example**
```
Input:  1 2 3
        8 9 4
        7 6 5
Output: [[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]]     (7 cells, any order)
Why:    the heights spiral upward, so only the top-left corner and its right neighbour
        fail to drain to the Atlantic.
```

**How to recognise it (under 2 minutes)**
- "Reaches both X and Y" -> two separate reachability floods, then an intersection.
- Simulating downhill from every cell repeats work and is far too slow.
- Reverse the flow instead: start at the ocean and climb uphill.
- Equal heights flow in both directions, so the climb test is `>=` and not `>`.

**The idea in plain words**
Water flows downhill. So a cell drains into the ocean exactly when the ocean can climb back
up to it. Start from the cells that already touch the Pacific. Walk to any neighbour that is
at the same height or higher. Mark everything you touch. That set is every cell that
drains to the Pacific. Do the same from the Atlantic edges into a second set. The answer is
the cells present in both sets.

*Key insight:* one forward simulation per cell is quadratic. Two reverse floods are linear,
because each cell is marked at most once per ocean.

**Approach step by step**
1. Make two boolean grids, `reachesPacific` and `reachesAtlantic`.
2. Climb from every cell in row 0 and column 0 into `reachesPacific`.
3. Climb from every cell in the last row and last column into `reachesAtlantic`.
4. The climb steps to a neighbour only when the neighbour is at least as high.
5. Collect every cell marked in both grids.

**Complexity**
- Time: O(rows * cols) because each cell is marked at most once per ocean.
- Space: O(rows * cols) for the two boolean grids and the recursion stack.

**Edge cases to say out loud**
- The corners `(0, cols-1)` and `(rows-1, 0)` touch both oceans, so they are always in.
- A single cell -> `[[0,0]]`.
- A single row or a single column -> every cell qualifies.
- All heights equal -> every cell qualifies. The visited check is what stops the loop.
- Output order is not specified, so do not sort.

**Java solution**
```java
class Solution {
    private static final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    private int numRows = 0;
    private int numCols = 0;

    private boolean inBounds(int row, int col) {
        return row >= 0 && row < numRows && col >= 0 && col < numCols;
    }

    // Walks UPHILL from an ocean-side cell. Everything reached drains back to that ocean.
    private void climbFrom(int[][] heights, boolean[][] reached, int row, int col) {
        if (reached[row][col]) return;
        reached[row][col] = true;                    // mark on entry

        for (int[] step : DIRECTIONS_4) {
            int nextRow = row + step[0];
            int nextCol = col + step[1];
            if (!inBounds(nextRow, nextCol)) continue;
            // The neighbour drains into us only if it is at least as high as we are.
            if (heights[nextRow][nextCol] < heights[row][col]) continue;
            climbFrom(heights, reached, nextRow, nextCol);
        }
    }

    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        numRows = heights.length;
        numCols = heights[0].length;

        boolean[][] reachesPacific = new boolean[numRows][numCols];
        boolean[][] reachesAtlantic = new boolean[numRows][numCols];

        for (int row = 0; row < numRows; ++row) {
            climbFrom(heights, reachesPacific, row, 0);                 // left edge
            climbFrom(heights, reachesAtlantic, row, numCols - 1);      // right edge
        }
        for (int col = 0; col < numCols; ++col) {
            climbFrom(heights, reachesPacific, 0, col);                 // top edge
            climbFrom(heights, reachesAtlantic, numRows - 1, col);      // bottom edge
        }

        List<List<Integer>> answer = new ArrayList<>();
        for (int row = 0; row < numRows; ++row) {
            for (int col = 0; col < numCols; ++col) {
                if (reachesPacific[row][col] && reachesAtlantic[row][col]) {
                    answer.add(List.of(row, col));
                }
            }
        }
        return answer;
    }
}
```

**State-wise dry run**
Input:
```
        col0  col1  col2
row0:     1     2     3
row1:     8     9     4
row2:     7     6     5
```

Pass 1, the Pacific climb. Seeds are the left column then the top row.

| Step | Call | Height | Recursion stack | Marked so far | What happened |
|---|---|---|---|---|---|
| 1 | climb(0,0) | 1 | (0,0) | (0,0) | Left-edge seed |
| 2 | climb(1,0) | 8 | (0,0), (1,0) | +(1,0) | 8 >= 1, so it drains down into us |
| 3 | climb(1,1) | 9 | (0,0), (1,0), (1,1) | +(1,1) | 9 >= 8, dead end after this |
| 4 | climb(0,1) | 2 | (0,0), (0,1) | +(0,1) | Back at (0,0), 2 >= 1 |
| 5 | climb(0,2) | 3 | (0,0), (0,1), (0,2) | +(0,2) | 3 >= 2 |
| 6 | climb(1,2) | 4 | ... , (1,2) | +(1,2) | 4 >= 3 |
| 7 | climb(2,2) | 5 | ... , (2,2) | +(2,2) | 5 >= 4 |
| 8 | climb(2,1) | 6 | ... , (2,1) | +(2,1) | 6 >= 5 |
| 9 | climb(2,0) | 7 | ... , (2,0) | +(2,0) | 7 >= 6, all 9 cells now marked |
| 10 | remaining seeds | – | empty | 9 cells | Already visited, they return at once |

Pass 2, the Atlantic climb. Seeds are the right column then the bottom row.

| Step | Call | Height | Recursion stack | Marked so far | What happened |
|---|---|---|---|---|---|
| 1 | climb(0,2) | 3 | (0,2) | (0,2) | Right-edge seed |
| 2 | climb(1,2) | 4 | (0,2), (1,2) | +(1,2) | 4 >= 3 |
| 3 | climb(2,2) | 5 | ... , (2,2) | +(2,2) | 5 >= 4 |
| 4 | climb(2,1) | 6 | ... , (2,1) | +(2,1) | 6 >= 5 |
| 5 | climb(1,1) | 9 | ... , (1,1) | +(1,1) | 9 >= 6, dead end after this |
| 6 | climb(2,0) | 7 | ... , (2,0) | +(2,0) | 7 >= 6 |
| 7 | climb(1,0) | 8 | ... , (1,0) | +(1,0) | 8 >= 7 |
| 8 | (0,0) tested | 1 | ... | unchanged | 1 < 8, so it cannot drain into (1,0) |
| 9 | (0,1) tested from (0,2) | 2 | (0,2) | unchanged | 2 < 3, so it never joins |
| 10 | remaining seeds | – | empty | 7 cells | Already visited |

| Cell | reachesPacific | reachesAtlantic | In the answer |
|---|---|---|---|
| (0,0) | yes | no | no |
| (0,1) | yes | no | no |
| (0,2) | yes | yes | yes |
| (1,0) | yes | yes | yes |
| (1,1) | yes | yes | yes |
| (1,2) | yes | yes | yes |
| (2,0) | yes | yes | yes |
| (2,1) | yes | yes | yes |
| (2,2) | yes | yes | yes |

Answer: **7 cells** — `(0,2), (1,0), (1,1), (1,2), (2,0), (2,1), (2,2)`. Only the two low cells
in the top-left fail the Atlantic climb.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 934 — Shortest Bridge**: one seed set instead of two, and BFS to measure distance.
- **LC 1020 — Number of Enclaves**: one border flood, then sum what it missed.
- **LC 1254 — Number of Closed Islands**: one border flood, then count what it missed.

---

## Q5. Spoilage spreading through a crate of fruit · LC 994 — Rotting Oranges

**The problem (as an interviewer would say it)**
A crate holds oranges in a grid. `0` is an empty slot, `1` is a fresh orange, `2` is a rotten
orange. Every minute, each rotten orange spoils the fresh oranges directly above, below, left
and right of it. All rotten oranges spread at the same time. Report the number of minutes
until no fresh orange is left. Report -1 if that never happens.

**Input / Output**
- Input: `grid`, a 2-D array of 0, 1 and 2
- Output: minutes until nothing is fresh, or -1
- Constraints: 1 <= rows, cols <= 10, values are 0, 1 or 2

**Example**
```
Input:  2 1 1
        1 1 0
        0 1 1
Output: 4
Why:    the spoilage spreads one ring per minute, and the last orange rots in minute 4.
```

**How to recognise it (under 2 minutes)**
- "Every minute, all of them spread" -> many starting points at once, so multi-source BFS.
- The answer is a total step count -> level counting, flavour 1.
- Some fresh oranges may be walled off by empty slots -> the -1 case.
- Diagonal contact does not spread spoilage.

**The idea in plain words**
Put every rotten orange in the queue before the loop starts. That single queue then behaves
like one wavefront moving out from all of them together. One pass of the level loop is one
minute. Freeze the queue size at the start of the level. Oranges spoiled during this minute
then wait for the next one.

Count the fresh oranges up front and lower the count each time one spoils. If the count
reaches zero, the minutes you have counted are the answer. If the queue empties while fresh
oranges remain, those oranges are unreachable and the answer is -1.

*Key insight:* seeding all sources first is what makes a single BFS compute simultaneous
spread. Without it you would need one BFS per rotten orange.

**Approach step by step**
1. Scan the grid. Push every `2` into the queue and count every `1`.
2. If the fresh count is already zero, return 0.
3. Loop while the queue is not empty and fresh oranges remain.
4. Freeze the level size. For each cell in the level, spoil every fresh neighbour.
5. Spoil on push: write `2`, lower the fresh count, then push.
6. Add one to `minutes` after the level finishes.
7. Return `minutes` if the fresh count is zero, otherwise -1.

**Complexity**
- Time: O(rows * cols) because every cell enters the queue at most once.
- Space: O(rows * cols) for the queue in the worst case.

**Edge cases to say out loud**
- No fresh oranges at the start -> 0, even when there are no rotten ones either.
- Fresh oranges with no rotten orange anywhere -> -1.
- A grid of only empty slots -> 0.
- A fresh orange fully ringed by empty slots -> -1.
- Without the `freshCount > 0` guard you count one extra minute in which nothing rots.

**Java solution**
```java
class Solution {
    public int orangesRotting(int[][] grid) {
        final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        final int numRows = grid.length;
        final int numCols = grid[0].length;

        BiPredicate<Integer, Integer> inBounds = (row, col) ->
            row >= 0 && row < numRows && col >= 0 && col < numCols;

        Queue<int[]> frontier = new ArrayDeque<>();
        int freshCount = 0;
        for (int row = 0; row < numRows; ++row) {          // seed ALL sources first
            for (int col = 0; col < numCols; ++col) {
                if (grid[row][col] == 2) frontier.offer(new int[]{row, col});
                else if (grid[row][col] == 1) ++freshCount;
            }
        }
        if (freshCount == 0) return 0;                     // nothing to spoil

        int minutes = 0;
        while (!frontier.isEmpty() && freshCount > 0) {
            int cellsInThisMinute = frontier.size();       // freeze the level
            while (cellsInThisMinute-- > 0) {
                int[] cell = frontier.poll();
                int row = cell[0], col = cell[1];
                for (int[] step : DIRECTIONS_4) {
                    int nextRow = row + step[0];
                    int nextCol = col + step[1];
                    if (!inBounds.test(nextRow, nextCol)) continue;
                    if (grid[nextRow][nextCol] != 1) continue;   // empty or already rotten
                    grid[nextRow][nextCol] = 2;                  // spoil on PUSH
                    --freshCount;
                    frontier.offer(new int[]{nextRow, nextCol});
                }
            }
            ++minutes;
        }
        return freshCount == 0 ? minutes : -1;
    }
}
```

**State-wise dry run**
Input:
```
row0:  2 1 1
row1:  1 1 0
row2:  0 1 1
```

| Minute | Queue at level start | Cells spoiled this minute | freshCount after | Queue at level end | What happened |
|---|---|---|---|---|---|
| 0 | (0,0) | – | 6 | (0,0) | Seeded the single rotten orange, counted 6 fresh |
| 1 | (0,0) | (1,0), (0,1) | 4 | (1,0), (0,1) | First ring spoils |
| 2 | (1,0), (0,1) | (1,1), (0,2) | 2 | (1,1), (0,2) | Second ring spoils |
| 3 | (1,1), (0,2) | (2,1) | 1 | (2,1) | Only one new orange is adjacent |
| 4 | (2,1) | (2,2) | 0 | (2,2) | Last orange spoils, loop guard stops the scan |

Answer: **4**. The `freshCount` column reaches 0 on the minute-4 row, so no extra minute is
counted.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 286 — Walls and Gates**: gates are the sources and walls block the spread.
- **LC 542 — 01 Matrix**: same seeding, but the answer is per cell.
- **LC 1730 — Shortest Path to Get Food**: single source, stop at the first food cell.
- **LC 2258 — Escape the Spreading Fire**: two BFS layers, fire first and then the person.

---

## Q6. Distance to the nearest service point · LC 542 — 01 Matrix

**The problem (as an interviewer would say it)**
A floor plan is a grid. A `0` marks a service point and a `1` marks an ordinary tile. You may
walk between tiles that share an edge. For every tile in the plan, report the number of steps
to the closest service point. A service point itself is at distance 0.

**Input / Output**
- Input: `mat`, a 2-D array of 0 and 1
- Output: a grid of the same shape holding the distance for every cell
- Constraints: 1 <= rows, cols <= 10000 with rows * cols <= 10000, at least one `0` exists

**Example**
```
Input:  0 0 0          Output:  0 0 0
        0 1 0                   0 1 0
        1 1 1                   1 2 1
Why:    the middle of the bottom row is two steps from any service point.
```

**How to recognise it (under 2 minutes)**
- "Nearest source, for every cell" -> multi-source BFS with a distance grid, flavour 2.
- The word "for every cell" is what rules out level counting.
- Same seeding as LC 994. Only the place the answer is stored changes.
- Edges are unweighted, so BFS gives the true minimum with no revisits.

**The idea in plain words**
Seed the queue with every service point at distance 0. Then run a plain BFS with no level
freezing. When you step to an unvisited neighbour, its distance is the current cell's
distance plus one. BFS pops cells in order of non-decreasing distance. So the first value
written into a cell is already the smallest possible one. Never overwrite it.

The distance grid also serves as the visited set. A value of -1 means not yet reached.

**Approach step by step**
1. Fill `distance` with -1.
2. For every `0` in the input, set its distance to 0 and push it.
3. Pop a cell. For each neighbour whose distance is still -1, set it and push it.
4. Continue until the queue is empty.
5. Return `distance`.

**Complexity**
- Time: O(rows * cols) because each cell is written and pushed once.
- Space: O(rows * cols) for the distance grid and the queue.

**Edge cases to say out loud**
- The constraints promise at least one `0`, so the queue is never empty at the start.
- All zeros -> all zeros out.
- A cell that is already `0` must stay 0, which the seeding handles.
- A single row or single column needs no special case.
- Two DP sweeps also solve it in O(rows * cols) with no queue. BFS extends to obstacles.

**Java solution**
```java
class Solution {
    public int[][] updateMatrix(int[][] mat) {
        final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        final int numRows = mat.length;
        final int numCols = mat[0].length;

        BiPredicate<Integer, Integer> inBounds = (row, col) ->
            row >= 0 && row < numRows && col >= 0 && col < numCols;

        final int NOT_VISITED = -1;
        int[][] distance = new int[numRows][numCols];
        for (int[] distanceRow : distance) Arrays.fill(distanceRow, NOT_VISITED);

        Queue<int[]> frontier = new ArrayDeque<>();
        for (int row = 0; row < numRows; ++row) {          // seed ALL sources first
            for (int col = 0; col < numCols; ++col) {
                if (mat[row][col] == 0) {
                    distance[row][col] = 0;
                    frontier.offer(new int[]{row, col});
                }
            }
        }

        while (!frontier.isEmpty()) {
            int[] cell = frontier.poll();
            int row = cell[0], col = cell[1];
            for (int[] step : DIRECTIONS_4) {
                int nextRow = row + step[0];
                int nextCol = col + step[1];
                if (!inBounds.test(nextRow, nextCol)) continue;
                if (distance[nextRow][nextCol] != NOT_VISITED) continue;   // first write wins
                distance[nextRow][nextCol] = distance[row][col] + 1;
                frontier.offer(new int[]{nextRow, nextCol});
            }
        }
        return distance;
    }
}
```

**State-wise dry run**
Input:
```
row0:  0 0 0
row1:  0 1 0
row2:  1 1 1
```

Seeding pushes the five zeros: `(0,0), (0,1), (0,2), (1,0), (1,2)`, each at distance 0.

| Step | Popped cell | Its distance | Cells given a distance | Queue after this pop |
|---|---|---|---|---|
| 1 | (0,0) | 0 | none | (0,1), (0,2), (1,0), (1,2) |
| 2 | (0,1) | 0 | (1,1) = 1 | (0,2), (1,0), (1,2), (1,1) |
| 3 | (0,2) | 0 | none | (1,0), (1,2), (1,1) |
| 4 | (1,0) | 0 | (2,0) = 1 | (1,2), (1,1), (2,0) |
| 5 | (1,2) | 0 | (2,2) = 1 | (1,1), (2,0), (2,2) |
| 6 | (1,1) | 1 | (2,1) = 2 | (2,0), (2,2), (2,1) |
| 7 | (2,0) | 1 | none | (2,2), (2,1) |
| 8 | (2,2) | 1 | none | (2,1) |
| 9 | (2,1) | 2 | none | empty |

Answer: **the grid below**. Cell `(2,1)` was written once, at step 6, and no later pop could
improve it.
```
0 0 0
0 1 0
1 2 1
```

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1765 — Map of Highest Peak**: identical, seed every water cell.
- **LC 1162 — As Far from Land as Possible**: same grid, then take the largest distance.
- **LC 2812 — Find the Safest Path in a Grid**: build a safeness grid this way, then maximise
  the smallest safeness on a path.

---

## Q7. Robot crossing a warehouse floor · LC 1091 — Shortest Path in Binary Matrix

**The problem (as an interviewer would say it)**
A square warehouse floor is a grid. A `0` is a free tile and a `1` is a blocked tile. A robot
starts at the top-left tile and must reach the bottom-right tile. It may step to any of the
eight surrounding tiles, diagonals included. Report the number of tiles on the shortest
route, counting both ends. Report -1 if no route exists.

**Input / Output**
- Input: `grid`, a square 2-D array of 0 and 1
- Output: the number of tiles on the shortest clear route, or -1
- Constraints: 1 <= n <= 100, values are 0 or 1

**Example**
```
Input:  0 0 0
        1 1 0
        1 1 0
Output: 4
Why:    (0,0) -> (0,1) -> (1,2) -> (2,2) is four tiles, and no shorter route exists.
```

**How to recognise it (under 2 minutes)**
- One start, one target, unweighted edges, shortest path -> plain BFS.
- "Eight surrounding tiles" -> `DIRECTIONS_8`.
- The answer counts tiles, not moves, so it starts at 1 rather than 0.
- Both the start and the target can be blocked, so check both.

**The idea in plain words**
BFS from the start tile. Each level of the BFS is one more tile on the route. Start the
counter at 1 because the start tile itself counts. Check whether the popped cell is the
target before expanding it. That check also handles a one-by-one grid.

Mark a tile by writing `1` into the grid as you push it. The input then doubles as the
visited set, and a tile is never pushed twice.

**Approach step by step**
1. Return -1 at once if the start tile or the target tile is blocked.
2. Push the start, mark it, set `pathLength = 1`.
3. Freeze the level size. Pop each cell in the level.
4. If a popped cell is the target, return `pathLength`.
5. Push every free unvisited neighbour from `DIRECTIONS_8`, marking on push.
6. Add one to `pathLength` after each level. Return -1 if the queue empties.

**Complexity**
- Time: O(n^2) because each tile is pushed at most once and has 8 neighbours.
- Space: O(n^2) for the queue.

**Edge cases to say out loud**
- The start tile is blocked -> -1. Checking only the target is the classic miss.
- The target tile is blocked -> -1.
- `n == 1` and the tile is free -> 1, not 0.
- The interior is fully walled off -> -1.
- The grid is guaranteed square. Say it rather than assuming it silently.

**Java solution**
```java
class Solution {
    public int shortestPathBinaryMatrix(int[][] grid) {
        // Only two changes from LC 994: eight directions, and one source.
        final int[][] DIRECTIONS_8 = {{-1, -1}, {-1, 0}, {-1, 1}, {0, -1},
                                      {0, 1},   {1, -1}, {1, 0},  {1, 1}};
        final int size = grid.length;
        if (grid[0][0] != 0) return -1;                       // start blocked
        if (grid[size - 1][size - 1] != 0) return -1;         // target blocked

        BiPredicate<Integer, Integer> inBounds = (row, col) ->
            row >= 0 && row < size && col >= 0 && col < size;

        Queue<int[]> frontier = new ArrayDeque<>();
        frontier.offer(new int[]{0, 0});
        grid[0][0] = 1;                     // reuse the grid as the visited set
        int pathLength = 1;                 // the path counts TILES, so it starts at 1

        while (!frontier.isEmpty()) {
            int cellsInThisLevel = frontier.size();
            while (cellsInThisLevel-- > 0) {
                int[] cell = frontier.poll();
                int row = cell[0], col = cell[1];
                if (row == size - 1 && col == size - 1) return pathLength;

                for (int[] step : DIRECTIONS_8) {
                    int nextRow = row + step[0];
                    int nextCol = col + step[1];
                    if (!inBounds.test(nextRow, nextCol)) continue;
                    if (grid[nextRow][nextCol] != 0) continue;   // blocked or visited
                    grid[nextRow][nextCol] = 1;                  // mark on PUSH
                    frontier.offer(new int[]{nextRow, nextCol});
                }
            }
            ++pathLength;
        }
        return -1;
    }
}
```

**State-wise dry run**
Input:
```
row0:  0 0 0
row1:  1 1 0
row2:  1 1 0
```
Target is `(2,2)`.

| pathLength | Queue at level start | Cells popped | Cells pushed | Queue at level end | What happened |
|---|---|---|---|---|---|
| 1 | (0,0) | (0,0) | (0,1) | (0,1) | Both cells below are blocked, only the right one is free |
| 2 | (0,1) | (0,1) | (0,2), (1,2) | (0,2), (1,2) | The diagonal move to (1,2) is legal here |
| 3 | (0,2), (1,2) | (0,2), (1,2) | (2,2) | (2,2) | Neither pop is the target, one new tile is reached |
| 4 | (2,2) | (2,2) | – | – | The popped cell is the target, return the counter |

Answer: **4**. The route is `(0,0), (0,1), (1,2), (2,2)`, which is four tiles.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1926 — Nearest Exit from Entrance in Maze**: four directions, the target is any border
  cell, and the start is not counted.
- **LC 2101 — Detonate the Maximum Bombs**: the same BFS on an implicit graph, where the
  edges come from a distance test instead of from grid adjacency.

---

## Q8. Shortest causeway between two islands · LC 934 — Shortest Bridge

**The problem (as an interviewer would say it)**
A map holds exactly two islands in a grid. A `1` is land and a `0` is water. You want to
connect the islands by filling water cells. Report the smallest number of water cells you
must fill so that the two islands become one.

**Input / Output**
- Input: `grid`, a square 2-D array of 0 and 1 containing exactly two islands
- Output: the smallest number of water cells to fill
- Constraints: 2 <= n <= 100, exactly two islands are guaranteed

**Example**
```
Input:  0 1 0
        0 0 0
        0 0 1
Output: 2
Why:    filling (1,1) and one of (1,2) or (2,1) joins the two islands.
```

**How to recognise it (under 2 minutes)**
- Two groups plus a minimum distance -> label one group, then BFS out from all of it.
- The whole first island is the seed set, not a single cell.
- The edges are unweighted, so BFS levels give the number of filled cells.
- Two phases, so state both before you type either.

**The idea in plain words**
First find one island. Flood fill it with DFS, repaint every cell to `2`, and push each cell
into the queue as you paint it. That gives a multi-source frontier covering the whole island.

Then run level-counted BFS over water. Each level is one more ring of filled water. An
expansion that touches a cell still marked `1` has found the other island. The current level
count is the answer. Repaint water to `2` as you push it so it is never revisited.

*Key insight:* seeding only one cell of the first island would measure the distance from that
cell, not from the island.

**Approach step by step**
1. Scan for the first `1`. Flood fill its island, repaint to `2`, and push every cell.
2. Stop after exactly one island. Use a flag so the scan does not start a second fill.
3. Run level-counted BFS with `filled = 0`.
4. On expansion, skip cells marked `2`. Return `filled` when you meet a `1`.
5. Otherwise repaint the water cell to `2`, push it, and add one to `filled` per level.

**Complexity**
- Time: O(n^2) because each cell is painted once and pushed once.
- Space: O(n^2) for the queue and the recursion stack.

**Edge cases to say out loud**
- Exactly two islands are guaranteed, so the final -1 is unreachable.
- Islands already touching -> 0 filled cells. The code returns that on level 0.
- The smallest grid is 2 by 2.
- Do not stop the first fill early, or the frontier covers only part of the island.
- Repaint on push, otherwise the same water cell enters the queue many times.

**Java solution**
```java
class Solution {
    private static final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    private int gridSize = 0;

    private boolean inBounds(int row, int col) {
        return row >= 0 && row < gridSize && col >= 0 && col < gridSize;
    }

    // Paints the first island to 2 and pushes every one of its cells as a BFS source.
    private void paintFirstIsland(int[][] grid, int row, int col,
                                  Queue<int[]> frontier) {
        if (!inBounds(row, col)) return;
        if (grid[row][col] != 1) return;

        grid[row][col] = 2;                  // 2 means "ours, already expanded"
        frontier.offer(new int[]{row, col}); // EVERY island cell is a source
        for (int[] step : DIRECTIONS_4) {
            paintFirstIsland(grid, row + step[0], col + step[1], frontier);
        }
    }

    public int shortestBridge(int[][] grid) {
        gridSize = grid.length;
        Queue<int[]> frontier = new ArrayDeque<>();

        // Phase 1: label one island and seed the frontier with all of it.
        boolean seeded = false;
        for (int row = 0; row < gridSize && !seeded; ++row) {
            for (int col = 0; col < gridSize && !seeded; ++col) {
                if (grid[row][col] == 1) {
                    paintFirstIsland(grid, row, col, frontier);
                    seeded = true;
                }
            }
        }

        // Phase 2: BFS outward. The other island is still marked 1.
        int filled = 0;
        while (!frontier.isEmpty()) {
            int cellsInThisRing = frontier.size();
            while (cellsInThisRing-- > 0) {
                int[] cell = frontier.poll();
                int row = cell[0], col = cell[1];
                for (int[] step : DIRECTIONS_4) {
                    int nextRow = row + step[0];
                    int nextCol = col + step[1];
                    if (!inBounds(nextRow, nextCol)) continue;
                    if (grid[nextRow][nextCol] == 2) continue;      // ours or already filled
                    if (grid[nextRow][nextCol] == 1) return filled; // the second island
                    grid[nextRow][nextCol] = 2;                     // fill the water
                    frontier.offer(new int[]{nextRow, nextCol});
                }
            }
            ++filled;                                               // one more ring
        }
        return -1;    // unreachable, since two islands are guaranteed
    }
}
```

**State-wise dry run**
Input:
```
row0:  0 1 0
row1:  0 0 0
row2:  0 0 1
```

| filled | Queue at ring start | Water filled this ring | Queue at ring end | What happened |
|---|---|---|---|---|
| – | – | – | (0,1) | Phase 1 painted (0,1) to 2 and seeded it |
| 0 | (0,1) | (1,1), (0,0), (0,2) | (1,1), (0,0), (0,2) | First ring of water, no `1` met yet |
| 1 | (1,1), (0,0), (0,2) | (2,1), (1,0), (1,2) | (2,1), (1,0), (1,2) | Second ring of water |
| 2 | (2,1), (1,0), (1,2) | (2,0) then stop | – | Expanding (2,1) meets (2,2) = 1, return 2 |

Answer: **2**. The loop returned during the ring numbered 2, so two water cells are enough.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1568 — Minimum Number of Days to Disconnect Island**: island labelling plus a brute
  force over single flips. The answer is never more than 2.
- **LC 2146 — K Highest Ranked Items Within a Price Range**: DFS or BFS to reach cells, then
  a sort to rank what was reached.

---

## Q9. Hiking route with the gentlest hardest climb · LC 1631 — Path With Minimum Effort

**The problem (as an interviewer would say it)**
A hiking area is a grid of elevations. You start at the top-left cell and finish at the
bottom-right cell, moving between cells that share an edge. The effort of a route is the
largest height difference between any two consecutive cells on it. Report the smallest effort
any route can achieve.

**Input / Output**
- Input: `heights`, a 2-D array of positive integers
- Output: the smallest possible route effort
- Constraints: 1 <= rows, cols <= 100, heights from 1 to 1000000

**Example**
```
Input:  1 2 2
        3 8 2
        5 3 5
Output: 2
Why:    the route down the left side and along the bottom never steps more than 2.
```

**How to recognise it (under 2 minutes)**
- Route cost is the **largest** step, not the sum of steps -> not a plain shortest path.
- "Smallest possible largest value" -> binary search on the answer is always available.
- The cost rule never decreases along a route, so Dijkstra also applies.
- Grid moves are unweighted in count but weighted in height difference.

**The idea in plain words**
Two clean attacks. Name both, then code one.

*Attack A, binary search plus BFS.* Ask a yes-or-no question: is there a route where every
step is at most `limit`? That question gets easier as `limit` grows. So the answers form a
run of no followed by a run of yes. Binary search for the first yes. Each test is one BFS
that refuses steps steeper than `limit`.

*Attack B, Dijkstra on the largest edge.* Run Dijkstra, but combine costs with `max` instead
of `+`. The cost of reaching a neighbour is `max(effort so far, this step's difference)`.
Dijkstra only needs the cost to never decrease as a route grows, and `max` satisfies that.

*The tradeoff:* Dijkstra is one pass and asymptotically faster. Binary search runs about twenty
BFS passes, but it is easier to get right. It also absorbs extra rules inside the predicate.

**Approach step by step**

Attack A:
1. Set `low = 0` and `high = the largest difference between any two neighbouring cells`.
2. While `low < high`, test `mid`.
3. If a route exists under `mid`, set `high = mid`, otherwise set `low = mid + 1`.
4. Return `low`.

Attack B:
1. Fill `effort` with a large value, set `effort[0][0] = 0`, push `(0, start)`.
2. Pop the smallest effort. If it is the target, return it.
3. Skip the pop if it is stale, meaning its effort is worse than the stored one.
4. For each neighbour, compute `max(current effort, height difference)` and push if smaller.

**Complexity**
- Attack A time: O(rows * cols * log(maxDifference)) because each test is one BFS.
- Attack B time: O(rows * cols * log(rows * cols)) for the heap operations.
- Space: O(rows * cols) for both.

**Edge cases to say out loud**
- A one-by-one grid -> 0, since no step is ever taken.
- All heights equal -> 0, so `low` must start at 0 and not at 1.
- A single row or column -> the answer is just the largest neighbouring difference.
- Differences fit in `int`, since heights stop at 1000000.
- Dijkstra needs the stale-entry guard, because a heap has no decrease-key.

**Java solution**
```java
// ---------- Attack A: binary search the limit, test it with BFS ----------
class Solution {
    private static final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    private int numRows = 0;
    private int numCols = 0;

    private boolean inBounds(int row, int col) {
        return row >= 0 && row < numRows && col >= 0 && col < numCols;
    }

    private int stepCost(int[][] heights,
                         int row, int col, int nextRow, int nextCol) {
        return Math.abs(heights[nextRow][nextCol] - heights[row][col]);
    }

    // The answer can never exceed the steepest single step in the whole grid.
    private int largestAdjacentDifference(int[][] heights) {
        int largest = 0;
        for (int row = 0; row < numRows; ++row) {
            for (int col = 0; col < numCols; ++col) {
                for (int[] step : DIRECTIONS_4) {
                    int nextRow = row + step[0];
                    int nextCol = col + step[1];
                    if (!inBounds(nextRow, nextCol)) continue;
                    largest = Math.max(largest, stepCost(heights, row, col, nextRow, nextCol));
                }
            }
        }
        return largest;
    }

    // Is the target reachable when every single step is capped at `limit`?
    private boolean reachableWithin(int[][] heights, int limit) {
        boolean[][] visited = new boolean[numRows][numCols];
        Queue<int[]> frontier = new ArrayDeque<>();
        frontier.offer(new int[]{0, 0});
        visited[0][0] = true;

        while (!frontier.isEmpty()) {
            int[] cell = frontier.poll();
            int row = cell[0], col = cell[1];
            if (row == numRows - 1 && col == numCols - 1) return true;

            for (int[] step : DIRECTIONS_4) {
                int nextRow = row + step[0];
                int nextCol = col + step[1];
                if (!inBounds(nextRow, nextCol)) continue;
                if (visited[nextRow][nextCol]) continue;
                if (stepCost(heights, row, col, nextRow, nextCol) > limit) continue;
                visited[nextRow][nextCol] = true;
                frontier.offer(new int[]{nextRow, nextCol});
            }
        }
        return false;
    }

    public int minimumEffortPath(int[][] heights) {
        numRows = heights.length;
        numCols = heights[0].length;

        int low = 0;                                        // effort 0 must be allowed
        int high = largestAdjacentDifference(heights);
        while (low < high) {                                // find the FIRST limit that works
            int mid = low + (high - low) / 2;
            if (reachableWithin(heights, mid)) high = mid;
            else                               low = mid + 1;
        }
        return low;
    }
}

// ---------- Attack B: Dijkstra, combining with max instead of + ----------
class SolutionDijkstra {
    private static final int[][] DIRECTIONS_4 = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    private int numRows = 0;
    private int numCols = 0;

    private boolean inBounds(int row, int col) {
        return row >= 0 && row < numRows && col >= 0 && col < numCols;
    }

    public int minimumEffortPath(int[][] heights) {
        numRows = heights.length;
        numCols = heights[0].length;

        int[][] effort = new int[numRows][numCols];
        for (int[] effortRow : effort) Arrays.fill(effortRow, Integer.MAX_VALUE);
        // min-heap of (effortSoFar, row, col)
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        effort[0][0] = 0;
        heap.offer(new int[]{0, 0, 0});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int effortSoFar = top[0], row = top[1], col = top[2];
            if (row == numRows - 1 && col == numCols - 1) return effortSoFar;
            if (effortSoFar > effort[row][col]) continue;      // stale heap entry

            for (int[] step : DIRECTIONS_4) {
                int nextRow = row + step[0];
                int nextCol = col + step[1];
                if (!inBounds(nextRow, nextCol)) continue;

                int stepCost = Math.abs(heights[nextRow][nextCol] - heights[row][col]);
                int candidate = Math.max(effortSoFar, stepCost);   // MAX, not plus
                if (candidate < effort[nextRow][nextCol]) {
                    effort[nextRow][nextCol] = candidate;
                    heap.offer(new int[]{candidate, nextRow, nextCol});
                }
            }
        }
        return 0;    // only reached on a one-by-one grid
    }
}
```

**State-wise dry run**
Input:
```
        col0  col1  col2
row0:     1     2     2
row1:     3     8     2
row2:     5     3     5
```

Attack A. The steepest single step in this grid is 6, between 2 and 8, so `high = 6`.

| Step | low | high | mid | Route found under mid? | What happened |
|---|---|---|---|---|---|
| 1 | 0 | 6 | 3 | yes, down the left side then along the bottom | Answer is at most 3, so `high = 3` |
| 2 | 0 | 3 | 1 | no, every route needs a step of 2 or more | Answer is at least 2, so `low = 2` |
| 3 | 2 | 3 | 2 | yes, the same left-and-bottom route | Answer is at most 2, so `high = 2` |
| 4 | 2 | 2 | – | – | `low == high`, the search stops |

Attack B. `effort` starts as all `Integer.MAX_VALUE` except `effort[0][0] = 0`.

| Step | Popped (effort, cell) | Neighbours relaxed | Heap after this pop | What happened |
|---|---|---|---|---|
| 1 | 0, (0,0) | (0,1)=1, (1,0)=2 | (1,(0,1)), (2,(1,0)) | Two first steps recorded |
| 2 | 1, (0,1) | (0,2)=1, (1,1)=6 | (1,(0,2)), (2,(1,0)), (6,(1,1)) | The step into 8 costs 6 |
| 3 | 1, (0,2) | (1,2)=1 | (1,(1,2)), (2,(1,0)), (6,(1,1)) | Flat move across the 2s |
| 4 | 1, (1,2) | (2,2)=3 | (2,(1,0)), (3,(2,2)), (6,(1,1)) | Route down the right side is 3 |
| 5 | 2, (1,0) | (2,0)=2, (1,1)=5 | (2,(2,0)), (3,(2,2)), (5,(1,1)), (6,(1,1)) | Left side stays at 2 |
| 6 | 2, (2,0) | (2,1)=2 | (2,(2,1)), (3,(2,2)), ... | Bottom-left step is only 2 |
| 7 | 2, (2,1) | (2,2)=2 | (2,(2,2)), (3,(2,2)), ... | Better route to the target found |
| 8 | 2, (2,2) | – | – | The target popped at effort 2, return it |

Answer: **2**. Both attacks agree. The winning route is `1 -> 3 -> 5 -> 3 -> 5`, whose largest
single step is 2.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 778 — Swim in Rising Water**: cost is `max(cell value)` instead of `max(difference)`.
- **LC 2812 — Find the Safest Path in a Grid**: maximise the smallest value, so flip the
  comparison and use a max-heap.
- **LC 3286 — Find a Safe Walk Through a Grid**: the remaining health goes into the state.
- **LC 1102 — Path With Maximum Minimum Value**: the same maximise-the-minimum shape.

---

## Small changes to recognise, not to code (20-minute sweep)

For each row, name the parent template and the single thing that changes. Code the two you
feel slowest on.

| LC | Parent | The change |
|---|---|---|
| **LC 305 — Number of Islands II** | 200 | Land arrives one cell at a time, so you cannot refill after each addition. Use union-find over `row * numCols + col`. On each new cell add one to the count, then unite with each of the four land neighbours and subtract one per successful unite. |
| **LC 1254 — Number of Closed Islands** | 130 + 200 | Border fill first, then count. Here `0` means land, so read the statement twice. |
| **LC 286 — Walls and Gates** | 542 | Seed every gate. Walls block. Empty rooms hold `Integer.MAX_VALUE`, which acts as the unvisited marker. The return type is `void`. |
| **LC 778 — Swim in Rising Water** | 1631 | Cost is the largest cell value on the route. Both attacks transfer, but the start value is `grid[0][0]` rather than 0. |
| **LC 2812 — Find the Safest Path in a Grid** | 542 + 1631 | Two phases. Multi-source BFS from every thief gives a safeness grid. Then maximise the smallest safeness on a route with a max-heap or a binary search. |
| **LC 1559 — Detect Cycles in 2D Grid** | 200 | Fill each same-letter component while passing the parent cell down. Reaching a visited same-letter cell that is not the parent means a cycle. |
| **LC 1391 — Check if There is a Valid Path in a Grid** | 200 | Neighbours are not all four cells. Each street shape opens in a fixed set of directions. Move only when both cells open toward each other, then BFS. |
| **LC 3286 — Find a Safe Walk Through a Grid** | 1091 + 1631 | The state is `(row, col, healthLeft)`, since a cell is worth revisiting with more health. Use 0-1 BFS with a deque, and finish with health of at least 1. |

---

## 60-second recap

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ DAY 11 — GRID BFS AND DFS                                                    │
├──────────────────────────────────────────────────────────────────────────────┤
│ DECIDE IN 30 SECONDS                                                         │
│   count, area or connectivity ............ DFS flood fill    (200, 695)      │
│   "not touching the border" .............. fill FROM the border, then invert  │
│                                            (130, 1254, 1020, 417 twice)      │
│   fewest steps, unweighted ............... BFS, count levels  (994, 1091)    │
│   nearest source, per cell ............... BFS, distance grid (542, 286)     │
│   two groups, connect them ............... DFS to label one, BFS from all    │
│                                            of it             (934)          │
│   cost is the MAX or MIN edge on a route . binary search + BFS, or Dijkstra  │
│                                            with max relax   (1631, 778, 2812)│
│                                                                              │
│ THE THREE RULES                                                              │
│   1. check bounds BEFORE reading the cell                                    │
│   2. mark on ENTRY for DFS, on PUSH for BFS, never on pop                    │
│   3. seed ALL sources before the BFS loop starts                             │
│                                                                              │
│ BUGS TO PRE-EMPT                                                             │
│   994: no fresh oranges at the start returns 0                               │
│   1091: check BOTH endpoints, and the length counts tiles so it starts at 1   │
│   130: you need a THIRD symbol, two are not enough                           │
│   417: climb with >=, because equal heights flow both ways                    │
│   1631: relax with max, and start low at 0                                   │
│   200 uses the character '1', 695 uses the integer 1                         │
│                                                                              │
│ COMPLEXITY: every problem today is O(rows * cols) except 1631, which is       │
│   O(rows * cols * log maxDifference) or O(rows * cols * log(rows * cols)).    │
│ Log recognition time and dry-run bugs in PROGRESS.md.                        │
└──────────────────────────────────────────────────────────────────────────────┘
```
