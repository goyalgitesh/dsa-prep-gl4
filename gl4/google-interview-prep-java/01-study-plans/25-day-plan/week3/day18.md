# Day 18 (Sat Aug 29) — Grid + String DP — 9 problems (weekend)

Concepts: `concepts/dp-master-framework/` (`02-grid-toolkit.md`, `04-string-dp-toolkit.md`)

**Warm-up (10 min):** re-derive Day 17's coin-change loop order from memory. Say why
`for coin: for target` counts combinations and why the swap counts permutations.

**Today's one idea:** every problem here fills a table. The two rows and columns are either grid
coordinates or prefix lengths of two strings. Answer two questions before you type anything.

1. What does one cell of the table mean, said in plain English?
2. Which direction does the table fill?

Eight of these nine fill forward. LC 174 fills backward. That is why LC 174 is the one people fail.

Order: 62 → 64 → 174 → 221 → **72 (SIM)** → 1143 → 5 → 10 → 97.

---

## Q1. Counting routes a warehouse robot can take · LC 62 — Unique Paths

**The problem (as an interviewer would say it)**
A warehouse floor is laid out as a grid of square cells. A picking robot starts in the top-left
cell and must reach the bottom-right cell. The robot can only step one cell right or one cell
down. Count how many different routes it can take.

**Input / Output**
- Input: `rows` (int), `cols` (int)
- Output: number of distinct right-and-down routes from the top-left cell to the bottom-right cell
- Constraints: 1 <= rows, cols <= 100, the answer fits in a 32-bit signed int

**Example**
```
Input:  rows = 3, cols = 3
Output: 6
Why:    every route is three rights and two downs in some order, and there are 6 orders.
```

**How to recognise it (under 2 minutes)**
- "Count how many" -> the cell value is a count, so the recurrence adds instead of taking a max.
- "Only right or down" -> you can only arrive from above or from the left. Two predecessors.
- No blocked cells and no weights -> a closed-form answer also exists.
- Compare with LC 64 below. Same movement, but the verb there is minimise, not count.

**The idea in plain words**
Let `pathsTo[row][col]` be the number of routes from the start cell to that cell. Any route that
ends at a cell arrived either from the cell above or from the cell to the left. So the count at a
cell is the sum of those two counts. The whole first row has exactly one route each, because you
walked straight right. The whole first column is one for the same reason.

*Key insight:* every route uses exactly `rows-1` downs and `cols-1` rights. So the count is also
the number of ways to choose which moves are downs, written `C(rows+cols-2, rows-1)`.

**Approach step by step**
1. Make a `rows` by `cols` table called `pathsTo`.
2. Fill the first row with 1 and the first column with 1.
3. For every other cell, set `pathsTo[row][col] = pathsTo[row-1][col] + pathsTo[row][col-1]`.
4. Return the bottom-right cell.

**Complexity**
- Time: O(rows * cols) because each cell is written once.
- Space: O(rows * cols) for the table, or O(cols) if you keep only one row at a time.

**Edge cases to say out loud**
- `rows == 1` -> exactly 1 route, the straight walk right.
- `cols == 1` -> exactly 1 route, the straight walk down.
- `rows == 1` and `cols == 1` -> 1 route, the empty walk.
- Largest input 100 by 100 -> the answer fits in `int`, but a naive factorial does not.
- In the closed form, divide inside the loop, not after, or the numerator overflows.

**Java solution**
```java
class Solution {
    // pathsTo[row][col] = number of right-and-down routes from (0,0) to (row,col).
    public int uniquePaths(int rows, int cols) {
        int[][] pathsTo = new int[rows][cols];

        for (int col = 0; col < cols; ++col) pathsTo[0][col] = 1;   // straight right
        for (int row = 0; row < rows; ++row) pathsTo[row][0] = 1;   // straight down

        for (int row = 1; row < rows; ++row) {
            for (int col = 1; col < cols; ++col) {
                int fromAbove = pathsTo[row - 1][col];
                int fromLeft  = pathsTo[row][col - 1];
                pathsTo[row][col] = fromAbove + fromLeft;
            }
        }
        return pathsTo[rows - 1][cols - 1];
    }

    // Same answer as C(totalMoves, downMoves), computed without overflowing.
    public int uniquePathsByCounting(int rows, int cols) {
        int totalMoves = rows + cols - 2;
        int chooseCount = Math.min(rows, cols) - 1;      // the smaller side means fewer steps
        long result = 1;
        for (int step = 1; step <= chooseCount; ++step) {
            // After each step result is an exact binomial, so the division is exact.
            result = result * (totalMoves - chooseCount + step) / step;
        }
        return (int) result;
    }
}
```

**State-wise dry run**
Input: `rows = 3`, `cols = 3`. The table after every cell is filled:

| pathsTo | col 0 | col 1 | col 2 |
|---|---|---|---|
| **row 0** | 1 | 1 | 1 |
| **row 1** | 1 | 2 | 3 |
| **row 2** | 1 | 3 | **6** |

Answer: **6**. The bottom-right cell holds 6, and it is the 3 above it plus the 3 to its left.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 63 — Unique Paths II**: some cells are blocked. Set a blocked cell to 0 before adding, and
  stop seeding the first row and column at the first block. The counting formula stops working.

---

## Q2. Cheapest route through a grid of tolls · LC 64 — Minimum Path Sum

**The problem (as an interviewer would say it)**
A delivery van crosses a city laid out as a grid of blocks. Each block charges a toll. The van
starts at the top-left block and must reach the bottom-right block. It can only drive one block
right or one block down. Find the smallest total toll it can pay.

**Input / Output**
- Input: `tolls`, a grid of non-negative ints
- Output: the smallest sum of tolls along any right-and-down route
- Constraints: 1 <= rows, cols <= 200, each toll 0..200

**Example**
```
Input:  tolls = [[1,3,1],
                 [1,5,1],
                 [4,2,1]]
Output: 7
Why:    the route 1 -> 3 -> 1 -> 1 -> 1 down the top edge and right edge sums to 7.
```

