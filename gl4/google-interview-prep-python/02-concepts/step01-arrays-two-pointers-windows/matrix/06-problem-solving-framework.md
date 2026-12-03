# Problem-Solving Framework for Matrix Problems

## Decision Tree

```
Is this a matrix problem?
|
|-- Traversal/Output order?
|   |-- Spiral? --> Four-boundary technique
|   |-- Diagonal? --> Group by (row+col) or (row-col)
|   |-- Zigzag? --> Simulate direction or use cycle length
|   |-- Layer-by-layer? --> Process outer ring, recurse inward
|
|-- Transformation/Rotation?
|   |-- 90 CW? --> Transpose + Reverse rows
|   |-- 90 CCW? --> Transpose + Reverse columns
|   |-- 180? --> Reverse rows + Reverse columns
|   |-- Reflection? --> Reverse rows or columns depending on axis
|
|-- Find submatrix with property?
|   |-- Sum-based query? --> 2D prefix sum
|   |-- Largest all-1s square? --> DP: min(top, left, diag) + 1
|   |-- Largest all-1s rectangle? --> Histogram per row + monotonic stack
|   |-- Bordered square? --> Consecutive-1s arrays (left, top)
|   |-- Can rearrange columns? --> Sort heights, greedy area
|
|-- Geometry on points?
|   |-- Find rectangle/square? --> Hash set for corner lookup
|   |-- Area with overlaps? --> Sweep line + coordinate compression
|   |-- Angle/visibility? --> atan2 + sliding window on sorted angles
|
|-- Simulation on grid?
|   |-- Movement with obstacles? --> Direction array + set for obstacles
|   |-- State transitions (Game of Life)? --> Bit encoding for in-place
|   |-- Line of sight / guarding? --> Ray cast in 4 directions
|
|-- Search on grid (BFS/DFS)?
|   |-- See graph/search study guide
```

---

## Direction Arrays Reference

### 4-Directional Movement

```python
# Option 1: Separate lists
dx = [-1, 1, 0, 0]
dy = [0, 0, -1, 1]

# Option 2: Tuples
dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]

# Option 3: Single list trick
dir4 = [0, 1, 0, -1, 0]  # Adjacent pairs give (dx, dy)
# Usage: for d in range(4): nx = x + dir4[d]; ny = y + dir4[d + 1]
```

### 8-Directional Movement

```python
dx = [-1, -1, -1, 0, 0, 1, 1, 1]
dy = [-1, 0, 1, -1, 1, -1, 0, 1]

# Alternative: nested loop
for di in range(-1, 2):
    for dj in range(-1, 2):
        if di != 0 or dj != 0:  # skip self
            pass  # process neighbor offset (di, dj)
```

### Named Directions with Turning

```python
# North=0, East=1, South=2, West=3
dr = [-1, 0, 1, 0]
dc = [0, 1, 0, -1]

# Turn right: dir = (dir + 1) % 4
# Turn left:  dir = (dir + 3) % 4
# Turn around: dir = (dir + 2) % 4
```

---

## Layer Rotation Technique

Used for problems that require rotating rings/layers of a matrix (e.g., rotating the outer ring by k positions).

### Concept

A matrix has `min(m, n) / 2` layers (rings). Each layer can be extracted as a 1D array, rotated, and written back.

```
Layer 0 (outermost):
+---+---+---+---+
| * | * | * | * |
+---+---+---+---+
| * |   |   | * |
+---+---+---+---+
| * |   |   | * |
+---+---+---+---+
| * | * | * | * |
+---+---+---+---+

Layer 1 (inner):
+---+---+---+---+
|   |   |   |   |
+---+---+---+---+
|   | * | * |   |
+---+---+---+---+
|   | * | * |   |
+---+---+---+---+
|   |   |   |   |
+---+---+---+---+
```

### Implementation

```python
def rotate_layer(matrix: list[list[int]], layer: int, k: int) -> None:
    m, n = len(matrix), len(matrix[0])
    top, bottom = layer, m - 1 - layer
    left, right = layer, n - 1 - layer

    # Extract layer elements in order (clockwise)
    elements = []
    for j in range(left, right):
        elements.append(matrix[top][j])
    for i in range(top, bottom):
        elements.append(matrix[i][right])
    for j in range(right, left, -1):
        elements.append(matrix[bottom][j])
    for i in range(bottom, top, -1):
        elements.append(matrix[i][left])

    length = len(elements)
    k = k % length  # Normalize rotation amount

    # Rotate: move elements by k positions
    # Use reverse-3-times trick
    elements.reverse()
    elements[:k] = elements[:k][::-1]
    elements[k:] = elements[k:][::-1]

    # Write back
    idx = 0
    for j in range(left, right):
        matrix[top][j] = elements[idx]
        idx += 1
    for i in range(top, bottom):
        matrix[i][right] = elements[idx]
        idx += 1
    for j in range(right, left, -1):
        matrix[bottom][j] = elements[idx]
        idx += 1
    for i in range(bottom, top, -1):
        matrix[i][left] = elements[idx]
        idx += 1
```

