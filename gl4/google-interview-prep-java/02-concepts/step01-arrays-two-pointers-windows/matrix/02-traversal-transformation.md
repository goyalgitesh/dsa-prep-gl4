# Traversal and Transformation Problems

## Problem 1: Spiral Matrix (LC 54)

**Problem**: Given an m x n matrix, return all elements in spiral order.

**Approach**: Use four boundaries (top, bottom, left, right) and shrink them after traversing each edge.

**Key Insight**: After moving top++ or right--, check that the remaining boundaries are still valid before traversing the opposite direction (prevents duplicate traversal in non-square matrices).

```java
class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> result = new ArrayList<>();
        int m = matrix.length, n = matrix[0].length;
        int top = 0, bottom = m - 1, left = 0, right = n - 1;

        while (top <= bottom && left <= right) {
            // Right along top row
            for (int j = left; j <= right; j++)
                result.add(matrix[top][j]);
            top++;

            // Down along right column
            for (int i = top; i <= bottom; i++)
                result.add(matrix[i][right]);
            right--;

            // Left along bottom row (check top <= bottom)
            if (top <= bottom) {
                for (int j = right; j >= left; j--)
                    result.add(matrix[bottom][j]);
                bottom--;
            }

            // Up along left column (check left <= right)
            if (left <= right) {
                for (int i = bottom; i >= top; i--)
                    result.add(matrix[i][left]);
                left++;
            }
        }
        return result;
    }
}
```

**Complexity**: O(m*n) time, O(1) extra space.

---

## Problem 2: Spiral Matrix II (LC 59)

**Problem**: Given n, generate an n x n matrix filled with elements from 1 to n^2 in spiral order.

**Approach**: Same boundary technique as Spiral Matrix, but instead of reading, we write incrementing values.

```java
class Solution {
    public int[][] generateMatrix(int n) {
        int[][] matrix = new int[n][n];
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
}
```

**Complexity**: O(n^2) time and space.

---

## Problem 3: Rotate Image (LC 48)

**Problem**: Rotate an n x n matrix 90 degrees clockwise in-place.

**Approach**: Transpose the matrix, then reverse each row.

**Why it works**: Transpose maps (i,j) -> (j,i). Reversing each row maps (j,i) -> (j, n-1-i). Combined: (i,j) -> (j, n-1-i) which is exactly 90 CW rotation.

```java
class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;

        // Transpose
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) {
                int tmp = matrix[i][j];
                matrix[i][j] = matrix[j][i];
                matrix[j][i] = tmp;
            }

        // Reverse each row
        for (int i = 0; i < n; i++)
            for (int l = 0, r = n - 1; l < r; l++, r--) {
                int tmp = matrix[i][l];
                matrix[i][l] = matrix[i][r];
                matrix[i][r] = tmp;
            }
    }
}
```

**Alternative - Layer Rotation** (rotate four cells at a time):

```java
class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;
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
}
```

**Complexity**: O(n^2) time, O(1) space.

---

## Problem 4: Diagonal Traverse (LC 498)

**Problem**: Given an m x n matrix, return all elements in diagonal order (alternating up-right and down-left).

**Approach**: Group elements by their anti-diagonal (row + col = constant). Even-indexed diagonals go up-right, odd go down-left.

**Key Insight**: For diagonal `d` (where d = row + col), elements go from bottom-left to top-right. For even `d`, traverse normally; for odd `d`, reverse the order.

```java
class Solution {
    public int[] findDiagonalOrder(int[][] mat) {
        int m = mat.length, n = mat[0].length;
        int[] result = new int[m * n];
        int k = 0;

        for (int d = 0; d <= m + n - 2; d++) {
            if (d % 2 == 0) {
                // Going up-right: start from bottom of diagonal
                int r = Math.min(d, m - 1);
                int c = d - r;
                while (r >= 0 && c < n) {
                    result[k++] = mat[r][c];
                    r--;
                    c++;
                }
            } else {
                // Going down-left: start from top of diagonal
                int c = Math.min(d, n - 1);
                int r = d - c;
                while (c >= 0 && r < m) {
                    result[k++] = mat[r][c];
                    r++;
                    c--;
                }
            }
        }
        return result;
    }
}
```

**Complexity**: O(m*n) time, O(1) extra space.

---

## Problem 5: Set Matrix Zeroes (LC 73)

**Problem**: If an element is 0, set its entire row and column to 0. Do it in-place.

**Approach**: Use first row and first column as markers. Track separately whether the first row/column themselves need zeroing.

**Key Insight**: The O(1) space trick is to store the zero information in the matrix itself.

```java
class Solution {
    public void setZeroes(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean firstRowZero = false, firstColZero = false;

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
}
```

**Complexity**: O(m*n) time, O(1) space.

---

## Problem 6: Zigzag Conversion (LC 6)

**Problem**: Write a string in a zigzag pattern on a given number of rows, then read line by line.

**Approach**: Simulate the zigzag by tracking current row and direction. Characters in the same row are concatenated.

**Key Insight**: The pattern repeats every `2*numRows - 2` characters. You can also compute positions directly using this cycle length.

```java
class Solution {
    public String convert(String s, int numRows) {
        if (numRows == 1 || numRows >= s.length()) return s;

        StringBuilder[] rows = new StringBuilder[numRows];
        for (int i = 0; i < numRows; i++) rows[i] = new StringBuilder();
        int curRow = 0;
        boolean goingDown = false;

        for (char c : s.toCharArray()) {
            rows[curRow].append(c);
            if (curRow == 0 || curRow == numRows - 1)
                goingDown = !goingDown;
            curRow += goingDown ? 1 : -1;
        }

        StringBuilder result = new StringBuilder();
        for (StringBuilder row : rows)
            result.append(row);
        return result.toString();
    }
}
```

**Direct index approach** (O(1) extra space per character):

```java
class Solution {
    public String convert(String s, int numRows) {
        if (numRows == 1) return s;
        StringBuilder result = new StringBuilder();
        int n = s.length();
        int cycleLen = 2 * numRows - 2;

        for (int row = 0; row < numRows; row++) {
            for (int j = 0; j + row < n; j += cycleLen) {
                result.append(s.charAt(j + row));
                // Middle rows have an extra character per cycle
                if (row != 0 && row != numRows - 1) {
                    int mid = j + cycleLen - row;
                    if (mid < n) result.append(s.charAt(mid));
                }
            }
        }
        return result.toString();
    }
}
```

**Complexity**: O(n) time, O(n) space for output.

---

## Problem 7: Decode the Slanted Ciphertext (LC 2075)

**Problem**: Given an encoded string and number of rows, decode by reading diagonals of the matrix formed by filling the string row by row.

**Approach**: Determine the number of columns from the encoded string length and rows. Read characters along each diagonal (moving down-right) to reconstruct the original message.

**Key Insight**: The matrix has `cols = encodedText.length() / rows` columns. Each diagonal starts at column `c` in row 0 and steps (row+1, col+1).

```java
class Solution {
    public String decodeCiphertext(String encodedText, int rows) {
        if (rows == 1) return encodedText;

        int n = encodedText.length();
        int cols = n / rows;
        StringBuilder result = new StringBuilder();

        // Each diagonal starts at (0, startCol)
        for (int startCol = 0; startCol < cols; startCol++) {
            for (int r = 0; r < rows && startCol + r < cols; r++) {
                int idx = r * cols + (startCol + r);
                result.append(encodedText.charAt(idx));
            }
        }

        // Remove trailing spaces
        while (result.length() > 0 && result.charAt(result.length() - 1) == ' ')
            result.setLength(result.length() - 1);

        return result.toString();
    }
}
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