**How to recognise it (under 2 minutes)**
- "Smallest total" -> the cell value is a cost, so the recurrence takes a min.
- "Only right or down" -> two predecessors again, same skeleton as LC 62.
- Tolls are non-negative and moves never go back -> plain DP works, no Dijkstra needed.
- If the van could move in all four directions, this becomes a shortest-path problem instead.

**The idea in plain words**
Let `bestCost[row][col]` be the smallest total toll on any route from the start cell to that cell.
A route reaching a cell came from above or from the left. So take the cheaper of those two, then
add the cell's own toll. The first row and first column have only one predecessor each. They are
just running totals along the edge.

**Approach step by step**
1. Make a `rows` by `cols` table called `bestCost`.
2. Set `bestCost[0][0] = tolls[0][0]`.
3. Fill the first row as a running total across, and the first column as a running total down.
4. For every other cell, set `bestCost[row][col] = min(above, left) + tolls[row][col]`.
5. Return the bottom-right cell.

**Complexity**
- Time: O(rows * cols) because each cell is written once.
- Space: O(rows * cols), or O(cols) keeping one row at a time.

**Edge cases to say out loud**
- One row only -> the answer is the sum of that row.
- One column only -> the answer is the sum of that column.
- A 1 by 1 grid -> the answer is the single toll.
- All tolls zero -> the answer is 0.
- Take the min first, then add, so no sentinel value ever gets added to.

**Java solution**
```java
class Solution {
    // bestCost[row][col] = cheapest total toll on any route from (0,0) to (row,col).
    public int minPathSum(int[][] tolls) {
        final int rows = tolls.length;
        final int cols = tolls[0].length;
        int[][] bestCost = new int[rows][cols];

        bestCost[0][0] = tolls[0][0];
        for (int col = 1; col < cols; ++col)                     // only a left neighbour
            bestCost[0][col] = bestCost[0][col - 1] + tolls[0][col];
        for (int row = 1; row < rows; ++row)                     // only an upper neighbour
            bestCost[row][0] = bestCost[row - 1][0] + tolls[row][0];

        for (int row = 1; row < rows; ++row) {
            for (int col = 1; col < cols; ++col) {
                int fromAbove = bestCost[row - 1][col];
                int fromLeft  = bestCost[row][col - 1];
                bestCost[row][col] = Math.min(fromAbove, fromLeft) + tolls[row][col];
            }
        }
        return bestCost[rows - 1][cols - 1];
    }
}
```

**State-wise dry run**
Input: `tolls = [[1,3,1],[1,5,1],[4,2,1]]`. Row labels show the tolls in that row.

| bestCost | col 0 | col 1 | col 2 |
|---|---|---|---|
| **row 0** (tolls 1, 3, 1) | 1 | 4 | 5 |
| **row 1** (tolls 1, 5, 1) | 2 | 7 | 6 |
| **row 2** (tolls 4, 2, 1) | 6 | 8 | **7** |

Answer: **7**. The bottom-right cell is 7, reached as `min(6, 8) + 1` from the cell above it.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 120 — Triangle**: the grid is jagged. Fill from the bottom row upward, so each cell has
  exactly two children and the slanted edges need no special case.
- **LC 931 — Minimum Falling Path Sum**: three predecessors instead of two, at columns
  `col-1`, `col`, and `col+1`. Values can be negative, so guard the column bounds.
- **LC 1594 — Maximum Non Negative Product Path**: the cells multiply instead of add. Carry two
  numbers per cell, the largest product and the smallest, because a negative swaps which one wins.

---

## Q3. Least health a courier needs to cross a hazard grid · LC 174 — Dungeon Game

**The problem (as an interviewer would say it)**
A courier must cross a grid of rooms from the top-left room to the bottom-right room. Each room
either drains health, shown as a negative number, or restores it, shown as a positive one. The
courier moves only right or down. Health is applied on entering a room and must stay at 1 or
above at all times. Find the smallest starting health that survives some route.

**Input / Output**
- Input: `rooms`, a grid of ints that can be negative, zero, or positive
- Output: the smallest starting health that lets some route finish alive
- Constraints: 1 <= rows, cols <= 200, room values in -1000..1000

**Example**
```
Input:  rooms = [[-2,-3, 3],
                 [-5,-10,1],
                 [10, 30,-5]]
Output: 7
Why:    with 7 health the route right, right, down, down never drops below 1.
```

**How to recognise it (under 2 minutes)**
- The number you must minimise is measured at the **start** of the route.
- The rule that can break, health at least 1, applies at **every** room along the way.
- That pair, an answer at the start and a rule everywhere, is the signature of a backward fill.
- Compare with LC 64. There the cost is a plain sum, so forward filling is fine.

**The idea in plain words**
Let `healthNeeded[row][col]` be the smallest health you must have on entering that room to reach
the exit alive. You fill this table from the bottom-right corner backwards, towards the top-left.
The reason is that the number at a room depends only on what comes after it. Nothing before it
matters.

Filling forwards does not work. A forward cell would hold the best health you can be carrying on
arrival. Two routes into the same room can arrive with 50 and with 20 health. The 50-route may
have dipped to zero on the way, so it is illegal for small starting health. The 20-route never
dipped. Neither number is better than the other, so one forward number cannot describe the cell.

*Key insight:* from a room you next enter the room below or the room to the right. Take the smaller
of their two requirements, then undo this room's effect by subtracting its value. Clamp the result
at 1, because you cannot bank health you never had.

**Approach step by step**
1. Make a table one row and one column larger than the grid, filled with a large sentinel.
2. Set the two cells just past the exit to 1, so the exit room computes correctly.
3. Walk `row` from the last row down to 0, and `col` from the last column down to 0.
4. Set `needed = min(below, right) - rooms[row][col]`, then store `max(1, needed)`.
5. Return the top-left cell.

**Complexity**
- Time: O(rows * cols) because each cell is written once.
- Space: O(rows * cols) for the padded table.

**Edge cases to say out loud**
- The exit room is a big healing room -> the answer is still clamped to 1, never 0 or negative.
- Every room heals -> the answer is exactly 1.
- A 1 by 1 grid -> the answer is `max(1, 1 - rooms[0][0])`.
- Use a sentinel like `Integer.MAX_VALUE / 2`, because you subtract a possibly negative room from it.
- Health is checked on entering, including the very first room. Say that assumption out loud.

