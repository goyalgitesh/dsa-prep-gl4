# 05 - Grid & Constraint Backtracking

## Problem 1: Word Search (LC 79)

**Problem**: Given an m x n board and a word, find if the word exists in the grid. The word can be constructed from letters of sequentially adjacent cells (horizontally or vertically), each cell used at most once.

**Key Insight**: Start DFS from every cell matching the first character. Mark visited cells to avoid reuse. Backtrack by unmarking.

```cpp
class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {
        int m = board.size(), n = board[0].size();
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (backtrack(board, word, i, j, 0)) return true;
            }
        }
        return false;
    }
    
    bool backtrack(vector<vector<char>>& board, string& word, 
                   int row, int col, int index) {
        if (index == word.size()) return true;
        
        if (row < 0 || row >= board.size() || 
            col < 0 || col >= board[0].size() ||
            board[row][col] != word[index]) {
            return false;
        }
        
        // Choose: mark as visited (using in-place modification trick)
        char temp = board[row][col];
        board[row][col] = '#'; // Mark visited
        
        // Explore all 4 directions
        bool found = backtrack(board, word, row + 1, col, index + 1) ||
                     backtrack(board, word, row - 1, col, index + 1) ||
                     backtrack(board, word, row, col + 1, index + 1) ||
                     backtrack(board, word, row, col - 1, index + 1);
        
        // Unchoose: unmark
        board[row][col] = temp;
        
        return found;
    }
};
// Time: O(m * n * 4^L) where L = word length
// Space: O(L) recursion depth
```

**Optimization tips**:
- Check if board contains all required characters before starting (frequency check)
- If suffix is rarer than prefix, reverse the word and search for reversed version
- Short-circuit with `||` to avoid unnecessary exploration

---

## Problem 2: Word Search II (LC 212)

**Problem**: Given an m x n board and a list of words, find all words that exist in the grid.

**Key Insight**: Build a Trie from all words. Do DFS from each cell, following Trie edges. This avoids repeated work - instead of searching for each word independently, we search for all words simultaneously.

```cpp
struct TrieNode {
    TrieNode* children[26] = {};
    string* word = nullptr; // Points to the word if this node is end-of-word
    
    void insert(string& w) {
        TrieNode* curr = this;
        for (char c : w) {
            int idx = c - 'a';
            if (!curr->children[idx]) {
                curr->children[idx] = new TrieNode();
            }
            curr = curr->children[idx];
        }
        curr->word = &w;
    }
};

class Solution {
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        TrieNode root;
        for (string& w : words) {
            root.insert(w);
        }
        
        vector<string> result;
        int m = board.size(), n = board[0].size();
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                backtrack(board, &root, i, j, result);
            }
        }
        
        return result;
    }
    
    void backtrack(vector<vector<char>>& board, TrieNode* node, 
                   int row, int col, vector<string>& result) {
        if (row < 0 || row >= board.size() || 
            col < 0 || col >= board[0].size()) return;
        
        char c = board[row][col];
        if (c == '#' || !node->children[c - 'a']) return;
        
        node = node->children[c - 'a'];
        
        // Found a word!
        if (node->word) {
            result.push_back(*node->word);
            node->word = nullptr; // Avoid duplicate results
        }
        
        // Mark visited
        board[row][col] = '#';
        
        // Explore 4 directions
        backtrack(board, node, row + 1, col, result);
        backtrack(board, node, row - 1, col, result);
        backtrack(board, node, row, col + 1, result);
        backtrack(board, node, row, col - 1, result);
        
        // Unmark
        board[row][col] = c;
        
        // Optimization: prune empty trie branches (progressive pruning)
        // If this node has no children and no word, remove it
        // This significantly speeds up subsequent searches
    }
};
// Time: O(m * n * 4^L) where L = max word length, but Trie pruning helps
// Space: O(total characters in all words) for Trie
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

```cpp
class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        vector<vector<string>> result;
        vector<string> board(n, string(n, '.'));
        vector<bool> cols(n, false);
        vector<bool> diag1(2 * n - 1, false); // row - col + (n-1) to make non-negative
        vector<bool> diag2(2 * n - 1, false); // row + col
        
        backtrack(board, cols, diag1, diag2, 0, n, result);
        return result;
    }
    
    void backtrack(vector<string>& board, vector<bool>& cols,
                   vector<bool>& diag1, vector<bool>& diag2,
                   int row, int n, vector<vector<string>>& result) {
        if (row == n) {
            result.push_back(board);
            return;
        }
        
        for (int col = 0; col < n; col++) {
            int d1 = row - col + n - 1; // Main diagonal index
            int d2 = row + col;          // Anti-diagonal index
            
            // Prune: column or diagonal is under attack
            if (cols[col] || diag1[d1] || diag2[d2]) continue;
            
            // Choose: place queen
            board[row][col] = 'Q';
            cols[col] = diag1[d1] = diag2[d2] = true;
            
            // Explore
            backtrack(board, cols, diag1, diag2, row + 1, n, result);
            
            // Unchoose: remove queen
            board[row][col] = '.';
            cols[col] = diag1[d1] = diag2[d2] = false;
        }
    }
};
// Time: O(n!), Space: O(n)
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

