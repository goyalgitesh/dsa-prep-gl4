# Matrix Fundamentals

## 1. Traversal Patterns

### Row-Major Traversal
Visit all elements left-to-right, top-to-bottom.

```cpp
void rowMajor(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            // process matrix[i][j]
        }
    }
}
```

### Column-Major Traversal
Visit all elements top-to-bottom, left-to-right.

```cpp
void colMajor(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    for (int j = 0; j < n; j++) {
        for (int i = 0; i < m; i++) {
            // process matrix[i][j]
        }
    }
}
```

### Diagonal Traversal (Top-Left to Bottom-Right)
Elements on the same diagonal satisfy: `row - col = constant`.

```cpp
// There are (m + n - 1) diagonals
void diagonalTraversal(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    // d ranges from -(n-1) to (m-1), representing row - col
    for (int d = -(n - 1); d <= m - 1; d++) {
        for (int i = max(0, d); i < min(m, d + n); i++) {
            int j = i - d;
            // process matrix[i][j]
        }
    }
}
```

### Anti-Diagonal Traversal (Top-Right to Bottom-Left)
Elements on the same anti-diagonal satisfy: `row + col = constant`.

```cpp
void antiDiagonalTraversal(vector<vector<int>>& matrix) {
    int m = matrix.size(), n = matrix[0].size();
    // sum ranges from 0 to m + n - 2
    for (int s = 0; s <= m + n - 2; s++) {
        for (int i = max(0, s - n + 1); i <= min(m - 1, s); i++) {
            int j = s - i;
            // process matrix[i][j]
        }
    }
}
```

### Spiral Traversal
Visit elements in spiral order (outer layer inward).

```cpp
vector<int> spiralOrder(vector<vector<int>>& matrix) {
    vector<int> result;
    int m = matrix.size(), n = matrix[0].size();
    int top = 0, bottom = m - 1, left = 0, right = n - 1;
    
    while (top <= bottom && left <= right) {
        // Traverse right
        for (int j = left; j <= right; j++)
            result.push_back(matrix[top][j]);
        top++;
        
        // Traverse down
        for (int i = top; i <= bottom; i++)
            result.push_back(matrix[i][right]);
        right--;
        
        // Traverse left
        if (top <= bottom) {
            for (int j = right; j >= left; j--)
                result.push_back(matrix[bottom][j]);
            bottom--;
        }
        
        // Traverse up
        if (left <= right) {
            for (int i = bottom; i >= top; i--)
                result.push_back(matrix[i][left]);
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

```cpp
// In-place transpose for square matrix
void transpose(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            swap(matrix[i][j], matrix[j][i]);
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

```cpp
// Rotate 90 degrees clockwise in-place
void rotate90CW(vector<vector<int>>& matrix) {
    int n = matrix.size();
    // Step 1: Transpose
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            swap(matrix[i][j], matrix[j][i]);
    // Step 2: Reverse each row
    for (int i = 0; i < n; i++)
        reverse(matrix[i].begin(), matrix[i].end());
}

// Rotate 90 degrees counter-clockwise in-place
void rotate90CCW(vector<vector<int>>& matrix) {
    int n = matrix.size();
    // Step 1: Transpose
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            swap(matrix[i][j], matrix[j][i]);
    // Step 2: Reverse each column
    for (int j = 0; j < n; j++)
        for (int i = 0; i < n / 2; i++)
            swap(matrix[i][j], matrix[n - 1 - i][j]);
}
```

### Reflection

```cpp
// Reflect over vertical axis (mirror left-right)
void reflectVertical(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int i = 0; i < n; i++)
        reverse(matrix[i].begin(), matrix[i].end());
}

// Reflect over horizontal axis (mirror top-bottom)
void reflectHorizontal(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int i = 0; i < n / 2; i++)
        swap(matrix[i], matrix[n - 1 - i]);
}
```

---

## 3. Direction Arrays

### 4-Directional (Up, Down, Left, Right)

```cpp
// Standard 4-direction: up, down, left, right
int dx[] = {-1, 1, 0, 0};
int dy[] = {0, 0, -1, 1};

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

```cpp
int dx[] = {-1, -1, -1, 0, 0, 1, 1, 1};
int dy[] = {-1, 0, 1, -1, 1, -1, 0, 1};
```

### Boundary Checking Template

```cpp
auto inBounds = [&](int r, int c) {
    return r >= 0 && r < m && c >= 0 && c < n;
};
```

### Named Directions (useful for simulation)

```cpp
// North=0, East=1, South=2, West=3
// Turning right: (dir + 1) % 4
// Turning left:  (dir + 3) % 4
int dr[] = {-1, 0, 1, 0};  // row delta
int dc[] = {0, 1, 0, -1};  // col delta
```

---

## 4. 2D Prefix Sum

### Building the Prefix Sum

For a matrix `mat`, the prefix sum `pre[i][j]` represents the sum of all elements in the submatrix from (0,0) to (i-1, j-1).

```cpp
// 1-indexed prefix sum (avoids boundary checks)
vector<vector<int>> buildPrefixSum(vector<vector<int>>& mat) {
    int m = mat.size(), n = mat[0].size();
    vector<vector<int>> pre(m + 1, vector<int>(n + 1, 0));
    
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

```cpp
// r1, c1, r2, c2 are 0-indexed in the original matrix
int querySum(vector<vector<int>>& pre, int r1, int c1, int r2, int c2) {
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