### Layer-by-Layer Rotation (4 elements at a time)

For rotating the entire matrix 90 degrees, process each layer and swap 4 elements:

```python
def rotate_layer_90(matrix: list[list[int]]) -> None:
    n = len(matrix)
    for layer in range(n // 2):
        first, last = layer, n - 1 - layer
        for i in range(first, last):
            offset = i - first

            # Save top
            temp = matrix[first][i]
            # Left -> Top
            matrix[first][i] = matrix[last - offset][first]
            # Bottom -> Left
            matrix[last - offset][first] = matrix[last][last - offset]
            # Right -> Bottom
            matrix[last][last - offset] = matrix[i][last]
            # Top -> Right (saved)
            matrix[i][last] = temp
```

---

## When to Use 2D Prefix Sum vs Other Approaches

### Use 2D Prefix Sum When:
1. **Multiple submatrix sum queries** on the same matrix
2. **Finding submatrix with target sum** (fix two rows, reduce to 1D subarray sum)
3. **Threshold-based decisions** (is sum of region <= T?)
4. **Counting elements in regions** (use with indicator matrices)

### Do NOT Use 2D Prefix Sum When:
1. **Finding max/min in submatrix** (use sparse table or segment tree 2D)
2. **Matrix is modified between queries** (use 2D BIT/Fenwick tree)
3. **Only one query** (just iterate directly)
4. **Looking for structural properties** (largest square, rectangle) - use DP

### 2D Prefix Sum Template

```python
# Build O(m*n)  (Python ints never overflow, so no wider type is needed)
pre = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(1, m + 1):
    for j in range(1, n + 1):
        pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]


# Query O(1): sum of submatrix from (r1,c1) to (r2,c2) inclusive [0-indexed]
def query(r1: int, c1: int, r2: int, c2: int) -> int:
    return pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]
```

### Alternative: Fix Two Rows, 1D Problem

For finding submatrix with maximum sum or target sum:

```python
# Fix top row = r1, bottom row = r2
# Collapse columns into 1D array: col_sum[j] = sum of mat[r1..r2][j]
# Then solve 1D subarray problem (max subarray, count subarrays with sum k, etc.)

def max_submatrix_sum(mat: list[list[int]]) -> int:
    m, n = len(mat), len(mat[0])
    max_sum = float('-inf')

    for r1 in range(m):
        col_sum = [0] * n
        for r2 in range(r1, m):
            for j in range(n):
                col_sum[j] += mat[r2][j]

            # Kadane's on col_sum
            cur_max = 0
            for j in range(n):
                cur_max = max(col_sum[j], cur_max + col_sum[j])
                max_sum = max(max_sum, cur_max)
    return max_sum
```

---

## Common Pitfalls

1. **Off-by-one in boundaries**: When using 1-indexed prefix sums, remember to convert between 0-indexed matrix and 1-indexed prefix.

2. **Non-square matrices**: Many rotation tricks only work for n x n. For m x n, transpose creates an n x m matrix (may need new allocation).

3. **Integer overflow in prefix sums**: Python ints never overflow (in C++/Java use `long long` / `long` when values can be large).

4. **Spiral traversal edge cases**: Single row, single column, or 1x1 matrix. The boundary checks `if (top <= bottom)` and `if (left <= right)` handle these.

5. **Direction arrays and boundaries**: Always check bounds BEFORE accessing the grid.

6. **In-place modifications**: If you need current state while computing next state (Game of Life), encode both states or process in correct order.

7. **Coordinate systems**: Be consistent. (row, col) with row increasing downward is standard for matrices. (x, y) with y increasing upward is standard for geometry.

---

## Interview Communication Template

1. **Clarify**: Matrix dimensions? Values range? In-place required? Multiple queries?
2. **State approach**: "I will use [technique] because [reason]."
3. **Handle edges**: Empty matrix, single element, single row/column.
4. **Complexity**: State time and space clearly.
5. **Code**: Write clean code with descriptive variable names.
6. **Verify**: Walk through a small example.
