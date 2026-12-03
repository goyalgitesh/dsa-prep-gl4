# Traversal and Transformation Problems

## Problem 1: Spiral Matrix (LC 54)

**Problem**: Given an m x n matrix, return all elements in spiral order.

**Approach**: Use four boundaries (top, bottom, left, right) and shrink them after traversing each edge.

**Key Insight**: After moving top++ or right--, check that the remaining boundaries are still valid before traversing the opposite direction (prevents duplicate traversal in non-square matrices).

```cpp
class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        vector<int> result;
        int m = matrix.size(), n = matrix[0].size();
        int top = 0, bottom = m - 1, left = 0, right = n - 1;
        
        while (top <= bottom && left <= right) {
            // Right along top row
            for (int j = left; j <= right; j++)
                result.push_back(matrix[top][j]);
            top++;
            
            // Down along right column
            for (int i = top; i <= bottom; i++)
                result.push_back(matrix[i][right]);
            right--;
            
            // Left along bottom row (check top <= bottom)
            if (top <= bottom) {
                for (int j = right; j >= left; j--)
                    result.push_back(matrix[bottom][j]);
                bottom--;
            }
            
            // Up along left column (check left <= right)
            if (left <= right) {
                for (int i = bottom; i >= top; i--)
                    result.push_back(matrix[i][left]);
                left++;
            }
        }
        return result;
    }
};
```

**Complexity**: O(m*n) time, O(1) extra space.

---

## Problem 2: Spiral Matrix II (LC 59)

**Problem**: Given n, generate an n x n matrix filled with elements from 1 to n^2 in spiral order.

**Approach**: Same boundary technique as Spiral Matrix, but instead of reading, we write incrementing values.

```cpp
class Solution {
public:
    vector<vector<int>> generateMatrix(int n) {
        vector<vector<int>> matrix(n, vector<int>(n, 0));
        int top = 0, bottom = n - 1, left = 0, right = n - 1;
        int num = 1;
        
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++)
                matrix[top][j] = num++;
            top++;
            
            for (int i = top; i <= bottom; i++)
                matrix[i][right] = num++;
            right--;
            
            if (top <= bottom) {
                for (int j = right; j >= left; j--)
                    matrix[bottom][j] = num++;
                bottom--;
            }
            
            if (left <= right) {
                for (int i = bottom; i >= top; i--)
                    matrix[i][left] = num++;
                left++;
            }
        }
        return matrix;
    }
};
```

**Complexity**: O(n^2) time and space.

---

## Problem 3: Rotate Image (LC 48)

**Problem**: Rotate an n x n matrix 90 degrees clockwise in-place.

**Approach**: Transpose the matrix, then reverse each row.

**Why it works**: Transpose maps (i,j) -> (j,i). Reversing each row maps (j,i) -> (j, n-1-i). Combined: (i,j) -> (j, n-1-i) which is exactly 90 CW rotation.

```cpp
class Solution {
public:
    void rotate(vector<vector<int>>& matrix) {
        int n = matrix.size();
        
        // Transpose
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                swap(matrix[i][j], matrix[j][i]);
        
        // Reverse each row
        for (int i = 0; i < n; i++)
            reverse(matrix[i].begin(), matrix[i].end());
    }
};
```

**Alternative - Layer Rotation** (rotate four cells at a time):

```cpp
class Solution {
public:
    void rotate(vector<vector<int>>& matrix) {
        int n = matrix.size();
        for (int layer = 0; layer < n / 2; layer++) {
            int first = layer, last = n - 1 - layer;
            for (int i = first; i < last; i++) {
                int offset = i - first;
                int top = matrix[first][i];
                
                // left -> top
                matrix[first][i] = matrix[last - offset][first];
                // bottom -> left
                matrix[last - offset][first] = matrix[last][last - offset];
                // right -> bottom
                matrix[last][last - offset] = matrix[i][last];
                // top -> right
                matrix[i][last] = top;
            }
        }
    }
};
```

**Complexity**: O(n^2) time, O(1) space.

---

## Problem 4: Diagonal Traverse (LC 498)

**Problem**: Given an m x n matrix, return all elements in diagonal order (alternating up-right and down-left).

**Approach**: Group elements by their anti-diagonal (row + col = constant). Even-indexed diagonals go up-right, odd go down-left.

**Key Insight**: For diagonal `d` (where d = row + col), elements go from bottom-left to top-right. For even `d`, traverse normally; for odd `d`, reverse the order.

```cpp
class Solution {
public:
    vector<int> findDiagonalOrder(vector<vector<int>>& mat) {
        int m = mat.size(), n = mat[0].size();
        vector<int> result;
        
        for (int d = 0; d <= m + n - 2; d++) {
            if (d % 2 == 0) {
                // Going up-right: start from bottom of diagonal
                int r = min(d, m - 1);
                int c = d - r;
                while (r >= 0 && c < n) {
                    result.push_back(mat[r][c]);
                    r--;
                    c++;
                }
            } else {
                // Going down-left: start from top of diagonal
                int c = min(d, n - 1);
                int r = d - c;
                while (c >= 0 && r < m) {
                    result.push_back(mat[r][c]);
                    r++;
                    c--;
                }
            }
        }
        return result;
    }
};
```