**Java solution**
```java
class Solution {
    // healthNeeded[row][col] = least health you must have ON ENTERING (row,col)
    // to reach the exit with health always at least 1.
    public int calculateMinimumHP(int[][] rooms) {
        final int rows = rooms.length;
        final int cols = rooms[0].length;
        final int UNREACHABLE = Integer.MAX_VALUE / 2;    // safe to subtract a negative room from

        int[][] healthNeeded = new int[rows + 1][cols + 1];
        for (int[] rowArray : healthNeeded) Arrays.fill(rowArray, UNREACHABLE);
        // Stepping just past the exit needs 1 health, from either direction.
        healthNeeded[rows][cols - 1] = 1;
        healthNeeded[rows - 1][cols] = 1;

        // Backwards: bottom-right corner first, top-left corner last.
        for (int row = rows - 1; row >= 0; --row) {
            for (int col = cols - 1; col >= 0; --col) {
                int goingDown  = healthNeeded[row + 1][col];
                int goingRight = healthNeeded[row][col + 1];
                int needed = Math.min(goingDown, goingRight) - rooms[row][col];
                healthNeeded[row][col] = Math.max(1, needed);   // never below 1
            }
        }
        return healthNeeded[0][0];
    }
}
```

**State-wise dry run**
Input: `rooms = [[-2,-3,3],[-5,-10,1],[10,30,-5]]`. Cells are filled bottom row first.

| healthNeeded | col 0 | col 1 | col 2 |
|---|---|---|---|
| **row 0** (rooms -2, -3, 3) | **7** | 5 | 2 |
| **row 1** (rooms -5, -10, 1) | 6 | 11 | 5 |
| **row 2** (rooms 10, 30, -5) | 1 | 1 | 6 |

Answer: **7**. The top-left cell is `max(1, min(6, 5) - (-2))`, so 7 health enters the grid and
follows the route right, right, down, down.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 64 — Minimum Path Sum**: the forward twin on the same movement rules. Put the two side by
  side and say which direction each one fills, and why.
- The reflex itself: when the answer lives at the start but the rule binds at every step, flip the
  fill direction. Minimum starting fuel and minimum starting energy questions use the same flip.

---

## Q4. Largest square of clear floor in a storage map · LC 221 — Maximal Square

**The problem (as an interviewer would say it)**
A warehouse floor plan is a grid of cells. A cell holds `'1'` when it is clear and `'0'` when a
rack blocks it. You want to park one square pallet stack on the clear floor. Find the area of the
largest square made entirely of clear cells.

**Input / Output**
- Input: `floor`, a grid of the characters `'0'` and `'1'`
- Output: the area of the largest all-clear square
- Constraints: 1 <= rows, cols <= 300, characters only `'0'` and `'1'`

**Example**
```
Input:  floor = [['1','0','1','0','0'],
                 ['1','0','1','1','1'],
                 ['1','1','1','1','1'],
                 ['1','0','0','1','0']]
Output: 4
Why:    a 2 by 2 clear square sits at rows 1-2, cols 3-4, so the area is 4.
```

**How to recognise it (under 2 minutes)**
- The word is **square**, not rectangle. One number per cell, the side length, is enough.
- Anchor each square at its **bottom-right** cell. That makes the rule depend only on neighbours.
- The answer asked for is an area, so square the best side at the end.
- If the word were rectangle, this rule is wrong. That is LC 85, a histogram per row.

**The idea in plain words**
Let `squareSide[row][col]` be the side length of the largest all-clear square whose bottom-right
corner is that cell. A blocked cell can end no square, so its value is 0. A square of side `s`
ending at a cell needs three smaller squares of side at least `s-1`. They end at the cell above,
the cell to the left, and the cell diagonally up-left. So take the smallest of those three and add 1.

*Key insight:* the diagonal term is not spare. Without it you would accept an L-shaped clear region
that has a hole in the middle.

**Approach step by step**
1. Make a table one row and one column bigger, so the border acts as zeros.
2. Walk every cell of the floor in reading order.
3. If the cell is `'0'`, write 0 and move on.
4. Otherwise write `min(above, left, diagonal) + 1` and update the best side seen.
5. Return `bestSide * bestSide`.

**Complexity**
- Time: O(rows * cols) because each cell is written once.
- Space: O(rows * cols) for the table, or O(cols) with one row plus a saved diagonal.

**Edge cases to say out loud**
- Every cell blocked -> the answer is 0.
- One row or one column only -> the answer is 1 when any cell is clear.
- The grid holds characters, so compare against `'1'`, not the number 1.
- Return the area, not the side. That off-by-a-square is the classic slip here.
- A fully clear grid -> the side is `min(rows, cols)`.

**Java solution**
```java
class Solution {
    // squareSide[row][col] = side of the largest all-clear square whose
    // bottom-right corner is the floor cell (row-1, col-1).
    // Row 0 and column 0 of the table are a zero border.
    public int maximalSquare(char[][] floorPlan) {
        if (floorPlan.length == 0 || floorPlan[0].length == 0) return 0;
        final int rows = floorPlan.length;
        final int cols = floorPlan[0].length;

        int[][] squareSide = new int[rows + 1][cols + 1];
        int bestSide = 0;

        for (int row = 1; row <= rows; ++row) {
            for (int col = 1; col <= cols; ++col) {
                if (floorPlan[row - 1][col - 1] != '1') {
                    squareSide[row][col] = 0;         // a rack ends no square
                    continue;
                }
                int above    = squareSide[row - 1][col];
                int left     = squareSide[row][col - 1];
                int diagonal = squareSide[row - 1][col - 1];
                squareSide[row][col] = Math.min(Math.min(above, left), diagonal) + 1;
                bestSide = Math.max(bestSide, squareSide[row][col]);
            }
        }
        return bestSide * bestSide;                   // area, not side
    }
}
```

**State-wise dry run**
Input: the 4 by 5 floor above. The table below drops the zero border and shows the floor cells.

