# Traversal and Transformation Problems

## Problem 1: Spiral Matrix (LC 54)

**Problem**: Given an m x n matrix, return all elements in spiral order.

**Approach**: Use four boundaries (top, bottom, left, right) and shrink them after traversing each edge.

**Key Insight**: After moving top++ or right--, check that the remaining boundaries are still valid before traversing the opposite direction (prevents duplicate traversal in non-square matrices).

```python
class Solution:
    def spiralOrder(self, matrix: list[list[int]]) -> list[int]:
        result = []
        m, n = len(matrix), len(matrix[0])
        top, bottom, left, right = 0, m - 1, 0, n - 1

        while top <= bottom and left <= right:
            # Right along top row
            for j in range(left, right + 1):
                result.append(matrix[top][j])
            top += 1

            # Down along right column
            for i in range(top, bottom + 1):
                result.append(matrix[i][right])
            right -= 1

            # Left along bottom row (check top <= bottom)
            if top <= bottom:
                for j in range(right, left - 1, -1):
                    result.append(matrix[bottom][j])
                bottom -= 1

            # Up along left column (check left <= right)
            if left <= right:
                for i in range(bottom, top - 1, -1):
                    result.append(matrix[i][left])
                left += 1
        return result
```

**Complexity**: O(m*n) time, O(1) extra space.

---

## Problem 2: Spiral Matrix II (LC 59)

**Problem**: Given n, generate an n x n matrix filled with elements from 1 to n^2 in spiral order.

**Approach**: Same boundary technique as Spiral Matrix, but instead of reading, we write incrementing values.

```python
class Solution:
    def generateMatrix(self, n: int) -> list[list[int]]:
        matrix = [[0] * n for _ in range(n)]
        top, bottom, left, right = 0, n - 1, 0, n - 1
        num = 1

        while top <= bottom and left <= right:
            for j in range(left, right + 1):
                matrix[top][j] = num
                num += 1
            top += 1

            for i in range(top, bottom + 1):
                matrix[i][right] = num
                num += 1
            right -= 1

            if top <= bottom:
                for j in range(right, left - 1, -1):
                    matrix[bottom][j] = num
                    num += 1
                bottom -= 1

            if left <= right:
                for i in range(bottom, top - 1, -1):
                    matrix[i][left] = num
                    num += 1
                left += 1
        return matrix
```

**Complexity**: O(n^2) time and space.

---

## Problem 3: Rotate Image (LC 48)

**Problem**: Rotate an n x n matrix 90 degrees clockwise in-place.

**Approach**: Transpose the matrix, then reverse each row.

**Why it works**: Transpose maps (i,j) -> (j,i). Reversing each row maps (j,i) -> (j, n-1-i). Combined: (i,j) -> (j, n-1-i) which is exactly 90 CW rotation.

```python
class Solution:
    def rotate(self, matrix: list[list[int]]) -> None:
        n = len(matrix)

        # Transpose
        for i in range(n):
            for j in range(i + 1, n):
                matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]

        # Reverse each row
        for i in range(n):
            matrix[i].reverse()
```

**Alternative - Layer Rotation** (rotate four cells at a time):

```python
class Solution:
    def rotate(self, matrix: list[list[int]]) -> None:
        n = len(matrix)
        for layer in range(n // 2):
            first, last = layer, n - 1 - layer
            for i in range(first, last):
                offset = i - first
                top = matrix[first][i]

                # left -> top
                matrix[first][i] = matrix[last - offset][first]
                # bottom -> left
                matrix[last - offset][first] = matrix[last][last - offset]
                # right -> bottom
                matrix[last][last - offset] = matrix[i][last]
                # top -> right
                matrix[i][last] = top
```

**Complexity**: O(n^2) time, O(1) space.

---

## Problem 4: Diagonal Traverse (LC 498)

**Problem**: Given an m x n matrix, return all elements in diagonal order (alternating up-right and down-left).

**Approach**: Group elements by their anti-diagonal (row + col = constant). Even-indexed diagonals go up-right, odd go down-left.

**Key Insight**: For diagonal `d` (where d = row + col), elements go from bottom-left to top-right. For even `d`, traverse normally; for odd `d`, reverse the order.

