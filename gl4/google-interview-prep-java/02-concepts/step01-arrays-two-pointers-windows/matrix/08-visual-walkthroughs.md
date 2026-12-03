# Visual Walkthroughs

## 1. Spiral Order Traversal

### Example Matrix (3x4)

```
 1  2  3  4
 5  6  7  8
 9 10 11 12
```

### Step-by-Step Execution

```
State: top=0, bottom=2, left=0, right=3

Step 1: Traverse RIGHT along top row (row 0, col 0->3)
 [1] [2] [3] [4]
  5   6   7   8
  9  10  11  12
Output: 1, 2, 3, 4
top++ => top=1

Step 2: Traverse DOWN along right column (row 1->2, col 3)
  .   .   .   .
  5   6   7  [8]
  9  10  11 [12]
Output: 8, 12
right-- => right=2

Step 3: Traverse LEFT along bottom row (row 2, col 2->0)
Check: top(1) <= bottom(2) ✓
  .   .   .   .
  5   6   7   .
 [9][10][11]  .
Output: 11, 10, 9
bottom-- => bottom=1

Step 4: Traverse UP along left column (row 1->1, col 0)
Check: left(0) <= right(2) ✓
  .   .   .   .
 [5]  6   7   .
  .   .   .   .
Output: 5
left++ => left=1

Step 5: Traverse RIGHT along top row (row 1, col 1->2)
  .   .   .   .
  .  [6] [7]  .
  .   .   .   .
Output: 6, 7
top++ => top=2

Loop condition: top(2) <= bottom(1)? NO → STOP
```

### Final Output: `1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7`

### Visual Path

```
→  →  →  →
         ↓
←  ←  ← ↓
↑        
↑  →  →  
```

---

## 2. Rotation Mechanics (90 CW)

### Original Matrix (4x4)

```
 1  2  3  4
 5  6  7  8
 9 10 11 12
13 14 15 16
```

### Method: Transpose + Reverse Each Row

**Step 1: Transpose** (swap matrix[i][j] with matrix[j][i] for i < j)

```
Before:              After Transpose:
 1  2  3  4          1  5  9 13
 5  6  7  8          2  6 10 14
 9 10 11 12          3  7 11 15
13 14 15 16          4  8 12 16
```

Swaps performed:
- (0,1)↔(1,0): 2↔5
- (0,2)↔(2,0): 3↔9
- (0,3)↔(3,0): 4↔13
- (1,2)↔(2,1): 7↔10
- (1,3)↔(3,1): 8↔14
- (2,3)↔(3,2): 12↔15

**Step 2: Reverse each row**

```
Before:              After Reverse:
 1  5  9 13         13  9  5  1
 2  6 10 14         14 10  6  2
 3  7 11 15         15 11  7  3
 4  8 12 16         16 12  8  4
```

### Verification

Original (0,0)=1 should go to (0,3): ✓ (1 is at position (0,3))
Original (0,3)=4 should go to (3,3): ✓ (4 is at position (3,3))
Original (3,0)=13 should go to (0,0): ✓ (13 is at position (0,0))

Formula: (i,j) → (j, n-1-i) for 90 CW

### Alternative: Layer Rotation (4 elements at a time)

```
Layer 0 (outermost ring):
+----+----+----+----+
| 1→ | 2→ | 3→ | 4  |     Rotate outer ring:
+----+----+----+----+     1→4→16→13→1
| 5  |    |    | 8  |     2→8→15→9→2
+----+----+----+----+     3→12→14→5→3
| 9  |    |    | 12 |
+----+----+----+----+
| 13 | 14 | 15 | 16 |
+----+----+----+----+

Layer 1 (inner ring):
+----+----+
| 6  | 7  |     Rotate inner ring:
+----+----+     6→7→11→10→6
| 10 | 11 |
+----+----+
```

Processing layer 0, first iteration (offset=0):
```
temp = matrix[0][0] = 1
matrix[0][0] = matrix[3][0] = 13    (left→top)
matrix[3][0] = matrix[3][3] = 16    (bottom→left)
matrix[3][3] = matrix[0][3] = 4     (right→bottom)
matrix[0][3] = temp = 1             (top→right)

Result after first swap:
13  2  3  1
 5  6  7  8
 9 10 11 12
16 14 15  4
```

---

## 3. Diagonal Traversal Patterns

### Matrix (4x3)

```
 1  2  3
 4  5  6
 7  8  9
10 11 12
```

### Diagonal Groups (row - col = constant)

