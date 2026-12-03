# 05 - Grid & Constraint Backtracking

## Problem 1: Word Search (LC 79)

**Problem**: Given an m x n board and a word, find if the word exists in the grid. The word can be constructed from letters of sequentially adjacent cells (horizontally or vertically), each cell used at most once.

**Key Insight**: Start DFS from every cell matching the first character. Mark visited cells to avoid reuse. Backtrack by unmarking.

```python
class Solution:
    def exist(self, board: list[list[str]], word: str) -> bool:
        m, n = len(board), len(board[0])

        for i in range(m):
            for j in range(n):
                if self.backtrack(board, word, i, j, 0):
                    return True
        return False

    def backtrack(self, board: list[list[str]], word: str,
                  row: int, col: int, index: int) -> bool:
        if index == len(word):
            return True

        if (row < 0 or row >= len(board) or
                col < 0 or col >= len(board[0]) or
                board[row][col] != word[index]):
            return False

        # Choose: mark as visited (using in-place modification trick)
        temp = board[row][col]
        board[row][col] = '#'  # Mark visited

        # Explore all 4 directions
        found = (self.backtrack(board, word, row + 1, col, index + 1) or
                 self.backtrack(board, word, row - 1, col, index + 1) or
                 self.backtrack(board, word, row, col + 1, index + 1) or
                 self.backtrack(board, word, row, col - 1, index + 1))

        # Unchoose: unmark
        board[row][col] = temp

        return found
# Time: O(m * n * 4^L) where L = word length
# Space: O(L) recursion depth
```

**Optimization tips**:
- Check if board contains all required characters before starting (frequency check)
- If suffix is rarer than prefix, reverse the word and search for reversed version
- Short-circuit with `||` to avoid unnecessary exploration

---

## Problem 2: Word Search II (LC 212)

**Problem**: Given an m x n board and a list of words, find all words that exist in the grid.

**Key Insight**: Build a Trie from all words. Do DFS from each cell, following Trie edges. This avoids repeated work - instead of searching for each word independently, we search for all words simultaneously.

```python
class TrieNode:
    def __init__(self):
        self.children = {}   # char -> TrieNode
        self.word = None     # The word if this node is end-of-word

    def insert(self, w: str) -> None:
        curr = self
        for c in w:
            if c not in curr.children:
                curr.children[c] = TrieNode()
            curr = curr.children[c]
        curr.word = w


class Solution:
    def findWords(self, board: list[list[str]], words: list[str]) -> list[str]:
        root = TrieNode()
        for w in words:
            root.insert(w)

        result = []
        m, n = len(board), len(board[0])

        for i in range(m):
            for j in range(n):
                self.backtrack(board, root, i, j, result)

        return result

    def backtrack(self, board: list[list[str]], node: TrieNode,
                  row: int, col: int, result: list[str]) -> None:
        if (row < 0 or row >= len(board) or
                col < 0 or col >= len(board[0])):
            return

        c = board[row][col]
        if c == '#' or c not in node.children:
            return

        node = node.children[c]

        # Found a word!
        if node.word:
            result.append(node.word)
            node.word = None  # Avoid duplicate results

        # Mark visited
        board[row][col] = '#'

        # Explore 4 directions
        self.backtrack(board, node, row + 1, col, result)
        self.backtrack(board, node, row - 1, col, result)
        self.backtrack(board, node, row, col + 1, result)
        self.backtrack(board, node, row, col - 1, result)

        # Unmark
        board[row][col] = c

        # Optimization: prune empty trie branches (progressive pruning)
        # If this node has no children and no word, remove it
        # This significantly speeds up subsequent searches
# Time: O(m * n * 4^L) where L = max word length, but Trie pruning helps
# Space: O(total characters in all words) for Trie
```

**Why Trie is essential**:
- Without Trie: O(W * m * n * 4^L) - search for each word separately
- With Trie: O(m * n * 4^L) - search for all words in one pass
- Trie edges act as implicit pruning - if no word starts with current path, stop

---

## Problem 3: N-Queens (LC 51)

**Problem**: Place n queens on an n x n chessboard such that no two queens attack each other.

**Key Insight**: Place one queen per row. For each row, try each column. Use sets/arrays to track which columns and diagonals are under attack. O(1) conflict check.

**Diagonal encoding**:
- Main diagonal (top-left to bottom-right): all cells on same diagonal have same (row - col)
- Anti-diagonal (top-right to bottom-left): all cells on same anti-diagonal have same (row + col)

