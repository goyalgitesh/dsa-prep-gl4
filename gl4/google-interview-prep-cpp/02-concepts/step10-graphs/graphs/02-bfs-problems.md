# Graphs - BFS Problems

## Problem 1: Number of Islands (LC 200)

**Problem**: Count connected components of '1's in a grid.

```cpp
class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        int m = grid.size(), n = grid[0].size(), count = 0;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (grid[i][j] == '1') { bfs(grid, i, j); count++; }
        return count;
    }
    
    void bfs(vector<vector<char>>& grid, int r, int c) {
        int m = grid.size(), n = grid[0].size();
        queue<pair<int,int>> q;
        q.push({r, c}); grid[r][c] = '0';
        int dirs[] = {0,1,0,-1,0};
        while (!q.empty()) {
            auto [x, y] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int nx = x+dirs[d], ny = y+dirs[d+1];
                if (nx>=0 && nx<m && ny>=0 && ny<n && grid[nx][ny]=='1') {
                    grid[nx][ny] = '0'; q.push({nx, ny});
                }
            }
        }
    }
};
```

---

## Problem 2: Rotting Oranges (LC 994)

**Problem**: Fresh oranges rot from adjacent rotten ones each minute. Return time until all rotten or -1.

**Pattern**: Multi-source BFS (start from all rotten oranges simultaneously).

```cpp
class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        queue<pair<int,int>> q;
        int fresh = 0;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == 2) q.push({i, j});
                else if (grid[i][j] == 1) fresh++;
            }
        
        int time = 0, dirs[] = {0,1,0,-1,0};
        while (!q.empty() && fresh > 0) {
            time++;
            int sz = q.size();
            while (sz--) {
                auto [r, c] = q.front(); q.pop();
                for (int d = 0; d < 4; d++) {
                    int nr = r+dirs[d], nc = c+dirs[d+1];
                    if (nr>=0 && nr<m && nc>=0 && nc<n && grid[nr][nc]==1) {
                        grid[nr][nc] = 2; fresh--; q.push({nr, nc});
                    }
                }
            }
        }
        return fresh == 0 ? time : -1;
    }
};
```

---

## Problem 3: Word Ladder (LC 127)

**Problem**: Transform beginWord to endWord, changing one letter at a time, each word must be in wordList.

**Pattern**: BFS where each word is a node, edges connect words differing by one letter.

```cpp
class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
        unordered_set<string> dict(wordList.begin(), wordList.end());
        if (!dict.count(endWord)) return 0;
        
        queue<string> q;
        q.push(beginWord);
        int steps = 1;
        
        while (!q.empty()) {
            int sz = q.size();
            while (sz--) {
                string word = q.front(); q.pop();
                if (word == endWord) return steps;
                for (int i = 0; i < word.size(); i++) {
                    char orig = word[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        word[i] = c;
                        if (dict.count(word)) {
                            q.push(word);
                            dict.erase(word);
                        }
                    }
                    word[i] = orig;
                }
            }
            steps++;
        }
        return 0;
    }
};
```

---

## Problem 4: Shortest Path in Binary Matrix (LC 1091)

**Problem**: Shortest 8-directional path from top-left to bottom-right in binary grid.

```cpp
class Solution {
public:
    int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
        int n = grid.size();
        if (grid[0][0] || grid[n-1][n-1]) return -1;
        
        queue<pair<int,int>> q;
        q.push({0, 0}); grid[0][0] = 1;
        int dist = 1;
        
        while (!q.empty()) {
            int sz = q.size();
            while (sz--) {
                auto [r, c] = q.front(); q.pop();
                if (r == n-1 && c == n-1) return dist;
                for (int dr = -1; dr <= 1; dr++)
                    for (int dc = -1; dc <= 1; dc++) {
                        int nr = r+dr, nc = c+dc;
                        if (nr>=0 && nr<n && nc>=0 && nc<n && grid[nr][nc]==0) {
                            grid[nr][nc] = 1; q.push({nr, nc});
                        }
                    }
            }
            dist++;
        }
        return -1;
    }
};
```

---

## Problem 5: Open the Lock (LC 752)

**Problem**: Find minimum turns to reach target from "0000", avoiding deadends.