| squareSide | col 0 | col 1 | col 2 | col 3 | col 4 |
|---|---|---|---|---|---|
| **row 0** (`1 0 1 0 0`) | 1 | 0 | 1 | 0 | 0 |
| **row 1** (`1 0 1 1 1`) | 1 | 0 | 1 | 1 | 1 |
| **row 2** (`1 1 1 1 1`) | 1 | 1 | 1 | **2** | **2** |
| **row 3** (`1 0 0 1 0`) | 1 | 0 | 0 | 1 | 0 |

Answer: **4**. The best cell is a 2, at row 2 col 3, so the side is 2 and the area is 2 times 2.
No cell reaches 3, because row 3 has racks under the block.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1277 — Count Square Submatrices with All Ones**: the same recurrence, cell for cell. A cell
  holding `s` ends exactly `s` squares, of sides 1 up to `s`. So **sum every cell instead of taking
  the max**, and do not square anything. One switch, `sum` in place of `max`, turns 221 into 1277.
- **LC 85 — Maximal Rectangle**: not this recurrence. Build a histogram of consecutive clear cells
  per row, then run LC 84's monotonic stack on each row.

---

### 45-min SIM — do this one as a full timed interview

Clarify first: do all three edits cost the same, and is the comparison case sensitive. Ask also
whether a replace counts as one edit or as a delete plus an insert. Give two examples. State the
table meaning and the complexity before writing code. Then code, then dry-run the given example,
then sweep edge cases.

## Q5. Fewest single-character fixes to correct a typed word · LC 72 — Edit Distance

**The problem (as an interviewer would say it)**
A search box logs what a user typed and what they meant. You want to score how far apart the two
words are. You may insert one character, delete one character, or replace one character, each
costing one edit. Find the fewest edits that turn the typed word into the intended word.

**Input / Output**
- Input: `source` (string), `target` (string)
- Output: the fewest single-character edits that turn `source` into `target`
- Constraints: 0 <= lengths <= 500, lowercase English letters

**Example**
```
Input:  source = "horse", target = "ros"
Output: 3
Why:    replace 'h' with 'r', delete the 'r', delete the 'e'.
```

**How to recognise it (under 2 minutes)**
- Two strings, and each edit consumes a character from one side or from both.
- That gives a table over **prefix lengths** of the two strings, not over positions.
- The verb is minimise a count of unit-cost operations.
- Any "turn A into B with these single-character operations" prompt is this table.

**The idea in plain words**
Let `editCost[i][j]` be the fewest edits that turn the first `i` characters of `source` into the
first `j` characters of `target`. When the two current characters match, they cost nothing, so the
cell copies the diagonal cell. When they differ, you pay one edit and pick the cheapest of three
moves.

**The three moves, and what each one means**
| Move | Cell you read | What it does to the words |
|---|---|---|
| Replace | diagonal, `editCost[i-1][j-1]` | Swap the source's last character for the target's. Both prefixes shrink by one. |
| Insert | left, `editCost[i][j-1]` | Add the target's last character to the source. Only the target prefix shrinks. |
| Delete | above, `editCost[i-1][j]` | Drop the source's last character. Only the source prefix shrinks. |

The first row and first column are the reason half the bugs happen. Row 0 means an empty source,
so cell `j` is `j` inserts. Column 0 means an empty target, so cell `i` is `i` deletes.

**Approach step by step**
1. Make a table of size `(n+1)` by `(m+1)`.
2. Fill row 0 with `0, 1, 2, ...` and column 0 with `0, 1, 2, ...`.
3. For each cell, if the characters match, copy the diagonal cell.
4. Otherwise write `1 + min(replace, insert, delete)` using the table above.
5. Return the bottom-right cell.

**Complexity**
- Time: O(n * m) because each cell is written once.
- Space: O(n * m) for the table, or O(min(n, m)) keeping one row at a time.

**Edge cases to say out loud**
- Either string empty -> the answer is the other string's length.
- The two strings identical -> the answer is 0.
- No shared characters at all -> the answer is `max(n, m)`.
- One string a prefix of the other -> the answer is the length difference.
- Single characters, `"a"` and `"b"` -> the answer is 1, one replace.

**Java solution**
```java
class Solution {
    // editCost[i][j] = fewest edits turning source's first i characters
    // into target's first j characters.
    public int minDistance(String source, String target) {
        final int n = source.length();
        final int m = target.length();
        int[][] editCost = new int[n + 1][m + 1];

        for (int j = 0; j <= m; ++j) editCost[0][j] = j;   // insert j characters
        for (int i = 0; i <= n; ++i) editCost[i][0] = i;   // delete i characters

        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j <= m; ++j) {
                if (source.charAt(i - 1) == target.charAt(j - 1)) {
                    editCost[i][j] = editCost[i - 1][j - 1];   // match is free
                    continue;
                }
                int replaceCost = editCost[i - 1][j - 1];
                int insertCost  = editCost[i][j - 1];
                int deleteCost  = editCost[i - 1][j];
                editCost[i][j] = 1 + Math.min(replaceCost, Math.min(insertCost, deleteCost));
            }
        }
        return editCost[n][m];
    }
}
```

**State-wise dry run**
Input: `source = "horse"`, `target = "ros"`. Rows are prefixes of the source, columns of the target.

| editCost | (empty) | r | ro | ros |
|---|---|---|---|---|
| **(empty)** | 0 | 1 | 2 | 3 |
| **h** | 1 | 1 | 2 | 3 |
| **ho** | 2 | 2 | **1** | 2 |
| **hor** | 3 | 2 | 2 | 2 |
| **hors** | 4 | 3 | 3 | 2 |
| **horse** | 5 | 4 | 4 | **3** |

Answer: **3**. The bottom-right cell is 3, which is replace `h` with `r`, delete `r`, delete `e`.
Notice the cell holding 1, where `o` matched `o` and copied the diagonal for free.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 583 — Delete Operation for Two Strings**: only deletes are allowed. Drop the replace and
  insert branches, or answer `n + m - 2 * LCS`.
- **LC 712 — Minimum ASCII Delete Sum for Two Strings**: the same table, but a delete costs the
  character's ASCII value. Costs are a parameter, not part of the shape.
- **LC 1092 — Shortest Common Supersequence**: the same table, then walk backwards from the corner
  to rebuild the actual string. Any "return the string, not the number" follow-up is this walk.

