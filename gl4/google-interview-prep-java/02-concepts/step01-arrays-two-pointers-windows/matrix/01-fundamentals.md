# Matrix Fundamentals

## 1. Traversal Patterns

### Row-Major Traversal
Visit all elements left-to-right, top-to-bottom.

```java
void rowMajor(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            // process matrix[i][j]
        }
    }
}
```

### Column-Major Traversal
Visit all elements top-to-bottom, left-to-right.

```java
void colMajor(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    for (int j = 0; j < n; j++) {
        for (int i = 0; i < m; i++) {
            // process matrix[i][j]
        }
    }
}
```

### Diagonal Traversal (Top-Left to Bottom-Right)
Elements on the same diagonal satisfy: `row - col = constant`.

```java
// There are (m + n - 1) diagonals
void diagonalTraversal(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    // d ranges from -(n-1) to (m-1), representing row - col
    for (int d = -(n - 1); d <= m - 1; d++) {
        for (int i = Math.max(0, d); i < Math.min(m, d + n); i++) {
            int j = i - d;
            // process matrix[i][j]
        }
    }
}
```

### Anti-Diagonal Traversal (Top-Right to Bottom-Left)
Elements on the same anti-diagonal satisfy: `row + col = constant`.

```java
void antiDiagonalTraversal(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    // sum ranges from 0 to m + n - 2
    for (int s = 0; s <= m + n - 2; s++) {
        for (int i = Math.max(0, s - n + 1); i <= Math.min(m - 1, s); i++) {
            int j = s - i;
            // process matrix[i][j]
        }
    }
}
```

### Spiral Traversal
Visit elements in spiral order (outer layer inward).

```java
List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> result = new ArrayList<>();
    int m = matrix.length, n = matrix[0].length;
    int top = 0, bottom = m - 1, left = 0, right = n - 1;

    while (top <= bottom && left <= right) {
        // Traverse right
        for (int j = left; j <= right; j++)
            result.add(matrix[top][j]);
        top++;

        // Traverse down
        for (int i = top; i <= bottom; i++)
            result.add(matrix[i][right]);
        right--;

        // Traverse left
        if (top <= bottom) {
            for (int j = right; j >= left; j--)
                result.add(matrix[bottom][j]);
            bottom--;
        }

        // Traverse up
        if (left <= right) {
            for (int i = bottom; i >= top; i--)
                result.add(matrix[i][left]);
            left++;
        }
    }
    return result;
}
```

---

## 2. Rotation and Reflection

### Transpose (Swap rows and columns)
For element at (i, j), it moves to (j, i).

```java
// In-place transpose for square matrix
void transpose(int[][] matrix) {
    int n = matrix.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int tmp = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = tmp;
        }
    }
}
```

### Rotation Formulas

| Rotation | Formula | Shortcut |
|----------|---------|----------|
| 90 CW | (i, j) -> (j, n-1-i) | Transpose + Reverse each row |
| 90 CCW | (i, j) -> (n-1-j, i) | Transpose + Reverse each column |
| 180 | (i, j) -> (n-1-i, n-1-j) | Reverse each row + Reverse each column |

```java
// Rotate 90 degrees clockwise in-place
void rotate90CW(int[][] matrix) {
    int n = matrix.length;
    // Step 1: Transpose
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int tmp = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = tmp;
        }
    // Step 2: Reverse each row
    for (int i = 0; i < n; i++)
        for (int l = 0, r = n - 1; l < r; l++, r--) {
            int tmp = matrix[i][l];
            matrix[i][l] = matrix[i][r];
            matrix[i][r] = tmp;
        }
}

// Rotate 90 degrees counter-clockwise in-place
void rotate90CCW(int[][] matrix) {
    int n = matrix.length;
    // Step 1: Transpose
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int tmp = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = tmp;
        }
    // Step 2: Reverse each column
    for (int j = 0; j < n; j++)
        for (int i = 0; i < n / 2; i++) {
            int tmp = matrix[i][j];
            matrix[i][j] = matrix[n - 1 - i][j];
            matrix[n - 1 - i][j] = tmp;
        }
}
```

### Reflection

```java
// Reflect over vertical axis (mirror left-right)
void reflectVertical(int[][] matrix) {
    int n = matrix.length;
    for (int i = 0; i < n; i++)
        for (int l = 0, r = matrix[i].length - 1; l < r; l++, r--) {
            int tmp = matrix[i][l];
            matrix[i][l] = matrix[i][r];
            matrix[i][r] = tmp;
        }
}

// Reflect over horizontal axis (mirror top-bottom)
void reflectHorizontal(int[][] matrix) {
    int n = matrix.length;
    for (int i = 0; i < n / 2; i++) {
        int[] tmp = matrix[i];          // swap whole row references
        matrix[i] = matrix[n - 1 - i];
        matrix[n - 1 - i] = tmp;
    }
}
```

---

## 3. Direction Arrays

### 4-Directional (Up, Down, Left, Right)

```java
// Standard 4-direction: up, down, left, right
int[] dx = {-1, 1, 0, 0};
int[] dy = {0, 0, -1, 1};

// Usage
for (int d = 0; d < 4; d++) {
    int nx = x + dx[d];
    int ny = y + dy[d];
    if (nx >= 0 && nx < m && ny >= 0 && ny < n) {
        // process neighbor (nx, ny)
    }
}
```

### 8-Directional (Including Diagonals)

```java
int[] dx = {-1, -1, -1, 0, 0, 1, 1, 1};
int[] dy = {-1, 0, 1, -1, 1, -1, 0, 1};
```

### Boundary Checking Template

```java
// Java has no lambdas that capture non-final locals, so use a helper method (m, n as fields or parameters)
boolean inBounds(int r, int c, int m, int n) {
    return r >= 0 && r < m && c >= 0 && c < n;
}
```

### Named Directions (useful for simulation)

```java
// North=0, East=1, South=2, West=3
// Turning right: (dir + 1) % 4
// Turning left:  (dir + 3) % 4
int[] dr = {-1, 0, 1, 0};  // row delta
int[] dc = {0, 1, 0, -1};  // col delta
```

---

## 4. 2D Prefix Sum

### Building the Prefix Sum

For a matrix `mat`, the prefix sum `pre[i][j]` represents the sum of all elements in the submatrix from (0,0) to (i-1, j-1).

```java
// 1-indexed prefix sum (avoids boundary checks)
int[][] buildPrefixSum(int[][] mat) {
    int m = mat.length, n = mat[0].length;
    int[][] pre = new int[m + 1][n + 1];

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            pre[i][j] = mat[i-1][j-1]
                       + pre[i-1][j]
                       + pre[i][j-1]
                       - pre[i-1][j-1];
        }
    }
    return pre;
}
```

### Querying a Submatrix Sum

Sum of elements from (r1, c1) to (r2, c2) inclusive (0-indexed in original matrix):

```java
// r1, c1, r2, c2 are 0-indexed in the original matrix
int querySum(int[][] pre, int r1, int c1, int r2, int c2) {
    // Convert to 1-indexed for prefix sum
    r1++; c1++; r2++; c2++;
    return pre[r2][c2] - pre[r1-1][c2] - pre[r2][c1-1] + pre[r1-1][c1-1];
}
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
