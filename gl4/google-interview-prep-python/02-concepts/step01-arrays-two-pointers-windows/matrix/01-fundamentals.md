# Matrix Fundamentals

## 1. Traversal Patterns

### Row-Major Traversal
Visit all elements left-to-right, top-to-bottom.

```python
def row_major(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    for i in range(m):
        for j in range(n):
            pass  # process matrix[i][j]
```

### Column-Major Traversal
Visit all elements top-to-bottom, left-to-right.

```python
def col_major(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    for j in range(n):
        for i in range(m):
            pass  # process matrix[i][j]
```

### Diagonal Traversal (Top-Left to Bottom-Right)
Elements on the same diagonal satisfy: `row - col = constant`.

```python
# There are (m + n - 1) diagonals
def diagonal_traversal(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    # d ranges from -(n-1) to (m-1), representing row - col
    for d in range(-(n - 1), m):
        for i in range(max(0, d), min(m, d + n)):
            j = i - d
            pass  # process matrix[i][j]
```

### Anti-Diagonal Traversal (Top-Right to Bottom-Left)
Elements on the same anti-diagonal satisfy: `row + col = constant`.

```python
def anti_diagonal_traversal(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    # sum ranges from 0 to m + n - 2
    for s in range(m + n - 1):
        for i in range(max(0, s - n + 1), min(m - 1, s) + 1):
            j = s - i
            pass  # process matrix[i][j]
```

### Spiral Traversal
Visit elements in spiral order (outer layer inward).

```python
def spiral_order(matrix: list[list[int]]) -> list[int]:
    result = []
    m, n = len(matrix), len(matrix[0])
    top, bottom, left, right = 0, m - 1, 0, n - 1

    while top <= bottom and left <= right:
        # Traverse right
        for j in range(left, right + 1):
            result.append(matrix[top][j])
        top += 1

        # Traverse down
        for i in range(top, bottom + 1):
            result.append(matrix[i][right])
        right -= 1

        # Traverse left
        if top <= bottom:
            for j in range(right, left - 1, -1):
                result.append(matrix[bottom][j])
            bottom -= 1

        # Traverse up
        if left <= right:
            for i in range(bottom, top - 1, -1):
                result.append(matrix[i][left])
            left += 1
    return result
```

---

## 2. Rotation and Reflection

### Transpose (Swap rows and columns)
For element at (i, j), it moves to (j, i).

```python
# In-place transpose for square matrix
def transpose(matrix: list[list[int]]) -> None:
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
```

### Rotation Formulas

| Rotation | Formula | Shortcut |
|----------|---------|----------|
| 90 CW | (i, j) -> (j, n-1-i) | Transpose + Reverse each row |
| 90 CCW | (i, j) -> (n-1-j, i) | Transpose + Reverse each column |
| 180 | (i, j) -> (n-1-i, n-1-j) | Reverse each row + Reverse each column |

```python
# Rotate 90 degrees clockwise in-place
def rotate_90_cw(matrix: list[list[int]]) -> None:
    n = len(matrix)
    # Step 1: Transpose
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    # Step 2: Reverse each row
    for i in range(n):
        matrix[i].reverse()


# Rotate 90 degrees counter-clockwise in-place
def rotate_90_ccw(matrix: list[list[int]]) -> None:
    n = len(matrix)
    # Step 1: Transpose
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    # Step 2: Reverse each column
    for j in range(n):
        for i in range(n // 2):
            matrix[i][j], matrix[n - 1 - i][j] = matrix[n - 1 - i][j], matrix[i][j]
```

### Reflection

```python
# Reflect over vertical axis (mirror left-right)
def reflect_vertical(matrix: list[list[int]]) -> None:
    n = len(matrix)
    for i in range(n):
        matrix[i].reverse()


# Reflect over horizontal axis (mirror top-bottom)
def reflect_horizontal(matrix: list[list[int]]) -> None:
    n = len(matrix)
    for i in range(n // 2):
        matrix[i], matrix[n - 1 - i] = matrix[n - 1 - i], matrix[i]
```

---

## 3. Direction Arrays

### 4-Directional (Up, Down, Left, Right)

```python
# Standard 4-direction: up, down, left, right
dx = [-1, 1, 0, 0]
dy = [0, 0, -1, 1]

# Usage
for d in range(4):
    nx = x + dx[d]
    ny = y + dy[d]
    if 0 <= nx < m and 0 <= ny < n:
        pass  # process neighbor (nx, ny)
```

### 8-Directional (Including Diagonals)

```python
dx = [-1, -1, -1, 0, 0, 1, 1, 1]
dy = [-1, 0, 1, -1, 1, -1, 0, 1]
```

### Boundary Checking Template

```python
def in_bounds(r: int, c: int) -> bool:
    return 0 <= r < m and 0 <= c < n
```

### Named Directions (useful for simulation)

```python
# North=0, East=1, South=2, West=3
# Turning right: (dir + 1) % 4
# Turning left:  (dir + 3) % 4
dr = [-1, 0, 1, 0]  # row delta
dc = [0, 1, 0, -1]  # col delta
```

---

## 4. 2D Prefix Sum

### Building the Prefix Sum

For a matrix `mat`, the prefix sum `pre[i][j]` represents the sum of all elements in the submatrix from (0,0) to (i-1, j-1).

```python
# 1-indexed prefix sum (avoids boundary checks)
def build_prefix_sum(mat: list[list[int]]) -> list[list[int]]:
    m, n = len(mat), len(mat[0])
    pre = [[0] * (n + 1) for _ in range(m + 1)]

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            pre[i][j] = (mat[i - 1][j - 1]
                         + pre[i - 1][j]
                         + pre[i][j - 1]
                         - pre[i - 1][j - 1])
    return pre
```

### Querying a Submatrix Sum

Sum of elements from (r1, c1) to (r2, c2) inclusive (0-indexed in original matrix):

```python
# r1, c1, r2, c2 are 0-indexed in the original matrix
def query_sum(pre: list[list[int]], r1: int, c1: int, r2: int, c2: int) -> int:
    # Convert to 1-indexed for prefix sum
    r1 += 1
    c1 += 1
    r2 += 1
    c2 += 1
    return pre[r2][c2] - pre[r1 - 1][c2] - pre[r2][c1 - 1] + pre[r1 - 1][c1 - 1]
```

### Visualization

```
pre[r2][c2]  = Total area from (0,0) to (r2,c2)
pre[r1-1][c2] = Area above the query rectangle
pre[r2][c1-1] = Area left of the query rectangle
pre[r1-1][c1-1] = Overlap counted twice (add back)

Answer = pre[r2][c2] - pre[r1-1][c2] - pre[r2][c1-1] + pre[r1-1][c1-1]
```

### Applications
- Range sum query in O(1)
- Finding submatrices with given sum
- Threshold-based decisions on submatrix regions
- Counting elements in rectangular regions (combine with frequency matrices)

---

## 5. Common Patterns Summary

| Pattern | When to Use | Complexity |
|---------|-------------|------------|
| Layer-by-layer | Spiral, rotation, peeling | O(m*n) |
| Direction array | BFS/DFS on grid, simulation | O(m*n) |
| Transpose + Reverse | Rotation by 90 degrees | O(n^2) |
| 2D Prefix Sum | Multiple submatrix sum queries | O(m*n) build, O(1) query |
| State encoding | In-place updates (Game of Life) | O(m*n) time, O(1) space |
| Coordinate mapping | Diagonal grouping (row+col, row-col) | O(m*n) |