---

## Q6. Longest shared order of events in two logs · LC 1143 — Longest Common Subsequence

**The problem (as an interviewer would say it)**
Two servers each wrote a log of event codes, one character per event. Some events were dropped
from each log, but the surviving order is correct in both. Find the length of the longest sequence
of events that appears in both logs, in the same order. The events need not be next to each other.

**Input / Output**
- Input: `firstLog` (string), `secondLog` (string)
- Output: the length of the longest common subsequence
- Constraints: 1 <= lengths <= 1000, lowercase English letters

**Example**
```
Input:  firstLog = "abcde", secondLog = "ace"
Output: 3
Why:    "ace" appears in both logs in that order, with gaps allowed in the first.
```

**How to recognise it (under 2 minutes)**
- The word is **subsequence**, so order matters but gaps are allowed.
- Two strings again, so the same prefix-length table as LC 72.
- The verb is maximise a count of matches, not minimise a count of edits.
- Substring or subarray would mean contiguous. That is LC 718, contrasted below.

**The idea in plain words**
Let `sharedLength[i][j]` be the length of the longest common subsequence of the first `i`
characters of `firstLog` and the first `j` characters of `secondLog`. When the two current
characters match, pair them and add 1 to the diagonal cell. When they differ, drop one character
from one side and keep the better of the two results.

*Key insight:* on a mismatch you **carry the best so far** sideways. Nothing resets. That is what
makes gaps free, and it is the exact line that changes in the contiguous version.

**Approach step by step**
1. Make a table of size `(n+1)` by `(m+1)`, all zeros.
2. Row 0 and column 0 stay 0, since an empty log shares nothing.
3. For each cell, if the characters match, write `diagonal + 1`.
4. Otherwise write `max(above, left)`.
5. Return the bottom-right cell.

**Complexity**
- Time: O(n * m) because each cell is written once.
- Space: O(n * m) for the table, or O(min(n, m)) keeping one row.

**Edge cases to say out loud**
- Either string empty -> the answer is 0.
- No shared characters -> the answer is 0.
- One string is a subsequence of the other -> the answer is the shorter length.
- Repeated characters, `"aaa"` and `"aa"` -> the answer is 2.
- Both strings identical -> the answer is the common length.

**Java solution**
```java
class Solution {
    // sharedLength[i][j] = longest common subsequence of firstLog's first i
    // characters and secondLog's first j characters.
    public int longestCommonSubsequence(String firstLog, String secondLog) {
        final int n = firstLog.length();
        final int m = secondLog.length();
        int[][] sharedLength = new int[n + 1][m + 1];

        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j <= m; ++j) {
                if (firstLog.charAt(i - 1) == secondLog.charAt(j - 1)) {
                    sharedLength[i][j] = sharedLength[i - 1][j - 1] + 1;
                } else {
                    int dropFromFirst  = sharedLength[i - 1][j];
                    int dropFromSecond = sharedLength[i][j - 1];
                    // Carry the best result forward. Never reset.
                    sharedLength[i][j] = Math.max(dropFromFirst, dropFromSecond);
                }
            }
        }
        return sharedLength[n][m];
    }
}
```

**State-wise dry run**
Input: `firstLog = "abcde"`, `secondLog = "ace"`.

| sharedLength | (empty) | a | ac | ace |
|---|---|---|---|---|
| **(empty)** | 0 | 0 | 0 | 0 |
| **a** | 0 | 1 | 1 | 1 |
| **ab** | 0 | 1 | 1 | 1 |
| **abc** | 0 | 1 | 2 | 2 |
| **abcd** | 0 | 1 | 2 | 2 |
| **abcde** | 0 | 1 | 2 | **3** |

Answer: **3**. The bottom-right cell is 3, the sequence `"ace"`. Watch the 1s and 2s spread
sideways on mismatches. That spreading is what the contiguous version forbids.

**The contrast that matters: LC 718 — Maximum Length of Repeated Subarray**
LC 718 asks for the longest **contiguous** run shared by two arrays. Same table shape, two changes.

1. On a mismatch, write **0**. A run must be unbroken, so a mismatch kills it. You may not carry
   the best so far sideways.
2. Because values no longer climb towards the corner, the answer is the **largest cell anywhere in
   the table**, not the bottom-right cell.

```java
// LC 718 — contiguous runs. Mismatch resets to 0, and the answer is a global max.
static int findLength(int[] first, int[] second) {
    final int n = first.length;
    final int m = second.length;
    int[][] runLength = new int[n + 1][m + 1];
    int bestRun = 0;

    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            boolean same = (first[i - 1] == second[j - 1]);
            runLength[i][j] = same ? runLength[i - 1][j - 1] + 1 : 0;  // reset, not max
            bestRun = Math.max(bestRun, runLength[i][j]);              // global max
        }
    }
    return bestRun;
}
```

LC 718 dry run: `first = [1,2,3,2,1]`, `second = [3,2,1,4,7]`.

| runLength | (empty) | 3 | 2 | 1 | 4 | 7 |
|---|---|---|---|---|---|---|
| **(empty)** | 0 | 0 | 0 | 0 | 0 | 0 |
| **1** | 0 | 0 | 0 | 1 | 0 | 0 |
| **2** | 0 | 0 | 1 | 0 | 0 | 0 |
| **3** | 0 | 1 | 0 | 0 | 0 | 0 |
| **2** | 0 | 0 | 2 | 0 | 0 | 0 |
| **1** | 0 | 0 | 0 | **3** | 0 | 0 |

Answer: **3**. The largest cell is 3, not the corner cell, and it marks the run `[3,2,1]`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 516 — Longest Palindromic Subsequence**: run this same routine on `s` and `reverse(s)`.
- **LC 1035 — Uncrossed Lines**: identical to LC 1143 with numbers instead of characters.
- **LC 1458 — Max Dot Product of Two Subsequences**: same table, but a match pays the product, and
  values can be negative, so the empty answer is not allowed.
- **LC 1092 — Shortest Common Supersequence**: the answer length is `n + m - LCS`, plus a backwards
  walk to build the string.

---

## Q7. Longest mirror-image stretch in a serial code · LC 5 — Longest Palindromic Substring