**Complexity**: O(m*n) time, O(1) extra space.

---

## Problem 5: Set Matrix Zeroes (LC 73)

**Problem**: If an element is 0, set its entire row and column to 0. Do it in-place.

**Approach**: Use first row and first column as markers. Track separately whether the first row/column themselves need zeroing.

**Key Insight**: The O(1) space trick is to store the zero information in the matrix itself.

```cpp
class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        bool firstRowZero = false, firstColZero = false;
        
        // Check if first row has zero
        for (int j = 0; j < n; j++)
            if (matrix[0][j] == 0) firstRowZero = true;
        
        // Check if first column has zero
        for (int i = 0; i < m; i++)
            if (matrix[i][0] == 0) firstColZero = true;
        
        // Use first row/col as markers
        for (int i = 1; i < m; i++) {
            for (int j = 1; j < n; j++) {
                if (matrix[i][j] == 0) {
                    matrix[i][0] = 0;
                    matrix[0][j] = 0;
                }
            }
        }
        
        // Zero out cells based on markers
        for (int i = 1; i < m; i++) {
            for (int j = 1; j < n; j++) {
                if (matrix[i][0] == 0 || matrix[0][j] == 0)
                    matrix[i][j] = 0;
            }
        }
        
        // Zero out first row if needed
        if (firstRowZero)
            for (int j = 0; j < n; j++)
                matrix[0][j] = 0;
        
        // Zero out first column if needed
        if (firstColZero)
            for (int i = 0; i < m; i++)
                matrix[i][0] = 0;
    }
};
```

**Complexity**: O(m*n) time, O(1) space.

---

## Problem 6: Zigzag Conversion (LC 6)

**Problem**: Write a string in a zigzag pattern on a given number of rows, then read line by line.

**Approach**: Simulate the zigzag by tracking current row and direction. Characters in the same row are concatenated.

**Key Insight**: The pattern repeats every `2*numRows - 2` characters. You can also compute positions directly using this cycle length.

```cpp
class Solution {
public:
    string convert(string s, int numRows) {
        if (numRows == 1 || numRows >= (int)s.size()) return s;
        
        vector<string> rows(numRows);
        int curRow = 0;
        bool goingDown = false;
        
        for (char c : s) {
            rows[curRow] += c;
            if (curRow == 0 || curRow == numRows - 1)
                goingDown = !goingDown;
            curRow += goingDown ? 1 : -1;
        }
        
        string result;
        for (auto& row : rows)
            result += row;
        return result;
    }
};
```

**Direct index approach** (O(1) extra space per character):

```cpp
class Solution {
public:
    string convert(string s, int numRows) {
        if (numRows == 1) return s;
        string result;
        int n = s.size();
        int cycleLen = 2 * numRows - 2;
        
        for (int row = 0; row < numRows; row++) {
            for (int j = 0; j + row < n; j += cycleLen) {
                result += s[j + row];
                // Middle rows have an extra character per cycle
                if (row != 0 && row != numRows - 1) {
                    int mid = j + cycleLen - row;
                    if (mid < n) result += s[mid];
                }
            }
        }
        return result;
    }
};
```

**Complexity**: O(n) time, O(n) space for output.

---

## Problem 7: Decode the Slanted Ciphertext (LC 2075)

**Problem**: Given an encoded string and number of rows, decode by reading diagonals of the matrix formed by filling the string row by row.

**Approach**: Determine the number of columns from the encoded string length and rows. Read characters along each diagonal (moving down-right) to reconstruct the original message.

**Key Insight**: The matrix has `cols = encodedText.length() / rows` columns. Each diagonal starts at column `c` in row 0 and steps (row+1, col+1).

```cpp
class Solution {
public:
    string decodeCiphertext(string encodedText, int rows) {
        if (rows == 1) return encodedText;
        
        int n = encodedText.size();
        int cols = n / rows;
        string result;
        
        // Each diagonal starts at (0, startCol)
        for (int startCol = 0; startCol < cols; startCol++) {
            for (int r = 0; r < rows && startCol + r < cols; r++) {
                int idx = r * cols + (startCol + r);
                result += encodedText[idx];
            }
        }
        
        // Remove trailing spaces
        while (!result.empty() && result.back() == ' ')
            result.pop_back();
        
        return result;
    }
};
```

**Complexity**: O(rows * cols) time, O(1) extra space (excluding output).

---

## Summary Table

| Problem | Key Technique | Time | Space |
|---------|--------------|------|-------|
| Spiral Matrix | Four-boundary shrinking | O(m*n) | O(1) |
| Spiral Matrix II | Fill with incrementing counter | O(n^2) | O(n^2) |
| Rotate Image | Transpose + reverse rows | O(n^2) | O(1) |
| Diagonal Traverse | Group by row+col, alternate direction | O(m*n) | O(1) |
| Set Matrix Zeroes | Use first row/col as markers | O(m*n) | O(1) |
| Zigzag Conversion | Simulate row bouncing or cycle math | O(n) | O(n) |
| Decode Ciphertext | Diagonal reading from row-major fill | O(m*n) | O(1) |