```
d = -2: (0,2) → [3]
d = -1: (0,1),(1,2) → [2, 6]
d =  0: (0,0),(1,1),(2,2) → [1, 5, 9]
d =  1: (1,0),(2,1),(3,2) → [4, 8, 12]
d =  2: (2,0),(3,1) → [7, 11]
d =  3: (3,0) → [10]
```

Visual of diagonals (top-left to bottom-right):

```
 [A] [B] [C]       A: diagonal d=0  → 1, 5, 9
 [D] [A] [B]       B: diagonal d=-1 → 2, 6
 [E] [D] [A]       C: diagonal d=-2 → 3
 [F] [E] [D]       D: diagonal d=1  → 4, 8, 12
                    E: diagonal d=2  → 7, 11
                    F: diagonal d=3  → 10
```

### Anti-Diagonal Groups (row + col = constant)

```
s = 0: (0,0) → [1]
s = 1: (0,1),(1,0) → [2, 4]
s = 2: (0,2),(1,1),(2,0) → [3, 5, 7]
s = 3: (1,2),(2,1),(3,0) → [6, 8, 10]
s = 4: (2,2),(3,1) → [9, 11]
s = 5: (3,2) → [12]
```

Visual of anti-diagonals (top-right to bottom-left):

```
 [A] [B] [C]       A: anti-diag s=0 → 1
 [B] [C] [D]       B: anti-diag s=1 → 2, 4
 [C] [D] [E]       C: anti-diag s=2 → 3, 5, 7
 [D] [E] [F]       D: anti-diag s=3 → 6, 8, 10
                    E: anti-diag s=4 → 9, 11
                    F: anti-diag s=5 → 12
```

### LC 498 Diagonal Traverse (Alternating Direction)

For even-indexed anti-diagonals: go UP-RIGHT (bottom to top of anti-diagonal)
For odd-indexed anti-diagonals: go DOWN-LEFT (top to bottom of anti-diagonal)

```
s=0 (even, up-right): 1
s=1 (odd, down-left):  2, 4
s=2 (even, up-right): 7, 5, 3
s=3 (odd, down-left):  6, 8, 10
s=4 (even, up-right): 11, 9
s=5 (odd, down-left):  12

Output: 1, 2, 4, 7, 5, 3, 6, 8, 10, 11, 9, 12
```

Visual path:
```
 1↗  2   3↗
    ↙     ↗
 4   5↗  6
    ↗    ↙
 7   8   9↗
    ↙     ↗
10  11↗ 12
```

---

## 4. Set Matrix Zeroes - Marker Technique

### Original Matrix

```
1  1  1  1
1  0  1  1
1  1  1  0
1  1  1  1
```

### Step 1: Record if first row/col have zeros

```
firstRowZero = false
firstColZero = false
```

### Step 2: Use first row/col as markers (scan interior)

Found zero at (1,1): mark matrix[1][0]=0, matrix[0][1]=0
Found zero at (2,3): mark matrix[2][0]=0, matrix[0][3]=0

```
First row markers:  1  0  1  0
First col markers:  1
                    0  ← marked
                    0  ← marked
                    1
```

### Step 3: Zero out interior based on markers

```
matrix[i][j] = 0 if matrix[i][0]==0 OR matrix[0][j]==0

Row 1 (marker=0): zero entire row
Row 2 (marker=0): zero entire row
Col 1 (marker=0): zero entire column
Col 3 (marker=0): zero entire column

Result (interior only):
 _  _  _  _
 0  0  0  0
 0  0  0  0
 1  0  1  0
```

### Step 4: Handle first row/col

firstRowZero=false, firstColZero=false → no change to first row/col

### Final Result

```
1  0  1  0
0  0  0  0
0  0  0  0
1  0  1  0
```

---

## 5. Game of Life - Bit Encoding

### Original Board

```
0  1  0
0  0  1
1  1  1
0  0  0
```

### Neighbor Count for Each Cell

```
(0,0): neighbors=1  → dead+1 neighbor → stays dead  [00]
(0,1): neighbors=1  → alive+1 neighbor → dies       [01]
(0,2): neighbors=2  → dead+2 neighbors → stays dead [00]
(1,0): neighbors=3  → dead+3 neighbors → born!      [10]
(1,1): neighbors=5  → dead+5 neighbors → stays dead [00]
(1,2): neighbors=3  → alive+3 neighbors → survives  [11]
(2,0): neighbors=1  → alive+1 neighbor → dies       [01]
(2,1): neighbors=3  → alive+3 neighbors → survives  [11]
(2,2): neighbors=2  → alive+2 neighbors → survives  [11]
(3,0): neighbors=2  → dead+2 neighbors → stays dead [00]
(3,1): neighbors=2  → dead+2 neighbors → stays dead [00]
(3,2): neighbors=1  → dead+1 neighbor → stays dead  [00]
```