**The problem (as an interviewer would say it)**
A factory prints serial codes on parts. A quality check flags a code when it contains a long
stretch that reads the same forwards and backwards. The stretch must be one unbroken run of
characters. Return the longest such stretch in a given code.

**Input / Output**
- Input: `code` (string)
- Output: the longest substring of `code` that reads the same both ways
- Constraints: 1 <= length <= 1000, letters and digits

**Example**
```
Input:  code = "babad"
Output: "bab"
Why:    "bab" reads the same both ways; "aba" is also 3 long and equally correct.
```

**How to recognise it (under 2 minutes)**
- The word is **substring**, so the stretch is unbroken.
- Every palindrome has a centre, and a string of length `n` has only `2n - 1` possible centres.
- So you can expand outward from each centre instead of filling a table.
- Subsequence instead of substring would be a different problem, LC 516.

**The idea in plain words**
There are two kinds of centre and you must try both. An **odd**-length palindrome is centred on a
single character, like `aba`. An **even**-length palindrome is centred on the gap between two
characters, like `abba`. So for each index you expand twice: once from `(index, index)` for odd
lengths, and once from `(index, index + 1)` for even lengths.

Expanding means walking `left` down and `right` up while the two characters match and both stay in
bounds. When the loop stops it has already stepped one place too far on both sides. So the
palindrome length is `right - left - 1` and it starts at `left + 1`. Write that arithmetic down
before you code it.

**Approach step by step**
1. Track `bestStart = 0` and `bestLength = 1`.
2. For each index, call an expand helper with `(index, index)` for odd centres.
3. Call the same helper with `(index, index + 1)` for even centres.
4. Inside the helper, widen while in bounds and the characters match.
5. On exit, compute the length and start, and record them if the length beats the best.
6. Return `code.substring(bestStart, bestStart + bestLength)`.

**Complexity**
- Time: O(n^2) worst case, when every character is the same and each centre expands fully.
- Space: O(1) extra, since nothing but counters is kept.

**Edge cases to say out loud**
- Length 1 -> return the whole string.
- All characters the same, `"aaaa"` -> the whole string, which fully exercises the even centres.
- No palindrome longer than 1, `"abcd"` -> return any single character, so start `bestLength` at 1.
- Length 2 with equal characters, `"aa"` -> the even centre finds it and the odd centre cannot.
- Ties -> the first one found wins with a strict `>`. Confirm the interviewer accepts that.

**Java solution**
```java
class Solution {
    private int bestStart;
    private int bestLength;

    public String longestPalindrome(String code) {
        if (code.isEmpty()) return "";
        final int n = code.length();
        bestStart = 0;
        bestLength = 1;

        for (int index = 0; index < n; ++index) {
            expandFromCentre(code, index, index);        // odd length, centre on a character
            expandFromCentre(code, index, index + 1);    // even length, centre in a gap
        }
        return code.substring(bestStart, bestStart + bestLength);
    }

    // Widen outward from a centre while both sides match, then record the run.
    private void expandFromCentre(String code, int left, int right) {
        final int n = code.length();
        while (left >= 0 && right < n && code.charAt(left) == code.charAt(right)) {
            --left;
            ++right;
        }
        // The loop stepped one place too far on both sides.
        int length = right - left - 1;
        int start  = left + 1;
        if (length > bestLength) {
            bestLength = length;
            bestStart  = start;
        }
    }
}
```

**State-wise dry run**
Input: `code = "babad"`. One row per call to the helper.

| Step | Centre | left, right on exit | length | start | bestLength | What happened |
|---|---|---|---|---|---|---|
| 1 | odd at 0 | -1, 1 | 1 | 0 | 1 | `"b"` alone, ties the start value |
| 2 | even at 0, 1 | 0, 1 | 0 | 1 | 1 | `b` and `a` differ, nothing found |
| 3 | odd at 1 | -1, 3 | 3 | 0 | **3** | `"bab"` matched outward, record it |
| 4 | even at 1, 2 | 1, 2 | 0 | 2 | 3 | `a` and `b` differ |
| 5 | odd at 2 | 0, 4 | 3 | 1 | 3 | `"aba"` is 3 long, not longer, so `"bab"` stands |
| 6 | even at 2, 3 | 2, 3 | 0 | 3 | 3 | `b` and `a` differ |
| 7 | odd at 3 | 2, 4 | 1 | 3 | 3 | `"a"` alone |
| 8 | even at 3, 4 | 3, 4 | 0 | 4 | 3 | `a` and `d` differ |
| 9 | odd at 4 | 3, 5 | 1 | 4 | 3 | `"d"` alone, scan ends |

Answer: **"bab"**. Step 3 set the best, and step 5 shows why a tie does not overwrite it.

Even-centre check on `code = "cbbd"`: the call `expandFromCentre(1, 2)` matches `b` against `b`,
then exits with `left = 0` and `right = 3`. So the length is `3 - 0 - 1 = 2` and the start is 1,
giving `"bb"`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 647 — Palindromic Substrings**: the same two centres, but add 1 to a counter on every
  successful widening step instead of tracking a longest run.
- **LC 516 — Longest Palindromic Subsequence**: gaps are allowed, so centres do not apply. Run the
  LC 1143 routine on `s` and `reverse(s)`.
- **LC 214 — Shortest Palindrome**: build a KMP failure table over `s + '#' + reverse(s)` to get
  the longest palindromic prefix. Centres can find it, but KMP is the clean route.

---

## Q8. Matching a filename against a simple pattern · LC 10 — Regular Expression Matching

**The problem (as an interviewer would say it)**
A build tool matches filenames against a small pattern language. A `.` in the pattern matches any
single character. A `*` means the character just before it may repeat zero or more times. The
pattern must cover the whole filename, not just a part of it. Report whether the filename matches.

**Input / Output**
- Input: `text` (string), `pattern` (string of letters, `.`, and `*`)
- Output: `true` when the whole `text` matches the whole `pattern`
- Constraints: 1 <= lengths <= 20, `*` always follows a letter or a `.`

**Example**
```
Input:  text = "aab", pattern = "c*a*b"
Output: true
Why:    "c*" repeats c zero times, "a*" repeats a twice, then 'b' matches 'b'.
```