```cpp
class Solution {
public:
    void solveSudoku(vector<vector<char>>& board) {
        // Precompute which numbers are used in each row, col, box
        vector<vector<bool>> rows(9, vector<bool>(10, false));
        vector<vector<bool>> cols(9, vector<bool>(10, false));
        vector<vector<bool>> boxes(9, vector<bool>(10, false));
        
        for (int i = 0; i < 9; i++) {
            for (int j = 0; j < 9; j++) {
                if (board[i][j] != '.') {
                    int num = board[i][j] - '0';
                    int box = (i / 3) * 3 + j / 3;
                    rows[i][num] = cols[j][num] = boxes[box][num] = true;
                }
            }
        }
        
        solve(board, rows, cols, boxes, 0, 0);
    }
    
    bool solve(vector<vector<char>>& board, 
               vector<vector<bool>>& rows,
               vector<vector<bool>>& cols,
               vector<vector<bool>>& boxes,
               int row, int col) {
        // Find next empty cell
        while (row < 9 && board[row][col] != '.') {
            col++;
            if (col == 9) { col = 0; row++; }
        }
        if (row == 9) return true; // All cells filled
        
        int box = (row / 3) * 3 + col / 3;
        
        for (int num = 1; num <= 9; num++) {
            if (rows[row][num] || cols[col][num] || boxes[box][num]) continue;
            
            // Choose
            board[row][col] = '0' + num;
            rows[row][num] = cols[col][num] = boxes[box][num] = true;
            
            // Explore
            if (solve(board, rows, cols, boxes, row, col)) return true;
            
            // Unchoose
            board[row][col] = '.';
            rows[row][num] = cols[col][num] = boxes[box][num] = false;
        }
        
        return false; // No valid number for this cell
    }
};
// Time: O(9^(empty cells)), heavily pruned in practice
// Space: O(81) = O(1) for the constraint arrays
```

**Optimization: Most Constrained Variable (MCV)**:
Instead of filling left-to-right, pick the empty cell with fewest valid options:

```cpp
pair<int,int> findMostConstrained(vector<vector<char>>& board, 
                                   vector<vector<bool>>& rows,
                                   vector<vector<bool>>& cols,
                                   vector<vector<bool>>& boxes) {
    int minOptions = 10;
    pair<int,int> best = {-1, -1};
    
    for (int i = 0; i < 9; i++) {
        for (int j = 0; j < 9; j++) {
            if (board[i][j] != '.') continue;
            int box = (i/3)*3 + j/3;
            int options = 0;
            for (int n = 1; n <= 9; n++) {
                if (!rows[i][n] && !cols[j][n] && !boxes[box][n]) options++;
            }
            if (options < minOptions) {
                minOptions = options;
                best = {i, j};
            }
        }
    }
    return best;
}
```