```cpp
class Solution {
public:
    int openLock(vector<string>& deadends, string target) {
        unordered_set<string> dead(deadends.begin(), deadends.end());
        if (dead.count("0000")) return -1;
        
        queue<string> q;
        q.push("0000");
        unordered_set<string> visited;
        visited.insert("0000");
        int steps = 0;
        
        while (!q.empty()) {
            int sz = q.size();
            while (sz--) {
                string curr = q.front(); q.pop();
                if (curr == target) return steps;
                for (int i = 0; i < 4; i++) {
                    for (int d : {-1, 1}) {
                        string next = curr;
                        next[i] = (next[i] - '0' + d + 10) % 10 + '0';
                        if (!visited.count(next) && !dead.count(next)) {
                            visited.insert(next); q.push(next);
                        }
                    }
                }
            }
            steps++;
        }
        return -1;
    }
};
```

---

## Problem 6: 01 Matrix (LC 542)

**Problem**: For each cell, find distance to nearest 0.

**Pattern**: Multi-source BFS from all 0-cells.

```cpp
class Solution {
public:
    vector<vector<int>> updateMatrix(vector<vector<int>>& mat) {
        int m = mat.size(), n = mat[0].size();
        vector<vector<int>> dist(m, vector<int>(n, INT_MAX));
        queue<pair<int,int>> q;
        
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (mat[i][j] == 0) { dist[i][j] = 0; q.push({i, j}); }
        
        int dirs[] = {0,1,0,-1,0};
        while (!q.empty()) {
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r+dirs[d], nc = c+dirs[d+1];
                if (nr>=0 && nr<m && nc>=0 && nc<n && dist[nr][nc] > dist[r][c]+1) {
                    dist[nr][nc] = dist[r][c]+1; q.push({nr, nc});
                }
            }
        }
        return dist;
    }
};
```

---

## Problem 7: Shortest Bridge (LC 934)

**Problem**: Find shortest distance between two islands (flip minimum 0s to 1s).

**Pattern**: DFS to find one island, then BFS to expand until reaching the other.

```cpp
class Solution {
public:
    int shortestBridge(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size();
        queue<pair<int,int>> q;
        bool found = false;
        
        // DFS to mark first island and collect its border
        for (int i = 0; i < m && !found; i++)
            for (int j = 0; j < n && !found; j++)
                if (grid[i][j] == 1) { dfs(grid, i, j, q); found = true; }
        
        // BFS to expand until reaching second island
        int dirs[] = {0,1,0,-1,0}, steps = 0;
        while (!q.empty()) {
            int sz = q.size();
            while (sz--) {
                auto [r, c] = q.front(); q.pop();
                for (int d = 0; d < 4; d++) {
                    int nr = r+dirs[d], nc = c+dirs[d+1];
                    if (nr<0 || nr>=m || nc<0 || nc>=n || grid[nr][nc]==2) continue;
                    if (grid[nr][nc] == 1) return steps;
                    grid[nr][nc] = 2; q.push({nr, nc});
                }
            }
            steps++;
        }
        return -1;
    }
    
    void dfs(vector<vector<int>>& grid, int r, int c, queue<pair<int,int>>& q) {
        if (r<0||r>=grid.size()||c<0||c>=grid[0].size()||grid[r][c]!=1) return;
        grid[r][c] = 2; q.push({r, c});
        int dirs[] = {0,1,0,-1,0};
        for (int d = 0; d < 4; d++) dfs(grid, r+dirs[d], c+dirs[d+1], q);
    }
};
```

---

## Problem 8: Bus Routes (LC 815)

**Problem**: Minimum buses to get from source to target stop.

**Pattern**: BFS on bus routes (not stops) — each bus is a node.

```cpp
class Solution {
public:
    int numBusesToDestination(vector<vector<int>>& routes, int source, int target) {
        if (source == target) return 0;
        unordered_map<int, vector<int>> stopToBus;
        for (int i = 0; i < routes.size(); i++)
            for (int stop : routes[i]) stopToBus[stop].push_back(i);
        
        queue<int> q;
        vector<bool> visitedBus(routes.size(), false);
        unordered_set<int> visitedStop;
        
        for (int bus : stopToBus[source]) {
            q.push(bus); visitedBus[bus] = true;
        }
        
        int steps = 1;
        while (!q.empty()) {
            int sz = q.size();
            while (sz--) {
                int bus = q.front(); q.pop();
                for (int stop : routes[bus]) {
                    if (stop == target) return steps;
                    if (visitedStop.count(stop)) continue;
                    visitedStop.insert(stop);
                    for (int nextBus : stopToBus[stop]) {
                        if (!visitedBus[nextBus]) {
                            visitedBus[nextBus] = true; q.push(nextBus);
                        }
                    }
                }
            }
            steps++;
        }
        return -1;
    }
};
```