**How to recognise it (under 2 minutes)**
- A `*` can match zero characters, so a greedy left-to-right scan cannot decide correctly.
- `"aa"` against `"a*"` shows the star must stretch, so you need to try several lengths.
- Two strings again, so it is a table over prefix lengths, holding true or false.
- The `*` rule is the whole problem. Everything else is one line.

**The idea in plain words**
Let `matches[i][j]` be true when the first `i` characters of `text` match the first `j` characters
of `pattern`. An empty text and an empty pattern match, so the top-left cell is true. Every other
cell follows one of four rules, decided by the pattern character at position `j`.

**The four cases**
| Pattern character at `j` | Rule | What it means |
|---|---|---|
| a plain letter `c` | `matches[i][j] = (text[i-1] == c) && matches[i-1][j-1]` | Use one character from each side. They must be equal. |
| `.` | `matches[i][j] = matches[i-1][j-1]` | Use one character from each side. Any character will do. |
| `*`, repeating **zero** times | `matches[i][j] = matches[i][j-2]` | Throw the whole two-character group away. The text is untouched. |
| `*`, repeating **once more** | if the char before `*` matches `text[i-1]`, then also allow `matches[i-1][j]` | The star eats one more text character. The pattern position stays, so it can eat again. |

That last row is the crux. Dropping `i` while holding `j` fixed is how a star stretches to any
length.

**The first row, which people forget**
Row 0 means an empty text. A non-empty pattern can still match it, when the pattern is nothing but
star groups. For each `j` where `pattern[j-1] == '*'`, set `matches[0][j] = matches[0][j-2]`. Trace
`pattern = "a*b*"`: cell 2 copies cell 0 and becomes true, then cell 4 copies cell 2 and becomes
true. So `"a*b*"` matches the empty text.

**Approach step by step**
1. Make a `(n+1)` by `(m+1)` table of false, then set the top-left cell to true.
2. Fill row 0 using the star rule above, left to right.
3. For each cell, if the pattern character is `*`, take the zero-times branch first.
4. Then, if the character before the `*` matches the text character, allow the once-more branch.
5. Otherwise apply the plain-letter or `.` rule.
6. Return the bottom-right cell.

**Complexity**
- Time: O(n * m) because each cell is written once and each does constant work.
- Space: O(n * m) for the table, or O(m) with two rows.

**Edge cases to say out loud**
- `text = ""`, `pattern = "a*b*c*"` -> true, from the row 0 rule.
- `text = ""`, `pattern = ""` -> true. `text = "a"`, `pattern = ""` -> false.
- `text = "aa"`, `pattern = "a"` -> false, since a star-free pattern cannot stretch.
- `text = "ab"`, `pattern = ".*"` -> true, the star repeats the dot twice.
- `text = "aab"`, `pattern = "c*a*b"` -> true, a star used zero times in the middle.
- `text = "mississippi"`, `pattern = "mis*is*p*."` -> false, the case a greedy scan gets wrong.

**Java solution**
```java
class Solution {
    // matches[i][j] = do text's first i characters match pattern's first j characters?
    public boolean isMatch(String text, String pattern) {
        final int n = text.length();
        final int m = pattern.length();
        boolean[][] matches = new boolean[n + 1][m + 1];
        matches[0][0] = true;

        // Empty text against a non-empty pattern: only "x*" groups can survive.
        // A valid pattern never begins with '*', so j - 2 is always in range here.
        for (int j = 1; j <= m; ++j) {
            if (pattern.charAt(j - 1) == '*') matches[0][j] = matches[0][j - 2];
        }

        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j <= m; ++j) {
                char patternChar = pattern.charAt(j - 1);
                char textChar    = text.charAt(i - 1);

                if (patternChar == '*') {
                    char repeated = pattern.charAt(j - 2);
                    boolean starUsedZeroTimes = matches[i][j - 2];
                    matches[i][j] = starUsedZeroTimes;

                    boolean repeatedFits = (repeated == '.' || repeated == textChar);
                    if (repeatedFits) {
                        // Eat one more text character and keep the same pattern spot.
                        boolean starEatsOneMore = matches[i - 1][j];
                        matches[i][j] = matches[i][j] || starEatsOneMore;
                    }
                } else {
                    boolean charactersLineUp = (patternChar == '.' || patternChar == textChar);
                    matches[i][j] = charactersLineUp && matches[i - 1][j - 1];
                }
            }
        }
        return matches[n][m];
    }
}
```

**State-wise dry run**
Input: `text = "aab"`, `pattern = "c*a*b"`. Columns are pattern prefixes, rows are text prefixes.

| matches | (empty) | c | c* | c*a | c*a* | c*a*b |
|---|---|---|---|---|---|---|
| **(empty)** | T | F | T | F | T | F |
| **a** | F | F | F | T | T | F |
| **aa** | F | F | F | F | T | F |
| **aab** | F | F | F | F | F | **T** |

Answer: **true**. The bottom-right cell is true. Column `c*a*` stayed true while the star ate both
`a` characters. Then the plain `b` matched, reading that true value from the diagonal.

Counter-check: `text = "aa"`, `pattern = "a"` needs the cell at row `aa`, column `a`. That reads
the diagonal cell at row `a`, column empty, which is false. So the answer is false.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 44 — Wildcard Matching**: here `*` stands alone and matches any run of characters, and `?`
  behaves like `.`. The rule collapses to `matches[i][j] = matches[i-1][j] || matches[i][j-1]`. Do
  it right after LC 10 so the two meanings of `*` stay separate in your head.

---

## Q9. Checking whether two streams were merged into one · LC 97 — Interleaving String

**The problem (as an interviewer would say it)**
Two sensors each wrote a stream of readings, one character per reading. A collector claims it
merged both streams into a single file, keeping each sensor's own order intact and adding nothing.
Given the two streams and the merged file, decide whether the claim can be true.

**Input / Output**
- Input: `firstStream`, `secondStream`, `merged`, all strings
- Output: `true` when `merged` is an interleaving of the two streams
- Constraints: 0 <= lengths <= 100, lowercase English letters