---

## Problem 5: Unique Paths III (LC 980)

**Problem**: On a grid, 1=start, 2=end, 0=empty, -1=obstacle. Find number of paths from start to end that visit every non-obstacle cell exactly once.

**Key Insight**: Count empty cells. Do DFS from start, decrement counter on each visit. Reach end only when counter is 0 (all cells visited).

```cpp
class Solution {
public:
    int uniquePathsIII(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        int startR, startC, emptyCells = 0;
        
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == 1) { startR = i; startC = j; }
                if (grid[i][j] != -1) emptyCells++; // Count start + end + empty
            }
        }
        
        int result = 0;
        backtrack(grid, startR, startC, emptyCells, result);
        return result;
    }
    
    void backtrack(vector<vector<int>>& grid, int row, int col, 
                   int remaining, int& result) {
        if (row < 0 || row >= grid.size() || 
            col < 0 || col >= grid[0].size() ||
            grid[row][col] == -1) return;
        
        if (grid[row][col] == 2) {
            if (remaining == 1) result++; // Last cell to visit is the end
            return;
        }
        
        // Choose: mark visited
        grid[row][col] = -1;
        remaining--;
        
        // Explore 4 directions
        backtrack(grid, row + 1, col, remaining, result);
        backtrack(grid, row - 1, col, remaining, result);
        backtrack(grid, row, col + 1, remaining, result);
        backtrack(grid, row, col - 1, remaining, result);
        
        // Unchoose
        grid[row][col] = 0;
    }
};
// Time: O(4^(m*n)) worst case, but heavily pruned
// Space: O(m*n) recursion depth
```

---

## Problem 6: Android Unlock Patterns (LC 351)

**Problem**: Given m and n (min and max pattern length), count the number of valid Android unlock patterns.

**Key Insight**: 
- A pattern visits digits 1-9 on a 3x3 grid
- Cannot skip over an unvisited digit that lies directly between current and next
- Use symmetry to reduce computation (1/3/7/9 are equivalent, 2/4/6/8 are equivalent)

```cpp
class Solution {
public:
    int numberOfPatterns(int m, int n) {
        // skip[i][j] = digit that lies between i and j (0 if none)
        vector<vector<int>> skip(10, vector<int>(10, 0));
        skip[1][3] = skip[3][1] = 2;
        skip[1][7] = skip[7][1] = 4;
        skip[3][9] = skip[9][3] = 6;
        skip[7][9] = skip[9][7] = 8;
        skip[1][9] = skip[9][1] = 5;
        skip[3][7] = skip[7][3] = 5;
        skip[2][8] = skip[8][2] = 5;
        skip[4][6] = skip[6][4] = 5;
        
        vector<bool> visited(10, false);
        int result = 0;
        
        // Count patterns starting from 1 (same as 3, 7, 9 by symmetry)
        visited[1] = true;
        result += 4 * countPatterns(skip, visited, 1, 1, m, n);
        visited[1] = false;
        
        // Count patterns starting from 2 (same as 4, 6, 8 by symmetry)
        visited[2] = true;
        result += 4 * countPatterns(skip, visited, 2, 1, m, n);
        visited[2] = false;
        
        // Count patterns starting from 5 (unique)
        visited[5] = true;
        result += countPatterns(skip, visited, 5, 1, m, n);
        visited[5] = false;
        
        return result;
    }
    
    int countPatterns(vector<vector<int>>& skip, vector<bool>& visited,
                      int current, int length, int m, int n) {
        int count = 0;
        
        if (length >= m) count++; // Valid pattern if length >= m
        if (length >= n) return count; // Can't extend further
        
        for (int next = 1; next <= 9; next++) {
            if (visited[next]) continue;
            
            int mid = skip[current][next];
            // Can move to next if: no digit between them, OR the between-digit is visited
            if (mid != 0 && !visited[mid]) continue;
            
            visited[next] = true;
            count += countPatterns(skip, visited, next, length + 1, m, n);
            visited[next] = false;
        }
        
        return count;
    }
};
// Time: O(9!) worst case but heavily pruned + symmetry reduces by ~9x
// Space: O(9) = O(1)
```