```python
class Solution:
    def solveNQueens(self, n: int) -> list[list[str]]:
        result = []
        board = [['.'] * n for _ in range(n)]
        cols = [False] * n
        diag1 = [False] * (2 * n - 1)  # row - col + (n-1) to make non-negative
        diag2 = [False] * (2 * n - 1)  # row + col

        self.backtrack(board, cols, diag1, diag2, 0, n, result)
        return result

    def backtrack(self, board: list[list[str]], cols: list[bool],
                  diag1: list[bool], diag2: list[bool],
                  row: int, n: int, result: list[list[str]]) -> None:
        if row == n:
            result.append(["".join(r) for r in board])
            return

        for col in range(n):
            d1 = row - col + n - 1  # Main diagonal index
            d2 = row + col          # Anti-diagonal index

            # Prune: column or diagonal is under attack
            if cols[col] or diag1[d1] or diag2[d2]:
                continue

            # Choose: place queen
            board[row][col] = 'Q'
            cols[col] = diag1[d1] = diag2[d2] = True

            # Explore
            self.backtrack(board, cols, diag1, diag2, row + 1, n, result)

            # Unchoose: remove queen
            board[row][col] = '.'
            cols[col] = diag1[d1] = diag2[d2] = False
# Time: O(n!), Space: O(n)
```

**Dry-run** (n=4):
```
Row 0: Try col 0
  Row 1: col 0 (same col), col 1 (same diag), try col 2
    Row 2: all blocked -> backtrack
  Row 1: try col 3
    Row 2: try col 1
      Row 3: try col 0 (blocked diag), try col 1 (col), try col 2 (blocked) -> fail
    Row 2: try col 2 (blocked) -> fail -> backtrack
  
Row 0: Try col 1
  Row 1: try col 3
    Row 2: try col 0
      Row 3: try col 2 => SUCCESS!
        . Q . .
        . . . Q
        Q . . .
        . . Q .

Row 0: Try col 2
  Row 1: try col 0
    Row 2: try col 3
      Row 3: try col 1 => SUCCESS!
        . . Q .
        Q . . .
        . . . Q
        . Q . .
```

---

## Problem 4: Sudoku Solver (LC 37)

**Problem**: Fill a 9x9 Sudoku board such that each row, column, and 3x3 box contains digits 1-9 exactly once.

**Key Insight**: Find the next empty cell, try digits 1-9, validate against row/column/box constraints. Use bitsets or boolean arrays for O(1) validity checking.

```python
class Solution:
    def solveSudoku(self, board: list[list[str]]) -> None:
        # Precompute which numbers are used in each row, col, box
        rows = [[False] * 10 for _ in range(9)]
        cols = [[False] * 10 for _ in range(9)]
        boxes = [[False] * 10 for _ in range(9)]

        for i in range(9):
            for j in range(9):
                if board[i][j] != '.':
                    num = int(board[i][j])
                    box = (i // 3) * 3 + j // 3
                    rows[i][num] = cols[j][num] = boxes[box][num] = True

        self.solve(board, rows, cols, boxes, 0, 0)

    def solve(self, board: list[list[str]],
              rows: list[list[bool]],
              cols: list[list[bool]],
              boxes: list[list[bool]],
              row: int, col: int) -> bool:
        # Find next empty cell
        while row < 9 and board[row][col] != '.':
            col += 1
            if col == 9:
                col = 0
                row += 1
        if row == 9:
            return True  # All cells filled

        box = (row // 3) * 3 + col // 3

        for num in range(1, 10):
            if rows[row][num] or cols[col][num] or boxes[box][num]:
                continue

            # Choose
            board[row][col] = str(num)
            rows[row][num] = cols[col][num] = boxes[box][num] = True

            # Explore
            if self.solve(board, rows, cols, boxes, row, col):
                return True

            # Unchoose
            board[row][col] = '.'
            rows[row][num] = cols[col][num] = boxes[box][num] = False

        return False  # No valid number for this cell
# Time: O(9^(empty cells)), heavily pruned in practice
# Space: O(81) = O(1) for the constraint arrays
```

**Optimization: Most Constrained Variable (MCV)**:
Instead of filling left-to-right, pick the empty cell with fewest valid options:

```python
def findMostConstrained(board: list[list[str]],
                        rows: list[list[bool]],
                        cols: list[list[bool]],
                        boxes: list[list[bool]]) -> tuple[int, int]:
    min_options = 10
    best = (-1, -1)

    for i in range(9):
        for j in range(9):
            if board[i][j] != '.':
                continue
            box = (i // 3) * 3 + j // 3
            options = 0
            for n in range(1, 10):
                if not rows[i][n] and not cols[j][n] and not boxes[box][n]:
                    options += 1
            if options < min_options:
                min_options = options
                best = (i, j)
    return best
```

---

## Problem 5: Unique Paths III (LC 980)

**Problem**: On a grid, 1=start, 2=end, 0=empty, -1=obstacle. Find number of paths from start to end that visit every non-obstacle cell exactly once.

**Key Insight**: Count empty cells. Do DFS from start, decrement counter on each visit. Reach end only when counter is 0 (all cells visited).

```python
class Solution:
    def uniquePathsIII(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        start_r = start_c = 0
        empty_cells = 0

        for i in range(m):
            for j in range(n):
                if grid[i][j] == 1:
                    start_r, start_c = i, j
                if grid[i][j] != -1:
                    empty_cells += 1  # Count start + end + empty

        self.result = 0  # instance attribute plays the role of the int& result
        self.backtrack(grid, start_r, start_c, empty_cells)
        return self.result

    def backtrack(self, grid: list[list[int]], row: int, col: int,
                  remaining: int) -> None:
        if (row < 0 or row >= len(grid) or
                col < 0 or col >= len(grid[0]) or
                grid[row][col] == -1):
            return

        if grid[row][col] == 2:
            if remaining == 1:
                self.result += 1  # Last cell to visit is the end
            return

        # Choose: mark visited
        grid[row][col] = -1
        remaining -= 1

        # Explore 4 directions
        self.backtrack(grid, row + 1, col, remaining)
        self.backtrack(grid, row - 1, col, remaining)
        self.backtrack(grid, row, col + 1, remaining)
        self.backtrack(grid, row, col - 1, remaining)

        # Unchoose
        grid[row][col] = 0
# Time: O(4^(m*n)) worst case, but heavily pruned
# Space: O(m*n) recursion depth
```

---

## Problem 6: Android Unlock Patterns (LC 351)

**Problem**: Given m and n (min and max pattern length), count the number of valid Android unlock patterns.

**Key Insight**: 
- A pattern visits digits 1-9 on a 3x3 grid
- Cannot skip over an unvisited digit that lies directly between current and next
- Use symmetry to reduce computation (1/3/7/9 are equivalent, 2/4/6/8 are equivalent)

```python
class Solution:
    def numberOfPatterns(self, m: int, n: int) -> int:
        # skip[i][j] = digit that lies between i and j (0 if none)
        skip = [[0] * 10 for _ in range(10)]
        skip[1][3] = skip[3][1] = 2
        skip[1][7] = skip[7][1] = 4
        skip[3][9] = skip[9][3] = 6
        skip[7][9] = skip[9][7] = 8
        skip[1][9] = skip[9][1] = 5
        skip[3][7] = skip[7][3] = 5
        skip[2][8] = skip[8][2] = 5
        skip[4][6] = skip[6][4] = 5

        visited = [False] * 10
        result = 0

        # Count patterns starting from 1 (same as 3, 7, 9 by symmetry)
        visited[1] = True
        result += 4 * self.countPatterns(skip, visited, 1, 1, m, n)
        visited[1] = False

        # Count patterns starting from 2 (same as 4, 6, 8 by symmetry)
        visited[2] = True
        result += 4 * self.countPatterns(skip, visited, 2, 1, m, n)
        visited[2] = False

        # Count patterns starting from 5 (unique)
        visited[5] = True
        result += self.countPatterns(skip, visited, 5, 1, m, n)
        visited[5] = False

        return result

    def countPatterns(self, skip: list[list[int]], visited: list[bool],
                      current: int, length: int, m: int, n: int) -> int:
        count = 0

        if length >= m:
            count += 1  # Valid pattern if length >= m
        if length >= n:
            return count  # Can't extend further

        for nxt in range(1, 10):
            if visited[nxt]:
                continue

            mid = skip[current][nxt]
            # Can move to next if: no digit between them, OR the between-digit is visited
            if mid != 0 and not visited[mid]:
                continue

            visited[nxt] = True
            count += self.countPatterns(skip, visited, nxt, length + 1, m, n)
            visited[nxt] = False

        return count
# Time: O(9!) worst case but heavily pruned + symmetry reduces by ~9x
# Space: O(9) = O(1)
```