**Example**
```
Input:  firstStream = "aabcc", secondStream = "dbbca", merged = "aadbbcbcac"
Output: true
Why:    take "aa", then "dbbc", then "bc", then "a", then "c", alternating sources.
```

**How to recognise it (under 2 minutes)**
- The only choice at each step is which stream supplied the next merged character.
- Greedy fails when both streams offer the same character, as with `"aa"` and `"ab"`.
- So it is a table of true or false over how much of each stream you have used.
- The third index is free. After using `i` and `j` characters you sit at position `i + j`.

**The idea in plain words**
Let `canBuild[i][j]` be true when the first `i` characters of `firstStream` and the first `j` of
`secondStream` interleave into exactly the first `i + j` characters of `merged`. Before anything
else, check that the two stream lengths add up to the merged length. Otherwise no interleaving
exists and the table is meaningless.

For a cell, the last merged character came from one stream or the other. So a cell is true in two
cases. Either the left neighbour is true and the second stream supplies that character. Or the
upper neighbour is true and the first stream supplies it.

**Approach step by step**
1. Reject immediately when `firstStream.size() + secondStream.size() != merged.size()`.
2. Make a `(n+1)` by `(m+1)` table of false and set the top-left cell to true.
3. Fill row 0 by matching `secondStream` against `merged` one character at a time.
4. Fill column 0 by matching `firstStream` against `merged` the same way.
5. For each other cell, take the merged character at `i + j - 1` and try both sources.
6. Return the bottom-right cell.

**Complexity**
- Time: O(n * m) because each cell is written once.
- Space: O(n * m) for the table, or O(m) keeping one row.

**Edge cases to say out loud**
- Lengths do not add up -> false, before touching the table.
- One stream empty -> the answer is whether the other stream equals the merged file.
- All three empty -> true.
- Heavy duplicates, `"aaa"` and `"aaa"` -> the case that proves greedy is wrong.
- The first row and column stop being true at the first mismatch, which the `&&` handles.

**Java solution**
```java
class Solution {
    // canBuild[i][j] = can firstStream's first i characters and secondStream's
    // first j characters interleave into merged's first i + j characters?
    public boolean isInterleave(String firstStream, String secondStream, String merged) {
        final int n = firstStream.length();
        final int m = secondStream.length();
        if (n + m != merged.length()) return false;

        boolean[][] canBuild = new boolean[n + 1][m + 1];
        canBuild[0][0] = true;

        for (int j = 1; j <= m; ++j)          // second stream only
            canBuild[0][j] = canBuild[0][j - 1] && secondStream.charAt(j - 1) == merged.charAt(j - 1);
        for (int i = 1; i <= n; ++i)          // first stream only
            canBuild[i][0] = canBuild[i - 1][0] && firstStream.charAt(i - 1) == merged.charAt(i - 1);

        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j <= m; ++j) {
                char nextMerged = merged.charAt(i + j - 1);
                boolean fromFirst  = canBuild[i - 1][j] && firstStream.charAt(i - 1) == nextMerged;
                boolean fromSecond = canBuild[i][j - 1] && secondStream.charAt(j - 1) == nextMerged;
                canBuild[i][j] = fromFirst || fromSecond;
            }
        }
        return canBuild[n][m];
    }
}
```

**State-wise dry run**
Input: `firstStream = "aabcc"`, `secondStream = "dbbca"`, `merged = "aadbbcbcac"`.
Lengths check out: 5 plus 5 is 10.

| canBuild | (empty) | d | db | dbb | dbbc | dbbca |
|---|---|---|---|---|---|---|
| **(empty)** | T | F | F | F | F | F |
| **a** | T | F | F | F | F | F |
| **aa** | T | T | T | T | T | F |
| **aab** | F | T | T | F | T | F |
| **aabc** | F | F | T | T | T | T |
| **aabcc** | F | F | F | T | F | **T** |

Answer: **true**. The bottom-right cell is true. Row `aa` opens the whole middle of the table,
because `"aa"` from the first stream lines up with the merged file's first two characters.

Counter-check: with `merged = "aadbbbaccc"` the same table dies after `"aadbb"`, since neither
stream offers the character the merged file wants next. So the answer is false.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1143 — Longest Common Subsequence**: the same two-prefix table shape, holding a count
  instead of a true or false.
- The reduction itself: when a merge of two sequences is being checked, drop the third pointer. It
  is always `i + j`. LC 1463 uses the same trick with a shared row index.

---

## 60-second recap

> **The two questions:** what does one cell mean in plain English, and which way does the table fill?
>
> | Skeleton | Rule for one cell | Problems |
> |---|---|---|
> | Grid, counting | `above + left` | **62**, 63 |
> | Grid, cheapest | `min(above, left) + toll` | **64**, 120, 931, 1594 |
> | Grid, filled **backwards** | `max(1, min(below, right) - room)` | **174** |
> | Square ending at a cell | `min(above, left, diagonal) + 1` | **221**, and **1277 sums instead of maxing** |
> | Two strings, fewest edits | match copies the diagonal, else `1 + min(replace, insert, delete)` | **72**, 583, 712, 1092 |
> | Two strings, most matches | match adds 1 to the diagonal, else `max(above, left)` | **1143**, 516, 1035, 1458 |
> | Two strings, contiguous run | match adds 1, **mismatch writes 0**, answer is the largest cell | **718** |
> | Centres | expand odd `(i, i)` and even `(i, i+1)` | **5**, 647, 214 |
> | Pattern with a star | zero times reads `[i][j-2]`, once more reads `[i-1][j]`, plus the row 0 seed | **10**, 44 |
> | True or false reachability | last character came from one stream or the other, third index is `i + j` | **97** |
>
> **Three traps that cost the most points.** Forgetting `max(1, ...)` in LC 174. Carrying the best
> sideways in LC 718, where a mismatch must reset to 0. Skipping the row 0 seed in LC 10, which is
> what makes `"a*b*"` match an empty text.
>
> **The three moves in LC 72:** diagonal is replace, left is insert, above is delete.
>
> Log every problem in `PROGRESS.md` with your recognition time and a verdict. Anything marked
> AGAIN gets re-derived from memory in tomorrow's warm-up and again at the Day 19 checkpoint.