---

## Problem 7: Remove Invalid Parentheses (LC 301)

**Problem**: Given a string with parentheses, remove the minimum number of invalid parentheses to make the string valid. Return all possible results.

**Key Insight**: First, determine how many '(' and ')' need to be removed. Then backtrack, trying to remove each removable parenthesis. Use pruning to avoid generating duplicates.

```cpp
class Solution {
public:
    vector<string> removeInvalidParentheses(string s) {
        // Count minimum removals needed
        int removeLeft = 0, removeRight = 0;
        for (char c : s) {
            if (c == '(') removeLeft++;
            else if (c == ')') {
                if (removeLeft > 0) removeLeft--;
                else removeRight++;
            }
        }
        
        vector<string> result;
        backtrack(s, 0, removeLeft, removeRight, result);
        return result;
    }
    
    void backtrack(string s, int start, int removeLeft, int removeRight, 
                   vector<string>& result) {
        if (removeLeft == 0 && removeRight == 0) {
            if (isValid(s)) {
                result.push_back(s);
            }
            return;
        }
        
        for (int i = start; i < s.size(); i++) {
            // Skip duplicates: if current char == previous char, removing either
            // gives the same result, so only remove the first one
            if (i > start && s[i] == s[i - 1]) continue;
            
            if (s[i] == '(' && removeLeft > 0) {
                string next = s.substr(0, i) + s.substr(i + 1);
                backtrack(next, i, removeLeft - 1, removeRight, result);
            }
            
            if (s[i] == ')' && removeRight > 0) {
                string next = s.substr(0, i) + s.substr(i + 1);
                backtrack(next, i, removeLeft, removeRight - 1, result);
            }
        }
    }
    
    bool isValid(string& s) {
        int count = 0;
        for (char c : s) {
            if (c == '(') count++;
            else if (c == ')') {
                count--;
                if (count < 0) return false;
            }
        }
        return count == 0;
    }
};
// Time: O(2^n) worst case, but pruning makes it much better
// Space: O(n) recursion depth
```

**Optimized BFS approach** (finds minimum removals naturally):

```cpp
class Solution {
public:
    vector<string> removeInvalidParentheses(string s) {
        vector<string> result;
        unordered_set<string> visited;
        queue<string> q;
        q.push(s);
        visited.insert(s);
        bool found = false;
        
        while (!q.empty()) {
            string curr = q.front();
            q.pop();
            
            if (isValid(curr)) {
                result.push_back(curr);
                found = true;
            }
            
            if (found) continue; // Don't go deeper once we found valid strings
            
            for (int i = 0; i < curr.size(); i++) {
                if (curr[i] != '(' && curr[i] != ')') continue;
                string next = curr.substr(0, i) + curr.substr(i + 1);
                if (!visited.count(next)) {
                    visited.insert(next);
                    q.push(next);
                }
            }
        }
        
        return result;
    }
    
    bool isValid(string& s) {
        int count = 0;
        for (char c : s) {
            if (c == '(') count++;
            else if (c == ')') {
                if (--count < 0) return false;
            }
        }
        return count == 0;
    }
};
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

```cpp
void backtrack(vector<vector<T>>& grid, int row, int col, /* state */) {
    // Boundary and validity checks
    if (row < 0 || row >= m || col < 0 || col >= n) return;
    if (grid[row][col] is invalid) return;
    
    // Goal check
    if (reached goal) { record solution; return; }
    
    // Choose: mark visited
    T original = grid[row][col];
    grid[row][col] = VISITED_MARKER;
    
    // Explore: try all directions
    int dirs[4][2] = {{0,1},{0,-1},{1,0},{-1,0}};
    for (auto& d : dirs) {
        backtrack(grid, row + d[0], col + d[1], /* updated state */);
    }
    
    // Unchoose: restore
    grid[row][col] = original;
}
```