### Encoded Board (using 2 bits: [next_state | current_state])

```
Encoding: 00=dead→dead, 01=alive→dead, 10=dead→alive, 11=alive→alive

00  01  00       (decimal: 0  1  0)
10  00  11       (decimal: 2  0  3)
01  11  11       (decimal: 1  3  3)
00  00  00       (decimal: 0  0  0)
```

### Right-shift all values (>> 1) to get next state

```
0  0  0
1  0  1
0  1  1
0  0  0
```

---

## 6. 2D Prefix Sum Construction

### Original Matrix

```
1  2  3
4  5  6
7  8  9
```

### Building Prefix Sum (1-indexed)

```
pre[i][j] = mat[i-1][j-1] + pre[i-1][j] + pre[i][j-1] - pre[i-1][j-1]

Step by step (pre array, with 0-border):

     j=0  j=1  j=2  j=3
i=0:  0    0    0    0
i=1:  0    1    3    6
i=2:  0    5   12   21
i=3:  0   12   27   45

Calculation for pre[2][2]:
= mat[1][1] + pre[1][2] + pre[2][1] - pre[1][1]
= 5 + 3 + 5 - 1 = 12 ✓ (sum of top-left 2x2: 1+2+4+5=12)
```

### Query Example: Sum from (1,1) to (2,2) [0-indexed]

```
Query rectangle (shaded):
1  2  3
4 [5][6]
7 [8][9]

Using 1-indexed prefix:
= pre[3][3] - pre[1][3] - pre[3][1] + pre[1][1]
= 45 - 6 - 12 + 1
= 28

Verify: 5 + 6 + 8 + 9 = 28 ✓
```

### Visual of Inclusion-Exclusion

```
+--+--+--+--+     pre[r2][c2] = entire area
|  |  |  |  |     
+--+==+==+==+     pre[r1-1][c2] = area above (subtract)
|  ‖  |  |  ‖     
+--+==+==+==+     pre[r2][c1-1] = area left (subtract)
|  |  |  |  |     
+--+--+--+--+     pre[r1-1][c1-1] = overlap (add back)

Answer = [whole] - [above] - [left] + [overlap]
```

---

## 7. Maximal Rectangle via Histogram

### Binary Matrix

```
1  0  1  0  0
1  0  1  1  1
1  1  1  1  1
1  0  0  1  0
```

### Heights Array After Each Row

```
Row 0: heights = [1, 0, 1, 0, 0]   → max rect = 1
Row 1: heights = [2, 0, 2, 1, 1]   → max rect = 3 (height 1, width 3)
Row 2: heights = [3, 1, 3, 2, 2]   → max rect = 6 (height 2, width 3) ← ANSWER
Row 3: heights = [4, 0, 0, 3, 0]   → max rect = 4 (height 4, width 1)
```

### Detailed: Histogram for Row 2 → [3, 1, 3, 2, 2]

```
     _       _
    |3|     |3|  _   _
    | |  _  | | |2| |2|
    | | |1| | | | | | |
    |_| |_| |_| |_| |_|
     0   1   2   3   4
```

Monotonic stack processing:
```
i=0: push 0, stack=[0]
i=1: h[1]=1 < h[0]=3, pop 0: area = 3*1 = 3. push 1, stack=[1]
i=2: h[2]=3 > h[1]=1, push 2, stack=[1,2]
i=3: h[3]=2 < h[2]=3, pop 2: area = 3*(3-1-1) = 3. push 3, stack=[1,3]
i=4: h[4]=2 >= h[3]=2, push 4, stack=[1,3,4]
i=5: (sentinel h=0)
     pop 4: area = 2*(5-3-1) = 2
     pop 3: area = 2*(5-1-1) = 6  ← MAX
     pop 1: area = 1*5 = 5

Maximum rectangle area = 6 (height=2, spanning columns 1-3 in the histogram)
```

This corresponds to the 2x3 rectangle in the original matrix:
```
1  0  1  0  0
1  0 [1  1  1]
1  1 [1  1  1]
1  0  0  1  0
```