---

## Problem 7: Remove Invalid Parentheses (LC 301)

**Problem**: Given a string with parentheses, remove the minimum number of invalid parentheses to make the string valid. Return all possible results.

**Key Insight**: First, determine how many '(' and ')' need to be removed. Then backtrack, trying to remove each removable parenthesis. Use pruning to avoid generating duplicates.

```python
class Solution:
    def removeInvalidParentheses(self, s: str) -> list[str]:
        # Count minimum removals needed
        remove_left = remove_right = 0
        for c in s:
            if c == '(':
                remove_left += 1
            elif c == ')':
                if remove_left > 0:
                    remove_left -= 1
                else:
                    remove_right += 1

        result = []
        self.backtrack(s, 0, remove_left, remove_right, result)
        return result

    def backtrack(self, s: str, start: int, removeLeft: int, removeRight: int,
                  result: list[str]) -> None:
        if removeLeft == 0 and removeRight == 0:
            if self.isValid(s):
                result.append(s)
            return

        for i in range(start, len(s)):
            # Skip duplicates: if current char == previous char, removing either
            # gives the same result, so only remove the first one
            if i > start and s[i] == s[i - 1]:
                continue

            if s[i] == '(' and removeLeft > 0:
                nxt = s[:i] + s[i + 1:]
                self.backtrack(nxt, i, removeLeft - 1, removeRight, result)

            if s[i] == ')' and removeRight > 0:
                nxt = s[:i] + s[i + 1:]
                self.backtrack(nxt, i, removeLeft, removeRight - 1, result)

    def isValid(self, s: str) -> bool:
        count = 0
        for c in s:
            if c == '(':
                count += 1
            elif c == ')':
                count -= 1
                if count < 0:
                    return False
        return count == 0
# Time: O(2^n) worst case, but pruning makes it much better
# Space: O(n) recursion depth
```

**Optimized BFS approach** (finds minimum removals naturally):

```python
class Solution:
    def removeInvalidParentheses(self, s: str) -> list[str]:
        result = []
        visited = {s}
        q = deque([s])
        found = False

        while q:
            curr = q.popleft()

            if self.isValid(curr):
                result.append(curr)
                found = True

            if found:
                continue  # Don't go deeper once we found valid strings

            for i in range(len(curr)):
                if curr[i] != '(' and curr[i] != ')':
                    continue
                nxt = curr[:i] + curr[i + 1:]
                if nxt not in visited:
                    visited.add(nxt)
                    q.append(nxt)

        return result

    def isValid(self, s: str) -> bool:
        count = 0
        for c in s:
            if c == '(':
                count += 1
            elif c == ')':
                count -= 1
                if count < 0:
                    return False
        return count == 0
```

---

## Grid Backtracking Pattern Summary

| Problem | Grid Type | Key Technique | Critical Optimization |
|---------|-----------|---------------|----------------------|
| Word Search | m x n chars | DFS + in-place marking | Early termination on match |
| Word Search II | m x n chars | Trie + DFS | Progressive Trie pruning |
| N-Queens | n x n | Row-by-row, O(1) check | Column + diagonal arrays |
| Sudoku | 9 x 9 | Cell-by-cell, constraint | Most Constrained Variable |
| Unique Paths III | m x n | Count cells, DFS all | Cell count for early exit |
| Android Unlock | 3 x 3 | Skip table + visited | Symmetry reduction (4+4+1) |
| Remove Parens | String | Count removals first | Skip consecutive duplicates |

## Common Grid Backtracking Template

```python
def backtrack(grid, row, col, *state):
    # Boundary and validity checks
    if row < 0 or row >= m or col < 0 or col >= n:
        return
    if is_invalid(grid[row][col]):
        return

    # Goal check
    if reached_goal:
        record_solution()
        return

    # Choose: mark visited
    original = grid[row][col]
    grid[row][col] = VISITED_MARKER

    # Explore: try all directions
    dirs = [(0, 1), (0, -1), (1, 0), (-1, 0)]
    for dr, dc in dirs:
        backtrack(grid, row + dr, col + dc, *updated_state)

    # Unchoose: restore
    grid[row][col] = original
```