```python
class Solution:
    def findDiagonalOrder(self, mat: list[list[int]]) -> list[int]:
        m, n = len(mat), len(mat[0])
        result = []

        for d in range(m + n - 1):
            if d % 2 == 0:
                # Going up-right: start from bottom of diagonal
                r = min(d, m - 1)
                c = d - r
                while r >= 0 and c < n:
                    result.append(mat[r][c])
                    r -= 1
                    c += 1
            else:
                # Going down-left: start from top of diagonal
                c = min(d, n - 1)
                r = d - c
                while c >= 0 and r < m:
                    result.append(mat[r][c])
                    r += 1
                    c -= 1
        return result
```

**Complexity**: O(m*n) time, O(1) extra space.

---

## Problem 5: Set Matrix Zeroes (LC 73)

**Problem**: If an element is 0, set its entire row and column to 0. Do it in-place.

**Approach**: Use first row and first column as markers. Track separately whether the first row/column themselves need zeroing.

**Key Insight**: The O(1) space trick is to store the zero information in the matrix itself.

```python
class Solution:
    def setZeroes(self, matrix: list[list[int]]) -> None:
        m, n = len(matrix), len(matrix[0])
        first_row_zero = first_col_zero = False

        # Check if first row has zero
        for j in range(n):
            if matrix[0][j] == 0:
                first_row_zero = True

        # Check if first column has zero
        for i in range(m):
            if matrix[i][0] == 0:
                first_col_zero = True

        # Use first row/col as markers
        for i in range(1, m):
            for j in range(1, n):
                if matrix[i][j] == 0:
                    matrix[i][0] = 0
                    matrix[0][j] = 0

        # Zero out cells based on markers
        for i in range(1, m):
            for j in range(1, n):
                if matrix[i][0] == 0 or matrix[0][j] == 0:
                    matrix[i][j] = 0

        # Zero out first row if needed
        if first_row_zero:
            for j in range(n):
                matrix[0][j] = 0

        # Zero out first column if needed
        if first_col_zero:
            for i in range(m):
                matrix[i][0] = 0
```

**Complexity**: O(m*n) time, O(1) space.

---

## Problem 6: Zigzag Conversion (LC 6)

**Problem**: Write a string in a zigzag pattern on a given number of rows, then read line by line.

**Approach**: Simulate the zigzag by tracking current row and direction. Characters in the same row are concatenated.

**Key Insight**: The pattern repeats every `2*numRows - 2` characters. You can also compute positions directly using this cycle length.

```python
class Solution:
    def convert(self, s: str, numRows: int) -> str:
        if numRows == 1 or numRows >= len(s):
            return s

        rows = [[] for _ in range(numRows)]   # list of char lists, joined at the end
        cur_row = 0
        going_down = False

        for c in s:
            rows[cur_row].append(c)
            if cur_row == 0 or cur_row == numRows - 1:
                going_down = not going_down
            cur_row += 1 if going_down else -1

        return "".join("".join(row) for row in rows)
```

**Direct index approach** (O(1) extra space per character):

```python
class Solution:
    def convert(self, s: str, numRows: int) -> str:
        if numRows == 1:
            return s
        result = []
        n = len(s)
        cycle_len = 2 * numRows - 2

        for row in range(numRows):
            j = 0
            while j + row < n:
                result.append(s[j + row])
                # Middle rows have an extra character per cycle
                if row != 0 and row != numRows - 1:
                    mid = j + cycle_len - row
                    if mid < n:
                        result.append(s[mid])
                j += cycle_len
        return "".join(result)
```

**Complexity**: O(n) time, O(n) space for output.

---

## Problem 7: Decode the Slanted Ciphertext (LC 2075)

**Problem**: Given an encoded string and number of rows, decode by reading diagonals of the matrix formed by filling the string row by row.

**Approach**: Determine the number of columns from the encoded string length and rows. Read characters along each diagonal (moving down-right) to reconstruct the original message.

**Key Insight**: The matrix has `cols = encodedText.length() / rows` columns. Each diagonal starts at column `c` in row 0 and steps (row+1, col+1).

```python
class Solution:
    def decodeCiphertext(self, encodedText: str, rows: int) -> str:
        if rows == 1:
            return encodedText

        n = len(encodedText)
        cols = n // rows
        result = []

        # Each diagonal starts at (0, start_col)
        for start_col in range(cols):
            r = 0
            while r < rows and start_col + r < cols:
                idx = r * cols + (start_col + r)
                result.append(encodedText[idx])
                r += 1

        # Remove trailing spaces
        return "".join(result).rstrip(' ')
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
