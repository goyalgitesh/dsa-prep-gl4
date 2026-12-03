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

```cpp
// Option 1: Separate arrays
int dx[] = {-1, 1, 0, 0};
int dy[] = {0, 0, -1, 1};

// Option 2: Pairs
vector<pair<int,int>> dirs = {{-1,0}, {1,0}, {0,-1}, {0,1}};

// Option 3: Single array trick
int dir[] = {0, 1, 0, -1, 0}; // Adjacent pairs give (dx, dy)
// Usage: for (int d = 0; d < 4; d++) { nx = x + dir[d]; ny = y + dir[d+1]; }
```

### 8-Directional Movement

```cpp
int dx[] = {-1, -1, -1, 0, 0, 1, 1, 1};
int dy[] = {-1, 0, 1, -1, 1, -1, 0, 1};

// Alternative: nested loop
for (int di = -1; di <= 1; di++)
    for (int dj = -1; dj <= 1; dj++)
        if (di != 0 || dj != 0) // skip self
```

### Named Directions with Turning

```cpp
// North=0, East=1, South=2, West=3
int dr[] = {-1, 0, 1, 0};
int dc[] = {0, 1, 0, -1};

// Turn right: dir = (dir + 1) % 4
// Turn left:  dir = (dir + 3) % 4
// Turn around: dir = (dir + 2) % 4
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

```cpp
void rotateLayer(vector<vector<int>>& matrix, int layer, int k) {
    int m = matrix.size(), n = matrix[0].size();
    int top = layer, bottom = m - 1 - layer;
    int left = layer, right = n - 1 - layer;
    
    // Extract layer elements in order (clockwise)
    vector<int> elements;
    for (int j = left; j < right; j++) elements.push_back(matrix[top][j]);
    for (int i = top; i < bottom; i++) elements.push_back(matrix[i][right]);
    for (int j = right; j > left; j--) elements.push_back(matrix[bottom][j]);
    for (int i = bottom; i > top; i--) elements.push_back(matrix[i][left]);
    
    int len = elements.size();
    k = k % len; // Normalize rotation amount
    
    // Rotate: move elements by k positions
    // Use reverse-3-times trick
    reverse(elements.begin(), elements.end());
    reverse(elements.begin(), elements.begin() + k);
    reverse(elements.begin() + k, elements.end());
    
    // Write back
    int idx = 0;
    for (int j = left; j < right; j++) matrix[top][j] = elements[idx++];
    for (int i = top; i < bottom; i++) matrix[i][right] = elements[idx++];
    for (int j = right; j > left; j--) matrix[bottom][j] = elements[idx++];
    for (int i = bottom; i > top; i--) matrix[i][left] = elements[idx++];
}
```

### Layer-by-Layer Rotation (4 elements at a time)

For rotating the entire matrix 90 degrees, process each layer and swap 4 elements:

```cpp
void rotateLayer90(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int layer = 0; layer < n / 2; layer++) {
        int first = layer, last = n - 1 - layer;
        for (int i = first; i < last; i++) {
            int offset = i - first;
            
            // Save top
            int temp = matrix[first][i];
            // Left -> Top
            matrix[first][i] = matrix[last - offset][first];
            // Bottom -> Left
            matrix[last - offset][first] = matrix[last][last - offset];
            // Right -> Bottom
            matrix[last][last - offset] = matrix[i][last];
            // Top -> Right (saved)
            matrix[i][last] = temp;
        }
    }
}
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

```cpp
// Build O(m*n)
vector<vector<long long>> pre(m + 1, vector<long long>(n + 1, 0));
for (int i = 1; i <= m; i++)
    for (int j = 1; j <= n; j++)
        pre[i][j] = mat[i-1][j-1] + pre[i-1][j] + pre[i][j-1] - pre[i-1][j-1];

// Query O(1): sum of submatrix from (r1,c1) to (r2,c2) inclusive [0-indexed]
long long query(int r1, int c1, int r2, int c2) {
    return pre[r2+1][c2+1] - pre[r1][c2+1] - pre[r2+1][c1] + pre[r1][c1];
}
```

### Alternative: Fix Two Rows, 1D Problem

For finding submatrix with maximum sum or target sum:

```cpp
// Fix top row = r1, bottom row = r2
// Collapse columns into 1D array: colSum[j] = sum of mat[r1..r2][j]
// Then solve 1D subarray problem (max subarray, count subarrays with sum k, etc.)

int maxSubmatrixSum(vector<vector<int>>& mat) {
    int m = mat.size(), n = mat[0].size();
    int maxSum = INT_MIN;
    
    for (int r1 = 0; r1 < m; r1++) {
        vector<int> colSum(n, 0);
        for (int r2 = r1; r2 < m; r2++) {
            for (int j = 0; j < n; j++)
                colSum[j] += mat[r2][j];
            
            // Kadane's on colSum
            int curMax = 0;
            for (int j = 0; j < n; j++) {
                curMax = max(colSum[j], curMax + colSum[j]);
                maxSum = max(maxSum, curMax);
            }
        }
    }
    return maxSum;
}
```

---

## Common Pitfalls

1. **Off-by-one in boundaries**: When using 1-indexed prefix sums, remember to convert between 0-indexed matrix and 1-indexed prefix.

2. **Non-square matrices**: Many rotation tricks only work for n x n. For m x n, transpose creates an n x m matrix (may need new allocation).

3. **Integer overflow in prefix sums**: Use `long long` when values can be large.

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
